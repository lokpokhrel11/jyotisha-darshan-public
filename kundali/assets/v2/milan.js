// SPDX-License-Identifier: AGPL-3.0-or-later
// कुण्डली मिलान: two births (वर and कन्या), each calculated with the same engine as the main chart.
// The free view shows the 36-guṇa table and the three doṣa checks; the detailed report is the paid PDF
// (built in patrika.js, which has the page design, seal and signature).
import {L, lang} from './i18n.js';
import {findBirthplaces} from './birthplace.js';
import {dateKeys} from './date-keys.js';
import {ashtakoota, mangala, band, mahadashas, vashyaClass, VARNA, YONI, GANA, NADI, RULER} from './milan-calc.js';

export function initMilan(E) {
  const {byId, nep, ascii, signs, planets, nakshatras, computeChart, birthClock, d9Sign, mod, unit, signSize, padaSize, cycle, labelTables, openMilanOrder} = E;
  const section = byId('milan'), form = byId('milanForm'), out = byId('milanOut'), error = byId('milanError'), status = byId('milanStatus');
  if (!section || !form) return {get: () => null};
  let result = null;
  const choices = {groom: [], bride: []};

  // Calendar switch: AD uses the date picker, BS a typed date.
  const syncCal = who => {
    const bs = form.elements[who + 'Cal'].value === 'bs';
    form.elements[who + 'Date'].hidden = bs; form.elements[who + 'Date'].required = !bs;
    form.elements[who + 'Bs'].hidden = !bs; form.elements[who + 'Bs'].required = bs;
  };
  for (const who of ['groom', 'bride']) {
    form.elements[who + 'Cal'].addEventListener('change', () => syncCal(who));
    form.elements[who + 'Place'].addEventListener('input', () => { choices[who] = []; const s = byId(who + 'PlaceChoice'); s.hidden = true; s.replaceChildren(); });
    dateKeys(form.elements[who + 'Bs']);
    syncCal(who);
  }
  form.addEventListener('input', () => { if (result) { result = null; out.replaceChildren(); out.hidden = true; byId('milanClear').hidden = true; } });

  async function place(who) {
    const sel = byId(who + 'PlaceChoice');
    if (choices[who].length && sel.value !== '') return choices[who][Number(sel.value)];
    const text = form.elements[who + 'Place'].value.trim();
    const found = await findBirthplaces(text);
    choices[who] = found;
    if (found.length === 1 && !found.approximate) return found[0];
    const label = who === 'groom' ? L('वरको', 'The groom\'s', 'वर का') : L('कन्याको', 'The bride\'s', 'कन्या का');
    if (!found.length) throw Error(label + L(' जन्मस्थान भेटिएन। अर्को हिज्जे वा नजिकको सहर लेख्नुहोस्।', ' birthplace was not found. Try another spelling or a nearby town.', ' जन्मस्थान नहीं मिला। दूसरी वर्तनी या पास का शहर लिखें।'));
    sel.replaceChildren(new Option(L('स्थान छान्नुहोस्', 'Choose a match', 'स्थान चुनें'), ''));
    found.forEach((p, i) => sel.add(new Option(p.choice, i)));
    sel.hidden = false; sel.focus();
    throw Error(label + L(' जन्मस्थानका धेरै ठाउँ भेटिए। सूचीबाट छानेर फेरि मिलान गर्नुहोस्।', ' birthplace matches several places. Choose one in the list and match again.', ' जन्मस्थान के कई स्थान मिले। सूची से चुनकर फिर मिलान करें।'));
  }

  // One person's chart, reduced to what the matching and the report use.
  async function person(who) {
    const f = form.elements, bs = f[who + 'Cal'].value === 'bs';
    const name = f[who + 'Name'].value.trim();
    let time = ascii(f[who + 'Time'].value || '');
    if (/^\d{2}:\d{2}$/.test(time)) time += ':00';
    const p = await place(who);
    const main = byId('chartForm')?.elements;
    const record = {mode: 'auto', calendar: bs ? 'bs' : 'ad', date: bs ? '' : f[who + 'Date'].value, bsDate: bs ? ascii(f[who + 'Bs'].value).trim() : '',
      time, place: f[who + 'Place'].value.trim(), name, lat: String(p.latitude), lon: String(p.longitude), zone: p.zone, offset: '',
      ayan: main?.ayan?.value || 'lahiri', node: main?.node?.value || 'mean', riseMode: 'auto', timeMode: 'clock'};
    const c = await computeChart(record, p.label);
    const pos = c.position, ketu = mod(pos[8] + cycle / 2, cycle);
    const lon = [...pos.slice(1), ketu];                         // 0 Sun … 7 Rāhu, 8 Ketu
    const sgn = lon.map(v => Math.floor(v / signSize)), asc = Math.floor(pos[0] / signSize);
    const moon = pos[2], step = Math.floor(moon / padaSize), nak = Math.floor(step / 4);
    const deg = (moon % signSize) / unit;
    const fraction = c.period ? c.period.elapsed / c.period.total : (moon % (4 * padaSize)) / (4 * padaSize);
    const born = birthClock(record, c.dates, c.metadata);
    return {who, name, record, chart: c, place: p.label, asc, lon, signs: sgn, d9: lon.map(d9Sign), d9asc: d9Sign(pos[0]),
      moon: {nak, pada: step % 4, sign: sgn[1], deg}, dashas: mahadashas(nak, fraction, born.utc), born, mangala: mangala(asc, sgn)};
  }

  // ---- names used by the free view and the report ----
  let T;
  const makeT = () => { T = {
    varna: [L('ब्राह्मण','Brāhmaṇa','ब्राह्मण'), L('क्षत्रिय','Kṣatriya','क्षत्रिय'), L('वैश्य','Vaiśya','वैश्य'), L('शूद्र','Śūdra','शूद्र')],
    vashya: [L('चतुष्पद','Quadruped','चतुष्पद'), L('मानव','Human','मानव'), L('जलचर','Water','जलचर'), L('वनचर','Wild','वनचर'), L('कीट','Insect','कीट')],
    yoni: [L('अश्व','Horse','अश्व'), L('गज','Elephant','गज'), L('मेष','Ram','मेष'), L('सर्प','Serpent','सर्प'), L('श्वान','Dog','श्वान'), L('मार्जार','Cat','मार्जार'), L('मूषक','Rat','मूषक'), L('गौ','Cow','गौ'), L('महिष','Buffalo','महिष'), L('व्याघ्र','Tiger','व्याघ्र'), L('मृग','Deer','मृग'), L('वानर','Monkey','वानर'), L('नकुल','Mongoose','नकुल'), L('सिंह','Lion','सिंह')],
    gana: [L('देव','Deva','देव'), L('मनुष्य','Manuṣya','मनुष्य'), L('राक्षस','Rākṣasa','राक्षस')],
    nadi: [L('आदि','Ādi','आदि'), L('मध्य','Madhya','मध्य'), L('अन्त्य','Antya','अंत्य')]
  }; };
  makeT();
  window.addEventListener('langchange', makeT);
  let pairs = 0;   // a new number for every pair matched; a language change keeps it
  const makeResult = (groom, bride, session) => ({session, groom, bride, match: ashtakoota(groom.moon, bride.moon), T: () => T, avak, kootaName, kootaValue, bandText, band, score, ordinal});
  const kootaName = id => ({varna: L('वर्ण','Varṇa','वर्ण'), vashya: L('वश्य','Vaśya','वश्य'), tara: L('तारा','Tārā','तारा'), yoni: L('योनि','Yoni','योनि'),
    maitri: L('ग्रहमैत्री','Graha maitrī','ग्रहमैत्री'), gana: L('गण','Gaṇa','गण'), bhakoot: L('भकूट','Bhakūṭa','भकूट'), nadi: L('नाडी','Nāḍī','नाड़ी')})[id];
  const ordinal = n => L(nep(n) + 'औँ', n + ((n % 100 >= 11 && n % 100 <= 13) ? 'th' : ({1: 'st', 2: 'nd', 3: 'rd'}[n % 10] || 'th')), nep(n) + 'वाँ');
  const kootaValue = (k, side) => {
    const v = k[side];
    switch (k.id) {
      case 'varna': return T.varna[v];
      case 'vashya': return T.vashya[v];
      case 'tara': return ordinal(v);
      case 'yoni': return T.yoni[v];
      case 'maitri': return planets[v];
      case 'gana': return T.gana[v];
      case 'bhakoot': return signs[v];
      case 'nadi': return T.nadi[v];
    }
  };
  const score = v => nep(String(v).replace('.5', '½').replace(/^0½$/, '½'));
  const bandText = b => ({
    low: L('परम्परामा १८ भन्दा कम गुणलाई कमजोर मिलान मानिन्छ। यस्तोमा दुवै कुण्डलीको पूर्ण अध्ययन गरेर मात्र निर्णय गर्ने चलन छ।', 'Tradition treats fewer than 18 guṇas as a weak match; the custom is to study both charts in full before deciding.', 'परंपरा में 18 से कम गुण को कमजोर मिलान माना जाता है; ऐसे में दोनों कुंडली का पूरा अध्ययन करके ही निर्णय करने की परंपरा है।'),
    fair: L('परम्परामा १८ देखि २४ गुणलाई स्वीकार्य मिलान मानिन्छ।', 'Tradition treats 18 to 24 guṇas as an acceptable match.', 'परंपरा में 18 से 24 गुण को स्वीकार्य मिलान माना जाता है।'),
    good: L('परम्परामा २५ देखि ३२ गुणलाई राम्रो मिलान मानिन्छ।', 'Tradition treats 25 to 32 guṇas as a good match.', 'परंपरा में 25 से 32 गुण को अच्छा मिलान माना जाता है।'),
    best: L('परम्परामा ३३ वा बढी गुणलाई उत्तम मिलान मानिन्छ।', 'Tradition treats 33 or more guṇas as an excellent match.', 'परंपरा में 33 या अधिक गुण को उत्तम मिलान माना जाता है।')})[b];
  const avak = p => ({varna: T.varna[VARNA[p.moon.sign]], vashya: T.vashya[vashyaClass(p.moon.sign, p.moon.deg)], yoni: T.yoni[YONI[p.moon.nak]],
    gana: T.gana[GANA[p.moon.nak]], nadi: T.nadi[NADI[p.moon.nak]], lord: planets[RULER[p.moon.sign]]});

  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text !== undefined && text !== null) n.textContent = text; return n; };
  function render() {
    const {groom, bride, match} = result;
    out.replaceChildren();
    const who = p => p.name || (p.who === 'groom' ? L('वर', 'Groom', 'वर') : L('कन्या', 'Bride', 'कन्या'));
    const head = el('div', 'milan-total');
    head.append(el('p', 'milan-names', who(groom) + ' · ' + who(bride)), el('p', 'milan-score', nep(String(match.total).replace('.5', '½')) + ' / ' + nep(36) + L(' गुण', ' guṇas', ' गुण')), el('p', 'milan-band', bandText(band(match.total))));
    const t = el('table', 'milan-table');
    const hr = t.createTHead().insertRow();
    for (const h of [L('कूट', 'Kūṭa', 'कूट'), L('वर', 'Groom', 'वर'), L('कन्या', 'Bride', 'कन्या'), L('गुण', 'Guṇa', 'गुण')]) { const th = el('th', null, h); th.scope = 'col'; hr.append(th); }
    const tb = t.createTBody();
    for (const k of match.kootas) {
      const tr = tb.insertRow(); const th = el('th', null, kootaName(k.id)); th.scope = 'row'; tr.append(th);
      tr.append(el('td', null, kootaValue(k, 'groom')), el('td', null, kootaValue(k, 'bride')), el('td', k.score === 0 ? 'milan-zero' : null, score(k.score) + ' / ' + nep(k.max)));
    }
    const doshas = el('ul', 'milan-doshas');
    const line = (bad, text) => { const li = el('li', bad ? 'milan-bad' : 'milan-ok', text); doshas.append(li); };
    line(match.nadiDosha, match.nadiDosha ? L('नाडी दोष छ: दुवैको नाडी ', 'Nāḍī doṣa: both have ', 'नाड़ी दोष है: दोनों की नाड़ी ') + T.nadi[match.kootas[7].groom] + L('।', ' nāḍī.', '।') : L('नाडी दोष छैन।', 'No nāḍī doṣa.', 'नाड़ी दोष नहीं है।'));
    line(match.bhakootDosha, match.bhakootDosha ? L('भकूट दोष छ।', 'Bhakūṭa doṣa is present.', 'भकूट दोष है।') : L('भकूट दोष छैन।', 'No bhakūṭa doṣa.', 'भकूट दोष नहीं है।'));
    const mg = p => p.mangala.dosha ? L('मा भौम दोष छ (मङ्गल लग्नबाट ', ': maṅgala doṣa (Mars in house ', ' में भौम दोष है (मंगल लग्न से ') + nep(p.mangala.fromLagna) + L(' औँ भावमा)', ' from the lagna)', 'वें भाव में)') : L('मा भौम दोष छैन', ': no maṅgala doṣa', ' में भौम दोष नहीं है');
    line(groom.mangala.dosha, who(groom) + mg(groom) + (groom.mangala.dosha && groom.mangala.cancels.length ? L(', परिहार पनि छ।', ', with a parihāra.', ', परिहार भी है।') : L('।', '.', '।')));
    line(bride.mangala.dosha, who(bride) + mg(bride) + (bride.mangala.dosha && bride.mangala.cancels.length ? L(', परिहार पनि छ।', ', with a parihāra.', ', परिहार भी है।') : L('।', '.', '।')));
    const more = el('div', 'milan-more milan-report');
    more.append(el('p', null, L('विस्तृत मिलान रिपोर्टमा दुवैको लग्न र नवांश कुण्डली, आठै कूटको व्याख्या, दोष र परिहार, भौम दोषका शास्त्रीय श्लोक, सप्तम भाव र चलिरहेको दशा, छाप र हस्ताक्षर हुन्छन्।',
      'The detailed report has both lagna and navāṃśa charts, each kūṭa explained, the doṣas with their parihāras, the classical verses on maṅgala doṣa, the seventh house and running daśā of each, with seal and signature.',
      'विस्तृत मिलान रिपोर्ट में दोनों की लग्न और नवांश कुंडली, आठों कूट की व्याख्या, दोष और परिहार, भौम दोष के शास्त्रीय श्लोक, सप्तम भाव और चल रही दशा, मुहर और हस्ताक्षर होते हैं।')));
    const btn = el('button', 'feature-btn', L('मिलान रिपोर्ट PDF', 'Matching report PDF', 'मिलान रिपोर्ट PDF')); btn.type = 'button'; btn.onclick = () => openMilanOrder?.();
    more.append(btn);
    out.append(head, t, doshas, more, el('p', 'hint', L('मिलान जन्म नक्षत्र र चन्द्र राशिबाट गरिन्छ। वश्य, गण र परिहारका तालिका परम्पराअनुसार केही फरक हुन सक्छन्। यो परम्परागत सांस्कृतिक अभ्यास हो; विवाहको निर्णय दुवै व्यक्ति र परिवारको हो।',
      'Matching uses the birth nakṣatra and Moon sign. Tables for vaśya, gaṇa and the parihāras differ a little between traditions. This is a traditional cultural practice; the decision to marry belongs to the two people and their families.',
      'मिलान जन्म नक्षत्र और चंद्र राशि से होता है। वश्य, गण और परिहार की तालिकाएँ परंपरा अनुसार कुछ अलग हो सकती हैं। यह पारंपरिक सांस्कृतिक अभ्यास है; विवाह का निर्णय दोनों व्यक्ति और परिवार का है।')));
    labelTables?.(out);
    out.hidden = false; byId('milanClear').hidden = false;
  }

  form.addEventListener('submit', async e => {
    e.preventDefault();
    // The earlier pair goes first, so its report cannot be opened under the new people's details.
    result = null; out.hidden = true;
    error.textContent = ''; status.textContent = L('मिलान हुँदै छ…', 'Matching…', 'मिलान हो रहा है…');
    const go = form.querySelector('button[type=submit]'); go.disabled = true;
    try {
      const groom = await person('groom'), bride = await person('bride');
      result = makeResult(groom, bride, ++pairs);
      render();
      status.textContent = L('मिलान तयार भयो।', 'Matching ready.', 'मिलान तैयार है।');
      out.scrollIntoView({block: 'start', behavior: (matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth')});
    } catch (x) { status.textContent = ''; error.textContent = x.message; }
    finally { go.disabled = false; }
  });
  window.addEventListener('langchange', () => { if (result) { result = makeResult(result.groom, result.bride, result.session); render(); } });
  return {get: () => result};
}
