#!/usr/bin/env node
// SPDX-License-Identifier: AGPL-3.0-or-later
// P0.7: first-visit download size and load time, before and after. The local test server throttles its own
// link (one shared bandwidth, fixed latency per response) and gzips text the way a static host would.
// Figures compare builds under identical conditions; they are not field measurements.
//   node measure.cjs <app folder> [label]
'use strict';
const H = require('../lib/harness.cjs');
const dir = process.argv[2] || H.APP_DIR, label = process.argv[3] || dir;
const PROFILES = {'4 Mbps, 100 ms': {down: 4e6 / 8, up: 1e6 / 8, latency: 100}, '1.6 Mbps, 150 ms (slow 3G-like)': {down: 1.6e6 / 8, up: 0.75e6 / 8, latency: 150}};
(async () => {
  const out = {label, profiles: {}};
  const browser = await H.launch();
  for (const [name, p] of Object.entries(PROFILES)) {
    const srv = await H.serve(dir, {gzip: true, bytesPerSec: p.down, latencyMs: p.latency});
    const ctx = await browser.newContext({serviceWorkers: 'allow'});
    const page = await ctx.newPage();
    const t0 = Date.now();
    await page.goto(srv.url, {waitUntil: 'domcontentloaded'});
    await page.waitForFunction(() => !document.getElementById('generate').disabled, null, {timeout: 600000});
    const ready = {ms: Date.now() - t0, bytes: srv.stats.bytes};
    await page.evaluate(() => navigator.serviceWorker.ready);
    await page.waitForFunction(async () => { const k = await caches.keys(); if (!k.length) return false; const c = await caches.open(k[0]); return (await c.keys()).length >= 40; }, null, {timeout: 600000, polling: 500});
    const offlineReady = {ms: Date.now() - t0, bytes: srv.stats.bytes};
    out.profiles[name] = {readyToCalculate: ready, offlineReady, largest: srv.stats.requests.sort((a, b) => b[1] - a[1]).slice(0, 4)};
    await ctx.close(); await srv.close();
  }
  await browser.close();
  console.log(JSON.stringify(out, null, 1));
})().catch(e => { console.error(e); process.exit(2); });
