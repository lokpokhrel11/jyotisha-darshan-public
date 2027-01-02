#!/usr/bin/env node
// SPDX-License-Identifier: AGPL-3.0-or-later
// The hidden price list, opened for the test: CAD in Canada, USD in the USA and elsewhere, NPR and INR in South Asia.
'use strict';
const H = require('../lib/harness.cjs'), fs = require('fs'), path = require('path');
let bad = 0, n = 0; const ok = (id, v, d = '') => { n++; if (!v) bad++; console.log((v ? 'PASS ' : 'FAIL ') + id + (v ? '' : '  ' + d)); };
const ROOT = path.join(__dirname, '../../../..');
(async () => {
  const srv = await H.serve(H.APP_DIR), b = await H.launch(), errors = [];
  const seen = p => p.evaluate(() => { const c = document.body.cloneNode(true); c.querySelectorAll('[hidden],template,script').forEach(e => e.matches('.tab-panel') || e.remove()); return c.textContent; });
  const want = {ca: [/CA\$250/, /CA\$80 – CA\$250/, /CA\$199 \/ year/], other: [/US\$189/, /US\$59 – US\$189/, /US\$140 \/ year/], np: [/NPR 500/, /NPR 8,000 \/ year/], in: [/INR 500/, /INR 6,000 \/ year/]};
  for (const [tz, r] of [['America/Vancouver', 'ca'], ['America/Toronto', 'ca'], ['America/New_York', 'other'], ['Europe/London', 'other'], ['Australia/Sydney', 'other'], ['Asia/Kathmandu', 'np'], ['Asia/Kolkata', 'in'], ['Asia/Dhaka', 'in']]) {
    const ctx = await b.newContext({timezoneId: tz, viewport: {width: 390, height: 844}, serviceWorkers: 'block'}), p = await ctx.newPage(); p.on('pageerror', e => errors.push(e.message));
    await p.goto(srv.url + '?lang=en', {waitUntil: 'networkidle'}); await p.waitForFunction(() => !document.getElementById('generate').disabled); const t = await seen(p);
    ok(tz + ': ' + r + ' prices', want[r].every(x => x.test(t)), t.match(/(?:CA|US)\$[\d,]+|NPR [\d,]+|INR [\d,]+/g)?.slice(0, 12).join());
    ok(tz + ': no other dollar', !(r === 'ca' ? /US\$/ : r === 'other' ? /CA\$/ : /CA\$|US\$/).test(t), t.match(r === 'other' ? /.{0,40}CA\$.{0,8}/g : /.{0,40}(?:CA|US)\$.{0,8}/g)?.join(' | '));
    ok(tz + ': the picker agrees', await p.getAttribute('[data-region-picker] [data-region="' + r + '"]', 'aria-pressed') === 'true');
    if (tz === 'America/Vancouver') {
      await p.evaluate(() => document.querySelector('[data-region="other"]').click()); ok('switching to the USA gives US$', /US\$189/.test(await seen(p)));
      const mail = await p.evaluate(() => decodeURIComponent(document.querySelector('[data-order-mail="restorePremium"]').href)); ok('the request email follows', /US\$105/.test(mail) && !/CA\$/.test(mail), mail);
      await p.reload({waitUntil: 'networkidle'}); ok('the choice is remembered', /US\$189/.test(await seen(p)));
      for (const l of ['ne', 'hi']) { await p.goto(srv.url + '?lang=' + l, {waitUntil: 'networkidle'}); await p.waitForTimeout(300); const s = await seen(p); ok(l + ': US$ in its own digits, no CA$', (l === 'ne' ? /US\$१८९/ : /US\$189/).test(s) && !/CA\$/.test(s), s.match(/.{0,40}CA\$.{0,6}/g)?.join()); }
      const ed = await p.evaluate(() => ['loktaPremium', 'loktaStandard', 'loktaLong'].map(i => document.querySelector('#' + i + ' [data-cad]').dataset.cad).join()); ok('three lokta editions: 150, 80, 250', ed === '150,80,250', ed);
      const us = await p.evaluate(() => ['loktaPremium', 'loktaStandard', 'loktaLong'].map(i => document.querySelector('#' + i + ' [data-cad]').dataset.usd).join()); ok('their US prices: 115, 59, 189', us === '115,59,189', us);
      await p.evaluate(() => document.querySelector('[data-region="ca"]').click()); ok('back to Canada', /CA\$250/.test(await seen(p)));
    }
    await ctx.close();
  }
  // the website's price cards, which sit in a template while the services are off
  for (const f of ['services.html', 'en/services.html']) for (const [tz, re, no] of [['America/Vancouver', /CA\$(?:250|२५०)/, /US\$/], ['Europe/London', /US\$(?:189|१८९)/, /CA\$/], ['Asia/Kathmandu', /NPR 500|रु ५००/, /US\$/]]) {
    const html = fs.readFileSync(path.join(ROOT, f), 'utf8').replace(/<!--svc--><template>([\s\S]*?)<\/template><!--\/svc-->/g, '$1');
    const ctx = await b.newContext({timezoneId: tz, viewport: {width: 390, height: 844}, serviceWorkers: 'block'}), p = await ctx.newPage(); p.on('pageerror', e => errors.push(f + ' ' + e.message));
    await p.route('**/*', q => q.request().url() === 'https://site.test/' + f ? q.fulfill({contentType: 'text/html', body: html}) : (() => { const x = path.join(ROOT, new URL(q.request().url()).pathname); return q.request().url().startsWith('https://site.test/') && fs.existsSync(x) ? q.fulfill({path: x}) : q.abort(); })());
    await p.goto('https://site.test/' + f); const t = await p.textContent('#svc-cards'); ok(f + ' ' + tz, re.test(t) && !no.test(t), t.match(/.{20}(?:CA|US)\$.{6}/g)?.slice(0, 5).join(' | ')); await ctx.close();
  }
  ok('no page errors', !errors.length, errors.join(' | '));
  await b.close(); srv.close?.(); console.log(bad ? `FAIL: ${bad} of ${n}` : `PASS: ${n} of ${n}`); process.exit(bad ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
