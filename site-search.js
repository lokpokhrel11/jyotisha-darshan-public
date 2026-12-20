/* Site-wide search for Jyotisha Darshan.
   Adds a search button to the header. The index (search-index.ne.json / .en.json, built by
   tools/build_search.py) loads the first time the box opens. Results open the right page or chapter
   and highlight the word there, with ▲ ▼ to move between places on that page. */
(function () {
  'use strict';
  if (window.__jdSearch) return; window.__jdSearch = 1;
  const me = document.currentScript;
  const BASE = new URL('.', me ? me.src : location.href);
  const EN = (document.documentElement.lang || '').toLowerCase().startsWith('en');
  const T = EN ? {
    btn: 'Search', title: 'Search the course', ph: 'Search a word: iṣṭakāla, sunrise, daśā…', go: 'Search',
    index: 'Term index', idxHelp: 'Tap a term to see every place it appears. Plain spellings work too: ishtakala, nakshatra.',
    found: (q, n, k) => `<b>“${q}”</b>: found ${n} times in ${k} places.`, none: q => `<b>“${q}”</b> was not found. Try another spelling or just the start of the word, or open the term index.`,
    also: 'also searched', load: 'Loading the search index…', fail: 'The search index could not be loaded. Check the connection and try again.',
    close: 'Close', prev: 'Previous', next: 'Next', list: 'List', here: 'on this page', more: n => `Show ${n} more`, hint: 'Shortcut: press / anywhere to search.'
  } : {
    btn: 'खोज', title: 'पाठ्यक्रममा खोज्नुहोस्', ph: 'शब्द खोज्नुहोस्: इष्टकाल, भभोग, chandra…', go: 'खोज',
    index: 'शब्द अनुक्रमणिका', idxHelp: 'शब्द थिच्दा साइटभरि त्यो शब्द भएका ठाउँ देखिन्छन्। देवनागरी वा रोमन (जस्तै ishtakala, chandra) दुवैमा खोज्न मिल्छ।',
    found: (q, n, k) => `<b>“${q}”</b>: ${dv(n)} पटक, ${dv(k)} ठाउँमा भेटियो।`, none: q => `<b>“${q}”</b> भेटिएन। अर्को हिज्जे वा शब्दको सुरुको भाग मात्र लेखेर हेर्नुहोस्, वा शब्द अनुक्रमणिका खोल्नुहोस्।`,
    also: 'खोजिएका शब्द', load: 'खोज सूची खुल्दै छ…', fail: 'खोज सूची खुलेन। इन्टरनेट जाँचेर फेरि प्रयास गर्नुहोस्।',
    close: 'बन्द', prev: 'अघिल्लो', next: 'अर्को', list: 'सूची', here: 'यही पृष्ठमा', more: n => `थप ${dv(n)} देखाउनुहोस्`, hint: 'छिटो: जुनसुकै ठाउँमा / थिच्दा खोज खुल्छ।'
  };
  function dv(n) { return EN ? String(n) : String(n).replace(/\d/g, d => '०१२३४५६७८९'[d]); }
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];

  /* ---- spelling-tolerant text: ँ=ं, ी=ि, ू=ु, व=ब, न्त=ंत, digits in either script, hyphen/slash/space alike,
         Latin without diacritics. m[i] is the raw index of normalised char i. ---- */
  const VARGA = { 'ङ': 'कखगघ', 'ञ': 'चछजझ', 'ण': 'टठडढ', 'न': 'तथदध', 'म': 'पफबभ' };
  function normMap(raw) {
    let s = ''; const m = [];
    for (let i = 0; i < raw.length; i++) {
      let c = raw[i];
      if (c === '\u200c' || c === '\u200d' || c === '\u00ad' || c === '\u093c') continue;
      if (VARGA[c] && raw[i + 1] === '\u094d' && raw[i + 2] && VARGA[c].includes(raw[i + 2])) { s += 'ं'; m.push(i); i++; continue; }
      if (c === 'ँ') c = 'ं'; else if (c === 'ी') c = 'ि'; else if (c === 'ू') c = 'ु'; else if (c === 'व') c = 'ब';
      else if (c >= '०' && c <= '९') c = String(c.charCodeAt(0) - 0x966);
      else if (/[\s\-–—‐_\/·]/.test(c)) { if (!s || s.endsWith(' ')) continue; c = ' '; }
      else if (/[A-Za-z\u00C0-\u024F\u1E00-\u1EFF]/.test(c)) c = c.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
      for (const ch of c) { s += ch; m.push(i); }
    }
    return { s, m };
  }
  const nrm = t => normMap(t).s.trim();
  const lkey = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/ee/g, 'i').replace(/oo/g, 'u').replace(/ri/g, 'r').replace(/[^a-z]/g, '').replace(/h/g, '').replace(/w/g, 'v').replace(/(.)\1+/g, '$1');

  let IDX = null, LOADING = null;
  function load() {
    if (IDX) return Promise.resolve(IDX);
    if (LOADING) return LOADING;
    LOADING = fetch(new URL(`search-index.${EN ? 'en' : 'ne'}.json?v=1`, BASE)).then(r => { if (!r.ok) throw Error(r.status); return r.json(); })
      .then(d => { d.n = d.blocks.map(b => normMap(b[3]).s); IDX = d; return d; })
      .catch(e => { LOADING = null; throw e; });
    return LOADING;
  }
  let LABELS = [];
  function needles(q, terms) {
    const out = new Map(); const n = nrm(q); if (n) out.set(n, q);
    if (/[a-z]/i.test(q) && terms) {
      const k = lkey(q);
      if (k.length >= 3) for (const [t, , keys] of terms) if (keys.some(x => x.startsWith(k) || (k.length >= 5 && k.startsWith(x) && x.length >= 4))) out.set(nrm(t), t);
    }
    const ok = [...out].filter(([x]) => x.length >= (/[a-z0-9]/.test(x) ? 2 : 1));
    LABELS = ok.map(x => x[1]); return ok.map(x => x[0]);
  }
  function findIn(s, ns) {
    const r = [];
    for (const n of ns) { let i = s.indexOf(n); while (i >= 0) { r.push([i, i + n.length]); i = s.indexOf(n, i + n.length); } }
    r.sort((a, b) => a[0] - b[0]); const o = [];
    for (const x of r) { if (o.length && x[0] < o[o.length - 1][1]) continue; o.push(x); }
    return o;
  }
  function snippet(raw, ns) {
    const { s, m } = normMap(raw); const hits = findIn(s, ns);
    if (!hits.length) return esc(raw.slice(0, 180));
    const a0 = m[hits[0][0]]; let from = Math.max(0, a0 - 60), to = Math.min(raw.length, a0 + 150);
    if (from > 0) { const sp = raw.lastIndexOf(' ', from); from = sp >= 0 && a0 - sp < 90 ? sp + 1 : a0; }
    if (to < raw.length) { const sp = raw.indexOf(' ', to); to = sp < 0 ? raw.length : sp; }
    let out = '', p = from;
    for (const [a, b] of hits) { const ra = m[a], rb = m[b - 1] + 1; if (ra < from || rb > to) continue; out += esc(raw.slice(p, ra)) + '<mark>' + esc(raw.slice(ra, rb)) + '</mark>'; p = rb; }
    return (from > 0 ? '…' : '') + out + esc(raw.slice(p, to)) + (to < raw.length ? '…' : '');
  }

  /* ---- styles ---- */
  const css = `
.jd-sbtn{flex:0 0 auto;display:inline-flex;align-items:center;justify-content:center;gap:6px;height:42px;min-width:42px;padding:0 12px;border-radius:21px;border:1px solid var(--line,#dcded9);background:var(--white,#fff);color:var(--ink,#222);font:600 .92rem/1 inherit;cursor:pointer}
.jd-sbtn:hover{border-color:var(--gold,#80581f)}
.jd-sbtn svg{width:18px;height:18px}
@media(max-width:560px){.jd-sbtn span{display:none}.jd-sbtn{padding:0;width:42px}}
@media(max-width:430px){.site-header{gap:6px!important}.site-header .lang-switch{padding:0 9px!important;font-size:.8rem!important}.site-header .menu{padding:6px 8px!important}.jd-sbtn{width:36px;min-width:36px;height:36px}.jd-sbtn svg{width:16px;height:16px}.site-header .brand{min-width:0;flex-shrink:1}.site-header .brand>span:not(.brandmark){min-width:0;overflow:hidden}.site-header .brand strong{display:block;overflow:hidden;text-overflow:ellipsis;font-size:1rem}}
.jd-ov{position:fixed;inset:0;z-index:1000;background:rgba(20,18,14,.45);display:none;align-items:flex-start;justify-content:center;padding:6vh 12px 12px}
.jd-ov.open{display:flex}
.jd-panel{width:min(760px,100%);max-height:88vh;display:flex;flex-direction:column;background:var(--white,#fff);color:var(--ink,#222);border-radius:14px;box-shadow:0 18px 60px rgba(0,0,0,.35);overflow:hidden}
.jd-top{display:flex;gap:8px;align-items:center;padding:14px 14px 10px;border-bottom:1px solid var(--line,#ddd)}
.jd-form{flex:1;display:flex;min-width:0}
.jd-form input{flex:1;min-width:0;height:46px;font-size:17px;padding:0 12px;border:2px solid var(--gold,#80581f);border-right:0;border-radius:10px 0 0 10px;background:var(--white,#fff);color:var(--ink,#222)}
.jd-form input:focus{outline:none;box-shadow:0 0 0 3px rgba(184,149,89,.3)}
.jd-form button{height:46px;padding:0 16px;border:0;border-radius:0 10px 10px 0;background:var(--gold,#80581f);color:#fff;font-weight:700;font-size:15px;cursor:pointer;display:flex;align-items:center;gap:6px}
.jd-x{height:46px;min-width:46px;border-radius:10px;border:1px solid var(--line,#ddd);background:transparent;color:var(--ink,#222);font-size:20px;cursor:pointer}
.jd-tools{display:flex;gap:8px;align-items:center;flex-wrap:wrap;padding:8px 14px;border-bottom:1px solid var(--line,#ddd);font-size:.88rem;color:var(--muted,#555)}
.jd-tools button{border:1px solid var(--line,#ddd);background:var(--soft,#f4f2eb);color:var(--ink,#222);border-radius:16px;padding:6px 12px;font:inherit;font-weight:600;cursor:pointer}
.jd-tools button[aria-pressed=true]{background:var(--gold,#80581f);border-color:var(--gold,#80581f);color:#fff}
.jd-tools .jd-hint{margin-left:auto}
@media(max-width:560px){.jd-tools .jd-hint{display:none}.jd-ov{padding:0}.jd-panel{max-height:100vh;height:100%;border-radius:0}}
.jd-body{overflow:auto;padding:10px 14px 24px;flex:1}
.jd-head{margin:2px 0 10px;color:var(--muted,#555);font-size:.92rem}.jd-head b{color:var(--ink,#222)}
.jd-grp{margin:12px 0 4px;font-weight:700;font-size:.95rem;color:var(--gold,#80581f);border-bottom:1px solid var(--line,#ddd);padding-bottom:3px}
.jd-list{list-style:none;margin:0;padding:0}
.jd-list li{padding:9px 6px;border-bottom:1px solid var(--line,#eee);cursor:pointer;line-height:1.55;border-radius:6px}
.jd-list li:hover,.jd-list li:focus{background:var(--soft,#f4f2eb);outline:none}
.jd-list .jd-lab{display:block;font-size:.8rem;font-weight:600;color:var(--muted,#666)}
.jd-list mark,.jd-hit{background:#ffe29a;color:inherit;border-radius:2px;padding:0 1px}
.jd-hit.cur{background:#f0a25e;outline:2px solid #c8641a}
.jd-more{margin:8px 0;border:1px solid var(--line,#ddd);background:transparent;color:var(--ink,#222);border-radius:8px;padding:6px 12px;cursor:pointer;font:inherit}
.jd-ix h5{margin:12px 0 4px;font-size:1rem;color:var(--gold,#80581f);border-bottom:1px solid var(--line,#ddd)}
.jd-ix button{margin:3px 3px 0 0;padding:4px 10px;border:1px solid var(--line,#ddd);border-radius:14px;background:var(--soft,#f4f2eb);color:var(--ink,#222);cursor:pointer;font:inherit;min-height:34px}
.jd-ix button i{font-size:.82em;color:var(--muted,#666)}
.jd-ix button:hover{background:var(--gold,#80581f);border-color:var(--gold,#80581f);color:#fff}
.jd-fb{position:fixed;left:50%;bottom:14px;transform:translateX(-50%);z-index:999;display:flex;align-items:center;gap:6px;background:#2b2118;color:#fff;padding:6px 8px;border-radius:24px;box-shadow:0 6px 24px rgba(0,0,0,.3);font-weight:600;font-size:14px;max-width:calc(100vw - 20px)}
.jd-fb[hidden]{display:none}
.jd-fb button{height:36px;min-width:40px;padding:0 10px;border-radius:18px;border:1px solid rgba(255,255,255,.35);background:rgba(255,255,255,.12);color:#fff;font:inherit;cursor:pointer}
.jd-fb .q{max-width:34vw;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;padding:0 4px}
.jd-flash{animation:jdfl 1.8s ease}@keyframes jdfl{0%,40%{background:#ffe29a}100%{background:transparent}}
@media (prefers-reduced-motion:reduce){.jd-flash{animation:none}}
@media print{.jd-sbtn,.jd-ov,.jd-fb{display:none!important}}`;
  const st = document.createElement('style'); st.textContent = css; document.head.append(st);

  const ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" stroke-width="2.3"/><path d="M15.5 15.5 21 21" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/></svg>';

  /* ---- UI ---- */
  const btn = document.createElement('button');
  btn.type = 'button'; btn.className = 'jd-sbtn'; btn.setAttribute('aria-label', T.title); btn.title = T.title;
  btn.innerHTML = ICON + `<span>${T.btn}</span>`;
  const header = $('.site-header');
  if (header) { const anchor = $('#themeToggle', header) || $('.lang-switch', header); anchor ? anchor.before(btn) : header.append(btn); }
  else { btn.style.cssText = 'position:fixed;top:12px;right:12px;z-index:998'; document.body.append(btn); }

  const ov = document.createElement('div');
  ov.className = 'jd-ov'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-label', T.title);
  ov.innerHTML = `<div class="jd-panel"><div class="jd-top"><form class="jd-form" role="search"><input type="search" enterkeyhint="search" autocomplete="off" placeholder="${esc(T.ph)}" aria-label="${esc(T.title)}"><button type="submit">${ICON}<span>${T.go}</span></button></form><button type="button" class="jd-x" aria-label="${T.close}">✕</button></div>
<div class="jd-tools"><button type="button" class="jd-ixb" aria-pressed="false">${T.index}</button><span class="jd-hint">${T.hint}</span></div>
<div class="jd-body" aria-live="polite"><p class="jd-head"></p><div class="jd-res"></div></div></div>`;
  document.body.append(ov);
  const input = $('input', ov), head = $('.jd-head', ov), res = $('.jd-res', ov), ixb = $('.jd-ixb', ov);
  let lastFocus = null;
  function open(q) {
    lastFocus = document.activeElement; ov.classList.add('open'); document.documentElement.style.overflow = 'hidden';
    if (q != null) input.value = q;
    setTimeout(() => { input.focus(); input.select(); }, 30);
    if (!IDX) { head.textContent = T.load; load().then(() => { head.textContent = ''; if (input.value.trim()) run(input.value); else showIndex(); }).catch(() => { head.textContent = T.fail; }); }
    else if (!input.value.trim() && !res.innerHTML) showIndex();
  }
  function close() { ov.classList.remove('open'); document.documentElement.style.overflow = ''; if (lastFocus && lastFocus.focus) lastFocus.focus(); }
  btn.addEventListener('click', () => open());
  $('.jd-x', ov).addEventListener('click', close);
  ov.addEventListener('click', e => { if (e.target === ov) close(); });
  $('.jd-form', ov).addEventListener('submit', e => { e.preventDefault(); run(input.value); });
  let qt; input.addEventListener('input', () => { clearTimeout(qt); const v = input.value.trim(); if (v.length >= 2) qt = setTimeout(() => run(v), 400); else if (!v) showIndex(); });
  ixb.addEventListener('click', () => { if (ixb.getAttribute('aria-pressed') === 'true' && input.value.trim()) run(input.value); else showIndex(); });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && ov.classList.contains('open')) { close(); return; }
    const t = e.target, tag = (t && t.tagName) || '';
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (t && t.isContentEditable)) return;
    if (e.key === '/' && !e.ctrlKey && !e.metaKey && !e.altKey) { e.preventDefault(); open(); }
  });

  function showIndex() {
    if (!IDX) return;
    ixb.setAttribute('aria-pressed', 'true'); head.innerHTML = esc(T.idxHelp);
    const seen = new Set(); const terms = IDX.terms.filter(t => !seen.has(t[0]) && seen.add(t[0]));
    terms.sort((a, b) => a[0].localeCompare(b[0], EN ? 'en' : 'ne'));
    let html = '', L = '';
    for (const [t, ia] of terms) {
      const f = EN ? t.normalize('NFD')[0].toUpperCase() : t[0];
      if (f !== L) { html += (L ? '</div>' : '') + `<div class="jd-ix"><h5>${esc(f)}</h5>`; L = f; }
      html += `<button type="button" data-t="${esc(t)}">${esc(t)}${ia && !EN ? ' <i>' + esc(ia) + '</i>' : ''}</button>`;
    }
    res.innerHTML = html + (L ? '</div>' : '');
    $$('button[data-t]', res).forEach(b => b.addEventListener('click', () => { input.value = b.dataset.t; run(b.dataset.t); }));
  }

  const here = () => location.pathname.split('/').pop() || 'index.html';
  const samePage = url => { const u = new URL(url, location.href); return u.pathname === location.pathname && u.search === location.search; };
  let CUR = { q: '', ns: [] };
  function run(q) {
    clearTimeout(qt); q = q.trim();
    if (!IDX) { open(q); return; }
    ixb.setAttribute('aria-pressed', 'false');
    const ns = needles(q, IDX.terms);
    if (!ns.length) { showIndex(); return; }
    CUR = { q, ns };
    const hits = []; let total = 0;
    IDX.n.forEach((s, i) => { const h = findIn(s, ns); if (h.length) { hits.push(i); total += h.length; } });
    const extra = LABELS.length > 1 ? ` <span>(${T.also}: ${esc(LABELS.join(', '))})</span>` : '';
    head.innerHTML = hits.length ? T.found(esc(q), total, hits.length) + extra : T.none(esc(q));
    // group by page, current page first
    const groups = new Map();
    for (const i of hits) { const b = IDX.blocks[i]; const g = b[1]; if (!groups.has(g)) groups.set(g, []); groups.get(g).push(i); }
    const order = [...groups.keys()].sort((a, b) => {
      const ha = groups.get(a).some(i => samePage(new URL(IDX.blocks[i][0], new URL(EN ? 'en/' : './', BASE)))) ? 0 : 1;
      const hb = groups.get(b).some(i => samePage(new URL(IDX.blocks[i][0], new URL(EN ? 'en/' : './', BASE)))) ? 0 : 1;
      return ha - hb || a - b;
    });
    let html = '';
    for (const g of order) {
      const items = groups.get(g);
      const isHere = items.some(i => samePage(abs(IDX.blocks[i][0])));
      html += `<h4 class="jd-grp">${esc(IDX.pages[g])}${isHere ? ' · ' + T.here : ''} (${dv(items.length)})</h4><ul class="jd-list">`;
      items.forEach((i, k) => {
        const b = IDX.blocks[i], lab = IDX.labels[b[2]];
        html += `<li tabindex="0" data-i="${i}"${k >= 8 ? ' hidden' : ''}>${lab ? `<span class="jd-lab">${esc(lab)}</span>` : ''}${snippet(b[3], ns)}</li>`;
      });
      html += '</ul>' + (items.length > 8 ? `<button type="button" class="jd-more">${T.more(items.length - 8)}</button>` : '');
    }
    res.innerHTML = html;
    if (!EN) {
      const link = document.createElement('a');
      const path = new URL('study/', BASE);
      path.searchParams.set('q', q);
      path.hash = 'revision';
      link.href = path.href;
      link.textContent = 'स्मरण कार्ड, परीक्षा र चिना अभ्यासमा पनि खोज्नुहोस् →';
      link.style.cssText = 'display:block;padding:12px;text-decoration:underline;color:inherit';
      res.prepend(link);
    }
    $$('.jd-more', res).forEach(m => m.addEventListener('click', () => { $$('li[hidden]', m.previousElementSibling).forEach(li => li.hidden = false); m.remove(); }));
    $$('.jd-list li', res).forEach(li => {
      const go = () => openHit(+li.dataset.i);
      li.addEventListener('click', go); li.addEventListener('keydown', e => { if (e.key === 'Enter') go(); });
    });
    res.parentElement.scrollTop = 0;
  }
  const abs = url => new URL(url, new URL(EN ? 'en/' : './', BASE));
  function openHit(i) {
    const b = IDX.blocks[i], url = abs(b[0]);
    const pending = { q: CUR.q, ns: CUR.ns, key: IDX.n[i].slice(0, 60), path: url.pathname, search: url.search };
    if (samePage(url)) { close(); landOn(pending); return; }
    try { sessionStorage.setItem('jd-search', JSON.stringify(pending)); } catch (_) {}
    location.href = url.href;
  }

  /* ---- on the page: highlight and step through ---- */
  const fb = document.createElement('div');
  fb.className = 'jd-fb'; fb.hidden = true; fb.setAttribute('role', 'toolbar'); fb.setAttribute('aria-label', T.title);
  fb.innerHTML = `<span class="q"></span><span class="n" aria-live="polite"></span><button type="button" class="p" aria-label="${T.prev}">▲</button><button type="button" class="nx" aria-label="${T.next}">▼</button><button type="button" class="l">${T.list}</button><button type="button" class="x" aria-label="${T.close}">✕</button>`;
  document.body.append(fb);
  let P = { items: [], i: -1, ns: [], q: '' };
  const BLOCKSEL = 'main p,main li,main h1,main h2,main h3,main h4,main h5,main summary,main figcaption,main dt,main dd,main blockquote,main caption,main tr';
  const visible = el => !!(el.offsetWidth || el.offsetHeight || el.getClientRects().length) && !el.closest('.chapter-focus-hidden,[hidden]');
  function pageBlocks() {
    const root = $('main') ? null : document.body;
    const list = root ? $$('p,li,h1,h2,h3,h4,summary,figcaption,dt,dd,tr', root) : $$(BLOCKSEL);
    return list.filter(el => !el.closest('header,footer,nav,.jd-ov,.jd-fb,[aria-live],select,button') && !(el.tagName === 'LI' && el.querySelector('ul,ol,p')) && !(el.tagName === 'P' && el.closest('li')));
  }
  function clearMarks() { $$('mark.jd-hit').forEach(m => { const p = m.parentNode; m.replaceWith(...m.childNodes); p.normalize(); }); }
  function markBlock(el, ns) {
    const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); const nodes = []; let raw = '';
    while (w.nextNode()) { const t = w.currentNode; if (t.parentElement.closest('svg,script,style,select,option')) continue; nodes.push([t, raw.length]); raw += t.data; }
    const { s, m } = normMap(raw); const hits = findIn(s, ns); const segs = [];
    for (const [a, b] of hits) { const ra = m[a], rb = m[b - 1] + 1; for (const [t, off] of nodes) { const s0 = Math.max(ra, off), e0 = Math.min(rb, off + t.data.length); if (s0 < e0) segs.push([t, s0 - off, e0 - off]); } }
    const marks = [];
    for (let i = segs.length - 1; i >= 0; i--) { const [t, a, b] = segs[i]; const r = document.createRange(); r.setStart(t, a); r.setEnd(t, b); const mk = document.createElement('mark'); mk.className = 'jd-hit'; r.surroundContents(mk); marks.unshift(mk); }
    return marks;
  }
  function go(i) {
    if (!P.items.length) return;
    P.i = (i + P.items.length) % P.items.length; clearMarks();
    const el = P.items[P.i]; const d = el.closest('details'); if (d) d.open = true;
    const ms = markBlock(el, P.ns); (ms[0] || el).scrollIntoView({ block: 'center' });
    ms.forEach((x, k) => x.classList.toggle('cur', k === 0));
    el.classList.remove('jd-flash'); void el.offsetWidth; el.classList.add('jd-flash');
    $('.q', fb).textContent = '“' + P.q + '”'; $('.n', fb).textContent = dv(P.i + 1) + '/' + dv(P.items.length); fb.hidden = false;
  }
  function landOn(p) {
    const blocks = pageBlocks().filter(visible);
    const items = blocks.filter(el => findIn(normMap(el.textContent).s, p.ns).length);
    P = { items, i: -1, ns: p.ns, q: p.q };
    if (!items.length) { open(p.q); return; }
    let start = items.findIndex(el => normMap(el.textContent).s.startsWith(p.key));
    if (start < 0) start = items.findIndex(el => normMap(el.textContent).s.includes(p.key.slice(0, 30)));
    go(start < 0 ? 0 : start);
  }
  $('.p', fb).addEventListener('click', () => go(P.i - 1));
  $('.nx', fb).addEventListener('click', () => go(P.i + 1));
  $('.l', fb).addEventListener('click', () => open(P.q));
  $('.x', fb).addEventListener('click', () => { clearMarks(); fb.hidden = true; P.items = []; });

  let pend = null;
  try { pend = JSON.parse(sessionStorage.getItem('jd-search') || 'null'); sessionStorage.removeItem('jd-search'); } catch (_) {}
  if (pend && pend.path === location.pathname && pend.search === location.search) {
    input.value = pend.q;
    const start = () => setTimeout(() => landOn(pend), 350);
    if (document.readyState === 'complete') start(); else addEventListener('load', start);
    load().then(() => run(pend.q)).catch(() => {});
  }
})();
