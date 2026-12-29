// SPDX-License-Identifier: AGPL-3.0-or-later
(() => {
  const root = document.documentElement, key = 'jyotisha-kundali-theme';
  let saved = null;
  try { saved = localStorage.getItem(key); } catch (_) {}
  root.dataset.theme = saved === 'dark' || saved === 'light' ? saved : (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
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
