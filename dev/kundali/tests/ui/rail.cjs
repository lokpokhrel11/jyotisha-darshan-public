#!/usr/bin/env node
// SPDX-License-Identifier: AGPL-3.0-or-later
// Desktop left rail: at 1024 px and up the five destinations sit in a column on the left, under the header, and
// nothing in the page is hidden behind it. Narrower screens keep the bar under the header (tablet) or at the
// bottom (phone). Writes screenshots to a11y-out/rail-*.png.
'use strict';
const path = require('path'); const fs = require('fs');
const H = require('../lib/harness.cjs');
const OUT = path.join(__dirname, 'a11y-out'); fs.mkdirSync(OUT, {recursive: true});
const results = []; const check = (id, ok, d) => { results.push(!!ok); console.log(`${ok ? 'PASS' : 'FAIL'} ${id}  ${d ?? ''}`); };
const geo = page => page.evaluate(() => {
  const r = el => { const b = el.getBoundingClientRect(); return {l: Math.round(b.left), r: Math.round(b.right), t: Math.round(b.top), b: Math.round(b.bottom), w: Math.round(b.width), h: Math.round(b.height)}; };
  const bar = document.getElementById('tabbar'); const nav = document.getElementById('sectionNav');
  const panel = [...document.querySelectorAll('[data-tab-panel]')].find(p => !p.hidden);
  return {vw: innerWidth, vh: innerHeight, sw: document.documentElement.scrollWidth, pos: getComputedStyle(bar).position, dir: getComputedStyle(bar).flexDirection,
    bar: r(bar), header: r(document.querySelector('header')), main: r(document.querySelector('main')), panel: panel ? r(panel) : null,
    footer: r(document.querySelector('.app-footer')), nav: nav && !nav.hidden && getComputedStyle(nav).display !== 'none' ? r(nav) : null,
    tabs: [...bar.querySelectorAll('[data-tab]')].map(t => r(t))};
});
(async () => {
  const srv = await H.serve(H.APP_DIR); const b = await H.launch();
  const errors = [];
  for (const [w, h, lang, theme] of [[1440, 900, 'ne', 'light'], [1440, 900, 'en', 'dark'], [1280, 800, 'hi', 'light'], [1024, 768, 'ne', 'light']]) {
    const ctx = await b.newContext({viewport: {width: w, height: h}, colorScheme: theme, serviceWorkers: 'block'}); const page = await ctx.newPage();
    page.on('pageerror', e => errors.push(`${w} ${lang}: ${e.message}`));
    await page.goto(srv.url, {waitUntil: 'networkidle'});
    await page.waitForFunction(() => !document.getElementById('generate').disabled, null, {timeout: 30000});
    if (lang !== 'ne') { await page.selectOption('#langSelect', lang); await page.waitForTimeout(200); }
    const tag = `${w} ${lang} ${theme}`;
    let g = await geo(page);
    check(`${tag}: bar is a column on the left`, g.pos === 'fixed' && g.dir === 'column' && g.bar.l === 0 && g.bar.w >= 180 && g.bar.w <= 240, JSON.stringify({pos: g.pos, dir: g.dir, bar: g.bar}));
    check(`${tag}: rail starts under the header and reaches the bottom`, Math.abs(g.bar.t - g.header.b) <= 1 && g.bar.b >= g.vh - 1, JSON.stringify({bar: g.bar, header: g.header}));
    check(`${tag}: header spans the full width`, g.header.l === 0 && g.header.w >= g.vw - 1, JSON.stringify(g.header));
    check(`${tag}: five items stacked, each 44 px or taller`, g.tabs.length === 5 && g.tabs.every((t, i) => t.h >= 44 && (i === 0 || t.t > g.tabs[i - 1].t)), JSON.stringify(g.tabs.map(t => t.h)));
    check(`${tag}: no horizontal overflow`, g.sw <= g.vw, String(g.sw));
    await page.screenshot({path: path.join(OUT, `rail-home-${w}-${lang}-${theme}.png`)});
    for (const t of ['kundali', 'seva', 'learn', 'more', 'home']) {
      await page.click(`#tabbar [data-tab="${t}"]`); await page.waitForTimeout(150);
      g = await geo(page); const on = await page.evaluate(() => document.body.dataset.tab);
      check(`${tag}: ${t} opens and its view clears the rail`, on === t && g.panel && g.panel.l >= g.bar.r && g.footer.l >= g.bar.r && g.sw <= g.vw, JSON.stringify({on, panel: g.panel, bar: g.bar.r, sw: g.sw}));
    }
    await page.click('#tabbar [data-tab="kundali"]'); await page.click('#sample');
    await page.waitForFunction(() => !document.getElementById('results').hidden, null, {timeout: 30000}); await page.waitForTimeout(300);
    g = await geo(page);
    check(`${tag}: chart section bar sits right of the rail, under the header`, g.nav && g.nav.l >= g.bar.r && Math.abs(g.nav.t - g.header.b) <= 1, JSON.stringify({nav: g.nav, bar: g.bar.r, header: g.header.b}));
    check(`${tag}: finished chart has no horizontal overflow`, g.sw <= g.vw, String(g.sw));
    await page.screenshot({path: path.join(OUT, `rail-results-${w}-${lang}-${theme}.png`)});
    await ctx.close();
  }
  for (const [w, h, want] of [[1023, 768, 'sticky'], [768, 1024, 'sticky'], [390, 844, 'fixed']]) {
    const ctx = await b.newContext({viewport: {width: w, height: h}, serviceWorkers: 'block'}); const page = await ctx.newPage();
    await page.goto(srv.url, {waitUntil: 'networkidle'});
    const g = await geo(page);
    const ok = g.dir === 'row' && g.pos === want && (want === 'fixed' ? g.bar.b >= g.vh - 1 && g.bar.w >= g.vw - 1 : g.bar.w >= g.vw - 1);
    check(`${w}: no rail, ${want === 'fixed' ? 'bottom bar' : 'bar under the header'} as before`, ok, JSON.stringify({pos: g.pos, dir: g.dir, bar: g.bar}));
    if (w === 1023) await page.screenshot({path: path.join(OUT, 'rail-none-1023-ne.png')});
    await ctx.close();
  }
  check('no page errors', errors.length === 0, errors.join(' | '));
  await b.close(); srv.close?.();
  const failed = results.filter(x => !x).length; console.log(failed ? `FAIL: ${failed} of ${results.length}` : `PASS: ${results.length} of ${results.length}`); process.exit(failed ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
