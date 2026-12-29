// SPDX-License-Identifier: AGPL-3.0-or-later
// जन्म समयको संवेदनशीलता: how far the birth time can move before the lagna, navāṃśa lagna,
// Moon sign, Moon nakṣatra or pāda changes. It does not find a "correct" minute; it shows which
// parts of the chart hold for the recorded time and which depend on a few minutes either way.
import {L, names} from './i18n.js';

const MINUTE = 1 / 1440;   // in days (Julian date units)
const SECOND = 1 / 86400;
const TIGHT = 5;           // minutes; a margin below this is marked sensitive

export function initSensitivity(E) {
  const {byId, nep, nakshatras, dashaOrder, dashaYears, planets, timeZone, sweReady, getCurrent} = E;
  const dasha = byId('secDasha');
  if (!dasha) return;
  const box = document.createElement('details');
  box.id = 'secSensitivity'; box.className = 'sec sensitivity'; box.open = true; box.hidden = true;
  box.setAttribute('data-no-i18n', '');
  dasha.before(box);
  let run = 0;

  window.addEventListener('chartinvalidated', () => { run++; box.hidden = true; box.replaceChildren(); });
  window.addEventListener('chartready', () => { const id = ++run; build(id).catch(() => { if (id === run) box.hidden = true; }); });

  async function build(id) {
    const current = getCurrent();
    const record = current?.inputs, astro = current?.astronomy;
    if (!record || record.mode !== 'auto' || !astro?.jd) { box.hidden = true; return; }
    const swe = await sweReady();
    if (id !== run) return;
    const modes = {lahiri: swe.SE_SIDM_LAHIRI, raman: swe.SE_SIDM_RAMAN, krishnamurti: swe.SE_SIDM_KRISHNAMURTI};
    swe.swe_set_sid_mode(modes[record.ayan] ?? swe.SE_SIDM_LAHIRI, 0, 0);
    const lat = Number(record.lat), lon = Number(record.lon), jd0 = astro.jd;
    const flags = swe.SEFLG_MOSEPH | swe.SEFLG_SIDEREAL;
    const asc = jd => swe.swe_houses_ex(jd, swe.SEFLG_SIDEREAL, lat, lon, 'W').ascmc[0];
    const moon = jd => swe.swe_calc_ut(jd, swe.SE_MOON, flags)[0];
    const norm = d => ((d % 360) + 360) % 360;
    const parts = [
      {key: 'lagna', label: L('लग्न', 'Lagna (D1)', 'लग्न'), of: asc, cls: d => Math.floor(norm(d) / 30), step: MINUTE, reach: 6 / 24,
        name: c => names().signs[c]},
      {key: 'd9', label: L('नवांश लग्न', 'Navāṃśa lagna (D9)', 'नवांश लग्न'), of: asc, cls: d => Math.floor(norm(d) * 9 / 30) % 12, step: MINUTE, reach: 2 / 24,
        name: c => names().signs[c]},
      {key: 'moonSign', label: L('चन्द्र राशि', 'Moon sign', 'चंद्र राशि'), of: moon, cls: d => Math.floor(norm(d) / 30), step: 15 * MINUTE, reach: 3,
        name: c => names().signs[c]},
      {key: 'nak', label: L('जन्म नक्षत्र (दशा स्वामी)', 'Birth nakṣatra (daśā lord)', 'जन्म नक्षत्र (दशा स्वामी)'), of: moon, cls: d => Math.floor(norm(d) * 27 / 360), step: 15 * MINUTE, reach: 2,
        name: c => nakshatras[c].name + ' (' + planets[dashaOrder[c % 9]] + ')'},
      {key: 'pada', label: L('नक्षत्र पाउ (नामाक्षर)', 'Nakṣatra pāda (name syllable)', 'नक्षत्र पाद (नामाक्षर)'), of: moon, cls: d => Math.floor(norm(d) * 108 / 360), step: 15 * MINUTE, reach: 1,
        name: c => nakshatras[Math.floor(c / 4)].name + ' ' + nep(c % 4 + 1) + ' · ' + nakshatras[Math.floor(c / 4)].syll[c % 4]},
    ];
    // Walk out from the birth moment in steps, then halve the last step down to one second.
    const edge = (part, here, dir) => {
      let inside = jd0, t = jd0;
      while (Math.abs(t - jd0) < part.reach) {
        t = inside + dir * part.step;
        if (part.cls(part.of(t)) !== here) {
          let a = inside, b = t;
          while (Math.abs(b - a) > SECOND) { const m = (a + b) / 2; if (part.cls(part.of(m)) === here) a = m; else b = m; }
          return a;
        }
        inside = t;
      }
      return null;   // no change within reach
    };
    const tz = (() => { try { return timeZone(record); } catch (_) { return null; } })();
    const unixOf = jd => (jd - 2440587.5) * 86400000;
    const birthDay = tz ? new Date(tz.local(unixOf(jd0))).toISOString().slice(0, 10) : null;
    const clockText = jd => {
      if (!tz) return '—';
      const iso = new Date(Math.round(tz.local(unixOf(jd)) / 1000) * 1000).toISOString();
      const day = iso.slice(0, 10), time = nep(iso.slice(11, 19));
      return day === birthDay ? time : nep(day) + ' ' + time;
    };
    const span = minutes => {
      if (minutes === null) return L('धेरै टाढा', 'far', 'बहुत दूर');
      const m = Math.floor(minutes), s = Math.round((minutes - m) * 60);
      if (m >= 60) return nep(Math.floor(m / 60)) + L(' घण्टा ', ' h ', ' घंटे ') + nep(m % 60) + L(' मिनेट', ' min', ' मिनट');
      return nep(m) + L(' मिनेट ', ' min ', ' मिनट ') + nep(s) + L(' सेकेन्ड', ' s', ' सेकंड');
    };

    const rows = parts.map(part => {
      const here = part.cls(part.of(jd0));
      const before = edge(part, here, -1), after = edge(part, here, 1);
      const minBefore = before === null ? null : (jd0 - before) * 1440, minAfter = after === null ? null : (after - jd0) * 1440;
      const tight = [minBefore, minAfter].some(m => m !== null && m < TIGHT);
      return {part, value: part.name(here), before, after, minBefore, minAfter, tight};
    });
    if (id !== run) return;

    // Daśā dates move with the Moon: each minute of birth time shifts every daśā boundary by about this many days.
    const m1 = moon(jd0), m2 = moon(jd0 + 60 * MINUTE);
    const degPerMinute = norm(m2 - m1) / 60;
    const nak = Math.floor(norm(m1) * 27 / 360);
    const daysPerMinute = degPerMinute / (360 / 27) * dashaYears[nak % 9] * 365.25;

    const summary = document.createElement('summary');
    summary.textContent = L('जन्म समयको संवेदनशीलता', 'Birth-time sensitivity', 'जन्म समय की संवेदनशीलता');
    const intro = document.createElement('p'); intro.className = 'hint';
    intro.textContent = L('लेखिएको जन्म समय केही मिनेट अगाडि वा पछाडि हुँदा कुण्डलीका कुन अङ्ग बदलिन्छन् भनेर यहाँ देखाइन्छ। यसले "सही" मिनेट पत्ता लगाउँदैन; कुन निष्कर्ष समयमा भर पर्छ भनेर मात्र देखाउँछ।',
      'This shows which parts of the chart change if the recorded birth time is a few minutes early or late. It does not find a "correct" minute; it shows which conclusions depend on the exact time.',
      'यहाँ दिखाया जाता है कि लिखा गया जन्म समय कुछ मिनट आगे या पीछे होने पर कुंडली के कौन से अंग बदलते हैं। यह "सही" मिनट नहीं खोजता; केवल यह दिखाता है कि कौन से निष्कर्ष समय पर निर्भर हैं।');
    const wrap = document.createElement('div'); wrap.className = 'table';
    const table = document.createElement('table');
    const head = table.createTHead().insertRow();
    for (const text of [L('अङ्ग', 'Part', 'अंग'), L('अहिलेको', 'Now', 'अभी'), L('यही रहने जन्म समय', 'Stays the same for births between', 'यही रहने वाला जन्म समय'), L('बाँकी फरक (पहिले / पछि)', 'Margin (earlier / later)', 'शेष अंतर (पहले / बाद)')]) {
      const th = document.createElement('th'); th.textContent = text; head.append(th);
    }
    const body = table.createTBody();
    for (const r of rows) {
      const tr = body.insertRow();
      if (r.tight) tr.className = 'sens-tight';
      const cells = [r.part.label, r.value,
        (r.before === null ? '…' : clockText(r.before)) + ' – ' + (r.after === null ? '…' : clockText(r.after)),
        '−' + span(r.minBefore) + ' / +' + span(r.minAfter) + (r.tight ? L(' · संवेदनशील', ' · sensitive', ' · संवेदनशील') : '')];
      for (const text of cells) { const td = tr.insertCell(); td.textContent = text; }
    }
    wrap.append(table);
    const tightCount = rows.filter(r => r.tight).length;
    const verdict = document.createElement('p'); verdict.className = tightCount ? 'sens-verdict sens-warn' : 'sens-verdict';
    verdict.textContent = tightCount
      ? L('माथि "संवेदनशील" चिन्ह लागेका अङ्ग जन्म समय ' + nep(TIGHT) + ' मिनेटभित्र फरक पर्दा बदलिन्छन्। यी अङ्गमा आधारित फलादेश सावधानीपूर्वक गर्नुहोस् र जन्म समय अस्पताल वा आधिकारिक अभिलेखबाट रुजु गर्नुहोस्।',
          'The parts marked "sensitive" change if the birth time is off by less than ' + TIGHT + ' minutes. Read conclusions that rest on them with care, and check the birth time against the hospital or official record.',
          '"संवेदनशील" चिह्न वाले अंग जन्म समय ' + TIGHT + ' मिनट से कम अंतर पर बदल जाते हैं। इन पर आधारित फलादेश सावधानी से करें और जन्म समय अस्पताल या आधिकारिक अभिलेख से मिलाएँ।')
      : L('जन्म समय ' + nep(TIGHT) + ' मिनेटसम्म फरक पर्दा पनि यी पाँचै अङ्ग उस्तै रहन्छन्।',
          'All five parts stay the same even if the birth time is off by up to ' + TIGHT + ' minutes.',
          'जन्म समय ' + TIGHT + ' मिनट तक अलग होने पर भी ये पाँचों अंग वही रहते हैं।');
    const dashaNote = document.createElement('p'); dashaNote.className = 'hint';
    const perMin = daysPerMinute >= 10 ? Math.round(daysPerMinute) : Math.round(daysPerMinute * 10) / 10;
    dashaNote.textContent = L('दशा: जन्म समयको हरेक एक मिनेट फरकले सबै दशाका सुरु र अन्त्य मिति करिब ' + nep(perMin) + ' दिन सर्छन्।',
      'Daśā: each minute of difference in the birth time moves every daśā start and end date by about ' + perMin + ' days.',
      'दशा: जन्म समय में हर एक मिनट के अंतर से सभी दशाओं की आरंभ और समाप्ति तिथि लगभग ' + perMin + ' दिन खिसकती है।');
    box.replaceChildren(summary, intro, wrap, verdict, dashaNote);
    E.labelTables?.(box);
    box.hidden = false;
  }
}
