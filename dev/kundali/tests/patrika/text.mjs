// SPDX-License-Identifier: AGPL-3.0-or-later
// The Sanskrit birth statement and the gotra list, without a browser.
import assert from 'node:assert/strict';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
const dir = process.env.KUNDALI_APP_DIR ? path.resolve(process.env.KUNDALI_APP_DIR) : path.resolve(import.meta.dirname, '../../../../kundali');
const at = f => import(pathToFileURL(path.join(dir, 'assets/v2', f)).href);
const {GOTRAS, searchGotra, gotraPhrase} = await at('gotras.js'), {FORMS, PERSON, narrative, purnimanta, ayanaOf, seasonOf, ghatiPala} = await at('patrika-sanskrit.js');
let n = 0; const ok = (v, m) => { assert(v, m); n++; }, eq = (a, b, m) => { assert.deepEqual(a, b, m); n++; };
const base = {saka: 1907, sun: 7, month: {month: 8, kind: 'regular'}, tithi: 23, karana: 46, weekday: 6, star: 11, pada: 0, yoga: 1, lagna: 8, ishta: 1440 * 5, bhayata: 100, bhabhoga: 86400};

// Sizes and the order of the lists
for (const [k, len] of Object.entries({tithi: 30, weekday: 7, star: 27, pada: 4, yoga: 27, karana: 60, ayana: 2, season: 6, month: 12, lagna: 12})) eq(FORMS[k].length, len, k);
eq(new Set(FORMS.karana).size, 11);
eq([FORMS.karana[0], FORMS.karana[1], FORMS.karana[7], FORMS.karana[8], FORMS.karana[56], FORMS.karana[57], FORMS.karana[59]], ['किंस्तुघ्नकरणे', 'बवकरणे', 'विष्टिकरणे', 'बवकरणे', 'विष्टिकरणे', 'शकुनिकरणे', 'नागकरणे']);
eq([FORMS.star[4], FORMS.yoga[2], FORMS.yoga[17], FORMS.yoga[6], FORMS.leap[0][3], FORMS.leap[1][6], FORMS.leap[0][0]], ['मृगशिरोनक्षत्रस्य', 'आयुष्मानिति योगे', 'वरीयानिति योगे', 'सुकर्मयोगे', 'अधिकाषाढमासे', 'निजाश्विनमासे', 'अधिकचैत्रमासे']);

