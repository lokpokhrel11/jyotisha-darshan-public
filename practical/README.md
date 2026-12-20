# Phase IV review build

Start at /practical/ from an HTTP server at repository root. Use #H1 through #H12 for a house and #F001 through #F120 for a chart. The dashboard and both public lessons also link here. Draft answers, revision flags and bookmarks stay in localStorage on the same origin. Avoid personal data on shared devices. Clearing site storage deletes these entries. A nonblank response counts as written regardless of correctness.

## Regeneration and checks

Run from the repository root. Requires Node, Python 3, Python Playwright, /usr/bin/chromium and a loopback socket. The reference check uses pyswisseph 2.10.3.2 and nepali-datetime 1.0.8.5. No added production dependencies.

1. Run `python -B practical/generate.py` for a full recalculation. An isolated browser response adds a harness to the existing Kundali module in memory. All records use Kathmandu 27.7172 N, 85.3240 E, local time UTC+05:45, automatic sunrise, Swiss Moshier, Lahiri, mean node, whole signs. Each block of ten selects four occupied targets, three charts with a classical-planet conjunction and three with differing lord signs in D1 and D9. The sample is intentionally selected and unsuitable for statistical inference.
2. Edit topics.txt in house order, with name, illustrative karaka, related house and ten scenarios per row. Preserve stable ordering for saved answers. Change the storage version or migrate if IDs change meaning.
3. Run `node practical/build.mjs` to produce cases.json and coverage.csv. House and pada numbers start at one. Sign indices start at zero. Arrays begin with ascendant, followed by the bodies in P order. Review transit uses noon in Kathmandu on 14 April 2026. The same fixed year of 365.25 days applies throughout. Subperiods use proportional Vimshottari lengths beginning with the major lord.
4. Run `node practical/aspects.mjs` (also rebuilds data), `python practical/check.py`, `python -B practical/browser.py` and both Node scripts in tests/. Serve locally with `python -m http.server 8000 --bind 127.0.0.1`. Check browser storage and caches when changing a deployed version.

## Acceptance and continuation

- [x] Preserve public checkout and isolate work on a separate branch.
- [x] Calculate 120 records and provide 600 prompts with local practice state.
- [ ] Obtain owner-supplied cumulative ZIPs and confirm whether the 173-page notes supersede the 135-page edition. Record file hashes, confirm permission to reproduce text, compare exported assets against 149db08 and recover missing modules in isolation. Reconcile existing progress keys before integrating. Do not publish private teaching material.
- [ ] Expand each provisional page entry with one row per teaching, exception, example and question. Record page and original wording before mapping case IDs and worked answers. Keep conflicting classical readings separate with verified edition and verse. The CSV opens in a spreadsheet and is also machine-readable. Current prompts are generated editorial exercises. The repeated scaffolding, karakas and interpretations need instructor review. No coverage percentage is defensible.
- [ ] Validate missing flashcards, exam bank, additional chapter simulations, fractional and node traditions, full strength and yoga instruction, and the recovered curriculum. Review all free-response solutions by hand. Add source-driven cases beyond the minimum.
- [ ] Check against an external ephemeris, inspect dense chart labels and all templates visually, complete screen reader, keyboard, offline cache, external links, cross-browser and recovered-feature regression tests.
- [ ] Obtain owner release approval before merging or deploying. This archive is for review only.

## Private source audit

The supplied PDF covers 173 pages. Local section labels are recorded where explicit. A missing badge does not imply Guruji authorship. Sources in each question apply to selected rules only. The transit, D9 and scenario reasoning remains editorial. P089.006 means PDF page 89 and extraction block 6. En dashes denote inclusive block ranges. Do not treat references as full coverage.

Run extract.py by absolute path from an empty private folder with PyMuPDF and the supplied PDF path as argument. Keep the PDF and outputs outside the public checkout. The PDF fingerprint is pinned. Preserve the extraction environment and check stable IDs when changing versions. The private matrix joins extracted fragments to question IDs. Review table structure and glyphs against the PDF, split compound rules and merge continuations before estimating coverage. Review appendix corrections and unresolved items on pages 167–171 before adding interpretations. Compare the earlier edition if supplied. The 30 previous ZIPs are still missing.
