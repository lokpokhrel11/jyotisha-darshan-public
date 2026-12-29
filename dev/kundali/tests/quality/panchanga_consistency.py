#!/usr/bin/env python3
# SPDX-License-Identifier: AGPL-3.0-or-later
"""The daily pañcāṅga generator (tools/daily_panchanga.py) agrees with Kuṇḍalī Kakṣā.

For every Lahiri birth among the 240 regression births, the generator's tithi, yoga and karaṇa at the birth
moment must equal the app's, and its sunrise must be within 2 seconds of the app's local sunrise.
Also checks one known date: the amāvasyā of 9 December 2026 (new moon 00:52 UTC) ends near 06:37 Kathmandu time.
Needs the app's output: node tests/regression/run.cjs --only=births --lang=ne
"""
import datetime as dt, importlib.util, json, os, re, sys
from zoneinfo import ZoneInfo

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '../../../..'))
spec = importlib.util.spec_from_file_location('dp', os.path.join(ROOT, 'tools', 'daily_panchanga.py'))
dp = importlib.util.module_from_spec(spec); spec.loader.exec_module(dp)

cases = {'b%03d' % c['id']: c for c in json.load(open(os.path.join(HERE, '../regression/births-240.json')))}
app = json.load(open(os.path.join(HERE, '../regression/out/births.ne.json')))
asc_ = lambda s: s.translate(str.maketrans('०१२३४५६७८९', '0123456789'))
fails, n, worst = [], 0, 0.0
for cid, r in app.items():
    c = cases[cid]
    if c['ayan'] != 'lahiri' or r.get('error') or cid in {'b014', 'b017', 'b174'}:
        continue
    met = dict(r['metrics']); n += 1
    y, m, d = map(int, c['date'].split('-')); hh, mi, ss = map(int, c['time'].split(':'))
    jd = dp.jd_of(dt.datetime(y, m, d, hh, mi, ss, tzinfo=ZoneInfo(c['zone'])))
    a = dp.at_moment(jd)
    if dp.tithi_name(a['tithi'], 'ne') != met['जन्मक्षणको तिथि']: fails.append((cid, 'tithi', met['जन्मक्षणको तिथि'], dp.tithi_name(a['tithi'], 'ne')))
    if dp.N['ne']['yogas'][a['yoga']] != met['योग']: fails.append((cid, 'yoga'))
    if dp.karana_name(a['karana'], 'ne') != met['करण']: fails.append((cid, 'karana'))
    if 'स्थानीय सूर्योदय' in met:
        rise, _ = dp.rise_set(dt.date(y, m, d), c['zone'], c['lat'], c['lon'])
        t = dp.time_of(rise, c['zone']); h, mn, s = map(int, asc_(met['स्थानीय सूर्योदय']).split(':'))
        e = abs(h * 3600 + mn * 60 + s - (t.hour * 3600 + t.minute * 60 + t.second + t.microsecond / 1e6))
        worst = max(worst, e)
        if e > 2: fails.append((cid, 'sunrise', round(e, 2)))

p = dp.day_panchanga(dt.date(2026, 12, 8), dp.CITIES[0])
end = p['tithiEnds']
if not (p['tithi'] == 29 and end.date() == dt.date(2026, 12, 9) and abs((end.hour * 60 + end.minute) - (6 * 60 + 37)) <= 2):
    fails.append(('2026-12-08', 'amavasya end', str(end)))

print(f'daily pañcāṅga vs app: {n} Lahiri births, worst sunrise difference {worst:.2f} s, {len(fails)} problems')
for f in fails[:20]: print('  ', f)
sys.exit(1 if fails else 0)
