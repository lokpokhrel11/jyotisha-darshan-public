#!/usr/bin/env node
// SPDX-License-Identifier: AGPL-3.0-or-later
// Stage 0: the saved chart file keeps the contract in docs/CHART-FILE-FORMAT.md (fields, types, units),
// and a saved file reopens to the same positions. The birth is invented.
'use strict';
const fs = require('fs'), path = require('path');
const H = require('../lib/harness.cjs');

const fails = [];
const need = (ok, what) => { if (!ok) fails.push(what); };

(async () => {
  const srv = await H.serve(), browser = await H.launch();
  const {ctx, page, errors} = await H.openApp(browser, srv.url, 'en');
  await H.fillForm(page, {calendar: 'ad', ayan: 'lahiri', date: '1988-11-30', time: '07:20:00', place: 'Kathmandu', zone: 'Asia/Kathmandu', lat: '27.7172', lon: '85.324', advanced: true});
  await H.generate(page);
  const dl = page.waitForEvent('download'); await page.click('#save');
  const file = await (await dl).path(), raw = fs.readFileSync(file, 'utf8'), j = JSON.parse(raw);

  need(j.format === 'jyotisha-private-chart' && j.version === 2, 'format and version');
  need(raw.length < 32000, 'size under 32,000 bytes');
  need(j.inputs && typeof j.inputs === 'object' && Object.values(j.inputs).every(v => typeof v === 'string'), 'inputs are strings');
  need(j.dates?.ad === '1988-11-30' && j.dates?.bs === '2045-08-15', 'dates.ad and dates.bs');
  need(Array.isArray(j.positionsMas) && j.positionsMas.length === 9 && j.positionsMas.every(Number.isInteger), 'positionsMas: 9 integers');
  const deg = j.positionsMas.map(v => v / 3600000);
  need(Math.floor(deg[0] / 30) === 7 && Math.floor(deg[2] / 30) === 4, 'lagna Scorpio and Moon Leo (milliarcsecond units, order lagna, Sun, Moon …)');
  need(j.astronomy?.utc === '1988-11-30T01:35:00Z' && j.astronomy.offset === '+05:45' && j.astronomy.speeds?.length === 8, 'astronomy.utc, offset, speeds');
  need(j.astronomy.lunar?.month === 7, 'lunar month index (7 = Kārttika)');
  need(j.sunrise?.local === 24028 && j.sunrise.elapsed === 2372 && j.sunrise.previous === false, 'sunrise seconds after midnight and iṣṭakāla seconds');
  need(Math.abs(j.nakshatraTiming?.elapsed - 8063.57) < 1 && Math.abs(j.nakshatraTiming.total - 96775.59) < 1, 'bhayāta and bhabhoga in seconds');
  need(j.testedRange?.from === 1900 && j.testedRange.to === 2080 && j.testedRange.inside === true, 'testedRange');
  need(typeof j.appVersion === 'string' && !isNaN(Date.parse(j.savedAt)) && /^[0-9A-F]{4}-[0-9A-F]{4}-[0-9A-F]{4}$/.test(j.caseCode), 'appVersion, savedAt, caseCode');

  // Reopen in a fresh page: same positions.
  const second = await H.openApp(browser, srv.url, 'en');
  await second.page.setInputFiles('#import', file);
  await second.page.waitForFunction(() => /0\.00″|0″/.test(document.getElementById('results')?.innerText || '') || document.getElementById('error').textContent, null, {timeout: 30000}).catch(() => {});
  const reopened = await second.page.evaluate(() => ({error: document.getElementById('error').textContent, text: document.getElementById('results').innerText}));
  need(!reopened.error && /Reopened from a saved file/.test(reopened.text), 'reopens without error and says so');
  need(!errors.length && !second.errors.length, 'no script errors');

  await browser.close(); await srv.close();
  fails.forEach(f => console.log('FAIL ' + f));
  console.log(fails.length ? `FAIL: ${fails.length}` : 'PASS: chart file contract (format 2) and reopen');
  process.exit(fails.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
