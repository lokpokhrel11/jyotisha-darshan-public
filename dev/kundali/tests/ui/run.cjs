#!/usr/bin/env node
// Interface checks: input controls, credits, languages, layout width, and the security and privacy rules from P0.
'use strict';
const fs = require('fs');
const H = require('../lib/harness.cjs');
const results = [];
const check = (id, ok, detail) => { results.push({id, ok: !!ok, detail}); console.log(`${ok ? 'PASS' : 'FAIL'} ${id}  ${detail ?? ''}`); };
const only = (process.argv.find(a => a.startsWith('--only=')) || '').slice(7).split(',').filter(Boolean);
const want = g => !only.length || only.includes(g);

(async () => {
  const srv = await H.serve();
  const browser = await H.launch();

  if (want('inputs')) {
    const {ctx, page, errors} = await H.openApp(browser, srv.url, 'ne');
    const tl = page.locator('input[name=time]').locator('xpath=..');
    await tl.locator('.tp-h').selectOption('2'); await tl.locator('.tp-m').selectOption('20'); await tl.locator('.tp-s').selectOption('15'); await tl.locator('.tp-p').selectOption('pm');
    const v1 = await page.evaluate(() => document.getElementById('chartForm').elements.time.value);
    await tl.locator('.tp-p').selectOption('am'); await tl.locator('.tp-h').selectOption('12');
    const v2 = await page.evaluate(() => document.getElementById('chartForm').elements.time.value);
    check('time-picker 12h to 24h', v1 === '14:20:15' && v2 === '00:20:15', `${v1}, ${v2}`);
    await page.evaluate(() => { document.getElementById('chartForm').elements.time.value = '23:05:09'; });
    const shown = await tl.locator('.tp-row').evaluate(r => [...r.querySelectorAll('select')].map(s => s.value).join(' '));
    check('time-picker value to selects', shown === '11 05 09 pm', shown);
    await page.click('#sample'); await page.waitForTimeout(2500);
    check('sample chart renders', await page.evaluate(() => !document.getElementById('results').hidden), '');
    check('no page errors (inputs)', errors.length === 0, errors.join(' | '));
    await ctx.close();
  }

  if (want('credits')) {
    for (const [lang, re] of [['ne', /प्रस्तोता: लोक पोख्रेल/], ['en', /developed by Lok Pokhrel/], ['hi', /लोक पोख्रेल/]]) {
      const {ctx, page} = await H.openApp(browser, srv.url, lang);
      await page.click('#sample'); await page.waitForTimeout(2500);
      const calc = await page.evaluate(() => [...document.querySelectorAll('#caseRecord dd')].map(d => d.innerText).join(' | '));
      check(`credit line [${lang}]`, re.test(calc), calc.slice(0, 120));
      await ctx.close();
    }
  }

  if (want('layout')) {
    for (const lang of ['ne', 'en']) {
      const {ctx, page} = await H.openApp(browser, srv.url, lang, {viewport: {width: 360, height: 800}});
      await page.click('#sample'); await page.waitForTimeout(2500);
      const w = await page.evaluate(() => ({sw: document.documentElement.scrollWidth, iw: window.innerWidth}));
      check(`no horizontal overflow at 360px [${lang}]`, w.sw <= w.iw, `scrollWidth ${w.sw}, viewport ${w.iw}`);
      await ctx.close();
    }
  }

  if (want('range')) {
    // P0.5: the tested-range caution appears on screen, in the audit, the case record, the print summary and the saved file.
    for (const [date, expectCaution] of [['1850-06-01', true], ['2200-06-01', true], ['1950-06-01', false], ['2080-12-31', false]]) {
      const {ctx, page} = await H.openApp(browser, srv.url, 'en');
      await H.fillForm(page, {calendar: 'ad', date, time: '12:00:00', place: 'Kathmandu', zone: 'Asia/Kathmandu', lat: '27.7172', lon: '85.324'});
      await H.generate(page);
      const v = await page.evaluate(() => ({note: document.getElementById('rangeNote').hidden ? '' : document.getElementById('rangeNote').textContent, status: document.getElementById('calculationStatus').textContent, audit: document.getElementById('audit').innerText,
        record: document.getElementById('caseRecord').innerText, print: document.getElementById('printSummary').innerText}));
      const dl = page.waitForEvent('download', {timeout: 5000}).catch(() => null);
      await page.click('#save').catch(() => {});
      const f = await dl; const saved = f ? JSON.parse(fs.readFileSync(await f.path(), 'utf8')) : null;
      const has = t => /outside the tested range/.test(t);
      // note under the result heading and status line, audit, case record, print summary, then the saved file's testedRange field
      const all = [has(v.note) && has(v.status), has(v.audit), has(v.record), has(v.print), !!(saved && saved.testedRange && saved.testedRange.inside === !expectCaution && (!!saved.testedRange.note === expectCaution))];
      check(`tested-range caution ${date} ${expectCaution ? 'shown' : 'absent'} everywhere`, all.slice(0, 4).every(x => x === expectCaution) && all[4], JSON.stringify(all));
      await ctx.close();
    }
  }

  if (want('security')) {
    // No AI and no outside service: the photo reading is gone, and a whole visit contacts only the app's own site.
    {
      const {ctx, page, errors} = await H.openApp(browser, srv.url, 'en');
      const own = new URL(srv.url).origin, outside = [];
      page.on('request', r => { const u = r.url(); if (/^(https?|wss?):/i.test(u) && new URL(u).origin !== own) outside.push(u); });
      await page.reload({waitUntil: 'networkidle'});
      const left = await page.evaluate(() => ['cPhoto', 'cApiKey', 'cConsent', 'cPhotoRead'].filter(id => document.getElementById(id)));
      check('photo reading and API key fields are gone', left.length === 0, left.join(', ') || 'none');
      const csp = await page.evaluate(() => document.querySelector('meta[http-equiv="Content-Security-Policy"]').content);
      check('security policy allows connections only to the app itself', /connect-src 'self';/.test(csp), (csp.match(/connect-src[^;]*/) || [''])[0]);
      await H.fillForm(page, {calendar: 'ad', date: '1977-03-09', time: '04:31:17', place: 'Pokhara', zone: 'Asia/Kathmandu', lat: '28.2096', lon: '83.9856'});
      await H.generate(page);
      await page.evaluate(() => { const f = document.getElementById('checkForm'); f.elements.cPada.value = '1'; f.elements.cIshta.value = '1/13/15'; document.getElementById('checkRun').click(); });
      await page.waitForTimeout(3000);
      check('typed-in chinā check still gives a result', await page.evaluate(() => { const r = document.getElementById('checkOut'); return !!r && !r.hidden && r.textContent.trim().length > 50; }), '');
      check('no request leaves the app during a full visit', outside.length === 0, outside.join(' | ') || 'none');
      check('no page errors (no-AI visit)', errors.length === 0, errors.join(' | '));
      await ctx.close();
    }

    // No birth information is kept in browser storage.
    {
      const {ctx, page} = await H.openApp(browser, srv.url, 'en');
      await H.fillForm(page, {calendar: 'ad', date: '1977-03-09', time: '04:31:17', place: 'Pokhara', zone: 'Asia/Kathmandu', lat: '28.2096', lon: '83.9856'});
      await H.generate(page);
      await page.click('#checkRun').catch(() => {}); await page.waitForTimeout(1500);
      const store = await page.evaluate(async () => {
        const caches_ = 'caches' in window ? await caches.keys() : [];
        let idb = []; try { idb = await indexedDB.databases(); } catch (_) {}
        return {ls: Object.entries(localStorage), ss: Object.entries(sessionStorage), caches: caches_, idb, cookie: document.cookie};
      });
      const text = JSON.stringify(store);
      check('no birth details in browser storage', !/1977|04:31|Pokhara/.test(text), JSON.stringify(store.ls.map(([k]) => k)));
      check('no IndexedDB, cookies or app caches with service worker blocked', !store.idb.length && !store.cookie && !store.caches.length, text.slice(0, 120));
      await ctx.close();
    }

    // A key saved by an older version is removed on first load.
    const KEY = 'sk-ant-test-0000000000000000000000000000';
    const c2 = await browser.newContext({serviceWorkers: 'block'}); const p2 = await c2.newPage();
    await p2.addInitScript(k => { if (!sessionStorage.getItem('__seeded')) { sessionStorage.setItem('__seeded', '1'); for (const n of ['jyotisha-kundali-anthropic-key']) localStorage.setItem(n, k); } }, KEY);
    await p2.goto(srv.url, {waitUntil: 'networkidle'}); await p2.waitForTimeout(500);
    const left = await p2.evaluate(k => Object.entries(localStorage).filter(([, v]) => v.includes(k)).map(([n]) => n), KEY);
    check('legacy stored key removed on load', left.length === 0, left.join(', ') || 'none left');
    await c2.close();
  }

  await browser.close(); await srv.close();
  fs.writeFileSync(__dirname + '/last-run.json', JSON.stringify(results, null, 1));
  const fails = results.filter(r => !r.ok).length;
  console.log(fails ? `FAIL: ${fails} of ${results.length}` : `PASS: ${results.length} of ${results.length}`);
  process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
