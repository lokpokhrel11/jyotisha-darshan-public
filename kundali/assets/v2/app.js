// SPDX-License-Identifier: AGPL-3.0-or-later
import {runningIndex, splitYears, todayLocal} from './milan-calc.js';
import {dateKeys} from './date-keys.js';
import {inspector} from './chart-inspector.js';
import './tabs.js';
import './results-sections.js';
import './services-view.js';
import NepaliDate from './vendor/nepali-date.mjs';
import {findBirthplaces} from './birthplace.js';
import {initTimePickers, initIshtaPicker} from './timepick.js';
import {L, lang, num, names, names as nameLists, nakName, syllable, translateDOM, setLang} from './i18n.js';
const byId = id => document.getElementById(id);
const form = byId('chartForm');
const generate = byId('generate');
const sampleButton = byId('sample');
const importField = byId('import');
const calculationStatus = byId('calculationStatus');
const calculationError = byId('error');
// Name lists are refilled in place when the language changes, so every holder keeps a live reference.
const signs = [...names().signs];
const rulers = [2,5,3,1,0,3,5,2,4,6,6,4];
const planets = [...names().planets];
const planetShort = [...names().short];
const ids = ['asc','sun','moon','mars','mercury','jupiter','venus','saturn','rahu'];
const nakshatraData = window.JyotishaNakshatra.data;
const nakshatras = nakshatraData.map((n,i)=>({...n,name:nakName(i,nakshatraData),syll:n.syll.map(syllable)}));
const unit = 3600000, cycle = 360 * unit, signSize = 30 * unit, padaSize = cycle / 108;
const nep = num;
const ascii = value => String(value ?? '').trim().replace(/[०-९]/g, digit => '०१२३४५६७८९'.indexOf(digit)).replaceAll('−','-');
const mod = (n, d) => (n % d + d) % d;
const ayanNames = {...names().ayan};
const APP_VERSION = '2027.01.01-p30';
// Date ranges (P0.5). Supported: what the engine accepts. Sample-tested: where 240 random births were checked
// against an independent calculation (a sample, not every date). Outside the sample range a caution is shown.
const TESTED_FROM = 1900, TESTED_TO = 2080;
const rangeCaution = ad => {
  const y = Number(String(ad).slice(0,4));
  if (!(y < TESTED_FROM || y > TESTED_TO)) return null;
  return L('सावधानी: यो मिति परीक्षण गरिएको दायरा (ई.सं. १९००–२०८०) बाहिर छ। गणना हुन्छ, तर यस मितिका नतिजा स्वतन्त्र रूपमा जाँचिएका छैनन्।',
    'Caution: this date is outside the tested range (AD 1900–2080). It is calculated, but results for it have not been independently checked.',
    'सावधानी: यह तिथि परीक्षित दायरा (ई. 1900–2080) से बाहर है। गणना होती है, पर इस तिथि के नतीजों की स्वतंत्र जाँच नहीं हुई है।');
};
let current = null;
let chartSession = 0; // a new number for every chart made or opened; a language change keeps it
let patrika = null; // values the janmapatrikā PDF reuses, refreshed by every display()
let reopening = null;
let ephemeris;

for (const [index, id] of ids.entries()) {
  const label = document.createElement('label');
  label.textContent = index === 0 ? L('लग्न','Lagna','लग्न') : planets[index - 1];
  label.dataset.planet = index;
  const input = document.createElement('input');
  Object.assign(input, {name:id, placeholder:nep('0/12/30/0'), maxLength:24, required:true});
  label.append(input);
  byId('longitudes').append(label);
}

const locations = {
  kathmandu:['काठमाडौँ',27.7172,85.3240,'Asia/Kathmandu','Kathmandu'],
  pokhara:['पोखरा',28.2096,83.9856,'Asia/Kathmandu','Pokhara'],
  biratnagar:['विराटनगर',26.4525,87.2718,'Asia/Kathmandu','Biratnagar'],
  birgunj:['वीरगञ्ज',27.0000,84.8667,'Asia/Kathmandu','Birgunj'],
  nepalgunj:['नेपालगञ्ज',28.0500,81.6167,'Asia/Kathmandu','Nepalgunj'],
  vancouver:['Vancouver',49.2827,-123.1207,'America/Vancouver']
};

const birthplaceChoice = byId('birthplaceChoice');
const birthplaceMatches = byId('birthplaceMatches');
let matches = [];

function clearBirthplaceChoice() {
  matches = [];
  birthplaceMatches.replaceChildren();
  birthplaceChoice.hidden = true;
}

form.elements.place.addEventListener('input', () => {
  clearBirthplaceChoice();
  for (const name of ['lat','lon','zone','offset','preset']) form.elements[name].value = '';
});

async function resolveBirthplace(record, isCurrent) {
  if (record.lat && record.lon && (record.zone || record.offset)) return null;
  if (birthplaceMatches.value !== '' && matches.length) return matches[Number(birthplaceMatches.value)];
  const found = await findBirthplaces(record.place);
  if (!isCurrent()) return null;
  matches = found;
  if (matches.length === 1 && !matches.approximate) return matches[0];
  if (!matches.length) {
    throw Error(L('जन्मस्थान सूचीमा भेटिएन। गाउँ वा सहरको अर्को हिज्जे प्रयोग गर्नुहोस्। आवश्यक भए जिल्ला वा देश पनि थप्नुहोस्।','Place not found. Try another spelling, add the district or country, or use a nearby town.','जन्मस्थान सूची में नहीं मिला। दूसरी वर्तनी आज़माएँ, ज़िला या देश जोड़ें, या पास का शहर लिखें।'));
  }
  birthplaceMatches.replaceChildren(new Option(L('स्थान छान्नुहोस्','Choose a match','स्थान चुनें'), ''));
  matches.forEach((place, index) => {
    birthplaceMatches.add(new Option(place.choice, index));
  });
  birthplaceChoice.hidden = false;
  birthplaceMatches.focus();
  if (matches.nearest) throw Error(L('यो गाउँ सूचीमा भेटिएन। माथिको सूचीबाट आफ्नो वा नजिकको पालिका वा सहर छानेर फेरि कुण्डली बनाउनुहोस्।','This village is not in the list. Select its municipality, or the nearest town, in the list above and make the chart again.','यह गाँव सूची में नहीं मिला। ऊपर की सूची से अपनी या पास की पालिका या शहर चुनकर फिर कुंडली बनाएँ।'));
  if (matches.approximate) throw Error(L('मिल्दोजुल्दो ठाउँ भेटियो। माथिको सूचीबाट आफ्नो जन्मस्थान छानेर फेरि कुण्डली बनाउनुहोस्।','Similar places were found. Select your birthplace in the list above and make the chart again.','मिलते-जुलते स्थान मिले। ऊपर की सूची से अपना जन्मस्थान चुनकर फिर कुंडली बनाएँ।'));
  throw Error(L('यो नामका धेरै ठाउँ भेटिए। माथिको सूचीबाट जन्मस्थान छानेर फेरि कुण्डली बनाउनुहोस्।','Several places have this name. Select the birthplace in the list above and make the chart again.','इस नाम के कई स्थान मिले। ऊपर की सूची से जन्मस्थान चुनकर फिर कुंडली बनाएँ।'));
}

// Practice charts. kind 'positions': the house-counting sample, whose planetary positions are invented.
// kind 'birth': a practice case or lesson example, an invented birth with calculated positions.
// The kind travels with the chart's own record, so the screen, prints, PDFs and saved files all say the same.
let practiceKind = '', practiceName = '';
const practiceText = kind => kind === 'positions'
  ? L('अभ्यास मात्र · काल्पनिक ग्रहस्थिति', 'Practice only · invented planetary positions', 'केवल अभ्यास · काल्पनिक ग्रह स्थिति')
  : kind === 'birth' ? L('अभ्यास मात्र · काल्पनिक जन्म विवरण', 'Practice only · invented birth details', 'केवल अभ्यास · काल्पनिक जन्म विवरण') : '';
// Files saved from the sample before it was labelled are recognised by its source line.
const SAMPLE_SOURCES = ['काल्पनिक ग्रहस्पष्ट · भाव गणना अभ्यास', 'Invented longitudes · house counting practice', 'काल्पनिक भोगांश · भाव गणना अभ्यास'];
const kindOf = inputs => ['positions','birth'].includes(inputs?.practice) ? inputs.practice : SAMPLE_SOURCES.includes(inputs?.source) && inputs.mode === 'manual' ? 'positions' : '';
function setPractice(kind, name='') {
  practiceKind = kind; practiceName = name;
  for (const b of document.querySelectorAll('[data-own-chart]')) b.hidden = !kind;
}
function renderPracticeNote() {
  const box = byId('practiceNote'); if (!box) return;
  const kind = kindOf(current?.inputs);
  box.hidden = !kind; box.replaceChildren(); if (!kind) return;
  const strong = document.createElement('strong'); strong.textContent = practiceText(kind);
  const how = document.createElement('span');
  how.textContent = kind === 'positions'
    ? L('ग्रहका अंश अभ्यासका लागि राखिएका हुन्; यो मितिको वास्तविक आकाश होइन। भाव, नवांश र दशा त्यही अंशबाट गनिएका हुन्।', 'The planets\' positions were made up for the exercise and are not the real sky of this date. The houses, navāṃśa and daśā are worked out from them.', 'ग्रहों के अंश अभ्यास के लिए रखे गए हैं; यह इस तिथि का वास्तविक आकाश नहीं है। भाव, नवांश और दशा इन्हीं अंशों से निकाले गए हैं।')
    : L('जन्म विवरण काल्पनिक हो; ग्रहस्थिति त्यसैबाट गणना गरिएको हो।', 'The birth is invented; the positions are calculated from it.', 'जन्म विवरण काल्पनिक है; ग्रह स्थिति उसी से गणना की गई है।');
  const own = document.createElement('button'); own.type = 'button'; own.className = 'feature-btn'; own.textContent = L('आफ्नो कुण्डली बनाउनुहोस्', 'Start my own chart', 'अपनी कुंडली बनाएँ');
  own.addEventListener('click', startOwnChart);
  box.append(strong, how, own);
}
// Leaves practice: every sample value goes, and the form is back at the automatic calculation.
function startOwnChart() {
  if (generate.disabled) return;
  setPractice(''); reopening = null;
  clearBirthplaceChoice();
  resetForm();
  form.elements.calendar.value = lang === 'ne' ? 'bs' : 'ad';
  syncMode(); invalidate();
  window.dispatchEvent(new Event('practiceended'));
  const first = form.elements[lang === 'ne' ? 'bsDate' : 'date'];
  first.focus({preventScroll:true}); form.scrollIntoView({block:'start'});
}

// The invented positions are what makes the sample a practice chart. Once every one of them has been typed over,
// or the chart is calculated automatically, it is the person's own chart and must not be called invented.
// While even one sample position is left, it stays a practice chart.
const SAMPLE_POSITIONS = {asc:'120',sun:'210',moon:'3/15/0',mars:'90',mercury:'120',jupiter:'240',venus:'210',saturn:'270',rahu:'359'};
function settlePractice() {
  if (practiceKind !== 'positions') return;
  const e = form.elements;
  if (e.mode.value !== 'auto' && Object.entries(SAMPLE_POSITIONS).some(([k, v]) => ascii(e[k].value).trim() === v)) return;
  if (SAMPLE_SOURCES.includes(e.source.value)) e.source.value = '';
  if (practiceName && e.name.value === practiceName) e.name.value = '';
  setPractice(''); window.dispatchEvent(new Event('practiceended'));
}

// A reset skips a disabled option, so "automatic sunrise" (disabled in manual mode) is enabled first.
// Without this the next chart lost its sunrise and iṣṭakāla without saying so.
let riseSetAside = false;
function resetForm() {
  form.elements.riseMode.querySelector('[value="auto"]').disabled = false;
  riseSetAside = false;
  form.reset();
}
function syncMode() {
  const auto = form.elements.mode.value === 'auto';
  const bs = form.elements.calendar.value === 'bs';
  byId('bsField').hidden = !bs;
  byId('adField').hidden = bs;
  form.elements.bsDate.disabled = !bs;
  form.elements.bsDate.required = bs;
  form.elements.date.disabled = bs;
  byId('manual').hidden = auto;
  byId('auto').hidden = !auto;
  for (const element of byId('manual').querySelectorAll('input')) element.disabled = auto;
  for (const element of byId('auto').querySelectorAll('input,select')) element.disabled = !auto;
  form.elements.riseMode.querySelector('[value="auto"]').disabled = !auto;
  if (!auto && form.elements.riseMode.value === 'auto') { form.elements.riseMode.value = ''; riseSetAside = true; }
  else if (auto && riseSetAside) { if (!form.elements.riseMode.value) form.elements.riseMode.value = 'auto'; riseSetAside = false; }
  byId('riseLongitude').hidden = form.elements.riseMode.value !== 'ktm';
  const manualRise = ['ktm','local'].includes(form.elements.riseMode.value);
  for (const key of ['rise','priorRise']) form.elements[key].closest('label').hidden = !manualRise;
  const ishta = form.elements.timeMode.value === 'ishta';
  byId('clockField').hidden = ishta;
  byId('ishtaField').hidden = !ishta;
  for (const s of byId('clockField').querySelectorAll('.tp-h,.tp-p')) s.required = !ishta;
  for (const s of byId('ishtaField').querySelectorAll('.tp-ig')) s.required = ishta;
  // Every programmatic change of the form ends here, so the summary and the date preview follow it too.
  window.dispatchEvent(new Event('formsync'));
}
for (const name of ['mode','riseMode','calendar','timeMode']) form.elements[name].addEventListener('change', syncMode);
form.elements.preset.addEventListener('change',()=>{
  const place = locations[form.elements.preset.value];
  if (!place) return;
  clearBirthplaceChoice();
  for (const [key,value] of Object.entries({place:lang==='ne'?place[0]:place[4]||place[0],lat:place[1],lon:place[2],zone:place[3],offset:''})) form.elements[key].value=value;
  invalidate();
});
// Outside Nepal the Gregorian (AD) date is the usual starting point; Nepali keeps Bikram Sambat.
if (lang !== 'ne') {
  const ad = form.elements.calendar.querySelector('[value="ad"]');
  if (ad) { ad.defaultSelected = true; form.elements.calendar.value = 'ad'; }
}
syncMode();

function angle(value, label) {
  const text = ascii(value);
  const parts = text.split('/').map(part => part.trim());
  let degree;
  if (parts.length === 1 && /^\d+(?:\.\d+)?$/.test(text)) {
    degree = Number(text);
  } else if ((parts.length === 3 || parts.length === 4) && parts.every((part,i) => (i === 3 ? /^\d+(?:\.\d+)?$/ : /^\d+$/).test(part))) {
    const [sign, d, m, s = 0] = parts.map(Number);
    if (sign < 12 && d < 30 && m < 60 && s < 60) degree = sign * 30 + d + m/60 + s/3600;
  }
  if (!(degree >= 0 && degree < 360)) throw Error(L(label + ' को स्पष्ट ०° देखि ३६०° भन्दा कम राख्नुहोस्।', label + ': enter a longitude from 0° up to (not including) 360°.', label + ' का भोगांश 0° से 360° से कम रखें।'));
  return Math.min(cycle - 1, Math.round(degree * unit));
}

function clock(value, label) {
  const match = /^(\d{2}):(\d{2})(?::(\d{2}))?$/.exec(ascii(value));
  if (!match) throw Error(L(label + ': घण्टा, मिनेट र पूर्वाह्न/अपराह्न पूरा छान्नुहोस्।', label + ': choose the hour, minute and AM/PM.', label + ': घंटा, मिनट और पूर्वाह्न/अपराह्न पूरा चुनें।'));
  const [h,m,s=0] = match.slice(1).map(part => part === undefined ? undefined : Number(part));
  if (h >= 24 || m >= 60 || s >= 60) throw Error(L(label + ' को समय मिलाउनुहोस्।', label + ': check the time.', label + ' का समय ठीक करें।'));
  return h*3600 + m*60 + s;
}

function dateValue(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) throw Error(L('जन्ममिति ई.सं. मा राख्नुहोस्।','Enter the birth date in AD (YYYY-MM-DD).','जन्मतिथि ईस्वी में लिखें।'));
  const date = new Date(value + 'T00:00:00Z');
  if (!Number.isFinite(+date) || date.toISOString().slice(0,10) !== value || value.startsWith('0000')) throw Error(L('जन्ममिति मिलाउनुहोस्।','Check the birth date.','जन्मतिथि ठीक करें।'));
  return +date;
}

