# SPDX-License-Identifier: AGPL-3.0-or-later
"""Writes kundali/THIRD-PARTY-NOTICES.md and kundali/licences.html from one list, so the two always agree.
build_single.py puts the same page inside the offline edition. Run it after changing a component."""
import html, os, re, sys
APP = os.path.abspath(sys.argv[1]) if len(sys.argv) > 1 else os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..', 'kundali'))
REPO = 'https://github.com/lokpokhrel11/jyotisha-darshan-public'
V = 'assets/v2/vendor/'; F = 'assets/v2/fonts/'
VERSION = re.search(r"APP_VERSION = '([^']+)'", open(os.path.join(APP, 'assets/v2/app.js'), encoding='utf8').read()).group(1)
TAG = 'kundali-' + VERSION
# name, files, licence, copyright, source, what was changed, licence text
ITEMS = [
 ('Swiss Ephemeris 2.10.03 (C source, commit fa78b50)', V + 'wasm/swisseph.wasm', 'AGPL-3.0 (one of its two licences; the Professional Licence has not been bought)', '© 1997-2021 Astrodienst AG, Switzerland. Authors: Dieter Koch and Alois Treindl. The Moshier model is by Steve Moshier.', 'https://github.com/aloistr/swisseph/tree/fa78b5065810fa9077e96475e33decb8f3ecd61c', 'Not changed. Compiled to WebAssembly.', V + 'LICENSE-sweph.txt'),
 ('sweph-wasm 2.6.9', V + 'ephemeris.mjs, ' + V + 'wasm/swisseph.js, ' + V + 'wasm/swisseph.wasm', 'AGPL-3.0-or-later', '© 2025 Pt. Prashant Tripathi', 'https://github.com/ptprashanttripathi/sweph-wasm/tree/v2.6.9', 'Not changed; ephemeris.mjs is dist/index.js under another name.', V + 'LICENSE-sweph.txt'),
 ('nepali-date-converter 3.4.2', V + 'nepali-date.mjs', 'MIT', 'See its licence text', 'https://www.npmjs.com/package/nepali-date-converter/v/3.4.2', 'Changed: the first two months of 2062 have 31 days each (the package has 30 and 32).', V + 'LICENSE-nepali-date.txt'),
 ('nepali-geo-pro-max 2.0.0', V + 'nepal-units.json', 'MIT', 'See its licence text', 'https://www.npmjs.com/package/nepali-geo-pro-max/v/2.0.0', 'Names of the 77 districts and 753 local levels, rearranged.', V + 'LICENSE-nepali-geo.txt'),
 ('GeoNames: Nepal extract, Cities 15000 and Cities 1000 (March 2023, taken from the npm package cities-1000-structured)', V + 'birthplaces.json, ' + V + 'birthplaces-world.json', 'CC BY 4.0', '© GeoNames, www.geonames.org', 'https://creativecommons.org/licenses/by/4.0/', 'Changed: filtered, shortened, and Nepal places tied to their local level. No warranty from GeoNames.', ''),
 ('OpenStreetMap: one point (Ghodagaun)', V + 'birthplaces.json', 'ODbL 1.0', '© OpenStreetMap contributors', 'https://www.openstreetmap.org/copyright', 'One coordinate.', ''),
 ('OpenStreetMap: Indian towns and villages (taken from github.com/Civic-Perks/civic-perks-osm-in, December 2026)', V + 'india/', 'ODbL 1.0', '© OpenStreetMap contributors', 'https://www.openstreetmap.org/copyright', 'Filtered, shortened, tied to districts and joined with the two lists below. The joined list in india/ is itself under ODbL 1.0.', ''),
 ('DataMeet: Indian village maps, and districts of the 2011 census', V + 'india/', 'ODbL 1.0 (villages); CC BY 2.5 India (districts)', '© DataMeet India community', 'https://github.com/datameet', 'Only the middle point and name of each village are used, and the district each place falls in.', ''),
 ('India Post: All India Pincode Directory (taken from the npm package india-pincode 2.5.9)', V + 'india/', 'Government Open Data License - India; package MIT', 'Department of Posts, Government of India, through data.gov.in', 'https://www.npmjs.com/package/india-pincode/v/2.5.9', 'Names and positions of post offices whose position agrees with their district and PIN code.', ''),
 ('Names of gotras', 'assets/v2/gotras.js', 'Names are facts; the lists they were gathered from are CC BY-SA 4.0 (Wikipedia)', 'Wikipedia contributors (ne: गोत्र; en: List of gotras, Agrawal); T. R. S. Iyengar, Gotra Pattika, 2020', 'https://ne.wikipedia.org/wiki/गोत्र', 'A selection of 110 spellings, reordered and respelled.', ''),
 ('EB Garamond, Inter, Noto Sans Devanagari, Noto Serif Devanagari, Jaini, Jaini Purva, Tiro Devanagari Sanskrit, Tillana, Great Vibes', F, 'SIL Open Font License 1.1', 'Named in each licence file', 'https://openfontlicense.org', 'Web subsets as published by Fontsource. Not sold on their own.', F + 'LICENSE-*.txt'),
 ('Janmapatrikā, Saṃvat 1827 (1770), Ms. Indic 3', 'assets/v2/janmapatrika-1770.jpg', 'No copyright, United States (as marked by the library)', 'Kislak Center, University of Pennsylvania Libraries', 'https://digitalcollections.library.upenn.edu/items/cc37e2f7-a8eb-48cc-a27a-9939a1b2100e', 'Two close views joined and cropped; the painting and colours are unchanged.', ''),
 ('Raja Ravi Varma, Riddhi-Siddhi Ganapati, about 1900 to 1915', 'assets/v2/patrika-ganesha.jpg', 'Public domain', 'The Metropolitan Museum of Art, Open Access', 'https://www.metmuseum.org/about-the-met/policies-and-documents/open-access', 'Cropped to remove the printed margin.', ''),
]
OFFLINE = os.environ.get('OFFLINE_LICENCES')
link = lambda u: f'<a href="{html.escape(u)}" target="_blank" rel="noopener">{html.escape(u)}</a>'
intro = [
 'Kundali Kaksha (कुण्डली कक्ष), version ' + VERSION + '. Copyright © 2026 Lok Raj Pokhrel.',
 'This program is free software: you can redistribute it and/or modify it under the terms of the GNU Affero General Public License as published by the Free Software Foundation, either version 3 of the License, or (at your option) any later version.',
 'It is distributed in the hope that it will be useful, but WITHOUT ANY WARRANTY; without even the implied warranty of MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.',
]
separate = 'The licence covers the software only. The course, articles, books, consultation reports, product photographs, names, marks, signature and seal are © Lok Raj Pokhrel, all rights reserved. LICENSE.md in the source lists them.'
SOURCE = [('Source of this version', f'{REPO}/tree/{TAG}'), ('Build instructions', f'{REPO}/blob/{TAG}/kundali/SOURCE.md'), ('What is licensed', f'{REPO}/blob/{TAG}/LICENSE.md')]
md = ['# Licence, source code and third-party notices', '', 'Generated by `dev/kundali/tools/make_licences.py`. Do not edit by hand.', '', *sum(([p, ''] for p in intro), []), '## Source code', '', *[f'- {a}: <{u}>' for a, u in SOURCE], '', separate, '', '## Work by other people', '']
for n, files, lic, who, src, changed, text in ITEMS:
    md += [f'### {n}', '', f'- Files: `{files}`', f'- Licence: {lic}' + (f' (text: `{text}`)' if text else ''), f'- Copyright: {who}', f'- Source: <{src}>', f'- Changes: {changed}', '']
