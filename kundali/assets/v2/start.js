// SPDX-License-Identifier: AGPL-3.0-or-later
// Messages here appear before the language module loads, so they choose their own language.
const startLang = (() => { try { const s = localStorage.getItem('jyotisha-kundali-lang'); if (s) return s; } catch (_) {} const n = (navigator.language || '').toLowerCase(); return n.startsWith('ne') ? 'ne' : n.startsWith('hi') ? 'hi' : n.startsWith('en') ? 'en' : 'ne'; })();
const T = (ne, en, hi) => startLang === 'en' ? en : startLang === 'hi' ? hi : ne;
if (location.protocol === 'file:') {
  // Browsers block this version's modules when index.html is opened straight from a folder.
  document.getElementById('calculationStatus').textContent = '';
  document.getElementById('error').textContent =
    T('यो index.html फोल्डरबाट सिधै खोल्दा ब्राउजरले गणक चल्न दिँदैन। कम्प्युटरमा अफलाइन प्रयोग गर्न यही फोल्डरको Jyotisha-Private.html खोल्नुहोस्; वेबसाइटमा राखेपछि यो पृष्ठ ठेगानाबाट खोल्नुहोस्।', 'Opened straight from a folder, this page cannot run. Open Jyotisha-Private.html in the same folder instead, or use the website address.', 'फ़ोल्डर से सीधे खोलने पर यह पृष्ठ नहीं चलता। इसी फ़ोल्डर की Jyotisha-Private.html खोलें, या वेबसाइट के पते से खोलें।');
  throw new Error('file-protocol');
}
const chartScript = new URL('app.js', document.currentScript.src);
const calculationStatus = document.getElementById('calculationStatus');
const loadTimeout = setTimeout(() => {
  calculationStatus.textContent = T('गणक खुल्न समय लाग्दै छ।', 'The chart maker is taking longer to load.', 'गणक खुलने में समय लग रहा है।');
}, 8000);

import(chartScript.href).then(() => {
  clearTimeout(loadTimeout);
  calculationStatus.textContent = '';
  document.getElementById('generate').disabled = false;
  document.getElementById('sample').disabled = false;
  document.getElementById('import').disabled = false;
  // The astronomical engine is fetched quietly now, so the first chart does not wait for it. A failure here is harmless:
  // the engine is asked for again when a chart is made.
  setTimeout(() => window.dispatchEvent(new Event('warmup')), 300);
}).catch(() => {
  clearTimeout(loadTimeout);
  calculationStatus.textContent = '';
  const retry = document.getElementById('retryLoad');
  if (retry) { retry.textContent = T('फेरि प्रयास गर्नुहोस्', 'Try again', 'फिर प्रयास करें'); retry.hidden = false; retry.addEventListener('click', () => location.reload()); }
  document.getElementById('error').textContent =
    T('गणक खुल्न सकेन। पृष्ठ फेरि खोल्नुहोस्।', 'Could not load the chart maker. Reload this page and try again.', 'गणक नहीं खुला। पृष्ठ फिर खोलें।');
});

// Installable on phones: keep every app file on the device so it opens without internet.
if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  // When a newer version takes over this page, offer a reload so the page and its files come from one version.
  const hadController = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!hadController) return;
    const note = document.getElementById('updateNote');
    if (note) note.hidden = false;
  });
  document.getElementById('updateReload')?.addEventListener('click', () => location.reload());
  window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
}
