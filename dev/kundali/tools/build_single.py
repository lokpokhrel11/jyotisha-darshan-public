# SPDX-License-Identifier: AGPL-3.0-or-later
"""Build the single-file offline edition (Jyotisha-Private.html) and its zip from the app folder.

Reproducible: the bundle is built from a relative path (no temporary directory names in the output) and zip
entries get a fixed timestamp from SOURCE_DATE_EPOCH (default: 2026-01-01), so the same source gives the same bytes.

Usage: build_single.py <app folder> <zip to write> [README for the zip] [also write the HTML here]
"""
import base64, os, re, shutil, subprocess, sys, tempfile, time, zipfile

SRC = sys.argv[1]            # app folder (the repository's kundali/)
OUT_ZIP = sys.argv[2]        # path of Jyotisha-Kundali-Maker.zip to write
EPOCH = int(os.environ.get('SOURCE_DATE_EPOCH', '1767225600'))
STAMP = time.gmtime(max(EPOCH, 315532800))[:6]
A = os.path.join(SRC, 'assets', 'v2')
tmp = tempfile.mkdtemp()
shutil.copytree(A, os.path.join(tmp, 'v2'))
T = os.path.join(tmp, 'v2')

# 1. app: hand the inlined WebAssembly URL to the ephemeris
app = open(os.path.join(T, 'app.js')).read()
assert 'module.default.init()' in app
app = app.replace('module.default.init()', 'module.default.init(window.JYOTISHA_WASM_URL)')
open(os.path.join(T, 'app.js'), 'w').write(app)

# 2. birthplace list: bundle the JSON instead of fetching it
bp = open(os.path.join(T, 'birthplace.js')).read()
bp = bp.replace("const gazetteerUrl = new URL('./vendor/birthplaces.json', import.meta.url);",
                "import birthplaceData from './vendor/birthplaces.json';")
bp = re.sub(r"async function loadPlaceIndex\(\) \{\n  const response = await fetch\(gazetteerUrl\);\n  if \(!response.ok\) throw Error\('Could not load birthplace data.'\);\n  const \{countries, places\} = await response.json\(\);",
            "async function loadPlaceIndex() {\n  const {countries, places} = birthplaceData;", bp)
# the worldwide town list (8 MB) is left out of the single file: if the bundled list has no match,
# the offline edition asks for latitude, longitude and time zone as before
bp = re.sub(r"async function loadWorldIndex\(countries\) \{\n  const response = await fetch\(worldUrl\);\n  if \(!response\.ok\) throw Error\('Could not load world place data\.'\);\n  const \{places\} = await response\.json\(\);\n  return \{places, index: indexPlaces\(places, countries\)\};\n\}",
            "async function loadWorldIndex(countries) {\n  return null;\n}", bp)
bp = bp.replace("const worldUrl = new URL('./vendor/birthplaces-world.json', import.meta.url);\n", "")
# Nepal's districts and local levels are bundled too
bp = bp.replace("const unitsUrl = new URL('./vendor/nepal-units.json', import.meta.url);", "import nepalUnits from './vendor/nepal-units.json';")
bp = bp.replace("""  const response = await fetch(unitsUrl);
  if (!response.ok) throw Error('Could not load Nepal place data.');
  const {districts, units} = await response.json();""", "  const {districts, units} = nepalUnits;")
assert 'nepalUnits' in bp and 'birthplaceData' in bp and 'fetch(' not in bp, 'birthplace.js changed shape; update build_single.py'
open(os.path.join(T, 'birthplace.js'), 'w').write(bp)

# the Indian village list (17 MB) is left out in the same way
ind = open(os.path.join(T, 'india-places.js')).read()
assert 'export async function findIndia(query)' in ind
open(os.path.join(T, 'india-places.js'), 'w').write('// left out of the offline file\nexport async function findIndia() { return null; }\n')

# 3. entry: run the app, then do what start.js does after a successful load
open(os.path.join(T, 'entry.js'), 'w').write("""import './app.js';
document.getElementById('calculationStatus').textContent = '';
for (const id of ['generate','sample','import']) document.getElementById(id).disabled = false;
""")
esbuild = (os.environ.get('ESBUILD') or shutil.which('esbuild')
           or os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'node_modules', '.bin', 'esbuild'))
if os.sep in esbuild: esbuild = os.path.abspath(esbuild)   # the bundler runs from the temporary folder
bundle = os.path.join(tmp, 'bundle.js')
subprocess.run([esbuild, os.path.join('v2', 'entry.js'), '--bundle', '--format=esm', '--platform=browser', '--log-level=warning',
                '--loader:.json=json', '--target=es2022', '--outfile=bundle.js'], check=True, cwd=tmp)
js = open(bundle).read()
# pictures the scripts load by address (the janmapatrikā decorations) travel inside the file too
def inline_url(m):
    rel = m.group(1); mime = 'image/png' if rel.endswith('.png') else 'image/jpeg'
    return 'new URL("data:' + mime + ';base64,' + base64.b64encode(open(os.path.join(A, rel), 'rb').read()).decode() + '")'
js = re.sub(r'new URL\("\./([\w.-]+\.(?:jpg|jpeg|png))", import\.meta\.url\)', inline_url, js)

