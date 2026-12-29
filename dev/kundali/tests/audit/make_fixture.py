#!/usr/bin/env python3
# SPDX-License-Identifier: AGPL-3.0-or-later
"""Builds births-447.json from the two tables of the independent audit of 28 December 2026.
Kept: the auditors' inputs and expected values. Added here: all nine Vimshottari ends, worked out from the auditors'
first end (UTC) with 365.25-day years and Python's own zoneinfo, and the lengths as whole days of a 360-day year.
Nothing here uses the app's code. Usage: make_fixture.py <findings.csv> <second-engine.csv>"""
import csv, json, sys, os, datetime as dt
from zoneinfo import ZoneInfo
Z = ZoneInfo('Asia/Kathmandu'); LORDS = ['Ketu','Venus','Sun','Moon','Mars','Rāhu','Jupiter','Saturn','Mercury']
YEARS = dict(zip(LORDS, [7,20,6,10,7,18,16,19,17]))
a = list(csv.DictReader(open(sys.argv[1]))); b = list(csv.DictReader(open(sys.argv[2]))); assert len(a) == len(b) == 447
out = []
for x, y in zip(a, b):
    assert x['local'][:10] == y['date'] and x['local'][11:19] == y['time']
    end = dt.datetime.fromisoformat(x['expected_end_utc']); born = dt.datetime.fromisoformat(x['local']); k = LORDS.index(x['lord'])
    ends = []; t = end
    for i in range(9):
        lord = LORDS[(k + i) % 9]
        if i: t += dt.timedelta(days=365.25 * YEARS[lord])
        ends.append([lord, t.astimezone(Z).date().isoformat()])
    days = round((end - born).total_seconds() / 86400 / 365.25 * 360)
    out.append(dict(date=y['date'], time=y['time'], nak=int(x['nak']), pada=int(x['pada']), tithi=x['tithi'], yoga=x['yoga'], karana=x['karana'],
        weekday=x['expected_weekday'], month=int(x['month']), saka=int(x['expected_saka']), vs=int(x['expected_VS']),
        d9lagna=int(y['D9asc'].split('/')[1]), balance=[days // 360, days % 360 // 30, days % 30], firstEndUtc=x['expected_end_utc'], ends=ends))
    assert ends[0][1] == x['expected_first_date'], (x['local'], ends[0], x['expected_first_date'])
    changed = {c.split()[0]: c.split()[-1] for c in x['date_changes'].split('|') if c.strip()}
    for lord, d in ends:
        if lord in changed: assert d == changed[lord], (x['local'], lord, d, changed[lord])
json.dump(out, open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'births-447.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
print(len(out), 'births')
