// SPDX-License-Identifier: AGPL-3.0-or-later
// सेयर कार्ड: a square picture with the lagna, nakṣatra and one line, for WhatsApp and Facebook.
// It never carries the birth date, time or place, nor the chart itself (the date can be worked out from a chart).
// The picture is made on the device; a link opens another site only when its button is pressed.
import {L, lang, names} from './i18n.js';
const KALASH = new URL('./patrika-kalash.png', import.meta.url).href;
const APP = 'https://lokpokhrel11.github.io/jyotisha-darshan-public/kundali/';
const S = 1080;

const LINE = () => L([
  'आँट पहिले, डर पछि।', 'बिस्तारै, तर बलियो।', 'सोध्न र सिक्न कहिल्यै नथाक्ने।', 'मन नरम, माया गहिरो।', 'मन ठूलो, पाइला अघि।', 'सानो कुरामा पनि ठूलो ध्यान।',
  'सबैलाई मिलाएर हिँड्ने।', 'कम बोल्ने, गहिरो बुझ्ने।', 'लक्ष्य टाढा, आँखा आकाशमा।', 'मेहनत नै मेरो परिचय।', 'सोचाइ अलग, मन सबैको।', 'सपना ठूला, मन दयालु।',
], [
  'Courage first, doubts later.', 'Slow, steady and strong.', 'Never tired of asking and learning.', 'A soft heart and deep love.', 'A big heart, one step ahead.', 'Great care, even in small things.',
  'Walks with everyone, in balance.', 'Says little, understands deeply.', 'A far goal, eyes on the sky.', 'Hard work is my introduction.', 'Thinks differently, cares for all.', 'Big dreams and a kind heart.',
], [
  'पहले साहस, बाद में डर।', 'धीरे, पर मज़बूत।', 'पूछने और सीखने से कभी न थके।', 'मन कोमल, प्रेम गहरा।', 'दिल बड़ा, कदम आगे।', 'छोटी बात में भी बड़ा ध्यान।',
  'सबको साथ लेकर चले।', 'कम बोले, गहरा समझे।', 'लक्ष्य दूर, नज़र आसमान पर।', 'मेहनत ही मेरी पहचान।', 'सोच अलग, मन सबका।', 'सपने बड़े, मन दयालु।',
]);

