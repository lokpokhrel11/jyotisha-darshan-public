// Tabs: कुण्डली · मिलान · नामकरण · सेवा · उपहार. One panel shows at a time. Any link to an element
// (#milan, #lokta, #check, #chartConsult …) opens the panel that holds it, then scrolls to it.
const panels = [...document.querySelectorAll('[data-tab-panel]')];
const tabs = [...document.querySelectorAll('#tabbar [data-tab]')];

function panelOf(el) { return el?.closest?.('[data-tab-panel]') || null; }

export function showTab(name, {focus = false} = {}) {
  if (!panels.some(p => p.dataset.tabPanel === name)) name = 'kundali';
  for (const p of panels) p.hidden = p.dataset.tabPanel !== name;
  for (const t of tabs) { const on = t.dataset.tab === name; t.setAttribute('aria-selected', String(on)); t.classList.toggle('is-on', on); if (on) t.setAttribute('aria-current', 'page'); else t.removeAttribute('aria-current'); }
  document.body.dataset.tab = name;
  if (focus) panels.find(p => p.dataset.tabPanel === name)?.querySelector('h1, h2')?.focus?.({preventScroll: true});
}

// Open the panel holding an element and scroll to it. Returns false if there is no such element.
export function reveal(id, {smooth = true} = {}) {
  const el = id && document.getElementById(id);
  if (!el) return false;
  const p = panelOf(el);
  if (p && p.hidden) showTab(p.dataset.tabPanel);
  const tab = p?.dataset.tabPanel;
  // A tab's own anchor shows the panel from the top.
  if (tabs.some(t => t.getAttribute('href') === '#' + id)) window.scrollTo({top: 0, behavior: smooth ? 'smooth' : 'auto'});
  else requestAnimationFrame(() => el.scrollIntoView({behavior: smooth ? 'smooth' : 'auto', block: 'start'}));
  return !!tab || true;
}

document.addEventListener('click', e => {
  const a = e.target.closest?.('a[href^="#"]');
  if (!a || e.defaultPrevented) return;
  const id = decodeURIComponent(a.getAttribute('href').slice(1));
  if (!id) return;
  const el = document.getElementById(id);
  if (!el || !panelOf(el)) return;
  e.preventDefault();
  reveal(id);
  history.replaceState(null, '', '#' + id);
});

// Start on the tab named in the address (shared links such as …/kundali/#milan keep working).
const start = decodeURIComponent(location.hash.slice(1));
showTab('kundali');
if (start) reveal(start, {smooth: false});
window.addEventListener('hashchange', () => { const id = decodeURIComponent(location.hash.slice(1)); if (id) reveal(id); });
// Making a chart always shows the chart tab.
window.addEventListener('chartready', () => { if (document.body.dataset.tab !== 'kundali') showTab('kundali'); });
