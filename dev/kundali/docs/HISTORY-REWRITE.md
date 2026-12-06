# History rewrite, 6 December 2026

The owner approved removing a real birth (date, time and place) from the whole history of this repository. It had appeared in the चिना form placeholders, in `kundali/VERIFICATION.md`, in an early single-file test and in the offline single file and ZIP built from them. Every branch was rewritten with `git filter-repo`; the strings were replaced with an invented chart (Kathmandu, BS 2045-08-15 / AD 1988-11-30, 07:20) or with a note that details were removed. Inside the committed ZIP files the same replacement was applied to each file. No other content changed.

Commits made before the app was added keep their IDs. Every later commit has a new ID. Commit messages were updated automatically; references in the documentation were updated by hand. Earlier reports, evidence archives and the P0 completion report outside this repository still use the old IDs; this table translates them.

| Date and subject | Old ID | New ID |
|---|---|---|
| 2026-11-29 Frame Jyotisha as a traditional field of study | 7a2798b | 9ec6b55 |
| 2026-11-30 Add English edition (en/) with language switch | 322d366 | fee93dc |
| 2026-11-30 Add privacy page (English and Nepali) and link it from every footer | d032b06 | 26eb3b4 |
| 2026-11-30 Add services and fees page with region pricing and payment placeholders | ba597d4 | c746762 |
| 2026-11-30 Fuller introduction (Nepali and English) with Sattva Intelligence address | 9e3e93a | 769054e |
| 2026-11-30 Redesign pass across all 13 chapters: ink and madder palette, fixes | c02c6b5 | e846882 |
| 2026-11-30 Redesign: manuscript theme, service-first home page, cleaner services page | 07139b7 | 66f11aa |
| 2026-11-30 Services page: same content as the public site, with intro photo | d6f4225 | 6a8b587 |
| 2026-12-01 Host Kundali Kaksha app at /kundali/ | 88e1514 | 7363269 |
| 2026-12-01 Kundali Kaksha: hour/minute/second and AM/PM menus for every time field | 2d910f3 | a75c8c6 |
| 2026-12-01 Kundali Kaksha: keep 'Developed by' in English credit | 930f670 | 0e2edf2 |
| 2026-12-01 Kundali Kaksha: revised credit and section wording (प्रस्तोता, प्रारम्भिक संस्करण, गणना विवरण) | a121b04 | 02151a6 |
| 2026-12-01 Show Lok Pokhrel as developer in Kundali Kaksha | bfc0f44 | b8be9d9 |
| 2026-12-02 Add site-wide search with term index (Nepali and English) | 4d45a68 | fd29cf9 |
| 2026-12-05 Kundali Kaksha: enter birth time as iṣṭakāla; photo picker offers library and files | 164ee26 | 911d8ca |
| 2026-12-06 Build: resolve the bundler path before bundling; test the offline single file in CI | 0f8c3ac | eb0e0bb |
| 2026-12-06 Kundali Kaksha: Nepali wording refinements | 9f44a65 | db30764 |
| 2026-12-06 Licensing inventory: GeoNames attribution status in the offline README | 2b8a74a | eb8bccf |
| 2026-12-06 P0 release: align README with security, offline and build behavior | d2488b3 | d04ddf7 |
| 2026-12-06 P0.1, P0.2, P0.8: key kept in page memory only, consent before sending a photo, framing guard, script policy check | 2a0e9c2 | b2ef3e2 |
| 2026-12-06 P0.4: permanent regression, reference and traditional test suites with CI | b103bbd | 72e511c |
| 2026-12-06 P0.5: tested-range caution and range statement | 14c428d | 84cf73b |
| 2026-12-06 P0.6, P0.7: reproducible builds, version file, update notice, tested rollback; birthplace list loaded on first use | f60de05 | 1d396cd |
| 2026-12-06 P0.9: accessibility and usability checks; regression now covers chart contents | 737d526 | cedb4cf |
| 2026-12-06 P0.9: tested-range caution under the result heading; accessibility findings | 90f4c2a | 1ba0397 |
| 2026-12-06 Phase 4 decisions: neutral manual-entry note, self-hosted course fonts, Amāvasyā, Kundali privacy section | a563990 | 2ac0539 |
| 2026-12-06 Phase 4: app quality checks; real birth details removed; clearer BS date error | 1978e6e | 55c3e1c |
| 2026-12-06 QA: independent reference with no shared code; regression now reads closed tables | fbf4064 | fe1b58a |
| 2026-12-06 QA: चिना जाँच diagnosis tested with 16 planted-slip scenarios | 904828f | 653457c |
| 2026-12-06 README: correct the online download figures (place list is separate) | eae35a5 | 8f5dad2 |
| 2026-12-06 Regenerate offline single file, ZIP and service worker | cc2266a | d02869e |
| 2026-12-06 Regenerate offline single file, ZIP and service worker from 55c3e1c | d592755 | dfec026 |
| 2026-12-06 Release candidate: strict reference CI, reconciled verification figures, phone fixes, final licensing recommendation | 16d8914 | 48be553 |
| 2026-12-06 Restore public Kundali Kaksha with the approved release candidate and Phase 4 work | eae7fbe | 3b14ba6 |
| 2026-12-06 Temporarily withdraw public Kundali Kaksha | 0bb6c7f | adf22c1 |
| 2026-12-06 Temporarily withdraw public Kundali Kaksha | 7ceeba3 | e54fe70 |
| 2026-12-06 Tests: run CI on Chrome stable; probe browser time-zone data; licensing inventory draft | 98d9e28 | 64a9f64 |
| 2026-12-06 Tests: upgrade from the pre-P0 baseline removes the stored key and old cache; no API call when framed | d2bb200 | 743260a |
| 2026-12-06 Tests: use an invented birth in the single-file check | aed5a0b | cd9f831 |
| 2026-12-06 Tests: wait for the new service worker by polling, not a fixed delay | 8cbd66f | fa56791 |
| 2026-12-06 Withdraw offline ZIP from public site; backup retained | ab05455 | 236c6a1 |
| 2026-12-06 Withdraw public offline app download; preserved in backup | ad5bbaa | 37dc610 |
