#!/usr/bin/env python3
# SPDX-License-Identifier: AGPL-3.0-or-later
"""Independent astronomical reference validation.

Recomputes the 240 regression births with pyswisseph and the JPL-based Swiss Ephemeris files
(sepl_18.se1, semo_18.se1) and Python zoneinfo, then compares with what the app printed
(regression/out/births.ne.json, written by `node ../regression/run.cjs --only=births --lang=ne`).

The app uses the analytical Moshier ephemeris in WebAssembly and the browser's time-zone data,
so this is an independent check of ephemeris and time handling. It checks a random sample of
240 births; it is not exhaustive validation of every date in the range.

Usage: python3 validate.py <ephe dir> [app output json]
Exit 1 if any value is outside tolerance or any categorical value differs (known exclusions aside).
"""
import json, re, sys, os, datetime as dt
from zoneinfo import ZoneInfo
import swisseph as swe

HERE = os.path.dirname(os.path.abspath(__file__))
EPHE = sys.argv[1] if len(sys.argv) > 1 else os.environ.get('SE_EPHE_PATH', '')
OUT = sys.argv[2] if len(sys.argv) > 2 else os.path.join(HERE, '..', 'regression', 'out', 'births.ne.json')
CASES = os.path.join(HERE, '..', 'regression', 'births-240.json')
swe.set_ephe_path(EPHE)

# Tolerances: arcseconds for longitudes, seconds of time for bhayat/bhabhoga/sunrise, days for the dasha balance.
TOL = {'planet': 2.0, 'moon': 5.0, 'mean_node': 1.0, 'true_node': 60.0, 'asc': 1.0,
       'bhayat': 6.0, 'bhabhoga': 6.0, 'sunrise': 2.0, 'dasha_days': 1.0}
# Births whose historical UTC offset differs between browser time-zone data and IANA tzdata (see VERIFICATION.md).
KNOWN_TZ_EXCLUSIONS = {'b014', 'b017', 'b174'}  # Oslo 1918, Reykjavik 1905, Reykjavik 1902

SIGNS = 'मेष वृष मिथुन कर्कट सिंह कन्या तुला वृश्चिक धनु मकर कुम्भ मीन'.split()
YOGAS = 'विष्कुम्भ प्रीति आयुष्मान् सौभाग्य शोभन अतिगण्ड सुकर्मा धृति शूल गण्ड वृद्धि ध्रुव व्याघात हर्षण वज्र सिद्धि व्यतीपात वरीयान् परिघ शिव सिद्ध साध्य शुभ शुक्ल ब्रह्म इन्द्र वैधृति'.split()
MOV = 'बव बालव कौलव तैतिल गर वणिज विष्टि'.split()
TN = 'प्रतिपदा द्वितीया तृतीया चतुर्थी पञ्चमी षष्ठी सप्तमी अष्टमी नवमी दशमी एकादशी द्वादशी त्रयोदशी चतुर्दशी'.split()
SID = {'lahiri': swe.SIDM_LAHIRI, 'raman': swe.SIDM_RAMAN, 'krishnamurti': swe.SIDM_KRISHNAMURTI}
DASHA_YEARS = [7, 20, 6, 10, 7, 18, 16, 19, 17]

asc_ = lambda s: s.translate(str.maketrans('०१२३४५६७८९', '0123456789')).replace('−', '-')
def deg(s):
    m = re.search(r'(\d+)°(\d+)′(\d+)″', asc_(s)); return int(m[1]) + int(m[2]) / 60 + int(m[3]) / 3600
angdiff = lambda a, b: (a - b + 180) % 360 - 180
def ghadi(s):
    m = re.match(r'(\d+) घडी (\d+) पला ([\d.]+) विपला', asc_(s)); return int(m[1]) * 1440 + int(m[2]) * 24 + float(m[3]) * 0.4

