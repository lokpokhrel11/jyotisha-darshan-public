/* ज्योतिष दर्शन · हस्त-गणना अभ्यास (chapters 4–5).
   Guruji's hand methods, step by step:
     A  घण्टा-मिनेट ↔ घडी-पला  ("५ ले गुणा, २ ले भाग", §4.1–4.2, pp. 38–40)
     B  इष्टकाल by Guruji's वेलान्तर formula and three cases (§4.3–4.6, pp. 40–54)
     C  भयात, भभोग and चरण from Pañcāṅga rows (§5.1–5.6, pp. 54–66)
   Guruji's own worked examples come first; new problems are generated and solved by
   the same rules. All arithmetic is in whole seconds or vipalas. Progress is kept in
   localStorage 'jd-ganana-v1' = {A:{c,t},B:{c,t},C:{c,t}} (c = steps right first time). */
(function () {
  'use strict';
  const root = document.getElementById('ganana-study');
  if (!root) return;

  const ND = '०१२३४५६७८९';
  const ne = (x) => String(x).replace(/\d/g, (d) => ND[d]);
  const toInt = (s) => {
    const t = String(s || '').trim().replace(/[०-९]/g, (d) => ND.indexOf(d)).replace(/^\+/, '').replace(/[−–]/g, '-');
    return /^-?\d+$/.test(t) ? parseInt(t, 10) : NaN;
  };
  const pad = (n) => String(n).padStart(2, '0');
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  // ---- time helpers (minutes, seconds, vipala) ----
  const hm = (m) => `${ne(Math.floor(m / 60))}:${ne(pad(m % 60))}`;
  const ghadi = (vip) => { const g = Math.floor(vip / 3600), p = Math.floor(vip / 60) % 60, v = vip % 60; return { g, p, v }; };
  const gpv = (vip) => { const x = ghadi(vip); return `${ne(x.g)} घडी ${ne(x.p)} पला` + (x.v ? ` ${ne(x.v)} विपला` : ''); };
  const gp = (pala) => `${ne(Math.floor(pala / 60))}/${ne(pad(pala % 60))}`;
  // Guruji: ×5 ÷2 on hours:minutes is exact: 1 minute = 2.5 pala = 150 vipala.
  const minutesToVipala = (m) => m * 150;
  // Guruji's rounding of a समयान्तर in min।sec: 30 seconds or more counts as a minute.
  const roundVel = (sec) => Math.sign(sec) * Math.floor((Math.abs(sec) + 30) / 60);
  const clock = (m) => { // 24h minutes → Nepali 12h clock with period word
    const h = Math.floor(m / 60) % 24, mi = m % 60, h12 = ((h + 11) % 12) + 1;
    const w = h < 1 ? 'राति' : h < 3 ? 'राति' : h < 12 ? 'बिहान' : h < 16 ? 'दिउँसो' : h < 20 ? 'बेलुका' : 'राति';
    return `${w} ${ne(h12)}:${ne(pad(mi))}`;
  };
  const NAK = ['अश्विनी', 'भरणी', 'कृत्तिका', 'रोहिणी', 'मृगशिरा', 'आर्द्रा', 'पुनर्वसु', 'पुष्य', 'आश्लेषा', 'मघा', 'पूर्वाफाल्गुनी', 'उत्तराफाल्गुनी', 'हस्त', 'चित्रा', 'स्वाती', 'विशाखा', 'अनुराधा', 'ज्येष्ठा', 'मूल', 'पूर्वाषाढा', 'उत्तराषाढा', 'श्रवण', 'धनिष्ठा', 'शतभिषा', 'पूर्वाभाद्रपदा', 'उत्तराभाद्रपदा', 'रेवती'];

  // District time differences (min, sec) from the Sūrya Pañcāṅga table quoted at p.45;
  // a spread of 28 head-quarters. The four entries the notes flag as doubtful are not used.
  const DIST = [['झापा', 7, 16], ['इलाम', 6, 40], ['मोरङ', 4, 8], ['धनकुटा', 4, 20], ['भोजपुर', 3, 16], ['सप्तरी', 2, 0], ['धनुषा', -1, 16],
    ['पर्सा', -5, 32], ['काठमाडौँ', -3, 44], ['ललितपुर', -3, 40], ['भक्तपुर', -3, 16], ['काभ्रे', -2, 44], ['चितवन', -7, 16], ['गोरखा', -6, 36],
    ['मनाङ', -8, 0], ['कास्की', -9, 4], ['तनहुँ', -7, 52], ['स्याङ्जा', -9, 28], ['पाल्पा', -9, 28], ['रूपन्देही', -11, 12], ['दाङ', -15, 4],
    ['बाँके', -18, 28], ['सुर्खेत', -18, 24], ['जुम्ला', -16, 16], ['डोटी', -21, 4], ['कैलाली', -22, 36], ['कञ्चनपुर', -24, 16], ['बैतडी', -23, 56]]
    .map(([n, m, s]) => [n, Math.sign(m || 1) * (Math.abs(m) * 60 + s)]);
  const velText = (sec) => `${sec < 0 ? '−' : '+'}${ne(Math.floor(Math.abs(sec) / 60))}।${ne(pad(Math.abs(sec) % 60))}`;

  // ---- solvers ----
  function solveA(q) {
    if (q.dir === 'to') return { vip: minutesToVipala(q.min) };
    return { min: q.vip / 150 };
  }
  function solveB(q) {
    // q.birth is the 24-hour clock time in minutes. The student reads it on a 12-hour clock.
    let plus = 0, birth24 = q.birth;
    if (q.pre) { plus = 24; birth24 = q.birth + 1440; }          // अवस्था ग: after 1 a.m., before sunrise
    else if (q.birth >= 13 * 60) plus = 12;                       // अवस्था ख: 1 p.m. onwards
    else if (q.birth < 60) { plus = 12; birth24 = q.birth + 1440; } // राति १२:xx after midnight (p.49)
    const gs = q.sunrise - 4;                                     // Gaurishankar sunrise: calendar − 0:04
    const vel = roundVel(q.vel);
    const diff = birth24 + vel - gs;
    return { plus, birth24, gs, vel, diff, vip: minutesToVipala(diff) };
  }
  function solveC(q) {
    // q: g (previous day's end of gata nakshatra), e (birth day's end), n (next day's end), ishta — all in pala
    if (q.kshaya) {
      const bhabhog = q.e2 - q.e, bhayat = q.ishta - q.e;
      return finishC(q, 3, q.k + 1, bhayat, bhabhog);
    }
    if (q.ishta <= q.e) return finishC(q, 1, q.k, 3600 - q.g + q.ishta, 3600 - q.g + q.e);
    return finishC(q, 2, q.k + 1, q.ishta - q.e, 3600 - q.e + q.n);
  }
  function finishC(q, avastha, nak, bhayat, bhabhog) {
    const pada = Math.min(4, Math.floor((bhayat * 4) / bhabhog) + 1); // compare in quarter-pala: exact
    return { avastha, nak: ((nak % 27) + 27) % 27, bhayat, bhabhog, pada };
  }

  // ---- Guruji's worked examples (answers as printed in the notes) ----
  const EX = {
    A: [
      { label: 'गुरुजी (मूल कापी): ११ घण्टा ४५ मिनेट', dir: 'to', min: 11 * 60 + 45, book: '२९ घडी २२ पला ३० विपला', ref: '§४.२' },
      { label: 'उदाहरण क: ९ घण्टा १२ मिनेट', dir: 'to', min: 9 * 60 + 12, book: '२३ घडी ०० पला', ref: '§४.२' },
      { label: 'उदाहरण ख: ९ घण्टा १३ मिनेट', dir: 'to', min: 9 * 60 + 13, book: '२३ घडी २ पला ३० विपला', ref: '§४.२' },
      { label: 'अभ्यास: ७ घण्टा २५ मिनेट', dir: 'to', min: 7 * 60 + 25, book: '१८ घडी ३२ पला ३० विपला', ref: '§४.८' },
      { label: 'उल्टो: २३ घडी', dir: 'from', vip: 23 * 3600, book: '९ घण्टा १२ मिनेट', ref: '§४.२' },
      { label: 'उल्टो अभ्यास: ४१ घडी ३० पला', dir: 'from', vip: 41 * 3600 + 30 * 60, book: '१६ घण्टा ३६ मिनेट', ref: '§४.८' }
    ],
    B: [
      { label: 'झापा, असार २७, दिउँसो २:१५ (गुरुजी)', place: 'झापा', vel: 7 * 60 + 16, sunrise: 5 * 60 + 17, birth: 14 * 60 + 15, book: '२२ घडी ५२ पला ३० विपला', ref: '§४.५' },
      { label: 'पाल्पा, साउन ४, बिहान ११:०० (गुरुजीले "ठीक छ" भनेको)', place: 'पाल्पा', vel: -(9 * 60 + 28), sunrise: 5 * 60 + 21, birth: 11 * 60, book: '१३ घडी ५५ पला', ref: '§४.६' },
      { label: 'पोखरा, साउन १, बिहान ८:००', place: 'कास्की (पोखरा)', vel: -(9 * 60 + 4), sunrise: 5 * 60 + 20, birth: 8 * 60, book: '६ घडी २७ पला ३० विपला', ref: '§४.६ क' },
      { label: 'मोरङ, असार २०, बिहान ३:०० (सूर्योदयअघि)', place: 'मोरङ', vel: 4 * 60 + 8, sunrise: 5 * 60 + 18, birth: 3 * 60, pre: true, book: '५४ घडी ३५ पला', ref: '§४.६ ख' },
      { label: 'दमौली, असार ४, दिउँसो १:०० (गुरुजी)', place: 'तनहुँ (दमौली)', vel: -(7 * 60 + 52), sunrise: 5 * 60 + 10, birth: 13 * 60, book: '१९ घडी २५ पला', ref: '§४.३ क' }
    ],
    C: [
      { label: 'जेठ २२, इष्टकाल २५/०० (गुरुजी)', k: 21, g: 50 * 60 + 53, e: 55 * 60 + 19, n: null, ishta: 25 * 60, book: 'भयात ३४/०७, भभोग ६४/२६', ref: '§५.३' },
      { label: 'जेठ २२, इष्टकाल २०/०० (गुरुजीको गृहकार्य)', k: 21, g: 50 * 60 + 53, e: 55 * 60 + 19, n: null, ishta: 20 * 60, book: 'भयात २९/०७, भभोग ६४/२६', ref: '§५.३' },
      { label: 'काभ्रे, साउन १०, इष्टकाल १४/०२', k: 17, g: null, e: 8 * 60 + 33, n: 15 * 60 + 5, ishta: 14 * 60 + 2, book: 'भयात ५/२९, भभोग ६६/३२', ref: '§५.३' },
      { label: 'रोहिणी, असार २७, इष्टकाल २२/५२', k: 2, g: null, e: 8 * 60 + 12, n: 4 * 60 + 10, ishta: 22 * 60 + 52, book: 'भयात १४/४०, भभोग ५५/५८', ref: '§५.४' },
      { label: 'क्षय मृगशिरा, आश्विन कृष्ण १६ (इष्टकाल ३०/०० अभ्यासका लागि राखिएको)', k: 3, kshaya: true, e: 3 * 60 + 43, e2: 59 * 60 + 38, ishta: 30 * 60, book: 'भभोग ५५/५५', ref: '§५.३' }
    ]
  };

  // ---- generators (rnd = Math.random or a seeded function) ----
  const ri = (rnd, a, b) => a + Math.floor(rnd() * (b - a + 1));
  function makeA(rnd) {
    if (rnd() < 0.7) return { dir: 'to', min: ri(rnd, 0, 23) * 60 + ri(rnd, 0, 59) };
    return { dir: 'from', vip: ri(rnd, 0, 59) * 3600 + ri(rnd, 0, 11) * 300 }; // pala in fives → whole minutes
  }
  function makeB(rnd) {
    const [place, vel] = DIST[ri(rnd, 0, DIST.length - 1)];
    const sunrise = ri(rnd, 5 * 60, 6 * 60 + 50);
    const kind = ri(rnd, 0, 2);
    let birth, pre = false;
    if (kind === 0) birth = ri(rnd, sunrise + 30, 12 * 60 + 59);
    else if (kind === 1) birth = ri(rnd, 13 * 60, 23 * 60 + 59);
    else { birth = ri(rnd, 60, sunrise - 30); pre = true; }
    return { place, vel, sunrise, birth, pre };
  }
  function makeC(rnd) {
    const k = ri(rnd, 1, 25), dur = () => ri(rnd, 54 * 60 + 30, 66 * 60 + 30);
    const clampP = (x) => Math.max(0, Math.min(3599, x));
    for (;;) {
      if (rnd() < 0.5) { // अवस्था १: born before the day's nakshatra ends
        const g = ri(rnd, 40 * 60, 59 * 60 + 59), e = ri(rnd, 60, 59 * 60 + 59);
        const bb = 3600 - g + e;
        if (bb < 54 * 60 + 30 || bb > 66 * 60 + 30) continue;
        const ishta = ri(rnd, 1, e);
        if (((ishta + 3600 - g) * 4) % bb === 0) continue;       // keep clear of a pada boundary
        return { k, g, e, n: clampP(dur() - 3600 + e), ishta };
      } else {           // अवस्था २: the day's nakshatra ends before birth
        const e = ri(rnd, 0, 40 * 60), n = ri(rnd, 0, 59 * 60 + 59);
        const bb = 3600 - e + n;
        if (bb < 54 * 60 + 30 || bb > 66 * 60 + 30) continue;
        const ishta = ri(rnd, e + 1, 3599);
        if (((ishta - e) * 4) % bb === 0) continue;
        return { k, g: clampP(3600 + e - dur()), e, n, ishta };
      }
    }
  }

  // ---- storage ----
  const KEY = 'jd-ganana-v1';
  let score = {};
  try { score = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { score = {}; }
  if (typeof score !== 'object' || Array.isArray(score)) score = {};
  const bump = (t, ok) => {
    const s = score[t] && typeof score[t] === 'object' ? score[t] : { c: 0, t: 0 };
    s.t = (s.t | 0) + 1; if (ok) s.c = (s.c | 0) + 1; score[t] = s;
    try { localStorage.setItem(KEY, JSON.stringify(score)); } catch (e) { /* storage unavailable */ }
    renderScore();
  };

  // ---- UI ----
  const field = (name, label, w) => `<label class="g-f"><span>${label}</span><input inputmode="numeric" autocomplete="off" data-in="${name}" size="${w || 3}"></label>`;
  const GPV = (p) => field(p + 'g', 'घडी') + field(p + 'p', 'पला') + field(p + 'v', 'विपला');
  const GP = (p) => field(p + 'g', 'घडी') + field(p + 'p', 'पला');
  const HM = (p) => field(p + 'h', 'घण्टा') + field(p + 'm', 'मिनेट');

  root.innerHTML = `<summary>हस्त-गणना अभ्यास · इष्टकाल, भयात, भभोग र चरण</summary>
    <p class="note">स्रोत: अध्ययन नोट अध्याय ४–५। गुरुजीकै विधि र सूत्र; पहिले गुरुजीका उदाहरण, त्यसपछि नयाँ अभ्यास। हरेक चरण छुट्टै जाँचिन्छ, त्यसैले एउटा गल्तीले अर्को चरण बिग्रँदैन। कुण्डली कक्षले यी अङ्क स्वचालित रूपमा निकाल्छ; यहाँ हातैले निकाल्न सिकिन्छ।</p>
    <div class="g-tabs" role="group" aria-label="अभ्यासको प्रकार">
      <button type="button" data-tab="A" aria-pressed="true">घण्टा ↔ घडी</button>
      <button type="button" data-tab="B" aria-pressed="false">इष्टकाल</button>
      <button type="button" data-tab="C" aria-pressed="false">भयात, भभोग, चरण</button>
    </div>
    <p data-score aria-live="polite"></p>
    <div class="g-pick"><label>गुरुजीका उदाहरण <select data-ex></select></label> <button type="button" data-new>नयाँ अभ्यास</button></div>
    <div data-q class="g-q"></div>`;
  const $ = (s) => root.querySelector(s);
  let tab = 'A', cur = null, sol = null, firstTry = {};

  function renderScore() {
    const s = score[tab] || { c: 0, t: 0 };
    $('[data-score]').textContent = s.t ? `यो प्रकारमा पहिलो प्रयासमै सही चरण: ${ne(s.c | 0)}/${ne(s.t | 0)}` : 'अहिलेसम्म कुनै चरण जाँचिएको छैन।';
  }

  function stepBox(id, title, inputs, help) {
    return `<fieldset class="g-step" data-step="${id}"><legend>${title}</legend>${help ? `<p class="g-help">${help}</p>` : ''}<div class="g-row">${inputs}</div>
      <p><button type="button" data-check="${id}">जाँच्नुहोस्</button> <button type="button" data-show="${id}">उत्तर देखाउनुहोस्</button></p><p class="g-fb" data-fb="${id}" aria-live="polite"></p></fieldset>`;
  }
  const choice = (id, opts) => opts.map(([v, t]) => `<label class="g-c"><input type="radio" name="${id}-${tab}" value="${v}" data-in="${id}"> ${t}</label>`).join(' ');

  // Recreate generated exercises from a seed, never render imported markup.
  let seed=null;
  function generate(n) {
    seed=n;
    $('[data-ex]').value='';
    const random=()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296);
    render(({A:makeA,B:makeB,C:makeC})[tab](random));
  }
  JD.retryCalc=origin=>{
    if(Number.isInteger(origin?.seed)) generate(origin.seed);
    else if(Number.isInteger(origin?.index)&&EX[tab][origin.index]) loadExample(origin.index);
  };
  function render(q, ex) {
    cur = q; firstTry = {};
    const S = { A: solveA, B: solveB, C: solveC }[tab];
    sol = S(q);
    let h = '';
    if (tab === 'A') {
      if (q.dir === 'to') {
        h += `<p class="g-given"><strong>दिइएको:</strong> ${ne(Math.floor(q.min / 60))} घण्टा ${ne(q.min % 60)} मिनेट। घडी-पलामा बदल्नुहोस्।</p>`;
        h += stepBox('a1', 'घडी, पला, विपला', GPV('a1'), '५ ले गुणा गर्ने, मिनेट ६० नाघे घण्टामा सार्ने, अनि २ ले भाग गर्ने।');
      } else {
        h += `<p class="g-given"><strong>दिइएको:</strong> ${gpv(q.vip)}। घण्टा-मिनेटमा बदल्नुहोस्।</p>`;
        h += stepBox('a1', 'घण्टा र मिनेट', HM('a1'), 'उल्टो: २ ले गुणा, ५ ले भाग।');
      }
    } else if (tab === 'B') {
      h += `<p class="g-given"><strong>दिइएको:</strong> जन्म ${clock(q.birth)}, जन्मस्थान ${esc(q.place)} (समयान्तर ${velText(q.vel)}, सूर्य पञ्चाङ्गको तालिका)। ${q.pre ? 'अघिल्लो दिनको' : 'जन्म दिनको'} पात्रोको सूर्योदय ${hm(q.sunrise)}।</p>`;
      h += stepBox('b1', 'चरण १ · जन्म समयमा के जोड्ने?', choice('b1', [['0', '+० (अवस्था क)'], ['12', '+१२ (अवस्था ख)'], ['24', '+२४ (अवस्था ग)']]), 'सूर्योदयदेखि दिउँसो १२:५९ सम्म +०; दिउँसो १ बजेदेखि राति १२:५९ सम्म +१२; राति १ बजेपछि सूर्योदयअघि +२४ र अघिल्लो दिनको सूर्योदय।');
      h += stepBox('b2', 'चरण २ · गौरीशङ्कर हिमालको सूर्योदय', HM('b2'), 'पात्रोको सूर्योदयबाट ०:०४ घटाउने।');
      h += stepBox('b3', 'चरण ३ · वेलान्तर, मिनेटमा (चिह्नसहित, जस्तै -९)', field('b3m', 'मिनेट', 4), 'सेकेन्ड ३० वा बढी भए १ मिनेट थप्ने, कम भए छोड्ने। पूर्व +, पश्चिम −।');
      h += stepBox('b4', 'चरण ४ · जन्म समय (२४ घण्टामा) ± वेलान्तर − सूर्योदय', HM('b4'));
      h += stepBox('b5', 'चरण ५ · इष्टकाल (× ५ ÷ २)', GPV('b5'), 'उत्तर ० देखि ६० घडीभित्र हुनुपर्छ।');
    } else {
      const row = (lbl, k, v) => `<tr><th scope="row">${lbl}</th><td>${NAK[((k % 27) + 27) % 27]}</td><td>${v === null || v === undefined ? '—' : gp(v)}</td></tr>`;
      h += `<p class="g-given"><strong>दिइएको:</strong> इष्टकाल ${gp(q.ishta)}। पञ्चाङ्गका पङ्क्ति (नक्षत्र र सूर्योदयदेखि त्यो सकिने घडी/पला):</p>`;
      if (q.kshaya) h += `<table class="g-t"><tbody>${row('जन्म दिन', q.k, q.e)}${row('त्यसपछि उही दिन', q.k + 1, q.e2)}</tbody></table><p class="g-help">एउटै दिनमा दुई नक्षत्र सकिन्छन्; दोस्रो नक्षत्रले कुनै सूर्योदय छोएन (क्षय)।</p>`;
      else h += `<table class="g-t"><tbody>${row('अघिल्लो दिन', q.k - 1, q.g)}${row('जन्म दिन', q.k, q.e)}${row('भोलि', q.k + 1, q.n)}</tbody></table>`;
      const opts = q.kshaya ? [['3', 'अवस्था ३ (क्षय नक्षत्र)']] : [['1', 'अवस्था १ (इष्टकाल ≤ जन्म दिनको नक्षत्रमान)'], ['2', 'अवस्था २ (इष्टकालले नक्षत्रमान नाघेको)']];
      h += stepBox('c1', 'चरण १ · कुन अवस्था?', choice('c1', q.kshaya ? opts.concat([['1', 'अवस्था १'], ['2', 'अवस्था २']]) : opts));
      const nk = q.kshaya ? [q.k, q.k + 1] : [q.k, q.k + 1];
      h += stepBox('c2', 'चरण २ · जन्म नक्षत्र', choice('c2', nk.map((k) => [String(((k % 27) + 27) % 27), NAK[((k % 27) + 27) % 27]])));
      h += stepBox('c3', 'चरण ३ · भयात', GP('c3'), 'अवस्था १: (६० − गत नक्षत्रमान) + इष्टकाल। अवस्था २: इष्टकाल − जन्म दिनको नक्षत्रमान। अवस्था ३: इष्टकाल − अक्षय नक्षत्रको घ.प.।');
      h += stepBox('c4', 'चरण ४ · भभोग', GP('c4'), 'अवस्था १: (६० − गत) + जन्म दिनको नक्षत्रमान। अवस्था २: (६० − जन्म दिनको) + भोलिको। अवस्था ३: क्षय − अक्षय।');
      h += stepBox('c5', 'चरण ५ · जन्म चरण (१–४)', field('c5n', 'चरण', 2), 'एक चरण = भभोग ÷ ४; भयातले कति चरण नाघ्यो हेर्ने।');
    }
    if (ex) h += `<p class="g-book">नोटमा छापिएको उत्तर: ${esc(ex.book)} (${esc(ex.ref)})</p>`;
    $('[data-q]').innerHTML = h;
  }

  function expect(id) {
    const s = sol, q = cur;
    switch (id) {
      case 'a1': return q.dir === 'to' ? { a1g: ghadi(s.vip).g, a1p: ghadi(s.vip).p, a1v: ghadi(s.vip).v } : { a1h: Math.floor(s.min / 60), a1m: s.min % 60 };
      case 'b1': return { b1: s.plus };
      case 'b2': return { b2h: Math.floor(s.gs / 60), b2m: s.gs % 60 };
      case 'b3': return { b3m: s.vel };
      case 'b4': return { b4h: Math.floor(s.diff / 60), b4m: s.diff % 60 };
      case 'b5': { const x = ghadi(s.vip); return { b5g: x.g, b5p: x.p, b5v: x.v }; }
      case 'c1': return { c1: s.avastha };
      case 'c2': return { c2: s.nak };
      case 'c3': return { c3g: Math.floor(s.bhayat / 60), c3p: s.bhayat % 60 };
      case 'c4': return { c4g: Math.floor(s.bhabhog / 60), c4p: s.bhabhog % 60 };
      case 'c5': return { c5n: s.pada };
    }
    return {};
  }
  function explain(id) {
    const s = sol, q = cur;
    switch (id) {
      case 'a1': if (q.dir === 'to') { const h = Math.floor(q.min / 60), m = q.min % 60; return `${ne(h)} × ५ = ${ne(h * 5)}, ${ne(m)} × ५ = ${ne(m * 5)}; मिनेट मिलाउँदा ${hm(q.min * 5)}; २ ले भाग: ${gpv(s.vip)}।`; }
        return `${gpv(q.vip)} = ${ne(q.vip / 60)} पला; पला ÷ २.५ = ${ne(s.min)} मिनेट = ${ne(Math.floor(s.min / 60))} घण्टा ${ne(s.min % 60)} मिनेट।`;
      case 'b1': return `+${ne(s.plus)}${q.pre ? '; सूर्योदयअघिको जन्म भएकाले अघिल्लो दिनको सूर्योदय' : ''}।`;
      case 'b2': return `${hm(q.sunrise)} − ०:०४ = ${hm(s.gs)}।`;
      case 'b3': return `${velText(q.vel)} → ${s.vel < 0 ? '−' : '+'}${ne(Math.abs(s.vel))} मिनेट (${ne(Math.abs(q.vel) % 60)} सेकेन्ड ${Math.abs(q.vel) % 60 >= 30 ? '३० वा बढी, १ मिनेट थपियो' : '३० भन्दा कम, छोडियो'})।`;
      case 'b4': { const b = s.birth24; return `${hm(b)} ${s.vel < 0 ? '−' : '+'} ०:${ne(pad(Math.abs(s.vel)))} − ${hm(s.gs)} = ${hm(s.diff)}।`; }
      case 'b5': return `${hm(s.diff)} × ५ ÷ २ = ${gpv(s.vip)}।`;
      case 'c1': return s.avastha === 3 ? 'जन्म दिनमा दुई नक्षत्र सकिन्छन्: अवस्था ३।' : (s.avastha === 1 ? `इष्टकाल ${gp(q.ishta)} ≤ ${gp(q.e)}: अवस्था १।` : `इष्टकाल ${gp(q.ishta)} > ${gp(q.e)}: अवस्था २।`);
      case 'c2': return `${NAK[s.nak]}।`;
      case 'c3': return s.avastha === 1 ? `(६० − ${gp(q.g)}) + ${gp(q.ishta)} = ${gp(s.bhayat)}।` : (s.avastha === 2 ? `${gp(q.ishta)} − ${gp(q.e)} = ${gp(s.bhayat)}।` : `${gp(q.ishta)} − ${gp(q.e)} = ${gp(s.bhayat)}।`);
      case 'c4': return s.avastha === 1 ? `(६० − ${gp(q.g)}) + ${gp(q.e)} = ${gp(s.bhabhog)}।` : (s.avastha === 2 ? `(६० − ${gp(q.e)}) + ${gp(q.n)} = ${gp(s.bhabhog)}।` : `${gp(q.e2)} − ${gp(q.e)} = ${gp(s.bhabhog)}।`);
      case 'c5': { const q4 = s.bhabhog * 15; return `एक चरण = ${gp(s.bhabhog)} ÷ ४ = ${gpv(q4)}; भयात ${gp(s.bhayat)} ले ${ne(s.pada - 1)} चरण नाघ्यो: चरण ${ne(s.pada)}।`; }
    }
    return '';
  }
  function readStep(id) {
    const want = expect(id), got = {};
    for (const k of Object.keys(want)) {
      const radios = root.querySelectorAll(`input[type=radio][data-in="${k}"]`);
      if (radios.length) { const r = [...radios].find((x) => x.checked); got[k] = r ? toInt(r.value) : NaN; continue; }
      const el = root.querySelector(`[data-in="${k}"]`);
      const v = el ? el.value : '';
      got[k] = (v.trim() === '' && /v$/.test(k)) ? 0 : toInt(v);   // empty vipala means 0
    }
    return { want, got };
  }
  root.addEventListener('click', (e) => {
    const t = e.target.closest('button');
    if (!t || !root.contains(t)) return;
    if (t.dataset.tab) {
      tab = t.dataset.tab;
      root.querySelectorAll('[data-tab]').forEach((b) => b.setAttribute('aria-pressed', String(b === t)));
      fillExamples(); loadExample(0); renderScore(); return;
    }
    if (t.hasAttribute('data-new')) { generate(Math.floor(Math.random()*4294967296)); return; }
    const id = t.dataset.check || t.dataset.show;
    if (!id) return;
    const fb = root.querySelector(`[data-fb="${id}"]`);
    if (t.dataset.show) { fb.textContent = 'उत्तर: ' + explain(id); fb.className = 'g-fb shown'; if (!(id in firstTry)) { firstTry[id] = false; bump(tab, false); } return; }
    const { want, got } = readStep(id);
    if (Object.values(got).some((v) => Number.isNaN(v))) { fb.textContent = 'सबै कोठामा अङ्क लेख्नुहोस् वा एउटा छान्नुहोस्।'; fb.className = 'g-fb'; return; }
    const ok = Object.keys(want).every((k) => got[k] === want[k]);
    if (!(id in firstTry)) { firstTry[id] = ok; bump(tab, ok);
      JD.result('calc:'+id,ok,t.closest('fieldset').querySelector('legend').textContent,{seed,index:Number($('[data-ex]').value)}); }
    fb.textContent = ok ? 'सही। ' + explain(id) : 'मिलेन। फेरि हेर्नुहोस्, वा "उत्तर देखाउनुहोस्" थिच्नुहोस्।';
    fb.className = 'g-fb ' + (ok ? 'ok' : 'no');
  });
  function fillExamples() {
    const sel = $('[data-ex]');
    sel.innerHTML = '<option value="">— नयाँ अभ्यास चलिरहेको —</option>' + EX[tab].map((x, i) => `<option value="${i}">${esc(x.label)}</option>`).join('');
  }
  function loadExample(i) { seed=null; $('[data-ex]').value = String(i); render(EX[tab][i], EX[tab][i]); }
  $('[data-ex]').addEventListener('change', (e) => { if (e.target.value !== '') loadExample(+e.target.value); });
  fillExamples(); loadExample(0); renderScore();

  window.JDGanana = { solveA, solveB, solveC, makeA, makeB, makeC, EX, DIST };
})();
