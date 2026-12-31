// SPDX-License-Identifier: AGPL-3.0-or-later
// कुण्डलीको एक झलक: three short highlights under the charts, and one open question about this chart. When paid services
// are open, the private consultation and its fees follow. Written the way a person would say it; the placement each one
// rests on is given in small print below it. General traditional associations only: no illness, death, loss or dated
// predictions, and nothing from the private consultation material. Everything is worked out on the device.
import {L, lang, names} from './i18n.js';
import {runningIndex} from './milan-calc.js';

const EXALTED = [0, 1, 9, 5, 3, 11, 6];   // sign of exaltation, Sun to Saturn
const NEAR = 1.25;                        // degrees of lagna in about five minutes of birth time
const DAY = 86400000;

const LAGNA = () => L([
  'मेष लग्न भएकाहरू सोचेर बस्नुभन्दा गरेर हेर्न रुचाउँछन्। सुरु गर्ने आँट छिट्टै आउँछ, तर थालेको काम टुङ्ग्याउन धैर्य चाहिन्छ।',
  'वृष लग्न भएकाहरूलाई हतार मन पर्दैन। एकचोटि मन बनाएपछि सजिलै डगमगाउँदैनन्, तर बदलिनुपर्ने बेला त्यही बानीले रोक्न सक्छ।',
  'मिथुन लग्न भएकाहरूको मन एकैचोटि धेरैतिर दौडिन्छ। कुरा छिटो बुझ्छन् र राम्ररी बुझाउँछन्, तर एउटै काममा लामो समय टिक्न गाह्रो हुन्छ।',
  'कर्कट लग्न भएकाहरू अरूको मन चाँडै बुझ्छन्, तर आफ्नो मन दुखेको सजिलै भन्दैनन्। आफ्ना मान्छेका लागि जति पनि गर्छन्।',
  'सिंह लग्न भएकाहरू जिम्मेवारी लिन डराउँदैनन्। मन ठूलो हुन्छ, तर गरेको कामको कदर नहुँदा भित्रभित्रै चित्त दुख्छ।',
  'कन्या लग्न भएकाहरूको आँखा अरूले नदेखेको सानो कुरामा पनि पुग्छ। काम सफा हुन्छ, तर आफैँप्रति अलि बढी कडा हुन्छन्।',
  'तुला लग्न भएकाहरू दुवै पक्षको कुरा सुन्न सक्छन्, त्यसैले मानिस सल्लाह माग्न आउँछन्। आफ्नै निर्णय गर्नुपर्दा भने समय लाग्छ।',
  'वृश्चिक लग्न भएकाहरू थोरै बोल्छन्, तर धेरै कुरा बुझिसकेका हुन्छन्। विश्वास गर्न समय लाग्छ। गरेपछि भने आधा मनले गर्दैनन्।',
  'धनु लग्न भएकाहरूको नजर टाढासम्म पुग्छ। ठूलो कुरा सोच्न र अरूलाई हौसला दिन जान्दछन्, तर साना कुरा छुट्न सक्छन्।',
  'मकर लग्न भएकाहरू चाँडै जिम्मेवारी बोक्न सिक्छन्। फल ढिलो आए पनि काम छाड्दैनन्, र उमेरसँगै झन् बलिया हुँदै जान्छन्।',
  'कुम्भ लग्न भएकाहरू सबैले मानेको कुरा पनि एकचोटि आफैँ जाँच्छन्। चिनेका मान्छे धेरै हुन सक्छन्, तर मनको कुरा थोरैलाई मात्र भन्छन्।',
  'मीन लग्न भएकाहरू अरूको दुःख आफ्नै जस्तो गरी महसुस गर्छन्। कल्पना गर्ने शक्ति राम्रो हुन्छ, तर "हुँदैन" भन्न गाह्रो पर्छ।',
], [
  'People with an Aries lagna would rather try a thing than sit and think about it. Starting comes easily; finishing takes patience.',
  'People with a Taurus lagna dislike being hurried. Once they decide, little moves them, though the same habit can hold them back when change is due.',
  'People with a Gemini lagna have minds that run in several directions at once. They grasp things fast and explain them well, but staying with one task is harder.',
  'People with a Cancer lagna sense how others feel, yet seldom say when they are hurt themselves. For their own people they will do almost anything.',
  'People with a Leo lagna are not afraid to take charge. They are large-hearted, but it stings quietly when their effort goes unnoticed.',
  'People with a Virgo lagna notice the small thing everyone else missed. Their work is clean, though they can be harder on themselves than on anyone.',
  'People with a Libra lagna can hear both sides, which is why others come to them for advice. Their own decisions take longer.',
  'People with a Scorpio lagna say little and have usually understood a good deal. Trust takes time, but it is never half-hearted.',
  'People with a Sagittarius lagna look a long way ahead. They think big and lift others up, while small details may slip past them.',
  'People with a Capricorn lagna learn early to carry responsibility. They keep going when results are slow, and grow stronger with the years.',
  'People with an Aquarius lagna test for themselves even what everyone accepts. They may know many people, but open up to only a few.',
  'People with a Pisces lagna feel another person\u2019s pain as if it were their own. Their imagination is rich, but saying no is hard.',
], [
  'मेष लग्न वाले लोग बैठकर सोचने से ज़्यादा करके देखना पसंद करते हैं। शुरुआत का साहस जल्दी आता है, पर काम पूरा करने के लिए धैर्य चाहिए।',
  'वृषभ लग्न वाले लोगों को जल्दबाज़ी पसंद नहीं। एक बार मन बना लें तो आसानी से नहीं डगमगाते, पर बदलने का समय आए तो यही आदत रोक सकती है।',
  'मिथुन लग्न वाले लोगों का मन एक साथ कई ओर दौड़ता है। बात जल्दी समझते हैं और अच्छे से समझाते हैं, पर एक ही काम पर देर तक टिकना कठिन होता है।',
  'कर्क लग्न वाले लोग दूसरों का मन जल्दी समझ लेते हैं, पर अपना मन दुखे तो आसानी से नहीं कहते। अपनों के लिए बहुत कुछ कर जाते हैं।',
  'सिंह लग्न वाले लोग ज़िम्मेदारी लेने से नहीं डरते। दिल बड़ा होता है, पर मेहनत की कद्र न हो तो भीतर ही भीतर चुभता है।',
  'कन्या लग्न वाले लोगों की नज़र उस छोटी बात पर भी जाती है जो दूसरों से छूट गई। काम साफ़ होता है, पर अपने प्रति कुछ ज़्यादा ही सख़्त होते हैं।',
  'तुला लग्न वाले लोग दोनों पक्षों की बात सुन सकते हैं, इसलिए लोग उनसे सलाह लेने आते हैं। अपना निर्णय लेने में उन्हें समय लगता है।',
  'वृश्चिक लग्न वाले लोग कम बोलते हैं, पर बहुत कुछ समझ चुके होते हैं। विश्वास करने में समय लगता है। करते हैं तो आधे मन से नहीं।',
  'धनु लग्न वाले लोगों की नज़र दूर तक जाती है। बड़ा सोचना और दूसरों का हौसला बढ़ाना जानते हैं, पर छोटी बातें छूट सकती हैं।',
  'मकर लग्न वाले लोग जल्दी ही ज़िम्मेदारी उठाना सीख जाते हैं। फल देर से आए तब भी काम नहीं छोड़ते, और उम्र के साथ और मज़बूत होते हैं।',
  'कुंभ लग्न वाले लोग सबकी मानी हुई बात को भी एक बार ख़ुद जाँचते हैं। जान-पहचान बहुत हो सकती है, पर मन की बात कम लोगों से कहते हैं।',
  'मीन लग्न वाले लोग दूसरों का दुख अपने दुख जैसा महसूस करते हैं। कल्पना शक्ति अच्छी होती है, पर "नहीं" कहना कठिन लगता है।',
]);

