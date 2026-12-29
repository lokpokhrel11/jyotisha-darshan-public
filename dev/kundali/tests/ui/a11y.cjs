#!/usr/bin/env node
// SPDX-License-Identifier: AGPL-3.0-or-later
// P0.9: accessibility and basic usability review. Writes a report (a11y-report.json) and screenshots, and fails on
// critical defects: horizontal overflow on phones, form controls without a name, targets under 24 px, missing focus
// indication, body text under 4.5:1 contrast, the Devanagari font not loading, or print output failing.
'use strict';
const fs = require('fs'), path = require('path');
const H = require('../lib/harness.cjs');
const OUT = path.join(__dirname, 'a11y-out'); fs.mkdirSync(OUT, {recursive: true});
const results = [], report = {};
const check = (id, ok, detail, critical = true) => { results.push({id, ok: !!ok, critical, detail}); console.log(`${ok ? 'PASS' : critical ? 'FAIL' : 'NOTE'} ${id}  ${typeof detail === 'string' ? detail : JSON.stringify(detail).slice(0, 220)}`); };

const AUDIT = () => {
  const vis = el => { const r = el.getBoundingClientRect(), cs = getComputedStyle(el); return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && cs.display !== 'none' && !el.closest('[hidden],details:not([open]) > :not(summary)'); };
  const rgb = c => { const m = c.match(/[\d.]+/g).map(Number); return /^color\(srgb/.test(c) ? m.map((v, i) => i < 3 ? v * 255 : v) : m; };
  const lum = c => { const m = rgb(c); const f = v => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(m[0]) + 0.7152 * f(m[1]) + 0.0722 * f(m[2]); };
  const bg = el => { for (let e = el; e; e = e.parentElement) { const c = getComputedStyle(e).backgroundColor; const a = rgb(c); if (a.length && (a.length < 4 || a[3] > 0.5)) return c; } return 'rgb(255,255,255)'; };
  const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  const label = el => el.getAttribute('aria-label') || (el.labels && [...el.labels].map(l => l.innerText).join(' ').trim()) || (el.getAttribute('aria-labelledby') && document.getElementById(el.getAttribute('aria-labelledby'))?.innerText) || el.title || (['BUTTON', 'SUMMARY', 'A'].includes(el.tagName) ? el.innerText.trim() : '');
  const controls = [...document.querySelectorAll('input:not([type=hidden]),select,textarea,button,summary,a[href]')].filter(vis);
  const unnamed = controls.filter(el => !label(el)).map(el => el.outerHTML.slice(0, 100));
  const small = controls.filter(el => !(el.tagName === 'A' && getComputedStyle(el).display === 'inline')).map(el => { const r = el.getBoundingClientRect(); return {el: (el.id || el.name || el.className || el.tagName) + '', w: Math.round(r.width), h: Math.round(r.height)}; });
  const under24 = small.filter(t => t.w < 24 || t.h < 24), under44 = small.filter(t => t.w < 44 || t.h < 44);
  const texts = [...document.querySelectorAll('body *')].filter(el => vis(el) && [...el.childNodes].some(n => n.nodeType === 3 && n.nodeValue.trim()));
  const low = [];
  for (const el of texts) { const cs = getComputedStyle(el); const r = ratio(cs.color, bg(el)); const large = parseFloat(cs.fontSize) >= 24 || (parseFloat(cs.fontSize) >= 18.66 && Number(cs.fontWeight) >= 700); if (r < (large ? 3 : 4.5)) low.push({text: el.innerText.trim().slice(0, 40), ratio: Math.round(r * 100) / 100, color: cs.color, bg: bg(el)}); }
  return {controls: controls.length, unnamed, under24, under44: under44.length, contrastChecked: texts.length, lowContrast: low};
};

(async () => {
  const srv = await H.serve();
  const browser = await H.launch();

  for (const [w, h, lang] of [[320, 720, 'ne'], [360, 800, 'ne'], [390, 844, 'en'], [390, 844, 'hi'], [1280, 900, 'ne']]) {
    const {ctx, page, errors} = await H.openApp(browser, srv.url, lang, {viewport: {width: w, height: h}, deviceScaleFactor: w < 500 ? 2 : 1, hasTouch: w < 500, isMobile: w < 500});
    await page.click('#sample'); await page.waitForTimeout(2500);
    await page.evaluate(() => { for (const d of document.querySelectorAll('details')) d.open = true; });
    const of = await page.evaluate(() => { const sw = document.documentElement.scrollWidth, iw = window.innerWidth; const wide = [...document.querySelectorAll('body *')].filter(e => { const r = e.getBoundingClientRect(); return r.right > iw + 1 && !e.closest('.table') && getComputedStyle(e).position !== 'fixed'; }).slice(0, 5).map(e => (e.id || e.className || e.tagName) + ':' + Math.round(e.getBoundingClientRect().right)); return {sw, iw, wide}; });
    // A phone browser widens its layout viewport to fit content that is too wide, so innerWidth must equal the device width.
    check(`no page-level horizontal overflow ${w}px [${lang}], all sections open`, of.sw <= of.iw && of.iw === w, of);
    const small = await page.evaluate(() => { const c = {}; for (const e of document.querySelectorAll('input:not([type=hidden]):not([type=checkbox]):not([type=radio]),select,textarea')) { const r = e.getBoundingClientRect(); if (r.width && parseFloat(getComputedStyle(e).fontSize) < 16) c[e.id || e.name || e.className] = getComputedStyle(e).fontSize; } return c; });
    if (w < 500) check(`form text at least 16 px on phones (no iPhone zoom on focus) ${w}px [${lang}]`, Object.keys(small).length === 0, Object.keys(small).length ? small : 'all fields');
    if (w === 360 || w === 1280) {
      const a = await page.evaluate(AUDIT);
      report[`${w}-${lang}`] = a;
      check(`form controls have accessible names ${w}px`, a.unnamed.length === 0, a.unnamed.length ? a.unnamed : `${a.controls} controls`);
      check(`targets at least 24 px (WCAG 2.5.8) ${w}px`, a.under24.length === 0, a.under24.length ? a.under24.slice(0, 6) : 'all');
      check(`targets under 44 px (recommended size) ${w}px`, true, `${a.under44} of ${a.controls}`, false);
      check(`text contrast at least 4.5:1 (3:1 large) ${w}px light theme`, a.lowContrast.length === 0, a.lowContrast.length ? a.lowContrast.slice(0, 5) : `${a.contrastChecked} text elements`);
    }
    await page.screenshot({path: path.join(OUT, `results-${w}-${lang}.png`), fullPage: w < 500 ? false : false});
    check(`no page errors ${w}px [${lang}]`, errors.length === 0, errors.join(' | ') || 'none');
    await ctx.close();
  }

  // Dark theme contrast.
  {
    const {ctx, page} = await H.openApp(browser, srv.url, 'ne', {viewport: {width: 1280, height: 900}, colorScheme: 'dark'});
    await page.evaluate(() => { document.documentElement.dataset.theme = 'dark'; });
    await page.click('#sample'); await page.waitForTimeout(2500);
    await page.evaluate(() => { for (const d of document.querySelectorAll('details')) d.open = true; });
    const a = await page.evaluate(AUDIT); report['1280-ne-dark'] = a;
    check('text contrast at least 4.5:1 dark theme', a.lowContrast.length === 0, a.lowContrast.length ? a.lowContrast.slice(0, 5) : `${a.contrastChecked} text elements`);
    await page.screenshot({path: path.join(OUT, 'results-1280-ne-dark.png')});
    await ctx.close();
  }

  // Keyboard: every focus stop shows a visible indicator, and the form can be completed and submitted by keyboard.
  {
    const {ctx, page} = await H.openApp(browser, srv.url, 'ne', {viewport: {width: 1280, height: 900}});
    const stops = [];
    for (let i = 0; i < 60; i++) {
      await page.keyboard.press('Tab');
      stops.push(await page.evaluate(() => { const e = document.activeElement; if (!e || e === document.body) return null; const cs = getComputedStyle(e); const ring = (cs.outlineStyle !== 'none' && parseFloat(cs.outlineWidth) > 0) || (cs.boxShadow && cs.boxShadow !== 'none'); return {id: e.id || e.name || e.className || e.tagName, ring}; }));
    }
    const seen = stops.filter(Boolean), noRing = seen.filter(s => !s.ring);
    report.keyboard = {stops: seen.length, noRing};
    check('keyboard: focus moves through the page', seen.length > 20, `${seen.length} stops`);
    check('keyboard: every focus stop shows a focus indicator', noRing.length === 0, noRing.length ? [...new Set(noRing.map(s => s.id))].slice(0, 8) : 'all');
    const reached = await page.evaluate(() => !!document.getElementById('generate'));
    await page.focus('#generate'); await page.keyboard.press('Enter'); await page.waitForTimeout(1500);
    check('keyboard: Enter on the generate button submits the form', await page.evaluate(() => document.getElementById('error').textContent.length > 0 || !document.getElementById('results').hidden), 'shows validation or a chart');
    await ctx.close();
  }

  // Devanagari font and print output.
  {
    const {ctx, page} = await H.openApp(browser, srv.url, 'ne', {viewport: {width: 1280, height: 900}});
    await page.click('#sample'); await page.waitForTimeout(2500);
    const fontOk = await page.evaluate(async () => { await document.fonts.ready; return ['Noto Sans Devanagari', 'Noto Serif Devanagari'].map(f => [f, document.fonts.check(`16px "${f}"`, 'क्षत्रज्ञ')]); });
    check('Devanagari fonts load from the app (no system fallback needed)', fontOk.every(x => x[1]), fontOk);
    const used = await page.evaluate(() => [...document.fonts].filter(f => f.status === 'loaded').map(f => f.family + ' ' + f.weight));
    check('Devanagari faces actually used on the page', used.some(f => /Devanagari/.test(f)), used.filter(f => /Devanagari/.test(f)));
    await page.emulateMedia({media: 'print'});
    const pdf = await page.pdf({path: path.join(OUT, 'print-sample-ne.pdf'), format: 'A4', printBackground: true});
    const pages = (pdf.toString('latin1').match(/\/Type\s*\/Page[^s]/g) || []).length;
    report.print = {bytes: pdf.length, pages};
    check('print: A4 PDF produced', pdf.length > 10000 && pages > 0, `${pages} pages, ${Math.round(pdf.length / 1024)} KB`);
    const hiddenInPrint = await page.evaluate(() => ['#chartForm', '#check', 'header', '#updateNote'].map(s => { const e = document.querySelector(s); return [s, e ? getComputedStyle(e).display : 'absent']; }));
    check('print: input form and tools are not printed', hiddenInPrint.every(([, d]) => d === 'none' || d === 'absent'), hiddenInPrint, false);
    await ctx.close();
  }

  await browser.close(); await srv.close();
  fs.writeFileSync(path.join(OUT, 'a11y-report.json'), JSON.stringify({results, report}, null, 1));
  const fails = results.filter(r => !r.ok && r.critical).length;
  console.log(fails ? `FAIL: ${fails} critical of ${results.length}` : `PASS: no critical failures (${results.length} checks)`);
  process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
