// SPDX-License-Identifier: AGPL-3.0-or-later
// The app as shipped with paid services switched off: no price, order or payment anywhere, in three languages and on
// phone and computer; free tools work; a code bought earlier still opens its PDF; old links to services go to the plan.
'use strict';
const H = require('../lib/harness.cjs');
let bad = 0, n = 0; const ok = (c, t) => { n++; if (!c) bad++; console.log((c ? 'ok   ' : 'FAIL ') + t); };
const MONEY = /CA\$|C\$|\bCAD\b|\bNPR\b|\bINR\b|₹|रु\.? ?[0-9०-९]|भा\.रु|PayPal|Interac|e-Transfer|Everest|खाता नम्बर|consultation|परामर्श|fees?\b|donat|इच्छाअनुसार|price|मूल्य|order|अर्डर|buy|purchase|package|प्याकेज|licen[cs]e for|🔒/i;
const BIRTH = {calendar: 'ad', date: '1991-04-17', time: '14:35:00', name: 'परीक्षण', place: 'Pokhara', lat: '28.2096', lon: '83.9856', zone: 'Asia/Kathmandu'};
(async () => {
  const srv = await H.serve(H.APP_DIR, {asShipped: true}), b = await H.launch();
  // Text a person can really see, with folded sections opened.
  const seen = p => p.evaluate(() => { document.querySelectorAll('details').forEach(d => { if (!d.closest('.had-code')) d.open = true; }); const f = document.querySelector('.had-code'); if (f) f.open = false; const plan = document.getElementById('plans'); plan.style.display = 'none'; const t = document.body.innerText; plan.style.display = ''; return t; });
  const hits = t => t.split('\n').filter(l => MONEY.test(l) && !/©/.test(l)).map(l => l.trim().slice(0, 140));
  for (const [lang, w, zone] of [['ne', 390, 'Asia/Kathmandu'], ['en', 390, 'America/Vancouver'], ['hi', 390, 'Asia/Kolkata'], ['ne', 1280, 'America/Vancouver'], ['en', 1280, 'Asia/Kathmandu']]) {
    const {ctx, page: p, errors} = await H.openApp(b, srv.url, lang, {viewport: {width: w, height: 844}, timezoneId: zone}); const tag = lang + ' ' + w + ': ';
    const tabs = await p.evaluate(() => [...document.querySelectorAll('#tabbar [data-tab]')].filter(t => t.offsetParent !== null || t.getClientRects().length).map(t => t.dataset.tab));
    ok(tabs.join() === 'home,kundali,learn,more', tag + 'four tabs, no services: ' + tabs);
    for (const t of tabs) { await p.click(`#tabbar [data-tab=${t}]`); await p.waitForTimeout(150); const h = hits(await seen(p)); ok(!h.length, tag + t + ' has no price or offer ' + JSON.stringify(h.slice(0, 4))); }
    await p.click('#tabbar [data-tab=kundali]'); await H.fillForm(p, BIRTH); await H.generate(p); await p.waitForTimeout(500);
    const all = [];
    for (const s of await p.evaluate(() => [...new Set([...document.querySelectorAll('#sectionNav [data-rsec-link]')].map(a => a.dataset.rsecLink))])) { await p.evaluate(x => document.querySelector(`#sectionNav [data-rsec-link=${x}]`)?.click(), s); await p.waitForTimeout(120); all.push(...hits(await seen(p))); }
    ok(!all.length, tag + 'a finished chart has no price or offer ' + JSON.stringify([...new Set(all)].slice(0, 5)));
    ok(await p.evaluate(() => document.querySelector('#jhalak .jhalak-list')?.children.length > 0), tag + 'the short glimpse is still there');
    for (const id of ['milan', 'namakaran']) { await p.evaluate(x => { location.hash = x; }, id); await p.waitForTimeout(250); const h = hits(await seen(p)); ok(!h.length, tag + id + ' has no price or offer ' + JSON.stringify(h.slice(0, 4))); }
    ok(!(await p.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1)), tag + 'nothing runs off the side');
    ok(!errors.length, tag + 'no errors ' + errors[0]); await ctx.close();
  }
  { // Milān result
    const {ctx, page: p} = await H.openApp(b, srv.url + '#milan', 'en', {timezoneId: 'America/Vancouver'}); await p.evaluate(() => { location.hash = 'milan'; }); await p.waitForTimeout(200);
    for (const [who, date] of [['groom', '1991-04-17'], ['bride', '1993-08-02']]) { await p.fill(`[name=${who}Name]`, who); await p.fill(`[name=${who}Date]`, date); await p.fill(`[name=${who}Time]`, '10:20:00'); await p.fill(`[name=${who}Place]`, 'Kathmandu'); await p.waitForTimeout(300); }
    await p.click('#milanForm button[type=submit]'); await p.waitForTimeout(1200);
    const pick = await p.evaluate(() => { let c = 0; for (const s of document.querySelectorAll('#groomPlaceChoice,#bridePlaceChoice')) if (!s.hidden) { s.selectedIndex = 1; s.dispatchEvent(new Event('change', {bubbles: true})); c++; } return c; });
    if (pick) { await p.click('#milanForm button[type=submit]'); await p.waitForTimeout(1200); }
    await p.waitForSelector('#milanOut:not([hidden])', {timeout: 8000}).catch(() => {}); ok(await p.isVisible('#milanOut'), 'matching gives its free result ' + await p.innerText('#milanStatus') + await p.innerText('#milanError')); const h = hits(await seen(p)); ok(!h.length, 'matching result has no offer ' + JSON.stringify(h)); ok(!(await p.isVisible('.milan-report').catch(() => false)), 'no report button'); await ctx.close();
  }
  { // Old links
    const {ctx, page: p} = await H.openApp(b, srv.url, 'en');
    for (const id of ['seva', 'lokta', 'cards', 'proInfo', 'svcGrid', 'chartConsult', 'oneQuestion', 'patrikaCard']) { await p.goto('about:blank'); await p.goto(srv.url + '#' + id, {waitUntil: 'networkidle'}); await p.waitForTimeout(300); ok(await p.evaluate(() => document.body.dataset.tab === 'home') && await p.isVisible('#plans'), '#' + id + ' opens the plan'); }
    const mail = await p.getAttribute('#plansMail', 'href'); ok(/^mailto:lokpokhrel11@yahoo\.com\?subject=/.test(mail), 'the plan has a way to write');
    ok(!/CA\$|NPR|PayPal/.test(await p.textContent('#plans')) && await p.locator('#plans li').count() === 4, 'four plans, no price'); ok(/may carry a fee/.test(await p.textContent('#plans')) && /always be free/.test(await p.textContent('#plans')), 'the plan says individual work may carry a fee and the kundali stays free'); await ctx.close();
  }
  { // Someone who bought earlier
    const {ctx, page: p} = await H.openApp(b, srv.url, 'en', {timezoneId: 'America/Vancouver'});
    await p.click('#tabbar [data-tab=more]'); await p.click('.had-code summary'); await p.click('.had-code .actions button >> nth=0'); ok(/Make the chart first/.test(await p.textContent('.had-code')), 'asks for the chart first');
    await p.click('#tabbar [data-tab=kundali]'); await H.fillForm(p, BIRTH); await H.generate(p); await p.waitForTimeout(300);
    ok(!(await p.isVisible('#nextSteps [data-open-patrika]')), 'no PDF button before a code');
    await p.click('#tabbar [data-tab=more]'); if (!(await p.evaluate(() => document.querySelector('.had-code').open))) await p.click('.had-code summary');
    await p.click('.had-code .actions button >> nth=0'); await p.waitForSelector('.pj-dialog[open]'); const t = await p.innerText('.pj-dialog[open]'); ok(!/CA\$|PayPal|Interac|price/i.test(t), 'the code window asks for no money');
    const crypto = require('crypto'), src = require('fs').readFileSync(H.APP_DIR + '/assets/v2/patrika.js', 'utf8'), key = /'jd-patrika-v1\|' \+ order \+ '\|([0-9a-f]+)'/.exec(src)[1];
    const B = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', b32 = (x, k) => { let bits = 0, v = 0, o = ''; for (const c of x) { v = ((v << 8) | c) >>> 0; bits += 8; while (bits >= 5 && o.length < k) { o += B[(v >>> (bits - 5)) & 31]; bits -= 5; v &= (1 << bits) - 1; } } return o; };
    const ref = /KK-[A-Z0-9]{8}/.exec(t)?.[0]; ok(!!ref, 'the window shows its reference');
    await p.fill('.pj-unlock input', 'WRON-GONE'); await p.click('.pj-unlock button'); await p.waitForTimeout(200); ok(/does not match/.test(await p.innerText('.pj-dialog[open]')), 'a wrong code is refused');
    await p.fill('.pj-unlock input', ref + '-' + b32(crypto.createHash('sha256').update(`jd-ref-v1|patrika|${ref}|${key}`).digest(), 8)); await p.click('.pj-unlock button'); await p.waitForSelector('.pj-download');
    ok(await p.isEnabled('.pj-download'), 'a code bought earlier opens the PDF'); await p.click('.pj-dialog[open] .pj-close');
    await p.click('#tabbar [data-tab=kundali]'); await p.waitForTimeout(300); ok(await p.isVisible('#nextSteps [data-open-patrika]'), 'and the PDF button is back for that chart'); await ctx.close();
  }
  await b.close(); console.log(`${n - bad}/${n} passed`); process.exit(bad ? 1 : 0);
})();
