#!/usr/bin/env python3
# SPDX-License-Identifier: AGPL-3.0-or-later
"""Assemble the deployable site from the repository (P0.6).

  build_release.py <repository root> <output folder>

Copies every tracked file except development material (dev/, .github/), then, inside kundali/:
  - writes version.json (app version, commit, commit time),
  - regenerates sw.js (cache name = hash of the app files, so any change invalidates old caches),
  - rebuilds the offline single file and its zip,
  - writes SHA256SUMS for every file in kundali/.
The output depends only on the commit: timestamps come from the commit time (SOURCE_DATE_EPOCH), so two
builds of the same commit are byte-identical. CI checks this.
"""
import hashlib, json, os, re, shutil, subprocess, sys, time

REPO, OUT = os.path.abspath(sys.argv[1]), os.path.abspath(sys.argv[2])
TOOLS = os.path.dirname(os.path.abspath(__file__))
EXCLUDE = ('dev/', '.github/', '.gitignore', 'LICENSE.md', 'tools/LICENSE')
GENERATED = ('kundali/Jyotisha-Private.html', 'kundali/Jyotisha-Kundali-Maker.zip', 'kundali/sw.js', 'kundali/version.json', 'kundali/SHA256SUMS')

git = lambda *a: subprocess.run(['git', '-C', REPO, *a], capture_output=True, text=True, check=True).stdout.strip()
commit = os.environ.get('GITHUB_SHA') or git('rev-parse', 'HEAD')
epoch = int(os.environ.get('SOURCE_DATE_EPOCH') or git('log', '-1', '--format=%ct', commit))
dirty = bool(git('status', '--porcelain', '--', 'kundali'))

if os.path.exists(OUT): shutil.rmtree(OUT)
for rel in git('ls-files').splitlines():
    if rel.startswith(EXCLUDE) or rel in GENERATED: continue
    src, dst = os.path.join(REPO, rel), os.path.join(OUT, rel)
    if not os.path.isfile(src): continue
    os.makedirs(os.path.dirname(dst), exist_ok=True)
    shutil.copyfile(src, dst)
    os.utime(dst, (epoch, epoch))

app = os.path.join(OUT, 'kundali')
# Another address: SITE_URL=https://example.org writes that address in place of the GitHub Pages one, everywhere,
# and adds the Cloudflare Pages files. MOVE_TO=https://example.org builds the old site with its "move your purchases" link.
OLD_URL = 'https://lokpokhrel11.github.io/jyotisha-darshan-public'
SITE_URL, MOVE_TO = os.environ.get('SITE_URL', '').rstrip('/'), os.environ.get('MOVE_TO', '').rstrip('/')
for value in (SITE_URL, MOVE_TO):
    if value and not re.fullmatch(r'https://[a-z0-9.-]+(:\d+)?|http://(localhost|127\.0\.0\.1):\d+', value): sys.exit('Not a site address: ' + value)
if SITE_URL:
    for base, _, names in os.walk(OUT):
        for n in names:
            if not n.endswith(('.html', '.js', '.mjs', '.json', '.webmanifest', '.xml')): continue
            p = os.path.join(base, n); text = open(p, encoding='utf8').read()
            new = text.replace(OLD_URL, SITE_URL).replace(OLD_URL[8:], SITE_URL.split('//')[1])   # also where it is only printed
            if new != text: open(p, 'w', encoding='utf8').write(new)
    # The privacy pages name the host, so they change with it.
    for page, was, now in (('en/privacy.html', 'The public site is hosted on GitHub Pages, and', 'The site is hosted on Cloudflare Pages, and its source files are kept on GitHub;'), ('privacy.html', 'सार्वजनिक साइट GitHub Pages मा छ।', 'साइट Cloudflare Pages मा छ र यसका स्रोत फाइल GitHub मा छन्।')):
        p = os.path.join(OUT, page); text = open(p, encoding='utf8').read()
        assert text.count(was) == 1, page
        open(p, 'w', encoding='utf8').write(text.replace(was, now))
    for n in ('_headers', '404.html'): shutil.copyfile(os.path.join(TOOLS, '..', 'cloudflare', n), os.path.join(OUT, n))
if MOVE_TO:
    p = os.path.join(app, 'assets', 'v2', 'purchases.js'); text = open(p, encoding='utf8').read()
    assert text.count("const MOVE_TO = '';") == 1
    open(p, 'w', encoding='utf8').write(text.replace("const MOVE_TO = '';", "const MOVE_TO = '" + MOVE_TO + "';"))
version = re.search(r"APP_VERSION = '([^']+)'", open(os.path.join(app, 'assets', 'v2', 'app.js')).read()).group(1)
info = {'app': version, 'commit': commit, 'commitTime': time.strftime('%Y-%m-%dT%H:%M:%SZ', time.gmtime(epoch)),
        'workingTreeChanges': dirty}
env = {**os.environ, 'SOURCE_DATE_EPOCH': str(epoch)}
subprocess.run([sys.executable, os.path.join(TOOLS, 'make_licences.py'), app], check=True, env=env)
subprocess.run([sys.executable, os.path.join(TOOLS, 'make_sw.py'), app], check=True, env=env)
info['serviceWorkerCache'] = re.search(r"const CACHE = '([^']+)'", open(os.path.join(app, 'sw.js')).read()).group(1)
subprocess.run([sys.executable, os.path.join(TOOLS, 'build_single.py'), app, os.path.join(app, 'Jyotisha-Kundali-Maker.zip'),
                os.path.join(TOOLS, 'README-single.md'), os.path.join(app, 'Jyotisha-Private.html')], check=True, env=env)
with open(os.path.join(app, 'version.json'), 'w') as f: json.dump(info, f, indent=1); f.write('\n')

sums = []
for base, _, names in os.walk(app):
    for n in names:
        p = os.path.join(base, n)
        if n == 'SHA256SUMS': continue
        sums.append((os.path.relpath(p, app).replace(os.sep, '/'), hashlib.sha256(open(p, 'rb').read()).hexdigest()))
with open(os.path.join(app, 'SHA256SUMS'), 'w') as f:
    for rel, h in sorted(sums): f.write(f'{h}  {rel}\n')
total = sum(os.path.getsize(os.path.join(b, n)) for b, _, ns in os.walk(OUT) for n in ns)
print(json.dumps({**info, 'files': len(sums), 'siteBytes': total}, indent=1))