// Work, by the house the lord of the tenth sits in.
const WORK = () => L([
  'काममा आफ्नै छाप चाहिन्छ। अरूले भनेको मात्र गर्दा मन बस्दैन। आफैँले थालेको काममा बल देखिन्छ।',
  'बोली र भरोसा नै यहाँ कामको पुँजी हो। पढाउने, सल्लाह दिने, लेनदेन वा परिवारसँग जोडिएको काम मिल्न सक्छ।',
  'यहाँ काम सीप र पहलबाट बन्छ। लेख्ने, बोल्ने, बेच्ने वा आफैँ अघि सर्नुपर्ने ठाउँमा बाटो खुल्न सक्छ।',
  'काम र घर एकअर्काबाट टाढा जाँदैनन्। शिक्षा, घरजग्गा वा आफ्नै ठाउँबाट गरिने काम मिल्न सक्छ।',
  'सिर्जना गर्न नपाए काममा मन छिट्टै थाक्छ। सिकाउने, सल्लाह दिने वा नयाँ कुरा बनाउने काम मिल्न सक्छ।',
  'अरूले झन्झट मानेको काम मिलाउन सक्नु यहाँको बल हो। सेवा वा प्रतिस्पर्धाको क्षेत्रमा यो खुलेर देखिन सक्छ।',
  'यहाँ एक्लै दौडिनुभन्दा सही मान्छेसँग हिँड्दा काम फस्टाउँछ। साझेदारी वा मानिस भेटिरहनुपर्ने काम मिल्न सक्छ।',
  'कामको बाटो सधैँ सिधा नहुन सक्छ, तर हरेक मोडले नयाँ सीप दिन्छ। खोज र अनुसन्धानको काम मिल्न सक्छ।',
  'राम्रो गुरु वा अग्रजको साथले काममा ठूलो फरक पार्न सक्छ। शिक्षा, कानुन, धर्म वा टाढाको ठाउँसँग जोडिएको काम मिल्न सक्छ।',
  'यहाँ काम नै चिनारी बन्न सक्छ। जिम्मेवारी खोज्दै आउँछ, र मानिसले नाम पनि कामबाटै सम्झन्छन्।',
  'यहाँ काम चिनजानबाट अघि बढ्छ। सही साथी र समूह भेटिए एक्लैले वर्षौँ लाग्ने बाटो छोटो हुन सक्छ।',
  'काम जन्मठाउँभन्दा टाढा वा पर्दापछाडि फस्टाउन सक्छ। विदेश, सेवा संस्था वा एकान्तमा गरिने काम मिल्न सक्छ।',
], [
  'Work needs a personal stamp here. Only following orders will not satisfy; strength shows in what one starts oneself.',
  'A good word and people\u2019s trust are the real capital here. Teaching, advising, finance or work tied to the family may suit.',
  'Work grows out of skill and initiative here. Writing, speaking, selling or anything that needs a first step may open the way.',
  'Work and home do not stay far apart here. Teaching, property or work done from one\u2019s own place may suit.',
  'Without something to create, work soon feels tiring. Teaching, advising or making new things may suit.',
  'The gift here is sorting out what others find a nuisance. It may show best in service or in competitive fields.',
  'Work does better beside the right person than in a race alone. Partnership, or work spent meeting people, may suit.',
  'The path of work may not run straight, but each turn teaches a new skill. Research and careful investigation may suit.',
  'A good teacher or senior can make a great difference here. Education, law, dharma or work tied to distant places may suit.',
  'Work itself can become the identity here. Responsibility comes looking, and people remember the name by the work.',
  'Work moves forward through people one knows. The right friends and groups can shorten a road that takes years alone.',
  'Work may flourish far from the birthplace or behind the scenes. Life abroad, service institutions or quiet, solitary work may suit.',
], [
  'काम में अपनी छाप चाहिए। केवल दूसरों का कहा करने से मन नहीं लगता। ख़ुद शुरू किए काम में बल दिखता है।',
  'बोली और भरोसा ही यहाँ काम की पूँजी है। पढ़ाने, सलाह देने, लेन-देन या परिवार से जुड़ा काम अनुकूल हो सकता है।',
  'यहाँ काम कौशल और पहल से बनता है। लिखने, बोलने, बेचने या ख़ुद आगे बढ़ने वाली जगह पर रास्ता खुल सकता है।',
  'काम और घर एक-दूसरे से दूर नहीं जाते। शिक्षा, घर-ज़मीन या अपनी जगह से किया जाने वाला काम अनुकूल हो सकता है।',
  'सृजन का मौका न मिले तो काम में मन जल्दी थक जाता है। सिखाने, सलाह देने या नई चीज़ें बनाने का काम अनुकूल हो सकता है।',
  'जिस काम को दूसरे झंझट मानते हैं, उसे सुलझा लेना यहाँ का बल है। सेवा या प्रतियोगिता के क्षेत्र में यह खुलकर दिख सकता है।',
  'यहाँ अकेले दौड़ने से अच्छा है सही व्यक्ति के साथ चलना। साझेदारी या लोगों से मिलने-जुलने वाला काम अनुकूल हो सकता है।',
  'काम का रास्ता हमेशा सीधा न हो, पर हर मोड़ नया कौशल देता है। खोज और अनुसंधान का काम अनुकूल हो सकता है।',
  'अच्छे गुरु या वरिष्ठ का साथ काम में बड़ा फ़र्क ला सकता है। शिक्षा, क़ानून, धर्म या दूर के स्थान से जुड़ा काम अनुकूल हो सकता है।',
  'यहाँ काम ही पहचान बन सकता है। ज़िम्मेदारी ख़ुद चलकर आती है, और लोग नाम भी काम से ही याद रखते हैं।',
  'यहाँ काम जान-पहचान से आगे बढ़ता है। सही मित्र और समूह मिल जाएँ तो बरसों का रास्ता छोटा हो सकता है।',
  'काम जन्मस्थान से दूर या परदे के पीछे फल-फूल सकता है। विदेश, सेवा संस्था या एकांत में किया जाने वाला काम अनुकूल हो सकता है।',
]);

