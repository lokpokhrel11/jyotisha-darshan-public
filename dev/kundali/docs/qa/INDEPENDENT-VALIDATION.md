# Independent computational validation (Phase 2, increment 1)

Branch `qa/independent-reference`, from `p0-dev` at `eae35a5`. 6 December 2026.

## Why a second reference

The P0 reference (`tests/reference`) uses JPL files and IANA time zones but the same Swiss Ephemeris code as the app, so it is only partly independent. This increment adds a reference that shares no code with the app or with Swiss Ephemeris.

| Quantity | Independent source used here |
|---|---|
| Planet, Sun and Moon positions | Skyfield 1.55 with NASA JPL DE421 (1899–2053) and DE405 (1600–2201), apparent geocentric |
| Nutation, obliquity, sidereal time | IAU 2000A nutation, IAU 2006 mean obliquity, Skyfield's apparent sidereal time |
| Lahiri ayanāṃśa | Derived here from the Indian Astronomical Ephemeris definition (true value 23°15′00.658″ at 1956-03-21 0h TT), carried by IAU 2006 precession in longitude |
| Mean Rāhu | Meeus, *Astronomical Algorithms*, eq. 47.7 |
| True Rāhu | The Moon's osculating orbital plane from DE vectors |
| Ascendant | Closed formula from sidereal time and obliquity, with the eastern intersection chosen explicitly |
| Sunrise | Skyfield's rise finder, geocentric disc centre on the horizon, no refraction |
| Time zones | Python zoneinfo (IANA tzdata), not the browser |
| Tithi, yoga, karaṇa, nakṣatra, pāda, iṣṭakāla, bhayāt, bhabhoga, weekday | Written here from their textbook definitions |
| Vimśottarī, tribhāgī, yoginī sequences and dates | Written here: fixed orders and years, balance by the time fraction (bhabhoga − bhayāt) ÷ bhabhoga, 365.25-day years |
| Nāmākṣara | The Sūrya Pañcāṅga avakahaḍā table as reproduced in the study notes |
| BS calendar | nepali-datetime 1.0.8.5 (an independently maintained Python calendar), every day 2000–2090 BS |

## Results

Inputs: the same 240 synthetic births (seed 108, no real person). 237 checked; 3 excluded as the documented browser time-zone history cases (Oslo 1918, Reykjavík 1902 and 1905). DE421 was used for 196 births and DE405 for 41 after 2053. Lahiri-dependent values were checked for the 152 Lahiri births among the 237; Raman and Krishnamurti births were checked only on ayanāṃśa-free quantities (their constants come from Swiss Ephemeris documentation, so checking them here would not be independent).

| Check | n | Largest difference | Median | Tolerance |
|---|---|---|---|---|
| Angle of each body from the Sun (ayanāṃśa-free) | 1,422 | 4.8″ (Moon) | 0.35″ | 2″, Moon 7″ |
| Sun, Mars, Mercury, Jupiter, Venus, Saturn (Lahiri) | 912 | 1.4″ | 0.25″ | 3″ |
| Moon (Lahiri) | 152 | 4.3″ | 0.77″ | 5″ |
| Mean Rāhu and Ketu | 214 | 0.65″ | 0.25″ | 3″ |
| True Rāhu and Ketu | 90 | 31″ | 4.7″ | 90″ |
| Ascendant | 152 | 3.6″ | 0.30″ | 5″ |
| Local sunrise | 232 | 0.63 s | 0.29 s | 3 s |
| Iṣṭakāla | 232 | 0.63 s | 0.30 s | 3 s |
| Bhayāt and bhabhoga | 304 | 6.5 s | 0.74 s | 10 s |
| Daśā end dates (Vimśottarī, tribhāgī, yoginī; every period) | 3,952 | 1 day | 0 days | 1.5 days |

Exact matches required and found for every checked birth: UTC offset, rāśi of every body, navāṃśa of every body, navāṃśa lagna, tithi, yoga, karaṇa, nakṣatra, pāda, weekday (from sunrise, or from midnight where the app says there is no sunrise), the lord of every daśā period in all three systems, and the nāmākṣara (0 differences from the study notes' table).

The largest Moon and ascendant differences occur after 2053, where both programs extrapolate ΔT (the difference between Earth-rotation time and uniform time) and their predictions differ by a few seconds.

BS calendar: 33,238 days compared. They agree except in two documented places: BS 2062 Baiśākh/Jeṣṭha (the app has 30/32 days and matches the published calendar, e.g. vedicmarga.com shows Jeṣṭha 1, 2062 = 14 May 2005; the reference has 31/31), and BS 2087 Kārtik/Mangsir, beyond published calendars, where both are projections.

## What this increment found

- The app agreed with the independent reference everywhere it was checked.
- My reference had four errors that the comparison exposed, all on the reference side: Skyfield treats pre-1972 civil time as UTC with a fixed leap-second offset (about 19 s wrong in 1921; the app, like Swiss Ephemeris, treats clock time as UT); the closed ascendant formula returned the western horizon point at Tromsø in midsummer (the app had the eastern one); the topocentric sunrise differed from the geocentric convention by up to 3.6 s at high latitude; and a weekday rule that ignored the app's documented midnight rule when there is no sunrise.
- The regression suite had been reading the houses, tribhāgī, yoginī and KP tables as empty, because they sit in closed sections. Fixed; the values were taken from the baseline app (9f44a65) and the current app matches them.
- Nāmākṣara: the app follows the study notes' Sūrya Pañcāṅga table, which writes short u (वु, रु, यु, भु…). Other common tables write long ū in some of these; that is a convention for expert confirmation, not an error.

## Not covered here

- Raman and Krishnamurti ayanāṃśa values themselves (no independent definition used).
- Avakahaḍā items other than nāmākṣara (varṇa, vaśya, yoni, gaṇa, nāḍī): the app does not compute them.
- Antardaśā, graha dṛṣṭi, bhāva and yoga identification: not implemented in the app.
- The चिना जाँच diagnosis logic beyond the three practice cases.
- The lunar month (amānta) label.
- Births before 1900 and after 2080 (only the regression feature cases touch them).

## How to run

```
pip install skyfield==1.55 nepali-datetime==1.0.8.5
# JPL files (reference only, not deployed):
curl -LO https://raw.githubusercontent.com/skyfielders/python-skyfield/master/ci/de421.bsp
curl -LO https://raw.githubusercontent.com/skyfielders/python-skyfield/master/ci/de405.bsp
node tests/regression/run.cjs --only=births --lang=ne
python3 tests/independent/validate.py de421.bsp,de405.bsp
node tests/independent/bs_app_dump.mjs > app_bs.txt && python3 tests/independent/bs_calendar.py app_bs.txt
```

File checksums (SHA-256): de421.bsp `a20a7139da04cbc462454634918e9a9ca69127044e2cc9d4f9c16e238d2deedc`, de405.bsp `7ef3d1518e66402b923421cf4037ceeb537352234c7a76330768bf60ca918236`.
