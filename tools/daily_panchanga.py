#!/usr/bin/env python3
# SPDX-License-Identifier: AGPL-3.0-or-later
"""Daily pañcāṅga post in Nepali, English and Hindi, from the same ephemeris and conventions as Kuṇḍalī Kakṣā.

    python3 tools/daily_panchanga.py [YYYY-MM-DD] [OUT_DIR]

Writes OUT_DIR/panchanga-YYYY-MM-DD.{ne,en,hi}.txt (for WhatsApp) and .json (for the image card).
Default date: today in Kathmandu. Default OUT_DIR: dist-preview/panchanga.

Conventions, as in the app: Swiss Ephemeris (Moshier, the app's own mode), Lahiri ayanāṃśa, sunrise when the
centre of the Sun's disc reaches the horizon without refraction (Swiss Ephemeris "Hindu rising"), tithi, nakṣatra, yoga and karaṇa as they stand at
local sunrise, with the time each one ends. Observances shown are only those that follow from the calculation
(Ekādaśī, Pūrṇimā, Amāvasyā, Saṅkrānti); named festivals are left out until an expert has reviewed the rules.
This is a calendar, not a prediction.
"""
import datetime as dt, json, os, subprocess, sys
from zoneinfo import ZoneInfo
import swisseph as swe
import nepali_datetime

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FLAGS = swe.FLG_MOSEPH | swe.FLG_SIDEREAL | swe.FLG_SPEED
swe.set_sid_mode(swe.SIDM_LAHIRI, 0, 0)

CITIES = [  # name per language, IANA zone, latitude, longitude
    ({'ne': 'काठमाडौँ', 'en': 'Kathmandu', 'hi': 'काठमांडू'}, 'Asia/Kathmandu', 27.7172, 85.3240),
    ({'ne': 'दिल्ली', 'en': 'Delhi', 'hi': 'दिल्ली'}, 'Asia/Kolkata', 28.6139, 77.2090),
    ({'ne': 'भ्यानकुभर', 'en': 'Vancouver', 'hi': 'वैंकूवर'}, 'America/Vancouver', 49.2827, -123.1207),
    ({'ne': 'टोरन्टो', 'en': 'Toronto', 'hi': 'टोरंटो'}, 'America/Toronto', 43.6532, -79.3832),
    ({'ne': 'न्युयोर्क', 'en': 'New York', 'hi': 'न्यूयॉर्क'}, 'America/New_York', 40.7128, -74.0060),
]

def app_names():
    """The app's own name tables (signs, weekdays, tithis, yogas, karaṇas, nakṣatras) in ne, en, hi."""
    js = os.path.join(ROOT, 'kundali', 'assets', 'v2', 'i18n.js')
    code = ("const fs=require('fs'),vm=require('vm');const t=fs.readFileSync(process.argv[1],'utf8');"
            "const a=t.indexOf('const N = {'),b=t.indexOf('export const names');"
            "process.stdout.write(JSON.stringify(vm.runInNewContext('('+t.slice(a+10,b).trim().replace(/;$/,'')+')')))")
    n = json.loads(subprocess.run(['node', '-e', code, js], capture_output=True, text=True, check=True).stdout)
    ref = json.load(open(os.path.join(ROOT, 'shared', 'reference.json'), encoding='utf8'))
    n['ne'].setdefault('nakshatras', [x['ne'] for x in ref['nakshatras']])
    n['hi'].setdefault('nakshatras', [x['ne'] for x in ref['nakshatras']])
    return n

N = app_names()
DIG = '०१२३४५६७८९'
def digits(s, lang): return ''.join(DIG[int(c)] if lang == 'ne' and c.isdigit() else c for c in str(s))

