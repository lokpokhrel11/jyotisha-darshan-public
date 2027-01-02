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

## 2026.12.21-f1 · Nepali chart reading
The optional overview reuses D1/D9 and the shared practice-chart facts, full aspects, and Vimshottari period sequence. Selected-date transits use noon UTC with the chart's ayanamsha. Manual entries have no verified birth UTC. No new network endpoints, storage or changes to the existing paid PDFs. The separate print view omits identifying inputs. Run node tests/ui/faladesh.cjs from dev/kundali for the 120 fixtures, Mithun model, period boundaries and browser paths.

Classical cross-check: Varāhamihira, Bṛhajjātaka, Oriental Books Reprint Corporation, 2nd ed. 1979, GRETIL transcription by Mizue Sugita, https://gretil.sub.uni-goettingen.de/gretil/corpustei/sa_varAhamihira-bRhajjAtaka.xml (BJ_01.06, BJ_01.13, BJ_02.01, BJ_02.13, BJ_02.16–17, BJ_10.01–03). Career examples are selections. No ranking of the three bases. Only positional indicators are shown, no full shadbala. Guruji references use § sections. Remedial practices are optional selections from §12.1–2. No node aspects, rule 3 neechabhanga, event timing claims, or unverified mantras.

## 2026.12.28-p1 · Birthplace search for Nepal
- Before: the search needed the exact listed spelling. इटहरी, "Itshari Sunsari", "Itahari Sunsari District" and "Itahari-4" all failed; 1,826 Nepal records had no district.
- Now: Nepali script, ward numbers, words such as जिल्ला, and small spelling slips are accepted. A differing spelling is always confirmed by the person. If a village is not listed, its district's local levels are offered. All 753 local levels and 77 districts are included, with former names where the boundary data has them.
- The calculation is unchanged. Test: `npm run test:places` (add `-- --all` for every listed village).

## 2026.12.28-p2 · Birthplaces abroad
- "New York", "Vancouver, BC, Canada", "Dallas, TX" and "London, UK" are found; states and countries are read in full or short form, and common cities in Nepali. A differing spelling is confirmed by the person.
- Fixes a fault of p1: "New York" was offered the municipalities of Gorkha, because York and Gorkha sound alike. A sound-alike district must now start with the same sound, and a state or country abroad is not read as a misspelt district.
- Known limit: where a state has two towns of one name, the larger is taken. Very small places (under about 1,000 people) are not listed; use a nearby town. The calculation is unchanged.

## 2026.12.28-p3 · Missing translation
The line on personal readings under the charts was Nepali in every language. English and Hindi added.

## 2026.12.28-p4 · Three highlights
`highlights.js` shows three short highlights under the charts (character, work or learning, present mahādaśā), one open question and the private consultation with its fees. Traditional associations only, worded for the public app; the private consultation material stays out. Under 18, learning replaces work and marriage is left out. Not shown for charts entered by hand, and not printed.

## 2026.12.28-p5 · Written faladeśa PDF
A 3 to 4 page reading that Lok writes himself, requested by email (CA$45, NPR 2,000, INR 1,500). Shown with the consultations, in the services list and under the highlights, and on the main site's price list. The app does not write or contain the reading.

## 2026.12.28-p6 · Delivery time for the janmapatrikā PDF
The services list now says the code comes by email, usually within 24 hours (it said right after payment).

## 2026.12.28-p7 · One question, one answer
A short written answer from Lok to a single question, requested by email (CA$15, NPR 700, INR 500); the fee comes off a consultation booked later.

## 2026.12.28-p8 · Card to share, link preview
`share-card.js` makes a square picture with the lagna, nakṣatra and one line, plus an optional typed name. No birth date, time, place or chart on it. Buttons share or save the picture and open WhatsApp or Facebook with the app's link. `index.html` now has a title, description and picture (`share-preview.jpg`) for link previews.

## 2026.12.28-p9 · A real PDF file
The paid PDFs were only a print window, which some phones and in-app browsers cannot save from. `pdf-file.js` now makes a PDF file on the device (each sheet drawn as a picture), with buttons to save or share it. Printing stays as a second choice.

## 2026.12.28-p10 · Packs for jyotiṣīs
A code can now carry a number of PDFs (P10 a pack of ten, P03 the free trial), tied to the jyotiṣī's name. Each different PDF uses one; making the same one again is free. Price a fifth of ten janmapatrikā PDFs (CA$40, NPR 1,000, INR 1,000). The yearly licence stays. With either code Lok's own offers and the highlights are hidden, so clients do not see them. Known limit: there is no server, so the count is kept on the device, and clearing the browser's data clears it.

