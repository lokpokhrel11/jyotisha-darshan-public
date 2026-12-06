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

## 2026-12-06 · Session 2 · चिना जाँच diagnosis with planted slips

Baseline: `qa/independent-reference` at `fbf4064`, all CI jobs passing (run 47705362090).

Increment
- `tests/china/planted.cjs`: 16 scenarios. Each "चिना" is calculated under one changed assumption (the planted cause), then the true birth details are entered and the चिना values given to the check. Births are invented. The planted values come from the app's own engine, so this tests the diagnosis logic only; astronomy is covered by the reference suites.
- Added to CI (browser-tests job).

Results (executed locally; log `tests/china/last-run.json`)
- 16 of 16 as expected:
  - UTC offset +05:30 planted on +05:45 births (2) and +05:45 on +05:30 births (2): single correct explanation each time.
  - Raman (2) and Krishnamurti (2) ayanāṃśa: single correct explanation.
  - Local mean time at Nepalgunj 1969: single correct explanation.
  - Bombay Time at Mumbai 1950: two explanations offered, Bombay Time +04:51 and Mumbai LMT +04:51:31. Correct: 31 s apart, so the चिना values cannot separate them; the app says so.
  - Two unchanged चिनाs: "every value agrees".
  - A daśā balance off by one year: "arithmetic slip within the chart's own values: daśā and balance".
  - Birth time wrong by 12 minutes, with a 09:30–10:30 search window: the window 10:11:20–10:12:44 found.
  - Sparse चिनाs (lagna, nakṣatra and pāda only) with a planted offset and a planted Raman ayanāṃśa: still a single correct explanation.
- No app file changed.

Found
- The चिना form's example placeholders show a real birth date (details removed). This conflicts with the rule against real birth information; replacing them with invented dates is proposed, not done.

Next
- Phase 3 validation packets for practitioners.
