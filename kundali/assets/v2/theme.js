// SPDX-License-Identifier: AGPL-3.0-or-later
(() => {
  const root = document.documentElement, key = 'jyotisha-kundali-theme';
  let saved = null;
  try { saved = localStorage.getItem(key); } catch (_) {}
  root.dataset.theme = saved === 'dark' || saved === 'light' ? saved : (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  // Paper is always light. The charts are drawn pictures, so a dark screen is switched before printing and back afterwards.
  let dark = false, timer = 0;
  const change = theme => { root.dataset.theme = theme; window.dispatchEvent(new Event('themechange')); };
  const light = () => {
    clearTimeout(timer);
    if (root.dataset.theme === 'dark') { dark = true; change('light'); }
  };
  window.addEventListener('printready', light);
  window.addEventListener('beforeprint', light);
  window.addEventListener('afterprint', () => {
    clearTimeout(timer);
    timer = setTimeout(() => { if (dark) { dark = false; change('dark'); } }, 1000);
  });
  document.addEventListener('DOMContentLoaded', () => {
    const button = document.getElementById('themeToggle');
    if (!button) return;
    const sync = () => {
      const dark = root.dataset.theme === 'dark';
      button.textContent = dark ? '☀' : '☾';
      button.setAttribute('aria-pressed', String(dark));
    };
    button.addEventListener('click', () => {
      root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
      try { localStorage.setItem(key, root.dataset.theme); } catch (_) {}
      sync();
      window.dispatchEvent(new Event('themechange'));
    });
    sync();
  });
})();
