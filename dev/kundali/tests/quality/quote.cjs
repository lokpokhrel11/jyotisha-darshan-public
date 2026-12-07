#!/usr/bin/env node
// Dormant Stage 3 structure: the quote builder in the consultation desk uses the fee list in shared/offerings.json,
// totals and discounts correctly in each region and currency, writes Nepali or English text, is saved in the notes
// file and restored from it, and makes no network request. Invented names only.
'use strict';
const fs = require('fs'), path = require('path'), os = require('os');
const H = require('../lib/harness.cjs');
const fails = [], need = (ok, what) => { if (!ok) fails.push(what); };
const DESK = 'file://' + path.join(H.REPO, 'dev/consult/index.html');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'quote-'));

(async () => {
  const browser = await H.launch();
  const ctx = await browser.newContext({acceptDownloads: true}); const page = await ctx.newPage(); const errors = [], net = [];
  page.on('pageerror', e => errors.push(e.message)); page.on('request', r => { if (!/^(file|blob|data):/.test(r.url())) net.push(r.url()); });
  await page.goto(DESK, {waitUntil: 'load'});
  const set = async (sel, v) => page.evaluate(([s, v]) => { const e = document.querySelector(s); e.value = v; e.dispatchEvent(new Event('input')); e.dispatchEvent(new Event('change')); }, [sel, v]);
  const tick = async ids => page.evaluate(ids => { document.querySelectorAll('#qServices input').forEach(c => { c.checked = ids.includes(c.value); }); document.getElementById('qServices').dispatchEvent(new Event('change')); }, ids);
  const text = () => page.evaluate(() => document.getElementById('qText').value);

  need(await page.evaluate(() => document.querySelectorAll('#qServices input').length) === 9, 'nine services listed from offerings');
  await set('#qName', 'परीक्षण जातक');
  await set('#qRegion', 'west'); await set('#qCurrency', 'CAD'); await tick(['chart', 's1']); await set('#qDiscount', '10');
  let t = await text();
  need(/चिना बनाउने: CAD 40/.test(t) && /परामर्श, १ घण्टा: CAD 80/.test(t), 'west/CAD line items');
  need(/जम्मा: CAD 120/.test(t) && /छुट \(10%\): − CAD 12/.test(t) && /तिर्नुपर्ने: CAD 108/.test(t), `west/CAD subtotal, discount and total (${t.split('\n').filter(l => /CAD/.test(l)).join(' | ')})`);
  need(/^मूल्य प्रस्ताव · Q-\d{8}-[0-9A-Z]{4}/.test(t), 'quote number');
  await set('#qDiscount', '0'); await set('#qRegion', 'np'); t = await text();
  need(/तिर्नुपर्ने: रु ४,०००/.test(t) && /eSewa, Khalti/.test(t), `Nepal: NPR in Devanagari digits and Nepal payment text (${t.split('\n').find(l => /तिर्नुपर्ने/.test(l))})`);
  await set('#qLang', 'en'); t = await text();
  need(/^Quote · Q-/.test(t) && /Birth chart \(cinā\): NPR 1,500/.test(t) && /Total due: NPR 4,000/.test(t) && /Cancellation and refunds/.test(t), 'English text');
  await set('#qRegion', 'gulf'); t = await text();
  need(/Total due: USD 55/.test(t), 'Gulf USD total (20 + 35)');
  // Saved in the notes file, then restored.
  const notes = path.join(tmp, 'notes.json');
  const dn = page.waitForEvent('download'); await page.click('#saveNotes'); await (await dn).saveAs(notes);
  const n = JSON.parse(fs.readFileSync(notes, 'utf8'));
  need(n.quote && n.quote.items.join() === 'chart,s1' && n.quote.region === 'gulf' && /USD 55/.test(n.quote.text), 'quote stored in the notes file');
  const p2 = await ctx.newPage(); await p2.goto(DESK, {waitUntil: 'load'}); await p2.setInputFiles('#notesFile', notes);
  const back = await p2.evaluate(() => document.getElementById('qText').value);
  need(back.includes(n.quote.number) && /Total due: USD 55/.test(back), 'quote restored with the same number and total');
  need(!errors.length, 'no script errors: ' + (errors[0] || ''));
  need(!net.length, 'no network requests: ' + (net[0] || ''));
  await browser.close();
  fails.forEach(f => console.log('FAIL ' + f));
  console.log(fails.length ? `FAIL: ${fails.length}` : 'PASS: quote builder (regions, currencies, discount, both languages, saved and restored)');
  process.exit(fails.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
