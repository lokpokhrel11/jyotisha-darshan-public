// SPDX-License-Identifier: AGPL-3.0-or-later
// Shared test harness for कुण्डली कक्ष: serves the app folder, drives a Chromium page,
// fills the birth form and reads every calculated value back from the page.
'use strict';
const http = require('http');
const fs = require('fs');
const path = require('path');

const REPO = path.resolve(__dirname, '../../../..');
const APP_DIR = process.env.KUNDALI_APP_DIR ? path.resolve(process.env.KUNDALI_APP_DIR) : path.join(REPO, 'kundali');

function loadPlaywright() {
  const tries = ['playwright', path.join(__dirname, '../../node_modules/playwright'),
    process.env.HOME && path.join(process.env.HOME, '.npm-global/lib/node_modules/playwright')].filter(Boolean);
  for (const t of tries) { try { return require(t); } catch (_) {} }
  throw new Error('Playwright not found. Run `npm ci` in dev/kundali.');
}

const TYPES = {'.html':'text/html; charset=utf-8','.js':'text/javascript','.mjs':'text/javascript','.css':'text/css',
  '.json':'application/json','.wasm':'application/wasm','.png':'image/png','.svg':'image/svg+xml','.webmanifest':'application/manifest+json',
  '.woff2':'font/woff2','.woff':'font/woff','.ttf':'font/ttf','.txt':'text/plain'};

// gzip: compress text types the way a static host typically does (GitHub Pages compresses text; this is an approximation).
function serve(dir = APP_DIR, {gzip = false, bytesPerSec = 0, latencyMs = 0, asShipped = false} = {}) {
  const stats = {bytes: 0, requests: []};
  // Optional throttle shared by all connections: one link of bytesPerSec, plus latencyMs before each response.
  let linkFreeAt = 0;
  const send = async (res, body) => {
    if (latencyMs) await new Promise(r => setTimeout(r, latencyMs));
    if (!bytesPerSec) return res.end(body);
    for (let i = 0; i < body.length; i += 16384) {
      const chunk = body.subarray(i, i + 16384), now = Date.now();
      linkFreeAt = Math.max(linkFreeAt, now) + chunk.length / bytesPerSec * 1000;
      await new Promise(r => setTimeout(r, Math.max(0, linkFreeAt - now)));
      res.write(chunk);
    }
    res.end();
  };
  const server = http.createServer((req, res) => {
    let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    if (p.endsWith('/')) p += 'index.html';
    const file = path.join(dir, p);
    if (!file.startsWith(dir) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); return res.end(); }
    let body = fs.readFileSync(file);
    // The full app is what the older suites cover; tests/launch/free.cjs covers it as shipped, with paid services and photo reading off.
    if (/index\.html$/.test(file) && !asShipped) body = Buffer.from(body.toString('utf8').replace('data-services="soon"', 'data-services="open"')
      .replace(/<!--photo--><template>([\s\S]*?)<\/template><!--\/photo-->/g, '<!--photo-->$1<!--/photo-->').replace(/<!--nophoto-->[\s\S]*?<!--\/nophoto-->/g, '').replace("connect-src 'self';", "connect-src 'self' https://api.anthropic.com;"));
    const type = TYPES[path.extname(file)] || 'application/octet-stream';
    const headers = {'Content-Type': type, 'Cache-Control': 'no-store'};
    if (gzip && /text|javascript|json|svg|manifest/.test(type) && /gzip/.test(req.headers['accept-encoding'] || '')) { body = require('zlib').gzipSync(body, {level: 6}); headers['Content-Encoding'] = 'gzip'; }
    stats.bytes += body.length; stats.requests.push([p, body.length]);
    res.writeHead(200, headers);
    send(res, body);
  });
  return new Promise(r => server.listen(0, '127.0.0.1', () => r({server, stats, url: `http://127.0.0.1:${server.address().port}/`, close: () => new Promise(c => server.close(c))})));
}

async function launch() {
  const {chromium} = loadPlaywright();
  const opts = {};
  if (process.env.PW_CHANNEL) opts.channel = process.env.PW_CHANNEL;            // e.g. 'chrome' in CI
  else if (process.env.CHROME_PATH) opts.executablePath = process.env.CHROME_PATH;
  else if (!process.env.CI && fs.existsSync('/usr/bin/google-chrome')) opts.executablePath = '/usr/bin/google-chrome';
  return chromium.launch(opts);
}

// Since UX-2 the app opens on Home; a person reaches the birth form through the कुण्डली tab, and so do the tests.
async function showChartView(page) {
  await page.evaluate(() => { const f = document.getElementById('chartForm'); const panel = f && f.closest('[data-tab-panel]');
    if (panel && panel.hidden) document.querySelector('#tabbar [data-tab="kundali"]')?.click(); });
}

async function openApp(browser, url, lang = 'ne', ctxOpts = {}) {
  const ctx = await browser.newContext({viewport: {width: 1280, height: 900}, serviceWorkers: 'block', ...ctxOpts});
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.addInitScript(l => { try { localStorage.setItem('jyotisha-kundali-lang', l); } catch (_) {} }, lang);
  await page.goto(url, {waitUntil: 'networkidle'});
  await page.waitForFunction(() => !document.getElementById('generate').disabled, null, {timeout: 30000});
  await showChartView(page);
  return {ctx, page, errors};
}

