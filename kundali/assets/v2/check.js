import {L, names} from './i18n.js';
// चिना जाँच: compare an existing चिना (handwritten, another app or a पञ्चाङ्ग) with this chart, step by step.
export function initCheck(E) {
  const {byId, nep, ascii, signs, planets, nakshatras, dashaOrder, dashaYears, unit, cycle, signSize, padaSize, d9Sign, duration, formatClock} = E;
  const section = byId('check'), form = byId('checkForm'), out = byId('checkOut'), error = byId('checkError');
  if (!section) return;
  // Older versions could save an API key for photo reading (since removed) under this name; clear it if it is still there.
  try { localStorage.removeItem('jyotisha-kundali-anthropic-key'); sessionStorage.removeItem('jyotisha-kundali-anthropic-key'); } catch (_) {}
  const deg = mas => mas / unit;
  const ang = d => ((d % 360) + 360) % 360;
  const dmsText = d => { const s = Math.floor(ang(d) / 30), r = ang(d) - s * 30; let a = Math.floor(r), m = Math.round((r - a) * 60); if (m === 60) { a += 1; m = 0; } return signs[s] + ' ' + nep(a) + '°' + nep(String(m).padStart(2, '0')) + '′'; };
  const arcText = d => { const m = Math.round(Math.abs(d) * 60); return m >= 60 ? nep(Math.floor(m / 60)) + '°' + nep(m % 60) + '′' : nep(m) + '′'; };
  const H = () => L(' घण्टा ', ' h ', ' घंटे '), Mi = () => L(' मिनेट', ' min', ' मिनट'), S = () => L(' सेकेन्ड', ' s', ' सेकंड');
  const secText = s => { s = Math.round(Math.abs(s)); return s >= 3600 ? nep(Math.floor(s / 3600)) + H() + nep(Math.floor(s / 60) % 60) + Mi() : s >= 60 ? nep(Math.floor(s / 60)) + Mi() + ' ' + nep(s % 60) + S() : nep(s) + S(); };
  const ymd = years => { const y = Math.floor(years + 1e-9), mf = (years - y) * 12, m = Math.floor(mf + 1e-9); let d = Math.round((mf - m) * 30); return nep(y) + L(' वर्ष ', ' y ', ' वर्ष ') + nep(m) + L(' महिना ', ' m ', ' माह ') + nep(d) + L(' दिन', ' d', ' दिन'); };
  const nakName = i => nakshatras[i].name;
  const lordOf = nak => planets[dashaOrder[nak % 9]];
  const yearsOf = nak => dashaYears[nak % 9];

  // fill selects
  const fill = (id, items, blank) => { const el = byId(id), keep = el.value; el.replaceChildren(new Option(blank, '')); items.forEach((t, i) => el.append(new Option(t, String(i)))); el.value = keep; };
  const fillAll = () => {
    const unknown = L('थाहा छैन', 'Not known', 'ज्ञात नहीं');
    fill('cLagnaSign', signs, unknown); fill('cNavamsa', signs, unknown);
    fill('cNak', nakshatras.map(n => n.name), unknown); fill('cPada', [1, 2, 3, 4].map(nep), '—');
    fill('cDashaLord', dashaOrder.map(i => planets[i]), unknown);
  };
  fillAll();
  window.addEventListener('langchange', fillAll);

  const parseDegMin = (text, label) => { const t = ascii(text); if (!t) return null; const m = /^(\d{1,2})(?:\s*[/:° ]\s*(\d{1,2}(?:\.\d+)?))?$/.exec(t); if (!m || +m[1] >= 30 || +(m[2] || 0) >= 60) throw Error(L(label + ' अंश/कलामा लेख्नुहोस् (जस्तै १२/३०)।', label + ': write degrees/minutes, e.g. 12/30.', label + ' अंश/कला में लिखें (जैसे 12/30)।')); return +m[1] + (+(m[2] || 0)) / 60; };
  const parseMoon = text => { const t = ascii(text); if (!t) return null; const m = /^(\d{1,2})\s*\/\s*(\d{1,2})\s*\/\s*(\d{1,2})(?:\s*\/\s*(\d{1,2}))?$/.exec(t); if (!m || +m[1] >= 12 || +m[2] >= 30 || +m[3] >= 60) throw Error(L('चन्द्र स्पष्ट राशि/अंश/कला ढाँचामा लेख्नुहोस् (जस्तै ०/२०/१५)।', 'Write the Moon as sign/degree/minute, e.g. 0/20/15.', 'चंद्र स्पष्ट राशि/अंश/कला रूप में लिखें (जैसे 0/20/15)।')); return +m[1] * 30 + +m[2] + +m[3] / 60 + +(m[4] || 0) / 3600; };
  const parseYmd = text => { const t = ascii(text); if (!t) return null; const m = /^(\d{1,2})\s*\/\s*(\d{1,2})\s*\/\s*(\d{1,2})$/.exec(t); if (!m || +m[2] >= 12 || +m[3] >= 31) throw Error(L('दशा शेष वर्ष/महिना/दिनमा लेख्नुहोस् (जस्तै ७/४/१७)।', 'Write the daśā balance as years/months/days, e.g. 7/4/17.', 'दशा शेष वर्ष/माह/दिन में लिखें (जैसे 7/4/17)।')); return +m[1] + +m[2] / 12 + +m[3] / 360; };
  const parseClock = (text, label) => ascii(text) ? E.clock(text, label) : null;
  const parseGhadi = (text, label) => ascii(text) ? E.ghadiInput(text, label) : null;

  async function lagnaAt(swe, utcMs, record) {
    const modes = {lahiri: swe.SE_SIDM_LAHIRI, raman: swe.SE_SIDM_RAMAN, krishnamurti: swe.SE_SIDM_KRISHNAMURTI};
    swe.swe_set_sid_mode(modes[record.ayan], 0, 0);
    return ang(swe.swe_houses_ex(E.jdUnix + utcMs / E.dayMs, swe.SEFLG_SIDEREAL, +record.lat, +record.lon, 'W').ascmc[0]);
  }
  function riseVariant(swe, record, dates, kind) {
    const tz = E.timeZone(record);
    const lon = +record.lon, lat = +record.lat;
    let start; try { start = tz.utc(dates.day); } catch (_) { return null; }
    const at = (lo, la, flags) => { try { return E.fromJulian(swe.swe_rise_trans(E.jdUnix + start / E.dayMs, swe.SE_SUN, null, swe.SEFLG_MOSEPH, flags, [lo, la, 0], 0, 15)); } catch (_) { return null; } };
    let utc;
    if (kind === 'almanac') utc = at(lon, lat, swe.SE_CALC_RISE);
    else { const k = at(85 + 19 / 60, 27.7, swe.SE_CALC_RISE | swe.SE_BIT_HINDU_RISING); utc = k === null ? null : k - (lon - (85 + 19 / 60)) * 240000; }
    if (utc === null) return null;
    const wall = tz.local(utc); return (wall - dates.day) / 1000;
  }
  // Summarise a computed chart into the values the चिना जाँच compares.
  function summary(chart) {
    const p = chart.position, moon = deg(p[2]), lagna = deg(p[0]);
    const step = Math.floor(p[2] / padaSize), nak = Math.floor(step / 4);
    const period = chart.period, frac = period ? period.elapsed / period.total : (p[2] % (4 * padaSize)) / (4 * padaSize);
    return {bs: chart.dates.bs, offset: chart.metadata?.offset, rise: chart.rise?.local ?? null, ishta: chart.rise?.elapsed ?? null,
      lagna, navamsa: d9Sign(p[0]), moon, nak, pada: step % 4, timePada: period ? Math.min(3, Math.floor(4 * frac)) : null,
      bhayat: period?.elapsed ?? null, bhabhoga: period?.total ?? null, dashaLord: nak % 9, balance: yearsOf(nak) * (1 - frac),
      tithi: Math.floor(E.mod(p[2] - p[1], cycle) / (12 * unit))};
  }

  // ── “What changed?” helpers ──
  const COL_OF_STEP = {rise: 'rise', ishta: 'ishta', lagna: 'lagna', navamsa: 'navamsa', moon: 'moon', nak: 'nak', dasha: 'balance'};
  function stepInfo(record, cur) {
    const ayan = names().ayan[record.ayan], utc = cur.astronomy?.utc || '';
    return {
      bs: {ours: L('समाविष्ट वि.सं. तालिका (२०००–२०९०) बाट रूपान्तरण', 'Converted with the included BS table (2000–2090)', 'शामिल वि.सं. तालिका (2000–2090) से रूपांतरण'),
        check: L('वि.सं. मितिलाई जन्म दर्ता र पात्रोसँग रुजु गर्नुहोस्। मध्यरात वा सूर्योदयअघिको जन्ममा परम्परागत मिति अघिल्लो दिनको हुन सक्छ।', 'Compare the BS date with the birth registration and the almanac. For a birth after midnight but before sunrise, the traditional date can be the previous day.', 'वि.सं. तिथि को जन्म पंजीकरण और पंचांग से मिलाएँ। आधी रात के बाद पर सूर्योदय से पहले के जन्म में पारंपरिक तिथि पिछला दिन हो सकती है।')},
      ad: {ours: L('जन्म विवरणमा प्रविष्ट वा वि.सं. बाट रूपान्तरित', 'Entered in the birth details or converted from BS', 'जन्म विवरण में डाली या वि.सं. से रूपांतरित'),
        check: L('ई.सं. मिति जन्म दर्तासँग मिलाउनुहोस्। मध्यरातनजिकको जन्म, पुरानो पात्रो वा रूपान्तरणको त्रुटि हेर्नुहोस्।', 'Compare the AD date with the birth registration. Look for a birth near midnight, an old calendar, or a conversion error.', 'ईस्वी तिथि को जन्म पंजीकरण से मिलाएँ। आधी रात के पास का जन्म, पुराना पंचांग या रूपांतरण त्रुटि देखें।')},
      offset: {ours: E.offsetSourceText(record, cur),
        check: L('जन्म समय कुन घडीमा लेखिएको हो हेर्नुहोस्: नेपालमा १९८६ अघि +०५:३० र पछि +०५:४५; भारतमा IST, १९४२–४५ मा +०६:३०, बम्बई र कलकत्ताका आफ्नै समय; पुराना चिनामा स्थानीय मध्यम समय।', 'Find out which clock the birth time was written in: Nepal used +05:30 before 1986 and +05:45 after; India used IST, +06:30 in 1942–45, and city times in Bombay and Calcutta; older charts may use local mean time.', 'जन्म समय किस घड़ी में लिखा गया, यह देखें: नेपाल में 1986 से पहले +05:30 और बाद में +05:45; भारत में IST, 1942–45 में +06:30, बंबई और कलकत्ता के अपने समय; पुरानी कुंडलियों में स्थानीय माध्य समय।')},
      rise: {ours: record.riseMode === 'auto' ? L('हिन्दू सूर्योदय: बिम्बको केन्द्र, अपवर्तनबिना, समुद्र सतह (Swiss Ephemeris)', 'Hindu sunrise: centre of the disc, no refraction, sea level (Swiss Ephemeris)', 'हिंदू सूर्योदय: बिंब का केंद्र, अपवर्तन बिना, समुद्र तल (Swiss Ephemeris)') : L('जन्म विवरणमा प्रविष्ट', 'As entered in the birth details', 'जन्म विवरण में डाला गया'),
        check: L('चिनाको सूर्योदय कुन पञ्चाङ्ग र कुन ठाउँको हो हेर्नुहोस्; काठमाडौँको सूर्योदयमा वेलान्तर (देशान्तर संशोधन) गरिएको छ कि छैन; बिम्बको माथिल्लो किनारा वा केन्द्र लिइएको हो।', 'Find which almanac and which place the chart\'s sunrise came from; whether a Kathmandu sunrise was corrected for longitude; and whether the upper limb or the centre of the Sun was used.', 'कुंडली का सूर्योदय किस पंचांग और किस स्थान का है; काठमांडू के सूर्योदय में वेलांतर किया गया या नहीं; ऊपरी किनारा या केंद्र लिया गया, यह देखें।')},
      ishta: {ours: L('जन्म समय − सूर्योदय; १ घडी = २४ मिनेट', 'Birth time − sunrise; 1 ghaṭī = 24 minutes', 'जन्म समय − सूर्योदय; 1 घड़ी = 24 मिनट'),
        check: L('जन्म समयबाट सूर्योदय घटाएर घडी–पलामा फेरि निकाल्नुहोस्। सूर्योदयअघिको जन्ममा अघिल्लो दिनको सूर्योदय प्रयोग भयो कि भएन हेर्नुहोस्।', 'Subtract the sunrise from the birth time again and convert to ghaṭī–pala. For a birth before sunrise, check that the previous day\'s sunrise was used.', 'जन्म समय से सूर्योदय घटाकर घड़ी–पल में फिर निकालें। सूर्योदय से पहले के जन्म में पिछले दिन का सूर्योदय लिया गया या नहीं, देखें।')},
      lagna: {ours: L('Swiss Ephemeris, अयनांश ' + ayan + ', UTC ' + utc, 'Swiss Ephemeris, ' + ayan + ' ayanāṃśa, UTC ' + utc, 'Swiss Ephemeris, अयनांश ' + ayan + ', UTC ' + utc),
        check: L('कुन लग्न सारिणी (कुन अक्षांश वा सहर) प्रयोग भयो, अयनांश कति लिइयो, र राशिभित्र अनुपात (अन्तर्वेशन) कसरी गरियो हेर्नुहोस्।', 'Check which lagna table (which latitude or city) was used, which ayanāṃśa, and how the degree within the sign was interpolated.', 'कौन सी लग्न सारणी (किस अक्षांश या शहर की) ली गई, अयनांश कितना लिया गया, और राशि के भीतर अनुपात कैसे निकाला गया, देखें।')},
      navamsa: {ours: L('लग्न अंशबाट, प्रत्येक ३°२०′ एक नवांश', 'From the lagna degree, 3°20′ per navāṃśa', 'लग्न अंश से, हर 3°20′ एक नवांश'),
        check: L('पहिले लग्नको अंश जाँच्नुहोस्; नवांश त्यसैबाट आउँछ। चर, स्थिर र द्विस्वभाव राशिको सुरु बिन्दु मिलाउनुहोस्।', 'Check the lagna degree first; the navāṃśa follows from it. Then check the starting sign for movable, fixed and dual signs.', 'पहले लग्न का अंश जाँचें; नवांश उसी से आता है। फिर चर, स्थिर और द्विस्वभाव राशि का आरंभ बिंदु मिलाएँ।')},
      moon: {ours: L('Swiss Ephemeris (Moshier), अयनांश ' + ayan, 'Swiss Ephemeris (Moshier), ' + ayan + ' ayanāṃśa', 'Swiss Ephemeris (Moshier), अयनांश ' + ayan),
        check: L('पञ्चाङ्गको चन्द्र स्पष्ट कुन समयको (सूर्योदय वा मध्यरात) हो र जन्मक्षणसम्म कसरी सारियो हेर्नुहोस्; पञ्चाङ्ग सूर्य सिद्धान्त वा दृक् कुन पद्धतिको हो लेख्नुहोस्।', 'Check what time the almanac\'s Moon position is for (sunrise or midnight) and how it was moved to the birth time; note whether the almanac follows Sūrya Siddhānta or dṛk calculation.', 'पंचांग का चंद्र स्पष्ट किस समय (सूर्योदय या मध्यरात्रि) का है और जन्म क्षण तक कैसे लाया गया, देखें; पंचांग सूर्य सिद्धांत या दृक् किस पद्धति का है, लिखें।')},
      nak: {ours: L('चन्द्र अंशबाट (१३°२०′ नक्षत्र, ३°२०′ पाउ); समय विधिको पाउ भयात–भभोगबाट', 'From the Moon\'s degree (13°20′ per nakṣatra, 3°20′ per pāda); the time-method pāda comes from bhayāta–bhabhoga', 'चंद्र अंश से (13°20′ नक्षत्र, 3°20′ चरण); समय विधि का चरण भयात–भभोग से'),
        check: L('नक्षत्र चन्द्र अंशबाट वा पञ्चाङ्गको नक्षत्र समाप्ति समयबाट लिइएको हो; पाउ अंश विधि वा समय विधिबाट हो हेर्नुहोस्।', 'Check whether the nakṣatra came from the Moon\'s degree or from the almanac\'s nakṣatra end time, and whether the pāda used the degree method or the time method.', 'नक्षत्र चंद्र अंश से लिया गया या पंचांग के नक्षत्र समाप्ति समय से; चरण अंश विधि से है या समय विधि से, देखें।')},
      bhayat: {ours: E.sourceText(cur.nakshatraTiming?.source || 'auto'),
        check: L('पञ्चाङ्गमा नक्षत्र सुरु र समाप्तिको घडी–पला, कुन दिनबाट गनिएको, र पञ्चाङ्गको संस्करण हेर्नुहोस्।', 'Check the almanac\'s nakṣatra start and end in ghaṭī–pala, which day they are counted from, and the almanac edition.', 'पंचांग में नक्षत्र आरंभ और समाप्ति की घड़ी–पल, किस दिन से गिनी गई, और पंचांग का संस्करण देखें।')},
      dasha: {ours: L('विंशोत्तरी; शेष = वर्ष × (भभोग − भयात) ÷ भभोग; वर्ष/महिना/दिनमा ३६० दिनको वर्ष', 'Viṃśottarī; balance = years × (bhabhoga − bhayāta) ÷ bhabhoga; years/months/days use a 360-day year', 'विंशोत्तरी; शेष = वर्ष × (भभोग − भयात) ÷ भभोग; वर्ष/माह/दिन में 360 दिन का वर्ष'),
        check: L('दशा स्वामी नक्षत्रबाट आउँछ; शेष भयात–भभोगबाट। वर्षलाई ३६० वा ३६५.२५ दिन कुन मानियो हेर्नुहोस्।', 'The daśā lord follows the nakṣatra and the balance follows bhayāta–bhabhoga. Check whether a 360-day or 365.25-day year was used.', 'दशा स्वामी नक्षत्र से आता है और शेष भयात–भभोग से। वर्ष 360 या 365.25 दिन का माना गया, देखें।')},
    };
  }
  function reproducers(r, colOf, variants, v) {
    if (r.key === 'rise') { const col = colOf('rise'); return col?.[2] ? variants.filter(x => !x.base && x.s && x.tag !== 'own' && col[2](x.s)).map(x => x.label) : []; }
    if (r.key === 'offset') return variants.filter(x => !x.base && x.change?.offset === v.offset).map(x => x.label);
    const key = COL_OF_STEP[r.key], col = key && colOf(key);
    if (!col || !col[2]) return [];
    return variants.filter(x => !x.base && x.s && col[2](x.s)).map(x => x.label);
  }
  function stepDetail(r, info, colOf, variants, v) {
    const box = document.createElement('div'); box.className = 'step-box';
    const row = (label, text) => { const p = document.createElement('p'); const b = document.createElement('strong'); b.textContent = label; p.append(b, ' ' + text); box.append(p); };
    row(L('चिनामा:', 'Old chart:', 'कुंडली में:'), r.theirs + ' — ' + v.source + (v.ref ? ' · ' + v.ref : ''));
    row(L('एपको गणना:', 'This app:', 'ऐप की गणना:'), r.ours + ' — ' + (info[r.key]?.ours || ''));
    const key = COL_OF_STEP[r.key], col = key && colOf(key);
    if (col) {
      const baseText = col[1](variants[0].s);
      const moved = variants.filter(x => x.s && (x.base || col[1](x.s) !== baseText));
      const p = document.createElement('p'); const b = document.createElement('strong'); b.textContent = L('एउटा मान्यता बदल्दा:', 'With one assumption changed:', 'एक मान्यता बदलने पर:'); p.append(b); box.append(p);
      if (moved.length < 2) { const q = document.createElement('p'); q.textContent = L('कुनै एक परिवर्तनले यो मान सारेन।', 'None of the single changes moves this value.', 'किसी एक परिवर्तन से यह मान नहीं बदला।'); box.append(q); }
      else { const ul = document.createElement('ul'); for (const x of moved) { const li = document.createElement('li'); li.textContent = x.label + ': ' + col[1](x.s) + (col[2] && col[2](x.s) ? ' ✓' : ''); ul.append(li); } box.append(ul); }
    } else if (['bs', 'ad', 'offset'].includes(r.key)) {
      const rep = reproducers(r, colOf, variants, v);
      row(L('असर:', 'Effect:', 'प्रभाव:'), rep.length ? L('यही परिवर्तनको असर एक पटकमा एउटा परिवर्तन तालिकामा “' + rep[0] + '” पङ्क्तिमा छ।', 'The effect of this change is the “' + rep[0] + '” row of the one-change table.', 'इस परिवर्तन का प्रभाव एक-परिवर्तन तालिका की “' + rep[0] + '” पंक्ति में है।') : L('यो आधार विवरण हो; यसले पछिका सबै चरण बदल्छ।', 'This is a basic input; it changes every later step.', 'यह मूल विवरण है; यह आगे के सभी चरण बदलता है।'));
    }
    row(L('मूल चिना वा पञ्चाङ्गमा जाँच्नुहोस्:', 'Check in the original chart or almanac:', 'मूल कुंडली या पंचांग में जाँचें:'), info[r.key]?.check || '');
    return box;
  }
  function renderFits(box, fits, cols) {
    box.hidden = false;
    const h = document.createElement('h4'); h.textContent = L('सबै भरिएका मानसँग मिल्ने व्याख्या', 'Explanations that fit every value filled in', 'सभी भरे गए मानों से मेल खाने वाली व्याख्याएँ'); box.append(h);
    const ol = document.createElement('ol'); for (const f of fits) { const li = document.createElement('li'); li.textContent = f.label; ol.append(li); } box.append(ol);
    const differs = {rise: (a, b) => a.rise !== null && b.rise !== null && Math.abs(a.rise - b.rise) > 60, ishta: (a, b) => a.ishta !== null && b.ishta !== null && Math.abs(a.ishta - b.ishta) > 48,
      lagna: (a, b) => Math.abs(((a.lagna - b.lagna + 540) % 360) - 180) > 0.25, navamsa: (a, b) => a.navamsa !== b.navamsa, moon: (a, b) => Math.abs(((a.moon - b.moon + 540) % 360) - 180) > 0.05,
      nak: (a, b) => a.nak !== b.nak || a.pada !== b.pada, balance: (a, b) => Math.abs(a.balance - b.balance) * 360 > 3};
    const titles = {rise: L('सूर्योदय', 'Sunrise', 'सूर्योदय'), ishta: L('इष्टकाल', 'Iṣṭakāla', 'इष्टकाल'), lagna: L('लग्नको अंश', 'Lagna degree', 'लग्न का अंश'), navamsa: L('नवांश लग्न', 'Navāṃśa lagna', 'नवांश लग्न'), moon: L('चन्द्र स्पष्ट', 'Moon longitude', 'चंद्र स्पष्ट'), nak: L('नक्षत्र · पाउ', 'Nakṣatra · pāda', 'नक्षत्र · चरण'), balance: L('भोग्य दशा (शेष)', 'Daśā balance', 'भोग्य दशा (शेष)')};
    const lines = [];
    for (const [key, show, hit] of cols) {
      if (hit) continue;
      if (fits.some((a, i) => fits.some((b, j) => j > i && differs[key](a.s, b.s)))) lines.push(titles[key] + ': ' + fits.map(f => '“' + f.label + '” → ' + show(f.s)).join('; '));
    }
    const h2 = document.createElement('h4'); h2.textContent = L('यी व्याख्या छुट्याउने प्रमाण', 'What would tell them apart', 'इन्हें अलग करने वाले प्रमाण'); box.append(h2);
    const p = document.createElement('p');
    if (lines.length) { p.textContent = L('मूल चिना वा पञ्चाङ्गमा तलका मध्ये कुनै मान खोज्नुहोस्; त्यसले कुन व्याख्या मिल्छ देखाउँछ।', 'Look for one of these values in the original chart or almanac; it shows which explanation fits.', 'मूल कुंडली या पंचांग में इनमें से कोई मान खोजें; उससे पता चलेगा कौन सी व्याख्या मेल खाती है।'); box.append(p); const ul = document.createElement('ul'); for (const t of lines) { const li = document.createElement('li'); li.textContent = t; ul.append(li); } box.append(ul); }
    else { p.textContent = L('चिनाका अरू मानले यी व्याख्या छुट्याउँदैनन्। जन्म समय कुन घडी वा स्रोतबाट लेखिएको हो, मूल अभिलेख वा परिवारबाट पुष्टि गर्नुहोस्।', 'No other chart value tells these apart. Confirm from the original record or the family which clock or source the birth time came from.', 'कुंडली के अन्य मान इन्हें अलग नहीं करते। जन्म समय किस घड़ी या स्रोत से लिखा गया, मूल अभिलेख या परिवार से पुष्टि करें।'); box.append(p); }
  }

  // ── uncertain birth time ──
  function parseWindow() {
    const f = ascii(form.cFrom.value), t = ascii(form.cTo.value);
    if (!f && !t) return null;
    if (!f || !t) throw Error(L('समय दायराका लागि सुरु र अन्त्य दुवै राख्नुहोस्।', 'Enter both ends of the time range.', 'समय दायरा के दोनों सिरे लिखें।'));
    const norm = x => /^\d:\d\d(:\d\d)?$/.test(x) ? '0' + x : x;
    const from = E.clock(norm(f), L('दायराको सुरु', 'Range start', 'दायरा का आरंभ')), to = E.clock(norm(t), L('दायराको अन्त्य', 'Range end', 'दायरा का अंत'));
    if (!(to > from)) throw Error(L('दायराको अन्त्य सुरुभन्दा पछि हुनुपर्छ (एउटै दिनभित्र)।', 'The end of the range must be after its start, within the same day.', 'दायरा का अंत आरंभ के बाद होना चाहिए (एक ही दिन में)।'));
    if (to - from > 10800) throw Error(L('समय दायरा ३ घण्टाभित्र राख्नुहोस्।', 'Keep the time range within 3 hours.', 'समय दायरा 3 घंटे के भीतर रखें।'));
    return {from, to};
  }
  async function scanWindow(record, win, hitCols) {
    const hms = sec => [Math.floor(sec / 3600), Math.floor(sec / 60) % 60, sec % 60].map(n => String(n).padStart(2, '0')).join(':');
    const cache = new Map();
    const at = async sec => { if (!cache.has(sec)) cache.set(sec, summary(await E.computeChart({...record, time: hms(sec)}))); return cache.get(sec); };
    const span = win.to - win.from;
    let step = Math.max(30, Math.ceil(span / 120));
    if (hitCols.some(c => c[0] === 'lagna' || c[0] === 'ishta')) step = Math.min(step, 60);
    const samples = [];
    for (let t = win.from; t < win.to; t += step) samples.push({t, s: await at(t)});
    samples.push({t: win.to, s: await at(win.to)});
    const n = names();
    const tithiName = t => n.paksha[t < 15 ? 0 : 1] + (t === 14 ? n.purnima : t === 29 ? n.amavasya : n.tithis[t % 15]);
    const items = [[L('लग्न राशि', 'Lagna sign', 'लग्न राशि'), s => Math.floor(s.lagna / 30), x => signs[x]], [L('नवांश लग्न', 'Navāṃśa lagna', 'नवांश लग्न'), s => s.navamsa, x => signs[x]],
      [L('चन्द्र राशि', 'Moon sign', 'चंद्र राशि'), s => Math.floor(s.moon / 30), x => signs[x]], [L('नक्षत्र · पाउ', 'Nakṣatra · pāda', 'नक्षत्र · चरण'), s => s.nak * 4 + s.pada, x => nakName(Math.floor(x / 4)) + ' · ' + nep(x % 4 + 1)],
      [L('तिथि', 'Tithi', 'तिथि'), s => s.tithi, tithiName], [L('दशा स्वामी', 'Daśā lord', 'दशा स्वामी'), s => s.dashaLord, x => planets[dashaOrder[x]]]];
    const changes = items.map(() => []);
    for (let i = 1; i < samples.length; i++) {
      const a = samples[i - 1], b = samples[i];
      for (const [k, [, key]] of items.entries()) {
        if (key(a.s) === key(b.s)) continue;
        let lo = a.t, hi = b.t, hs = b.s;
        while (hi - lo > 1) { const m = Math.floor((lo + hi) / 2), ms = await at(m); if (key(ms) === key(a.s)) lo = m; else { hi = m; hs = ms; } }
        changes[k].push({t: hi, value: key(hs)});
      }
    }
    const balances = samples.map(x => x.s.balance);
    // Times at which a test holds: scan the samples, then find each edge to the second.
    const segmentsFor = async ok => {
      const out = [];
      const edge = async (lo, hi, loOk) => { while (hi - lo > 1) { const m = Math.floor((lo + hi) / 2); if (ok(await at(m)) === loOk) lo = m; else hi = m; } return loOk ? lo : hi; };
      let start = null;
      for (let i = 0; i < samples.length; i++) {
        const good = ok(samples[i].s);
        if (good && start === null) start = i === 0 ? samples[0].t : await edge(samples[i - 1].t, samples[i].t, false);
        if (!good && start !== null) { out.push({from: start, to: await edge(samples[i - 1].t, samples[i].t, true)}); start = null; }
      }
      if (start !== null) out.push({from: start, to: samples.at(-1).t});
      return out;
    };
    const segments = hitCols.length ? await segmentsFor(s => hitCols.every(c => c[2](s))) : [];
    for (const seg of segments) seg.mid = await at(Math.round((seg.from + seg.to) / 2));
    const perCol = {};
    if (hitCols.length > 1) for (const c of hitCols) perCol[c[0]] = await segmentsFor(c[2]);
    return {from: win.from, to: win.to, step, matching: hitCols.length > 0, segments, perCol, balance: [Math.min(...balances), Math.max(...balances)],
      items: items.map(([label, key, show], k) => ({label, start: show(key(samples[0].s)), changes: changes[k].map(c => ({t: c.t, text: show(c.value)}))}))};
  }
  function addLine(parent, text, strong) { const el = document.createElement(strong ? 'p' : 'li'); if (strong) { const b = document.createElement('strong'); b.textContent = text; el.append(b); } else el.textContent = text; if (strong) parent.append(el); else { let ul = parent.querySelector('ul'); if (!ul) { ul = document.createElement('ul'); parent.append(ul); } ul.append(el); } }
  function renderWindow(scan) {
    const box = byId('windowOut'); box.hidden = !scan; if (!scan) return;
    const birth = E.clock(E.getCurrent().inputs.time, 'birth');
    byId('windowNote').textContent = formatClock(scan.from) + '–' + formatClock(scan.to) + L(' · हरेक ', ' · calculated every ', ' · हर ') + nep(scan.step) + L(' सेकेन्डमा; परिवर्तन बिन्दु १ सेकेन्डसम्म खोजिएको।', ' s; change points found to the second.', ' सेकंड पर; परिवर्तन बिंदु 1 सेकंड तक खोजे गए।') + (birth < scan.from || birth > scan.to ? L(' माथिको कुण्डलीको जन्म समय यो दायराबाहिर छ।', ' The birth time of the chart above is outside this range.', ' ऊपर की कुंडली का जन्म समय इस दायरा से बाहर है।') : '');
    const match = byId('windowMatch');
    match.hidden = !scan.matching;
    match.textContent = scan.segments.length ? L('चिनाका भरिएका सबै मान मिल्ने जन्म समय: ', 'Birth times at which every value filled in matches: ', 'वे जन्म समय जिन पर सभी भरे गए मान मिलते हैं: ') + scan.segments.map(s => formatClock(s.from) + '–' + formatClock(s.to)).join(', ') + L(' (दिएको UTC फरकमा)।', ' (at the same UTC offset).', ' (दिए गए UTC अंतर पर)।') : L('दायराभित्र चिनाका सबै मान मिल्ने कुनै समय भेटिएन।', 'No time within the range matches every value filled in.', 'दायरा में सभी भरे गए मान मिलाने वाला कोई समय नहीं मिला।');
    const per = byId('windowPerValue'); per.replaceChildren();
    const colTitle = {rise: L('सूर्योदय', 'Sunrise', 'सूर्योदय'), ishta: L('इष्टकाल', 'Iṣṭakāla', 'इष्टकाल'), lagna: L('लग्न', 'Lagna', 'लग्न'), navamsa: L('नवांश लग्न', 'Navāṃśa lagna', 'नवांश लग्न'), moon: L('चन्द्र स्पष्ट', 'Moon longitude', 'चंद्र स्पष्ट'), nak: L('नक्षत्र · पाउ', 'Nakṣatra · pāda', 'नक्षत्र · चरण'), balance: L('भोग्य दशा (शेष)', 'Daśā balance', 'भोग्य दशा (शेष)')};
    const keys = Object.keys(scan.perCol || {});
    per.hidden = !keys.length;
    if (keys.length) {
      addLine(per, L('हरेक मान छुट्टाछुट्टै मिल्ने समय:', 'When each value matches on its own:', 'हर मान अलग-अलग किस समय मिलता है:'), true);
      for (const k of keys) addLine(per, colTitle[k] + ': ' + (scan.perCol[k].length ? scan.perCol[k].map(s => formatClock(s.from) + '–' + formatClock(s.to)).join(', ') : L('दायराभित्र कहिल्यै होइन', 'at no time in the range', 'दायरा में कभी नहीं')));
    }
    const body = byId('windowRows'); body.replaceChildren();
    const add = (label, text, state, stable) => { const tr = body.insertRow(); tr.className = stable ? 'st-ok' : 'st-diff'; tr.insertCell().textContent = label; tr.insertCell().textContent = text; const c = tr.insertCell(); const b = document.createElement('strong'); b.textContent = state; c.append(b); };
    for (const it of scan.items) {
      if (!it.changes.length) add(it.label, it.start, L('स्थिर', 'Stable', 'स्थिर'), true);
      else add(it.label, it.start + it.changes.map(c => L(' → ' + formatClock(c.t) + ' देखि ', ' → from ' + formatClock(c.t) + ' ', ' → ' + formatClock(c.t) + ' से ') + c.text).join(''), L(nep(it.changes.length) + ' पटक बदलिन्छ', 'Changes ' + it.changes.length + (it.changes.length > 1 ? ' times' : ' time'), it.changes.length + ' बार बदलता है'), false);
    }
    add(L('भोग्य दशा (शेष)', 'Daśā balance', 'भोग्य दशा (शेष)'), ymd(scan.balance[0]) + ' – ' + ymd(scan.balance[1]), L('दायरा', 'Range', 'दायरा'), (scan.balance[1] - scan.balance[0]) * 360 <= 3);
  }

  let base = null, baseChart = null;
  let pending = null, quiet = false;
  let pendingRun = true;
  window.addEventListener('checkrestore', event => {
    const d = event.detail && typeof event.detail === 'object' ? event.detail : null;
    pending = d && d.values ? d.values : d; pendingRun = !(d && d.run === false);
  });
  const OLD_SOURCE = {'हस्तलिखित चिना': 'hand', 'विद्यार्थीको अभ्यास': 'student', 'अर्को सफ्टवेयर वा एप': 'app', 'मुद्रित पञ्चाङ्ग': 'almanac'};
  window.addEventListener('chartinvalidated', () => { section.hidden = true; out.hidden = true; base = null; });
  window.addEventListener('chartready', event => {
    const cur = E.getCurrent();
    if (event.detail?.relabel && base && !section.hidden) {
      byId('checkCase').textContent = byId('recordLine').textContent;
      if (!out.hidden) { quiet = true; form.requestSubmit(); }
      return;
    }
    if (!cur || cur.inputs.mode !== 'auto') { section.hidden = true; return; }
    baseChart = {dates: {...cur.dates, day: Date.parse(cur.dates.ad + 'T00:00:00Z')}, position: cur.positionsMas, rise: cur.sunrise, period: cur.nakshatraTiming, metadata: cur.astronomy};
    base = summary(baseChart);
    section.hidden = false; out.hidden = true; error.textContent = '';
    byId('checkCase').textContent = byId('recordLine').textContent;
    if (pending) {
      form.reset();
      for (const [key, value] of Object.entries(pending)) { const el = form.elements.namedItem(key); if (el && 'value' in el && typeof value === 'string') el.value = key === 'cSource' ? (OLD_SOURCE[value] || value) : value.slice(0, 160); }
      if (form.cSource.selectedIndex < 0) form.cSource.selectedIndex = 0;
      pending = null;
      if (!pendingRun) { pendingRun = true; window.dispatchEvent(new Event('checkprefilled')); return; }
      if ([...new FormData(form)].some(([k, val]) => !['cSource', 'cRef'].includes(k) && String(val).trim())) form.requestSubmit();
    }
  });

  const statusMap = () => ({ok: [L('मिल्यो', 'Matches', 'मेल'), 'ok'], diff: [L('फरक', 'Differs', 'अंतर'), 'diff'], input: [L('जन्म विवरणको फरक', 'Birth-detail difference', 'जन्म विवरण का अंतर'), 'diff'], method: [L('विधि फरक', 'Method difference', 'विधि अंतर'), 'diff'], slip: [L('हिसाब त्रुटि', 'Arithmetic slip', 'गणना त्रुटि'), 'slip'], follows: [L('माथिको फरकको असर', 'Carried from above', 'ऊपर के अंतर का असर'), 'follows'], open: [L('अनिर्णीत', 'Unresolved', 'अनिर्णीत'), 'open'], none: ['—', 'none']});

  form.addEventListener('submit', async event => {
    event.preventDefault();
    error.textContent = '';
    out.hidden = true;
    if (!base) return;
    const status = statusMap(), stay = quiet; quiet = false;
    const button = byId('checkRun');
    button.disabled = true;
    try {
      const cur = E.getCurrent(), record = cur.inputs;
      const v = {
        bs: ascii(form.cBs.value) || null, ad: ascii(form.cAd.value) || null, offset: !ascii(form.cOffset.value) ? null : /^lmt$/i.test(ascii(form.cOffset.value)) ? 'LMT' : E.signedOffset(E.offsetSeconds(form.cOffset.value)),
        rise: parseClock(form.cRise.value, L('चिनाको सूर्योदय', 'Chart sunrise', 'कुंडली का सूर्योदय')), ishta: parseGhadi(form.cIshta.value, L('चिनाको इष्टकाल', 'Chart iṣṭakāla', 'कुंडली का इष्टकाल')),
        lagnaSign: form.cLagnaSign.value === '' ? null : +form.cLagnaSign.value, lagnaDeg: parseDegMin(form.cLagnaDeg.value, L('लग्नको अंश', 'Lagna degree', 'लग्न का अंश')),
        navamsa: form.cNavamsa.value === '' ? null : +form.cNavamsa.value, moon: parseMoon(form.cMoon.value),
        nak: form.cNak.value === '' ? null : +form.cNak.value, pada: form.cPada.value === '' ? null : +form.cPada.value,
        bhayat: parseGhadi(form.cBhayat.value, L('चिनाको भयात', 'Chart bhayāta', 'कुंडली का भयात')), bhabhoga: parseGhadi(form.cBhabhoga.value, L('चिनाको भभोग', 'Chart bhabhoga', 'कुंडली का भभोग')),
        dashaLord: form.cDashaLord.value === '' ? null : +form.cDashaLord.value, balance: parseYmd(form.cBalance.value),
        source: form.cSource.selectedOptions[0]?.textContent || form.cSource.value, ref: form.cRef.value.trim().slice(0, 160)};
      if (v.ad) { const m = /^(\d{4})[-/](\d{1,2})[-/](\d{1,2})$/.exec(v.ad); if (!m) throw Error(L('चिनाको ई.सं. मिति वर्ष-महिना-गते ढाँचामा लेख्नुहोस्।', 'Write the chart\'s AD date as year-month-day.', 'कुंडली की ईस्वी तिथि वर्ष-माह-दिन रूप में लिखें।')); v.ad = m[1] + '-' + m[2].padStart(2, '0') + '-' + m[3].padStart(2, '0'); }
      if (v.bs) { const m = /^(\d{4})[-/](\d{1,2})[-/](\d{1,2})$/.exec(v.bs); if (!m) throw Error(L('चिनाको वि.सं. मिति वर्ष-महिना-गते ढाँचामा लेख्नुहोस्।', 'Write the chart\'s BS date as year-month-day.', 'कुंडली की वि.सं. तिथि वर्ष-माह-दिन रूप में लिखें।')); v.bs = m[1] + '-' + m[2].padStart(2, '0') + '-' + m[3].padStart(2, '0'); }
      const lmt = (() => { const sec = Math.round(+record.lon * 240); return E.signedOffset(sec); })();
      if (v.offset === 'LMT') v.offset = lmt;
      const lagnaTheirs = v.lagnaSign === null ? null : v.lagnaSign * 30 + (v.lagnaDeg ?? 15);
      const hasLagnaDeg = v.lagnaSign !== null && v.lagnaDeg !== null;
      const swe = await E.sweReady();
      const birth = E.clock(record.time, L('जन्म', 'Birth', 'जन्म'));
      const win = parseWindow();
      if (win) byId('checkProgress').textContent = L('समय दायरा गणना हुँदै…', 'Scanning the time range…', 'समय दायरा की गणना…');

      // ── one change at a time ──
      const variants = [];
      const run = async (label, change, tag) => { try { const r = {...record, ...change}; variants.push({label, tag, change, s: summary(await E.computeChart(r))}); } catch (e) { variants.push({label, tag, change, error: e.message}); } };
      variants.push({label: L('एपको गणना (आधार)', 'This app (base)', 'ऐप की गणना (आधार)'), s: base, base: true});
      const offsets = new Set();
      const zoneName = cur.astronomy.timezone || record.zone || '';
      if (/Kathmandu|Katmandu/.test(zoneName)) ['+05:30', '+05:45'].forEach(o => offsets.add(o));
      const birthYear = Number(baseChart.dates.ad.slice(0, 4));
      // Older Indian civil times: Bombay Time to 1955, Calcutta Time to 1948, Madras (railway) Time to 1906.
      const named = {'+04:51': L('बम्बई समय ', 'Bombay Time ', 'बंबई समय '), '+05:53:20': L('कलकत्ता समय ', 'Calcutta Time ', 'कलकत्ता समय '), '+05:21:14': L('मद्रास समय ', 'Madras Time ', 'मद्रास समय ')};
      if (/Kolkata|Calcutta/.test(zoneName)) {
        ['+05:30', '+06:30'].forEach(o => offsets.add(o));
        if (birthYear < 1956) offsets.add('+04:51');
        if (birthYear < 1949) offsets.add('+05:53:20');
        if (birthYear < 1906) offsets.add('+05:21:14');
      }
      offsets.add(lmt);
      if (v.offset) offsets.add(v.offset);
      for (const o of offsets) if (o !== base.offset) await run((o === lmt ? L('स्थानीय मध्यम समय (LMT) ', 'Local mean time (LMT) ', 'स्थानीय माध्य समय (LMT) ') : named[o] && o !== lmt ? named[o] : L('UTC फरक ', 'UTC offset ', 'UTC अंतर ')) + nep(o), {zone: '', offset: o}, 'input');
      for (const a of ['lahiri', 'raman', 'krishnamurti']) if (a !== record.ayan) await run(L('अयनांश ', 'Ayanāṃśa ', 'अयनांश ') + names().ayan[a], {ayan: a}, 'method');
      const tz = E.timeZone(record), birthUtc = tz.birthUtc(baseChart.dates.day + birth * 1000);
      const risePrefix = L('सूर्योदय: ', 'Sunrise: ', 'सूर्योदय: ');
      for (const [kind, label] of [['almanac', risePrefix + L('माथिल्लो किनारा, अपवर्तनसहित', 'upper limb, with refraction', 'ऊपरी किनारा, अपवर्तन सहित')], ['ktm', risePrefix + L('काठमाडौँ + वेलान्तर', 'Kathmandu + longitude correction', 'काठमांडू + वेलांतर')]]) {
        const r = riseVariant(swe, record, baseChart.dates, kind);
        if (r === null || base.rise === null) continue;
        const shift = base.rise - r;
        const s = {...base, rise: r, ishta: base.ishta - shift, lagna: await lagnaAt(swe, birthUtc + shift * 1000, record)};
        s.navamsa = Math.floor(s.lagna / (10 / 3)) % 12;
        variants.push({label, s, riseKind: kind, tag: 'method'});
      }
      if (v.ishta !== null && base.ishta !== null) {
        const shift = v.ishta - base.ishta;
        const s = {...base, ishta: v.ishta, rise: base.rise - shift, lagna: await lagnaAt(swe, birthUtc + shift * 1000, record)};
        s.navamsa = Math.floor(s.lagna / (10 / 3)) % 12;
        variants.push({label: L('चिनाकै इष्टकाल प्रयोग गर्दा', 'Using the chart\'s own iṣṭakāla', 'कुंडली का ही इष्टकाल लेने पर'), s, tag: 'own'});
      }

      // ── comparisons ──
      const lagnaMatch = s => v.lagnaSign !== null && Math.floor(s.lagna / 30) === v.lagnaSign && (!hasLagnaDeg || Math.abs(((s.lagna - lagnaTheirs + 540) % 360) - 180) <= 0.25);
      const rows = [], first = {time: null, moon: null};
      const add2 = (key, ...args) => { add(...args); rows.at(-1).key = key; };
      const add = (chain, step, theirs, ours, diff, st, note) => { rows.push({chain, step, theirs, ours, diff, st, note}); if (first[chain] === null && st !== 'ok' && st !== 'none') first[chain] = rows.at(-1); };
      const matches = test => variants.filter(x => !x.base && x.s && test(x.s));
      const kindOf = (list, after) => after ? 'follows' : list.some(x => x.tag === 'input') ? 'input' : list.some(x => x.tag === 'own') ? 'follows' : 'method';
      const why = list => list.length ? L(' यो फरक “' + list.map(x => x.label).join('”, “') + '” परिवर्तनले मिल्छ।', ' This difference is matched by: “' + list.map(x => x.label).join('”, “') + '”.', ' यह अंतर “' + list.map(x => x.label).join('”, “') + '” परिवर्तन से मेल खाता है।') : '';

      // time chain
      if (v.bs) add2('bs', 'time', L('वि.सं. मिति', 'BS date', 'वि.सं. तिथि'), nep(v.bs), base.bs ? nep(base.bs) : '—', '', v.bs === base.bs ? 'ok' : 'input', v.bs === base.bs ? '' : L('मिति रूपान्तरण फरक छ। पात्रो र जन्म दर्ताको मिति रुजु गर्नुहोस्।', 'The date conversion differs. Check the calendar and the registered birth date.', 'तिथि रूपांतरण अलग है। पंचांग और जन्म पंजीकरण की तिथि मिलाएँ।'));
      if (v.ad) add2('ad', 'time', L('ई.सं. मिति', 'AD date', 'ईस्वी तिथि'), nep(v.ad), nep(baseChart.dates.ad), '', v.ad === baseChart.dates.ad ? 'ok' : 'input', v.ad === baseChart.dates.ad ? '' : L('चिनाको ई.सं. मिति फरक छ। मध्यरातनजिकको जन्म, पुरानो पात्रो वा रूपान्तरणको त्रुटि जाँच्नुहोस्।', 'The chart\'s AD date differs. Check for a birth near midnight, an old calendar or a conversion error.', 'कुंडली की ईस्वी तिथि अलग है। आधी रात के पास का जन्म, पुराना पंचांग या रूपांतरण त्रुटि जाँचें।'));
      if (v.offset) add2('offset', 'time', L('UTC फरक', 'UTC offset', 'UTC अंतर'), nep(v.offset), nep(base.offset), '', v.offset === base.offset ? 'ok' : 'input', v.offset === base.offset ? '' : L('घडीको समयलाई विश्व समयमा बदल्दा फरक मान प्रयोग भयो।', 'A different value was used to turn clock time into universal time.', 'घड़ी के समय को विश्व समय में बदलते समय अलग मान लिया गया।') + (/Kathmandu|Katmandu/.test(cur.astronomy.timezone) ? L(' नेपालको मानक समय सन् १९८६ अघि +०५:३० र त्यसपछि +०५:४५ हो।', ' Nepal standard time was +05:30 before 1986 and +05:45 after.', ' नेपाल का मानक समय 1986 से पहले +05:30 और उसके बाद +05:45 है।') : /Kolkata|Calcutta/.test(cur.astronomy.timezone) ? L(' भारतमा सन् १९४२–४५ मा युद्धकालीन समय +०६:३० थियो, र १९५५ अघि केही क्षेत्रमा कलकत्ता वा बम्बई समय चल्थ्यो।', ' India kept wartime time (+06:30) in 1942–45, and before 1955 some regions used Calcutta or Bombay time.', ' भारत में 1942–45 में युद्धकालीन समय +06:30 था, और 1955 से पहले कुछ क्षेत्रों में कलकत्ता या बंबई समय चलता था।') : '') + (v.offset === lmt ? L(' चिनाले स्थानीय मध्यम समय (LMT) लिएको देखिन्छ।', ' The chart appears to use local mean time (LMT).', ' कुंडली ने स्थानीय माध्य समय (LMT) लिया लगता है।') : named[v.offset] ? L(' चिनाले ' + named[v.offset].trim() + ' लिएको देखिन्छ।', ' The chart appears to use ' + named[v.offset].trim() + '.', ' कुंडली ने ' + named[v.offset].trim() + ' लिया लगता है।') : ''));
      if (v.rise !== null && base.rise !== null) {
        const d = v.rise - base.rise; let st = 'ok', note = '';
        if (Math.abs(d) > 60) {
          const m = variants.filter(x => x.riseKind && Math.abs(x.s.rise - v.rise) <= 60);
          const u = variants.filter(x => !x.base && x.s && x.tag === 'input' && x.s.rise !== null && Math.abs(x.s.rise - v.rise) <= 60);
          if (u.length) { st = first.time ? 'follows' : 'input'; note = L('सूर्योदय उही हो; घडीको समय “' + u[0].label + '” अनुसार लेखिएकाले फरक देखियो।', 'The sunrise is the same; it looks different because the clock time was written by “' + u[0].label + '”.', 'सूर्योदय वही है; घड़ी का समय “' + u[0].label + '” के अनुसार लिखे जाने से अंतर दिखा।'); }
          else if (m.length) { st = 'method'; const ml = m[0].label.replace(risePrefix, ''); note = L('चिनाको सूर्योदय “' + ml + '” विधिसँग मिल्छ; यो एपले केन्द्र-बिम्बको हिन्दू सूर्योदय (अपवर्तनबिना) लिन्छ।', 'The chart\'s sunrise matches the “' + ml + '” method; this calculator uses the Hindu sunrise of the Sun\'s centre, without refraction.', 'कुंडली का सूर्योदय “' + ml + '” विधि से मेल खाता है; यह गणक केंद्र-बिंब का हिंदू सूर्योदय (अपवर्तन बिना) लेता है।'); }
          else { st = 'open'; note = L('चिनाको सूर्योदय कुन विधि वा स्थानबाट आयो भन्ने स्रोतबाट थाहा भएन। पञ्चाङ्गको सूर्योदय तालिका र वेलान्तर हेर्नुहोस्।', 'The source does not show which method or place the chart\'s sunrise came from. Look at the almanac\'s sunrise table and longitude correction.', 'स्रोत से पता नहीं चला कि कुंडली का सूर्योदय किस विधि या स्थान से आया। पंचांग की सूर्योदय तालिका और वेलांतर देखें।'); }
        }
        add2('rise', 'time', L('स्थानीय सूर्योदय', 'Local sunrise', 'स्थानीय सूर्योदय'), formatClock(v.rise), formatClock(base.rise), secText(d), st, note);
      }
      if (v.ishta !== null && base.ishta !== null) {
        const d = v.ishta - base.ishta; let st = Math.abs(d) <= 48 ? 'ok' : 'diff', note = '';
        const riseUsed = v.rise ?? base.rise;
        let expect = birth - riseUsed; if (expect < 0) expect += 86400;
        if (st !== 'ok') {
          if (Math.abs(v.ishta - expect) > 48) { st = 'slip'; note = L('जन्म समय − सूर्योदय = ' + duration(expect) + ' हुनुपर्ने; चिनामा ' + duration(v.ishta) + ' छ।', 'Birth time − sunrise should be ' + duration(expect) + '; the chart has ' + duration(v.ishta) + '.', 'जन्म समय − सूर्योदय = ' + duration(expect) + ' होना चाहिए; कुंडली में ' + duration(v.ishta) + ' है।'); }
          else { st = 'follows'; note = L('इष्टकाल आफैँ ठीक घटाइएको छ; फरक सूर्योदयबाट आएको हो।', 'The iṣṭakāla subtraction itself is right; the difference comes from the sunrise.', 'इष्टकाल का घटाना सही है; अंतर सूर्योदय से आया है।'); }
        }
        add2('ishta', 'time', L('इष्टकाल', 'Iṣṭakāla', 'इष्टकाल'), duration(v.ishta), duration(base.ishta), secText(d), st, note);
      }
      if (v.lagnaSign !== null) {
        const same = lagnaMatch(base);
        const theirs = hasLagnaDeg ? dmsText(lagnaTheirs) : signs[v.lagnaSign];
        const d = hasLagnaDeg ? arcText(((lagnaTheirs - base.lagna + 540) % 360) - 180) : '';
        let st = same ? 'ok' : 'diff', note = '';
        if (!same) { const m = matches(lagnaMatch); if (m.length) { st = kindOf(m, first.time); note = first.time ? '' : why(m); } else { st = 'open'; note = L('कुनै एक परिवर्तनले यो लग्न मिलेन। लग्न सारणीको हिसाब वा प्रयोग गरिएको अक्षांश जाँच्नुहोस्।', 'No single change reproduces this lagna. Check the lagna-table working or the latitude used.', 'किसी एक परिवर्तन से यह लग्न नहीं मिला। लग्न सारणी की गणना या उपयोग किया गया अक्षांश जाँचें।'); } }
        add2('lagna', 'time', L('लग्न', 'Lagna', 'लग्न'), theirs, dmsText(base.lagna), d, st, note);
      }
      if (v.navamsa !== null) {
        let st = v.navamsa === base.navamsa ? 'ok' : 'diff', note = '';
        if (hasLagnaDeg && Math.floor(lagnaTheirs / (10 / 3)) % 12 !== v.navamsa) { const ns = signs[Math.floor(lagnaTheirs / (10 / 3)) % 12]; st = 'slip'; note = L('चिनाकै लग्न ' + dmsText(lagnaTheirs) + ' बाट नवांश लग्न ' + ns + ' हुनुपर्ने।', 'From the chart\'s own lagna ' + dmsText(lagnaTheirs) + ', the navāṃśa lagna should be ' + ns + '.', 'कुंडली के ही लग्न ' + dmsText(lagnaTheirs) + ' से नवांश लग्न ' + ns + ' होना चाहिए।'); }
        else if (st !== 'ok') { const m = matches(s => s.navamsa === v.navamsa); st = m.length ? kindOf(m, first.time) : (first.time ? 'follows' : 'open'); note = (first.time ? '' : why(m)) + (v.lagnaSign === Math.floor(base.lagna / 30) ? L(' लग्न राशि उही भए पनि नवांश लग्न बदलिएको छ; मुख्य लग्न मात्र हेर्दा यो फरक छुट्छ।', ' The lagna sign is the same but the navāṃśa lagna changed; looking only at the main lagna would miss this.', ' लग्न राशि वही होने पर भी नवांश लग्न बदल गया है; केवल मुख्य लग्न देखने पर यह अंतर छूट जाता है।') : ''); }
        add2('navamsa', 'time', L('नवांश लग्न', 'Navāṃśa lagna', 'नवांश लग्न'), signs[v.navamsa], signs[base.navamsa], '', st, note);
      }
      // moon chain
      if (v.moon !== null) {
        const d = ((v.moon - base.moon + 540) % 360) - 180; let st = Math.abs(d) <= 0.05 ? 'ok' : 'diff', note = '';
        if (st !== 'ok') { const m = matches(s => Math.abs(((s.moon - v.moon + 540) % 360) - 180) <= 0.05); if (m.length) { st = kindOf(m, null); note = why(m); } else { st = 'open'; note = L('फरक अयनांश वा UTC फरकले मात्र आउँदैन। सम्भवतः पञ्चाङ्गको ग्रहगणित (जस्तै सूर्य सिद्धान्त) फरक छ; स्रोत खुलाउनुहोस्।', 'An ayanāṃśa or UTC change alone does not explain this. The almanac probably uses a different planetary method (such as Sūrya Siddhānta); note the source.', 'यह अंतर केवल अयनांश या UTC अंतर से नहीं आता। संभवतः पंचांग की ग्रह गणना (जैसे सूर्य सिद्धांत) अलग है; स्रोत बताएँ।'); } }
        add2('moon', 'moon', L('चन्द्र स्पष्ट', 'Moon longitude', 'चंद्र स्पष्ट'), dmsText(v.moon), dmsText(base.moon), arcText(d), st, note);
      }
      if (v.nak !== null) {
        const theirsTxt = nakName(v.nak) + (v.pada !== null ? ' · ' + nep(v.pada + 1) : '');
        const ours = nakName(base.nak) + ' · ' + nep(base.pada + 1) + (base.timePada !== null && base.timePada !== base.pada ? L(' (समय विधिमा ', ' (time method: ', ' (समय विधि में ') + nep(base.timePada + 1) + ')' : '');
        let st = v.nak === base.nak && (v.pada === null || v.pada === base.pada) ? 'ok' : 'diff', note = '';
        if (v.moon !== null) { const sp = Math.floor(v.moon / (40 / 3) * 4); const own = Math.floor(sp / 4), ownPada = sp % 4; if (own !== v.nak || (v.pada !== null && ownPada !== v.pada)) { const should = nakName(own) + ' · ' + nep(ownPada + 1); st = 'slip'; note = L('चिनाकै चन्द्र ' + dmsText(v.moon) + ' बाट ' + should + ' हुनुपर्ने।', 'From the chart\'s own Moon ' + dmsText(v.moon) + ', this should be ' + should + '.', 'कुंडली के ही चंद्र ' + dmsText(v.moon) + ' से ' + should + ' होना चाहिए।'); } }
        if (st === 'diff' && v.nak === base.nak && v.pada === base.timePada) { st = 'method'; note = L('चिनाले भयात–भभोगबाट (समय विधि) पाउ लिएको छ; यो एपको मुख्य पाउ चन्द्रको अंशबाट हो।', 'The chart took the pāda from bhayāta–bhabhoga (time method); this calculator\'s main pāda comes from the Moon\'s degree.', 'कुंडली ने चरण भयात–भभोग (समय विधि) से लिया है; इस गणक का मुख्य चरण चंद्र के अंश से है।'); }
        else if (st === 'diff') { const m = matches(s => s.nak === v.nak && (v.pada === null || s.pada === v.pada)); st = first.moon ? 'follows' : (m.length ? kindOf(m, null) : 'open'); note = first.moon ? '' : why(m); }
        add2('nak', 'moon', L('नक्षत्र र पाउ', 'Nakṣatra and pāda', 'नक्षत्र और चरण'), theirsTxt, ours, '', st, note);
      }
      if (v.bhayat !== null || v.bhabhoga !== null) {
        const parts = [], diffs = [];
        if (v.bhayat !== null && base.bhayat !== null) { parts.push([L('भयात', 'Bhayāta', 'भयात'), v.bhayat, base.bhayat]); diffs.push(v.bhayat - base.bhayat); }
        if (v.bhabhoga !== null && base.bhabhoga !== null) { parts.push([L('भभोग', 'Bhabhoga', 'भभोग'), v.bhabhoga, base.bhabhoga]); diffs.push(v.bhabhoga - base.bhabhoga); }
        let st = diffs.every(d => Math.abs(d) <= 48) ? 'ok' : 'diff', note = '';
        if (v.bhayat !== null && v.bhabhoga !== null && v.bhayat >= v.bhabhoga) { st = 'slip'; note = L('भयात भभोगभन्दा सानो हुनुपर्छ।', 'Bhayāta must be smaller than bhabhoga.', 'भयात भभोग से छोटा होना चाहिए।'); }
        else if (st !== 'ok') { st = first.moon ? 'follows' : 'open'; note = first.moon ? '' : L('नक्षत्रको सुरु र अन्त्य समय पञ्चाङ्ग अनुसार फरक हुन सक्छ। पञ्चाङ्गको नक्षत्र समाप्ति (घडी–पला) र संस्करण खुलाउनुहोस्।', 'Nakṣatra start and end times can differ between almanacs. Note the almanac\'s nakṣatra end (ghaṭī–pala) and edition.', 'नक्षत्र के आरंभ और अंत का समय पंचांग अनुसार अलग हो सकता है। पंचांग की नक्षत्र समाप्ति (घड़ी–पल) और संस्करण बताएँ।'); }
        add2('bhayat', 'moon', parts.map(p => p[0]).join(' / '), parts.map(p => duration(p[1])).join(' / '), parts.map(p => duration(p[2])).join(' / '), diffs.map(secText).join(' / '), st, note);
      }
      if (v.dashaLord !== null || v.balance !== null) {
        const nakUsed = v.nak ?? base.nak;
        let st = 'ok', note = '';
        const theirs = [v.dashaLord !== null ? planets[dashaOrder[v.dashaLord]] : null, v.balance !== null ? ymd(v.balance) : null].filter(Boolean).join(' · ');
        if (v.dashaLord !== null && v.dashaLord !== nakUsed % 9) { st = 'slip'; note = L(nakName(nakUsed) + ' को दशा स्वामी ' + lordOf(nakUsed) + ' हुन्छ।', 'The daśā lord of ' + nakName(nakUsed) + ' is ' + lordOf(nakUsed) + '.', nakName(nakUsed) + ' का दशा स्वामी ' + lordOf(nakUsed) + ' होता है।'); }
        if (st === 'ok' && v.balance !== null) {
          const bh = v.bhayat ?? base.bhayat, bb = v.bhabhoga ?? base.bhabhoga;
          const expect = bh !== null && bb ? yearsOf(nakUsed) * (bb - bh) / bb : null;
          const dd = (v.balance - base.balance) * 360;
          if (expect !== null && Math.abs(v.balance - expect) * 360 > 3 && (v.bhayat !== null || v.bhabhoga !== null)) { st = 'slip'; note = L('चिनाकै भयात–भभोगबाट दशा शेष ' + ymd(expect) + ' हुनुपर्ने।', 'From the chart\'s own bhayāta–bhabhoga the balance should be ' + ymd(expect) + '.', 'कुंडली के ही भयात–भभोग से दशा शेष ' + ymd(expect) + ' होना चाहिए।'); }
          else if (Math.abs(dd) > 3) { st = first.moon ? 'follows' : 'open'; note = first.moon ? '' : L('भयात–भभोग र नक्षत्र मिलेमा दशा शेषको हिसाब जाँच्नुहोस्।', 'If bhayāta–bhabhoga and the nakṣatra agree, check the balance arithmetic.', 'भयात–भभोग और नक्षत्र मिलें तो दशा शेष की गणना जाँचें।'); }
        }
        add2('dasha', 'moon', L('दशा र भोग्य शेष', 'Daśā and balance', 'दशा और भोग्य शेष'), theirs, lordOf(base.nak) + ' · ' + ymd(base.balance), v.balance !== null ? nep(Math.round(Math.abs(v.balance - base.balance) * 360)) + L(' दिन', ' d', ' दिन') : '', st, note);
      }
      if (!rows.length && !win) throw Error(L('तुलना गर्न चिनाको कम्तीमा एउटा मान भर्नुहोस्।', 'Fill in at least one value from the chart to compare.', 'तुलना के लिए कुंडली का कम से कम एक मान भरें।'));

      // ── render ──
      const cols = [['rise', s => s.rise === null ? '—' : formatClock(Math.round(s.rise)), v.rise !== null ? s => Math.abs(s.rise - v.rise) <= 60 : null],
        ['ishta', s => s.ishta === null ? '—' : duration(s.ishta), v.ishta !== null ? s => Math.abs(s.ishta - v.ishta) <= 48 : null],
        ['lagna', s => dmsText(s.lagna), v.lagnaSign !== null ? lagnaMatch : null],
        ['navamsa', s => signs[s.navamsa], v.navamsa !== null ? s => s.navamsa === v.navamsa : null],
        ['moon', s => dmsText(s.moon), v.moon !== null ? s => Math.abs(((s.moon - v.moon + 540) % 360) - 180) <= 0.05 : null],
        ['nak', s => nakName(s.nak) + ' · ' + nep(s.pada + 1), v.nak !== null ? s => s.nak === v.nak && (v.pada === null || s.pada === v.pada) : null],
        ['balance', s => ymd(s.balance), v.balance !== null ? s => Math.abs(s.balance - v.balance) * 360 <= 3 : null]];
      const colOf = key => cols.find(c => c[0] === key);
      const hitCols = cols.filter(c => c[2]);
      const info = stepInfo(record, cur);

      // Uncertain birth time: scan the window before deciding what fits.
      let scan = null;
      if (win) scan = await scanWindow(record, win, hitCols);

      // Step table: tap a step to see both values, their sources, what one change does, and what to check.
      const tbody = byId('checkRows'); tbody.replaceChildren();
      const openers = {};
      for (const [chain, title] of [['time', L('समय शृङ्खला', 'Time chain', 'समय शृंखला')], ['moon', L('चन्द्र शृङ्खला', 'Moon chain', 'चंद्र शृंखला')]]) {
        const list = rows.filter(r => r.chain === chain); if (!list.length) continue;
        const h = tbody.insertRow(); const c = h.insertCell(); c.colSpan = 5; c.className = 'chain'; c.textContent = title;
        for (const r of list) {
          const tr = tbody.insertRow(); tr.className = 'st-' + status[r.st][1];
          const stepCell = tr.insertCell();
          const btn = document.createElement('button'); btn.type = 'button'; btn.className = 'step-btn'; btn.textContent = r.step; btn.setAttribute('aria-expanded', 'false');
          stepCell.append(btn);
          [r.theirs, r.ours, r.diff || ''].forEach(t => { tr.insertCell().textContent = t; });
          const cell = tr.insertCell(); const b = document.createElement('strong'); b.textContent = status[r.st][0]; cell.append(b);
          if (r.note) { const sm = document.createElement('small'); sm.textContent = r.note; cell.append(sm); }
          const dr = tbody.insertRow(); dr.className = 'step-detail'; dr.hidden = true;
          const dc = dr.insertCell(); dc.colSpan = 5; dc.append(stepDetail(r, info, colOf, variants, v));
          const toggle = open => { dr.hidden = !open; btn.setAttribute('aria-expanded', String(open)); };
          btn.addEventListener('click', () => toggle(dr.hidden));
          openers[r.key] = () => { toggle(true); btn.focus({preventScroll: true}); tr.scrollIntoView({block: 'center'}); };
          if (first[chain] === r) toggle(true);
        }
      }

      // What changed? One card per chain.
      const wc = byId('whatChanged'); wc.replaceChildren();
      for (const [chain, title] of [['time', L('समय शृङ्खला (मिति → UTC → सूर्योदय → इष्टकाल → लग्न → नवांश)', 'Time chain (date → UTC → sunrise → iṣṭakāla → lagna → navāṃśa)', 'समय शृंखला (तिथि → UTC → सूर्योदय → इष्टकाल → लग्न → नवांश)')], ['moon', L('चन्द्र शृङ्खला (चन्द्र → नक्षत्र–पाउ → भयात–भभोग → दशा)', 'Moon chain (Moon → nakṣatra–pāda → bhayāta–bhabhoga → daśā)', 'चंद्र शृंखला (चंद्र → नक्षत्र–चरण → भयात–भभोग → दशा)')]]) {
        const list = rows.filter(r => r.chain === chain); if (!list.length) continue;
        const card = document.createElement('div'); card.className = 'wc-card';
        const h = document.createElement('h4'); h.textContent = title; card.append(h);
        const f = first[chain];
        const line = (label, text) => { const p = document.createElement('p'); const b = document.createElement('strong'); b.textContent = label; p.append(b, ' ' + text); card.append(p); };
        if (!f) { card.classList.add('wc-ok'); line(L('नतिजा:', 'Result:', 'परिणाम:'), L('भरिएका सबै मान मिले।', 'Every value filled in matches.', 'भरे गए सभी मान मिले।')); wc.append(card); continue; }
        line(L('पहिलो फरक:', 'First difference:', 'पहला अंतर:'), f.step + ' (' + status[f.st][0] + ') · ' + L('चिनामा ', 'old chart ', 'कुंडली में ') + f.theirs + L(' · एपमा ', ' · this app ', ' · ऐप में ') + f.ours);
        const repro = reproducers(f, colOf, variants, v);
        const fCol = colOf(COL_OF_STEP[f.key] || '');
        if (scan && fCol?.[2]) {
          for (const seg of scan.segments) if (fCol[2](seg.mid)) repro.push(L('जन्म समय ', 'birth time ', 'जन्म समय ') + formatClock(seg.from) + '–' + formatClock(seg.to));
          if (!scan.segments.length) for (const seg of scan.perCol?.[fCol[0]] || []) repro.push(L('जन्म समय ', 'birth time ', 'जन्म समय ') + formatClock(seg.from) + '–' + formatClock(seg.to) + L(' (यो चरणका लागि; सबै मान एकैसाथ मिल्दैनन्)', ' (for this step; not every value matches at once)', ' (इस चरण के लिए; सभी मान एक साथ नहीं मिलते)'));
        }
        line(L('यो फरक दोहोर्‍याउने परिवर्तन:', 'Change that reproduces it:', 'यह अंतर दोहराने वाला परिवर्तन:'), repro.length ? repro.join(' · ') : L('एउटा मान्यता बदलेर कुनै पनि मिलेन।', 'none of the single changes tried.', 'कोई एक परिवर्तन नहीं मिला।'));
        const rest = list.slice(list.indexOf(f) + 1), hit = rest.filter(r => r.st === 'follows').map(r => r.step), own = rest.filter(r => !['ok', 'follows', 'none'].includes(r.st)).map(r => r.step + ' (' + status[r.st][0] + ')');
        if (hit.length) line(L('यसैले बदलेका पछिका चरण:', 'Later steps it changed:', 'इससे बदले आगे के चरण:'), hit.join(', '));
        if (own.length) line(L('छुट्टै फरक:', 'Separate differences:', 'अलग अंतर:'), own.join(', '));
        line(L('मूल चिना वा पञ्चाङ्गमा जाँच्नुहोस्:', 'Check in the original chart or almanac:', 'मूल कुंडली या पंचांग में जाँचें:'), info[f.key]?.check || '');
        const more = document.createElement('button'); more.type = 'button'; more.className = 'link-btn'; more.textContent = L('यो चरणको विवरण', 'Details of this step', 'इस चरण का विवरण');
        more.addEventListener('click', () => openers[f.key]?.()); card.append(more);
        wc.append(card);
      }

      // Explanations that fit every value filled in, and what would tell them apart.
      const summaryList = byId('checkSummary'); summaryList.replaceChildren();
      const say = t => { const li = document.createElement('li'); li.textContent = t; summaryList.append(li); };
      const sayFirst = t => { const li = document.createElement('li'); const b = document.createElement('strong'); b.textContent = t; li.append(b); summaryList.prepend(li); };
      const full = variants.filter(x => !x.base && x.s && hitCols.length && hitCols.every(c => c[2](x.s)));
      const baseFull = hitCols.length && hitCols.every(c => c[2](base));
      const fits = baseFull ? [{label: variants[0].label, s: base}] : full.map(x => ({label: x.label, s: x.s}));
      if (!baseFull && scan) for (const seg of scan.segments) fits.push({label: L('जन्म समय ', 'Birth time ', 'जन्म समय ') + formatClock(seg.from) + '–' + formatClock(seg.to) + L(' (UTC फरक उही)', ' (same UTC offset)', ' (UTC अंतर वही)'), s: seg.mid, window: true});
      const slips = rows.filter(r => r.st === 'slip').map(r => r.step).join(', ');
      const exBox = byId('explanations'); exBox.replaceChildren(); exBox.hidden = true;
      if (!hitCols.length && !rows.length) sayFirst(L('चिनाका मान नभरिएकाले समय दायराको स्थिरता मात्र देखाइएको छ।', 'No chart values were filled in, so only the stability over the time range is shown.', 'कुंडली के मान नहीं भरे गए, इसलिए केवल समय दायरा की स्थिरता दिखाई गई है।'));
      else if (baseFull) sayFirst(L('चिनाका सबै भरिएका मान एपको गणनासँग मिल्छन्।', 'Every value filled in from the chart agrees with this calculator.', 'कुंडली के सभी भरे गए मान इस गणक से मेल खाते हैं।'));
      else if (!fits.length && slips) sayFirst(L('चिनाकै मानभित्र हिसाब त्रुटि: ' + slips + '।', 'Arithmetic slip within the chart\'s own values: ' + slips + '.', 'कुंडली के ही मानों में गणना त्रुटि: ' + slips + '।'));
      else if (fits.length === 1) sayFirst(L('चिनाका सबै भरिएका मानसँग एउटा व्याख्या मात्र मिल्यो: “' + fits[0].label + '”। मूल अभिलेखमा पुष्टि गर्नुहोस्।', 'One explanation fits every value filled in: “' + fits[0].label + '”. Confirm it in the original record.', 'कुंडली के सभी भरे गए मानों से एक ही व्याख्या मेल खाती है: “' + fits[0].label + '”। मूल अभिलेख में पुष्टि करें।'));
      else if (fits.length > 1) sayFirst(L(nep(fits.length) + ' वटा व्याख्या चिनाका सबै भरिएका मानसँग मिल्छन्। भरिएका मानले मात्र यीमध्ये एउटा छान्न सकिँदैन; तल छुट्याउने प्रमाण हेर्नुहोस्।', fits.length + ' explanations fit every value filled in. These values alone cannot choose between them; see below for what would tell them apart.', fits.length + ' व्याख्याएँ सभी भरे गए मानों से मेल खाती हैं। केवल इन मानों से एक चुना नहीं जा सकता; नीचे अंतर करने वाले प्रमाण देखें।'));
      else sayFirst(L('कुनै एउटा परिवर्तनले चिनाका सबै मान मिलेनन्; कारण अनिर्णीत छ। तलको तालिकामा कुन मान कुन परिवर्तनले मिल्छ हेर्नुहोस्।', 'No single change matches all the chart\'s values, so the cause is unresolved. The table below shows which value each change matches.', 'किसी एक परिवर्तन से कुंडली के सभी मान नहीं मिले; कारण अनिर्णीत है। नीचे की तालिका में देखें कौन सा मान किस परिवर्तन से मिलता है।'));
      if (scan && hitCols.length && !baseFull && !scan.segments.length) say(L('दिएको समय दायराभित्र पनि चिनाका सबै मान मिल्ने जन्म समय भेटिएन।', 'No birth time within the given range matches all the chart\'s values.', 'दी गई समय दायरा में भी सभी मान मिलाने वाला जन्म समय नहीं मिला।'));
      if (fits.length > 1) renderFits(exBox, fits, cols);
      say(L('स्रोत: ', 'Source: ', 'स्रोत: ') + v.source + (v.ref ? ' · ' + v.ref : '') + L('। जाँच मिति: ', '. Checked on ', '। जाँच तिथि: ') + nep(new Date().toISOString().slice(0, 10)) + L('।', '.', '।'));

      // Counts by kind of finding (display only): match, birth-detail or convention difference, arithmetic slip, carried, unresolved.
      const countsBox = byId('checkCounts');
      if (countsBox) {
        countsBox.replaceChildren();
        const kinds = [['ok', status.ok[0]], ['input', status.input[0]], ['method', status.method[0]], ['diff', status.diff[0]], ['slip', status.slip[0]], ['follows', status.follows[0]], ['open', status.open[0]]];
        for (const [k, label] of kinds) {
          const n = rows.filter(r => r.st === k).length; if (!n) continue;
          const li = document.createElement('li'); li.className = 'cc cc-' + status[k][1];
          const b = document.createElement('strong'); b.textContent = nep(n); li.append(b, document.createTextNode(label)); countsBox.append(li);
        }
        countsBox.hidden = !countsBox.children.length;
      }
      const wt = byId('whatIfRows'); wt.replaceChildren();
      for (const x of variants) {
        const tr = wt.insertRow(); if (x.base) tr.className = 'base';
        tr.insertCell().textContent = x.label;
        if (x.error) { const c = tr.insertCell(); c.colSpan = cols.length; c.textContent = x.error; continue; }
        for (const [key, show, hit] of cols) {
          const td = tr.insertCell(); td.textContent = show(x.s);
          const moved = !x.base && show(x.s) !== show(base);
          if (moved) td.classList.add('moved');
          if (hit && hit(x.s)) { td.classList.add('hit'); td.textContent += ' ✓'; }
        }
      }
      byId('checkTables').hidden = !rows.length;
      renderWindow(scan);

      const result = rows.map(r => ({key: r.key, st: r.st}));
      const saved = cur.reopened?.checkResult;
      cur.check = {version: 2, values: Object.fromEntries(new FormData(form)), result, fits: fits.map(f => f.label), checkedAt: new Date().toISOString()};
      const extra = [[L('चिनाको स्रोत', 'Source of the old chart', 'कुंडली का स्रोत'), v.source + (v.ref ? ' · ' + v.ref : '')]];
      if (win) extra.push([L('जन्म समय दायरा', 'Birth time range', 'जन्म समय दायरा'), formatClock(win.from) + '–' + formatClock(win.to) + L(' · हरेक ', ' · sampled every ', ' · हर ') + nep(scan.step) + L(' सेकेन्डमा, परिवर्तन बिन्दु १ सेकेन्डसम्म', ' s, change points to 1 s', ' सेकंड पर, परिवर्तन बिंदु 1 सेकंड तक')]);
      if (saved) { const same = JSON.stringify(saved) === JSON.stringify(result); extra.push([L('सुरक्षित जाँचसँग तुलना', 'Compared with the saved check', 'सहेजी जाँच से तुलना'), same ? L('हरेक चरणको स्थिति उही आयो।', 'Every step has the same status as when it was saved.', 'हर चरण की स्थिति वही आई।') : L('केही चरणको स्थिति फरक आयो; यो संस्करणको नतिजा हेर्नुहोस्।', 'Some steps now have a different status; review this version\'s result.', 'कुछ चरणों की स्थिति अलग आई; इस संस्करण का परिणाम देखें।')]); }
      E.renderCase(byId('checkCaseRecord'), extra);
      E.labelTables(byId('check'));
      out.hidden = false;
      if (!stay) byId('checkResultTitle').scrollIntoView({block: 'start'});
    } catch (e) {
      error.textContent = e.message;
    } finally { button.disabled = false; byId('checkProgress').textContent = ''; }
  });

  byId('checkPrint').addEventListener('click', () => {
    document.body.classList.add('print-check');
    const done = () => { document.body.classList.remove('print-check'); window.removeEventListener('afterprint', done); };
    window.addEventListener('afterprint', done);
    window.print();
  });
}
