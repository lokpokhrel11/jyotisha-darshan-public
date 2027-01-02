// SPDX-License-Identifier: AGPL-3.0-or-later
// जन्मपत्रिका PDF: the chart already shown on screen, laid out as eleven A4 sheets in the scroll design
// (Gaṇeśa cover, Jaini headings, maroon and gold border). Built on demand and printed with the browser's
// print dialog, or turned into a PDF file by pdf-file.js. Nothing is calculated here that the app does not
// already show: every value comes from the last display() through getPatrika().
import {CHECKOUT, PRIORITY, payFrom, payLink, refFor, refState, setPayFrom, useRef, dollarPrice} from './checkout.js';
import {nepalBank} from './nepal-qr.js';
import {pdfFile} from './pdf-file.js';
import {searchGotra, gotraPhrase, badText} from './gotras.js';
import {narrative, purnimanta, ayanaOf, seasonOf, PERSON} from './patrika-sanskrit.js';
import {L, lang, names} from './i18n.js';
import {mahadashas, DASHA_ORDER, DASHA_YEARS, runningIndex, todayLocal} from './milan-calc.js';
const GANESHA_URL = new URL('./patrika-ganesha.jpg', import.meta.url).href;
const KALASH_URL = new URL('./patrika-kalash.png', import.meta.url).href;

const SHEETS = 11;
// Avakahaḍā data by nakṣatra (0 = Aśvinī … 26 = Revatī).
const GANA = [0,1,2,1,0,1,0,0,2,2,1,1,0,2,0,2,0,2,2,1,1,0,2,2,1,1,0];          // 0 deva, 1 manuṣya, 2 rākṣasa
const NADI = [0,1,2,2,1,0,0,1,2,2,1,0,0,1,2,2,1,0,0,1,2,2,1,0,0,1,2];          // 0 ādi, 1 madhya, 2 antya
const YONI = [0,1,2,3,3,4,5,2,5,6,6,7,8,9,8,9,10,10,4,11,12,11,13,0,13,7,1];
const VARNA = [1,2,3,0,1,2,3,0,1,2,3,0];                                       // by Moon sign: 0 brāhmaṇa … 3 śūdra

