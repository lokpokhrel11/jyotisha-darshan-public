// SPDX-License-Identifier: AGPL-3.0-or-later
// BS dates typed on a phone's number keypad, which has no hyphen: 20500415 becomes 2050-04-15 while it is typed.
// Hyphens, slashes, dots and spaces still work for those who have them. Digits stay in the script they are typed in.
const D = '[0-9०-९]';
const value = c => /[०-९]/.test(c) ? c.charCodeAt(0) - 0x966 : Number(c);
/** Put the hyphens into a year-month-day text, as far as it has been typed. */
export function dated(text) {
  let v = text.trim().replace(/[\s./\\,–—−‑।-]+/g, '-').replace(new RegExp(`[^0-9०-९-]`, 'g'), '');
  const m = new RegExp(`^(${D}{4})-?(.*)$`).exec(v);
  if (!m) return v;
  const zero = /[०-९]/.test(m[1][0]) ? '०' : '0';
  let rest = m[2], month, day;
  const cut = rest.indexOf('-');
  if (cut === 0) rest = rest.slice(1);
  if (cut > 0) { month = rest.slice(0, cut); day = rest.slice(cut + 1); if (month.length === 1) month = zero + month; }
  else if (rest.length && value(rest[0]) > 1) { month = zero + rest[0]; day = rest.slice(1); }   // no month begins with 2 to 9
  else if (rest.length >= 2) { month = rest.slice(0, 2); day = rest.slice(2); }
  else return m[1] + '-' + rest;
  return m[1] + '-' + month + '-' + day.replace(/-/g, '').slice(0, 2);
}
export function dateKeys(input) {
  input.addEventListener('input', e => {
    // Deleting and correcting in the middle are left alone.
    if (/^delete/.test(e.inputType || '') || (input.selectionStart !== null && input.selectionStart !== input.value.length)) return;
    const next = dated(input.value);
    if (next !== input.value) { input.value = next; try { input.setSelectionRange(next.length, next.length); } catch (_) {} }
  }, true);
  // A date finished by hand, such as 2050/4/5, is tidied on leaving the box.
  input.addEventListener('change', () => { const v = dated(input.value); if (new RegExp(`^${D}{4}-${D}{2}-${D}{1,2}$`).test(v)) input.value = v; }, true);
}
