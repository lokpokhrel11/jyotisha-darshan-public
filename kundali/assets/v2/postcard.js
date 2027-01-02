// SPDX-License-Identifier: AGPL-3.0-or-later
// शुभकामना कार्ड: postcards for family occasions, each with a classical Sanskrit verse (source cited),
// its meaning and a message in Nepali, Hindi or English. The card is drawn on a canvas in the browser;
// the sample mark is removed with a CA$5 unlock code (JC- orders), after which it downloads as a PNG.
import {CHECKOUT, payFrom, dollarPrice} from './checkout.js';
import {nepalBank} from './nepal-qr.js';
import {L, lang as pageLang} from './i18n.js';

const OCC = {
  vratabandha: {
    title: {ne: 'व्रतबन्धको शुभकामना', hi: 'यज्ञोपवीत संस्कार की शुभकामनाएँ', en: 'Blessings on the Vratabandha'},
    verse: ['यज्ञोपवीतं परमं पवित्रं प्रजापतेर्यत्सहजं पुरस्तात् ।', 'आयुष्यमग्र्यं प्रतिमुञ्च शुभ्रं यज्ञोपवीतं बलमस्तु तेजः ॥'],
    cite: {ne: 'यज्ञोपवीत धारण मन्त्र', hi: 'यज्ञोपवीत धारण मंत्र', en: 'Yajñopavīta-dhāraṇa mantra'},
    meaning: {ne: 'परम पवित्र यज्ञोपवीतले आयु, बल र तेज देओस्।', hi: 'परम पवित्र यज्ञोपवीत आयु, बल और तेज प्रदान करे।', en: 'May the sacred thread, purest of all, bring long life, strength and radiance.'},
    msg: {ne: 'व्रतबन्धको यो पावन अवसरमा विद्या, संस्कार र उज्ज्वल भविष्यको हार्दिक शुभकामना।', hi: 'यज्ञोपवीत संस्कार के इस पावन अवसर पर विद्या, संस्कार और उज्ज्वल भविष्य की हार्दिक शुभकामनाएँ।', en: 'On this sacred day of your vratabandha, wishing you learning, good values and a bright future.'}},
  vivaha: {
    title: {ne: 'शुभ विवाह', hi: 'शुभ विवाह', en: 'Blessings on your Wedding'},
    verse: ['समञ्जन्तु विश्वे देवाः समापो हृदयानि नौ ।', 'सं मातरिश्वा सं धाता समु देष्ट्री दधातु नौ ॥'],
    cite: {ne: 'ऋग्वेद १०.८५.४७', hi: 'ऋग्वेद 10.85.47', en: 'Ṛgveda 10.85.47'},
    meaning: {ne: 'सबै देवताले हाम्रा हृदयलाई एक बनाऊन्; जलझैँ मिलेर रहन सकियोस्।', hi: 'सभी देवता हमारे हृदयों को एक करें; जल की भाँति हम एक हों।', en: 'May all the gods unite our hearts; may we be one as waters blend.'},
    msg: {ne: 'नवदम्पतीलाई सुखी, समृद्ध र प्रेमपूर्ण वैवाहिक जीवनको हार्दिक शुभकामना।', hi: 'नवदंपती को सुखी, समृद्ध और प्रेमपूर्ण वैवाहिक जीवन की हार्दिक शुभकामनाएँ।', en: 'Wishing the newly married couple a happy, prosperous and loving life together.'}},
  nwaran: {
    title: {ne: 'न्वारनको शुभकामना', hi: 'नामकरण संस्कार की शुभकामनाएँ', en: 'Blessings on the Naming Day'},
    verse: ['पश्येम शरदः शतं जीवेम शरदः शतम् ।', 'शृणुयाम शरदः शतं प्रब्रवाम शरदः शतम् ॥'],
    cite: {ne: 'शुक्ल यजुर्वेद ३६.२४', hi: 'शुक्ल यजुर्वेद 36.24', en: 'Śukla Yajurveda 36.24'},
    meaning: {ne: 'सय शरद् देख्न, सय शरद् बाँच्न, सुन्न र बोल्न सकियोस्।', hi: 'सौ शरद देखें, सौ शरद जिएँ, सौ शरद सुनें और बोलें।', en: 'May we see a hundred autumns, live a hundred autumns, and hear and speak for a hundred autumns.'},
    msg: {ne: 'नवजात शिशुको न्वारनमा दीर्घायु, सुस्वास्थ्य र उज्ज्वल भविष्यको शुभाशीर्वाद।', hi: 'नवजात शिशु के नामकरण पर दीर्घायु, अच्छे स्वास्थ्य और उज्ज्वल भविष्य का शुभाशीर्वाद।', en: 'Blessings to the little one on the naming day: a long life, good health and a bright future.'}},
  pasni: {
    title: {ne: 'पास्नीको शुभकामना', hi: 'अन्नप्राशन की शुभकामनाएँ', en: 'Blessings on the Annaprāśana'},
    verse: ['अन्नपतेऽन्नस्य नो देह्यनमीवस्य शुष्मिणः ।', 'प्र प्र दातारं तारिष ऊर्जं नो धेहि द्विपदे चतुष्पदे ॥'],
    cite: {ne: 'शुक्ल यजुर्वेद ११.८३', hi: 'शुक्ल यजुर्वेद 11.83', en: 'Śukla Yajurveda 11.83'},
    meaning: {ne: 'हे अन्नपति, हामीलाई रोगरहित र बल दिने अन्न देऊ।', hi: 'हे अन्नपति, हमें रोगरहित और बलदायक अन्न दो।', en: 'O lord of food, give us food that is wholesome and strengthening.'},
    msg: {ne: 'पास्नीको यो शुभ दिनमा नानीलाई स्वस्थ, सुखी र सधैँ हाँसिरहने जीवनको शुभाशीर्वाद।', hi: 'अन्नप्राशन के इस शुभ दिन पर शिशु को स्वस्थ, सुखी और सदा मुस्कुराते जीवन का आशीर्वाद।', en: 'On this happy day of the first rice feeding, blessings for a healthy, joyful and smiling life.'}},
  janmadin: {
    title: {ne: 'जन्मदिनको शुभकामना', hi: 'जन्मदिन की शुभकामनाएँ', en: 'Happy Birthday'},
    verse: ['शतं जीव शरदो वर्धमानः', 'शतं हेमन्ताञ्छतमु वसन्तान् ।'],
    cite: {ne: 'ऋग्वेद १०.१६१.४', hi: 'ऋग्वेद 10.161.4', en: 'Ṛgveda 10.161.4'},
    meaning: {ne: 'बढ्दै सय शरद्, सय हेमन्त र सय वसन्त बाँच।', hi: 'बढ़ते हुए सौ शरद, सौ हेमंत और सौ वसंत जियो।', en: 'Live, ever growing, a hundred autumns, a hundred winters, a hundred springs.'},
    msg: {ne: 'जन्मदिनको हार्दिक शुभकामना! सुस्वास्थ्य, सफलता र खुसीले भरिएको वर्ष होस्।', hi: 'जन्मदिन की हार्दिक शुभकामनाएँ! स्वास्थ्य, सफलता और खुशियों से भरा वर्ष हो।', en: 'Warm wishes on your birthday! May the year ahead be full of health, success and joy.'}},
  griha: {
    title: {ne: 'गृहप्रवेशको शुभकामना', hi: 'गृहप्रवेश की शुभकामनाएँ', en: 'Blessings on your New Home'},
    verse: ['वास्तोष्पते प्रति जानीह्यस्मान्त्स्वावेशो अनमीवो भवा नः ।', 'यत्त्वेमहे प्रति तन्नो जुषस्व शं नो भव द्विपदे शं चतुष्पदे ॥'],
    cite: {ne: 'ऋग्वेद ७.५४.१', hi: 'ऋग्वेद 7.54.1', en: 'Ṛgveda 7.54.1'},
    meaning: {ne: 'हे वास्तुपति, हाम्रो घर सुखद र रोगमुक्त होस्, यहाँ बस्ने सबैका लागि कल्याणकारी होस्।', hi: 'हे वास्तुपति, हमारा घर सुखद और रोगमुक्त हो, यहाँ रहने सबके लिए कल्याणकारी हो।', en: 'O lord of the dwelling, make our home welcoming and free of illness, a blessing to all who live in it.'},
    msg: {ne: 'नयाँ घरमा सुख, शान्ति र समृद्धि सधैँ बसोस्। गृहप्रवेशको हार्दिक शुभकामना।', hi: 'नए घर में सुख, शांति और समृद्धि सदा बनी रहे। गृहप्रवेश की हार्दिक शुभकामनाएँ।', en: 'May happiness, peace and prosperity always live in your new home.'}},
  dashain: {
    title: {ne: 'विजयादशमीको शुभकामना', hi: 'विजयादशमी की शुभकामनाएँ', en: 'Vijayā Daśamī Greetings'},
    verse: ['या देवी सर्वभूतेषु शक्तिरूपेण संस्थिता ।', 'नमस्तस्यै नमस्तस्यै नमस्तस्यै नमो नमः ॥'],
    cite: {ne: 'दुर्गा सप्तशती ५', hi: 'दुर्गा सप्तशती 5', en: 'Devī Māhātmya 5'},
    meaning: {ne: 'सबै प्राणीमा शक्तिका रूपमा रहनुहुने देवीलाई बारम्बार नमस्कार।', hi: 'सभी प्राणियों में शक्ति रूप में स्थित देवी को बारंबार नमस्कार।', en: 'Salutations again and again to the Goddess who dwells in all beings as power.'},
    msg: {ne: 'बडादशैँ तथा विजयादशमीको पावन अवसरमा सुख, शान्ति, सुस्वास्थ्य र समृद्धिको हार्दिक मङ्गलमय शुभकामना।', hi: 'विजयादशमी के पावन अवसर पर सुख, शांति, स्वास्थ्य और समृद्धि की हार्दिक मंगलकामनाएँ।', en: 'On this holy Vijayā Daśamī, warm wishes for happiness, peace, good health and prosperity.'}},
  tihar: {
    title: {ne: 'शुभ दीपावली', hi: 'शुभ दीपावली', en: 'Happy Dīpāvalī'},
    verse: ['शुभं करोति कल्याणमारोग्यं धनसम्पदा ।', 'शत्रुबुद्धिविनाशाय दीपज्योतिर्नमोऽस्तु ते ॥'],
    cite: {ne: 'दीपज्योति स्तुति', hi: 'दीपज्योति स्तुति', en: 'Dīpa-jyoti prayer'},
    meaning: {ne: 'शुभ, कल्याण, आरोग्य र सम्पत्ति दिने दीपज्योतिलाई नमस्कार।', hi: 'शुभ, कल्याण, आरोग्य और धन-संपदा देने वाली दीपज्योति को नमस्कार।', en: 'Salutations to the lamp\'s light, which brings auspiciousness, wellbeing, health and wealth.'},
    msg: {ne: 'दीपावली तथा तिहारको उज्यालोले तपाईंको जीवनमा सुख र समृद्धि ल्याओस्।', hi: 'दीपावली का प्रकाश आपके जीवन में सुख और समृद्धि लाए।', en: 'May the light of Dīpāvalī bring happiness and prosperity to your life.'}}
};
const WORDS = {
  dear: {ne: 'प्रिय', hi: 'प्रिय', en: 'Dear'},
  from: {ne: 'शुभेच्छुक', hi: 'शुभेच्छु', en: 'With love'},
  invocation: '॥ श्रीगणेशाय नमः ॥'
};
const W = 1800, H = 1200;
const KALASH = new URL('./patrika-kalash.png', import.meta.url).href;

