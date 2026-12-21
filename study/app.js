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
    const OPEN = [0, 2];   // सुरु and स्मरण अभ्यास start open; the long lists fold away
    $('#study-toc').innerHTML = GROUPS.map((g, gi) => `
      <details class="toc-group" data-g="${gi}"${OPEN.includes(gi) ? ' open' : ''}><summary class="toc-head" id="toc-g${gi}">${esc(g.label)} <span class="toc-n">${ne(g.items.length)}</span></summary>
      <ul aria-labelledby="toc-g${gi}">${g.items.map(([id, label]) => `<li><a href="#${id}" data-target="${id}">${esc(label)}</a></li>`).join('')}</ul></details>`).join('');
    const picker = $('#study-picker');
    picker.innerHTML = GROUPS.map((g) => `<optgroup label="${esc(g.label)}">${g.items.map(([id, label]) => `<option value="${id}">${esc(label)}</option>`).join('')}</optgroup>`).join('');
    picker.addEventListener('change', (e) => { location.hash = e.target.value; });
  }

  // ---- home dashboard ----
  const LAST = 'jd-study-last-v1';
  const read = (k) => { try { const v = JSON.parse(localStorage.getItem(k) || '{}'); return v && typeof v === 'object' ? v : {}; } catch (e) { return {}; } };
  const DECKS = [['rashi-study', 'rashi'], ['graha-bala-study', 'graha-bala'], ['nakshatra-study', 'nakshatra'], ['yoga-study', 'yoga'], ['dasha-study', 'dasha'],
    ['gochar-study', 'gochar'], ['upaya-study', 'upaya'], ['vastu-study', 'vastu'], ['nichabhanga-study', 'nichabhanga'], ['nakkosh-study', 'nakkosh']];
  function deckTotal(id) {
    const el = document.querySelector(`#${id} [data-r-progress], #${id} [data-progress]`);
    const m = el && el.textContent.replace(/[०-९]/g, (d) => digits.indexOf(d)).match(/(\d+)\s*$/);
    return m ? +m[1] : 0;
  }
  function renderHome() {
    const box = $('#home'); if (!box) return;
    const done = read('jd-weeks-173-v1');
    const weeks = weekItems();
    const nDone = weeks.filter(([id]) => done[id.slice(5)] === true).length;
    let last = ''; try { last = localStorage.getItem(LAST) || ''; } catch (e) { last = ''; }
    const next = (weeks.find(([id]) => done[id.slice(5)] !== true) || weeks[0] || ['week-1'])[0];
    const resume = last && LABEL[last] && last !== 'dashboard'
      ? `<a class="home-btn primary" href="#${last}">जहाँ छोड्नुभयो: ${esc(LABEL[last])} →</a><a class="home-btn" href="#${next}">अर्को हप्ता: ${esc(LABEL[next] || '')}</a>`
      : `<a class="home-btn primary" href="#week-1">हप्ता १ बाट सुरु गर्नुहोस् →</a><a class="home-btn" href="#curriculum">पूरा योजना हेर्नुहोस्</a>`;
    let known = 0, total = 0;
    const deckTiles = DECKS.map(([id, key]) => {
      const r = read(`jd-${key}-v1`), k = Object.values(r).filter((v) => v === true).length, t = deckTotal(id);
      known += k; total += t;
      const pct = t ? Math.round((k / t) * 100) : 0;
      return `<a class="tile" href="#${id}"><strong>${esc(LABEL[id] || id)}</strong><span class="bar" aria-hidden="true"><i style="width:${pct}%"></i></span><small>${t ? `${ne(k)}/${ne(t)} सम्झिएका` : 'अभ्यास'}</small></a>`;
    }).join('');
    const path = [
      ['#curriculum', 'पढ्नुहोस्', '१५ हप्ताका पाठ, उदाहरण र आत्मजाँच', `${ne(nDone)}/${ne(weeks.length)} हप्ता पूरा`],
      ['#rashi-study', 'सम्झनुहोस्', 'फ्ल्यासकार्ड: राशि, ग्रह, नक्षत्र, दशा, योग, उपाय', total ? `${ne(known)}/${ne(total)} कार्ड` : 'कार्ड अभ्यास'],
      ['#ganana-study', 'हिसाब गर्नुहोस्', 'इष्टकाल, भयात, भभोग र चरण, चरण-चरण जाँचसहित', 'गुरुजीका उदाहरण'],
      ['../practical/', 'चिना पढ्नुहोस्', '१२० वास्तविक चिनामा ६०० प्रश्न', 'चिना अभ्यास'],
      ['#bhava-exam', 'आफूलाई जाँच्नुहोस्', 'सम्पूर्ण पाठ्यक्रमको परीक्षा', 'परीक्षा']
    ].map(([h, t, d, m], i) => `<li><a href="${h}"><span class="step">${ne(i + 1)}</span><span class="txt"><strong>${t}</strong><span>${d}</span></span><em>${m}</em></a></li>`).join('');
    const grid = weeks.map(([id, label]) => {
      const n = id.slice(5), ok = done[n] === true;
      return `<a class="wk${ok ? ' done' : ''}${id === next ? ' next' : ''}" href="#${id}"><b>${ne(n)}</b><span>${esc(label.replace(/^[०-९]+\.\s*/, ''))}</span>${ok ? '<i aria-label="पूरा">✓</i>' : ''}</a>`;
    }).join('');
    box.innerHTML = `
      <div class="home-hero"><p class="home-lead">पञ्चाङ्गदेखि चिना पढ्नेसम्म, आफ्नै गतिमा। हरेक पाठ अध्ययन नोटमा आधारित छ।</p>
        <div class="home-cta">${resume}</div></div>
      <h2 class="home-h">सिकाइको बाटो</h2><ol class="path">${path}</ol>
      <h2 class="home-h">१५ हप्ता <small>${ne(nDone)}/${ne(weeks.length)} पूरा</small></h2><div class="week-grid">${grid}</div>
      <h2 class="home-h">स्मरण अभ्यास</h2><div class="tile-grid">${deckTiles}<a class="tile" href="#bhava-study-1"><strong>१२ भाव</strong><small>हरेक भावका कार्ड, नवग्रह र भावेश</small></a></div>`;
  }

  // ---- previous / next at the end of each view ----
  function placePager(view, key) {
    let pg = $('#view-pager');
    if (!pg) { pg = document.createElement('nav'); pg.id = 'view-pager'; pg.className = 'view-pager'; pg.setAttribute('aria-label', 'अघिल्लो र अर्को पाठ'); }
    const g = GROUPS.find((x) => x.items.some((i) => i[0] === key));
    if (!g || key === 'dashboard' || view.hasAttribute('data-single')) { pg.remove(); return; }
    const ids = g.items.map((i) => i[0]), at = ids.indexOf(key);
    const prev = ids[at - 1], next = ids[at + 1];
    pg.innerHTML = `${prev ? `<a href="#${prev}" rel="prev">← ${esc(LABEL[prev])}</a>` : '<span></span>'}<a href="#dashboard" class="home-link">अध्ययन कक्ष</a>${next ? `<a href="#${next}" rel="next">${esc(LABEL[next])} →</a>` : '<span></span>'}`;
    view.appendChild(pg);
  }

  // ---- deck keyboard shortcuts: → ← next/previous card, ↓ answer, 1 remembered, 2 again ----
  document.addEventListener('keydown', (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey || /^(INPUT|SELECT|TEXTAREA)$/.test(document.activeElement.tagName)) return;
    const act = { ArrowRight: 'next', ArrowLeft: 'prev', ArrowDown: 'reveal', 1: 'known', '१': 'known', 2: 'missed', '२': 'missed' }[e.key];
    if (!act) return;
    const view = $$('.study-view').find((v) => !v.hidden); if (!view) return;
    const near = document.activeElement.closest && document.activeElement.closest('details[open]');
    const scope = near && view.contains(near) && near.querySelector('[data-action],[data-r-action],[data-ng-action],[data-l-action]') ? near : view;
    const btn = [...scope.querySelectorAll(`[data-action="${act}"],[data-r-action="${act}"],[data-ng-action="${act}"],[data-l-action="${act}"]`)].find((b) => b.offsetParent && !b.disabled);
    if (btn) { e.preventDefault(); btn.click(); }
  });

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
    const cur = $(`#study-toc a[data-target="${key}"]`);
    if (cur) cur.closest('details').open = true;
    if (key !== 'dashboard' && ALL.includes(key)) { try { localStorage.setItem(LAST, key); } catch (e) { /* storage unavailable */ } }
    if (key === 'dashboard') renderHome();
    placePager(view, key);
    const anyDeck = '[data-action="reveal"],[data-r-action="reveal"],[data-ng-action="reveal"],[data-l-action="reveal"]';
    if (view.querySelector(anyDeck) && !view.querySelector('.deck-keys') && window.matchMedia && matchMedia('(hover: hover)').matches) {
      const hint = document.createElement('p'); hint.className = 'deck-keys';
      hint.textContent = 'किबोर्डबाट पनि: ↓ उत्तर · १ सम्झिएँ · २ फेरि पढ्छु · → अर्को · ← अघिल्लो';
      const at = view.querySelector('.study-panel > p.note') || view.querySelector('.study-panel > summary');
      if (at) at.after(hint); else view.prepend(hint);
    }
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
