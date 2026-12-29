// SPDX-License-Identifier: AGPL-3.0-or-later
// Time entry as separate hour / minute / second / AM-PM menus.
// The original input stays in the form as a hidden field holding 24-hour HH:MM:SS
// (or YYYY-MM-DDTHH:MM:SS), so every reader of form values is unchanged.
import {L, lang} from './i18n.js';

const pad = n => String(n).padStart(2, '0');
const digits = s => lang === 'ne' ? String(s).replace(/[0-9]/g, d => '०१२३४५६७८९'[d]) : String(s);
const toAscii = s => String(s || '').replace(/[०-९]/g, d => '०१२३४५६७८९'.indexOf(d));
const INCOMPLETE = '--';

function option(select, value, text) {
  const o = document.createElement('option');
  o.value = value; o.textContent = text; select.append(o);
}

function build(src, {seconds = true, withDate = false, required = false} = {}) {
  const label = src.closest('label');
  const name = (label?.firstChild?.nodeType === 3 ? label.firstChild.textContent : '').trim();
  const desc = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value');
  const describedBy = src.getAttribute('aria-describedby');
  src.type = 'hidden';
  src.removeAttribute('required');
  src.removeAttribute('placeholder');
  src.removeAttribute('aria-describedby');

  const box = document.createElement('span');
  box.className = 'tp' + (withDate ? ' tp-dt' : '');
  box.setAttribute('data-no-i18n', '');
  const date = withDate ? document.createElement('input') : null;
  if (date) { date.type = 'date'; date.className = 'tp-date'; }
  const hour = document.createElement('select'), minute = document.createElement('select');
  const second = seconds ? document.createElement('select') : null, period = document.createElement('select');
  hour.className = 'tp-h'; minute.className = 'tp-m'; period.className = 'tp-p';
  if (second) second.className = 'tp-s';
  if (required) { hour.required = true; period.required = true; }
  if (describedBy) hour.setAttribute('aria-describedby', describedBy);
  const row = document.createElement('span'); row.className = 'tp-row';
  const sep = () => { const s = document.createElement('span'); s.className = 'tp-sep'; s.textContent = ':'; s.setAttribute('aria-hidden', 'true'); return s; };
  row.append(hour, sep(), minute);
  if (second) row.append(sep(), second);
  row.append(period);
  if (date) box.append(date);
  box.append(row);
  src.after(box);

  const fill = () => {
    const keep = [hour.value, minute.value, second?.value, period.value];
    for (const s of [hour, minute, second, period]) if (s) s.replaceChildren();
    option(hour, '', L('घण्टा', 'Hour', 'घंटा'));
    for (let h = 1; h <= 12; h++) option(hour, String(h), digits(h));
    option(minute, '', L('मिनेट', 'Min', 'मिनट'));
    for (let m = 0; m < 60; m++) option(minute, pad(m), digits(pad(m)));
    if (second) { option(second, '', L('सेकेन्ड', 'Sec', 'सेकंड')); for (let x = 0; x < 60; x++) option(second, pad(x), digits(pad(x))); }
    option(period, '', '—');
    option(period, 'am', L('पूर्वाह्न', 'AM', 'पूर्वाह्न'));
    option(period, 'pm', L('अपराह्न', 'PM', 'अपराह्न'));
    [hour.value, minute.value] = keep;
    if (second) second.value = keep[2];
    period.value = keep[3];
    const lbl = part => (name ? name + ': ' : '') + part;
    hour.setAttribute('aria-label', lbl(L('घण्टा', 'hour', 'घंटा')));
    minute.setAttribute('aria-label', lbl(L('मिनेट', 'minute', 'मिनट')));
    second?.setAttribute('aria-label', lbl(L('सेकेन्ड', 'second', 'सेकंड')));
    period.setAttribute('aria-label', lbl(L('पूर्वाह्न वा अपराह्न', 'AM or PM', 'पूर्वाह्न या अपराह्न')));
    date?.setAttribute('aria-label', lbl(L('मिति (ई.सं.)', 'date (AD)', 'तिथि (ईस्वी)')));
  };

  // hidden field → menus
  const show = value => {
    let d = '', t = toAscii(value).trim();
    if (withDate) [d, t = ''] = t.split('T');
    if (date) date.value = /^\d{4}-\d{2}-\d{2}$/.test(d) ? d : '';
    const m = /^(\d{1,2}):(\d{2})(?::(\d{2}))?$/.exec(t);
    if (!m || +m[1] > 23) { hour.value = minute.value = period.value = ''; if (second) second.value = ''; return; }
    const h = +m[1];
    hour.value = String(h % 12 || 12); minute.value = m[2]; period.value = h < 12 ? 'am' : 'pm';
    if (second) second.value = m[3] || '00';
  };
  // menus → hidden field
  const compose = () => {
    const any = hour.value || minute.value || (second && second.value) || period.value || (date && date.value);
    if (!any) return '';
    if (!hour.value || !period.value || (date && !date.value)) return INCOMPLETE;
    if (!minute.value) minute.value = '00';
    if (second && !second.value) second.value = '00';
    const h = (+hour.value % 12) + (period.value === 'pm' ? 12 : 0);
    const t = pad(h) + ':' + minute.value + ':' + (second ? second.value : '00');
    return date ? date.value + 'T' + t : t;
  };

  Object.defineProperty(src, 'value', {
    configurable: true,
    get() { return desc.get.call(this); },
    set(v) { desc.set.call(this, v); show(v); }
  });
  const initial = src.getAttribute('value') || '';
  src.form?.addEventListener('reset', () => { src.value = initial; });
  const update = () => {
    desc.set.call(src, compose());
    src.dispatchEvent(new Event('input', {bubbles: true}));
    src.dispatchEvent(new Event('change', {bubbles: true}));
  };
  for (const c of [date, hour, minute, second, period]) c?.addEventListener('change', update);
  fill(); show(desc.get.call(src));
  window.addEventListener('langchange', fill);
}

