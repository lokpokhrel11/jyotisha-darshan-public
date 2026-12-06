#!/usr/bin/env node
// चिना जाँच diagnosis test with planted slips (Phase 2, session 2).
// For each scenario a "चिना" is made by calculating the chart under ONE changed assumption (the planted cause),
// then the true birth details are entered and the चिना values are given to the check. The check passes the test
// when its headline names the planted cause (or says the values agree, or names an arithmetic slip, as expected).
// The planted values come from the app's own engine, so this tests the diagnosis logic, not the astronomy
// (the astronomy is covered by tests/reference and tests/independent). All births are invented.
'use strict';
const fs = require('fs'), path = require('path');
const H = require('../lib/harness.cjs');

const KTM = {place: 'Kathmandu', zone: 'Asia/Kathmandu', lat: '27.7172', lon: '85.324'};
const SCENARIOS = [
  // id, truth fields, planted change, expected headline pattern, kind
  ['offset-0530-a', {date: '1995-07-12', time: '14:20:00', ...KTM}, {zone: '', offset: '+05:30'}, /\+05:30/, 'single'],
  ['offset-0530-b', {date: '2008-01-03', time: '05:47:00', ...KTM}, {zone: '', offset: '+05:30'}, /\+05:30/, 'single'],
  ['offset-0545-a', {date: '1983-10-21', time: '21:05:00', ...KTM}, {zone: '', offset: '+05:45'}, /\+05:45/, 'single'],
  ['offset-0545-b', {date: '1971-04-30', time: '09:40:00', ...KTM}, {zone: '', offset: '+05:45'}, /\+05:45/, 'single'],
  ['ayan-raman-a', {date: '2001-02-17', time: '11:11:00', place: 'Pokhara', zone: 'Asia/Kathmandu', lat: '28.2096', lon: '83.9856'}, {ayan: 'raman'}, /Raman/, 'single'],
  ['ayan-raman-b', {date: '1988-09-09', time: '18:30:00', ...KTM}, {ayan: 'raman'}, /Raman/, 'single'],
  ['ayan-kp-a', {date: '1978-12-01', time: '03:15:00', place: 'Biratnagar', zone: 'Asia/Kathmandu', lat: '26.4525', lon: '87.2718'}, {ayan: 'krishnamurti'}, /Krishnamurti|KP/, 'single'],
  ['ayan-kp-b', {date: '2015-05-25', time: '12:00:00', ...KTM}, {ayan: 'krishnamurti'}, /Krishnamurti|KP/, 'single'],
  ['lmt-nepalgunj', {date: '1969-11-11', time: '07:30:00', place: 'Nepalgunj', zone: 'Asia/Kathmandu', lat: '28.05', lon: '81.6167'}, {zone: '', offset: '+05:26:28'}, /LMT|mean time/i, 'single'],
  ['bombay-time', {date: '1950-03-14', time: '16:45:00', place: 'Mumbai', zone: 'Asia/Kolkata', lat: '19.076', lon: '72.8777'}, {zone: '', offset: '+04:51'}, /Bombay/, 'multi'],   // Mumbai LMT is +04:51:31, 31 s from Bombay Time: both should be offered
  ['control-agree-a', {date: '1992-06-06', time: '06:06:00', ...KTM}, {}, /agrees/, 'agree'],
  ['control-agree-b', {date: '1966-01-26', time: '23:50:00', place: 'Delhi', zone: 'Asia/Kolkata', lat: '28.6139', lon: '77.209'}, {}, /agrees/, 'agree'],
  ['slip-balance', {date: '1999-09-19', time: '19:19:00', ...KTM}, {}, /slip/i, 'slip'],
  // Sparse चिना: only lagna sign and degree, Moon nakshatra and pada (common in old handwritten charts).
  ['sparse-offset', {date: '1990-12-12', time: '08:08:00', ...KTM}, {zone: '', offset: '+05:30'}, /\+05:30/, 'sparse'],
  ['sparse-raman', {date: '2010-10-10', time: '22:10:00', ...KTM}, {ayan: 'raman'}, /Raman/, 'sparse'],
  ['wrong-time-window', {date: '2003-03-03', time: '10:00:00', ...KTM}, {time: '10:12:00'}, /Birth time/, 'window'],
];

