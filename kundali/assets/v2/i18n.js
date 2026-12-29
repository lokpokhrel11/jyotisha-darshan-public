// SPDX-License-Identifier: AGPL-3.0-or-later
// Interface language: नेपाली (ne), English (en), हिन्दी (hi).
// Calculation never depends on the language; only labels, names and digits change.
import {DICT} from './i18n-dict.js';

const KEY = 'jyotisha-kundali-lang';
const LANGS = ['ne', 'en', 'hi'];
function detect() {
  try { const q = new URLSearchParams(location.search).get('lang'); if (LANGS.includes(q)) return q; } catch (_) {}
  try { const saved = localStorage.getItem(KEY); if (LANGS.includes(saved)) return saved; } catch (_) {}
  const nav = (navigator.languages || [navigator.language || '']).map(l => String(l).toLowerCase());
  for (const l of nav) { if (l.startsWith('ne')) return 'ne'; if (l.startsWith('hi')) return 'hi'; }
  for (const l of nav) if (l.startsWith('en')) return 'en';
  return 'ne';
}
export let lang = detect();

/** Pick the string for the current language: L(nepali, english, hindi). */
export const L = (ne, en, hi) => lang === 'en' ? en : lang === 'hi' ? (hi ?? ne) : ne;

/** Digits in the current language's style: Devanagari for Nepali, Western for English and Hindi. */
export const num = value => lang === 'ne' ? String(value).replace(/[0-9]/g, d => '०१२३४५६७८९'[Number(d)]) : String(value);

