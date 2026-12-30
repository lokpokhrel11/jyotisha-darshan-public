# कुण्डली कक्ष · Kundali Maker source

This is the editable source for Kundali Kaksha, the browser-based Jyotisha Darshan chart application. It includes the app, styles, birthplace data, date converter, and the Swiss Ephemeris browser runtime. All calculations run in the browser.

## Run locally

Unzip the release site archive and open its site root (the directory containing `kundali/`) in Terminal. Run:

```sh
python3 -m http.server 8765 --bind 127.0.0.1
```

Open http://127.0.0.1:8765/kundali/ in Safari or Chrome. The local server lets the browser load the JavaScript modules, place data and ephemeris files over HTTP. No external service is needed for chart generation. To try the single-file edition, unzip the included `Jyotisha-Kundali-Maker.zip` and open `Jyotisha-Private.html` directly.

## Files

- `index.html` contains the form, report layout and source notes.
- `assets/v2/app.js` checks inputs, calculates the report and draws the D1 and D9 charts.
- `assets/v2/start.js` loads the app and reports startup errors.
- `assets/v2/birthplace.js` looks up coordinates and time zones. The place data is in `assets/v2/vendor/birthplaces.json`, with smaller towns worldwide in `assets/v2/vendor/birthplaces-world.json`.
- `assets/v2/place-names.mjs` compares place names by sound, so Nepali script and small spelling slips reach the right place.
- `assets/v2/foreign-names.mjs` lists countries, states and well-known cities abroad as people write them (BC, USA, बेलायत, New York).
- `assets/v2/nakshatra-data.js` contains the lunar mansion and naming tables.
- `assets/v2/style.css` controls the layout, light and dark themes, mobile presentation and print view. `assets/v2/theme.js` remembers the chosen theme.
- `assets/v2/fonts.css` and `assets/v2/fonts/` hold the self-hosted fonts (EB Garamond, Inter, Noto Serif and Noto Sans Devanagari, and for the janmapatrikā PDF Jaini (Ek Type), Tiro Devanagari Sanskrit (Tiro Typeworks), and Tillana and Great Vibes for the signature; all SIL Open Font License).
- `assets/v2/patrika-ganesha.jpg`: Raja Ravi Varma, *Riddhi-Siddhi Ganapati*, Ravi Varma Press, about 1900 to 1915, public domain (reproduction from The Metropolitan Museum of Art, Open Access). Cropped to remove the printed margin.
- `assets/v2/patrika-kalash.png`: kalaśa photograph taken by Lok Pokhrel with his own camera, background removed. All rights his.
- `assets/v2/vendor/` contains the date converter, ephemeris runtime and dependency licenses.

## Languages and chart styles

The interface switches between नेपाली, English and हिन्दी from the menu in the header. The first visit follows the browser's language and the choice is then remembered on the device. Calculation never depends on the language; only labels, names and digits change (Devanagari digits in Nepali, Western digits in English and Hindi, IAST for Sanskrit terms in English). Outside Nepali the birth form starts on the AD calendar. Page text is in `assets/v2/i18n-dict.js` (keyed by the Nepali text in `index.html`); names and helpers are in `assets/v2/i18n.js`; strings inside the scripts use `L(nepali, english, hindi)`.

Charts can be drawn in North Indian (houses fixed), South Indian (signs fixed, Aries second along the top, clockwise) or East Indian (signs fixed, Aries top centre, anticlockwise) style. The choice is remembered on the device and applies to both D1 and D9.

## Usability pass (1 December 2026)

- A section bar (जन्म विवरण · कुण्डली · ग्रह · दशा · चिना जाँच · अभिलेख) appears once a chart exists and marks the section in view. Practice-case links land on the case itself. The house-counting sample (manual longitudes) now points to the practice cases, since चिना जाँच needs automatic calculation.
- Phones: every table becomes labelled cards, so no column is hidden off-screen. Desktop: D1 and D9 sit side by side above the facts, and the birth form stays in view beside the results.
- Positions read as राशि अंश°कला′विकला″; daśā lengths as years/months/days with the end date (AD, with BS in brackets inside the BS table) and the age. The birth time is a 24-hour field that accepts 1420, 14.20 or 14:20:00 in either script. Chart labels stay at least about 12 px on small screens. The nakṣatra card labels the नामाक्षर.
- Print: page 1 carries the name, birth details, place, offset, lagna, Moon sign and nakṣatra, current mahādaśā, method, both charts and the key facts, with the record code, app version and print date. Planets and houses follow, then daśā; KP and the calculation notes come last. The check sheet no longer cuts off columns.
- Accessibility: mobile buttons and menus target 44 px; compact desktop controls and inline links may be smaller, 14 px labels, keyboard-reachable table regions with names, a named logo link, and a text description of each chart for screen readers. Photo reading puts the privacy note before the button and offers a jump to the filled values.
- Wording: स्पष्ट for planetary positions (देशान्तर kept for the birthplace), एपको गणना instead of यो गणक, जन्म विवरणको फरक, माथिको फरकको असर, भोग्य दशा, गणनाको अभिलेख, वार (सूर्योदयअनुसार / मध्यरातअनुसार), भावारम्भ and उप-नक्षत्र स्वामी for KP, चान्द्र वि.सं. for the lunar year, थप विकल्प, and clearer labels for the header buttons and nakṣatra day fields.

