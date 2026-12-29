#!/usr/bin/env node
// SPDX-License-Identifier: AGPL-3.0-or-later
// Upgrade from the pre-P0 baseline (db30764) on a device that had installed it and saved a key with "remember".
// Checks that the new version replaces the cached old one and removes the stored key, so the old behaviour
// does not come back from the cache.
'use strict';
const fs = require('fs'), os = require('os'), path = require('path'), {execFileSync} = require('child_process');
const H = require('../lib/harness.cjs');
const results = []; const check = (id, ok, d) => { results.push(!!ok); console.log(`${ok ? 'PASS' : 'FAIL'} ${id}  ${d ?? ''}`); };
const KEY = 'sk-ant-test-upgrade-000000000000000000';
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'kundali-upgrade-'));
const load = ref => { fs.rmSync(tmp, {recursive: true, force: true}); fs.mkdirSync(tmp);
  if (ref) execFileSync('sh', ['-c', `git -C "${H.REPO}" archive ${ref} kundali | tar -x -C "${tmp}" --strip-components=1`]);
  else { fs.cpSync(H.APP_DIR, tmp, {recursive: true}); execFileSync('python3', [path.join(__dirname, '../../tools/make_sw.py'), tmp]); } };
(async () => {
  load('db30764');
  const srv = await H.serve(tmp); const b = await H.launch();
  const ctx = await b.newContext({serviceWorkers: 'allow'}); const page = await ctx.newPage();
  await page.addInitScript(() => { try { localStorage.setItem('jyotisha-kundali-lang', 'en'); } catch (_) {} });
  const ready = async () => { await page.waitForFunction(() => !document.getElementById('generate').disabled, null, {timeout: 30000}); await H.showChartView(page); };
  await page.goto(srv.url, {waitUntil: 'networkidle'}); await ready();
  await page.reload({waitUntil: 'networkidle'}); await ready();
  await page.waitForFunction(() => !!navigator.serviceWorker.controller, null, {timeout: 30000});
  await page.evaluate(k => { const key = document.getElementById('cApiKey'), rem = document.getElementById('cApiRemember');
    key.value = k; key.dispatchEvent(new Event('input')); rem.checked = true; rem.dispatchEvent(new Event('change')); key.dispatchEvent(new Event('change')); }, KEY);
  const before = await page.evaluate(k => ({stored: Object.values(localStorage).includes(k), caches: [], remember: !!document.getElementById('cApiRemember')}), KEY);
  before.caches = await page.evaluate(async () => caches.keys());
  check('baseline installed and key stored by the old "remember" option', before.stored && before.remember, JSON.stringify(before.caches));
  load(null);   // deploy the P0 build to the same address
  await page.reload({waitUntil: 'networkidle'}); await ready();
  // The browser checks sw.js on this visit; the new worker installs in the background and takes over.
  const old = before.caches;
  const t0 = Date.now();
  let done = false;
  while (!done && Date.now() - t0 < 60000) {
    const k = await page.evaluate(() => caches.keys());
    done = k.length === 1 && !old.includes(k[0]);
    if (!done) await page.waitForTimeout(500);
  }
  check('upgrade completes in the background on the first visit after deployment', done, `${((Date.now() - t0) / 1000).toFixed(1)} s after the page loaded`);
  await page.reload({waitUntil: 'networkidle'}); await ready();
  const after = await page.evaluate(async k => ({stored: Object.entries(localStorage).filter(([, v]) => v.includes(k)).map(([n]) => n),
    remember: !!document.getElementById('cApiRemember'), consent: !!document.getElementById('cConsent'), field: document.getElementById('cApiKey').value,
    caches: await caches.keys(), version: (document.documentElement.innerHTML.match(/2026\.12\.06-p0/) || [''])[0]}), KEY);
  await page.click('#sample'); await page.waitForTimeout(2000);
  const shown = await page.evaluate(() => (document.getElementById('caseRecord').innerText.match(/\d{4}\.\d{2}\.\d{2}-[\w.-]+/) || [''])[0]);
  check('after upgrade: current version runs', shown === /APP_VERSION = '([^']+)'/.exec(fs.readFileSync(path.join(H.APP_DIR, 'assets/v2/app.js'), 'utf8'))[1], shown);
  check('after upgrade: stored key removed', after.stored.length === 0 && after.field === '', JSON.stringify(after.stored));
  check('after upgrade: remember option gone, consent box present', !after.remember && after.consent, '');
  check('after upgrade: old cache deleted, one cache left', after.caches.length === 1 && !before.caches.includes(after.caches[0]), JSON.stringify(after.caches));
  await b.close(); await srv.close(); fs.rmSync(tmp, {recursive: true, force: true});
  console.log(results.every(Boolean) ? `PASS: ${results.length} of ${results.length}` : 'FAIL');
  process.exit(results.every(Boolean) ? 0 : 1);
})().catch(e => { console.error(e); process.exit(2); });