const N = {
  ne: {
    signs: 'मेष वृष मिथुन कर्कट सिंह कन्या तुला वृश्चिक धनु मकर कुम्भ मीन'.split(' '),
    planets: 'सूर्य चन्द्र मङ्गल बुध बृहस्पति शुक्र शनि राहु केतु'.split(' '),
    short: ['सू.', 'च.', 'मं.', 'बु.', 'गु.', 'शु.', 'श.', 'रा.', 'के.'],
    weekdays: 'आइतबार सोमबार मङ्गलबार बुधबार बिहीबार शुक्रबार शनिबार'.split(' '),
    tithis: 'प्रतिपदा द्वितीया तृतीया चतुर्थी पञ्चमी षष्ठी सप्तमी अष्टमी नवमी दशमी एकादशी द्वादशी त्रयोदशी चतुर्दशी'.split(' '),
    paksha: ['शुक्ल ', 'कृष्ण '], purnima: 'पूर्णिमा', amavasya: 'औँसी',
    yogas: 'विष्कुम्भ प्रीति आयुष्मान् सौभाग्य शोभन अतिगण्ड सुकर्मा धृति शूल गण्ड वृद्धि ध्रुव व्याघात हर्षण वज्र सिद्धि व्यतीपात वरीयान् परिघ शिव सिद्ध साध्य शुभ शुक्ल ब्रह्म इन्द्र वैधृति'.split(' '),
    karanas: 'बव बालव कौलव तैतिल गर वणिज विष्टि'.split(' '), fixedKaranas: ['किंस्तुघ्न', 'शकुनि', 'चतुष्पद', 'नाग'],
    yoginis: 'मङ्गला पिङ्गला धान्या भ्रामरी भद्रिका उल्का सिद्धा सङ्कटा'.split(' '),
    ayan: {lahiri: 'लाहिरी', raman: 'रामन', krishnamurti: 'कृष्णमूर्ति'},
    lunarMonths: 'चैत्र वैशाख ज्येष्ठ आषाढ श्रावण भाद्र आश्विन कार्तिक मार्गशीर्ष पौष माघ फाल्गुन'.split(' '),
  },
  en: {
    signs: 'Aries Taurus Gemini Cancer Leo Virgo Libra Scorpio Sagittarius Capricorn Aquarius Pisces'.split(' '),
    planets: 'Sun Moon Mars Mercury Jupiter Venus Saturn Rāhu Ketu'.split(' '),
    short: ['Su', 'Mo', 'Ma', 'Me', 'Ju', 'Ve', 'Sa', 'Ra', 'Ke'],
    weekdays: 'Sunday Monday Tuesday Wednesday Thursday Friday Saturday'.split(' '),
    tithis: 'Pratipadā Dvitīyā Tṛtīyā Caturthī Pañcamī Ṣaṣṭhī Saptamī Aṣṭamī Navamī Daśamī Ekādaśī Dvādaśī Trayodaśī Caturdaśī'.split(' '),
    paksha: ['Śukla ', 'Kṛṣṇa '], purnima: 'Pūrṇimā', amavasya: 'Amāvasyā',
    yogas: ['Viṣkumbha', 'Prīti', 'Āyuṣmān', 'Saubhāgya', 'Śobhana', 'Atigaṇḍa', 'Sukarmā', 'Dhṛti', 'Śūla', 'Gaṇḍa', 'Vṛddhi', 'Dhruva', 'Vyāghāta', 'Harṣaṇa', 'Vajra', 'Siddhi', 'Vyatīpāta', 'Varīyān', 'Parigha', 'Śiva', 'Siddha', 'Sādhya', 'Śubha', 'Śukla', 'Brahma', 'Indra', 'Vaidhṛti'],
    karanas: ['Bava', 'Bālava', 'Kaulava', 'Taitila', 'Gara', 'Vaṇija', 'Viṣṭi'], fixedKaranas: ['Kiṃstughna', 'Śakuni', 'Catuṣpada', 'Nāga'],
    yoginis: ['Maṅgalā', 'Piṅgalā', 'Dhānyā', 'Bhrāmarī', 'Bhadrikā', 'Ulkā', 'Siddhā', 'Saṅkaṭā'],
    ayan: {lahiri: 'Lahiri', raman: 'Raman', krishnamurti: 'Krishnamurti (KP)'},
    lunarMonths: ['Caitra', 'Vaiśākha', 'Jyeṣṭha', 'Āṣāḍha', 'Śrāvaṇa', 'Bhādrapada', 'Āśvina', 'Kārttika', 'Mārgaśīrṣa', 'Pauṣa', 'Māgha', 'Phālguna'],
    nakshatras: ['Aśvinī', 'Bharaṇī', 'Kṛttikā', 'Rohiṇī', 'Mṛgaśirā', 'Ārdrā', 'Punarvasu', 'Puṣya', 'Āśleṣā', 'Maghā', 'Pūrva Phalgunī', 'Uttara Phalgunī', 'Hasta', 'Citrā', 'Svātī', 'Viśākhā', 'Anurādhā', 'Jyeṣṭhā', 'Mūla', 'Pūrva Āṣāḍhā', 'Uttara Āṣāḍhā', 'Śravaṇa', 'Dhaniṣṭhā', 'Śatabhiṣā', 'Pūrva Bhādrapadā', 'Uttara Bhādrapadā', 'Revatī'],
  },
  hi: {
    signs: 'मेष वृषभ मिथुन कर्क सिंह कन्या तुला वृश्चिक धनु मकर कुंभ मीन'.split(' '),
    planets: 'सूर्य चंद्र मंगल बुध गुरु शुक्र शनि राहु केतु'.split(' '),
    short: ['सू', 'चं', 'मं', 'बु', 'गु', 'शु', 'श', 'रा', 'के'],
    weekdays: 'रविवार सोमवार मंगलवार बुधवार गुरुवार शुक्रवार शनिवार'.split(' '),
    tithis: 'प्रतिपदा द्वितीया तृतीया चतुर्थी पंचमी षष्ठी सप्तमी अष्टमी नवमी दशमी एकादशी द्वादशी त्रयोदशी चतुर्दशी'.split(' '),
    paksha: ['शुक्ल ', 'कृष्ण '], purnima: 'पूर्णिमा', amavasya: 'अमावस्या',
    yogas: 'विष्कुम्भ प्रीति आयुष्मान सौभाग्य शोभन अतिगंड सुकर्मा धृति शूल गंड वृद्धि ध्रुव व्याघात हर्षण वज्र सिद्धि व्यतीपात वरीयान परिघ शिव सिद्ध साध्य शुभ शुक्ल ब्रह्म इंद्र वैधृति'.split(' '),
    karanas: 'बव बालव कौलव तैतिल गर वणिज विष्टि'.split(' '), fixedKaranas: ['किंस्तुघ्न', 'शकुनि', 'चतुष्पद', 'नाग'],
    yoginis: 'मंगला पिंगला धान्या भ्रामरी भद्रिका उल्का सिद्धा संकटा'.split(' '),
    ayan: {lahiri: 'लाहिड़ी', raman: 'रमण', krishnamurti: 'कृष्णमूर्ति (KP)'},
    lunarMonths: 'चैत्र वैशाख ज्येष्ठ आषाढ़ श्रावण भाद्रपद आश्विन कार्तिक मार्गशीर्ष पौष माघ फाल्गुन'.split(' '),
    nakshatras: ['अश्विनी', 'भरणी', 'कृत्तिका', 'रोहिणी', 'मृगशिरा', 'आर्द्रा', 'पुनर्वसु', 'पुष्य', 'आश्लेषा', 'मघा', 'पूर्वाफाल्गुनी', 'उत्तराफाल्गुनी', 'हस्त', 'चित्रा', 'स्वाती', 'विशाखा', 'अनुराधा', 'ज्येष्ठा', 'मूल', 'पूर्वाषाढ़ा', 'उत्तराषाढ़ा', 'श्रवण', 'धनिष्ठा', 'शतभिषा', 'पूर्वाभाद्रपद', 'उत्तराभाद्रपद', 'रेवती'],
  },
};
export const names = () => N[lang];
export const nakName = (i, nakshatras) => N[lang].nakshatras ? N[lang].nakshatras[i] : nakshatras[i].name;

