// SPDX-License-Identifier: AGPL-3.0-or-later
// Writes vendor/nepal-units.json (77 districts, 753 local levels, English and Nepali names) and ties every Nepal
// record in vendor/birthplaces.json to its local level (8th field). Safe to run again.
// Source: npm package nepali-geo-pro-max 2.0.0 (MIT). Usage: node build_nepal_places.mjs <unpacked package folder>
import fs from 'node:fs'; import path from 'node:path'; import {pathToFileURL, fileURLToPath} from 'node:url';
import {soundKey} from '../../../kundali/assets/v2/place-names.mjs';
const pkg = path.resolve(process.argv[2]), vendor = fileURLToPath(new URL('../../../kundali/assets/v2/vendor/', import.meta.url));
const lib = await import(pathToFileURL(path.join(pkg, 'dist/index.js')));
const {NEPAL_LOCAL_UNITS_GEO} = await import(pathToFileURL(path.join(pkg, 'dist/geo/local-units.js')));
const districts = lib.getDistricts ? lib.getDistricts() : lib.DISTRICTS, units = lib.getLocalUnits();
const dIndex = new Map(districts.map((d, i) => [d.id, i]));
const TYPE = {'metropolitan': 'M', 'sub-metropolitan': 'S', 'municipality': 'N', 'rural-municipality': 'G'};
const tail = /\s*(उप-?महानगरपालिका|महानगरपालिका|नगरपालिका|गाउँपालिका|गाँउपालिका)\s*$/u;
const tailEn = /\s*(sub-?metropolitan city|metropolitan city|rural municipality|municipality)\s*$/i;
const short = u => u.nameEn.replace(tailEn, '').trim();
const polys = g => g.type === 'Polygon' ? [g.coordinates] : g.coordinates;
const inRing = (x, y, r) => { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) if ((r[i][1] > y) !== (r[j][1] > y) && x < (r[j][0] - r[i][0]) * (y - r[i][1]) / (r[j][1] - r[i][1]) + r[i][0]) c = !c; return c; };
const inside = (x, y, g) => polys(g).some(p => inRing(x, y, p[0]) && !p.slice(1).some(h => inRing(x, y, h)));
const edge = (x, y, g) => { let m = 9; for (const p of polys(g)) for (const r of p) for (let i = 1; i < r.length; i++) { const [a, b] = r[i - 1], [c, d] = r[i], l = (c - a) ** 2 + (d - b) ** 2, t = l ? Math.max(0, Math.min(1, ((x - a) * (c - a) + (y - b) * (d - b)) / l)) : 0; m = Math.min(m, Math.hypot(x - a - t * (c - a), y - b - t * (d - b))); } return m; };
const shapes = new Map(), oldNames = new Map(), unmatched = [];
for (const f of NEPAL_LOCAL_UNITS_GEO.features) {
  const p = f.properties, same = units.filter(u => u.districtId === p.districtId && !shapes.has(u.id));
  const u = same.find(u => u.nameNe === p.nameNe) || same.find(u => short(u) === p.nameEn.replace(tailEn, '').trim()) || same.find(u => soundKey(short(u)) === soundKey(p.nameEn.replace(tailEn, '')));
  if (u) shapes.set(u.id, f.geometry); else unmatched.push(f);
}
// Renamed since the boundary file was drawn, where a district has more than one (old name -> start of the present name).
const RENAMED = {'Diprung':'Diprung Chu','Lamidanda':'Rawa','Rupakot Majhuwagadhi':'Diktel','Chhededaha':'Khaptad','Pandav Gupha':'Jagannath','Swami Kartik':'Swami',
  'Nashong':'Nason','Neshyang':'Manang','Narphu':'Narpa','Duikholi':'Pariwartan','Sukidaha':'GangaDev','Suwarnabati':'Sunil','Dhorchaur':'Siddha','Kumakhmalika':'Kumakh',
  'Dudhkaushika':'Thulung','Dudhkoshi':'Mapya','Barah':'Baraha','Bhokraha':'Bhokraha','Barhagaun Muktikhsetra':'Barhagaun','Dalome':'Lo-Ghekar'};