// Learning, for anyone under 18, by the house the lord of the fifth sits in.
const LEARN = () => L([
  'आफैँ गरेर हेर्न पाउँदा सिकाइ छिटो हुन्छ। धेरै निर्देशनभन्दा अलिकति छुटले बढी काम गर्न सक्छ।',
  'सुनेर र बोलेर सिकेको कुरा लामो समय रहन्छ। घरमा सुनिने कथा, श्लोक र गीत राम्रो सुरुवात हुन सक्छन्।',
  'हात चलाउन पाउँदा पढाइमा पनि मन लाग्छ। लेख्ने, चित्र कोर्ने, बजाउने वा बोल्ने सीप चाँडै देखिन सक्छ।',
  'मन ढुक्क भएको ठाउँमा पढाइ राम्रो हुन्छ। यहाँ विद्यालयजत्तिकै घरको वातावरणले पनि फरक पार्न सक्छ।',
  'सिक्ने इच्छा यहाँ भित्रैबाट आउँछ। मन परेको विषय भेटिए बारम्बार सम्झाइरहनु नपर्न सक्छ।',
  'थोरै थोरै, तर दिनहुँ गरेको अभ्यासले यहाँ ठूलो काम गर्छ। सुरुमा गाह्रो लागेको विषय नै पछि बलियो हुन सक्छ।',
  'साथीसँग मिलेर सिक्दा मन खुल्छ। एक्लै पढ्नुभन्दा छलफल र सँगै गरिने कामले बढी सघाउन सक्छ।',
  '"किन?" भन्ने प्रश्न यहाँ धेरै आउन सक्छ। जवाफ सिधै दिनुभन्दा सँगै खोज्दा सिकाइ गहिरो हुन्छ।',
  'राम्रो शिक्षक भेटिए सिकाइ फस्टाउँछ। कथा, यात्रा र ठूला प्रश्नले मन तान्न सक्छन्।',
  'लक्ष्य देखिएपछि मेहनत आफैँ आउँछ। सानो जिम्मेवारी र समयमै पाएको स्याबासीले हौसला बढाउन सक्छ।',
  'समूहमा सिक्दा उत्साह आउँछ। मिल्ने साथी, टोली वा क्लबले सुतेको रुचि जगाउन सक्छन्।',
  'आफ्नै गतिमा, शान्त ठाउँमा सिक्न मन लाग्न सक्छ। चुपचाप बसेको बेला पनि कल्पनाले काम गरिरहेको हुन्छ।',
], [
  'Learning is quick when there is a chance to try things first-hand. A little freedom may do more than many instructions.',
  'What is learnt by listening and speaking stays for a long time. Stories, verses and songs at home may be a good beginning.',
  'When the hands are busy, the mind settles to study. Writing, drawing, music or speaking may show early.',
  'Study goes well where the heart feels safe. The mood at home may matter as much as the school.',
  'The wish to learn comes from within here. Once a favourite subject is found, reminders may not be needed.',
  'A little practice every day does great work here. The subject that felt hard at first may become the strong one.',
  'Learning opens up in company. Talking things over and working together may help more than studying alone.',
  'The question \u201cwhy?\u201d may come up often. Looking for the answer together teaches more than simply giving it.',
  'Learning blossoms with the right teacher. Stories, journeys and big questions may hold the attention.',
  'Effort comes by itself once a goal is in sight. A small responsibility and timely praise may lift the spirits.',
  'Learning in a group brings enthusiasm. Good friends, a team or a club may wake up a sleeping interest.',
  'Learning at one\u2019s own pace, in a quiet place, may suit best. Even in silence the imagination is at work.',
], [
  'ख़ुद करके देखने का मौका मिले तो सीखना जल्दी होता है। बहुत निर्देशों से ज़्यादा थोड़ी छूट काम कर सकती है।',
  'सुनकर और बोलकर सीखी बात देर तक रहती है। घर में सुनी कहानियाँ, श्लोक और गीत अच्छी शुरुआत हो सकते हैं।',
  'हाथ चलाने को मिले तो पढ़ाई में भी मन लगता है। लिखने, चित्र बनाने, बजाने या बोलने का कौशल जल्दी दिख सकता है।',
  'जहाँ मन निश्चिंत हो वहाँ पढ़ाई अच्छी होती है। यहाँ विद्यालय जितना ही घर का माहौल भी फ़र्क ला सकता है।',
  'सीखने की इच्छा यहाँ भीतर से आती है। मनपसंद विषय मिल जाए तो शायद बार-बार याद दिलाना न पड़े।',
  'थोड़ा-थोड़ा, पर रोज़ का अभ्यास यहाँ बड़ा काम करता है। शुरू में कठिन लगा विषय ही आगे मज़बूत हो सकता है।',
  'मित्रों के साथ सीखने में मन खुलता है। अकेले पढ़ने से ज़्यादा चर्चा और साथ किया काम मदद कर सकता है।',
  '"क्यों?" का सवाल यहाँ बहुत आ सकता है। सीधे जवाब देने से साथ मिलकर खोजना ज़्यादा सिखाता है।',
  'अच्छा शिक्षक मिल जाए तो सीखना खिल उठता है। कहानियाँ, यात्राएँ और बड़े सवाल मन खींच सकते हैं।',
  'लक्ष्य दिख जाए तो मेहनत अपने आप आती है। छोटी ज़िम्मेदारी और समय पर मिली शाबाशी हौसला बढ़ा सकती है।',
  'समूह में सीखने से उत्साह आता है। अच्छे मित्र, टोली या क्लब सोई हुई रुचि जगा सकते हैं।',
  'अपनी गति से, शांत जगह पर सीखना अच्छा लग सकता है। चुप बैठे समय भी कल्पना काम कर रही होती है।',
]);

