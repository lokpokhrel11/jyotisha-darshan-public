# SPDX-License-Identifier: AGPL-3.0-or-later
"""Second working of sunset, day and night length and lunar month names, in different code from the app.
Sunset: a plain solar formula (NOAA), and pyswisseph. Month: every new moon found by stepping, then named by saṅkrānti."""
import json, math, sys
import swisseph as swe
swe.set_sid_mode(swe.SIDM_LAHIRI)
F = swe.FLG_MOSEPH | swe.FLG_SIDEREAL
data = json.load(open(sys.argv[1])); bad = []; n = 0
M = 'Caitra Vaisakha Jyestha Asadha Sravana Bhadra Asvina Karttika Margasirsa Pausa Magha Phalguna'.split()
def elong(t): return (swe.calc_ut(t, swe.MOON, F)[0][0] - swe.calc_ut(t, swe.SUN, F)[0][0]) % 360
def newmoons(a, b):
    out = []; t = a; e = elong(t)
    while t < b:
        u = t + .5; g = elong(u)
        if g < e - 180:
            lo, hi = t, u
            for _ in range(40):
                m = (lo + hi) / 2
                if elong(m) > 180: lo = m
                else: hi = m
            out.append(hi)
        t, e = u, g
    return out
sign = lambda t: int(swe.calc_ut(t, swe.SUN, F)[0][0] // 30)
def noaa(jd, lat):  # half day arc in days, centre of the disc, no refraction
    T = (jd - 2451545) / 36525; L = math.radians(280.46646 + 36000.76983 * T); g = math.radians(357.52911 + 35999.05029 * T)
    lam = L + math.radians(1.914602 * math.sin(g) + .019993 * math.sin(2 * g)); dec = math.asin(math.sin(math.radians(23.4393)) * math.sin(lam))
    return math.acos(-math.tan(math.radians(lat)) * math.tan(dec)) / math.pi
kinds = {'adhika': 0, 'nija': 0, 'kshaya': 0}
for r in data:
    tag = f"{r['date']} {r['time']} {r['place']}"; s = r['sunrise']
    if s and s.get('dayLength'):
        rise = r['jd'] - s['elapsed'] / 86400; geo = (r['lon'], r['lat'], 0)
        st = swe.rise_trans(rise + .001, swe.SUN, swe.CALC_SET | swe.BIT_HINDU_RISING, geo, 0, 15, swe.FLG_MOSEPH)[1][0]
        nx = swe.rise_trans(st + .001, swe.SUN, swe.CALC_RISE | swe.BIT_HINDU_RISING, geo, 0, 15, swe.FLG_MOSEPH)[1][0]
        for name, got, want, tol in [('day', s['dayLength'], (st - rise) * 86400, 1.5), ('night', s['nightLength'], (nx - st) * 86400, 1.5), ('day, plain formula', s['dayLength'], noaa((rise + st) / 2, r['lat']) * 86400, 60 if abs(r['lat']) < 60 else 300)]:
            n += 1
            if abs(got - want) > tol: bad.append((tag, name, got, round(want, 1)))
    elif abs(r['lat']) < 60: bad.append((tag, 'no day length'))
    nm = newmoons(r['jd'] - 65, r['jd'] + 95); i = max(k for k, t in enumerate(nm) if t <= r['jd']); g = [sign(t) for t in nm]; l = r['lunar']
    name = lambda k: (g[k] + 1) % 12; leap = lambda k: g[k] == g[k + 1]
    want = dict(month=name(i), adhika=leap(i), nija=not leap(i) and leap(i - 1), nextMonth=name(i + 1), nextAdhika=leap(i + 1), kshaya=(g[i + 1] - g[i]) % 12 == 2)
    kinds['adhika'] += want['adhika']; kinds['nija'] += want['nija'] or want['nextAdhika']; kinds['kshaya'] += want['kshaya']
    for k, v in want.items():
        n += 1
        if l[k] != v: bad.append((tag, k, l[k], v, M[want['month']]))
for b in bad: print('FAIL', *b)
print(f"{'FAIL' if bad else 'PASS'}: {n} values of {len(data)} births; months met: {kinds}")
sys.exit(1 if bad else 0)
