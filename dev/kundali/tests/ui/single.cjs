#!/usr/bin/env node
// SPDX-License-Identifier: AGPL-3.0-or-later
// The offline single-file edition opens from disk, calculates with the bundled birthplace list, and carries the P0 rules.
//   node single.cjs <path to Jyotisha-Private.html>
'use strict';
const path = require('path'), H = require('../lib/harness.cjs');
const file = path.resolve(process.argv[2] || '../../_site/kundali/Jyotisha-Private.html');
const results = []; const check = (id, ok, d) => { results.push(ok); console.log(`${ok ? 'PASS' : 'FAIL'} ${id}  ${d ?? ''}`); };
(async () => {
  const b = await H.launch(); const ctx = await b.newContext(); const page = await ctx.newPage(); const errs = [];
  page.on('pageerror', e => errs.push(e.message));
  await page.addInitScript(() => localStorage.setItem('jyotisha-kundali-lang', 'en'));
  await page.goto('file://' + file); await page.waitForFunction(() => !document.getElementById('generate').disabled, null, {timeout: 60000});
  await H.fillForm(page, {calendar: 'ad', date: '1988-02-14', time: '07:40:00', place: 'Ghorahi'}); await H.generate(page);
  const r = await H.extract(page);
  check('single file: automatic chart with the bundled birthplace list', !r.error && /Ghorahi/.test(r.record), r.error || r.record);
  check('single file: no photo box, and no connection to another site allowed', await page.evaluate(() => !document.getElementById('cConsent') && !document.getElementById('cApiRemember') && !/https:/.test(document.querySelector('meta[http-equiv]').content)), '');
  check('single file: no script errors', errs.length === 0, errs.join(' | '));
  await b.close();
  process.exit(results.every(Boolean) ? 0 : 1);
})().catch(e => { console.error(e); process.exit(2); });
