// SPDX-License-Identifier: AGPL-3.0-or-later
// कुण्डलीको एक झलक: three short highlights under the charts, one open question, and the private consultation with its fees.
// Each one states the placement it rests on. General traditional associations only: no illness, death, loss or
// dated predictions, and nothing from the private consultation material. Everything is worked out on the device.
import {L, lang, names} from './i18n.js';
import {runningIndex} from './milan-calc.js';

const EXALTED = [0, 1, 9, 5, 3, 11, 6];   // sign of exaltation, Sun to Saturn
const NEAR = 1.25;                        // degrees of lagna in about five minutes of birth time
const DAY = 86400000;

const LAGNA = () => L([
  'मेष लग्नलाई परम्पराले आँटी, सीधा कुरा गर्ने र काम छिटो सुरु गर्ने स्वभावसँग जोड्छ। धैर्यले यसको बल अझ बढाउँछ।',
  'वृष लग्नलाई परम्पराले स्थिर, भरपर्दो र सुन्दरताको कदर गर्ने स्वभावसँग जोड्छ। हतार नगरी बलियो जग बसाल्नु यसको विशेषता हो।',
  'मिथुन लग्नलाई परम्पराले जिज्ञासु, बोलचालमा कुशल र छिटो सिक्ने स्वभावसँग जोड्छ। एउटै कुरामा टिक्दा यसको प्रतिभा खुल्छ।',
  'कर्कट लग्नलाई परम्पराले संवेदनशील, हेरचाह गर्ने र सम्झना गहिरो हुने स्वभावसँग जोड्छ। आफ्ना मान्छे यसको ठूलो बल हुन्।',
  'सिंह लग्नलाई परम्पराले उदार, आत्मसम्मानी र अगुवाइ गर्ने स्वभावसँग जोड्छ। अरूलाई पनि अघि बढाउँदा यसको नेतृत्व चम्किन्छ।',
  'कन्या लग्नलाई परम्पराले विचारशील, सूक्ष्म कुरा देख्ने र सुधार गर्न खोज्ने स्वभावसँग जोड्छ। आफूप्रति पनि नरम हुनु यसको पाठ हो।',
  'तुला लग्नलाई परम्पराले सन्तुलन खोज्ने, मिलनसार र न्यायप्रिय स्वभावसँग जोड्छ। समयमै निर्णय गर्दा यसको बल बढ्छ।',
  'वृश्चिक लग्नलाई परम्पराले गहिरो, दृढ र कुराको जरासम्म पुग्ने स्वभावसँग जोड्छ। विश्वास गर्न समय लाग्छ, तर गरेपछि पूरा गर्छ।',
  'धनु लग्नलाई परम्पराले आशावादी, ज्ञान खोज्ने र ठूलो लक्ष्य राख्ने स्वभावसँग जोड्छ। सानातिना विवरणमा ध्यान दिँदा लक्ष्य नजिक आउँछ।',
  'मकर लग्नलाई परम्पराले मेहनती, अनुशासित र जिम्मेवार स्वभावसँग जोड्छ। समयसँगै झन् बलियो हुँदै जानु यसको विशेषता हो।',
  'कुम्भ लग्नलाई परम्पराले स्वतन्त्र सोच भएको र समाजको भलाइ खोज्ने स्वभावसँग जोड्छ। फरक ढङ्गले सोच्नु नै यसको बल हो।',
  'मीन लग्नलाई परम्पराले दयालु, कल्पनाशील र अध्यात्मतिर झुक्ने स्वभावसँग जोड्छ। स्पष्ट सीमा राख्दा यसको करुणा बलियो हुन्छ।',
], [
  'Tradition links an Aries lagna with courage, plain speech and a quick start. Patience makes that drive go further.',
  'Tradition links a Taurus lagna with steadiness, reliability and a love of beauty. Its gift is building a firm base without hurry.',
  'Tradition links a Gemini lagna with curiosity, skill with words and quick learning. Staying with one thing lets the talent show.',
  'Tradition links a Cancer lagna with sensitivity, care for others and a long memory. Its own people are its great strength.',
  'Tradition links a Leo lagna with generosity, self-respect and a wish to lead. The leadership shines when it lifts others too.',
  'Tradition links a Virgo lagna with careful thought, an eye for detail and a wish to improve things. Its lesson is to be gentle with itself.',
  'Tradition links a Libra lagna with balance, friendliness and a sense of fairness. Deciding in good time adds to its strength.',
  'Tradition links a Scorpio lagna with depth, resolve and getting to the root of things. Trust comes slowly, and then fully.',
  'Tradition links a Sagittarius lagna with optimism, a search for knowledge and large aims. Care with small details brings them closer.',
  'Tradition links a Capricorn lagna with hard work, discipline and responsibility. It tends to grow stronger with time.',
  'Tradition links an Aquarius lagna with independent thought and concern for the common good. Thinking differently is its strength.',
  'Tradition links a Pisces lagna with kindness, imagination and a spiritual bent. Clear limits make its compassion stronger.',
], [
  'मेष लग्न को परंपरा साहस, सीधी बात और काम जल्दी शुरू करने वाले स्वभाव से जोड़ती है। धैर्य इसका बल और बढ़ाता है।',
  'वृषभ लग्न को परंपरा स्थिर, भरोसेमंद और सुंदरता की कद्र करने वाले स्वभाव से जोड़ती है। बिना जल्दबाज़ी मज़बूत नींव रखना इसकी विशेषता है।',
  'मिथुन लग्न को परंपरा जिज्ञासु, बातचीत में कुशल और जल्दी सीखने वाले स्वभाव से जोड़ती है। एक काम पर टिकने से इसकी प्रतिभा खुलती है।',
  'कर्क लग्न को परंपरा संवेदनशील, देखभाल करने वाले और गहरी स्मृति वाले स्वभाव से जोड़ती है। अपने लोग इसका बड़ा बल हैं।',
  'सिंह लग्न को परंपरा उदार, आत्मसम्मानी और नेतृत्व करने वाले स्वभाव से जोड़ती है। दूसरों को भी आगे बढ़ाने से इसका नेतृत्व चमकता है।',
  'कन्या लग्न को परंपरा विचारशील, बारीकियाँ देखने वाले और सुधार चाहने वाले स्वभाव से जोड़ती है। अपने प्रति भी नरम रहना इसका पाठ है।',
  'तुला लग्न को परंपरा संतुलन चाहने वाले, मिलनसार और न्यायप्रिय स्वभाव से जोड़ती है। समय पर निर्णय लेने से इसका बल बढ़ता है।',
  'वृश्चिक लग्न को परंपरा गहरे, दृढ़ और बात की जड़ तक पहुँचने वाले स्वभाव से जोड़ती है। विश्वास करने में समय लगता है, पर फिर पूरा होता है।',
  'धनु लग्न को परंपरा आशावादी, ज्ञान खोजने वाले और बड़े लक्ष्य रखने वाले स्वभाव से जोड़ती है। छोटी बातों पर ध्यान देने से लक्ष्य पास आता है।',
  'मकर लग्न को परंपरा मेहनती, अनुशासित और ज़िम्मेदार स्वभाव से जोड़ती है। समय के साथ और मज़बूत होना इसकी विशेषता है।',
  'कुंभ लग्न को परंपरा स्वतंत्र सोच और समाज की भलाई चाहने वाले स्वभाव से जोड़ती है। अलग ढंग से सोचना ही इसका बल है।',
  'मीन लग्न को परंपरा दयालु, कल्पनाशील और अध्यात्म की ओर झुके स्वभाव से जोड़ती है। स्पष्ट सीमाएँ इसकी करुणा को मज़बूत करती हैं।',
]);

