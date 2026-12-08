# Dependency and licensing audit, update of 8 December 2026

Preliminary. Builds on `LICENSING-INVENTORY.md` (6 December 2026), which remains the full inventory. This update adds what was built since, separates AGPL obligations from commercial licensing, and sets out an open-core option. It is not legal advice. No licence has been bought, applied or changed.

## 1. What changed since 6 December

| # | Component | Where | Licence | Notes |
|---|---|---|---|---|
| 21 | `tools/daily_panchanga.py` (daily post generator) | public repo, branch `starter/panchanga` | none stated yet; imports pyswisseph | Uses Swiss Ephemeris through pyswisseph, so it falls under the same AGPL condition as the app once published (it is, in a public branch). Add `tools/` to the AGPL scope. |
| 22 | `tools/namakshara.py` | branch `starter/namakshara` | as item 21 | As item 21. |
| 23 | `dev/kundali/tools/panchanga_card.cjs` | as item 21 | none stated | Uses Playwright (Apache-2.0) and the bundled OFL fonts. Fonts drawn into a PNG are fine under OFL. |
| 24 | pyswisseph 2.10.3.2 | installed with pip in CI and the scheduled task; not redistributed | AGPL-3.0 (wrapper of Swiss Ephemeris) | Only run, not shipped. Running AGPL code privately creates no obligation; publishing code that imports it is item 21. |
| 25 | nepali-datetime 1.0.8.5 | pip, generator and tests | MIT | Keep the notice if ever bundled. Not bundled. |
| 26 | tzdata (Python) | pip | Apache-2.0, data public domain | No obligation in use. |
| 27 | Playwright 1.63.0 | dev only | Apache-2.0 | No obligation in use. |
| 28 | Generated posts and image cards | Gmail drafts; later WhatsApp and Instagram | Your content | Program output is not covered by the AGPL. Posting on Meta platforms grants Meta a licence to host and display the content under their terms. |
| 29 | Hindi texts (post template, future sheets) | generator and docs | Your content once reviewed | Drafted by machine, reviewed by a person. Have the Hindi reviewer agree in writing (a short email is enough) that their corrections may be used in your material. |
| 30 | Consent text, starter kit, strategy document | Claude Docs | Your content | Keep private until you choose to publish. |
| 31 | External business review (pasted 8 December) | conversation only | Author unknown | Use its ideas; do not republish its text. |

## 2. AGPL obligations compared with the commercial licence

| Question | Under AGPL (current, free) | Under the Swiss Ephemeris Professional Licence (CHF 700 as read on 6 December; not bought) |
|---|---|---|
| Can you charge money? | Yes, for anything: services, courses, the app itself | Yes |
| Must the code be public? | Yes, for any software you distribute or offer to users over a network, including your own code that is combined with Swiss Ephemeris | No, for the Swiss Ephemeris part. sweph-wasm (the browser wrapper) is AGPL by its own author and would have to be replaced for a closed build |
| Does it cover course text, sheets, consultations? | No. These are not software. They stay under your copyright page | Not relevant |
| Does it cover output (charts, posts, PDFs)? | No | Not relevant |
| Hosted premium features built on modified code | The users of that hosted service are entitled to its source | No source obligation |
| App Store builds | GPL-family licences are widely held to conflict with Apple's terms | Possible, with sweph-wasm replaced |
| What you must do now | Put a licence on the app code and tools (AGPL-3.0-or-later), add a source link and third-party notices. This is the gap from 6 December and it is still open | Nothing, until a closed product is planned |

## 3. Open-core option

The calculation infrastructure stays public; education and personal services are where income can come from.

- **Public, AGPL-3.0-or-later:** `kundali/`, `dev/kundali/`, `tools/`, and the data tables in `shared/` that the code needs. Anyone may use, study and modify them, including competitors, provided they share their changes.
- **Your copyright, all rights reserved (as now):** course chapters, lesson text, worked examples, the encyclopedia's prose, festival course material, the consent text, the starter kit. Selected teaching pages could later carry CC BY-NC 4.0 if you want them shared widely; decide separately.
- **Services, not software:** nāmākṣara sheets, cinā preservation, workshops, consultations. No licence question arises.
- **What premium can mean without closing code:** live teaching, recordings, feedback on exercises, personal sheets, community, certificates of completion, institutional support and training. A paid calendar subscription is possible too, provided any modified code behind it is offered to its users.
- **Keeping the closed route open:** accept outside code contributions only with a contributor agreement that lets you relicense. Without it, a contributor's AGPL code binds you.

## 4. Content that you cannot license and must clear first

| Material | Status | Before any paid use |
|---|---|---|
| Guruji's teaching, notes and wording | The course chapters are built on the study notes; 9 files in the course repository refer to Guruji (no personal name). No written permission is on record | Ask Guruji for written permission covering the course, and how he wants to be credited, before charging for any course built on his notes. Facts and methods are free; his expression is his |
| Sūrya Pañcāṅga avakahaḍā table | Transcribed as a syllable list (facts), not an image | Keep it as a list with citation; do not reproduce the printed page. Finish the letter-by-letter check |
| CTEVT curriculum, university materials | Linked only | Keep to links |
| Classical texts | Public domain in the original | Record which edition each verse comes from. Use pre-1929 translations (Burgess, Sūrya Siddhānta, 1860) or your own |
| GeoNames, OpenStreetMap, fonts, nepali-date-converter | Licensed for reuse with attribution | Add CC BY 4.0 and "filtered" to the GeoNames credit (open since 6 December) |
| Brand name and tagline | Not registered | A free search of the Canadian trademarks database before printing materials; registration later only if the business grows |

## 5. Decisions for Lok (nothing done without approval)

1. Approve AGPL-3.0-or-later for `kundali/`, `dev/kundali/` and `tools/` only, with a root `LICENSE.md` that keeps all other content under the copyright page.
2. Decide when to ask Guruji for written permission, and what to ask for (use in free course, use in paid course, credit).
3. Keep the Professional licence on hold until a closed product (App Store build, white-label for an institution) is actually planned.
4. Ask the Hindi reviewer, when found, for written agreement on use of their corrections.
