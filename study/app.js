/* ज्योतिष दर्शन · अध्ययन कक्ष router (on Integration 32 RC1 markup).
   One view is visible at a time. Deep links keep their RC1 IDs:
   #week-1 … #week-15, #bhava-study-1 … #bhava-study-12, #dashboard,
   #revision, #bhava-exam and the other module IDs. Weeks share one view
   that shows only the selected week; #curriculum shows all fifteen.
   Back and Forward work through hashchange. */
(function () {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const digits = '०१२३४५६७८९';
  const ne = (x) => String(x).replace(/\d/g, (d) => digits[d]);

  const HOUSE = ['प्रथम', 'द्वितीय', 'तृतीय', 'चतुर्थ', 'पञ्चम', 'षष्ठ', 'सप्तम', 'अष्टम', 'नवम', 'दशम', 'एकादश', 'द्वादश'];
  function weekItems() {
    return $$('#weeks > details[id^="week-"]').map((d) => {
      const n = d.id.slice(5);
      const title = (d.querySelector('summary').textContent.split('·')[1] || '').trim();
      return [d.id, `${ne(n)}. ${title}`];
    });
  }
  let GROUPS = [], ALL = [], LABEL = {};
  function buildGroups() {
    GROUPS = [
      { label: 'सुरु', items: [['dashboard', 'मेरो प्रगति'], ['revision', 'खोज र पुनरावृत्ति']] },
      { label: '१५ हप्ता', items: [['curriculum', 'सबै हप्ता']].concat(weekItems()) },
      { label: 'स्मरण अभ्यास', items: [['ganana-study', 'हस्त-गणना: इष्टकाल, भयात'], ['rashi-study', 'द्वादश राशि'], ['graha-bala-study', 'ग्रहबल र ग्रहसम्बन्ध'], ['nakshatra-study', 'नक्षत्र तथा चरण'], ['yoga-study', 'ग्रह युति तथा योग'], ['dasha-study', 'दशा तथा अन्तर्दशा'], ['gochar-study', 'गोचर'], ['upaya-study', 'ग्रहशान्ति र उपाय'], ['vastu-study', 'वास्तु'], ['nichabhanga-study', 'नीचभङ्ग राजयोग'], ['nakkosh-study', 'नक्षत्र कोश']] },
      { label: '१२ भाव', items: HOUSE.map((h, i) => [`bhava-study-${i + 1}`, `${ne(i + 1)}. ${h} भाव`]) },
      { label: 'परीक्षा र स्रोत', items: [['bhava-exam', 'सम्पूर्ण पाठ्यक्रम परीक्षा'], ['source-audit', 'स्रोत स्थिति']] }
    ];
    ALL = GROUPS.flatMap((g) => g.items.map((i) => i[0]));
    LABEL = Object.fromEntries(GROUPS.flatMap((g) => g.items));
  }

  function esc(s) {
    return String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  }

  function buildNav() {
    $('#study-toc').innerHTML = GROUPS.map((g, gi) => `
      <div class="toc-group"><h2 class="toc-head" id="toc-g${gi}">${esc(g.label)}</h2>
      <ul aria-labelledby="toc-g${gi}">${g.items.map(([id, label]) => `<li><a href="#${id}" data-target="${id}">${esc(label)}</a></li>`).join('')}</ul></div>`).join('');
    const picker = $('#study-picker');
    picker.innerHTML = GROUPS.map((g) => `<optgroup label="${esc(g.label)}">${g.items.map(([id, label]) => `<option value="${id}">${esc(label)}</option>`).join('')}</optgroup>`).join('');
    picker.addEventListener('change', (e) => { location.hash = e.target.value; });
  }

  let first = true;
  function show(id, opts = {}) {
    const focus = opts.focus !== false;
    let target = id ? document.getElementById(id) : null;
    let view = target ? target.closest('.study-view') : null;
    if (!view) { id = 'dashboard'; target = document.getElementById('dashboard'); view = target.closest('.study-view'); }
    $$('.study-view').forEach((v) => { v.hidden = v !== view; });
    if (view.hasAttribute('data-single')) {
      const weeks = $$('#weeks > details[id^="week-"]');
      const single = /^week-\d+$/.test(id);
      weeks.forEach((w) => { w.hidden = single && w.id !== id; if (single && w.id === id) w.open = true; });
      $('#curriculum').hidden = single;
      const intro = $('#curriculum + p'); if (intro) intro.hidden = single;
    }
    if (target && target.tagName === 'DETAILS') {
      for (let x = target; x; x = x.parentElement) if (x.tagName === 'DETAILS') x.open = true;
    }
    const key = ALL.includes(id) ? id : view.dataset.view;
    $$('#study-toc a').forEach((a) => { if (a.dataset.target === key) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    const picker = $('#study-picker');
    if (ALL.includes(key)) picker.value = key;
    $('#crumb-current').textContent = LABEL[key] || '';
    document.title = `${LABEL[key] || 'अध्ययन कक्ष'} · अध्ययन कक्ष · ज्योतिष दर्शन`;
    if (!first && focus) {
      const head = target && target.tagName === 'DETAILS' ? target.querySelector('summary') : $('h2', view);
      if (head) { if (!head.hasAttribute('tabindex') && head.tagName !== 'SUMMARY') head.setAttribute('tabindex', '-1'); head.focus({ preventScroll: true }); }
      window.scrollTo(0, 0);
    }
    first = false;
  }

  // Used by dashboard buttons that open a panel and then act inside it.
  window.JDStudyShow = (id) => {
    if (location.hash.slice(1) !== id) history.pushState(null, '', '#' + id);
    show(id, { focus: false });
  };

  function route() { show(decodeURIComponent(location.hash.slice(1))); }

  function init() {
    buildGroups();
    buildNav();
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
    window.addEventListener('hashchange', route);
    window.addEventListener('popstate', route);
    window.addEventListener('load', () => { if (!location.hash || ALL.includes(location.hash.slice(1))) window.scrollTo(0, 0); }, { once: true });
    route();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