// Order matters: selects that show or hide other fields are set first.
const FIRST = ['calendar', 'timeMode', 'mode', 'riseMode'];

async function fillForm(page, fields) {
  await page.evaluate(({fields, FIRST}) => {
    const f = document.getElementById('chartForm');
    f.reset();
    const fire = el => { el.dispatchEvent(new Event('input', {bubbles: true})); el.dispatchEvent(new Event('change', {bubbles: true})); };
    const set = (n, v) => { const el = f.elements[n]; if (!el) throw new Error('No form field ' + n); el.value = v; fire(el); };
    if (fields.advanced) document.getElementById('advanced').open = true;
    if (fields.manualNakshatra) document.getElementById('manualNakshatra').open = true;
    for (const n of FIRST) if (n in fields) set(n, fields[n]);
    for (const [n, v] of Object.entries(fields)) if (!FIRST.includes(n) && n !== 'advanced' && n !== 'manualNakshatra') set(n, v);
    document.getElementById('error').textContent = '';
    document.getElementById('calculationStatus').textContent = '';
  }, {fields, FIRST});
}

async function generate(page) {
  await showChartView(page);
  await page.click('#generate');
  await page.waitForFunction(() => {
    const s = document.getElementById('calculationStatus').textContent, e = document.getElementById('error').textContent;
    return e.trim() || (s.trim() && !document.getElementById('generate').disabled && !/गणना हुँदै|Calculating|गणना हो रही/.test(s));
  }, null, {timeout: 30000}).catch(() => {});
}

// Everything the app calculates, read from the page. APP_VERSION is masked so that a version bump alone is not a difference.
async function extract(page) {
  return page.evaluate(() => {
    // Tables inside closed <details> have no rendered text; open them while reading, then restore.
    const closed = [...document.querySelectorAll('#results details:not([open])')];
    closed.forEach(d => { d.open = true; });
    try { return read(); } finally { closed.forEach(d => { d.open = false; }); }
    function read() {
    const txt = el => el ? el.innerText.replace(/\s+\n/g, '\n').trim() : null;
    const rows = id => { const b = document.getElementById(id); return b ? [...b.rows].map(r => [...r.cells].map(c => c.innerText.trim())) : null; };
    // Charts are drawn on canvas; their accessible description lists every house with its sign and planets.
    const chartText = id => document.getElementById(id)?.getAttribute('aria-label') ?? null;
    const mask = s => s && s.replace(/[0-9०-९]{4}\.[0-9०-९]{2}\.[0-9०-९]{2}-[A-Za-z0-9०-९.]+/g, '<APP_VERSION>');
    const resultsHidden = document.getElementById('results').hidden;
    return {
      error: document.getElementById('error').textContent.trim(),
      status: document.getElementById('calculationStatus').textContent.trim(),
      resultsShown: !resultsHidden,
      record: txt(document.getElementById('recordLine')),
      metrics: [...document.querySelectorAll('#metrics .metric')].map(m => [m.querySelector('small')?.innerText.trim(), m.querySelector('strong')?.innerText.trim()]),
      planets: rows('planetRows'), houses: rows('houseRows'),
      dashaBasis: txt(document.getElementById('dashaBasis')),
      dasha: rows('dashaRows'), tribhagi: rows('triRows'), yogini: rows('yoginiRows'),
      kp: document.getElementById('kpSection').hidden ? null : rows('kpRows'),
      chart: chartText('chart'), navamsa: chartText('navamsa'),
      audit: [...document.querySelectorAll('#audit li')].map(l => l.innerText.trim()),
      caseRecord: [...document.querySelectorAll('#caseRecord dt')].map(dt => [dt.innerText.trim(), mask(dt.nextElementSibling?.innerText.trim())]),
    };
    }
  });
}

// The browser's own time-zone database decides UTC offsets, so results can depend on the browser build.
// These probes identify rule changes that matter for the test set.
async function tzProbe(browser) {
  const ctx = await browser.newContext(); const page = await ctx.newPage();
  const r = await page.evaluate(() => {
    const off = (zone, iso) => { const d = new Date(iso); const f = new Intl.DateTimeFormat('en-US', {timeZone: zone, timeZoneName: 'longOffset'}); return f.formatToParts(d).find(p => p.type === 'timeZoneName').value; };
    return {
      'America/Vancouver 2029-01-10 (tzdata 2026a+: permanent -07)': off('America/Vancouver', '2029-01-10T16:00:00Z'),
      'Asia/Kathmandu 1985-06-01 (+05:30 before 1986)': off('Asia/Kathmandu', '1985-06-01T06:00:00Z'),
      'Europe/Oslo 1918-09-07': off('Europe/Oslo', '1918-09-07T12:00:00Z'),
    };
  });
  await ctx.close();
  return r;
}

function diff(a, b, at = '') {
  if (JSON.stringify(a) === JSON.stringify(b)) return [];
  if (a && b && typeof a === 'object' && typeof b === 'object') {
    const keys = new Set([...Object.keys(a), ...Object.keys(b)]);
    return [...keys].flatMap(k => diff(a[k], b[k], at + (Array.isArray(a) ? `[${k}]` : `.${k}`)));
  }
  return [{at, expected: a, actual: b}];
}

module.exports = {REPO, APP_DIR, serve, launch, openApp, showChartView, fillForm, generate, extract, diff, tzProbe};
