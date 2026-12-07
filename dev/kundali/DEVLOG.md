# Development log

Durable record of each development session: baseline, increment, tests run, results, next step.
Restrictions in force (6 December 2026): non-production branches only; no merge or deployment; the public
app stays withdrawn; no real birth data; no paid services; no feature removal; no interpretation presented
as validated prediction; no invented results or expert approval.

## 2026-12-06 · Session 1 · Baseline recovery and independent reference

Baseline
- Public repository: `main` at `236c6a1` (public app withdrawn on 6 December, backup branch `backup-before-kundali-withdrawal` at `db30764`); `p0-dev` at `8f5dad2` (P0 complete, release candidate not merged).
- Course repository `jyotisha-darshan`: `main` at `a139cb3`; branches `staging/public-chapters-1-2`, `dev/public-chapters-1-2-release`, `retirement/pages-cache-cleanup` date from 22 November, before P0.
- Master repository: `main` at `59c807a`; branch `private-chart-download` dates from 24–28 November.
- No P1 commits, branches or records exist in any repository. P1A has not started.
- Existing suites reproduced at `8f5dad2` before any change (CI run on `8f5dad2` and local run): regression zero differences.

Increment
- New branch `qa/independent-reference`.
- Regression harness: tables inside closed sections (houses, tribhāgī, yoginī, KP) were read as empty. Fixed; values taken from the baseline app (db30764), current app matches.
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

Baseline: `qa/independent-reference` at `fe1b58a`, all CI jobs passing (run 47705362090).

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
- The चिना form's example placeholders showed a real birth date. This conflicts with the rule against real birth information; replaced in Session 3 (see below).

Next
- Phase 3 validation packets for practitioners.

## 2026-12-06 · Session 3 · Phase 4 application quality

Baseline: `qa/independent-reference` at `653457c`, all CI jobs passing (run 47706208194). New branch `qa/app-quality`. The release candidate was approved by the owner on 6 December; merging to `main` is held because `main` serves the public site and a merge would restore the withdrawn Kundali access. No licence applied.

Increment
- Real birth details removed from the चिना form placeholders, the photo-reading example and `kundali/VERIFICATION.md`; replaced with an invented chart. The removed hand-run cases were re-run with invented births as three new scenarios in `tests/china/planted.cjs` (now 19).
- An impossible BS month or day now gets its own message instead of "outside the 2000–2090 table".
- "Vimśottarī" corrected to "Viṃśottarī" in the app's English text.
- New `tests/quality/`: `tithi_consistency.cjs`, `quiz_keys.cjs`, `audit.cjs` (error handling, network requests, touch targets, links, rendered text). Added to CI.
- Report: `docs/qa/APP-QUALITY.md`.

Results (executed locally)
- Planted चिना scenarios: 19 of 19.
- Course tithi calculator vs app, 240 births × 2 editions: 480 of 480 agree.
- Quiz keys: 40 questions per edition, 18 recomputed independently, 0 problems.
- Error handling: 12 bad inputs × 2 languages, all give a message in the right language, no chart, no script error.
- Network: the Kundali app made no outside request; course pages request Google Fonts only.
- Links: none broken on 13 pages.
- Regression: zero differences (240 births, 26 feature cases, ne and en). Traditional 10/10, UI 34/34, accessibility 30 checks without critical failure.

Found (for decision)
- The app's manual-entry note names Guruji's almanac and an unnamed committee.
- Course pages load Google Fonts (disclosed); self-hosting would remove the only third-party request.
- Amāvasyā (course) and Amāvāsyā (app).
- Privacy page does not yet describe the Kundali app or its optional photo reading.
- The real birth remains in git history; removing it needs a history rewrite (approval required).

Next
- Owner decisions above; then Phase 5 architecture notes (no monetization).

Owner decisions (6 December, same session): approved the wording fixes, the privacy section, a git history rewrite to remove the real birth, and merging to `main` to restore public access.
- Manual-entry note reworded without Guruji's almanac or a committee.
- Course fonts self-hosted in `fonts/`; audit now fails on any third-party request (none).
- English "Amāvasyā" in the app; regression expected files edited for that word only (recorded in CHANGES-OUTPUT.md).
- Privacy page (ne, en): new Kundali Kaksha section; fonts note replaced.
- Tests after the changes: regression zero differences; tithi 480/480; quizzes 0 problems; audit passes; UI 34/34; accessibility 30 checks; traditional 10/10; course calculators pass.

## 2026-12-06 · Session 3 (continued) · public release and history rewrite

- `qa/app-quality` merged into `main` with the owner's approval; this restores the public Kundali Kaksha app withdrawn earlier the same day. The merged tree is identical to `qa/app-quality`.
- With the owner's approval, the real birth was removed from the whole history with `git filter-repo` (all branches, including the committed ZIP files). Commit IDs from the app's first commit onward changed; `docs/HISTORY-REWRITE.md` maps old IDs to new ones, and the IDs in these notes were updated.

