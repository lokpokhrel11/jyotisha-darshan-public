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