## Practice cases

Three invented cases for teaching open from a link: `?case=offset-1983` (a clock difference: Nepal's +05:45 applied to a 1983 birth), `?case=tradition-1990` (Raman against Lahiri ayanāṃśa) and `?case=unresolved-1961` (an old chart whose Moon no single change explains). Add `&lang=en`, `&lang=ne` or `&lang=hi` to choose the language. The link fills in the chart and the old chart's values, shows the story, questions and a hidden answer, and leaves the check for the student to run. The cases live in `assets/v2/cases.js`; each old chart's values were calculated separately with pyswisseph and the JPL-based files, and the app's diagnosis was checked against the expected answer in all three languages. The intro of the app links to all three.

## चिना जाँच for the pilot: what changed, uncertain times, case records

- **What changed?** One card per chain names the first difference, both values, the single change (or birth-time window) that reproduces it, the later steps it carried into, and what to check in the original चिना or पञ्चाङ्ग. Every step in the table opens to show both values with their sources, every one-change result for that step, and the checklist.
- **Explanations that fit:** the headline never names a cause when more than one explanation fits all values entered. It lists each, then shows the values (sunrise, iṣṭakāla, lagna degree and so on) that would tell them apart, or says plainly that only the original record can.
- **Uncertain birth time:** an earliest and latest time (up to 3 hours) is scanned every 30–90 s, with change points found to the second, for lagna sign, navāṃśa lagna, Moon sign, nakṣatra-pāda, tithi and daśā lord, plus the daśā-balance range. With chart values entered, it reports the times at which all of them match.
- **Case record:** shown with the chart and the check, and printed with both: case code, app version, date as entered and converted, birth time as entered, place and coordinates, UTC offset with its source (IANA data, with a pre-1970 caution, or user-entered), UT and JD, method, sunrise convention, bhayāta–bhabhoga source, the चिना's source and edition/page, and the time range. Saved files carry the app version, save date and case code; reopening one recalculates and reports whether every position and every check status reproduced.
- The birth form shows the converted date (BS↔AD) and civil weekday before calculating.

## Indian calendars, old Indian clock times and KP

- **Lunar month (automatic mode):** the amānta month runs from the new moon before birth to the next one and takes its name from the sidereal Sun's sign at the opening new moon (Sun in Mīna gives Caitra). A month with no saṅkrānti is marked adhika. The chart also shows the pūrṇimānta month, the Śaka year, Vikram Saṃvat (Caitrādi, and Kārttikādi as used in Gujarat), both new-moon times, and the Indian national (Śaka) civil date.
- **Bombay, Calcutta and Madras times:** for births in the Asia/Kolkata zone the चिना जाँच also tries Bombay Time (+04:51, to 1955), Calcutta Time (+05:53:20, to 1948) and Madras Time (+05:21:14, before 1906), and the chart notes the caution for births before 1956.
- **KP:** Placidus cusps and planet positions with the Krishnamurti ayanāṃśa (whatever ayanāṃśa the chart uses), each with sign lord, star lord, sub-lord and sub-sub-lord. At latitudes where Placidus is undefined only the planets are shown.

## चिना जाँच (chart reconciliation)

After a chart is made in automatic mode, the चिना जाँच panel takes values from an existing चिना, a student's worksheet, another app or a printed पञ्चाङ्ग (any subset): BS date, UTC offset, sunrise, इष्टकाल, लग्न and नवांश लग्न (time chain), and चन्द्र स्पष्ट, नक्षत्र–पाउ, भयात–भभोग and दशा (Moon chain). It reports the first step where each chain diverges, labels each difference (input, method, arithmetic slip, follows from an earlier step, or unresolved), and re-runs the chart with one setting changed at a time (UTC offset, ayanāṃśa, sunrise convention, the चिना's own इष्टकाल) to show which single change reproduces the चिना. The comparison prints as its own sheet and is saved with the chart file. Code: `assets/v2/check.js`.

