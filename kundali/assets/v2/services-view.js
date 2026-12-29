// SPDX-License-Identifier: AGPL-3.0-or-later
// Services (UX-7): the सेवा view opens on the catalogue. A "विवरण हेर्नुहोस्" link opens that item's detail block
// (product cards, the other-services cards or the licence page) and hides the rest; the सेवा tab returns to the
// catalogue. Display only: prices, order emails and unlock codes are unchanged.
const seva = document.getElementById('seva');
const details = ['.product-grid', '#services', '#proInfo'].map(s => seva?.querySelector(s)).filter(Boolean);
for (const d of details) d.classList.add('svc-detail');

function showDetail(block) {
  if (!seva) return;
  seva.classList.toggle('show-detail', !!block);
  for (const d of details) d.classList.toggle('is-open', d === block);
}

document.addEventListener('click', e => {
  const a = e.target.closest?.('a[href^="#"]');
  if (!a || !seva) return;
  const id = decodeURIComponent(a.getAttribute('href').slice(1));
  const el = id && document.getElementById(id);
  if (!el) return;
  const was = seva.classList.contains('show-detail') ? details.find(d => d.classList.contains('is-open')) : null;
  if (el === seva) { showDetail(null); if (was) e.newView = true; return; }
  const block = details.find(d => d === el || d.contains(el));
  if (block) { showDetail(block); if (block !== was) e.newView = true; }
}, true);
const detailFor = () => { const id = decodeURIComponent(location.hash.slice(1)); const el = id ? document.getElementById(id) : null; return el ? details.find(d => d === el || d.contains(el)) || null : null; };
// A shared link straight to a detail (…#proInfo) opens it; back and forward follow the address.
showDetail(detailFor());
window.addEventListener('popstate', () => showDetail(detailFor()));
