#!/usr/bin/env python3
# SPDX-License-Identifier: AGPL-3.0-or-later
"""Independent validation of कुण्डली कक्ष (Phase 2 computational QA).

Shares no code with the app or with Swiss Ephemeris:
  - positions: Skyfield (Rhodes) with NASA JPL DE421, apparent geocentric, true ecliptic of date;
  - Lahiri ayanamsa derived here from its published definition (Indian Astronomical Ephemeris:
    true ayanamsa 23°15'00.658" at 1956-03-21 0h TT), carried by IAU 2006 general precession in longitude;
  - mean node from Meeus (Astronomical Algorithms, 2nd ed., eq. 47.7); true node from the Moon's
    osculating orbital plane;
  - ascendant from Greenwich apparent sidereal time and the true obliquity;
  - sunrise from Skyfield's own rise finder (disc centre, no refraction, sea level);
  - time zones from Python zoneinfo (IANA tzdata), not the browser;
  - tithi, yoga, karana, nakshatra, pada, namakshara, ishtakala, bhayat, bhabhoga, and the Vimshottari,
    tribhagi and yogini sequences written here from their textbook definitions, not from the app.

Scope and limits (reported in the output):
  - DE421 covers 1899-07-29 to 2053-10-09 and DE405 1600 to 2201; each birth uses the first file given that covers it.
  - Sidereal values that depend on the ayanamsa are checked only for Lahiri births. Raman and
    Krishnamurti use constants taken from Swiss Ephemeris documentation, so checking them here would
    not be independent; for those births only ayanamsa-free quantities are compared (angles between
    bodies, tithi, karana, UTC offset, sunrise).
  - Namakshara syllables follow the Surya Panchanga table in the study notes; a difference from it is reported
    for expert review, not counted as a failure, because published tables differ (short or long u).

Usage: python3 validate.py <de421.bsp> [app output: ../regression/out/births.ne.json]
"""
import json, math, os, re, sys, datetime as dt
from zoneinfo import ZoneInfo
from skyfield.api import load, wgs84
from skyfield import almanac
from skyfield.framelib import ecliptic_frame
from skyfield.nutationlib import iau2000a_radians, mean_obliquity

HERE = os.path.dirname(os.path.abspath(__file__))
# One or more JPL files, comma-separated, in order of preference (e.g. de421.bsp,de405.bsp).
EPH_FILES = (sys.argv[1] if len(sys.argv) > 1 else os.environ.get('JPL_EPH', 'de421.bsp')).split(',')
EPHS = []
for f in EPH_FILES:
    k = load(f); seg = k.spk.segments[0]
    EPHS.append((os.path.basename(f), k, seg.start_jd + 1, seg.end_jd - 1))
APP = json.load(open(sys.argv[2] if len(sys.argv) > 2 else os.path.join(HERE, '..', 'regression', 'out', 'births.ne.json')))
CASES = {'b%03d' % c['id']: c for c in json.load(open(os.path.join(HERE, '..', 'regression', 'births-240.json')))}
ts = load.timescale(builtin=True)
# Civil clock time is treated as UT1, as Swiss Ephemeris and the app do (UT1 - UTC is under 0.9 s since 1972). Before 1972
# Skyfield's UTC scale assumes a fixed TAI - UTC, which would shift every value by up to about 20 s.
def t_from(d):
    d = d.astimezone(dt.timezone.utc)
    return ts.ut1(d.year, d.month, d.day, d.hour, d.minute, d.second + d.microsecond / 1e6)
def to_dt(t, zone):
    jd = t.ut1; base = dt.datetime(2000, 1, 1, 12, tzinfo=dt.timezone.utc)
    return (base + dt.timedelta(days=jd - 2451545.0)).astimezone(ZoneInfo(zone))
def use(k):
    global earth, sun, moon, BODIES
    earth, sun, moon = k['earth'], k['sun'], k['moon']
    BODIES = [sun, moon, k['mars barycenter'], k['mercury barycenter'], k['jupiter barycenter'], k['venus barycenter'], k['saturn barycenter']]

