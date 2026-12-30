// SPDX-License-Identifier: AGPL-3.0-or-later
// चिना जाँच: optional reading of a चिना photo with Claude (Anthropic API), using the user's own key.
// Nothing is sent anywhere unless the user presses the read button.
import {L} from './i18n.js';
// Older versions could save the key in localStorage under this name; it is now removed on load and never written.
const LEGACY_KEY = 'jyotisha-kundali-anthropic-key';
const MODEL = 'claude-sonnet-5-5';

const PROMPT = `You are reading a photo of a Nepali Jyotiṣa birth chart record (चिना), a student's worksheet, or a page of a पञ्चाङ्ग.
Extract ONLY values that are clearly written. Never guess or calculate a value that is not written. Devanagari digits ०-९ equal 0-9.
Return ONLY a JSON object, no other text, with any of these keys (leave a key out if the value is not written or not legible):
"bs_date": Bikram Sambat birth date as "YYYY-MM-DD" (e.g. "2045-08-15"),
"utc_offset": UTC offset used, as "+05:30" or "+05:45", only if written,
"sunrise": local sunrise as "HH:MM:SS" (24-hour),
"ishtakala": इष्टकाल as "घडी/पला/विपला" in Western digits, e.g. "1/13/15",
"lagna_sign": लग्न rāśi as a number 1-12 (1 मेष, 2 वृष, 3 मिथुन, 4 कर्कट, 5 सिंह, 6 कन्या, 7 तुला, 8 वृश्चिक, 9 धनु, 10 मकर, 11 कुम्भ, 12 मीन),
"lagna_deg": degrees and minutes of the लग्न within its sign as "अंश/कला", e.g. "18/19",
"navamsa_sign": नवांश लग्न as a number 1-12,
"moon": चन्द्र स्पष्ट as "completed signs/degrees/minutes", e.g. "0/16/29" (राशि counted from 0 = मेष),
"nakshatra": birth nakṣatra as a number 1-27 (1 अश्विनी ... 27 रेवती),
"pada": पाउ / चरण as a number 1-4,
"bhayat": भयात as "घडी/पला" or "घडी/पला/विपला",
"bhabhoga": भभोग as "घडी/पला" or "घडी/पला/विपला",
"dasha_lord": the first महादशा lord as one of: "केतु","शुक्र","सूर्य","चन्द्र","मङ्गल","राहु","बृहस्पति","शनि","बुध",
"dasha_balance": balance of the first महादशा at birth as "years/months/days", e.g. "15/2/26",
"unclear": a short note listing anything that was hard to read.`;

