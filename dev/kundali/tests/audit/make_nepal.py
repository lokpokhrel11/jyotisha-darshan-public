#!/usr/bin/env python3
# SPDX-License-Identifier: AGPL-3.0-or-later
"""Builds nepal-1986.json from the auditor's cases.csv (28 December 2026): Kathmandu births around the clock change of
1 January 1986 and every year 1950 to 2025. Of the 900 skipped seconds, one in fifteen and the last are kept.
Usage: make_nepal.py <cases.csv>"""
import csv, json, os, sys
out = []
for i, r in enumerate(x for x in csv.DictReader(open(sys.argv[1]))):
    skipped = r['date'] == '1986-01-01' and r['input'] < '00:15:00' and r['mode'] == 'clock'
    if skipped and int(r['input'][6:]) % 15 and r['input'] != '00:14:59': continue
    c = dict(date=r['date'], input=r['input'], mode=r['mode'], rise=r['rise'], offset=r['override'])
    c.update(dict(reject=True) if r['status'].startswith('reject') else dict(utc=r['expected_utc'], time=r['expected_time'], lagna=float(r['expected_lagna']),
             bs=r['expected_bs'], sunrise=r['expected_rise'], elapsed=int(r['expected_elapsed'])))
    out.append(c)
json.dump(out, open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'nepal-1986.json'), 'w'), separators=(',', ':')); print(len(out))