// What each house stands for, in everyday words.
const HOUSE = () => L(
  ['आफ्नै पहल र व्यक्तित्व', 'परिवार, वाणी र बचत', 'साहस, सीप र सञ्चार', 'घर, आमा र मनको शान्ति', 'विद्या, सिर्जना र सन्तान', 'सेवा, अनुशासन र चुनौती जित्ने क्षमता', 'साझेदारी र मानिससँगको सम्बन्ध', 'गहिरो खोज र परिवर्तन', 'धर्म, गुरु र भाग्य', 'काम र सामाजिक पहिचान', 'लाभ, साथी र सञ्जाल', 'टाढाको ठाउँ, एकान्त र साधना'],
  ['personal initiative and character', 'family, speech and savings', 'courage, skill and communication', 'home, mother and peace of mind', 'learning, creativity and children', 'service, discipline and meeting challenges', 'partnership and dealing with people', 'deep study and change', 'dharma, teachers and good fortune', 'work and public standing', 'gains, friends and networks', 'distant places, solitude and spiritual practice'],
  ['अपनी पहल और व्यक्तित्व', 'परिवार, वाणी और बचत', 'साहस, कौशल और संवाद', 'घर, माता और मन की शांति', 'विद्या, सृजन और संतान', 'सेवा, अनुशासन और चुनौतियाँ जीतने की क्षमता', 'साझेदारी और लोगों से संबंध', 'गहरी खोज और परिवर्तन', 'धर्म, गुरु और भाग्य', 'काम और सामाजिक पहचान', 'लाभ, मित्र और संपर्क', 'दूर के स्थान, एकांत और साधना']);

