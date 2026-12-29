#!/usr/bin/env node
// SPDX-License-Identifier: AGPL-3.0-or-later
// Phase 4 application-quality audit (browser). Serves the whole site, drives Chromium and records findings in
// tests/quality/audit-last-run.json. It does not change the app. Sections:
//   errors   invalid inputs: a message is shown in the chosen language, no script error, no chart from bad input
//   network  every request made while using the Kundali app and the course pages, by host
//   touch    interactive elements smaller than 24×24 CSS px at a 360 px phone width (WCAG 2.2 target size, AA)
//   links    internal links and #anchors on every public page resolve
//   text     the visible Nepali and English text of the app after a chart and a चिना check, for the terminology review
// All births are invented.
'use strict';
const fs = require('fs'), path = require('path');
const H = require('../lib/harness.cjs');
const OUT = path.join(__dirname, 'audit-last-run.json');
const findings = {errors: [], network: {}, touch: {}, links: [], text: {}};

const KTM = {place: 'Kathmandu', zone: 'Asia/Kathmandu', lat: '27.7172', lon: '85.324'};
const BAD = [
  ['impossible AD date', {calendar: 'ad', date: '2026-02-30', time: '10:00:00', ...KTM}],
  ['impossible BS date', {calendar: 'bs', bsDate: '2045-13-40', time: '10:00:00', ...KTM}],
  ['BS date outside the converter', {calendar: 'bs', bsDate: '1950-01-01', time: '10:00:00', ...KTM}],
  ['time 25:61', {calendar: 'ad', date: '1990-01-01', time: '25:61:00', ...KTM}],
  ['empty time', {calendar: 'ad', date: '1990-01-01', time: '', ...KTM}],
  ['empty place and no coordinates', {calendar: 'ad', date: '1990-01-01', time: '10:00:00', place: '', zone: 'Asia/Kathmandu', lat: '', lon: '', advanced: true}],
  ['unknown place name', {calendar: 'ad', date: '1990-01-01', time: '10:00:00', place: 'Qzxwvutsr', zone: '', lat: '', lon: '', advanced: true}],
  ['latitude 95', {calendar: 'ad', date: '1990-01-01', time: '10:00:00', place: 'Test', zone: 'Asia/Kathmandu', lat: '95', lon: '85.3', advanced: true}],
  ['unknown time zone name', {calendar: 'ad', date: '1990-01-01', time: '10:00:00', place: 'Test', zone: 'Asia/Nowhere', lat: '27.7', lon: '85.3', advanced: true}],
  ['malformed UTC offset', {calendar: 'ad', date: '1990-01-01', time: '10:00:00', place: 'Test', zone: '', offset: '+5:4x', lat: '27.7', lon: '85.3', advanced: true}],
  ['year 3500', {calendar: 'ad', date: '3500-06-01', time: '10:00:00', ...KTM, advanced: true}],
  ['year 0800', {calendar: 'ad', date: '0800-06-01', time: '10:00:00', ...KTM, advanced: true}],
];

async function errorsSection(browser, url) {
  for (const lang of ['ne', 'en']) for (const [name, fields] of BAD) {
    const {ctx, page, errors} = await H.openApp(browser, url + 'kundali/', lang);
    let fillErr = '';
    try { await H.fillForm(page, fields); } catch (e) { fillErr = e.message; }
    // Native validation can stop the submit; record what the browser would show.
    const r = await page.evaluate(async () => {
      const f = document.getElementById('chartForm'), invalid = [...f.querySelectorAll(':invalid')].filter(e => e.offsetParent).map(e => e.name + ': ' + e.validationMessage);
      return {invalid};
    });
    await H.generate(page);
    const s = await page.evaluate(() => ({error: document.getElementById('error').textContent.trim(), status: document.getElementById('calculationStatus').textContent.trim(),
      results: !document.getElementById('results').hidden && !!document.querySelector('#results svg, #results table'), active: document.activeElement?.name || document.activeElement?.id || ''}));
    const msg = s.error || r.invalid.join('; ') || '';
    const devanagari = /[ऀ-ॿ]/.test(s.error), latin = /[A-Za-z]{4,}/.test(s.error.replace(/UTC|LMT|BS|AD|Asia\/\w+|[A-Z][a-z]+\/[A-Za-z_]+/g, ''));
    findings.errors.push({lang, name, fillErr, message: msg.slice(0, 240), native: r.invalid.length > 0, chart: s.results && !s.error, focus: s.active, pageErrors: errors,
      languageOk: !s.error || (lang === 'ne' ? devanagari : !devanagari)});
    await ctx.close();
  }
}

