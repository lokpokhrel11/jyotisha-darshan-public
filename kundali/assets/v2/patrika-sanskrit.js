// SPDX-License-Identifier: AGPL-3.0-or-later
// The Sanskrit birth statement of the janmapatrikā. Text only: every number and name comes from the chart on screen.
// Based on Lok Pokhrel's Janmapatrika Sanskrit Package v2, reviewed before use. What was changed, and why, is in
// dev/kundali/docs/patrika/SANSKRIT-REVIEW.md. Indexes are zero-based, as everywhere else in the app.
import {gotraPhrase, badText} from './gotras.js';
const w = s => s.split(' ');
const T = w('प्रतिपदि द्वितीयायां तृतीयायां चतुर्थ्यां पञ्चम्यां षष्ठ्यां सप्तम्यां अष्टम्यां नवम्यां दशम्यां एकादश्यां द्वादश्यां त्रयोदश्यां चतुर्दश्यां');
const STARS = w('अश्विनी भरणी कृत्तिका रोहिणी मृगशिरो आर्द्रा पुनर्वसु पुष्य आश्लेषा मघा पूर्वफल्गुनी उत्तरफल्गुनी हस्त चित्रा स्वाती विशाखा अनुराधा ज्येष्ठा मूल पूर्वाषाढा उत्तराषाढा श्रवण धनिष्ठा शतभिषा पूर्वभाद्रपदा उत्तरभाद्रपदा रेवती');
const YOGAS = w('विष्कुम्भ प्रीति आयुष्मान् सौभाग्य शोभन अतिगण्ड सुकर्म धृति शूल गण्ड वृद्धि ध्रुव व्याघात हर्षण वज्र सिद्धि व्यतीपात वरीयान् परिघ शिव सिद्ध साध्य शुभ शुक्ल ब्रह्म इन्द्र वैधृति');
const MOVING = w('बव बालव कौलव तैतिल गर वणिज विष्टि');
const MONTHS = w('चैत्र वैशाख ज्येष्ठ आषाढ श्रावण भाद्रपद आश्विन कार्तिक मार्गशीर्ष पौष माघ फाल्गुन');
export const FORMS = Object.freeze({
  paksha: ['शुक्लपक्षे', 'कृष्णपक्षे'],
  tithi: [...T, 'पूर्णिमायां', ...T, 'अमावास्यायां'].map(x => x === 'प्रतिपदि' ? x : x + ' तिथौ'),
  weekday: w('रविवासरे सोमवासरे मङ्गलवासरे बुधवासरे गुरुवासरे शुक्रवासरे शनिवासरे'),
  star: STARS.map(x => x + 'नक्षत्रस्य'),
  pada: w('प्रथमचरणे द्वितीयचरणे तृतीयचरणे चतुर्थचरणे'),
  // Stems in -मान्/-यान् are named, not compounded: आयुष्मान् + इति → आयुष्मानिति.
  yoga: YOGAS.map(x => /न्$/.test(x) ? x.replace(/न्$/, 'निति योगे') : x + 'योगे'),
  karana: ['किंस्तुघ्न', ...Array(8).fill(MOVING).flat(), 'शकुनि', 'चतुष्पद', 'नाग'].map(x => x + 'करणे'),
  ayana: w('उत्तरायणे दक्षिणायने'),
  season: w('वसन्ते ग्रीष्मे वर्षासु शरदि हेमन्ते शिशिरे'),
  month: MONTHS.map(x => x + 'मासे'),
  // अधिक/निज join the month with vowel sandhi: अधिकाषाढमासे, निजाश्विनमासे.
  leap: ['अधिक', 'निज'].map(p => MONTHS.map(x => (x[0] === 'आ' ? p + 'ा' + x.slice(1) : p + x) + 'मासे')),
  lagna: w('मेषलग्ने वृषभलग्ने मिथुनलग्ने कर्कटलग्ने सिंहलग्ने कन्यालग्ने तुलालग्ने वृश्चिकलग्ने धनुर्लग्ने मकरलग्ने कुम्भलग्ने मीनलग्ने')
});
export const PERSON = Object.freeze({
  male: {birth: 'कुमारो जातः', of: 'तस्य ', wish: 'स दीर्घजीवी भवतु ।'},
  female: {birth: 'कन्या जाता', of: 'तस्या ', wish: 'सा दीर्घजीविनी भवतु ।'},
  neutral: {birth: 'जन्माभवत्', of: '', wish: 'कल्याणमस्तु ।'}
});
const deva = s => String(s).replace(/[0-9]/g, d => '०१२३४५६७८९'[d]);

/** Nepal counts lunar months from full moon to full moon, so the dark half carries the name of the month that follows.
 *  An added month keeps its name in both halves, between the two halves of the true (nija) month. */
