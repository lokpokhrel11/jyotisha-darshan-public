# Licensing inventory and recommendation (P0.3)

Prepared 6 December 2026 for approval. No licence has been applied to the repository. This is a factual inventory, not legal advice; a lawyer should review it before any commercial or app-store release.

## 1. Swiss Ephemeris: verified terms

Sources read on 6 December 2026: [Swiss Ephemeris information page](https://www.astro.com/swisseph/swephinfo_e.htm?nho2=4) and the [Professional License contract, edition September 2026](https://www.astro.com/swisseph/secont_e.pdf?nhor=276) (the PDF could not be opened in full from this environment; its opening sections were read through a search index).

- Swiss Ephemeris is dual-licensed: GNU AGPL or the Swiss Ephemeris Professional License.
- The developer must choose before distributing software that contains any part of it, and before activating a public service that uses it.
- Choosing AGPL carries the obligation to place the whole software project under the AGPL or a compatible licence.
- The Professional License, contract edition September 2026, costs CHF 700 for an unlimited number of projects developed or maintained by the licensee. It is bought from Astrodienst AG and requires a signed contract, countersigned by Astrodienst.
- Both licences allow the label "Swiss Ephemeris Inside".

Not yet verified (the full contract text could not be read here): termination terms, support and update terms, governing law, and the exact wording on server and web use. Read the full PDF before any purchase.

## 2. Inventory

| # | Component | Where | Licence | Source | Redistribution | Attribution required | Status and open questions |
|---|---|---|---|---|---|---|---|
| 1 | Swiss Ephemeris 2.10.03 (C library, Moshier mode) | Compiled into `kundali/assets/v2/vendor/wasm/swisseph.wasm`; also base64 inside `Jyotisha-Private.html` and the zip | AGPL-3.0 or Professional (dual) | github.com/aloistr/swisseph | Under AGPL: yes, with the whole project under AGPL-compatible terms and corresponding source offered | Keep copyright notices and licence text | AGPL text is shipped (`LICENSE-sweph.txt`). No Professional licence has been bought, so AGPL is the only licence that can apply. The app's own code carries no licence, which does not meet AGPL's whole-project condition. **This is the main compliance gap.** |
| 2 | sweph-wasm 2.6.9 (JS wrapper and WASM build) | `vendor/ephemeris.mjs`, `vendor/wasm/` | AGPL-3.0-or-later ([jsDelivr](https://www.jsdelivr.com/package/npm/sweph-wasm), [Snyk](https://security.snyk.io/package/npm/sweph-wasm)) | npm `sweph-wasm@2.6.9`, github.com/ptprashanttripathi/sweph-wasm | As item 1 | As item 1 | Corresponding source for the WASM build should be linked at the exact version. |
| 3 | JPL-based ephemeris files `sepl_18.se1`, `semo_18.se1` | Not in the app; downloaded by CI for the reference test only | Swiss Ephemeris licence terms | github.com/aloistr/swisseph/ephe | Not redistributed | n/a | None. |
| 4 | nepali-date-converter 3.4.2 | `vendor/nepali-date.mjs` | MIT ([npm](https://npmjs.com/package/nepali-date-converter)) | github.com/subeshb1/Nepali-Date | Yes | Keep the MIT notice (`LICENSE-nepali-date.txt`, present) | Compliant. |
| 5 | BS calendar table (month lengths 2000 to 2090 BS) | Inside item 4; app adjustment noted for 2062 | Comes with item 4 (MIT) | Library authors; published calendars as cross-check | Yes, as part of item 4 | As item 4 | Calendar facts are generally not protected by copyright, but the original compilers are not named. Years beyond published calendars (e.g. 2087) are projections. |
| 6 | Calendar comparison sources (Nepal Panchanga Nirnayak Samiti, Ashesh Patro, vedicmarga.com) | Cited by link only | Their own terms | Their websites | Not redistributed | Links already given | Do not copy tables from them without permission. |
| 7 | Birthplace list | `vendor/birthplaces.json` (8.4 MB) | CC BY 4.0 (GeoNames: [terms](https://geonames.org/export/)) | GeoNames Nepal extract and cities15000, filtered | Yes, with attribution | Credit GeoNames with a link, name the licence, and say the data was modified (filtered) | The offline edition's README names CC BY 4.0 and says the records were filtered. The web app's sources section credits and links GeoNames but does not name the licence or say the list was filtered; both should be added there. Extract date not recorded. |
| 8 | Ghodagaun coordinates | One record in item 7 | ODbL (OpenStreetMap) | openstreetmap.org/node/9695203425 | A single coordinate is very likely an insubstantial extract | "© OpenStreetMap contributors" with a link | Credit is present in the app. |
| 9 | Fonts: EB Garamond, Inter, Noto Sans Devanagari, Noto Serif Devanagari, Jaini, Tiro Devanagari Sanskrit, Tillana, Great Vibes | `assets/v2/fonts/` | SIL Open Font License 1.1 | Upstream font projects (file names follow Fontsource subset naming) | Yes, bundled with software | Keep licence files (present) | Compliant. Fonts cannot be sold on their own. |
| 9a | Cover picture: Raja Ravi Varma, Riddhi-Siddhi Ganapati (c. 1900–15) | `assets/v2/patrika-ganesha.jpg` | Public domain (artist died 1906; The Met Open Access) | The Metropolitan Museum of Art | Yes, in the janmapatrikā PDF | Keep the credit in README | Compliant. |
| 9b | Cover kalaśa photograph | `assets/v2/patrika-kalash.png` | Unknown: supplied by Lok, source not recorded | To confirm | Yes, in the janmapatrikā PDF | Record the source and licence, or replace with Lok's own photograph | **Open: confirm before activation.** |
| 10 | Google Fonts stylesheet on the course and public sites | Loaded from fonts.googleapis.com | OFL fonts; Google's service terms for the CSS | Google Fonts | Not redistributed | n/a | Privacy note: each visit sends the visitor's IP address to Google. Self-hosting would remove this. |
| 11 | Original app code (HTML, CSS, JS in `kundali/`, written for this project) | `kundali/` | None stated (all rights reserved by default) | This repository | Not granted | n/a | Conflicts with item 1 while Swiss Ephemeris is used under AGPL. Needs a licence decision. |
| 12 | Development tools and tests | `dev/kundali/` | None stated | This repository | Not granted | n/a | Uses Playwright (Apache-2.0) and pyswisseph (AGPL, development only, not distributed). Should take the same licence as item 11. |
| 13 | Course site and public site text, exercises, diagrams | `index.html`, `akshara-chakra.html`, `course.html`, `services.html` etc., and the jyotisha-darshan repositories | © 2026 Lok Pokhrel / ज्योतिष दर्शन, all rights reserved, with study and quotation permissions (copyright page, updated 29 November 2026) | These repositories | Only as the copyright page allows | As the copyright page says | Keep as is. Must not be swept into a repository-wide AGPL licence. |
| 14 | Classical Jyotiṣa texts and tradition | Course chapters and source maps | Methods, rules and facts are not owned by anyone | Classical texts and the living tradition | Free to teach | Cite the text or edition | Record the source behind each rule. (Updated 8 December 2026 at Lok's direction: the course rests on classical texts and tradition, not on a teacher's written work.) |
| 15 | CTEVT Prārambhik Jyotiṣī curriculum (2017) | Cited by link in `CALCULATION-STANDARD.md` | Government of Nepal CTEVT document; licence not stated | ctevt.org.np | Not ours to license | Cite | Only linked and described, not reproduced, as far as found. Do not copy its text or tables. |
| 16 | Classical texts | Sanskrit verses on the course home pages (7 in Nepali, 6 in English), rules cited from classical works | Ancient texts are in the public domain; modern critical editions, translations and commentaries may be protected | Various | Original text: yes; a specific modern edition or translation: only with permission | Cite the edition used | The edition behind each verse is not recorded. Translations on the site should be the site's own. |
| 17 | Sūrya Pañcāṅga avakahaḍā cakra | Referred to as a copy in the course standard (§5.6) | Publisher's rights may apply to the printed layout | Printed Sūrya Pañcāṅga | Uncertain | Cite | Check whether an image or a transcription of the printed table is published; if so, confirm permission or redraw from the underlying syllable list. |
| 18 | Supplementary university materials (Uttarakhand Open University, IGNOU eGyanKosh) | Cited by link | Their own terms | Their websites | Not redistributed | Cite | Linked only. |
| 19 | Author photograph `lok-pokhrel.jpg` | Public site | Own photograph (photographer to be confirmed) | n/a | n/a | n/a | Confirm the photographer has no reserved rights. |
| 20 | Practice cases, test births, icons | `cases.js`, `births-240.json`, `icons/` | Original to this project | This repository | Follows item 11 | n/a | The practice cases and 240 births are invented; no real person's data. |

## 3. Recommendation

Recommended: **licence the app code and its development tools under AGPL-3.0-or-later, and nothing else.**

1. Scope. `kundali/` and `dev/kundali/` only. Add `kundali/LICENSE` (full AGPL text) and a short `LICENSE.md` at the repository root saying which folders it covers and that all other content stays under the copyright page.
2. Third-party notices. Add `kundali/THIRD-PARTY-NOTICES.md` listing items 1, 2, 4, 7, 8 and 9 with their licences, keeping every existing notice. Add the CC BY 4.0 name and a "filtered" note to the GeoNames credit.
3. Source offer. Add a "Source code" link in the app footer and About section pointing to this repository at the deployed commit, and to sweph-wasm 2.6.9's source. Put the same notice inside `Jyotisha-Private.html` and the zip.
4. Content stays separate. Course text, CTEVT material and classical editions are not licensed by this step.
5. Professional licence later, only if needed. Buy it (CHF 700, current contract) only before a release that must be closed-source, such as an app-store build with proprietary parts, a white-label build for an institution, or a paid product whose code you do not want to publish. AGPL itself allows charging for the app or for services around it, provided users of the app can get its source.

Why: Swiss Ephemeris is already being distributed publicly without a Professional licence, so AGPL is the licence that applies to it today. Placing the app code under AGPL closes the gap with the least change, costs nothing, and keeps the Professional route open later. It also matches what the app already does in practice: its whole source is readable in the browser.

Alternatives considered:

| Option | Effect | Cost | Not recommended now because |
|---|---|---|---|
| Buy the Professional licence now | App code can stay all-rights-reserved | CHF 700 | Purchase is outside P0 authority, and nothing planned needs closed source yet |
| Replace Swiss Ephemeris with a permissively licensed engine | Removes the AGPL obligation | Large: new engine, full re-validation | Risks accuracy and the existing verification for no current need |
| Leave as is | No change | None | Keeps the compliance gap in item 1 |

## 4. Decisions needed

1. Approve AGPL-3.0-or-later for `kundali/` and `dev/kundali/` only, as scoped above.
2. Confirm that course content stays under the existing copyright page.
3. Record the classical text or edition behind each rule and verse.
4. Confirm the photographer of `lok-pokhrel.jpg`.
5. Confirm whether any other repository of the account (for example Sattva-Intelligence.ai) is published with GitHub Pages; this matters for both licensing scope and the shared-origin assessment.

## 5. Final recommendation, with the long-term commercial plans in view (6 December 2026)

Plans considered: paid educational access after the pilot, courses and teaching material, consultations and professional services, institutional or white-label builds, phone-store apps, and a possible multi-practitioner online platform.

### Track 1, now: AGPL-3.0-or-later for the app code only

- Scope: `kundali/` and `dev/kundali/`. A root `LICENSE.md` names these folders and says everything else stays under the copyright page.
- Add `kundali/THIRD-PARTY-NOTICES.md` (Swiss Ephemeris, sweph-wasm, nepali-date-converter, GeoNames, OpenStreetMap, the four fonts), keep every existing licence file, add the CC BY 4.0 name and "filtered" to the GeoNames credit, and add a "Source code" link in the app and inside the offline zip.
- Copyright line: © 2026 Lok Pokhrel. You hold the copyright in the app's own code, which is what lets you choose its licence and, later, offer it under other terms too.

What this allows commercially: consultations, courses, printed or paid teaching material, institutional training, support contracts and certification are unaffected, because they are not distribution of the software. Charging for the app itself is allowed, but every recipient may share it onward free, so the app is a weak thing to sell on its own. A hosted service built on modified AGPL code must offer its users the source of that modified version.

### Track 2, only when a closed product is planned

Triggers: an iPhone App Store build (GPL-family licences are widely held to conflict with the store's terms, and Apple removed GPL apps such as VLC in 2011), a proprietary online platform, or a white-label build for an institution that will not accept open source.

Steps, in order:

1. Buy the Swiss Ephemeris Professional licence (CHF 700, unlimited projects, contract edition September 2026) after reading the full contract.
2. Replace sweph-wasm. It is licensed AGPL by its own author; Astrodienst's Professional licence does not relicense someone else's wrapper. Compile the Swiss Ephemeris C sources to WebAssembly directly, or obtain the wrapper author's permission.
3. Offer the closed build under your own commercial terms, beside the public AGPL version (dual licensing). Versions already released under AGPL stay available under AGPL to whoever has them.
4. Have a lawyer review the store or platform terms before release.

To keep Track 2 open: accept code from other people only under a contributor agreement that lets you relicense it. Without that, their contributions would bind you to AGPL.

### Obligations that apply on either track

| Component | Obligation | Commercial use |
|---|---|---|
| Swiss Ephemeris | AGPL whole-project condition, or the Professional contract | Allowed on either track |
| sweph-wasm | AGPL; replace for a closed build | Allowed under AGPL |
| nepali-date-converter | Keep the MIT notice | Allowed |
| Fonts (OFL 1.1) | Keep licence files; fonts not sold on their own | Allowed |
| GeoNames | Credit, licence name, note of changes | Allowed |
| OpenStreetMap | "© OpenStreetMap contributors" | Allowed |

### Content we cannot license

The CTEVT curriculum; modern editions and translations of classical texts; tables copied from a printed Sūrya Pañcāṅga; the university materials linked from the course. None of these may be placed under AGPL, a Creative Commons licence or a commercial licence by us. Course text written by you stays all rights reserved under the copyright page; a Creative Commons licence for selected teaching material can be decided separately later.