export function initShareCard({byId, signSize, getPatrika}) {
  const box = byId('shareCard');
  if (!box) return;
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
  const link = () => APP + '?lang=' + lang;
  let canvas, name, facts = null, kalash = null, timer = 0, nameFor = null;
  window.addEventListener('chartinvalidated', () => { facts = null; box.hidden = true; box.open = false; });
  window.addEventListener('chartready', () => {
    const p = getPatrika(); if (!p || p.record.mode !== 'auto' || p.record.practice) { box.hidden = true; return; }
    const sign = Math.floor(p.position[0] / signSize);
    facts = {lagna: names().signs[sign], nak: p.mansion.name, line: LINE()[sign]};
    if (nameFor !== p.session) { nameFor = p.session; if (name) name.value = ''; }   // a name belongs to one chart
    build(); box.hidden = false; if (box.open) draw();
  });
  box.addEventListener('toggle', () => { if (box.open && facts) draw(); });

  const words = () => L(`मेरो लग्न ${facts.lagna}, नक्षत्र ${facts.nak}। "${facts.line}" तपाईंको के हो? निःशुल्क हेर्नुहोस्:`, `My lagna is ${facts.lagna} and my nakṣatra is ${facts.nak}. "${facts.line}" What is yours? See it free:`, `मेरा लग्न ${facts.lagna}, नक्षत्र ${facts.nak}। "${facts.line}" आपका क्या है? निःशुल्क देखें:`) + ' ' + link();
  const toBlob = () => new Promise(done => canvas.toBlob(done, 'image/png'));
  const FILE = 'kundali-kaksha-card.png';

  function build() {
    const kept = name?.value || '';
    box.replaceChildren(el('summary', null, L('साथीलाई देखाउने कार्ड बनाउनुहोस्', 'Make a card to share', 'साझा करने के लिए कार्ड बनाएँ')));
    const body = el('div', 'share-body');
    canvas = el('canvas'); canvas.width = canvas.height = S; canvas.setAttribute('role', 'img');
    const side = el('div', 'share-side');
    const label = el('label', null, L('कार्डमा नाम (इच्छा भए मात्र)', 'Name on the card (only if you wish)', 'कार्ड पर नाम (इच्छा हो तो)'));
    name = el('input'); name.type = 'text'; name.maxLength = 28; name.autocomplete = 'off'; name.value = kept; label.append(name);
    name.addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(draw, 150); });
    side.append(label, el('p', 'hint', L('कार्डमा जन्म मिति, समय, ठाउँ वा पूरा कुण्डली हुँदैन।', 'The card does not show the birth date, time or place, or the full chart.', 'कार्ड में जन्म तिथि, समय, स्थान या पूरी कुंडली नहीं होती।')));
    const btns = el('div', 'share-btns');
    const button = (text, cls, fn) => { const b = el('button', 'feature-btn' + cls, text); b.type = 'button'; b.onclick = fn; btns.append(b); return b; };
    let can = false; try { can = !!navigator.canShare?.({files: [new File(['x'], FILE, {type: 'image/png'})]}); } catch (_) {}
    if (can) button(L('कार्ड सेयर गर्नुहोस्', 'Share the card', 'कार्ड साझा करें'), '', async () => {
      const file = new File([await toBlob()], FILE, {type: 'image/png'});
      try { await navigator.share({files: [file], text: words()}); } catch (_) {}
    });
    button(L('फोटो सुरक्षित गर्नुहोस्', 'Save the picture', 'फ़ोटो सहेजें'), can ? ' ghost' : '', async () => {
      const a = el('a'); a.href = URL.createObjectURL(await toBlob()); a.download = FILE; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    });
    const go = (text, href) => { const a = el('a', 'feature-btn ghost', text); a.href = href; a.target = '_blank'; a.rel = 'noopener'; btns.append(a); };
    go(L('WhatsApp मा लिङ्क पठाउनुहोस्', 'Send the link on WhatsApp', 'WhatsApp पर लिंक भेजें'), 'https://wa.me/?text=' + encodeURIComponent(words()));
    go(L('Facebook मा लिङ्क राख्नुहोस्', 'Post the link on Facebook', 'Facebook पर लिंक डालें'), 'https://www.facebook.com/sharer/sharer.php?u=' + encodeURIComponent(link()));
    side.append(btns); body.append(canvas, side); box.append(body);
  }

  async function draw() {
    const f = facts, c = canvas, x = c.getContext('2d'), deva = lang !== 'en';
    const text = deva ? '"Tiro Devanagari Sanskrit", serif' : '"EB Garamond", serif', big = deva ? '"Noto Serif Devanagari", serif' : '"EB Garamond", serif';
    await Promise.all(['40px "Tiro Devanagari Sanskrit"', '600 90px "Noto Serif Devanagari"', '40px "EB Garamond"', '600 40px "EB Garamond"'].map(n => document.fonts.load(n, deva ? 'कुण्डली' : 'Rāśi ṣ').catch(() => {})));
    kalash ||= await new Promise(done => { const i = new Image(); i.onload = () => done(i); i.onerror = () => done(null); i.src = KALASH; });
    if (f !== facts || c !== canvas) return;
    const put = (t, y, size, color, face = text, weight = '') => { let n = size; do { x.font = `${weight}${n}px ${face}`; n -= 2; } while (x.measureText(t).width > S - 190 && n > 20); x.fillStyle = color; x.fillText(t, S / 2, y); };
    x.fillStyle = '#F4E7C8'; x.fillRect(0, 0, S, S);
    const band = (bx, by, w, h) => { x.fillStyle = '#7A1F1F'; x.fillRect(bx, by, w, h); x.fillStyle = '#E7C67E'; const wide = w > h; for (let i = 13; i < (wide ? w : h); i += 26) { x.beginPath(); x.arc(wide ? bx + i : bx + w / 2, wide ? by + h / 2 : by + i, 3.6, 0, 7); x.fill(); } };
    band(0, 0, S, 36); band(0, S - 36, S, 36); band(0, 0, 36, S); band(S - 36, 0, 36, S);
    x.strokeStyle = '#B8862F'; x.lineWidth = 3; x.strokeRect(60, 60, S - 120, S - 120);
    if (kalash) { const w = 150, h = kalash.height * w / kalash.width; x.drawImage(kalash, 88, 88, w, h); x.save(); x.translate(S - 88, 88); x.scale(-1, 1); x.drawImage(kalash, 0, 0, w, h); x.restore(); }
    x.textAlign = 'center'; x.textBaseline = 'alphabetic';
    const who = name.value.trim();
    put(who || L('मेरो कुण्डली', 'My chart', 'मेरी कुंडली'), 190, 62, '#1E2A6E');
    x.strokeStyle = '#B8862F'; x.lineWidth = 2; x.beginPath(); x.moveTo(S / 2 - 190, 240); x.lineTo(S / 2 + 190, 240); x.stroke();
    put(L('लग्न', 'Lagna', 'लग्न'), 330, 42, '#7E5612'); put(f.lagna, 440, 112, '#7A1F1F', big, '600 ');
    put(L('नक्षत्र', 'Nakṣatra', 'नक्षत्र'), 530, 42, '#7E5612'); put(f.nak, 632, 94, '#7A1F1F', big, '600 ');
    put('“' + f.line.replace(/[।.]$/, '') + '”', 745, 54, '#2B1D12');
    x.fillStyle = '#7A1F1F'; x.fillRect(62, 815, S - 124, 203);
    put(L('तपाईंको लग्न के हो? निःशुल्क हेर्नुहोस्', 'What is your lagna? See it free', 'आपका लग्न क्या है? निःशुल्क देखें'), 880, 46, '#FFF3D6');
    put('lokpokhrel11.github.io/jyotisha-darshan-public/kundali', 938, 34, '#F0CF86', '"Inter", sans-serif');
    put(L('कुण्डली कक्ष · ज्योतिष दर्शन', 'Kundali Kaksha · Jyotisha Darshan', 'कुंडली कक्ष · ज्योतिष दर्शन'), 990, 30, '#FFF3D6');
    c.setAttribute('aria-label', [who, L('लग्न ', 'Lagna ', 'लग्न ') + f.lagna, L('नक्षत्र ', 'Nakṣatra ', 'नक्षत्र ') + f.nak, f.line].filter(Boolean).join(' · '));
    c.dataset.ready = '1';
  }
}
