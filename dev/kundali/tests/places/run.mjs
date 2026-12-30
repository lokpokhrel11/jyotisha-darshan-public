// SPDX-License-Identifier: AGPL-3.0-or-later
// Birthplace search. Nepal: every local level in English and Nepali, listed villages, one-letter slips. Abroad: places with their state and country in full and short form.
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import {pathToFileURL, fileURLToPath} from 'node:url';
const app = fileURLToPath(new URL('../../../../kundali/assets/v2/', import.meta.url)), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'places-'));
fs.writeFileSync(tmp + '/birthplace.mjs', fs.readFileSync(app + 'birthplace.js', 'utf8').replace("'./i18n.js'", "'./i18n.mjs'"));
for (const f of ['place-names.mjs', 'foreign-names.mjs', 'india-places.js']) fs.copyFileSync(app + f, tmp + '/' + f);
fs.writeFileSync(tmp + '/i18n.mjs', "export const lang='ne';export const L=a=>a;"); fs.symlinkSync(app + 'vendor', tmp + '/vendor');
globalThis.fetch = async u => ({ok: true, json: async () => JSON.parse(fs.readFileSync(new URL(u)))});
const {findBirthplaces} = await import(pathToFileURL(tmp + '/birthplace.mjs'));
const {districts, units} = JSON.parse(fs.readFileSync(app + 'vendor/nepal-units.json')), places = JSON.parse(fs.readFileSync(app + 'vendor/birthplaces.json')).places.filter(p => p[2] === 'NP');
const T = {M: 'महानगरपालिका', S: 'उपमहानगरपालिका', N: 'नगरपालिका', G: 'गाउँपालिका'};
const near = (r, la, lo) => Math.hypot(r.latitude - la, r.longitude - lo) < 0.06;
let failed = 0; const report = (name, n, bad) => { console.log((bad.length ? 'FAIL ' : 'ok   ') + name + ': ' + (n - bad.length) + ' of ' + n, bad.slice(0, 12).join(' | ')); failed += bad.length; };
const every = async (name, rows, allowed = 0) => { const bad = []; let direct = 0, max = 0; for (const [q, la, lo] of rows) { const r = await findBirthplaces(q); max = Math.max(max, r.length); if (r.length === 1 && !r.approximate) direct++; if (!r.some(x => near(x, la, lo))) bad.push(q); } if (bad.length > allowed) report(name, rows.length, bad); else console.log('ok   ' + name + ': ' + (rows.length - bad.length) + ' of ' + rows.length + (bad.length ? ' (allowed misses: ' + bad.join(' | ') + ')' : '')); console.log('       straight to the place: ' + direct + ', longest list ' + max); };
await every('local levels, English', units.map(u => [u[0] + ', ' + districts[u[3]][0], u[4], u[5]]));
await every('local levels, Nepali', units.map(u => [u[1] + ', ' + districts[u[3]][1], u[4], u[5]]));
await every('local levels, full Nepali form with ward', units.map(u => [u[1] + ' ' + T[u[2]] + ' वडा नं. ३, ' + districts[u[3]][1] + ' जिल्ला', u[4], u[5]]));
// All 87,916 villages take about five minutes; the default run checks every 20th. Use --all for every one.
const one = []; for (const p of process.argv.includes('--all') ? places : places.filter((_, i) => i % 20 === 0)) one.push([p[0] + ', ' + p[1], p[3], p[4]]);
await every('all listed villages, name and district', one);
let seed = 7; const rnd = n => (seed = (seed * 1103515245 + 12345) % 2147483648) % n;
const slip = []; for (const u of units) if (u[0].replace(/\W/g, '').length >= 6) { const k = 1 + rnd(u[0].length - 2); if (/[a-z]/.test(u[0][k])) slip.push([u[0].slice(0, k) + 'aeioutrsn'[rnd(9)] + u[0].slice(k + 1) + ' ' + districts[u[3]][0], u[4], u[5]]); }
await every('local levels with one wrong letter', slip, Math.floor(slip.length / 100));
// Two towns of one name in one state exist, and the larger is taken, so up to 2% may differ. Abroad: "Surrey, BC" and "Surrey, British Columbia, Canada".
const {REGIONS} = await import(pathToFileURL(tmp + '/foreign-names.mjs')), abbr = new Map(REGIONS.filter(r => r[2].length).map(r => [r[0] + r[1], r[2][0]]));
const world = [...JSON.parse(fs.readFileSync(app + 'vendor/birthplaces.json')).places, ...JSON.parse(fs.readFileSync(app + 'vendor/birthplaces-world.json')).places];
const NAME = {CA: 'Canada', US: 'USA', IN: 'India', AU: 'Australia', GB: 'UK'}, STEP = {CA: 1, US: 60, IN: 20, AU: 15, GB: 20};
for (const c of Object.keys(NAME)) {
  const of = world.filter(p => p[2] === c && p[1]).filter((_, i) => i % STEP[c] === 0);
  await every(NAME[c] + ', with short state and country', of.map(p => [p[0] + ', ' + (abbr.get(c + p[1]) || p[1]) + ', ' + NAME[c], p[3], p[4]]), Math.ceil(of.length / 50));
  await every(NAME[c] + ', with short state only', of.filter(p => abbr.has(c + p[1])).map(p => [p[0] + ' ' + abbr.get(c + p[1]), p[3], p[4]]), Math.ceil(of.length / 50));
}
const cases = {'New York': 'New York City, New York, United States', 'Vancouver, BC, Canada': 'Vancouver, British Columbia, Canada', 'Surrey, BC': 'Surrey, British Columbia, Canada', 'भ्यानकुभर, क्यानडा': 'Vancouver, British Columbia, Canada', 'Vancuver, Canada': 'Vancouver, British Columbia, Canada', 'Paris, Ontario': 'Paris, Ontario, Canada', 'London, UK': 'London, England, United Kingdom', 'Gorakhpur, UP': 'Gorakhpur, Uttar Pradesh, India', 'Dallas, TX': 'Dallas, Texas, United States', 'Calcutta': 'Kolkata, West Bengal, India', 'Itahari Sunsari': 'Itahari, Sunsari, Nepal', 'Itshari Sunsari': 'Itahari, Sunsari, Nepal', 'इटहरी, सुनसरी': 'Itahari, Sunsari, Nepal', 'Itahari-4, Sunsari': 'Itahari, Sunsari, Nepal', 'घोडागाउँ, रोल्पा': 'Ghodagaun, Rolpa, Nepal', 'Vancouver, Canada': 'Vancouver, British Columbia, Canada', 'Delhi': 'Delhi, India'};
report('named cases', Object.keys(cases).length, (await Promise.all(Object.entries(cases).map(async ([q, w]) => (await findBirthplaces(q))[0]?.label === w ? '' : q))).filter(Boolean));
// India: every state's villages, written with district and state; spellings heard from users; a village that is not listed.
{ const dir = app + 'vendor/india/', ix = JSON.parse(fs.readFileSync(dir + 'index.json')), rows = ix.files.flatMap(f => JSON.parse(fs.readFileSync(dir + f + '.json')));
  report('Indian places: ' + rows.length + ', all inside India', rows.length, rows.filter(r => !(r[1] > 6000 && r[1] < 37200 && r[2] > 68000 && r[2] < 97500 && ix.districts[r[3]])).map(r => r[0]));
  const pick = rows.filter((_, i) => i % 1500 === 0); await every('Indian villages, name, district and state', pick.map(r => [r[0] + ', ' + ix.districts[r[3]][0] + ', ' + ix.states[ix.districts[r[3]][1]], r[1] / 1000, r[2] / 1000]), Math.ceil(pick.length / 50));
  const first = async (q, w) => { const r = await findBirthplaces(q); return r[0]?.label === w && !r.nearest ? '' : q + ' => ' + r[0]?.label; }, M = 'Mokoilum, Karbi Anglong, Assam, India', named = {'Makailum': M, 'Makoilum, Karbi Anglong': M, 'Mokoilum, Assam': M, 'मकैलुम': M, 'मकैलुम, कार्विआङ्ग्लोङ्ग': M, 'मकैलुम, कार्बी आङलोङ, असम': M, 'Makailum, West Karbi Anglong, Assam, India': M,
    'Kheroni, Assam': 'Kheroni, Karbi Anglong, Assam, India', 'Sukna, Darjeeling': 'Sukna, Darjiling, West Bengal, India', 'Namthang, Sikkim': 'Namthang, South Sikkim, Sikkim, India', 'Rampur, Ballia, UP': 'Rampur, Ballia, Uttar Pradesh, India', 'Itshari, Sunsari': 'Itahari, Sunsari, Nepal', 'Ghodagaun, Rolpa': 'Ghodagaun, Rolpa, Nepal', 'Paris, Ontario': 'Paris, Ontario, Canada'};
  report('named in India, and Nepal unchanged', Object.keys(named).length, (await Promise.all(Object.entries(named).map(([q, w]) => first(q, w)))).filter(Boolean));
  const none = await findBirthplaces('Nosuchplace, Karbi Anglong, Assam'); report('a village not listed offers the towns of its district', 1, none.nearest && none.some(r => r.label.startsWith('Diphu,')) && none.every(r => r.zone === 'Asia/Kolkata') ? [] : ['no']); }
fs.rmSync(tmp, {recursive: true}); process.exit(failed ? 1 : 0);
