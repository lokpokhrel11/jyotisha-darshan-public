// SPDX-License-Identifier: AGPL-3.0-or-later
// Only when the visitor ticks "this is my own device": keeps the birth details, the open chart, the open sections and
// the place on the page in this browser, so that leaving for another website loses nothing. Unticked, nothing is written.
// Nothing here is ever sent anywhere.
const KEY = 'kundali-resume-v1', ALLOW = 'kundali-keep';
const get = k => { try { return localStorage.getItem(k); } catch (_) { return null; } };
const set = (k, v) => { try { localStorage.setItem(k, v); return true; } catch (_) { return false; } };
const del = k => { try { localStorage.removeItem(k); } catch (_) {} };
const read = () => { try { const v = JSON.parse(get(KEY) || 'null'); return v && v.v === 1 ? v : null; } catch (_) { return null; } };
const wait = (test, ms) => new Promise(done => { const end = Date.now() + ms; (function look() { const r = test(); if (r || Date.now() > end) done(r || null); else setTimeout(look, 60); })(); });
const entries = f => Object.fromEntries([...new FormData(f)].filter(([, v]) => typeof v === 'string').map(([k, v]) => [k, v.slice(0, 180)]));

export function startResume({failed, form, getCurrent, exportChart, openChart, practice, syncMode, milan, showTab}) {
  const byId = id => document.getElementById(id), generate = byId('generate'), milanForm = byId('milanForm'), ticks = [...document.querySelectorAll('[data-keep]')];
  let busy = true, cleared = false, timer = 0, unopened = false;
  const allowed = () => get(ALLOW) === '1';
  const show = () => { for (const t of ticks) t.checked = allowed(); };
  const sections = () => [...byId('results').querySelectorAll('details')];
  const typed = f => f && [...f.querySelectorAll('input:not([type=checkbox]):not([type=radio])')].some(i => !i.disabled && i.value !== i.defaultValue);
  function save() {
    clearTimeout(timer);
    if (busy || cleared || !allowed() || practice()) return;   // a practice chart never replaces real work
    const cur = getCurrent(), made = !!milan.get(), state = {v: 1};
    if (cur) state.chart = exportChart(); else if (typed(form)) state.draft = entries(form);
    if (milanForm && (made || typed(milanForm))) state.milan = {values: entries(milanForm), made, places: ['groom', 'bride'].map(w => { const s = byId(w + 'PlaceChoice'); return s && !s.hidden ? s.selectedOptions[0]?.text || '' : ''; })};
    // Everything was emptied by hand, so nothing should come back. Work that could not be reopened is left as it was.
    if (!state.chart && !state.draft && !state.milan) { if (!unopened) del(KEY); return; }
    unopened = false;
    state.tab = document.body.dataset.tab || 'kundali'; state.y = Math.round(window.scrollY);
    if (cur) state.open = sections().map(d => d.open ? 1 : 0);
    set(KEY, JSON.stringify(state));
  }
  const soon = () => { clearTimeout(timer); timer = setTimeout(save, 400); };
  for (const t of ['input', 'change', 'click', 'toggle']) document.addEventListener(t, soon, true);
  window.addEventListener('chartready', soon);
  window.addEventListener('scroll', soon, {passive: true});
  window.addEventListener('pagehide', save);
  document.addEventListener('visibilitychange', () => { if (document.hidden) save(); });
  for (const t of ticks) {
    t.addEventListener('input', e => e.stopPropagation());   // the tick is not part of the birth details
    t.addEventListener('change', e => { e.stopPropagation(); if (t.checked) { if (set(ALLOW, '1')) save(); } else { del(ALLOW); del(KEY); } show(); });
  }
  for (const f of document.forms) f.addEventListener('reset', () => setTimeout(show));
  // Clearing ends the permission too: the next person on this device starts from nothing.
  for (const b of document.querySelectorAll('[data-clear-all]')) b.addEventListener('click', () => { cleared = true; clearTimeout(timer); del(KEY); del(ALLOW); }, true);

  async function pair(s) {
    for (const [k, v] of Object.entries(s.values)) { const c = milanForm.elements.namedItem(k); if (c && 'value' in c && c.type !== 'radio') c.value = v; }
    for (const w of ['groom', 'bride']) milanForm.elements[w + 'Cal'].dispatchEvent(new Event('change'));
    if (!s.made) return;
    const go = milanForm.querySelector('button[type=submit]');
    // A birthplace with several matches asks once; the earlier answer is given again.
    for (let i = 0; i < 3 && !milan.get(); i++) {
      if (i) { let found = false; ['groom', 'bride'].forEach((w, n) => { const c = byId(w + 'PlaceChoice'), o = [...c.options].find(x => x.text === s.places[n] && x.value !== ''); if (!c.hidden && o && c.value === '') { c.value = o.value; found = true; } }); if (!found) break; }
      milanForm.requestSubmit(); await wait(() => !go.disabled, 30000);
    }
  }
  async function back(s) {
    unopened = true;
    if (!await wait(() => !generate.disabled, 60000)) return;
    if (getCurrent() || typed(form)) return;   // new work has already begun
    if (s.milan && milanForm) await pair(s.milan);
    if (s.chart) {
      openChart(s.chart, true);
      if (!await wait(() => getCurrent() || (!generate.disabled && failed()), 60000) || !getCurrent()) return;
      sections().forEach((d, i) => { if (s.open && i < s.open.length) d.open = !!s.open[i]; });
    } else if (s.draft) {
      for (const [k, v] of Object.entries(s.draft)) { const c = form.elements.namedItem(k); if (c && 'value' in c) c.value = v; }
      syncMode();
    }
    if (document.querySelector(`#tabbar [data-tab="${CSS.escape(String(s.tab))}"]`)) showTab(s.tab);
    // Fonts and charts settle for a moment; the reader's own scrolling always wins.
    let moved = false; for (const t of ['touchstart', 'wheel', 'keydown', 'pointerdown']) window.addEventListener(t, () => { moved = true; }, {once: true, passive: true});
    for (const ms of [0, 150, 500, 1000]) await new Promise(r => setTimeout(() => { if (!moved) window.scrollTo(0, s.y || 0); r(); }, ms));
  }
  show();
  const q = new URLSearchParams(location.search), s = allowed() && !q.has('case') && !q.has('example') ? read() : null;
  if (!s) { busy = false; return; }
  document.documentElement.classList.add('is-returning');
  back(s).catch(e => console.error(e.name)).finally(() => { busy = false; document.documentElement.classList.remove('is-returning'); });
}
