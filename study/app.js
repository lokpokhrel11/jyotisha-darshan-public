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
  // Six areas; each holds one or more groups. Group order drives previous/next.
  const AREAS = [
    ['home', 'मेरो अध्ययन', 'अध्ययन', '#dashboard'],
    ['course', 'पाठ्यक्रम', 'पाठ्यक्रम', '#curriculum'],
    ['recall', 'स्मरण अभ्यास', 'स्मरण', '#rashi-study'],
    ['lab', 'प्रयोगशाला', 'प्रयोगशाला', '#ganana-study'],
    ['exam', 'परीक्षा', 'परीक्षा', '#bhava-exam'],
    ['progress', 'मेरो प्रगति', 'प्रगति', '#my-progress']
  ];
  const ICON = {
    home: '<path d="M4 11 12 4l8 7v9h-5v-6H9v6H4z"/>',
    course: '<path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3zM5 17a3 3 0 0 1 3-3h11"/>',
    recall: '<rect x="4" y="6" width="13" height="14" rx="2"/><path d="M8 3h10a2 2 0 0 1 2 2v12"/>',
    lab: '<circle cx="12" cy="12" r="8"/><path d="M12 4v16M4 12h16M6.3 6.3l11.4 11.4M17.7 6.3 6.3 17.7"/>',
    exam: '<path d="M6 3h12v18H6z"/><path d="m9 12 2 2 4-4"/>',
    progress: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>'
  };
  let GROUPS = [], ALL = [], LABEL = {}, AREA_OF = {};
  function buildGroups() {
    GROUPS = [
      { area: 'home', label: 'मेरो अध्ययन', items: [['dashboard', 'मेरो अध्ययन']] },
      { area: 'course', label: '१५ हप्ता', items: [['curriculum', 'सबै हप्ता']].concat(weekItems()) },
      { area: 'course', label: '१२ भाव', items: HOUSE.map((h, i) => [`bhava-study-${i + 1}`, `${ne(i + 1)}. ${h} भाव`]) },
      { area: 'recall', label: 'स्मरण अभ्यास', items: [['rashi-study', 'द्वादश राशि'], ['graha-bala-study', 'ग्रहबल र ग्रहसम्बन्ध'], ['nakshatra-study', 'नक्षत्र तथा चरण'], ['yoga-study', 'ग्रह युति तथा योग'], ['dasha-study', 'दशा तथा अन्तर्दशा'], ['gochar-study', 'गोचर'], ['upaya-study', 'ग्रहशान्ति र उपाय'], ['vastu-study', 'वास्तु'], ['nichabhanga-study', 'नीचभङ्ग राजयोग'], ['nakkosh-study', 'नक्षत्र कोश']] },
      { area: 'lab', label: 'प्रयोगशाला', items: [['problems','प्रश्नबाट चिना पढौँ'], ['diagrams','चित्र अभ्यास'], ['ganana-study', 'हस्त-गणना: इष्टकाल, भयात']],
        links: [['../practical/', 'चिना अभ्यास · १२० चिना'], ['../kundali/', 'कुण्डली कक्ष (गणक)'], ['../akshara-chakra.html', 'अक्षरचक्र']] },
      { area: 'exam', label: 'परीक्षा', items: [['bhava-exam', 'सम्पूर्ण पाठ्यक्रम परीक्षा']] },
      { area: 'progress', label: 'मेरो प्रगति', items: [['my-progress', 'प्रगति र ब्याकअप'], ['revision', 'खोज र पुनरावृत्ति'], ['source-audit', 'स्रोत स्थिति']] }
    ];
    ALL = GROUPS.flatMap((g) => g.items.map((i) => i[0]));
    LABEL = Object.fromEntries(GROUPS.flatMap((g) => g.items));
    AREA_OF = Object.fromEntries(GROUPS.flatMap((g) => g.items.map((i) => [i[0], g.area])));
  }
  const svg = (k) => `<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${ICON[k]}</svg>`;

  function esc(s) {
    return String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  }

  function buildNav() {
    const OPEN = ['home', 'recall', 'lab', 'exam', 'progress'];   // पाठ्यक्रम (27 items) folds unless current
    $('#study-toc').innerHTML = AREAS.map(([area, label], ai) => {
      const gs = GROUPS.filter((g) => g.area === area);
      const lists = gs.map((g) => `${gs.length > 1 ? `<p class="toc-sub">${esc(g.label)}</p>` : ''}<ul>${g.items.map(([id, l]) => `<li><a href="#${id}" data-target="${id}">${esc(l)}</a></li>`).join('')}${(g.links || []).map(([h, l]) => `<li><a href="${h}" class="toc-out">${esc(l)} ↗</a></li>`).join('')}</ul>`).join('');
      const n = gs.reduce((k, g) => k + g.items.length + (g.links || []).length, 0);
      return `<details class="toc-group" data-area="${area}"${OPEN.includes(area) ? ' open' : ''}><summary class="toc-head" id="toc-g${ai}"><span class="toc-ico">${svg(area)}</span>${esc(label)} <span class="toc-n">${ne(n)}</span></summary>${lists}</details>`;
    }).join('');
    const picker = $('#study-picker');
    picker.innerHTML = GROUPS.map((g) => `<optgroup label="${esc(g.label)}">${g.items.map(([id, label]) => `<option value="${id}">${esc(label)}</option>`).join('')}</optgroup>`).join('');
    picker.addEventListener('change', (e) => { location.hash = e.target.value; });
    const bar = document.createElement('nav');
    bar.className = 'study-tabbar'; bar.setAttribute('aria-label', 'अध्ययन कक्षका मुख्य भाग');
    bar.innerHTML = AREAS.map(([area, , short, href]) => `<a href="${href}" data-area="${area}">${svg(area)}<span>${short}</span></a>`).join('');
    document.body.appendChild(bar);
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
      <div class="home-hero"><svg class="home-art" viewBox="0 0 120 120" aria-hidden="true" focusable="false"><g fill="none" stroke="currentColor" stroke-width="1.2"><circle cx="60" cy="60" r="50"/><circle cx="60" cy="60" r="42"/><circle cx="60" cy="60" r="22"/><line x1="82.0" y1="60.0" x2="102.0" y2="60.0"/><line x1="79.1" y1="71.0" x2="96.4" y2="81.0"/><line x1="71.0" y1="79.1" x2="81.0" y2="96.4"/><line x1="60.0" y1="82.0" x2="60.0" y2="102.0"/><line x1="49.0" y1="79.1" x2="39.0" y2="96.4"/><line x1="40.9" y1="71.0" x2="23.6" y2="81.0"/><line x1="38.0" y1="60.0" x2="18.0" y2="60.0"/><line x1="40.9" y1="49.0" x2="23.6" y2="39.0"/><line x1="49.0" y1="40.9" x2="39.0" y2="23.6"/><line x1="60.0" y1="38.0" x2="60.0" y2="18.0"/><line x1="71.0" y1="40.9" x2="81.0" y2="23.6"/><line x1="79.1" y1="49.0" x2="96.4" y2="39.0"/></g><g stroke="currentColor" stroke-width="1"><line x1="106.0" y1="60.0" x2="110.0" y2="60.0"/><line x1="104.8" y1="70.6" x2="108.7" y2="71.5"/><line x1="101.1" y1="80.6" x2="104.7" y2="82.4"/><line x1="95.2" y1="89.6" x2="98.3" y2="92.1"/><line x1="87.5" y1="96.9" x2="89.9" y2="100.1"/><line x1="78.2" y1="102.2" x2="79.8" y2="105.9"/><line x1="68.0" y1="105.3" x2="68.7" y2="109.2"/><line x1="57.3" y1="105.9" x2="57.1" y2="109.9"/><line x1="46.8" y1="104.1" x2="45.7" y2="107.9"/><line x1="37.0" y1="99.8" x2="35.0" y2="103.3"/><line x1="28.4" y1="93.5" x2="25.7" y2="96.4"/><line x1="21.6" y1="85.3" x2="18.2" y2="87.5"/><line x1="16.8" y1="75.7" x2="13.0" y2="77.1"/><line x1="14.3" y1="65.3" x2="10.3" y2="65.8"/><line x1="14.3" y1="54.7" x2="10.3" y2="54.2"/><line x1="16.8" y1="44.3" x2="13.0" y2="42.9"/><line x1="21.6" y1="34.7" x2="18.2" y2="32.5"/><line x1="28.4" y1="26.5" x2="25.7" y2="23.6"/><line x1="37.0" y1="20.2" x2="35.0" y2="16.7"/><line x1="46.8" y1="15.9" x2="45.7" y2="12.1"/><line x1="57.3" y1="14.1" x2="57.1" y2="10.1"/><line x1="68.0" y1="14.7" x2="68.7" y2="10.8"/><line x1="78.2" y1="17.8" x2="79.8" y2="14.1"/><line x1="87.5" y1="23.1" x2="89.9" y2="19.9"/><line x1="95.2" y1="30.4" x2="98.3" y2="27.9"/><line x1="101.1" y1="39.4" x2="104.7" y2="37.6"/><line x1="104.8" y1="49.4" x2="108.7" y2="48.5"/></g><circle cx="60" cy="60" r="7" class="sun"/><circle cx="79.9" cy="34.9" r="4" class="moon"/></svg><p class="home-lead">पञ्चाङ्गदेखि चिना पढ्नेसम्म, आफ्नै गतिमा। हरेक पाठ अध्ययन नोटमा आधारित छ।</p>
        <div class="home-cta">${resume}</div></div>
      <a class="problem-entry" href="#problems"><strong>प्रश्नबाट चिना पढौँ →</strong><span>विवाह, परिवार, पढाइ र व्यापार · १३ पाठ</span></a>
      <h2 class="home-h">सिकाइको बाटो</h2><ol class="path">${path}</ol>
      <h2 class="home-h">१५ हप्ता <small>${ne(nDone)}/${ne(weeks.length)} पूरा</small></h2><div class="week-grid">${grid}</div>
      <h2 class="home-h">स्मरण अभ्यास</h2><div class="tile-grid">${deckTiles}<a class="tile" href="#bhava-study-1"><strong>१२ भाव</strong><small>हरेक भावका कार्ड, नवग्रह र भावेश</small></a></div>`;
  }

  // ---- मेरो प्रगति: honest summary, backup and restore ----
  const BACKUP_APP = 'jyotisha-darshan-study', BACKUP_VERSION = 1;
  const ownKeys = () => { const k = []; try { for (let i = 0; i < localStorage.length; i++) { const n = localStorage.key(i); if (/^(jd-|jyotisha-chapter)/.test(n)) k.push(n); } } catch (e) { /* storage unavailable */ } return k.sort(); };
  function renderProgress() {
    const box = $('#progress-summary'); if (!box) return;
    const done = read('jd-weeks-173-v1'), weeks = weekItems().length, nDone = Object.values(done).filter((v) => v === true).length;
    let known = 0, total = 0; const rows = DECKS.map(([id, key]) => { const r = read(`jd-${key}-v1`), k = Object.values(r).filter((v) => v === true).length, t = deckTotal(id); known += k; total += t; return `<tr><th scope="row"><a href="#${id}">${esc(LABEL[id])}</a></th><td>${ne(k)}/${ne(t)}</td></tr>`; }).join('');
    const ex = read('jd-exam-stats-v1'); let ec = 0, et = 0; Object.values(ex).forEach((v) => { if (v && typeof v === 'object') { ec += v.correct | 0; et += v.total | 0; } });
    const g = read('jd-ganana-v1'); let gc = 0, gt = 0; Object.values(g).forEach((v) => { if (v && typeof v === 'object') { gc += v.c | 0; gt += v.t | 0; } });
    const pr = read('jd-practical-v1'); const written = Object.keys(pr).filter((k) => /^[A-Z]\d{3}/.test(k) && String(pr[k]).trim()).length;
    const pct = (a, b) => (b ? ne(Math.round((a / b) * 100)) + '%' : '—');
    box.innerHTML = `
      <div class="stat-grid">
        <div class="stat"><b>${ne(nDone)}/${ne(weeks)}</b><span>पूरा भनिएका हप्ता</span></div>
        <div class="stat"><b>${ne(known)}/${ne(total)}</b><span>"सम्झिएँ" भनिएका कार्ड</span></div>
        <div class="stat"><b>${pct(ec, et)}</b><span>परीक्षा · स्वमूल्याङ्कनसहित (${ne(ec)}/${ne(et)})</span></div>
        <div class="stat"><b>${pct(gc, gt)}</b><span>हिसाबका चरण पहिलो प्रयासमै सही (${ne(gc)}/${ne(gt)})</span></div>
        <div class="stat"><b>${ne(written)}</b><span>चिना अभ्यासमा लेखिएका उत्तर</span></div>
      </div>
      <p class="note">पहिलो दुई अङ्क तपाईंले आफैँ भन्नुभएको हो; पुरानो परीक्षा विवरणमा स्वमूल्याङ्कन पनि छ। स्वचालित जाँचको छुट्टै हिसाब तल छ।</p>
      <details class="deck-table"><summary>स्मरण अभ्यास, डेकअनुसार</summary><table><tbody>${rows}</tbody></table></details>`;
  }
  function backupSave() {
    const data = {}; ownKeys().forEach((k) => { try { data[k] = localStorage.getItem(k); } catch (e) { /* skip */ } });
    const blob = new Blob([JSON.stringify({ app: BACKUP_APP, version: BACKUP_VERSION, saved: new Date().toISOString(), data }, null, 1)], { type: 'application/json' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob);
    a.download = `jyotisha-darshan-pragati-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
    $('#backup-msg').textContent = `${ne(Object.keys(data).length)} वटा अभिलेख फाइलमा सुरक्षित भयो।`;
  }
  function backupLoad(file) {
    const msg = $('#backup-msg');
    file.text().then((t) => {
      let b; try { b = JSON.parse(t); } catch (e) { msg.textContent = 'यो फाइल पढ्न सकिएन।'; return; }
      if (!b || b.app !== BACKUP_APP || typeof b.data !== 'object' || !b.data) { msg.textContent = 'यो ज्योतिष दर्शनको प्रगति फाइल होइन।'; return; }
      if ((b.version | 0) > BACKUP_VERSION) { msg.textContent = 'यो फाइल नयाँ संस्करणको हो; पृष्ठ ताजा गरेर फेरि प्रयास गर्नुहोस्।'; return; }
      const keys = Object.keys(b.data).filter((k) => /^(jd-|jyotisha-chapter)/.test(k) && typeof b.data[k] === 'string');
      if (!keys.length) { msg.textContent = 'फाइलमा प्रगति भेटिएन।'; return; }
      if (!window.confirm(`${ne(keys.length)} वटा अभिलेख फर्काउँदा यस ब्राउजरको हालको प्रगति बदलिन्छ। अगाडि बढ्ने?`)) { msg.textContent = 'केही बदलिएन।'; return; }
      try { keys.forEach((k) => localStorage.setItem(k, b.data[k])); } catch (e) { msg.textContent = 'यस ब्राउजरमा सुरक्षित गर्न सकिएन।'; return; }
      msg.textContent = 'प्रगति फर्कियो। पृष्ठ ताजा हुँदैछ…';
      setTimeout(() => location.reload(), 600);
    });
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
    if (key === 'problems') window.renderProblem(id);
    if (key === 'dashboard') { renderHome(); JD.plan($('#home')); }
    if (key === 'my-progress') { renderProgress(); JD.mastery($('#progress-summary')); }
    const area = AREA_OF[key] || 'home';
    $$('.study-tabbar a').forEach((a) => { if (a.dataset.area === area) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    if (area === 'recall') { const t = $('.study-tabbar a[data-area="recall"]'); if (t) t.setAttribute('href', '#' + key); }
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
    const bs = $('#backup-save'), bl = $('#backup-load');
    if (bs) bs.addEventListener('click', backupSave);
    if (bl) bl.addEventListener('change', (e) => { if (e.target.files[0]) backupLoad(e.target.files[0]); e.target.value = ''; });
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
    window.addEventListener('hashchange', route);
    window.addEventListener('popstate', route);
    window.addEventListener('load', () => { if (!location.hash || ALL.includes(location.hash.slice(1))) window.scrollTo(0, 0); }, { once: true });
    route();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
