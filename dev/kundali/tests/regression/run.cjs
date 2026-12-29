#!/usr/bin/env node
// SPDX-License-Identifier: AGPL-3.0-or-later
// Regression suite: detects any unintended change in what the app calculates or prints.
// It does not say whether a value is astronomically or traditionally right; see ../reference and ../traditional.
//
//   node run.cjs                 compare with expected/ and exit 1 on any difference
//   node run.cjs --update        rewrite expected/ (only after an approved, documented change)
//   node run.cjs --only=births   or --only=features ; --lang=ne,en
'use strict';
const fs = require('fs');
const path = require('path');
const H = require('../lib/harness.cjs');

const args = Object.fromEntries(process.argv.slice(2).map(a => { const [k, v] = a.replace(/^--/, '').split('='); return [k, v ?? true]; }));
const LANGS = (args.lang || 'ne,en').split(',');
const EXP = path.join(__dirname, 'expected');
const OUT = path.join(__dirname, 'out');

function birthsAsFields() {
  return JSON.parse(fs.readFileSync(path.join(__dirname, 'births-240.json'))).map(c => ({
    id: 'b' + String(c.id).padStart(3, '0'),
    fields: {calendar: 'ad', date: c.date, time: c.time, place: c.place, zone: c.zone, lat: String(c.lat), lon: String(c.lon), ayan: c.ayan, node: c.node},
  }));
}
const SUITES = {
  births: birthsAsFields,
  features: () => JSON.parse(fs.readFileSync(path.join(__dirname, 'feature-cases.json'))),
};

(async () => {
  const srv = await H.serve();
  const browser = await H.launch();
  fs.mkdirSync(OUT, {recursive: true}); fs.mkdirSync(EXP, {recursive: true});
  const summary = {app: H.APP_DIR, browser: browser.version(), tz: await H.tzProbe(browser), started: new Date().toISOString(), suites: []};
  const metaPath = path.join(EXP, 'meta.json');
  if (args.update) fs.writeFileSync(metaPath, JSON.stringify({written: summary.started, browser: summary.browser, tz: summary.tz}, null, 1));
  else if (fs.existsSync(metaPath)) {
    const meta = JSON.parse(fs.readFileSync(metaPath));
    console.log(`browser ${summary.browser} (expected files written with ${meta.browser})`);
    if (JSON.stringify(meta.tz) !== JSON.stringify(summary.tz)) {
      console.log('WARNING: this browser\'s time-zone data differs from the data used to write the expected files.');
      console.log('  expected files:', JSON.stringify(meta.tz)); console.log('  this browser:  ', JSON.stringify(summary.tz));
      console.log('  Differences in UTC offset for the affected zones and dates come from the browser, not the app.');
    }
  }
  let failed = 0;
  for (const name of Object.keys(SUITES).filter(s => !args.only || args.only.split(',').includes(s))) {
    const cases = SUITES[name]();
    for (const lang of LANGS) {
      const {ctx, page, errors} = await H.openApp(browser, srv.url, lang);
      const results = {};
      for (const c of cases) {
        await H.fillForm(page, c.fields);
        await H.generate(page);
        results[c.id] = await H.extract(page);
      }
      await ctx.close();
      const file = `${name}.${lang}.json`;
      fs.writeFileSync(path.join(OUT, file), JSON.stringify(results, null, 1));
      const expPath = path.join(EXP, file);
      const s = {suite: name, lang, cases: cases.length, pageErrors: errors, changedCases: 0, differences: []};
      if (args.update) {
        fs.writeFileSync(expPath, JSON.stringify(results, null, 1));
        s.updated = true;
      } else if (!fs.existsSync(expPath)) {
        s.missingExpected = true; failed++;
      } else {
        const exp = JSON.parse(fs.readFileSync(expPath));
        for (const id of new Set([...Object.keys(exp), ...Object.keys(results)])) {
          const d = H.diff(exp[id], results[id]);
          if (d.length) { s.changedCases++; s.differences.push({id, d: d.slice(0, 20)}); }
        }
        if (s.changedCases || errors.length) failed++;
      }
      summary.suites.push(s);
      console.log(`${name} [${lang}] cases ${cases.length} · changed ${s.changedCases}${s.updated ? ' · expected updated' : ''}${s.missingExpected ? ' · NO EXPECTED FILE' : ''} · page errors ${errors.length}`);
      for (const x of s.differences.slice(0, 5)) for (const y of x.d.slice(0, 3)) console.log(`  ${x.id}${y.at}\n    expected ${JSON.stringify(y.expected)}\n    actual   ${JSON.stringify(y.actual)}`);
    }
  }
  summary.finished = new Date().toISOString();
  fs.writeFileSync(path.join(OUT, 'summary.json'), JSON.stringify(summary, null, 1));
  await browser.close(); await srv.close();
  console.log(failed ? `FAIL: ${failed} suite run(s) differ from expected` : 'PASS: zero differences');
  process.exit(failed ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