cases = {'b%03d' % c['id']: c for c in json.load(open(CASES))}
app = json.load(open(OUT))
stats = {k: [] for k in TOL}
BODIES = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn', 'Rahu', 'Ketu']
per_body = {b: [] for b in BODIES}
fails, checked, excluded = [], 0, []
for cid, r in app.items():
    c = cases[cid]
    if cid in KNOWN_TZ_EXCLUSIONS: excluded.append(cid); continue
    if r['error']: fails.append((cid, 'app error', r['error'][:90])); continue
    checked += 1
    met = dict(r['metrics'])
    y, m, d = map(int, c['date'].split('-')); hh, mi, ss = map(int, c['time'].split(':'))
    local = dt.datetime(y, m, d, hh, mi, ss, tzinfo=ZoneInfo(c['zone'])); u = local.astimezone(dt.timezone.utc)
    jd = swe.julday(u.year, u.month, u.day, u.hour + u.minute / 60 + u.second / 3600)
    swe.set_sid_mode(SID[c['ayan']], 0, 0)
    fl = swe.FLG_SWIEPH | swe.FLG_SIDEREAL | swe.FLG_SPEED
    codes = [swe.SUN, swe.MOON, swe.MARS, swe.MERCURY, swe.JUPITER, swe.VENUS, swe.SATURN, swe.TRUE_NODE if c['node'] == 'true' else swe.MEAN_NODE]
    P = [swe.calc_ut(jd, code, fl)[0] for code in codes]
    lons = [p[0] for p in P] + [(P[7][0] + 180) % 360]
    for i, ref in enumerate(lons):
        row = r['planets'][i]
        e = abs(angdiff(deg(row[1]) + SIGNS.index(row[2]) * 30, ref)) * 3600
        key = 'moon' if i == 1 else ('true_node' if c['node'] == 'true' else 'mean_node') if i >= 7 else 'planet'
        stats[key].append(e); per_body[BODIES[i]].append(e)
        if e > TOL[key]: fails.append((cid, key, i, round(e, 2)))
        if SIGNS[int(ref // 30)] != row[2]: fails.append((cid, 'sign', i))
        if ('वक्री' in row[0]) != (2 <= i <= 6 and P[i][3] < 0): fails.append((cid, 'retrograde', i))
        if row[4] != SIGNS[int(ref / (10 / 3)) % 12]: fails.append((cid, 'navamsa', i))
    asc = swe.houses_ex(jd, c['lat'], c['lon'], b'W', swe.FLG_SIDEREAL)[1][0]
    e = abs(angdiff(deg(met['लग्न']) + SIGNS.index(met['लग्न'].split()[0]) * 30, asc)) * 3600; stats['asc'].append(e)
    if e > TOL['asc']: fails.append((cid, 'asc', round(e, 3)))
    if met['नवांश लग्न'] != SIGNS[int(asc / (10 / 3)) % 12]: fails.append((cid, 'd9 lagna'))
    moon, sun = lons[1], lons[0]; sep = (moon - sun) % 360; t = int(sep // 12)
    tt = ('शुक्ल ' if t < 15 else 'कृष्ण ') + ('पूर्णिमा' if t == 14 else 'औँसी' if t == 29 else TN[t % 15])
    if met['जन्मक्षणको तिथि'] != tt: fails.append((cid, 'tithi', met['जन्मक्षणको तिथि'], tt))
    if met['योग'] != YOGAS[int(((sun + moon) % 360) // (40 / 3))]: fails.append((cid, 'yoga'))
    h = int(sep // 6); kar = 'किंस्तुघ्न' if h == 0 else ['शकुनि', 'चतुष्पद', 'नाग'][h - 57] if h >= 57 else MOV[(h - 1) % 7]
    if met['करण'] != kar: fails.append((cid, 'karana', met['करण'], kar))
    width = 360 / 27; start = (moon // width) * width
    dist = lambda j: (swe.calc_ut(j, swe.MOON, fl)[0][0] - start + 180) % 360 - 180
    def cross(tg):
        lo, hi = jd - 2, jd + 2
        for _ in range(50):
            md = (lo + hi) / 2
            lo, hi = (md, hi) if dist(md) < tg else (lo, md)
        return (lo + hi) / 2
    en, ex = cross(0), cross(width); el = (jd - en) * 86400; tot = (ex - en) * 86400
    for k, ref in (('bhayat', el), ('bhabhoga', tot)):
        e = abs(ghadi(met['भयात' if k == 'bhayat' else 'भभोग']) - ref); stats[k].append(e)
        if e > TOL[k]: fails.append((cid, k, round(e, 2)))
    bal = DASHA_YEARS[int(moon // width) % 9] * (1 - el / tot)
    yy, mm_, dd = map(int, re.findall(r'\d+', asc_(r['dasha'][0][1]))[:3])
    e = abs(yy + mm_ / 12 + dd / 360 - bal) * 365.25; stats['dasha_days'].append(e)
    if e > TOL['dasha_days']: fails.append((cid, 'dasha balance', round(e, 2)))
    if 'स्थानीय सूर्योदय' in met:
        day0 = dt.datetime(y, m, d, tzinfo=ZoneInfo(c['zone'])).astimezone(dt.timezone.utc)
        j0 = swe.julday(day0.year, day0.month, day0.day, day0.hour + day0.minute / 60 + day0.second / 3600)
        res = swe.rise_trans(j0, swe.SUN, swe.CALC_RISE | swe.BIT_HINDU_RISING, (c['lon'], c['lat'], 0), 0, 15, swe.FLG_SWIEPH)
        Y, Mo, D, hr = swe.revjul(res[1][0])
        loc = (dt.datetime(Y, Mo, D, tzinfo=dt.timezone.utc) + dt.timedelta(hours=hr)).astimezone(ZoneInfo(c['zone']))
        a = list(map(int, asc_(met['स्थानीय सूर्योदय']).split(':')))
        e = abs(a[0] * 3600 + a[1] * 60 + a[2] - (loc.hour * 3600 + loc.minute * 60 + loc.second + loc.microsecond / 1e6)); stats['sunrise'].append(e)
        if e > TOL['sunrise']: fails.append((cid, 'sunrise', round(e, 2)))
    off = local.utcoffset().total_seconds(); mo = re.search(r'\(([+−-])(\d\d):(\d\d)(?::(\d\d))?\)', asc_(' '.join(r['audit'])).replace('-', '−'))
    o = (1 if mo[1] == '+' else -1) * (int(mo[2]) * 3600 + int(mo[3]) * 60 + int(mo[4] or 0))
    if o != off: fails.append((cid, 'UTC offset', o, off))

report = {'engine_reference': f'pyswisseph {swe.version}, JPL files sepl_18/semo_18, tzdata via zoneinfo',
          'checked': checked, 'excluded_known_tz': sorted(excluded), 'tolerances': TOL,
          'stats': {k: {'n': len(v), 'max': round(max(v), 4), 'median': round(sorted(v)[len(v) // 2], 4)} for k, v in stats.items() if v},
          'per_body_max_arcsec': {b: round(max(v), 4) for b, v in per_body.items() if v},
          'failures': fails}
json.dump(report, open(os.path.join(HERE, 'last-run.json'), 'w'), ensure_ascii=False, indent=1)
print(f"checked {checked}, excluded {len(excluded)} (known historical time-zone cases)")
for k, v in report['stats'].items(): print(f"  {k:11s} n={v['n']:3d} max={v['max']:<9} median={v['median']:<9} tolerance={TOL[k]}")
print(('FAIL: %d failures' % len(fails)) if fails else 'PASS: all values within tolerance, all categorical values match')
for f in fails[:30]: print('  ', f)
sys.exit(1 if fails else 0)