async function networkSection(browser, url) {
  const hostOf = u => { try { return new URL(u).host; } catch (_) { return u.slice(0, 30); } };
  const own = new URL(url).host;
  const pages = ['kundali/', 'index.html', 'index.html?chapter=1', 'index.html?chapter=2', 'course.html', 'akshara-chakra.html', 'services.html', 'privacy.html', 'copyright.html',
    'en/index.html', 'en/course.html', 'en/akshara-chakra.html', 'en/services.html'];
  for (const p of pages) {
    const ctx = await browser.newContext({serviceWorkers: 'block'}), page = await ctx.newPage(), hosts = {};
    page.on('request', r => { const h = hostOf(r.url()); if (h !== own) hosts[h] = (hosts[h] || 0) + 1; });
    await ctx.route(u => !u.href.startsWith(url) && !u.href.startsWith('data:') && !u.href.startsWith('blob:'), r => r.abort());   // do not reach the internet
    await page.goto(url + p, {waitUntil: 'load'}).catch(() => {});
    if (p === 'kundali/') {
      await page.waitForFunction(() => !document.getElementById('generate').disabled, null, {timeout: 30000}).catch(() => {});
      await H.fillForm(page, {calendar: 'ad', date: '1988-11-30', time: '07:20:00', ...KTM, advanced: true}); await H.generate(page);
    }
    await page.waitForTimeout(500);
    findings.network[p] = hosts;
    await ctx.close();
  }
}

async function touchSection(browser, url) {
  for (const p of ['kundali/', 'index.html', 'index.html?chapter=2', 'akshara-chakra.html', 'services.html']) {
    const ctx = await browser.newContext({viewport: {width: 360, height: 740}, isMobile: true, hasTouch: true, deviceScaleFactor: 2, serviceWorkers: 'block'});
    const page = await ctx.newPage();
    await ctx.route(u => !u.href.startsWith(url), r => r.abort());
    await page.goto(url + p, {waitUntil: 'load'}).catch(() => {});
    if (p === 'kundali/') {
      await page.waitForFunction(() => !document.getElementById('generate').disabled, null, {timeout: 30000}).catch(() => {});
      await H.fillForm(page, {calendar: 'ad', date: '1988-11-30', time: '07:20:00', ...KTM, advanced: true}); await H.generate(page);
      await page.evaluate(() => { document.getElementById('check').open = true; document.querySelectorAll('details').forEach(d => d.open = true); });
    }
    const small = await page.evaluate(() => {
      const out = [];
      for (const el of document.querySelectorAll('a[href], button, input:not([type=hidden]), select, textarea, summary, [role=button], label > input')) {
        if (!el.offsetParent && getComputedStyle(el).position !== 'fixed') continue;
        const r = el.getBoundingClientRect(); if (!r.width || !r.height) continue;
        const inline = el.tagName === 'A' && getComputedStyle(el).display === 'inline' && el.closest('p, li, td');   // links inside sentences are exempt
        if (inline) continue;
        if (r.width < 24 || r.height < 24) out.push({el: el.tagName.toLowerCase() + (el.id ? '#' + el.id : '') + (el.name ? '[' + el.name + ']' : '') + (el.type && el.tagName === 'INPUT' ? ':' + el.type : ''), text: (el.innerText || el.value || el.getAttribute('aria-label') || '').trim().slice(0, 30), w: Math.round(r.width), h: Math.round(r.height)});
      }
      const tiny = [...document.querySelectorAll('body *')].filter(e => e.offsetParent && e.childNodes.length && [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim()) && parseFloat(getComputedStyle(e).fontSize) < 12).map(e => e.tagName.toLowerCase() + '.' + (e.className || '') + ' ' + getComputedStyle(e).fontSize + ' «' + e.textContent.trim().slice(0, 25) + '»');
      return {small: out, tiny: [...new Set(tiny)].slice(0, 20), overflow: document.documentElement.scrollWidth - window.innerWidth};
    });
    findings.touch[p] = small;
    await ctx.close();
  }
}

