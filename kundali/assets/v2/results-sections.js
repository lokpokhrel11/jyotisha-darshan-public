// Results workspace (UX-5). The finished chart is grouped into sections: सारांश, ग्रह र भाव, दशा, KP, गणना विवरण.
// On phones and tablets (under 1024 px) one section shows at a time and the bar above switches between them;
// on wider screens every section stays on the page and the same bar jumps to it. Printing always shows everything.
// Only display changes here: no value is computed, moved or removed.
const results = document.getElementById('results');
const nav = document.getElementById('sectionNav');
const narrow = window.matchMedia('(max-width: 1023px)');

function groupOf(el) { return el?.closest?.('[data-rsec]')?.dataset.rsec || null; }

export function showSection(group) {
  if (!results || !group) return;
  results.dataset.show = group;
  if (group === 'dasha') requestAnimationFrame(() => {
    const box = document.getElementById('dashaTimeline'), mark = box?.querySelector('.dl-today');
    if (box && mark && box.scrollWidth > box.clientWidth) box.scrollLeft = Math.max(0, mark.getAttribute('x1') / 1000 * box.scrollWidth - box.clientWidth / 2);
  });
  for (const a of nav?.querySelectorAll('[data-rsec-link]') || []) { const on = a.dataset.rsecLink === group; a.classList.toggle('is-on', on); if (on && narrow.matches && !nav.hidden) a.scrollIntoView({block: 'nearest', inline: 'nearest'}); }
}

// On narrow screens, once a chart exists, the chart view shows one part at a time: the birth form, the results,
// or the chinā check (data-kview on <body>). Before the first chart everything shows as before.
function viewOf(el) {
  if (!el) return null;
  if (el.closest('#chartForm') || el.id === 'checkStart') return 'form';
  if (el.closest('#check, #checkManual')) return 'check';
  if (results?.contains(el) || el.id === 'resultTitle' || el.closest('.panel.output')) return 'results';
  return null;
}
export function showView(view) { if (view && document.body.dataset.hasChart) document.body.dataset.kview = view; }

// Runs before the tab router's click handler (capture phase), so the section is shown before it scrolls.
document.addEventListener('click', e => {
  const a = e.target.closest?.('a[href^="#"]');
  if (!a) return;
  const id = decodeURIComponent(a.getAttribute('href').slice(1));
  const el = id && document.getElementById(id);
  if (!el) return;
  const before = (document.body.dataset.kview || '') + '/' + (results?.dataset.show || '');
  showView(viewOf(el));
  if (results?.contains(el) || el.id === 'resultTitle') showSection(a.dataset.rsecLink || groupOf(el) || 'overview');
  const inResults = results?.contains(el) || el.id === 'resultTitle';
  for (const link of nav?.querySelectorAll('a') || []) if (!link.dataset.rsecLink || !inResults) link.classList.toggle('is-on', link === a);
  if (narrow.matches && before !== (document.body.dataset.kview || '') + '/' + (results?.dataset.show || '')) e.newView = true;
}, true);

// A new chart opens on its summary; KP appears in the bar only when the chart has a KP section.
window.addEventListener('chartready', () => {
  document.body.dataset.hasChart = '1';
  showView('results');
  showSection('overview');
window.addEventListener('chartinvalidated', () => { delete document.body.dataset.hasChart; delete document.body.dataset.kview; });
  const kp = document.getElementById('kpSection'), link = document.getElementById('navKp');
  if (link) link.hidden = !kp || kp.hidden;
});
const kpBox = document.getElementById('kpSection'), kpLink = document.getElementById('navKp');
if (kpBox && kpLink && 'MutationObserver' in window) new MutationObserver(() => { kpLink.hidden = kpBox.hidden; }).observe(kpBox, {attributes: true, attributeFilter: ['hidden']});
narrow.addEventListener?.('change', () => showSection(results?.dataset.show || 'overview'));
showSection('overview');
window.addEventListener('chartinvalidated', () => { delete document.body.dataset.hasChart; delete document.body.dataset.kview; });

// Back and forward: show the part of the chart view that the address points to.
window.addEventListener('popstate', () => {
  const id = decodeURIComponent(location.hash.slice(1)); const el = id && document.getElementById(id);
  if (!el) return;
  showView(viewOf(el));
  if (results?.contains(el) || el.id === 'resultTitle') showSection(groupOf(el) || nav?.querySelector(`[href="#${id}"]`)?.dataset.rsecLink || 'overview');
});
