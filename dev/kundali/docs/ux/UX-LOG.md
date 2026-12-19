# Kundali Kaksha UI/UX development log

Branch: `ux/redesign`. Audit, design system and roadmap: the "Kundali Kaksha UX redesign" doc. Nothing here is live until Lok approves a merge.

## 2026-12-17 · UX-0 and UX-1

- Baseline commit `180cff6`. Full suite: regression 240 births and 26 features, 0 changed; traditional 10/10; UI 34/34; update 15/15; upgrade 6/6; accessibility 28/30 (kicker contrast), fixed on `fix/kicker-contrast`, live as `1cfba2a` with Lok's approval.
- Measurements: a finished chart on a 390 px phone is 18,993 px tall (about 24 screens).
- Prototypes (six screens) approved by Lok. Five destinations approved.
- Heading fonts: Lok chose Jaini for Kundali and chinā main titles and Noto Serif Devanagari for general headings. The Jaini Purva sample shown first was a fallback font (broken path); the corrected sample was sent and the choice for other decorative headings is open.

## 2026-12-17 · UX-2 navigation shell

- Bottom bar (phone) and top bar (wider screens): गृह · कुण्डली · सेवा · सिक्नुहोस् · थप.
- New Home view: two primary actions, four tiles, heritage link, privacy promise. The app now opens on Home; `?case=` links and shared `#…` links still open their view.
- Milān and naming are views inside कुण्डली; the gift panel is inside सेवा (their tab stays lit).
- Learn view: practice cases and lessons, moved from the chart view unchanged (same ids).
- More view: Guru, validation notes, sources, moved from the chart view unchanged.
- Moving to another view adds a history entry, so the browser back button returns to the previous view.
- No calculation code changed. Files: `kundali/index.html`, `assets/v2/tabs.js`, `assets/v2/style.css`, `assets/v2/i18n-dict.js`, `sw.js`.
- Not yet done: left rail on desktop (top bar kept for now), heading fonts.
- Tests after UX-2: regression 240 births and 26 features in Nepali and English, 0 changed; traditional 10/10; UI 34/34; update 15/15; accessibility 30/30; upgrade 6/6; quality audit PASS.
- Test harness change: since the app now opens on Home, `tests/lib/harness.cjs` gained `showChartView()`, which clicks the कुण्डली tab before using the birth form, as a person would. `update.cjs` and `upgrade.cjs` call it after load. No expected values changed.
- Page height at 390 px, Nepali: empty chart view 5,165 → 2,554 px; finished chart 18,993 → 16,309 px (results sections come in UX-5); Home 1,600 px with both primary actions inside the first 440 px. No horizontal overflow at 320, 390, 768 or 1440 px.

## 2026-12-17 · Heading fonts

- Lok's choice: Jaini for the Kundali and chinā main titles; Jaini Purva for lokta products and the PDF documents (janmapatrikā, milān and varṣaphala share one stylesheet); Noto Serif Devanagari for every other heading; Tiro for verses and the Guru name.
- Added `fonts/jaini-purva-devanagari-400-normal.woff2` (SIL Open Font License, `LICENSE-Jaini-Purva.txt`), its @font-face, and a font-load line before printing.
- Checked: the janmapatrikā PDF prints 10 pages with Jaini Purva embedded. Full suite passes (regression 0 changed; 10/10, 34/34, 15/15, 30/30, 6/6).
- Known: the sample thumbnails of the PDFs on the सेवा tab are pictures made earlier, so they still show Jaini until they are remade.

## 2026-12-17 · UX-3/UX-4 birth form

- Steps shown above the birth form: जन्म विवरण · गणनाको आधार · कुण्डली (step 3 lights when a chart is shown).
- New "गणनाको आधार" box above the button: calendar, time method, time zone rule, planet source, ayanāṃśa, Rāhu and sunrise, updated live from the form (`assets/v2/form-guide.js`, read-only, stores nothing).
- "विस्तृत फारम (ज्योतिषीका लागि)" switch opens every option on one screen (the same fields).
- Audit fixes: the clock/iṣṭakāla field spans the full row (time boxes no longer cut to "घ"); region buttons 44 px tall; no horizontal overflow at 320 px on the gift view (lokta cards and gift table); "क्यानडा" corrected to "क्यानाडा".
- Kept as a live summary rather than a separate "Next" screen, so one tap still makes the chart and no entered value can be lost between screens.
- Tests: full suite after the form change (regression 0 changed; 10/10, 34/34, 15/15, 30/30, 6/6); UI and accessibility again after the overflow fixes (34/34, 30/30).

