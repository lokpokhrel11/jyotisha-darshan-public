#!/usr/bin/env node
// Services page (सेवा): the catalogue opens on a short header, three main services with pictures and one-line rows,
// each with its price and one action. Prices follow the chosen country, the lokta product is shown only where it
// is sold (North America), every visible label is translated, nothing overflows, and a row opens its detail.
// Writes screenshots to a11y-out/seva-*.png. With --b64, also prints small JPEG copies as base64 to the log.
'use strict';
const path = require('path'); const fs = require('fs');
const H = require('../lib/harness.cjs');
const OUT = path.join(__dirname, 'a11y-out'); fs.mkdirSync(OUT, {recursive: true});
const B64 = process.argv.includes('--b64');
const results = []; const check = (id, ok, d) => { results.push(!!ok); console.log(`${ok ? 'PASS' : 'FAIL'} ${id}  ${d ?? ''}`); };
const read = page => page.evaluate(() => {
  const seva = document.getElementById('seva'); const vis = el => !!el && el.getClientRects().length > 0 && getComputedStyle(el).visibility !== 'hidden';
  const rows = [...seva.querySelectorAll('.catalogue .cat-item')].filter(vis).map(li => {
    const cta = li.querySelector('.cat-cta'); const b = cta.getBoundingClientRect();
    return {name: li.querySelector('h4').textContent.trim(), price: li.querySelector('.cat-price').textContent.trim(), ctaH: Math.round(b.height), ctaW: Math.round(b.width), href: cta.getAttribute('href'), order: cta.dataset.orderMail || ''};
  });
  const feats = [...seva.querySelectorAll('.feat-card')].filter(vis).map(c => ({name: c.querySelector('h4').textContent.trim(), price: c.querySelector('.feat-price').textContent.trim(), btnH: Math.round(c.querySelector('.feature-btn').getBoundingClientRect().height)}));
  const walker = document.createTreeWalker(seva, NodeFilter.SHOW_TEXT); const deva = [];
  for (let n; (n = walker.nextNode());) if (/[ऀ-ॿ]/.test(n.nodeValue) && vis(n.parentElement) && !n.parentElement.closest('[data-no-i18n]')) deva.push(n.nodeValue.trim());
  return {rows, feats, deva, sw: document.documentElement.scrollWidth, vw: innerWidth, pro: vis(seva.querySelector('.seva-pro')), how: vis(seva.querySelector('.seva-how'))};
});
async function shot(page, name, full) {
  const file = path.join(OUT, `seva-${name}.png`);
  await page.screenshot({path: file, fullPage: full});
  if (B64) { const buf = await page.screenshot({type: 'jpeg', quality: 62, fullPage: full}); console.log(`=====B64 seva-${name}.jpg\n${buf.toString('base64')}\n=====END`); }
}
(async () => {
  const srv = await H.serve(H.APP_DIR); const b = await H.launch(); const errors = [];
  const runs = [[390, 844, 'ne', 'light', true], [390, 844, 'en', 'dark', false], [768, 1024, 'hi', 'light', false], [1280, 900, 'ne', 'light', true], [1440, 900, 'en', 'light', false]];
  for (const [w, h, lang, theme, full] of runs) {
    const ctx = await b.newContext({viewport: {width: w, height: h}, colorScheme: theme, serviceWorkers: 'block'}); const page = await ctx.newPage();
    page.on('pageerror', e => errors.push(`${w} ${lang}: ${e.message}`));
    await page.goto(srv.url, {waitUntil: 'networkidle'});
    await page.waitForFunction(() => !document.getElementById('generate').disabled, null, {timeout: 30000});
    if (lang !== 'ne') { await page.selectOption('#langSelect', lang); await page.waitForTimeout(200); }
    await page.click('#tabbar [data-tab="seva"]'); await page.waitForTimeout(200);
    await page.click('#seva .prices [data-region="other"]'); await page.waitForTimeout(150);
    const tag = `${w} ${lang} ${theme}`;
    let g = await read(page);
    check(`${tag}: three main services with prices`, g.feats.length === 3 && g.feats.every(f => /\d|[०-९]/.test(f.price) && f.btnH >= 44), JSON.stringify(g.feats));
    check(`${tag}: eight rows, each with a price and one action of 44 px or more`, g.rows.length === 8 && g.rows.every(r => /\d|[०-९]/.test(r.price) && r.ctaH >= 44 && r.ctaW >= 44), JSON.stringify(g.rows.map(r => [r.name, r.price, r.ctaH])));
    check(`${tag}: request buttons open a filled email`, g.rows.filter(r => r.order).every(r => /^mailto:.+\?subject=.+&body=/.test(r.href)), JSON.stringify(g.rows.filter(r => r.order).map(r => r.href.slice(0, 40))));
    check(`${tag}: licence strip and ordering steps shown`, g.pro && g.how, '');
    check(`${tag}: no horizontal overflow`, g.sw <= g.vw, String(g.sw));
    if (lang !== 'ne') check(`${tag}: every visible label translated`, g.deva.length === 0, JSON.stringify(g.deva.slice(0, 6)));
    await page.evaluate(() => window.scrollTo(0, 0));
    await shot(page, `${w}-${lang}-${theme}`, full);
    if (w === 390 && lang === 'ne') {
      const cad = g.feats[0].price;
      await page.click('#seva .prices [data-region="np"]'); await page.waitForTimeout(150); g = await read(page);
      check('Nepal: lokta card hidden, two main services', g.feats.length === 2 && !g.feats.some(f => /लोक्ता/.test(f.name)), JSON.stringify(g.feats.map(f => f.name)));
      check('Nepal: prices change to rupees', g.feats[0].price !== cad && /रु/.test(g.feats[0].price), `${cad} → ${g.feats[0].price}`);
      await page.click('#seva .prices [data-region="in"]'); await page.waitForTimeout(150); g = await read(page);
      check('India: lokta card hidden, prices in rupees', g.feats.length === 2 && /भा\.रु|₹/.test(g.feats[0].price), JSON.stringify(g.feats.map(f => f.price)));
      await page.click('#seva .prices [data-region="other"]'); await page.waitForTimeout(150);
      await page.click('#seva .catalogue a[href="#svcGrid"]'); await page.waitForTimeout(200);
      const d = await page.evaluate(() => { const s = document.getElementById('seva'); return {detail: s.classList.contains('show-detail'), feat: getComputedStyle(s.querySelector('.seva-feature')).display, cat: getComputedStyle(s.querySelector('.catalogue')).display, hash: location.hash}; });
      check('a row name opens its detail and hides the catalogue', d.detail && d.feat === 'none' && d.cat === 'none' && d.hash === '#svcGrid', JSON.stringify(d));
      await page.goBack(); await page.waitForTimeout(200);
      const back = await page.evaluate(() => !document.getElementById('seva').classList.contains('show-detail'));
      check('back returns to the catalogue', back, '');
    }
    await ctx.close();
  }
  check('no page errors', errors.length === 0, errors.join(' | '));
  await b.close(); srv.close?.();
  const failed = results.filter(x => !x).length; console.log(failed ? `FAIL: ${failed} of ${results.length}` : `PASS: ${results.length} of ${results.length}`); process.exit(failed ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
