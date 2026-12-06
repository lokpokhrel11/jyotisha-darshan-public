# Development log

Durable record of each development session: baseline, increment, tests run, results, next step.
Restrictions in force (6 December 2026): non-production branches only; no merge or deployment; the public
app stays withdrawn; no real birth data; no paid services; no feature removal; no interpretation presented
as validated prediction; no invented results or expert approval.

## 2026-12-06 · Session 1 · Baseline recovery and independent reference

Baseline
- Public repository: `main` at `ab05455` (public app withdrawn on 6 December, backup branch `backup-before-kundali-withdrawal` at `9f44a65`); `p0-dev` at `eae35a5` (P0 complete, release candidate not merged).
- Course repository `jyotisha-darshan`: `main` at `a139cb3`; branches `staging/public-chapters-1-2`, `dev/public-chapters-1-2-release`, `retirement/pages-cache-cleanup` date from 22 November, before P0.
- Master repository: `main` at `59c807a`; branch `private-chart-download` dates from 24–28 November.
- No P1 commits, branches or records exist in any repository. P1A has not started.
- Existing suites reproduced at `eae35a5` before any change (CI run on `eae35a5` and local run): regression zero differences.

Increment
- New branch `qa/independent-reference`.
- Regression harness: tables inside closed sections (houses, tribhāgī, yoginī, KP) were read as empty. Fixed; values taken from the baseline app (9f44a65), current app matches.
- `tests/independent/validate.py`: reference sharing no code with the app or Swiss Ephemeris (see `docs/qa/INDEPENDENT-VALIDATION.md`).
- `tests/independent/bs_app_dump.mjs`, `bs_calendar.py`: every BS day 2000–2090 against nepali-datetime.
- CI job `independent-validation`.

Results (executed; logs in CI and `tests/independent/*last-run.json`)
- 237 births checked, 0 failures; daśā lords and dates in all three systems, nakṣatra, pāda, nāmākṣara, tithi, yoga, karaṇa, weekday, UTC offset exact; positions within tolerance (largest: Moon 4.3″, ascendant 3.6″, planets 1.4″).
- BS: 33,238 days; only the documented 2062 and 2087 months differ.
- No app calculation changed. No app file changed.

Open for expert review
- Nāmākṣara short u (study notes' Sūrya Pañcāṅga table) versus long ū in some other tables.
- BS 2062 month lengths (app follows the published calendar) and 2087 (projection).

Next
- Validation packets for practitioners (Phase 3), separating astronomy, calendar arithmetic, traditional conventions, interpretive rules and phalādeśa.
- Independent checks of the चिना जाँच diagnosis beyond the three practice cases, and of iṣṭakāla input (ghaṭī-pala entry) round trips.
- Antardaśā, graha dṛṣṭi, bhāva and yoga cannot be validated until built (P1A, needs approval).
