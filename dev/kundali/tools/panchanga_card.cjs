#!/usr/bin/env node
// SPDX-License-Identifier: AGPL-3.0-or-later
// Image cards (1080×1350, for Instagram and WhatsApp) from a daily_panchanga.py JSON file.
//   node tools/panchanga_card.cjs OUT_DIR/panchanga-YYYY-MM-DD.json
// Writes panchanga-YYYY-MM-DD.{ne,en,hi}.png beside it, in the site's fonts and colours.
'use strict';
const fs = require('fs'), path = require('path');
const {chromium} = require('playwright');
const REPO = path.resolve(__dirname, '../../..');
const file = path.resolve(process.argv[2] || '');
if (!fs.existsSync(file)) { console.error('usage: node tools/panchanga_card.cjs path/to/panchanga-YYYY-MM-DD.json'); process.exit(2); }
const data = JSON.parse(fs.readFileSync(file, 'utf8'));
const fontsCss = fs.readFileSync(path.join(REPO, 'fonts/fonts.css'), 'utf8').replace(/url\(([^)]+)\)/g, (m, f) => `url(file://${path.join(REPO, 'fonts', f)})`);
const esc = s => s.replace(/[&<>]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;'})[c]);

function html(text, lang) {
  const lines = text.trim().split('\n');
  const [title, ...rest] = lines;
  const foot = rest.pop();
  const body = rest.map(l => l === '' ? '<div class="gap"></div>' : /:$/.test(l) ? `<h2>${esc(l.slice(0, -1))}</h2>` : `<p>${esc(l).replace(/^([^:]+): /, '<b>$1:</b> ')}</p>`).join('');
  return `<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><style>${fontsCss}
  html,body{margin:0;width:1080px;height:1350px}
  body{background:#F7F2E8;color:#1d2230;font-family:${lang === 'en' ? '"Inter","Noto Sans Devanagari"' : '"Noto Sans Devanagari","Inter"'},sans-serif;display:flex;flex-direction:column;box-sizing:border-box;padding:70px 80px}
  .brand{color:#8E2C1F;font:600 30px "Noto Serif Devanagari","EB Garamond",serif;letter-spacing:.02em}
  h1{font:600 52px/1.25 "Noto Serif Devanagari","EB Garamond",serif;margin:18px 0 26px;border-bottom:3px solid #C99A3B;padding-bottom:22px}
  h2{font-size:30px;margin:6px 0 8px;color:#8E2C1F}
  p{font-size:31px;line-height:1.45;margin:2px 0}b{font-weight:600}.gap{height:20px}
  .foot{margin-top:auto;font-size:22px;color:#5b6070;border-top:1px solid #ddd3c2;padding-top:16px}
  </style></head><body><div class="brand">${lang === 'en' ? 'Jyotisha Darshan' : 'ज्योतिष दर्शन'}</div><h1>${esc(title)}</h1>${body}<div class="foot">${esc(foot)}</div></body></html>`;
}

(async () => {
  const browser = await chromium.launch(process.env.PW_CHANNEL ? {channel: process.env.PW_CHANNEL} : {});
  const page = await browser.newPage({viewport: {width: 1080, height: 1350}});
  for (const [lang, text] of Object.entries(data.text)) {
    await page.setContent(html(text, lang), {waitUntil: 'load'});
    await page.evaluate(() => document.fonts.ready);
    const out = file.replace(/\.json$/, `.${lang}.png`);
    await page.screenshot({path: out});
    const over = await page.evaluate(() => document.documentElement.scrollHeight > 1350);
    console.log(path.basename(out) + (over ? ' (TEXT TOO LONG FOR THE CARD)' : ''));
    if (over) process.exitCode = 1;
  }
  await browser.close();
})();