# Oslo 1918, Reykjavik 1905 and 1902: the browser's time-zone history differs from IANA tzdata (documented).
KNOWN_TZ = {'b014', 'b017', 'b174'}
TOL = {'planet': 3.0, 'moon': 5.0, 'mean_node': 3.0, 'true_node': 90.0, 'asc': 5.0, 'separation': 2.0,
       'sunrise_s': 3.0, 'bhayat_s': 10.0, 'ishta_s': 3.0, 'dasha_days': 1.5}

# ---- definitions written independently from textbook sources ----
SIGNS = 'मेष वृष मिथुन कर्कट सिंह कन्या तुला वृश्चिक धनु मकर कुम्भ मीन'.split()
NAK = ['अश्विनी', 'भरणी', 'कृत्तिका', 'रोहिणी', 'मृगशिरा', 'आर्द्रा', 'पुनर्वसु', 'पुष्य', 'आश्लेषा', 'मघा', 'पूर्वफाल्गुनी', 'उत्तराफाल्गुनी', 'हस्त',
       'चित्रा', 'स्वाती', 'विशाखा', 'अनुराधा', 'ज्येष्ठा', 'मूल', 'पूर्वाषाढा', 'उत्तराषाढा', 'श्रवण', 'धनिष्ठा', 'शतभिषा', 'पूर्वभाद्रपदा', 'उत्तरभाद्रपदा', 'रेवती']
# Spelling variants of the same nakshatra (with and without the long ā in pūrvā/uttarā).
NAK_VARIANTS = [{n, n.replace('पूर्व', 'पूर्वा', 1).replace('पूर्वाा', 'पूर्वा'), n.replace('उत्तर', 'उत्तरा', 1).replace('उत्तराा', 'उत्तरा')} for n in NAK]
# Namakshara (avakahada) syllables as printed in the Surya Panchanga table reproduced in the study notes
# (ज्योतिष अध्ययन नोट, avakahada chakra). Other published tables write some short u as long u (e.g. यू, रू, भू);
# those are recorded as variants for expert review, not errors.
SYL = ('चु चे चो ला|ली लु ले लो|अ इ उ ए|ओ वा वी वु|वे वो का की|कु घ ङ छ|के को हा ही|हु हे हो डा|डी डु डे डो|मा मी मु मे|मो टा टी टु|टे टो पा पी|पु ष ण ठ|'
       'पे पो रा री|रु रे रो ता|ती तु ते तो|ना नी नु ने|नो या यी यु|ये यो भा भी|भु धा फा ढा|भे भो जा जी|खी खु खे खो|गा गी गु गे|गो सा सी सु|से सो दा दी|दु थ झ ञ|दे दो चा ची').split('|')
TITHI = 'प्रतिपदा द्वितीया तृतीया चतुर्थी पञ्चमी षष्ठी सप्तमी अष्टमी नवमी दशमी एकादशी द्वादशी त्रयोदशी चतुर्दशी'.split()
YOGA = ('विष्कुम्भ प्रीति आयुष्मान् सौभाग्य शोभन अतिगण्ड सुकर्मा धृति शूल गण्ड वृद्धि ध्रुव व्याघात हर्षण वज्र सिद्धि व्यतीपात वरीयान् परिघ शिव सिद्ध साध्य '
        'शुभ शुक्ल ब्रह्म इन्द्र वैधृति').split()
KARANA_MOV = 'बव बालव कौलव तैतिल गर वणिज विष्टि'.split()
VIM = [('केतु', 7), ('शुक्र', 20), ('सूर्य', 6), ('चन्द्र', 10), ('मङ्गल', 7), ('राहु', 18), ('बृहस्पति', 16), ('शनि', 19), ('बुध', 17)]
YOG = ['मङ्गला', 'पिङ्गला', 'धान्या', 'भ्रामरी', 'भद्रिका', 'उल्का', 'सिद्धा', 'सङ्कटा']   # years 1..8
WEEK = ['सोमबार', 'मङ्गलबार', 'बुधबार', 'बिहीबार', 'शुक्रबार', 'शनिबार', 'आइतबार']    # Python weekday() order

asc_digits = lambda s: s.translate(str.maketrans('०१२३४५६७८९', '0123456789')).replace('−', '-')
norm = lambda a: a % 360.0
diff = lambda a, b: (a - b + 180.0) % 360.0 - 180.0
def dms(s):
    m = re.search(r'(\d+)°(\d+)′(\d+)″', asc_digits(s)); return int(m[1]) + int(m[2]) / 60 + int(m[3]) / 3600
