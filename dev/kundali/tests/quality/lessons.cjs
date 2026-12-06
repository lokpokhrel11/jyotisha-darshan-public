#!/usr/bin/env node
// Stage 1: lesson examples open from a link (?example=<id>) with an invented birth, and the results list
// links to the course lessons in the user's language. Each linked lesson anchor exists in the course site
// when a checkout of it is given (COURSE_DIR), and opens visibly.
'use strict';
const fs = require('fs'), path = require('path');
const H = require('../lib/harness.cjs');
const fails = [], need = (ok, what) => { if (!ok) fails.push(what); };
const COURSE = process.env.COURSE_DIR;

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
    need(r.links.length === 11 && r.links.every(h => h.startsWith('https://lokpokhrel11.github.io/jyotisha-darshan/' + (lang === 'en' ? 'en/' : '') + 'index.html?chapter=')), `${id}: 11 lesson links in ${lang}`);
    need(!errors.length, `${id}: no script errors (${errors[0] || ''})`);
    // The user's own entry ends the example banner.
    await page.fill('input[name="place"]', 'Biratnagar');
    need(await page.evaluate(() => document.getElementById('lessonBanner').hidden), `${id}: banner hidden after the user edits the form`);
    if (COURSE && id === 'lagna') {
      const csrv = await H.serve(path.resolve(COURSE));
      for (const href of r.links) {
        const u = new URL(href), local = csrv.url + u.pathname.replace('/jyotisha-darshan/', '') + u.search + u.hash;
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
  console.log(fails.length ? `FAIL: ${fails.length}` : 'PASS: lesson examples and related-lesson links' + (COURSE ? ' (course anchors checked)' : ''));
  process.exit(fails.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