# 4. styles with fonts embedded
fonts = open(os.path.join(A, 'fonts.css')).read()
def embed(m):
    data = base64.b64encode(open(os.path.join(A, m.group(1)), 'rb').read()).decode()
    return "url(data:font/woff2;base64," + data + ")"
fonts = re.sub(r"url\((fonts/[^)]+\.woff2)\)", embed, fonts)
css = open(os.path.join(A, 'style.css')).read().replace('@import url(fonts.css);', '')
wasm = base64.b64encode(open(os.path.join(A, 'vendor', 'wasm', 'swisseph.wasm'), 'rb').read()).decode()

html = open(os.path.join(SRC, 'index.html')).read()
csp = ("default-src 'none'; style-src 'unsafe-inline'; font-src data:; img-src data:; "
       "script-src 'unsafe-inline' 'wasm-unsafe-eval'; connect-src data:" + (' https://api.anthropic.com' if 'https://api.anthropic.com' in html else '') + "; base-uri 'none'; form-action 'none'")
html = re.sub(r'<meta http-equiv="Content-Security-Policy" content="[^"]*">',
              '<meta http-equiv="Content-Security-Policy" content="' + csp + '">', html)
html = html.replace('<script src="assets/v2/theme.js"></script>', '<script>' + open(os.path.join(A, 'theme.js')).read() + '</script>')
html = html.replace('<link rel="stylesheet" href="assets/v2/style.css">', '<style>' + fonts + css + '</style>')
html = re.sub(r'<script defer src="assets/v2/nakshatra-data.js"></script>',
              lambda m: '<script>' + open(os.path.join(A, 'nakshatra-data.js')).read() + '</script>', html)
html = re.sub(r'<script defer src="assets/v2/start.js"></script>',
              lambda m: '<script type="module">window.JYOTISHA_WASM_URL="data:application/wasm;base64,' + wasm + '";\n' + js + '</script>', html)
html = re.sub(r'<a class="dl"[^>]*>[^<]*</a>', '', html)
html = re.sub(r'<link rel="(?:icon|apple-touch-icon|manifest|modulepreload)"[^>]*>\n?', '', html)
html = html.replace(" manifest-src 'self'; worker-src 'self';", '')
# pictures shown on the home and services screens travel inside the file (img-src allows data: only)
_images = {}
def inline_image(m):
    rel = m.group(1)
    if rel not in _images:
        mime = 'image/png' if rel.endswith('.png') else 'image/jpeg'
        _images[rel] = 'data:' + mime + ';base64,' + base64.b64encode(open(os.path.join(A, rel), 'rb').read()).decode()
    return 'src="' + _images[rel] + '"'
html = re.sub(r'src="assets/v2/([^"]+\.(?:jpg|jpeg|png))"', inline_image, html)
# The licence page travels inside the file, because it is passed on by itself.
sys.argv, keep = [sys.argv[0], SRC], sys.argv
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import make_licences
sys.argv = keep
html = html.replace('</main>', '<section class="panel licences" id="licences"><h2>Licence and source code</h2>' + make_licences.body('h3') + '</section></main>', 1)
html = html.replace('href="licences.html"', 'href="#licences"')
assert html.count('id="licences"') == 1 and 'href="#licences"' in html
assert 'assets/v2' not in re.sub(r'(?s)<section class="panel licences".*?</section>', '', html), re.findall(r'.{40}assets/v2.{40}', html)[:3]
outdir = tempfile.mkdtemp()
open(os.path.join(outdir, 'Jyotisha-Private.html'), 'w').write(html)

readme_src = sys.argv[3] if len(sys.argv) > 3 and sys.argv[3] else None
def add(z, name, data):
    info = zipfile.ZipInfo(name, date_time=STAMP); info.compress_type = zipfile.ZIP_DEFLATED; info.external_attr = 0o644 << 16
    z.writestr(info, data)
with zipfile.ZipFile(OUT_ZIP, 'w') as z:
    add(z, 'Jyotisha-Private.html', html.encode())
    if readme_src: add(z, 'README.md', open(readme_src, 'rb').read())
    add(z, 'LICENSE.txt', open(os.path.join(SRC, 'LICENSE'), 'rb').read())
    add(z, 'THIRD-PARTY-NOTICES.md', open(os.path.join(SRC, 'THIRD-PARTY-NOTICES.md'), 'rb').read())
    add(z, 'SOURCE.md', open(os.path.join(SRC, 'SOURCE.md'), 'rb').read())
    for lic in ('LICENSE-nepali-date.txt', 'LICENSE-sweph.txt', 'LICENSE-nepali-geo.txt'):
        add(z, lic, open(os.path.join(A, 'vendor', lic), 'rb').read())
    for lic in sorted(os.listdir(os.path.join(A, 'fonts'))):
        if lic.startswith('LICENSE'): add(z, 'fonts-' + lic, open(os.path.join(A, 'fonts', lic), 'rb').read())
if len(sys.argv) > 4: open(sys.argv[4], 'w').write(html)
shutil.rmtree(tmp, ignore_errors=True); shutil.rmtree(outdir, ignore_errors=True)
print('single file', round(len(html) / 1e6, 2), 'MB ->', OUT_ZIP)
