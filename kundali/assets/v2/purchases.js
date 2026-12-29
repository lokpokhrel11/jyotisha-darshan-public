// SPDX-License-Identifier: AGPL-3.0-or-later
// Purchases live in this browser only, so they stay behind when the site gets a new address or a phone is changed.
// This panel saves them to a small file, opens such a file, and on the old address offers a link that carries them to the
// new one. The link holds them after the # sign, which browsers do not send to any server.
// Carried: order numbers with their codes, the jyotiṣī's name, title, seal and codes, the PDFs already counted, and four
// display choices. Never birth details: the app does not store any.
import {L, num} from './i18n.js';
const MOVE_TO = '';   // the new address; written by build_release.py when the old site is built for the move
const FORMAT = 'kundali-purchases', VERSION = 1, MAX = 200000;
const MAPS = {'kundali-patrika-unlocked': /^J[DVM]-[A-HJ-NP-Z2-9]{6}$/, 'kundali-cards-unlocked': /^JC-[A-HJ-NP-Z2-9]{6}$/};
const CODE = /^[A-HJ-NP-Z2-9]{4}-[A-HJ-NP-Z2-9]{4}$/, REF = /^KK-[A-HJ-NP-Z2-9]{8}$/, ORDER = /^J[DVM]-[A-HJ-NP-Z2-9]{6}$/;
const PACK = /^P\d\d[A-Z0-9]{9}$/, DAY = /^\d{4}-\d\d-\d\d$/, PRO = ['name', 'title', 'role', 'sealTop', 'sealBottom', 'code', 'until'];
const CHOICES = {'jyotisha-kundali-lang': ['ne', 'en', 'hi'], 'jyotisha-kundali-theme': ['light', 'dark'], 'jyotisha-kundali-style': ['north', 'south', 'east'], 'kundali-region': ['np', 'in', 'other']};
const isMap = v => !!v && typeof v === 'object' && !Array.isArray(v);
const read = key => { try { return JSON.parse(localStorage.getItem(key) || 'null'); } catch (_) { return null; } };
const only = (v, okKey, okValue) => Object.fromEntries(Object.entries(isMap(v) ? v : {}).filter(([k, x]) => okKey.test(k) && okValue(x)));