// Every tithi half, weekday, pāda and sex, with each other list stepping through its range
for (const sex of ['male', 'female', 'neutral']) for (let k = 0; k < 60; k++) for (let day = 0; day < 7; day++) for (let pada = 0; pada < 4; pada++) {
  const t = narrative({...base, karana: k, tithi: k >> 1, weekday: day, pada, star: (k + day) % 27, yoga: (k * 2 + pada) % 27, lagna: k % 12, sun: (k + day) % 12, month: {month: k % 12, kind: ['regular', 'adhika', 'nija'][day % 3]}}, {sex, gotra: GOTRAS[(k * 7 + day) % 110].name, name: 'क', father: 'ख', mother: 'ग'}).join('\n');
  assert(!/undefined|null|NaN|\{|  |, ,|,,/.test(t), t);
  assert(t.includes(PERSON[sex].birth) && !t.includes(PERSON[sex === 'male' ? 'female' : 'male'].birth));
  assert(sex === 'male' ? !/तस्या/.test(t) : sex === 'female' ? !/तस्य /.test(t) : !/तस्य/.test(t), t); n++;
}
// Gender agreement and visarga: तस्या before a voiced sound, तस्याः before प
const f = narrative(base, {sex: 'female', gotra: 'काश्यप', name: 'दीपा', father: 'राम', mother: 'सीता'});
ok(f[0].endsWith('धनुर्लग्ने, काश्यपगोत्रे कन्या जाता ।')); eq(f[1], 'तस्या नाम «दीपा» इति । तस्याः पिता «राम» इत्याख्यः, माता «सीता» इत्याख्या ।'); ok(f.at(-1) === 'जन्मकालीनग्रहस्थितिमनुसृत्य तस्या जन्मपत्रिकेयं लिख्यते ॥');
eq(narrative(base, {sex: 'female', mother: 'सीता'})[1], 'तस्या माता «सीता» इत्याख्या ।');
// Missing facts take their whole clause away
const bare = narrative({...base, saka: null, month: null, weekday: null, lagna: null, ishta: null, bhayata: null, bhabhoga: null}, {}); eq(bare.length, 2);
ok(!/शके|मासे|वासरे|लग्ने|गोत्रे|घटी/.test(bare[0].replace('शुक्लपक्षे', '')) && bare[0].endsWith('जन्माभवत् ।'));
for (const bad of [{star: 27}, {yoga: -1}, {pada: 4}, {karana: 48}, {tithi: 1.5}, {lagna: 12}]) assert.throws(() => narrative({...base, ...bad})), n++;

// Gotra: 110 separate spellings, 74 joined and 36 quoted, every one found by its own name and other spellings
eq([GOTRAS.length, new Set(GOTRAS.map(g => g.id)).size, new Set(GOTRAS.map(g => g.name)).size, GOTRAS.filter(g => !g.quoted).length], [110, 110, 110, 74]);
for (const g of GOTRAS) { ok(searchGotra(g.name)[0].id === g.id, g.name); for (const a of g.aliases) ok(searchGotra(a, 20).some(x => x.id === g.id), g.id + ' ' + a);
  ok(gotraPhrase(g.name) === (g.quoted ? '«' + g.name + '» इति प्रसिद्धे गोत्रे' : g.name + 'गोत्रे')); }
for (const [typed, want] of [['Kashyap', ['kashyapa', 'kasyapa']], ['vashistha', ['vasishtha']], ['वशिष्ठ', ['vasishtha']], ['कौडिन्य', ['kaundinya']], ['koundinya', []], ['भारद्वाज गोत्र', ['bharadvaja']], ['bhardwaj', ['bharadvaja']], ['धनञ्जय', ['dhananjaya']], ['धनन्जय', ['dhananjaya']], ['शान्डिल्य', ['shandilya']], ['आर्तिषेण', ['artishena']], ['सांकृति', ['sankriti']]]) for (const id of want) ok(searchGotra(typed).some(g => g.id === id), typed + ' ' + id);
ok(searchGotra('अत्रि')[0].name === 'अत्रि' && searchGotra('आत्रेय')[0].name === 'आत्रेय'); eq(searchGotra(''), []); eq(searchGotra('   '), []);
for (const own of ['Other Family', 'देवगोत्र', 'కుటుంబం', 'कौडिन्य', '<b>x</b>']) ok(gotraPhrase(own) === '«' + own + '» इति प्रसिद्धे गोत्रे'); // any other spelling is kept exactly
for (const bad of ['«क»', 'क\u202eख', '']) eq(gotraPhrase(bad), '');
ok(!narrative(base, {gotra: '«क»'})[0].includes('गोत्रे')); ok(!narrative(base, {name: 'क»ख'}).join().includes('क»ख'));

// Lunar month as Nepal counts it, and the added month between the halves of the true one
const amanta = {month: 7, adhika: false, nija: false, nextMonth: 8, nextAdhika: false};
eq(purnimanta(amanta, 3), {month: 7, kind: 'regular'}); eq(purnimanta(amanta, 20), {month: 8, kind: 'regular'});
eq(purnimanta({month: 4, adhika: true, nextMonth: 4}, 20), {month: 4, kind: 'adhika'}); eq(purnimanta({month: 3, adhika: false, nextMonth: 4, nextAdhika: true}, 20), {month: 4, kind: 'nija'});
eq(purnimanta({month: 4, adhika: false, nija: true, nextMonth: 5}, 2), {month: 4, kind: 'nija'}); eq(purnimanta({month: 4, adhika: false, nija: true, nextMonth: 5}, 20), {month: 5, kind: 'regular'});
eq([...Array(12)].map((_, s) => ayanaOf(s)), [0, 0, 0, 1, 1, 1, 1, 1, 1, 0, 0, 0]); eq([...Array(12)].map((_, s) => seasonOf(s)), [0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 0]);
eq([ghatiPala(0), ghatiPala(1440), ghatiPala(86399.99), ghatiPala(24 * 59)], ['०।००', '१।००', '६०।००', '०।५९']);
console.log('PASS: ' + n + ' checks of the Sanskrit statement and the gotra list');
