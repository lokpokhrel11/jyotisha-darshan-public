# Phase 4 · Application quality review

Branch `qa/app-quality`, 6 December 2026. Scope follows the development brief: mobile use, Nepali and Sanskrit terminology, accessibility and responsive layout, offline use, error handling, data privacy, calculator consistency, learning modules and quizzes, the चिना tools, and the link between the course and the Kundali app. All births used are invented. Nothing here was deployed.

## How it was checked

| Area | Method | Result |
|---|---|---|
| Error handling | `tests/quality/audit.cjs`: 12 bad inputs (impossible AD and BS dates, BS outside the table, time 25:61, empty time, no place, unknown place, latitude 95, unknown time zone, malformed offset, years 3500 and 0800) in Nepali and English | Every input gives a message in the chosen language, no chart is drawn, no script error. One message was misleading (below, fixed). |
| Data privacy | Same script records every request while the app draws a chart and while 13 course pages load; outside hosts are blocked so nothing leaves the test machine | The Kundali app makes no outside request. Every course page asks `fonts.googleapis.com` for fonts; the privacy page already says so. Storage behaviour was already covered by `tests/ui/run.cjs` (no birth details stored; API key never stored). |
| Storage faults on course pages | Course pages opened with browser storage blocked and with corrupted saved scores | Quizzes and the chapter 2 exam still load; no script error. |
| Calculator consistency | `tests/quality/tithi_consistency.cjs`: the course tithi calculator (Nepali and English) is given the Sun and Moon longitudes the app printed for the 240 test births | 480 of 480 agree with the app's tithi. |
| Quizzes | `tests/quality/quiz_keys.cjs`: 40 questions per edition | All keys point at an option; Nepali and English keys and order match; 18 computable questions (angles, counts, sign lords, house counting) recomputed from first principles, all correct. |
| Nakṣatra data | Course and app copies compared | The app's `nakshatra-data.js` is identical to the course copy; the English copy has the same syllables and alternatives. |
| Links | Every internal link and #anchor on 13 public pages | None broken. |
| Mobile targets | Interactive elements at 360 px phone width, against the WCAG 2.2 target-size rule (24 px, with its spacing and inline exceptions) | No horizontal overflow. Undersized controls are all covered by an exception (see below). |
| Accessibility, offline, print | Existing suites `tests/ui/a11y.cjs`, `update.cjs`, `single.cjs` | Unchanged and passing. |
| चिना tools | `tests/china/planted.cjs`, now 19 scenarios | 19 of 19. |
| Terminology | Visible Nepali and English text of the app after a chart and a check, plus a variant-spelling scan of the course and app sources | See below. |

## Changes made

1. Real birth details removed. The चिना form's example values (BS and AD date, sunrise, iṣṭakāla, lagna degree, Moon, bhayāta, bhabhoga, balance, search window), the BS date example and the photo-reading example now come from an invented chart (Kathmandu, BS 2045-08-15 / AD 1988-11-30, 07:20). `kundali/VERIFICATION.md` no longer records the real chart; its three चिना cases and the time-window case were run again with invented births as new scenarios in `tests/china/planted.cjs`. The real birth is still in the git history; removing it from history means rewriting the branch history and needs approval.
2. An impossible BS month or day (for example 2045-13-40) was reported as "outside the 2000–2090 table". It now says that a BS month is 1–12 and a day 1–32. The year-range message is unchanged.
3. "Vimśottarī" corrected to the standard IAST "Viṃśottarī" in the app's English text, matching the course pages.
4. New checks added to CI: tithi consistency, quiz keys, and the error-handling, network and link audit.

Regression (240 births and 26 feature cases, Nepali and English), traditional, UI and accessibility suites pass with zero differences after these changes.

## Findings for decision (not changed)

1. Reference to Guruji in the app. The manual-entry note says the automatic method "has not yet been verified against Guruji's almanac or the committee's method" (गुरुजीको पात्रो वा समितिको गणना पद्धति). This names the teacher in public text and does not say which committee. A neutral version would be: "स्वचालित विधि परम्परागत पञ्चाङ्ग पद्धतिसँग अझै प्रमाणित भएको छैन।"
2. Google Fonts on the course pages. Every course page contacts Google for fonts. The privacy page discloses this. The fonts could be served from the site instead, as the Kundali app already does, with the same typefaces and no visible change. This removes the only third-party request.
3. Amāvasyā and Amāvāsyā. The course writes Amāvasyā, the app Amāvāsyā. Both spellings are attested; one should be chosen for both.
4. Privacy page and the Kundali app. The privacy page does not describe the app, including the optional photo reading that sends a photo to Anthropic with the user's own key. This needs a section before the app is offered publicly again.
5. Course and app are separate. The course pages do not link to the app (public access is withdrawn), and the app links to the rest of the site only at the fee page. How they should connect is part of the Phase 5 architecture work.

## Touch targets at 360 px

- Kundali app: the photo-consent checkbox is 22 × 22 px; it sits inside its label, so the label is the target.
- Chapter 2 exam: radio buttons are 13 × 13 px; each sits inside a full-width label, which is the target.
- Footer links on course pages: 22 to 23 px tall, spaced 20 px apart, which meets the spacing exception.
- Small text: section eyebrows (11.8 px) and chapter status labels (11.5 px) on course pages. Readable but below 12 px; left as part of the visual identity.

## Terminology notes

The app's Nepali text uses one form for each key term: कुण्डली, पञ्चाङ्ग, मङ्गल, बृहस्पति, घडी, पाउ, भयात, भभोग, नवांश, विंशोत्तरी, निरयण. The variant spellings found in the sources (कुंडली, पंचांग, अंतर and others) belong to the Hindi interface strings, not the Nepali ones. "चरण" appears in the app only in its ordinary sense of "step". The course quizzes use both पाउ and चरण for a nakṣatra quarter; both are traditional.
