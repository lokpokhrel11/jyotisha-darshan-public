# Study maintenance and regression guide

Serve the checkout root over HTTP. For GitHub Pages subpath compatibility, keep the study, practical and kundali directories as siblings. No build is required to test the learning site. Archive downloads contain the full source tree. The app reads local JSON, so browser file URLs will not work.

## Components

- study/index.html holds the recovered panel markup. The 13 study scripts and usability stylesheet originated in the cumulative Integration 26 patch. Archive hashes are in study/archives.json. Early variants are historical inputs. Replaying them would overwrite later cumulative edits.
- study/weeks.js follows the order of the supplied 173-page notes. Each of the 15 weeks has an editorial teaching question, worked example and an exercise connection. Exercises and source passages are different kinds of evidence.
- study/dashboard.js aggregates browser-local progress from 42 card decks and the exam, practical and weekly records. Avoid reordering cards or changing storage key meanings without migration. The 144 reverse-direction lord prompts are a second practice mode and excluded from the 1,190 count. Original chapter quiz scores remain available on the home dashboard.
- study/bhava-exam.js contains the bank, source warnings, search results, exam queue and category scores. There are 432 repeated fractional prompts. Opposite directions keep their IDs to support house filtering. Sessions deduplicate question text. Scores for recall exercises use learner self-assessment.
- study/practice.js shares practical/cases.json with search and embeds 27 chart selectors. The case reader has its own bookmark and revision filters. See practical/README.md for calculation details. Do not collect sensitive information in answers. There is no server-side synchronization.

## Tests and source review

Run from the checkout root with Python Playwright, Chromium, Node and the versions listed in practical/README.md.

1. Run node practical/aspects.mjs, node dev/study/trace.mjs and python practical/check.py. Review the generated diff. The trace file uses the current exam bank and weekly data. Regenerate after changing either.
2. Run python -B study/test.py and python -B practical/browser.py. The study test temporarily exposes the internal bank only inside a local browser response. The final pass removes the instrumentation. Run python -B dev/study/visual.py /tmp/visual for screenshot evidence.
3. Run node tests/calculators.cjs and node tests/calculators-en.cjs. From dev/kundali with Node Playwright installed, set CHROME_PATH=/usr/bin/chromium and run npm run test:regression, test:traditional, test:ui, test:a11y and test:nav individually. Do not rewrite the expected baselines to mask differences.
4. Create a cumulative source ZIP with git archive --prefix=jyotisha/ -o ../candidate.zip HEAD. Run python -B dev/study/archive_check.py ../candidate.zip. It verifies every member CRC and opens the reader and study pages from an intercepted local archive origin. Run this after each packaging change.
5. For a private audit use a separate directory outside the repository. Run practical/extract.py by absolute path with the 173-page PDF, then dev/study/workbook.py by absolute path. Requires PyMuPDF 1.26.6 and openpyxl. Keep all outputs private. Table cells, typography, line continuations and image-only passages require inspection against the PDF. A link to a passage does not validate every statement in a worked answer.

## RC2 checks

Run python -B dev/study/integration.py ../captures chromium and repeat with firefox and webkit after Playwright browser installation. This test intercepts page resources under /jyotisha-darshan-public/ and exercises the learning navigation without reading production. TEST_BROWSER_PATH optionally points to a local browser executable. Tests compare all widths with document scroll width, then perform the cross-page interaction at the last width.

The optional independent check runs with python dev/study/jpl_check.py after installing skyfield 1.55 and skyfield-data 7.0.0. It uses a bundled DE421 kernel, the IAU 2006 precession polynomial, IAU nutation, the repository's Lahiri reference epoch and the Meeus mean node. Tolerances come from the existing independent QA definitions. It checks the Kathmandu teaching sample only.

After regenerating dev/study/trace.csv, run python dev/study/match.py /absolute/private/inventory.csv from the checkout, inspect any discrepancies, then rerun node dev/study/trace.mjs. This publishes short references only. Re-run the private extractor and workbook outside the repository. Never include private inputs or audit exports in the public build.