## 2026-12-17 · UX-5 results workspace

- Results grouped into sections: सारांश (charts, key values, next steps), ग्रह र भाव, दशा (with sensitivity and consultation), KP (shown only when present), गणना विवरण (basis, record, save/print). Bar above: जन्म विवरण · सारांश · ग्रह र भाव · दशा · KP · गणना विवरण · चिना जाँच.
- Under 1024 px: once a chart exists, the chart view shows one part at a time (form, one results section, or the chinā check). The Ganeśa hero and the chinā hint hide. Wider screens keep every section on the page and the bar jumps to it. Printing always shows everything. (`assets/v2/results-sections.js`, CSS only otherwise.)
- Phone page with a finished chart (390 px, Nepali, practice case 1): 18,993 px at baseline → 2,994 px on सारांश; ग्रह र भाव 3,399; दशा 4,871; गणना विवरण 3,213.
- Tests: full suite passes (regression 0 changed; 10/10, 34/34, 15/15, 30/30, 6/6). The regression harness runs at 1280 px, where every section stays visible.
- Known: a lesson example that points to a value outside the shown section opens on सारांश; tap the section to see it.

## 2026-12-17 · UX-6 chinā verification

- Findings first: under the one-line verdict, a row of counts by kind of finding, using the check's own statuses: मिल्यो, जन्म विवरणको फरक, विधि फरक, फरक, हिसाब त्रुटि, माथिको फरकको असर, अनिर्णीत. Only kinds present are shown. Counting only; no status is decided differently (`check.js`, display block before the what-if table).
- Photo reading (needs the person's own Anthropic API key) is now collapsed by default; it still says वैकल्पिक.
- On phones the check is its own view (from the bar's चिना जाँच, Home's "पुरानो चिना जाँच्नुहोस्", or the results).
- Section bar labels translated (Summary, Planets and houses); only the current item is highlighted.
- Checked on the three practice cases: offset-1983 → 2 match, 2 birth-detail difference, 4 carried; tradition-1990 → 4 match, 2 method difference, 2 carried; unresolved-1961 → 2 match, 2 carried, 2 unresolved. Verdict lines unchanged (T-china tests pass).
- Tests: full suite passes (regression 0 changed; 10/10, 34/34, 15/15, 30/30, 6/6).

## 2026-12-17 · UX-7 services catalogue

- सेवा opens on a catalogue in seven groups: डिजिटल रिपोर्ट, व्यक्तिगत परामर्श, विवाह र परिवार, नवजात शिशुको नामकरण, सम्पदा र चिना पुनर्लेखन, शुभकामना कार्ड र उपहार, ज्योतिषीका लागि. Each item shows the regional price (same `data-price-*` fields), what you receive, how it is delivered, a details link and, where one exists, the same order email as before.
- "विवरण हेर्नुहोस्" opens that item's detail block (PDF products, other services, licence page) on its own; "← सबै सेवा" and the सेवा tab return to the catalogue. The flat price table it replaces is gone; no price changed.
- Back button: details, results sections and the check view each get a history entry (`e.newView` marks such clicks for `tabs.js`).
- A bug found while building, before any test run: a page loaded with no `#…` address stopped the app loading (a check in `services-view.js` passed an empty string to `contains`). Fixed, and a new navigation test (`tests/ui/nav.cjs`, 16 checks, now part of `npm test`) loads the app without an address.
- Region check: CA$, NPR and ₹ prices shown for Canada/other, Nepal and India; the lokta item is hidden for Nepal and India as before.
- Phone heights: सेवा catalogue 3,846 px (before: 6,503 px for the old सेवा tab).
- Tests: full suite passes (regression 0 changed; 10/10, 34/34, 15/15, 30/30, 6/6) plus navigation 16/16.

## 2026-12-17 · UX-8 daśā timeline and PDF samples

- Daśā timeline above the Viṃśottarī table: the nine mahādaśās drawn to scale from the same rows as the table, the running period filled in madder, "आज" marked. On phones the line scrolls sideways and opens at today. The table is unchanged. Light, dark and print styles.
- PDF sample pictures remade from real prints with the new fonts: `patrika-thumb.jpg`, `milan-thumb.jpg`, `varsha-thumb.jpg` (sheet 1 of each) and `patrika-sample.jpg` (sheets 1, 4 and 10). Sample data only (invented names). All three PDFs embed Jaini Purva.
- Section bar: on wide screens the scroll position decides the highlight; on phones the chosen section does (no more two highlighted items).
- Reviewed and left as they are: milān already shows the 36-point aṣṭakūṭa breakdown by kūṭa; naming already separates the free nāmākṣara from the paid package; the lokta collection already has product photos and specifications.
- Tests: full suite passes (regression 0 changed; 10/10, 34/34, 15/15, 30/30, 6/6, navigation 16/16).

## 2026-12-17 · UX-9 device and accessibility pass

- Matrix (`tests/ui/device-pass.cjs`): widths 320, 360, 390, 430, 768, 1024, 1440; phones also in landscape; Nepali everywhere, English and Hindi at 390 and 1440; dark theme at 390; reduced motion on. Each run visits the five views, a finished chart's five sections, and a chinā check. 214 view checks.
- Results: no horizontal overflow, no content under the bottom bar, no page errors in any run. Keyboard: 25 tab stops on Home, each with a visible focus mark. Birth details kept after moving to another view and back.
- Fixed in this pass: smooth scrolling now respects "reduce motion" (JS and CSS); the calculation-basis list wrapped off the screen at 200% text size; the photo-consent checkbox is now 24 px (its whole label is clickable).
- Remaining under 44 px: none in the measured views except that checkbox (meets the 24 px minimum of WCAG 2.2 target size).
- Tests: full suite passes (regression 0 changed; 10/10, 34/34, 15/15, 30/30, 6/6, navigation 16/16).

## Release readiness (branch `ux/redesign`)

- Ready to go live: UX-2 to UX-9 and the fonts. Every calculation output is unchanged against the 240-chart and 26-feature reference set in Nepali and English; prices, codes and order emails are unchanged.
- Not done: the desktop left rail from the prototype (the top bar is kept; built later on branch `ux/desktop-rail`, see below); Capacitor packaging and app-store work (not started, needs approval); a separate "Next" screen in the birth form (a live summary is used instead).
- Before going live: Lok to look through the branch on his phone. Going live needs his explicit approval.

## 2026-12-19 · Desktop left rail (branch `ux/desktop-rail`, from main ddeaf04)

- Requested by Lok on 19 December 2026 ("Build the rail"), from the desktop prototype. Not merged, not deployed.
- At 1024 px and wider the five destinations (गृह · कुण्डली · सेवा · सिक्नुहोस् · थप) move from the bar under the header to a column on the left: 200 px wide, 220 px from 1280 px, fixed under the header and reaching the bottom of the screen, icon and label on each item, 44 px or taller. The page content, the chart section bar and the footer start to its right.
- Kept as it is: the header across the top (brand, language, file, offline edition, support, theme), so no control moves; the bar under the header from 761 to 1023 px; the bottom bar on phones. The prototype also put the brand, language and theme inside the rail; that was left out so nothing in the header changes.
- CSS only (`style.css`, one block at the end); no markup, script or calculation change. `sw.js` regenerated.
- New test `tests/ui/rail.cjs` (in `npm test` and CI): rail geometry at 1440 (Nepali light, English dark), 1280 (Hindi) and 1024 (Nepali); each destination clears the rail; the chart section bar sits right of it; no horizontal overflow; no rail at 1023, 768 and 390. Screenshots in `tests/ui/a11y-out/rail-*.png`.
- `device-pass.cjs`: the "nothing under the bottom bar" check now applies only to a bar fixed at the bottom, so the rail is not counted as one.

## 2026-12-19 · Services page made shorter and easier to buy from (branch `ux/seva-catalogue`, from main f9c59fd)

- Requested by Lok on 19 December 2026: the सेवा page was too wordy; make it more attractive so visitors click and buy. Not merged, not deployed.
- Catalogue view now: a short header (one heading, one sentence, true trust points: PDF languages, handwritten lokta where sold, calculation on the device, payment methods for the chosen country), the country picker, three main services with pictures (janmapatrikā PDF, kuṇḍalī milān report, handwritten lokta janmapatrikā, the last only for North America), then eight one-line rows in three groups (consultations; family and occasions; chinā restoration), each with its price and one action button. The yearly licence sits in its own strip, followed by three ordering steps and an email link for questions.
- Cut: the second line on every row (delivery method), the separate "see details" link on each row (the service name is now the link), and the seven group headings (now three).
- Unchanged: every price and the region logic (same `data-price-*` hooks), every order email (same `data-order-mail` kinds), the detail blocks (product cards, more services, licence page), unlock codes. No made-up counts, ratings, testimonials, discounts or deadlines.
- Translations: 38 new strings in English and Hindi. `sw.js` regenerated.
- New test `tests/ui/seva.cjs` (in `npm test` and CI) at 390, 768, 1280 and 1440 px in Nepali, English and Hindi, light and dark; `nav.cjs` now finds the licence link by its address.
