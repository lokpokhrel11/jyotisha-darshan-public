"""Build the single-file offline edition (Jyotisha-Private.html) from the source folder."""
import base64, os, re, shutil, subprocess, sys, tempfile, zipfile

SRC = sys.argv[1]            # Kundali-Maker-Source folder
OUT_ZIP = sys.argv[2]        # path of Jyotisha-Kundali-Maker.zip to write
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
assert 'birthplaceData' in bp and 'fetch(' not in bp
open(os.path.join(T, 'birthplace.js'), 'w').write(bp)

# 3. entry: run the app, then do what start.js does after a successful load
open(os.path.join(T, 'entry.js'), 'w').write("""import './app.js';
document.getElementById('calculationStatus').textContent = '';
for (const id of ['generate','sample','import']) document.getElementById(id).disabled = false;
""")
esbuild = os.environ.get('ESBUILD') or shutil.which('esbuild') or os.path.join(os.path.dirname(os.path.abspath(__file__)), 'node_modules', '.bin', 'esbuild')
bundle = os.path.join(tmp, 'bundle.js')
subprocess.run([esbuild, os.path.join(T, 'entry.js'), '--bundle', '--format=esm', '--platform=browser',
                '--loader:.json=json', '--target=es2022', '--outfile=' + bundle], check=True)
js = open(bundle).read()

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
       "script-src 'unsafe-inline' 'wasm-unsafe-eval'; connect-src data: https://api.anthropic.com; base-uri 'none'; form-action 'none'")
html = re.sub(r'<meta http-equiv="Content-Security-Policy" content="[^"]*">',
              '<meta http-equiv="Content-Security-Policy" content="' + csp + '">', html)
html = html.replace('<script src="assets/v2/theme.js"></script>', '<script>' + open(os.path.join(A, 'theme.js')).read() + '</script>')
html = html.replace('<link rel="stylesheet" href="assets/v2/style.css">', '<style>' + fonts + css + '</style>')
html = re.sub(r'<script defer src="assets/v2/nakshatra-data.js"></script>',
              lambda m: '<script>' + open(os.path.join(A, 'nakshatra-data.js')).read() + '</script>', html)
html = re.sub(r'<script defer src="assets/v2/start.js"></script>',
              lambda m: '<script type="module">window.JYOTISHA_WASM_URL="data:application/wasm;base64,' + wasm + '";\n' + js + '</script>', html)
html = re.sub(r'<a class="dl"[^>]*>[^<]*</a>', '', html)
html = re.sub(r'<link rel="(?:icon|apple-touch-icon|manifest)"[^>]*>\n?', '', html)
html = html.replace(" manifest-src 'self'; worker-src 'self';", '')
assert 'assets/v2' not in html, re.findall(r'.{40}assets/v2.{40}', html)[:3]
outdir = tempfile.mkdtemp()
open(os.path.join(outdir, 'Jyotisha-Private.html'), 'w').write(html)

readme_src = os.path.join(sys.argv[3]) if len(sys.argv) > 3 else None
with zipfile.ZipFile(OUT_ZIP, 'w', zipfile.ZIP_DEFLATED) as z:
    z.write(os.path.join(outdir, 'Jyotisha-Private.html'), 'Jyotisha-Private.html')
    if readme_src: z.write(readme_src, 'README.md')
    for lic in ('LICENSE-nepali-date.txt', 'LICENSE-sweph.txt'):
        z.write(os.path.join(A, 'vendor', lic), lic)
    for lic in sorted(os.listdir(os.path.join(A, 'fonts'))):
        if lic.startswith('LICENSE'): z.write(os.path.join(A, 'fonts', lic), 'fonts-' + lic)
print('single file', round(len(html) / 1e6, 2), 'MB ->', OUT_ZIP)
