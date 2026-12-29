#!/usr/bin/env python3
# SPDX-License-Identifier: AGPL-3.0-or-later
"""Every daśā end date and length of the 240 test births, in all three systems, worked out again from the page's own UTC birth,
bhayāta and bhabhoga with Python's datetime and zoneinfo. No tolerance in days: a date may differ only when the end lies within
25 minutes of local midnight, because bhayāta is printed to half a vipala (0.2 s), which moves a 20-year period by up to that much.
Usage: dasha_dates.py [births.en.json]  (written by tests/regression/run.cjs)"""
import json, os, re, sys, datetime as dt
from zoneinfo import ZoneInfo
H = os.path.dirname(os.path.abspath(__file__))
D = json.load(open(sys.argv[1] if len(sys.argv) > 1 else os.path.join(H, '..', 'regression', 'out', 'births.en.json')))
CASES = {'b%03d' % c['id']: c for c in json.load(open(os.path.join(H, '..', 'regression', 'births-240.json')))}
L = ['Ketu','Venus','Sun','Moon','Mars','Rāhu','Jupiter','Saturn','Mercury']; Y = [7,20,6,10,7,18,16,19,17]
def secs(t):
    g, p, v = map(float, re.match(r'(\d+) ghaṭī (\d+) pala ([\d.]+) vipala', t).groups()); return g*1440 + p*24 + v*.4
bad, near, dates, lengths = [], 0, 0, 0
for cid, r in D.items():
    m = dict(r['metrics']); z = ZoneInfo(CASES[cid]['zone']); f = 1 - secs(m['Bhayāta']) / secs(m['Bhabhoga'])
    born = dt.datetime.fromisoformat(re.search(r'UTC (\d{4}-\d\d-\d\dT[\d:.]+)Z', ' '.join(r['audit']))[1]).replace(tzinfo=dt.timezone.utc)
    k = L.index(r['dasha'][0][0].split(' · ')[0])
    for name in ('dasha', 'tribhagi', 'yogini'):
        rows = r[name]; t = born
        years = [Y[(k+i) % 9]*(2/3 if name == 'tribhagi' else 1) for i in range(9)] if name != 'yogini' else None
        if name == 'yogini':   # 1 to 8 years in order; the first is found from the length of the second
            second = int(rows[1][1].split()[0]); a = (second - 2) % 8; years = [(a+i) % 8 + 1 for i in range(8)]
        for i, row in enumerate(rows):
            span = years[i]*(f if i == 0 else 1); t += dt.timedelta(days=span*365.25); local = t.astimezone(z)
            shown = re.search(r'AD (\d{4}-\d\d-\d\d)', row[2])[1]; dates += 1
            if shown != local.date().isoformat():
                mins = local.hour*60 + local.minute; mins = min(mins, 1440-mins)
                if mins <= 25: near += 1
                else: bad.append((cid, name, i, shown, local.isoformat()))
            d = round(span*360); lengths += 1
            got = tuple(map(int, re.findall(r'\d+', row[1])[:3]))
            if got[2] > 29 or got[1] > 11 or abs(got[0]*360 + got[1]*30 + got[2] - d) > 1: bad.append((cid, name, i, row[1], d))
print(f'{len(D)} births: {dates} end dates, {near} within 25 minutes of midnight; {lengths} lengths; {len(bad)} differences')
for b in bad[:10]: print(' ', b)
print('PASS' if not bad else 'FAIL'); sys.exit(bool(bad))
