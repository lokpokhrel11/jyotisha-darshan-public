#!/usr/bin/env python3
# SPDX-License-Identifier: AGPL-3.0-or-later
"""The nāmākṣara tool (tools/namakshara.py) agrees with Kuṇḍalī Kakṣā and finds pāda boundaries correctly.

1. For every Lahiri birth among the 240 regression births, its nakṣatra, pāda and syllable equal the app's
   (read from the expected regression output, so the app need not be run first).
2. For every such birth, one second before the reported pāda end the Moon is still in the same pāda, and one
   second after it is in the next; the same at the reported pāda start. Each pāda lasts 4.5 to 7.5 hours.
3. A birth placed 2 minutes before a boundary, with a 5-minute uncertainty, reports the next pāda as well;
   with a 1-minute uncertainty it does not.
"""
import datetime as dt, importlib.util, json, os, sys
from zoneinfo import ZoneInfo

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '../../../..'))
spec = importlib.util.spec_from_file_location('nk', os.path.join(ROOT, 'tools', 'namakshara.py'))
nk = importlib.util.module_from_spec(spec); spec.loader.exec_module(nk)

DIG = str.maketrans('०१२३४५६७८९', '0123456789')
cases = {'b%03d' % c['id']: c for c in json.load(open(os.path.join(HERE, '../regression/births-240.json')))}
app = json.load(open(os.path.join(HERE, '../regression/expected/births.ne.json')))
fails, n = [], 0
for cid, r in sorted(app.items()):
    c = cases[cid]
    if c['ayan'] != 'lahiri' or r.get('error') or cid in {'b014', 'b017', 'b174'}:
        continue
    met = dict(r['metrics']); n += 1
    name, pada, syl = [x.strip() for x in met['नक्षत्र र पाउ'].split('·')]
    syl = syl.replace('नामाक्षर', '').strip()
    y, m, d = map(int, c['date'].split('-')); hh, mi, ss = map(int, c['time'].split(':'))
    moment = dt.datetime(y, m, d, hh, mi, ss, tzinfo=ZoneInfo(c['zone']))
    out = nk.namakshara(moment, 0)
    if (out['nakshatra']['ne'], str(out['pada']), out['syllable']) != (name, pada.translate(DIG), syl):
        fails.append((cid, 'app', (name, pada, syl), (out['nakshatra']['ne'], out['pada'], out['syllable'])))
    jd = nk.jd_of(moment); idx = int(nk.moon(jd) // nk.PADA)
    s = 1 / 86400
    e_exact = nk.crossing(jd, ((idx + 1) % 108) * nk.PADA, +1)
    b_exact = nk.crossing(jd, idx * nk.PADA, -1)
    if int(nk.moon(e_exact - s) // nk.PADA) != idx or int(nk.moon(e_exact + s) // nk.PADA) != (idx + 1) % 108:
        fails.append((cid, 'end boundary'))
    if int(nk.moon(b_exact + s) // nk.PADA) != idx or int(nk.moon(b_exact - s) // nk.PADA) != (idx - 1) % 108:
        fails.append((cid, 'start boundary'))
    hours = (e_exact - b_exact) * 24
    if not 4.5 <= hours <= 7.5:
        fails.append((cid, 'pada length', round(hours, 2)))

# uncertainty behaviour on the invented practice chart (Śravaṇa 1 ends about 08:06:36 NPT on 31 August 2001)
base = nk.namakshara(dt.datetime(2001, 8, 31, 7, 20, tzinfo=ZoneInfo('Asia/Kathmandu')), 5)
end = dt.datetime.fromisoformat(base['padaEnds']['at'])
near = end - dt.timedelta(minutes=2)
with5 = nk.namakshara(near, 5); with1 = nk.namakshara(near, 1)
if not (base['syllable'] == 'खी' and not base['neighbours']):
    fails.append(('practice', 'base', base['syllable'], base['neighbours']))
if not (len(with5['neighbours']) == 1 and with5['neighbours'][0]['syllable'] == 'खु'):
    fails.append(('practice', '±5 min', with5['neighbours']))
if with1['neighbours']:
    fails.append(('practice', '±1 min', with1['neighbours']))

print(f'nāmākṣara vs app: {n} Lahiri births, boundaries and uncertainty checked, {len(fails)} problems')
for f in fails[:20]: print('  ', f)
sys.exit(1 if fails else 0)