// The running mahādaśā, by the house its graha sits in. The wording suits any age.
const NOW = () => L([
  'ध्यान आफैँतिर फर्किने समय हो। अब कता जाने भन्ने प्रश्न मनमा बारम्बार आउन सक्छ।',
  'घरपरिवार, बोली र जोगाउने बानीमा ध्यान जाने समय हो। भनेको एउटा कुराले पनि ठूलो फरक पार्न सक्छ।',
  'पहल गर्ने समय हो। आँट गरेर थालेको सानो कामले पनि नयाँ बाटो खोल्न सक्छ।',
  'घर र मनको शान्ति केन्द्रमा आउने समय हो। आफू कहाँ सबैभन्दा ढुक्क हुन्छु भन्ने कुरा खुल्दै जान सक्छ।',
  'सिक्ने र केही नयाँ बनाउने इच्छा बढ्ने समय हो। छुटेको कुनै रुचि फेरि ब्युँतिन सक्छ।',
  'मेहनत माग्ने समय हो। अल्झिएका कुरा एकएक गरी मिलाउँदै जाँदा आत्मविश्वास बढ्न सक्छ।',
  'नजिकका मानिसले बाटो देखाउने समय हो। कसलाई कति साथ दिने भन्ने कुरा सिकिन्छ।',
  'भित्रभित्रै धेरै कुरा बदलिने समय हो। पुरानो बानी छुट्दै जाँदा आफूलाई नयाँ ढङ्गले चिन्न सकिन्छ।',
  'गुरु, यात्रा र विश्वासले डोर्‍याउने समय हो। लामो समयदेखि मनमा रहेको प्रश्नको जवाफ खोज्न मन लाग्न सक्छ।',
  'जिम्मेवारी बढ्ने समय हो। अहिले गरेको मेहनत अरूको आँखामा पर्न सक्छ।',
  'साथी र समूहबाट कुरा अघि बढ्ने समय हो। कसको साथ रोज्ने भन्ने कुराले ठूलो अर्थ राख्न सक्छ।',
  'अलि पछि हटेर सोच्ने समय हो। टाढाको ठाउँ, एकान्त वा साधनाले मन तान्न सक्छ।',
], [
  'Attention turns inward in these years. The question of where to go next may keep coming back.',
  'Family, speech and the habit of saving come into view. Even one thing said may make a great difference.',
  'These are years for taking the first step. Even a small thing begun with courage may open a new path.',
  'Home and peace of mind move to the centre. It may slowly become clear where one feels most at ease.',
  'The wish to learn and to make something new grows. An interest once dropped may wake up again.',
  'These years ask for effort. Sorting out tangled matters one by one may build confidence.',
  'People close by show the way in these years. One learns how much of oneself to give, and to whom.',
  'Much changes quietly on the inside. As old habits fall away, one may come to know oneself anew.',
  'Teachers, journeys and faith lead the way. A question carried for a long time may ask for its answer.',
  'Responsibility grows in these years. Effort made now may catch the eye of others.',
  'Things move through friends and groups. Whose company one chooses may matter a great deal.',
  'A time to step back a little and think. Distant places, solitude or spiritual practice may call.',
], [
  'ध्यान अपनी ओर लौटने का समय है। अब किधर जाना है, यह सवाल मन में बार-बार आ सकता है।',
  'परिवार, बोली और बचाने की आदत पर ध्यान जाने का समय है। कही हुई एक बात भी बड़ा फ़र्क ला सकती है।',
  'पहल करने का समय है। साहस से शुरू किया छोटा काम भी नया रास्ता खोल सकता है।',
  'घर और मन की शांति केंद्र में आने का समय है। मन सबसे निश्चिंत कहाँ रहता है, यह धीरे-धीरे साफ़ हो सकता है।',
  'सीखने और कुछ नया बनाने की इच्छा बढ़ने का समय है। छूटी हुई कोई रुचि फिर जाग सकती है।',
  'मेहनत माँगने वाला समय है। उलझी बातें एक-एक कर सुलझाने से आत्मविश्वास बढ़ सकता है।',
  'पास के लोगों से रास्ता मिलने का समय है। किसका कितना साथ देना है, यह सीखने को मिलता है।',
  'भीतर ही भीतर बहुत कुछ बदलने का समय है। पुरानी आदतें छूटते-छूटते ख़ुद को नए ढंग से पहचाना जा सकता है।',
  'गुरु, यात्रा और विश्वास के राह दिखाने का समय है। लंबे समय से मन में रहे सवाल का जवाब खोजने का मन हो सकता है।',
  'ज़िम्मेदारी बढ़ने का समय है। अभी की मेहनत दूसरों की नज़र में आ सकती है।',
  'मित्रों और समूह से बात आगे बढ़ने का समय है। किसका साथ चुना जाए, यह बहुत मायने रख सकता है।',
  'थोड़ा पीछे हटकर सोचने का समय है। दूर का स्थान, एकांत या साधना मन को खींच सकती है।',
]);