// Anything that does not have the exact expected shape is dropped, so a made-up file or link cannot plant other text.
export function clean(raw) {
  const out = {maps: {}, refs: {}, packs: {codes: [], used: {}}, pro: null, choices: {}};
  if (!isMap(raw) || raw.format !== FORMAT || raw.version !== VERSION) return null;
  for (const [key, shape] of Object.entries(MAPS)) out.maps[key] = only(raw.maps?.[key], shape, x => typeof x === 'string' && CODE.test(x));
  out.refs = Object.fromEntries(Object.entries(isMap(raw.refs) ? raw.refs : {}).filter(([k, x]) => REF.test(k) && isMap(x) && ORDER.test(x.order)).map(([k, x]) => [k, {order: x.order, used: x.used === true}]));
  if (isMap(raw.packs)) out.packs = {codes: [...new Set((Array.isArray(raw.packs.codes) ? raw.packs.codes : []).filter(c => typeof c === 'string' && PACK.test(c)))], used: only(raw.packs.used, ORDER, x => typeof x === 'string' && DAY.test(x))};
  if (isMap(raw.pro) && typeof raw.pro.name === 'string' && raw.pro.name.trim()) out.pro = Object.fromEntries(PRO.map(k => [k, String(typeof raw.pro[k] === 'string' ? raw.pro[k] : '').slice(0, 60)]));
  for (const [key, allowed] of Object.entries(CHOICES)) if (allowed.includes(raw.choices?.[key])) out.choices[key] = raw.choices[key];
  return out;
}
export function collect() {
  const choices = {}; for (const key of Object.keys(CHOICES)) { try { choices[key] = localStorage.getItem(key); } catch (_) {} }
  return {format: FORMAT, version: VERSION, ...clean({format: FORMAT, version: VERSION, maps: Object.fromEntries(Object.keys(MAPS).map(k => [k, read(k)])), refs: read('kundali-refs'), packs: read('kundali-packs'), pro: read('kundali-pro'), choices})};
}
const count = d => ({pdfs: Object.keys(d.maps['kundali-patrika-unlocked']).length, cards: Object.keys(d.maps['kundali-cards-unlocked']).length, packs: d.packs.codes.length, used: Object.keys(d.packs.used).length, licence: !!d.pro?.until});
const any = d => { const c = count(d); return c.pdfs + c.cards + c.packs + c.used > 0 || c.licence; };
// Adds what is new and keeps what is here. PDFs counted in either place stay counted, so moving never refills a pack.
// Returns false when this device belongs to a jyotiṣī with another name: their codes would not match.
export function merge(d) {
  const here = collect(), same = n => String(n || '').normalize('NFC').trim().replace(/\s+/g, ' ').toLowerCase();
  if (d.pro && here.pro && same(d.pro.name) !== same(here.pro.name)) return false;
  const set = (key, value) => localStorage.setItem(key, typeof value === 'string' ? value : JSON.stringify(value));
  for (const key of Object.keys(MAPS)) if (Object.keys(d.maps[key]).length) set(key, {...d.maps[key], ...here.maps[key]});
  if (Object.keys(d.refs).length) { const all = {...d.refs, ...here.refs}; for (const k in all) all[k] = {...all[k], used: !!(d.refs[k]?.used || here.refs[k]?.used)}; set('kundali-refs', all); }
  if (d.packs.codes.length || Object.keys(d.packs.used).length) set('kundali-packs', {codes: [...new Set([...here.packs.codes, ...d.packs.codes])], used: {...d.packs.used, ...here.packs.used}});
  if (d.pro) set('kundali-pro', !here.pro || (d.pro.until || '') > (here.pro.until || '') ? {...here.pro, ...d.pro} : here.pro);
  for (const [key, value] of Object.entries(d.choices)) if (!here.choices[key]) set(key, value);
  return true;
}
const pack64 = d => btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(d)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const unpack64 = t => JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(t.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0))));

