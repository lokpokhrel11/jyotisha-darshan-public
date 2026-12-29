// SPDX-License-Identifier: AGPL-3.0-or-later
// कुण्डली मिलान: aṣṭakūṭa (36 guṇa), nāḍī and bhakūṭa doṣa, and maṅgala (bhauma) doṣa.
// Pure calculation, no page code, so it can be tested on its own. Nakṣatra 0 = Aśvinī … 26 = Revatī;
// sign 0 = Meṣa … 11 = Mīna; planet 0 Sun, 1 Moon, 2 Mars, 3 Mercury, 4 Jupiter, 5 Venus, 6 Saturn, 7 Rāhu, 8 Ketu.
// Where traditions use different tables (vaśya, gaṇa, the parihāras), the common North Indian table is used
// and the report says so.

export const GANA = [0,1,2,1,0,1,0,0,2,2,1,1,0,2,0,2,0,2,2,1,1,0,2,2,1,1,0];   // 0 deva, 1 manuṣya, 2 rākṣasa
export const NADI = [0,1,2,2,1,0,0,1,2,2,1,0,0,1,2,2,1,0,0,1,2,2,1,0,0,1,2];   // 0 ādi, 1 madhya, 2 antya
export const YONI = [0,1,2,3,3,4,5,2,5,6,6,7,8,9,8,9,10,10,4,11,12,11,13,0,13,7,1];
export const VARNA = [1,2,3,0,1,2,3,0,1,2,3,0];                                 // by Moon sign: 0 brāhmaṇa … 3 śūdra
export const RULER = [2,5,3,1,0,3,5,2,4,6,6,4];

// Vaśya class of the Moon: 0 catuṣpada, 1 mānava, 2 jalacara, 3 vanacara, 4 kīṭa. Dhanu and Makara change at 15°.
export const vashyaClass = (sign, deg) => sign === 8 ? (deg < 15 ? 1 : 0) : sign === 9 ? (deg < 15 ? 0 : 2) : [0,0,1,2,3,1,1,4,0,0,1,2][sign];
// Rows: bride's class; columns: groom's class.
const VASHYA = [[2,1,1,1.5,1],[1,2,1.5,0,1],[1,1.5,2,1,1],[0,0,0,2,0],[1,1,1,0,2]];
// Yoni: 0 horse, 1 elephant, 2 ram, 3 serpent, 4 dog, 5 cat, 6 rat, 7 cow, 8 buffalo, 9 tiger, 10 deer, 11 monkey, 12 mongoose, 13 lion.
export const YONI_SCORE = [
  [4,2,2,3,2,2,2,1,0,1,3,3,2,1],[2,4,3,3,2,2,2,2,3,1,2,3,2,0],[2,3,4,2,1,2,1,3,3,1,2,0,3,1],[3,3,2,4,2,1,1,1,1,2,2,2,0,2],
  [2,2,1,2,4,2,1,2,2,1,0,2,1,1],[2,2,2,1,2,4,0,2,2,1,3,3,2,1],[2,2,1,1,1,0,4,2,2,2,2,2,1,2],[1,2,3,1,2,2,2,4,3,0,3,2,2,1],
  [0,3,3,1,2,2,2,3,4,1,2,2,2,1],[1,1,1,2,1,1,2,0,1,4,1,1,2,1],[3,2,2,2,0,3,2,3,2,1,4,2,2,1],[3,3,0,2,2,3,2,2,2,1,2,4,3,2],
  [2,2,3,0,1,2,1,2,2,2,2,3,4,2],[1,0,1,2,1,1,2,1,1,1,1,2,2,4]];
// Natural friendship of the seven sign lords: 2 friend, 1 neutral, 0 enemy (row looks at column).
const FRIEND = [
  [2,2,2,1,2,0,0],   // Sun
  [2,2,1,2,1,1,1],   // Moon
  [2,2,2,0,2,1,1],   // Mars
  [2,0,1,2,1,2,1],   // Mercury
  [2,2,2,0,2,0,1],   // Jupiter
  [0,0,1,2,1,2,2],   // Venus
  [0,0,0,2,1,2,2]];  // Saturn
// Rows: groom's gaṇa; columns: bride's gaṇa.
const GANA_SCORE = [[6,6,1],[5,6,0],[1,0,6]];

export const relation = (a, b) => a === b ? 'same' : ['enemy', 'neutral', 'friend'][FRIEND[a][b]];

function maitri(a, b) {
  if (a === b) return 5;
  const x = FRIEND[a][b], y = FRIEND[b][a], key = [x, y].sort().join('');
  return {'22': 5, '12': 4, '11': 3, '02': 1, '01': 0.5, '00': 0}[key];
}
// Count from one nakṣatra (or sign) to another, both counted: the same one is 1.
const count = (from, to, n) => ((to - from + n) % n) + 1;
const taraGood = n => ![3, 5, 7].includes(n % 9);