for (const f of unmatched) {
  const rest = units.filter(u => u.districtId === f.properties.districtId && !shapes.has(u.id)), start = RENAMED[f.properties.nameEn];
  const u = start ? rest.find(u => u.nameEn.startsWith(start)) : rest.length === 1 && rest[0];
  if (!u) throw Error('No local level for ' + f.properties.nameEn);
  shapes.set(u.id, f.geometry); oldNames.set(u.id, [f.properties.nameEn, f.properties.nameNe.replace(tail, '').trim()]);
}
// Well-known town names that differ from the municipality's name.
for (const [now, en, ne] of [['Siddharthanagar', 'Bhairahawa', 'भैरहवा'], ['Bhimdatta', 'Mahendranagar', 'महेन्द्रनगर']]) {
  const u = units.find(u => short(u) === now); if (!u) throw Error('No local level ' + now); oldNames.set(u.id, [en, ne]);
}
const TOWNS = ['Bhairahawa', 'Mahendranagar', 'Patan'];        // listed as district names in the source, but they are towns
const missing = units.filter(u => !shapes.has(u.id)); if (missing.length) throw Error('No shape for ' + missing.map(u => u.nameEn));
const box = units.map(u => { const g = shapes.get(u.id), xs = polys(g).flatMap(p => p[0].map(c => c[0])), ys = polys(g).flatMap(p => p[0].map(c => c[1])); return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)]; });
const file = path.join(vendor, 'birthplaces.json'), data = JSON.parse(fs.readFileSync(file, 'utf8'));
const locate = (x, y) => {
  let i = units.findIndex((u, k) => x >= box[k][0] && x <= box[k][2] && y >= box[k][1] && y <= box[k][3] && inside(x, y, shapes.get(u.id)));
  if (i >= 0) return i;
  let best = -1, d = 0.12;
  units.forEach((u, k) => { const b = box[k]; if (x < b[0] - d || x > b[2] + d || y < b[1] - d || y > b[3] + d) return; const e = edge(x, y, shapes.get(u.id)); if (e < d) { d = e; best = k; } });
  return best;
};
let filled = 0, outside = 0, differ = 0; const byUnit = units.map(() => []);
for (const p of data.places) if (p[2] === 'NP') {
  const u = locate(p[4], p[3]); p.length = 7;
  if (u < 0) { outside++; continue; }
  if (!p[1]) { p[1] = districts[dIndex.get(units[u].districtId)].nameEn; filled++; }
  else if (soundKey(p[1]) !== soundKey(districts[dIndex.get(units[u].districtId)].nameEn)) differ++;
  p[7] = u; byUnit[u].push(p);
}
const centre = g => { // widest-inside point on a grid
  const p = polys(g).reduce((a, b) => a[0].length > b[0].length ? a : b), xs = p[0].map(c => c[0]), ys = p[0].map(c => c[1]);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys); let best = null, d = -1;
  for (let i = 1; i < 16; i++) for (let j = 1; j < 16; j++) { const x = x0 + (x1 - x0) * i / 16, y = y0 + (y1 - y0) * j / 16; if (inside(x, y, g)) { const e = edge(x, y, g); if (e > d) { d = e; best = [x, y]; } } }
  return best || [xs[0], ys[0]];
};
let towns = 0;
const rows = units.map((u, i) => {
  const key = soundKey(short(u)), same = byUnit[i].filter(p => [p[0], ...p[6]].some(n => soundKey(n) === key)).sort((a, b) => b[6].length - a[6].length)[0];
  if (same) towns++;
  const [x, y] = same ? [same[4], same[3]] : centre(shapes.get(u.id));
  return [short(u), u.nameNe.replace(tail, '').trim(), TYPE[u.type] || u.type, dIndex.get(u.districtId), +y.toFixed(5), +x.toFixed(5), ...(oldNames.has(u.id) ? [oldNames.get(u.id)] : [])];
});
fs.writeFileSync(path.join(vendor, 'nepal-units.json'), JSON.stringify({districts: districts.map(d => [d.nameEn, d.nameNe, (d.aliases || []).filter(a => !TOWNS.includes(a))]), units: rows}));
fs.writeFileSync(file, JSON.stringify(data));
console.log({units: rows.length, districts: districts.length, towns, filled, outside, differ, types: rows.reduce((a, r) => (a[r[2]] = (a[r[2]] || 0) + 1, a), {})});