const dayMs = 86400000;
const isoDate = date => date.toISOString().slice(0,10);
const joinDate = parts => parts.map((n,i)=>String(n).padStart(i===0?4:2,'0')).join('-');

function calendars(record) {
  if ((record.calendar || 'ad') === 'bs') {
    const match = /^(\d{4})[-/](\d{1,2})[-/](\d{1,2})$/.exec(ascii(record.bsDate));
    if (!match) throw Error(L('वि.सं. मिति वर्ष/महिना/गते ढाँचामा लेख्नुहोस्।','Write the BS date as year/month/day.','वि.सं. तिथि वर्ष/माह/दिन रूप में लिखें।'));
    const [year,month,day] = match.slice(1).map(Number);
    if (year<2000 || year>2090) throw Error(L('वि.सं. मिति २०००–२०९० तालिकाभित्र राख्नुहोस्।','BS dates must be within the 2000–2090 table.','वि.सं. तिथि 2000–2090 तालिका के भीतर रखें।'));
    if (month<1 || month>12 || day<1 || day>32) throw Error(L('वि.सं. महिना १–१२ र गते १–३२ भित्र हुनुपर्छ।','A BS month is 1–12 and a day 1–32.','वि.सं. माह 1–12 और दिन 1–32 के भीतर होना चाहिए।'));
    let bs;
    try { bs = new NepaliDate(year,month-1,day); }
    catch (_) { throw Error(L('वि.सं. मिति रूपान्तरण तालिकाको सीमाभन्दा बाहिर छ।','This BS date is outside the conversion table.','यह वि.सं. तिथि रूपांतरण तालिका की सीमा से बाहर है।')); }
    if (bs.getYear()!==year || bs.getMonth()!==month-1 || bs.getDate()!==day) throw Error(L('यस वि.सं. महिनामा त्यो गते छैन।','That BS month does not have this day.','इस वि.सं. माह में यह दिन नहीं है।'));
    const d=bs.toJsDate();
    const ad=joinDate([d.getFullYear(),d.getMonth()+1,d.getDate()]);
    return {ad,bs:joinDate([year,month,day]),day:dateValue(ad)};
  }
  const day=dateValue(record.date);
  const d=new Date(day);
  let bs=null;
  try {
    const local=new Date(d.getUTCFullYear(),d.getUTCMonth(),d.getUTCDate(),12);
    const p=new NepaliDate(local);
    bs=joinDate([p.getYear(),p.getMonth()+1,p.getDate()]);
  } catch (_) { /* Gregorian chart can be outside the included BS table. */ }
  return {ad:record.date,bs,day};
}