def jd_of(t): t = t.astimezone(dt.timezone.utc); return swe.julday(t.year, t.month, t.day, t.hour + t.minute / 60 + t.second / 3600 + t.microsecond / 3.6e9)
def time_of(jd, zone):
    y, m, d, h = swe.revjul(jd); return (dt.datetime(y, m, d, tzinfo=dt.timezone.utc) + dt.timedelta(hours=h)).astimezone(ZoneInfo(zone))
def sun(jd): return swe.calc_ut(jd, swe.SUN, FLAGS)[0][0]
def moon(jd): return swe.calc_ut(jd, swe.MOON, FLAGS)[0][0]
def elong(jd): return (moon(jd) - sun(jd)) % 360

def rise_set(day, zone, lat, lon):
    j0 = jd_of(dt.datetime(day.year, day.month, day.day, tzinfo=ZoneInfo(zone)))
    r = swe.rise_trans(j0, swe.SUN, swe.CALC_RISE | swe.BIT_HINDU_RISING, (lon, lat, 0), 0, 15, swe.FLG_MOSEPH)[1][0]
    s = swe.rise_trans(j0, swe.SUN, swe.CALC_SET | swe.BIT_HINDU_RISING, (lon, lat, 0), 0, 15, swe.FLG_MOSEPH)[1][0]
    return r, s