export function initPurchases({openOrder, openPro} = {}) {
  const SOON = document.documentElement.dataset.services === 'soon';
  const box = document.getElementById('purchases'); if (!box) return;
  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
  const say = d => { const c = count(d), parts = [];
    if (c.pdfs) parts.push(L('खुलेका PDF: ' + num(c.pdfs), 'Unlocked PDFs: ' + c.pdfs, 'खुली PDF: ' + c.pdfs));
    if (c.cards) parts.push(L('शुभकामना कार्ड: ' + num(c.cards), 'Greeting cards: ' + c.cards, 'शुभकामना कार्ड: ' + c.cards));
    if (c.packs || c.used) parts.push(L('प्याक: ' + num(c.packs) + ', प्रयोग भएका PDF: ' + num(c.used), 'Packs: ' + c.packs + ', PDFs used: ' + c.used, 'पैक: ' + c.packs + ', उपयोग हुई PDF: ' + c.used));
    if (c.licence) parts.push(L('ज्योतिषी लाइसेन्स', 'Jyotiṣī licence', 'ज्योतिषी लाइसेंस'));
    return parts.join(' · ') || L('यो ब्राउजरमा कुनै खरिद छैन।', 'No purchases in this browser.', 'इस ब्राउज़र में कोई ख़रीद नहीं है।'); };
  let note = '';
  const refused = () => L('यो उपकरणमा अर्कै ज्योतिषीको कोड छ, त्यसैले केही थपिएन।', 'This device holds the codes of a jyotiṣī with another name, so nothing was added.', 'इस उपकरण पर दूसरे ज्योतिषी का कोड है, इसलिए कुछ नहीं जोड़ा गया।');
  const accept = d => {
    try { if (!merge(d)) { note = refused(); render(); return; } } catch (_) { note = L('यो ब्राउजरले विवरण राख्न सकेन। Private window बन्द गर्नुहोस्।', 'This browser could not keep them. Leave private browsing.', 'यह ब्राउज़र विवरण नहीं रख सका। प्राइवेट विंडो बंद करें।'); render(); return; }
    try { sessionStorage.setItem('kundali-moved', '1'); } catch (_) {}
    location.reload();   // the PDF part reads its codes when the page opens
  };
  const ask = d => {
    const dlg = el('dialog', 'pj-dialog'), h = el('h2', null, L('खरिद यहाँ ल्याउने?', 'Bring your purchases here?', 'ख़रीद यहाँ लाएँ?')); h.id = 'moveTitle'; dlg.setAttribute('aria-labelledby', 'moveTitle');
    const yes = el('button', 'feature-btn', L('ल्याउनुहोस्', 'Bring them', 'लाएँ')), no = el('button', 'link-btn', L('अहिले होइन', 'Not now', 'अभी नहीं')); yes.type = no.type = 'button';
    yes.onclick = () => { dlg.close(); accept(d); }; no.onclick = () => dlg.close();
    const row = el('div', 'actions'); row.append(yes, no);
    dlg.append(h, el('p', null, say(d)), el('p', 'hint', L('यहाँ पहिले नै भएका खरिद यथावत् रहन्छन्। जन्म विवरण कहिल्यै सारिँदैन। पाना एक पटक फेरि खुल्छ।', 'Purchases already here stay as they are. Birth details are never carried. The page reloads once.', 'यहाँ पहले से मौजूद ख़रीद वैसी ही रहती हैं। जन्म विवरण कभी नहीं लाया जाता। पृष्ठ एक बार फिर खुलेगा।')), row);
    document.body.append(dlg); dlg.addEventListener('close', () => dlg.remove()); dlg.showModal();
  };
  function render() {
    const d = collect(); box.replaceChildren();
    // Paid services switched off: this stays folded away for everyone who has bought nothing.
    let out = box;
    if (SOON) {
      out = el('details', 'had-code'); out.open = any(d) || !!note; box.append(out);
      out.append(el('summary', null, L('पहिले किनेको कोड छ?', 'Do you already have a code?', 'पहले से मिला कोड है?')), el('p', 'hint', L('उही जन्म विवरणले कुण्डली फेरि बनाउनुहोस्, अनि आफ्नो PDF छान्नुहोस्।', 'Make the chart again with the same birth details, then choose your PDF.', 'उसी जन्म विवरण से कुंडली फिर बनाएँ, फिर अपनी PDF चुनें।')));
      const pick = el('div', 'actions'), miss = el('p', 'pj-msg'); miss.setAttribute('role', 'status');
      for (const [kind, text] of [['patrika', L('जन्मपत्रिका PDF', 'Janmapatrikā PDF', 'जन्मपत्रिका PDF')], ['varsha', L('वर्षफल PDF', 'Varṣaphala PDF', 'वर्षफल PDF')], ['milan', L('मिलान रिपोर्ट PDF', 'Matching report PDF', 'मिलान रिपोर्ट PDF')], ['pro', L('ज्योतिषी कोड', 'Jyotiṣī code', 'ज्योतिषी कोड')]]) {
        const b = el('button', null, text); b.type = 'button'; pick.append(b);
        b.onclick = async () => { miss.textContent = ''; if (kind === 'pro') return openPro?.(); if (await openOrder?.(kind) === false) miss.textContent = kind === 'milan' ? L('पहिले कुण्डली मिलान गर्नुहोस्।', 'Match the two charts first.', 'पहले कुंडली मिलान करें।') : L('पहिले कुण्डली बनाउनुहोस्।', 'Make the chart first.', 'पहले कुंडली बनाएँ।'); };
      }
      const rules = el('p', 'hint'), site = 'https://lokpokhrel11.github.io/jyotisha-darshan-public/' + (document.documentElement.lang === 'ne' ? '' : 'en/');
      for (const [page, text] of [['terms', L('सेवाका सर्त', 'Terms of service', 'सेवा की शर्तें')], ['refunds', L('रकम फिर्ता र रद्द', 'Refunds and cancellation', 'रकम वापसी और रद्द')]]) { const a = el('a', null, text); a.href = site + page + '.html'; a.target = '_blank'; a.rel = 'noopener'; if (rules.childNodes.length) rules.append(' · '); rules.append(a); }
      out.append(pick, miss, rules);
    }
    const h = el('h2', null, L('तपाईंका खरिद', 'Your purchases', 'आपकी ख़रीद')); h.id = 'purchasesTitle';
    out.append(h, el('p', 'purchases-count', say(d)), el('p', 'hint', L('किनेका कोड यही ब्राउजरमा मात्र बस्छन्। फोन वा ब्राउजर बदल्नुअघि, वा ब्राउजरको विवरण मेटाउनुअघि, प्रति सुरक्षित गर्नुहोस्। प्रतिमा जन्म विवरण हुँदैन।', 'Codes you bought are kept in this browser only. Save a copy before you change phone or browser, or clear the browser. The copy holds no birth details.', 'ख़रीदे कोड केवल इसी ब्राउज़र में रहते हैं। फ़ोन या ब्राउज़र बदलने या ब्राउज़र का डेटा मिटाने से पहले प्रति सहेजें। प्रति में जन्म विवरण नहीं होता।')));
    const row = el('div', 'actions'), msg = el('p', 'pj-msg', note); msg.setAttribute('role', 'status'); note = '';
    const save = el('button', null, L('प्रति सुरक्षित गर्नुहोस्', 'Save a copy', 'प्रति सहेजें')); save.type = 'button'; save.disabled = !any(d);
    save.onclick = () => { const a = el('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(collect(), null, 1)], {type: 'application/json'})); a.download = 'kundali-purchases.json'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); };
    const lab = el('label', 'purchases-open'), file = el('input'); file.type = 'file'; file.accept = '.json,application/json'; lab.append(L('प्रति खोल्नुहोस्', 'Open a copy', 'प्रति खोलें'), file);
    file.onchange = async () => { const f = file.files[0]; file.value = ''; if (!f) return; let x = null; try { if (f.size <= MAX) x = clean(JSON.parse(await f.text())); } catch (_) {}
      if (x && any(x)) ask(x); else msg.textContent = L('यो खरिदको फाइल होइन।', 'This is not a purchases file.', 'यह ख़रीद की फ़ाइल नहीं है।'); };
    row.append(save, lab);
    if (MOVE_TO && any(d)) { const go = el('a', 'feature-btn', L('नयाँ ठेगानामा लैजानुहोस्', 'Take them to the new address', 'नए पते पर ले जाएँ')); go.rel = 'noopener'; go.href = MOVE_TO + '/kundali/#move=' + pack64(collect()); row.prepend(go); }
    out.append(row, msg);
  }
  render(); window.addEventListener('langchange', () => setTimeout(render, 0)); window.addEventListener('focus', render);
  // The old address says where the app has gone.
  if (MOVE_TO) {
    const bar = el('aside', 'move-bar'), draw = () => { bar.replaceChildren(L('कुण्डली कक्ष नयाँ ठेगानामा सर्‍यो। ', 'Kundali Kaksha has a new address. ', 'कुंडली कक्ष का नया पता है। ')); const a = el('a', null, MOVE_TO.replace(/^https?:\/\//, '')), d = collect(); a.rel = 'noopener'; a.href = MOVE_TO + '/kundali/' + (any(d) ? '#move=' + pack64(d) : ''); bar.append(a, any(d) ? L(' · तपाईंका खरिद यही लिङ्कसँग जान्छन्।', ' · This link takes your purchases along.', ' · यह लिंक आपकी ख़रीद साथ ले जाता है।') : ''); };
    draw(); document.body.prepend(bar); window.addEventListener('langchange', () => setTimeout(draw, 0));
  }
  const m = /^#move=([A-Za-z0-9_-]+)$/.exec(location.hash);
  if (m) {
    history.replaceState(null, '', location.pathname + location.search);   // the codes do not stay in the address bar or history
    let x = null; try { if (m[1].length <= MAX) x = clean(unpack64(m[1])); } catch (_) {}
    if (x && any(x)) ask(x);
  }
  try { if (sessionStorage.getItem('kundali-moved')) { sessionStorage.removeItem('kundali-moved'); note = L('खरिद थपिए।', 'Your purchases have been added.', 'ख़रीद जुड़ गई।'); render(); document.querySelector('#tabbar [data-tab="more"]')?.click(); box.scrollIntoView({block: 'center'}); } } catch (_) {}
}
