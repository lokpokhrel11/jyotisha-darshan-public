#!/usr/bin/env node
// SPDX-License-Identifier: AGPL-3.0-or-later
// Stage 2: the consultation desk (dev/consult/index.html) opens an intake copy and a chart file, checks that they
// describe the same birth, and saves and reopens a notes file, without any network request.
// With COURSE_DIR set, the intake copies are produced by the course site's own intake form (Nepali and English),
// so a change in that form's output is caught. All details are invented.
'use strict';
const fs = require('fs'), path = require('path'), os = require('os');
const H = require('../lib/harness.cjs');
const fails = [], need = (ok, what) => { if (!ok) fails.push(what); };
const DESK = 'file://' + path.join(H.REPO, 'dev/consult/index.html');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'consult-'));

const SAMPLE = {
  ne: ['ज्योतिष दर्शन · जातक विवरण', 'स्थानीय प्रतिलिपि · वेबसाइटमा पठाइएको छैन।', '', 'पूरा नाम — परीक्षण जातक', 'लिङ्ग — महिला', 'पात्रो — वि.सं.',
    'जन्म मिति — २०४५/०८/१५', 'जन्म समय — 07:20', 'समयको स्रोत — अस्पताल वा कागज', 'जन्मस्थान — काठमाडौँ, Kathmandu, नेपाल', 'बसोबासको देश — क्यानाडा',
    'सेवा — लिखित फलादेश', 'मुख्य प्रश्न — अध्ययन र कामबारे', 'सम्पर्क — test@example.invalid', 'सहमति — हो'].join('\n') + '\n',
};

async function intakeFromCourse(browser, lang, time) {
  const srv = await H.serve(path.resolve(process.env.COURSE_DIR));
  const ctx = await browser.newContext({serviceWorkers: 'block', acceptDownloads: true}); await ctx.route(u => !u.href.startsWith(srv.url), r => r.abort());
  const page = await ctx.newPage(); await page.goto(srv.url + (lang === 'en' ? 'en/' : '') + 'intake.html', {waitUntil: 'load'});
  await page.evaluate(({lang, time}) => {
    const f = document.getElementById('intake-form'), set = (n, v) => { f.elements[n].value = v; f.elements[n].dispatchEvent(new Event('change', {bubbles: true})); };
    const opt = (n, re) => { const s = f.elements[n]; s.value = [...s.options].find(o => re.test(o.textContent)).value; s.dispatchEvent(new Event('change', {bubbles: true})); };
    set('name', lang === 'en' ? 'Test Client' : 'परीक्षण जातक'); f.elements.gender.selectedIndex = 1;
    opt('calendar', /वि\.सं\.|BS/); set('birth_date', '2045/08/15'); opt('time_source', /अस्पताल|hospital|document/i); set('birth_time', time);
    set('birthplace', 'Kathmandu, Nepal'); set('residence', 'Canada'); f.elements.service.selectedIndex = 3; f.elements.service.dispatchEvent(new Event('change', {bubbles: true}));
    set('question', lang === 'en' ? 'Study and work.\nSecond line.' : 'अध्ययन र काम।'); set('contact', 'test@example.invalid'); f.elements.consent.checked = true;
  }, {lang, time});
  const dl = page.waitForEvent('download'); await page.click('#intake-form button[type=submit]');
  const file = path.join(tmp, `intake-${lang}-${time.replace(':', '')}.txt`); await (await dl).saveAs(file);
  await ctx.close(); await srv.close(); return file;
}

