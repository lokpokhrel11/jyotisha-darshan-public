#!/usr/bin/env python3
# SPDX-License-Identifier: AGPL-3.0-or-later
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
if check:
    print('shared reference copies: ' + ('differ: ' + ', '.join(bad) if bad else 'all match shared/reference.json'))
    sys.exit(1 if bad else 0)
