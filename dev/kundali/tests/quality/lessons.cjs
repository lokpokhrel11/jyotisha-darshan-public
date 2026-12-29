#!/usr/bin/env node
// SPDX-License-Identifier: AGPL-3.0-or-later
// Stage 1: lesson examples open from a link (?example=<id>) with an invented birth, and the results list
// links to the free lessons on the public Jyotisha Darshan site in the user's language (chapters 1 and 2,
// plus the study plan). Each linked lesson anchor exists on that site (this repository) and opens visibly.
'use strict';
const fs = require('fs'), path = require('path');
const H = require('../lib/harness.cjs');
const fails = [], need = (ok, what) => { if (!ok) fails.push(what); };
// The free lessons live in this repository (the public site); COURSE_DIR is no longer needed.
const SITE_ROOT = path.resolve(__dirname, '..', '..', '..', '..');
const BASE = 'https://lokpokhrel11.github.io/jyotisha-darshan-public/';

(async () => {
  const srv = await H.serve(), browser = await H.launch();
  for (const [id, lang, expect] of [['lagna', 'ne', /लग्न र भाव/], ['istakala', 'en', /iṣṭakāla/], ['dasha', 'en', /daśā balance/]]) {
    const ctx = await browser.newContext({serviceWorkers: 'block'}); const page = await ctx.newPage(); const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.goto(srv.url + `?example=${id}&lang=${lang}`, {waitUntil: 'networkidle'});
    await page.waitForFunction(() => !document.getElementById('lessonBanner').hidden, null, {timeout: 30000}).catch(() => {});
    const r = await page.evaluate(() => ({banner: document.getElementById('lessonBanner').innerText, results: !document.getElementById('results').hidden,
      links: [...document.querySelectorAll('#lessonLinks a')].map(a => a.href), record: document.getElementById('caseRecord').innerText}));
    need(r.results, `${id}: chart drawn`);
    need(expect.test(r.banner) && /invented|काल्पनिक/.test(r.banner), `${id}: banner names the lesson and says the birth is invented («${r.banner.slice(0, 80)}»)`);
    const prefix = BASE + (lang === 'en' ? 'en/' : '');
    need(r.links.length >= 3 && r.links.every(h => h.startsWith(prefix)) && r.links.some(h => h.startsWith(prefix + 'index.html?chapter=')),
      `${id}: lesson links to the free lessons in ${lang} (${r.links.length}: ${r.links[0] || 'none'})`);
    need(!errors.length, `${id}: no script errors (${errors[0] || ''})`);
    // The user's own entry ends the example banner.
    await page.fill('input[name="place"]', 'Biratnagar');
    need(await page.evaluate(() => document.getElementById('lessonBanner').hidden), `${id}: banner hidden after the user edits the form`);
    if (id === 'lagna' || id === 'istakala') {
      const csrv = await H.serve(SITE_ROOT);
      for (const href of r.links.filter(h => new URL(h).hash)) {
        const u = new URL(href), local = csrv.url + u.pathname.replace('/jyotisha-darshan-public/', '') + u.search + u.hash;
        const p2 = await ctx.newPage(); await ctx.route(x => !x.href.startsWith(csrv.url) && !x.href.startsWith(srv.url), x => x.abort());
        await p2.goto(local, {waitUntil: 'load'}); await p2.waitForTimeout(500);
        const vis = await p2.evaluate(a => { const e = document.getElementById(a); return !!e && !!e.offsetParent && e.getBoundingClientRect().height > 0; }, u.hash.slice(1));
        need(vis, `course lesson ${u.search}${u.hash} opens visibly`);
        await p2.close();
      }
      await csrv.close();
    }
    await ctx.close();
  }
  await browser.close(); await srv.close();
  fails.forEach(f => console.log('FAIL ' + f));
  console.log(fails.length ? `FAIL: ${fails.length}` : 'PASS: lesson examples and links to the free lessons (anchors checked)');
  process.exit(fails.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
