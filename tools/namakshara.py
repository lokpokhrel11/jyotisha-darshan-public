#!/usr/bin/env python3
# SPDX-License-Identifier: AGPL-3.0-or-later
"""Nāmākṣara (name syllable) with the time to the nearest pāda boundary.

    python3 tools/namakshara.py YYYY-MM-DD HH:MM[:SS] ZONE [--uncertainty MIN] [--json]

ZONE is an IANA time zone (Asia/Kathmandu, America/Vancouver ...). The birthplace is not needed: the Moon's
sidereal longitude depends only on the moment. Same conventions as Kuṇḍalī Kakṣā: Swiss Ephemeris (Moshier),
Lahiri ayanāṃśa, avakahaḍā syllables from shared/reference.json.

Instead of a fixed threshold, the tool reports how long before the birth moment the current pāda began and how
long after it the pāda ends. If either is within the stated uncertainty of the recorded birth time
(--uncertainty, minutes, default 5), the neighbouring pāda and its syllable are reported as well, so the sheet
can give both. This is a naming custom worked out from a calculation, not a prediction.
"""
import argparse, datetime as dt, json, os, sys
from zoneinfo import ZoneInfo
import swisseph as swe

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
REF = json.load(open(os.path.join(ROOT, 'shared', 'reference.json'), encoding='utf8'))
FLAGS = swe.FLG_MOSEPH | swe.FLG_SIDEREAL
swe.set_sid_mode(swe.SIDM_LAHIRI, 0, 0)
PADA = 360 / 108  # 3°20′

def jd_of(t):
    t = t.astimezone(dt.timezone.utc)
    return swe.julday(t.year, t.month, t.day, t.hour + t.minute / 60 + t.second / 3600 + t.microsecond / 3.6e9)

def moon(jd): return swe.calc_ut(jd, swe.MOON, FLAGS)[0][0]

def crossing(jd, target, direction):
    """The moment nearest jd, forward (direction +1) or backward (-1), at which the Moon reaches longitude target."""
    g = lambda j: ((moon(j) - target + 180) % 360) - 180   # negative before the crossing, positive after
    step = 0.05 * direction
    a = jd
    if direction > 0:
        while g(a + step) < 0: a += step
    else:
        while g(a + step) >= 0: a += step
    lo, hi = sorted((a, a + step))
    for _ in range(60):
        md = (lo + hi) / 2
        lo, hi = (md, hi) if g(md) < 0 else (lo, md)
    return (lo + hi) / 2

def syllables(index):
    """Syllable for pāda index 0..107 and any alternative the reference lists."""
    n, p = divmod(index, 4)
    row = REF['nakshatras'][n]
    alt = row.get('alternatives', {}).get(str(p + 1), [])
    return row, p + 1, row['syll'][p], alt

def describe(index):
    row, p, s, alt = syllables(index % 108)
    return {'nakshatra': {'ne': row['ne'], 'en': row['en']}, 'pada': p, 'syllable': s, 'alternatives': alt}

def namakshara(moment, uncertainty_min=5.0):
    jd = jd_of(moment)
    lon = moon(jd)
    index = int(lon // PADA)
    start = crossing(jd, index * PADA, -1)
    end = crossing(jd, ((index + 1) % 108) * PADA, +1)
    since = (jd - start) * 1440
    until = (end - jd) * 1440
    out = describe(index)
    out.update({
        'moonLongitude': round(lon, 6),
        'padaBegan': {'minutesBefore': round(since, 1), 'at': swe_time(start, moment.tzinfo)},
        'padaEnds': {'minutesAfter': round(until, 1), 'at': swe_time(end, moment.tzinfo)},
        'uncertaintyMinutes': uncertainty_min,
        'neighbours': [],
    })
    if since <= uncertainty_min:
        out['neighbours'].append(dict(describe(index - 1), side='previous'))
    if until <= uncertainty_min:
        out['neighbours'].append(dict(describe(index + 1), side='next'))
    return out

def swe_time(jd, tz):
    y, m, d, h = swe.revjul(jd)
    return (dt.datetime(y, m, d, tzinfo=dt.timezone.utc) + dt.timedelta(hours=h)).astimezone(tz).isoformat(timespec='seconds')

def main():
    ap = argparse.ArgumentParser(description=__doc__.split('\n')[0])
    ap.add_argument('date'); ap.add_argument('time'); ap.add_argument('zone')
    ap.add_argument('--uncertainty', type=float, default=5.0, help='minutes either side of the recorded time')
    ap.add_argument('--json', action='store_true')
    a = ap.parse_args()
    parts = list(map(int, a.time.split(':'))) + [0]
    moment = dt.datetime(*map(int, a.date.split('-')), parts[0], parts[1], parts[2], tzinfo=ZoneInfo(a.zone))
    r = namakshara(moment, a.uncertainty)
    if a.json:
        print(json.dumps(r, ensure_ascii=False, indent=1)); return
    alt = f" (also {', '.join(r['alternatives'])})" if r['alternatives'] else ''
    print(f"{r['nakshatra']['en']} ({r['nakshatra']['ne']}), pāda {r['pada']}: {r['syllable']}{alt}")
    print(f"This pāda began {r['padaBegan']['minutesBefore']} min before the birth time and ends {r['padaEnds']['minutesAfter']} min after it.")
    for nb in r['neighbours']:
        print(f"Within ±{a.uncertainty:g} min of a boundary: the {nb['side']} pāda is {nb['nakshatra']['en']} {nb['pada']}, syllable {nb['syllable']}. Give both.")

if __name__ == '__main__':
    main()