(async () => {
  const browser = await H.launch();
  // A chart file from the app (invented birth: Kathmandu, BS 2045-08-15 / AD 1988-11-30, 07:20).
  const srv = await H.serve(); const {ctx, page} = await H.openApp(browser, srv.url, 'ne');
  await H.fillForm(page, {calendar: 'ad', ayan: 'lahiri', date: '1988-11-30', time: '07:20:00', place: 'Kathmandu', zone: 'Asia/Kathmandu', lat: '27.7172', lon: '85.324', advanced: true});
  await H.generate(page); const d = page.waitForEvent('download'); await page.click('#save');
  const chart = path.join(tmp, 'chart.json'); await (await d).saveAs(chart); await ctx.close(); await srv.close();

  const intakes = [];
  if (process.env.COURSE_DIR) for (const lang of ['ne', 'en']) intakes.push([lang, 'course form', await intakeFromCourse(browser, lang, '07:20'), true], [lang, 'course form, 07:50', await intakeFromCourse(browser, lang, '07:50'), false]);
  else { const f = path.join(tmp, 'intake-ne.txt'); fs.writeFileSync(f, SAMPLE.ne); intakes.push(['ne', 'sample', f, true]); const g = path.join(tmp, 'intake-ne-diff.txt'); fs.writeFileSync(g, SAMPLE.ne.replace('07:20', '07:50')); intakes.push(['ne', 'sample, 07:50', g, false]); }

  for (const [lang, what, file, same] of intakes) {
    const c2 = await browser.newContext({acceptDownloads: true}); const p = await c2.newPage(); const errors = [], net = [];
    p.on('pageerror', e => errors.push(e.message)); p.on('request', r => { if (!r.url().startsWith('file:') && !r.url().startsWith('blob:') && !r.url().startsWith('data:')) net.push(r.url()); });
    await p.goto(DESK, {waitUntil: 'load'});
    await p.setInputFiles('#intakeFile', file); await p.setInputFiles('#chartFile', chart);
    // Files are read asynchronously: wait until the chart summary and the comparison table are filled.
    await p.waitForFunction(() => document.getElementById('error').textContent || (document.getElementById('chart').innerText.trim() && document.querySelectorAll('#match tr').length >= 4), null, {timeout: 15000}).catch(() => {});
    const r = await p.evaluate(() => ({err: document.getElementById('error').textContent, chart: document.getElementById('chart').innerText, client: document.getElementById('client').innerText,
      match: [...document.querySelectorAll('#match tr')].map(tr => [tr.cells[0].innerText, tr.cells[3].innerText])}));
    const st = k => (r.match.find(m => m[0] === k) || [])[1];
    need(!r.err, `${lang} ${what}: no error (${r.err})`);
    need(/वृश्चिक २२°५५′/.test(r.chart) && /मघा · पाउ १ · नामाक्षर मा/.test(r.chart), `${lang} ${what}: chart summary (lagna, nakṣatra)`);
    need(st('जन्म मिति') === 'मिल्छ', `${lang} ${what}: birth date matches (${st('जन्म मिति')})`);
    need(st('जन्म समय') === (same ? 'मिल्छ' : 'फरक'), `${lang} ${what}: birth time ${same ? 'matches' : 'differs'} (${st('जन्म समय')})`);
    need(st('जन्मस्थान') === 'मिल्छ', `${lang} ${what}: place matches (${st('जन्मस्थान')})`);
    if (lang === 'en' && same) need(/Second line/.test(r.client), 'en: a two-line answer is kept whole');
    // Notes: save, then reopen in a fresh page.
    await p.fill('#notes', 'टिपोट: परीक्षण।'); const dn = p.waitForEvent('download'); await p.click('#saveNotes');
    const notes = path.join(tmp, `notes-${lang}-${same}.json`); await (await dn).saveAs(notes);
    const n = JSON.parse(fs.readFileSync(notes, 'utf8'));
    need(n.format === 'jyotisha-consult-notes' && n.version === 1 && n.notes === 'टिपोट: परीक्षण।' && n.chart?.format === 'jyotisha-private-chart' && n.intake?.birth_date, `${lang} ${what}: notes file holds intake, chart and notes`);
    const p3 = await c2.newPage(); await p3.goto(DESK, {waitUntil: 'load'}); await p3.setInputFiles('#notesFile', notes);
    await p3.waitForFunction(() => document.getElementById('notes').value && document.getElementById('match').rows.length >= 4, null, {timeout: 15000}).catch(() => {});
    const back = await p3.evaluate(() => ({notes: document.getElementById('notes').value, match: document.getElementById('match').rows.length}));
    need(back.notes === 'टिपोट: परीक्षण।' && back.match === 4, `${lang} ${what}: notes file reopens`);
    need(!errors.length, `${lang} ${what}: no script errors (${errors[0] || ''})`);
    need(!net.length, `${lang} ${what}: no network requests (${net[0] || ''})`);
    // Storage: nothing kept by the page.
    const stored = await p.evaluate(() => { try { return localStorage.length + sessionStorage.length; } catch (_) { return 0; } });
    need(stored === 0, `${lang} ${what}: nothing in browser storage`);
    await c2.close();
  }
  await browser.close();
  fails.forEach(f => console.log('FAIL ' + f));
  console.log(fails.length ? `FAIL: ${fails.length}` : `PASS: consultation desk (${intakes.length} intake copies${process.env.COURSE_DIR ? ' from the course form' : ''})`);
  process.exit(fails.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