### Reading a चिना photo (optional, switched off since 2026.12.29-p21)

`python3 tools/photo_mode.py off|on` hides or restores it, together with the connection it needs. The rest of this section describes it when it is on.

The चिना जाँच panel can take or attach a photo and send it to Claude (Anthropic API, model `claude-sonnet-5-5`, set in `assets/v2/photo.js`) with the user's own API key, only when the user presses the read button. The image is reduced to at most 1600 px before sending. Each value returned is checked against the same formats as typed input before it fills a field, and filled fields are outlined in yellow until edited. Explicit consent is required before sending the image to Anthropic. The API key is held only for the active page session, is cleared on page exit, and is not saved in browser storage or chart exports. Legacy stored keys are removed on startup. Photo reading is disabled when framed. The Content Security Policy permits connections to `https://api.anthropic.com` for this optional feature. Chart calculation does not require an external API. Review every returned value against the original photo; real handwriting accuracy has not been validated.

## Install on iPhone or Android

Use the built release on an HTTPS site (keep `sw.js` and `manifest.webmanifest` next to the app's `index.html`). Open the app in Safari on the iPhone, tap Share, then Add to Home Screen. Allow the initial app resources to cache and perform a birthplace search online at least once to cache the lazy-loaded place list. Verify offline operation before relying on it; browser storage can be evicted. The measured compressed online transfer is about 0.6 MB before the first chart and 2.11 MB for full offline use without the place list; the place list adds about 1.87 MB at the first birthplace search. The separate self-contained HTML is about 12.2 MB uncompressed. On Android, open the site in Chrome and choose Install app or Add to Home screen.

Build the complete release from the repository root using the command below; it regenerates the service worker and version metadata.

## Rebuilding the single-file edition

From the repository root, install the pinned development dependencies with `npm --prefix dev/kundali ci`, then run `ESBUILD="$PWD/dev/kundali/node_modules/.bin/esbuild" python3 dev/kundali/tools/build_release.py . /tmp/kundali-release`. This creates the deployable site, offline HTML and ZIP, version metadata and checksums. Use a clean checkout for reproducible release builds.

## Verification

See `VERIFICATION.md` for the current reproducible reference results and earlier checks, including tolerances, historical time-zone exclusions and calendar limitations. The 240 synthetic birth fixtures are samples, not exhaustive validation of 1900–2080. The automatic calculation supports AD 1800–2399; the BS table covers 2000–2090. Automated Chrome checks do not establish physical-device or screen-reader compatibility.

## Calculation and data sources

Automatic mode defaults to Lahiri ayanāṃśa and mean Rahu. Use the manual inputs to reproduce values from a specific Sūrya Pañcāṅga edition. The built-in BS calendar table covers 2000–2090.

- [nepali-date-converter 3.4.2](https://www.npmjs.com/package/nepali-date-converter/v/3.4.2) provides BS conversion. [Ashesh Nepali Patro](https://www.ashesh.com.np/nepali-calendar/?year=2070&month=Baishakh) was used as a cross-check.
- [sweph-wasm 2.6.9](https://www.npmjs.com/package/sweph-wasm/v/2.6.9) supplies the WebAssembly runtime for [Swiss Ephemeris](https://github.com/aloistr/swisseph). The [sweph-wasm source](https://github.com/ptprashanttripathi/sweph-wasm) and the applicable license identify the upstream implementation.
- The place list uses filtered [GeoNames](https://www.geonames.org/) records from the Nepal extract and Cities 15000, under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Smaller towns outside Nepal (population 1,000 or more, GeoNames Cities 1000, March 2023, taken from the [cities-1000-structured](https://www.npmjs.com/package/cities-1000-structured) package) are in `assets/v2/vendor/birthplaces-world.json`, which is fetched only when a name is not in the main list. Province and state names for these towns come from the main list; about 2% have none and show only the town and country. Nepal's 77 districts and 753 local levels, with Nepali names, are in `assets/v2/vendor/nepal-units.json`, from [nepali-geo-pro-max 2.0.0](https://www.npmjs.com/package/nepali-geo-pro-max/v/2.0.0) (MIT); `dev/kundali/tools/build_nepal_places.mjs` writes the file and records the present local level of each Nepal place. The Ghodagaun coordinates are from [OpenStreetMap contributors](https://www.openstreetmap.org/node/9695203425) under the [OpenStreetMap data license](https://www.openstreetmap.org/copyright).
