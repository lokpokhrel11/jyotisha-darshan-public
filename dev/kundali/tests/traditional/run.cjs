#!/usr/bin/env node
// SPDX-License-Identifier: AGPL-3.0-or-later
// Traditional methodological validation: each check states a convention or a worked example and its source,
// and asserts the app's result. A failure here means the app disagrees with the stated convention or example,
// not merely that something changed (that is the regression suite's job).
'use strict';
const H = require('../lib/harness.cjs');
const ascii = s => String(s ?? '').replace(/[०-९]/g, d => '०१२३४५६७८९'.indexOf(d)).normalize('NFD').replace(/[\u0300-\u036f]/g, '');

const results = [];
function check(id, source, ok, detail) { results.push({id, source, ok: !!ok, detail}); console.log(`${ok ? 'PASS' : 'FAIL'} ${id}  ${detail}`); }

const KTM_MANUAL = {mode: 'manual', calendar: 'bs', bsDate: '2083-08-08', time: '05:00:00', place: 'Kathmandu', source: 'test',
  asc: '120', sun: '210', mars: '90', mercury: '120', jupiter: '240', venus: '210', saturn: '270', rahu: '359',
  riseMode: 'local', rise: '06:00:00', priorRise: '06:00:00'};

(async () => {
  const srv = await H.serve();
  const browser = await H.launch();
  const {ctx, page, errors} = await H.openApp(browser, srv.url, 'en');
  const run = async fields => { await H.fillForm(page, fields); await H.generate(page); return H.extract(page); };
  const metric = (r, re) => (r.metrics.find(([k]) => re.test(ascii(k))) || [])[1] || '';

  // T1. Vimshottari balance from bhayat and bhabhoga (study notes, worked example in Rohini).
  let r = await run({...KTM_MANUAL, moon: '1/15/0', manualNakshatra: true, bhayat: '14/40', bhavog: '55/58'});
  check('T1 vimshottari-balance-rohini', 'Study notes worked example: bhayat 14/40, bhabhoga 55/58 in Rohini gives Moon balance 7 y 4 m 17 d (7.3794 y)',
    /^7 y 4 m 17 d$/.test(ascii(r.dasha?.[0]?.[1])) && /Moon/.test(r.dasha?.[0]?.[0]), `got "${r.dasha?.[0]?.join(' | ')}"`);

  // T2. Vimshottari cycle: periods after the balance follow the fixed order and lengths (7,20,6,10,7,18,16,19,17 years).
  const order = ['Moon', 'Mars', 'Rahu', 'Jupiter', 'Saturn', 'Mercury', 'Ketu', 'Venus', 'Sun'];
  const years = {Ketu: 7, Venus: 20, Sun: 6, Moon: 10, Mars: 7, Rahu: 18, Jupiter: 16, Saturn: 19, Mercury: 17};
  const rows = (r.dasha || []).slice(1);
  const okCycle = rows.length >= 8 && rows.slice(0, 8).every((row, i) => ascii(row[0]).startsWith(order[i + 1]) && ascii(row[1]) === years[order[i + 1]] + ' y 0 m 0 d');
  check('T2 vimshottari-order-lengths', 'Parashari Vimshottari order and year lengths (notes chapter on dasha)', okCycle, rows.slice(0, 3).map(x => x.slice(0, 2).join(' ')).join(' ; '));

  // T3. Ishtakala units: 1 ghati = 24 min, 1 pala = 24 s, 1 vipala = 0.4 s. 11:12:40 after a 05:31:00 sunrise = 10:00:04.
  r = await run({calendar: 'ad', date: '1980-08-15', timeMode: 'ishta', ishta: '11:12:40', advanced: true, riseMode: 'local', rise: '05:31:00',
    place: 'Nepalgunj', zone: 'Asia/Kathmandu', lat: '28.05', lon: '81.6167'});
  check('T3 ishtakala-units', '1 ghati = 60 pala = 24 minutes; 1 pala = 60 vipala = 24 seconds', /10:00:04/.test(ascii(r.record)), `record "${r.record}"`);
  check('T3b ishtakala-roundtrip', 'Ishtakala shown equals ishtakala entered', /^11 ghati 12 pala 40 vipala$/.test(ascii(metric(r, /^Istakala$/))), `shown "${metric(r, /^Istakala$/)}"`);

  // T4. Navamsha rule: movable signs start from themselves, fixed from the 9th, dual from the 5th (notes).
  r = await run({...KTM_MANUAL, moon: '3/15/0'});
  const signs = ['Aries','Taurus','Gemini','Cancer','Leo','Virgo','Libra','Scorpio','Sagittarius','Capricorn','Aquarius','Pisces'];
  const navOf = lon => { const s = Math.floor(lon / 30), p = Math.floor((lon % 30) / (10 / 3)); const start = [s, (s + 8) % 12, (s + 4) % 12][s % 3]; return signs[(start + p) % 12]; };
  const entered = {Sun: 210, Moon: 105, Mars: 90, Mercury: 120, Jupiter: 240, Venus: 210, Saturn: 270};
  const bad = (r.planets || []).filter(row => entered[row[0].replace(/\s.*$/, '')] !== undefined && !row[4].startsWith(navOf(entered[row[0].replace(/\s.*$/, '')])));
  check('T4 navamsha-rule', 'Navamsha from movable/fixed/dual sign rule (notes)', r.planets && bad.length === 0, bad.length ? JSON.stringify(bad) : 'all entered planets match');

  // T5. Whole-sign houses counted from the lagna sign (notes; app documents one sign = one house).
  const lagnaSign = 4; // asc 120 = Leo
  const badH = (r.planets || []).filter(row => entered[row[0].replace(/\s.*$/, '')] !== undefined && Number(ascii(row[3])) !== ((Math.floor(entered[row[0].replace(/\s.*$/, '')] / 30) - lagnaSign + 12) % 12) + 1);
  check('T5 whole-sign-houses', 'Rashi-based houses from the lagna sign', r.planets && badH.length === 0, badH.length ? JSON.stringify(badH) : 'all houses match');
  await ctx.close();

  // T6 to T8. चिना जाँच practice cases (invented data, documented in VERIFICATION.md).
  const cases = [
    ['offset-1983', /\+05:45/, 'single explanation: UTC offset +05:45'],
    ['tradition-1990', /Raman/i, 'single explanation: Raman ayanamsha'],
    ['unresolved-1961', /unresolved|no single|not resolved/i, 'no single change explains all values'],
  ];
  for (const [id, re, expect] of cases) {
    const p2 = await H.openApp(browser, srv.url + '?case=' + id, 'en');
    await p2.page.waitForFunction(() => !document.getElementById('practiceBanner').hidden, null, {timeout: 20000});
    await p2.page.click('#checkRun');
    await p2.page.waitForFunction(() => !document.getElementById('checkRun').disabled && (!document.getElementById('checkOut').hidden || document.getElementById('checkError').textContent), null, {timeout: 60000});
    const head = await p2.page.evaluate(() => document.querySelector('#checkSummary li')?.innerText || document.getElementById('checkError').textContent);
    check('T-china ' + id, 'चिना जाँच practice case: ' + expect, re.test(ascii(head)), `"${head.slice(0, 140)}"`);
    errors.push(...p2.errors); await p2.ctx.close();
  }
  check('T-errors no-page-errors', 'No script errors during the run', errors.length === 0, errors.join(' | ') || 'none');
  await browser.close(); await srv.close();
  require('fs').writeFileSync(__dirname + '/last-run.json', JSON.stringify(results, null, 1));
  const fails = results.filter(x => !x.ok).length;
  console.log(fails ? `FAIL: ${fails} of ${results.length}` : `PASS: ${results.length} of ${results.length}`);
  process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
