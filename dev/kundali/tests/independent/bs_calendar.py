#!/usr/bin/env python3
# SPDX-License-Identifier: AGPL-3.0-or-later
"""Every BS day 2000-2090 as the app converts it, against nepali-datetime (an independently maintained
Python calendar dataset). Reports every day that differs and every month whose length differs.
Usage: node bs_app_dump.mjs > app_bs.txt && python3 bs_calendar.py app_bs.txt"""
import sys, json, datetime as dt, nepali_datetime as nd
app = {}
for line in open(sys.argv[1]):
    bs, ad = line.split(); app[bs] = ad
ref, diffs, missing, extra = {}, [], [], []
for y in range(2000, 2091):
    for m in range(1, 13):
        for d in range(1, 33):
            try: x = nd.date(y, m, d)
            except ValueError: continue
            key = f'{y}-{m}-{d}'; ref[key] = x.to_datetime_date().isoformat()
for k, v in ref.items():
    if k not in app: missing.append(k)
    elif app[k] != v: diffs.append((k, app[k], v))
extra = [k for k in app if k not in ref]
months = {}
for k in set(app) | set(ref):
    y, m, _ = k.split('-'); months.setdefault((y, m), [0, 0])
for k in app: y, m, _ = k.split('-'); months[(y, m)][0] += 1
for k in ref: y, m, _ = k.split('-'); months[(y, m)][1] += 1
mdiff = sorted(((int(y), int(m), a, b) for (y, m), (a, b) in months.items() if a != b))
report = {'reference': f'nepali-datetime {nd.__version__ if hasattr(nd, "__version__") else ""}'.strip(), 'days_app': len(app), 'days_reference': len(ref),
          'day_mismatches': len(diffs), 'first_mismatches': diffs[:20], 'only_in_reference': missing[:20], 'only_in_app': extra[:20],
          'month_length_differences': mdiff}
json.dump(report, open('bs-last-run.json', 'w'), indent=1)
print(f"BS 2000-2090: app {len(app)} days, reference {len(ref)} days; AD date differs on {len(diffs)} days")
print(f"month-length differences (year, month, app days, reference days): {mdiff}")
for d in diffs[:10]: print('  ', d)
# Documented differences: BS 2062 Baisakh/Jestha (the app follows the published calendar, e.g. vedicmarga.com,
# Jestha 1 = 2005-05-14; the reference has 31/31) and BS 2087 Kartik/Mangsir (beyond published calendars).
DOCUMENTED = {(2062, 1), (2062, 2), (2087, 8), (2087, 9)}
undocumented = [m for m in mdiff if (m[0], m[1]) not in DOCUMENTED]
ym = lambda k: (int(k.split('-')[0]), int(k.split('-')[1]))
undoc_days = [d for d in diffs if ym(d[0]) not in DOCUMENTED]
missing = [k for k in missing if ym(k) not in DOCUMENTED]; extra = [k for k in extra if ym(k) not in DOCUMENTED]
print('PASS: only the documented months differ' if not (undocumented or undoc_days or missing or extra) else f'FAIL: undocumented differences {undocumented} {undoc_days[:5]}')
sys.exit(1 if (undocumented or undoc_days or missing or extra) else 0)
