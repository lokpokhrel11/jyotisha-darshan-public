# Academic coverage report · 173-page edition

Edition: ज्योतिष शास्त्र: अध्ययन नोट, 173 pages, SHA-256 `aa1230…031b`. Page numbers are PDF pages of that edition. This report holds counts and page references only. The notes, extracted passages and the item-by-item audit stay in the owner's private review folder.

**Status: partial. No claim of full coverage.** Each figure below counts exam-bank items (the bank reuses the 1,190 deck cards and adds generated aspect prompts), not distinct teachings.

## Exam bank by verification state (2,366 IDs)

Every exam ID has now been assigned a state.

| State | Items | Meaning |
| --- | ---: | --- |
| Verified against a source table | 579 | Answer matches a table in the notes, read from the page image |
| Verified by rule | 434 | Answer recomputed from a rule stated in the notes (aspects, transit distances) |
| Verified by reading | 166 | Card read against the source passage it depends on (§2.5, §7.1, ch. 8–12) |
| Labelled supplement | 1,137 | 864 fractional aspects, 133 house-lord templates, 104 editorial planet-in-house prompts, 26 other items; each is shown to learners as supplementary or editorial |
| Classical supplement | 29 | Not in the notes; standard classical values; no printed edition checked, so no citation is given |
| Flagged open question | 19 | Answer says the point awaits confirmation (for example uncertain handwritten words) |
| Partially matched | 2 | Tenth-house example taken from the earlier edition; page match pending |

### Checks behind the verified rows