// Same order-number and code scheme as the PDFs, with its own tag.
const SECRET = 'fd91c39f9a18c37498c8d0693cc2542c';
const ALPHA = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
async function sha(text) { return new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text))); }
function b32(bytes, n) { let out = '', bits = 0, value = 0; for (const b of bytes) { value = (value << 8) | b; bits += 8; while (bits >= 5 && out.length < n) { out += ALPHA[(value >>> (bits - 5)) & 31]; bits -= 5; } } return out; }
const norm = t => String(t || '').normalize('NFC').trim().replace(/\s+/g, ' ').toLowerCase();
export async function cardOrder(occ, to, from) { return 'JC-' + b32(await sha(['jd-card-order-v1', occ, norm(to), norm(from)].join('|')), 6); }
export async function cardCode(order) { const c = b32(await sha('jd-card-v1|' + order + '|' + SECRET), 8); return c.slice(0, 4) + '-' + c.slice(4); }

export function initPostcards(E) {
  const {byId, region, PAYPAL, EMAIL, BANK_DETAILS} = E;
  const root = byId('cards');
  if (!root) return;
  const f = byId('cardForm'), canvas = byId('cardCanvas'), ctx = canvas.getContext('2d');
  const KEY = 'kundali-cards-unlocked';
  const unlocked = () => { try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (_) { return {}; } };
  let edited = false, order = '', ok = false;
  const imgs = {};
  const load = src => imgs[src] || (imgs[src] = new Promise(res => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = src; }));

  // Card language starts as the page language; the message follows the occasion until the user edits it.
  f.elements.cardLang.value = ['ne', 'hi', 'en'].includes(pageLang) ? pageLang : 'ne';
  const defaults = () => { const o = OCC[f.elements.occasion.value], l = f.elements.cardLang.value; if (!edited) f.elements.message.value = o.msg[l]; };
  f.elements.message.addEventListener('input', () => { edited = true; });
  f.addEventListener('input', e => { if (e.target.name === 'occasion' || e.target.name === 'cardLang') defaults(); schedule(); });
  f.addEventListener('change', schedule);
  defaults();

  function wrap(text, maxW, font) {
    ctx.font = font;
    const words = text.split(/\s+/), lines = []; let line = '';
    for (const w of words) { const t = line ? line + ' ' + w : w; if (ctx.measureText(t).width > maxW && line) { lines.push(line); line = w; } else line = t; }
    if (line) lines.push(line);
    return lines;
  }
  function band(x, y, w, h) {
    ctx.fillStyle = '#7A1F1F'; ctx.fillRect(x, y, w, h);
    ctx.fillStyle = '#E7C67E';
    const step = 22; const horizontal = w > h;
    for (let i = step / 2; i < (horizontal ? w : h); i += step) { ctx.beginPath(); ctx.arc(horizontal ? x + i : x + w / 2, horizontal ? y + h / 2 : y + i, 3, 0, Math.PI * 2); ctx.fill(); }
  }
  let timer = 0;
  function schedule() { clearTimeout(timer); timer = setTimeout(draw, 120); }

  // The card is drawn only while its panel is open, so its fonts and pictures do not slow the start of the app.
  const panel = canvas.closest('[data-tab-panel]');
  if (panel) new MutationObserver(() => { if (!panel.hidden) draw(); }).observe(panel, {attributes: true, attributeFilter: ['hidden']});
  async function draw() {
    if (panel?.hidden) return;
    const occ = f.elements.occasion.value, l = f.elements.cardLang.value, o = OCC[occ];
    const to = f.elements.to.value.trim(), from = f.elements.from.value.trim(), msg = f.elements.message.value.trim();
    const deva = l !== 'en', body = deva ? '"Tiro Devanagari Sanskrit", serif' : '"EB Garamond", "Tiro Devanagari Sanskrit", serif';
    await Promise.all(['46px "Tiro Devanagari Sanskrit"', '60px "PJ Signature"', '40px "EB Garamond"'].map(x => document.fonts.load(x).catch(() => {})));
    const kalash = await load(KALASH);
    // paper, border bands and inner gold rule
    ctx.fillStyle = '#F4E7C8'; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = 'rgba(140,100,40,.08)';
    for (let y = 12; y < H; y += 26) for (let x = (y / 26) % 2 ? 6 : 19; x < W; x += 26) { ctx.beginPath(); ctx.arc(x, y, 1.6, 0, 7); ctx.fill(); }
    band(0, 0, W, 34); band(0, H - 34, W, 34); band(0, 0, 34, H); band(W - 34, 0, 34, H);
    ctx.strokeStyle = '#B8862F'; ctx.lineWidth = 3; ctx.strokeRect(58, 58, W - 116, H - 116);
    ctx.lineWidth = 1.2; ctx.strokeRect(70, 70, W - 140, H - 140);
    if (kalash) { const kw = 150, kh = kalash.height * kw / kalash.width; ctx.drawImage(kalash, 100, 96, kw, kh); ctx.save(); ctx.translate(W - 100, 96); ctx.scale(-1, 1); ctx.drawImage(kalash, 0, 0, kw, kh); ctx.restore(); }
    ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
    let y = 150;
    ctx.fillStyle = '#7A1F1F'; ctx.font = '40px "Tiro Devanagari Sanskrit"'; ctx.fillText(WORDS.invocation, W / 2, y);
    y += 100; ctx.font = (deva ? '' : '600 ') + '84px ' + body; ctx.fillText(o.title[l], W / 2, y);
    // gold rule
    y += 40; ctx.strokeStyle = '#B8862F'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(W / 2 - 260, y); ctx.lineTo(W / 2 + 260, y); ctx.stroke();
    ctx.fillStyle = '#B8862F'; ctx.beginPath(); ctx.arc(W / 2, y, 7, 0, 7); ctx.fill();
    // verse, source, meaning, greeting and message: measured first, then centred in the space below the title
    const vf = '50px "Tiro Devanagari Sanskrit"', cf = (deva ? '30px ' : 'italic 32px ') + body, mf = (deva ? '' : 'italic ') + '35px ' + body;
    const gf = '62px "PJ Signature"', tf = (deva ? '42px ' : '44px ') + body;
    const vLines = o.verse.flatMap(line => wrap(line, W - 340, vf));
    const mLines = wrap(o.meaning[l], W - 420, mf);
    const tLines = wrap(msg, W - 340, tf).slice(0, 4);
    const blockH = vLines.length * 70 + 50 + mLines.length * 50 + 40 + 72 + tLines.length * 60;
    const top = y + 30, bottom = H - 250;
    y = top + Math.max(0, (bottom - top - blockH) / 2) + 44;
    ctx.fillStyle = '#2B1D12'; ctx.font = vf;
    for (const part of vLines) { ctx.fillText(part, W / 2, y); y += 70; }
    ctx.fillStyle = '#7E5612'; ctx.font = cf; ctx.fillText('(' + o.cite[l] + ')', W / 2, y - 12); y += 50;
    ctx.fillStyle = '#5A4632'; ctx.font = mf;
    for (const part of mLines) { ctx.fillText(part, W / 2, y); y += 50; }
    y += 40; ctx.textAlign = 'left'; const left = 170;
    ctx.fillStyle = '#1E2A6E'; ctx.font = gf; ctx.fillText(WORDS.dear[l] + ' ' + (to || '…') + ',', left, y); y += 72;
    ctx.fillStyle = '#2B1D12'; ctx.font = tf;
    for (const part of tLines) { ctx.fillText(part, left, y); y += 60; }
    ctx.textAlign = 'right'; y = Math.max(y + 6, H - 196);
    ctx.fillStyle = '#5A4632'; ctx.font = '32px ' + body; ctx.fillText(WORDS.from[l] + ',', W - 170, y);
    ctx.fillStyle = '#1E2A6E'; ctx.font = '58px "PJ Signature"'; ctx.fillText(from || '…', W - 170, y + 64);
    ctx.textAlign = 'center'; ctx.fillStyle = 'rgba(90,70,50,.7)'; ctx.font = '22px "Tiro Devanagari Sanskrit"'; ctx.fillText(L('कुण्डली कक्ष · ज्योतिष दर्शन', 'Kundali Kaksha · Jyotisha Darshan', 'कुंडली कक्ष · ज्योतिष दर्शन'), W / 2, H - 84);
    // sample mark until the card is unlocked
    order = await cardOrder(occ, to, from);
    const saved = unlocked()[order]; ok = !!saved && saved === await cardCode(order) && !!to && !!from;
    if (!ok) {
      ctx.save(); ctx.translate(W / 2, H / 2); ctx.rotate(-0.42); ctx.fillStyle = 'rgba(122,31,31,.16)'; ctx.font = '120px "Tiro Devanagari Sanskrit"'; ctx.textAlign = 'center';
      for (let i = -2; i <= 2; i++) ctx.fillText(L('नमुना · SAMPLE', 'SAMPLE · नमुना', 'नमूना · SAMPLE'), 0, i * 260);
      ctx.restore();
    }
    updateBuy();
  }

  const dollars = (r, cad) => { const t = dollarPrice(r, cad); return L(t.replace(/\d/g, d => '०१२३४५६७८९'[d]), t, t); };
  const priceText = r => r === 'np' ? L('रु २००', 'NPR 200', 'नेपाली रु 200') : r === 'in' ? L('भा.रु. १५०', 'INR 150', '₹150') : dollars(r, 5);
  function updateBuy() {
    const box = byId('cardBuy'), r = region();
    const to = f.elements.to.value.trim(), from = f.elements.from.value.trim();
    byId('cardOrderNo').textContent = order;
    byId('cardPrice').textContent = priceText(r);
    byId('cardNeedNames').hidden = !!(to && from);
    box.classList.toggle('is-ok', ok);
    byId('cardPay').hidden = ok || !(to && from);
    byId('cardDone').hidden = !ok;
    const pay = byId('cardPayHow'); pay.replaceChildren();
    const p = (t) => { const e = document.createElement('p'); e.textContent = t; pay.append(e); return e; };
    const bank = t => { const pre = document.createElement('pre'); pre.className = 'card-bank'; pre.textContent = t; pay.append(pre); };
    if (r === 'np') { p(L('नेपालबाट: यो खातामा रु २०० तिरेर रसिदको फोटो र अर्डर नम्बर इमेल गर्नुहोस्।', 'From Nepal: pay NPR 200 to this account and email a photo of the receipt with the order number.', 'नेपाल से: इस खाते में नेपाली रु 200 जमा करके रसीद की फ़ोटो और ऑर्डर नंबर ईमेल करें।')); pay.append(nepalBank(BANK_DETAILS)); }
    else {
      const interac = payFrom(r) === 'ca' && CHECKOUT.interac;
      if (interac) { p(L('क्यानाडाबाट Interac e-Transfer: यो इमेलमा CA$५ पठाउनुहोस्। सन्देशमा अर्डर नम्बर र कोड पठाउने इमेल मात्र लेख्नुहोस्।', 'From Canada, Interac e-Transfer: send CA$5 to this email. In the message, write only the order number and the email where you want the code.', 'कनाडा से Interac e-Transfer: इस ईमेल पर CA$5 भेजें। संदेश में केवल ऑर्डर नंबर और वह ईमेल लिखें जिस पर कोड चाहिए।')); bank(interac); p(L('वा PayPal बाट:', 'Or with PayPal:', 'या PayPal से:')); }
      const a = document.createElement('a'); a.className = 'feature-btn'; a.href = PAYPAL; a.target = '_blank'; a.rel = 'noopener'; a.textContent = L('PayPal बाट तिर्नुहोस्', 'Pay with PayPal', 'PayPal से भुगतान करें'); pay.append(a);
      p(r === 'in' ? L('भारतबाट: करिब CA$३ पठाउनुहोस् र "Add a note" मा अर्डर नम्बर लेख्नुहोस्।', 'From India: send about CA$3 and write the order number in "Add a note".', 'भारत से: लगभग CA$3 भेजें और "Add a note" में ऑर्डर नंबर लिखें।') : L(dollars(r, 5) + ' पठाउनुहोस् र "Add a note" मा अर्डर नम्बर लेख्नुहोस्।', 'Send ' + dollars(r, 5) + ' and write the order number in "Add a note".', dollars(r, 5) + ' भेजें और "Add a note" में ऑर्डर नंबर लिखें।'));
    }
    const mail = byId('cardMail'); mail.href = 'mailto:' + EMAIL + '?subject=' + encodeURIComponent(L('शुभकामना कार्ड अर्डर ', 'Greeting card order ', 'शुभकामना कार्ड ऑर्डर ') + order);
  }
  byId('cardUnlock').addEventListener('submit', async e => {
    e.preventDefault();
    const typed = e.target.elements.code.value.toUpperCase().replace(/[^A-Z0-9]/g, ''), want = await cardCode(order);
    if (typed === want.replace('-', '')) { const u = unlocked(); u[order] = want; try { localStorage.setItem(KEY, JSON.stringify(u)); } catch (_) {} byId('cardMsg').textContent = ''; draw(); }
    else byId('cardMsg').textContent = L('कोड मिलेन। अर्डर नम्बर र नाम एउटै छन् कि हेर्नुहोस्।', 'The code does not match. Check that the order number and names are the same.', 'कोड मेल नहीं खाया। देखें कि ऑर्डर नंबर और नाम वही हैं।');
  });
  const fileName = () => 'shubhakamana-' + f.elements.occasion.value + '.png';
  byId('cardDownload').addEventListener('click', () => { if (!ok) return; canvas.toBlob(b => { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = fileName(); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }, 'image/png'); });
  const share = byId('cardShare');
  share.hidden = !navigator.canShare;
  share.addEventListener('click', () => { if (!ok) return; canvas.toBlob(async b => { const file = new File([b], fileName(), {type: 'image/png'}); try { if (navigator.canShare?.({files: [file]})) await navigator.share({files: [file]}); } catch (_) {} }, 'image/png'); });
  window.addEventListener('regionchange', updateBuy);
  window.addEventListener('langchange', () => setTimeout(draw, 0));
  draw();
}