export function initPatrika(E) {
  const {byId, nep, signs, planets, planetShort, nakshatras, dashaOrder, unit, cycle, signSize, padaSize, mod, inSign, duration, formatClock, ayanNames, getPatrika, kpChain, dmsText, sweReady, practiceText} = E;
  // Paid services switched off: nothing is sold, but a code that was already bought still opens its PDF.
  const SOON = document.documentElement.dataset.services === 'soon';
  const button = byId('patrikaBtn');
  if (!button) return;
  const sync = () => { button.hidden = !getPatrika(); };
  window.addEventListener('chartready', sync);
  window.addEventListener('langchange', () => { sync(); dialog?.close(); });
  sync();

  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text !== undefined && text !== null) n.textContent = text; return n; };
  const ganaName = i => [L('देव','Deva','देव'), L('मनुष्य','Manuṣya','मनुष्य'), L('राक्षस','Rākṣasa','राक्षस')][i];
  const nadiName = i => [L('आदि','Ādi','आदि'), L('मध्य','Madhya','मध्य'), L('अन्त्य','Antya','अंत्य')][i];
  const yoniName = i => [L('अश्व','Horse','अश्व'), L('गज','Elephant','गज'), L('मेष','Ram','मेष'), L('सर्प','Serpent','सर्प'), L('श्वान','Dog','श्वान'), L('मार्जार','Cat','मार्जार'), L('मूषक','Rat','मूषक'), L('गौ','Cow','गौ'), L('महिष','Buffalo','महिष'), L('व्याघ्र','Tiger','व्याघ्र'), L('मृग','Deer','मृग'), L('वानर','Monkey','वानर'), L('नकुल','Mongoose','नकुल'), L('सिंह','Lion','सिंह')][i];
  const varnaName = i => [L('ब्राह्मण','Brāhmaṇa','ब्राह्मण'), L('क्षत्रिय','Kṣatriya','क्षत्रिय'), L('वैश्य','Vaiśya','वैश्य'), L('शूद्र','Śūdra','शूद्र')][i];
  // Vaśya by Moon sign; Sagittarius and Capricorn change at 15°.
  const vashya = (sign, deg) => {
    const c = [L('चतुष्पद','Quadruped','चतुष्पद'), L('मानव','Human','मानव'), L('जलचर','Water','जलचर'), L('वनचर','Wild','वनचर'), L('कीट','Insect','कीट')];
    if (sign === 8) return c[deg < 15 ? 1 : 0];
    if (sign === 9) return c[deg < 15 ? 0 : 2];
    return c[[0,0,1,2,3,1,1,4,0,0,1,2][sign]];
  };

  // Sign of a longitude (milliarcseconds) in a divisional chart, Parāśara rules.
  const varga = (lon, n) => {
    const s = Math.floor(mod(lon, cycle) / signSize), d = (mod(lon, cycle) % signSize) / unit, odd = s % 2 === 0;
    switch (n) {
      case 1: return s;
      case 2: return odd ? (d < 15 ? 4 : 3) : (d < 15 ? 3 : 4);
      case 3: return (s + 4 * Math.floor(d / 10)) % 12;
      case 7: return ((odd ? s : s + 6) + Math.floor(d * 7 / 30)) % 12;
      case 9: return Math.floor(mod(lon, cycle) / padaSize) % 12;
      case 10: return ((odd ? s : s + 8) + Math.floor(d / 3)) % 12;
      case 12: return (s + Math.floor(d / 2.5)) % 12;
      case 30: return odd ? (d < 5 ? 0 : d < 10 ? 10 : d < 18 ? 8 : d < 25 ? 2 : 6) : (d < 5 ? 1 : d < 12 ? 5 : d < 20 ? 11 : d < 25 ? 9 : 7);
    }
  };

  // North Indian chart as SVG: house 1 at the top diamond, sign numbers and planet abbreviations in each house.
  const CENTERS = [[50,28],[25,11],[11,25],[26,50],[11,75],[25,89],[50,72],[75,89],[89,75],[74,50],[89,25],[75,11]];
  const NS = 'http://www.w3.org/2000/svg';
  const svg = (tag, attrs, text) => { const n = document.createElementNS(NS, tag); for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v); if (text) n.textContent = text; return n; };
  function chart(size, title, ascSign, bodies) {
    const box = el('figure', 'pj-chart');
    box.style.width = size + 'px';
    const s = svg('svg', {viewBox: '0 0 100 100', width: size, height: size, role: 'img', 'aria-label': title});
    s.append(svg('rect', {x: .6, y: .6, width: 98.8, height: 98.8, fill: '#F7EEDB', stroke: '#7A1F1F', 'stroke-width': 1.1}));
    s.append(svg('path', {d: 'M.6 .6 L99.4 99.4 M99.4 .6 L.6 99.4 M50 .6 L99.4 50 L50 99.4 L.6 50 Z', fill: 'none', stroke: '#7A1F1F', 'stroke-width': .6}));
    const big = size > 400;
    for (let h = 0; h < 12; h++) {
      const sign = (ascSign + h) % 12, [x, y] = CENTERS[h], diamond = h % 3 === 0;
      const inside = bodies.filter(b => b.sign === sign).map(b => b.label);
      const per = diamond ? 3 : 2, lines = Math.ceil(inside.length / per);
      const lineH = big ? 4.6 : 5.4, numH = big ? 3.2 : 3.6;
      // Keep the sign number and planets inside the frame in the narrow top and bottom triangles.
      const top = Math.min(Math.max(y - (lines > 1 ? 4 : 2), numH + 5), 97 - lines * lineH);
      s.append(svg('text', {x, y: top - numH, 'text-anchor': 'middle', 'font-size': big ? 3.6 : 4.4, fill: '#8E2C1F', 'font-weight': 600}, nep(sign + 1)));
      for (let i = 0; i < lines; i++) s.append(svg('text', {x, y: top + 2.6 + i * lineH, 'text-anchor': 'middle', 'font-size': big ? 4.1 : 4.8, fill: '#1F1A14'}, inside.slice(i * per, i * per + per).join(' ')));
    }
    box.append(s, el('figcaption', null, title));
    return box;
  }

  // Sheets 8–10 carry long tables, so they use a tighter table style.
  function page(n, inner, total = SHEETS, compact = total === SHEETS && n >= 8 && n <= 10) {
    const p = el('section', 'pj-page' + (compact ? ' pj-compact' : ''));
    p.append(el('div', 'pj-band pj-left'), el('div', 'pj-band pj-right'), el('div', 'pj-rule pj-left'), el('div', 'pj-rule pj-right'));
    if (n === 1) p.append(el('div', 'pj-cap pj-top'), el('div', 'pj-caprule pj-top'));
    if (n === total) p.append(el('div', 'pj-cap pj-bottom'), el('div', 'pj-caprule pj-bottom'));
    if (n === 1) p.classList.add('pj-first'); if (n === total) p.classList.add('pj-last');
    const body = el('div', 'pj-body'); body.append(...inner); p.append(body);
    p.append(el('div', 'pj-num', L('पाना ', 'Sheet ', 'पृष्ठ ') + nep(n) + ' / ' + nep(total)));
    return p;
  }
  const heading = (text, sub) => { const w = el('div', 'pj-head'); w.append(el('h2', null, '॥ ' + text + ' ॥')); if (sub) w.append(el('p', null, sub)); return w; };
  const divider = () => { const d = el('div', 'pj-divider'); d.setAttribute('aria-hidden', 'true'); d.append(el('span'), el('i'), el('span')); return d; };
  const fields = rows => { const w = el('dl', 'pj-fields'); for (const [k, v] of rows) { w.append(el('dt', null, k), el('dd', null, v || '')); } return w; };
  function table(head, rows, widths) {
    const t = el('table', 'pj-table');
    if (head) { const tr = t.createTHead().insertRow(); head.forEach((h, i) => { const th = el('th', null, h); th.scope = 'col'; if (widths) th.style.width = widths[i] + '%'; tr.append(th); }); }
    const tb = t.createTBody();
    for (const r of rows) { const tr = tb.insertRow(); r.forEach((c, i) => { const cell = el(i === 0 ? 'th' : 'td', null, c); if (i === 0) cell.scope = 'row'; if (!head && widths) cell.style.width = widths[i] + '%'; tr.append(cell); }); }
    return t;
  }

  // Four-column fact tables: the third column is a heading as well.
  const rowHeads = t => { for (const tr of t.tBodies[0].rows) { const c = tr.cells[2], th = el('th', null, c.textContent); th.scope = 'row'; if (c.style.width) th.style.width = c.style.width; c.replaceWith(th); } return t; };
  const hours = sec => { const m = Math.round(sec / 60); return nep(Math.floor(m / 60)) + L(' घण्टा ', ' h ', ' घंटे ') + nep(m % 60) + L(' मिनेट', ' min', ' मिनट'); };

  // Round vermilion seal: name around the ring, an eight-petal lotus in the centre.
  function seal() {
    const s = svg('svg', {viewBox: '0 0 160 160', width: 150, height: 150, role: 'img', 'aria-label': L('ज्योतिष दर्शनको छाप', 'Seal of Jyotisha Darshan', 'ज्योतिष दर्शन की मुहर'), class: 'pj-seal'});
    const ink = '#B5432B';
    s.append(svg('circle', {cx: 80, cy: 80, r: 76, fill: 'none', stroke: ink, 'stroke-width': 3}));
    s.append(svg('circle', {cx: 80, cy: 80, r: 70, fill: 'none', stroke: ink, 'stroke-width': 1}));
    s.append(svg('circle', {cx: 80, cy: 80, r: 44, fill: 'none', stroke: ink, 'stroke-width': 1.4}));
    const defs = svg('defs', {});
    defs.append(svg('path', {id: 'pjSealTop', d: 'M 22 80 A 58 58 0 0 1 138 80'}), svg('path', {id: 'pjSealBottom', d: 'M 26 80 A 54 54 0 0 0 134 80'}));
    s.append(defs);
    const ring = (href, text, size) => { const t = svg('text', {'font-size': size, fill: ink, 'text-anchor': 'middle', 'letter-spacing': lang === 'en' ? 1.5 : 0}); const tp = svg('textPath', {href: '#' + href, startOffset: '50%'}, text); t.append(tp); return t; };
    // A licensed jyotiṣī's seal carries their own words; the ring shrinks the type for longer text.
    const fit = (t, base) => Math.max(8, Math.min(base, Math.round(base * 14 / Math.max(14, [...t].length))));
    const top = ownName() ? (pro.sealTop || pro.name) : L('ज्योतिष दर्शन', 'JYOTISHA DARSHAN', 'ज्योतिष दर्शन');
    const bottom = ownName() ? (pro.sealBottom || L('ज्योतिष', 'JYOTISHA', 'ज्योतिष')) : L('कुण्डली कक्ष', 'KUNDALI KAKSHA', 'कुंडली कक्ष');
    s.append(ring('pjSealTop', top, fit(top, lang === 'en' ? 13 : 17)));
    s.append(ring('pjSealBottom', bottom, fit(bottom, lang === 'en' ? 11 : 14)));
    s.append(svg('circle', {cx: 23, cy: 80, r: 2.4, fill: ink}), svg('circle', {cx: 137, cy: 80, r: 2.4, fill: ink}));
    for (let i = 0; i < 8; i++) s.append(svg('path', {d: 'M80 80 C72 66 74 52 80 44 C86 52 88 66 80 80 Z', fill: i % 2 ? 'none' : ink, 'fill-opacity': .18, stroke: ink, 'stroke-width': 1.2, transform: 'rotate(' + i * 45 + ' 80 80)'}));
    s.append(svg('circle', {cx: 80, cy: 80, r: 9, fill: '#F1E6CC', stroke: ink, 'stroke-width': 1.4}), svg('text', {x: 80, y: 84, 'text-anchor': 'middle', 'font-size': 11, fill: ink}, 'श्री'));
    return s;
  }
  // Lok Pokhrel's name as a signature mark (Jyo./Pro. = Jyotiṣī / Professor), with the role it stands for.
  function signature() {
    const w = el('div', 'pj-sign');
    const ink = el('div', 'pj-sign-ink');
    ink.append(el('span', 'pj-sign-name', ownName() ? pro.name : L('लोकराज पोख्रेल', 'Lok Raj Pokhrel', 'लोकराज पोख्रेल')));
    // Pen stroke: a long underline that loops back under the name, as a hand-made signature ends.
    const flourish = svg('svg', {viewBox: '0 0 260 40', width: 260, height: 40, 'aria-hidden': 'true', class: 'pj-sign-stroke'});
    flourish.append(svg('path', {d: 'M6 22 C46 12 92 30 140 20 C178 12 214 10 246 14 C254 15 252 24 240 26 C200 32 150 30 118 34', fill: 'none', stroke: '#1E3466', 'stroke-width': 1.8, 'stroke-linecap': 'round', 'stroke-linejoin': 'round'}));
    ink.append(flourish);
    // Under the signature: the full name in print, with the title, then the role.
    if (ownName()) w.append(ink, el('span', 'pj-sign-printed', (pro.title ? pro.title + ' ' : '') + pro.name), el('span', 'pj-sign-role', pro.role || L('ज्योतिषी', 'Jyotiṣī', 'ज्योतिषी')), el('span', 'pj-sign-role pj-credit', L('कुण्डली कक्षमा तयार', 'Prepared with Kundali Kaksha', 'कुंडली कक्ष में तैयार')));
    else w.append(ink, el('span', 'pj-sign-printed', L('ज्यो./प्रा. लोकराज पोख्रेल', 'Jyo./Pro. Lok Raj Pokhrel', 'ज्यो./प्रा. लोकराज पोख्रेल')), el('span', 'pj-sign-role', L('प्रस्तुतकर्ता · ज्योतिष दर्शन', 'Presented by · Jyotisha Darshan', 'प्रस्तुतकर्ता · ज्योतिष दर्शन')));
    return w;
  }

  // Names for the cover, typed in the order window. Kept in memory only, never saved or sent.
  // They belong to one chart. Every chart made or opened has its own session number, so names typed for one are never
  // offered for another, not even for a birth with the same details. The chart's own name is offered once, when the
  // window first opens; after that an empty box means empty, and stays so.
  let extra = {}, extraFor = null, varshaExtra = {}, varshaFor = null, milanExtra = {}, milanFor = null;
  const patrikaNames = d => { if (extraFor !== d.session) { extraFor = d.session; extra = {name: d.record.name || '', father: '', mother: '', gotra: '', sex: '', gotraMode: '', gotraOk: false}; } return extra; };
  // Gotra as it may be printed. Typed text counts only after the family has ticked that it is theirs.
  const gotraOf = x => x.gotraMode === 'hide' ? {hide: true} : x.gotraMode === 'unknown' ? {text: 'अज्ञातम्'} : x.gotra && x.gotraOk && !badText(x.gotra) ? {text: x.gotra, known: x.gotra} : {text: ''};
  const varshaNames = v => { if (varshaFor !== v.session) { varshaFor = v.session; varshaExtra = {name: v.record.name || ''}; } return varshaExtra; };
  const milanNames = m => { if (milanFor !== m.session) { milanFor = m.session; milanExtra = {groom: m.groom.name || '', bride: m.bride.name || '', groomGotra: '', brideGotra: ''}; } return milanExtra; };
  window.addEventListener('chartinvalidated', () => { extra = {}; varshaExtra = {}; extraFor = varshaFor = null; });
  function build(d) {
    patrikaNames(d);
    const n = names(), {record, dates, position, all, houses, mansion, pada, moon, metadata, rise, period, lunar, saka, periods} = d;
    const moonSign = Math.floor(moon / signSize), moonDeg = (moon % signSize) / unit, nak = Math.floor(d.step / 4);
    const asc = Math.floor(position[0] / signSize);
    const bodies = vg => all.map(p => ({sign: varga(p.value, vg), label: planetShort[p.index]}));
    const ascOf = vg => varga(position[0], vg);
    const showBs = dates.bs && (lang === 'ne' || record.calendar === 'bs');
    const birthplace = metadata?.birthplace || record.place || '';
    const root = el('div', 'pj-doc'); root.lang = lang === 'en' ? 'en' : lang;
    const gotra = gotraOf(extra), ix = d.index, sunSign = Math.floor(position[1] / signSize), month = lunar ? purnimanta(lunar, ix.tithi) : null;
    const H = (sa, en) => L(sa, en, sa);   // headings are Sanskrit in the Nepali and Hindi editions
    const leapWord = k => k === 'adhika' ? L('अधिक ', 'Adhika ', 'अधिक ') : k === 'nija' ? L('निज (शुद्ध) ', 'Nija (true) ', 'निज (शुद्ध) ') : '';
    const ayanaName = [L('उत्तरायण', 'Uttarāyaṇa', 'उत्तरायण'), L('दक्षिणायन', 'Dakṣiṇāyana', 'दक्षिणायन')][ayanaOf(sunSign)];
    const seasonName = [L('वसन्त', 'Vasanta (spring)', 'वसंत'), L('ग्रीष्म', 'Grīṣma (summer)', 'ग्रीष्म'), L('वर्षा', 'Varṣā (rains)', 'वर्षा'), L('शरद्', 'Śarad (autumn)', 'शरद'), L('हेमन्त', 'Hemanta (early winter)', 'हेमंत'), L('शिशिर', 'Śiśira (late winter)', 'शिशिर')][seasonOf(sunSign)];

    // 1 · cover
    // Cover art: Raja Ravi Varma's Riddhi-Siddhi Ganapati (public domain) in a gold frame between two kalaśas (photograph, mirrored on the right).
    const art = el('div', 'pj-art');
    const frame = el('figure', 'pj-ganesha');
    const img = el('img'); img.src = GANESHA_URL; img.alt = L('ऋद्धि सिद्धि गणपति', 'Riddhi-Siddhi Ganapati', 'ऋद्धि सिद्धि गणपति');
    frame.append(img);
    const kalash = mirror => { const k = el('img', 'pj-kalash' + (mirror ? ' pj-mirror' : '')); k.src = KALASH_URL; k.alt = ''; return k; };
    art.append(kalash(false), frame, kalash(true));
    root.append(page(1, [
      art,
      el('p', 'pj-invocation', '॥ श्रीगणेशाय नमः ॥'),
      el('p', 'pj-invocation2', '॥ श्रीसरस्वत्यै नमः ॥  ॥ श्रीगुरुभ्यो नमः ॥'),
      divider(),
      (() => { const v = el('p', 'pj-verse'); v.append('जननी जन्मसौख्यानां वर्धनी कुलसम्पदाम् ।', el('br'), 'पदवी पूर्वपुण्यानां लिख्यते जन्मपत्रिका ॥'); return v; })(),
      divider(),
      el('h1', 'pj-title', L('॥ अथ जन्मपत्रिका ॥', 'Janmapatrikā', '॥ अथ जन्मपत्रिका ॥')),
      fields([[L('जातकको नाम', 'Name', 'जातक का नाम'), extra.name], [L('पिताको नाम', 'Father\'s name', 'पिता का नाम'), extra.father], [L('माताको नाम', 'Mother\'s name', 'माता का नाम'), extra.mother], ...(gotra.hide ? [] : [[L('गोत्र', 'Gotra', 'गोत्र'), gotra.text]])]),
      el('p', 'pj-blessing', '॥ शुभमस्तु ॥')
    ]));

    // 2 · the birth statement in Sanskrit, its meaning, and the family
    const sex = extra.sex || 'neutral';
    const said = narrative({saka: lunar ? saka : null, sun: sunSign, month, tithi: ix.tithi, karana: ix.half, yoga: ix.yoga, weekday: rise ? ix.weekday : null,
      star: nak, pada, lagna: asc, ishta: rise?.elapsed ?? null, bhayata: period?.elapsed ?? null, bhabhoga: period?.total ?? null}, {...extra, gotra: gotra.known});
    const prose = el('div', 'pj-prose'); prose.lang = 'sa'; for (const t of said) prose.append(el('p', null, t.replace(/ (?=[।॥])/g, '\u00a0').replace(/([०-९])।(?=[०-९])/g, '$1\u2060।\u2060')));   // a daṇḍa never starts a line
    const when = [lunar && L('चान्द्र वि.सं. ', 'lunar Vikram Saṃvat ', 'चांद्र वि.सं. ') + nep(saka + 135) + L(', शाके ', ', Śaka ', ', शक ') + nep(saka), ayanaName, seasonName + L(' ऋतु', '', ' ऋतु'),
      month && leapWord(month.kind) + n.lunarMonths[month.month] + L(' महिना', ' month', ' मास'), d.tithiText + L(' तिथि', '', ' तिथि'), rise && d.weekday, mansion.name + L(' नक्षत्रको चरण ', ' nakṣatra, pāda ', ' नक्षत्र का चरण ') + nep(pada + 1),
      d.yoga + L(' योग', ' yoga', ' योग'), d.karana + L(' करण', ' karaṇa', ' करण'), signs[asc] + L(' लग्न', ' lagna', ' लग्न'), gotra.known && gotra.known + L(' गोत्र', ' gotra', ' गोत्र')].filter(Boolean).join(', ');
    const meaning = el('p', 'pj-meaning'); meaning.append(el('strong', null, L('अर्थ: ', 'Meaning: ', 'अर्थ: ')),
      {male: L('यी अङ्गमा बालकको जन्म भयो: ', 'A boy was born under these: ', 'इन अंगों में बालक का जन्म हुआ: '), female: L('यी अङ्गमा बालिकाको जन्म भयो: ', 'A girl was born under these: ', 'इन अंगों में बालिका का जन्म हुआ: '), neutral: L('यी अङ्गमा जन्म भयो: ', 'The birth took place under these: ', 'इन अंगों में जन्म हुआ: ')}[sex]
      + when + L('। जन्मसमयको ग्रहस्थितिअनुसार यो जन्मपत्रिका लेखिएको हो।', '. This janmapatrikā is written from the positions of the planets at birth.', '। जन्म समय की ग्रहस्थिति के अनुसार यह जन्मपत्रिका लिखी गई है।'));
    // Each fact has its own line and only what the family gave is shown.
    const family = [[L('नाम', 'Name', 'नाम'), extra.name], [L('बोलाउने नाम', 'Everyday name', 'पुकारने का नाम'), extra.usualName], [L('न्वारनको नाम', 'Name given at the naming ceremony', 'नामकरण का नाम'), extra.ritualName],
      [L('गोत्र', 'Gotra', 'गोत्र'), gotra.hide ? '' : gotra.text], [L('प्रवर', 'Pravara', 'प्रवर'), extra.pravara], [L('वंश', 'Vaṃśa', 'वंश'), extra.vamsha], [L('थर', 'Surname', 'उपनाम'), extra.thar], [L('कुलदेवता', 'Kuladevatā', 'कुलदेवता'), extra.deity],
      [L('पिता', 'Father', 'पिता'), extra.father], [L('माता', 'Mother', 'माता'), extra.mother], [L('पितामह (हजुरबुबा)', 'Father\'s father', 'पितामह (दादा)'), extra.grandfather], [L('पितामही (हजुरआमा)', 'Father\'s mother', 'पितामही (दादी)'), extra.grandmother], [L('प्रपितामह', 'Great-grandfather', 'प्रपितामह'), extra.greatGrandfather], [L('पुर्ख्यौली स्थान', 'Ancestral place', 'पैतृक स्थान'), extra.origin]].filter(x => x[1]);
    const p2 = [heading(H('जन्मकालविवरणम्', 'The birth statement')), prose, meaning];
    if (family.length) { const f = fields(family); f.classList.add('pj-family'); p2.push(heading(H('कुलपरिचयः', 'The family'), L('परिवारले दिएको विवरण', 'As given by the family', 'परिवार द्वारा दिया गया विवरण')), f); }
    const sheet2 = page(2, p2); if (family.length > 8) sheet2.classList.add('pj-dense', 'pj-two'); if (family.reduce((t, x) => t + x[1].length, 0) > 380) sheet2.classList.add('pj-tight'); root.append(sheet2);

    // 3 · almanac at birth
    const rows2 = [];
    if (showBs) rows2.push([L('विक्रम संवत् (सौर)', 'Vikram Saṃvat (solar, BS)', 'विक्रम संवत् (सौर)'), nep(dates.bs)]);
    rows2.push([L('ईस्वी संवत्', 'Gregorian date', 'ईस्वी सन्'), nep(dates.ad)]);
    if (lunar) rows2.push([L('शाके · चान्द्र वि.सं.', 'Śaka · Vikram Saṃvat (lunar)', 'शक · विक्रम संवत्'), nep(saka) + ' · ' + nep(saka + 135)],
      [L('चान्द्र मास (पूर्णिमान्त)', 'Lunar month (pūrṇimānta)', 'चांद्र मास (पूर्णिमांत)'), leapWord(month.kind) + n.lunarMonths[month.month] + L(' · अमान्तमा ', ' · amānta ', ' · अमांत में ') + leapWord(lunar.adhika ? 'adhika' : lunar.nija ? 'nija' : '') + n.lunarMonths[lunar.month]]);
    if (lunar?.kshaya) rows2.push([L('क्षयमास', 'Omitted month', 'क्षय मास'), n.lunarMonths[(lunar.month + 1) % 12]]);
    if (extra.samvatsara) rows2.push([L('संवत्सर (पात्रोअनुसार)', 'Saṃvatsara (from the almanac)', 'संवत्सर (पंचांग अनुसार)'), extra.samvatsara]);
    rows2.push([L('अयन · ऋतु', 'Ayana · season', 'अयन · ऋतु'), ayanaName + ' · ' + seasonName]);
    rows2.push([L('तिथि', 'Tithi', 'तिथि'), d.tithiText], [rise ? L('वार (सूर्योदयअनुसार)', 'Weekday (from sunrise)', 'वार (सूर्योदय अनुसार)') : L('वार (मध्यरातअनुसार)', 'Weekday (from midnight)', 'वार (मध्यरात्रि अनुसार)'), d.weekday + (rise?.previous ? L(' · सूर्योदयअघिको जन्म', ' · born before sunrise', ' · सूर्योदय से पहले जन्म') : '')],
      [L('नक्षत्र · पाउ', 'Nakṣatra · pāda', 'नक्षत्र · चरण'), mansion.name + ' · ' + nep(pada + 1)],
      [L('नामाक्षर', 'Name syllable', 'नामाक्षर'), mansion.syll[pada]],
      [L('योग', 'Yoga', 'योग'), d.yoga], [L('करण', 'Karaṇa', 'करण'), d.karana]);
    if (rise?.previous) rows2.push([L('जन्म मितिको सूर्योदय', 'Sunrise on the birth date', 'जन्म तिथि का सूर्योदय'), formatClock(rise.local) + L(' (जन्मपछि)', ' (after the birth)', ' (जन्म के बाद)')]);
    rows2.push([L('जन्म समय (स्थानीय)', 'Birth time (local)', 'जन्म समय (स्थानीय)'), nep(record.time) + (metadata ? ' · UTC ' + metadata.offset : '')]);
    if (birthplace) rows2.push([L('जन्म स्थान', 'Birthplace', 'जन्म स्थान'), birthplace]);
    if (record.lat !== undefined && record.lat !== '') rows2.push([L('अक्षांश · देशान्तर', 'Latitude · longitude', 'अक्षांश · देशांतर'), nep(record.lat) + '° · ' + nep(record.lon) + '°']);
    if (metadata) rows2.push([L('समय क्षेत्र', 'Time zone', 'समय क्षेत्र'), metadata.timezone]);
    if (record.mode === 'auto') rows2.push([L('अयनांश', 'Ayanāṃśa', 'अयनांश'), ayanNames[record.ayan]]);
    rows2.push([L('लग्न', 'Lagna', 'लग्न'), d.signPos]);
// Traditional time measures, all from the sunrise the iṣṭakāla counts from.
    const spanRows = [];
    if (rise) {
      spanRows.push([L('सूर्योदय', 'Sunrise', 'सूर्योदय'), formatClock(Math.round(rise.reference ?? rise.local)) + (rise.previous ? L(' (अघिल्लो दिन)', ' (previous day)', ' (पिछला दिन)') : ''), L('सूर्यास्त', 'Sunset', 'सूर्यास्त'), rise.set !== undefined ? formatClock(rise.set) : '—']);
      if (rise.dayLength) spanRows.push([L('दिनमान', 'Dinamāna', 'दिनमान'), duration(rise.dayLength), L('रात्रिमान', 'Rātrimāna', 'रात्रिमान'), duration(rise.nightLength)]);
    }
    if (period) spanRows.push([L('भयात', 'Bhayāta', 'भयात'), duration(period.elapsed), L('भभोग', 'Bhabhoga', 'भभोग'), duration(period.total)]);
    if (rise) spanRows.push([L('इष्टकाल', 'Iṣṭakāla', 'इष्टकाल'), duration(rise.elapsed), L('घडीमा', 'In hours', 'घंटे में'), hours(rise.elapsed)]);
    const p3a = [heading(H('जन्मकालीनपञ्चाङ्गम्', 'Almanac at birth'), L('जन्म समयको पञ्चाङ्ग र स्थान', 'Almanac and place at the moment of birth', 'जन्म समय का पंचांग और स्थान')), fields(rows2)];
    if (spanRows.length) p3a.push(heading(H('इष्टकालविवरणम्', 'Traditional time measures'), L('१ घडी = २४ मिनेट, ६० पला = १ घडी, ६० विपला = १ पला', '1 ghaṭī = 24 minutes; 60 pala = 1 ghaṭī; 60 vipala = 1 pala', '1 घड़ी = 24 मिनट, 60 पल = 1 घड़ी, 60 विपल = 1 पल')), rowHeads(table(null, spanRows, [16, 34, 16, 34])));
    const sheet3 = page(3, p3a); sheet3.classList.add('pj-dense'); root.append(sheet3);

    // 4 · avakahaḍā and planets
    const av = [
      [L('वर्ण', 'Varṇa', 'वर्ण'), varnaName(VARNA[moonSign]), L('वश्य', 'Vaśya', 'वश्य'), vashya(moonSign, moonDeg)],
      [L('योनि', 'Yoni', 'योनि'), yoniName(YONI[nak]), L('गण', 'Gaṇa', 'गण'), ganaName(GANA[nak])],
      [L('नाडी', 'Nāḍī', 'नाड़ी'), nadiName(NADI[nak]), L('राशि स्वामी', 'Sign lord', 'राशि स्वामी'), planets[[2,5,3,1,0,3,5,2,4,6,6,4][moonSign]]],
      [L('नक्षत्र स्वामी', 'Nakṣatra lord', 'नक्षत्र स्वामी'), planets[dashaOrder[nak % 9]], L('नामाक्षर', 'Name syllable', 'नामाक्षर'), mansion.syll[pada]],
      [L('जन्म राशि', 'Moon sign', 'जन्म राशि'), signs[moonSign], L('जन्म नक्षत्र', 'Birth nakṣatra', 'जन्म नक्षत्र'), mansion.name]
    ];
    const avt = rowHeads(table(null, av, [22, 28, 22, 28]));
    const retro = p => p.index >= 2 && p.index <= 6 && metadata?.speeds?.[p.index] < 0;
    // Daily motion in kalā and vikalā; the lagna has none, and Ketu moves with Rāhu.
    const gati = i => { const v = metadata?.speeds?.[i === 8 ? 7 : i]; if (v === undefined || v === null) return '—'; const t = Math.round(Math.abs(v) * 3600); return nep(Math.floor(t / 60)) + '′' + nep(String(t % 60).padStart(2, '0')) + '″'; };
    const starCells = step => { const k = Math.floor(step / 4); return [nakshatras[k].name, nep(step % 4 + 1), planets[dashaOrder[k % 9]]]; };
    const graha = [[L('लग्न', 'Lagna', 'लग्न'), signs[asc], inSign(position[0]), ...starCells(Math.floor(position[0] / padaSize)), '—'],
      ...all.map(p => [planets[p.index] + (retro(p) ? L(' (वक्री)', ' (R)', ' (वक्री)') : ''), signs[p.sign], inSign(p.value), ...starCells(p.step), gati(p.index)])];
    const p3 = [heading(H('अवकहडाचक्रम्', 'Avakahaḍā')), avt,
      heading(H('जन्मकालीनस्पष्टग्रहाः', 'Planetary positions'), L('निरयण, जन्म क्षणको', 'Sidereal, at the moment of birth', 'निरयण, जन्म क्षण का')),
      table([L('ग्रह', 'Planet', 'ग्रह'), L('राशि', 'Sign', 'राशि'), L('अंश कला विकला', 'Degree', 'अंश कला विकला'), L('नक्षत्र', 'Nakṣatra', 'नक्षत्र'), L('पाउ', 'Pāda', 'चरण'), L('न. स्वामी', 'Star lord', 'न. स्वामी'), L('दैनिक गति', 'Daily motion', 'दैनिक गति')], graha, [18, 13, 17, 19, 7, 13, 13])];
    p3.push(el('p', 'pj-note', L('गति कला (′) र विकला (″) मा, एक दिनको। राशि, नक्षत्र र पाउ पूरा शुद्धताबाट निकालिएका छन्; अंश नजिकको विकलामा देखाइएको छ।', 'Motion is in minutes and seconds of arc per day. Sign, nakṣatra and pāda come from full precision; degrees are shown to the nearest second.', 'गति कला (′) और विकला (″) में, एक दिन की। राशि, नक्षत्र और चरण पूरी शुद्धता से निकाले गए हैं; अंश निकटतम विकला में दिखाए गए हैं।')));
    const balance = [[L('विंशोत्तरी', 'Viṃśottarī', 'विंशोत्तरी'), periods?.dashaRows], [L('त्रिभागी', 'Tribhāgī', 'त्रिभागी'), periods?.triRows], [L('योगिनी', 'Yoginī', 'योगिनी'), periods?.yoginiRows]].filter(x => x[1]?.balance).map(([k, x]) => [k, x.balance.name, x.balance.full, x.balance.bhukta, x.balance.bhogya]);
    if (balance.length) p3.push(heading(H('जन्मकालीनदशाविवरणम्', 'Daśā balance at birth'), L('भुक्त = जन्मअघि बितेको, भोग्य = जन्मपछि बाँकी', 'Bhukta passed before birth; bhogya remained at birth', 'भुक्त = जन्म से पहले बीता, भोग्य = जन्म के बाद शेष')),
      table([L('दशा', 'System', 'दशा'), L('दशास्वामी', 'Lord', 'दशास्वामी'), L('पूर्ण अवधि', 'Full period', 'पूर्ण अवधि'), L('भुक्त', 'Bhukta', 'भुक्त'), L('भोग्य', 'Bhogya', 'भोग्य')], balance, [14, 20, 22, 22, 22]));
    root.append(page(4, p3, SHEETS, true));

    // 5–7 · charts
    const wide = (...c) => { const w = el('div', 'pj-row'); w.append(...c); return w; };
    root.append(page(5, [heading(H('लग्नकुण्डली चन्द्रकुण्डली च', 'Birth chart'), L('राशि चक्र (D1)', 'Rāśi (D1)', 'राशि चक्र (D1)')),
      wide(chart(470, L('लग्न कुण्डली', 'Lagna chart', 'लग्न कुंडली'), asc, bodies(1))),
      wide(chart(290, L('चन्द्र कुण्डली', 'Moon chart', 'चंद्र कुंडली'), moonSign, bodies(1)))]));
    root.append(page(6, [heading(H('नवांशकुण्डली', 'Navāṃśa'), 'D9'),
      wide(chart(470, L('नवांश (D9)', 'Navāṃśa (D9)', 'नवांश (D9)'), ascOf(9), bodies(9))),
      wide(chart(290, L('होरा (D2)', 'Horā (D2)', 'होरा (D2)'), ascOf(2), bodies(2)), chart(290, L('द्रेष्काण (D3)', 'Drekkāṇa (D3)', 'द्रेष्काण (D3)'), ascOf(3), bodies(3)))]));
    const grid = el('div', 'pj-grid');
    grid.append(chart(290, L('सप्तांश (D7)', 'Saptāṃśa (D7)', 'सप्तांश (D7)'), ascOf(7), bodies(7)), chart(290, L('दशांश (D10)', 'Daśāṃśa (D10)', 'दशांश (D10)'), ascOf(10), bodies(10)),
      chart(290, L('द्वादशांश (D12)', 'Dvādaśāṃśa (D12)', 'द्वादशांश (D12)'), ascOf(12), bodies(12)), chart(290, L('त्रिंशांश (D30)', 'Triṃśāṃśa (D30)', 'त्रिंशांश (D30)'), ascOf(30), bodies(30)));
    root.append(page(7, [heading(H('वर्गकुण्डल्यः', 'Divisional charts')), grid,
      el('p', 'pj-note', L('वर्ग कुण्डली पराशर विधिअनुसार: होरामा सूर्य र चन्द्रको होरा, त्रिंशांशमा विषम र सम राशिका पाँच असमान भाग।', 'Divisional charts by the Parāśara method: horā of the Sun and Moon; triṃśāṃśa in five unequal parts for odd and even signs.', 'वर्ग कुंडली पराशर विधि से: होरा में सूर्य और चंद्र की होरा, त्रिंशांश में विषम और सम राशि के पाँच असमान भाग।'))]));

    // 8 · daśā
    const dashaRows = list => (list || []).map((r, i) => [r.name, r.span, r.startText, r.endText].map((c, j) => j === 0 && i === 0 ? c + L(' (भोग्य)', ' (balance)', ' (भोग्य)') : c));
    const dh = first => [first, L('अवधि', 'Length', 'अवधि'), L('आरम्भ', 'From', 'आरंभ'), L('समाप्ति', 'To', 'समाप्ति')];
    root.append(page(8, [heading(H('विंशोत्तरीमहादशाचक्रम्', 'Viṃśottarī daśā'), L('जन्म नक्षत्रको स्वामीबाट क्रमशः', 'In order from the lord of the birth nakṣatra', 'जन्म नक्षत्र के स्वामी से क्रमशः')),
      table(dh(L('महादशा', 'Mahādaśā', 'महादशा')), dashaRows(periods?.dashaRows), [18, 22, 30, 30]),
      heading(H('योगिनीदशाचक्रम्', 'Yoginī daśā')),
      table(dh(L('योगिनी', 'Yoginī', 'योगिनी')), dashaRows(periods?.yoginiRows), [18, 22, 30, 30])]));

    // 9 · Tribhāgī daśā and the twelve houses
    const bhava = (houses || []).map((h, i) => [nep(i + 1), signs[h.sign], planets[h.lord], nep(all[h.lord]?.house ?? ''), h.planets.map(q => planets[q.index]).join(', ') || '—']);
    root.append(page(9, [heading(H('त्रिभागीदशाचक्रम्', 'Tribhāgī daśā'), L('विंशोत्तरीको दुई तिहाइ अवधि, ८० वर्षको चक्र', 'Two thirds of each Viṃśottarī period, an 80-year cycle', 'विंशोत्तरी की दो तिहाई अवधि, 80 वर्ष का चक्र')),
      table(dh(L('दशा', 'Daśā', 'दशा')), dashaRows(periods?.triRows), [18, 22, 30, 30]),
      heading(H('द्वादशभावा भावेशाश्च', 'The twelve houses and their lords'), L('लग्न राशिलाई पहिलो भाव मानेर', 'Whole-sign houses from the lagna', 'लग्न राशि को पहला भाव मानकर')),
      table([L('भाव', 'House', 'भाव'), L('राशि', 'Sign', 'राशि'), L('भावेश', 'Lord', 'भावेश'), L('भावेश बसेको भाव', 'Lord in house', 'भावेश स्थित भाव'), L('ग्रह', 'Planets', 'ग्रह')], bhava, [10, 18, 18, 20, 34])]));

    // 10 · KP: Placidus cusps and sub-lords (only when the chart was calculated, not entered by hand)
    const kp = metadata?.kp, kpRows = [];
    const kpLine = (label, deg) => [label, dmsText(deg), ...kpChain(deg).map(i => planets[i])];
    const kpHead = [L('बिन्दु', 'Point', 'बिंदु'), L('स्पष्ट', 'Longitude', 'स्पष्ट'), L('राशि स्वामी', 'Sign lord', 'राशि स्वामी'), L('नक्षत्र स्वामी', 'Star lord', 'नक्षत्र स्वामी'), L('उप', 'Sub', 'उप'), L('उप-उप', 'Sub-sub', 'उप-उप')], kpW = [14, 26, 15, 15, 15, 15];
    const p9 = [heading(L('KP · कृष्णमूर्ति पद्धति', 'KP · Krishnamurti system', 'KP · कृष्णमूर्ति पद्धति'), L('प्लेसिडस भावारम्भ र उप-नक्षत्र स्वामी', 'Placidus cusps and sub-lords', 'प्लेसिडस भावारंभ और उप-नक्षत्र स्वामी'))];
    if (kp) {
      if (kp.cusps) p9.push(el('h3', 'pj-sub', L('भावारम्भ (प्लेसिडस)', 'Cusps (Placidus)', 'भावारंभ (प्लेसिडस)')), table(kpHead, kp.cusps.map((deg, i) => kpLine(nep(i + 1), deg)), kpW));
      p9.push(el('h3', 'pj-sub', L('ग्रह', 'Planets', 'ग्रह')), table(kpHead, kp.planets.map((deg, i) => kpLine(planets[i], deg)), kpW));
      p9.push(el('p', 'pj-note', L('कृष्णमूर्ति अयनांशमा। नक्षत्र, उप र उप-उप स्वामी विंशोत्तरी अनुपातमा।', 'In the Krishnamurti ayanāṃśa. Star, sub and sub-sub lords follow Viṃśottarī proportions.', 'कृष्णमूर्ति अयनांश में। नक्षत्र, उप और उप-उप स्वामी विंशोत्तरी अनुपात में।') + (kp.cusps ? '' : L(' यस अक्षांशमा प्लेसिडस भावारम्भ परिभाषित हुँदैनन्।', ' Placidus cusps are not defined at this latitude.', ' इस अक्षांश पर प्लेसिडस भाव संधि परिभाषित नहीं होतीं।'))));
    } else p9.push(el('p', 'pj-note', L('KP गणना जन्म मिति, समय र स्थानबाट स्वचालित गणना गर्दा मात्र बन्छ। यो कुण्डलीका ग्रहस्पष्ट हातले राखिएका छन्।', 'KP needs the automatic calculation from birth date, time and place; this chart\'s longitudes were entered by hand.', 'KP गणना जन्म तिथि, समय और स्थान से स्वचालित गणना करने पर ही बनती है। इस कुंडली के भोगांश हाथ से डाले गए हैं।')));
    root.append(page(10, p9));

    // 11 · closing
    const calc = record.mode === 'auto'
      ? 'Moshier / Swiss Ephemeris · ' + ayanNames[record.ayan] + ' · ' + (record.node === 'mean' ? L('मध्यम राहु', 'mean Rāhu', 'मध्यम राहु') : L('स्पष्ट राहु', 'true Rāhu', 'स्पष्ट राहु'))
      : L('प्रविष्ट ग्रहस्पष्ट', 'Longitudes as entered', 'प्रविष्ट भोगांश');
    const foot = el('div', 'pj-foot'); foot.append(seal(), signature());
    // The verse says यस्य, "whose", of a man. A girl's reads यस्याः सा, in the same metre; without a stated sex the verse is left out.
    const lastVerse = sex === 'neutral' ? [] : [(() => { const v = el('p', 'pj-verse pj-asis'); v.append('आदित्याद्या ग्रहाः सर्वे सनक्षत्राः सराशयः ।', el('br'), 'दीर्घमायुः प्रयच्छन्तु ' + (sex === 'female' ? 'यस्याः सा' : 'यस्यैषा') + ' जन्मपत्रिका ॥'); return v; })()];
    root.append(page(11, [heading(H('आशीर्वचनम्', 'Blessing')), ...lastVerse,
      el('p', 'pj-wish', PERSON[sex].wish + ' सर्वमङ्गलानि भवन्तु ॥'),
      (() => { const t = el('div', 'pj-space pj-tippani'); t.append(el('span', 'pj-tippani-label', L('टिप्पणी', 'Notes', 'टिप्पणी'))); return t; })(),
      el('p', 'pj-blessing pj-big', '॥ शुभं भूयात् ॥ इति जन्मपत्रिका समाप्ता ॥'),
      divider(),
      fields([[L('तयार गरिएको मिति', 'Prepared on', 'तैयार करने की तिथि'), nep(todayLocal())], [L('गणना आधार', 'Calculation', 'गणना आधार'), calc]]),
      foot,
      el('p', 'pj-note', L('यो जन्मपत्रिका खगोलीय गणनामा आधारित छ। फलादेशका लागि योग्य ज्योतिषीसँग परामर्श गर्नुहोस्।', 'This janmapatrikā is based on astronomical calculation. For interpretation, consult a qualified astrologer.', 'यह जन्मपत्रिका खगोलीय गणना पर आधारित है। फलादेश के लिए योग्य ज्योतिषी से परामर्श करें।'))]));
    return root;
  }

  async function printDoc(root) {
    document.getElementById('patrika')?.remove();
    root.id = 'patrika';
    document.body.append(root);
    document.documentElement.classList.add('pj-print');
    try { await Promise.all([...root.querySelectorAll('img')].map(i => i.decode())); } catch (_) {}
    try { if (document.fonts) await Promise.all(['400 40px Jaini', '400 40px "Jaini Purva"', '400 24px "Tiro Devanagari Sanskrit"', '400 44px "PJ Signature"'].map(f => document.fonts.load(f, 'श्रीगणेशाय नमः Lok Raj Pokhrel'))); } catch (_) {}
    const done = () => { document.documentElement.classList.remove('pj-print'); root.remove(); window.removeEventListener('afterprint', done); };
    window.addEventListener('afterprint', done);
    window.print();
  }


  // ---- कुण्डली मिलान report: eight sheets in the same design ----
  const MILAN_SHEETS = 8;
  let milanSource = null;
  function buildMilan(m) {
    milanNames(m);
    const {groom, bride, match} = m, T = m.T();
    // An erased name is left out of the whole report: the cover keeps a blank line, the other sheets say groom and bride.
    const who = p => (p.who === 'groom' ? milanExtra.groom : milanExtra.bride) || (p.who === 'groom' ? L('वर', 'Groom', 'वर') : L('कन्या', 'Bride', 'कन्या'));
    const pg = (n, inner, compact) => page(n, inner, MILAN_SHEETS, compact);
    const root = el('div', 'pj-doc pj-milan'); root.lang = lang === 'en' ? 'en' : lang;
    const showBs = p => p.chart.dates.bs && (lang === 'ne' || p.record.calendar === 'bs');
    const dateText = p => L('ई.सं. ', 'AD ', 'ई. ') + nep(p.chart.dates.ad) + (showBs(p) ? ' · ' + L('वि.सं. ', 'BS ', 'वि.सं. ') + nep(p.chart.dates.bs) : '');
    const signPos = v => signs[Math.floor(v / signSize)] + ' ' + nep(Math.floor((v % signSize) / unit)) + '°';
    const house = (p, s) => ((s - p.asc + 12) % 12) + 1;
    const enOrd = n => n + ((n % 100 >= 11 && n % 100 <= 13) ? 'th' : ({1: 'st', 2: 'nd', 3: 'rd'}[n % 10] || 'th'));
    const ord = n => L(nep(n) + 'औँ', enOrd(n), nep(n) + 'वाँ');

    // 1 · cover
    const art = el('div', 'pj-art');
    const frame = el('figure', 'pj-ganesha'); const img = el('img'); img.src = GANESHA_URL; img.alt = L('ऋद्धि सिद्धि गणपति', 'Riddhi-Siddhi Ganapati', 'ऋद्धि सिद्धि गणपति'); frame.append(img);
    const kalash = mirror => { const k = el('img', 'pj-kalash' + (mirror ? ' pj-mirror' : '')); k.src = KALASH_URL; k.alt = ''; return k; };
    art.append(kalash(false), frame, kalash(true));
    root.append(pg(1, [art, el('p', 'pj-invocation', '॥ श्रीगणेशाय नमः ॥'), divider(),
      (() => { const v = el('p', 'pj-verse'); v.append('मङ्गलं भगवान् विष्णुः मङ्गलं गरुडध्वजः ।', el('br'), 'मङ्गलं पुण्डरीकाक्षः मङ्गलायतनो हरिः ॥'); return v; })(),
      divider(),
      el('h1', 'pj-title', L('कुण्डली मिलान', 'Kuṇḍalī Milān', 'कुंडली मिलान')),
      el('p', 'pj-subtitle', L('विवाहका लागि अष्टकूट गुण मिलान', 'Aṣṭakūṭa matching for marriage', 'विवाह के लिए अष्टकूट गुण मिलान')),
      fields([[L('वर', 'Groom', 'वर'), milanExtra.groom], [L('वरको गोत्र', 'Groom\'s gotra', 'वर का गोत्र'), milanExtra.groomGotra], [L('कन्या', 'Bride', 'कन्या'), milanExtra.bride], [L('कन्याको गोत्र', 'Bride\'s gotra', 'कन्या का गोत्र'), milanExtra.brideGotra]]),
      el('p', 'pj-blessing', '॥ शुभमस्तु ॥')]));

    // 2 · both births and their avakahaḍā
    const a = m.avak(groom), b = m.avak(bride);
    const both = (label, f) => [label, f(groom), f(bride)];
    root.append(pg(2, [heading(L('जन्म विवरण', 'Birth details', 'जन्म विवरण'), L('वर र कन्याको जन्म, लग्न र अवकहडा', 'Birth, lagna and avakahaḍā of the groom and bride', 'वर और कन्या का जन्म, लग्न और अवकहड़ा')),
      table(['', L('वर', 'Groom', 'वर'), L('कन्या', 'Bride', 'कन्या')], [
        both(L('नाम', 'Name', 'नाम'), who),
        both(L('जन्म मिति', 'Date of birth', 'जन्म तिथि'), dateText),
        both(L('जन्म समय', 'Time of birth', 'जन्म समय'), p => nep(p.record.time) + ' · UTC ' + p.chart.metadata.offset),
        both(L('जन्म स्थान', 'Birthplace', 'जन्म स्थान'), p => p.place),
        both(L('लग्न', 'Lagna', 'लग्न'), p => signPos(p.chart.position[0])),
        both(L('जन्म राशि', 'Moon sign', 'जन्म राशि'), p => signs[p.moon.sign]),
        both(L('नक्षत्र · पाउ', 'Nakṣatra · pāda', 'नक्षत्र · चरण'), p => nakshatras[p.moon.nak].name + ' · ' + nep(p.moon.pada + 1)),
        [L('राशि स्वामी', 'Sign lord', 'राशि स्वामी'), a.lord, b.lord],
        [L('वर्ण', 'Varṇa', 'वर्ण'), a.varna, b.varna], [L('वश्य', 'Vaśya', 'वश्य'), a.vashya, b.vashya],
        [L('योनि', 'Yoni', 'योनि'), a.yoni, b.yoni], [L('गण', 'Gaṇa', 'गण'), a.gana, b.gana], [L('नाडी', 'Nāḍī', 'नाड़ी'), a.nadi, b.nadi]], [28, 36, 36])]));

    // 3 · lagna and navāṃśa charts of both
    const bodiesOf = (p, d9) => (d9 ? p.d9 : p.signs).map((sg, i) => ({sign: sg, label: planetShort[i]}));
    const grid = el('div', 'pj-grid');
    grid.append(chart(300, L('वर · लग्न कुण्डली', 'Groom · lagna chart', 'वर · लग्न कुंडली'), groom.asc, bodiesOf(groom)), chart(300, L('वर · नवांश (D9)', 'Groom · navāṃśa (D9)', 'वर · नवांश (D9)'), groom.d9asc, bodiesOf(groom, true)),
      chart(300, L('कन्या · लग्न कुण्डली', 'Bride · lagna chart', 'कन्या · लग्न कुंडली'), bride.asc, bodiesOf(bride)), chart(300, L('कन्या · नवांश (D9)', 'Bride · navāṃśa (D9)', 'कन्या · नवांश (D9)'), bride.d9asc, bodiesOf(bride, true)));
    root.append(pg(3, [heading(L('कुण्डली', 'Charts', 'कुंडली'), L('विवाहमा नवांशलाई लग्न कुण्डलीजत्तिकै महत्त्व दिइन्छ', 'In marriage the navāṃśa is weighed alongside the lagna chart', 'विवाह में नवांश को लग्न कुंडली जितना ही महत्व दिया जाता है')), grid]));

    // 4 · aṣṭakūṭa
    const about = {
      varna: L('स्वभाव र कर्तव्यको तह', 'Temperament and duty', 'स्वभाव और कर्तव्य का स्तर'),
      vashya: L('पारस्परिक आकर्षण र प्रभाव', 'Mutual attraction and influence', 'परस्पर आकर्षण और प्रभाव'),
      tara: L('जन्म नक्षत्रबाट गनिने तारा, भाग्य र कुशलता', 'Tārā counted between birth stars: fortune and wellbeing', 'जन्म नक्षत्र से गिनी जाने वाली तारा: भाग्य और कुशलता'),
      yoni: L('स्वाभाविक र शारीरिक अनुकूलता', 'Natural and physical compatibility', 'स्वाभाविक और शारीरिक अनुकूलता'),
      maitri: L('राशि स्वामीको मित्रता, मानसिक मेल', 'Friendship of the sign lords: meeting of minds', 'राशि स्वामी की मित्रता: मानसिक मेल'),
      gana: L('देव, मनुष्य, राक्षस स्वभाव', 'Deva, manuṣya or rākṣasa nature', 'देव, मनुष्य, राक्षस स्वभाव'),
      bhakoot: L('चन्द्र राशिको परस्पर स्थान, परिवार र समृद्धि', 'Placement of the Moon signs: family and prosperity', 'चंद्र राशि का परस्पर स्थान: परिवार और समृद्धि'),
      nadi: L('नाडी, सन्तान र स्वास्थ्यको परम्परागत सङ्केत', 'Nāḍī: the traditional sign for children and health', 'नाड़ी: संतान और स्वास्थ्य का पारंपरिक संकेत')};
    const rows4 = match.kootas.map(k => [m.kootaName(k.id), about[k.id], m.kootaValue(k, 'groom'), m.kootaValue(k, 'bride'), m.score(k.score) + ' / ' + nep(k.max)]);
    rows4.push([L('जम्मा', 'Total', 'कुल'), '', '', '', m.score(match.total) + ' / ' + nep(36)]);
    const total = el('p', 'pj-milan-total', m.score(match.total) + ' / ' + nep(36) + L(' गुण', ' guṇas', ' गुण'));
    root.append(pg(4, [heading(L('अष्टकूट गुण मिलान', 'Aṣṭakūṭa guṇa matching', 'अष्टकूट गुण मिलान'), L('जन्म नक्षत्र र चन्द्र राशिबाट आठ कूट', 'Eight kūṭas from the birth nakṣatra and Moon sign', 'जन्म नक्षत्र और चंद्र राशि से आठ कूट')),
      table([L('कूट', 'Kūṭa', 'कूट'), L('के हेरिन्छ', 'What it looks at', 'क्या देखा जाता है'), L('वर', 'Groom', 'वर'), L('कन्या', 'Bride', 'कन्या'), L('गुण', 'Guṇa', 'गुण')], rows4, [14, 38, 17, 17, 14]),
      total, el('p', 'pj-milan-band', m.bandText(m.band(match.total))),
      el('p', 'pj-note', L('तारा कूटमा कन्याको नक्षत्रबाट वरको र वरको नक्षत्रबाट कन्याको नक्षत्र गनिन्छ; ९ ले भाग गर्दा ३, ५ वा ७ शेष आए प्रतिकूल मानिन्छ। वश्य र गणका तालिका परम्पराअनुसार केही फरक हुन्छन्; यहाँ प्रचलित उत्तर भारतीय तालिका प्रयोग गरिएको छ।',
        'For tārā, the groom\'s star is counted from the bride\'s and the bride\'s from the groom\'s; a remainder of 3, 5 or 7 after dividing by 9 is unfavourable. Vaśya and gaṇa tables differ a little between traditions; the common North Indian table is used here.',
        'तारा कूट में कन्या के नक्षत्र से वर का और वर के नक्षत्र से कन्या का नक्षत्र गिना जाता है; 9 से भाग देने पर 3, 5 या 7 शेष आए तो प्रतिकूल माना जाता है। वश्य और गण की तालिकाएँ परंपरा अनुसार कुछ अलग होती हैं; यहाँ प्रचलित उत्तर भारतीय तालिका प्रयोग की गई है।'))]));

    // 5 · nāḍī, bhakūṭa and gaṇa doṣa
    const nadiKoota = match.kootas[7], bhak = match.kootas[6];
    const pairName = n => ({2: L('द्विर्द्वादश (२/१२)', 'Dvirdvādaśa (2/12)', 'द्विर्द्वादश (2/12)'), 12: L('द्विर्द्वादश (२/१२)', 'Dvirdvādaśa (2/12)', 'द्विर्द्वादश (2/12)'), 5: L('नवपञ्चम (५/९)', 'Navapañcama (5/9)', 'नवपंचम (5/9)'), 9: L('नवपञ्चम (५/९)', 'Navapañcama (5/9)', 'नवपंचम (5/9)'), 6: L('षडाष्टक (६/८)', 'Ṣaḍāṣṭaka (6/8)', 'षडाष्टक (6/8)'), 8: L('षडाष्टक (६/८)', 'Ṣaḍāṣṭaka (6/8)', 'षडाष्टक (6/8)')})[n];
    const exName = x => ({
      sameSignOtherNak: L('दुवैको राशि एउटै तर नक्षत्र फरक', 'Same Moon sign, different nakṣatra', 'दोनों की राशि एक पर नक्षत्र अलग'),
      sameNakOtherSign: L('नक्षत्र एउटै तर राशि फरक', 'Same nakṣatra, different Moon sign', 'नक्षत्र एक पर राशि अलग'),
      sameNakOtherPada: L('नक्षत्र एउटै तर पाउ फरक', 'Same nakṣatra, different pāda', 'नक्षत्र एक पर चरण अलग'),
      sameLord: L('दुवै राशिका स्वामी एउटै ग्रह', 'Both Moon signs have the same lord', 'दोनों राशियों का स्वामी एक ही ग्रह'),
      friendLords: L('दुवै राशि स्वामी परस्पर मित्र', 'The two sign lords are mutual friends', 'दोनों राशि स्वामी परस्पर मित्र')})[x];
    const doshaBlock = (title, present, detail, exceptions) => {
      const w = el('div', 'pj-dosha' + (present ? ' pj-dosha-on' : ''));
      w.append(el('h3', 'pj-sub', title + ': ' + (present ? L('छ', 'present', 'है') : L('छैन', 'not present', 'नहीं है'))), el('p', null, detail));
      if (present) w.append(el('p', null, exceptions.length ? L('प्रचलित परिहार: ', 'Common parihāra: ', 'प्रचलित परिहार: ') + exceptions.map(exName).join('; ') + L('। यसले दोष कम हुने मानिन्छ।', '. This is held to reduce the doṣa.', '। इससे दोष कम माना जाता है।') : L('प्रचलित परिहार लागू भएन।', 'None of the common parihāras applies.', 'प्रचलित परिहार लागू नहीं हुआ।')));
      return w;
    };
    root.append(pg(5, [heading(L('नाडी, भकूट र गण', 'Nāḍī, bhakūṭa and gaṇa', 'नाड़ी, भकूट और गण'), L('मिलानका तीन मुख्य दोष', 'The three main doṣas of matching', 'मिलान के तीन मुख्य दोष')),
      doshaBlock(L('नाडी दोष', 'Nāḍī doṣa', 'नाड़ी दोष'), match.nadiDosha,
        L('वरको नाडी ', 'The groom\'s nāḍī is ', 'वर की नाड़ी ') + T.nadi[nadiKoota.groom] + L(' र कन्याको ', ' and the bride\'s ', ' और कन्या की ') + T.nadi[nadiKoota.bride] + L('। दुवैको नाडी एउटै भए नाडी दोष मानिन्छ र नाडी कूटका ८ गुण पाइँदैनन्।', '. When both share a nāḍī it is nāḍī doṣa and the 8 guṇas of nāḍī are lost.', '। दोनों की नाड़ी एक हो तो नाड़ी दोष माना जाता है और नाड़ी कूट के 8 गुण नहीं मिलते।'), match.nadiExceptions),
      doshaBlock(L('भकूट दोष', 'Bhakūṭa doṣa', 'भकूट दोष'), match.bhakootDosha,
        L('कन्याको राशिबाट वरको राशि ', 'Counted from the bride\'s Moon sign, the groom\'s is the ', 'कन्या की राशि से वर की राशि ') + ord(bhak.count) + L(' र वरको राशिबाट कन्याको ', ', and from the groom\'s the bride\'s is the ', ' और वर की राशि से कन्या की ') + ord(bhak.back) + L('।', '.', '।') + (match.bhakootDosha ? ' ' + pairName(bhak.count) + L(' स्थितिलाई भकूट दोष मानिन्छ।', ' placement counts as bhakūṭa doṣa.', ' स्थिति को भकूट दोष माना जाता है।') : ''), match.bhakootExceptions),
      doshaBlock(L('गण दोष', 'Gaṇa doṣa', 'गण दोष'), match.ganaZero,
        L('वरको गण ', 'The groom\'s gaṇa is ', 'वर का गण ') + T.gana[match.kootas[5].groom] + L(' र कन्याको ', ' and the bride\'s ', ' और कन्या का ') + T.gana[match.kootas[5].bride] + L('। गण कूटमा ० गुण आए गण दोष भनिन्छ।', '. A gaṇa score of 0 is called gaṇa doṣa.', '। गण कूट में 0 गुण आए तो गण दोष कहा जाता है।'), []),
      el('p', 'pj-note', L('परिहारहरू प्रचलित मत हुन्। अन्तिम निर्णयअघि अनुभवी ज्योतिषीसँग दुवै कुण्डली हेराउने चलन छ।',
        'The parihāras are common practice. The custom is to have an experienced jyotiṣī look at both charts before deciding.',
        'परिहार प्रचलित मत हैं। अंतिम निर्णय से पहले अनुभवी ज्योतिषी से दोनों कुंडली दिखाने की परंपरा है।'))]));

    // 6 · maṅgala doṣa with the three verses from the course
    const verse = lines => { const v = el('p', 'pj-verse pj-verse-sm'); lines.forEach((t, i) => { if (i) v.append(el('br')); v.append(t); }); return v; };
    const cancelName = c => ({saturn: L('शनि १, ४, ७, ९ वा १२ औँ भावमा', 'Saturn in house 1, 4, 7, 9 or 12', 'शनि 1, 4, 7, 9 या 12वें भाव में'), moonVenus2: L('चन्द्र र शुक्र दोस्रो भावमा', 'Moon and Venus in the 2nd house', 'चंद्र और शुक्र दूसरे भाव में'),
      jupiterAspect: L('बृहस्पतिको मङ्गलमाथि दृष्टि', 'Jupiter aspects Mars', 'बृहस्पति की मंगल पर दृष्टि'), rahuKendra: L('राहु केन्द्रमा', 'Rāhu in a kendra', 'राहु केंद्र में'), marsRahu: L('मङ्गल र राहु एउटै राशिमा', 'Mars and Rāhu in one sign', 'मंगल और राहु एक राशि में')})[c];
    const mrow = (label, f) => [label, f(groom), f(bride)];
    const yes = v => v ? L('छ', 'Yes', 'है') : L('छैन', 'No', 'नहीं');
    const bothMangal = groom.mangala.dosha && bride.mangala.dosha;
    root.append(pg(6, [heading(L('भौम (मङ्गल) दोष', 'Maṅgala (bhauma) doṣa', 'भौम (मंगल) दोष'), L('सूर्य पञ्चाङ्गको अवकहडा पृष्ठका श्लोक', 'Verses from the avakahaḍā page of the Sūrya Pañcāṅga', 'सूर्य पंचांग के अवकहड़ा पृष्ठ के श्लोक')),
      verse(['लग्ने व्यये च पाताले जामित्रे चाष्टमे कुजे ।', 'पत्नी हन्ति स्वभर्तारं भर्ता भार्यां न संशयः ॥']),
      verse(['जामित्रे च यदा सौरिर्लग्ने वा हिबुकेऽथवा ।', 'नवमे द्वादशे चैव भौमदोषो न विद्यते ॥']),
      verse(['न मङ्गली चन्द्रभृगू द्वितीये न मङ्गली पश्यति यस्य जीवः ।', 'न मङ्गली केन्द्रगते च राहौ न मङ्गली मङ्गलराहुयोगे ॥']),
      table(['', L('वर', 'Groom', 'वर'), L('कन्या', 'Bride', 'कन्या')], [
        mrow(L('मङ्गल लग्नबाट', 'Mars from the lagna', 'मंगल लग्न से'), p => ord(p.mangala.fromLagna) + L(' भाव', ' house', ' भाव')),
        mrow(L('भौम दोष (१, ४, ७, ८, १२)', 'Maṅgala doṣa (1, 4, 7, 8, 12)', 'भौम दोष (1, 4, 7, 8, 12)'), p => yes(p.mangala.dosha)),
        mrow(L('परिहार', 'Parihāra', 'परिहार'), p => p.mangala.dosha ? (p.mangala.cancels.map(cancelName).join('; ') || L('श्लोकका परिहार लागू भएनन्', 'None from the verses applies', 'श्लोक के परिहार लागू नहीं')) : '—'),
        mrow(L('चन्द्रबाट मङ्गल', 'Mars from the Moon', 'चंद्र से मंगल'), p => ord(p.mangala.fromMoon) + L(' भाव', ' house', ' भाव')),
        mrow(L('शुक्रबाट मङ्गल', 'Mars from Venus', 'शुक्र से मंगल'), p => ord(p.mangala.fromVenus) + L(' भाव', ' house', ' भाव'))], [34, 33, 33]),
      el('p', 'pj-note', (bothMangal ? L('दुवैमा भौम दोष भएकाले प्रचलित मतमा दोष साम्य मानिन्छ। ', 'Both have maṅgala doṣa, which common practice treats as balancing out. ', 'दोनों में भौम दोष होने से प्रचलित मत में दोष साम्य माना जाता है। ') : '') +
        L('श्लोकमा लग्नबाट १, ४, ७, ८ र १२ भाव छन्; केही परम्परामा दोस्रो भाव पनि गनिन्छ। चन्द्र र शुक्रबाट पनि हेर्ने चलन भएकाले ती सन्दर्भका लागि देखाइएका छन्। श्लोकको कठोर भाषा परम्परागत कथन हो; यसलाई डर वा दोषारोपणको आधार बनाउनु हुँदैन।',
          'The verse counts houses 1, 4, 7, 8 and 12 from the lagna; some traditions also count the 2nd. Some also look from the Moon and Venus, so those are shown for reference. The verse\'s harsh words are a traditional statement and are no reason for fear or blame.',
          'श्लोक में लग्न से 1, 4, 7, 8 और 12 भाव हैं; कुछ परंपराओं में दूसरा भाव भी गिना जाता है। चंद्र और शुक्र से भी देखने की परंपरा होने से वे संदर्भ के लिए दिखाए गए हैं। श्लोक की कठोर भाषा पारंपरिक कथन है; इसे भय या दोषारोपण का आधार नहीं बनाना चाहिए।'))]));

    // 7 · seventh house and running daśā
    const lord7 = p => [2,5,3,1,0,3,5,2,4,6,6,4][(p.asc + 6) % 12];
    const inHouse = (p, h) => p.signs.map((sg, i) => [sg, i]).filter(([sg]) => house(p, sg) === h).map(([, i]) => planets[i]).join(', ') || '—';
    const at = (p, i) => signs[p.signs[i]] + ' · ' + ord(house(p, p.signs[i])) + L(' भाव', ' house', ' भाव');
    const now = Date.now();
    // Before birth nothing is running, and the next period is the one the birth begins with.
    const dashaNow = p => { if (now < p.dashas[0].start) return [null, p.dashas[0]]; const i = runningIndex(p.dashas, now); return i < 0 ? null : [p.dashas[i], p.dashas[i + 1]]; };
    const dRow = (p, k) => { const d = dashaNow(p), ad = ms => nep(new Date(p.born.local(ms)).toISOString().slice(0, 10)); if (!d || !d[k]) return '—'; return planets[d[k].lord] + ' · ' + ad(d[k].start) + L(' देखि ', ' to ', ' से ') + ad(d[k].end); };
    root.append(pg(7, [heading(L('सप्तम भाव र दशा', 'Seventh house and daśā', 'सप्तम भाव और दशा'), L('विवाहको भाव, कारक ग्रह र चलिरहेको महादशा', 'The house of marriage, its significators and the running mahādaśā', 'विवाह का भाव, कारक ग्रह और चल रही महादशा')),
      table(['', L('वर', 'Groom', 'वर'), L('कन्या', 'Bride', 'कन्या')], [
        mrow(L('सप्तम भावको राशि', 'Sign of the 7th house', 'सप्तम भाव की राशि'), p => signs[(p.asc + 6) % 12]),
        mrow(L('सप्तमेश', '7th lord', 'सप्तमेश'), p => planets[lord7(p)] + ' · ' + at(p, lord7(p))),
        mrow(L('सप्तममा ग्रह', 'Planets in the 7th', 'सप्तम में ग्रह'), p => inHouse(p, 7)),
        mrow(L('शुक्र (विवाहको कारक)', 'Venus (significator of marriage)', 'शुक्र (विवाह का कारक)'), p => at(p, 5)),
        mrow(L('बृहस्पति (पतिको कारक)', 'Jupiter (significator of the husband)', 'बृहस्पति (पति का कारक)'), p => at(p, 4)),
        mrow(L('नवांश लग्न', 'Navāṃśa lagna', 'नवांश लग्न'), p => signs[p.d9asc]),
        mrow(L('नवांशमा शुक्र', 'Venus in the navāṃśa', 'नवांश में शुक्र'), p => signs[p.d9[5]]),
        mrow(L('चलिरहेको महादशा', 'Running mahādaśā', 'चल रही महादशा'), p => dRow(p, 0)),
        mrow(L('अर्को महादशा', 'Next mahādaśā', 'अगली महादशा'), p => dRow(p, 1))], [30, 35, 35]),
      el('p', 'pj-note', L('परम्परामा वरका लागि शुक्र र कन्याका लागि बृहस्पति तथा दुवैका लागि सप्तम भाव र सप्तमेशलाई विवाहको मुख्य सङ्केत मानिन्छ। दशा जन्मक्षणदेखि ३६५.२५ दिनको वर्षले ई.सं. मितिमा गनिएको छ। यो तालिका तथ्य मात्र हो; फलादेश योग्य ज्योतिषीले दुवै कुण्डली हेरेर गर्छन्।',
        'Tradition reads marriage mainly from the 7th house and its lord, with Venus for the groom and Jupiter for the bride. Daśā dates count 365.25-day years from the moment of birth, in AD. This table gives facts only; a qualified jyotiṣī reads both charts for interpretation.',
        'परंपरा में वर के लिए शुक्र और कन्या के लिए बृहस्पति तथा दोनों के लिए सप्तम भाव और सप्तमेश को विवाह का मुख्य संकेत माना जाता है। दशा जन्म क्षण से 365.25 दिन के वर्ष से ई. तिथि में गिनी गई है। यह तालिका केवल तथ्य है; फलादेश योग्य ज्योतिषी दोनों कुंडली देखकर करते हैं।'))]));

    // 8 · summary, blessing, seal and signature
    const summary = el('ul', 'pj-summary');
    const li = t => summary.append(el('li', null, t));
    li(L('अष्टकूट गुण: ', 'Aṣṭakūṭa guṇas: ', 'अष्टकूट गुण: ') + m.score(match.total) + ' / ' + nep(36) + '. ' + m.bandText(m.band(match.total)));
    li(L('नाडी दोष: ', 'Nāḍī doṣa: ', 'नाड़ी दोष: ') + yes(match.nadiDosha) + (match.nadiDosha && match.nadiExceptions.length ? L(' (प्रचलित परिहार सहित)', ' (with a common parihāra)', ' (प्रचलित परिहार सहित)') : ''));
    li(L('भकूट दोष: ', 'Bhakūṭa doṣa: ', 'भकूट दोष: ') + yes(match.bhakootDosha) + (match.bhakootDosha && match.bhakootExceptions.length ? L(' (प्रचलित परिहार सहित)', ' (with a common parihāra)', ' (प्रचलित परिहार सहित)') : ''));
    li(L('भौम दोष: वर ', 'Maṅgala doṣa: groom ', 'भौम दोष: वर ') + yes(groom.mangala.dosha) + L(', कन्या ', ', bride ', ', कन्या ') + yes(bride.mangala.dosha) + (bothMangal ? L(' (दोष साम्य)', ' (balanced)', ' (दोष साम्य)') : ''));
    const calc = 'Moshier / Swiss Ephemeris · ' + ayanNames[groom.record.ayan] + ' · ' + (groom.record.node === 'mean' ? L('मध्यम राहु', 'mean Rāhu', 'मध्यम राहु') : L('स्पष्ट राहु', 'true Rāhu', 'स्पष्ट राहु'));
    const foot = el('div', 'pj-foot'); foot.append(seal(), signature());
    root.append(pg(8, [heading(L('निष्कर्ष र शुभकामना', 'Summary and blessing', 'निष्कर्ष और शुभकामना')), summary,
      (() => { const t = el('div', 'pj-space pj-tippani pj-tippani-sm'); t.append(el('span', 'pj-tippani-label', L('टिप्पणी', 'Notes', 'टिप्पणी'))); return t; })(),
      verse(['समञ्जन्तु विश्वे देवाः समापो हृदयानि नौ ।', 'सं मातरिश्वा सं धाता समु देष्ट्री दधातु नौ ॥']),
      el('p', 'pj-cite', L('ऋग्वेद १०.८५.४७', 'Ṛgveda 10.85.47', 'ऋग्वेद 10.85.47')),
      el('p', 'pj-blessing pj-big', '॥ शुभं भवतु ॥'),
      divider(),
      fields([[L('तयार गरिएको मिति', 'Prepared on', 'तैयार करने की तिथि'), nep(todayLocal())], [L('गणना आधार', 'Calculation', 'गणना आधार'), calc]]),
      foot,
      el('p', 'pj-note', L('यो मिलान परम्परागत अष्टकूट पद्धतिमा आधारित सांस्कृतिक अध्ययन हो, वैज्ञानिक परीक्षण होइन। विवाहको निर्णय दुवै व्यक्ति र परिवारको हो।', 'This matching is a cultural study by the traditional aṣṭakūṭa method, not a scientific test. The decision to marry belongs to the two people and their families.', 'यह मिलान पारंपरिक अष्टकूट पद्धति पर आधारित सांस्कृतिक अध्ययन है, वैज्ञानिक परीक्षण नहीं। विवाह का निर्णय दोनों व्यक्ति और परिवार का है।'))]));
    return root;
  }

  // ---- वर्षफल: one year from the birthday, with daśā and the slow planets' transits ----
  const VARSHA_SHEETS = 6, YEAR_MS = 365.25 * 864e5;
  async function computeVarsha(d) {
    const swe = await sweReady();
    const r = d.record;
    const b = new Date(d.dates.day), born = d.born;
    const bd = y => Date.UTC(y, b.getUTCMonth(), b.getUTCDate());
    // The year runs from midnight to midnight at the birthplace; "now" is read on the same calendar.
    const nowWall = born.local(Date.now());
    let year = new Date(nowWall).getUTCFullYear(); if (bd(year) > nowWall) year--;
    year = Math.max(year, b.getUTCFullYear());   // a birth still to come: its first year, never a year before it
    const start = born.toUtc(bd(year)), end = born.toUtc(bd(year + 1));
    const nak = Math.floor(d.step / 4);
    const fraction = d.period ? d.period.elapsed / d.period.total : (d.moon % (4 * padaSize)) / (4 * padaSize);
    const mds = mahadashas(nak, fraction, born.utc), ads = [];
    for (const md of mds) {
      if (md.end <= start || md.start >= end) continue;
      const k = DASHA_ORDER.indexOf(md.lord), yrs = DASHA_YEARS[k];
      let t = md.end - yrs * YEAR_MS;
      for (let i = 0; i < 9; i++) {
        const kk = (k + i) % 9, s0 = t, e0 = t + yrs * DASHA_YEARS[kk] / 120 * YEAR_MS; t = e0;
        if (e0 <= start || s0 >= end) continue;
        ads.push({md: md.lord, ad: DASHA_ORDER[kk], start: Math.max(s0, md.start), end: e0, full: s0, k: kk});
      }
    }
    // Pratyantar daśā inside each antardaśā: antardaśā length × the planet's years ÷ 120, starting with the antardaśā lord.
    const pds = [];
    for (const a of ads) {
      const len = a.end - a.full; let t = a.full;
      for (let i = 0; i < 9; i++) {
        const kp = (a.k + i) % 9, s0 = t, e0 = t + len * DASHA_YEARS[kp] / 120; t = e0;
        if (e0 <= start || s0 >= end) continue;
        pds.push({md: a.md, ad: a.ad, pd: DASHA_ORDER[kp], start: Math.max(s0, a.start), end: e0});
      }
    }
    // Transits: sidereal longitudes looked at every day, and each change of sign then found to the minute, with the chart's own ayanāṃśa and Rāhu option.
    const modes = {lahiri: swe.SE_SIDM_LAHIRI, raman: swe.SE_SIDM_RAMAN, krishnamurti: swe.SE_SIDM_KRISHNAMURTI};
    swe.swe_set_sid_mode(modes[r.ayan] ?? swe.SE_SIDM_LAHIRI, 0, 0);
    const flags = swe.SEFLG_MOSEPH | swe.SEFLG_SIDEREAL | swe.SEFLG_SPEED;
    const BODIES = [[0, swe.SE_SUN], [4, swe.SE_JUPITER], [6, swe.SE_SATURN], [7, r.node === 'true' ? swe.SE_TRUE_NODE : swe.SE_MEAN_NODE]];
    const at = ms => { const jd = ms / 864e5 + 2440587.5, o = {}; for (const [i, code] of BODIES) { const x = swe.swe_calc_ut(jd, code, flags); o[i] = {lon: mod(x[0], 360), retro: x[3] < 0}; } o[8] = {lon: mod(o[7].lon + 180, 360), retro: o[7].retro}; return o; };
    const sg = v => Math.floor(v / 30);
    const ingress = [];
    let prev = at(start);
    for (let t = start; t < end; t += 864e5) {
      const next = Math.min(t + 864e5, end), now = at(next);
      for (const i of [4, 6, 7, 8]) if (sg(now[i].lon) !== sg(prev[i].lon)) {
        let a = t, z = next;
        while (z - a > 6e4) { const m = (a + z) / 2; if (sg(at(m)[i].lon) === sg(prev[i].lon)) a = m; else z = m; }
        ingress.push({planet: i, from: sg(prev[i].lon), to: sg(now[i].lon), date: z, retro: now[i].retro});
      }
      prev = now;
    }
    const months = [];
    for (let m = 0; m < 12; m++) {
      // A birthday on the 29th to 31st falls on the last day of a shorter month, not in the month after.
      const last = new Date(Date.UTC(year, b.getUTCMonth() + m + 1, 0)).getUTCDate();
      const t = born.toUtc(Date.UTC(year, b.getUTCMonth() + m, Math.min(b.getUTCDate(), last)));
      months.push({t, pos: at(t), ad: ads.find(a => a.start <= t && t < a.end)});
    }
    swe.swe_set_sid_mode(modes[r.ayan] ?? swe.SE_SIDM_LAHIRI, 0, 0);
    return {...d, varsha: {year, start, end, mds: mds.filter(x => x.end > start && x.start < end), ads, pds, ingress, months, first: at(start), last: at(end)}};
  }

  function buildVarsha(v) {
    varshaNames(v);
    const d = v, V = v.varsha, record = d.record;
    const pg = (n, inner, compact) => page(n, inner, VARSHA_SHEETS, compact);
    const root = el('div', 'pj-doc pj-varsha'); root.lang = lang === 'en' ? 'en' : lang;
    const asc = Math.floor(d.position[0] / signSize), moonSign = Math.floor(d.moon / signSize);
    const day = ms => nep(new Date(d.born.local(ms)).toISOString().slice(0, 10));
    const enOrd = n => n + ((n % 100 >= 11 && n % 100 <= 13) ? 'th' : ({1: 'st', 2: 'nd', 3: 'rd'}[n % 10] || 'th'));
    const ord = n => L(nep(n) + 'औँ', enOrd(n), nep(n) + 'वाँ');
    const from = (base, s) => ((s - base + 12) % 12) + 1;
    const place = s => signs[s] + ' · ' + L('लग्नबाट ', 'from lagna ', 'लग्न से ') + ord(from(asc, s)) + ' · ' + L('चन्द्रबाट ', 'from Moon ', 'चंद्र से ') + ord(from(moonSign, s));
    const sg = x => Math.floor(x.lon / 30);
    const yearText = day(V.start) + L(' देखि ', ' to ', ' से ') + day(V.end);
    // Saturn from the Moon: sāḍe sātī (12, 1, 2) and the 4th and 8th (ḍhaiyā).
    const saturnNote = s => { const h = from(moonSign, s); return h === 12 ? L('साढे साती: पहिलो चरण', 'Sāḍe sātī: first phase', 'साढ़े साती: पहला चरण') : h === 1 ? L('साढे साती: मध्य चरण', 'Sāḍe sātī: middle phase', 'साढ़े साती: मध्य चरण') : h === 2 ? L('साढे साती: अन्तिम चरण', 'Sāḍe sātī: last phase', 'साढ़े साती: अंतिम चरण') : h === 4 ? L('चतुर्थ शनि (ढैया)', 'Saturn 4th from the Moon (ḍhaiyā)', 'चतुर्थ शनि (ढैया)') : h === 8 ? L('अष्टम शनि (ढैया)', 'Saturn 8th from the Moon (ḍhaiyā)', 'अष्टम शनि (ढैया)') : L('साढे साती वा ढैया छैन', 'No sāḍe sātī or ḍhaiyā', 'साढ़े साती या ढैया नहीं'); };
    const jupNote = s => [2, 5, 7, 9, 11].includes(from(moonSign, s)) ? L('परम्परामा अनुकूल मानिने स्थान', 'a placement tradition counts as favourable', 'परंपरा में अनुकूल माना जाने वाला स्थान') : L('परम्परामा सामान्य वा प्रतिकूल मानिने स्थान', 'a placement tradition counts as neutral or difficult', 'परंपरा में सामान्य या प्रतिकूल माना जाने वाला स्थान');

    // 1 · cover
    const art = el('div', 'pj-art');
    const frame = el('figure', 'pj-ganesha'); const img = el('img'); img.src = GANESHA_URL; img.alt = L('ऋद्धि सिद्धि गणपति', 'Riddhi-Siddhi Ganapati', 'ऋद्धि सिद्धि गणपति'); frame.append(img);
    const kalash = mirror => { const k = el('img', 'pj-kalash' + (mirror ? ' pj-mirror' : '')); k.src = KALASH_URL; k.alt = ''; return k; };
    art.append(kalash(false), frame, kalash(true));
    root.append(pg(1, [art, el('p', 'pj-invocation', '॥ श्रीगणेशाय नमः ॥'), divider(),
      (() => { const p = el('p', 'pj-verse pj-verse-sm'); p.append('ब्रह्मा मुरारिस्त्रिपुरान्तकारी भानुः शशी भूमिसुतो बुधश्च ।', el('br'), 'गुरुश्च शुक्रः शनिराहुकेतवः सर्वे ग्रहाः शान्तिकरा भवन्तु ॥'); return p; })(),
      divider(),
      el('h1', 'pj-title', L('वर्षफल', 'Varṣaphala', 'वर्षफल')),
      el('p', 'pj-subtitle', L('जन्मदिनदेखि अर्को जन्मदिनसम्मको वर्ष', 'The year from one birthday to the next', 'जन्मदिन से अगले जन्मदिन तक का वर्ष')),
      fields([[L('जातकको नाम', 'Name', 'जातक का नाम'), varshaExtra.name], [L('वर्ष', 'Year', 'वर्ष'), yearText], [L('जन्म मिति', 'Date of birth', 'जन्म तिथि'), nep(d.dates.ad) + (d.dates.bs && lang === 'ne' ? ' · ' + L('वि.सं. ', 'BS ', 'वि.सं. ') + nep(d.dates.bs) : '')]]),
      el('p', 'pj-blessing', '॥ शुभमस्तु ॥')]));

    // 2 · the year at a glance
    const md = V.mds.map(x => planets[x.lord]).join(L(' र ', ' and ', ' और '));
    const glance = el('ul', 'pj-summary');
    const li = t => glance.append(el('li', null, t));
    li(L('चलिरहेको महादशा: ', 'Mahādaśā this year: ', 'चल रही महादशा: ') + md + '.');
    li(L('यस वर्षका अन्तर्दशा: ', 'Antardaśās this year: ', 'इस वर्ष की अंतर्दशा: ') + V.ads.map(a => planets[a.ad]).join(', ') + '.');
    li(L('शनि वर्षको सुरुमा ', 'Saturn at the start of the year: ', 'वर्ष के आरंभ में शनि ') + signs[sg(V.first[6])] + L(' राशिमा', '', ' राशि में') + ' · ' + saturnNote(sg(V.first[6])) + '.');
    if (sg(V.first[6]) !== sg(V.last[6])) li(L('वर्षको अन्त्यमा शनि ', 'Saturn at the end of the year: ', 'वर्ष के अंत में शनि ') + signs[sg(V.last[6])] + ' · ' + saturnNote(sg(V.last[6])) + '.');
    li(L('बृहस्पति वर्षको सुरुमा चन्द्रबाट ', 'Jupiter at the start of the year: ', 'वर्ष के आरंभ में बृहस्पति चंद्र से ') + (lang === 'en' ? ord(from(moonSign, sg(V.first[4]))) + ' from the Moon, ' : ord(from(moonSign, sg(V.first[4]))) + L(' स्थानमा, ', '', ' स्थान में, ')) + jupNote(sg(V.first[4])) + '.');
    li(L('राहु–केतु: ', 'Rāhu–Ketu: ', 'राहु–केतु: ') + signs[sg(V.first[7])] + ' / ' + signs[sg(V.first[8])] + '.');
    root.append(pg(2, [heading(L('वर्षको सार', 'The year at a glance', 'वर्ष का सार'), yearText),
      fields([[L('लग्न', 'Lagna', 'लग्न'), signs[asc]], [L('जन्मराशि', 'Moon sign', 'जन्म राशि'), signs[moonSign]], [L('नक्षत्र · पाउ', 'Nakṣatra · pāda', 'नक्षत्र · चरण'), d.mansion.name + ' · ' + nep(d.pada + 1)]]),
      glance,
      el('p', 'pj-note', L('गोचर फल परम्परामा चन्द्र राशिबाट हेरिन्छ: बृहस्पति २, ५, ७, ९ र ११ औँ स्थानमा अनुकूल, शनि ३, ६ र ११ औँ स्थानमा अनुकूल मानिन्छन्। दशा र गोचर दुवै मिलाएर हेर्ने चलन छ।',
        'Tradition reads transits from the Moon sign: Jupiter is counted favourable in the 2nd, 5th, 7th, 9th and 11th, and Saturn in the 3rd, 6th and 11th. The custom is to read daśā and transit together.',
        'गोचर फल परंपरा में चंद्र राशि से देखा जाता है: बृहस्पति 2, 5, 7, 9 और 11वें स्थान में तथा शनि 3, 6 और 11वें स्थान में अनुकूल माने जाते हैं। दशा और गोचर दोनों मिलाकर देखने की परंपरा है।'))]));

    // 3 · daśā
    root.append(pg(3, [heading(L('यस वर्षको दशा', 'Daśā in this year', 'इस वर्ष की दशा'), L('विंशोत्तरी महादशा र अन्तर्दशा', 'Viṃśottarī mahādaśā and antardaśā', 'विंशोत्तरी महादशा और अंतर्दशा')),
      table([L('महादशा', 'Mahādaśā', 'महादशा'), L('अन्तर्दशा', 'Antardaśā', 'अंतर्दशा'), L('आरम्भ', 'From', 'आरंभ'), L('समाप्ति', 'To', 'समाप्ति')],
        V.ads.map(a => [planets[a.md], planets[a.ad], day(a.start), day(a.end)]), [25, 25, 25, 25]),
      el('h3', 'pj-sub', L('प्रत्यन्तर दशा', 'Pratyantar daśā', 'प्रत्यंतर दशा')),
      table([L('अन्तर्दशा', 'Antardaśā', 'अंतर्दशा'), L('प्रत्यन्तर', 'Pratyantar', 'प्रत्यंतर'), L('आरम्भ', 'From', 'आरंभ'), L('समाप्ति', 'To', 'समाप्ति')],
        V.pds.map(a => [planets[a.md] + '–' + planets[a.ad], planets[a.pd], day(a.start), day(a.end)]), [25, 25, 25, 25]),
      el('p', 'pj-note', L('अन्तर्दशाको अवधि = महादशा वर्ष × अन्तर्दशा ग्रहको वर्ष ÷ १२०; प्रत्यन्तर त्यसै गरी अन्तर्दशाभित्र। मिति जन्मक्षणदेखि ३६५.२५ दिनको वर्षले ई.सं. मा गनिएका छन्; पात्रो र परम्पराअनुसार केही दिन फरक हुन सक्छ।',
        'Antardaśā length = mahādaśā years × the antardaśā planet\'s years ÷ 120; pratyantar divides each antardaśā the same way. Dates count 365.25-day years from the moment of birth, in AD; almanacs and traditions can differ by a few days.',
        'अंतर्दशा की अवधि = महादशा वर्ष × अंतर्दशा ग्रह के वर्ष ÷ 120; प्रत्यंतर इसी तरह अंतर्दशा के भीतर। तिथियाँ जन्म क्षण से 365.25 दिन के वर्ष से ई. में गिनी गई हैं; पंचांग और परंपरा अनुसार कुछ दिन अलग हो सकती हैं।'))]));

    // 4 · transits of the slow planets, with the chart of the sky at the start of the year
    const gochar = [4, 6, 7, 8].map(i => ({sign: sg(V.first[i]), label: planetShort[i] + (V.first[i].retro && i < 7 ? '(व)' : '')}));
    const rows4 = V.ingress.map(x => [planets[x.planet], signs[x.from] + ' → ' + signs[x.to] + (x.retro && x.planet < 7 ? L(' (वक्री)', ' (retrograde)', ' (वक्री)') : ''), day(x.date), L('लग्नबाट ', '', 'लग्न से ') + ord(from(asc, x.to)) + ' · ' + L('चन्द्रबाट ', '', 'चंद्र से ') + ord(from(moonSign, x.to))]);
    const t4 = rows4.length ? table([L('ग्रह', 'Planet', 'ग्रह'), L('राशि परिवर्तन', 'Change of sign', 'राशि परिवर्तन'), L('मिति', 'Date', 'तिथि'), L('नयाँ स्थान (लग्न · चन्द्र)', 'New place (lagna · Moon)', 'नया स्थान (लग्न · चंद्र)')], rows4, [16, 38, 18, 28])
      : el('p', null, L('यस वर्ष बृहस्पति, शनि, राहु र केतुको राशि परिवर्तन छैन।', 'Jupiter, Saturn, Rāhu and Ketu do not change sign this year.', 'इस वर्ष बृहस्पति, शनि, राहु और केतु का राशि परिवर्तन नहीं है।'));
    root.append(pg(4, [heading(L('गोचर', 'Transits', 'गोचर'), L('बृहस्पति, शनि, राहु र केतु', 'Jupiter, Saturn, Rāhu and Ketu', 'बृहस्पति, शनि, राहु और केतु')),
      (() => { const w = el('div', 'pj-center'); w.append(chart(300, L('वर्षारम्भको गोचर (जन्म लग्नमा)', 'Transits at the start of the year (on the birth lagna)', 'वर्षारंभ का गोचर (जन्म लग्न पर)'), asc, gochar)); return w; })(),
      table([L('ग्रह', 'Planet', 'ग्रह'), L('राशि', 'Sign', 'राशि'), L('लग्नबाट', 'From lagna', 'लग्न से'), L('चन्द्रबाट', 'From Moon', 'चंद्र से')], [4, 6, 7, 8].map(i => [planets[i], signs[sg(V.first[i])], ord(from(asc, sg(V.first[i]))), ord(from(moonSign, sg(V.first[i])))]), [25, 25, 25, 25]),
      el('h3', 'pj-sub', L('राशि परिवर्तन', 'Changes of sign', 'राशि परिवर्तन')), t4]));

    // 5 · month by month
    root.append(pg(5, [heading(L('महिनाअनुसार', 'Month by month', 'माह अनुसार'), L('हरेक महिनाको सुरुमा ग्रह र दशा', 'Planets and daśā at the start of each month', 'हर माह के आरंभ में ग्रह और दशा')),
      table([L('मिति', 'Date', 'तिथि'), L('सूर्य', 'Sun', 'सूर्य'), L('बृहस्पति', 'Jupiter', 'बृहस्पति'), L('शनि', 'Saturn', 'शनि'), L('राहु', 'Rāhu', 'राहु'), L('अन्तर्दशा', 'Antardaśā', 'अंतर्दशा')],
        V.months.map(m => [day(m.t), signs[sg(m.pos[0])], signs[sg(m.pos[4])] + ' · ' + nep(from(moonSign, sg(m.pos[4]))), signs[sg(m.pos[6])] + ' · ' + nep(from(moonSign, sg(m.pos[6]))), signs[sg(m.pos[7])], m.ad ? planets[m.ad.md] + '–' + planets[m.ad.ad] : '—']), [16, 14, 19, 19, 14, 18]),
      el('p', 'pj-note', L('ग्रहसँगको अङ्क चन्द्र राशिबाट गनिएको स्थान हो। सूर्यको राशिले सौर मास जनाउँछ।', 'The number after a planet is its place counted from the Moon sign. The Sun\'s sign marks the solar month.', 'ग्रह के साथ का अंक चंद्र राशि से गिना गया स्थान है। सूर्य की राशि सौर मास बताती है।'))], true));

    // 6 · blessing, seal and signature
    const foot = el('div', 'pj-foot'); foot.append(seal(), signature());
    root.append(pg(6, [heading(L('शुभकामना', 'Blessing', 'शुभकामना')),
      (() => { const t = el('div', 'pj-space pj-tippani'); t.append(el('span', 'pj-tippani-label', L('टिप्पणी', 'Notes', 'टिप्पणी'))); return t; })(),
      el('p', 'pj-blessing pj-big', '॥ शुभं भूयात् ॥ कल्याणमस्तु ॥'), divider(),
      fields([[L('तयार गरिएको मिति', 'Prepared on', 'तैयार करने की तिथि'), nep(todayLocal())], [L('गणना आधार', 'Calculation', 'गणना आधार'), 'Moshier / Swiss Ephemeris · ' + (ayanNames[record.ayan] || ayanNames.lahiri)]]),
      foot,
      el('p', 'pj-note', L('यो वर्षफल दशा र गोचरको खगोलीय गणनामा आधारित छ। फलादेशका लागि योग्य ज्योतिषीसँग परामर्श गर्नुहोस्।', 'This varṣaphala is based on astronomical calculation of daśā and transits. For interpretation, consult a qualified astrologer.', 'यह वर्षफल दशा और गोचर की खगोलीय गणना पर आधारित है। फलादेश के लिए योग्य ज्योतिषी से परामर्श करें।'))]));
    return root;
  }
  async function varshaOrder(v) {
    const r = v.record;
    return 'JV-' + b32(await sha(['jd-varsha-v1', (r.name || '').trim().toLowerCase(), v.dates.ad, r.time, r.lat, r.lon, r.ayan, v.varsha.year].join('|')), 6);
  }
  async function varshaCode(order) {
    const c = b32(await sha('jd-varsha-v1|' + order + '|fd91c39f9a18c37498c8d0693cc2542c'), 8);
    return c.slice(0, 4) + '-' + c.slice(4);
  }

  // ---- Order: sample preview, PayPal payment, unlock code ----
  // The app has no server, so it cannot see a PayPal payment. Each chart gets an order number (a short hash
  // of its birth details, no details leave the device). The buyer pays with that number in the PayPal note,
  // Lok sends back an unlock code made from the order number with his private code page, and the code
  // unlocks the download for that chart on this device.
  const PAYPAL = 'https://www.paypal.com/qrcodes/managed/076045b8-ec3f-4296-ba52-5d5ab527da40';
  const EMAIL = 'lokpokhrel11@yahoo.com';
  // Bank details for buyers in Nepal only, from one Nepali bank to another.
  const BANK_DETAILS = 'Everest Bank (एभरेष्ट बैंक)\nखाताको नाम / Account name: LOK RAJ POKHREL\nखाता नं. / Account no.: 08900501202675\nSWIFT: EVBLNPKA';
  const KEY = 'kundali-patrika-unlocked';
  // Region: Nepal and India pay a local price for the PDF only (no mailed scrolls there yet).
  const REGION_KEY = 'kundali-region';
  // 'ca' = Canada (CAD), 'other' = the USA and everywhere else (USD). Both are kept as 'other' plus the pay-from choice.
  const region = () => {
    try { const r = localStorage.getItem(REGION_KEY); if (['np', 'in', 'other'].includes(r)) return payFrom(r); } catch (_) {}
    const tz = (() => { try { return Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (_) { return ''; } })();
    return /Kathmandu|Katmandu/.test(tz) ? 'np' : /Kolkata|Calcutta|Colombo|Dhaka|Dacca|Karachi|Thimphu|Thimbu|Maldives/.test(tz) ? 'in' : payFrom('other');
  };
  const setRegion = r => { if (r === 'ca' || r === 'other') setPayFrom(r); try { localStorage.setItem(REGION_KEY, r === 'ca' ? 'other' : r); } catch (_) {} applyRegion(); const on = document.querySelector('#tabbar .tab.is-on'); if (on && on.hidden) document.querySelector('#tabbar [data-tab="seva"]')?.click(); };
  const dollarText = t => L(t.replace(/\d/g, d => '०१२३४५६७८९'[d]), t, t);
  const dollars = (r, cad) => dollarText(dollarPrice(r, cad));
  // The janmapatrikā PDF and the milān report PDF cost the same.
  const varshaPrice = r => r === 'np' ? L('रु ७००', 'NPR 700', 'नेपाली रु 700') : r === 'in' ? L('भा.रु. ७००', 'INR 700', '₹700') : dollars(r, 25);
  const priceText = (r, kind) => kind === 'varsha' ? varshaPrice(r) : r === 'np' ? L('रु ५००', 'NPR 500', 'नेपाली रु 500') : r === 'in' ? L('भा.रु. ५००', 'INR 500', '₹500') : dollars(r, 20);
  function applyRegion() {
    const r = region();
    document.querySelectorAll('[data-region-picker] [data-region]').forEach(b => { const on = b.dataset.region === r; b.setAttribute('aria-pressed', String(on)); b.classList.toggle('is-on', on); });
    document.querySelectorAll('[data-region-hide]').forEach(n => { n.hidden = n.dataset.regionHide.split(' ').includes(r === 'ca' ? 'other' : r); });
    document.querySelectorAll('[data-price-pdf]').forEach(n => { n.textContent = priceText(r); });
    document.querySelectorAll('[data-price-milan]').forEach(n => { n.textContent = priceText(r); });
    document.querySelectorAll('[data-cad]').forEach(n => { const own = r === 'other' && n.dataset.usd; n.textContent = (own || n.dataset.cad).split(' ').map(v => own ? dollarText('US$' + v) : dollars(r, +v)).join(n.dataset.join || ' / '); });
    document.querySelectorAll('[data-price-varsha]').forEach(n => { n.textContent = varshaPrice(r); });
    document.querySelectorAll('[data-price-muhurta]').forEach(n => { n.textContent = muhurtaPrice(r); });
    document.querySelectorAll('[data-price-restore]').forEach(n => { n.textContent = restorePrice(r); });
    document.querySelectorAll('[data-price-pro-month]').forEach(n => { n.textContent = r === 'np' ? L('महिनाको करिब रु ६७०', 'About NPR 670 a month', 'महीने का लगभग नेपाली रु 670') : r === 'in' ? L('महिनाको करिब भा.रु. ५००', 'About INR 500 a month', 'महीने का लगभग ₹500') : L('महिनाको करिब ', 'About ', 'महीने का लगभग ') + dollars(r, 17) + L('', ' a month', ''); });
    document.querySelectorAll('[data-price-pro]').forEach(n => { n.textContent = proPrice(r); });
    document.querySelectorAll('[data-price-pack]').forEach(n => { n.textContent = packPrice(r); });
    document.querySelectorAll('[data-price-review]').forEach(n => { n.textContent = reviewPrice(r); });
    document.querySelectorAll('[data-price-reading]').forEach(n => { n.textContent = readingPrice(r); });
    document.querySelectorAll('[data-price-question]').forEach(n => { n.textContent = questionPrice(r); });
    document.querySelectorAll('[data-price-card]').forEach(n => { n.textContent = r === 'np' ? L('रु २००', 'NPR 200', 'नेपाली रु 200') : r === 'in' ? L('भा.रु. १५०', 'INR 150', '₹150') : dollars(r, 5); });
    document.querySelectorAll('[data-price-nama]').forEach(n => { n.textContent = namaPrice(r); });
    document.querySelectorAll('[data-price-consult]').forEach(n => { n.textContent = consultPrice(r, n.dataset.priceConsult); });
    orderMails();
    window.dispatchEvent(new Event('regionchange'));
  }
  // Zoom consultation prices by region (Nepal and India pay a local price).
  const consultPrice = (r, min) => min === '45'
    ? (r === 'np' ? L('रु ३,०००', 'NPR 3,000', 'नेपाली रु 3,000') : r === 'in' ? L('भा.रु. २,०००', 'INR 2,000', '₹2,000') : dollars(r, 75))
    : (r === 'np' ? L('रु ४,०००', 'NPR 4,000', 'नेपाली रु 4,000') : r === 'in' ? L('भा.रु. ३,०००', 'INR 3,000', '₹3,000') : dollars(r, 100));
  const reviewPrice = r => r === 'np' ? L('रु १,५००', 'NPR 1,500', 'नेपाली रु 1,500') : r === 'in' ? L('भा.रु. १,५००', 'INR 1,500', '₹1,500') : dollars(r, 35);
  // Written faladeśa: 3 to 4 pages Lok writes himself for one chart, sent by email. Nothing is generated by the app.
  const readingPrice = r => r === 'np' ? L('रु २,०००', 'NPR 2,000', 'नेपाली रु 2,000') : r === 'in' ? L('भा.रु. १,५००', 'INR 1,500', '₹1,500') : dollars(r, 45);
  // One question, one short written answer; the fee comes off a consultation booked afterwards.
  const questionPrice = r => r === 'np' ? L('रु ७००', 'NPR 700', 'नेपाली रु 700') : r === 'in' ? L('भा.रु. ५००', 'INR 500', '₹500') : dollars(r, 15);
  const muhurtaPrice = r => r === 'np' ? L('रु २,१००', 'NPR 2,100', 'नेपाली रु 2,100') : r === 'in' ? L('भा.रु. १,५००', 'INR 1,500', '₹1,500') : dollars(r, 51);
  const restorePrice = r => r === 'np' ? L('रु २,०००', 'NPR 2,000', 'नेपाली रु 2,000') : r === 'in' ? L('भा.रु. १,५००', 'INR 1,500', '₹1,500') : dollars(r, 45);
  const proPrice = r => (r === 'np' ? L('रु ८,०००', 'NPR 8,000', 'नेपाली रु 8,000') : r === 'in' ? L('भा.रु. ६,०००', 'INR 6,000', '₹6,000') : dollars(r, 199)) + L(' / वर्ष', ' / year', ' / वर्ष');
  // Pack of ten PDFs for jyotiṣīs: a fifth of the price of ten janmapatrikā PDFs.
  const packPrice = r => r === 'np' ? L('रु १,०००', 'NPR 1,000', 'नेपाली रु 1,000') : r === 'in' ? L('भा.रु. १,०००', 'INR 1,000', '₹1,000') : dollars(r, 40);
  const namaPrice = r => r === 'np' ? L('रु १,५००', 'NPR 1,500', 'नेपाली रु 1,500') : r === 'in' ? L('भा.रु. १,५००', 'INR 1,500', '₹1,500') : dollars(r, 40);
  // Order and request emails (scrolls, matching documents, consultations), written in the page's language.
  function orderMails() {
    const person = who => [L(who[0] + 'को नाम', who[1] + '\'s name', who[2] + ' का नाम'), L(who[0] + 'को जन्म मिति (वि.सं. वा ई.सं.)', who[1] + '\'s date of birth (AD or BS)', who[2] + ' की जन्म तिथि (ई. या वि.सं.)'),
      L(who[0] + 'को जन्म समय', who[1] + '\'s time of birth', who[2] + ' का जन्म समय'), L(who[0] + 'को जन्म स्थान', who[1] + '\'s place of birth', who[2] + ' का जन्म स्थान')];
    const groom = person(['वर', 'Groom', 'वर']), bride = person(['कन्या', 'Bride', 'कन्या']);
    const gotra = [L('वरको गोत्र', 'Groom\'s gotra', 'वर का गोत्र'), L('कन्याको गोत्र', 'Bride\'s gotra', 'कन्या का गोत्र')];
    const post = [L('पठाउने ठेगाना (उत्तर अमेरिका)', 'Mailing address (North America)', 'भेजने का पता (उत्तर अमेरिका)'), L('फोन', 'Phone', 'फ़ोन')];
    const zoom = [L('सजिलो हुने मिति र समय (दुई तीनवटा विकल्प)', 'Dates and times that suit you (two or three choices)', 'सुविधाजनक तिथि और समय (दो-तीन विकल्प)'), L('तपाईंको समय क्षेत्र वा सहर', 'Your time zone or city', 'आपका समय क्षेत्र या शहर')];
    // For a chart consultation, fill in the birth details of the chart on screen, if there is one.
    const c = getPatrika()?.record.practice ? null : getPatrika();   // never order for an invented birth
    const one = [[L('जातकको नाम', 'Name of the person', 'जातक का नाम'), c?.record.name || ''], [L('जन्म मिति (वि.सं. वा ई.सं.)', 'Date of birth (AD or BS)', 'जन्म तिथि (ई. या वि.सं.)'), c ? 'AD ' + c.dates.ad + (c.dates.bs ? ' / BS ' + c.dates.bs : '') : ''],
      [L('जन्म समय', 'Time of birth', 'जन्म समय'), c?.record.time || ''], [L('जन्म स्थान', 'Place of birth', 'जन्म स्थान'), c ? (c.metadata?.birthplace || c.record.place || '') : '']];
    const ask = [L('मुख्य प्रश्न वा विषय', 'Main questions or topics', 'मुख्य प्रश्न या विषय')];
    const KINDS = {
      premium: {what: L('हस्तलिखित लोक्ता जन्मपत्रिका (विशेष संस्करण)', 'the handwritten lokta janmapatrikā (premium edition)', 'नेपाली हस्तनिर्मित लोकता कागज पर हस्तलिखित जन्मपत्रिका (विशेष संस्करण)'), scroll: true},
      long: {what: L('हस्तलिखित लोक्ता जन्मपत्रिका (विस्तृत संस्करण, १० पाना)', 'the handwritten lokta janmapatrikā (full edition, 10 sheets)', 'नेपाली हस्तनिर्मित लोकता कागज पर हस्तलिखित जन्मपत्रिका (विस्तृत संस्करण, 10 पृष्ठ)'), scroll: true},
      standard: {what: L('हस्तलिखित लोक्ता जन्मपत्रिका (सामान्य संस्करण)', 'the handwritten lokta janmapatrikā (standard edition)', 'नेपाली हस्तनिर्मित लोकता कागज पर हस्तलिखित जन्मपत्रिका (सामान्य संस्करण)'), scroll: true},
      milanPremium: {what: L('हस्तलिखित मिलान पत्र (विशेष, काठको डन्डीमा)', 'the handwritten matching document (premium, on a wooden rod)', 'हस्तलिखित मिलान पत्र (विशेष, लकड़ी के डंडे पर)'), fields: [...groom, ...bride, ...gotra, ...post]},
      milanStandard: {what: L('हस्तलिखित मिलान पत्र (सामान्य)', 'the handwritten matching document (standard)', 'हस्तलिखित मिलान पत्र (सामान्य)'), fields: [...groom, ...bride, ...gotra, ...post]},
      consult45: {what: L('४५ मिनेटको मिलान परामर्श (Zoom, ', 'a 45-minute matching consultation (Zoom, ', '45 मिनट का मिलान परामर्श (Zoom, ') + consultPrice(region(), '45') + ')', fields: [...groom, ...bride, ...zoom]},
      consult60: {what: L('६० मिनेटको मिलान परामर्श, रिपोर्ट PDF सहित (Zoom, ', 'a 60-minute matching consultation with the report PDF (Zoom, ', '60 मिनट का मिलान परामर्श, रिपोर्ट PDF सहित (Zoom, ') + consultPrice(region(), '60') + ')', fields: [...groom, ...bride, ...zoom]},
      nama: {what: L('नामकरण प्याकेज (', 'the naming package (', 'नामकरण पैकेज (') + namaPrice(region()) + ')', fields: [
        L('बच्चाको जन्म मिति (वि.सं. वा ई.सं.)', 'Baby\'s date of birth (AD or BS)', 'बच्चे की जन्म तिथि (ई. या वि.सं.)'), L('जन्म समय', 'Time of birth', 'जन्म समय'), L('जन्म स्थान', 'Place of birth', 'जन्म स्थान'),
        L('छोरा वा छोरी', 'Boy or girl', 'बेटा या बेटी'), L('पिताको नाम', 'Father\'s name', 'पिता का नाम'), L('माताको नाम', 'Mother\'s name', 'माता का नाम'), L('वंश / गोत्र', 'Family / gotra', 'वंश / गोत्र'),
        L('कस्तो नाम चाहनुहुन्छ (संस्कृत, नेपाली, छोटो, आधुनिक…)', 'What kind of name you would like (Sanskrit, Nepali, short, modern…)', 'कैसा नाम चाहते हैं (संस्कृत, हिंदी, छोटा, आधुनिक…)'),
        L('नचाहिने अक्षर वा नाम', 'Letters or names to avoid', 'न चाहिए ऐसे अक्षर या नाम')]},
      review: {what: L('चिना समीक्षा (', 'a chinā review (', 'चिना समीक्षा (') + reviewPrice(region()) + ')', fields: [
        L('जातकको नाम', 'Name of the person', 'जातक का नाम'), L('जन्म मिति (वि.सं. वा ई.सं.)', 'Date of birth (AD or BS)', 'जन्म तिथि (ई. या वि.सं.)'), L('जन्म समय', 'Time of birth', 'जन्म समय'),
        L('जन्म स्थान', 'Place of birth', 'जन्म स्थान'), L('चिना कसले र कहिले बनाएको (थाहा भए)', 'Who made the chinā and when (if known)', 'चिना किसने और कब बनाई (पता हो तो)'),
        L('कुन फरकबारे जान्न चाहनुहुन्छ', 'Which difference you would like explained', 'कौन सा अंतर समझना चाहते हैं'), L('चिनाको फोटो: यो इमेलमा जोड्नुहोस्', 'Photo of the chinā: attach it to this email', 'चिना की फ़ोटो: इस ईमेल में जोड़ें')]},
      chart45: {what: L('४५ मिनेटको कुण्डली परामर्श (Zoom, ', 'a 45-minute chart consultation (Zoom, ', '45 मिनट का कुंडली परामर्श (Zoom, ') + consultPrice(region(), '45') + ')', fields: [...one, ...ask, ...zoom]},
      chart60: {what: L('६० मिनेटको कुण्डली परामर्श, जन्मपत्रिका PDF सहित (Zoom, ', 'a 60-minute chart consultation with the janmapatrikā PDF (Zoom, ', '60 मिनट का कुंडली परामर्श, जन्मपत्रिका PDF सहित (Zoom, ') + consultPrice(region(), '60') + ')', fields: [...one, ...ask, ...zoom]},
      reading: {what: L('लिखित फलादेश PDF (', 'a written faladeśa PDF (', 'लिखित फलादेश PDF (') + readingPrice(region()) + ')', fields: [...one,
        L('अहिले जीवनमा के चलिरहेको छ, छोटकरीमा (काम, पढाइ, परिवार)', 'What is going on in your life now, in a few lines (work, study, family)', 'अभी जीवन में क्या चल रहा है, संक्षेप में (काम, पढ़ाई, परिवार)'), L('मुख्य एक वा दुई प्रश्न', 'Your main one or two questions', 'मुख्य एक या दो प्रश्न'), L('कुन भाषामा चाहनुहुन्छ (नेपाली वा अङ्ग्रेजी)', 'Language you would like (Nepali or English)', 'किस भाषा में चाहिए (नेपाली या अंग्रेज़ी)')]},
      question: {what: L('एउटा प्रश्नको लिखित उत्तर (', 'a written answer to one question (', 'एक प्रश्न का लिखित उत्तर (') + questionPrice(region()) + ')', fields: [...one,
        L('मेरो एउटा प्रश्न', 'My one question', 'मेरा एक प्रश्न'), L('त्यससम्बन्धी अहिलेको अवस्था, दुई तीन वाक्यमा', 'The situation behind it, in two or three sentences', 'उससे जुड़ी अभी की स्थिति, दो-तीन वाक्यों में'), L('कुन भाषामा चाहनुहुन्छ (नेपाली वा अङ्ग्रेजी)', 'Language you would like (Nepali or English)', 'किस भाषा में चाहिए (नेपाली या अंग्रेज़ी)')]},
      muhurta: {what: L('मुहूर्त (', 'a muhūrta (', 'मुहूर्त (') + muhurtaPrice(region()) + ')', fields: [
        L('कुन कामका लागि (विवाह, गृहप्रवेश, व्रतबन्ध, न्वारन…)', 'What it is for (wedding, gṛhapraveśa, vratabandha, nwāran…)', 'किस कार्य के लिए (विवाह, गृहप्रवेश, यज्ञोपवीत, नामकरण…)'),
        L('कुन अवधिभित्र (जस्तै फागुन–वैशाख, वा मिति)', 'Within which period (months or dates)', 'किस अवधि में (मास या तिथियाँ)'), L('कार्यक्रम हुने सहर र देश', 'City and country of the event', 'कार्यक्रम का शहर और देश'),
        L('सम्बन्धित व्यक्तिको नाम र जन्म मिति, समय, स्थान', 'Name and date, time and place of birth of the person(s) concerned', 'संबंधित व्यक्ति का नाम और जन्म तिथि, समय, स्थान'), L('अन्य कुरा (बिदा, हल उपलब्धता…)', 'Anything else (holidays, venue dates…)', 'अन्य बातें (छुट्टी, स्थल की उपलब्धता…)')]},
      restoreDigital: {what: L('पुरानो चिनाको डिजिटल पुनर्लेखन (', 'digital restoration of an old chinā (', 'पुरानी चिना का डिजिटल पुनर्लेखन (') + restorePrice(region()) + ')', fields: [
        L('जातकको नाम', 'Name of the person', 'जातक का नाम'), L('चिना कसले र कहिले बनाएको (थाहा भए)', 'Who made the chinā and when (if known)', 'चिना किसने और कब बनाई (पता हो तो)'), L('चिनाको फोटो: सबै पाना यो इमेलमा जोड्नुहोस्', 'Photos of the chinā: attach every page to this email', 'चिना की फ़ोटो: सभी पृष्ठ इस ईमेल में जोड़ें')]},
      restorePremium: {what: L('पुरानो चिना लोक्तामा हातले पुनर्लेखन (विशेष, ', 'an old chinā rewritten by hand on lokta (premium, ', 'पुरानी चिना लोकता पर हाथ से पुनर्लेखन (विशेष, ') + dollars(region(), 150) + ')', fields: [
        L('जातकको नाम', 'Name of the person', 'जातक का नाम'), L('चिनाको फोटो: सबै पाना यो इमेलमा जोड्नुहोस्', 'Photos of the chinā: attach every page to this email', 'चिना की फ़ोटो: सभी पृष्ठ इस ईमेल में जोड़ें'), ...post]},
      restoreStandard: {what: L('पुरानो चिना लोक्तामा हातले पुनर्लेखन (सामान्य, ', 'an old chinā rewritten by hand on lokta (standard, ', 'पुरानी चिना लोकता पर हाथ से पुनर्लेखन (सामान्य, ') + dollars(region(), 90) + ')', fields: [
        L('जातकको नाम', 'Name of the person', 'जातक का नाम'), L('चिनाको फोटो: सबै पाना यो इमेलमा जोड्नुहोस्', 'Photos of the chinā: attach every page to this email', 'चिना की फ़ोटो: सभी पृष्ठ इस ईमेल में जोड़ें'), ...post]},
      pro: {what: L('ज्योतिषीका लागि वार्षिक लाइसेन्स (', 'the yearly licence for jyotiṣīs (', 'ज्योतिषियों के लिए वार्षिक लाइसेंस (') + proPrice(region()) + ')', fields: [
        L('PDF मा छापिने पूरा नाम', 'Full name as it should print on the PDFs', 'PDF पर छपने वाला पूरा नाम'), L('पद वा उपाधि (जस्तै ज्यो., पं., डा.)', 'Title (e.g. Jyo., Pt., Dr.)', 'पद या उपाधि (जैसे ज्यो., पं., डॉ.)'),
        L('नामको तलको पंक्ति (जस्तै ज्योतिषी, काठमाडौँ)', 'Line under the name (e.g. Jyotiṣī, Toronto)', 'नाम के नीचे की पंक्ति (जैसे ज्योतिषी, वाराणसी)'), L('फोन', 'Phone', 'फ़ोन')]},
      pack: {what: L('ज्योतिषीका लागि १० PDF को प्याक (', 'a pack of 10 PDFs for jyotiṣīs (', 'ज्योतिषियों के लिए 10 PDF का पैक (') + packPrice(region()) + ')', fields: [
        L('PDF मा छापिने पूरा नाम', 'Full name as it should print on the PDFs', 'PDF पर छपने वाला पूरा नाम'), L('पद वा उपाधि (जस्तै ज्यो., पं., डा.)', 'Title (e.g. Jyo., Pt., Dr.)', 'पद या उपाधि (जैसे ज्यो., पं., डॉ.)'),
        L('नामको तलको पंक्ति (जस्तै ज्योतिषी, काठमाडौँ)', 'Line under the name (e.g. Jyotiṣī, Toronto)', 'नाम के नीचे की पंक्ति (जैसे ज्योतिषी, वाराणसी)'), L('फोन', 'Phone', 'फ़ोन')]},
      trial: {what: L('ज्योतिषीका लागि ३ निःशुल्क PDF', 'the 3 free trial PDFs for jyotiṣīs', 'ज्योतिषियों के लिए 3 निःशुल्क PDF'), fields: [
        L('PDF मा छापिने पूरा नाम', 'Full name as it should print on the PDFs', 'PDF पर छपने वाला पूरा नाम'), L('पद वा उपाधि (जस्तै ज्यो., पं., डा.)', 'Title (e.g. Jyo., Pt., Dr.)', 'पद या उपाधि (जैसे ज्यो., पं., डॉ.)'),
        L('नामको तलको पंक्ति (जस्तै ज्योतिषी, काठमाडौँ)', 'Line under the name (e.g. Jyotiṣī, Toronto)', 'नाम के नीचे की पंक्ति (जैसे ज्योतिषी, वाराणसी)'), L('फोन', 'Phone', 'फ़ोन')]},
      milanBundle: {what: L('६० मिनेट परामर्श र विशेष हस्तलिखित मिलान पत्र (', 'the 60-minute consultation with the premium handwritten matching document (', '60 मिनट परामर्श और विशेष हस्तलिखित मिलान पत्र (') + dollars(region(), 200) + ')', fields: [...groom, ...bride, ...gotra, ...zoom, ...post]}};
    for (const link of document.querySelectorAll('[data-order-mail]')) {
      const k = KINDS[link.dataset.orderMail];
      if (!k) continue;
      const fields = k.fields || [
        L('जातकको नाम', 'Name of the person', 'जातक का नाम'), L('पिताको नाम', 'Father\'s name', 'पिता का नाम'), L('माताको नाम', 'Mother\'s name', 'माता का नाम'),
        L('वंश / गोत्र', 'Family / gotra', 'वंश / गोत्र'), L('जन्म मिति (वि.सं. वा ई.सं.)', 'Date of birth (AD or BS)', 'जन्म तिथि (ई. या वि.सं.)'),
        L('जन्म समय', 'Time of birth', 'जन्म समय'), L('जन्म स्थान', 'Place of birth', 'जन्म स्थान'), ...post];
      const subject = L('अनुरोध: ', 'Request: ', 'अनुरोध: ') + k.what;
      const body = L('नमस्कार,\n\nमलाई ' + k.what + ' चाहियो।\n\n', 'Hello,\n\nI would like ' + k.what + '.\n\n', 'नमस्ते,\n\nमुझे ' + k.what + ' चाहिए।\n\n')
        + fields.map(f => Array.isArray(f) ? f[0] + ': ' + f[1] : f + ':').join('\n') + L('\n\nधन्यवाद।', '\n\nThank you.', '\n\nधन्यवाद।');
      link.href = 'mailto:' + EMAIL + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
    }
  }
  document.querySelectorAll('[data-region-picker] [data-region]').forEach(b => b.addEventListener('click', () => setRegion(b.dataset.region)));
  applyRegion(); orderMails();
  window.addEventListener('langchange', () => { applyRegion(); orderMails(); });
  const B32 = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const b32 = (bytes, n) => { let bits = 0, value = 0, out = ''; for (const b of bytes) { value = (value << 8) | b; bits += 8; while (bits >= 5 && out.length < n) { out += B32[(value >>> (bits - 5)) & 31]; bits -= 5; } } return out; };
  const sha = async text => new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)));
  async function orderNumber(d) {
    const r = d.record;
    return 'JD-' + b32(await sha(['jd-order-v1', (r.name || '').trim().toLowerCase(), d.dates.ad, r.time, r.lat, r.lon, r.ayan].join('|')), 6);
  }
  async function unlockCode(order) {
    const c = b32(await sha('jd-patrika-v1|' + order + '|fd91c39f9a18c37498c8d0693cc2542c'), 8);
    return c.slice(0, 4) + '-' + c.slice(4);
  }
  // Milān: one order number for the pair, from both births.
  async function milanOrder(m) {
    const part = p => [(p.name || '').trim().toLowerCase(), p.chart.dates.ad, p.record.time, p.record.lat, p.record.lon];
    return 'JM-' + b32(await sha(['jd-milan-v1', ...part(m.groom), ...part(m.bride), m.groom.record.ayan].join('|')), 6);
  }
  async function milanCode(order) {
    const c = b32(await sha('jd-milan-v1|' + order + '|fd91c39f9a18c37498c8d0693cc2542c'), 8);
    return c.slice(0, 4) + '-' + c.slice(4);
  }
  // ---- Practitioner licence: a yearly code tied to the jyotiṣī's name and the last valid day ----
  const PRO_KEY = 'kundali-pro';
  let pro = (() => { try { return JSON.parse(localStorage.getItem(PRO_KEY) || 'null'); } catch (_) { return null; } })();
  let proOk = false;
  const normName = n => String(n || '').normalize('NFC').trim().replace(/\s+/g, ' ').toLowerCase();
  async function proCode(name, until) {
    const c = b32(await sha('jd-pro-v1|' + normName(name) + '|' + until + '|fd91c39f9a18c37498c8d0693cc2542c'), 10);
    return c.slice(0, 5) + '-' + c.slice(5);
  }
  // ---- Packs: a code for a set number of PDFs, tied to the jyotiṣī's name (P10 = ten, P03 = the free trial) ----
  // Each different PDF uses one; making the same one again is free. The count is kept on this device only.
  const PACK_KEY = 'kundali-packs';
  let packs = (() => { try { const v = JSON.parse(localStorage.getItem(PACK_KEY) || 'null'); return {codes: Array.isArray(v?.codes) ? v.codes : [], used: v?.used && typeof v.used === 'object' ? v.used : {}}; } catch (_) { return {codes: [], used: {}}; } })();
  let packTotal = 0;
  const savePacks = () => { try { localStorage.setItem(PACK_KEY, JSON.stringify(packs)); return true; } catch (_) { return false; } };
  const plain = c => String(c || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  // A pack code reads P, two digits, three letters of its own, six check letters: P10-ABC-XXXXXX.
  const packShape = c => /^P(\d\d)([A-Z0-9]{3})([A-Z0-9]{6})$/.exec(plain(c));
  async function packSize(name, code) {
    const m = packShape(code); if (!m) return 0;
    const want = b32(await sha('jd-pack-v1|' + normName(name) + '|' + m[1] + '|' + m[2] + '|fd91c39f9a18c37498c8d0693cc2542c'), 6);
    return want === m[3] ? Number(m[1]) : 0;
  }
  const packLeft = () => Math.max(0, packTotal - Object.keys(packs.used).length);
  // The jyotiṣī's own name and seal: with a yearly licence, or once a pack has been entered.
  const ownName = () => proOk || packTotal > 0;
  const packUsed = order => packTotal > 0 && !!packs.used[order];
  const todayIso = todayLocal;
  async function checkPro() {
    proOk = !!(pro && pro.name && pro.until >= todayIso() && (pro.code || '').toUpperCase().replace(/[^A-Z0-9]/g, '') === (await proCode(pro.name, pro.until)).replace('-', ''));
    let total = 0; if (pro?.name) for (const c of packs.codes) total += await packSize(pro.name, c);
    packTotal = total;
    document.documentElement.classList.toggle('is-pro', ownName());
    applyLocks();
    return proOk;
  }
  function proStatus() {
    const parts = [];
    if (proOk) parts.push(L('वार्षिक लाइसेन्स ' + nep(pro.until) + ' सम्म।', 'Yearly licence, valid until ' + pro.until + '.', 'वार्षिक लाइसेंस ' + pro.until + ' तक।'));
    if (packTotal) parts.push(L('प्याकमा ' + nep(packTotal) + ' मध्ये ' + nep(packLeft()) + ' PDF बाँकी।', packLeft() + ' of ' + packTotal + ' PDFs left in your packs.', 'पैक में ' + packTotal + ' में से ' + packLeft() + ' PDF बाकी।'));
    return parts.join(' ');
  }
  function openPro() {
    const dlg = el('dialog', 'pj-dialog pro-dialog'); dlg.setAttribute('aria-labelledby', 'proTitle');
    const close = el('button', 'pj-close', '×'); close.type = 'button'; close.setAttribute('aria-label', L('बन्द गर्नुहोस्', 'Close', 'बंद करें')); close.onclick = () => dlg.close();
    const h = el('h2', null, L('ज्योतिषी कोड', 'Jyotiṣī code', 'ज्योतिषी कोड')); h.id = 'proTitle';
    const form = el('form', 'pro-form');
    const cur = pro || {};
    const field = (key, label, hint, type = 'text') => { const lab = el('label'); const inp = el('input'); inp.name = key; inp.type = type; inp.value = cur[key] || ''; inp.autocomplete = 'off'; inp.maxLength = 60; lab.append(label, inp); if (hint) lab.append(el('small', null, hint)); form.append(lab); return inp; };
    field('name', L('नाम (इमेलमा जस्तै)', 'Name (exactly as in the email)', 'नाम (ईमेल में जैसा)'));
    field('title', L('पद वा उपाधि', 'Title', 'पद या उपाधि'), L('जस्तै ज्यो., पं., डा.', 'e.g. Jyo., Pt., Dr.', 'जैसे ज्यो., पं., डॉ.'));
    field('role', L('नामको तलको पंक्ति', 'Line under the name', 'नाम के नीचे की पंक्ति'), L('जस्तै ज्योतिषी, काठमाडौँ', 'e.g. Jyotiṣī, Toronto', 'जैसे ज्योतिषी, वाराणसी'));
    field('sealTop', L('छापको माथिल्लो अक्षर', 'Seal, upper ring', 'मुहर, ऊपरी घेरा'), L('खाली छाडे नाम', 'Your name if left empty', 'खाली छोड़ें तो नाम'));
    field('sealBottom', L('छापको तल्लो अक्षर', 'Seal, lower ring', 'मुहर, निचला घेरा'), L('जस्तै सहर वा संस्था', 'e.g. a city or practice name', 'जैसे शहर या संस्था'));
    const codeIn = field('code', L('कोड', 'Code', 'कोड'), L('प्याकको कोड P बाट सुरु हुन्छ', 'A pack code starts with P', 'पैक का कोड P से शुरू होता है')); codeIn.value = '';
    const untilIn = field('until', L('मान्य मिति (वार्षिक लाइसेन्सका लागि मात्र)', 'Valid until (yearly licence only)', 'मान्य तिथि (केवल वार्षिक लाइसेंस के लिए)'), '', 'date');
    const state = el('p', 'pj-ok');
    const showState = () => { state.textContent = proStatus(); state.hidden = !state.textContent; };
    const msg = el('p', 'pj-msg'); msg.setAttribute('role', 'status');
    const save = el('button', 'feature-btn', L('सुरक्षित गर्नुहोस्', 'Save', 'सहेजें')); save.type = 'submit';
    const off = el('button', 'link-btn', L('लाइसेन्स हटाउनुहोस्', 'Remove licence', 'लाइसेंस हटाएँ')); off.type = 'button';
    off.hidden = !pro; off.onclick = async () => {
      // The count of used PDFs is kept, so entering the same code again does not refill the pack.
      pro = null; packs.codes = []; savePacks(); try { localStorage.removeItem(PRO_KEY); } catch (_) {} await checkPro(); showState(); off.hidden = true; msg.textContent = L('कोड हटाइयो।', 'Code removed.', 'कोड हटाया गया।');
    };
    form.append(save, off, msg);
    form.onsubmit = async e => {
      e.preventDefault();
      const f = Object.fromEntries(new FormData(form)); for (const k in f) f[k] = String(f[k]).normalize('NFC').trim().replace(/\s+/g, ' ');
      const typed = plain(f.code), isPack = !!packShape(typed), wrong = L('नाम र कोड मिलेनन्। इमेलमा जस्तै लेख्नुहोस्।', 'The name and code do not match. Enter them exactly as in the email.', 'नाम और कोड मेल नहीं खाते। ईमेल में जैसा है वैसा लिखें।');
      const before = pro, codesBefore = packs.codes.slice();
      if (!typed && !ownName()) { msg.textContent = L('इमेलमा आएको कोड राख्नुहोस्।', 'Enter the code from the email.', 'ईमेल में आया कोड डालें।'); return; }
      if (isPack) {
        if (!await packSize(f.name, typed)) { msg.textContent = wrong; return; }
        if (packs.codes.includes(typed)) { msg.textContent = L('यो प्याक पहिले नै राखिएको छ।', 'This pack has already been added.', 'यह पैक पहले से जोड़ा गया है।'); return; }
        packs.codes.push(typed);
      } else if (typed && f.until && f.until < todayIso()) { msg.textContent = L('यो लाइसेन्सको म्याद सकियो।', 'This licence has expired.', 'इस लाइसेंस की अवधि समाप्त हो गई।'); return; }
      // Adding a pack, or changing only the title or seal, leaves a yearly licence as it was.
      if (isPack || !typed) { f.code = before?.code || ''; f.until = before?.until || ''; }
      const left = packTotal, had = proOk;
      pro = f; await checkPro();
      // Wrong yearly code, or a changed name that the codes were not made for: put everything back.
      if (isPack ? packTotal <= left : typed ? !proOk : ((had && !proOk) || packTotal < left)) { pro = before; packs.codes = codesBefore; await checkPro(); msg.textContent = wrong; return; }
      let kept = savePacks(); try { localStorage.setItem(PRO_KEY, JSON.stringify(pro)); } catch (_) { kept = false; }
      codeIn.value = ''; off.hidden = false; showState();
      msg.textContent = kept ? L('सुरक्षित भयो। अब PDF तपाईंको नाम र छापसहित बन्छन्।', 'Saved. PDFs now carry your name and seal.', 'सहेजा गया। अब PDF आपके नाम और मुहर सहित बनेंगी।') : L('यो ब्राउजरले कोड सम्झन सकेन। Private window बन्द गरेर फेरि राख्नुहोस्।', 'This browser could not keep the code. Leave private browsing and enter it again.', 'यह ब्राउज़र कोड याद नहीं रख सका। Private window बंद करके फिर डालें।');
    };
    showState();
    dlg.append(close, h, el('p', null, L('ज्योतिष दर्शनको इमेलमा आएको विवरण राख्नुहोस्। विवरण यही उपकरणमा मात्र बस्छ।', 'Enter the details from the Jyotisha Darshan email. They stay on this device only.', 'ज्योतिष दर्शन के ईमेल में आया विवरण डालें। विवरण इसी उपकरण पर रहता है।')), state, form);
    document.body.append(dlg); dlg.addEventListener('close', () => dlg.remove()); dlg.showModal();
  }
  byId('proOpen')?.addEventListener('click', openPro);
  document.querySelectorAll('[data-pro-open]').forEach(b => b.addEventListener('click', openPro));
  const unlocked = () => { try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (_) { return {}; } };
  const remember = (order, code) => { try { const u = unlocked(); u[order] = code; localStorage.setItem(KEY, JSON.stringify(u)); } catch (_) {} applyLocks(); };
  // Free view: D1, D9, planets, pañcāṅga and Viṃśottarī. Sections marked data-lock open for a chart whose PDF is unlocked.
  let lockRun = 0;
  async function applyLocks() {
    const res = byId('results'), id = ++lockRun, d = getPatrika();
    if (!res) return;
    let ok = false;
    if (d) { const order = await orderNumber(d), saved = unlocked()[order]; ok = packUsed(order) || (!!saved && saved === await unlockCode(order)); }
    if (id === lockRun) res.classList.toggle('is-full', ok || proOk);
  }
  window.addEventListener('chartready', applyLocks);
  for (const type of ['chartready', 'chartinvalidated']) window.addEventListener(type, () => orderMails());   // a request email never keeps an earlier chart's details

  // A code for a payment reference: KK-XXXXXXXX-YYYYYYYY. The kind of PDF is part of it, so it opens only what was paid for.
  const refCode = async (kind, ref) => b32(await sha('jd-ref-v1|' + kind + '|' + ref + '|fd91c39f9a18c37498c8d0693cc2542c'), 8);
  async function openByRef(kind, order, typed) {
    const m = /^KK([A-HJ-NP-Z2-9]{8})([A-HJ-NP-Z2-9]{8})$/.exec(typed); if (!m) return 'no';
    const ref = 'KK-' + m[1], state = refState(ref);
    if (await refCode(kind, ref) !== m[2]) return 'no';
    if (state?.used && state.order !== order) return 'used';
    useRef(ref, order); return 'ok';
  }
  let dialog = null;
  function preview(doc) {
    const wrap = el('div', 'pj-preview');
    [...doc.children].forEach((pageNode, i) => {
      const fig = el('figure', 'pj-thumb' + (i === 0 ? ' pj-thumb-cover' : ''));
      const holder = el('div', doc.className + ' pj-scale'); holder.lang = doc.lang; holder.append(pageNode);
      fig.append(holder);
      if (i > 0) fig.append(el('span', 'pj-watermark', L('नमुना', 'SAMPLE', 'नमूना')));
      fig.append(el('figcaption', null, L('पाना ', 'Sheet ', 'पृष्ठ ') + nep(i + 1)));
      wrap.append(fig);
    });
    return wrap;
  }
  // Family details for the janmapatrikā: the child's sex for the Sanskrit grammar, the gotra, and optional lines.
  // changed() redraws the sample and drops a file already made.
  function familyForm(store, changed) {
    const out = [], option = (v, t) => { const o = el('option', null, t); o.value = v; return o; };
    const sexLab = el('label'), sexSel = el('select'); sexSel.name = 'sex';
    sexSel.append(option('', L('नखुलाउने', 'Not stated', 'नहीं बताना')), option('male', L('पुरुष', 'Male', 'पुरुष')), option('female', L('महिला', 'Female', 'महिला')));
    sexSel.value = store.sex; sexSel.onchange = () => { store.sex = sexSel.value; showGotra(); changed(); };
    sexLab.append(L('लिङ्ग (संस्कृत वाक्यका लागि)', 'Sex (for the Sanskrit wording)', 'लिंग (संस्कृत वाक्य के लिए)'), sexSel);

    const box = el('fieldset', 'pj-gotra'); box.append(el('legend', null, L('गोत्र', 'Gotra', 'गोत्र')));
    const modes = el('div', 'pj-gotra-modes'), group = 'pjGotra' + Math.random().toString(36).slice(2);
    for (const [v, t] of [['known', L('गोत्र थाहा छ', 'We know it', 'गोत्र पता है')], ['unknown', L('थाहा छैन (अज्ञातम् लेख्ने)', 'Not known (print अज्ञातम्)', 'पता नहीं (अज्ञातम् लिखें)')], ['hide', L('पत्रिकामा नदेखाउने', 'Leave it out', 'पत्रिका में न दिखाएँ')]]) {
      const lab = el('label'), radio = el('input'); radio.type = 'radio'; radio.name = group; radio.value = v; radio.checked = store.gotraMode === v;
      radio.onchange = () => { store.gotraMode = v; showGotra(); changed(); }; lab.append(radio, t); modes.append(lab);
    }
    const work = el('div', 'pj-gotra-work'), inp = el('input'); inp.name = 'gotra'; inp.value = store.gotra; inp.maxLength = 60; inp.autocomplete = 'off'; inp.placeholder = L('जस्तै: काश्यप', 'e.g. काश्यप or Kashyap', 'जैसे: काश्यप'); inp.setAttribute('aria-label', L('गोत्रको नाम', 'Gotra name', 'गोत्र का नाम'));
    const hits = el('div', 'pj-gotra-hits'), say = el('p', 'pj-gotra-say'), sure = el('label', 'pj-gotra-ok'), tick = el('input'); tick.type = 'checkbox'; tick.name = 'gotraOk'; say.setAttribute('role', 'status');
    sure.append(tick, L('यो हाम्रो परिवारले भनेको गोत्र हो। हिज्जे ठीक छ।', 'This is the gotra our family has told us, spelled correctly.', 'यह हमारे परिवार का बताया हुआ गोत्र है। वर्तनी ठीक है।'));
    tick.onchange = () => { store.gotraOk = tick.checked; showGotra(); changed(); };
    // Any edit takes the confirmation back: a new spelling has to be confirmed again.
    const setName = v => { store.gotra = v.normalize('NFC').trim(); store.gotraOk = false; if (store.gotra) store.gotraMode = 'known'; for (const x of modes.querySelectorAll('input')) x.checked = x.value === store.gotraMode; showGotra(); changed(); };
    inp.addEventListener('input', () => setName(inp.value));
    work.append(inp, hits, say, sure);
    function showGotra() {
      work.hidden = store.gotraMode === 'unknown' || store.gotraMode === 'hide'; tick.checked = !!store.gotraOk; hits.replaceChildren();
      const bad = badText(store.gotra), g = store.gotra;
      sure.hidden = !g || bad; say.classList.toggle('pj-warn', bad);
      if (!g) { say.textContent = ''; return; }
      if (bad) { say.textContent = L('« » जस्ता चिह्न हटाउनुहोस्।', 'Please remove quotation marks such as « ».', '« » जैसे चिह्न हटाएँ।'); return; }
      if (!store.gotraOk) for (const x of searchGotra(g)) if (x.name !== g) { const pick = el('button', null, x.name); pick.type = 'button'; pick.onclick = () => { inp.value = x.name; setName(x.name); inp.focus(); }; hits.append(pick); }
      say.replaceChildren((hits.children.length ? L('सूचीका मिल्दा हिज्जे माथि छन्; आफ्नै हिज्जे पनि राख्न मिल्छ। ', 'Similar spellings from the list are above; you can also keep your own. ', 'सूची की मिलती वर्तनी ऊपर है; अपनी वर्तनी भी रख सकते हैं। ') : '') + L('पत्रिकामा यसरी लेखिन्छ: ', 'It will be written: ', 'पत्रिका में ऐसे लिखा जाएगा: '), el('strong', null, gotraPhrase(g) + ' ' + PERSON[store.sex || 'neutral'].birth));
      if (!store.gotraOk) say.append(el('span', 'pj-warn', L(' पुष्टि नगरेसम्म PDF मा आउँदैन।', ' It is not in the PDF until you confirm it.', ' पुष्टि होने तक PDF में नहीं आएगा।')));
    }
    box.append(modes, work, el('p', 'pj-note-small', L('परिवारमा प्रचलित गोत्र जस्ताको तस्तै लेख्नुहोस्। थरका आधारमा गोत्र निर्धारण गरिँदैन। केही नछाने आवरणमा हातले लेख्ने रेखा रहन्छ।', 'Write the gotra as your family says it. It is never worked out from a surname. If you choose nothing, the cover keeps a blank line for writing by hand.', 'परिवार में प्रचलित गोत्र ज्यों का त्यों लिखें। उपनाम से गोत्र तय नहीं किया जाता। कुछ न चुनें तो आवरण पर हाथ से लिखने की रेखा रहेगी।')));
    const rest = el('details', 'pj-more'); rest.append(el('summary', null, L('थप पारिवारिक विवरण (ऐच्छिक)', 'More family details (optional)', 'और पारिवारिक विवरण (वैकल्पिक)')));
    const grid = el('div', 'pj-more-grid');
    for (const [k, t] of [['usualName', L('बोलाउने नाम', 'Everyday name', 'पुकारने का नाम')], ['ritualName', L('न्वारनको नाम', 'Naming-ceremony name', 'नामकरण का नाम')], ['grandfather', L('पितामह (हजुरबुबा)', 'Father\'s father', 'पितामह (दादा)')], ['grandmother', L('पितामही (हजुरआमा)', 'Father\'s mother', 'पितामही (दादी)')], ['greatGrandfather', L('प्रपितामह', 'Great-grandfather', 'प्रपितामह')],
      ['pravara', L('प्रवर', 'Pravara', 'प्रवर')], ['vamsha', L('वंश', 'Vaṃśa', 'वंश')], ['thar', L('थर', 'Surname', 'उपनाम')], ['deity', L('कुलदेवता', 'Kuladevatā', 'कुलदेवता')], ['origin', L('पुर्ख्यौली स्थान', 'Ancestral place', 'पैतृक स्थान')], ['samvatsara', L('संवत्सर (पात्रोबाट)', 'Saṃvatsara (from an almanac)', 'संवत्सर (पंचांग से)')]]) {
      const lab = el('label'), i = el('input'); i.name = k; i.value = store[k] || ''; i.maxLength = 60; i.autocomplete = 'off'; i.addEventListener('input', () => { store[k] = i.value.trim(); changed(); }); lab.append(t, i); grid.append(lab);
    }
    rest.append(grid); showGotra(); out.push(sexLab, box, rest); return out;
  }
  const PRODUCTS = {
    patrika: {get: () => getPatrika(), order: orderNumber, code: unlockCode, build: d => build(d),
      title: () => L('जन्मपत्रिका PDF', 'Janmapatrikā PDF', 'जन्मपत्रिका PDF'),
      intro: () => L('तपाईंको कुण्डलीबाट बनेको एघार पानाको परम्परागत जन्मपत्रिका: श्रीगणेश सहितको आवरण, संस्कृतमा जन्मकालविवरण र कुलपरिचय, पञ्चाङ्ग, अवकहडा, ग्रह स्पष्ट, दश कुण्डली, विंशोत्तरी, योगिनी र त्रिभागी दशा, द्वादश भाव, KP, छाप र हस्ताक्षर। यसले एपमा पनि यस कुण्डलीका यी विवरण खोल्छ। तल नमुना हेर्नुहोस्।',
        'An eleven-sheet traditional janmapatrikā made from your chart: Gaṇeśa cover, the birth statement in Sanskrit with the family, almanac, avakahaḍā, planet positions, ten charts, Viṃśottarī, Yoginī and Tribhāgī daśā, the twelve houses, KP, seal and signature. It also opens these details for this chart in the app. See the sample below.',
        'आपकी कुंडली से बनी ग्यारह पृष्ठ की पारंपरिक जन्मपत्रिका: श्रीगणेश सहित आवरण, संस्कृत में जन्मकाल विवरण और कुल परिचय, पंचांग, अवकहड़ा, ग्रह स्पष्ट, दस कुंडली, विंशोत्तरी, योगिनी और त्रिभागी दशा, द्वादश भाव, KP, मुहर और हस्ताक्षर। इससे ऐप में भी इस कुंडली के ये विवरण खुलते हैं। नीचे नमूना देखें।'),
      okText: () => L('यो कुण्डलीको जन्मपत्रिका खुला छ।', 'This chart\'s janmapatrikā is unlocked.', 'इस कुंडली की जन्मपत्रिका खुली है।'),
      subject: () => L('जन्मपत्रिका PDF अर्डर ', 'Janmapatrikā PDF order ', 'जन्मपत्रिका PDF ऑर्डर '),
      orderNote: () => L('अर्डर नम्बर यही नाम, जन्म मिति, समय र स्थानबाट बन्छ। विवरण बदले नयाँ नम्बर आउँछ। तपाईंको जन्म विवरण हामीकहाँ पठाइँदैन।', 'The order number comes from this name, birth date, time and place; changing them gives a new number. Your birth details are not sent to us.', 'ऑर्डर नंबर इसी नाम, जन्म तिथि, समय और स्थान से बनता है; विवरण बदलने पर नया नंबर आता है। आपका जन्म विवरण हमें नहीं भेजा जाता।'),
      legend: () => L('जन्मपत्रिकाको आवरणमा लेखिने नाम', 'Names for the cover', 'जन्मपत्रिका के आवरण पर लिखे जाने वाले नाम'),
      fields: () => [['name', L('जातकको नाम', 'Name', 'जातक का नाम')], ['father', L('पिताको नाम', 'Father\'s name', 'पिता का नाम')], ['mother', L('माताको नाम', 'Mother\'s name', 'माता का नाम')]],
      more: familyForm,
      extra: patrikaNames,
      unlocks: true},
    varsha: {get: () => getPatrika(), prepare: d => computeVarsha(d), order: varshaOrder, code: varshaCode, build: v => buildVarsha(v),
      title: () => L('वर्षफल PDF', 'Varṣaphala PDF', 'वर्षफल PDF'),
      intro: () => L('जन्मदिनदेखि अर्को जन्मदिनसम्मको छ पानाको वर्षफल: वर्षको सार, महादशा र अन्तर्दशाका मिति, बृहस्पति, शनि, राहु र केतुको गोचर र राशि परिवर्तन, साढे साती, महिनाअनुसार तालिका, छाप र हस्ताक्षर। तल नमुना हेर्नुहोस्।',
        'A six-sheet varṣaphala from one birthday to the next: the year at a glance, mahādaśā and antardaśā dates, the transits and sign changes of Jupiter, Saturn, Rāhu and Ketu, sāḍe sātī, a month-by-month table, seal and signature. See the sample below.',
        'जन्मदिन से अगले जन्मदिन तक का छह पृष्ठ का वर्षफल: वर्ष का सार, महादशा और अंतर्दशा की तिथियाँ, बृहस्पति, शनि, राहु और केतु का गोचर और राशि परिवर्तन, साढ़े साती, माह अनुसार तालिका, मुहर और हस्ताक्षर। नीचे नमूना देखें।'),
      okText: () => L('यो वर्षको वर्षफल खुला छ।', 'This year\'s varṣaphala is unlocked.', 'इस वर्ष का वर्षफल खुला है।'),
      subject: () => L('वर्षफल PDF अर्डर ', 'Varṣaphala PDF order ', 'वर्षफल PDF ऑर्डर '),
      orderNote: () => L('अर्डर नम्बर यही नाम, जन्म विवरण र वर्षबाट बन्छ। अर्को वर्षको वर्षफल नयाँ अर्डर हो। जन्म विवरण हामीकहाँ पठाइँदैन।', 'The order number comes from this name, the birth details and the year; next year\'s varṣaphala is a new order. Birth details are not sent to us.', 'ऑर्डर नंबर इसी नाम, जन्म विवरण और वर्ष से बनता है; अगले वर्ष का वर्षफल नया ऑर्डर है। जन्म विवरण हमें नहीं भेजा जाता।'),
      legend: () => L('आवरणमा लेखिने नाम', 'Name for the cover', 'आवरण पर लिखा जाने वाला नाम'),
      fields: () => [['name', L('जातकको नाम', 'Name', 'जातक का नाम')]],
      extra: varshaNames},
    milan: {get: () => milanSource?.(), order: milanOrder, code: milanCode, build: m => buildMilan(m),
      title: () => L('कुण्डली मिलान रिपोर्ट PDF', 'Kuṇḍalī milān report PDF', 'कुंडली मिलान रिपोर्ट PDF'),
      intro: () => L('विवाहका लागि आठ पानाको मिलान रिपोर्ट: श्रीगणेश सहितको आवरण, दुवैको जन्म विवरण र अवकहडा, लग्न र नवांश कुण्डली, आठै कूटको व्याख्या र गुण, नाडी, भकूट र गण दोष तथा परिहार, भौम दोषका शास्त्रीय श्लोक, सप्तम भाव र महादशा, छाप र हस्ताक्षर। तल नमुना हेर्नुहोस्।',
        'An eight-sheet matching report for marriage: Gaṇeśa cover, both births with avakahaḍā, lagna and navāṃśa charts, every kūṭa explained and scored, nāḍī, bhakūṭa and gaṇa doṣa with parihāras, the classical verses on maṅgala doṣa, the seventh house and mahādaśā, seal and signature. See the sample below.',
        'विवाह के लिए आठ पृष्ठ की मिलान रिपोर्ट: श्रीगणेश सहित आवरण, दोनों का जन्म विवरण और अवकहड़ा, लग्न और नवांश कुंडली, आठों कूट की व्याख्या और गुण, नाड़ी, भकूट और गण दोष तथा परिहार, भौम दोष के शास्त्रीय श्लोक, सप्तम भाव और महादशा, मुहर और हस्ताक्षर। नीचे नमूना देखें।'),
      okText: () => L('यो जोडीको मिलान रिपोर्ट खुला छ।', 'The matching report for this pair is unlocked.', 'इस जोड़ी की मिलान रिपोर्ट खुली है।'),
      subject: () => L('कुण्डली मिलान रिपोर्ट अर्डर ', 'Kuṇḍalī milān report order ', 'कुंडली मिलान रिपोर्ट ऑर्डर '),
      orderNote: () => L('अर्डर नम्बर दुवैको नाम, जन्म मिति, समय र स्थानबाट बन्छ। विवरण बदले नयाँ नम्बर आउँछ। जन्म विवरण हामीकहाँ पठाइँदैन।', 'The order number comes from both names, birth dates, times and places; changing them gives a new number. Birth details are not sent to us.', 'ऑर्डर नंबर दोनों के नाम, जन्म तिथि, समय और स्थान से बनता है; विवरण बदलने पर नया नंबर आता है। जन्म विवरण हमें नहीं भेजा जाता।'),
      legend: () => L('रिपोर्टको आवरणमा लेखिने नाम', 'Names for the cover', 'रिपोर्ट के आवरण पर लिखे जाने वाले नाम'),
      fields: () => [['groom', L('वरको नाम', 'Groom\'s name', 'वर का नाम')], ['groomGotra', L('वरको गोत्र', 'Groom\'s gotra', 'वर का गोत्र')], ['bride', L('कन्याको नाम', 'Bride\'s name', 'कन्या का नाम')], ['brideGotra', L('कन्याको गोत्र', 'Bride\'s gotra', 'कन्या का गोत्र')]],
      extra: milanNames}
  };
  // Every sheet of a practice chart says so.
  const marked = (root, d) => { const t = d.record && practiceText(d.record); if (t) for (const p of root.querySelectorAll('.pj-page')) p.append(el('p', 'pj-practice', t)); return root; };
  async function openOrder(kind = 'patrika') {
    if (typeof kind !== 'string') kind = 'patrika';
    const base = PRODUCTS[kind], P = {...base, build: x => marked(base.build(x), x)};
    let d = P.get();
    if (!d) return false;
    if (P.prepare) d = await P.prepare(d);
    const order = await P.order(d), saved = unlocked()[order];
    const ok = proOk || packUsed(order) || (saved && saved === await P.code(order));
    const spend = !ok && packLeft() > 0;
    dialog?.remove();
    dialog = el('dialog', 'pj-dialog'); dialog.setAttribute('aria-labelledby', 'pjDialogTitle');
    const close = el('button', 'pj-close', '×'); close.type = 'button'; close.setAttribute('aria-label', L('बन्द गर्नुहोस्', 'Close', 'बंद करें')); close.onclick = () => dialog.close();
    const title = el('h2', null, P.title()); title.id = 'pjDialogTitle';
    const intro = el('p', null, P.intro());
    const body = el('div', 'pj-order');
    const where = el('label', 'pj-region'); where.append(L('तपाईं कहाँबाट तिर्दै हुनुहुन्छ? ', 'Where are you paying from? ', 'आप कहाँ से भुगतान कर रहे हैं? '));
    const from = payFrom(region());
    const sel = el('select'); for (const [v, t] of [['np', L('नेपाल', 'Nepal', 'नेपाल')], ['in', L('भारत र दक्षिण एसिया', 'India and South Asia', 'भारत और दक्षिण एशिया')], ['ca', L('क्यानाडा', 'Canada', 'कनाडा')], ['other', L('अमेरिका र अन्य देश', 'USA and other countries', 'अमेरिका और अन्य देश')]]) { const o = el('option', null, t + ' (' + priceText(v, kind) + ')'); o.value = v; sel.append(o); }
    sel.value = from; sel.onchange = () => { const v = sel.value; setRegion(v); openOrder(kind); };
    where.append(sel);
    if (!ok && !spend && !SOON) body.append(where);
    if (ok) {
      body.append(el('p', 'pj-ok', proOk ? L('ज्योतिषी लाइसेन्स: ', 'Jyotiṣī licence: ', 'ज्योतिषी लाइसेंस: ') + pro.name + L(' (', ' (valid until ', ' (') + pro.until + L(' सम्म)', ')', ' तक)') : P.okText() + (packTotal ? ' ' + proStatus() : '')));
    } else if (spend) {
      // One tap uses one PDF from the pack; this same PDF can then be made again at no cost.
      const use = el('button', 'feature-btn pj-spend', L('प्याकबाट १ PDF प्रयोग गर्नुहोस्', 'Use 1 PDF from your pack', 'पैक से 1 PDF उपयोग करें')); use.type = 'button';
      use.onclick = async () => { packs.used[order] = todayIso(); if (!savePacks()) { delete packs.used[order]; use.disabled = true; use.after(el('p', 'pj-msg', L('यो ब्राउजरले गन्ती राख्न सकेन। Private window बन्द गर्नुहोस्।', 'This browser could not keep the count. Leave private browsing.', 'यह ब्राउज़र गिनती नहीं रख सका। Private window बंद करें।'))); return; } applyLocks(); openOrder(kind); };
      body.append(el('p', 'pj-ok', proStatus()), use, el('p', 'pj-note-small', L('थिच्नुअघि जन्म मिति, समय र स्थान जाँच्नुहोस्। यही PDF फेरि बनाउँदा गन्ती घट्दैन; जन्म विवरण बदले नयाँ PDF गनिन्छ।', 'Check the birth date, time and place first. Making this same PDF again is free; changed birth details count as a new PDF.', 'पहले जन्म तिथि, समय और स्थान जाँचें। यही PDF फिर बनाने पर गिनती नहीं घटती; जन्म विवरण बदलने पर नई PDF गिनी जाती है।')));
    } else {
      if (packTotal) body.append(el('p', 'pj-ok', proStatus() + ' ' + (SOON ? '' : L('नयाँ प्याकका लागि सेवा खण्डबाट इमेल गर्नुहोस्।', 'Email from the services section for a new pack.', 'नए पैक के लिए सेवा खंड से ईमेल करें।'))));
      const steps = el(SOON ? 'div' : 'ol', SOON ? 'pj-had' : 'pj-steps');
      const r = region();
      const s1 = el('li');
      // A random reference is used wherever a new way to pay is on; otherwise the order number, as before.
      const hosted = CHECKOUT.live && r !== 'np', byRef = hosted || (from === 'ca' && !!CHECKOUT.interac);
      const ref = byRef ? refFor(order) : null, note = ref || order, no = () => el(ref ? 'strong' : 'code', ref ? 'pj-ref' : 'pj-order-no', note);
      const link = (href, text) => { const a = el('a', 'pj-pay', text); a.href = href; if (/^https/.test(href)) { a.target = '_blank'; a.rel = 'noopener noreferrer'; a.referrerPolicy = 'no-referrer'; } return a; };
      const cad = r === 'in' ? (kind === 'varsha' ? L('करिब CA$११', 'about CA$11', 'लगभग CA$11') : L('करिब CA$८', 'about CA$8', 'लगभग CA$8')) : priceText(r, kind);
      const card = by => { const href = hosted && payLink(by, kind, ref); return href && [L('कार्ड, Apple Pay वा Google Pay', 'Card, Apple Pay or Google Pay', 'कार्ड, Apple Pay या Google Pay'), link(href, L('कार्डबाट तिर्नुहोस्', 'Pay by card', 'कार्ड से भुगतान करें'))]; };
      const WAYS = {
        bank: () => [L('बैंक ट्रान्सफर', 'Bank transfer', 'बैंक ट्रांसफ़र'),
          el('p', null, L('आफ्नो बैंकको एपबाट यो खातामा पठाउनुहोस्। कैफियतमा माथिको नम्बर मात्र लेख्नुहोस्।', 'Send it to this account from your bank\'s app. In the remarks, write only the number above.', 'अपने बैंक के ऐप से इस खाते में भेजें। टिप्पणी में केवल ऊपर का नंबर लिखें।')), nepalBank(BANK_DETAILS),
          el('p', null, L('त्यसपछि रसिदको फोटो इमेल गर्नुहोस्। कोड त्यही इमेलमा आउँछ।', 'Then email a photo of the receipt. The code comes back to that email.', 'फिर रसीद की फ़ोटो ईमेल करें। कोड उसी ईमेल पर आएगा।')), link('mailto:' + EMAIL + '?subject=' + encodeURIComponent(P.subject() + order), L('रसिद इमेल गर्नुहोस्', 'Email the receipt', 'रसीद ईमेल करें'))],
        interac: () => CHECKOUT.interac && ['Interac e-Transfer',
          el('p', null, L('आफ्नो बैंकको एपबाट यो इमेलमा पठाउनुहोस्:', 'Send it from your bank\'s app to this email:', 'अपने बैंक के ऐप से इस ईमेल पर भेजें:')), el('pre', 'pj-bank', CHECKOUT.interac),
          el('p', null, L('सन्देशमा माथिको नम्बर र कोड पठाउने इमेल मात्र लेख्नुहोस्।', 'In the message, write only the number above and the email where you want the code.', 'संदेश में केवल ऊपर का नंबर और वह ईमेल लिखें जिस पर कोड चाहिए।'))],
        stripe: () => card('stripe'), stripeUSD: () => card('stripeUSD'), stripeIndia: () => card('stripeIndia'),
        paypal: () => ['PayPal', el('p', null, L(cad + ' पठाउनुहोस्। "Add a note" मा माथिको नम्बर मात्र लेख्नुहोस्।', 'Send ' + cad + '. In "Add a note", write only the number above.', cad + ' भेजें। "Add a note" में केवल ऊपर का नंबर लिखें।')), link((hosted && payLink(from === 'ca' ? 'paypal' : from === 'other' ? 'paypalUSD' : '', kind, ref)) || PAYPAL, L('PayPal बाट तिर्नुहोस्', 'Pay with PayPal', 'PayPal से भुगतान करें'))]
      };
      s1.append(L('मूल्य ', 'The price is ', 'मूल्य '), el('strong', null, priceText(r, kind)), ref ? L('। तपाईंको भुक्तानी नम्बर: ', '. Your payment reference: ', '। आपका भुगतान नंबर: ') : L('। तपाईंको अर्डर नम्बर: ', '. Your order number: ', '। आपका ऑर्डर नंबर: '), no());
      const ways = PRIORITY[from].map(k => WAYS[k]()).filter(Boolean);
      ways.forEach((w, i) => { const box = el('div', 'pj-way'); box.append(el('p', 'pj-way-name', (ways.length > 1 ? nep(i + 1) + '. ' : '') + w[0]), ...w.slice(1)); s1.append(box); });
      s1.append(el('p', 'pj-note-small', L('भुक्तानीसँग जन्म विवरण वा प्रश्न कहिल्यै नलेख्नुहोस्।', 'Never write birth details or questions with a payment.', 'भुगतान के साथ जन्म विवरण या प्रश्न कभी न लिखें।')));
      const s2 = el('li', null, r === 'np' ? L('भुक्तानी जाँचेपछि ' + EMAIL + ' बाट अनलक कोड इमेलमा आउँछ (प्रायः २४ घण्टाभित्र)।', 'Once the payment is checked, an unlock code arrives by email from ' + EMAIL + ' (usually within 24 hours).', 'भुगतान जाँचने के बाद ' + EMAIL + ' से अनलॉक कोड ईमेल पर आता है (प्रायः 24 घंटे में)।')
        : L('भुक्तानीपछि ' + EMAIL + ' बाट अनलक कोड इमेलमा आउँछ (प्रायः २४ घण्टाभित्र)। PayPal बाट तिरेमा कोड PayPal मा भएको इमेलमै आउँछ।', 'After payment, an unlock code arrives by email from ' + EMAIL + ' (usually within 24 hours). If you paid with PayPal, it goes to the email on your PayPal account.', 'भुगतान के बाद ' + EMAIL + ' से अनलॉक कोड ईमेल पर आता है (प्रायः 24 घंटे में)। PayPal से भुगतान किया हो तो कोड PayPal वाले ईमेल पर आता है।'));
      const s3 = el(SOON ? 'div' : 'li'); s3.append(L('कोड यहाँ राख्नुहोस्:', 'Enter the code here:', 'कोड यहाँ डालें:'));
      const form = el('form', 'pj-unlock'); const input = el('input'); input.name = 'code'; input.placeholder = 'XXXX-XXXX'; input.autocomplete = 'off'; input.setAttribute('aria-label', L('अनलक कोड', 'Unlock code', 'अनलॉक कोड'));
      const go = el('button', null, L('खोल्नुहोस्', 'Unlock', 'खोलें')); go.type = 'submit';
      const msg = el('p', 'pj-msg'); msg.setAttribute('role', 'status');
      form.append(input, go); s3.append(form, msg);
      form.onsubmit = async e => {
        e.preventDefault();
        const typed = input.value.toUpperCase().replace(/[^A-Z0-9]/g, ''), want = (await P.code(order)).replace('-', '');
        const opened = typed.startsWith('KK') ? await openByRef(kind, order, typed) : 'no';
        if (typed === want || opened === 'ok') { remember(order, await P.code(order)); openOrder(kind); }
        else if (opened === 'used') msg.textContent = L('यो कोड अर्को PDF का लागि प्रयोग भइसक्यो।', 'This code has already been used for another PDF.', 'यह कोड दूसरी PDF के लिए उपयोग हो चुका है।');
        else msg.textContent = L('कोड मिलेन। अर्डर नम्बर ' + note + ' को कोड हो कि जाँच्नुहोस्।', 'That code does not match. Check it is the code for ' + note + '.', 'कोड नहीं मिला। जाँचें कि यह ' + note + ' का कोड है।');
      };
      if (SOON) {
        steps.append(el('p', null, L('अहिले नयाँ अर्डर लिइँदैन। पहिले किनेको कोड भने यहीँ चल्छ।', 'New orders are not being taken now. A code you already have still works here.', 'अभी नए ऑर्डर नहीं लिए जा रहे। पहले से मिला कोड यहीं चलेगा।')), s3);
        const help = el('p', 'pj-note-small', L('अप्ठ्यारो परे लेख्नुहोस्: ', 'If something does not work, write to ', 'कठिनाई हो तो लिखें: ')), mail = el('a', null, EMAIL); mail.href = 'mailto:' + EMAIL; help.append(mail, ' · ' + note);
        body.append(steps, help);
      } else {
        steps.append(s1, s2, s3);
        body.append(steps, el('p', 'pj-note-small', ref ? L('यो भुक्तानी नम्बर संयोगले बनेको हो, जन्म विवरणबाट होइन। जन्म विवरण हामीकहाँ पठाइँदैन।', 'This reference is random. It is not made from the birth details, and those are not sent to us.', 'यह भुगतान नंबर यादृच्छिक है, जन्म विवरण से नहीं बना। जन्म विवरण हमें नहीं भेजा जाता।') : P.orderNote()));
      }
    }
    const download = el('button', 'pj-download', L('PDF फाइल बनाउनुहोस्', 'Make the PDF file', 'PDF फ़ाइल बनाएँ')); download.type = 'button'; download.disabled = !ok;
    const files = el('div', 'pj-files'), told = el('p', 'pj-msg'); told.setAttribute('role', 'status');
    // Any change to the names makes the file out of date, so it has to be made again.
    const stale = () => { const a = files.querySelector('a'); if (a) URL.revokeObjectURL(a.href); files.replaceChildren(); told.textContent = ''; download.hidden = false; };
    let making = 0;
    download.onclick = async () => {
      const turn = ++making; download.disabled = true; told.classList.remove('is-ready');
      try {
        const blob = await pdfFile(P.build(d), P.title(), (n, all) => { if (turn === making) told.textContent = L('PDF बन्दै छ: ' + nep(n) + ' / ' + nep(all) + ' पाना', 'Making the PDF: page ' + n + ' of ' + all, 'PDF बन रही है: ' + n + ' / ' + all + ' पृष्ठ'); });
        if (turn !== making) return;
        const name = (d.record && practiceText(d.record) ? 'practice-' : '') + ({patrika: 'janmapatrika', milan: 'kundali-milan', varsha: 'varshaphala'}[kind] || kind) + '-' + order + '.pdf', file = new File([blob], name, {type: 'application/pdf'});
        const save = el('a', 'pj-pay', L('PDF सुरक्षित गर्नुहोस्', 'Save the PDF', 'PDF सहेजें')); save.href = URL.createObjectURL(blob); save.download = name;
        files.replaceChildren(save);
        let can = false; try { can = !!navigator.canShare?.({files: [file]}); } catch (_) {}
        if (can) { const share = el('button', 'pj-share', L('सेयर गर्नुहोस् वा Files मा राख्नुहोस्', 'Share, or save to Files', 'साझा करें या Files में रखें')); share.type = 'button'; share.onclick = async () => { try { await navigator.share({files: [file]}); } catch (_) {} }; files.append(share); }
        told.classList.add('is-ready'); told.textContent = L('PDF तयार भयो।', 'The PDF is ready.', 'PDF तैयार है।'); download.hidden = true;
      } catch (e) { console.warn('pdf', e); if (turn === making) told.textContent = L('यो ब्राउजरमा PDF फाइल बनेन। एप Safari वा Chrome मा खोलेर फेरि प्रयास गर्नुहोस्, वा तलको प्रिन्ट थिच्नुहोस्।', 'This browser could not make the file. Open the app in Safari or Chrome and try again, or use Print below.', 'इस ब्राउज़र में PDF फ़ाइल नहीं बनी। ऐप को Safari या Chrome में खोलकर फिर प्रयास करें, या नीचे प्रिंट दबाएँ।'); }
      finally { if (turn === making) download.disabled = false; }
    };
    const paper = el('button', 'pj-print-btn', L('प्रिन्ट गर्नुहोस्', 'Print', 'प्रिंट करें')); paper.type = 'button';
    paper.onclick = () => { dialog.close(); printDoc(P.build(d)); };
    if (ok) body.append(download, told, files, el('p', 'pj-note-small', L('एप WhatsApp वा Facebook भित्र खुलेको भए Safari वा Chrome मा खोल्नुहोस्। त्यहाँ उही जन्म विवरण र कोड फेरि राख्नुपर्छ।', 'If the app is open inside WhatsApp or Facebook, open it in Safari or Chrome instead. You will need to enter the same birth details and the code again there.', 'ऐप WhatsApp या Facebook के भीतर खुला हो तो उसे Safari या Chrome में खोलें। वहाँ वही जन्म विवरण और कोड फिर डालने होंगे।')), paper);
    // Names printed on the cover: the jātaka's name comes from the chart and can be changed here.
    const names = el('fieldset', 'pj-names');
    names.append(el('legend', null, P.legend()));
    const store = P.extra(d);
    let shown = preview(P.build(d));
    let timer = null;
    const changed = () => { making++; download.disabled = !ok; stale(); clearTimeout(timer); timer = setTimeout(() => { const next = preview(P.build(d)); shown.replaceWith(next); shown = next; }, 250); };
    for (const [key, label] of P.fields()) {
      const lab = el('label'); const inp = el('input'); inp.value = store[key] || ''; inp.autocomplete = 'off'; inp.maxLength = 60;
      inp.name = key; inp.addEventListener('input', () => { store[key] = inp.value.trim(); changed(); });
      lab.append(label, inp); names.append(lab);
    }
    if (P.more) names.append(...P.more(store, changed));
    names.append(el('p', 'pj-note-small', L('यी नाम तपाईंको उपकरणमै रहन्छन्; कतै पठाइँदैनन्। मेटाएको नाम PDF मा कतै आउँदैन; आवरणमा हातले लेख्ने रेखा रहन्छ। अर्को कुण्डली बनाउँदा यी नाम मेटिन्छन्।', 'These names stay on your device and are not sent anywhere. An erased name appears nowhere in the PDF; the cover keeps a blank line for writing by hand. Making another chart clears these names.', 'ये नाम आपके उपकरण पर ही रहते हैं, कहीं भेजे नहीं जाते। मिटाया हुआ नाम PDF में कहीं नहीं आता; आवरण पर हाथ से लिखने की रेखा रहती है। दूसरी कुंडली बनाने पर ये नाम मिट जाते हैं।')));
    // Once unlocked, the file buttons come first; before that, the sample comes before the price.
    if (ok || spend) dialog.append(close, title, body, names, shown); else dialog.append(close, title, intro, names, shown, body);
    document.body.append(dialog);
    const own = dialog; own.addEventListener('close', () => { making++; clearTimeout(timer); stale(); own.remove(); });   // a file half made for this chart is dropped
    dialog.showModal();
  }
  button.addEventListener('click', openOrder);
  // Landing page and results links to this feature.
  document.querySelectorAll('[data-open-patrika]').forEach(b => b.addEventListener('click', openOrder));
  document.querySelectorAll('[data-open-varsha]').forEach(b => b.addEventListener('click', () => openOrder('varsha')));
  const sample = byId('patrikaSample');
  byId('patrikaSampleBtn')?.addEventListener('click', () => { if (getPatrika()) openOrder(); else sample?.showModal(); });
  sample?.querySelectorAll('[data-close]').forEach(b => b.addEventListener('click', () => sample.close()));
  document.querySelector('[data-goto="check"]')?.addEventListener('click', e => { const c = byId('check'); if (getPatrika() && c && !c.hidden) { e.preventDefault(); c.scrollIntoView({behavior: (matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth')}); } });
  checkPro();
  return {build, varga, familyOf: patrikaNames, orderNumber, unlockCode, buildMilan, milanOrder, milanCode,
    openOrder, openPro, setMilanSource: f => { milanSource = f; }, openMilanOrder: () => openOrder('milan'),
    region, PAYPAL, EMAIL, BANK_DETAILS};
}