def ghati_s(s):
    m = re.search(r'(\d+) घडी (\d+) पला ([\d.]+) विपला', asc_digits(s)); return int(m[1]) * 1440 + int(m[2]) * 24 + float(m[3]) * 0.4

ARCSEC = math.pi / 180 / 3600
def precession_pA(t):
    """IAU 2006 general precession in longitude (Capitaine et al. 2003), arcseconds, T = TT Julian centuries from J2000."""
    T = (t.tt - 2451545.0) / 36525.0
    return 5028.796195 * T + 1.1054348 * T**2 + 0.00007964 * T**3 - 0.000023857 * T**4 - 0.0000000383 * T**5
T_LAHIRI = ts.tt(1956, 3, 21, 0, 0, 0)
LAHIRI_TRUE_0 = 23 + 15 / 60 + 0.658 / 3600
LAHIRI_MEAN_0 = LAHIRI_TRUE_0 - math.degrees(iau2000a_radians(T_LAHIRI)[0])
def lahiri_mean(t): return LAHIRI_MEAN_0 + (precession_pA(t) - precession_pA(T_LAHIRI)) / 3600.0

def tropical_mean(body, t):
    """Apparent geocentric longitude referred to the mean equinox of date (true ecliptic longitude minus nutation in longitude)."""
    lat, lon, _ = earth.at(t).observe(body).apparent().frame_latlon(ecliptic_frame)
    return norm(lon.degrees - math.degrees(iau2000a_radians(t)[0]))

def mean_node_tropical(t):
    T = (t.tt - 2451545.0) / 36525.0
    return norm(125.0445479 - 1934.1362891 * T + 0.0020754 * T**2 + T**3 / 467441 - T**4 / 60616000)

def true_node_tropical(t):
    pos = (moon - earth).at(t)
    r, v = pos.frame_xyz_and_velocity(ecliptic_frame)
    h = [r.au[1] * v.au_per_d[2] - r.au[2] * v.au_per_d[1], r.au[2] * v.au_per_d[0] - r.au[0] * v.au_per_d[2], r.au[0] * v.au_per_d[1] - r.au[1] * v.au_per_d[0]]
    return norm(math.degrees(math.atan2(h[0], -h[1])) - math.degrees(iau2000a_radians(t)[0]))

def ascendant_tropical_mean(t, lat, lon):
    dpsi, deps = iau2000a_radians(t)
    eps = mean_obliquity(t.tdb) * ARCSEC + deps
    theta = math.radians(t.gast * 15.0 + lon)
    phi = math.radians(lat)
    asc = math.degrees(math.atan2(math.cos(theta), -(math.sin(theta) * math.cos(eps) + math.tan(phi) * math.sin(eps))))
    # The ecliptic meets the horizon at two opposite points; the ascendant is the one in the east (azimuth 0-180).
    # Near the poles the closed formula can return the western point, so test the azimuth explicitly.
    l = math.radians(asc); ra = math.atan2(math.sin(l) * math.cos(eps), math.cos(l)); dec = math.asin(math.sin(eps) * math.sin(l))
    H = theta - ra
    az = math.degrees(math.atan2(-math.cos(dec) * math.sin(H), math.sin(dec) * math.cos(phi) - math.cos(dec) * math.sin(phi) * math.cos(H))) % 360
    if az > 180: asc += 180
    return norm(asc - math.degrees(dpsi))

def sunrise_local(day, zone, lat, lon):
    z = ZoneInfo(zone)
    t0 = t_from(dt.datetime(day.year, day.month, day.day, tzinfo=z))
    t1 = t_from(dt.datetime(day.year, day.month, day.day, tzinfo=z) + dt.timedelta(days=1))
    # Geocentric disc centre on the horizon: the topocentric centre is then lower by the solar parallax (8.794\").
    times, ok = almanac.find_risings(earth + wgs84.latlon(lat, lon), sun, t0, t1, horizon_degrees=-8.794 / 3600)
    return to_dt(times[0], zone) if len(times) and ok[0] else None