async function linksSection(browser, url, root) {
  const pages = ['index.html', 'course.html', 'akshara-chakra.html', 'services.html', 'privacy.html', 'copyright.html', 'kundali/index.html',
    'en/index.html', 'en/course.html', 'en/akshara-chakra.html', 'en/services.html', 'en/privacy.html', 'en/copyright.html'];
  const ctx = await browser.newContext({serviceWorkers: 'block'}); const page = await ctx.newPage();
  await ctx.route(u => !u.href.startsWith(url), r => r.abort());
  const idsOf = {};
  for (const p of pages) {
    await page.goto(url + p, {waitUntil: 'load'}).catch(() => {});
    const {links, ids} = await page.evaluate(() => ({links: [...document.querySelectorAll('a[href]')].map(a => a.href), ids: [...document.querySelectorAll('[id]')].map(e => e.id)}));
    idsOf[p] = new Set(ids);
    for (const l of new Set(links)) {
      if (!l.startsWith(url)) continue;
      const u = new URL(l); let file = decodeURIComponent(u.pathname.slice(new URL(url).pathname.length)); if (file === '' || file.endsWith('/')) file += 'index.html';
      const abs = path.join(root, file);
      if (!fs.existsSync(abs)) { findings.links.push({page: p, link: l.replace(url, ''), problem: 'missing file'}); continue; }
      if (u.hash && u.hash.length > 1 && file.endsWith('.html')) {
        if (!idsOf[file]) { const pg2 = await ctx.newPage(); await pg2.goto(url + file, {waitUntil: 'networkidle'}).catch(() => {}); /* practical/ draws its anchors after fetching data */ idsOf[file] = new Set(await pg2.evaluate(() => [...document.querySelectorAll('[id]')].map(e => e.id))); await pg2.close(); }
        const id = decodeURIComponent(u.hash.slice(1));
        if (!idsOf[file].has(id)) findings.links.push({page: p, link: l.replace(url, ''), problem: 'missing anchor #' + id});
      }
    }
  }
  await ctx.close();
}

async function textSection(browser, url) {
  for (const lang of ['ne', 'en']) {
    const {ctx, page} = await H.openApp(browser, url + 'kundali/', lang);
    await H.fillForm(page, {calendar: 'ad', date: '1988-11-30', time: '07:20:00', ...KTM, advanced: true}); await H.generate(page);
    await page.evaluate(() => { document.querySelectorAll('details').forEach(d => d.open = true); });
    await page.evaluate(() => document.getElementById('checkRun').click());
    await page.waitForTimeout(1500);
    findings.text[lang] = await page.evaluate(() => document.body.innerText + '\n' + [...document.querySelectorAll('[placeholder],[aria-label],[title]')].map(e => [e.placeholder, e.getAttribute('aria-label'), e.title].filter(Boolean).join(' ')).join('\n') + '\n' + [...document.querySelectorAll('option')].map(o => o.textContent).join('\n'));
    await ctx.close();
  }
  // Course pages, both editions, for the glossary check.
  for (const [lang, pages] of [['ne', ['index.html?chapter=1', 'index.html?chapter=2', 'course.html', 'akshara-chakra.html', 'services.html', 'privacy.html', 'copyright.html']],
    ['en', ['en/index.html?chapter=1', 'en/index.html?chapter=2', 'en/course.html', 'en/akshara-chakra.html', 'en/services.html', 'en/privacy.html', 'en/copyright.html']]]) {
    const ctx = await browser.newContext({serviceWorkers: 'block'}); await ctx.route(u => !u.href.startsWith(url), r => r.abort());
    const page = await ctx.newPage(); let all = '';
    for (const p of pages) { await page.goto(url + p, {waitUntil: 'load'}).catch(() => {}); await page.evaluate(() => document.querySelectorAll('details').forEach(d => d.open = true));
      all += '\n' + await page.evaluate(() => document.body.innerText); }
    // Quiz banks show one question at a time, so add the course script's own text too (one language per file).
    all += '\n' + fs.readFileSync(path.join(H.REPO, lang === 'en' ? 'en/public-preview.js' : 'public-preview.js'), 'utf8');
    findings.text['course-' + lang] = all;
    await ctx.close();
  }
}

