const weeks=[
 ['पञ्चाङ्ग','3–13','../index.html?chapter=1','पाँच अङ्ग','मध्यरात र सूर्योदयबीच जन्म भए परम्परागत वार र नागरिक वार किन फरक पर्न सक्छन्?','नागरिक बार मध्यरातमा बदलिन्छ। नोटको पञ्चाङ्ग विधिमा स्थानीय सूर्योदय सीमा हो। समय र स्थान पहिले जाँच्नुहोस्।'],
 ['कुण्डलीको संरचना','13–28','#rashi-study','राशि','वृश्चिक लग्नमा चौथो भावको राशि र स्वामी निकाल्नुहोस्।','वृश्चिकलाई एक गन्दा धनु, मकरपछि कुम्भ चौथो हो। स्वामी शनि हुन्।'],
 ['नवग्रह र दृष्टि','28–37','#graha-bala-study','ग्रहबल','चौथो भावको शनिले हेर्ने तीन भाव निकाल्नुहोस्।','बसेको भावलाई एक गन्दा तेस्रो, सातौँ र दसौँ दूरी क्रमशः ६, १० र १ हुन्।'],
 ['समय र इष्टकाल','37–54','../kundali/','गणक','सूर्योदय ६ बजे, जन्म ७ बजे। इष्टकाल कति?','६० मिनेटलाई २४ ले भाग गर्दा २.५ घडी अर्थात् २ घडी ३० पला। सूर्योदयअघि भए अघिल्लो सूर्योदय चाहिन्छ।'],
 ['भयात, भभोग र चरण','54–79','../practical/#F001','जन्म विवरण','भयात ३० र भभोग ६० घडी भए १० वर्षे दशाको कति भाग बाँकी?','बाँकी समय ३० घडी। ३० ÷ ६० × १० = ५ वर्ष। यहाँ ६० सजिलो अभ्यास अङ्क मात्र हो; परिशिष्ट क अनुसार भभोग हरेक नक्षत्रमा फरक हुन्छ, करिब ५४/३० देखि ६६/३० घडी।'],
 ['दशा पद्धति','79–84','#dasha-study','दशा गणना','शनि महादशामा बुधको अन्तर्दशा कति वर्ष हुन्छ?','विंशोत्तरीमा १९ × १७ ÷ १२० ≈ २.६९ वर्ष। यसलाई त्रिभागीको ८० वर्षे चक्रसँग नमिसाउनुहोस्।'],
 ['कुण्डली पढ्ने क्रम','84–99','#bhava-study-8','भावेश','कर्कट राशि भएको भाव खाली छ। अर्को राशि खोज्ने विधि किन रोकिन्छ?','चन्द्रको एउटै राशि छ। §७.३ को अपवादअनुसार स्वामीको स्थान र आउने दृष्टि हेर्नुहोस्।'],
 ['नाता र पारिवारिक संस्कार','99–107','#bhava-study-4','आमा र घर','आमालाई पहिलो मानेर उहाँको तेस्रो भाव जन्मलग्नबाट कुन हो?','चौथोबाट ४, ५, ६ गन्दा छैटौँ। §८.२ ले यही गन्तीबाट मामाको उदाहरण दिन्छ।'],
 ['स्वभाव र स्वास्थ्य','107–117','#bhava-study-1','लग्न','स्वभाव अध्ययनमा लग्नको एउटा ग्रह मात्र हेर्दा के छुट्छ?','लग्नेशको स्थिति, लग्नका अरू ग्रह र चन्द्रको अवस्था तुलना गर्नुपर्छ। यसबाट व्यक्तित्व वा स्वास्थ्यको निदान हुँदैन।'],
 ['धन, परिश्रम र यात्रा','117–123','#bhava-study-2','सञ्चय','द्वितीयेश केन्द्रमा छ। के यसैले बचत निश्चित हुन्छ?','§१०.१ मा यो एउटा अनुकूल परम्परागत सङ्केत हो। भावका ग्रह र बल जाँच्नुहोस्। वास्तविक आय, ऋण र खर्च छुट्टै चाहिन्छ।'],
 ['सन्तान र मिलान','123–132','#bhava-study-5','पञ्चम भाव','परिवारले एउटा योगबाट सन्तानबारे निश्चित उत्तर मागे कसरी जवाफ दिनुहुन्छ?','नोटको परम्परागत सूचीलाई चिकित्सा प्रमाण मान्न मिल्दैन। अनिश्चितता स्पष्ट पार्नुहोस् र स्वास्थ्यसम्बन्धी प्रश्न योग्य चिकित्सकलाई सोध्न सुझाउनुहोस्।'],
 ['ग्रहशान्ति र उपाय','132–144','#gochar-study','गोचर','बुधको जप सङ्ख्यामा दुई पाठ किन छुट्याउने?','§१२.२ को तालिकामा गुरुजीको ८,००० र प्रचलित पाठको ९,००० फरक छन्। दुवैलाई छुट्टै उद्धृत गर्नुहोस्। यी धार्मिक अभ्यास हुन्।'],
 ['वास्तु','144–147','#bhava-study-4','गृहसम्बन्धी अभ्यास','आग्नेय कुन दिशा हो र नोटमा कुन प्रयोगसँग जोडिएको छ?','दक्षिणपूर्व। §१३.१ मा शुक्र र भान्सासँग जोडिएको छ। भवन सुरक्षाका लागि स्थानीय मापदण्ड र प्राविधिकको सल्लाह चाहिन्छ।'],
 ['योग र राजयोग','147–155','#yoga-study','योग','केन्द्रमा स्वगृही मङ्गल भेटेपछि रुचक योगको फल तुरुन्तै किन नतोक्ने?','गुरुजीको थप सर्तमा अशुभ दृष्टि र युति विचार गरिन्छ। §१४.२ मा युति शब्द काटिएको उल्लेख छ। दशा र लग्नेशको बल पनि जाँच्नुहोस्।'],
 ['नक्षत्र कोश','155–167','#nakshatra-study','नक्षत्र','स्वातीका दुई अलग पाठ भेटिएमा एउटा मात्र रोज्न मिल्छ?','परिशिष्ट क मा पाठान्तर उल्लेख छ। संस्करण र मूल श्लोक जाँच नभएसम्म दुवै सम्भावना खुला राख्नुहोस्।']
]
// Per-week teaching detail added in the Claude continuation. Objectives paraphrase the
// section headings of the 173-page edition; links point only to tools on this site.
const detail=[{"n":1,"prereq":null,"objectives":["पञ्चाङ्गका पाँच अङ्ग (तिथि, वार, नक्षत्र, योग, करण) ले के नाप्छन् भनी छुट्याउने।","३६० अंशको आधारमा तिथि र नक्षत्र कसरी निकालिन्छ बुझ्ने।","वारेश, २७ नक्षत्रका स्वामी, २७ योग, २८ आनन्दादि योग र ११ करण चिन्ने।","अयन र ऋतुको सम्बन्ध पहिचान गर्ने।"],"reading":["१.१ पाँच अङ्ग","१.२ तिथि र पक्ष","१.२ क ३६० अंशको गणित","१.३ वार र वारेश","१.४ २७ नक्षत्र","१.५–१.७ योग र करण","१.८ अयन र ऋतु"],"example":{"ref":"§१.२ क","task":"चन्द्र र सूर्यको अंशान्तरबाट तिथि निकाल्ने गुरुजीको विधि अभ्यास गर्नुहोस्, त्यसपछि तिथि गणकमा उत्तर मिलाउनुहोस्।"},"selfCheck":["पाँच अङ्गमध्ये कुनचाहिँ सूर्य र चन्द्र दुवैको स्थितिमा निर्भर हुन्छ?","एक तिथि र एक नक्षत्र कति अंशका हुन्छन्?","शुक्ल र कृष्ण पक्ष कुन अंशसीमाले छुट्याइन्छ?"],"links":[{"href":"#nakshatra-study","label":"नक्षत्र तथा चरण स्मरण अभ्यास"},{"href":"../index.html#pathshala","label":"तिथि गणक (पञ्चाङ्गका आधार)"}],"revise":"नक्षत्र डेकमा \"फेरि हेर्ने\" भनी चिनो लगाएका कार्ड दोहोर्‍याउनुहोस्।","gap":""},{"n":2,"prereq":1,"objectives":["उत्तर भारतीय कुण्डलीमा भाव स्थिर र राशि सङ्ख्या घुम्ने कुरा पढ्न सक्ने।","भाव, राशि र ग्रह तीन फरक कुरा हुन् भनी उदाहरणसहित छुट्याउने।","लग्नबाट कुनै पनि राशि कुन भावमा पर्छ गन्ने।","१२ भावका अर्थ, भावसमूह र भावका तत्त्व सम्झने।"],"reading":["२.१ कुण्डलीको आकार","२.२ भाव ≠ राशि ≠ ग्रह","२.३ १२ राशि","२.४ लग्न","२.५ १२ भावका अर्थ","२.६ भावसमूह","२.६ क भावका तत्त्व"],"example":{"ref":"§२.४","task":"दिइएको लग्नबाट कर्कट राशि कुन भावमा पर्छ गनेर हेर्नुहोस्। गन्दा लग्नलाई एक मान्नुहोस्।"},"selfCheck":["कुण्डलीको कुन भाग कहिल्यै सर्दैन: भाव कि राशि?","मेष लग्नमा तुला राशि कुन भावमा पर्छ?","केन्द्र, त्रिकोण र दुःस्थान भावका क्रमाङ्क के हुन्?"],"links":[{"href":"#rashi-study","label":"द्वादश राशि स्मरण अभ्यास"},{"href":"#bhava-study-1","label":"भाव अध्ययन (प्रथम भावबाट सुरु)"},{"href":"../index.html#chapter2exam","label":"अध्याय २ अभ्यास परीक्षा (२० प्रश्न)"},{"href":"../practical/#F001","label":"चिना F001: लग्नबाट भाव गन्ने"}],"revise":"अध्याय २ परीक्षामा गलत भएका प्रश्न र राशि डेक दोहोर्‍याउनुहोस्।","gap":""},{"n":3,"prereq":2,"objectives":["प्रत्येक ग्रहको कारकत्व, लिङ्ग र वर्ण बताउने।","शुभ र पाप ग्रह छुट्याउने।","उच्च, नीच र स्वगृही स्थिति पहिचान गर्ने।","नैसर्गिक मित्रता र ग्रहको दृष्टि (पूर्ण तथा विशेष) गन्ने।"],"reading":["३.१ कारकत्व","३.२ लिङ्ग र वर्ण","३.३ शुभ र पाप ग्रह","३.४ उच्च, नीच, स्वगृही","३.५ नैसर्गिक मित्रता","३.६ दृष्टि","३.७ ग्रहका दिशा"],"example":{"ref":"§३.६","task":"कुनै एक भावमा मङ्गल, गुरु र शनि राखेर तिनका विशेष दृष्टि कुन-कुन भावमा पर्छन् गन्नुहोस्। ग्रह बसेको भावलाई एक गन्नुहोस्।"},"selfCheck":["मङ्गल, गुरु र शनिका विशेष दृष्टि कति-कति भावमा पर्छन्?","सूर्य कुन राशिमा उच्च र कुन राशिमा नीच हुन्छ?","राहु–केतुको दृष्टि यो पाठमा किन छुट्टै राखिएको छ?"],"links":[{"href":"#graha-bala-study","label":"ग्रहबल तथा ग्रहसम्बन्ध स्मरण अभ्यास"},{"href":"#bhava-study-1","label":"भाव अध्ययनभित्रको ग्रह दृष्टि र आंशिक दृष्टि गणक"}],"revise":"ग्रहबल डेकमा नजानेका कार्ड र दृष्टि गणकका उल्टो दिशाका प्रश्न दोहोर्‍याउनुहोस्।","gap":""},{"n":4,"prereq":1,"objectives":["घडी, पला र विपलालाई घण्टा, मिनेट र सेकेन्डमा बदल्ने।","गुरुजीको \"५ ले गुणा, २ ले भाग\" नियम प्रयोग गर्ने।","जिल्लाको समयान्तरबाट स्थानीय सूर्योदय निकाल्ने।","तीन अवस्थाअनुसार इष्टकाल निकाल्ने, सूर्योदयअघिको जन्मसमेत।"],"reading":["४.१ समयका एकाइ","४.२ गुरुजीको नियम","४.३ वेलान्तर र स्थानीय सूर्योदय","४.३ ख जिल्लाको समयान्तर","४.४ तीन अवस्था","४.५–४.६ ख उदाहरण","४.७–४.८ अभ्यास"],"example":{"ref":"§४.५, §४.६ ख","task":"दिउँसोको जन्म र सूर्योदयअघिको जन्मका उदाहरण छुट्टाछुट्टै हल गर्नुहोस्। सूर्योदयअघि जन्म भए अघिल्लो दिनको सूर्योदय लिनुहोस्।"},"selfCheck":["एक घडी कति मिनेट हो?","जन्म सूर्योदयअघि भए इष्टकालका लागि कुन दिनको सूर्योदय लिइन्छ?","स्थानीय सूर्योदय निकाल्न जिल्लाको समयान्तर किन चाहिन्छ?"],"links":[{"href":"#ganana-study","label":"हस्त-गणना: घण्टा ↔ घडी र इष्टकाल (गुरुजीका पाँच उदाहरण र नयाँ अभ्यास)"},{"href":"../kundali/","label":"कुण्डली कक्ष: जन्मविवरणबाट इष्टकाल र सूर्योदय"},{"href":"../practical/#F001","label":"चिना F001 को इष्टकाल आफैँ पुनः निकाल्ने"}],"revise":"अभ्यास क र ख (राति र सूर्योदयअघिको जन्म) फेरि हल गरी गणकसँग मिलाउनुहोस्।","gap":"स्थानीय सूर्योदय (समयान्तर) विधि अभ्यासमा छैन; अभ्यास गुरुजीको वेलान्तर सूत्रबाट हुन्छ, जसको उत्तर १–२ पलाभित्र मिल्छ। जिल्ला तालिकाका चार अङ्क (नवलपुर, परासी, रुकुम-पूर्व, रुकुम-पश्चिम) पुष्टि बाँकी।"},{"n":5,"prereq":4,"objectives":["पञ्चाङ्ग पढेर नक्षत्रको अन्त्य समय लिने।","जन्म अवस्था छुट्याएर सही सूत्रबाट भयात र भभोग निकाल्ने।","भयात र भभोगबाट चरण र नामाक्षर पत्ता लगाउने।","विंशोत्तरी दशा शेष निकाल्ने र चालन तथा लग्न स्पष्टको आधार बुझ्ने।"],"reading":["५.१–५.२ परिभाषा र पञ्चाङ्ग","५.३ कुन सूत्र?","५.४–५.५ क रोहिणी र मघाका उदाहरण","५.६ चरण र नामाक्षर","५.६ क अवकहडा चक्र","५.७ विंशोत्तरी दशा शेष","५.८–५.१० ग्रह स्पष्ट, चालन र लग्न स्पष्ट"],"example":{"ref":"§५.४, §५.५ क","task":"रोहिणी (अवस्था २) र मघा (अवस्था १) का उदाहरणमा पहिले अवस्था पहिचान गर्नुहोस्, त्यसपछि मात्र सूत्र छान्नुहोस्।"},"selfCheck":["भयात र भभोग निकाल्नुअघि पहिले कुन प्रश्न सोध्नुपर्छ?","एक नक्षत्रमा कति चरण हुन्छन्?","दशा शेष निकाल्न भयात र भभोगको कुन अनुपात प्रयोग हुन्छ?"],"links":[{"href":"#ganana-study","label":"हस्त-गणना: भयात, भभोग र चरण (गुरुजीका उदाहरण र नयाँ अभ्यास)"},{"href":"#nakshatra-study","label":"नक्षत्र तथा चरण स्मरण अभ्यास"},{"href":"../akshara-chakra.html","label":"अक्षरचक्र: चरण र नामाक्षर"},{"href":"../kundali/","label":"कुण्डली कक्ष: भयात, भभोग र दशा शेष"}],"revise":"चारै अवस्थाका सूत्र आफ्नै शब्दमा लेखेर गणकको नतिजासँग तुलना गर्नुहोस्।","gap":"ग्रह स्पष्ट, चालन र लग्न स्पष्टको हस्त-अभ्यास अझै छैन; कुण्डली कक्षले यी स्वचालित रूपमा निकाल्छ।"},{"n":6,"prereq":5,"objectives":["विंशोत्तरी दशाको क्रम र १२० वर्षको अवधि सम्झने।","महादशाभित्र अन्तर्दशा निकाल्ने।","त्रिभागी (८० वर्ष) र योगिनी (३६ वर्ष) दशा विंशोत्तरीबाट छुट्याउने।"],"reading":["६.१ विंशोत्तरी दशा","६.२ अन्तर्दशा","६.३ त्रिभागी दशा","६.४ योगिनी दशा"],"example":{"ref":"§६.२","task":"एउटा महादशा लिएर त्यसभित्रका पहिला तीन अन्तर्दशाको अवधि अनुपातबाट निकाल्नुहोस्।"},"selfCheck":["विंशोत्तरीमा शुक्रको महादशा कति वर्षको हुन्छ?","अन्तर्दशा कुन ग्रहबाट सुरु हुन्छ?","त्रिभागी दशाको पूरा चक्र कति वर्षको हुन्छ?"],"links":[{"href":"#dasha-study","label":"दशा तथा अन्तर्दशा स्मरण अभ्यास"},{"href":"../practical/#H1","label":"चिना अभ्यास: जन्मको महादशा, शेष र अन्तर्दशा"}],"revise":"दशा डेकका नजानेका कार्ड र त्रिभागी तालिका फेरि हेर्नुहोस्।","gap":""},{"n":7,"prereq":3,"objectives":["हरेक कुण्डलीमा प्रयोग गर्ने हेर्ने क्रम पालना गर्ने।","बलवान् र कमजोर ग्रहका नियम र खाली भाव हेर्ने तरिका प्रयोग गर्ने।","\"घर बनाएर कहाँ गयो\" अर्थात् भावेश कहाँ गयो भनी विश्लेषण गर्ने।","बार, रङ, दिशा, बार घात र यात्राका परम्परागत नियम छुट्याउने।"],"reading":["७.१ हेर्ने क्रम","७.२ बलवान् र कमजोर ग्रह","७.३ खाली भाव","७.४ पूरा उदाहरण","७.५–७.६ गुरुजीको अभ्यास र याद गर्नुपर्ने कुरा","७.७ भावेश कहाँ गयो","७.८–७.११ अङ्क, रङ, दिशा, बार र यात्रा"],"example":{"ref":"§७.४","task":"अभ्यासको पूरा कुण्डली हेर्ने क्रमअनुसार पढ्नुहोस्: लग्न, लग्नेश, चन्द्र, भावेश, दृष्टि र दशा।"},"selfCheck":["खाली भाव हेर्दा कुन कुरा सबैभन्दा पहिले हेरिन्छ?","भावेश ६, ८ वा १२ मा गएको अर्थ किन सावधानीपूर्वक लिनुपर्छ?","यात्रा प्रसङ्गको चन्द्रवर्ण सामान्य राशिरङ हो कि होइन?"],"links":[{"href":"#bhava-study-1","label":"भाव अध्ययन: भावेश कहाँ गयो (प्रत्येक भावमा)"},{"href":"../practical/#H1","label":"चिना अभ्यास: प्रथम भावका दश चिना"}],"revise":"हेर्ने क्रमलाई एउटा चिनामा पूरा लागू गरी आफ्नो उत्तर समाधानसँग तुलना गर्नुहोस्।","gap":""},{"n":8,"prereq":7,"objectives":["नाता गन्ने तालिका प्रयोग गर्ने।","\"भावात् भावम्\" विधिले एक भावबाट अर्को भाव गन्ने।","पैतृक सम्पत्ति, पारिवारिक संस्कार, सुख, भाइबहिनी, घरजग्गा र शत्रुका सङ्केत छुट्याउने।"],"reading":["८.१ गन्ने तालिका","८.२ भावात् भावम्","८.३–८.४ पैतृक सम्पत्ति र संस्कार","८.५ सुख","८.६ भाइबहिनी","८.७ घर, जग्गा र बसाइ","८.८ शत्रु"],"example":{"ref":"§८.२","task":"बुबाको भावबाट गनेर बुबाको भाइ (काका) को भाव पत्ता लगाउनुहोस्। गन्ती सुरु गर्ने भावलाई एक मान्नुहोस्।"},"selfCheck":["\"भावात् भावम्\" मा गन्ती कुन भावबाट सुरु हुन्छ?","भाइबहिनीका लागि मुख्य भाव कुन हो?","सुखका लागि चौथो भावसँगै कुन ग्रह हेरिन्छ?"],"links":[{"href":"#bhava-study-3","label":"तृतीय भाव"},{"href":"#bhava-study-4","label":"चतुर्थ भाव"},{"href":"#bhava-study-9","label":"नवम भाव"},{"href":"../practical/#H4","label":"चिना अभ्यास: चतुर्थ भाव"},{"href":"../practical/#H3","label":"चिना अभ्यास: तृतीय भाव"}],"revise":"गन्ने तालिका नहेरी पाँचवटा नाताका भाव आफैँ गनेर जाँच्नुहोस्।","gap":""},{"n":9,"prereq":7,"objectives":["स्वभाव, उचाइ, वर्ण, आँखा, बोली, कान र खानपानका परम्परागत सङ्केत छुट्याउने।","तनाव र आठौँ भावका अवरोधका सङ्केत पढ्ने।","कालपुरुषअनुसार भाव र शरीरका अङ्गको सम्बन्ध बताउने।","आयु, मृत्यु र रोगबारे निश्चित दाबी किन नगर्ने भन्ने सीमा बुझ्ने।"],"reading":["९.१–९.६ स्वभाव, शरीर, बोली र खानपान","९.७ तनाव","९.८ अवरोध","९.९ मृत्यु","९.१० रोग","९.१० क कालपुरुष"],"example":{"ref":"§९.१० क","task":"कालपुरुषमा प्रत्येक भावले जनाउने शरीरको भाग तालिकामा भर्नुहोस्।"},"selfCheck":["कालपुरुषमा प्रथम भावले शरीरको कुन भाग जनाउँछ?","बोलीका लागि मुख्य भाव कुन हो?","स्वास्थ्यका सङ्केतलाई चिकित्सकीय निदानको सट्टा किन प्रयोग गर्नु हुँदैन?"],"links":[{"href":"#bhava-study-1","label":"प्रथम भाव"},{"href":"#bhava-study-6","label":"षष्ठ भाव"},{"href":"#bhava-study-8","label":"अष्टम भाव"},{"href":"../practical/#H6","label":"चिना अभ्यास: षष्ठ भाव"}],"revise":"स्वास्थ्य र आयुसम्बन्धी उत्तर लेख्दा निश्चित दाबी हटाएर फेरि लेख्नुहोस्।","gap":""},{"n":10,"prereq":7,"objectives":["द्वितीयेश कहाँ गयो भनी धनका सङ्केत पढ्ने।","परिश्रम, छोटो यात्रा, सवारी, साझेदारी र व्यापारका भाव छुट्याउने।","अनुसन्धान र उत्पादन तथा नवौँ भावको भाग्योदय पढ्ने।"],"reading":["१०.१ द्वितीयेश कहाँ गयो","१०.२–१०.४ परिश्रम, यात्रा र सवारी","१०.५–१०.७ साझेदारी र व्यापार","१०.८ अनुसन्धान र उत्पादन","१०.९ भाग्य र भाग्योदय"],"example":{"ref":"§१०.१","task":"द्वितीयेश प्रत्येक भावमा जाँदा धनको स्रोत कसरी बदलिन्छ भनी तीन भावका लागि लेख्नुहोस्।"},"selfCheck":["षष्ठेश धनभावमा आउँदा कमाइको स्रोत के मानिन्छ?","साझेदारी हेर्न कुन भाव प्रयोग हुन्छ?","भाग्योदयका लागि मुख्य भाव कुन हो?"],"links":[{"href":"#bhava-study-2","label":"द्वितीय भाव"},{"href":"#bhava-study-11","label":"एकादश भाव"},{"href":"#bhava-study-9","label":"नवम भाव"},{"href":"../practical/#H2","label":"चिना अभ्यास: द्वितीय भाव"},{"href":"../practical/#H11","label":"चिना अभ्यास: एकादश भाव"}],"revise":"द्वितीय र एकादश भावका डेकमा नजानेका कार्ड दोहोर्‍याउनुहोस्।","gap":""},{"n":11,"prereq":7,"objectives":["सन्तान र विद्याका परम्परागत सङ्केत पढ्ने।","नवपञ्चक, नाडी र मङ्गल दोषको परिभाषा र अपवाद छुट्याउने।","अन्नप्राशन र व्रतबन्धको समय तथा विवाहको \"को मार्फत\" प्रश्न बुझ्ने।"],"reading":["११.१ सन्तानका संकेत","११.२ नवपञ्चक दोष","११.३ नाडी दोष","११.३ क मङ्गल दोष","११.४ विद्या","११.५ अन्नप्राशन र व्रतबन्ध","११.६ विवाह र माङ्गलिक"],"example":{"ref":"§११.२","task":"दुई राशिबीचको गन्ती गरेर नवपञ्चक सम्बन्ध हो कि होइन जाँच्नुहोस्।"},"selfCheck":["नवपञ्चक भन्नाले कुन राशिगन्ती सम्बन्ध बुझिन्छ?","मङ्गल दोष हेर्दा कुन भावहरू गनिन्छन्?","सन्तानसम्बन्धी फलादेशमा निश्चित दाबी किन गर्नु हुँदैन?"],"links":[{"href":"#bhava-study-5","label":"पञ्चम भाव"},{"href":"#bhava-study-7","label":"सप्तम भाव"},{"href":"../practical/#H5","label":"चिना अभ्यास: पञ्चम भाव"},{"href":"../practical/#H7","label":"चिना अभ्यास: सप्तम भाव"}],"revise":"तीनै दोषका परिभाषा र अपवाद आफ्नै शब्दमा लेखेर तुलना गर्नुहोस्।","gap":""},{"n":12,"prereq":6,"objectives":["उपायको क्रम र ग्रहअनुसार वार, देवता र जप सङ्ख्या चिन्ने।","मन्त्र, न्यास, बीज र जप मालाका आधारभूत कुरा छुट्याउने।","कालसर्प, पितृ र कुलको आशीर्वादबारे गुरुजीको दृष्टिकोण बुझ्ने।","साढेसाती र अढैया गोचरबाट गन्ने।"],"reading":["१२.१ उपायको क्रम","१२.२ वार, देवता र जप संख्या","१२.३–१२.३ ख मन्त्र र माला","१२.४ कालसर्प","१२.५–१२.६ पितृ र दैवी ऊर्जा","१२.७ साढेसाती र अढैया"],"example":{"ref":"§१२.७","task":"जन्मको चन्द्रराशि दिइएपछि शनि कुन-कुन राशिमा हुँदा साढेसाती र अढैया पर्छ गन्नुहोस्।"},"selfCheck":["साढेसाती चन्द्रराशिभन्दा कति राशि अघिदेखि सुरु मानिन्छ?","अढैया कुन-कुन भावको शनि गोचरलाई भनिन्छ?","बुधको जप सङ्ख्यामा स्रोतमा दुई फरक अङ्क किन छन् भनी के गर्ने?"],"links":[{"href":"#upaya-study","label":"ग्रहशान्ति र उपाय स्मरण अभ्यास र चिना अभ्यास"},{"href":"#gochar-study","label":"गोचर तथा व्यावहारिक फलादेश स्मरण अभ्यास"},{"href":"../practical/#H12","label":"चिना अभ्यास: समीक्षा मितिको गोचर (द्वादश भाव)"}],"revise":"साढेसाती गन्ती तीनवटा फरक चन्द्रराशिमा गरी जाँच्नुहोस्।","gap":"§१२.२ को तालिकामा बुध (गुरुजी ८,०००; प्रचलित ९,०००), शुक्र (११,०००; १६,०००) र केतु (७,०००; १७,०००) फरक छन्। परिशिष्ट क अनुसार कक्षामा गुरुजीको हस्तलिखित अङ्क मान्ने; प्रचलित अङ्क टिप्पणीमा। शुक्र र मङ्गलका प्रार्थना मन्त्र नोटमा अझै आएका छैनन्।"},{"n":13,"prereq":3,"objectives":["दिशाअनुसार कोठाको परम्परागत व्यवस्था बताउने।","मूल ढोका, पढ्ने र सुत्ने दिशाका नियम चिन्ने।","माटो हेर्ने तरिका र अक्षता तथा झारफुकसम्बन्धी गुरुजीका टिप्पणी छुट्याउने।"],"reading":["१३.१ दिशाअनुसार कोठा","१३.२ मूल ढोका","१३.३ पढ्ने र सुत्ने","१३.४ माटो हेर्ने तरिका","१३.५ अक्षता र झारफुक"],"example":{"ref":"§१३.१","task":"आफ्नो घरको नक्सा कोरेर प्रत्येक कोठा कुन दिशामा पर्छ लेख्नुहोस् र पाठको तालिकासँग तुलना गर्नुहोस्।"},"selfCheck":["ग्रहका दिशा (अध्याय ३) र वास्तुका दिशाबीच के सम्बन्ध छ?","मूल ढोकाबारे गुरुजीको नियम के छ?","यी नियमलाई निर्माणसम्बन्धी प्राविधिक सल्लाहको सट्टा किन नलिने?"],"links":[{"href":"#vastu-study","label":"वास्तु स्मरण अभ्यास र अष्टमको दिशा: चिना अभ्यास"}],"revise":"अध्याय ३ को ग्रहका दिशा र यो अध्याय सँगै दोहोर्‍याउनुहोस्।","gap":"शौचालयको वास्तु नियम नोटमा अझै आएको छैन।"},{"n":14,"prereq":3,"objectives":["योगको वर्गीकरण बुझ्ने।","पञ्च महापुरुष योग बन्ने सर्त (ग्रह, राशि र केन्द्र) जाँच्ने।","नीचभङ्ग राजयोगका सर्त र अपवाद प्रयोग गर्ने।"],"reading":["१४.१ योगको वर्गीकरण","१४.२ पञ्च महापुरुष राजयोग","१४.३ नीचभङ्ग राजयोग"],"example":{"ref":"§१४.३","task":"नीच ग्रह भएको कुण्डलीमा नीचभङ्गका सर्त एकएक गरी जाँच्नुहोस्; पूरा नभएको सर्त पनि लेख्नुहोस्।"},"selfCheck":["पञ्च महापुरुष योगमा कुन पाँच ग्रह पर्छन्?","पञ्च महापुरुष योगका लागि ग्रह कुन भावमा हुनुपर्छ?","नीचभङ्गको एउटा सर्त मात्र पूरा हुँदा पनि योग बन्छ भन्ने निष्कर्ष किन सावधानीपूर्वक लिने?"],"links":[{"href":"#nichabhanga-study","label":"नीचभङ्ग राजयोग: स्मरण र ५४ चिनामा पाँच तरिका जाँच"},{"href":"#yoga-study","label":"ग्रह युति तथा योग स्मरण अभ्यास"},{"href":"../practical/","label":"चिना अभ्यास: पञ्च महापुरुष उम्मेदवार भएका चिना"}],"revise":"योग डेक र पूरा नभएका सर्त भएका चिना दोहोर्‍याउनुहोस्।","gap":""},{"n":15,"prereq":5,"objectives":["चन्द्रमा, मन र जन्म नक्षत्रको सम्बन्ध बुझ्ने।","नक्षत्रलाई स्वामी ग्रहअनुसार नौ समूहमा राखेर सम्झने।","शास्त्रीय स्रोतबीचका भिन्नता र सम्पादकीय जाँच सूची चिन्ने।"],"reading":["१५.१ आधार","१५.२ सारांश तालिका","१५.३–१५.११ स्वामीअनुसार नक्षत्र","१५.१२ स्रोत र भिन्नता"],"example":{"ref":"§१५.२","task":"आफ्नो जन्म नक्षत्रको स्वामी, गण र सोही स्वामीका अन्य दुई नक्षत्र लेख्नुहोस्।"},"selfCheck":["केतुका तीन नक्षत्र कुन-कुन हुन्?","जन्म नक्षत्र कुन ग्रहको स्थितिबाट निर्धारण हुन्छ?","नक्षत्रका स्वभाववर्णनलाई निश्चित व्यक्तित्व परीक्षणको रूपमा किन नलिने?"],"links":[{"href":"#nakkosh-study","label":"नक्षत्र कोश: देवता, स्वभाव, मुख र चिना अभ्यास"},{"href":"#nakshatra-study","label":"नक्षत्र तथा चरण स्मरण अभ्यास"},{"href":"../akshara-chakra.html","label":"अक्षरचक्र"}],"revise":"परिशिष्ट क का खुला प्रश्नहरू पढी आफ्ना उत्तरमा अनिश्चितता चिनो लगाउनुहोस्।","gap":""}]
const nd=x=>String(x).replace(/\d/g,d=>'०१२३४५६७८९'[d])
const esc=x=>String(x).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]))
const curriculum=document.getElementById('weeks')
curriculum.innerHTML=weeks.map(([name,pages,href,label,q,a],i)=>{
 const d=detail[i],n=i+1,pre=d.prereq?weeks[d.prereq-1]:null
 const links=[[href,label],...d.links.map(l=>[l.href,l.label])].filter((l,k,all)=>all.findIndex(x=>x[0]===l[0])===k)
 return `
<details id="week-${n}" class="study-panel week">
<summary>हप्ता ${nd(n)} · ${name}</summary>
<p class="week-meta">अध्ययन नोट · अध्याय ${nd(n)}${pre?` · पहिले: <a href="#week-${d.prereq}">हप्ता ${nd(d.prereq)} · ${esc(pre[0])}</a>`:''}</p>
<div class="week-grid">
<section class="card week-goals"><h3>यो हप्ता के सिक्ने</h3><ul>${d.objectives.map(o=>`<li>${esc(o)}</li>`).join('')}</ul></section>
<section class="card"><h3>पढ्ने खण्ड</h3><ul class="chips">${d.reading.map(r=>`<li>${esc(r)}</li>`).join('')}</ul></section>
<section class="card"><h3>समाधानसहितको उदाहरण</h3><p><strong>${esc(d.example.ref)}</strong></p><p>${esc(d.example.task)}</p></section>
<section class="card"><h3>आफैँ जाँच</h3><p>${q}</p><details><summary>नमुना उत्तर हेर्नुहोस्</summary><p>${a}</p></details>
<p class="small">थप प्रश्न: उत्तर पहिले आफैँ लेख्नुहोस्, त्यसपछि स्मरण अभ्यास वा अध्ययन नोटसँग मिलाउनुहोस्।</p><ol>${d.selfCheck.map(x=>`<li>${esc(x)}</li>`).join('')}</ol></section>
<section class="card"><h3>अभ्यास र गणक</h3><ul>${links.map(([h,l])=>`<li><a href="${esc(h)}">${esc(l)} →</a></li>`).join('')}</ul></section>
<section class="card"><h3>पुनरावृत्ति</h3><p>${esc(d.revise)}</p></section>
${d.gap?`<section class="card gap" role="note"><h3>अझै नबनेको भाग</h3><p>${esc(d.gap)}</p></section>`:''}
</div>
<div class="week-actions"><label><input type="checkbox" data-week="${n}"> पढेर अभ्यास गरेँ</label>
<nav class="pager" aria-label="हप्ताबीच सर्नुहोस्">${n>1?`<a href="#week-${n-1}">← हप्ता ${nd(n-1)}</a>`:''}${n<15?`<a href="#week-${n+1}">हप्ता ${nd(n+1)} →</a>`:'<a href="#revision">पुनरावृत्ति →</a>'}</nav></div>
</details>`}).join('')

