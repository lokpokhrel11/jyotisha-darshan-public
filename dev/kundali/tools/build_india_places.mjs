// SPDX-License-Identifier: AGPL-3.0-or-later
// Step 2 of the Indian place list (see build_india_places.py): one small index of districts, and the places in files by
// the first letter of their sound, so a search downloads only one of them.
import fs from 'node:fs'; import {fileURLToPath} from 'node:url'; import {soundKey, compact} from '../../../kundali/assets/v2/place-names.mjs';
const {districts, other, places} = JSON.parse(fs.readFileSync(process.argv[2])), dir = fileURLToPath(new URL('../../../kundali/assets/v2/vendor/india/', import.meta.url));
fs.rmSync(dir, {recursive: true, force: true}); fs.mkdirSync(dir, {recursive: true});
const files = {}, towns = districts.map(() => []);
for (const [name, lat, lon, d, kind, more = []] of places) {
  const row = [name, Math.round(lat * 1000), Math.round(lon * 1000), d, ...(more.length ? [more] : [])];
  for (const f of new Set([name, ...more].map(n => /^[a-z]/.exec(soundKey(n))?.[0] ?? '0'))) (files[f] ??= []).push(row);
  if (kind === 0) towns[d].push(row);
}
towns.forEach((t, d) => { if (!t.length) t.push(...places.filter(p => p[3] === d).slice(0, 15).map(p => [p[0], Math.round(p[1] * 1000), Math.round(p[2] * 1000), d])); t.sort((a, b) => a[0] < b[0] ? -1 : 1); });
const about = {source: 'OpenStreetMap contributors (ODbL 1.0); DataMeet village and district maps (ODbL 1.0, CC BY 2.5 India); India Post, data.gov.in', licence: 'ODbL-1.0'};
const states = [...new Set(districts.map(d => d[1]))];
const lines = rows => '[\n' + rows.map(r => JSON.stringify(r)).join(',\n') + '\n]';
fs.writeFileSync(dir + 'index.json', `{"about":${JSON.stringify(about)},"states":${JSON.stringify(states)},"districts":${JSON.stringify(districts.map(d => [d[0], states.indexOf(d[1])]))},"other":${JSON.stringify(other.filter(([n, ids]) => !districts.some(d => compact(d[0]) === compact(n) && ids.some(i => districts[i][1] === d[1]))))},"files":${JSON.stringify(Object.keys(files).sort())},"towns":${lines(towns.flat())}}`);
for (const [f, rows] of Object.entries(files)) { rows.sort((a, b) => a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : a[1] - b[1]); fs.writeFileSync(dir + f + '.json', lines(rows)); }