md += ['## Used to build and test, not shipped', '', 'esbuild 0.24.2 (MIT), Playwright 1.63.0 (Apache-2.0), Emscripten 4.0.14 (MIT and University of Illinois/NCSA), pyswisseph 2.10.3.2 (AGPL-3.0), Skyfield 1.55 (MIT), nepali-datetime 1.0.8.5 (MIT), tzdata (Apache-2.0; data in the public domain). The JPL files DE405 and DE421 and the Swiss Ephemeris .se1 files are downloaded by the tests and never shipped.', '']
open(os.path.join(APP, 'THIRD-PARTY-NOTICES.md'), 'w', encoding='utf8').write('\n'.join(md))
read = lambda p: open(os.path.join(APP, p), encoding='utf8').read()
def body(h='h2'):
    out = [f'<p>{html.escape(p)}</p>' for p in intro] + [f'<{h}>Source code</{h}>', '<ul>' + ''.join(f'<li>{a}: {link(u)}</li>' for a, u in SOURCE) + '</ul>', f'<p>{html.escape(separate)}</p>', f'<{h}>Work by other people</{h}>', '<ul>']
    for n, files, lic, who, src, changed, text in ITEMS:
        out.append(f'<li><strong>{html.escape(n)}</strong><br>{html.escape(lic)}. {html.escape(who)}. {link(src)}<br>{html.escape(changed)}</li>')
    out.append('</ul>')
    texts = [('GNU Affero General Public License, version 3', read('LICENSE'))] + [(os.path.basename(t), read(t)) for t in (V + 'LICENSE-nepali-date.txt', V + 'LICENSE-nepali-geo.txt')]
    fonts = sorted(f for f in os.listdir(os.path.join(APP, F)) if f.startswith('LICENSE'))
    texts += [('SIL Open Font License: ' + f[8:-4], read(F + f)) for f in fonts]
    out += [f'<details><summary>{html.escape(t)}</summary><pre>{html.escape(x)}</pre></details>' for t, x in texts]
    return '\n'.join(out)
if __name__ == '__main__':
    open(os.path.join(APP, 'licences.html'), 'w', encoding='utf8').write(f"""<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'self'; font-src 'self'; script-src 'self'; img-src 'self'; base-uri 'none'; form-action 'none'">
<title>Licence and source code | Kundali Kaksha</title><script src="assets/v2/theme.js"></script><link rel="stylesheet" href="assets/v2/style.css"></head>
<body class="licences"><main>
<h1>Licence and source code</h1>
<p><a href="./">Kundali Kaksha · कुण्डली कक्ष</a></p>
{body()}
</main></body></html>
""")
    print('licences', TAG, len(ITEMS), 'components')
