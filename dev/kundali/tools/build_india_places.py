# SPDX-License-Identifier: AGPL-3.0-or-later
"""Step 1 of the Indian place list: towns, villages and hamlets, each tied to its district.

    python3 build_india_places.py <osm> <villages> <pincodes.json.gz> <2011_Dist.shp> <out.json>
    node build_india_places.mjs <out.json>          (step 2: writes kundali/assets/v2/vendor/india/)

<osm>       github.com/Civic-Perks/civic-perks-osm-in: OpenStreetMap contributors, ODbL 1.0
<villages>  github.com/datameet/indian_village_boundaries: DataMeet, ODbL 1.0 (nine states; the middle of each village)
<pincodes>  data/pincodes.json.gz of the npm package india-pincode: India Post, data.gov.in (post offices with a position)
<districts> github.com/datameet/maps, Districts/Census_2011: DataMeet, CC BY 2.5 India
Needs shapely and pyshp. A place outside the district map, or a post office whose position does not agree with its own
district and PIN code, is left out.
"""
import collections, glob, gzip, json, os, re, statistics, sys, unicodedata
import shapefile
from shapely import STRtree, points
from shapely.geometry import shape
osm, villages, pins, shp, out = sys.argv[1:6]
KINDS = {'city': 0, 'town': 0, 'suburb': 1, 'village': 1, 'hamlet': 1, 'locality': 1, 'quarter': 1, 'isolated_dwelling': 1}
STATE = {'Andaman & Nicobar Island': 'Andaman and Nicobar', 'Arunanchal Pradesh': 'Arunachal Pradesh', 'Dadara & Nagar Havelli': 'Dadra and Nagar Haveli and Daman and Diu', 'Daman & Diu': 'Dadra and Nagar Haveli and Daman and Diu', 'Jammu & Kashmir': 'Jammu and Kashmir', 'NCT of Delhi': 'Delhi'}
TELANGANA = {'Adilabad', 'Nizamabad', 'Karimnagar', 'Medak', 'Hyderabad', 'Rangareddy', 'Mahbubnagar', 'Nalgonda', 'Warangal', 'Khammam'}
NAMES = {'Y.s.r.': 'YSR Kadapa', 'Leh (ladakh)': 'Leh', 'Kaimur (bhabua)': 'Kaimur', 'Saran (chhapra)': 'Saran', 'Sant Ravi Das Nagar(bhadohi)': 'Bhadohi', 'Janjgir-champa': 'Janjgir-Champa', 'Saraikela-kharsawan': 'Saraikela-Kharsawan'}
s = shapefile.Reader(shp); districts, shapes = [], []
for sr in s.iterShapeRecords():
    d, st = sr.record['DISTRICT'].strip(), sr.record['ST_NM']; st = STATE.get(st, st)
    if d == 'Data Not Available': continue
    if st == 'Andhra Pradesh' and d.replace(' ', '') in TELANGANA: st = 'Telangana'
    if d.startswith(('Leh', 'Kargil')): st = 'Ladakh'
    d = NAMES.get(d, d)
    if st in ('Sikkim', 'Delhi') and 'Delhi' not in d: d += ' ' + st
    g = shape(sr.shape.__geo_interface__); districts.append([d, st]); shapes.append(g if g.is_valid else g.buffer(0))
tree = STRtree(shapes)
def locate(rows):   # [name, lat, lon, ...] -> district number or None
    got = {}
    for p, d in zip(*tree.query(points([(r[2], r[1]) for r in rows]), predicate='within')): got.setdefault(int(p), int(d))
    return [got.get(i) for i in range(len(rows))]
def name(t):
    t = re.sub(r'\s*[(\[].*?([)\]]|$)', '', t).split(';')[0].split(' / ')[0].strip(' .-')
    if re.search('forest|unsurvey|unnamed|unknown|un-?inhab|^no name', t, re.I): return None
    if re.search('[A-Za-z]', t):
        t = ''.join(c for c in unicodedata.normalize('NFD', t) if not unicodedata.combining(c))
        if t.isupper() or t.islower(): t = t.title()
        return t if re.fullmatch(r"[A-Za-z][A-Za-z0-9 .'’\-]{1,50}", t) else None
    return t if re.fullmatch('[\u0900-\u0963\u200c\u200d ]{2,40}', t) else None
