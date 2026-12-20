# Acceptance report · Integration 35 RC1

Branch `claude/rc1-continuation`, built on Integration 32 RC1 (e1c2458) and the GitHub tip of `phase-iv-practical-faladesh` (2501b5f). Nothing has been merged to `main`, and nothing has been deployed. Release needs the owner's approval.

## What is in this candidate

| Area | Result |
|---|---|
| Study area | One hub with contents, picker, crumbs, Back/Forward, 15 weeks with objectives, reading, example, self-check and links |
| Card decks | 1,377 cards (1,190 from RC1 plus 187 new: उपाय 44, वास्तु 29, नक्षत्र कोश 84, नीचभङ्ग 30) |
| Chart exercises | 120 practice charts with 600 questions; 144 chapter exercises on stored charts (उपाय, वास्तु, नक्षत्र कोश 30 each; नीचभङ्ग 54) |
| Hand calculation | Chapters 4–5: hours ↔ ghaṭī, इष्टकाल, भयात, भभोग, पाद; 16 of Guruji's worked examples plus unlimited new problems |
| Exam bank | 2,366 items; every ID has a verified or labelled source state; no partial items left |
| Source review | All 173 pages and 41 images reviewed; 145 sections mapped (90 with exercises, 11 lesson, 12 partial, 16 reading only, 13 not drilled on purpose, 7 front/back matter) |
| Search | Study area now searchable (1,431 entries); spelling variants (ँ/ं, ी/ि, ू/ु, व/ब, श/ष/स, ण/न) and both digit scripts match; exam answers kept out of the index; a failed load can be retried by searching again |
| Accessibility | Keyboard-only use, visible focus, named controls, 44 px targets; footer link contrast fixed (light theme was 1.29:1, now passes 4.5:1) |

## Tests run on this commit (all passing)

study/test.py · study/test_hub.py (0 failures, root and project sub-path) · study/test_ganana.py · study/test_a11y_search.py · dev/study/visual.py (360, 390, 768, 1440) · practical/check.py · practical/browser.py · practical/aspects.mjs · dev/study/trace.mjs · tests/calculators.cjs · tests/calculators-en.cjs · tools/sync_shared.py --check · git diff --check · dev/study/archive_check.py on the zip.

Kundali suites (regression, traditional, ui, update, a11y, upgrade, nav, rail, seva) last passed after the hub, homepage and weeks changes; no file under kundali/ has changed since.

Independent cross-checks: 1,500 generated hand-calculation problems against a separate Python solver; 144 chapter chart exercises recomputed separately; 0 mismatches.

## Not tested here

- Firefox and Safari (WebKit): their test engines could not be downloaded in this workspace. Please open the site in both on a phone and a laptop before release.
- A screen reader pass (VoiceOver or NVDA) by a person.
- Offline use: the site has no offline mode (its old service worker removes itself); the Kundali offline build was not retested.

## Open questions for Guruji (left labelled on the site)

- नीचभङ्ग rule 3: what counts as a "बलवान" planet (p. 153).
- Prayer mantras for शुक्र and मङ्गल (p. 135) and the toilet direction (p. 146): not in the notes yet.
- Four district time differences flagged as doubtful (p. 45); not used in exercises.
- Rahu–Ketu aspect note "आफैँमा" (p. 36).

## Still reading only

ग्रह स्पष्ट, चालन, लग्न स्पष्ट by hand (pp. 69–79); chapter 7 folk rules (बार घात, सर्वघात, दिक्शूल, lucky numbers and colours); नवपञ्चक (also missing from match-making); अन्नप्राशन and व्रतबन्ध timing; कालपुरुष; planet gender and varṇa; the glossary.

## Release steps (owner only)

1. Review the branch or the RC zip.
2. Open a pull request from `claude/rc1-continuation` into `main`, or ask Claude to open it.
3. Merge when satisfied; GitHub Pages publishes from `main`.
