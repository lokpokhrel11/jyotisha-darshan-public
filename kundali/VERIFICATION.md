# Verification report

## Current results · 6 December 2026

These results are reproducible from this repository. Commands, tolerances and the test inputs are in `dev/kundali/TESTING.md`; CI runs them on every push.

| Item | Value |
|---|---|
| App | 2026.12.06-p0 (same calculation code as 2026.12.06-ui6) |
| Reference | pyswisseph 2.10.3.2 (Swiss Ephemeris 2.10.03) with the JPL-based files `sepl_18.se1` and `semo_18.se1`; Python `zoneinfo` |
| App engine | Swiss Ephemeris 2.10.03 in WebAssembly (sweph-wasm 2.6.9), Moshier mode; browser time-zone data |
| Browsers | Chrome for Testing 153 (local) and Google Chrome 158 (CI) |
| Sample | The same 240 random births, 1900–2080, 17 places; 237 checked, 3 excluded (time-zone limitation below) |

What is compared: the values the app shows on the page, which are rounded to whole arcseconds, whole seconds of time and whole days. About 0.5″ (or 0.5 s, or half a day) of each figure below is that rounding.

| Quantity | Largest difference | Median | Tolerance |
|---|---|---|---|
| Sun, Mars, Mercury, Jupiter, Venus, Saturn | 1.5″ (Mars); the others at most 0.9″ | 0.2″ | 2″ |
| Moon | 2.6″ | 0.5″ | 5″ |
| Mean Rāhu | 0.5″ | 0.3″ | 1″ |
| True Rāhu | 31″ | 4.8″ | 60″ |
| Ascendant | 0.5″ | 0.3″ | 1″ |
| Bhayāt | 4.1 s | 0.8 s | 6 s |
| Bhabhoga | 1.9 s | 0.5 s | 6 s |
| Viṃśottarī balance at birth | 0.7 day | 0.3 day | 1 day |
| Local sunrise | 0.5 s | 0.3 s | 2 s |

Every sign, navāṃśa, D9 lagna, retrograde flag, tithi, yoga, karaṇa and UTC offset matched.

Also verified on 6 December 2026: the study notes' worked example (bhayāt 14/40, bhabhoga 55/58 in Rohiṇī gives 7 y 4 m 17 d), the iṣṭakāla units, the navāṃśa rule, whole-sign houses, and the three चिना जाँच practice cases (`tests/traditional`).

Scope: 237 sampled births are a sample, not a check of every date and place between 1900 and 2080. Dates outside 1900–2080 are calculated but untested, and the app shows a caution for them.

Browser time-zone data: the app takes UTC offsets from the browser. An outdated browser can give a wrong offset where clock rules have changed. Found on 6 December 2026: British Columbia moved to permanent UTC−07:00 in 2026, and an older Chromium build still applied −08:00 in winter. Check the UTC offset the app prints for births in such zones.

## Boundary check · 28 December 2026

Random births rarely fall close to a change, so 352 births were placed 1 to 12 seconds either side of one: a new lagna sign, navāṃśa lagna, Moon sign, nakṣatra, pāda or tithi, sunrise, or local midnight. The moments were found with the reference, not the app. With 175 births around the turn of the year, 527 charts were compared. Lagna, D9, Moon, nakṣatra, pāda, tithi, daśā lord, houses, weekday from sunrise, iṣṭakāla, UTC offset and lunar month agreed in all of them. The lunar year was wrong in 13 (early January births in Mārgaśīrṣa, one year too high) and is corrected in 2026.12.28-p11. In KP, 4,833 planets and cusps of the 237 births had the same sign, star, sub and sub-sub lord as the reference; 3 lay within the engine's tolerance of a sub boundary.

Independent run without Swiss Ephemeris (Skyfield with JPL DE421 and DE405): 237 births within tolerance.

Commands: `dev/kundali/tests/boundary/`.

## Earlier report · 30 November 2026

The figures in this section came from the first validation run. They were measured with an earlier harness that was not kept in the repository, so they cannot be reproduced exactly; the current results above replace them. Both runs found every categorical value in agreement.

The automatic calculation was checked against an independent high-precision reference. The reference used the JPL-based Swiss Ephemeris data files (`sepl_18.se1`, `semo_18.se1`, valid 1800–2400) through pyswisseph 2.10, with Python's `zoneinfo` (tzdata 2026e) for time zones. The app itself uses the analytical Moshier ephemeris compiled to WebAssembly, so the two calculations are independent in their ephemeris and time-zone handling.

### Test set

240 births drawn at random from 1900–2080, at 17 places: Kathmandu, Pokhara, Biratnagar, Nepalgunj, Ghodagaun, Delhi, Varanasi, Vancouver, New York, London, Sydney, Doha, Tokyo, Reykjavik, Tromsø, São Paulo and Cape Town. Lahiri, Raman and Krishnamurti ayanāṃśa and mean and true Rahu were mixed. Each chart was produced by the app in Chrome and read from the page.

### Results (237 charts; 3 excluded for the time-zone issue below)

| Quantity | Largest difference | Typical difference |
|---|---|---|
| Sun, Mercury, Jupiter, Venus, Saturn | 0.6″ | 0.03″ |
| Mars | 1.1″ | 0.03″ |
| Moon | 2.6″ | 0.5″ |
| Mean Rahu | 0.0″ | 0.0″ |
| True Rahu | 31″ | 7″ |
| Ascendant | 0.002″ | 0.001″ |
| Bhayāt (elapsed nakṣatra time) | 4.1 s | 0.8 s |
| Bhabhoga (total nakṣatra time) | 1.9 s | 0.5 s |
| Viṃśottarī balance at birth | 0.3 day | 0.04 day |
| Local sunrise (Hindu rising, sea level) | 0.5 s | 0.3 s |

