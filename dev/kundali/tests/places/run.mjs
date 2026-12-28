// Birthplace search for Nepal: every local level in English and Nepali, every listed village, and one-letter slips.
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import {pathToFileURL, fileURLToPath} from 'node:url';
const app = fileURLToPath(new URL('../../../../kundali/assets/v2/', import.meta.url)), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'places-'));
fs.writeFileSync(tmp + '/birthplace.mjs', fs.readFileSync(app + 'birthplace.js', 'utf8').replace("'./i18n.js'", "'./i18n.mjs'"));
fs.copyFileSync(app + 'place-names.mjs', tmp + '/place-names.mjs');
fs.writeFileSync(tmp + '/i18n.mjs', "export const lang='ne';export const L=a=>a;"); fs.symlinkSync(app + 'vendor', tmp + '/vendor');
globalThis.fetch = async u => ({ok: true, json: async () => JSON.parse(fs.readFileSync(new URL(u)))});
const {findBirthplaces} = await import(pathToFileURL(tmp + '/birthplace.mjs'));
const {districts, units} = JSON.parse(fs.readFileSync(app + 'vendor/nepal-units.json')), places = JSON.parse(fs.readFileSync(app + 'vendor/birthplaces.json')).places.filter(p => p[2] === 'NP');
const T = {M: 'महानगरपालिका', S: 'उपमहानगरपालिका', N: 'नगरपालिका', G: 'गाउँपालिका'};
const near = (r, la, lo) => Math.hypot(r.latitude - la, r.longitude - lo) < 0.06;
let failed = 0; const report = (name, n, bad) => { console.log((bad.length ? 'FAIL ' : 'ok   ') + name + ': ' + (n - bad.length) + ' of ' + n, bad.slice(0, 12).join(' | ')); failed += bad.length; };
const every = async (name, rows, allowed = 0) => { const bad = []; let direct = 0, max = 0; for (const [q, la, lo] of rows) { const r = await findBirthplaces(q); max = Math.max(max, r.length); if (r.length === 1 && !r.approximate) direct++; if (!r.some(x => near(x, la, lo))) bad.push(q); } report(name, rows.length, bad.length > allowed ? bad : []); if (bad.length && bad.length <= allowed) console.log('       not offered: ' + bad.join(' | ')); console.log('       straight to the place: ' + direct + ', longest list ' + max); };
await every('local levels, English', units.map(u => [u[0] + ', ' + districts[u[3]][0], u[4], u[5]]));
await every('local levels, Nepali', units.map(u => [u[1] + ', ' + districts[u[3]][1], u[4], u[5]]));
await every('local levels, full Nepali form with ward', units.map(u => [u[1] + ' ' + T[u[2]] + ' वडा नं. ३, ' + districts[u[3]][1] + ' जिल्ला', u[4], u[5]]));
// All 87,916 villages take about five minutes; the default run checks every 20th. Use --all for every one.
const one = []; for (const p of process.argv.includes('--all') ? places : places.filter((_, i) => i % 20 === 0)) one.push([p[0] + ', ' + p[1], p[3], p[4]]);
await every('all listed villages, name and district', one);
let seed = 7; const rnd = n => (seed = (seed * 1103515245 + 12345) % 2147483648) % n;
const slip = []; for (const u of units) if (u[0].replace(/\W/g, '').length >= 6) { const k = 1 + rnd(u[0].length - 2); if (/[a-z]/.test(u[0][k])) slip.push([u[0].slice(0, k) + 'aeioutrsn'[rnd(9)] + u[0].slice(k + 1) + ' ' + districts[u[3]][0], u[4], u[5]]); }
await every('local levels with one wrong letter', slip, Math.floor(slip.length / 100));
const cases = {'Itahari Sunsari': 'Itahari, Sunsari, Nepal', 'Itshari Sunsari': 'Itahari, Sunsari, Nepal', 'इटहरी, सुनसरी': 'Itahari, Sunsari, Nepal', 'Itahari-4, Sunsari': 'Itahari, Sunsari, Nepal', 'घोडागाउँ, रोल्पा': 'Ghodagaun, Rolpa, Nepal', 'Vancouver, Canada': 'Vancouver, British Columbia, Canada', 'Delhi': 'Delhi, India'};
report('named cases', Object.keys(cases).length, (await Promise.all(Object.entries(cases).map(async ([q, w]) => (await findBirthplaces(q))[0]?.label === w ? '' : q))).filter(Boolean));
fs.rmSync(tmp, {recursive: true}); process.exit(failed ? 1 : 0);