function timeZone(record) {
  const name = ascii(record.zone);
  const shift = ascii(record.offset) ? offsetSeconds(record.offset)*1000 : null;
  if (!name && shift!==null) {
    const utc=wall=>wall-shift;
    return {name:ascii(record.offset),local:utc=>utc+shift,utc,birthUtc:utc,dayStart:utc};
  }
  if (!name) throw Error(L('जन्मस्थान छान्नुहोस् वा समयक्षेत्र/UTC फरक लेख्नुहोस्।','Choose a birthplace or enter a time zone or UTC offset.','जन्मस्थान चुनें या समय क्षेत्र/UTC अंतर लिखें।'));
  let formatter;
  try { formatter = new Intl.DateTimeFormat('en-CA',{timeZone:name,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'}); }
  catch (_) { throw Error(L('समयक्षेत्र मिलाउनुहोस्। उदाहरण Asia/Kathmandu।','Check the time zone, e.g. Asia/Kolkata.','समय क्षेत्र ठीक करें, जैसे Asia/Kolkata।')); }
  const local = utc=>{
    const p=Object.fromEntries(formatter.formatToParts(new Date(utc)).filter(x=>x.type!=='literal').map(x=>[x.type,x.value]));
    return Date.parse(p.year.padStart(4,'0')+'-'+p.month+'-'+p.day+'T'+p.hour+':'+p.minute+':'+p.second+'Z');
  };
  const utc=wall=>{
    const offsets=new Set([-2,-1,0,1,2].map(n=>{const instant=wall+n*dayMs;return local(instant)-instant;}));
    const matches=[...offsets].map(offset=>wall-offset).filter(candidate=>local(candidate)===wall);
    if (!matches.length) throw Error(L('त्यस ठाउँमा यो समय घडीमा कहिल्यै आएन: घडी अगाडि सारिएको थियो। जन्म समय फेरि जाँच्नुहोस्।','This clock time never happened there: the clocks were moved forward past it. Check the birth time.','उस स्थान पर यह समय घड़ी में कभी आया ही नहीं: घड़ी आगे बढ़ाई गई थी। जन्म समय फिर जाँचें।'));
    if (matches.length>1) {
      const [first,second]=matches.sort((a,b)=>a-b).map(at=>signedOffset((wall-at)/1000));
      throw Object.assign(Error(L('घडी पछाडि सारिएकाले त्यस दिन यो समय दुई पटक आयो। "थप विकल्प" को UTC फरकमा पहिलो पटक भए '+first+', दोस्रो पटक भए '+second+' राख्नुहोस्।','This clock time came twice that day, because the clocks were moved back. In "More settings", enter the UTC offset '+first+' for the first time or '+second+' for the second.','घड़ी पीछे किए जाने से उस दिन यह समय दो बार आया। "अधिक विकल्प" के UTC अंतर में पहली बार के लिए '+first+', दूसरी बार के लिए '+second+' लिखें।')),{needsOffset:true});
    }
    return matches[0];
  };
  // The first moment of a civil day. Midnight itself can be missing or come twice (Nepal, 1 January 1986, went from
  // 00:00 to 00:15), so the search moves on in five-minute steps and takes the earlier of two.
  const dayStart=day=>{
    for (let wall=day;wall<=day+3*3600000;wall+=300000) {
      const at=[-2,-1,0,1,2].map(n=>{const instant=wall+n*dayMs;return wall-(local(instant)-instant);}).filter(candidate=>local(candidate)===wall);
      if (at.length) return Math.min(...at);
    }
    throw Error('day');
  };
  return {name,local,utc,dayStart,birthUtc:wall=>{
    if (shift===null) return utc(wall);
    const instant=wall-shift;
    if (local(instant)!==wall) throw Error(L('दिएको UTC फरक यस समयक्षेत्रमा जन्मक्षणसँग मिलेन। गलत फरक सच्याउनुहोस् वा समयक्षेत्र हटाउनुहोस्।','The UTC offset given does not fit this time zone at the moment of birth. Correct it or clear the time zone.','दिया गया UTC अंतर इस समय क्षेत्र में जन्म क्षण से मेल नहीं खाता। अंतर सुधारें या समय क्षेत्र हटाएँ।'));
    return instant;
  }};
}

// The birth as a true moment, with the birthplace's own clock for reading any later moment as a date there.
// Daśā ends are counted from the true moment. Counting from the clock time as if it were UTC put them out by the
// place's UTC offset (5 h 45 min for Nepal), and missed any later change of the clocks there.
// A chart entered without a time zone has no true moment: its clock is read against this device's clock instead.
function birthClock(record, dates, metadata) {
  const wall = dates.day + clock(record.time, L('जन्म','Birth','जन्म'))*1000;
  if (ascii(record.zone) || ascii(record.offset)) {
    try {
      const tz = timeZone(record);
      return {utc: metadata?.utc ? Date.parse(metadata.utc) : tz.birthUtc(wall), local: tz.local, toUtc: tz.dayStart};
    } catch (_) { /* an unusable zone in a hand-entered chart: fall through */ }
  }
  const shift = new Date().getTimezoneOffset()*60000;
  return {utc: wall+shift, local: utc => utc-shift, toUtc: at => at+shift};
}

function signedOffset(seconds) {
  const s=Math.abs(seconds);
  return (seconds<0?'−':'+')+[Math.floor(s/3600),Math.floor(s/60)%60,...(s%60?[s%60]:[])].map(n=>String(n).padStart(2,'0')).join(':');
}

function numeric(value, min, max, label) {
  const text = ascii(value);
  const n = Number(text);
  if (!text || !Number.isFinite(n) || n < min || n > max) throw Error(L(label + ' को मान मिलाउनुहोस्।', label + ': check the value.', label + ' का मान ठीक करें।'));
  return n;
}

function offsetSeconds(value) {
  const match = /^([+-])(\d\d):(\d\d)(?::(\d\d))?$/.exec(ascii(value));
  if (!match) throw Error(L('UTC फरक +HH:MM वा −HH:MM ढाँचामा लेख्नुहोस्।','Write the UTC offset as +HH:MM or −HH:MM.','UTC अंतर +HH:MM या −HH:MM रूप में लिखें।'));
  const time = clock(match[2]+':'+match[3]+':'+(match[4] ?? '00'), L('UTC फरक','UTC offset','UTC अंतर'));
  if (time > 14 * 3600) throw Error(L('UTC फरक ±१४ घण्टाभित्र राख्नुहोस्।','The UTC offset must be within ±14 hours.','UTC अंतर ±14 घंटे के भीतर रखें।'));
  return match[1] === '-' ? -time : time;
}

function formatClock(seconds) {
  return nep([Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60].map(n => String(n).padStart(2,'0')).join(':'));
}

function sunriseAudit(values, birth) {
  if (!values.riseMode) return null;
  const shifted = values.riseMode === 'ktm';
  const offset = shifted ? Math.round((numeric(values.riseLon,-180,180,L('सूर्योदयको देशान्तर','Sunrise longitude','सूर्योदय का देशांतर')) - (85 + 19/60))*240) : 0;
  const local = clock(values.rise, L('जन्मदिनको सूर्योदय','Sunrise on the birth day','जन्म दिन का सूर्योदय')) - offset;
  if (local < 0 || local >= 86400) throw Error(L('देशान्तर संशोधनले मिति बदल्यो। जन्मस्थानको वास्तविक स्थानीय सूर्योदय राख्नुहोस्।','The longitude correction moved the date. Enter the actual local sunrise at the birthplace.','देशांतर संशोधन से तिथि बदल गई। जन्मस्थान का वास्तविक स्थानीय सूर्योदय लिखें।'));
  const previous = birth < local;
  const reference = previous ? clock(values.priorRise,L('अघिल्लो दिनको सूर्योदय','Sunrise on the previous day','पिछले दिन का सूर्योदय'))-offset : local;
  const elapsed = birth + (previous ? 86400 : 0) - reference;
  if (reference < 0 || reference >= 86400 || elapsed < 0 || elapsed >= 86400) throw Error(L('सूर्योदय र जन्म समयको क्रम जाँच्नुहोस्।','Check the order of sunrise and birth time.','सूर्योदय और जन्म समय का क्रम जाँचें।'));
  return {local,reference,elapsed,previous,shifted,offset};
}

function duration(seconds) {
  const half = Math.round(seconds * 5);
  return nep(Math.floor(half/7200)) + L(' घडी ',' ghaṭī ',' घड़ी ') + nep(Math.floor(half%7200/120)) + L(' पला ',' pala ',' पल ') + nep(half%120/2) + L(' विपला',' vipala',' विपल');
}

const jdUnix = 2440587.5;
const fromJulian = jd => Math.round((jd-jdUnix)*86400)*1000;

function sunriseForDay(swe, day, timezone, latitude, longitude) {
  let start;
  try { start=timezone.dayStart(day); }
  catch (_) { return null; }
  let jd;
  try {
    jd=swe.swe_rise_trans(jdUnix+start/dayMs,swe.SE_SUN,null,swe.SEFLG_MOSEPH,
      swe.SE_CALC_RISE|swe.SE_BIT_HINDU_RISING,[longitude,latitude,0],0,15);
  } catch (_) { return null; }
  const utc=fromJulian(jd);
  const wall=timezone.local(utc);
  if (!Number.isFinite(wall) || wall<day || wall>=day+dayMs) return null;
  return {utc,seconds:(wall-day)/1000};
}

function automaticSunrise(swe, day, timezone, latitude, longitude, utc) {
  const today=sunriseForDay(swe,day,timezone,latitude,longitude);
  if (!today) return null;
  const previous=utc<today.utc;
  const reference=previous?sunriseForDay(swe,day-dayMs,timezone,latitude,longitude):today;
  if (!reference) return null;
  return {local:today.seconds,reference:reference.seconds,elapsed:(utc-reference.utc)/1000,previous,automatic:true,...daylight(swe,reference.utc,timezone,latitude,longitude)};
}
// Sunset after the sunrise the iṣṭakāla counts from, and the next sunrise: dinamāna and rātrimāna in seconds.
// Same rule as the sunrise (centre of the disc, no refraction, sea level). Nothing is returned where the Sun does not set.
function daylight(swe,riseUtc,timezone,latitude,longitude) {
  const next=(from,event)=>fromJulian(swe.swe_rise_trans(jdUnix+from/dayMs,swe.SE_SUN,null,swe.SEFLG_MOSEPH,event|swe.SE_BIT_HINDU_RISING,[longitude,latitude,0],0,15));
  try {
    const set=next(riseUtc+60000,swe.SE_CALC_SET), again=next(set+60000,swe.SE_CALC_RISE);
    if (!(set-riseUtc<dayMs&&again-set<dayMs)) return {};
    return {set:Math.round(mod(timezone.local(set),dayMs)/1000),dayLength:(set-riseUtc)/1000,nightLength:(again-set)/1000};
  } catch (_) { return {}; }
}

function automaticNakshatra(swe,jd,flags,moon,timezone) {
  const width=360/27, start=Math.floor(moon/(width*unit))*width;
  const lonAt=at=>swe.swe_calc_ut(at,swe.SE_MOON,flags)[0];
  // Relative longitude stays unwrapped around the birth nakshatra's start.
  const distance=at=>mod(lonAt(at)-start+180,360)-180;
  function crossing(target) {
    let low=jd-2, high=jd+2;
    if (!(distance(low)<=target && distance(high)>=target)) throw Error(L('नक्षत्रको सुरु वा समाप्ति समय फेला परेन।','Could not find when the nakṣatra begins or ends.','नक्षत्र का आरंभ या समाप्ति समय नहीं मिला।'));
    for (let i=0;i<30;i++) {
      const middle=(low+high)/2;
      if (distance(middle)<target) low=middle; else high=middle;
    }
    return (low+high)/2;
  }
  const entry=crossing(0),exit=crossing(width);
  return {elapsed:Math.max(0,(jd-entry)*86400),total:(exit-entry)*86400,start:timezone.local(fromJulian(entry)),end:timezone.local(fromJulian(exit)),source:'auto'};
}

// Amānta lunar month: from the new moon before birth to the next. The month takes its name from the
// sign the Sun is in at the opening new moon (Sun in Mīna → Caitra). No saṅkrānti in between → adhika.
function lunarMonth(swe,jd,flags) {
  const at=t=>{const s=swe.swe_calc_ut(t,swe.SE_SUN,flags),m=swe.swe_calc_ut(t,swe.SE_MOON,flags);return {e:mod(m[0]-s[0],360),rate:m[3]-s[3],sun:s[0]};};
  const conjunction=t=>{for (let i=0;i<10;i++){const x=at(t);const f=x.e>180?x.e-360:x.e;t-=f/x.rate;if (Math.abs(f)<1e-7) break;}return t;};
  const e0=at(jd).e;
  let prev=conjunction(jd-e0/12.19), next=conjunction(jd+(360-e0)/12.19);
  if (prev>jd) { next=prev; prev=conjunction(prev-29.53); }
  if (next<=jd) { prev=next; next=conjunction(next+29.53); }
  const signAt=t=>Math.floor(at(t).sun/30)%12, sp=signAt(prev), sn=signAt(next);
  // Neighbouring months, for the true (nija) month around an added one: before opened in the same sign as this month,
  // or the month after this one has no saṅkrānti.
  const before=signAt(conjunction(prev-29.53)), after=signAt(conjunction(next+29.53));
  return {month:(sp+1)%12,adhika:sp===sn,kshaya:mod(sn-sp,12)===2,newMoon:fromJulian(prev),nextNewMoon:fromJulian(next),
    nija:sp!==sn&&before===sp,nextMonth:(sn+1)%12,nextAdhika:after===sn};
}
// Indian national (Śaka) civil calendar: 1 Caitra = 22 March, or 21 March in a Gregorian leap year.
function nationalDate(ad) {
  const [y,m,d]=ad.split('-').map(Number), t=Date.UTC(y,m-1,d);
  const leap=n=>n%4===0&&(n%100!==0||n%400===0);
  let year=y, start=Date.UTC(year,2,leap(year)?21:22);
  if (t<start) { year-=1; start=Date.UTC(year,2,leap(year)?21:22); }
  let day=Math.round((t-start)/dayMs), month=0;
  const lengths=[leap(year)?31:30,31,31,31,31,31,30,30,30,30,30,30];
  while (day>=lengths[month]) { day-=lengths[month]; month+=1; }
  return {year:year-78,month,day:day+1};
}
// KP chain for a sidereal longitude: sign lord, star lord, sub-lord, sub-sub-lord (Viṃśottarī proportions).
function kpChain(deg) {
  const nakWidth=40/3, nak=Math.floor(deg/nakWidth)%27;
  let pos=deg-nak*nakWidth, start=nak%9, width=nakWidth;
  const out=[rulers[Math.floor(deg/30)%12], dashaOrder[start]];
  for (let level=0;level<2;level++) {
    let k=0;
    for (;k<8;k++) { const span=dashaYears[(start+k)%9]/120*width; if (pos<span) break; pos-=span; }
    start=(start+k)%9; width=dashaYears[start]/120*width; out.push(dashaOrder[start]);
  }
  return out;
}
function dmsText(deg) {
  const total=Math.round(mod(deg,360)*3600)%1296000, s=Math.floor(total/108000), r=total%108000;
  return signs[s]+' '+nep(Math.floor(r/3600))+'°'+nep(String(Math.floor(r/60)%60).padStart(2,'0'))+'′'+nep(String(r%60).padStart(2,'0'))+'″';
}

function ghadiInput(input,label,limit=120) {
  const m=/^(\d{1,3})\s*\/\s*(\d{1,2})(?:\s*\/\s*(\d{1,2}(?:\.5)?))?$/.exec(ascii(input));
  if (!m || +m[2]>=60 || +(m[3]||0)>=60) throw Error(L(label+' घडी/पला/विपलामा राख्नुहोस्।', label+': use ghaṭī/pala/vipala.', label+' घड़ी/पल/विपल में लिखें।'));
  const seconds=+m[1]*1440 + +m[2]*24 + +(m[3]||0)*.4;
  if (seconds>limit*1440) throw Error(L(label+' को अवधि जाँच्नुहोस्।', label+': check the length.', label+' की अवधि जाँचें।'));
  return seconds;
}

function manualNakshatra(record, dates, birth, rise) {
  const hasDurations=Boolean(ascii(record.bhayat)||ascii(record.bhavog));
  const hasEvents=Boolean(record.nakStart||record.nakEnd);
  const hasGhadi=['nakStartDay','nakEndDay','nakStartGhadi','nakEndGhadi'].some(key=>ascii(record[key]));
  if (Number(hasDurations)+Number(hasEvents)+Number(hasGhadi)>1) throw Error(L('भयात–भभोगका लागि एउटा विधि मात्र रोज्नुहोस्।','Use only one method for bhayāta and bhabhoga.','भयात–भभोग के लिए केवल एक विधि चुनें।'));
  if (hasDurations) {
    const elapsed=ghadiInput(record.bhayat,L('भयात','Bhayāta','भयात')), total=ghadiInput(record.bhavog,L('भभोग','Bhabhoga','भभोग'));
    if (!(elapsed<total)) throw Error(L('जन्मक्षणको भयात भभोगभन्दा कम हुनुपर्छ।','Bhayāta at birth must be less than bhabhoga.','जन्म क्षण का भयात भभोग से कम होना चाहिए।'));
    return {elapsed,total,source:'durations'};
  }
  if (hasGhadi) {
    if (!rise || rise.automatic) throw Error(L('सूर्य पञ्चाङ्ग घडी–पलाका लागि पात्रोको सूर्योदय राख्नुहोस्।','For almanac ghaṭī–pala, enter the almanac sunrise.','पंचांग की घड़ी–पल के लिए पंचांग का सूर्योदय लिखें।'));
    const boundary=(day,value,label)=>{
      const n=numeric(day,-2,2,label+L(' दिन',' day',' दिन'));
      if (!Number.isInteger(n)) throw Error(L(label+' दिन पूर्ण अङ्कमा राख्नुहोस्।', label+' day: use a whole number.', label+' दिन पूर्ण अंक में लिखें।'));
      return n*86400+ghadiInput(value,label,60);
    };
    const start=boundary(record.nakStartDay,record.nakStartGhadi,L('सुरु','Start','आरंभ'));
    const end=boundary(record.nakEndDay,record.nakEndGhadi,L('समाप्ति','End','समाप्ति'));
    const elapsed=rise.elapsed-start, total=end-start;
    if (!(elapsed>=0 && elapsed<total && total<=172800)) throw Error(L('नक्षत्र सीमा र इष्टकाल जाँच्नुहोस्। ठ्याक्कै समाप्तिमा जन्म नक्षत्र पात्रोबाट पुष्टि गर्नुहोस्।','Check the nakṣatra limits and iṣṭakāla. For a birth exactly at the end, confirm the nakṣatra from the almanac.','नक्षत्र सीमा और इष्टकाल जाँचें। ठीक समाप्ति पर जन्म हो तो नक्षत्र पंचांग से पुष्टि करें।'));
    return {elapsed,total,source:'ghadi'};
  }
  if (hasEvents) {
    const parse=(value,label)=>{
      const [date,time]=String(value||'').split('T');
      if (!time) throw Error(L(label+' को पूरा मिति र समय राख्नुहोस्।', label+': enter the full date and time.', label+' की पूरी तिथि और समय लिखें।'));
      return dateValue(date)+clock(time,label)*1000;
    };
    const tz=timeZone(record), start=parse(record.nakStart,L('नक्षत्र सुरु','Nakṣatra start','नक्षत्र आरंभ')), end=parse(record.nakEnd,L('नक्षत्र समाप्ति','Nakṣatra end','नक्षत्र समाप्ति'));
    const entry=tz.utc(start),exit=tz.utc(end),born=tz.birthUtc(dates.day+birth*1000);
    if (!(entry<=born && born<exit && exit-entry<=2*dayMs)) throw Error(L('नक्षत्र सुरु, जन्म र समाप्तिको क्रम जाँच्नुहोस्।','Check the order of nakṣatra start, birth and end.','नक्षत्र आरंभ, जन्म और समाप्ति का क्रम जाँचें।'));
    return {elapsed:(born-entry)/1000,total:(exit-entry)/1000,start,end,source:'times'};
  }
  return null;
}

async function autoLongitudes(values, dates, birth) {
  const year = Number(dates.ad.slice(0,4));
  if (year < 1800 || year > 2399) throw Error(L('स्वचालित गणनाका लागि १८००–२३९९ ई.सं. प्रयोग गर्नुहोस्।','Automatic calculation covers AD 1800–2399.','स्वचालित गणना के लिए 1800–2399 ई. उपयोग करें।'));
  const latitude = numeric(values.lat,-89.9,89.9,L('अक्षांश','Latitude','अक्षांश'));
  const longitude = numeric(values.lon,-180,180,L('देशान्तर','Longitude','देशांतर'));
  const timezone=timeZone(values);
  const wall=dates.day+birth*1000, utc=timezone.birthUtc(wall);
  if (!Object.hasOwn(ayanNames, values.ayan) || !['mean','true'].includes(values.node)) throw Error(L('अयनांश र राहु विकल्प दुवै छान्नुहोस्।','Choose both the ayanāṃśa and the Rāhu option.','अयनांश और राहु विकल्प दोनों चुनें।'));
  const swe = await loadEphemeris();
  const modes = {lahiri:swe.SE_SIDM_LAHIRI, raman:swe.SE_SIDM_RAMAN, krishnamurti:swe.SE_SIDM_KRISHNAMURTI};
  const codes = [swe.SE_SUN,swe.SE_MOON,swe.SE_MARS,swe.SE_MERCURY,swe.SE_JUPITER,swe.SE_VENUS,swe.SE_SATURN,values.node==='true'?swe.SE_TRUE_NODE:swe.SE_MEAN_NODE];
  const jd=jdUnix+utc/dayMs, flags=swe.SEFLG_MOSEPH|swe.SEFLG_SIDEREAL|swe.SEFLG_SPEED;
  swe.swe_set_sid_mode(modes[values.ayan],0,0);
  const toAngle = n => {
    if (!Number.isFinite(n)) throw Error(L('यस विवरणका लागि खगोलीय स्पष्ट उपलब्ध भएन।','No astronomical longitude is available for this input.','इस आगत के लिए खगोलीय भोगांश उपलब्ध नहीं।'));
    return mod(Math.round(n * unit),cycle);
  };
  const ascendant = swe.swe_houses_ex(jd,swe.SEFLG_SIDEREAL,latitude,longitude,'W').ascmc[0];
  const bodies = codes.map(code=>swe.swe_calc_ut(jd,code,flags));
  const position=[toAngle(ascendant),...bodies.map(body=>toAngle(body[0]))];
  const lunar=lunarMonth(swe,jd,flags);
  // KP: Placidus cusps and positions with the Krishnamurti ayanāṃśa, whatever ayanāṃśa the chart uses.
  let kp;
  try {
    swe.swe_set_sid_mode(swe.SE_SIDM_KRISHNAMURTI,0,0);
    const kpBodies=codes.map(code=>swe.swe_calc_ut(jd,code,flags)[0]);
    kpBodies.push(mod(kpBodies[7]+180,360));
    let cusps=null;
    try { cusps=swe.swe_houses_ex(jd,swe.SEFLG_SIDEREAL,latitude,longitude,'P').cusps.slice(1,13); } catch (_) { cusps=null; }
    kp={cusps,planets:kpBodies};
  } catch (_) { kp=null; }
  swe.swe_set_sid_mode(modes[values.ayan],0,0);
  return {values:position,utc:new Date(utc).toISOString().replace('.000',''),jd,
    timezone:timezone.name,offset:signedOffset((wall-utc)/1000), speeds:bodies.map(body=>body[3]),
    rise:values.riseMode==='auto'?automaticSunrise(swe,dates.day,timezone,latitude,longitude,utc):null,
    nakshatra:automaticNakshatra(swe,jd,flags,position[2],timezone),lunar,kp};
}

const centers = [[360,205],[185,81],[81,180],[190,360],[81,540],[185,631],[360,514],[535,631],[639,540],[530,360],[639,180],[535,81]];
// Chart styles: North Indian (houses fixed), South Indian (signs fixed, 4×4) and East Indian (signs fixed, 3×3 with split corners).
const STYLE_KEY = 'jyotisha-kundali-style';
let chartStyle = (() => { try { const s = localStorage.getItem(STYLE_KEY); if (['north','south','east'].includes(s)) return s; } catch (_) {} return 'north'; })();
const southCells = [[1,0],[2,0],[3,0],[3,1],[3,2],[3,3],[2,3],[1,3],[0,3],[0,2],[0,1],[0,0]];
const eastSpots = [[360,128,1],[167,89,0],[89,167,0],[128,360,1],[89,553,0],[167,631,0],[360,592,1],[553,631,0],[631,553,0],[592,360,1],[631,167,0],[553,89,0]];
const drawn = {};
const inspectors = Object.fromEntries(['chart','navamsa'].map(id=>[id,inspector(byId(id),redrawCharts)]));
function chartGraphic(houses, id='chart') {
  drawn[id] = houses;
  const canvas = byId(id), ctx = canvas.getContext('2d');
  const css = getComputedStyle(document.documentElement);
  const color = (name, fallback) => css.getPropertyValue(name).trim() || fallback;
  const face = lang==='en' ? 'Inter,system-ui,sans-serif' : '"Noto Sans Devanagari",Inter,system-ui,sans-serif';
  // Keep planet labels at least ~12 CSS px however small the chart is drawn.
  const shown = canvas.clientWidth || 505, grow = Math.min(1.9, Math.max(1, 12*720/shown/20));
  const planetPx = Math.round(20*grow), signPx = Math.round(24*Math.min(grow,1.6));
  const fit = n => Math.max(2, Math.floor(n/grow));
  ctx.fillStyle = color('--chart-bg','#FFFCF6');
  ctx.fillRect(0,0,720,720);
  ctx.strokeStyle = color('--chart-line','#B89A6A');
  ctx.lineWidth = 2;
  ctx.strokeRect(12,12,696,696);
  const path = points => { ctx.beginPath(); ctx.moveTo(...points[0]); for (const point of points.slice(1)) ctx.lineTo(...point); ctx.stroke(); };
  ctx.textAlign = 'center';
  const cells=[];
  // One cell: optional lagna label, sign number, then planets in rows.
  const cell = (x, y, house, perLine, width, isLagna) => {
    let top = y;
    if (isLagna && chartStyle !== 'north') {
      ctx.fillStyle = color('--chart-sign','#8E2C1F');
      ctx.font = '600 17px '+face;
      ctx.fillText(L('लग्न','Asc','लग्न'), x, top-48, width);
    }
    cells.push({x,y,width,house,h:houses.indexOf(house),per:fit(perLine)});
  };
  if (chartStyle === 'south') {
    for (const [a,b] of [[[186,12],[186,708]],[[534,12],[534,708]],[[12,186],[708,186]],[[12,534],[708,534]],[[360,12],[360,186]],[[360,534],[360,708]],[[12,360],[186,360]],[[534,360],[708,360]]]) path([a,b]);
    for (const house of houses) {
      const [c,r] = southCells[house.sign], x0 = 12+c*174, y0 = 12+r*174, isLagna = house === houses[0];
      if (isLagna) path([[x0,y0+46],[x0+46,y0]]);
      cell(x0+87, y0+(house.planets.length>5?74:84), house, 4, 160, isLagna);
    }
  } else if (chartStyle === 'east') {
    for (const [a,b] of [[[244,12],[244,708]],[[476,12],[476,708]],[[12,244],[708,244]],[[12,476],[708,476]],[[12,12],[244,244]],[[708,12],[476,244]],[[12,708],[244,476]],[[708,708],[476,476]]]) path([a,b]);
    for (const house of houses) {
      const [x,y,square] = eastSpots[house.sign];
      cell(x, y-(square?10:6)-(house.planets.length>(square?5:3)?10:0), house, square?5:3, square?210:120, house === houses[0]);
    }
  } else {
    for (const points of [[[12,12],[708,708]],[[12,708],[708,12]],[[360,12],[708,360],[360,708],[12,360],[360,12]]]) path(points);
    for (const [i,[x,y]] of centers.entries()) cell(x, y - (grow>1.3 && houses[i].planets.length>2 ? 14 : 0), houses[i], 5, 148, i === 0);
  }
  inspectors[id].draw(ctx,cells,face,planetPx,signPx,color('--chart-sign','#8E2C1F'));
  canvas.setAttribute('aria-label', chartText(houses, id));
  if (chartStyle !== 'north') {
    ctx.fillStyle = color('--chart-line','#B89A6A');
    ctx.font = '500 30px "EB Garamond","Noto Serif Devanagari",Georgia,serif';
    ctx.fillText(id === 'navamsa' ? L('नवांश','Navāṃśa','नवांश') : L('राशि','Rāśi','राशि'), 360, 372);
  }
}
const styleSelect = byId('chartStyle');
function syncStyleHint() {
  const fixed = byId('chartHintFixed'), north = byId('chartHint');
  if (north) north.hidden = chartStyle !== 'north';
  if (fixed) {
    fixed.hidden = chartStyle === 'north';
    fixed.textContent = chartStyle === 'south'
      ? L('दक्षिण भारतीय शैलीमा राशिको स्थान स्थिर हुन्छ: माथिबाट दोस्रो कोठा मेष, त्यसपछि घडीको दिशामा। अङ्कले राशि जनाउँछ। लग्न भएको कोठामा “लग्न” र कुनामा धर्का छ।','In the South Indian style the signs stay in fixed places: Aries is the second box along the top, and the signs run clockwise. Numbers mark the signs. The lagna box is marked “Asc” with a line across its corner.','दक्षिण भारतीय शैली में राशियों का स्थान स्थिर रहता है: ऊपर की पंक्ति का दूसरा कोष्ठ मेष, फिर घड़ी की दिशा में। अंक राशि बताते हैं। लग्न वाले कोष्ठ में “लग्न” और कोने पर रेखा है।')
      : L('पूर्वी भारतीय शैलीमा राशिको स्थान स्थिर हुन्छ: माथिको बीचको कोठा मेष, त्यसपछि घडीको उल्टो दिशामा। अङ्कले राशि जनाउँछ। लग्न भएको कोठामा “लग्न” लेखिएको छ।','In the East Indian style the signs stay in fixed places: Aries is the top middle box, and the signs run anticlockwise. Numbers mark the signs. The lagna box is marked “Asc”.','पूर्वी भारतीय शैली में राशियों का स्थान स्थिर रहता है: ऊपर बीच का कोष्ठ मेष, फिर घड़ी की उलटी दिशा में। अंक राशि बताते हैं। लग्न वाले कोष्ठ में “लग्न” लिखा है।');
  }
  const label = {north:L('उत्तर भारतीय','North Indian','उत्तर भारतीय'),south:L('दक्षिण भारतीय','South Indian','दक्षिण भारतीय'),east:L('पूर्वी भारतीय','East Indian','पूर्वी भारतीय')}[chartStyle];
  byId('chart')?.setAttribute('aria-label', label+' · '+L('जन्मकुण्डली। ग्रह र भावको विवरण तलका तालिकामा छ।','birth chart. Planets and houses are listed in the tables below.','जन्मकुंडली। ग्रह और भाव का विवरण नीचे की तालिकाओं में है।'));
}
if (styleSelect) {
  styleSelect.value = chartStyle;
  styleSelect.addEventListener('change', () => {
    chartStyle = styleSelect.value;
    try { localStorage.setItem(STYLE_KEY, chartStyle); } catch (_) {}
    syncStyleHint();
    redrawCharts();
  });
}
syncStyleHint();
window.addEventListener('langchange', syncStyleHint);
function chartText(houses, id) {
  const style = {north:L('उत्तर भारतीय','North Indian','उत्तर भारतीय'),south:L('दक्षिण भारतीय','South Indian','दक्षिण भारतीय'),east:L('पूर्वी भारतीय','East Indian','पूर्वी भारतीय')}[chartStyle];
  const title = (id === 'navamsa' ? L('नवांश कुण्डली','Navāṃśa chart','नवांश कुंडली') : L('लग्न कुण्डली','Lagna chart','लग्न कुंडली')) + ' (' + style + '). ';
  return title + houses.map((h,i) => L('भाव ','House ','भाव ')+nep(i+1)+' '+signs[h.sign]+': '+(h.planets.length ? h.planets.map(p=>planets[p.index]).join(', ') : L('खाली','empty','खाली'))).join('; ') + '.';
}
let resizeTimer = null;
window.addEventListener('resize', () => { clearTimeout(resizeTimer); resizeTimer = setTimeout(redrawCharts, 150); });
function redrawCharts() { if (!patrika) return;   // the form changed and the charts are put away
  for (const [id,houses] of Object.entries(drawn)) chartGraphic(houses,id); }
window.addEventListener('themechange', redrawCharts);
if (document.fonts) document.fonts.load('600 24px "Noto Sans Devanagari"').then(redrawCharts).catch(()=>{});

function addText(parent, tag, content) {
  const child = document.createElement(tag);
  child.textContent = content;
  parent.append(child);
  return child;
}

function rows(target, values) {
  target.replaceChildren();
  for (const cells of values) {
    const row = document.createElement('tr');
    for (const cell of cells) addText(row,'td',cell);
    target.append(row);
  }
}

function longitudeText(value) {
  return nep((value/unit).toFixed(6))+'°';
}
// Position within its sign as अंश°कला′विकला″, the way a पञ्चाङ्ग writes it.
function inSign(value) {
  const total=Math.round(mod(value,cycle)/1000)%(30*3600), d=Math.floor(total/3600), m=Math.floor(total/60)%60, s=total%60;
  return nep(d)+'°'+nep(String(m).padStart(2,'0'))+'′'+nep(String(s).padStart(2,'0'))+'″';
}
const signPos = value => signs[Math.floor(mod(value,cycle)/signSize)]+' '+inSign(value);

const yogas = [...names().yogas];
const movableKaranas = [...names().karanas];
const weekdays = [...names().weekdays];
const dashaOrder = [8,5,0,1,2,7,4,6,3];
const dashaYears = [7,20,6,10,7,18,16,19,17];
const sourceText = code => ({
  auto:L('चन्द्रको नक्षत्र सीमा · स्वचालित','Moon\'s nakṣatra boundaries · automatic','चंद्र की नक्षत्र सीमा · स्वचालित'),
  durations:L('पात्रोबाट प्रविष्ट भयात–भभोग','Bhayāta–bhabhoga entered from an almanac','पंचांग से प्रविष्ट भयात–भभोग'),
  ghadi:L('सूर्य पञ्चाङ्ग घडी–पला · प्रत्येक दिन ६० घडी','Almanac ghaṭī–pala · 60 ghaṭī a day','पंचांग घड़ी–पल · प्रतिदिन 60 घड़ी'),
  times:L('पात्रोबाट प्रविष्ट नक्षत्र समय','Nakṣatra times entered from an almanac','पंचांग से प्रविष्ट नक्षत्र समय')
})[code] ?? code;
const d9Sign = angle => Math.floor(angle/padaSize)%12;
const civilStamp = wall => nep(new Date(wall).toISOString().slice(0,19).replace('T',' '));

// Daśā timeline (UX-8): the mahādaśā periods drawn to scale, today marked. Drawn from the same rows as the table.
function drawDashaTimeline(box, list, birth) {
  if (!box) return;
  box.replaceChildren();
  if (!list?.length) return;
  const NS = 'http://www.w3.org/2000/svg', W = 1000, H = 64, total = list[list.length - 1].end - birth, now = Date.now();
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.setAttribute('class', 'dasha-line'); svg.setAttribute('role', 'img');
  const running = list[runningIndex(list, now)];
  svg.setAttribute('aria-label', L('विंशोत्तरी महादशाको समयरेखा', 'Viṃśottarī mahādaśā timeline', 'विंशोत्तरी महादशा की समयरेखा') + (running ? ' · ' + L('हाल ', 'now ', 'अभी ') + running.name : ''));
  let start = birth;
  list.forEach((p, i) => {
    const x = (start - birth) / total * W, w = (p.end - start) / total * W;
    const r = document.createElementNS(NS, 'rect');
    r.setAttribute('x', x.toFixed(1)); r.setAttribute('y', 8); r.setAttribute('width', Math.max(0, w - 1.5).toFixed(1)); r.setAttribute('height', 30); r.setAttribute('rx', 3);
    r.setAttribute('class', p === running ? 'dl-now' : i % 2 ? 'dl-b' : 'dl-a'); svg.append(r);
    if (w > 34) { const t = document.createElementNS(NS, 'text'); t.setAttribute('x', (x + w / 2).toFixed(1)); t.setAttribute('y', 28); t.setAttribute('text-anchor', 'middle'); t.setAttribute('class', p === running ? 'dl-tn' : 'dl-t'); t.textContent = p.name; svg.append(t); }
    start = p.end;
  });
  if (now >= birth && now < birth + total) {
    const x = (now - birth) / total * W, l = document.createElementNS(NS, 'line');
    l.setAttribute('x1', x.toFixed(1)); l.setAttribute('x2', x.toFixed(1)); l.setAttribute('y1', 2); l.setAttribute('y2', 46); l.setAttribute('class', 'dl-today'); svg.append(l);
    const t = document.createElementNS(NS, 'text'); t.setAttribute('x', Math.min(W - 30, Math.max(30, x)).toFixed(1)); t.setAttribute('y', 60); t.setAttribute('text-anchor', 'middle'); t.setAttribute('class', 'dl-tt'); t.textContent = L('आज', 'today', 'आज'); svg.append(t);
  }
  box.append(svg);
  // On a narrow screen the line scrolls sideways; start it at today.
  requestAnimationFrame(() => { if (box.scrollWidth > box.clientWidth && now > birth) box.scrollLeft = Math.max(0, (now - birth) / total * box.scrollWidth - box.clientWidth / 2); });
}
function dashaChart(step, moon, period, born, calendar) {
  const lord = Math.floor(step/4)%9;
  const fraction = period ? period.elapsed/period.total : (moon%(4*padaSize))/(4*padaSize);
  const ymd = n => { const [y,m,d]=splitYears(n); return nep(y)+L(' वर्ष ',' y ',' वर्ष ')+nep(m)+L(' महिना ',' m ',' माह ')+nep(d)+L(' दिन',' d',' दिन'); };
  const ym = n => { const y=Math.floor(n+1e-9), m=Math.floor((n-y)*12+1e-9); return nep(y)+L(' वर्ष ',' y ',' वर्ष ')+nep(m)+L(' महिना',' m',' माह'); };
  // End dates use a 365.25-day year from the moment of birth, read on the birthplace's calendar. AD always, so the column reads one way;
  // for BS charts the BS date follows in brackets while it is inside the BS table.
  const endDate = years => {
    const t=new Date(born.local(born.utc+years*365.25*dayMs)), ad=L('ई.सं. ','AD ','ई. ')+nep(t.toISOString().slice(0,10));
    if (calendar==='bs' || lang==='ne') { try { const p=new NepaliDate(new Date(t.getUTCFullYear(),t.getUTCMonth(),t.getUTCDate(),12)); if (p.getYear()<=2090) return ad+' ('+L('वि.सं. ','BS ','वि.सं. ')+nep(joinDate([p.getYear(),p.getMonth()+1,p.getDate()]))+')'; } catch (_) {} }
    return ad;
  };
  const periods = {};
  function render(id, start, names, years) {
    let sum=0; const list=[];
    rows(byId(id),Array.from({length:names.length},(_,i)=>{
      const index=(i+start)%names.length, span=years[index]*(i===0?1-fraction:1);
      sum+=span; list.push({name:names[index], start:i===0?born.utc:list[i-1].end, end:born.utc+sum*365.25*dayMs, endText:endDate(sum), span:ymd(span), startText:i===0?endDate(0):list[i-1].endText});
      return [names[index]+(i===0?L(' · भोग्य दशा',' · balance at birth',' · भोग्य दशा'):''),ymd(span),endDate(sum)+L(' · उमेर ',' · age ',' · आयु ')+ym(sum)];
    }));
    // Balance at birth on a 360-day count, so that bhukta + bhogya is exactly the full period.
    const days=n=>{const [y,m,d]=splitYears(n);return y*360+m*30+d;}, whole=days(years[start]), left=days(years[start]*(1-fraction));
    list.balance={name:names[start],full:ymd(years[start]),bhogya:ymd(years[start]*(1-fraction)),bhukta:ymd((whole-left)/360)};
    periods[id]=list;
  }
  const names=dashaOrder.map(index=>planets[index]);
  render('dashaRows',lord,names,dashaYears);
  drawDashaTimeline(byId('dashaTimeline'), periods.dashaRows, born.utc);
  render('triRows',lord,names,dashaYears.map(years=>years*2/3));
  const yogini=nameLists().yoginis;
  const yoginiLords=[1,0,4,2,3,6,5,7];
  render('yoginiRows',(Math.floor(step/4)+3)%8,yogini.map((name,i)=>name+' · '+planets[yoginiLords[i]]),yogini.map((_,i)=>i+1));
  byId('dashaBasis').textContent=(period?sourceText(period.source):L('चन्द्र स्पष्टबाट कोणीय अनुमान','Angular estimate from the Moon\'s longitude','चंद्र भोगांश से कोणीय अनुमान'))+L('। भोग्य दशा = पूर्ण अवधि × (भभोग − भयात) ÷ भभोग। अवधि वर्ष/महिना/दिनमा (१ वर्ष = १२ महिना, १ महिना = ३० दिन); समाप्ति मिति र उमेर जन्मक्षणदेखि ३६५.२५ दिनको वर्षले। पात्रो र परम्पराअनुसार मिति केही दिन फरक हुन सक्छ।','. Balance at birth = full period × (bhabhoga − bhayāta) ÷ bhabhoga. Lengths are in years/months/days (12 months of 30 days); end dates and ages count 365.25-day years from the moment of birth. Calendars and traditions can differ by a few days.','। भोग्य दशा = पूर्ण अवधि × (भभोग − भयात) ÷ भभोग। अवधि वर्ष/माह/दिन में (12 माह, 30 दिन का माह); समाप्ति तिथि और आयु जन्म क्षण से 365.25 दिन के वर्ष से। पंचांग और परंपरा अनुसार तिथि कुछ दिन अलग हो सकती है।');
  return periods;
}

function display(record, dates, position, rise, period, metadata, relabel=false) {
  const asc = Math.floor(position[0]/signSize), moon = position[2];
  const all = [...position.slice(1), mod(position[8]+cycle/2,cycle)].map((value,index)=>{
    const sign = Math.floor(value/signSize);
    return {value,index,sign,house:mod(sign-asc,12)+1,navamsa:d9Sign(value),step:Math.floor(value/padaSize)};
  });
  const houses = Array.from({length:12},(_,index)=>{
    const sign = (asc+index)%12;
    return {sign,planets:all.filter(p=>p.house===index+1),lord:rulers[sign]};
  });
  const step = Math.floor(moon/padaSize), mansion = nakshatras[Math.floor(step/4)], pada=step%4;
  const tithi = Math.floor(mod(moon-position[1],cycle)/(12*unit));
  const n = names();
  const tithiText = n.paksha[tithi<15?0:1]+(tithi===14?n.purnima:tithi===29?n.amavasya:n.tithis[tithi%15]);
  const separation=mod(moon-position[1],cycle);
  const halfTithi=Math.floor(separation/(6*unit));
  const karana=halfTithi===0?n.fixedKaranas[0]:halfTithi>=57?n.fixedKaranas[halfTithi-56]:movableKaranas[(halfTithi-1)%7];
  const yoga=yogas[Math.floor(mod(position[1]+moon,cycle)/(4*padaSize))];
  const weekday=weekdays[new Date(dates.day-(rise?.previous?dayMs:0)).getUTCDay()];
  byId('recordLine').textContent = [record.name,metadata?.birthplace || record.place,dates.bs&&(lang==='ne'||record.calendar==='bs')?L('वि.सं. ','BS ','वि.सं. ')+nep(dates.bs):null,L('ई.सं. ','AD ','ई. ')+nep(dates.ad),nep(record.time)].filter(Boolean).join(' · ');
  const metrics = byId('metrics');
  metrics.replaceChildren();
  const values = [[L('लग्न','Lagna','लग्न'),signPos(position[0])],[L('जन्मराशि','Moon sign','जन्म राशि'),signs[Math.floor(moon/signSize)]],[L('नक्षत्र र पाउ','Nakṣatra and pāda','नक्षत्र और चरण'),mansion.name+' · '+nep(pada+1)+' · '+L('नामाक्षर ','nāmākṣara ','नामाक्षर ')+mansion.syll[pada]],[L('जन्मक्षणको तिथि','Tithi at birth','जन्म क्षण की तिथि'),tithiText],[rise?L('वार (सूर्योदयअनुसार)','Weekday (from sunrise)','वार (सूर्योदय अनुसार)'):L('वार (मध्यरातअनुसार)','Weekday (from midnight)','वार (मध्यरात्रि अनुसार)'),weekday],[L('योग','Yoga','योग'),yoga],[L('करण','Karaṇa','करण'),karana],[L('नवांश लग्न','Navāṃśa lagna','नवांश लग्न'),signs[d9Sign(position[0])]]];
  const lunar=metadata?.lunar, G=Number(dates.ad.slice(0,4)), Gm=Number(dates.ad.slice(5,7));
  // The lunar year opens with Caitra (month 0). From January until then the birth is still in the year before;
  // early January can fall in Mārgaśīrṣa (month 8), so every month from Kārttika on counts, not only Pauṣa on.
  const saka=lunar?G-(Gm<=4&&lunar.month>=7?79:78):null;
  if (lunar) values.push([L('चान्द्र मास · अमान्त','Lunar month · amānta','चांद्र मास · अमांत'),(lunar.adhika?L('अधिक ','Adhika ','अधिक '):'')+n.lunarMonths[lunar.month]+' · '+L('शाके ','Śaka ','शक ')+nep(saka)+' · '+L('चान्द्र वि.सं. ','VS ','वि.सं. ')+nep(saka+135)]);
  if (rise) values.push([L('स्थानीय सूर्योदय','Local sunrise','स्थानीय सूर्योदय'),formatClock(rise.local)],[L('इष्टकाल','Iṣṭakāla','इष्टकाल'),duration(rise.elapsed)]);
  if (period) values.push([L('भयात','Bhayāta','भयात'),duration(period.elapsed)],[L('भभोग','Bhabhoga','भभोग'),duration(period.total)]);
  for (const [title,value] of values) {
    const div=document.createElement('div');
    div.className='metric';
    addText(div,'small',title);
    addText(div,'strong',value);
    metrics.append(div);
  }
  const inspection={all,asc:position[0],metadata,signs,planets,short:planetShort,inSign,naks:nakshatras,order:dashaOrder};
  inspectors.chart.reset({...inspection,houses});
  chartGraphic(houses);
  const d9Asc=d9Sign(position[0]);
  const navHouses=Array.from({length:12},(_,i)=>{
    const sign=(d9Asc+i)%12;
    return {sign,planets:all.filter(p=>p.navamsa===sign)};
  });
  inspectors.navamsa.reset({...inspection,houses:navHouses});
  chartGraphic(navHouses,'navamsa');
  rows(byId('planetRows'),all.map(p=>[
    planets[p.index]+(p.index>=2&&p.index<=6&&metadata?.speeds?.[p.index]<0?L(' · वक्री',' · retrograde',' · वक्री'):''),
    inSign(p.value),signs[p.sign],nep(p.house),signs[p.navamsa],
    nakshatras[Math.floor(p.step/4)].name+' · '+nep(p.step%4+1)
  ]));
  const born = birthClock(record,dates,metadata);
  const periods = dashaChart(step,moon,period,born,record.calendar);
  rows(byId('houseRows'),houses.map((h,i)=>[nep(i+1),signs[h.sign],planets[h.lord],nep(all[h.lord].house),h.planets.map(p=>planets[p.index]).join(', ') || '—']));
  const kpSection=byId('kpSection'), kp=metadata?.kp;
  if (kpSection) {
    kpSection.hidden=!kp;
    if (kp) {
      const body=byId('kpRows'); body.replaceChildren();
      const head=title=>{const row=body.insertRow(),c=row.insertCell();c.colSpan=6;c.className='chain';c.textContent=title;};
      const line=(label,deg)=>{const row=document.createElement('tr');for (const t of [label,dmsText(deg),...kpChain(deg).map(i=>planets[i])]) addText(row,'td',t);body.append(row);};
      if (kp.cusps) { head(L('भावारम्भ (प्लेसिडस कस्प)','Cusps (Placidus)','भावारंभ (प्लेसिडस कस्प)')); kp.cusps.forEach((deg,i)=>line(nep(i+1),deg)); }
      head(L('ग्रह','Planets','ग्रह')); kp.planets.forEach((deg,i)=>line(planets[i],deg));
      byId('kpNote').textContent=L('कृष्णमूर्ति (KP) अयनांशमा, माथि जुनसुकै अयनांश छाने पनि। राहु माथिको विकल्प अनुसार ('+(record.node==='mean'?'मध्यम':'स्पष्ट')+')। नक्षत्र, उप-नक्षत्र र उप-उप स्वामी विंशोत्तरी अनुपातमा।','Krishnamurti (KP) ayanāṃśa, whatever ayanāṃśa is chosen above. Rāhu as chosen above ('+(record.node==='mean'?'mean':'true')+'). Star, sub and sub-sub lords follow Viṃśottarī proportions.','कृष्णमूर्ति (KP) अयनांश में, ऊपर चाहे जो अयनांश चुना हो। राहु ऊपर के विकल्प अनुसार ('+(record.node==='mean'?'मध्यम':'स्पष्ट')+')। नक्षत्र, उप और उप-उप स्वामी विंशोत्तरी अनुपात में।')+(kp.cusps?'':L(' यस अक्षांशमा प्लेसिडस भावारम्भ परिभाषित हुँदैनन्।',' Placidus cusps are not defined at this latitude.',' इस अक्षांश पर प्लेसिडस भाव संधि परिभाषित नहीं होतीं।'));
    }
  }
  const audit = byId('audit');
  audit.replaceChildren();
  const notes = [
    record.mode==='auto' ? L('तुलनात्मक गणना','Comparative calculation','तुलनात्मक गणना')+' · Moshier / Swiss Ephemeris · '+ayanNames[record.ayan]+' · '+(record.node==='mean'?L('मध्यम राहु','mean Rāhu','मध्यम राहु'):L('स्पष्ट राहु','true Rāhu','स्पष्ट राहु'))+' · UTC '+metadata.utc+' · '+metadata.timezone+' ('+metadata.offset+') · JD '+metadata.jd.toFixed(8) : L('ग्रहस्पष्ट प्रयोगकर्ताले जन्मक्षणका लागि प्रविष्ट गरेको। स्रोत ','Longitudes entered by the user for the moment of birth. Source: ','भोगांश उपयोगकर्ता ने जन्म क्षण के लिए डाले। स्रोत: ')+(record.source || L('खुलाइएको छैन।','not stated.','नहीं बताया गया।')),
    L('लग्न रहेको राशिलाई पहिलो भाव मानी, एक राशिलाई एक भाव राखिएको छ। केतु = राहु + १८०°।','Whole-sign houses: the lagna sign is the first house. Ketu = Rāhu + 180°.','लग्न राशि को पहला भाव मानकर एक राशि एक भाव रखा गया है। केतु = राहु + 180°।'),
    L('तिथि सूर्य–चन्द्र कोणीय अन्तरबाट। नक्षत्र र पाउ चन्द्रको निरयण स्पष्टबाट। ठीक कोणीय सीमामा नयाँ खण्ड सुरु हुन्छ।','Tithi from the Sun–Moon angle; nakṣatra and pāda from the Moon\'s sidereal longitude. A new division begins exactly at its boundary.','तिथि सूर्य–चंद्र कोणीय अंतर से। नक्षत्र और चरण चंद्र के निरयण भोगांश से। ठीक सीमा पर नया खंड शुरू होता है।')
  ];
  if (metadata) {
    notes.push((metadata.birthplace || record.place)+L(' · अक्षांश ',' · latitude ',' · अक्षांश ')+record.lat+L('° · देशान्तर ','° · longitude ','° · देशांतर ')+record.lon+'°');
  }
  if (metadata && Number(dates.ad.slice(0,4))<1970 && !['Asia/Kathmandu','Asia/Kolkata','Asia/Calcutta','Asia/Katmandu'].includes(metadata.timezone)) {
    notes.push(L('सावधानी: सन् १९७० अघिको जन्म भएकाले ब्राउजरको समयक्षेत्र इतिहास गलत हुन सक्छ। माथिको UTC फरक ('+metadata.offset+') त्यस समयको आधिकारिक समयसँग रुजु गर्नुहोस्; फरक भए थप विकल्पमा समयक्षेत्र खाली छोडेर UTC फरक मात्र राख्नुहोस्।','Caution: for a birth before 1970 the browser\'s time-zone history can be wrong. Check the UTC offset above ('+metadata.offset+') against the official time of that date; if it differs, clear the time zone in More settings and enter only the UTC offset.','सावधानी: 1970 से पहले के जन्म में ब्राउज़र का समय क्षेत्र इतिहास गलत हो सकता है। ऊपर का UTC अंतर ('+metadata.offset+') उस समय के आधिकारिक समय से मिलाएँ; अलग हो तो अधिक विकल्प में समय क्षेत्र खाली छोड़कर केवल UTC अंतर डालें।'));
  }
  if (metadata && /Kolkata|Calcutta/.test(metadata.timezone) && Number(dates.ad.slice(0,4))<1956) {
    notes.push(L('सावधानी: बम्बईमा सन् १९५५ सम्म बम्बई समय (+०४:५१) र कलकत्तामा १९४८ सम्म कलकत्ता समय (+०५:५३:२०) चल्थ्यो। ती सहरका पुराना जन्म-विवरण कुन घडीमा लेखिएका हुन् रुजु गर्नुहोस्; चिना जाँचले दुवै परीक्षण गर्छ।','Caution: Bombay kept Bombay Time (+04:51) until 1955 and Calcutta kept Calcutta Time (+05:53:20) until 1948. For old records from those cities, check which clock the time was written in; the chart check tests both.','सावधानी: बंबई में 1955 तक बंबई समय (+04:51) और कलकत्ता में 1948 तक कलकत्ता समय (+05:53:20) चलता था। उन शहरों के पुराने जन्म विवरण किस घड़ी में लिखे गए, यह मिलाएँ; कुंडली जाँच दोनों परखती है।'));
  }
  if (record.timeMode==='ishta') {
    const units=[L(' घडी',' ghaṭī',' घड़ी'),L(' पला',' pala',' पल'),L(' विपला',' vipala',' विपल')];
    const shifted = record.ishtaDay && record.ishtaDay !== (record.calendar==='bs'?record.bsDate:record.date);
    notes.push(L('जन्म समय इष्टकालबाट निकालिएको: ','Birth time worked out from the iṣṭakāla: ','जन्म समय इष्टकाल से निकाला गया: ')+nep(ascii(record.ishtaDay||''))+L(' को सूर्योदय ',' sunrise ',' का सूर्योदय ')+nep(record.ishtaRise||'')+' + '+ascii(record.ishta).split(':').map((x,i)=>nep(x)+units[i]).join(' ')+' = '+nep(record.time)+(shifted?L(' (मध्यरातपछि, अर्को मिति)',' (after midnight, next date)',' (मध्यरात्रि के बाद, अगली तिथि)'):'')+L('।','.','।'));
  }
  if (rise) {
    notes.push(L('जन्मदिनको स्थानीय सूर्योदय ','Local sunrise on the birth day ','जन्म दिन का स्थानीय सूर्योदय ')+formatClock(rise.local)+(rise.automatic?L(' · Swiss Ephemeris को हिन्दू सूर्योदय, समुद्र सतह।',' · Hindu sunrise from the Swiss Ephemeris, at sea level.',' · Swiss Ephemeris का हिंदू सूर्योदय, समुद्र तल।'):rise.shifted?L(' · काठमाडौँ सन्दर्भ ८५°१९′ पूर्व, संशोधन '+nep(rise.offset)+' सेकेन्ड घटाइयो।',' · Kathmandu reference 85°19′ E; '+rise.offset+' seconds subtracted.',' · काठमांडू संदर्भ 85°19′ पूर्व, संशोधन '+rise.offset+' सेकंड घटाया।'):L(' · प्रविष्ट स्थानीय समय।',' · local time as entered.',' · प्रविष्ट स्थानीय समय।')));
    notes.push(L('इष्टकाल ','Iṣṭakāla ','इष्टकाल ')+duration(rise.elapsed)+L(' · आधार सूर्योदय ',' · from sunrise at ',' · आधार सूर्योदय ')+formatClock(rise.reference)+(rise.previous?L(' · अघिल्लो दिन।',' on the previous day.',' · पिछला दिन।'):L(' · सोही दिन।',' on the same day.',' · उसी दिन।')));
  }
  if (record.riseMode==='auto'&&!rise) notes.push(L('यस स्थान र मितिमा सूर्योदय भेटिएन। इष्टकालका लागि पात्रोको स्थानीय सूर्योदय आवश्यक छ।','No sunrise was found for this place and date. Iṣṭakāla needs the local sunrise from an almanac.','इस स्थान और तिथि पर सूर्योदय नहीं मिला। इष्टकाल के लिए पंचांग का स्थानीय सूर्योदय चाहिए।'));
  if (period) {
    const timePada=Math.max(1,Math.ceil(4*period.elapsed/period.total));
    notes.push(sourceText(period.source)+L(' · भयात ',' · bhayāta ',' · भयात ')+duration(period.elapsed)+L(' · भभोग ',' · bhabhoga ',' · भभोग ')+duration(period.total)+L(' · समय विधिको पाउ ',' · pāda by the time method ',' · समय विधि का चरण ')+nep(timePada)+L('।','.','।'));
    if (period.start!==undefined) notes.push(L('स्थानीय नक्षत्र अवधि '+civilStamp(period.start)+' देखि '+civilStamp(period.end)+'।','Local nakṣatra period from '+civilStamp(period.start)+' to '+civilStamp(period.end)+'.','स्थानीय नक्षत्र अवधि '+civilStamp(period.start)+' से '+civilStamp(period.end)+' तक।'));
  }
  if (lunar) {
    const purnimanta=lunar.adhika?null:n.lunarMonths[(lunar.month+(tithi>=15?1:0))%12];
    const kartikadi=saka+135-(lunar.month<7?1:0), nat=nationalDate(dates.ad);
    const tz=(()=>{try{return timeZone(record);}catch(_){return null;}})();
    const stamp=utc=>{try{return civilStamp(tz.local(utc)).slice(0,-3);}catch(_){return '—';}};
    notes.push(L('चान्द्र मास: औँसीदेखि औँसीसम्म (अमान्त) ','Lunar month, new moon to new moon (amānta): ','चांद्र मास, अमावस्या से अमावस्या (अमांत): ')+(lunar.adhika?L('अधिक ','adhika ','अधिक '):'')+n.lunarMonths[lunar.month]+(purnimanta?L(' · पूर्णिमान्त (उत्तर भारत) ',' · pūrṇimānta (north India) ',' · पूर्णिमांत (उत्तर भारत) ')+purnimanta:'')+L(' · शाके ',' · Śaka ',' · शक ')+nep(saka)+L(' · चान्द्र वि.सं. (चैत्रादि) ',' · Vikram Saṃvat (Caitrādi) ',' · विक्रम संवत (चैत्रादि) ')+nep(saka+135)+L(', कार्तिकादि (गुजरात) ',', Kārttikādi (Gujarat) ',', कार्तिकादि (गुजरात) ')+nep(kartikadi)+L(' · औँसी ',' · new moons ',' · अमावस्या ')+stamp(lunar.newMoon)+L(' र ',' and ',' और ')+stamp(lunar.nextNewMoon)+L('। मास नाम निरयण सूर्यबाट; पात्रोको मितिसँग रुजु गर्नुहोस्।','. Month named from the sidereal Sun; check against the local almanac.','। मास नाम निरयण सूर्य से; स्थानीय पंचांग से मिलाएँ।')+(lunar.kshaya?L(' (यो क्षय मासको अवधि हो।)',' (This span contains a kṣaya month.)',' (इस अवधि में क्षय मास है।)'):''));
    notes.push(L('भारतीय राष्ट्रिय पात्रो: ','Indian national calendar: ','भारतीय राष्ट्रीय पंचांग: ')+nep(nat.day)+' '+n.lunarMonths[nat.month]+L(' शाके ',' Śaka ',' शक ')+nep(nat.year)+L('।','.','।'));
  }
  notes.push(L('नवांशमा प्रत्येक राशिका नौ समान भाग छन्। चरबाट सोही राशि, स्थिरबाट नवौँ र द्विस्वभावबाट पाँचौँ राशि सुरु हुन्छ।','Navāṃśa divides each sign into nine equal parts. Movable signs start from the same sign, fixed signs from the ninth, dual signs from the fifth.','नवांश में प्रत्येक राशि के नौ समान भाग हैं। चर से वही राशि, स्थिर से नवीं और द्विस्वभाव से पाँचवीं राशि शुरू होती है।'));
  const caution = rangeCaution(dates.ad);
  if (caution) notes.unshift(caution);
  byId('rangeNote').textContent = caution || ''; byId('rangeNote').hidden = !caution;
  for (const note of notes) addText(audit,'li',note);
  byId('empty').hidden = true;
  byId('results').hidden = false;
  showResultsLayout(record.mode==='auto');
  requestAnimationFrame(redrawCharts);
  renderPrintSummary(record, dates, position, periods, metadata);
  if (!relabel) chartSession += 1;
  patrika = {session:chartSession,record,dates,position,all,houses,moon,step,mansion,pada,tithiText,weekday,yoga,karana,index:{tithi,half:halfTithi,yoga:Math.floor(mod(position[1]+moon,cycle)/(4*padaSize)),weekday:new Date(dates.day-(rise?.previous?dayMs:0)).getUTCDay()},lunar,saka,rise,period,metadata,periods,born,signPos:signPos(position[0])};

  labelTables(byId('results'));
  const previous = relabel ? current : null;
  current = {format:'jyotisha-private-chart',version:2,inputs:record,dates:{ad:dates.ad,bs:dates.bs},positionsMas:position,astronomy:metadata,sunrise:rise,nakshatraTiming:period};
  current.testedRange = {from:TESTED_FROM, to:TESTED_TO, inside:!caution, note:caution||undefined};
  if (previous?.reopened) current.reopened = previous.reopened;
  if (!relabel && reopening) {
    const most = Math.max(0, ...position.map((value,i) => Math.abs(mod(value-(reopening.positions?.[i] ?? value)+cycle/2,cycle)-cycle/2)));
    current.reopened = {appVersion:reopening.appVersion, savedAt:reopening.savedAt, maxDiff:most/unit*3600, checkResult:reopening.checkResult, complete:Array.isArray(reopening.positions) && reopening.positions.length===position.length};
    reopening = null;
  }
  renderCase(byId('caseRecord'));
  renderPracticeNote();
  window.dispatchEvent(new CustomEvent('chartready',{detail:{relabel}}));
}

// Iṣṭakāla → clock time: birth = sunrise of the entered day + iṣṭakāla (1 ghaṭī = 24 min, 1 pala = 24 s, 1 vipala = 0.4 s).
// A result past midnight moves to the next civil date; the entered day is kept in ishtaDay.
async function loadEphemeris() {
  if (!ephemeris) {
    ephemeris = import('./vendor/ephemeris.mjs').then(module => module.default.init()).catch(error => { ephemeris = null; throw error; });
  }
  try { return await ephemeris; }
  catch (_) { throw Error(L('खगोलीय गणना खुल्न सकेन। पृष्ठ फेरि खोलेर प्रयास गर्नुहोस्।','Could not load the astronomical calculation. Reload the page and try again.','खगोलीय गणना नहीं खुली। पृष्ठ फिर खोलकर प्रयास करें।')); }
}
window.addEventListener('warmup', () => { loadEphemeris().catch(() => {}); }, {once:true});
const formatClockAscii = s => [Math.floor(s/3600), Math.floor(s/60)%60, Math.round(s)%60].map(n => String(n).padStart(2,'0')).join(':');
async function timeFromIshta(record) {
  const m = /^(\d{1,2}):(\d{1,2}):(\d{1,2})$/.exec(ascii(record.ishta || ''));
  if (!m || +m[1] > 59 || +m[2] > 59 || +m[3] > 59) throw Error(L('इष्टकालको घडी, पला र विपला छान्नुहोस्।','Choose the ghaṭī, pala and vipala of the iṣṭakāla.','इष्टकाल की घड़ी, पल और विपल चुनें।'));
  const ishta = (+m[1]) * 1440 + (+m[2]) * 24 + (+m[3]) * 0.4;
  const dates = calendars(record);
  let rise, next = null, wallAt = null;
  if (record.riseMode === 'auto') {
    const swe = await loadEphemeris();
    const latitude = numeric(record.lat,-89.9,89.9,L('अक्षांश','Latitude','अक्षांश'));
    const longitude = numeric(record.lon,-180,180,L('देशान्तर','Longitude','देशांतर'));
    const timezone = timeZone(record);
    const today = sunriseForDay(swe,dates.day,timezone,latitude,longitude);
    if (!today) throw Error(L('यस स्थान र मितिमा सूर्योदय भेटिएन। इष्टकाल प्रयोग गर्न पात्रोको स्थानीय सूर्योदय राख्नुहोस्।','No sunrise was found for this place and date. Enter the local sunrise from an almanac to use iṣṭakāla.','इस स्थान और तिथि पर सूर्योदय नहीं मिला। इष्टकाल के लिए पंचांग का स्थानीय सूर्योदय लिखें।'));
    rise = today.seconds;
    next = sunriseForDay(swe,dates.day+dayMs,timezone,latitude,longitude);
    // Counted in real time from the sunrise, then read off the local clock, so a clock change in between is kept.
    wallAt = timezone.local(today.utc + Math.round(ishta) * 1000);
  } else if (['local','ktm'].includes(record.riseMode)) {
    const offset = record.riseMode === 'ktm' ? Math.round((numeric(record.riseLon,-180,180,L('सूर्योदयको देशान्तर','Sunrise longitude','सूर्योदय का देशांतर')) - (85 + 19/60))*240) : 0;
    rise = clock(record.rise, L('जन्मदिनको सूर्योदय','Sunrise on the birth day','जन्म दिन का सूर्योदय')) - offset;
    if (ascii(record.zone)||ascii(record.offset)) {
      const timezone = timeZone(record);
      wallAt = timezone.local(timezone.dayStart(dates.day + rise * 1000) + Math.round(ishta) * 1000);
    }
  } else {
    throw Error(L('इष्टकालबाट जन्म समय निकाल्न सूर्योदय चाहिन्छ। "थप विकल्प" मा सूर्योदय स्रोत छान्नुहोस्।','Iṣṭakāla needs a sunrise. Choose the sunrise source under "More settings".','इष्टकाल से जन्म समय निकालने के लिए सूर्योदय चाहिए। "अधिक विकल्प" में सूर्योदय स्रोत चुनें।'));
  }
  let t = wallAt === null ? Math.round(rise + ishta) : Math.round((wallAt - dates.day) / 1000);
  if (next && t >= 86400 + next.seconds) throw Error(L('यो इष्टकाल अर्को दिनको सूर्योदयपछि पर्छ। मिति र इष्टकाल जाँच्नुहोस्।','This iṣṭakāla falls after the next sunrise. Check the date and the iṣṭakāla.','यह इष्टकाल अगले सूर्योदय के बाद पड़ता है। तिथि और इष्टकाल जाँचें।'));
  const bs = (record.calendar || 'ad') === 'bs';
  const out = {ishtaDay: bs ? record.bsDate : record.date, ishtaRise: formatClockAscii(rise)};
  if (t >= 86400) {
    t -= 86400;
    const d = new Date(dates.day + dayMs);
    if (bs) {
      const p = new NepaliDate(new Date(d.getUTCFullYear(),d.getUTCMonth(),d.getUTCDate(),12));
      out.bsDate = joinDate([p.getYear(),p.getMonth()+1,p.getDate()]);
    } else out.date = d.toISOString().slice(0,10);
    if (['local','ktm'].includes(record.riseMode)) out.priorRise = record.rise;
  }
  out.time = formatClockAscii(t);
  return out;
}

async function computeChart(record, birthplaceLabel) {
  const dates = calendars(record);
  const birth = clock(record.time,L('जन्म','Birth','जन्म'));
  const enteredRise=record.riseMode==='auto'?null:sunriseAudit(record,birth);
  // A sunrise typed in by hand: count the iṣṭakāla in real time too, when the zone is known.
  if (enteredRise && (ascii(record.zone)||ascii(record.offset))) {
    const tz=timeZone(record), from=dates.day-(enteredRise.previous?dayMs:0)+enteredRise.reference*1000;
    enteredRise.elapsed=(tz.birthUtc(dates.day+birth*1000)-tz.dayStart(from))/1000;
  }
  const periodOverride=manualNakshatra(record,dates,birth,enteredRise);
  const automatic = record.mode === 'auto' ? await autoLongitudes(record,dates,birth) : null;
  const rise = record.riseMode==='auto' ? automatic?.rise : enteredRise;
  const position = automatic ? automatic.values : ids.map((id,i)=>angle(record[id],i?planets[i-1]:L('लग्न','Lagna','लग्न')));
  const metadata=automatic?{utc:automatic.utc,jd:automatic.jd,timezone:automatic.timezone,offset:automatic.offset,speeds:automatic.speeds,birthplace:birthplaceLabel,lunar:automatic.lunar,kp:automatic.kp}:null;
  return {dates,birth,rise,period:periodOverride||automatic?.nakshatra,position,metadata};
}

function invalidate() {
  current=null; patrika=null;
  for(const item of Object.values(inspectors))item.reset(null);

  showResultsLayout(null);
  byId('results').hidden=true;
  byId('empty').hidden=false;
  byId('recordLine').textContent=''; byId('rangeNote').hidden = true; renderPracticeNote();
  window.dispatchEvent(new Event('chartinvalidated'));
  calculationStatus.textContent = '';
  calculationError.textContent = '';
}
form.addEventListener('input',invalidate);
form.addEventListener('input',event=>{
  if (!event.isTrusted) return;
  reopening = null;   // a changed form is no longer the file that was opened
  const name = event.target.closest('label')?.querySelector('[name]')?.name || event.target.name;
  if (practiceKind === 'positions' && name === 'mode' && form.elements.mode.value === 'auto') { startOwnChart(); return; }
  // Typing your own date, place or name over an invented birth makes it your own entry.
  if (practiceKind === 'birth' && ['date','bsDate','place','name','calendar'].includes(name)) {
    if (name !== 'name' && practiceName && form.elements.name.value === practiceName) form.elements.name.value = '';
    setPractice(''); window.dispatchEvent(new Event('practiceended'));
  }
});
form.addEventListener('invalid', () => {
  if (reopening) importError(L('फाइल खुल्यो, तर यसको जन्म विवरण अपूर्ण वा गलत छ।','The file opened, but its birth details are incomplete or wrong.','फ़ाइल खुली, पर इसका जन्म विवरण अधूरा या गलत है।'));
  reopening = null;
  calculationError.textContent = L('चिन्ह लगाइएको विवरण मिलाउनुहोस्।','Complete or correct the highlighted field.','चिह्नित विवरण पूरा करें या ठीक करें।');
}, true);

form.addEventListener('submit',async event=>{
  event.preventDefault();
  if (generate.disabled) return;
  invalidate();
  const timeText = normalizeTime(form.elements.time.value);
  if (timeText) form.elements.time.value = timeText;
  settlePractice();
  const record = Object.fromEntries(new FormData(form));
  if (practiceKind) record.practice = practiceKind;
  const signature = JSON.stringify(Object.fromEntries(new FormData(form)));
  const isCurrent = () => JSON.stringify(Object.fromEntries(new FormData(form))) === signature;
  generate.disabled = true;
  sampleButton.disabled = true;
  importField.disabled = true;
  calculationStatus.textContent = L('कुण्डली गणना हुँदै छ…','Calculating the chart…','कुंडली की गणना हो रही है…');
  try {
    calendars(record);
    if (record.timeMode !== 'ishta') clock(record.time,L('जन्म','Birth','जन्म'));
    if (!record.place.trim()) throw Error(L('जन्मस्थान लेख्नुहोस्।','Enter the birthplace.','जन्मस्थान लिखें।'));
    const birthplace = record.mode === 'auto' ? await resolveBirthplace(record, isCurrent) : null;
    if (!isCurrent()) return;
    if (birthplace) {
      Object.assign(record, {lat:String(birthplace.latitude),lon:String(birthplace.longitude),zone:ascii(record.offset)?'':birthplace.zone});
    }
    const calc = record.timeMode === 'ishta' ? {...record, ...await timeFromIshta(record)} : record;
    if (!isCurrent()) return;
    const chart = await computeChart(calc, birthplace?.label);
    if (!isCurrent()) return;
    display(calc,chart.dates,chart.position,chart.rise,chart.period,chart.metadata);
    calculationStatus.textContent = L('कुण्डली तयार भयो।','Chart ready.','कुंडली तैयार है।') + (rangeCaution(chart.dates.ad) ? ' ' + rangeCaution(chart.dates.ad) : '');
    if (!practiceLanding) {
      const resultHeading = byId('resultTitle');
      resultHeading.focus({preventScroll:true});
      resultHeading.scrollIntoView({block:'start'});
    }
  } catch (exception) {
    if (isCurrent()) {
      calculationStatus.textContent = '';
      calculationError.textContent = exception.message;
      if (reopening) importError(L('फाइल खुल्यो, तर कुण्डली बनेन: ','The file opened, but its chart could not be made: ','फ़ाइल खुली, पर कुंडली नहीं बनी: ')+exception.message);
      if (exception.needsOffset) byId('advanced').open = true;
    }
  } finally {
    reopening = null;   // never let a file that failed to open describe the next chart
    generate.disabled = false;
    sampleButton.disabled = false;
    importField.disabled = false;
  }
});

function exportChart() {
  const {reopened, ...saved} = current;
  return {...saved,...(kindOf(current.inputs)?{practiceNote:practiceText(kindOf(current.inputs))}:{}),appVersion:APP_VERSION,savedAt:new Date().toISOString(),caseCode:caseCode(current.inputs)};
}
byId('save').addEventListener('click',()=>{
  if (!current) return;
  const url = URL.createObjectURL(new Blob([JSON.stringify(exportChart(),null,2)],{type:'application/json'}));
  const link = document.createElement('a');
  link.href=url;
  // The name shows in recent files and synced folders, so it carries the record code, never the birth date.
  link.download=(kindOf(current.inputs)?'practice-chart-':'kundali-')+caseCode(current.inputs)+'.json';
  link.click();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
});
sampleButton.addEventListener('click',()=>{
  clearBirthplaceChoice();
  resetForm();
  const sample = {
    mode:'manual',calendar:'bs',name:L('काल्पनिक अभ्यास','Practice example','काल्पनिक अभ्यास'),place:L('काठमाडौँ','Kathmandu','काठमांडू'),bsDate:'2083-08-08',time:'05:00:00',
    source:L('काल्पनिक ग्रहस्पष्ट · भाव गणना अभ्यास','Invented longitudes · house counting practice','काल्पनिक भोगांश · भाव गणना अभ्यास'),...SAMPLE_POSITIONS,
    riseMode:'local',rise:'06:00:00',priorRise:'06:00:00'
  };
  for (const [name,value] of Object.entries(sample)) form.elements.namedItem(name).value=value;
  window.dispatchEvent(new Event('practiceended'));
  setPractice('positions', sample.name);
  syncMode();
  generate.click();
});
let printDetails = [];
window.addEventListener('beforeprint',()=>{
  printDetails = [...byId('results').querySelectorAll('details:not([open])')];
  for (const details of printDetails) details.open = true;
});
window.addEventListener('afterprint',()=>{
  for (const details of printDetails) details.open = false;
  printDetails = [];
});
byId('print').addEventListener('click',()=>{ window.dispatchEvent(new Event('printready')); window.print(); });
for (const b of document.querySelectorAll('[data-press]')) b.addEventListener('click',()=>byId(b.dataset.press).click());
// Opening a file starts from the header on any page, so its error is shown at the top of the page, not in the chart form.
function importError(message) {
  const box = byId('importError');
  box.replaceChildren(); box.hidden = !message;
  if (!message) return;
  addText(box,'p',message);
  const close = document.createElement('button'); close.type = 'button'; close.className = 'link-btn';
  close.textContent = L('बन्द गर्नुहोस्','Close','बंद करें'); close.addEventListener('click',()=>importError(''));
  box.append(close); box.scrollIntoView({block:'center'});
}
function openChart(record, quiet = false) {
  if (record?.format!=='jyotisha-private-chart' || ![1,2].includes(record.version) || !record.inputs || !['manual','auto'].includes(record.inputs.mode)) throw Error(L('यो एपबाट बचत गरिएको चार्ट फाइल छान्नुहोस्।','Choose a chart file saved from this app.','इस ऐप से सहेजी गई चार्ट फ़ाइल चुनें।'));
  invalidate();
  clearBirthplaceChoice();
  resetForm();
  for (const [key,value] of Object.entries(record.inputs)) {
    const control = form.elements.namedItem(key);
    if (control instanceof HTMLElement && 'value' in control && typeof value==='string') control.value=value.slice(0,180);
  }
  if (record.version===1) form.elements.calendar.value='ad';
  window.dispatchEvent(new Event('practiceended'));
  setPractice(kindOf(record.inputs), String(record.inputs.name||''));
  if (record.inputs.timeMode==='ishta' && record.inputs.ishtaDay) form.elements[record.inputs.calendar==='bs'?'bsDate':'date'].value=record.inputs.ishtaDay;
  syncMode();
  reopening = {appVersion:record.appVersion||null, savedAt:record.savedAt||null, positions:record.positionsMas, checkResult:record.check?.result||null};
  window.dispatchEvent(new CustomEvent('checkrestore',{detail:record.check?.values||null}));
  if (quiet) reopening = null;   // the same work continued, not a file from elsewhere
  generate.click();
}
importField.addEventListener('change',async event=>{
  const input = event.target, file = input.files[0];
  if (!file) return;
  try {
    importError('');
    if (file.size > 32000) throw Error(L('चार्ट फाइल तोकिएको आकारभन्दा ठूलो छ।','This chart file is too large.','चार्ट फ़ाइल निर्धारित आकार से बड़ी है।'));
    let record;
    try { record = JSON.parse(await file.text()); }
    catch (_) { throw Error(L('यो चार्ट फाइल अपूर्ण छ। अर्को प्रति प्रयास गर्नुहोस्।','This chart file is incomplete. Try another copy.','यह चार्ट फ़ाइल अधूरी है। दूसरी प्रति आज़माएँ।')); }
    openChart(record);
  } catch (exception) {
    importError(exception.message);
  } finally {
    input.value='';
  }
});

// Language: refill every name list in place, translate the page, redraw the chart in the new language.
function relabel() {
  const n = names();
  for (const [list, next] of [[signs,n.signs],[planets,n.planets],[planetShort,n.short],[yogas,n.yogas],[movableKaranas,n.karanas],[weekdays,n.weekdays]]) list.splice(0, list.length, ...next);
  Object.assign(ayanNames, n.ayan);
  nakshatraData.forEach((d,i) => Object.assign(nakshatras[i], {name:nakName(i,nakshatraData), syll:d.syll.map(syllable)}));
  for (const label of byId('longitudes').querySelectorAll('label[data-planet]')) {
    const i = Number(label.dataset.planet);
    label.firstChild.nodeValue = i === 0 ? L('लग्न','Lagna','लग्न') : planets[i-1];
    label.querySelector('input').placeholder = nep('0/12/30/0');
  }
}
const langSelect = byId('langSelect');
if (langSelect) {
  langSelect.value = lang;
  langSelect.addEventListener('change', () => setLang(langSelect.value));
}
window.addEventListener('langchange', () => {
  relabel();
  if (langSelect) langSelect.value = lang;
  calculationStatus.textContent = '';
  calculationError.textContent = '';
  if (!birthplaceChoice.hidden && birthplaceMatches.options[0]) birthplaceMatches.options[0].text = L('स्थान छान्नुहोस्','Choose a match','स्थान चुनें');
  if (current) {
    const keep = current.check, c = current;
    display(c.inputs, {...c.dates, day:Date.parse(c.dates.ad+'T00:00:00Z')}, c.positionsMas, c.sunrise, c.nakshatraTiming, c.astronomy, true);
    if (keep) current.check = keep;
  }
});
// Voluntary donation links open the website's donation section in the reader's language.
function syncDonateLinks() {
  const url = lang === 'ne' ? 'https://lokpokhrel11.github.io/jyotisha-darshan-public/services.html#donate'
    : 'https://lokpokhrel11.github.io/jyotisha-darshan-public/en/services.html#donate';
  for (const el of document.querySelectorAll('a[data-donate]')) el.href = url;
}
// The plan on Home: a note with a subject already written, in the reader's language.
function syncPlansMail() {
  const a = document.getElementById('plansMail'); if (!a) return;
  a.href = 'mailto:lokpokhrel11@yahoo.com?subject=' + encodeURIComponent(L('कुण्डली कक्षका लागि सुझाव', 'A suggestion for Kundali Kaksha', 'कुंडली कक्ष के लिए सुझाव'))
    + '&body=' + encodeURIComponent(L('नमस्कार,\n\nमेरो सुझाव:\n', 'Namaste,\n\nMy suggestion:\n', 'नमस्ते,\n\nमेरा सुझाव:\n'));
}
window.addEventListener('langchange', syncDonateLinks);
syncDonateLinks();
translateDOM();
initTimePickers([
  [form.elements.time,{required:true}],[form.elements.rise,{}],[form.elements.priorRise,{}],
  [form.elements.nakStart,{withDate:true}],[form.elements.nakEnd,{withDate:true}],
  [document.querySelector('[name=cRise]'),{}],[document.querySelector('[name=cFrom]'),{seconds:false}],[document.querySelector('[name=cTo]'),{seconds:false}]
]);
initIshtaPicker(form.elements.ishta);
syncMode();

// ── 24-hour birth time: accept 1420, 14.20, 14:20 or 14:20:00 in either script ──
function normalizeTime(value) {
  const m = /^(\d{1,2})[:.\s]?(\d{2})(?:[:.\s]?(\d{2}))?$/.exec(ascii(value));
  if (!m) return null;
  return [m[1].padStart(2,'0'), m[2], m[3] || '00'].join(':');
}
form.elements.time.addEventListener('blur', () => { const t = normalizeTime(form.elements.time.value); if (t) form.elements.time.value = t; });

// ── Layout once a chart exists: section bar, wider results, manual-mode note ──
const sectionNav = byId('sectionNav');
const headerSize = () => { const h = document.querySelector('header'); if (h) document.documentElement.style.setProperty('--header-h', h.offsetHeight + 'px'); };
headerSize(); window.addEventListener('resize', headerSize);
function showResultsLayout(mode) {
  const has = mode !== null;
  document.querySelector('.layout')?.classList.toggle('has-results', has);
  if (sectionNav) sectionNav.hidden = !has;
  const manual = byId('checkManual');
  if (manual) manual.hidden = mode !== false;
  const navCheck = byId('navCheck');
  if (navCheck) navCheck.href = mode === false ? '#checkManual' : '#check';
}
if (sectionNav && 'IntersectionObserver' in window) {
  const links = [...sectionNav.querySelectorAll('a')];
  const seen = new Map();
  const observer = new IntersectionObserver(entries => {
    for (const e of entries) seen.set(e.target.id, e.isIntersecting ? e.boundingClientRect.top : null);
    let best = null, top = Infinity;
    for (const a of links) { const id = a.getAttribute('href').slice(1), t = seen.get(id); if (t !== null && t !== undefined && Math.abs(t) < top) { top = Math.abs(t); best = a; } }
    if (best) for (const a of links) a.toggleAttribute('aria-current', a === best);
  }, {rootMargin: '-120px 0px -55% 0px'});
  for (const a of links) { const el = byId(a.getAttribute('href').slice(1)); if (el) observer.observe(el); }
  const manual = byId('checkManual'); if (manual) observer.observe(manual);
}

// ── Tables: labels for the stacked phone layout, keyboard-reachable scroll regions ──
function labelTables(root) {
  if (!root) return;
  for (const table of root.querySelectorAll('table')) {
    const heads = [...table.querySelectorAll('thead th')].map(th => th.textContent.trim());
    for (const tr of table.querySelectorAll('tbody tr')) [...tr.cells].forEach((td, i) => { if (td.colSpan === 1 && heads[i]) td.dataset.label = heads[i]; });
    const wrap = table.closest('.table');
    if (wrap) {
      wrap.tabIndex = 0; wrap.setAttribute('role', 'region');
      const title = wrap.closest('details')?.querySelector('summary')?.textContent || wrap.previousElementSibling?.textContent || '';
      wrap.setAttribute('aria-label', title.trim().slice(0, 80));
    }
  }
}
window.addEventListener('langchange', () => { labelTables(byId('results')); labelTables(byId('check')); });

// ── Printed page 1: who, when, where, the two charts and the key facts ──
function renderPrintSummary(record, dates, position, periods, metadata) {
  const box = byId('printSummary'); if (!box) return;
  box.replaceChildren();
  if (kindOf(record)) addText(box, 'p', practiceText(kindOf(record))).className = 'practice-print';
  const moon = position[2], step = Math.floor(moon/padaSize), asc = Math.floor(position[0]/signSize);
  addText(box, 'p', L('कुण्डली कक्ष · जन्मकुण्डली · प्रस्तोता: लोक पोख्रेल','Kundali Kaksha · birth chart · developed by Lok Pokhrel','कुंडली कक्ष · जन्मकुंडली · प्रस्तुतकर्ता: लोक पोख्रेल')).className = 'kicker';
  addText(box, 'h2', record.name || L('जन्मकुण्डली','Birth chart','जन्मकुंडली'));
  const dl = document.createElement('dl'); dl.className = 'case-record';
  const row = (k, v) => { addText(dl,'dt',k); addText(dl,'dd',v); };
  row(L('जन्म','Birth','जन्म'), [dates.bs&&(lang==='ne'||record.calendar==='bs')?L('वि.सं. ','BS ','वि.सं. ')+nep(dates.bs):null, L('ई.सं. ','AD ','ई. ')+nep(dates.ad), nep(record.time)].filter(Boolean).join(' · '));
  row(L('स्थान','Place','स्थान'), (metadata?.birthplace||record.place)+(record.lat?' · '+record.lat+'°, '+record.lon+'°':''));
  if (metadata) row(L('UTC फरक','UTC offset','UTC अंतर'), metadata.offset+' · '+(metadata.timezone||''));
  row(L('लग्न','Lagna','लग्न'), signPos(position[0])+L(' · नवांश ',' · navāṃśa ',' · नवांश ')+signs[d9Sign(position[0])]);
  row(L('जन्मराशि · नक्षत्र','Moon sign · nakṣatra','जन्म राशि · नक्षत्र'), signs[Math.floor(moon/signSize)]+' · '+nakshatras[Math.floor(step/4)].name+' '+nep(step%4+1));
  const now = Date.now(), list = periods?.dashaRows || [];
  const running = list[runningIndex(list, now)];
  // A birth still to come has no current period, only the one it will begin with.
  if (list.length && now < list[0].start) row(L('जन्मको पहिलो महादशा','First mahādaśā at birth','जन्म की पहली महादशा'), list[0].name+L(' · ',' · until ',' · ')+list[0].endText+L(' सम्म','',' तक'));
  if (running) row(L('हालको महादशा','Current mahādaśā','वर्तमान महादशा'), running.name+L(' · ',' · until ',' · ')+running.endText+L(' सम्म','',' तक'));
  if (metadata) row(L('गणना','Calculation','गणना'), ayanNames[record.ayan]+' · '+(record.node==='mean'?L('मध्यम राहु','mean Rāhu','मध्यम राहु'):L('स्पष्ट राहु','true Rāhu','स्पष्ट राहु')));
  const caution = rangeCaution(dates.ad);
  if (caution) row(L('परीक्षण दायरा','Tested range','परीक्षित दायरा'), caution);
  box.append(dl);
  addText(box, 'p', L('अभिलेख सङ्केत ','Record code ','अभिलेख कोड ')+caseCode(record)+' · '+L('कुण्डली कक्ष ','Kundali Kaksha ','कुंडली कक्ष ')+APP_VERSION+' · '+L('प्रिन्ट मिति ','printed ','प्रिंट तिथि ')+nep(todayLocal())).className = 'print-foot';
}

// ── Case record: everything another practitioner needs to repeat the calculation ──
function caseCode(inputs) {
  const text = JSON.stringify(Object.keys(inputs).sort().map(k => [k, inputs[k]]));
  let h = 0x811c9dc5, g = 0x01000193;
  for (let i = 0; i < text.length; i++) { h = Math.imul(h ^ text.charCodeAt(i), 0x01000193); g = Math.imul(g ^ text.charCodeAt(i), 0x811c9dc5); }
  return [(h>>>0).toString(16).padStart(8,'0'), (g>>>0).toString(16).padStart(8,'0')].join('').toUpperCase().replace(/(.{4})(.{4})(.{4}).*/, '$1-$2-$3');
}
function offsetSourceText(record, chart) {
  const zone = ascii(record.zone), entered = ascii(record.offset), year = Number(chart.dates.ad.slice(0,4));
  let text;
  if (entered && !zone) text = L('प्रयोगकर्ताले राखेको UTC फरक','UTC offset entered by the user','उपयोगकर्ता द्वारा डाला गया UTC अंतर');
  else if (entered) text = L('प्रयोगकर्ताले राखेको UTC फरक, समयक्षेत्र '+zone+' सँग रुजु गरिएको','UTC offset entered by the user, checked against '+zone,'उपयोगकर्ता द्वारा डाला गया UTC अंतर, '+zone+' से मिलाया गया');
  else text = L('यस ब्राउजरको IANA समयक्षेत्र तथ्याङ्क: '+zone,'IANA time-zone data in this browser: '+zone,'इस ब्राउज़र का IANA समय क्षेत्र डेटा: '+zone);
  if (!entered && year < 1970) text += L(' · IANA तथ्याङ्कले सन् १९७० अघिको स्थानीय चलन पूर्ण रूपमा समेट्दैन; आधिकारिक स्रोतसँग रुजु गर्नुहोस्।',' · IANA data does not fully cover local practice before 1970; confirm against an official source.',' · IANA डेटा 1970 से पहले की स्थानीय प्रथा पूरी तरह नहीं समेटता; आधिकारिक स्रोत से मिलाएँ।');
  return text;
}
function caseLines(extra=[]) {
  const c = current; if (!c) return [];
  const r = c.inputs, a = c.astronomy, lines = [];
  if (kindOf(r)) lines.push([L('अभ्यास','Practice','अभ्यास'), practiceText(kindOf(r))]);
  lines.push([L('अभिलेख सङ्केत','Record code','अभिलेख कोड'), caseCode(r)]);
  lines.push([L('गणक','Calculator','गणक'), L('कुण्डली कक्ष (प्रस्तोता: लोक पोख्रेल) ','Kundali Kaksha (developed by Lok Pokhrel) ','कुंडली कक्ष (प्रस्तुतकर्ता: लोक पोख्रेल) ')+APP_VERSION+(a?' · Swiss Ephemeris (Moshier), WebAssembly':L(' · प्रयोगकर्ताका ग्रहस्पष्ट',' · user-entered longitudes',' · उपयोगकर्ता के भोगांश'))]);
  lines.push([L('मिति जसरी प्रविष्ट','Date as entered','तिथि जैसी डाली गई'), (r.calendar==='bs'?'BS '+ascii(r.bsDate):'AD '+r.date)+' → AD '+c.dates.ad+(c.dates.bs?' · BS '+c.dates.bs:'')+(r.calendar==='bs'?L(' (समाविष्ट २०००–२०९० तालिका)',' (included 2000–2090 table)',' (शामिल 2000–2090 तालिका)'):'')]);
  lines.push([L('जन्म समय जसरी प्रविष्ट','Birth time as entered','जन्म समय जैसा डाला गया'), r.timeMode==='ishta' ? L('इष्टकाल ','Iṣṭakāla ','इष्टकाल ')+ascii(r.ishta)+' → '+ascii(r.time) : ascii(r.time)]);
  if (a) {
    lines.push([L('स्थान','Place','स्थान'), (a.birthplace||r.place)+' · '+r.lat+'°, '+r.lon+'°']);
    lines.push([L('UTC फरक र स्रोत','UTC offset and its source','UTC अंतर और स्रोत'), a.offset+' · '+offsetSourceText(r,c)]);
    lines.push([L('विश्व समय','Universal time','विश्व समय'), 'UTC '+a.utc+' · JD '+a.jd.toFixed(8)]);
    lines.push([L('गणना विधि','Calculation method','गणना विधि'), L('अयनांश ','Ayanāṃśa ','अयनांश ')+ayanNames[r.ayan]+' · '+(r.node==='mean'?L('मध्यम राहु','mean Rāhu','मध्यम राहु'):L('स्पष्ट राहु','true Rāhu','स्पष्ट राहु'))+L(' · राशि-भाव (लग्न राशि = पहिलो भाव) · KP: प्लेसिडस, कृष्णमूर्ति अयनांश',' · whole-sign houses · KP: Placidus, Krishnamurti ayanāṃśa',' · राशि-भाव (लग्न राशि = पहला भाव) · KP: प्लेसिडस, कृष्णमूर्ति अयनांश')]);
  } else lines.push([L('ग्रहस्पष्टको स्रोत','Source of longitudes','भोगांश का स्रोत'), r.source || '—']);
  lines.push([L('सूर्योदय','Sunrise','सूर्योदय'), r.riseMode==='auto'?L('स्वचालित हिन्दू सूर्योदय: बिम्बको केन्द्र, अपवर्तनबिना, समुद्र सतह','Automatic Hindu sunrise: centre of the disc, no refraction, sea level','स्वचालित हिंदू सूर्योदय: बिंब का केंद्र, अपवर्तन बिना, समुद्र तल'):r.riseMode?L('प्रविष्ट ','Entered ','प्रविष्ट ')+ascii(r.rise)+(r.riseMode==='ktm'?L(' (काठमाडौँ + वेलान्तर)',' (Kathmandu + longitude correction)',' (काठमांडू + वेलांतर)'):''):L('प्रयोग नगरिएको','Not used','उपयोग नहीं')]);
  if (c.nakshatraTiming) lines.push([L('भयात–भभोग','Bhayāta–bhabhoga','भयात–भभोग'), sourceText(c.nakshatraTiming.source)]);
  const caution = rangeCaution(c.dates.ad);
  if (caution) lines.push([L('परीक्षण दायरा','Tested range','परीक्षित दायरा'), caution]);
  lines.push(...extra);
  if (c.reopened) {
    const o = c.reopened;
    lines.push([L('सुरक्षित फाइलबाट खोलिएको','Reopened from a saved file','सहेजी फ़ाइल से खोला गया'), (o.savedAt?o.savedAt.slice(0,10)+' · ':'')+L('संस्करण ','version ','संस्करण ')+(o.appVersion||L('अज्ञात (पुरानो फाइल)','unknown (older file)','अज्ञात (पुरानी फ़ाइल)'))+' · '+(!o.complete?L('सुरक्षित ग्रहस्थिति तुलना गर्न पुग्दैन।','the saved positions are incomplete for comparison.','सहेजी ग्रह स्थिति तुलना के लिए अपूर्ण है।'):o.maxDiff<0.01?L('सबै ग्रहस्थिति र लग्न ठ्याक्कै उही आए।','every position and the lagna reproduced exactly.','सभी ग्रह स्थिति और लग्न ठीक वही आए।'):L('ग्रहस्थितिमा अधिकतम '+nep(o.maxDiff.toFixed(2))+' विकला फरक।','positions differ by at most '+o.maxDiff.toFixed(2)+'″.','ग्रह स्थिति में अधिकतम '+o.maxDiff.toFixed(2)+' विकला अंतर।'))]);
  }
  return lines;
}
function renderCase(target, extra=[]) {
  if (!target) return;
  target.replaceChildren();
  for (const [label, value] of caseLines(extra)) { addText(target,'dt',label); addText(target,'dd',value); }
}
// Show the converted date before calculating.
const datePreview = byId('datePreview');
function previewDate() {
  if (!datePreview) return;
  try {
    const values = {calendar:form.elements.calendar.value, bsDate:form.elements.bsDate.value, date:form.elements.date.value};
    if (!(values.calendar==='bs'?ascii(values.bsDate):values.date)) { datePreview.textContent=''; return; }
    const d = calendars(values), weekday = names().weekdays[new Date(d.day).getUTCDay()];
    datePreview.textContent = '= ' + (values.calendar==='bs' ? L('ई.सं. ','AD ','ई. ')+nep(d.ad) : d.bs ? L('वि.सं. ','BS ','वि.सं. ')+nep(d.bs)+(lang==='ne'?'':L('',' (Nepal)',' (नेपाल)')) : L('ई.सं. ','AD ','ई. ')+nep(d.ad)) + ' · ' + weekday + L(' (मध्यरातअनुसार)',' (from midnight)',' (मध्यरात्रि अनुसार)');
  } catch (e) { datePreview.textContent = ascii(form.elements.bsDate.value).length>=8 || form.elements.calendar.value==='ad' ? e.message : ''; }
}
dateKeys(form.elements.bsDate);
for (const name of ['bsDate','date','calendar']) form.elements[name].addEventListener('input', previewDate);
form.elements.calendar.addEventListener('change', previewDate);
window.addEventListener('formsync', previewDate);
window.addEventListener('langchange', () => { previewDate(); if (current) renderCase(byId('caseRecord')); });
previewDate();

// ── Practice cases: ?case=<id> opens a chart with an old chart's values ready to check ──
import {CASES} from './cases.js';
let practice = null;
var practiceLanding = false;
const pick = triple => L(...triple);
function renderPracticeLinks() {
  for (const box of [byId('practiceLinks'), byId('manualPractice')]) {
    if (!box) continue;
    for (const a of box.querySelectorAll('a')) a.remove();
    Object.entries(CASES).forEach(([id, c], i) => {
      const a = document.createElement('a');
      a.href = '?case=' + id; a.dataset.case = id; a.textContent = nep(i + 1) + ' · ' + pick(c.short);
      a.addEventListener('click', event => { event.preventDefault(); loadPractice(id); });
      box.append(' ', a);
    });
  }
}
function renderPracticeBanner() {
  const box = byId('practiceBanner'); if (!box) return;
  const c = practice && CASES[practice];
  box.hidden = !c; box.replaceChildren(); if (!c) return;
  const index = Object.keys(CASES).indexOf(practice) + 1;
  addText(box, 'p', L('चिना जाँच अभ्यास ', 'Chart check practice ', 'कुंडली जाँच अभ्यास ') + nep(index)).className = 'kicker';
  addText(box, 'h3', pick(c.title));
  addText(box, 'p', pick(c.story));
  addText(box, 'p', L('कुण्डली र चिनाका मान भरिसकिएका छन्। प्रश्न पढेर तलको “चिना जाँच गर्नुहोस्” थिच्नुहोस्।', 'The chart and the old chart\'s values are already filled in. Read the questions, then press “Check the chart” below.', 'कुंडली और पुरानी कुंडली के मान भरे जा चुके हैं। प्रश्न पढ़कर नीचे “कुंडली जाँचें” दबाएँ।')).className = 'hint';
  const ol = document.createElement('ol'); for (const q of c.questions) addText(ol, 'li', pick(q)); box.append(ol);
  const details = document.createElement('details'); addText(details, 'summary', L('उत्तर हेर्नुहोस्', 'Show the answer', 'उत्तर देखें')); addText(details, 'p', pick(c.answer)); box.append(details);
  const close = document.createElement('button'); close.type = 'button'; close.className = 'link-btn'; close.textContent = L('अभ्यास बन्द गर्नुहोस्', 'Close the practice case', 'अभ्यास बंद करें');
  close.addEventListener('click', endPractice);
  box.append(close);
}
function endPractice() {
  if (practice) {
    practice = null; renderPracticeBanner();
    window.dispatchEvent(new CustomEvent('checkrestore', {detail: {values: {}, run: false}}));   // the old chart's values go with the case
    try { const q = new URLSearchParams(location.search); q.delete('case'); history.replaceState(null, '', location.pathname + (q.size ? '?' + q : '')); } catch (_) {}
  }
  if (lessonExample) { lessonExample = null; renderLessons(); }
}
window.addEventListener('practiceended', endPractice);
// Clear all: a fresh page is the surest way to drop every form, name, photo and chart held in memory.
for (const b of document.querySelectorAll('[data-clear-all]')) b.addEventListener('click', () => {
  for (const f of document.forms) f.reset();
  document.body.hidden = true;
  const q = new URLSearchParams(location.search); q.delete('case'); q.delete('example');
  const to = location.pathname + (q.size ? '?' + q : '');
  history.replaceState(null, '', to); location.reload();
});
for (const b of document.querySelectorAll('[data-own-chart]')) b.addEventListener('click', startOwnChart);
function loadPractice(id) {
  const c = CASES[id]; if (!c) return;
  if (generate.disabled) { setTimeout(() => loadPractice(id), 60); return; }
  endPractice();
  practice = id; setPractice('birth', String(c.inputs.name || ''));
  try { const q = new URLSearchParams(location.search); q.set('case', id); history.replaceState(null, '', '?' + q.toString()); } catch (_) {}
  clearBirthplaceChoice();
  resetForm();
  for (const [key, value] of Object.entries(c.inputs)) { const control = form.elements.namedItem(key); if (control && 'value' in control) control.value = value; }
  syncMode(); previewDate();
  window.dispatchEvent(new CustomEvent('checkrestore', {detail: {values: c.check, run: false}}));
  practiceLanding = true;
  const reveal = () => { window.removeEventListener('checkprefilled', reveal); renderPracticeBanner(); byId('practiceBanner').scrollIntoView({block: 'start'}); setTimeout(() => { practiceLanding = false; }, 0); };
  window.addEventListener('checkprefilled', reveal);
  generate.click();
}
window.addEventListener('langchange', () => { renderPracticeLinks(); renderPracticeBanner(); });
renderPracticeLinks();

// Stage 1: lesson examples (invented births) opened from the course with ?example=<id>,
// and links from the results to the course lessons that explain each value.
const COURSE = 'https://lokpokhrel11.github.io/jyotisha-darshan/';
const lessonUrl = (chapter, anchor) => COURSE + (lang === 'en' ? 'en/' : '') + 'index.html?chapter=' + chapter + '#' + anchor;
// Public lesson links go to the main website's open chapters (1 and 2) only; the full course is not linked
// for visitors yet (Lok, 15 December 2026). The example banner above still returns to the course page it came from.
const PREVIEW = 'https://lokpokhrel11.github.io/jyotisha-darshan-public/';
const previewUrl = (chapter, anchor) => PREVIEW + (lang === 'en' ? 'en/' : '') + 'index.html?chapter=' + chapter + '#' + anchor;
const OPEN_CHAPTERS = 2;
const KTM = {place:'Kathmandu', zone:'Asia/Kathmandu', lat:'27.7172', lon:'85.324'};
const EXAMPLES = {
  lagna: {chapter:2, anchor:'chapter2', focus:'resultTitle', inputs:{calendar:'ad', date:'1988-11-30', time:'07:20:00', ...KTM},
    title:['अध्याय २ को उदाहरण: लग्न र भाव', 'Chapter 2 example: lagna and houses', 'अध्याय 2 का उदाहरण: लग्न और भाव']},
  istakala: {chapter:4, anchor:'istakala', focus:'resultTitle', inputs:{calendar:'ad', date:'2001-02-17', time:'05:10:00', place:'Pokhara', zone:'Asia/Kathmandu', lat:'28.2096', lon:'83.9856'},
    title:['अध्याय ४ को उदाहरण: सूर्योदयअघिको जन्मको इष्टकाल', 'Chapter 4 example: iṣṭakāla for a birth before sunrise', 'अध्याय 4 का उदाहरण: सूर्योदय से पहले जन्म का इष्टकाल']},
  dasha: {chapter:5, anchor:'dashaBalance', focus:'secDasha', inputs:{calendar:'ad', date:'1995-07-12', time:'14:20:00', ...KTM},
    title:['अध्याय ५–६ को उदाहरण: भयात, भभोग र दशा शेष', 'Chapters 5–6 example: bhayāta, bhabhoga and the daśā balance', 'अध्याय 5–6 का उदाहरण: भयात, भभोग और दशा शेष']},
};
const LESSONS = [
  [1, 'chapter1Expanded', ['तिथि, वार, योग र करण', 'Tithi, weekday, yoga and karaṇa', 'तिथि, वार, योग और करण']],
  [1, 'nakshatraTable', ['नक्षत्र, पाउ र नामाक्षर', 'Nakṣatra, pāda and name syllable', 'नक्षत्र, पाद और नामाक्षर']],
  [2, 'chapter2', ['लग्न, राशि र भाव', 'Lagna, signs and houses', 'लग्न, राशि और भाव']],
  [3, 'chapter3', ['ग्रह र तिनको स्थिति', 'The planets and their condition', 'ग्रह और उनकी स्थिति']],
  [4, 'istakala', ['इष्टकाल', 'Iṣṭakāla', 'इष्टकाल']],
  [4, 'localSunrise', ['स्थानीय सूर्योदय', 'Local sunrise', 'स्थानीय सूर्योदय']],
  [5, 'chapter5', ['भयात र भभोग', 'Bhayāta and bhabhoga', 'भयात और भभोग']],
  [5, 'dashaBalance', ['विंशोत्तरी दशा शेष', 'Viṃśottarī daśā balance', 'विंशोत्तरी दशा शेष']],
  [6, 'antardasha', ['अन्तर्दशा', 'Antardaśā', 'अंतर्दशा']],
  [6, 'tribhagi', ['त्रिभागी दशा', 'Tribhāgī daśā', 'त्रिभागी दशा']],
  [6, 'yogini', ['योगिनी दशा', 'Yoginī daśā', 'योगिनी दशा']],
];
let lessonExample = null;
function renderLessons() {
  const box = byId('secLessons'); if (!box) return;
  box.querySelector('summary').textContent = L('सम्बन्धित पाठ', 'Related lessons', 'संबंधित पाठ');
  box.querySelector('p').textContent = L('यी मान कसरी निकालिन्छन् भन्ने कुरा ज्योतिष दर्शनका पाठमा छ।', 'How these values are worked out is taught in the Jyotisha Darshan course.', 'ये मान कैसे निकाले जाते हैं, यह ज्योतिष दर्शन के पाठों में है।');
  const ul = byId('lessonLinks'); ul.replaceChildren();
  for (const [chapter, anchor, label] of LESSONS.filter(([c]) => c <= OPEN_CHAPTERS)) {
    const li = document.createElement('li'), a = document.createElement('a');
    a.href = previewUrl(chapter, anchor); a.textContent = pick(label); a.rel = 'noopener';
    li.append(a, ' · ' + L('अध्याय ', 'chapter ', 'अध्याय ') + nep(chapter)); ul.append(li);
  }
  const more = document.createElement('li'), plan = document.createElement('a');
  plan.href = PREVIEW + (lang === 'en' ? 'en/' : '') + 'course.html'; plan.textContent = L('अध्ययन योजना', 'Study plan', 'अध्ययन योजना');
  more.append(L('इष्टकाल, भयात–भभोग र दशाका पाठ पूरा पाठ्यक्रममा छन्। ', 'Iṣṭakāla, bhayāta–bhabhoga and daśā are taught in the full course. ', 'इष्टकाल, भयात–भभोग और दशा के पाठ पूरे पाठ्यक्रम में हैं। '), plan);
  ul.append(more);
  const banner = byId('lessonBanner'), e = lessonExample && EXAMPLES[lessonExample];
  banner.hidden = !e; banner.replaceChildren(); if (!e) return;
  const strong = document.createElement('strong'); strong.textContent = pick(e.title);
  const back = document.createElement('a'); back.href = lessonUrl(e.chapter, e.anchor); back.textContent = L('पाठमा फर्कनुहोस्', 'Back to the lesson', 'पाठ पर लौटें');
  banner.append(strong, ' · ' + L('काल्पनिक जन्म; कुनै व्यक्तिको विवरण होइन।', 'An invented birth, not a real person.', 'काल्पनिक जन्म; किसी व्यक्ति का विवरण नहीं।'), back);
}
function loadExample(id) {
  const e = EXAMPLES[id]; if (!e) return;
  if (generate.disabled) { setTimeout(() => loadExample(id), 60); return; }
  endPractice();
  lessonExample = id; setPractice('birth', pick(e.title));
  clearBirthplaceChoice();
  resetForm();
  for (const [key, value] of Object.entries({mode:'auto', name:pick(e.title), ...e.inputs})) { const control = form.elements.namedItem(key); if (control && 'value' in control) control.value = value; }
  syncMode(); previewDate();
  const done = () => { if (!byId('results').hidden) { renderLessons(); byId(e.focus)?.scrollIntoView({block:'start'}); } else setTimeout(done, 100); };
  generate.click(); setTimeout(done, 100);
}
for (const type of ['input', 'change']) form.addEventListener(type, event => { if (lessonExample && event.isTrusted) { lessonExample = null; renderLessons(); } });   // the user's own entry ends the example
window.addEventListener('langchange', renderLessons);
renderLessons();
{ const id = new URLSearchParams(location.search).get('example'); if (id && EXAMPLES[id]) setTimeout(() => loadExample(id), 0); }

import {initCheck} from './check.js';
import {initSensitivity} from './sensitivity.js';
import {initHighlights} from './highlights.js';
import {initShareCard} from './share-card.js';
import {initPatrika} from './patrika.js';
import {initMilan} from './milan.js';
import {initNamakaran} from './namakaran.js';
import {initPostcards} from './postcard.js';
import {initFormGuide} from './form-guide.js';
import {initPurchases} from './purchases.js';
import {startResume} from './resume.js';
import {showTab} from './tabs.js';
async function sweReady() {
  if (!ephemeris) ephemeris = import('./vendor/ephemeris.mjs').then(module => module.default.init()).catch(error => { ephemeris = null; throw error; });
  return ephemeris;
}
initCheck({offsetSourceText, sourceText, renderCase, labelTables, byId,nep,ascii,signs,planets,nakshatras,dashaOrder,dashaYears,unit,cycle,signSize,padaSize,d9Sign,duration,formatClock,clock,ghadiInput,offsetSeconds,signedOffset,timeZone,calendars,computeChart,sweReady,mod,dayMs,jdUnix,fromJulian,longitudeText,
  getCurrent:()=>current});
initFormGuide({byId, getRecord:()=>current?.inputs || null});
initSensitivity({byId,nep,nakshatras,dashaOrder,dashaYears,planets,timeZone,sweReady,labelTables,getCurrent:()=>current});
initHighlights({byId,nep,unit,signSize,dashaOrder,getPatrika:()=>patrika});
initShareCard({byId,signSize,getPatrika:()=>patrika});
const pj = initPatrika({practiceText:record=>practiceText(kindOf(record)),byId,nep,signs,planets,planetShort,nakshatras,dashaOrder,unit,cycle,signSize,padaSize,mod,inSign,duration,formatClock,ayanNames,getPatrika:()=>patrika,kpChain,dmsText,sweReady});
const milan = initMilan({byId,nep,ascii,signs,planets,nakshatras,computeChart,birthClock,d9Sign,mod,unit,signSize,padaSize,cycle,labelTables,openMilanOrder:()=>pj.openMilanOrder()});
pj.setMilanSource(()=>milan.get());
initNamakaran({byId,nep,signs,nakshatras,signSize,getPatrika:()=>patrika});
initPurchases({openOrder:pj.openOrder,openPro:pj.openPro});
syncPlansMail(); window.addEventListener('langchange', syncPlansMail);
for (const a of document.querySelectorAll('[data-source]')) a.href = 'https://github.com/lokpokhrel11/jyotisha-darshan-public/tree/kundali-' + APP_VERSION;   // the source of this very version
initPostcards({byId,region:pj.region,PAYPAL:pj.PAYPAL,EMAIL:pj.EMAIL,BANK_DETAILS:pj.BANK_DETAILS});
{ const id = new URLSearchParams(location.search).get('case'); if (id && CASES[id]) setTimeout(() => loadPractice(id), 0); }
startResume({failed:()=>calculationError.textContent,form,getCurrent:()=>current,exportChart,openChart,practice:()=>practiceKind||lessonExample,syncMode,milan,showTab});
