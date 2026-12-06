# Approved changes to app output

Every change that alters what the regression suite reads must be listed here with its reason and approval before the expected files are rewritten. Calculation rules are separate from presentation; a calculation change needs explicit approval of the rule itself.

| Date | Commit | Change | Kind | Cases affected | Approval |
|---|---|---|---|---|---|
| 2026-12-06 | (P0.5) | Tested-range caution for dates outside AD 1900–2080: added to the status line, as the first audit item, as a "Tested range" row in the case record and print summary, and as `testedRange` in the saved file | Presentation only; no calculated value changed | f16-before-range, f17-after-range (Nepali and English). Verified by script: audit gained one first item, status gained the caution, case record gained one row, every other field identical | P0.5 in the approved P0 plan (6 December 2026) |
| 2026-12-06 | (P0.1, P0.2) | Photo reading: "remember the key" box removed, a note that the key is kept only while the page is open, a consent box required before sending, a message when framed | Interface only; not read by the regression suite | none | P0.1 and P0.2 |
| 2026-12-06 | (P0.6) | Update notice "नयाँ संस्करण तयार छ। पाना फेरि खोल्नुहोस्" when a new version takes over an open page; app version 2026.12.06-p0 | Interface only | none (version string is masked) | P0.6 |
| 2026-12-06 | (P0.7, P0.9) | Clear offline message when the birthplace list has never been downloaded; tested-range caution also shown under the result heading | Interface only | none | P0.7, P0.9 |
| 2026-12-06 | (release candidate) | Verification text in the app and VERIFICATION.md reconciled with the reproducible results (figures measured on displayed values; check date 6 December); form text 16 px on phones; time menus no longer widen 320 px screens | Interface and documentation only | none | Release-candidate requests of 6 December 2026 |