Every sign, house, navāṃśa, nakṣatra and pada, tithi, yoga, karaṇa, D9 ascendant, retrograde flag and UTC offset matched.

Manual entry: bhayāt 14/40 and bhabhoga 55/58 in Rohiṇī gave a Moon-period balance of 7.3794 years (7 years 4 months 17 days), matching the worked example in the study notes.

## BS calendar

All 33,238 days from 2000-01-01 to 2090-12-30 BS were compared with a second converter (nepali-datetime). They agree except in 2087. Jeṣṭha 1, 2062 was Sunday, 15 May 2005: two Supreme Court judgments of that month give Jeṣṭha 26 as a Thursday and Jeṣṭha 27 as a Friday (nkp.gov.np 2305 and 2295). Versions up to p31 had 14 May. 2087 lies beyond published calendars, so both tables are projections.

## Known limitation: historical time zones outside Nepal and India

The browser's time-zone data merges some zones whose histories differ before 1970. Three test births were affected: Oslo 1918 (browser +02:00, correct +01:00) and Reykjavík 1902 and 1905 (browser −00:16:08, correct −01:28). With the correct UTC offset entered by hand, both charts matched the reference. Asia/Kathmandu (including +05:30 before 1986) and Asia/Kolkata were correct throughout. The app now shows a caution for births before 1970 outside these two zones, and an entered UTC offset is used instead of the place's time zone.

## Method note

Automatic mode is modern astronomical (dṛk) calculation. Values from a Sūrya Siddhānta-based pañcāṅga can differ; to follow such an edition, enter its planetary positions in manual mode.

## चिना जाँच test cases

These cases were first run by hand on 1 December 2026 with a real person's birth. That record has been removed, and the same cases were run again on 6 December 2026 with invented births as part of the automated test `dev/kundali/tests/china/planted.cjs` (19 scenarios, all passing). The planted values come from the app's own engine, so these cases test the diagnosis logic; the astronomy is tested separately against independent references.

1. Kathmandu, 1971-04-30, 09:40 (+05:30 in 1971), with a चिना made with today's +05:45. The check found the single change "UTC offset +05:45" reproduced every entered value.
2. Kathmandu, 1985-08-08, 04:30, a student worksheet with two slips: a navāṃśa lagna inconsistent with its own lagna, and a daśā balance inconsistent with its own bhayāta–bhabhoga. Both were flagged as arithmetic slips (navāṃśa: worksheet Scorpio, app Libra; balance: worksheet Ketu 1 y 2 m 22 d, app Ketu 0 y 2 m 22 d). The lagna, Moon, nakṣatra–pāda and bhayāta–bhabhoga were marked as matching.
3. Kathmandu, 1997-11-30, 13:13, with values from a पञ्चाङ्ग whose Moon is 1°02′ ahead (Scorpio 17°56′ against 16°54′). The Moon was marked unresolved (no single change explains it), and bhayāta–bhabhoga and the daśā balance were marked as following from it.

## Photo reading (1 December 2026)

Tested with a simulated Claude response: all 14 values filled the right fields in the right formats, the चिना जाँच result matched the typed-in test, and a rejected API key produced a clear message. Reading accuracy on real handwritten चिना has not yet been measured; check every filled value against the photo.

## AD dates, India and LMT (1 December 2026)

Delhi, 15 July 1944, 10:00. The browser's time-zone data gives India's wartime offset of +06:30. A चिना made with +05:30 was traced to the UTC offset, and the single change "+05:30" reproduced its लग्न and नवांश. A चिना made with local mean time (+05:08:50) was traced to LMT; there the लग्न itself moved from सिंह to कन्या.

## Round two checks (1 December 2026)

- Lunar month and Śaka year for all 240 test births were recomputed independently with pyswisseph and the JPL-based files: 240 of 240 agree.
- Known adhika months reproduced: Āṣāḍha 2015, Jyeṣṭha 2018, Āśvina 2020, Śrāvaṇa 2023, Jyeṣṭha 2026. Rāma Navamī 2024 falls in Caitra śukla; Makara Saṅkrānti 2025 in Pauṣa (amānta) / Māgha (pūrṇimānta).
- KP Placidus cusps for 40 births were recomputed with pyswisseph: all 480 cusps agree to the arcsecond, and every sign, star, sub and sub-sub lord matches an independent implementation.
- Bombay 1950 and Calcutta 1946 test charts written in city time were traced by the चिना जाँच to Bombay Time and Calcutta Time.
- All earlier results for the 240 births are unchanged.

## Pilot features (1 December 2026)

- Chart results for the 240 test births are unchanged.
- The 1971 +05:45 test chart, entered with lagna and navāṃśa only and a 09:10–10:10 time range, gives two explanations (UTC +05:45, or a birth at 09:23:53–09:26:08 on +05:30) and names sunrise (05:29:49 against 05:14:49) as the value that separates them. (Re-run 6 December 2026 with an invented birth; the 1 December run used a real birth and has been removed.)
- The Bombay 1950 test gives two explanations (Bombay Time and local mean time) and says that no chart value separates them.
- A saved case reopened in a new session reproduced every position exactly and every check status; a file with one position altered by 7.2″ was reported as differing by 7.20″.

## Daśā dates, 29 December 2026

An independent audit of 447 Kathmandu births found that daśā ends were counted from the birth clock time as if it were UTC, so the running period could change several hours early or late and a few end dates were one day out. Ends are now counted from the true moment of birth and dated on the birthplace's calendar. All 4,023 end dates of those births, and all 6,240 of the 240 test births (three daśā systems), agree with an independent calculation. Year length stays 365.25 days.