// What the next mahādaśā may touch, by house; used in the closing question.
const HOUSE = () => L(
  ['आफ्नै जीवनको दिशा', 'परिवार र बचत', 'आँट र सीप', 'घर र मनको शान्ति', 'विद्या र सिर्जना', 'दैनिक मेहनत र सेवा', 'नजिकका सम्बन्ध', 'भित्री बानी र सोच', 'भाग्य र विश्वास', 'काम र पहिचान', 'साथी र लाभ', 'टाढाको ठाउँ र साधना'],
  ['one\u2019s own direction in life', 'family and savings', 'courage and skill', 'home and peace of mind', 'learning and creativity', 'daily effort and service', 'close relationships', 'inner habits and thinking', 'fortune and faith', 'work and standing', 'friends and gains', 'distant places and spiritual practice'],
  ['अपने जीवन की दिशा', 'परिवार और बचत', 'साहस और कौशल', 'घर और मन की शांति', 'विद्या और सृजन', 'रोज़ की मेहनत और सेवा', 'नज़दीकी संबंध', 'भीतर की आदतें और सोच', 'भाग्य और विश्वास', 'काम और पहचान', 'मित्र और लाभ', 'दूर के स्थान और साधना']);
const NTH = () => L(['प्रथम', 'द्वितीय', 'तृतीय', 'चतुर्थ', 'पञ्चम', 'षष्ठ', 'सप्तम', 'अष्टम', 'नवम', 'दशम', 'एकादश', 'द्वादश'],
  ['first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth', 'eleventh', 'twelfth'],
  ['प्रथम', 'द्वितीय', 'तृतीय', 'चतुर्थ', 'पंचम', 'षष्ठ', 'सप्तम', 'अष्टम', 'नवम', 'दशम', 'एकादश', 'द्वादश']);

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
    const {planets} = names(), area = HOUSE(), nth = NTH();
    const age = (Date.now() - p.born.utc) / (365.25 * DAY), child = age < 18;
    const lordOf = h => { const i = p.houses[h - 1].lord; return {i, name: lang === 'en' && i < 2 ? 'the ' + planets[i] : planets[i], house: p.all[i].house, sign: p.all[i].sign}; };
    const strong = o => (o.i < 7 && EXALTED[o.i] === o.sign) || p.houses[o.house - 1].lord === o.i;
    const cap = t => t[0].toUpperCase() + t.slice(1);

    const the = i => lang === 'en' && i < 2 ? 'the ' + planets[i] : planets[i];
    // Each item: title, what it says, and in small print the placement it rests on.
    const items = [[L('स्वभाव', 'Character', 'स्वभाव'), LAGNA()[Math.floor(p.position[0] / signSize)]]];

    // Work for adults; learning for anyone under 18.
    const of = child ? 5 : 10, two = lordOf(of);
    items.push([child ? L('विद्या र रुचि', 'Learning', 'विद्या और रुचि') : L('काम', 'Work', 'काम'), (child ? LEARN() : WORK())[two.house - 1],
      L(`आधार: ${nth[of - 1]} भावको स्वामी ${two.name} ${nth[two.house - 1]} भावमा${strong(two) ? ', बलियो राशिमा' : ''}`,
        `Basis: ${two.name}, lord of the ${nth[of - 1]} house, in the ${nth[two.house - 1]}${strong(two) ? ', in a strong sign' : ''}`,
        `आधार: ${nth[of - 1]} भाव का स्वामी ${two.name} ${nth[two.house - 1]} भाव में${strong(two) ? ', बली राशि में' : ''}`)]);

    const list = p.periods?.dashaRows || [], now = Date.now(), at = age < 110 ? runningIndex(list, now) : -1;
    const next = at >= 0 ? list[at + 1] : null, graha = n => dashaOrder[(Math.floor(p.step / 4) + n) % 9];
    const year = d => { const ad = new Date(p.born.local(d.end)).getUTCFullYear(), bs = lang === 'ne' && /वि\.सं\. ([०-९]{4})/.exec(d.endText)?.[1]; return L(bs ? 'वि.सं. ' + bs : 'ई.सं. ' + nep(ad), String(ad), String(ad)); };
    if (at >= 0) {
      const d = list[at], g = graha(at), house = p.all[g].house;
      items.push([L('अहिलेको समय', 'Now', 'अभी का समय'), NOW()[house - 1],
        L(`आधार: ${year(d)} सम्म ${d.name}को महादशा, ${d.name} ${nth[house - 1]} भावमा`,
          `Basis: ${d.name} mahādaśā until ${year(d)}, with ${the(g)} in the ${nth[house - 1]} house`,
          `आधार: ${year(d)} तक ${d.name} की महादशा, ${d.name} ${nth[house - 1]} भाव में`)]);
    }

    const head = el('h3', null, L('यो कुण्डलीको एक झलक', 'A glimpse of this chart', 'इस कुंडली की एक झलक'));
    head.id = 'jhalakTitle'; box.append(head);
    const ul = el('ul', 'jhalak-list');
    for (const [title, text, basis] of items) { const li = el('li'); li.append(el('strong', null, title), el('p', null, text)); if (basis) li.append(el('p', 'jhalak-basis', basis)); ul.append(li); }
    box.append(ul);

    // One open question about this chart: a change of mahādaśā within three years, else marriage, else studies.
    // It stays when paid services are switched off; only the offer below it goes.
    const seven = lordOf(7), soon = next && list[at].end - now < 3 * 365.25 * DAY;
    box.append(el('p', 'jhalak-ask', soon
      ? L(`${year(list[at])} मा ${next.name}को महादशा सुरु हुन्छ। त्यसले ${area[p.all[graha(at + 1)].house - 1]}मा के फरक ल्याउला?`,
          `The ${next.name} mahādaśā begins in ${year(list[at])}. What might it change in ${area[p.all[graha(at + 1)].house - 1]}?`,
          `${year(list[at])} में ${next.name} की महादशा शुरू होगी। वह ${area[p.all[graha(at + 1)].house - 1]} में क्या बदलाव ला सकती है?`)
      : child ? L('सिक्ने ढङ्ग त देखियो। तर मन सबैभन्दा धेरै रम्ने सीप कुन होला?', 'That is how learning comes. But which skill will bring the most joy?', 'सीखने का ढंग तो दिख गया। पर मन सबसे ज़्यादा किस कौशल में रमेगा?')
      : L(`विवाह र साझेदारीको कुरा भने अझै बाँकी छ। त्यसको स्वामी ${seven.name} ${nth[seven.house - 1]} भावमा बसेको छ। यसले के सङ्केत गर्ला?`,
          `Marriage and partnership are still to be read. Their lord, ${seven.name}, sits in the ${nth[seven.house - 1]} house. What might that point to?`,
          `विवाह और साझेदारी की बात अभी बाकी है। उनका स्वामी ${seven.name} ${nth[seven.house - 1]} भाव में बैठा है। यह क्या संकेत देता होगा?`)));
    const more = el('div', 'jhalak-more');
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
    box.append(el('p', 'jhalak-note', L('यो सानो झलक मात्र हो। पूरा कुण्डली हेर्दा अर्थ अझ खुल्छ, र कतै फेरिन पनि सक्छ। परम्परागत मान्यता हो, निश्चित भविष्यवाणी होइन।', 'This is only a glimpse. Reading the whole chart makes the meaning fuller, and may change it in places. These are traditional associations, not fixed predictions.', 'यह केवल एक झलक है। पूरी कुंडली देखने पर अर्थ और खुलता है, और कहीं बदल भी सकता है। ये पारंपरिक मान्यताएँ हैं, निश्चित भविष्यवाणी नहीं।')
      + (edge ? L(' लग्न राशिको सीमानजिक छ; जन्म समय केही मिनेट फरक भए यो बदलिन सक्छ।', ' The lagna is near the edge of its sign, so a few minutes of difference in birth time can change this.', ' लग्न राशि की सीमा के पास है; जन्म समय में कुछ मिनट के अंतर से यह बदल सकता है।') : '')));
    box.hidden = false;
  }
}
