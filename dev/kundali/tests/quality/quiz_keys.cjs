#!/usr/bin/env node
// SPDX-License-Identifier: AGPL-3.0-or-later
// Phase 4: learning modules and quizzes. Checks the answer keys of the chapter 1 quiz and chapter 2 practice
// exam in both editions: every key points at an existing option, the Nepali and English editions have the same
// questions in the same order with the same key, and the questions that can be computed (angles, counts,
// sign lords, house counting) are recomputed here from first principles, without the course code.
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const REPO = path.resolve(__dirname, '../../../..');

function arrays(file) {
  const s = fs.readFileSync(path.join(REPO, file), 'utf8');
  const grab = name => { const a = s.indexOf(`const ${name}=[`); if (a < 0) return null; let i = s.indexOf('[', a), depth = 0, q = null;
    for (let j = i; j < s.length; j++) { const c = s[j];
      if (q) { if (c === '\\') j++; else if (c === q) q = null; continue; }
      if (c === '"' || c === "'" || c === '`') q = c; else if (c === '[') depth++; else if (c === ']' && --depth === 0) return vm.runInNewContext('(' + s.slice(i, j + 1) + ')'); } };
  const c1 = grab('questions').map(q => ({unit: q.unit, q: q.q, options: q.options, correct: q.correct}));
  const c2 = grab('chapter2Questions').map(q => ({unit: q[0], q: q[1], options: q[2], correct: q[3]}));
  return {c1, c2};
}

const DEV = '०१२३४५६७८९', toDev = n => String(n).replace(/\d/g, d => DEV[d]);
const SIGNS = ['मेष', 'वृष', 'मिथुन', 'कर्कट', 'सिंह', 'कन्या', 'तुला', 'वृश्चिक', 'धनु', 'मकर', 'कुम्भ', 'मीन'];
const LORDS = ['मङ्गल', 'शुक्र', 'बुध', 'चन्द्र', 'सूर्य', 'बुध', 'शुक्र', 'मङ्गल', 'बृहस्पति', 'शनि', 'शनि', 'बृहस्पति'];
const ORD = ['पहिलो', 'दोस्रो', 'तेस्रो', 'चौथो', 'पाँचौँ', 'छैटौँ', 'सातौँ', 'आठौँ', 'नवौँ', 'दशौँ', 'एघारौँ', 'बाह्रौँ'];
const sign = name => SIGNS.indexOf(name);

// Independent answers for the computable Nepali questions, keyed by a fragment of the question.
const RULES = [
  [/३६०° लाई ३० तिथिमा/, () => '१२°'],
  [/एक अंशमा कति कला/, () => '६०'],
  [/वारहरूको सङ्ख्या/, () => '७'],
  [/नक्षत्र कति\?/, () => '२७'],
  [/कति पाउ/, () => '४'],
  [/सूर्यको भोगांश ३५०° र चन्द्रमाको १४°/, () => toDev(((14 - 350) % 360 + 360) % 360) + '°'],
  [/कोणीय अन्तर ठीक १८०°/, () => 'कृष्ण प्रतिपदा'],    // 180/12 = 15 tithis complete: the 16th is Kṛṣṇa pratipadā
  [/एक नक्षत्रको कोणीय विस्तार/, () => '१३°२०′'],
  [/एक चरणको कोणीय विस्तार/, () => '३°२०′'],
  [/भोगांश ठीक १३°२०′/, () => 'भरणी पहिलो'],
  [/करणका प्रकार जम्मा/, () => '११'],
  [/^(\S+) राशिको स्वामी को हो/, m => LORDS[sign(m[1])]],
  [/^(\S+) लग्नमा (\S+) भावमा कुन राशि/, m => SIGNS[(sign(m[1]) + ORD.indexOf(m[2])) % 12]],
  [/^(\S+) लग्नमा (\S+) राशिमा बसेको ग्रह कुन भावमा/, m => ORD[(sign(m[2]) - sign(m[1]) + 12) % 12]],
  [/केन्द्र भावहरूको सही समूह/, () => '१, ४, ७, १०'],
];

const ne = arrays('public-preview.js'), en = arrays('en/public-preview.js');
const problems = []; let computed = 0;
for (const [name, a, b] of [['chapter 1 quiz', ne.c1, en.c1], ['chapter 2 exam', ne.c2, en.c2]]) {
  if (a.length !== b.length) problems.push(`${name}: ${a.length} Nepali questions, ${b.length} English`);
  a.forEach((q, i) => {
    if (!(q.correct >= 0 && q.correct < q.options.length)) problems.push(`${name} ne #${i + 1}: key out of range`);
    if (new Set(q.options).size !== q.options.length) problems.push(`${name} ne #${i + 1}: repeated option`);
    const e = b[i];
    if (e && !(e.correct >= 0 && e.correct < e.options.length)) problems.push(`${name} en #${i + 1}: key out of range`);
    if (e && e.correct !== q.correct) problems.push(`${name} #${i + 1}: Nepali key ${q.correct}, English key ${e.correct} («${q.q.slice(0, 50)}»)`);
    if (e && e.options.length !== q.options.length) problems.push(`${name} #${i + 1}: option counts differ`);
    for (const [re, f] of RULES) { const m = q.q.match(re); if (!m) continue;
      const want = f(m); computed++;
      if (q.options[q.correct] !== want) problems.push(`${name} ne #${i + 1}: key says «${q.options[q.correct]}», computed «${want}» («${q.q.slice(0, 60)}»)`);
      break; }
  });
}
const total = ne.c1.length + ne.c2.length;
fs.writeFileSync(path.join(__dirname, 'quiz-last-run.json'), JSON.stringify({questions: total, computed, problems}, null, 1));
console.log(`quizzes: ${total} questions per edition, ${computed} recomputed independently, ${problems.length} problems`);
problems.forEach(p => console.log('  ' + p));
process.exit(problems.length ? 1 : 0);
