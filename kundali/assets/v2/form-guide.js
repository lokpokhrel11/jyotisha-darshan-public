// SPDX-License-Identifier: AGPL-3.0-or-later
// Birth form guide (UX-4): three steps shown above the form, a live "गणनाको आधार" summary of the conventions the
// calculation will use, and a switch to the one-screen practitioner form. It only reads the form; it never changes
// a value the calculation reads, and it keeps nothing in browser storage.
import {L, num} from './i18n.js';

export function initFormGuide({byId, getRecord = () => null}) {
  const form = byId('chartForm'), box = byId('assumptions'), list = byId('assumptionList'), toggle = byId('formModeToggle');
  if (!form || !box || !list) return;
  const el = form.elements;
  // While a chart is shown the summary reads the record that chart was made from, not the form.
  const val = name => { const r = getRecord(); return String((r ? r[name] : el[name]?.value) ?? '').trim(); };
  const label = name => [...el[name].options].find(o => o.value === val(name))?.textContent.trim() || '';

  function rows() {
    const auto = val('mode') !== 'manual';
    const out = [];
    out.push([L('पात्रो', 'Calendar', 'पंचांग'), val('calendar') === 'ad' ? L('ई.सं. (AD)', 'AD (Gregorian)', 'ई. (AD)') : L('वि.सं. (BS)', 'BS (Bikram Sambat)', 'वि.सं. (BS)')]);
    out.push([L('जन्म समय', 'Birth time', 'जन्म समय'), val('timeMode') === 'ishta' ? L('इष्टकाल, सूर्योदयदेखि', 'Iṣṭakāla, counted from sunrise', 'इष्टकाल, सूर्योदय से') : L('घडीको स्थानीय समय', 'Local clock time', 'घड़ी का स्थानीय समय')]);
    const zone = val('zone'), offset = val('offset');
    // A manual chart takes its positions as given, so no time zone, ayanāṃśa or Rāhu setting applies to it.
    if (auto || zone || offset) out.push([L('समय क्षेत्र', 'Time zone', 'समय क्षेत्र'), offset ? 'UTC ' + offset : zone ? zone + L(' (जन्मदिनको नियम)', ' (rules on the birth date)', ' (जन्मतिथि के नियम)') : L('जन्मस्थानबाट, जन्मदिनमा लागू नियमअनुसार', 'From the birthplace, using the rules in force on the birth date', 'जन्मस्थान से, जन्मतिथि पर लागू नियम के अनुसार')]);
    out.push([L('ग्रहस्थिति', 'Planet positions', 'ग्रह स्थिति'), val('practice') === 'positions' ? L('अभ्यासका काल्पनिक ग्रहस्पष्ट', 'Invented for practice', 'अभ्यास के काल्पनिक ग्रह स्पष्ट') : auto ? L('स्वचालित निरयण गणना', 'Automatic sidereal calculation', 'स्वचालित निरयण गणना') : L('पात्रो वा प्रमाणित ग्रहस्पष्ट (हातले)', 'From an almanac or verified positions (entered by hand)', 'पंचांग या प्रमाणित ग्रह स्पष्ट (हाथ से)')]);
    if (auto) {
      out.push([L('अयनांश', 'Ayanāṃśa', 'अयनांश'), label('ayan') || '–']);
      out.push([L('राहु', 'Rāhu', 'राहु'), label('node') || '–']);
    }
    out.push([L('सूर्योदय', 'Sunrise', 'सूर्योदय'), (label('riseMode') || '–') + (['local', 'ktm'].includes(val('riseMode')) && val('rise') ? ' · ' + num(val('rise')) : '')]);
    if (!auto && val('source')) out.push([L('स्रोत', 'Source', 'स्रोत'), val('source')]);
    return out;
  }

  function render() {
    list.replaceChildren();
    for (const [k, v] of rows()) {
      const dt = document.createElement('dt'), dd = document.createElement('dd');
      dt.textContent = k; dd.textContent = v; list.append(dt, dd);
    }
  }

  // Practitioner mode: every option on one screen (the same fields, the collapsed groups opened).
  const groups = ['advanced', 'sunrise'].map(byId).filter(Boolean);
  let full = false;
  function setFull(on) {
    full = on;
    for (const d of groups) d.open = on;
    form.classList.toggle('is-full', on);
    if (toggle) { toggle.setAttribute('aria-pressed', String(on)); toggle.textContent = on ? L('सजिलो फारम', 'Simple form', 'सरल फ़ॉर्म') : L('विस्तृत फारम (ज्योतिषीका लागि)', 'Full form (for practitioners)', 'विस्तृत फ़ॉर्म (ज्योतिषियों के लिए)'); }
  }
  toggle?.addEventListener('click', () => setFull(!full));
  box.querySelector('[data-open-advanced]')?.addEventListener('click', () => { const d = byId('advanced'); if (d) { d.open = true; d.scrollIntoView({block: 'start', behavior: (matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth')}); } });

  for (const type of ['input', 'change']) form.addEventListener(type, render);
  for (const type of ['formsync', 'chartready', 'chartinvalidated']) window.addEventListener(type, render);
  window.addEventListener('langchange', () => { render(); setFull(full); });
  // Step 3 lights up once a chart is shown.
  window.addEventListener('chartready', () => byId('formSteps')?.setAttribute('data-step', '3'));
  window.addEventListener('chartinvalidated', () => byId('formSteps')?.setAttribute('data-step', '1'));
  render(); setFull(false);
}