## 2026.12.28-p12 · Pre-launch audit (p11 was never released)
Branch `prelaunch-audit`, not deployed. Evidence and commands: `docs/qa/PRELAUNCH-2026-12-28.md`.
- Practice charts: the summary, chart and exports come from one record; "Practice only" label above D1, in prints, on every PDF sheet and in the saved file; "Start my own chart" clears everything.
- Names typed for one client's PDF cover no longer reach the next client's cover; request emails drop an earlier chart's details.
- Calculation output (rows in `CHANGES-OUTPUT.md`): lunar year for January births in Mārgaśīrṣa; sunrise on days whose midnight is missing or repeated; automatic sunrise kept after manual entry; iṣṭakāla counted in real time across a clock change.
- Clock changes: separate messages for a time that never happened and one that came twice, naming the two offsets.
- "Clear all details", privacy page corrected, forms not remembered by the browser.
- Phone: 44 px targets, focused field clear of the bottom bar, "Try again" when loading fails, ephemeris fetched before the first chart, 157 KB less before the app is ready.
- Found while making the before and after pictures: a chart made by typing one's own positions over the practice sample stayed marked as invented. The label now ends when every invented position has been replaced, or when the chart is calculated automatically.

## 2026.12.29-p13 · Two independent audits (p11 and p12 were never released)
Branch `prelaunch-audit`, not deployed. The audits looked at p10; 447 births and a website review.
- Already corrected in p11: Śaka and Vikram year (47 of the 447), weekday and sunrise at the 1986 clock change (3).
- New in p13: daśā ends are true moments read on the birthplace's calendar; the running period is right to the minute from any device; lengths never show 30 days; hand-entered sunrise counted in real time; varṣaphala and milān follow the same clock; "prepared on" and "printed" use the reader's own date.
- Website: an error from opening a file is shown on every page; the free print has no menus or empty locked sections; saved files are named by record code, not birth date; Save and Print on the Summary; 44 px header links; the home page separates photo reading from calculation on the device.
- Why the older tests missed the daśā dates: the reference checks allowed 1.5 days. `tests/audit/` allows none.
- `tests/audit/make_fixture.py` builds the 447 births from the auditors' two tables. Their written report arrived damaged and was not read.

## 2026.12.29-p14 · Independent retest of p13 (p13 was never released)
The auditor retested p13 (`6fa6212`): 447 births and 1,115 Nepal clock cases with no difference, and one fault left.
- A birth still to come was shown with a current mahādaśā. One shared lookup, `runningIndex` in `milan-calc.js` (start included, end not included), now serves the print summary, timeline, glimpse and matching report. Before birth the summary says "First mahādaśā at birth"; matching shows no running period and names the first as next.
- Found beside it: the varṣaphala for a birth still to come covered the year before the birth. It now covers the first year.
- `tests/audit/time.cjs`: fixed-clock checks a second either side of birth and of the first change, and after the last period, in three languages, in the printed PDF and in matching. `tests/audit/nepal.cjs`: 276 of the auditor's Nepal cases.

## 2026.12.29-p15 · Names on the paid PDFs (independent premium audit)
Branch `p15-cover-names`, not deployed. No calculation, order number or unlock code changed.
- Cover names were kept against a key made from the birth details, without the UTC offset or zone, so two unnamed births that looked alike shared them. Each chart made or opened, and each pair matched, now has its own session number; names belong to that number. A language change keeps it. The number is in memory only.
- An erased name came back from the chart. The chart's name is now offered once; after that an empty box stays empty in the sample, on reopening and in the PDF. In matching an erased name is left out of every sheet, which then say groom and bride.
- Beside it: the name typed on the share picture stayed for the next chart; an earlier pair's report stayed open while a new pair was being matched. Both corrected.
- `tests/audit/premium.cjs`: real downloads of the three PDFs in three languages, each sheet compared as a picture with the same PDF made in a new session.

## 2026.12.29-p16 · Licence, purchases panel, policy pages; new address and hosted checkout prepared, not switched on
Approved by the owner on 29 December 2026: the licence and publication on the present address. The Cloudflare move and the payment links are not approved yet.
- Licence: AGPL-3.0-or-later for `kundali/`, `dev/kundali/`, `tools/` (`LICENSE.md`), notices and `licences.html` from `make_licences.py`, source links by version tag, engine source kept in `third-party/`. The engine rebuilds byte for byte (`rebuild_engine.sh`).
- New address: `SITE_URL=... npm run build` writes the address everywhere and adds the Cloudflare files; `MOVE_TO=...` builds the old site with its notice. The service worker stores redirected answers as plain ones and retries a dropped file.
- Purchases: `purchases.js` saves, opens and moves codes and counts, never birth details.
- Checkout: `checkout.js`, `live: false`. Random KK references. The private code page cannot make KK codes yet.
- Sales pages from `make_policies.py`; `--publish` refuses if the address or phone is missing.
- Known, since before p14: in about 1 of 13 test runs an update is fully downloaded but waits for the next visit before it takes over.