// Keep the former reading lists and links as optional references. The four
// positions retain jd-unit-week-N and the original completion checkboxes.
const courseKey='jd-course-v1'
function courseRead(){
 try { return JSON.parse(localStorage.getItem(courseKey))||{} } catch { return {} }
}
function courseWrite(key,value){
 try {localStorage.setItem(courseKey,JSON.stringify({...courseRead(),[key]:value}))}
 catch {document.querySelector('#weeks .week[open] [data-warning]')?.replaceChildren('उत्तर यस उपकरणमा सुरक्षित भएन।')}
}
const normalizeAnswer=s=>s.trim().normalize('NFC').replace(/[०-९]/g,d=>'०१२३४५६७८९'.indexOf(d))
 .replace(/\s+/g,' ').replace(/\s*[/।:]\s*/g,'/').replace(/\/$/,'')
const stageNames=['बुझौँ','सम्झौँ','प्रयोग गरौँ','आफैँ जाँचौँ']
const pathWeeks=[...curriculum.querySelectorAll('.week')]
function worksheet(week,n,lesson){
 const stage=week.querySelector('[data-stage="2"]')
 const form=stage.querySelector('.attempts')
 const fields=[]
 const progress=stage.querySelector('output')
 const saved=courseRead()
 const key=i=>'week-'+n+':'+i
 function refresh(){
   let count=0
   for(const row of fields){
     row.el.hidden=count<row.i
     if(!row.el.hidden && row.correct) count++
   }
   progress.textContent=count===fields.length?'सबै चरण मिले। अब आफ्नो तर्क लेख्नुहोस्।':
     'चरण '+nd(count+1)+' / '+nd(fields.length)
 }
 lesson.practice.forEach(([prompt,accepted,hint],i)=>{
   const el=document.createElement('div')
   el.className='step-input'
   el.innerHTML=`<label>${nd(i+1)} · ${esc(prompt)}<input type="text" autocomplete="off"></label>
     <button type="button">जाँच्नुहोस्</button><p role="status"></p>
     <details hidden><summary>समाधान हेर्नुहोस्</summary><p>${nd(esc(accepted.split('|')[0]))}</p></details>`
   form.append(el)
   const input=el.querySelector('input'), message=el.querySelector('[role=status]')
   const matches=value=>{
     let answer=normalizeAnswer(value)
     if(prompt.includes('भाव')) answer=answer.replace(/(?:औँ|ौँ)?\s*भाव(?:मा)?$/,'')
     if(prompt.includes('अंश')) answer=answer.replace(/\s*(?:°|अंश)$/,'')
     return accepted.split('|').some(x=>normalizeAnswer(x)===answer)
   }
   const record=saved[key(i)]
   const row={i,el,correct:false}
   fields.push(row)
   if(typeof record?.value==='string'){
     input.value=record.value
     row.correct=record.ok===true&&matches(input.value)
     if(row.correct) message.textContent='✓ मिल्यो।'
   }
   const reveal=el.querySelector('details')
   // A notebook retry starts blank without overwriting the saved attempt on navigation.
   el.retry=()=>{
     input.value=''
     row.correct=false
     message.textContent=''
     reveal.open=false
     reveal.hidden=true
     refresh()
   }
   input.oninput=()=>{
     row.correct=false
     message.textContent=''
     reveal.open=false
     reveal.hidden=true
     courseWrite(key(i),{value:input.value,ok:false})
     refresh()
   }
   function check(){
     if(!input.value.trim()){message.textContent='पहिले आफ्नो उत्तर लेख्नुहोस्।';return}
     if(row.correct)return
     row.correct=matches(input.value)
     message.textContent=row.correct?'✓ मिल्यो।':'फेरि सोच्नुहोस्। '+hint
     reveal.hidden=row.correct
     reveal.open=false
     courseWrite(key(i),{value:input.value,ok:row.correct})
     JD.result('course:'+n+':'+i,row.correct,'हप्ता '+nd(n)+' · '+prompt)
     refresh()
     if(row.correct) fields[i+1]?.el.querySelector('input').focus()
   }
   el.querySelector('button').onclick=check
   input.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();check()}}
 })
 refresh()
}
function carry(week,n){
 if(n!==5&&n!==6)return
 const saved=courseRead()
 const previous=window.coursePath[n-2].practice.map((_,i)=>saved['week-'+(n-1)+':'+i])
 const ready=previous.every(r=>r?.ok&&typeof r.value==='string')
 const text=ready?(n===5?'तपाईंको इष्टकाल · '+nd(previous[3].value)+' → यहाँ ३० विपला छोडेर २२/५२ लिऊँ।':
   'तपाईंले निकालेको भयात '+nd(previous[2].value)+' पला र भभोग '+nd(previous[3].value)+' पला।'):
   'अघिल्लो हिसाब बाँकी छ भने यहाँ दिइएका मानबाट पनि सुरु गर्न सकिन्छ।'
 week.querySelector('.carry span').textContent=text
}
pathWeeks.forEach((week,i)=>{
 const n=i+1,lesson=window.coursePath[i]
 const grid=week.querySelector('.week-grid')
 const resources=document.createElement('details')
 resources.className='course-sources'
 resources.innerHTML='<summary>थप अध्ययन, पुराना अभ्यास र स्रोत</summary>'
 grid.before(resources)
 resources.append(grid)
 const block=document.createElement('div')
 block.className='lesson-flow'
 block.innerHTML=`
   <div class="jd-steps">${stageNames.map((label,k)=>`<button type="button">${nd(k+1)} · ${label}</button>`).join('')}</div>
   <p data-warning role="alert"></p>
   <section data-stage="0">
     <small>${lesson.ref}</small><h3>${lesson.title}</h3>
     <p>${lesson.teach}</p><div class="worked"><b>उदाहरण</b><p>${lesson.example}</p></div>
   </section>
   <section data-stage="1">
     <small>पाठ नहेरी भन्नुहोस्</small><h3>${lesson.recall[0]}</h3>
     <details><summary>सम्झेको कुरा दाँज्नुहोस्</summary><p>${lesson.recall[1]}</p></details>
     <div class="recall-state"><button type="button">फेरि सम्झने</button> <button type="button">सम्झिएँ</button><p role="status"></p></div>
   </section>
   <section data-stage="2">
     <h3>${lesson.given}</h3>
     ${n===5||n===6?`<p class="carry"><span></span> <a href="#week-${n-1}">अघिल्लो हिसाब</a></p>`:''}
     <div class="work-space"><div class="visual-aid"></div>
     <div class="attempts"><output aria-live="polite"></output></div></div>
     <a href="${lesson.tool[0]}">${lesson.tool[1]} →</a>
   </section>
   <section data-stage="3">
     <small>अब कारण खुलाउनुहोस्</small><h3>${lesson.explain}</h3>
     <label>मेरो उत्तर<textarea rows="4" placeholder="के देखियो? कसरी जाँचेँ?"></textarea></label>
     <small>यो उत्तर यही उपकरण र ब्याकअपमा रहन्छ।</small>
     <details><summary>उत्तरको तर्क हेर्नुहोस्</summary><p>${lesson.model}</p></details>
   </section>
   <div class="stage-nav"><button type="button">← अघिल्लो</button><button type="button"></button></div>`
 resources.before(block)
 const textarea=block.querySelector('textarea')
 textarea.value=courseRead()[week.id+':written']||''
 textarea.oninput=()=>courseWrite(week.id+':written',textarea.value)
 const recall=block.querySelector('.recall-state')
 const recallKey=week.id+':recall'
 function paintRating(value){
   recall.querySelectorAll('button').forEach((b,j)=>b.setAttribute('aria-pressed',String(j===value)))
   recall.querySelector('p').textContent=value===0?'आजको योजनामा थपियो।':value===1?'सम्झिएको भनी टिपियो।':''
 }
 paintRating(courseRead()[recallKey])
 recall.querySelectorAll('button').forEach((b,j)=>b.onclick=()=>{
   const k=week.id+':schedule'
   courseWrite(k,JD.schedule(courseRead()[k],j?3:1))
   courseWrite(recallKey,j)
   paintRating(j)
 })
 worksheet(week,n,lesson)
 const steps=block.querySelectorAll('.jd-steps button')
 const [prev,next]=block.querySelectorAll('.stage-nav button')
 const unitKey='jd-unit-'+week.id
 let current=0
 function show(index,persist=true){
   current=Number.isInteger(index)&&index>=0&&index<4?index:0
   steps.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===current)))
   block.querySelectorAll('[data-stage]').forEach((s,j)=>s.hidden=j!==current)
   prev.hidden=current===0
   next.hidden=current===3
   next.textContent=(stageNames[current+1]||'')+' →'
   carry(week,n)
   if(persist) try{localStorage.setItem(unitKey,String(current))}catch{}
 }
 steps.forEach((b,j)=>b.onclick=()=>show(j))
 function move(by){show(current+by);steps[current].focus();block.scrollIntoView({block:'start'})}
 next.onclick=()=>move(1)
 prev.onclick=()=>move(-1)
 week.activate=stage=>{
   if(stage!==undefined)show(stage)
   else carry(week,n)
 }
 try {current=Number(localStorage.getItem(unitKey))}catch{}
 show(current,false)
 week.addEventListener('toggle',()=>{if(week.open)carry(week,n)})
})
