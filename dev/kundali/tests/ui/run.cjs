#!/usr/bin/env node
// SPDX-License-Identifier: AGPL-3.0-or-later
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
    // Key must never reach persistent browser storage, the case record, the export, or the console.
    const KEY = 'sk-ant-test-0000000000000000000000000000';
    const {ctx, page, errors} = await H.openApp(browser, srv.url, 'en');
    const consoleLines = []; page.on('console', m => consoleLines.push(m.text()));
    const hasKeyUi = await page.locator('#cApiKey').count();
    if (hasKeyUi) {
      // Enter the key the way a person does (type, tick "remember" if offered, leave the field).
      await page.evaluate(k => {
        const key = document.getElementById('cApiKey'), rem = document.getElementById('cApiRemember');
        key.value = k; key.dispatchEvent(new Event('input', {bubbles: true}));
        if (rem && !rem.disabled) { rem.checked = true; rem.dispatchEvent(new Event('change', {bubbles: true})); }
        key.dispatchEvent(new Event('change', {bubbles: true})); key.dispatchEvent(new Event('blur'));
      }, KEY);
      check('key usable during the visit', await page.evaluate(() => document.getElementById('cApiKey').value.length > 0), '');
    }
    await page.click('#sample'); await page.waitForTimeout(2000);
    const dump = async () => page.evaluate(async () => {
      const ls = JSON.stringify({...localStorage}), ss = JSON.stringify({...sessionStorage});
      let idb = '';
      try { const dbs = await indexedDB.databases(); idb = JSON.stringify(dbs); } catch (_) {}
      return {ls, ss, idb, cookie: document.cookie, record: document.getElementById('caseRecord').innerText};
    });
    let d = await dump();
    check('key not in localStorage', !d.ls.includes(KEY), '');
    check('key not in sessionStorage', !d.ss.includes(KEY), '');
    check('key not in cookies', !d.cookie.includes(KEY), '');
    check('key not in case record', !d.record.includes(KEY), '');
    const dl = page.waitForEvent('download', {timeout: 5000}).catch(() => null);
    await page.click('#save').catch(() => {});
    const file = await dl; let exported = '';
    if (file) { const p = await file.path(); exported = p ? fs.readFileSync(p, 'utf8') : ''; }
    check('key not in exported case file', file && !exported.includes(KEY), file ? `${exported.length} bytes` : 'no download');
    await page.reload({waitUntil: 'networkidle'});
    d = await dump();
    const keyField = await page.evaluate(() => document.getElementById('cApiKey')?.value || '');
    check('key gone after reload', !d.ls.includes(KEY) && !d.ss.includes(KEY) && keyField !== KEY, `field "${keyField.slice(0, 8)}"`);
    check('key not in console output', !consoleLines.join('\n').includes(KEY), `${consoleLines.length} lines`);
    check('no page errors (security)', errors.length === 0, errors.join(' | '));
    await ctx.close();

    // Explicit consent before transmission, and only the photo and the reading instructions are sent.
    {
      const {ctx, page, errors} = await H.openApp(browser, srv.url, 'en');
      const sent = [];
      await page.route('https://api.anthropic.com/**', async route => {
        const req = route.request(); sent.push({headers: req.headers(), body: req.postData() || ''});
        const status = sent.length === 1 ? 401 : 200;
        await route.fulfill({status, contentType: 'application/json', body: status === 401 ? '{"error":{"type":"authentication_error"}}' : JSON.stringify({content: [{type: 'text', text: '{"pada": 2}'}]})});
      });
      await page.click('#sample'); await page.waitForTimeout(2000);
      const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8DwHwAFBQIAX8jx0gAAAABJRU5ErkJggg==', 'base64');
      await page.setInputFiles('#cPhoto', {name: 'china.png', mimeType: 'image/png', buffer: png});
      await page.evaluate(k => { const el = document.getElementById('cApiKey'); el.value = k; el.dispatchEvent(new Event('input', {bubbles: true})); }, KEY);
      await page.waitForTimeout(500);
      const before = await page.evaluate(() => document.getElementById('cPhotoRead').disabled);
      check('read disabled until consent is given', before === true, `disabled ${before}`);
      await page.evaluate(() => { const c = document.getElementById('cConsent'); c.checked = true; c.dispatchEvent(new Event('change', {bubbles: true})); });
      const after = await page.evaluate(() => document.getElementById('cPhotoRead').disabled);
      check('read enabled after consent', after === false, `disabled ${after}`);
      await page.evaluate(() => document.getElementById('cPhotoRead').click()); await page.waitForTimeout(1500);
      const msg401 = await page.evaluate(() => document.getElementById('cPhotoMsg').textContent);
      check('rejected key message does not show the key', !msg401.includes(KEY) && /not accepted/i.test(msg401), msg401.slice(0, 80));
      await page.evaluate(() => document.getElementById('cPhotoRead').click()); await page.waitForTimeout(1500);
      const body = sent[0] ? JSON.parse(sent[0].body) : null;
      const parts = body ? body.messages[0].content.map(c => c.type) : [];
      const birth = await page.evaluate(() => { const f = document.getElementById('chartForm'); return [f.elements.bsDate.value, f.elements.place.value, f.elements.time.value]; });
      const leaks = birth.filter(v => v && sent.some(x => x.body.includes(v)));
      check('request holds only the photo and the instructions', body && parts.join(',') === 'image,text' && Object.keys(body).sort().join(',') === 'max_tokens,messages,model', parts.join(','));
      check('no birth details in the request', leaks.length === 0, leaks.join(', ') || 'none');
      check('key sent only in the x-api-key header', sent.every(x => x.headers['x-api-key'] === KEY && !x.body.includes(KEY)), `${sent.length} requests`);
      check('no page errors (photo)', errors.length === 0, errors.join(' | '));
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
    const c2 = await browser.newContext({serviceWorkers: 'block'}); const p2 = await c2.newPage();
    await p2.addInitScript(k => { if (!sessionStorage.getItem('__seeded')) { sessionStorage.setItem('__seeded', '1'); for (const n of ['jyotisha-kundali-anthropic-key']) localStorage.setItem(n, k); } }, KEY);
    await p2.goto(srv.url, {waitUntil: 'networkidle'}); await p2.waitForTimeout(500);
    const left = await p2.evaluate(k => Object.entries(localStorage).filter(([, v]) => v.includes(k)).map(([n]) => n), KEY);
    check('legacy stored key removed on load', left.length === 0, left.join(', ') || 'none left');
    await c2.close();

    // Framed: key entry disabled.
    const c3 = await browser.newContext({serviceWorkers: 'block'}); const p3 = await c3.newPage();
    await p3.setContent(`<iframe id="f" src="${srv.url}" width="1200" height="900"></iframe>`);
    await p3.waitForTimeout(3000);
    const fr = p3.frames().find(f => f.url().startsWith(srv.url));
    const framed = fr ? await fr.evaluate(() => { const k = document.getElementById('cApiKey'); return k ? {disabled: k.disabled, readOnly: k.readOnly} : null; }) : null;
    check('key entry disabled when framed', framed && (framed.disabled || framed.readOnly), JSON.stringify(framed));
    // Even if a script forces the controls on, the framed app sends nothing to the API.
    let framedCalls = 0;
    await c3.route('https://api.anthropic.com/**', r => { framedCalls++; r.abort(); });
    if (fr) {
      const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8DwHwAFBQIAX8jx0gAAAABJRU5ErkJggg==', 'base64');
      await fr.setInputFiles('#cPhoto', {name: 'c.png', mimeType: 'image/png', buffer: png}).catch(() => {});
      await fr.evaluate(k => { for (const id of ['cApiKey', 'cConsent', 'cPhotoRead']) document.getElementById(id).disabled = false;
        const key = document.getElementById('cApiKey'); key.value = k; key.dispatchEvent(new Event('input'));
        const c = document.getElementById('cConsent'); c.checked = true; c.dispatchEvent(new Event('change'));
        document.getElementById('cPhotoRead').disabled = false; document.getElementById('cPhotoRead').click(); }, KEY);
      await p3.waitForTimeout(1500);
    }
    check('framed: no API request even with controls forced on', fr && framedCalls === 0, `${framedCalls} requests`);
    await c3.close();
  }

  await browser.close(); await srv.close();
  fs.writeFileSync(__dirname + '/last-run.json', JSON.stringify(results, null, 1));
  const fails = results.filter(r => !r.ok).length;
  console.log(fails ? `FAIL: ${fails} of ${results.length}` : `PASS: ${results.length} of ${results.length}`);
  process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
