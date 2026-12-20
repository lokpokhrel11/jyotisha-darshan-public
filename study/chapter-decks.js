/* ज्योतिष दर्शन · chapters 12 (उपाय), 13 (वास्तु) and 15 (नक्षत्र कोश).
   Cards follow the 173-page edition: pp. 132–144 (ch. 12), 144–147 (ch. 13),
   155–157 (ch. 15). Guruji's figures come first where the notes give two readings.
   Each deck uses the same controls and storage shape as the older decks
   (data-r-*, localStorage 'jd-<name>-v1' = {cardIndex: true|false}) so the
   dashboard and review work unchanged. The chart exercise under each deck is
   computed from practical/cases.json; nothing is placed by hand. */
(function () {
  'use strict';

  const PLANETS = ['', 'सूर्य', 'चन्द्र', 'मङ्गल', 'बुध', 'बृहस्पति', 'शुक्र', 'शनि', 'राहु', 'केतु'];
  // p.132–133 §12.2: weekday, Guruji's method, japa (Guruji handwritten / common text)
  const UPAYA = {
    'सूर्य': ['आइतबार', 'गायत्री मन्त्र जप, सूर्यलाई जल, आइतबार नुन नखाने, राम, बुबा', '७,०००', '७,०००'],
    'चन्द्र': ['सोमबार', 'महादेव, पूर्णिमा, आमा, झरना, पानी खुवाउने, दूध नखाने, खाना र पानी नफाल्ने, नुहाउने', '११,०००', '११,०००'],
    'मङ्गल': ['मङ्गलबार', 'गणेश, व्यायाम, भाइबहिनी, नृसिंह, सिंह, जमिनसँग जोडिने', '१०,०००', '१०,०००'],
    'बुध': ['बुधबार', 'विष्णु, देवी, मामा-सानिमा, बुद्ध, विष्णुसहस्रनाम', '८,०००', '९,०००'],
    'बृहस्पति': ['बिहीबार', 'कुलदेवता, शालग्राम, तुलसी सेवा, गाई सेवा, वामन, बगलामुखी, गुरु सेवा, केरा', '१९,०००', '१९,०००'],
    'शुक्र': ['शुक्रबार', 'लक्ष्मी, इन्द्रायणी, सन्तोषीमाता, परशुराम, दुर्गा (दुर्गाकवच)', '११,०००', '१६,०००'],
    'शनि': ['शनिबार', 'पीपल, शमी, अनुशासन, कछुवा, शिवमहिम्नस्तोत्र, तेल र छालाका सामग्री', '२३,०००', '२३,०००'],
    'राहु': ['(शनिबार)', 'काली, वराह, दुर्गाकवच, पन्छीलाई खुवाउने, परेवा उडाउने', '१८,०००', '१८,०००'],
    'केतु': ['(मङ्गलबार)', 'भैरव, हनुमान, छिन्नमस्ता, मौन बस्ने, कमिला र माछालाई खुवाउने', '७,०००', '१७,०००']
  };
  const upayaCards = [];
  for (const [p, [day, way, jg, jc]] of Object.entries(UPAYA)) {
    upayaCards.push([`${p}को शान्तिका लागि बार?`, day.startsWith('(') ? day.slice(1, -1) + ' (तालिकामा कोष्ठकभित्र)' : day]);
    upayaCards.push([`${p}को शान्तिका लागि गुरुजीको विधि?`, way]);
    upayaCards.push([`${p}को जप सङ्ख्या (गुरुजी)?`, jg + (jg !== jc ? ` · प्रचलित पाठमा ${jc}; कक्षामा गुरुजीको अङ्क (पृ. १३३, १६९)` : '')]);
  }
  upayaCards.push(
    ['उपायको क्रम (१२.१)?', '१. कमजोर वा पीडित ग्रह कुण्डलीबाट पक्का गर्ने; २. त्यसको दशा चलेको छ कि हेर्ने, दशा चलेको ग्रहको उपाय पहिले; ३. त्यस ग्रहको बार, देवता, मन्त्र र दानअनुसार उपाय छान्ने।'],
    ['कुन अवस्थामा शान्ति गर्नुपर्छ (गुरुजीको सामान्य नियम)?', 'नीच, वा ६, ८, १२ मा परेको ग्रहको दशा चल्दा।'],
    ['भावअनुसार उपाय: छैटौँ, आठौँ र बाह्रौँ?', 'छैटौँलाई सेवा; आठौँलाई तन्त्र र शिवालय वा सूर्यको दर्शन; बाह्रौँलाई ध्यान, दान र एक्लै बस्ने।'],
    ['शान्ति कसले गर्दा बढी प्रभावकारी?', 'आमाको काख छोडेपछि वा व्रतबन्धपछि आफैँले; आमाबुबा वा श्रीमतीले गरिदिएको कम प्रभावकारी (गुरुजी)।'],
    ['ग्रह र अवतारको ढाँचा?', 'सूर्य राम, चन्द्र कृष्ण, मङ्गल नृसिंह, बुध बुद्ध, बृहस्पति वामन, शुक्र परशुराम, शनि कूर्म, राहु वराह, केतु मत्स्य (शास्त्रीय टिप्पणी, पृ. १३४)।'],
    ['पाँच बीज र तत्त्व?', 'लं पृथ्वी, वं जल, रं अग्नि, यं वायु, हं आकाश।'],
    ['मालामा १०८ दाना किन?', '२७ नक्षत्र × ४ पाउ = १०८, र १२ राशि × ९ पाउ = १०८।'],
    ['जप गर्दा सुमेरुमा पुगेपछि के गर्ने?', 'सुमेरु नाघ्नु हुँदैन; माला उल्टाएर फेरि सुरु गर्ने।'],
    ['अरूले जपेको माला?', 'प्रयोग नगर्ने।'],
    ['कालसर्प शान्ति कहिले?', 'सोमबार, पञ्चमी तिथि वा नागपञ्चमी।'],
    ['पितृ आशीर्वाद कमजोर हुने सङ्केत?', 'नवम वा दशमसहित सूर्यमा समस्या हुँदा।'],
    ['पितृपूजाको अधिकार नभए के गर्ने?', 'सूर्यलाई जल र गायत्री मन्त्र।'],
    ['कुलको आशीर्वादका लागि के हेर्ने?', 'नवम भाव, बृहस्पति र केतु।'],
    ['साढेसातीमा गुरुजीको समाधान?', 'कालो कपडा नकिन्ने; शनिबार तेल, छालाका सामग्री र फलाम नकिन्ने; वैशाख १ मा कालो कपडा र तिल दान; अनुशासित हुने, झुटो नबोल्ने; नदीमा स्नान गरी बत्ती बालेर पछाडि नहेरी फर्कने।'],
    ['जप सङ्ख्यामा गुरुजी र प्रचलित पाठ कुन ग्रहमा फरक छन्?', 'बुध (८,००० / ९,०००), शुक्र (११,००० / १६,०००) र केतु (७,००० / १७,०००); कक्षामा गुरुजीको अङ्क।']
  );

  // p.144–146 §13.1–13.4
  const VASTU = [
    ['पूर्व', 'सूर्य', 'पानी राख्ने, स्नानघर, पूजा कोठा, पढ्ने, बच्चा बस्ने'],
    ['आग्नेय (दक्षिण-पूर्व)', 'शुक्र', 'खाना पकाउने, बिजुली (पानी)'],
    ['दक्षिण', 'मङ्गल', 'सुत्ने, सेना, गह्रौँ सामान; बिहान दक्षिणको झ्याल-ढोका नखोल्ने'],
    ['नैऋत्य (दक्षिण-पश्चिम)', 'राहु', 'हातहतियार, प्राविधिक वस्तु, घरमूलीको बसाइ, बच्चा जन्माउन'],
    ['पश्चिम', 'शनि', 'खानाखाने स्थान, फ्रिज, वृद्धहरू बस्ने'],
    ['वायव्य (उत्तर-पश्चिम)', 'चन्द्र', 'पशुपालन, अन्नभण्डार, फलफूल खेती'],
    ['उत्तर', 'बुध', 'भण्डार, गहना र पैसा, पूजा गर्ने, पढ्ने'],
    ['ईशान (उत्तर-पूर्व)', 'बृहस्पति', 'मन्दिर, पूजा, अध्ययन, पानी']
  ];
  const vastuCards = [];
  for (const [d, p, use] of VASTU) {
    vastuCards.push([`${d} दिशाको ग्रह?`, p]);
    vastuCards.push([`${d} दिशामा उपयुक्त प्रयोग (गुरुजी)?`, use]);
  }
  vastuCards.push(
    ['गुरुजीको वास्तु शिक्षाको आधार?', 'ग्रहका दिशा (अध्याय ३.७): जुन दिशाको जुन ग्रह, त्यस ग्रहको स्वभाव मिल्ने कोठा।'],
    ['भान्सा कुन दिशामा?', 'आग्नेय (शुक्र)।'],
    ['पानी र स्नानघर कुन दिशामा?', 'पानी पूर्व र ईशानमा; स्नानघर पूर्वमा।'],
    ['शौचालयको दिशा?', 'नोटमा छुट्टै नियम अझै आएको छैन; पुष्टि बाँकी (पृ. १४६, १६९)।'],
    ['बाहिरको गेट र मूल ढोका?', 'सिधै एकअर्कामा जुध्नु हुँदैन।'],
    ['पढ्दा कतातिर फर्केर बस्ने?', 'पूर्व वा उत्तर।'],
    ['सुत्दा सिरान कतातिर?', 'पूर्व वा दक्षिण।'],
    ['माटोमा हड्डीको सङ्केत?', 'अष्टम, राहु वा शनिसँग सूर्य बसे।'],
    ['माटोमा नागको सङ्केत?', 'चन्द्रमा ४, ६, ८, १२ मा, वा चन्द्रमा र मङ्गल सँगै।'],
    ['माटोमा सर्पको सङ्केत?', 'राहु ४, ६, ८, १२ मा, वा राहु र मङ्गल सँगै।'],
    ['एउटै दिशाको माटो कति पटक झारेर हेर्ने?', 'तीनपटक।'],
    ['घरको कुन दिशा अशुभ (अध्याय ८.७)?', 'अष्टमका राशि वा ग्रह भएको दिशा।'],
    ['यी नियमलाई निर्माणसम्बन्धी निर्णयमा कसरी लिने?', 'परम्परागत अध्ययनका रूपमा; भवनको सुरक्षा र निर्माणका लागि स्थानीय मापदण्ड र प्राविधिकको सल्लाह चाहिन्छ।']
  );

  // p.156–157 §15.2 summary table (classical)
  const KOSH = [
    ['अश्विनी', 'अश्विनीकुमार', 'लघु (क्षिप्र)', 'तिर्यक्'], ['भरणी', 'यम', 'उग्र', 'अधो'], ['कृत्तिका', 'अग्नि', 'मिश्र', 'अधो'],
    ['रोहिणी', 'प्रजापति', 'ध्रुव', 'ऊर्ध्व'], ['मृगशिरा', 'सोम', 'मृदु', 'तिर्यक्'], ['आर्द्रा', 'रुद्र', 'तीक्ष्ण', 'ऊर्ध्व'],
    ['पुनर्वसु', 'अदिति', 'चर', 'तिर्यक्'], ['पुष्य', 'बृहस्पति', 'लघु (क्षिप्र)', 'ऊर्ध्व'], ['आश्लेषा', 'सर्प', 'तीक्ष्ण', 'अधो'],
    ['मघा', 'पितृ', 'उग्र', 'अधो'], ['पूर्वाफाल्गुनी', 'भग', 'उग्र', 'अधो'], ['उत्तराफाल्गुनी', 'अर्यमा', 'ध्रुव', 'ऊर्ध्व'],
    ['हस्त', 'सविता', 'लघु (क्षिप्र)', 'तिर्यक्'], ['चित्रा', 'त्वष्टा', 'मृदु', 'तिर्यक्'], ['स्वाती', 'वायु', 'चर', 'तिर्यक्'],
    ['विशाखा', 'इन्द्राग्नी', 'मिश्र', 'अधो'], ['अनुराधा', 'मित्र', 'मृदु', 'तिर्यक्'], ['ज्येष्ठा', 'इन्द्र', 'तीक्ष्ण', 'तिर्यक्'],
    ['मूल', 'निर्ऋति', 'तीक्ष्ण', 'अधो'], ['पूर्वाषाढा', 'आप (जल)', 'उग्र', 'अधो'], ['उत्तराषाढा', 'विश्वेदेव', 'ध्रुव', 'ऊर्ध्व'],
    ['श्रवण', 'विष्णु', 'चर', 'ऊर्ध्व'], ['धनिष्ठा', 'वसु', 'चर', 'ऊर्ध्व'], ['शतभिषा', 'वरुण', 'चर', 'ऊर्ध्व'],
    ['पूर्वाभाद्रपदा', 'अजैकपाद्', 'उग्र', 'अधो'], ['उत्तराभाद्रपदा', 'अहिर्बुध्न्य', 'ध्रुव', 'ऊर्ध्व'], ['रेवती', 'पूषा', 'मृदु', 'तिर्यक्']
  ];
  const koshCards = [];
  for (const [n, dev, sva, mukh] of KOSH) {
    koshCards.push([`${n}को देवता?`, dev + (n === 'मूल' ? ' (केही संस्करणमा प्रजापति)' : '')]);
    koshCards.push([`${n}को स्वभाव (मुहूर्त वर्ग)?`, sva]);
    koshCards.push([`${n}को मुख?`, mukh]);
  }
  koshCards.push(
    ['जन्म नक्षत्र कुन ग्रहबाट निर्धारण हुन्छ?', 'चन्द्रमा जुन नक्षत्रमा हुन्छ, त्यही।'],
    ['नक्षत्रका स्वभाववर्णन कसरी पढ्ने?', 'झुकावका रूपमा, निश्चित नियति होइन; चन्द्रमाको बल, राशि र नक्षत्रस्वामीको अवस्थाले परिमार्जन गर्छ; मनोवैज्ञानिक परीक्षण होइन।'],
    ['मुखका तीन प्रकार?', 'ऊर्ध्व (माथितिर), अधो (तलतिर), तिर्यक् (छेउतिर); शुभ कार्यको समय छान्न प्रयोग।']
  );

  const DECKS = [
    { id: 'upaya-study', key: 'jd-upaya-v1', title: 'स्मरण अभ्यास २५ · ग्रहशान्ति र उपाय', cards: upayaCards,
      note: 'स्रोत: अध्ययन नोट अध्याय १२ (पृ. १३२–१४४) र परिशिष्ट क (पृ. १६९)। जप सङ्ख्यामा गुरुजीको हस्तलिखित अङ्क मूल; प्रचलित अङ्क टिप्पणीमा। धार्मिक अभ्यास व्यक्तिको आस्थाको विषय हो; स्वास्थ्य, कानुन वा आर्थिक निर्णयको सट्टा होइन।' },
    { id: 'vastu-study', key: 'jd-vastu-v1', title: 'स्मरण अभ्यास २६ · वास्तु', cards: vastuCards,
      note: 'स्रोत: अध्ययन नोट अध्याय १३ (पृ. १४४–१४७), ८.७। परम्परागत अध्ययन मात्र; निर्माण र सुरक्षाका लागि प्राविधिकको सल्लाह लिनुहोस्।' },
    { id: 'nakkosh-study', key: 'jd-nakkosh-v1', title: 'स्मरण अभ्यास २७ · नक्षत्र कोश: देवता, स्वभाव र मुख', cards: koshCards,
      note: 'स्रोत: अध्ययन नोट अध्याय १५.१–१५.२ (पृ. १५६–१५७), शास्त्रीय सारांश तालिका। गण, योनि र नाडी नक्षत्र अभ्यासमा छन्। स्वभाववर्णन झुकाव हो, निश्चित व्यक्तित्व होइन।' }
  ];

  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const ne = (x) => String(x).replace(/\d/g, (d) => '०१२३४५६७८९'[d]);

  function mountDeck(d) {
    const root = document.getElementById(d.id);
    if (!root) return null;
    root.innerHTML = `<summary>${esc(d.title)}</summary><p class="note">${esc(d.note)}</p>
      <div class="deck"><p data-r-progress aria-live="polite"></p><p><strong data-r-q></strong></p><p data-r-a hidden></p>
      <p><button type="button" data-r-action="reveal">उत्तर हेर्नुहोस्</button> <button type="button" data-r-action="known">सम्झेँ</button> <button type="button" data-r-action="missed">फेरि हेर्ने</button></p>
      <p><button type="button" data-r-action="prev">अघिल्लो</button> <button type="button" data-r-action="next">अर्को</button> <button type="button" data-r-action="review">नसम्झिएका कार्ड</button> <button type="button" data-r-action="reset">पुनः सुरु</button></p></div>
      <details class="sample chart-sim"><summary>चिना अभ्यास</summary><div data-sim>चिना तयार हुँदैछ…</div></details>`;
    const $ = (s) => root.querySelector(s);
    const cards = d.cards;
    let ratings = {};
    try { ratings = JSON.parse(localStorage.getItem(d.key) || '{}') || {}; } catch (e) { ratings = {}; }
    if (typeof ratings !== 'object' || Array.isArray(ratings)) ratings = {};
    let pool = cards.map((_, i) => i), pos = 0, shown = false;
    function render() {
      const id = pool[pos];
      $('[data-r-progress]').textContent = `कार्ड ${pos + 1}/${pool.length} · सम्झिएका ${Object.values(ratings).filter((x) => x === true).length}/${cards.length}`;
      $('[data-r-q]').textContent = cards[id][0];
      $('[data-r-a]').textContent = cards[id][1];
      $('[data-r-a]').hidden = !shown;
      for (const a of ['known', 'missed']) $(`[data-r-action="${a}"]`).disabled = !shown;
    }
    function step(n) { pos = (pos + n + pool.length) % pool.length; shown = false; render(); }
    root.addEventListener('click', (e) => {
      const b = e.target.closest('[data-r-action]');
      if (!b || !root.contains(b)) return;
      const a = b.dataset.rAction;
      if (a === 'reveal') { shown = true; render(); }
      else if (a === 'next') step(1);
      else if (a === 'prev') step(-1);
      else if ((a === 'known' || a === 'missed') && shown) {
        ratings[pool[pos]] = a === 'known';
        try { localStorage.setItem(d.key, JSON.stringify(ratings)); } catch (err) { /* storage unavailable */ }
        step(1);
      } else if (a === 'review') {
        const missed = cards.map((_, i) => i).filter((i) => ratings[i] === false);
        if (!missed.length) { $('[data-r-progress]').textContent = 'नसम्झिएका कार्ड छैनन्।'; return; }
        pool = missed; pos = 0; shown = false; render();
      } else if (a === 'reset') { pool = cards.map((_, i) => i); pos = 0; shown = false; render(); }
    });
    render();
    return root;
  }

  // ---- chart exercises (computed from the stored charts) ----
  const DEBIL = { 1: 6, 2: 7, 3: 3, 4: 11, 5: 9, 6: 5, 7: 0 };   // p.31 table, sign index
  const SIGN_DIR = ['पूर्व', 'दक्षिण', 'पश्चिम', 'उत्तर'];           // p.18 / p.98: by sign
  const KOSH_ROW = Object.fromEntries(KOSH.map((r) => [r[0], r]));
  const AVAK = {'अश्विनी':['देव','आद्य','अश्व'],'भरणी':['नर','मध्य','गज'],'कृत्तिका':['राक्षस','अन्त्य','अज'],'रोहिणी':['नर','अन्त्य','सर्प'],'मृगशिरा':['देव','मध्य','सर्प'],'आर्द्रा':['नर','आद्य','श्वान'],'पुनर्वसु':['देव','आद्य','मार्जार'],'पुष्य':['देव','मध्य','अज'],'आश्लेषा':['राक्षस','अन्त्य','मार्जार'],'मघा':['राक्षस','अन्त्य','मूषक'],'पूर्वाफाल्गुनी':['नर','मध्य','मूषक'],'उत्तराफाल्गुनी':['नर','आद्य','गौ'],'हस्त':['देव','आद्य','महिष'],'चित्रा':['राक्षस','मध्य','व्याघ्र'],'स्वाती':['देव','अन्त्य','महिष'],'विशाखा':['राक्षस','अन्त्य','व्याघ्र'],'अनुराधा':['देव','मध्य','मृग'],'ज्येष्ठा':['राक्षस','आद्य','मृग'],'मूल':['राक्षस','आद्य','श्वान'],'पूर्वाषाढा':['नर','मध्य','वानर'],'उत्तराषाढा':['नर','अन्त्य','नकुल'],'श्रवण':['देव','अन्त्य','वानर'],'धनिष्ठा':['राक्षस','मध्य','सिंह'],'शतभिषा':['राक्षस','आद्य','अश्व'],'पूर्वाभाद्रपदा':['नर','आद्य','सिंह'],'उत्तराभाद्रपदा':['नर','मध्य','गौ'],'रेवती':['देव','अन्त्य','गज']};   // gaṇa, nāḍī, yoni: pp.66–67 avakahaḍā table

  function upayaSim(c, P, S) {
    const weak = [];
    for (let n = 1; n <= 9; n++) {
      const why = [];
      if (DEBIL[n] !== undefined && c.sign[n] === DEBIL[n]) why.push('नीच (' + S[c.sign[n]] + ')');
      if ([6, 8, 12].includes(c.house[n])) why.push('भाव ' + ne(c.house[n]));
      if (why.length) weak.push([n, why]);
    }
    const [maha, antar] = c.dasha.split(' / ');
    const inDasha = weak.filter(([n]) => [maha, antar].includes(PLANETS[n]));
    const first = inDasha.length ? inDasha.find(([n]) => PLANETS[n] === maha) || inDasha[0] : null;
    const steps = [
      'नीच वा ६, ८, १२ मा परेका ग्रह: ' + (weak.length ? weak.map(([n, w]) => PLANETS[n] + ' — ' + w.join(', ')).join('; ') : 'छैनन्') + '।',
      'जन्मको दशा ' + c.dasha + '। ' + (inDasha.length ? 'तीमध्ये दशामा पर्ने: ' + inDasha.map(([n]) => PLANETS[n]).join(', ') + '।' : 'दशा चलेको ग्रह यस सूचीमा छैन।'),
      first ? `१२.१ को क्रमअनुसार पहिले ${PLANETS[first[0]]}: बार ${UPAYA[PLANETS[first[0]]][0]}, गुरुजीको जप ${UPAYA[PLANETS[first[0]]][2]}, विधि — ${UPAYA[PLANETS[first[0]]][1]}।`
        : 'दशा चलेको पीडित ग्रह नभएकाले तुरुन्त शान्तिको प्राथमिकता देखिँदैन; दशा बदलिँदा फेरि हेर्नुहोस्।',
      'यो जन्मको दशा हो; अहिलेको दशा (वास्तविक मिति) थाहा नभई उपाय नतोक्नुहोस्।'
    ];
    return { task: 'कुन ग्रह नीच वा ६, ८, १२ मा छन्? जन्मको दशासँग जोडेर १२.१ को क्रमअनुसार कसको उपाय पहिले? त्यस ग्रहको बार र गुरुजीको जप सङ्ख्या लेख्नुहोस्।', steps };
  }
  function vastuSim(c, P, S) {
    const s8 = (c.sign[0] + 7) % 12;
    const occ = [];
    for (let n = 1; n <= 9; n++) if (c.house[n] === 8) occ.push(PLANETS[n]);
    return { task: 'अष्टम भावमा कुन राशि छ र त्यो राशिको दिशा कुन हो? अध्याय ८.७ अनुसार घरमा कुन दिशालाई सावधानीपूर्वक हेर्ने?',
      steps: ['लग्न ' + S[c.sign[0]] + '; अष्टममा ' + S[s8] + ' (लग्नलाई एक गनेर आठौँ)।',
        S[s8] + 'को दिशा ' + SIGN_DIR[s8 % 4] + ' (राशिको दिशा, अध्याय २.३)।',
        'अष्टममा ग्रह: ' + (occ.length ? occ.join(', ') : 'छैनन्') + '। ८.७ अनुसार अष्टमको राशि वा ग्रह भएको दिशा अशुभ मानिन्छ।',
        'यो परम्परागत सङ्केत हो; घरको नक्सा, निर्माण र सुरक्षाको निर्णय प्राविधिक सल्लाहबाट गर्नुहोस्।'] };
  }
  function koshSim(c) {
    const r = KOSH_ROW[c.nak];
    const extra = AVAK[c.nak];
    return { task: 'जन्म नक्षत्र र चरण पहिचान गर्नुहोस्। सारांश तालिकाबाट देवता, स्वभाव र मुख लेख्नुहोस्। यीमध्ये कुन कुरा कुण्डली मिलानमा र कुन मुहूर्तमा प्रयोग हुन्छ?',
      steps: ['जन्म नक्षत्र ' + c.nak + ', चरण ' + ne(c.pada) + ' (चन्द्रमाको स्थितिबाट)।',
        r ? `देवता ${r[1]}, स्वभाव ${r[2]}, मुख ${r[3]}।` : 'तालिकामा पङ्क्ति भेटिएन।',
        extra ? `गण ${extra[0]}, नाडी ${extra[1]}, योनि ${extra[2]} (अवकहडा, पृ. ६६–६७)।` : 'गण, नाडी र योनि नक्षत्र अभ्यासमा हेर्नुहोस्।',
        'गण, योनि, नाडी मिलानमा; स्वभाव र मुख शुभ कार्यको समय छान्न। स्वभाववर्णन झुकाव मात्र हो।'] };
  }

  function mountSim(root, pool, build, P, S) {
    const box = root.querySelector('[data-sim]');
    box.innerHTML = `<label>जातक छान्नुहोस् <select></select></label><p data-task></p><button type="button" data-sim-show>समाधान हेर्नुहोस्</button><ol data-sim-steps hidden></ol><p><a data-sim-link href="#">पूरा चिना →</a></p>`;
    const sel = box.querySelector('select');
    for (const c of pool) sel.add(new Option(c.id + ' · ' + c.name, c.id));
    const show = () => {
      const c = pool[sel.selectedIndex];
      const r = build(c, P, S);
      box.querySelector('[data-task]').textContent = r.task;
      const ol = box.querySelector('[data-sim-steps]');
      ol.innerHTML = r.steps.map((s) => '<li>' + esc(s) + '</li>').join('');
      ol.hidden = true;
      box.querySelector('[data-sim-show]').textContent = 'समाधान हेर्नुहोस्';
      box.querySelector('[data-sim-link]').href = '../practical/#' + c.id;
    };
    box.querySelector('[data-sim-show]').addEventListener('click', (e) => {
      const ol = box.querySelector('[data-sim-steps]');
      ol.hidden = !ol.hidden;
      e.currentTarget.textContent = ol.hidden ? 'समाधान हेर्नुहोस्' : 'समाधान लुकाउनुहोस्';
    });
    sel.addEventListener('change', show);
    show();
  }

  const roots = DECKS.map(mountDeck);
  window.JDChapterDecks = { count: DECKS.reduce((n, d) => n + d.cards.length, 0), decks: DECKS.map((d) => ({ id: d.id, key: d.key, n: d.cards.length })) };

  const start = async () => {
    try {
      const data = await (window.practiceData || fetch('../practical/cases.json').then((r) => { if (!r.ok) throw Error('cases'); return r.json(); }));
      const { cases, P, S } = data;
      const builders = [upayaSim, vastuSim, koshSim];
      roots.forEach((root, i) => { if (root) mountSim(root, i === 2 ? cases.filter((c, k) => k % 4 === 0) : cases.filter((c, k) => k % 4 === i + 1), builders[i], P, S); });
    } catch (e) {
      roots.forEach((root) => {
        if (!root) return;
        const box = root.querySelector('[data-sim]');
        box.innerHTML = '<p role="alert">चिना खुल्न सकेन।</p><button type="button">पुनः प्रयास</button>';
        box.querySelector('button').addEventListener('click', () => location.reload());
      });
    }
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
