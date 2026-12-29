// SPDX-License-Identifier: AGPL-3.0-or-later
// Spelling helpers for Nepali place names. They let इटहरी, Itahari and Itshari reach the same place.
export const normalize = value => value.toLowerCase().normalize('NFD')
  .replace(/\p{Script=Latin}\p{M}+/gu, letter => letter[0])
  .replace(/[^\p{L}\p{M}\p{N}]+/gu, ' ').trim();
export const compact = value => normalize(value).replaceAll(' ', '');

const CONSONANT = {'क':'k','ख':'k','ग':'g','घ':'g','ङ':'ng','च':'c','छ':'c','ज':'j','झ':'j','ञ':'n','ट':'t','ठ':'t','ड':'d','ढ':'d','ण':'n','त':'t','थ':'t',
  'द':'d','ध':'d','न':'n','प':'p','फ':'p','ब':'b','भ':'b','म':'m','य':'y','र':'r','ल':'l','व':'b','श':'s','ष':'s','स':'s','ह':'h'};
const VOWEL = {'इ':'i','ई':'i','उ':'u','ऊ':'u','ए':'e','ऐ':'e','ओ':'o','औ':'o','ऋ':'ri','ि':'i','ी':'i','ु':'u','ू':'u','े':'e','ै':'e','ो':'o','ौ':'o','ृ':'ri','ं':'n'};
export const isDevanagari = value => /[\u0900-\u097f]/.test(value);

// A sound key: aspiration, vowel length, the inherent "a" and common spelling variants are ignored.
export function soundKey(value) {
  let s;
  if (isDevanagari(value)) {
    s = value.normalize('NFC').replace(/गा(उँ|ँउ|उ|ऊँ|ऊ|व)/g, 'गौ').replace(/क्ष/g, 'छ').replace(/ज्ञ/g, 'ग्य');
    s = [...s.normalize('NFD')].map(c => CONSONANT[c] ?? VOWEL[c] ?? '').join('');
    s = s.replace(/gu$/, 'go');
  } else {
    s = compact(value).replace(/ga+(un|on|u|o|wn|w)(?=$)/, 'go').replace(/ksh/g, 'c').replace(/ch+/g, 'c').replace(/sh/g, 's').replace(/ph|f/g, 'p')
      .replace(/([bcdgjkt])h/g, '$1').replace(/[vw]/g, 'b').replace(/z/g, 'j').replace(/q/g, 'k').replace(/x/g, 'ks')
      .replace(/ee/g, 'i').replace(/oo/g, 'u').replace(/a[iy]/g, 'e').replace(/a[uw]|ou/g, 'o').replace(/a/g, '');
  }
  return s.replace(/y$/, 'i').replace(/n(?=[pbm])/g, 'm').replace(/(.)\1+/g, '$1');
}

// Number of single-letter changes between two words; stops early above the limit.
export function distance(a, b, limit) {
  if (Math.abs(a.length - b.length) > limit) return limit + 1;
  let previous = Array.from({length: b.length + 1}, (_, i) => i), before;
  for (let i = 1; i <= a.length; i++) {
    const row = [i]; let least = i;
    for (let j = 1; j <= b.length; j++) {
      row[j] = Math.min(previous[j] + 1, row[j - 1] + 1, previous[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) row[j] = Math.min(row[j], before[j - 2] + 1);
      least = Math.min(least, row[j]);
    }
    if (least > limit) return limit + 1;
    before = previous; previous = row;
  }
  return previous[b.length];
}