export function initHighlights({byId, nep, unit, signSize, dashaOrder, getPatrika}) {
  const box = byId('jhalak');
  if (!box) return;
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
  window.addEventListener('chartinvalidated', () => { box.hidden = true; box.replaceChildren(); });
  window.addEventListener('chartready', () => { try { build(); } catch (e) { console.warn('highlights', e); box.hidden = true; box.replaceChildren(); } });

  function build() {
    box.replaceChildren(); box.hidden = true;
    const p = getPatrika();
    if (!p || p.record.mode !== 'auto') return;
    const {signs, planets} = names(), area = HOUSE();
    const age = (Date.now() - p.born.utc) / (365.25 * DAY), child = age < 18;
    const lordOf = h => { const i = p.houses[h - 1].lord; return {i, name: lang === 'en' && i < 2 ? 'the ' + planets[i] : planets[i], house: p.all[i].house, sign: p.all[i].sign}; };
    const strong = o => (o.i < 7 && EXALTED[o.i] === o.sign) || p.houses[o.house - 1].lord === o.i;
    const cap = t => t[0].toUpperCase() + t.slice(1);

    const items = [[L('स्वभाव', 'Character', 'स्वभाव'), LAGNA()[Math.floor(p.position[0] / signSize)]]];

    // Work for adults; learning for anyone under 18.
    const two = lordOf(child ? 5 : 10), to = area[two.house - 1];
    items.push([child ? L('विद्या र रुचि', 'Learning', 'विद्या और रुचि') : L('काम', 'Work', 'काम'),
      L(`${child ? 'पञ्चमेश' : 'दशमेश'} ${two.name} भाव ${nep(two.house)} मा छ। परम्पराले ${child ? 'सिकाइ' : 'काम'}लाई ${to}सँग जोडेर हेर्छ।`,
        `${cap(two.name)}, lord of the ${child ? 'fifth' : 'tenth'}, sits in house ${two.house}. Tradition reads ${child ? 'learning' : 'work'} together with ${to}.`,
        `${child ? 'पंचमेश' : 'दशमेश'} ${two.name} भाव ${two.house} में है। परंपरा ${child ? 'सीखने' : 'काम'} को ${to} से जोड़कर देखती है।`)
      + (strong(two) ? L(' यो स्थिति बलियो मानिन्छ।', ' This is held to be a strong placement.', ' यह स्थिति बली मानी जाती है।') : '')]);

    const list = p.periods?.dashaRows || [], now = Date.now(), at = age < 110 ? runningIndex(list, now) : -1;
    const next = at >= 0 ? list[at + 1] : null;
    if (at >= 0) {
      const d = list[at], house = p.all[dashaOrder[(Math.floor(p.step / 4) + at) % 9]].house;
      const ad = new Date(p.born.local(d.end)).getUTCFullYear(), bs = lang === 'ne' && /वि\.सं\. ([०-९]{4})/.exec(d.endText)?.[1];
      items.push([L('अहिलेको समय', 'Now', 'अभी का समय'),
        L(`${bs ? 'वि.सं. ' + bs : 'ई.सं. ' + nep(ad)} सम्म ${d.name}को महादशा छ। यो ${area[house - 1]}का विषय अगाडि आउने समय मानिन्छ।`,
          `The ${d.name} mahādaśā runs until ${ad}. It is held to bring forward ${area[house - 1]}.`,
          `${ad} तक ${d.name} की महादशा है। यह ${area[house - 1]} के विषय आगे आने का समय माना जाता है।`)]);
    }

    const head = el('h3', null, L('यो कुण्डलीको एक झलक', 'A glimpse of this chart', 'इस कुंडली की एक झलक'));
    head.id = 'jhalakTitle'; box.append(head);
    const ul = el('ul', 'jhalak-list');
    for (const [title, text] of items) { const li = el('li'); li.append(el('strong', null, title), el('p', null, text)); ul.append(li); }
    box.append(ul);

    // One open question about this chart: a change of mahādaśā within three years, else marriage, else studies.
    const seven = lordOf(7), soon = next && list[at].end - now < 3 * 365.25 * DAY;
    const more = el('div', 'jhalak-more');
    more.append(el('p', 'jhalak-ask', soon
      ? L(`यसपछि ${next.name}को महादशा आउँछ। त्यसले के बदल्छ?`, `The ${next.name} mahādaśā comes next. What will it change?`, `इसके बाद ${next.name} की महादशा आएगी। उससे क्या बदलेगा?`)
      : child ? L('कस्तो सीप र पढाइले यसलाई अघि बढाउला?', 'Which skills and studies would suit best?', 'कौन-सा कौशल और पढ़ाई सबसे अनुकूल रहेगी?')
      : L(`सप्तमेश ${seven.name} भाव ${nep(seven.house)} मा छ। विवाह र साझेदारीबारे यसले के भन्छ?`, `${cap(seven.name)}, lord of the seventh, sits in house ${seven.house}. What does it say about marriage and partnership?`, `सप्तमेश ${seven.name} भाव ${seven.house} में है। विवाह और साझेदारी के बारे में यह क्या कहता है?`)));
    const go = el('a', 'feature-btn', L('निजी परामर्शमा हेर्नुहोस्', 'Find out in a private consultation', 'निजी परामर्श में जानें')); go.href = '#chartConsult';
    // Fees come from the consultation card, so they follow the chosen region.
    const fee = el('p', 'jhalak-fee'), price = min => { const e = el('span', null, document.querySelector(`#chartConsult [data-price-consult="${min}"]`)?.textContent); e.dataset.priceConsult = min; return e; };
    fee.append(L('लोकराज पोख्रेलसँग Zoom मा · ४५ मिनेट ', 'With Lok Raj Pokhrel on Zoom · 45 minutes ', 'लोकराज पोख्रेल के साथ Zoom पर · 45 मिनट '), price('45'), L(' · ६० मिनेट ', ' · 60 minutes ', ' · 60 मिनट '), price('60'), L(', जन्मपत्रिका PDF सहित', ' with the janmapatrikā PDF', ', जन्मपत्रिका PDF सहित'));
    const small = el('p', 'jhalak-fee');
    const option = (id, key, text) => { const a = el('a', null, text), n = el('span', null, document.querySelector(`#${id} [data-${key.replace(/[A-Z]/g, c => '-' + c.toLowerCase())}]`)?.textContent); a.href = '#' + id; n.dataset[key] = ''; small.append(a, ' ', n); };
    option('oneQuestion', 'priceQuestion', L('एउटा प्रश्न मात्र', 'Just one question', 'केवल एक प्रश्न')); small.append(' · ');
    option('writtenReading', 'priceReading', L('लिखित फलादेश PDF', 'Written faladeśa PDF', 'लिखित फलादेश PDF'));
    more.append(go, fee, small); box.append(more);

    const deg = p.position[0] / unit % 30, edge = deg < NEAR || deg > 30 - NEAR;
    box.append(el('p', 'jhalak-note', L('परम्परागत मान्यता, निश्चित भविष्यवाणी होइन।', 'Traditional associations, not fixed predictions.', 'पारंपरिक मान्यताएँ, निश्चित भविष्यवाणी नहीं।')
      + (edge ? L(' लग्न राशिको सीमानजिक छ; जन्म समय केही मिनेट फरक भए यो बदलिन सक्छ।', ' The lagna is near the edge of its sign, so a few minutes of difference in birth time can change this.', ' लग्न राशि की सीमा के पास है; जन्म समय में कुछ मिनट के अंतर से यह बदल सकता है।') : '')));
    box.hidden = false;
  }
}
