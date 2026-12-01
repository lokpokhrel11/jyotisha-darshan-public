(() => {
  const root = document.documentElement;
  const key = 'jyotisha-reader-theme-v1';
  let saved;
  try { saved = localStorage.getItem(key); } catch {}
  root.dataset.theme = saved === 'light' || saved === 'dark'
    ? saved
    : matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';

  document.addEventListener('DOMContentLoaded', () => {
    const toggle = document.getElementById('themeToggle');
    const update = () => {
      const dark = root.dataset.theme === 'dark';
      toggle.setAttribute('aria-pressed', String(dark));
      toggle.textContent = dark ? '☀' : '☾';
    };
    toggle.addEventListener('click', () => {
      root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
      try { localStorage.setItem(key, root.dataset.theme); } catch {}
      update();
    });
    update();
  });
})();

/* v4: menu toggle for public pages that do not load public-preview.js */
document.addEventListener('DOMContentLoaded', () => {
  const menu = document.getElementById('menu'), nav = document.getElementById('nav');
  if (!menu || !nav || document.querySelector('script[src*="public-preview"]') || menu.dataset.bound) return;
  menu.dataset.bound = '1';
  const set = open => { nav.classList.toggle('open', open); menu.setAttribute('aria-expanded', String(open)); };
  menu.addEventListener('click', () => set(menu.getAttribute('aria-expanded') !== 'true'));
  nav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => set(false)));
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') { set(false); menu.focus(); } });
});
