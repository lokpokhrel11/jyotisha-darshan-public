#!/usr/bin/env node
// Phase 4: calculator consistency. The course site's tithi calculator (public-preview.js, Nepali and English
// editions) is given the Sun and Moon longitudes the Kundali app printed for each of the 240 test births,
// and its tithi must equal the tithi the app printed. Positions are printed to the arcsecond, so a birth within
// 2″ of a tithi boundary (elongation) is reported but not counted as a failure. Births are synthetic.
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const REPO = path.resolve(__dirname, '../../../..');
const OUT = path.join(__dirname, '../regression/out');

const DEV = '०१२३४५६७८९';
const num = s => Number(String(s).replace(/[०-९]/g, c => DEV.indexOf(c)));
const SIGNS = {ne: ['मेष', 'वृष', 'मिथुन', 'कर्कट', 'सिंह', 'कन्या', 'तुला', 'वृश्चिक', 'धनु', 'मकर', 'कुम्भ', 'मीन'],
  en: ['Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo', 'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces']};
const TITHI_LABEL = {ne: 'जन्मक्षणको तिथि', en: 'Tithi at birth'};

function calculator(file) {
  const script = fs.readFileSync(path.join(REPO, file), 'utf8');
  const from = script.indexOf('const chapterAngle='), to = script.indexOf('// Source-verified Chapter 1 lists');
  if (from < 0 || to < from) throw new Error('tithi calculator not found in ' + file);
  const fields = {sunLongitude: {}, moonLongitude: {}, tithiCalcResult: {}};
  let run; fields.tithiCalculate = {addEventListener: (_, cb) => { run = cb; }};
  vm.runInNewContext(script.slice(from, to), {$: id => fields[id]});
  return (sun, moon) => { fields.sunLongitude.value = String(sun); fields.moonLongitude.value = String(moon); run(); return fields.tithiCalcResult.textContent; };
}

function lon(lang, [deg, sign]) {
  const m = String(deg).match(/([०-९\d]+)°([०-९\d]+)′([०-९\d]+)″/);
  return SIGNS[lang].indexOf(sign) * 30 + num(m[1]) + num(m[2]) / 60 + num(m[3]) / 3600;
}
// Nepali output names the tithi as the app does ("शुक्ल चतुर्दशी"); English output says
// "The lunar day is therefore Caturdaśī, lunar day 14 of the bright fortnight", so compare name and fortnight.
function agree(lang, app, out) {
  if (lang === 'ne') return out.includes(app);
  const m = out.match(/therefore ([^,]+), lunar day \d+ of the (bright|dark) fortnight/);
  if (!m) return false;
  // The course writes Amāvasyā, the app Amāvāsyā (both attested spellings; see the Phase 4 terminology notes).
  const name = m[1].replace(/\s*\(.*\)\s*$/, '').trim().replace('Amāvasyā', 'Amāvāsyā');
  return app.includes(name) && app.includes(m[2] === 'bright' ? 'Śukla' : 'Kṛṣṇa');
}
const norm = s => s.normalize('NFC').replace(/\s+/g, ' ').trim();

let fails = 0, near = 0, total = 0;
const report = [];
for (const [lang, file] of [['ne', 'public-preview.js'], ['en', 'en/public-preview.js']]) {
  const calc = calculator(file);
  const births = JSON.parse(fs.readFileSync(path.join(OUT, `births.${lang}.json`), 'utf8'));
  for (const [id, b] of Object.entries(births)) {
    if (!b.planets || !b.planets.length) continue;
    const sun = lon(lang, [b.planets[0][1], b.planets[0][2]]), moon = lon(lang, [b.planets[1][1], b.planets[1][2]]);
    const app = norm((b.metrics.find(m => m[0] === TITHI_LABEL[lang]) || [])[1] || '');
    // the calculator wants values below 360 and accepts decimal degrees
    const out = norm(calc(sun.toFixed(6), moon.toFixed(6)));
    const elong = ((moon - sun) % 360 + 360) % 360, edge = Math.abs(elong / 12 - Math.round(elong / 12)) * 12 * 3600;
    total++;
    if (agree(lang, app, out)) continue;
    if (edge < 2) { near++; report.push({lang, id, app, calculator: out.slice(0, 80), edgeArcsec: +edge.toFixed(2)}); continue; }
    fails++; report.push({lang, id, app, calculator: out.slice(0, 120), edgeArcsec: +edge.toFixed(2), fail: true});
  }
}
fs.writeFileSync(path.join(__dirname, 'tithi-last-run.json'), JSON.stringify({total, fails, near, report}, null, 1));
console.log(`tithi calculator vs app: ${total - fails - near} of ${total} agree, ${near} within 2″ of a boundary, ${fails} differ`);
for (const r of report.filter(r => r.fail).slice(0, 10)) console.log('  DIFF', r.lang, r.id, '| app:', r.app, '| calculator:', r.calculator);
process.exit(fails ? 1 : 0);