## 2026-12-29 · p17 · Ways to pay, in order, for each country (branch `payments-p17`)

- The order window lists the ways to pay by country, best first: Nepal, bank transfer inside Nepal; Canada, Interac e-Transfer, card, PayPal; India, card at the price for India, PayPal; other countries, card, PayPal. The order is in `PRIORITY` in `checkout.js`. A way that is not ready is left out.
- Canada is a choice of its own in "Where are you paying from?". Prices are those of the other countries. Only the word `ca` or `other` is remembered.
- Cards stay switched off (`live: false`). Interac appears when `interac` holds an email address; it does not need `live`.
- With Interac or cards the buyer writes a random KK reference, not the order number. Codes for order numbers still work.
- India no longer sees the bank account in Nepal, or "UPI", which was never available. Nepal no longer sees eSewa and Khalti, for which there was no account. The fees pages no longer offer crypto, which had no link.
- Prices, order numbers and codes are unchanged. No calculated value changed.
- Tests: `tests/launch/payments.cjs`.

## 2026-12-29 · p18 · QR of the bank account for buyers in Nepal (branch `nepal-qr-p18`)

- `nepal-qr.js` holds the QR of the Everest Bank account already shown (the owner's own QR, read and drawn again from the same text). It appears with the bank transfer for Nepal, in the order window and with greeting cards, and on the fees pages. It can be saved, for paying from the same phone.
- No price, order number, code or calculated value changed.
- On a phone the account number comes first with a button to copy it, and the QR is folded away. On a computer the QR comes first.

## 2026-12-29 · p19 · Free edition: paid services switched off

- One switch, `python3 tools/services_mode.py soon|open`: `data-services` on `<html>` in the app, and `<!--svc-->`/`<!--soon-->` blocks on the website. Shipped as `soon`.
- Off: every price, order button, payment, donation link, the services tab, greeting cards and the locked-section teasers. On Home, a short note on the planned handwritten lokta chinā, which says there will be a fee.
- Kept: all free tools; codes, packs and licences bought earlier (More > "Do you already have a code?"). Old links to services open the plan.
- `tests/launch/free.cjs` tests the app as shipped. The older suites are served with services open, so the way back stays tested.

## 2026-12-29 · p20 · The plan on Home names four things to come

- Handwritten lokta chinā, a detailed janmapatrikā, personal consultations, more lessons; individual work may carry a fee, told beforehand. Same text on the website. No price anywhere. The last "Prices and delivery" links in the policy pages' footers are gone.

## 2026-12-29 · Photo reading switched off for now (2026.12.29-p21)

- Lok's decision before temples share the link: the optional reading of a chinā photo with Claude is hidden in the public app. The app may no longer connect to any other site (Content Security Policy). Values can still be typed by hand and compared.
- `tools/photo_mode.py off|on` is the switch: app, Home sentence and both privacy pages. The offline file follows the app. Older suites are served with it on; `tests/launch/free.cjs` and `tests/ui/single.cjs` cover it as shipped, off.
- The private site keeps photo reading: run `photo_mode.py on` when this version is carried over there.

## 2026-12-29 · Indian villages in the birthplace search (2026.12.29-p22)

- A friend of Lok's, born in Makailum, Karbi Anglong, Assam, could not find his village. The list had 94 places in Assam and about 4,900 in India.
- New: about 551,000 Indian towns, villages and hamlets in 640 districts (`vendor/india/`, 21 files, 17 MB), from OpenStreetMap, the DataMeet village maps and India Post. One search downloads the index and one file, only when the main list has no match. Coverage is fullest where DataMeet has village maps, thinner in Assam (4,754), Uttar Pradesh, West Bengal and the north-east.
- Names of districts and states are read in English and Nepali, old and new. A village not in the list brings up the towns of its district.
- Mokoilum (census village 295695, also Makoilum, Makailum, मकैलुम) was in none of the sources and is set by hand at 25.63, 92.57, good to about 2 km.
- The offline file does not carry this list, as with the worldwide one.

## 2026-12-30 · Share previews for the website and course page

- `share-home.jpg` and `share-course.jpg` (1200 × 630) drawn for this site with its own fonts; Open Graph tags on `index.html`, `course.html` and their English pages. No change to the app or its version.

## 2026-12-30 · Śāstrīya janmapatrikā: Sanskrit statement, gotra and family (2026.12.30-p23)

- From Lok's Janmapatrika Sanskrit Package v2, reviewed first: `docs/patrika/SANSKRIT-REVIEW.md` lists what was corrected and what still needs a paṇḍit.
- The PDF has 11 sheets instead of 10. New: birth statement in Sanskrit with its meaning, family page, sunset, dinamāna and rātrimāna, ayana and season, pūrṇimānta month beside amānta, daily motion and star lords, bhukta and bhogya for the three daśās. Same design.
- `gotras.js` (110 spellings) and `patrika-sanskrit.js` hold text only. A gotra is printed only after the family ticks that it is theirs; an edit takes the tick back. Family details live in memory for one chart and are dropped with it.
- Engine: existing values unchanged. Added beside them: sunset and next sunrise, whether a neighbouring month is added, indexes of tithi, karaṇa, yoga and weekday, and the split of the daśā at birth.
- Tests: `tests/patrika/text.mjs`, `family.cjs`, `almanac.cjs`.

## 2026-12-30 · BS dates on a phone's number keypad (2026.12.30-p24)

- Reported by Lok: in kuṇḍalī milān a BS date could not be entered, because the number keypad has no hyphen or slash. `date-keys.js` puts the hyphens in while digits are typed, in the milān form and the birth form. Hyphen, slash, dot and space still work.
- Turning the phone after changing the birth form no longer raises a hidden script error (`redrawCharts`).
- Test: `tests/ui/datekeys.cjs`.

## 2026-12-30 · One more plan: preserving old chinās (2026.12.30-p25)

- आगामी योजना gains a block with a real one: the opening of a 1770 scroll (Ms. Indic 3, University of Pennsylvania, no copyright in the United States). No price and no date.

## 2026-12-31 · Source link out of the footer (2026.12.31-p26)

The source link is no longer in the footer of every screen. It stays in थप → स्रोत कोड र इजाजतपत्र and at the top of licences.html, because the AGPL (Swiss Ephemeris) requires the source to be offered to users.

## 2026-12-31 · The glimpse rewritten (2026.12.31-p27)

The owner found the glimpse stiff and flat. Each line is now said plainly, by lagna and by house (work, or learning under 18; the running mahādaśā), with the placement it rests on in small print. The closing question had been hidden together with the offer when paid services were switched off; it now stays. The rules are unchanged: no illness, death, loss or dated events, and it says that it is only a glimpse and not a fixed prediction.

## 2026-12-31 · Three Sanskrit terms in the janmapatrikā PDF (2026.12.31-p28)

इष्टकाल, स्पष्टग्रहाः and दशाविवरणम्, to match the lokta form. See docs/patrika/SANSKRIT-REVIEW.md. No number changes.

## 2027-01-01 · Print on a dark phone (2027.01.01-p29)

A chart printed from an iPhone in dark mode came out with dark boxes, pale text and the phone's stacked tables. The later dark colour block had overridden the print colours, and the narrow-screen rules also matched the paper width. Paper is now always light, the narrow-screen rules apply to screens only, and the drawn charts switch to light before printing. Permanent test: tests/ui/print.cjs. No number changes.

## 2027-01-01 · Details stay when asked (2027.01.01-p30)

Leaving for another website and returning lost everything typed. A tick under the chart form and under the matching form, "this is my own phone or computer", now keeps the work in that browser and reopens it at the same place. Unticked, nothing is written, as before (tests/ui/privacy.cjs is unchanged). Unticking or "Clear all details" deletes both the data and the permission. The privacy page says so in Nepali and English. Permanent test: tests/ui/resume.cjs. No number changes.

## 2027-01-02 · Hidden price list: lokta prices and US dollars (2027.01.02-p31)

Paid services stay switched off; nothing here is visible until they are opened. Lokta janmapatrikā: standard CA$80 (six sheets, red thread), premium CA$150 (six sheets, wooden rod) and a new full edition CA$250 (ten sheets, wooden rod). The descriptions now match the printed forms: coloured border on every edition, details written by hand. Canada sees CAD; the USA and all other countries outside South Asia see USD, which is the CAD price at a fixed 0.70, rounded up to a whole dollar (one constant in checkout.js, repeated on the website pages). Nepal and India keep their prices; Bangladesh, Sri Lanka, Pakistan, Bhutan and the Maldives start on the India price. Separate, empty slots for USD checkout links, so a CAD link can never be shown beside a USD price. Permanent test: tests/ui/prices.cjs. The three lokta janmapatrikā editions have their own US prices, US$59, 115 and 189, which also cover cross-border payment and customs handling. No astronomical number changes.

## 2027-01-02 · p32 · Jeṭh 2062

- BS 2062: Baiśākh and Jeṭh have 31 days each (30 and 32 before). A birth entered as Jeṭh 2062 was cast one day early. Evidence: Supreme Court judgments dated Jeṭh 26, रोज ५ and Jeṭh 27, रोज ६ (nkp.gov.np 2305, 2295). The same rule reads Baiśākh 15 and Asār 1 correctly.
- Online calendars disagree on this month, so the court dates decide.
- Births entered in AD were always right; only the BS date shown beside them changes for 14 May to 14 June 2005.