export function initPhoto(E) {
  const {byId} = E;
  const file = byId('cPhoto'), preview = byId('cPhotoPreview'), read = byId('cPhotoRead'), msg = byId('cPhotoMsg');
  const keyInput = byId('cApiKey'), consent = byId('cConsent'), form = byId('checkForm');
  // The key lives only in this input while the page is open: never in storage, the case record, exports or logs.
  try { localStorage.removeItem(LEGACY_KEY); sessionStorage.removeItem(LEGACY_KEY); } catch (_) {}
  if (!file) return;   // switched off by tools/photo_mode.py
  keyInput.value = '';
  addEventListener('pagehide', () => { keyInput.value = ''; });
  let framed = true;
  try { framed = window.self !== window.parent; } catch (_) {}
  const jump = byId('cPhotoJump');
  jump?.addEventListener('click', () => { const first = form.querySelector('.from-photo'); if (first) { first.scrollIntoView({block: 'center'}); first.focus({preventScroll: true}); } });
  let image = null; // {data, media}
  if (framed) {
    keyInput.disabled = true; consent.disabled = true; read.disabled = true;
    msg.textContent = L('यो एप अर्को पानाभित्र खुलेको छ। सुरक्षाका लागि यहाँ API key राख्न मिल्दैन; एपलाई आफ्नै ट्याबमा खोल्नुहोस्।', 'This app is open inside another page. For safety, an API key cannot be entered here; open the app in its own tab.', 'यह ऐप किसी दूसरे पेज के भीतर खुला है। सुरक्षा के लिए यहाँ API key नहीं डाली जा सकती; ऐप को अलग टैब में खोलें।');
  }
  const sync = () => { read.disabled = framed || !(image && keyInput.value.trim() && consent.checked); };
  keyInput.addEventListener('input', sync);
  consent.addEventListener('change', sync);

  file.addEventListener('change', async () => {
    if (framed) return;
    msg.textContent = ''; image = null; preview.hidden = true; consent.checked = false; if (jump) jump.hidden = true;
    const f = file.files[0]; if (!f) { sync(); return; }
    try {
      const bitmap = await createImageBitmap(f);
      const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(bitmap.width * scale); canvas.height = Math.round(bitmap.height * scale);
      canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      const url = canvas.toDataURL('image/jpeg', 0.88);
      image = {data: url.split(',')[1], media: 'image/jpeg'};
      preview.src = url; preview.hidden = false;
      msg.textContent = keyInput.value.trim() ? L('फोटो तयार। “फोटोबाट मान पढ्नुहोस्” थिच्नुहोस्।', 'Photo ready. Press “Read values from the photo”.', 'फ़ोटो तैयार। “फ़ोटो से मान पढ़ें” दबाएँ।') : L('फोटो तयार। पढ्नका लागि तल Claude API key राख्नुहोस्।', 'Photo ready. Enter a Claude API key below to read it.', 'फ़ोटो तैयार। पढ़ने के लिए नीचे Claude API key डालें।');
    } catch (_) { msg.textContent = L('फोटो खोल्न सकिएन। JPG वा PNG फोटो छान्नुहोस्।', 'Could not open the photo. Choose a JPG or PNG.', 'फ़ोटो नहीं खुली। JPG या PNG फ़ोटो चुनें।'); }
    sync();
  });

  read.addEventListener('click', async () => {
    if (!image || framed || !consent.checked) return;
    const key = keyInput.value.trim();
    read.disabled = true; msg.textContent = L('फोटो पढ्दै… (Claude मा पठाइयो)', 'Reading the photo… (sent to Claude)', 'फ़ोटो पढ़ रहे हैं… (Claude को भेजी गई)');
    try {
      const response = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {'content-type': 'application/json', 'x-api-key': key, 'anthropic-version': '2023-06-01', 'anthropic-dangerous-direct-browser-access': 'true'},
        body: JSON.stringify({model: MODEL, max_tokens: 800, messages: [{role: 'user', content: [
          {type: 'image', source: {type: 'base64', media_type: image.media, data: image.data}},
          {type: 'text', text: PROMPT}]}]})
      });
      const body = await response.json().catch(() => null);
      if (!response.ok) throw Error(response.status === 401 ? L('API key मिलेन। key जाँच्नुहोस्।', 'The API key was not accepted. Check the key.', 'API key स्वीकार नहीं हुई। key जाँचें।') : L('Claude बाट जवाफ आएन', 'No answer from Claude', 'Claude से उत्तर नहीं आया') + ' (' + response.status + (body?.error?.message ? ': ' + body.error.message : '') + ')');
      const text = (body.content || []).filter(c => c.type === 'text').map(c => c.text).join('');
      const json = JSON.parse(text.slice(text.indexOf('{'), text.lastIndexOf('}') + 1));
      const filled = fill(json);
      if (jump) jump.hidden = !filled.length;
      msg.textContent = (filled.length ? L('फोटोबाट ' + E.nep(filled.length) + ' वटा मान भरियो (पहेँलो किनारा)। हरेक मान चिनासँग रुजु गरेर मात्र जाँच गर्नुहोस्।', filled.length + ' values filled in from the photo (yellow outline). Compare each one with the chart before running the check.', 'फ़ोटो से ' + filled.length + ' मान भरे गए (पीली किनारी)। जाँच से पहले हर मान कुंडली से मिलाएँ।') : L('फोटोबाट पढ्न मिल्ने मान भेटिएन।', 'No readable values were found in the photo.', 'फ़ोटो में पढ़ने योग्य मान नहीं मिले।')) + (json.unclear ? L(' अस्पष्ट: ', ' Unclear: ', ' अस्पष्ट: ') + String(json.unclear).slice(0, 200) : '');
    } catch (e) {
      msg.textContent = e instanceof SyntaxError ? L('फोटोको जवाफ बुझ्न सकिएन। फेरि प्रयास गर्नुहोस् वा मान आफैँ भर्नुहोस्।', 'Could not understand the reply. Try again or fill in the values yourself.', 'उत्तर समझ नहीं आया। फिर प्रयास करें या मान स्वयं भरें।') : (e instanceof TypeError ? L('फोटो पढ्न सकिएन। इन्टरनेट जडान जाँच्नुहोस्।', 'Could not read the photo. Check the internet connection.', 'फ़ोटो नहीं पढ़ी जा सकी। इंटरनेट कनेक्शन जाँचें।') : e.message);
    } finally { sync(); }
  });

  // Put each extracted value in its field only if it passes the same checks as typed input.
  function fill(j) {
    const filled = [];
    for (const el of form.querySelectorAll('.from-photo')) el.classList.remove('from-photo');
    const put = (name, value, ok) => {
      if (value === undefined || value === null || value === '') return;
      const v = String(value).trim();
      if (!ok(v)) return;
      const el = form.elements[name]; el.value = v; el.classList.add('from-photo'); filled.push(name);
    };
    const is = re => v => re.test(E.ascii(v));
    const num = (lo, hi) => v => Number.isInteger(+v) && +v >= lo && +v <= hi;
    put('cBs', j.bs_date, is(/^\d{4}-\d{1,2}-\d{1,2}$/));
    put('cOffset', j.utc_offset, is(/^[+-]\d\d:\d\d$/));
    put('cRise', j.sunrise, is(/^\d\d:\d\d(:\d\d)?$/));
    put('cIshta', j.ishtakala, is(/^\d{1,2}\/\d{1,2}(\/\d{1,2}(\.\d)?)?$/));
    if (num(1, 12)(j.lagna_sign)) put('cLagnaSign', +j.lagna_sign - 1, () => true);
    put('cLagnaDeg', j.lagna_deg, is(/^\d{1,2}\/\d{1,2}$/));
    if (num(1, 12)(j.navamsa_sign)) put('cNavamsa', +j.navamsa_sign - 1, () => true);
    put('cMoon', j.moon, is(/^\d{1,2}\/\d{1,2}\/\d{1,2}$/));
    if (num(1, 27)(j.nakshatra)) put('cNak', +j.nakshatra - 1, () => true);
    if (num(1, 4)(j.pada)) put('cPada', +j.pada - 1, () => true);
    put('cBhayat', j.bhayat, is(/^\d{1,2}\/\d{1,2}(\/\d{1,2}(\.\d)?)?$/));
    put('cBhabhoga', j.bhabhoga, is(/^\d{1,2}\/\d{1,2}(\/\d{1,2}(\.\d)?)?$/));
    const lords = E.dashaOrder.map(i => 'सूर्य चन्द्र मङ्गल बुध बृहस्पति शुक्र शनि राहु केतु'.split(' ')[i]);
    if (lords.includes(j.dasha_lord)) put('cDashaLord', lords.indexOf(j.dasha_lord), () => true);
    put('cBalance', j.dasha_balance, is(/^\d{1,3}\/\d{1,2}\/\d{1,2}$/));
    return filled;
  }
}
