// SPDX-License-Identifier: AGPL-3.0-or-later
// Five destinations: गृह · कुण्डली · सेवा · सिक्नुहोस् · थप. One panel shows at a time.
// Milān and naming are views inside कुण्डली; the gift panel is a view inside सेवा, so their tab stays lit.
// Any link to an element (#milan, #lokta, #check, #chartConsult …) opens the panel that holds it, then scrolls
// to it. Moving between panels adds a history entry, so the browser's back button returns to the last view.
const panels = [...document.querySelectorAll('[data-tab-panel]')];
const tabs = [...document.querySelectorAll('#tabbar [data-tab]')];
const GROUP = {milan: 'kundali', nama: 'kundali', upahar: 'seva'};

// Paid services switched off (<html data-services="soon">): an old link to one of them opens the plan on Home instead.
const SOON = document.documentElement.dataset.services === 'soon';
const PAID = '[data-tab-panel="seva"],[data-tab-panel="upahar"],#chartConsult,.review-offer,.milan-offers,.nama-package,.nama-gift';
function panelOf(el) { return el?.closest?.('[data-tab-panel]') || null; }

export function showTab(name, {focus = false} = {}) {
  if (!panels.some(p => p.dataset.tabPanel === name) || (SOON && (name === 'seva' || name === 'upahar'))) name = 'home';
  for (const p of panels) p.hidden = p.dataset.tabPanel !== name;
  const lit = GROUP[name] || name;
  for (const t of tabs) { const on = t.dataset.tab === lit; t.setAttribute('aria-selected', String(on)); t.classList.toggle('is-on', on); if (on) t.setAttribute('aria-current', 'page'); else t.removeAttribute('aria-current'); }
  document.body.dataset.tab = name;
  if (focus) panels.find(p => p.dataset.tabPanel === name)?.querySelector('h1, h2')?.focus?.({preventScroll: true});
}

// Open the panel holding an element and scroll to it. Returns false if there is no such element.
export function reveal(id, {smooth = true} = {}) {
  let el = id && document.getElementById(id);
  if (!el) return false;
  if (SOON && el.closest(PAID)) el = document.getElementById('plans');
  const p = panelOf(el);
  const changed = !!(p && p.hidden);
  if (changed) showTab(p.dataset.tabPanel);
  // A panel's own anchor, or a tab's, shows the panel from the top.
  if (el.matches('[data-tab-panel]') || tabs.some(t => t.getAttribute('href') === '#' + id)) window.scrollTo({top: 0, behavior: changed || !smooth || matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'});
  else requestAnimationFrame(() => el.scrollIntoView({behavior: changed || !smooth || matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start'}));
  return true;
}

document.addEventListener('click', e => {
  const a = e.target.closest?.('a[href^="#"]');
  if (!a || e.defaultPrevented) return;
  const id = decodeURIComponent(a.getAttribute('href').slice(1));
  if (!id) return;
  const el = document.getElementById(id);
  if (!el || !panelOf(el)) return;
  e.preventDefault();
  const from = document.body.dataset.tab;
  reveal(id);
  // A new view gets its own history entry; a jump within the same view replaces the address.
  // Views inside a panel (a services detail, a results section) mark the click with e.newView.
  if (document.body.dataset.tab !== from || e.newView) history.pushState(null, '', '#' + id);
  else history.replaceState(null, '', '#' + id);
});

// Start on the view named in the address (shared links such as …/kundali/#milan keep working); else Home.
const start = decodeURIComponent(location.hash.slice(1));
const HOME = new URLSearchParams(location.search).has('case') ? 'kundali' : 'home';
showTab(HOME);
if (start) reveal(start, {smooth: false});
const follow = () => { const id = decodeURIComponent(location.hash.slice(1)); if (!id || !reveal(id, {smooth: false})) showTab(HOME); };
window.addEventListener('hashchange', follow);
window.addEventListener('popstate', follow);
// Making a chart always shows the chart view.
window.addEventListener('chartready', () => { if (document.body.dataset.tab !== 'kundali') showTab('kundali'); });