(async () => {
  const root = H.REPO, srv = await H.serve(root), browser = await H.launch();
  const only = (process.argv.find(a => a.startsWith('--only=')) || '').slice(7);
  const run = async (n, f) => { if (only && only !== n) return; const t = Date.now(); await f(); console.log(`${n}: done in ${((Date.now() - t) / 1000).toFixed(0)} s`); };
  await run('errors', () => errorsSection(browser, srv.url));
  await run('network', () => networkSection(browser, srv.url));
  await run('touch', () => touchSection(browser, srv.url));
  await run('links', () => linksSection(browser, srv.url, root));
  await run('text', () => textSection(browser, srv.url));
  await browser.close(); await srv.close();
  let prev = {}; try { prev = JSON.parse(fs.readFileSync(OUT, 'utf8')); } catch (_) {}
  const merged = only ? {...prev, [only]: findings[only]} : findings;
  fs.writeFileSync(OUT, JSON.stringify(merged, null, 1));
  console.log('written', path.relative(process.cwd(), OUT));
  // Gating checks. Touch-target and terminology results are for review only (see the Phase 4 report).
  const fail = [];
  if (!only || only === 'errors') for (const e of findings.errors) {
    if (!e.message) fail.push(`errors: no message for ${e.name} [${e.lang}]`);
    if (e.chart) fail.push(`errors: a chart was drawn from ${e.name} [${e.lang}]`);
    if (e.pageErrors.length) fail.push(`errors: script error for ${e.name} [${e.lang}]: ${e.pageErrors[0]}`);
    if (!e.languageOk) fail.push(`errors: message in the wrong language for ${e.name} [${e.lang}]`);
  }
  if (!only || only === 'errors') { const bs = findings.errors.find(e => e.name === 'impossible BS date' && e.lang === 'en');
    if (bs && !/month is 1–12/.test(bs.message)) fail.push('errors: an impossible BS month is reported as out of range'); }
  if (!only || only === 'network') for (const [pg, hosts] of Object.entries(findings.network)) if (Object.keys(hosts).length) fail.push(`network: ${pg} contacted ` + Object.keys(hosts).join(', '));
  if (!only || only === 'links') for (const l of findings.links) fail.push(`links: ${l.page} → ${l.link} (${l.problem})`);
  if (!only || only === 'text') {   // glossary: forms to avoid in the visible Nepali and English text
    const G = JSON.parse(fs.readFileSync(path.join(H.REPO, 'shared/glossary.json'), 'utf8')).terms;
    for (const [key, text] of Object.entries(findings.text)) {
      const lang = key.endsWith('en') ? 'en' : 'ne';
      for (const t of G) for (const bad of t['avoid_' + lang] || []) {
        const re = lang === 'en' ? new RegExp('(^|[^\\p{L}])' + bad + '(?![\\p{L}\\p{M}])', 'u') : new RegExp(bad + '(?![\\p{M}])', 'u');
        if (re.test(text)) fail.push(`glossary: «${bad}» in ${key} text; use «${lang === 'en' ? t.en : t.ne}»`);
      }
    }
  }
  fail.forEach(f => console.log('FAIL ' + f));
  console.log(fail.length ? `FAIL: ${fail.length}` : 'PASS: error handling, no third-party requests, links, glossary');
  process.exit(fail.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
