// SPDX-License-Identifier: AGPL-3.0-or-later
// Practice cases for चिना जाँच. Generated from cases/data.py; values computed independently with the JPL-based Swiss Ephemeris files.
export const CASES = {
 "offset-1983": {
  "short": [
   "घडीको फरक",
   "Clock difference",
   "घड़ी का अंतर"
  ],
  "title": [
   "पोखरा, १९८३: लग्न मिल्छ, नवांश मिल्दैन",
   "Pokhara, 1983: the lagna agrees, the navāṃśa does not",
   "पोखरा, 1983: लग्न मिलता है, नवांश नहीं"
  ],
  "story": [
   "एक विद्यार्थीले वि.सं. २०४० जेठ २९ (१२ जुन १९८३), दिउँसो २:२० बजे पोखरामा जन्मेका व्यक्तिको चिना ल्याउनुभएको छ। चिना र यो एप दुवैमा लग्न कन्या छ, तर नवांश लग्न फरक छ। चिनामा UTC फरक लेखिएको छैन।",
   "A student brings the chart of someone born in Pokhara on BS 2040 Jeṭh 29 (12 June 1983) at 2:20 in the afternoon. The chart and this calculator both give a Virgo lagna, but the navāṃśa lagna differs. The chart does not say which UTC offset was used.",
   "एक विद्यार्थी पोखरा में वि.सं. 2040 जेठ 29 (12 जून 1983) दोपहर 2:20 बजे जन्मे व्यक्ति की कुंडली लाए हैं। कुंडली और यह ऐप दोनों में लग्न कन्या है, पर नवांश लग्न अलग है। कुंडली में UTC अंतर नहीं लिखा है।"
  ],
  "questions": [
   [
    "पहिलो फरक कुन चरणमा देखिन्छ?",
    "Which step shows the first difference?",
    "पहला अंतर किस चरण में दिखता है?"
   ],
   [
    "कुन एउटा परिवर्तनले चिनाका सबै मान मिलाउँछ?",
    "Which single change makes every value in the chart match?",
    "कौन सा एक परिवर्तन कुंडली के सभी मान मिला देता है?"
   ],
   [
    "१९८३ मा नेपालको मानक समय कति थियो, र चिना बनाउनेले के गर्नुभएको हुन सक्छ?",
    "What was Nepal's standard time in 1983, and what did the chart's author probably do?",
    "1983 में नेपाल का मानक समय क्या था, और कुंडली बनाने वाले ने संभवतः क्या किया?"
   ]
  ],
  "answer": [
   "पहिलो फरक सूर्योदयमा देखिन्छ: चिनामा ०५:१५:४३, गणकमा ०५:००:४३। त्यही १५ मिनेटले इष्टकाल, लग्नको अंश र नवांश लग्न (कन्याबाट सिंह) बदल्छ। UTC +०५:४५ ले चिनाका सबै मान मिलाउँछ। नेपालमा सन् १९८६ अघि +०५:३० चल्थ्यो; चिना बनाउनेले पछिको +०५:४५ पुरानो जन्ममा लगाउनुभएको देखिन्छ। सूर्योदय नै १५ मिनेट पछि लेखिएकाले यो जन्म समयको गल्ती होइन, घडीको फरक हो।",
   "The first difference is the sunrise: 05:15:43 in the chart, 05:00:43 here. Those 15 minutes change the iṣṭakāla, the lagna degree and the navāṃśa lagna (Virgo becomes Leo). A UTC offset of +05:45 makes every value match. Nepal used +05:30 until 1986, so the author seems to have applied the later +05:45 to an older birth. Because the sunrise itself is written 15 minutes later, this is a clock difference, not a wrong birth time.",
   "पहला अंतर सूर्योदय में है: कुंडली में 05:15:43, यहाँ 05:00:43। यही 15 मिनट इष्टकाल, लग्न का अंश और नवांश लग्न (कन्या से सिंह) बदलते हैं। UTC +05:45 से कुंडली के सभी मान मिलते हैं। नेपाल में 1986 से पहले +05:30 चलता था; कुंडली बनाने वाले ने बाद का +05:45 पुराने जन्म पर लगाया लगता है। सूर्योदय ही 15 मिनट बाद लिखा होने से यह जन्म समय की गलती नहीं, घड़ी का अंतर है।"
  ],
  "inputs": {
   "mode": "auto",
   "calendar": "bs",
   "name": "अभ्यास १",
   "place": "Pokhara",
   "bsDate": "2040-02-29",
   "time": "14:20:00",
   "lat": "28.2096",
   "lon": "83.9856",
   "zone": "Asia/Kathmandu",
   "offset": "",
   "ayan": "lahiri",
   "node": "mean",
   "riseMode": "auto"
  },
  "check": {
   "cSource": "hand",
   "cRef": "",
   "cBs": "2040-02-29",
   "cRise": "05:15:43",
   "cIshta": "22/40/42",
   "cLagnaSign": "5",
   "cLagnaDeg": "26/31",
   "cNavamsa": "4",
   "cMoon": "2/13/9",
   "cNak": "5",
   "cPada": "1",
   "cDashaLord": "5",
   "cBalance": "9/2/27"
  }
 },
 "tradition-1990": {
  "short": [
   "परम्पराको फरक",
   "Tradition difference",
   "परंपरा का अंतर"
  ],
  "title": [
   "बेङ्गलुरु, १९९०: समय मिल्छ, दशा शेष एक वर्ष फरक",
   "Bengaluru, 1990: the times agree, the daśā balance is a year apart",
   "बेंगलुरु, 1990: समय मिलता है, दशा शेष एक वर्ष अलग"
  ],
  "story": [
   "१५ अगस्ट १९९०, बिहान ७:४० (IST), बेङ्गलुरु। अर्का ज्योतिषीको चिनामा सूर्योदय र इष्टकाल यो एपसँग मिल्छन्, तर लग्नको अंश, नवांश, चन्द्र स्पष्ट र दशा शेष फरक छन्।",
   "Bengaluru, 15 August 1990, 7:40 in the morning (IST). Another astrologer's chart agrees with this calculator on sunrise and iṣṭakāla, but the lagna degree, navāṃśa, Moon longitude and daśā balance differ.",
   "बेंगलुरु, 15 अगस्त 1990, सुबह 7:40 (IST)। दूसरे ज्योतिषी की कुंडली में सूर्योदय और इष्टकाल इस ऐप से मिलते हैं, पर लग्न का अंश, नवांश, चंद्र स्पष्ट और दशा शेष अलग हैं।"
  ],
  "questions": [
   [
    "समय शृङ्खला कुन चरणसम्म मिल्छ?",
    "How far along the time chain do the values agree?",
    "समय शृंखला किस चरण तक मिलती है?"
   ],
   [
    "कुन परिवर्तनले चिना मिलाउँछ, र त्यो आगत फरक हो कि विधि फरक?",
    "Which change reproduces the chart, and is it an input difference or a method difference?",
    "कौन सा परिवर्तन कुंडली मिलाता है, और वह आगत अंतर है या विधि अंतर?"
   ],
   [
    "नक्षत्र र दशा स्वामी उही हुँदा पनि दशा शेष किन करिब एक वर्ष फरक पर्‍यो?",
    "The nakṣatra and the daśā lord are the same. Why is the balance about a year different?",
    "नक्षत्र और दशा स्वामी वही होने पर भी दशा शेष लगभग एक वर्ष अलग क्यों है?"
   ]
  ],
  "answer": [
   "सूर्योदय र इष्टकाल मिल्छन्; पहिलो फरक लग्नमा छ (चिनामा सिंह २१°१५′, गणकमा सिंह १९°४८′)। रामन अयनांशले चिनाका सबै मान मिलाउँछ, त्यसैले यो विधि फरक हो, जन्म विवरणको गल्ती होइन। यस वर्ष रामन र लाहिरी अयनांशबीच करिब १°२७′ फरक छ। चन्द्र रोहिणीभित्र त्यति नै अगाडि सर्दा नक्षत्रको बाँकी भाग घट्छ, र चन्द्रको १० वर्षे दशाको शेष करिब एक वर्ष कम आउँछ। नवांश लग्न पनि कन्याबाट तुलामा सर्छ।",
   "Sunrise and iṣṭakāla agree; the first difference is the lagna (Leo 21°15′ in the chart, Leo 19°48′ here). The Raman ayanāṃśa makes every value match, so this is a method difference, not an error in the birth details. In this year the Raman and Lahiri ayanāṃśas differ by about 1°27′. Moving the Moon that much further through Rohiṇī shortens the part of the nakṣatra still to run, so the balance of the Moon's 10-year daśā comes out about a year less. The navāṃśa lagna also moves from Virgo to Libra.",
   "सूर्योदय और इष्टकाल मिलते हैं; पहला अंतर लग्न में है (कुंडली में सिंह 21°15′, यहाँ सिंह 19°48′)। रमण अयनांश से कुंडली के सभी मान मिलते हैं, इसलिए यह विधि अंतर है, जन्म विवरण की गलती नहीं। इस वर्ष रमण और लाहिड़ी अयनांश में लगभग 1°27′ का अंतर है। चंद्र रोहिणी में उतना आगे जाने से नक्षत्र का शेष भाग घटता है, और चंद्र की 10 वर्ष की दशा का शेष लगभग एक वर्ष कम आता है। नवांश लग्न भी कन्या से तुला में जाता है।"
  ],
  "inputs": {
   "mode": "auto",
   "calendar": "ad",
   "name": "Practice 2",
   "place": "Bengaluru",
   "date": "1990-08-15",
   "time": "07:40:00",
   "lat": "12.9716",
   "lon": "77.5946",
   "zone": "Asia/Kolkata",
   "offset": "",
   "ayan": "lahiri",
   "node": "mean",
   "riseMode": "auto"
  },
  "check": {
   "cSource": "app",
   "cRef": "",
   "cAd": "1990-08-15",
   "cRise": "06:10:51",
   "cIshta": "3/42/51",
   "cLagnaSign": "4",
   "cLagnaDeg": "21/15",
   "cNavamsa": "6",
   "cMoon": "1/18/42",
   "cNak": "3",
   "cPada": "2",
   "cDashaLord": "3",
   "cBalance": "3/5/23"
  }
 },
 "unresolved-1961": {
  "short": [
   "अधुरो स्रोत",
   "Incomplete source",
   "अधूरा स्रोत"
  ],
  "title": [
   "काठमाडौँ, १९६१: स्रोत अधुरो भएको पुरानो चिना",
   "Kathmandu, 1961: an old chart with an incomplete source",
   "काठमांडू, 1961: अधूरे स्रोत वाली पुरानी कुंडली"
  ],
  "story": [
   "वि.सं. २०१८ असोज ४ (२० सेप्टेम्बर १९६१), काठमाडौँ। परिवारका अनुसार जन्म \"बिहान दस बजेतिर\" भएको हो। पुरानो हस्तलिखित चिनामा लग्न, चन्द्र स्पष्ट, नक्षत्र–पाउ र दशा मात्र छन्; सूर्योदय, इष्टकाल र पञ्चाङ्गको नाम छैन।",
   "Kathmandu, BS 2018 Asoj 4 (20 September 1961). The family remembers the birth as \"around ten in the morning\". The old handwritten chart gives only the lagna, the Moon, the nakṣatra and pāda, and the daśā; it has no sunrise, no iṣṭakāla and no almanac name.",
   "काठमांडू, वि.सं. 2018 असोज 4 (20 सितंबर 1961)। परिवार के अनुसार जन्म \"सुबह लगभग दस बजे\" हुआ। पुरानी हस्तलिखित कुंडली में केवल लग्न, चंद्र स्पष्ट, नक्षत्र–चरण और दशा हैं; सूर्योदय, इष्टकाल और पंचांग का नाम नहीं है।"
  ],
  "questions": [
   [
    "चिना जाँच चलाउनुहोस्। कुनै एउटा परिवर्तनले सबै मान मिलाउँछ?",
    "Run the check. Does any single change make every value match?",
    "कुंडली जाँच चलाएँ। क्या कोई एक परिवर्तन सभी मान मिलाता है?"
   ],
   [
    "\"सबैभन्दा चाँडो\" मा ०९:४० र \"सबैभन्दा ढिलो\" मा १०:४० राखेर फेरि चलाउनुहोस्। लग्न र नवांश कुन समयमा मिल्छन्, र चन्द्र किन मिल्दैन?",
    "Enter 09:40 as the earliest and 10:40 as the latest time and run it again. When do the lagna and navāṃśa match, and why does the Moon not?",
    "\"सबसे पहले\" में 09:40 और \"सबसे बाद में\" 10:40 डालकर फिर चलाएँ। लग्न और नवांश किस समय मिलते हैं, और चंद्र क्यों नहीं?"
   ],
   [
    "निष्कर्षमा पुग्न मूल अभिलेखमा के खोज्नुपर्छ?",
    "What would you look for in the original record before reaching a conclusion?",
    "निष्कर्ष पर पहुँचने के लिए मूल अभिलेख में क्या खोजना चाहिए?"
   ]
  ],
  "answer": [
   "कुनै एक परिवर्तनले सबै मान मिलाउँदैन; नतिजा अनिर्णीत रहन्छ। समय दायरा राख्दा लग्न वृश्चिक ५°१०′ र नवांश सिंह करिब १०:२२ तिर मिल्छन्, तर चन्द्र स्पष्ट दायराभित्र कुनै पनि समयमा मिल्दैन। चिनाको चन्द्र करिब ४६ कला अगाडि छ, जुन जन्म समय, UTC फरक वा अयनांश बदलेर आउँदैन। यो पञ्चाङ्गको फरक ग्रहगणितबाट आएको हुन सक्छ, तर स्रोतमा पञ्चाङ्गको नाम नभएकाले पुष्टि गर्न सकिँदैन। मूल अभिलेखमा पञ्चाङ्गको नाम र वर्ष, सूर्योदय र इष्टकाल, र जन्म समय कसले कसरी टिपेको हो भन्ने खोज्नुहोस्। त्यो नभेटिएसम्म यस चिनालाई अनिर्णीत नै भन्नु उचित हुन्छ।",
   "No single change makes every value match, so the result stays unresolved. With the time range, the lagna (Scorpio 5°10′) and the navāṃśa (Leo) match at about 10:22, but the Moon matches at no time in the range. The chart's Moon is about 46 minutes of arc ahead, which no change of birth time, UTC offset or ayanāṃśa produces. It may come from a different almanac method, but the source does not name the almanac, so this cannot be confirmed. Look in the original record for the almanac's name and year, the sunrise and iṣṭakāla, and who noted the birth time and how. Until those are found, the honest answer is that the chart remains unresolved.",
   "कोई एक परिवर्तन सभी मान नहीं मिलाता; परिणाम अनिर्णीत रहता है। समय दायरा डालने पर लग्न (वृश्चिक 5°10′) और नवांश (सिंह) लगभग 10:22 पर मिलते हैं, पर चंद्र स्पष्ट दायरा में किसी समय नहीं मिलता। कुंडली का चंद्र लगभग 46 कला आगे है, जो जन्म समय, UTC अंतर या अयनांश बदलने से नहीं आता। यह पंचांग की अलग ग्रह गणना से आया हो सकता है, पर स्रोत में पंचांग का नाम न होने से पुष्टि नहीं हो सकती। मूल अभिलेख में पंचांग का नाम और वर्ष, सूर्योदय और इष्टकाल, और जन्म समय किसने कैसे लिखा, यह खोजें। तब तक इस कुंडली को अनिर्णीत कहना ही उचित है।"
  ],
  "inputs": {
   "mode": "auto",
   "calendar": "bs",
   "name": "अभ्यास ३",
   "place": "Kathmandu",
   "bsDate": "2018-06-04",
   "time": "10:00:00",
   "lat": "27.7172",
   "lon": "85.3240",
   "zone": "Asia/Kathmandu",
   "offset": "",
   "ayan": "lahiri",
   "node": "mean",
   "riseMode": "auto"
  },
  "check": {
   "cSource": "hand",
   "cRef": "",
   "cBs": "2018-06-04",
   "cLagnaSign": "7",
   "cLagnaDeg": "5/10",
   "cNavamsa": "4",
   "cMoon": "9/4/55",
   "cNak": "20",
   "cPada": "2",
   "cDashaLord": "2",
   "cBalance": "2/3/14"
  }
 }
};
