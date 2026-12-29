#!/usr/bin/env node
// SPDX-License-Identifier: AGPL-3.0-or-later
// UX navigation: the app opens on Home, each destination shows its view, the back button returns to the previous
// view, services details open and close, and on a phone a finished chart shows one part at a time.
'use strict';
const H = require('../lib/harness.cjs');
const results = []; const check = (id, ok, d) => { results.push(!!ok); console.log(`${ok ? 'PASS' : 'FAIL'} ${id}  ${d ?? ''}`); };
(async () => {
  const srv = await H.serve(H.APP_DIR); const b = await H.launch();
  const ctx = await b.newContext({viewport: {width: 390, height: 844}, serviceWorkers: 'block'}); const page = await ctx.newPage();
  const errors = []; page.on('pageerror', e => errors.push(e.message));
  const st = () => page.evaluate(() => ({tab: document.body.dataset.tab, hash: location.hash, detail: document.getElementById('seva').classList.contains('show-detail'), kview: document.body.dataset.kview || '', show: document.getElementById('results').dataset.show}));
  await page.goto(srv.url, {waitUntil: 'networkidle'});
  await page.waitForFunction(() => !document.getElementById('generate').disabled, null, {timeout: 30000});
  let s = await st(); check('opens on Home', s.tab === 'home', s.tab);
  const actionsVisible = await page.evaluate(() => [...document.querySelectorAll('.home-action')].every(a => a.getBoundingClientRect().bottom <= innerHeight));
  check('both primary actions visible on a 390x844 screen', actionsVisible, '');
  for (const t of ['kundali', 'seva', 'learn', 'more', 'home']) { await page.click(`#tabbar [data-tab="${t}"]`); await page.waitForTimeout(150); s = await st(); check(`tab ${t} shows its view`, s.tab === t, s.tab); }
  await page.goBack(); await page.waitForTimeout(200); s = await st(); check('back returns to the previous view', s.tab === 'more', s.tab);
  await page.click('#tabbar [data-tab="seva"]'); await page.waitForTimeout(150);
  await page.evaluate(() => document.querySelector('#seva a[href="#proInfo"]').click()); await page.waitForTimeout(150);
  s = await st(); check('a service detail opens', s.detail && s.hash === '#proInfo', JSON.stringify(s));
  await page.goBack(); await page.waitForTimeout(200); s = await st(); check('back closes the detail', !s.detail && s.tab === 'seva', JSON.stringify(s));
  await page.click('#tabbar [data-tab="kundali"]'); await page.click('#sample'); await page.waitForFunction(() => !document.getElementById('results').hidden, null, {timeout: 30000});
  s = await st(); check('a finished chart opens on its summary', s.kview === 'results' && s.show === 'overview', JSON.stringify(s));
  await page.click('#sectionNav [data-rsec-link="dasha"]'); await page.waitForTimeout(150);
  const dashaOnly = await page.evaluate(() => getComputedStyle(document.getElementById('secPlanets')).display === 'none' && getComputedStyle(document.getElementById('secDasha')).display !== 'none');
  check('phone shows one results section at a time', dashaOnly, '');
  await page.click('#navCheck'); await page.waitForTimeout(150); s = await st(); check('chinā check is its own view', s.kview === 'check', s.kview);
  await page.goBack(); await page.waitForTimeout(200); s = await st(); check('back returns to the results section', s.kview === 'results' && s.show === 'dasha', JSON.stringify(s));
  const sw = await page.evaluate(() => document.documentElement.scrollWidth); check('no horizontal overflow at 390px', sw <= 390, String(sw));
  check('no page errors', errors.length === 0, errors.join(' | '));
  await b.close(); srv.close?.();
  const failed = results.filter(x => !x).length; console.log(failed ? `FAIL: ${failed} of ${results.length}` : `PASS: ${results.length} of ${results.length}`); process.exit(failed ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