## 2026-12-06 · Session 3 (continued) · second repository cleaned; Phase 5 notes

- With the owner's approval, `jyotisha-darshan-master` was rewritten the same way (one BS date placeholder in `Jyotisha-Private.html` history). Branch tips: `main` 59c807a → 587e7fb, `private-chart-download` eef1505 → d038b1f. The current files did not change. `jyotisha-darshan` (the published course site) was scanned and holds no trace.
- Phase 5 architecture notes written as a Claude Doc ("Phase 5 architecture notes"): five domains and their boundaries, shared core, data classes, staged roadmap with approval gates (Stages 0 to 2 free; 3 and 4 need cost, hosting and licence decisions). No monetization activated.

## 2026-12-06 · Session 4 · Stage 0 (no cost, not deployed)

Branches: `stage0/shared-core` (this repository, 2ce5d22) and `stage0/privacy-fonts` (`jyotisha-darshan`, 34f1661). CI passes on both.
- `shared/reference.json` is now the single source of the nakṣatra, syllable, sign and lord tables. `tools/sync_shared.py` writes the three copies here (byte-identical to the files before) and CI checks them and the course site's two copies.
- `shared/glossary.json` with a gating check over the visible Nepali and English text of the app, the course pages and the quiz banks. One avoided form was found (संख्या) and normalised on both sites.
- `docs/CHART-FILE-FORMAT.md` documents format 2; `tests/quality/chart_file.cjs` checks it and a reopen.
- Course site: fonts self-hosted, the Kundali privacy section added (same text as the preview), service worker cache v84, search index rebuilt. Course tests pass locally and in CI.
- Not done, waiting for the owner: which course repository is canonical, and one site or two.

## 2026-12-06 · Session 4 · Stage 1 (no cost, not deployed)

Branches: `stage1/links` (this repository) and `stage1/lesson-links` (`jyotisha-darshan`, built on `stage0/privacy-fonts`).
- App: `?example=lagna|istakala|dasha` opens an invented chart for a lesson, with a banner that names the lesson, says the birth is invented and links back; the banner goes away when the user edits the form. A "Related lessons" section under the results links eleven values to the course chapter that teaches them, in the user's language. Neither is printed.
- Course: chapters 2, 4 and 5 (both editions) link to the matching example.
- The चिना जाँच practice cases already linked from the course to the app (`?case=`); unchanged.
- New test `tests/quality/lessons.cjs` (in CI, with the course site checked out): examples open, banner text, 11 links per language, every linked lesson anchor opens visibly.
- Regression zero differences; UI 34/34; accessibility 30 checks; audit, chart file contract and planted 19/19 pass.

## 2026-12-06 · Session 4 · Stage 2 (no cost, not deployed)

Branch `stage2/consult` (on `stage1/links`). No change to the course site was needed: its intake form already downloads a local text copy.
- `dev/consult/index.html`: the practitioner's desk. Opens the intake copy (Nepali or English) and a chart file, shows both, checks that date, time and place agree, and saves notes as a file holding intake, chart and notes, which reopens later. Sends nothing; stores nothing in the browser. Kept under `dev/` so it is not published.
- `tests/quality/consult.cjs` (in CI): intake copies made by the course site's own form in both languages, a matching and a differing birth time, notes saved and reopened, no network requests, nothing stored.

## 2026-12-07 · Session 5 · Stage 3 and 4 structures, dormant

Owner: build the structure for paid courses, payments and a practitioner directory, but pay for nothing and switch nothing on until real enquiries arrive. Branch `dormant/stage3-4`; nothing deployed.
- `shared/offerings.json`: one source for the nine services and their fees (checked against both sites' fee pages in CI), regions, course editions, and four flags (payments, members edition, directory, marketplace), all false. `shared/offerings.js` is generated from it.
- Consultation desk: a quote builder from the same fee list (region, NPR/USD/CAD, discount, Nepali or English text, copy and print), saved in and restored from the notes file.
- `dev/modules/` and `tools/build_module.py`: lesson format, template, checks (fields, glossary, tradition note on interpretive lessons, teacher permission before a module citing class notes leaves draft); builds self-contained lesson pages and a ZIP for a course platform; refuses to write into the public site.
- `dev/directory/practitioners.json` and `tools/build_directory.py`: directory pages in the fee page's style, consented and listed practitioners only; writes nothing while the flag is off; `--preview` for review.
- Outside the repository: Enquiry and quote tracker (Sheet with launch triggers) and a Docs draft of the refund policy, client terms, code of conduct, vetting checklist, practitioner agreement outline, privacy additions and launch playbook.
- Tests: `tests/quality/quote.cjs`, `tests/quality/dormant_check.py`.
- Correction: GitHub Pages builds this site from the branch with Jekyll, so files under `dev/` (including the consultation desk) were reachable by direct address since Stage 2, though not linked, not indexed, and holding no data. `_config.yml` now excludes `dev/` and `dist-preview/` from the site; this takes effect when the branch is merged.
