#!/usr/bin/env python3
"""Write every copy of the shared reference tables from shared/reference.json.

    python3 tools/sync_shared.py          # rewrite the copies
    python3 tools/sync_shared.py --check  # exit 1 if any copy differs (used in CI)
    python3 tools/sync_shared.py --check --course DIR   # also check the course repository checked out at DIR

Copies: nakshatra-data.js (course, Nepali), en/nakshatra-data.js (course, English),
kundali/assets/v2/nakshatra-data.js (the app; same as the Nepali course copy).
"""
import json, os, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ref = json.load(open(os.path.join(ROOT, 'shared', 'reference.json'), encoding='utf8'))


def edition(lang):
    P, S = ref['planets'], ref['signs']
    data = []
    for n in ref['nakshatras']:
        item = {'name': n[lang], 'syll': n['syll'], 'lord': P[n['lord']][lang], 'signs': [S[i][lang] for i in n['signs']]}
        if 'alternatives' in n:
            item['alternatives'] = n['alternatives']
        data.append(item)
    sup = ref['supplementary']
    obj = {'data': data, 'signs': [s[lang] for s in S], 'lords': [P[k][lang] for k in ref['signLords']],
           'source': ref['source'][lang], 'supplementary': {'name': sup[lang], 'syll': sup['syll'], 'includedIn108': sup['includedIn108']}}
    # The two editions have always used different JSON spacing; keep each byte-for-byte.
    body = json.dumps(obj, ensure_ascii=False, separators=(',', ':')) if lang == 'ne' else json.dumps(obj, ensure_ascii=False)
    return ref['headers'][lang] + '\nwindow.JyotishaNakshatra = ' + body + ';\n'


TARGETS = {'nakshatra-data.js': 'ne', 'en/nakshatra-data.js': 'en', 'kundali/assets/v2/nakshatra-data.js': 'ne'}

check = '--check' in sys.argv
targets = [(os.path.join(ROOT, rel), rel, lang) for rel, lang in TARGETS.items()]
if '--course' in sys.argv:   # the course site keeps its own copies of the two course files
    course = sys.argv[sys.argv.index('--course') + 1]
    targets += [(os.path.join(course, rel), 'course:' + rel, lang) for rel, lang in list(TARGETS.items())[:2]]
bad = []
for path, rel, lang in targets:
    want = edition(lang)
    have = open(path, encoding='utf8').read() if os.path.exists(path) else None
    if have == want:
        continue
    if check:
        bad.append(rel)
    else:
        open(path, 'w', encoding='utf8').write(want)
        print('wrote', rel)

# shared/offerings.js: the same data for pages opened from disk (file:// cannot fetch JSON).
_off_js = '/* Generated from shared/offerings.json by tools/sync_shared.py. Do not edit. */\nwindow.JD_OFFERINGS = ' + json.dumps(json.load(open(os.path.join(ROOT, 'shared', 'offerings.json'), encoding='utf8')), ensure_ascii=False) + ';\n'
_off_path = os.path.join(ROOT, 'shared', 'offerings.js')
if (open(_off_path, encoding='utf8').read() if os.path.exists(_off_path) else None) != _off_js:
    if check: bad.append('shared/offerings.js')
    else: open(_off_path, 'w', encoding='utf8').write(_off_js); print('wrote shared/offerings.js')

# Fee lists: the services array on each fee page must match shared/offerings.json (checked, never rewritten).
import re
def fee_list(path):
    t = open(path, encoding='utf8').read()
    i = t.index('const services = ['); j = t.index('];', i)
    items = re.findall(r"\{id:'([^']+)',\s*name:'([^']*)',\s*what:'([^']*)',\s*np:'([^']*)',\s*gulf:'([^']*)',\s*west:'([^']*)',\s*cad:'([^']*)'", t[i:j])
    return [list(x) for x in items]
off = json.load(open(os.path.join(ROOT, 'shared', 'offerings.json'), encoding='utf8'))
def want(lang):
    return [[s['id'], s['name'][lang], s['what'][lang], s['price']['np'] if lang == 'ne' else s['priceEn']['np'], s['price']['gulf'], s['price']['west'], s['price']['cad']] for s in off['services']]
pages = [(os.path.join(ROOT, 'services.html'), 'services.html', 'ne'), (os.path.join(ROOT, 'en/services.html'), 'en/services.html', 'en')]
if '--course' in sys.argv:
    pages += [(os.path.join(course, 'services.html'), 'course:services.html', 'ne'), (os.path.join(course, 'en/services.html'), 'course:en/services.html', 'en')]
for path, rel, lang in pages:
    if os.path.exists(path) and (fee_list(path) != want(lang) or len(want(lang)) < 1):
        bad.append(rel + ' (fees differ from shared/offerings.json)')

if check:
    print('shared reference copies: ' + ('differ: ' + ', '.join(bad) if bad else 'all match shared/reference.json'))
    sys.exit(1 if bad else 0)