plain = lambda t: re.sub('[^a-z\u0900-\u0963]', '', t.lower())
places, near, count = [], collections.defaultdict(list), collections.Counter()
def add(n, lat, lon, d, kind, source):
    k = (plain(n), d)
    if any(abs(a - lat) < .04 and abs(b - lon) < .04 for a, b in near[k]): count[source + ' already there'] += 1; return
    near[k].append((lat, lon)); places.append([n, round(lat, 3), round(lon, 3), d, kind]); count[source] += 1
def take(rows, source):
    for r, d in zip(rows, locate(rows)):
        n = name(r[0])
        if d is None or not n: count[source + ' left out'] += 1
        else: add(n, r[1], r[2], d, r[3], source)
rows = []
for f in sorted(glob.glob(os.path.join(osm, 'cities', '*.json'))): rows += [[r[3], r[1], r[2], KINDS[r[4].split('/')[1]]] for r in json.load(open(f, encoding='utf8'))['cities'] if r[4].split('/')[1] in KINDS]
take(sorted(rows, key=lambda r: r[3]), 'OpenStreetMap')
rows = []
for f in sorted(glob.glob(os.path.join(villages, '*', '*.geojson'))):
    for x in json.loads(open(f, encoding='utf8', errors='replace').read(), strict=False)['features']:
        if not x.get('geometry') or not x['properties'].get('NAME'): continue
        try: c = shape(x['geometry']).representative_point()
        except Exception: continue
        if 6 < c.y < 38 and 68 < c.x < 98: rows.append([x['properties']['NAME'], c.y, c.x, 1])
take(rows, 'village maps')
post = []
for r in json.load(gzip.open(pins)):
    try: la, lo = float(r['a']), float(r['n'])
    except (TypeError, ValueError): continue
    if 6 < la < 38 and 68 < lo < 98: post.append([re.sub(r'\s+(B|S|H|G\.?P)\.?\s?O\.?$', '', r['o'].strip(), flags=re.I), la, lo, 1, r['p'], (r['s'] or '').strip().title(), (r['i'] or '').strip().title()])
where = locate(post); by_pin, by_name = collections.defaultdict(list), collections.defaultdict(collections.Counter)
same = lambda a, b: plain(a.replace('&', 'and')).replace('the', '')[:6] == plain(b.replace('&', 'and')).replace('the', '')[:6]
for r, d in zip(post, where):
    by_pin[r[4]].append(r)
    if d is not None and same(r[5], districts[d][1]): by_name[(r[6], r[5])][d] += 1
middle = {p: (statistics.median(r[1] for r in v), statistics.median(r[2] for r in v)) for p, v in by_pin.items()}
# A district named by India Post today -> the 2011 districts it was made from.
today = {k: [d for d, n in c.most_common() if n >= max(3, .12 * sum(c.values()))] for k, c in by_name.items()}
for r, d in zip(post, where):
    n, m = name(r[0]), middle[r[4]]
    if d is None or not n or d not in today.get((r[6], r[5]), []) or abs(r[1] - m[0]) > .25 or abs(r[2] - m[1]) > .25: count['post offices left out'] += 1
    else: add(n, r[1], r[2], d, 1, 'post offices')
# One point set by hand: census village 295695, asked for by a user. Beside Mukroh, near the Meghalaya border; good to about 2 km.
karbi = next(i for i, d in enumerate(districts) if d[0] == 'Karbi Anglong')
places.append(['Mokoilum', 25.63, 92.57, karbi, 1, ['Makoilum', 'Makailum', 'मकैलुम', 'मोकोइलुम']])
other = sorted([n, ids] for (n, st), ids in today.items() if ids and not any(plain(n) == plain(districts[i][0]) for i in ids))
json.dump({'districts': districts, 'other': other, 'places': places}, open(out, 'w', encoding='utf8'), ensure_ascii=False)
print(len(districts), 'districts,', len(other), 'newer district names,', len(places), 'places'); print(dict(count))