// Devanagari syllables (नामाक्षर) shown in Latin letters for English.
const V = {'अ':'a','आ':'ā','इ':'i','ई':'ī','उ':'u','ऊ':'ū','ऋ':'ṛ','ए':'e','ऐ':'ai','ओ':'o','औ':'au'};
const M = {'ा':'ā','ि':'i','ी':'ī','ु':'u','ू':'ū','ृ':'ṛ','े':'e','ै':'ai','ो':'o','ौ':'au','ं':'ṃ','ः':'ḥ','ँ':'m̐'};
const C = {'क':'k','ख':'kh','ग':'g','घ':'gh','ङ':'ṅ','च':'c','छ':'ch','ज':'j','झ':'jh','ञ':'ñ','ट':'ṭ','ठ':'ṭh','ड':'ḍ','ढ':'ḍh','ण':'ṇ','त':'t','थ':'th','द':'d','ध':'dh','न':'n','प':'p','फ':'ph','ब':'b','भ':'bh','म':'m','य':'y','र':'r','ल':'l','व':'v','श':'ś','ष':'ṣ','स':'s','ह':'h'};
export function iast(text) {
  let out = '';
  const chars = [...String(text)];
  for (let i = 0; i < chars.length; i++) {
    const ch = chars[i], next = chars[i + 1];
    if (V[ch]) out += V[ch];
    else if (C[ch]) { out += C[ch]; if (next === '्') i++; else if (!M[next] || next === 'ं' || next === 'ः' || next === 'ँ') out += 'a'; }
    else if (M[ch]) out += M[ch];
    else if (ch !== '़') out += ch;
  }
  return out;
}
export const syllable = s => lang === 'en' ? iast(s) : s;

// Static page text: each Nepali string maps to [English, Hindi].
const original = new WeakMap(), originalAttr = new WeakMap();
const ATTRS = ['placeholder', 'aria-label', 'alt', 'title'];
export function translateDOM(root = document.body) {
  const pick = text => {
    const key = text.trim(); if (!key) return text;
    const t = DICT[key]; if (!t || lang === 'ne') return text;
    const value = lang === 'en' ? t[0] : (t[1] ?? t[0]);
    return text.replace(key, value);
  };
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  for (let node; (node = walker.nextNode());) {
    if (node.parentElement?.closest('script,style,[data-no-i18n]')) continue;
    if (!original.has(node)) { if (!/[ऀ-ॿ]/.test(node.nodeValue)) continue; original.set(node, node.nodeValue); }
    node.nodeValue = pick(original.get(node));
  }
  for (const el of root.querySelectorAll('[placeholder],[aria-label],[alt],[title]')) {
    let saved = originalAttr.get(el);
    if (!saved) { saved = {}; for (const a of ATTRS) if (el.hasAttribute(a)) saved[a] = el.getAttribute(a); originalAttr.set(el, saved); }
    for (const [a, v] of Object.entries(saved)) el.setAttribute(a, pick(v));
  }
  document.documentElement.lang = lang;
  if (DICT.__title) document.title = lang === 'ne' ? DICT.__title[2] : lang === 'en' ? DICT.__title[0] : DICT.__title[1];
}
export function setLang(next) {
  if (!LANGS.includes(next) || next === lang) return;
  lang = next;
  try { localStorage.setItem(KEY, next); } catch (_) {}
  translateDOM();
  window.dispatchEvent(new Event('langchange'));
}
