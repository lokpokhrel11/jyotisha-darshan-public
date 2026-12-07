#!/usr/bin/env python3
"""Stage 3 and 4 structures stay dormant until the owner switches them on, and work when they are switched on.

- shared/offerings.json: every flag is false; the fee pages carry no payment links while payments are off.
- tools/build_directory.py: writes nothing while the directory is off; a preview lists only practitioners with
  status 'listed' and consent on file; the site holds no directory page.
- tools/build_module.py: builds the template; refuses to write into the public repository; fails on an avoided
  spelling; adds the not-a-validated-prediction line to an interpretive lesson; keeps a module that cites class
  notes as a draft until the teacher's permission is recorded.
"""
import json, os, re, shutil, subprocess, sys, tempfile

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '../../../..'))
fails = []
def need(ok, what):
    if not ok:
        fails.append(what)
def run(*args):
    return subprocess.run([sys.executable, *args], cwd=ROOT, capture_output=True, text=True)

off = json.load(open(os.path.join(ROOT, 'shared/offerings.json'), encoding='utf8'))
need(off['flags'] == {'payments': False, 'membersEdition': False, 'directory': False, 'marketplace': False}, 'all offerings flags are off')
links = open(os.path.join(ROOT, 'services-links.js'), encoding='utf8').read()
need(not re.search(r'https?://', re.sub(r'/\*.*?\*/', '', links.split('window.JD_LINKS')[1], flags=re.S)), 'no payment link is set while payments are off')

tmp = tempfile.mkdtemp()
r = run('tools/build_directory.py', os.path.join(tmp, 'dir-off'))
need(r.returncode == 0 and not os.path.exists(os.path.join(tmp, 'dir-off')), 'directory builder writes nothing while switched off')
r = run('tools/build_directory.py', os.path.join(tmp, 'dir'), '--preview')
page = open(os.path.join(tmp, 'dir', 'directory.html'), encoding='utf8').read() if r.returncode == 0 else ''
en = open(os.path.join(tmp, 'dir', 'en', 'directory.html'), encoding='utf8').read() if r.returncode == 0 else ''
need('लोक पोखरेल' in page and 'Lok Pokhrel' in en, 'preview lists the consented practitioner')
need('काल्पनिक' not in page and 'invented' not in en.lower().split('</h1>')[1].split('not scientifically')[0], 'preview leaves out the example entry')
need('noindex' in page and 'पूर्वावलोकन' in page, 'preview is marked and not indexed')
need('वैज्ञानिक रूपमा प्रमाणित भविष्यवाणी होइन' in page, 'directory carries the not-a-prediction note')
need(not os.path.exists(os.path.join(ROOT, 'directory.html')) and not os.path.exists(os.path.join(ROOT, 'en', 'directory.html')), 'no directory page in the site')

r = run('tools/build_module.py', 'dev/modules/template', os.path.join(tmp, 'mod'))
need(r.returncode == 0 and os.path.exists(os.path.join(tmp, 'mod', 'example-module.zip')) and os.path.exists(os.path.join(tmp, 'mod', 'example-module', 'lesson-01.html')), 'template module builds')
r = run('tools/build_module.py', 'dev/modules/template', '.')
need(r.returncode != 0 and 'refusing' in (r.stdout + r.stderr), 'module builder refuses to write into the public site')
bad = os.path.join(tmp, 'bad'); shutil.copytree(os.path.join(ROOT, 'dev/modules/template'), bad)
p = os.path.join(bad, 'lesson-01.md'); t = open(p, encoding='utf8').read()
open(p, 'w', encoding='utf8').write(t.replace('यहाँ पाठको', 'पंचांग यहाँ पाठको'))
r = run('tools/build_module.py', bad, os.path.join(tmp, 'badout'))
need(r.returncode == 1 and 'पञ्चाङ्ग' in r.stdout, 'an avoided spelling fails the build')
open(p, 'w', encoding='utf8').write(t.replace('interpretive: no', 'interpretive: yes'))
r = run('tools/build_module.py', bad, os.path.join(tmp, 'interp'))
lesson = open(os.path.join(tmp, 'interp', 'example-module', 'lesson-01.html'), encoding='utf8').read() if r.returncode == 0 else ''
need('not scientifically validated prediction' in lesson, 'interpretive lesson carries the tradition note')
m = json.load(open(os.path.join(bad, 'module.json'), encoding='utf8')); m['status'] = 'ready'
json.dump(m, open(os.path.join(bad, 'module.json'), 'w', encoding='utf8'), ensure_ascii=False)
r = run('tools/build_module.py', bad, os.path.join(tmp, 'ready'))
need(r.returncode == 1 and 'permission' in r.stdout, 'a module citing class notes stays a draft without recorded permission')
shutil.rmtree(tmp)

for f in fails:
    print('FAIL ' + f)
print(f'FAIL: {len(fails)}' if fails else 'PASS: Stage 3 and 4 structures are dormant and work when switched on')
sys.exit(1 if fails else 0)
