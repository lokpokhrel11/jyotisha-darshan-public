#!/usr/bin/env python3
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
EXCLUDE = ('dev/', '.github/', '.gitignore')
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
version = re.search(r"APP_VERSION = '([^']+)'", open(os.path.join(app, 'assets', 'v2', 'app.js')).read()).group(1)
info = {'app': version, 'commit': commit, 'commitTime': time.strftime('%Y-%m-%dT%H:%M:%SZ', time.gmtime(epoch)),
        'workingTreeChanges': dirty}
env = {**os.environ, 'SOURCE_DATE_EPOCH': str(epoch)}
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