export function purnimanta(lunar, tithi) {
  const dark = tithi >= 15;
  if (lunar.adhika) return {month: lunar.month, kind: 'adhika'};
  if (dark) return {month: lunar.nextMonth ?? (lunar.month + 1) % 12, kind: lunar.nextAdhika ? 'nija' : 'regular'};
  return {month: lunar.month, kind: lunar.nija ? 'nija' : 'regular'};
}
/** Ayana and season from the Sun's sidereal sign, as in Nepali almanacs: uttarāyaṇa from Makara, vasanta = Mīna and Meṣa. */
export const ayanaOf = sun => sun >= 9 || sun <= 2 ? 0 : 1;
export const seasonOf = sun => Math.floor(((sun + 1) % 12) / 2);
export const ghatiPala = seconds => { const half = Math.round(seconds * 5); return deva(Math.floor(half / 7200)) + '।' + deva(String(Math.floor(half % 7200 / 120)).padStart(2, '0')); };

const within = (name, i) => { const list = FORMS[name]; if (!Number.isInteger(i) || i < 0 || i >= list.length) throw RangeError(name); return list[i]; };
/** c: chart facts by index. p: what the family typed for this one record. Returns paragraphs; a clause without a fact is left out whole. */
export function narrative(c, p = {}) {
  if (Math.floor(c.karana / 2) !== c.tithi) throw RangeError('karana');
  const sex = Object.hasOwn(PERSON, p.sex) ? p.sex : 'neutral', person = PERSON[sex];
  const time = [];
  if (c.saka) time.push('चान्द्रे विक्रमसंवत्सरे ' + deva(c.saka + 135), 'शालिवाहनशके ' + deva(c.saka));
  if (c.sun !== undefined && c.sun !== null) time.push(FORMS.ayana[ayanaOf(c.sun)], FORMS.season[seasonOf(c.sun)]);
  if (c.month) time.push(c.month.kind === 'regular' ? within('month', c.month.month) : FORMS.leap[c.month.kind === 'adhika' ? 0 : 1][c.month.month]);
  time.push(FORMS.paksha[c.tithi < 15 ? 0 : 1], within('tithi', c.tithi));
  if (c.weekday !== null && c.weekday !== undefined) time.push(within('weekday', c.weekday));
  time.push(within('star', c.star) + ' ' + within('pada', c.pada), within('yoga', c.yoga), within('karana', c.karana));
  if (c.lagna !== null && c.lagna !== undefined) time.push(within('lagna', c.lagna));
  const gotra = p.gotra ? gotraPhrase(p.gotra) : '';
  if (gotra) time.push(gotra);
  const out = ['स्वस्ति श्रीः । ' + time.join(', ') + ' ' + person.birth + ' ।'];
  // Family names are quoted as they are written, in the nominative, so no name is ever bent into a Sanskrit case.
  const said = v => { const t = String(v || '').trim(); return t && !badText(t) ? '«' + t + '»' : ''; };
  const own = [said(p.name) && 'नाम ' + said(p.name) + ' इति', said(p.ritualName) && 'नामकरणे दत्तं नाम ' + said(p.ritualName) + ' इति'].filter(Boolean);
  const kin = [['father', 'पिता', 'इत्याख्यः'], ['mother', 'माता', 'इत्याख्या'], ['grandfather', 'पितामहः', 'इत्याख्यः'], ['grandmother', 'पितामही', 'इत्याख्या'], ['greatGrandfather', 'प्रपितामहः', 'इत्याख्यः']]
    .map(([k, word, called]) => said(p[k]) && word + ' ' + said(p[k]) + ' ' + called).filter(Boolean);
  const lines = [own.join(', '), kin.join(', ')].filter(Boolean);
  // नाम begins with a nasal and पिता with a hard consonant: तस्या नाम, but तस्याः पिता.
  if (lines.length) out.push(lines.map(t => (sex === 'female' && /^[पक]/.test(t) ? 'तस्याः ' : person.of) + t + ' ।').join(' '));
  const spans = [c.ishta !== null && c.ishta !== undefined && 'सूर्योदयादिष्टकालो घटीपलात्मकः ' + ghatiPala(c.ishta), c.bhayata !== null && c.bhayata !== undefined && 'भयातं घटीपलात्मकं ' + ghatiPala(c.bhayata), c.bhabhoga && 'भभोगो घटीपलात्मकः ' + ghatiPala(c.bhabhoga)].filter(Boolean);
  if (spans.length) out.push(spans.join(', ') + ' ।');
  out.push('जन्मकालीनग्रहस्थितिमनुसृत्य ' + person.of + 'जन्मपत्रिकेयं लिख्यते ॥');
  return out;
}