def next_crossing(f, jd, step, width):
    """First time after jd at which f (degrees, increasing) reaches the next multiple of width."""
    target = (int(f(jd) // width) + 1) * width
    g = lambda j: ((f(j) - target + 180) % 360) - 180
    lo, hi = jd, jd + step
    while g(hi) < 0: lo, hi = hi, hi + step
    for _ in range(60):
        md = (lo + hi) / 2
        lo, hi = (md, hi) if g(md) < 0 else (lo, md)
    return (lo + hi) / 2

def tithi_name(i, lang):
    n = N[lang]
    if i == 14: return n['paksha'][0] + n['purnima']
    if i == 29: return n['paksha'][1] + n['amavasya']
    return n['paksha'][0 if i < 15 else 1] + n['tithis'][i % 15]

def karana_name(h, lang):
    n = N[lang]
    if h == 0: return n['fixedKaranas'][0]
    if h >= 57: return n['fixedKaranas'][h - 56]
    return n['karanas'][(h - 1) % 7]

def at_moment(jd):
    """Tithi, nakṣatra, yoga and karaṇa indices at one moment."""
    s, m = sun(jd), moon(jd); e = (m - s) % 360
    return {'tithi': int(e // 12), 'nakshatra': int(m // (40 / 3)), 'pada': int((m % (40 / 3)) // (10 / 3)),
            'yoga': int(((s + m) % 360) // (40 / 3)), 'karana': int(e // 6), 'moonSign': int(m // 30), 'sunSign': int(s // 30)}

def day_panchanga(day, city):
    names, zone, lat, lon = city
    rise, sset = rise_set(day, zone, lat, lon)
    a = at_moment(rise)
    return {'city': names, 'zone': zone, 'sunrise': time_of(rise, zone), 'sunset': time_of(sset, zone), **a,
            'tithiEnds': time_of(next_crossing(elong, rise, 0.5, 12), zone),
            'nakshatraEnds': time_of(next_crossing(moon, rise, 0.5, 40 / 3), zone),
            'yogaEnds': time_of(next_crossing(lambda j: (sun(j) + moon(j)) % 360, rise, 0.5, 40 / 3), zone),
            'karanaEnds': time_of(next_crossing(elong, rise, 0.25, 6), zone)}

def observances(day, zone='Asia/Kathmandu', days=30):
    """Next Ekādaśī (each fortnight), Pūrṇimā, Amāvasyā and Saṅkrānti, by the tithi at Kathmandu sunrise.
    Today's tithi is already in the post, so tithi observances start from tomorrow; a saṅkrānti later today is kept."""
    out, seen = [], set()
    for k in range(days):
        d = day + dt.timedelta(days=k)
        r, _ = rise_set(d, zone, 27.7172, 85.3240)
        t = at_moment(r)['tithi']
        for key, hit in (('ekadashi', t in (10, 25)), ('purnima', t == 14), ('amavasya', t == 29)):
            tag = (key, t)
            if hit and k > 0 and tag not in seen: seen.add(tag); out.append((d, key, t))
        r2, _ = rise_set(d + dt.timedelta(days=1), zone, 27.7172, 85.3240)
        if int(sun(r) // 30) != int(sun(r2) // 30) and ('sankranti', d) not in seen:
            seen.add(('sankranti', d)); out.append((d, 'sankranti', int(sun(r2) // 30)))
    return sorted(out)[:4]

T = {
    'ne': {'title': 'आजको पञ्चाङ्ग', 'tithi': 'तिथि', 'nak': 'नक्षत्र', 'yoga': 'योग', 'karana': 'करण', 'moon': 'चन्द्र राशि', 'rise': 'सूर्योदय', 'set': 'सूर्यास्त',
           'until': 'सम्म', 'next': 'आगामी', 'cities': 'अन्य सहरमा सूर्योदय र तिथि', 'ekadashi': 'एकादशी', 'purnima': 'पूर्णिमा', 'amavasya': 'औँसी', 'sankranti': 'संक्रान्ति',
           'foot': 'लाहिरी अयनांश, स्थानीय सूर्योदयको आधारमा। ज्योतिष दर्शन · कुण्डली कक्ष', 'bs': 'वि.सं.'},
    'en': {'title': "Today's pañcāṅga", 'tithi': 'Tithi', 'nak': 'Nakṣatra', 'yoga': 'Yoga', 'karana': 'Karaṇa', 'moon': 'Moon sign', 'rise': 'Sunrise', 'set': 'Sunset',
           'until': 'until', 'next': 'Coming up', 'cities': 'Sunrise and tithi elsewhere', 'ekadashi': 'Ekādaśī', 'purnima': 'Pūrṇimā', 'amavasya': 'Amāvasyā', 'sankranti': 'Saṅkrānti',
           'foot': 'Lahiri ayanāṃśa, reckoned from local sunrise. Jyotisha Darshan · Kundali Kaksha', 'bs': 'BS'},
    'hi': {'title': 'आज का पंचांग', 'tithi': 'तिथि', 'nak': 'नक्षत्र', 'yoga': 'योग', 'karana': 'करण', 'moon': 'चंद्र राशि', 'rise': 'सूर्योदय', 'set': 'सूर्यास्त',
           'until': 'तक', 'next': 'आगामी', 'cities': 'अन्य शहरों में सूर्योदय और तिथि', 'ekadashi': 'एकादशी', 'purnima': 'पूर्णिमा', 'amavasya': 'अमावस्या', 'sankranti': 'संक्रांति',
           'foot': 'लाहिड़ी अयनांश, स्थानीय सूर्योदय के आधार पर। ज्योतिष दर्शन · कुंडली कक्ष', 'bs': 'वि.सं.'},
}
MONTHS = {'en': 'January February March April May June July August September October November December'.split(),
          'hi': 'जनवरी फ़रवरी मार्च अप्रैल मई जून जुलाई अगस्त सितंबर अक्टूबर नवंबर दिसंबर'.split(),
          'ne': 'जनवरी फेब्रुअरी मार्च अप्रिल मे जुन जुलाई अगस्ट सेप्टेम्बर अक्टोबर नोभेम्बर डिसेम्बर'.split()}
BS_MONTHS = 'बैशाख जेठ असार साउन भदौ असोज कात्तिक मंसिर पुस माघ फागुन चैत'.split()

def hm(t, lang, base_day=None):
    s = t.strftime('%H:%M')
    if base_day and t.date() != base_day:
        s += ' (' + (str(t.day) + ' ' + MONTHS[lang][t.month - 1][:3] if lang == 'en' else digits(t.day, lang) + ' ' + MONTHS[lang][t.month - 1]) + ')'
    return digits(s, lang)

def until(t, lang, day):
    """'(until 06:36)', with the date when it falls on another day."""
    clock = digits(t.strftime('%H:%M'), lang)
    other = t.date() != day
    if lang == 'en':
        return f"(until {clock}" + (f" on {t.day} {MONTHS['en'][t.month - 1][:3]})" if other else ")")
    when = (f"{digits(t.day, lang)} {MONTHS[lang][t.month - 1]} " if other else '') + clock
    return f"({when} {T[lang]['until']})"

def post(day, lang):
    t, n = T[lang], N[lang]
    main = day_panchanga(day, CITIES[0])
    bs = nepali_datetime.date.from_datetime_date(day)
    wd = n['weekdays'][(day.weekday() + 1) % 7]
    date_line = (f"{digits(day.day, lang)} {MONTHS[lang][day.month - 1]} {digits(day.year, lang)}" if lang != 'en' else f"{day.day} {MONTHS['en'][day.month - 1]} {day.year}")
    bs_line = f"{t['bs']} {digits(bs.year, lang)} {BS_MONTHS[bs.month - 1] if lang != 'en' else bs.strftime('%B')} {digits(bs.day, lang)}"
    L = [f"{t['title']} · {date_line} · {wd}"] + ([bs_line] if lang != 'hi' else []) + ['', f"{main['city'][lang]}:",
         f"{t['rise']} {hm(main['sunrise'], lang)} · {t['set']} {hm(main['sunset'], lang)}",
         f"{t['tithi']}: {tithi_name(main['tithi'], lang)} {until(main['tithiEnds'], lang, day)}",
         f"{t['nak']}: {n['nakshatras'][main['nakshatra']]} {until(main['nakshatraEnds'], lang, day)}",
         f"{t['yoga']}: {n['yogas'][main['yoga']]} · {t['karana']}: {karana_name(main['karana'], lang)}",
         f"{t['moon']}: {n['signs'][main['moonSign']]}", '', t['cities'] + ':']
    for c in CITIES[1:]:
        p = day_panchanga(day, c)
        L.append(f"{c[0][lang]}: {t['rise']} {hm(p['sunrise'], lang)} · {tithi_name(p['tithi'], lang)}")
    obs = observances(day)
    if obs:
        L += ['', t['next'] + ':']
        for d, key, val in obs:
            label = (t['sankranti'] if key == 'sankranti' else t[key])
            if key == 'sankranti': label = f"{n['signs'][val]} {label}" if lang != 'en' else f"{label} ({n['signs'][val]})"
            elif key == 'ekadashi': label = n['paksha'][0 if val < 15 else 1] + label
            dd = f"{d.day} {MONTHS['en'][d.month - 1][:3]}" if lang == 'en' else f"{digits(d.day, lang)} {MONTHS[lang][d.month - 1]}"
            L.append(f"{dd}: {label}")
    L += ['', t['foot']]
    return '\n'.join(L).strip() + '\n', main

def main():
    args = [a for a in sys.argv[1:]]
    day = dt.date.fromisoformat(args[0]) if args else dt.datetime.now(ZoneInfo('Asia/Kathmandu')).date()
    out = args[1] if len(args) > 1 else os.path.join(ROOT, 'dist-preview', 'panchanga')
    os.makedirs(out, exist_ok=True)
    card = {}
    for lang in ('ne', 'en', 'hi'):
        text, m = post(day, lang)
        open(os.path.join(out, f'panchanga-{day}.{lang}.txt'), 'w', encoding='utf8').write(text)
        card[lang] = text
    json.dump({'date': str(day), 'text': card}, open(os.path.join(out, f'panchanga-{day}.json'), 'w', encoding='utf8'), ensure_ascii=False, indent=1)
    print(f'daily_panchanga: {day} → {out}')

if __name__ == '__main__':
    main()
