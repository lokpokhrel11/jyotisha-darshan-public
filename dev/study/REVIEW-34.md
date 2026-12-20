# Academic review • Integration 34

Use the study page’s १७३ पृष्ठका प्रश्नोत्तर link. Weekly panels open the first question associated with the chapter. Each practical case links to its four additional exercises. A separate local storage namespace keeps the new self-checks apart from the original exam and case scores. These new counters appear in the reader only.

The optional private package includes reader.json. Unzip it outside the checkout. Select that file in the comparison panel to search text, view original page images, filter provisional example and question tags, and export annotations. The file contains the source, so keep it private. The page images are rendered at twice PDF point dimensions. Check fine handwritten detail against the PDF. Browser storage may be cleared, so export annotations. The older workbook predates the new links. Use academic-review.csv for this revision.

## Evidence boundaries

- The PDF SHA-256 is pinned in the reader. 4,257 of 4,257 normalized blocks occur on the expected PDF page. This test checks text presence after stripping whitespace and table delimiters. It cannot establish column order, validate handwriting or confirm interpretation.
- 173 editorial page exercises have one primary reference each. References indicate the starting block. Working may draw on the surrounding passage. 480 additional applied exercises reuse four patterns across 120 charts. They use Sun–Moon elongation and tithi groups, classical planet dignity excluding nodes, relative house counting, and lunar sectors. The source values are from the supplied notes. External classical editions have not been certified.
- 217 distinct primary or calculation references appear in the two new sets. 401 blocks have a new or pre-existing question association. A link does not establish complete coverage. The other 3,856 blocks include formatting fragments. Avoid using these figures as a percentage of teachings verified.
- Prioritize the appendix on pages 167–171, including incomplete cancellation conditions on page 171, the conflicting business interpretation on page 121, the maturation ages on pages 122–123, and the difference between अज and मेष on pages 67 and 160. Check the 41 image placements separately. For each remaining row, reconstruct paragraph or table context, split compound claims and exceptions, identify source tradition and map a worked question or record why it does not apply. Use the original PDF to adjudicate extraction artefacts. Do not silently resolve disagreements.

## Reproduction

From the repository root with PyMuPDF and the private extraction directory containing layout.json and matrix.csv, run the following commands. Keep all source files outside the web server root.

    python dev/study/pages.py "$PDF" "$PRIVATE"
    python dev/study/applied.py "$PRIVATE/inventory.csv"
    python dev/study/audit_pages.py "$PDF" "$PRIVATE"
    python -m http.server 8187 --bind 127.0.0.1

In a second terminal run python dev/study/test_pages.py "$PRIVATE/reader.json" with Playwright and Chromium. Run python study/test.py for existing study flows. The generated pages and applied JSON contain the answers used by the reader. The public academic-links.csv contains the references and text-match results. Do not release without academic review and owner consent.
