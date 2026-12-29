// SPDX-License-Identifier: AGPL-3.0-or-later
// नामकरण: once a chart is made, show the nāmākṣara (the syllable of the birth nakṣatra's pāda) and the
// letters of the Moon sign. The name list itself is written by Lok Raj Pokhrel in the paid package.
import {L} from './i18n.js';

// The four syllables of every pāda whose part of the zodiac falls in a sign (9 pādas to a sign).
export function signLetters(nakshatras, sign) {
  const out = [];
  for (let p = sign * 9; p < sign * 9 + 9; p++) out.push(nakshatras[Math.floor(p / 4)].syll[p % 4]);
  return out;
}

export function initNamakaran(E) {
  const {byId, nep, signs, nakshatras, signSize, getPatrika} = E;
  const out = byId('namaOut');
  if (!out) return;
  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text !== undefined && text !== null) n.textContent = text; return n; };
  function render() {
    const d = getPatrika();
    out.replaceChildren();
    if (!d) {
      const p = el('p', 'nama-empty', L('पहिले कुण्डली खण्डमा बच्चाको जन्म मिति, समय र स्थानबाट कुण्डली बनाउनुहोस्। त्यसपछि नामाक्षर यहाँ देखिन्छ।', 'First make the baby\'s chart in the chart tab from the date, time and place of birth. The name syllable then appears here.', 'पहले कुंडली खंड में बच्चे की जन्म तिथि, समय और स्थान से कुंडली बनाएँ। फिर नामाक्षर यहाँ दिखेगा।'));
      const a = el('a', 'feature-btn', L('कुण्डली बनाउनुहोस्', 'Make the chart', 'कुंडली बनाएँ')); a.href = '#chartForm';
      out.append(p, a);
      return;
    }
    const sign = Math.floor(d.moon / signSize), syll = d.mansion.syll[d.pada];
    const box = el('div', 'nama-box');
    box.append(el('p', 'nama-label', L('नामाक्षर', 'Name syllable (nāmākṣara)', 'नामाक्षर')), el('p', 'nama-syll', syll));
    const facts = el('dl', 'nama-facts');
    const row = (k, v) => facts.append(el('dt', null, k), el('dd', null, v));
    if (d.record.name) row(L('नाम (कुण्डलीमा)', 'Name in the chart', 'नाम (कुंडली में)'), d.record.name);
    row(L('जन्म नक्षत्र · पाउ', 'Birth nakṣatra · pāda', 'जन्म नक्षत्र · चरण'), d.mansion.name + ' · ' + nep(d.pada + 1));
    row(L('नक्षत्रका चार अक्षर', 'The nakṣatra\'s four syllables', 'नक्षत्र के चार अक्षर'), d.mansion.syll.join(' · '));
    row(L('जन्मराशि', 'Moon sign', 'जन्म राशि'), signs[sign]);
    row(L('राशिका अक्षर', 'Letters of the Moon sign', 'राशि के अक्षर'), signLetters(nakshatras, sign).join(' · '));
    out.append(box, facts, el('p', 'hint', L('परम्परामा नाम जन्म नक्षत्रको पाउको अक्षरबाट सुरु गरिन्छ। राशिका अन्य अक्षर पनि प्रयोग गर्ने चलन छ।', 'Tradition starts the name with the syllable of the birth nakṣatra\'s pāda. The other letters of the Moon sign are also used.', 'परंपरा में नाम जन्म नक्षत्र के चरण के अक्षर से शुरू किया जाता है। राशि के अन्य अक्षर भी प्रयोग करने की परंपरा है।')));
  }
  window.addEventListener('chartready', render);
  window.addEventListener('chartinvalidated', render);
  window.addEventListener('langchange', () => setTimeout(render, 0));
  render();
}
