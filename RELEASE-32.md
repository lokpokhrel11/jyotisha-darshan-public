# Jyotisha Darshan · Integration 32 · RC1

**Status: review candidate. Owner release approval and academic acceptance remain open.**

The starting point was main at 149db08 with Phase IV through 2501b5f. The handover supplied 28 patches covering milestones 1–26. The Integration 26 cumulative overlay provided the latest version of all patch filenames. The supplied main archive matched the corresponding baseline files. Integrations 27–30 were reconstructed from the owner's specifications. Their original ZIPs were unavailable.

## Start and review

Extract the cumulative archive. From the jyotisha directory run `python -m http.server 8000 --bind 127.0.0.1`. Open http://127.0.0.1:8000/ and try these paths.

| Route | Acceptance check |
| --- | --- |
| /index.html?chapter=2 | Change the house and follow both practice links |
| /study/#week-12 | Compare the two japa counts, mark the week and reload |
| /study/#dashboard | Check completion, recall ratings, responses and exam results |
| /study/#revision | Search लग्नेश or F025, then revisit a missed card |
| /study/#bhava-study-2 | Open the embedded chart, select a different record, compare incoming and outgoing aspects |
| /study/#bhava-exam | Start a mixed exam, miss a question, then use the review queue |
| /practical/#F021 | Read the chart, attempt the five exercises, inspect hints, reveal a solution and save a revision flag |
| /kundali/ | Independently reproduce the birth data using the documented settings |

## Milestones

| Integration | Commit | Content |
| --- | --- | --- |
| Recovery | 8f70f29 | Handover audit and preserved modules |
| 27 | 447e81b | Fifteen weeks in chapter order |
| 28 | 4f708f1 | Progress dashboard |
| 29 | 200acc2 | Search and targeted revision |
| 30 | 8673a0c | Interactive case selectors |
| 31 | 2a9a263 | Browser, calendar, astronomy, regression and source checks |
| 32 | Archive comment or git log | Candidate and acceptance documentation |

## Executed checks

- [x] 12 house modules, 1,190 flashcard cycles, 2,366 unique exam IDs and 1,934 distinct prompt texts. Checked answer presence, duplicate consistency and 1,176 generated aspect answers. Recall accuracy still needs editorial review.
- [x] Search, revision, exam reshuffling and scoring, local progress, all 27 embedded chart selectors and 600 worked solution reveals.
- [x] 120 fictional records, ten per house. BS conversion, weekday, rise, elapsed time, longitudes, ascendant, D1/D9, nakshatra and pada, Vimshottari and transit comparisons. The second Swiss binding shares the same underlying astronomical model.
- [x] Expanded study and case views in Chromium at 360, 390, 768 and 1440 px. Local link destinations from four entry pages and study fragments. Viewport captures in dev/study/evidence/screens.
- [x] Both preview calculator suites, 532 Kundali regression comparisons, traditional, UI, accessibility and navigation suites. For exact scope see practical/*results.txt and dev/study/evidence. No claim of complete WCAG conformance.

## Outstanding acceptance work

- [ ] In the private workbook review the 74 flagged blocks, then audit all remaining pages including 41 image placements. Reconcile each table and paragraph continuation, split compound rules and give each distinct teaching a reviewed ID. Check appendix corrections before approving new exercises. The 85 linked text blocks include headers and fragments, so this count is not a coverage percentage.
- [ ] Verify each legacy recall item, printed classical edition and verse against primary texts. Record variant readings. Resolve fractional and node traditions before treating either as Guruji's teaching. Keep supplemental rules labeled. Add cases for scenarios that lack one. Verify sensitive interpretations with an instructor.
- [ ] Expand beyond the selected daytime Kathmandu profiles if additional teaching scenarios require different locations or times. Validate with independent astronomical references and inspect dense chart labels. Complete assistive technology, cross-browser, offline and external-link checks.
- [ ] Obtain explicit owner approval before production changes. Keep the original PDF and private review files outside the public repository.

For regeneration and maintenance see practical/README.md, practical/LEDGER.md and dev/study/README.md. To reproduce a cumulative archive from a historical commit use `git archive --prefix=jyotisha/ -o ../candidate.zip COMMIT`. No production workflow was invoked.