| Category | Items | Source |
| --- | ---: | --- |
| राशि (number, lord, element, nature, direction, moon colour; forward and reverse) | 94 | p. 18 §2.3; p. 97 §7.11; p. 98 |
| ग्रहबल (exaltation, debilitation, own sign, natural relationships) | 69 | p. 31 §3.4; p. 32 §3.5 (Guruji's handwritten table on p. 33 agrees) |
| नक्षत्र (order, lord, years, gaṇa, nāḍī, yoni, 108 pada syllables and signs) | 279 | pp. 66–67 §5.6 क; p. 80 §6.1 |
| दशा (Vimśottarī, Tribhāgī, Yoginī, 81 antardaśā lengths, rules) | 120 | pp. 80–83 §6.1–6.4 |
| Full aspects, both directions, 12 houses × 7 planets | 312 | pp. 34–36 §3.6 |
| साढेसाती and अढैया sign for each moon sign | 60 | p. 141 §12.7 |
| पञ्च महापुरुष conditions (kendra from lagna, see below) | 5 | p. 149 §14.2 |
| भावेश items attributed to Guruji (one with an uncertain chart reading) | 11 | p. 93 §7.7 table; p. 117 §10.1 table |

The shared syllable data (`nakshatra-data.js`) also matches the notes' transcription of the Sūrya Pañcāṅga avakahaḍā table (pp. 66–67) for all 27 nakshatras. The printed pañcāṅga itself has not been compared.

## Corrections made from this review

| Commit | Item | Source |
| --- | --- | --- |
| d22c09c | Week 12: बुध and शुक्र japa counts differ (Guruji vs common text); class uses Guruji's figures | p. 132 table; Appendix A p. 169 |
| d22c09c | Week 5 model answer: भभोग varies by nakshatra (about 54/30–66/30 ghaḍī) | Appendix A p. 167 |
| d22c09c | 81 antardaśā answers: unsupported "360-day convention" gloss replaced by the notes' rule | p. 81 §6.2 |
| 7356d29 | पञ्च महापुरुष kendra from lagna; Yoginī eight with Guruji's nine as the Saṅkaṭā-split view; Siṃha-lagna chart 2nd-house planet = सूर्य | see table above |
| 6c9eb62 | भावेश: लग्नेश-in-2nd item notes the uncertain सू/शु chart reading; द्वितीयेश in own house now gives Guruji's §10.1 reading instead of a generic template | pp. 94, 117 |
| 93957c2 | पञ्च महापुरुष: third condition (no malefic aspect) added; kendra reference marked open; relabelled as Guruji's teaching | pp. 149, 152 §14.2 |

## Interpretive review, 2026-12-20

All 223 house cards were compared with the pages they rely on: 62 aspect cards recomputed, the rest read against Guruji's house chart (pp. 24–25), §7.1, chapter 8 (relations, property, siblings, home), chapter 9 (speech, ears, body), chapter 10 (effort, travel, vehicles, partnership, business, research, fortune ages), chapter 11 (education, twins, marriage, maṅgalika) and §12.5–12.6 (blessings, spiritual paths). Corrections:

| Card | Change | Source |
| --- | --- | --- |
| r3-0 (5th house subjects) | Removed चिन्तन (belongs to the 1st); added गर्भाशय, पूर्वजन्म; उपदेश marked uncertain | pp. 24–25 |
| r4-1 (6th house subjects) | ऋण and सैनिक marked as uncertain handwritten readings | pp. 25, 170 |
| r2-12 (digbala in 4th) | Labelled classical supplement; not in the notes | search of the notes |
| r3-9 (dasha for children) | Labelled supplement; no explicit rule in the notes | §11.1 |
| ng-4-6, ng-4-8, ng-5-3, ng-5-8 (cards attributed to Guruji) | Rewritten to say only what §8.3, §8.5, §8.7, §10.8, §11.1 and §11.4 say; बुध–केतु in the 5th is काकबन्ध्या in the notes, not "delay"; added "not a definite prediction" | pp. 102–106, 121–128 |

The 104 other planet-in-house prompts are editorial. The notes have no full planet-in-house table, as the panel already states.

## Open questions settled by owner direction (2026-12-20)

The owner asked for these to be settled from outside sources. Each answer states its basis on the site.

| Question | Settled as | Basis |
| --- | --- | --- |
| पञ्च महापुरुष: kendra from lagna only, or Moon as well? (p. 152) | From lagna. The Moon-based view is noted as a minority reading without a verified verse. | Standard references count from the janma lagna; the one cited source found is Mansāgarī ch. IV v. 1 (as cited in a secondary reference, not seen directly). The Moon-based attribution to Sārāvalī found online carries no citation. |
| Yoginī: eight or nine? (p. 83) | Charts and calculation use the standard eight (36 years). Guruji's nine (Saṅkaṭā 4 + Vikaṭā 4) is shown as the view that splits Saṅkaṭā's 8 years between Rāhu and Ketu. | Standard references list eight Yoginīs with Saṅkaṭā = Rāhu 8 years; one secondary source records the opinion that the first half of Saṅkaṭā belongs to Rāhu and the second to Ketu. The printed patrikā shown in class (p. 82) also uses eight. |
| Guruji's Siṃha-lagna chart: is the 2nd-house planet सूर्य or शुक्र? (p. 94) | सूर्य | Internal: the chart places the other eight grahas elsewhere (शुक्र is in the 10th with चन्द्र), and Guruji's own table on p. 93 sends the lagna lord सूर्य to the 2nd. |

Guruji has not been consulted on these. If he gives a different reading, it takes precedence under the rule on p. 171.

## Appendix A (pp. 167–171)

Corrections already applied in the notes (pp. 167–168) were checked against the site: father's house (10th from lagna, 9th from the Sun), ear (3rd house and Saturn), Tribhāgī 80 years, Rāhu exalted in Mithuna and Ketu in Dhanu with debilitation left blank, 7th house as marriage and foreign travel, directions by sign, moon colours by sign. No exam or deck item contradicts them (the 2,366-item bank was searched for each topic; cases and week text were not exhaustively searched).

The unticked (☐) questions for Guruji on pp. 168–171 remain open; the extraction marks 40 checkbox blocks there. Site items that touch them carry an unconfirmed label (for example node aspects, fractional aspects, the Kālasarpa naming order, Yoginī eight or nine, partnership and business rules in §10.5–10.7). The governing rule on p. 171 is followed: where Guruji's page and the classical view differ, the class follows Guruji and the classical view is kept as a note.

## Not yet covered

- The 104 editorial planet-in-house prompts and 133 house-lord templates: keep as labelled practice, or replace with source-based items once the owner or Guruji supplies a planet-in-house table.
- Page-by-page review of all 173 pages, including the 41 image placements, to build the teaching-level matrix (one row per teaching, exception, example and question). The 4,257 extracted blocks are extraction units, not teachings.
- The 600 practical exercises: each now has a common mistake, an alternative reading and an explicit uncertainty tied to its chart. Their page references still link selected rules only; a full rule-by-rule mapping is part of the page-by-page review.
- Chapters 12 (remedies), 13 (vāstu) and 15 (nakshatra descriptions), which have no interactive exercises yet.

## How to reproduce

Privately, outside the checkout: run `practical/extract.py` with PyMuPDF 1.26.6 on the PDF (reproduces 4,257 blocks, 74 review entries), then `dev/study/workbook.py`. The table checks are small scripts that compare the exam bank, exposed through the test-only hook in `study/test.py`, with tables transcribed from the page images. They and their transcriptions are kept with the private review files.

## Chapters 12, 13 and 15 (added C11)

| Chapter | Pages | Exercise | Cards | Chart exercises | Basis |
|---|---|---|---|---|---|
| १२ ग्रहशान्ति र उपाय | 132–144, 169 | upaya-study | 42 | 30 | Guruji's table (japa: Guruji primary, common text noted) |
| १३ वास्तु | 144–147 | vastu-study | 29 | 30 | Guruji (directions by planet, §3.7; 8th-house rule §8.7) |
| १५ नक्षत्र कोश | 155–157 | nakkosh-study | 84 | 30 | Classical summary table (देवता, स्वभाव, मुख); गण/नाडी/योनि from pp.66–67 |

Still open from the notes themselves: the toilet direction (p.146) and the prayer mantras for शुक्र and मङ्गल (p.135) are not given in the source, so no card claims them. Interpretive cards on nakshatra character and vāstu are labelled as tendencies or tradition, not as predictions or building advice.

## Page-by-page teaching matrix (added C12)

All 173 pages were reviewed by section (145 sections, from the private extraction) and all 41 images were checked against the text beside them. Each image is a photo of Guruji's class pages or a printed Sūrya Pañcāṅga table, and each one's content is transcribed in the notes. The private matrix (teaching-matrix.csv) holds one row per section; this public summary gives status counts and page references only.

Status key: exercised = a deck, exam item, chart exercise or calculator asks about it; lesson = taught with practice on the chapter 1–2 lesson pages; partial = some of the section is practised; reading only = assigned in the week plan with no practice yet; not drilled = left out on purpose; matter = front or back matter.

| Status | Sections |
|---|---|
| exercised | 76 |
| lesson | 11 |
| partial | 8 |
| reading only | 34 |
| not drilled (on purpose) | 13 |
| front or back matter | 7 |

Reading only, grouped:
- Chapter 4, hand calculation of इष्टकाल (pp. 37–54): the "५ ले गुणा, २ ले भाग" rule, वेलान्तर and local-sunrise methods, the district time-difference table, the three cases, Guruji's four worked examples and two exercises. The Kundali calculator computes इष्टकाल, but students cannot practise the hand method.
- Chapter 5, hand calculation (pp. 55–62, 69–79): reading a Pañcāṅga row, the three भयात/भभोग cases with क्षय/अक्षय nakshatras, the रोहिणी and मघा examples, ग्रह स्पष्ट from the almanac, चालन, and लग्न स्पष्ट from the table.
- Chapter 7 folk rules (pp. 91–99): Guruji's five reminders, lucky numbers, colours and directions, बार घात, सर्वघात चक्र, weekday tasks, and travel rules (चन्द्रवर्ण, चन्द्रवास, दिक्शूल).
- Smaller items: house elements fire and water (pp. 26–28), planet gender and varṇa (pp. 29–30), height and complexion (pp. 108–110), कालपुरुष (pp. 116–117), नवपञ्चक (pp. 124–126; also missing from the Kundali match-making tool), अन्नप्राशन and व्रतबन्ध timing (p. 129), glossary (pp. 171–173).

Not drilled on purpose: timing, place and manner of death (pp. 114–115) and disease (pp. 115–116), sex of children (pp. 123–124), अक्षता and झारफुक (pp. 146–147), and the per-nakshatra character descriptions (pp. 157–166, still a draft with ślokas unchecked). These stay as reading, with the caution labels already in the week plan.

Closed in C12: नीचभङ्ग राजयोग (pp. 153–155) had no exercise and now has a deck and chart exercises. The opening and closing prayers of §12.3 (pp. 134–135) are now cards.

## Hand calculation, chapters 4–5 (added C13)

New module हस्त-गणना अभ्यास (study/ganana.js) teaches Guruji's methods one checked step at a time:
- घण्टा-मिनेट ↔ घडी-पला-विपला, using "५ ले गुणा, २ ले भाग" and its reverse (§4.1–4.2, pp. 38–40).
- इष्टकाल by Guruji's वेलान्तर formula. The steps are: what to add (+०/+१२/+२४), the Gaurishankar sunrise, the rounded time difference, the subtraction, then × ५ ÷ २ (§4.3–4.6, pp. 40–54).
- भयात, भभोग and the birth पाद from Pañcāṅga rows. The steps are: which case (१, २, or ३ for a क्षय nakshatra), the birth nakshatra, भयात, भभोग, then the पाद (§5.1–5.6, pp. 54–66).

Guruji's worked examples come first (16 in all, each showing its printed answer and page). New problems are then generated and solved by the same rules. New इष्टकाल problems use 28 districts, with the Sūrya Pañcāṅga time difference stated inside each problem. The full district table is not published, and the four values the notes flag as doubtful are not used. study/test_ganana.py checks that all 16 examples reproduce the printed answers and that 1,500 generated problems agree with a separately written Python solver. It also checks that every step accepts the right answer (in Nepali digits) and refuses a wrong one, and covers storage, reload and overflow at 360/768/1440.

Matrix after C13: exercised 90, lesson 11, partial 12, reading only 16, not drilled on purpose 13, front or back matter 7. Still reading only from chapters 4–5: ग्रह स्पष्ट from the almanac, चालन and लग्न स्पष्ट (pp. 69–79), which the Kundali calculator computes.
