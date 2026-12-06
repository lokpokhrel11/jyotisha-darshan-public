# Approved changes to app output

Every change that alters what the regression suite reads must be listed here with its reason and approval before the expected files are rewritten. Calculation rules are separate from presentation; a calculation change needs explicit approval of the rule itself.

| Date | Commit | Change | Kind | Cases affected | Approval |
|---|---|---|---|---|---|
| 2026-12-06 | (P0.5) | Tested-range caution for dates outside AD 1900–2080: added to the status line, as the first audit item, as a "Tested range" row in the case record and print summary, and as `testedRange` in the saved file | Presentation only; no calculated value changed | f16-before-range, f17-after-range (Nepali and English). Verified by script: audit gained one first item, status gained the caution, case record gained one row, every other field identical | P0.5 in the approved P0 plan (6 December 2026) |