def moon_sid(t): return norm(tropical_mean(moon, t) - lahiri_mean(t))

def crossing(t_birth, target_deg):
    """Time when the Moon's Lahiri longitude crosses target_deg (within +-2 days), by bisection."""
    f = lambda jd: diff(moon_sid(ts.tt_jd(jd)), target_deg)
    lo, hi = t_birth.tt - 2.0, t_birth.tt + 2.0
    # choose the bracket around the crossing nearest the birth
    if target_deg is None: return None
    a, b = (lo, t_birth.tt) if f(t_birth.tt) >= 0 else (t_birth.tt, hi)
    for _ in range(60):
        m = (a + b) / 2
        if f(m) >= 0: b = m
        else: a = m
    return (a + b) / 2

stats, fails, review, skipped = {}, [], [], []
def note(key, value): stats.setdefault(key, []).append(value)
def check(cid, key, err, tol=None, detail=''):
    note(key, err)
    if tol is not None and err > tol: fails.append((cid, key, round(err, 3), detail))

checked = 0
used = {}
for cid, r in sorted(APP.items()):
    c = CASES[cid]
    y, mo, d = map(int, c['date'].split('-')); hh, mi, ss = map(int, c['time'].split(':'))
    local = dt.datetime(y, mo, d, hh, mi, ss, tzinfo=ZoneInfo(c['zone'])); utc = local.astimezone(dt.timezone.utc)
    jd = 2451545.0 + (utc - dt.datetime(2000, 1, 1, 12, tzinfo=dt.timezone.utc)).total_seconds() / 86400
    pick = next((e for e in EPHS if e[2] <= jd - 3 and jd + 3 <= e[3]), None)
    if not pick: skipped.append((cid, 'outside the JPL files given')); continue
    use(pick[1])
    if r['error']: fails.append((cid, 'app error', r['error'][:80])); continue
    if cid in KNOWN_TZ: skipped.append((cid, 'known browser time-zone history difference (see VERIFICATION.md)')); continue
    checked += 1; used[pick[0]] = used.get(pick[0], 0) + 1
    t = t_from(utc)
    met = dict(r['metrics'])
    week_label = next((k for k in met if k.startswith('वार')), None)
    lahiri = c['ayan'] == 'lahiri'

    # UTC offset (zoneinfo vs browser)
    mo_ = re.search(r'\(([+−-])(\d\d):(\d\d)(?::(\d\d))?\)', asc_digits(' '.join(r['audit'])).replace('-', '−'))
    app_off = (1 if mo_[1] == '+' else -1) * (int(mo_[2]) * 3600 + int(mo_[3]) * 60 + int(mo_[4] or 0))
    if app_off != local.utcoffset().total_seconds(): fails.append((cid, 'UTC offset', app_off, local.utcoffset().total_seconds()))

    trop = [tropical_mean(b, t) for b in BODIES]
    node_t = true_node_tropical(t) if c['node'] == 'true' else mean_node_tropical(t)
    app_lon = [dms(row[1]) + SIGNS.index(row[2]) * 30 for row in r['planets']]

    # Ayanamsa-free: angle of each body from the Sun, compared with the app's printed values
    for i in range(1, 7):
        check(cid, 'separation', abs(diff(diff(app_lon[i], app_lon[0]), diff(trop[i], trop[0]))) * 3600, TOL['separation'] + (TOL['moon'] if i == 1 else 0), f'body {i}')

    # Tithi and karana from the Sun-Moon angle (ayanamsa-free)
    sep = norm(trop[1] - trop[0]); ti = int(sep // 12)
    tithi = ('शुक्ल ' if ti < 15 else 'कृष्ण ') + ('पूर्णिमा' if ti == 14 else 'औँसी' if ti == 29 else TITHI[ti % 15])
    if met['जन्मक्षणको तिथि'] != tithi: fails.append((cid, 'tithi', met['जन्मक्षणको तिथि'], tithi))
    h = int(sep // 6); kar = 'किंस्तुघ्न' if h == 0 else ['शकुनि', 'चतुष्पद', 'नाग'][h - 57] if h >= 57 else KARANA_MOV[(h - 1) % 7]
    if met['करण'] != kar: fails.append((cid, 'karana', met['करण'], kar))

    # Sunrise (ayanamsa-free) and ishtakala
    rise = sunrise_local(local.date(), c['zone'], c['lat'], c['lon'])
    if 'स्थानीय सूर्योदय' in met and rise:
        a = list(map(int, asc_digits(met['स्थानीय सूर्योदय']).split(':')))
        check(cid, 'sunrise_s', abs(a[0] * 3600 + a[1] * 60 + a[2] - (rise.hour * 3600 + rise.minute * 60 + rise.second + rise.microsecond / 1e6)), TOL['sunrise_s'])
    if 'इष्टकाल' in met and rise:
        start = rise if local >= rise else sunrise_local(local.date() - dt.timedelta(days=1), c['zone'], c['lat'], c['lon'])
        if start: check(cid, 'ishta_s', abs(ghati_s(met['इष्टकाल']) - (local - start).total_seconds()), TOL['ishta_s'])

    if not lahiri: continue
    ay = lahiri_mean(t)
    sid = [norm(x - ay) for x in trop] + [norm(node_t - ay), norm(node_t + 180 - ay)]
    for i, ref in enumerate(sid):
        key = 'moon' if i == 1 else ('true_node' if c['node'] == 'true' else 'mean_node') if i >= 7 else 'planet'
        check(cid, key, abs(diff(app_lon[i], ref)) * 3600, TOL[key], f'body {i}')
        if SIGNS[int(ref // 30)] != r['planets'][i][2]: fails.append((cid, 'rashi', i, r['planets'][i][2], SIGNS[int(ref // 30)]))
        if r['planets'][i][4] != SIGNS[int(ref / (10 / 3)) % 12]: fails.append((cid, 'navamsha', i))
    asc = norm(ascendant_tropical_mean(t, c['lat'], c['lon']) - ay)
    app_asc = dms(met['लग्न']) + SIGNS.index(met['लग्न'].split()[0]) * 30
    check(cid, 'asc', abs(diff(app_asc, asc)) * 3600, TOL['asc'])
    if met['नवांश लग्न'] != SIGNS[int(asc / (10 / 3)) % 12]: fails.append((cid, 'navamsha lagna'))
    yg = YOGA[int(norm(sid[0] + sid[1]) // (40 / 3))]
    if met['योग'] != yg: fails.append((cid, 'yoga', met['योग'], yg))

    # Nakshatra, pada, namakshara
    mlon = sid[1]; nk = int(mlon // (40 / 3)); pada = int((mlon % (40 / 3)) // (10 / 3))
    nk_text = asc_digits(met['नक्षत्र र पाउ'])
    if not any(v in nk_text for v in NAK_VARIANTS[nk]) or f' {pada + 1} ' not in f' {nk_text} ': fails.append((cid, 'nakshatra/pada', nk_text, NAK[nk], pada + 1))
    syl = SYL[nk].split()[pada]
    if syl not in nk_text: review.append((cid, 'namakshara', nk_text.split('नामाक्षर')[-1].strip(), syl))

    # Bhayat, bhabhoga (time from entering the nakshatra to birth, and the nakshatra's whole duration)
    enter = crossing(t, nk * 40 / 3); leave = crossing(t, ((nk + 1) % 27) * 40 / 3)
    el, tot = (t.tt - enter) * 86400, (leave - enter) * 86400
    check(cid, 'bhayat_s', abs(ghati_s(met['भयात']) - el), TOL['bhayat_s'])
    check(cid, 'bhayat_s', abs(ghati_s(met['भभोग']) - tot), TOL['bhayat_s'])

    # Vimshottari: balance by the time fraction, then the fixed order; end dates with 365.25-day years
    lord = nk % 9; years_left = VIM[lord][1] * (1 - el / tot)
    seq = [(VIM[lord][0], years_left)] + [VIM[(lord + k) % 9] for k in range(1, 9)]
    end = 0.0
    for k, (name, yrs) in enumerate(seq):
        end += yrs
        app_row = r['dasha'][k]
        if not app_row[0].startswith(name): fails.append((cid, 'vimshottari lord', k, app_row[0], name)); break
        m = re.search(r'(\d{4})-(\d\d)-(\d\d)', asc_digits(app_row[2]))
        app_end = dt.datetime(int(m[1]), int(m[2]), int(m[3]), tzinfo=ZoneInfo(c['zone']))
        ref_end = (local + dt.timedelta(days=end * 365.25)).replace(hour=0, minute=0, second=0, microsecond=0)
        check(cid, 'dasha_days', abs((app_end - ref_end).total_seconds()) / 86400, TOL['dasha_days'], f'vimshottari row {k}')
    # Tribhagi: two thirds of each period, same order and balance fraction
    end = 0.0
    for k, (name, yrs) in enumerate([(n, y * 2 / 3) for n, y in seq[:9]]):
        end += yrs
        row = r['tribhagi'][k]
        if not row[0].startswith(name): fails.append((cid, 'tribhagi lord', k, row[0], name)); break
        m = re.search(r'(\d{4})-(\d\d)-(\d\d)', asc_digits(row[2]))
        app_end = dt.datetime(int(m[1]), int(m[2]), int(m[3]), tzinfo=ZoneInfo(c['zone']))
        ref_end = (local + dt.timedelta(days=end * 365.25)).replace(hour=0, minute=0, second=0, microsecond=0)
        check(cid, 'dasha_days', abs((app_end - ref_end).total_seconds()) / 86400, TOL['dasha_days'], f'tribhagi row {k}')
    # Yogini: start = (nakshatra number + 3) mod 8, years 1..8, balance by the same time fraction
    ystart = (nk + 1 + 3) % 8 or 8
    yseq = [(YOG[ystart - 1], ystart * (1 - el / tot))] + [(YOG[(ystart - 1 + k) % 8], (ystart - 1 + k) % 8 + 1) for k in range(1, 8)]
    end = 0.0
    for k, (name, yrs) in enumerate(yseq):
        end += yrs
        row = r['yogini'][k]
        if not row[0].startswith(name): fails.append((cid, 'yogini lord', k, row[0], name)); break
        m = re.search(r'(\d{4})-(\d\d)-(\d\d)', asc_digits(row[2]))
        app_end = dt.datetime(int(m[1]), int(m[2]), int(m[3]), tzinfo=ZoneInfo(c['zone']))
        ref_end = (local + dt.timedelta(days=end * 365.25)).replace(hour=0, minute=0, second=0, microsecond=0)
        check(cid, 'dasha_days', abs((app_end - ref_end).total_seconds()) / 86400, TOL['dasha_days'], f'yogini row {k}')

    # Weekday from sunrise
    if week_label and 'मध्यरात' in week_label: wd_day = local.date()   # no sunrise that day: the app counts from midnight
    else: wd_day = local.date() if (rise and local >= rise) else local.date() - dt.timedelta(days=1)
    if week_label and not met[week_label].startswith(WEEK[wd_day.weekday()]): fails.append((cid, 'weekday', met[week_label], WEEK[wd_day.weekday()]))

report = {'ephemeris_files_used': used, 'reference': f'Skyfield {__import__("skyfield").__version__} + JPL {"/".join(e[0] for e in EPHS)}; IAU 2000A nutation; IAU 2006 precession; Meeus mean node; IANA tzdata via zoneinfo',
          'checked': checked, 'skipped': skipped, 'lahiri_births': sum(1 for k in APP if CASES[k]['ayan'] == 'lahiri'),
          'tolerances': TOL,
          'stats': {k: {'n': len(v), 'max': round(max(v), 3), 'median': round(sorted(v)[len(v) // 2], 3)} for k, v in stats.items()},
          'failures': fails, 'for_expert_review': review}
json.dump(report, open(os.path.join(HERE, 'last-run.json'), 'w'), ensure_ascii=False, indent=1)
print(report['reference'])
print(f"checked {checked} births ({report['lahiri_births']} Lahiri in the full set); files used {used}; skipped {len(skipped)}: {skipped}")
for k, v in report['stats'].items(): print(f"  {k:11s} n={v['n']:4d} max={v['max']:<9} median={v['median']:<9} tolerance={TOL.get(k)}")
print(f"for expert review: {len(review)} namakshara differences from the study notes' table")
print(('FAIL: %d failures' % len(fails)) if fails else 'PASS: all checks within tolerance')
for f in fails[:40]: print('  ', f)
sys.exit(1 if fails else 0)