// A person's Moon: {nak, pada, sign, deg}. Returns the eight kūṭas and the total.
export function ashtakoota(groom, bride) {
  const gv = VARNA[groom.sign], bv = VARNA[bride.sign];
  const gV = vashyaClass(groom.sign, groom.deg), bV = vashyaClass(bride.sign, bride.deg);
  const toGroom = count(bride.nak, groom.nak, 27), toBride = count(groom.nak, bride.nak, 27);
  const tara = (taraGood(toGroom) ? 1.5 : 0) + (taraGood(toBride) ? 1.5 : 0);
  const gl = RULER[groom.sign], bl = RULER[bride.sign];
  const bhakootCount = count(bride.sign, groom.sign, 12);
  const bhakootBad = [2, 12, 5, 9, 6, 8].includes(bhakootCount);
  const kootas = [
    {id: 'varna', max: 1, score: gv <= bv ? 1 : 0, groom: gv, bride: bv},
    {id: 'vashya', max: 2, score: VASHYA[bV][gV], groom: gV, bride: bV},
    {id: 'tara', max: 3, score: tara, groom: toGroom, bride: toBride},
    {id: 'yoni', max: 4, score: YONI_SCORE[YONI[groom.nak]][YONI[bride.nak]], groom: YONI[groom.nak], bride: YONI[bride.nak]},
    {id: 'maitri', max: 5, score: maitri(gl, bl), groom: gl, bride: bl},
    {id: 'gana', max: 6, score: GANA_SCORE[GANA[groom.nak]][GANA[bride.nak]], groom: GANA[groom.nak], bride: GANA[bride.nak]},
    {id: 'bhakoot', max: 7, score: bhakootBad ? 0 : 7, groom: groom.sign, bride: bride.sign, count: bhakootCount, back: count(groom.sign, bride.sign, 12)},
    {id: 'nadi', max: 8, score: NADI[groom.nak] === NADI[bride.nak] ? 0 : 8, groom: NADI[groom.nak], bride: NADI[bride.nak]}];
  const total = kootas.reduce((s, k) => s + k.score, 0);
  // Commonly cited exceptions (not from the course notes; the report marks them as common practice).
  const nadiDosha = kootas[7].score === 0, bhakootDosha = bhakootBad;
  const nadiExceptions = !nadiDosha ? [] : [
    groom.sign === bride.sign && groom.nak !== bride.nak && 'sameSignOtherNak',
    groom.nak === bride.nak && groom.sign !== bride.sign && 'sameNakOtherSign',
    groom.nak === bride.nak && groom.pada !== bride.pada && 'sameNakOtherPada'].filter(Boolean);
  const bhakootExceptions = !bhakootDosha ? [] : [
    gl === bl && 'sameLord',
    gl !== bl && FRIEND[gl][bl] === 2 && FRIEND[bl][gl] === 2 && 'friendLords'].filter(Boolean);
  return {kootas, total, nadiDosha, bhakootDosha, nadiExceptions, bhakootExceptions, ganaZero: kootas[5].score === 0};
}

// Traditional reading of the total (out of 36).
export const band = total => total < 18 ? 'low' : total < 25 ? 'fair' : total < 33 ? 'good' : 'best';

// Maṅgala doṣa from the classical ślokas: Mars in 1, 4, 7, 8 or 12 counted from the lagna.
// The 2nd house appears in another passage, and counting from the Moon or Venus is left open, so those are
// reported for reference only. signs: sign of each planet 0–8; asc: lagna sign.
export function mangala(asc, signs) {
  const house = (from, s) => ((s - from + 12) % 12) + 1;
  const marsFrom = from => house(from, signs[2]);
  const CORE = [1, 4, 7, 8, 12];
  const fromLagna = marsFrom(asc), fromMoon = marsFrom(signs[1]), fromVenus = marsFrom(signs[5]);
  const dosha = CORE.includes(fromLagna);
  const h = p => house(asc, signs[p]);
  // Jupiter's full aspects: 5th, 7th and 9th from itself.
  const jupiterSees = [5, 7, 9].includes(house(signs[4], signs[2]));
  const cancels = [
    [1, 4, 7, 9, 12].includes(h(6)) && 'saturn',
    h(1) === 2 && h(5) === 2 && 'moonVenus2',
    jupiterSees && 'jupiterAspect',
    [1, 4, 7, 10].includes(h(7)) && 'rahuKendra',
    signs[2] === signs[7] && 'marsRahu'].filter(Boolean);
  return {fromLagna, fromMoon, fromVenus, dosha, second: fromLagna === 2,
    moonDosha: CORE.includes(fromMoon), venusDosha: CORE.includes(fromVenus), cancels};
}

// A length in years as years, months and days (12 months of 30 days). Rounded once, as a whole number of days,
// so 29.6 days becomes a month and "30 days" is never written.
export function splitYears(years) {
  const days = Math.round(years * 360);
  return [Math.floor(days / 360), Math.floor(days % 360 / 30), days % 30];
}
// Today's date on this device's own calendar (toISOString would give the date in Greenwich).
export function todayLocal() {
  const d = new Date(), two = n => String(n).padStart(2, '0');
  return d.getFullYear() + '-' + two(d.getMonth() + 1) + '-' + two(d.getDate());
}

// Which period is running: from its start, included, to its end, not included. -1 before birth and after the last one.
// Every place that says "current" or "running" asks here.
export function runningIndex(list, now = Date.now()) {
  return list.findIndex(p => p.start <= now && now < p.end);
}

// birthMs is the true moment of birth (UTC), so every end is a true moment and can be compared with now.
// Viṃśottarī mahādaśā sequence from birth: lord order Ketu, Venus, Sun, Moon, Mars, Rāhu, Jupiter, Saturn, Mercury.
export const DASHA_ORDER = [8,5,0,1,2,7,4,6,3], DASHA_YEARS = [7,20,6,10,7,18,16,19,17];
export function mahadashas(nak, fraction, birthMs) {
  const year = 365.25 * 864e5, out = [];
  let t = birthMs;
  for (let i = 0; i < 10; i++) {
    const k = (nak + i) % 9, span = DASHA_YEARS[k] * (i === 0 ? 1 - fraction : 1);
    out.push({lord: DASHA_ORDER[k], start: t, end: t + span * year});
    t += span * year;
  }
  return out;
}
