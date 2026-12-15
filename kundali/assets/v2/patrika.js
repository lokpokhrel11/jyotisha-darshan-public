// जन्मपत्रिका PDF: the chart already shown on screen, laid out as eight A4 sheets in the scroll design
// (Gaṇeśa cover, Jaini headings, maroon and gold border). Built on demand and printed with the browser's
// print dialog, where "Save as PDF" gives the file. Nothing is calculated here that the app does not
// already show: every value comes from the last display() through getPatrika().
import {L, lang, names} from './i18n.js';
const GANESHA_URL = new URL('./patrika-ganesha.jpg', import.meta.url).href;
const KALASH_URL = new URL('./patrika-kalash.png', import.meta.url).href;

const SHEETS = 8;
// Avakahaḍā data by nakṣatra (0 = Aśvinī … 26 = Revatī).
const GANA = [0,1,2,1,0,1,0,0,2,2,1,1,0,2,0,2,0,2,2,1,1,0,2,2,1,1,0];          // 0 deva, 1 manuṣya, 2 rākṣasa
const NADI = [0,1,2,2,1,0,0,1,2,2,1,0,0,1,2,2,1,0,0,1,2,2,1,0,0,1,2];          // 0 ādi, 1 madhya, 2 antya
const YONI = [0,1,2,3,3,4,5,2,5,6,6,7,8,9,8,9,10,10,4,11,12,11,13,0,13,7,1];
const VARNA = [1,2,3,0,1,2,3,0,1,2,3,0];                                       // by Moon sign: 0 brāhmaṇa … 3 śūdra

