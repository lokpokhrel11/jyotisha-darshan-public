# Consultation desk (Stage 2, not deployed)

A page for the practitioner's side of a consultation, with no server and no accounts.

1. The client fills in the intake form on the course site and downloads the local copy (`jyotisha-intake.txt`), makes their chart in Kundali Kaksha and saves the chart file (`jyotisha-chart-….json`), and sends both by email or message, as now.
2. You open `dev/consult/index.html` from a local copy of this repository (download the repository, then open the file in Safari or Chrome). Choose the two files.
3. The page shows the client's details, a summary of the chart with its method and app version, and whether the date, time and place in the two files agree. A difference is marked so that you can ask the client before preparing anything.
4. Write notes and press "save notes file". The notes file holds the intake, the chart and your notes; open it again later to continue.

The page sends nothing and stores nothing in the browser. Every file it produces holds personal details: keep it in your private storage and delete it after 12 months, as the privacy page says.

It is kept under `dev/`, which `_config.yml` keeps off the website (before 7 December 2026 the page could be opened at its web address, though it was not linked or indexed and holds no data). Tested by `dev/kundali/tests/quality/consult.cjs`, which uses the course site's own intake form to make the input files.
