#!/usr/bin/env node
// SPDX-License-Identifier: AGPL-3.0-or-later
// P0.6: update, cache invalidation, rollback and offline behaviour of the installed app (service worker allowed).
// Works on a temporary copy of kundali/, so the repository is not touched.
'use strict';
const fs = require('fs'), os = require('os'), path = require('path'), {execFileSync} = require('child_process');
const H = require('../lib/harness.cjs');
const results = [];
const check = (id, ok, detail) => { results.push({id, ok: !!ok, detail}); console.log(`${ok ? 'PASS' : 'FAIL'} ${id}  ${detail ?? ''}`); };
const MAKE_SW = path.join(__dirname, '../../tools/make_sw.py');

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'kundali-update-'));
fs.cpSync(H.APP_DIR, tmp, {recursive: true});
const appJs = path.join(tmp, 'assets/v2/app.js');
const original = fs.readFileSync(appJs, 'utf8');
const setVersion = v => { fs.writeFileSync(appJs, original.replace(/const APP_VERSION = '[^']+';/, `const APP_VERSION = '${v}';`)); execFileSync('python3', [MAKE_SW, tmp]); };
const cacheName = () => fs.readFileSync(path.join(tmp, 'sw.js'), 'utf8').match(/const CACHE = '([^']+)'/)[1];

(async () => {
  setVersion('2099.01.01-before');
  const v1Cache = cacheName();
  const srv = await H.serve(tmp);
  const browser = await H.launch();
  const ctx = await browser.newContext({serviceWorkers: 'allow', viewport: {width: 1280, height: 900}});
  const page = await ctx.newPage();
  const errors = []; page.on('pageerror', e => errors.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem('jyotisha-kundali-lang', 'en'); } catch (_) {} });
  const ready = async () => { await page.waitForFunction(() => !document.getElementById('generate').disabled, null, {timeout: 30000}); await H.showChartView(page); };
  const shownVersion = async () => {
    await page.click('#sample'); await page.waitForTimeout(2000);
    return page.evaluate(() => (document.getElementById('caseRecord').innerText.match(/\d{4}\.\d{2}\.\d{2}-[\w.-]+/) || [''])[0]);
  };
  const controlled = () => page.waitForFunction(() => !!navigator.serviceWorker.controller, null, {timeout: 30000});
  const caches_ = () => page.evaluate(async () => (await caches.keys()).filter(k => k.startsWith('kundali-')));

  await page.goto(srv.url, {waitUntil: 'networkidle'}); await ready();
  await page.reload({waitUntil: 'networkidle'}); await ready(); await controlled();
  check('installed: page controlled by the service worker', true, v1Cache);
  check('installed: first version shown', (await shownVersion()) === '2099.01.01-before', '');

  // Offline after installation: the app opens and calculates from the cache.
  await ctx.setOffline(true);
  await page.reload({waitUntil: 'load'}); await ready();
  const offlineVersion = await shownVersion();
  check('offline: app opens and calculates (practice chart)', offlineVersion === '2099.01.01-before', offlineVersion);
  await H.fillForm(page, {calendar: 'ad', date: '1990-05-05', time: '10:00:00', place: 'Test place', zone: 'Asia/Kathmandu', lat: '27.7172', lon: '85.324'});
  await H.generate(page);
  const offAuto = await page.evaluate(() => ({err: document.getElementById('error').textContent, ok: !document.getElementById('results').hidden && /Lagna/.test(document.getElementById('metrics').innerText)}));
  check('offline: automatic chart with coordinates and time zone entered', offAuto.ok && !offAuto.err, offAuto.err || 'ok');
  // P0.7: the birthplace list is not downloaded at install; offline before first use gives a clear message;
  // after one online use it works offline.
  const hasList = () => page.evaluate(async () => { for (const k of await caches.keys()) { const c = await caches.open(k); for (const r of await c.keys()) if (r.url.endsWith('birthplaces.json')) return true; } return false; });
  check('birthplace list not precached at install', !(await hasList()), '');
  await H.fillForm(page, {calendar: 'ad', date: '1990-05-05', time: '10:00:00', place: 'Ghorahi'});
  await H.generate(page);
  const offMsg = await page.evaluate(() => document.getElementById('error').textContent);
  check('offline before first use: clear message about the birthplace list', /no internet connection/.test(offMsg), offMsg.slice(0, 90));
  await ctx.setOffline(false);
  await H.fillForm(page, {calendar: 'ad', date: '1990-05-05', time: '10:00:00', place: 'Ghorahi'});
  await H.generate(page);
  const onOk = await page.evaluate(() => !document.getElementById('error').textContent && /Ghorahi/.test(document.getElementById('recordLine').innerText));
  await page.waitForTimeout(1500);
  check('online: birthplace found and list cached on first use', onOk && await hasList(), '');
  await ctx.setOffline(true);
  await page.reload({waitUntil: 'load'}); await ready();
  await H.fillForm(page, {calendar: 'ad', date: '1991-06-06', time: '11:00:00', place: 'Ghorahi'});
  await H.generate(page);
  const offOk = await page.evaluate(() => ({e: document.getElementById('error').textContent, r: document.getElementById('recordLine').innerText}));
  check('offline after first use: birthplace search works', !offOk.e && /Ghorahi/.test(offOk.r), offOk.e || offOk.r);
  await ctx.setOffline(false);

  // Publish a new version: the next visit installs it, the page offers a reload, the reload shows it, old caches go.
  setVersion('2099.01.02-after');
  const v2Cache = cacheName();
  check('new build gets a new cache name', v2Cache !== v1Cache, `${v1Cache} -> ${v2Cache}`);
  await page.reload({waitUntil: 'networkidle'}); await ready();
  await page.waitForFunction(() => !document.getElementById('updateNote').hidden, null, {timeout: 30000}).catch(() => {});
  check('update: page offers a reload when the new version takes over', await page.evaluate(() => !document.getElementById('updateNote').hidden), '');
  await page.click('#updateReload').catch(() => {}); await page.waitForLoadState('networkidle'); await ready();
  check('update: reload shows the new version', (await shownVersion()) === '2099.01.02-after', '');
  const afterKeys = await caches_();
  check('cache invalidation: only the new cache remains', afterKeys.length === 1 && afterKeys[0] === v2Cache, afterKeys.join(', '));

  // Roll back to the earlier build: clients move back the same way.
  setVersion('2099.01.01-before');
  await page.reload({waitUntil: 'networkidle'}); await ready();
  await page.waitForTimeout(1500);
  await page.reload({waitUntil: 'networkidle'}); await ready();
  check('rollback: earlier version served again', (await shownVersion()) === '2099.01.01-before', '');
  const rbKeys = await caches_();
  check('rollback: only the rolled-back cache remains', rbKeys.length === 1 && rbKeys[0] === v1Cache, rbKeys.join(', '));
  check('no page errors (update)', errors.length === 0, errors.join(' | '));

  await browser.close(); await srv.close();
  fs.rmSync(tmp, {recursive: true, force: true});
  fs.writeFileSync(__dirname + '/last-update-run.json', JSON.stringify(results, null, 1));
  const fails = results.filter(r => !r.ok).length;
  console.log(fails ? `FAIL: ${fails} of ${results.length}` : `PASS: ${results.length} of ${results.length}`);
  process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