export function initPatrika(E) {
  const {byId, nep, signs, planets, planetShort, nakshatras, dashaOrder, unit, cycle, signSize, padaSize, mod, inSign, duration, formatClock, ayanNames, getPatrika} = E;
  const button = byId('patrikaBtn');
  if (!button) return;
  // Paid product, not yet switched on: the button shows only with ?patrika=1 or the saved flag.
  let enabled = false;
  try { enabled = new URLSearchParams(location.search).get('patrika') === '1' || localStorage.getItem('kundali-patrika') === '1'; } catch (_) {}
  const sync = () => { button.hidden = !enabled || !getPatrika(); };
  window.addEventListener('chartready', sync);
  window.addEventListener('langchange', sync);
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

  function page(n, inner) {
    const p = el('section', 'pj-page');
    p.append(el('div', 'pj-band pj-left'), el('div', 'pj-band pj-right'), el('div', 'pj-rule pj-left'), el('div', 'pj-rule pj-right'));
    if (n === 1) p.append(el('div', 'pj-cap pj-top'), el('div', 'pj-caprule pj-top'));
    if (n === SHEETS) p.append(el('div', 'pj-cap pj-bottom'), el('div', 'pj-caprule pj-bottom'));
    if (n === 1) p.classList.add('pj-first'); if (n === SHEETS) p.classList.add('pj-last');
    const body = el('div', 'pj-body'); body.append(...inner); p.append(body);
    p.append(el('div', 'pj-num', L('पाना ', 'Sheet ', 'पृष्ठ ') + nep(n) + ' / ' + nep(SHEETS)));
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
    s.append(ring('pjSealTop', L('ज्योतिष दर्शन', 'JYOTISHA DARSHAN', 'ज्योतिष दर्शन'), lang === 'en' ? 13 : 17));
    s.append(ring('pjSealBottom', L('कुण्डली कक्ष', 'KUNDALI KAKSHA', 'कुंडली कक्ष'), lang === 'en' ? 11 : 14));
    s.append(svg('circle', {cx: 23, cy: 80, r: 2.4, fill: ink}), svg('circle', {cx: 137, cy: 80, r: 2.4, fill: ink}));
    for (let i = 0; i < 8; i++) s.append(svg('path', {d: 'M80 80 C72 66 74 52 80 44 C86 52 88 66 80 80 Z', fill: i % 2 ? 'none' : ink, 'fill-opacity': .18, stroke: ink, 'stroke-width': 1.2, transform: 'rotate(' + i * 45 + ' 80 80)'}));
    s.append(svg('circle', {cx: 80, cy: 80, r: 9, fill: '#F1E6CC', stroke: ink, 'stroke-width': 1.4}), svg('text', {x: 80, y: 84, 'text-anchor': 'middle', 'font-size': 11, fill: ink}, 'श्री'));
    return s;
  }
  // Lok Pokhrel's name as a signature mark (Jyo./Pro. = Jyotiṣī / Professor), with the role it stands for.
  function signature() {
    const w = el('div', 'pj-sign');
    const ink = el('div', 'pj-sign-ink');
    ink.append(el('span', 'pj-sign-name', L('लोकराज पोख्रेल', 'Lok Raj Pokhrel', 'लोकराज पोख्रेल')));
    // Pen stroke: a long underline that loops back under the name, as a hand-made signature ends.
    const flourish = svg('svg', {viewBox: '0 0 260 40', width: 260, height: 40, 'aria-hidden': 'true', class: 'pj-sign-stroke'});
    flourish.append(svg('path', {d: 'M6 22 C46 12 92 30 140 20 C178 12 214 10 246 14 C254 15 252 24 240 26 C200 32 150 30 118 34', fill: 'none', stroke: '#1E3466', 'stroke-width': 1.8, 'stroke-linecap': 'round', 'stroke-linejoin': 'round'}));
    ink.append(flourish);
    // Under the signature: the full name in print, with the title, then the role.
    w.append(ink, el('span', 'pj-sign-printed', L('ज्यो./प्रा. लोकराज पोख्रेल', 'Jyo./Pro. Lok Raj Pokhrel', 'ज्यो./प्रा. लोकराज पोख्रेल')), el('span', 'pj-sign-role', L('प्रस्तुतकर्ता · ज्योतिष दर्शन', 'Presented by · Jyotisha Darshan', 'प्रस्तुतकर्ता · ज्योतिष दर्शन')));
    return w;
  }

  function build(d) {
    const n = names(), {record, dates, position, all, mansion, pada, moon, metadata, rise, period, lunar, saka, periods} = d;
    const moonSign = Math.floor(moon / signSize), moonDeg = (moon % signSize) / unit, nak = Math.floor(d.step / 4);
    const asc = Math.floor(position[0] / signSize);
    const bodies = vg => all.map(p => ({sign: varga(p.value, vg), label: planetShort[p.index]}));
    const ascOf = vg => varga(position[0], vg);
    const showBs = dates.bs && (lang === 'ne' || record.calendar === 'bs');
    const birthplace = metadata?.birthplace || record.place || '';
    const root = el('div'); root.id = 'patrika'; root.lang = lang === 'en' ? 'en' : lang;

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
      divider(),
      (() => { const v = el('p', 'pj-verse'); v.append('जननी जन्मसौख्यानां वर्धनी कुलसम्पदाम् ।', el('br'), 'पदवी पूर्वपुण्यानां लिख्यते जन्मपत्रिका ॥'); return v; })(),
      divider(),
      el('h1', 'pj-title', L('जन्मपत्रिका', 'Janmapatrikā', 'जन्मपत्रिका')),
      fields([[L('जातकको नाम', 'Name', 'जातक का नाम'), record.name], [L('पिताको नाम', 'Father\'s name', 'पिता का नाम'), ''], [L('वंश / गोत्र', 'Family / gotra', 'वंश / गोत्र'), '']]),
      el('p', 'pj-blessing', '॥ शुभमस्तु ॥')
    ]));

    // 2 · birth record
    const rows2 = [];
    if (showBs) rows2.push([L('विक्रम संवत् (सौर)', 'Vikram Saṃvat (solar, BS)', 'विक्रम संवत् (सौर)'), nep(dates.bs)]);
    rows2.push([L('ईस्वी संवत्', 'Gregorian date', 'ईस्वी सन्'), nep(dates.ad)]);
    if (lunar) rows2.push([L('शाके · चान्द्र वि.सं.', 'Śaka · Vikram Saṃvat (lunar)', 'शक · विक्रम संवत्'), nep(saka) + ' · ' + nep(saka + 135)],
      [L('चान्द्र मास (अमान्त)', 'Lunar month (amānta)', 'चांद्र मास (अमांत)'), (lunar.adhika ? L('अधिक ', 'Adhika ', 'अधिक ') : '') + n.lunarMonths[lunar.month]]);
    rows2.push([L('तिथि', 'Tithi', 'तिथि'), d.tithiText], [L('वार', 'Weekday', 'वार'), d.weekday],
      [L('नक्षत्र · पाउ', 'Nakṣatra · pāda', 'नक्षत्र · चरण'), mansion.name + ' · ' + nep(pada + 1)],
      [L('योग', 'Yoga', 'योग'), d.yoga], [L('करण', 'Karaṇa', 'करण'), d.karana]);
    if (rise) rows2.push([L('सूर्योदय', 'Sunrise', 'सूर्योदय'), formatClock(rise.local)], [L('इष्टकाल', 'Iṣṭakāla', 'इष्टकाल'), duration(rise.elapsed)]);
    rows2.push([L('जन्म समय (स्थानीय)', 'Birth time (local)', 'जन्म समय (स्थानीय)'), nep(record.time) + (metadata ? ' · UTC ' + metadata.offset : '')]);
    if (birthplace) rows2.push([L('जन्म स्थान', 'Birthplace', 'जन्म स्थान'), birthplace]);
    if (record.lat !== undefined && record.lat !== '') rows2.push([L('अक्षांश · देशान्तर', 'Latitude · longitude', 'अक्षांश · देशांतर'), nep(record.lat) + '° · ' + nep(record.lon) + '°']);
    if (metadata) rows2.push([L('समय क्षेत्र', 'Time zone', 'समय क्षेत्र'), metadata.timezone]);
    if (record.mode === 'auto') rows2.push([L('अयनांश', 'Ayanāṃśa', 'अयनांश'), ayanNames[record.ayan]]);
    rows2.push([L('लग्न', 'Lagna', 'लग्न'), d.signPos]);
    root.append(page(2, [heading(L('जन्म विवरण', 'Birth record', 'जन्म विवरण'), L('जन्म समयको पञ्चाङ्ग र स्थान', 'Almanac and place at the moment of birth', 'जन्म समय का पंचांग और स्थान')), fields(rows2)]));

    // 3 · avakahaḍā and planets
    const first = periods?.dashaRows?.[0];
    const av = [
      [L('वर्ण', 'Varṇa', 'वर्ण'), varnaName(VARNA[moonSign]), L('वश्य', 'Vaśya', 'वश्य'), vashya(moonSign, moonDeg)],
      [L('योनि', 'Yoni', 'योनि'), yoniName(YONI[nak]), L('गण', 'Gaṇa', 'गण'), ganaName(GANA[nak])],
      [L('नाडी', 'Nāḍī', 'नाड़ी'), nadiName(NADI[nak]), L('राशि स्वामी', 'Sign lord', 'राशि स्वामी'), planets[[2,5,3,1,0,3,5,2,4,6,6,4][moonSign]]],
      [L('नक्षत्र स्वामी', 'Nakṣatra lord', 'नक्षत्र स्वामी'), planets[dashaOrder[nak % 9]], L('नामाक्षर', 'Name syllable', 'नामाक्षर'), mansion.syll[pada]],
      [L('जन्म राशि', 'Moon sign', 'जन्म राशि'), signs[moonSign], L('जन्म नक्षत्र', 'Birth nakṣatra', 'जन्म नक्षत्र'), mansion.name]
    ];
    if (period) av.push([L('भयात', 'Bhayāta', 'भयात'), duration(period.elapsed), L('भभोग', 'Bhabhoga', 'भभोग'), duration(period.total)]);
    const avt = table(null, av, [22, 28, 22, 28]);
    for (const tr of avt.tBodies[0].rows) { const c = tr.cells[2]; const th = el('th', null, c.textContent); th.scope = 'row'; c.replaceWith(th); }
    const retro = p => p.index >= 2 && p.index <= 6 && metadata?.speeds?.[p.index] < 0;
    const graha = [[L('लग्न', 'Lagna', 'लग्न'), signs[asc], inSign(position[0]), nakshatras[Math.floor(position[0] / padaSize / 4)].name, nep(Math.floor(position[0] / padaSize) % 4 + 1)],
      ...all.map(p => [planets[p.index] + (retro(p) ? L(' (वक्री)', ' (R)', ' (वक्री)') : ''), signs[p.sign], inSign(p.value), nakshatras[Math.floor(p.step / 4)].name, nep(p.step % 4 + 1)])];
    const p3 = [heading(L('अवकहडा चक्र', 'Avakahaḍā', 'अवकहड़ा चक्र')), avt,
      heading(L('ग्रह स्पष्ट', 'Planetary positions', 'ग्रह स्पष्ट'), L('निरयण, जन्म क्षणको', 'Sidereal, at the moment of birth', 'निरयण, जन्म क्षण का')),
      table([L('ग्रह', 'Planet', 'ग्रह'), L('राशि', 'Sign', 'राशि'), L('अंश कला विकला', 'Degree', 'अंश कला विकला'), L('नक्षत्र', 'Nakṣatra', 'नक्षत्र'), L('पाउ', 'Pāda', 'चरण')], graha, [22, 18, 22, 26, 12])];
    if (first) p3.push(fields([[L('जन्म समयको दशा शेष', 'Daśā balance at birth', 'जन्म समय का दशा शेष'), first.name + ' · ' + first.span]]));
    root.append(page(3, p3));

    // 4–6 · charts
    const wide = (...c) => { const w = el('div', 'pj-row'); w.append(...c); return w; };
    root.append(page(4, [heading(L('जन्म कुण्डली', 'Birth chart', 'जन्म कुंडली'), L('राशि चक्र (D1)', 'Rāśi (D1)', 'राशि चक्र (D1)')),
      wide(chart(470, L('लग्न कुण्डली', 'Lagna chart', 'लग्न कुंडली'), asc, bodies(1))),
      wide(chart(290, L('चन्द्र कुण्डली', 'Moon chart', 'चंद्र कुंडली'), moonSign, bodies(1)))]));
    root.append(page(5, [heading(L('नवांश कुण्डली', 'Navāṃśa', 'नवांश कुंडली'), 'D9'),
      wide(chart(470, L('नवांश (D9)', 'Navāṃśa (D9)', 'नवांश (D9)'), ascOf(9), bodies(9))),
      wide(chart(290, L('होरा (D2)', 'Horā (D2)', 'होरा (D2)'), ascOf(2), bodies(2)), chart(290, L('द्रेष्काण (D3)', 'Drekkāṇa (D3)', 'द्रेष्काण (D3)'), ascOf(3), bodies(3)))]));
    const grid = el('div', 'pj-grid');
    grid.append(chart(290, L('सप्तांश (D7)', 'Saptāṃśa (D7)', 'सप्तांश (D7)'), ascOf(7), bodies(7)), chart(290, L('दशांश (D10)', 'Daśāṃśa (D10)', 'दशांश (D10)'), ascOf(10), bodies(10)),
      chart(290, L('द्वादशांश (D12)', 'Dvādaśāṃśa (D12)', 'द्वादशांश (D12)'), ascOf(12), bodies(12)), chart(290, L('त्रिंशांश (D30)', 'Triṃśāṃśa (D30)', 'त्रिंशांश (D30)'), ascOf(30), bodies(30)));
    root.append(page(6, [heading(L('षड्वर्ग र अन्य वर्ग', 'Divisional charts', 'षड्वर्ग और अन्य वर्ग')), grid,
      el('p', 'pj-note', L('वर्ग कुण्डली पराशर विधिअनुसार: होरामा सूर्य र चन्द्रको होरा, त्रिंशांशमा विषम र सम राशिका पाँच असमान भाग।', 'Divisional charts by the Parāśara method: horā of the Sun and Moon; triṃśāṃśa in five unequal parts for odd and even signs.', 'वर्ग कुंडली पराशर विधि से: होरा में सूर्य और चंद्र की होरा, त्रिंशांश में विषम और सम राशि के पाँच असमान भाग।'))]));

    // 7 · daśā
    const dashaRows = list => (list || []).map((r, i) => [r.name, r.span, r.startText, r.endText].map((c, j) => j === 0 && i === 0 ? c + L(' (भोग्य)', ' (balance)', ' (भोग्य)') : c));
    const dh = first => [first, L('अवधि', 'Length', 'अवधि'), L('आरम्भ', 'From', 'आरंभ'), L('समाप्ति', 'To', 'समाप्ति')];
    root.append(page(7, [heading(L('विंशोत्तरी दशा', 'Viṃśottarī daśā', 'विंशोत्तरी दशा'), L('जन्म नक्षत्रको स्वामीबाट क्रमशः', 'In order from the lord of the birth nakṣatra', 'जन्म नक्षत्र के स्वामी से क्रमशः')),
      table(dh(L('महादशा', 'Mahādaśā', 'महादशा')), dashaRows(periods?.dashaRows), [18, 22, 30, 30]),
      heading(L('योगिनी दशा', 'Yoginī daśā', 'योगिनी दशा')),
      table(dh(L('योगिनी', 'Yoginī', 'योगिनी')), dashaRows(periods?.yoginiRows), [18, 22, 30, 30])]));

    // 8 · closing
    const today = new Date();
    const calc = record.mode === 'auto'
      ? 'Moshier / Swiss Ephemeris · ' + ayanNames[record.ayan] + ' · ' + (record.node === 'mean' ? L('मध्यम राहु', 'mean Rāhu', 'मध्यम राहु') : L('स्पष्ट राहु', 'true Rāhu', 'स्पष्ट राहु'))
      : L('प्रविष्ट ग्रहस्पष्ट', 'Longitudes as entered', 'प्रविष्ट भोगांश');
    const foot = el('div', 'pj-foot'); foot.append(seal(), signature());
    root.append(page(8, [heading(L('आशीर्वचन', 'Blessing', 'आशीर्वचन')),
      el('div', 'pj-space', L('आशीर्वाद वा ज्योतिषीको टिप्पणीका लागि', 'For a blessing or the astrologer\'s notes', 'आशीर्वाद या ज्योतिषी की टिप्पणी के लिए')),
      el('p', 'pj-blessing pj-big', '॥ शुभं भूयात् ॥ कल्याणमस्तु ॥'),
      divider(),
      fields([[L('तयार गरिएको मिति', 'Prepared on', 'तैयार करने की तिथि'), nep(today.toISOString().slice(0, 10))], [L('गणना आधार', 'Calculation', 'गणना आधार'), calc]]),
      foot,
      el('p', 'pj-note', L('यो जन्मपत्रिका खगोलीय गणनामा आधारित छ। फलादेशका लागि योग्य ज्योतिषीसँग परामर्श गर्नुहोस्।', 'This janmapatrikā is based on astronomical calculation. For interpretation, consult a qualified astrologer.', 'यह जन्मपत्रिका खगोलीय गणना पर आधारित है। फलादेश के लिए योग्य ज्योतिषी से परामर्श करें।'))]));
    return root;
  }

  async function printPatrika() {
    const d = getPatrika();
    if (!d) return;
    document.getElementById('patrika')?.remove();
    const root = build(d);
    document.body.append(root);
    document.documentElement.classList.add('pj-print');
    try { await Promise.all([...root.querySelectorAll('img')].map(i => i.decode())); } catch (_) {}
    try { if (document.fonts) await Promise.all(['400 40px Jaini', '400 24px "Tiro Devanagari Sanskrit"', '400 44px "PJ Signature"'].map(f => document.fonts.load(f, 'श्रीगणेशाय नमः Lok Raj Pokhrel'))); } catch (_) {}
    const done = () => { document.documentElement.classList.remove('pj-print'); root.remove(); window.removeEventListener('afterprint', done); };
    window.addEventListener('afterprint', done);
    window.print();
  }
  button.addEventListener('click', printPatrika);
  return {build, varga};
}