export function initTimePickers(specs) {
  for (const [el, opts] of specs) if (el && !el.dataset.tp) { el.dataset.tp = '1'; build(el, opts); }
}

// Iṣṭakāla as three menus: ghaṭī : pala : vipala (each 0–59). Hidden field holds "G:P:V".
export function initIshtaPicker(src) {
  if (!src || src.dataset.tp) return;
  src.dataset.tp = '1';
  const label = src.closest('label');
  const name = (label?.firstChild?.nodeType === 3 ? label.firstChild.textContent : '').trim();
  const desc = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value');
  const describedBy = src.getAttribute('aria-describedby');
  src.type = 'hidden'; src.removeAttribute('aria-describedby');
  const box = document.createElement('span'); box.className = 'tp tp-ishta'; box.setAttribute('data-no-i18n', '');
  const row = document.createElement('span'); row.className = 'tp-row';
  const parts = ['g', 'p', 'v'].map(k => { const s = document.createElement('select'); s.className = 'tp-i' + k; return s; });
  const [g, p, v] = parts;
  if (describedBy) g.setAttribute('aria-describedby', describedBy);
  const sep = () => { const s = document.createElement('span'); s.className = 'tp-sep'; s.textContent = ':'; s.setAttribute('aria-hidden', 'true'); return s; };
  row.append(g, sep(), p, sep(), v); box.append(row); src.after(box);
  const words = () => [L('घडी', 'Ghaṭī', 'घड़ी'), L('पला', 'Pala', 'पल'), L('विपला', 'Vipala', 'विपल')];
  const fill = () => {
    const keep = parts.map(s => s.value); const w = words();
    parts.forEach((s, i) => {
      s.replaceChildren(); option(s, '', w[i]);
      for (let n = 0; n < 60; n++) option(s, String(n), digits(n) + ' ' + w[i]);
      s.value = keep[i];
      s.setAttribute('aria-label', (name ? name + ': ' : '') + w[i]);
    });
  };
  const show = value => {
    const m = /^(\d{1,2}):(\d{1,2}):(\d{1,2})$/.exec(toAscii(value).trim());
    if (!m || +m[1] > 59 || +m[2] > 59 || +m[3] > 59) { parts.forEach(s => { s.value = ''; }); return; }
    parts.forEach((s, i) => { s.value = String(+m[i + 1]); });
  };
  const compose = () => {
    if (!parts.some(s => s.value)) return '';
    if (!g.value) return INCOMPLETE;
    if (!p.value) p.value = '0';
    if (!v.value) v.value = '0';
    return parts.map(s => s.value).join(':');
  };
  Object.defineProperty(src, 'value', { configurable: true, get() { return desc.get.call(this); }, set(x) { desc.set.call(this, x); show(x); } });
  src.form?.addEventListener('reset', () => { src.value = ''; });
  const update = () => { desc.set.call(src, compose()); src.dispatchEvent(new Event('input', { bubbles: true })); src.dispatchEvent(new Event('change', { bubbles: true })); };
  parts.forEach(s => s.addEventListener('change', update));
  fill(); show(desc.get.call(src));
  window.addEventListener('langchange', fill);
}
