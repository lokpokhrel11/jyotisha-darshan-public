#!/usr/bin/env node
// SPDX-License-Identifier: AGPL-3.0-or-later
// Shared-origin script policy check (P0.8).
// Every page under lokpokhrel11.github.io shares one browser origin, so a script on any of them can read the
// app's storage and DOM. Policy: no script, module, worker or frame source from another origin on any covered page.
// This is a static check of the files in the repositories given. It cannot see scripts injected at runtime by a
// browser extension, a compromised account or GitHub itself, so passing it does not prove the origin is free of
// injected script.
//
// Usage: node check_script_policy.cjs <repo dir> [<repo dir> ...]   (writes script-policy-report.json)
'use strict';
const fs = require('fs');
const path = require('path');

const ALLOWED_STYLE_HOSTS = ['fonts.googleapis.com', 'fonts.gstatic.com'];   // stylesheets and fonts only, never script
const ALLOWED_CONNECT = ['api.anthropic.com'];                               // the optional photo reading, by user action
const roots = process.argv.slice(2).length ? process.argv.slice(2) : ['.'];
const SKIP = new Set(['node_modules', '.git', 'out', 'test-results']);

function walk(dir, list = []) {
  for (const n of fs.readdirSync(dir)) {
    if (SKIP.has(n)) continue;
    const p = path.join(dir, n), st = fs.statSync(p);
    if (st.isDirectory()) walk(p, list); else if (/\.(html?|m?js|cjs|css|svg|webmanifest)$/i.test(n)) list.push(p);
  }
  return list;
}
const host = u => { try { return new URL(u).hostname; } catch (_) { return null; } };
const external = u => /^(https?:)?\/\//i.test(u.trim());

const findings = [];   // {severity: 'violation'|'review'|'info', file, line, rule, detail}
const add = (severity, file, text, idx, rule, detail) => findings.push({severity, file, line: text.slice(0, idx).split('\n').length, rule, detail});

for (const root of roots) {
  for (const file of walk(path.resolve(root))) {
    const rel = path.relative(process.cwd(), file);
    if (/(^|[\\/])(tests|tools)[\\/]/.test(path.relative(path.resolve(root), file))) continue;   // development and test code, never loaded by a page
    const text = fs.readFileSync(file, 'utf8');
    const isHtml = /\.html?$/i.test(file), isJs = /\.(m?js|cjs)$/i.test(file);
    if (isHtml) {
      for (const m of text.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
        const src = (m[1].match(/\bsrc\s*=\s*["']([^"']+)["']/i) || [])[1];
        if (src && external(src)) add('violation', rel, text, m.index, 'external-script', src);
        else if (!src && m[2].trim() && !/type\s*=\s*["']application\/(ld\+)?json["']/i.test(m[1])) add('info', rel, text, m.index, 'inline-script', `${m[2].trim().length} chars`);
      }
      for (const m of text.matchAll(/<(iframe|frame|embed|object)\b[^>]*\b(src|data)\s*=\s*["']([^"']+)["']/gi)) if (external(m[3])) add('violation', rel, text, m.index, 'external-frame', m[3]);
      for (const m of text.matchAll(/<link\b[^>]*>/gi)) {
        const href = (m[0].match(/\bhref\s*=\s*["']([^"']+)["']/i) || [])[1] || '', rel_ = (m[0].match(/\brel\s*=\s*["']([^"']+)["']/i) || [])[1] || '';
        if (!external(href)) continue;
        if (/modulepreload|preload/i.test(rel_) && /\bas\s*=\s*["']script/i.test(m[0])) add('violation', rel, text, m.index, 'external-script-preload', href);
        else if (/stylesheet|preconnect|dns-prefetch/i.test(rel_)) add(ALLOWED_STYLE_HOSTS.includes(host(href)) ? 'info' : 'review', rel, text, m.index, 'external-stylesheet', href);
      }
      for (const m of text.matchAll(/\son[a-z]+\s*=\s*["'][^"']*["']/gi)) add('info', rel, text, m.index, 'inline-event-handler', m[0].trim().slice(0, 60));
      if (!/http-equiv\s*=\s*["']Content-Security-Policy/i.test(text)) add('info', rel, text, 0, 'no-csp-meta', 'page has no Content-Security-Policy meta element');
      else { const csp = text.match(/http-equiv\s*=\s*["']Content-Security-Policy["'][^>]*content\s*=\s*["']([^"']+)/i); if (csp && /unsafe-inline|unsafe-eval|\*/.test((csp[1].match(/script-src[^;]*/) || [''])[0])) add('review', rel, text, 0, 'weak-csp-script-src', csp[1].match(/script-src[^;]*/)[0]); }
    }
    if (isJs || isHtml) {
      for (const m of text.matchAll(/\bimport\s*\(\s*["'`]((?:https?:)?\/\/[^"'`]+)/g)) add('violation', rel, text, m.index, 'external-dynamic-import', m[1]);
      for (const m of text.matchAll(/\bimport\s[^;'"]*from\s*["']((?:https?:)?\/\/[^"']+)/g)) add('violation', rel, text, m.index, 'external-static-import', m[1]);
      for (const m of text.matchAll(/importScripts\s*\(([^)]*)\)/g)) if (/https?:\/\//.test(m[1])) add('violation', rel, text, m.index, 'external-importScripts', m[1]);
      for (const m of text.matchAll(/new\s+(Shared)?Worker\s*\(\s*["'`]((?:https?:)?\/\/[^"'`]+)/g)) add('violation', rel, text, m.index, 'external-worker', m[2]);
      for (const m of text.matchAll(/createElement\s*\(\s*["']script["']\s*\)/g)) add('review', rel, text, m.index, 'script-element-created', 'check what src it receives');
      for (const m of text.matchAll(/\beval\s*\(|new\s+Function\s*\(/g)) add('review', rel, text, m.index, 'eval-or-function', m[0]);
      for (const m of text.matchAll(/\bfetch\s*\(\s*["'`](https?:\/\/[^"'`]+)/g)) add(ALLOWED_CONNECT.includes(host(m[1])) ? 'info' : 'review', rel, text, m.index, 'external-fetch', m[1]);
      for (const m of text.matchAll(/\.innerHTML\s*[+]?=/g)) add('info', rel, text, m.index, 'innerHTML-assignment', 'possible injection path if fed untrusted text');
    }
  }
}
const count = s => findings.filter(f => f.severity === s).length;
const report = {checked: roots.map(r => path.resolve(r)), generated: new Date().toISOString(),
  limits: 'Static scan of repository files. Does not cover other repositories on the same origin, runtime injection, browser extensions or the hosting platform.',
  summary: {violations: count('violation'), review: count('review'), info: count('info')}, findings};
fs.writeFileSync('script-policy-report.json', JSON.stringify(report, null, 1));
console.log(`script policy: ${report.summary.violations} violations, ${report.summary.review} to review, ${report.summary.info} informational`);
for (const f of findings.filter(f => f.severity !== 'info')) console.log(`  ${f.severity.toUpperCase()} ${f.rule} ${f.file}:${f.line} ${f.detail}`);
const byRule = {}; for (const f of findings.filter(f => f.severity === 'info')) byRule[f.rule] = (byRule[f.rule] || 0) + 1;
console.log('  informational by rule:', JSON.stringify(byRule));
process.exit(report.summary.violations ? 1 : 0);