const unit = 3600000;   // milliarcseconds per degree
const p2 = n => String(n).padStart(2, '0');
function dm(deg) { let d = Math.floor(deg), m = Math.round((deg - d) * 60); if (m === 60) { d += 1; m = 0; } return `${d}/${m}`; }
function moonText(lon) { const s = Math.floor(lon / 30), r = lon - s * 30; let d = Math.floor(r), mf = (r - d) * 60, m = Math.floor(mf), sec = Math.round((mf - m) * 60); if (sec === 60) { m += 1; sec = 0; } if (m === 60) { d += 1; m = 0; } return `${s}/${d}/${m}/${sec}`; }
function ghadi(sec) { const v = Math.round(sec / 0.4); const g = Math.floor(v / 3600), p = Math.floor((v % 3600) / 60), vp = v % 60; return `${g}/${p}/${vp}`; }
const YEARS = [7, 20, 6, 10, 7, 18, 16, 19, 17];
function ymd(years) { const y = Math.floor(years + 1e-9), mf = (years - y) * 12, m = Math.floor(mf + 1e-9); let d = Math.round((mf - m) * 30); return `${y}/${m}/${Math.min(d, 29)}`; }

(async () => {
  const srv = await H.serve(); const browser = await H.launch();
  const results = [];
  for (const [id, truth, change, expect, kind] of SCENARIOS) {
    const {ctx, page, errors} = await H.openApp(browser, srv.url, 'en');
    const base = {calendar: 'ad', ayan: 'lahiri', ...truth};
    // 1. The planted चिना: the same birth under one changed assumption.
    await H.fillForm(page, {...base, ...change, advanced: true});
    await H.generate(page);
    const err1 = await page.evaluate(() => document.getElementById('error').textContent);
    if (err1) { results.push({id, kind, ok: false, error: err1}); console.log(`FAIL ${id}  planted chart: ${err1}`); await ctx.close(); continue; }
    const dl = page.waitForEvent('download'); await page.click('#save'); const j = JSON.parse(fs.readFileSync(await (await dl).path(), 'utf8'));
    const lag = j.positionsMas[0] / unit, moon = j.positionsMas[2] / unit;
    const nak = Math.floor(moon / (40 / 3)), pada = Math.floor((moon % (40 / 3)) / (10 / 3));
    const nt = j.nakshatraTiming, frac = nt.elapsed / nt.total;
    let balance = YEARS[nak % 9] * (1 - frac);
    if (kind === 'slip') balance += 1;   // an arithmetic slip inside the चिना itself
    const china = {cLagnaSign: String(Math.floor(lag / 30)), cLagnaDeg: dm(lag % 30), cNavamsa: String(Math.floor(lag / (10 / 3)) % 12),
      cMoon: moonText(moon), cNak: String(nak), cPada: String(pada), cBhayat: ghadi(nt.elapsed), cBhabhoga: ghadi(nt.total),
      cDashaLord: String(nak % 9), cBalance: ymd(balance)};
    if (kind === 'window') { china.cFrom = '09:30:00'; china.cTo = '10:30:00'; }
    if (kind === 'sparse') for (const k of ['cNavamsa', 'cMoon', 'cBhayat', 'cBhabhoga', 'cDashaLord', 'cBalance']) china[k] = '';
    // 2. The true birth details, then the check.
    await H.fillForm(page, {...base, advanced: true});
    await H.generate(page);
    await page.evaluate(v => {
      document.getElementById('check').open = true;
      const f = document.getElementById('checkForm');
      for (const [n, val] of Object.entries(v)) { const el = f.elements[n]; if (!el) continue; el.value = val; el.dispatchEvent(new Event('input', {bubbles: true})); el.dispatchEvent(new Event('change', {bubbles: true})); }
      if (f.elements.cSource && !f.elements.cSource.value) { f.elements.cSource.selectedIndex = 1; f.elements.cSource.dispatchEvent(new Event('change', {bubbles: true})); }
    }, china);
    await page.evaluate(() => document.getElementById('checkRun').click());
    await page.waitForFunction(() => !document.getElementById('checkRun').disabled && (document.getElementById('checkSummary').children.length || document.getElementById('checkError').textContent), null, {timeout: 120000}).catch(() => {});
    const out = await page.evaluate(() => ({head: document.querySelector('#checkSummary li')?.innerText || '', error: document.getElementById('checkError').textContent,
      fits: [...document.querySelectorAll('#explanations li, #explanations tr')].map(x => x.innerText.split('\n')[0]).slice(0, 6)}));
    const ok = !out.error && (kind === 'multi' || kind === 'sparse' && /explanations fit/.test(out.head) ? /explanations fit/.test(out.head) && out.fits.some(f => expect.test(f)) : expect.test(out.head));
    results.push({id, kind, planted: change, expect: String(expect), ok, headline: out.head, error: err1 || out.error, fits: out.fits, china, pageErrors: errors});
    console.log(`${ok ? 'PASS' : 'FAIL'} ${id}  ${(err1 || out.error || out.head).slice(0, 170)}`);
    await ctx.close();
  }
  await browser.close(); await srv.close();
  fs.writeFileSync(path.join(__dirname, 'last-run.json'), JSON.stringify(results, null, 1));
  const fails = results.filter(r => !r.ok).length;
  console.log(fails ? `FAIL: ${fails} of ${results.length}` : `PASS: ${results.length} of ${results.length}`);
  process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
