# SPDX-License-Identifier: AGPL-3.0-or-later
"""Writes the sales pages (products, terms, refunds, cancellation, disclaimer) in Nepali and English from one source.

  make_policies.py            writes them with the placeholders showing, for reading
  make_policies.py --publish  refuses to run until the business address and phone below are filled in

The page texts are © Lok Raj Pokhrel, all rights reserved; only this script is under the AGPL.
"""
import math, os, re, sys
ROOT = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..'))
ADDRESS, PHONE = '7053 148A Street, Surrey, BC V3S 2X3, Canada', '+1 604-442-7804'
DATE = ('2026-12-29', '29 December 2026', '२९ डिसेम्बर २०२६')
MAIL = '<a href="mailto:lokpokhrel11@yahoo.com">lokpokhrel11@yahoo.com</a>'
if '--publish' in sys.argv and '[[' in ADDRESS + PHONE: sys.exit('Fill in ADDRESS and PHONE first.')

OWN_USD = {'standard': 59, 'premium': 115, 'full': 189}   # the three lokta janmapatrikā editions
USD_PER_CAD = 0.70   # as in kundali/assets/v2/checkout.js; rounded up to a whole dollar
# (Nepali, English), what is received, when, CAD, NPR, INR
P = [
 ('जन्मपत्रिका PDF', 'Janmapatrikā PDF', 'एघार पानाको PDF: जन्म विवरण, ग्रह स्पष्ट, दश कुण्डली, दशा, बाह्र भाव र KP', 'An eleven-sheet PDF: birth record, planet positions, ten charts, daśās, the twelve houses and KP', 'pdf', 20, 500, 500),
 ('कुण्डली मिलान रिपोर्ट PDF', 'Kuṇḍalī milān (matching) report PDF', 'आठ पानाको PDF: दुवैको विवरण, आठ कूट, दोष र परिहार', 'An eight-sheet PDF: both births, the eight kūṭas, doṣas and parihāras', 'pdf', 20, 500, 500),
 ('वर्षफल PDF', 'Varṣaphala PDF', 'एउटा जन्मदिनदेखि अर्कोसम्मको छ पानाको PDF', 'A six-sheet PDF from one birthday to the next', 'pdf', 25, 700, 700),
 ('शुभकामना कार्ड', 'Greeting card', 'आफ्ना नाम र सन्देशसहितको एउटा चित्र फाइल', 'One picture file with your names and message', 'pdf', 5, 200, 150),
 ('ज्योतिषीका लागि १० PDF को प्याक', 'Pack of ten PDFs for jyotiṣīs', 'आफ्नै नाम र छापमा दश वटा PDF बनाउने कोड', 'A code for ten PDFs under your own name and seal', 'pdf', 40, 1000, 1000),
 ('ज्योतिषी लाइसेन्स', 'Jyotiṣī licence', 'एक वर्षसम्म आफ्नै नाम र छापमा PDF बनाउने कोड; आफैँ नवीकरण हुँदैन', 'A code to make PDFs under your own name and seal for one year; it does not renew by itself', 'pdf', 199, 8000, 6000),
 ('एक प्रश्न, एक उत्तर', 'One question, one answer', 'एउटा प्रश्नको लिखित उत्तर, PDF मा', 'A written answer to one question, as a PDF', 'q', 15, 700, 500),
 ('लिखित फलादेश PDF', 'Written faladeśa PDF', 'कुण्डली हेरेर मैले लेखेको फलादेश', 'A reading of your chart written by me', 'w', 45, 2000, 1500),
 ('चिना समीक्षा', 'Chinā review', 'पुरानो चिनाको गणना जाँच र लिखित टिप्पणी', 'A check of an older chart, with written notes', 'w', 35, 1500, 1500),
 ('नामकरण', 'Naming', 'जन्म नक्षत्रअनुसार नामको सूची, अर्थसहित', 'A list of names by birth nakṣatra, with meanings', 'w', 40, 1500, 1500),
 ('मुहूर्त', 'Muhūrta', 'दुई तीनवटा समय, लिखित टिप्पणीसहित', 'Two or three times, with written notes', 'w', 51, 2100, 1500),
 ('पुरानो चिनाको पुनर्लेखन, डिजिटल', 'Restoration of an old chart, digital', 'पुरानो चिनाको सफा टाइप गरिएको PDF', 'A clean typed PDF of an old chart', 'w', 45, 2000, 1500),
 ('परामर्श, ४५ मिनेट', 'Consultation, 45 minutes', 'Zoom मा कुराकानी', 'A conversation on Zoom', 'c', 75, 3000, 2000),
 ('परामर्श, ६० मिनेट', 'Consultation, 60 minutes', 'Zoom मा कुराकानी र सम्बन्धित PDF', 'A conversation on Zoom, with the related PDF', 'c', 100, 4000, 3000),
 ('हस्तलिखित लोक्ता जन्मपत्रिका, सामान्य', 'Handwritten lokta janmapatrikā, standard', 'छ पाना, करिब १.७ मिटरको रोल, रातो धागोले बाँधिएको', 'Six sheets, a roll of about 1.7 m, tied with red thread', 'h', 80, None, None),
 ('हस्तलिखित लोक्ता जन्मपत्रिका, विशेष', 'Handwritten lokta janmapatrikā, premium', 'छ पाना, करिब १.७ मिटरको रोल, काठको डन्डीमा', 'Six sheets, a roll of about 1.7 m, on a wooden rod', 'h', 150, None, None),
 ('हस्तलिखित लोक्ता जन्मपत्रिका, विस्तृत', 'Handwritten lokta janmapatrikā, full', 'दश पाना, करिब २.९ मिटरको रोल, काठको डन्डीमा', 'Ten sheets, a roll of about 2.9 m, on a wooden rod', 'h', 250, None, None),
 ('हस्तलिखित लोक्ता मिलान पत्र', 'Handwritten lokta matching document', 'विशेष: रङ्गीन किनारा र काठको डन्डी। सामान्य: सादा लोक्ता र रातो धागो', 'Premium: coloured border and wooden rod. Standard: plain lokta and red thread', 'h', '150 / 80', None, None),
 ('पुरानो चिनाको पुनर्लेखन, लोक्तामा', 'Restoration of an old chart, on lokta', 'नयाँ लोक्तामा हातले सारेको: विशेष वा सामान्य', 'Copied by hand onto new lokta: premium or standard', 'h', '150 / 90', None, None),
]
WHEN = {'pdf': ('कोड इमेलमा, प्रायः २४ घण्टाभित्र, ढिलोमा २ दिनभित्र', 'Code by email, usually within 24 hours and at the latest within 2 days'),
        'q': ('इमेलमा, ५ दिनभित्र', 'By email within 5 days'), 'w': ('इमेलमा, १० दिनभित्र', 'By email within 10 days'),
        'c': ('मिलाएको मिति र समयमा; भुक्तानीपछि १४ दिनभित्रको समय दिइन्छ', 'At the agreed date and time; a time within 14 days of payment is offered'),
        'h': ('हुलाकबाट, उत्तर अमेरिकामा मात्र, ६० दिनभित्र; हुलाक खर्च छुट्टै', 'By post within North America only, within 60 days; postage is extra')}
nd = str.maketrans('0123456789', '०१२३४५६७८९')
def comma(n): return f'{n:,}'
def table(ne):
    head = ('सेवा', 'तपाईंले के पाउनुहुन्छ', 'कहिले र कसरी', 'क्यानाडा', 'अमेरिका र अन्य', 'नेपाल', 'भारत') if ne else ('Item', 'What you receive', 'When and how', 'Canada', 'USA and elsewhere', 'Nepal', 'India')
    rows = []
    for n, e, dn, de, w, cad, npr, inr in P:
        us = 'US$' + ' / '.join(str(math.ceil(int(v) * USD_PER_CAD - 1e-9)) for v in str(cad).split(' / '))
        if e.startswith('Handwritten lokta janmapatrikā, '): us = f"US${OWN_USD[e.split(', ')[1]]}"
        a, b, c = f'CA${cad}', f'NPR {comma(npr)}' if npr else '–', f'INR {comma(inr)}' if inr else '–'
        if ne: us = us.translate(nd)
        if ne: a, b, c = a.translate(nd), b.replace('NPR', 'रु').translate(nd), c.replace('INR', 'भा.रु.').translate(nd)
        cells = (dn if ne else de, WHEN[w][0 if ne else 1], a, us, b, c)
        rows.append(f'<tr><th scope="row">{n if ne else e}</th>' + ''.join(f'<td data-label="{h}">{x}</td>' for h, x in zip(head[1:], cells)) + '</tr>')
    return '<div class="table-scroll" tabindex="0" role="region" aria-label="' + ('मूल्य सूची' if ne else 'Price list') + '"><table class="price-table"><thead><tr>' + ''.join(f'<th scope="col">{h}</th>' for h in head) + '</tr></thead><tbody>' + ''.join(rows) + '</tbody></table></div>'

NE, EN = True, False
def seller(ne):
    return (f'<p>बिक्रेता: लोकराज पोख्रेल, ज्योतिष दर्शन र कुण्डली कक्षको नाममा। ठेगाना: {ADDRESS}। फोन: {PHONE}। इमेल: {MAIL}।</p>' if ne else
            f'<p>Seller: Lok Raj Pokhrel, trading as Jyotisha Darshan and Kundali Kaksha. Address: {ADDRESS}. Phone: {PHONE}. Email: {MAIL}.</p>')

PAGES = {
'products': (('सेवा, मूल्य र डेलिभरी', 'Products, prices and delivery'), ('किन्नुअघि थाहा पाउनुपर्ने कुरा: के पाइन्छ, कति पर्छ र कहिले आउँछ।', 'What to know before you buy: what you receive, what it costs and when it arrives.'), [
 (('मूल्य सूची', 'Price list'), lambda ne: table(ne)),
 (('मूल्यमा के पर्छ', 'What the price includes'), lambda ne: (
  '<p>PDF, लिखित काम र परामर्शमा माथिको मूल्य नै पूरा मूल्य हो। अहिले छुट्टै कर लाग्दैन। हुलाकबाट जाने सामानमा हुलाक खर्च छुट्टै लाग्छ; तपाईंको ठेगानाअनुसार त्यो कति हो र जम्मा कति तिर्ने भन्ने तिर्नुअघि नै इमेलमा लेखेर बताइन्छ। भन्सार महसुल लागे पाउने व्यक्तिले तिर्नुपर्छ र त्यो पहिले नै भन्न सकिँदैन। कार्डको मुद्रा फरक भए बैंकले आफ्नो दरमा बदल्छ।</p>' if ne else
  '<p>For PDFs, written work and consultations, the price above is the full price. No separate tax is charged at present. For items sent by post, postage is extra. I tell you by email what it costs to your address, and the total, before you pay. Customs duty, if any, is paid by the person who receives the parcel and cannot be known in advance. If your card is in another currency, your bank converts at its own rate.</p>')),
 (('PDF कसरी खुल्छ', 'How a PDF opens'), lambda ne: (
  '<p>पहिले एपमा कुण्डली बनाएर नमुना निःशुल्क हेर्नुहोस्। तिरेपछि इमेलमा कोड आउँछ। कोड राखेपछि PDF तपाईंकै उपकरणमा बन्छ। कोड र भुक्तानी नम्बर जोगाएर राख्नुहोस्। कोड एउटै कुण्डलीका लागि हो; जन्म विवरण बदले नयाँ किन्नुपर्छ।</p><p>चाहिने कुरा: Safari, Chrome, Edge वा Firefox को हालको संस्करण।</p>' if ne else
  '<p>First make the chart in the app and look at the sample free. After you pay, a code comes by email. When you enter it, the PDF is made on your own device. Keep the code and your payment reference. A code is for one chart; if the birth details change, it is a new purchase.</p><p>You need a current version of Safari, Chrome, Edge or Firefox.</p>')),
 (('निःशुल्क के हो', 'What is free'), lambda ne: (
  '<p>कुण्डली बनाउने, गुण मिलान हेर्ने र पुरानो चिना जाँच्ने सुविधा सबैका लागि निःशुल्क छन्। केही नकिने पनि ती उस्तै चल्छन्।</p>' if ne else
  '<p>Making a chart, seeing the guṇa match and checking an older chart are free for everyone. They work the same if you buy nothing.</p>')),
 (('बिक्रेता', 'Seller'), seller)]),
'terms': (('सेवाका सर्त', 'Terms of service'), ('कुण्डली कक्ष र ज्योतिष दर्शनका सशुल्क सेवा लिँदा लागू हुने सर्त।', 'The terms that apply when you buy something from Kundali Kaksha or Jyotisha Darshan.'), [
 (('बिक्रेता र सम्झौता', 'Seller and contract'), lambda ne: seller(ne) + (
  '<p>तपाईंले तिरेपछि सम्झौता बन्छ। त्यसपछि सेवाको नाम, मूल्य, मिति, डेलिभरीको समय र यी सर्त भएको प्रति इमेलमा पठाइन्छ, ढिलोमा १५ दिनभित्र। सेवा, मूल्य र डेलिभरी <a href="products.html">मूल्य सूचीमा</a> छन्।</p>' if ne else
  '<p>The contract is made when you pay. A copy is then sent by email, at the latest within 15 days, with the item, price, date, delivery time and these terms. Items, prices and delivery times are in the <a href="products.html">price list</a>.</p>')),
 (('भुक्तानी', 'Payment'), lambda ne: (
  '<p>भुक्तानी सम्बन्धित कम्पनीकै पृष्ठमा, वा बैंकबाट सिधै (नेपालमा बैंक ट्रान्सफर, क्यानाडामा Interac e-Transfer) हुन्छ। कार्ड नम्बर मकहाँ आउँदैन। भुक्तानीसँग अर्डर नम्बर वा भुक्तानी नम्बर मात्र पठाउनुहोस्। भुक्तानीको नोटमा जन्म मिति, समय, ठाउँ वा निजी प्रश्न नलेख्नुहोस्। कुनै पनि सेवा आफैँ नवीकरण हुँदैन।</p>' if ne else
  '<p>You pay on the payment company\'s own page, or straight from your bank (a bank transfer in Nepal, Interac e-Transfer in Canada). I do not receive your card number. Please send only your order number or payment reference with it. Please do not write a birth date, time, place or private question in the payment note. Nothing renews by itself.</p>')),
 (('तपाईंले दिने विवरण', 'The details you give'), lambda ne: (
  '<p>कुण्डली तपाईंले दिएको जन्म मिति, समय र स्थानमा भर पर्छ। किन्नुअघि ती जाँच्नुहोस्। अर्को वयस्कको विवरण उहाँको सहमतिले मात्र दिनुहोस्। बालबालिकाको कुण्डली आमाबुबा वा अभिभावकले मात्र माग्न सक्नुहुन्छ।</p>' if ne else
  '<p>A chart depends on the birth date, time and place you give. Check them before you buy. Give another adult\'s details only with their consent. Only a parent or guardian may ask for a child\'s chart.</p>')),
 (('PDF र लिखित काम', 'PDFs and written work'), lambda ne: (
  '<p>किनेको PDF वा लिखित फलादेश तपाईं आफू र परिवारका लागि राख्न, छाप्न र बाँड्न सक्नुहुन्छ। मैले लेखेको पाठको प्रतिलिपि अधिकार मकहाँ रहन्छ; अनुमतिबिना त्यसलाई प्रकाशन वा बिक्री नगर्नुहोस्। प्याक र लाइसेन्स लिने ज्योतिषीले आफ्नो नाम र छापमा बनेका PDF आफ्ना ग्राहकलाई दिन र बेच्न सक्नुहुन्छ।</p>' if ne else
  '<p>You may keep, print and share a PDF or written reading for yourself and your family. Copyright in text I have written stays with me; please do not publish or sell it without permission. A jyotiṣī with a pack or licence may give and sell the PDFs made under their own name and seal to their clients.</p>')),
 (('सफ्टवेयर', 'The software'), lambda ne: (
  '<p>कुण्डली कक्षको कोड GNU AGPL-3.0 वा पछिल्लो संस्करणमा छ। त्यसले दिएका अधिकार यी सर्तले घटाउँदैनन्। <a href="kundali/licences.html">इजाजतपत्र र स्रोत कोड</a>।</p>' if ne else
  '<p>The code of Kundali Kaksha is under the GNU AGPL, version 3 or later. Nothing in these terms reduces the rights it gives you. <a href="../kundali/licences.html">Licence and source code</a>.</p>')),
 (('जिम्मेवारीको सीमा', 'Limits of responsibility'), lambda ne: (
  '<p>म काम सावधानीपूर्वक गर्छु, तर ज्योतिषीय कथन सही हुने ग्यारेन्टी दिँदिनँ। कानुनले दिएसम्म, कुनै सेवासम्बन्धी मेरो जिम्मेवारी त्यस सेवाका लागि तपाईंले तिरेको रकमसम्म सीमित हुन्छ। उपभोक्ता कानुनले दिएका तपाईंका अधिकार यसले घटाउँदैन। <a href="disclaimer.html">ज्योतिषबारे सूचना</a> पनि पढ्नुहोस्।</p>' if ne else
  '<p>I do the work with care, but I do not guarantee that an astrological statement will prove true. As far as the law allows, my responsibility for a service is limited to what you paid for it. This does not reduce the rights that consumer law gives you. Please also read the <a href="disclaimer.html">astrology disclaimer</a>.</p>')),
 (('फिर्ता, रद्द र विवाद', 'Refunds, cancellation and disputes'), lambda ne: (
  '<p><a href="refunds.html">रकम फिर्ता</a> र <a href="cancellation.html">रद्द गर्ने</a> नियम छुट्टै पृष्ठमा छन्। समस्या भए पहिले मलाई लेख्नुहोस्; ५ दिनभित्र जवाफ दिन्छु। यी सर्तमा ब्रिटिस कोलम्बिया, क्यानाडाको कानुन लागू हुन्छ। तपाईं बसेको ठाउँको उपभोक्ता कानुनले दिएका अधिकार पनि कायम रहन्छन्। ब्रिटिस कोलम्बियाका ग्राहकले Consumer Protection BC मा पनि सम्पर्क गर्न सक्नुहुन्छ।</p>' if ne else
  '<p>The rules for <a href="refunds.html">refunds</a> and <a href="cancellation.html">cancellation</a> are on their own pages. If something is wrong, write to me first; I reply within 5 days. The law of British Columbia, Canada, applies to these terms. You also keep the rights that the consumer law of the place where you live gives you. Customers in British Columbia may also contact Consumer Protection BC.</p>'))]),
'refunds': (('रकम फिर्ता', 'Refunds'), ('कहिले रकम फिर्ता हुन्छ, कति र कति दिनमा।', 'When money is returned, how much and how soon.'), [
 (('पूरा रकम फिर्ता', 'Full refund'), lambda ne: (
  '<ul><li>कोडले काम गरेन वा PDF खुलेन र मैले ५ दिनभित्र मिलाउन सकिनँ;</li><li>तपाईंले दिएको विवरण सही हुँदाहुँदै PDF मा गणनाको गल्ती भेटियो र मैले सच्याएको PDF दिन सकिनँ;</li><li>सूचीमा लेखिएको समयमा सेवा आएन र तपाईंले रद्द गर्नुभयो;</li><li>एउटै कुराका लागि दुई पटक तिरियो (दोस्रो रकम फिर्ता);</li><li>मैले परामर्श रद्द गरेँ;</li><li>हुलाकमा सामान हरायो वा बिग्रियो र अर्को पठाउन सकिएन।</li></ul>' if ne else
  '<ul><li>the code did not work or the PDF did not open, and I could not put it right within 5 days;</li><li>the PDF has a calculation mistake although your details were right, and I could not give you a corrected one;</li><li>the item did not arrive in the time shown in the price list and you cancelled;</li><li>you paid twice for the same thing (the second payment is returned);</li><li>I cancelled a consultation;</li><li>a parcel was lost or damaged and could not be replaced.</li></ul>')),
 (('PDF र कोड', 'PDFs and codes'), lambda ne: (
  '<p>कोड पठाइनुअघि रद्द गरे पूरा रकम फिर्ता हुन्छ। कोड प्रयोग भइसकेपछि मन बदलिएको कारणले रकम फिर्ता हुँदैन, किनभने PDF तपाईंकहाँ पुगिसकेको हुन्छ र नमुना पहिले नै निःशुल्क हेर्न सकिन्थ्यो। प्याकमा प्रयोग नभएका PDF को रकम किनेको ३० दिनभित्र माग्न सकिन्छ।</p>' if ne else
  '<p>If you cancel before the code is sent, you get a full refund. Once a code has been used there is no refund for a change of mind, because you already have the PDF and the sample could be seen free beforehand. For a pack, you may ask within 30 days for the price of the PDFs you have not used.</p>')),
 (('लिखित काम र हस्तलिखित काम', 'Written and handwritten work'), lambda ne: (
  '<p>काम सुरु हुनुअघि पूरा रकम फिर्ता हुन्छ। काम सुरु भएपछि तर पठाइनुअघि, भइसकेको कामको हिस्सा घटाएर बाँकी फिर्ता हुन्छ, र त्यो हिस्सा कति हो म लेखेर बताउँछु। पठाइसकेपछि मन बदलिएको कारणले फिर्ता हुँदैन।</p>' if ne else
  '<p>Before work begins, you get a full refund. After it has begun but before it is sent, the refund is reduced by the share of the work already done, and I tell you in writing what that share is. After it is sent, there is no refund for a change of mind.</p>')),
 (('कसरी माग्ने', 'How to ask'), lambda ne: (
  f'<p>{MAIL} मा भुक्तानी नम्बर र कारण लेख्नुहोस्। जन्म विवरण लेख्नु पर्दैन। म ५ दिनभित्र जवाफ दिन्छु। फिर्ता हुने रकम रद्द भएको १५ दिनभित्र, जुन माध्यमबाट तिरिएको थियो त्यसैबाट, कुनै कट्टीबिना पठाइन्छ।</p>' if ne else
  f'<p>Write to {MAIL} with your payment reference and the reason. You need not write any birth details. I reply within 5 days. Money due is returned within 15 days of the cancellation, by the same method you paid with and without deductions.</p>')),
 (('तपाईंको कानुनी अधिकार', 'Your legal rights'), lambda ne: (
  '<p>यो पृष्ठले उपभोक्ता कानुनले दिएका अधिकार घटाउँदैन। जस्तै, ब्रिटिस कोलम्बियामा अनलाइन किनेको कुरा तोकिएको मितिको ३० दिनभित्र पनि नआए सम्झौता रद्द गर्न सकिन्छ। स्वैच्छिक सहयोग खरिद होइन; भूलले पठाइएको भए ३० दिनभित्र लेख्नुहोस्, फिर्ता गरिन्छ।</p>' if ne else
  '<p>This page does not reduce the rights that consumer law gives you. In British Columbia, for example, you may cancel an online purchase that has not been supplied within 30 days of the promised date. A voluntary contribution is not a purchase; if you sent one by mistake, write within 30 days and it will be returned.</p>'))]),
'cancellation': (('रद्द गर्ने र समय सार्ने', 'Cancellation and rescheduling'), ('परामर्श वा अर्डर कसरी रद्द गर्ने वा सार्ने।', 'How to cancel or move a consultation or an order.'), [
 (('परामर्श', 'Consultations'), lambda ne: (
  '<ul><li><strong>२४ घण्टा वा बढी अघि:</strong> निःशुल्क सार्न सकिन्छ, वा रद्द गरेर पूरा रकम फिर्ता लिन सकिन्छ।</li><li><strong>२४ घण्टाभन्दा कम अघि:</strong> एक पटक निःशुल्क सार्न सकिन्छ; रद्द गरे आधा रकम फिर्ता हुन्छ।</li><li><strong>नआएमा:</strong> म १५ मिनेट पर्खिन्छु। त्यसपछि रकम फिर्ता हुँदैन, तर बिरामी वा आकस्मिक अवस्था भए लेख्नुहोस्, नयाँ समय मिलाइन्छ।</li><li><strong>मैले रद्द गरे:</strong> नयाँ समय वा पूरा रकम फिर्ता, जुन तपाईं रोज्नुहुन्छ।</li></ul>' if ne else
  '<ul><li><strong>24 hours or more before:</strong> move it free of charge, or cancel for a full refund.</li><li><strong>Less than 24 hours before:</strong> you may move it once free of charge; if you cancel, half the price is returned.</li><li><strong>If you do not come:</strong> I wait 15 minutes. After that there is no refund, but if you were ill or had an emergency, write to me and we will find a new time.</li><li><strong>If I cancel:</strong> a new time or a full refund, whichever you choose.</li></ul>')),
 (('PDF, लिखित र हस्तलिखित काम', 'PDFs, written and handwritten work'), lambda ne: (
  '<p>कोड पठाइनुअघि वा काम सुरु हुनुअघि जुनसुकै बेला रद्द गर्न सकिन्छ र पूरा रकम फिर्ता हुन्छ। त्यसपछिको नियम <a href="refunds.html">रकम फिर्ता</a> पृष्ठमा छ।</p>' if ne else
  '<p>You may cancel at any time before the code is sent or the work begins, for a full refund. The rules after that are on the <a href="refunds.html">refunds</a> page.</p>')),
 (('कसरी रद्द गर्ने', 'How to cancel'), lambda ne: (
  f'<p>{MAIL} मा भुक्तानी नम्बर लेखेर "रद्द गर्नुहोस्" भने पुग्छ। तपाईंको इमेल पठाएको समय नै सूचनाको समय मानिन्छ। ज्योतिषी लाइसेन्स आफैँ नवीकरण हुँदैन, त्यसैले वर्षको अन्त्यमा केही रद्द गर्नु पर्दैन।</p>' if ne else
  f'<p>An email to {MAIL} with your payment reference and the word "cancel" is enough. The time you send it counts as the time of notice. The jyotiṣī licence does not renew by itself, so there is nothing to cancel at the end of the year.</p>'))]),
'disclaimer': (('ज्योतिषबारे सूचना', 'Astrology disclaimer'), ('यो सेवा के हो र के होइन।', 'What this service is, and what it is not.'), [
 (('परम्परागत मार्गदर्शन', 'Traditional guidance'), lambda ne: (
  '<p>ज्योतिष वैदिक वाङ्मयसँग जोडिएको शास्त्रीय परम्परा हो। यहाँका फलादेश, मिलान, मुहूर्त र वर्षफल शास्त्र र परम्पराले भनेअनुसार, सांस्कृतिक, शैक्षिक र आत्मचिन्तनको प्रयोजनका लागि दिइन्छन्। यी वैज्ञानिक रूपमा प्रमाणित भविष्यवाणी होइनन्। म कुनै घटना हुने वा नहुने ग्यारेन्टी दिँदिनँ।</p>' if ne else
  '<p>Jyotiṣa is a classical Indic tradition. The readings, matching, muhūrta and varṣaphala offered here follow what the texts and the tradition say, and are given for cultural, educational and reflective purposes. They are not scientifically proven predictions. I do not guarantee that any event will or will not happen.</p>')),
 (('गणना र व्याख्या फरक हुन्', 'Calculation and interpretation differ'), lambda ne: (
  '<p>ग्रहको स्थिति खगोलीय गणना हो र त्यसको जाँच हुन सक्छ। त्यसको अर्थ लगाउने नियम परम्पराको कुरा हो, र परम्परा र गुरुअनुसार फरक पर्न सक्छ। गलत जन्म समयले नतिजा बदल्छ।</p>' if ne else
  '<p>The position of a planet is an astronomical calculation and can be checked. The rules for what it means belong to the tradition, and differ between lineages and teachers. A wrong birth time changes the result.</p>')),
 (('विशेषज्ञको सल्लाह', 'Professional advice'), lambda ne: (
  '<p>यहाँको कुनै कुरा स्वास्थ्य, मानसिक स्वास्थ्य, कानुन, कर, लगानी वा सुरक्षासम्बन्धी सल्लाह होइन। त्यस्ता निर्णयका लागि योग्य विशेषज्ञसँग सल्लाह गर्नुहोस्। उपचार वा औषधि ज्योतिषीय कथनका आधारमा सुरु वा बन्द नगर्नुहोस्। तुरुन्त खतरा भए स्थानीय आपत्कालीन नम्बरमा फोन गर्नुहोस्।</p>' if ne else
  '<p>Nothing here is medical, mental health, legal, tax, investment or safety advice. For such decisions, consult a qualified professional. Do not start or stop any treatment or medicine because of an astrological statement. If you are in immediate danger, call your local emergency number.</p>')),
 (('निर्णय तपाईंकै हो', 'The decision is yours'), lambda ne: (
  '<p>विवाह, जागिर, बसाइँसराइ वा अरू कुनै निर्णय तपाईं र तपाईंको परिवारको हो। कम गुण वा कुनै दोषका कारण मात्र कसैलाई अस्वीकार गर्न म भन्दिनँ। डर देखाएर उपाय, रत्न वा पूजा बेचिँदैन।</p>' if ne else
  '<p>Marriage, work, moving and every other decision belong to you and your family. I do not tell anyone to refuse a person only because of a low score or a doṣa. No remedy, gemstone or pūjā is sold here through fear.</p>'))]),
}
STYLE = '<style>.price-table{width:100%;border-collapse:collapse;font-size:.95rem}.price-table th,.price-table td{padding:.55rem .6rem;border-bottom:1px solid var(--line);text-align:start;vertical-align:top}.table-scroll{overflow-x:auto}@media(max-width:700px){.price-table thead{position:absolute;clip-path:inset(50%)}.price-table tr{display:block;padding:.7rem 0;border-bottom:1px solid var(--line)}.price-table th,.price-table td{display:block;border:0;padding:.15rem 0}.price-table td::before{content:attr(data-label) ": ";color:var(--muted)}}</style>'
FOOT = {True: [('products', 'मूल्य र डेलिभरी'), ('terms', 'सेवाका सर्त'), ('refunds', 'रकम फिर्ता'), ('cancellation', 'रद्द गर्ने'), ('disclaimer', 'ज्योतिषबारे सूचना')],
        False: [('products', 'Prices and delivery'), ('terms', 'Terms'), ('refunds', 'Refunds'), ('cancellation', 'Cancellation'), ('disclaimer', 'Astrology disclaimer')]}
links = lambda ne, here='': ''.join(f'<a href="{k}.html"' + (' aria-current="page"' if k == here else '') + f'>{t}</a>' for k, t in FOOT[ne])

def main():
    for ne in (True, False):
        folder = ROOT if ne else os.path.join(ROOT, 'en')
        shell = open(os.path.join(folder, 'privacy.html'), encoding='utf8').read()
        shell = re.sub(r'<!--sales-->.*?<!--/sales-->', '', shell, flags=re.S)
        a, b = shell.index('<main'), shell.index('</main>')
        for key, (title, lead, sections) in PAGES.items():
            t, l = (title[0], lead[0]) if ne else (title[1], lead[1])
            head = re.sub(r'<title>.*?</title>', f'<title>{t} | ' + ('ज्योतिष दर्शन' if ne else 'Jyotisha Darshan') + '</title>' + (STYLE if key == 'products' else ''), shell[:a])
            head = re.sub(r'(<meta name="description" content=")[^"]*', lambda m: m.group(1) + l, head).replace('privacy.html', key + '.html')
            secs = ''.join(f'\n<section class="doc-sec" id="s{i}"><h2>{h[0] if ne else h[1]}</h2>\n{f(ne)}</section>\n' for i, (h, f) in enumerate(sections, 1))
            body = f'<main id="main-content" class="doc-page" tabindex="-1">\n<h1>{t}</h1>\n<p class="doc-lead">{l}</p>\n<p class="doc-updated">' + ('अन्तिम पटक अद्यावधिक · ' if ne else 'Last updated · ') + f'<time datetime="{DATE[0]}">{DATE[2] if ne else DATE[1]}</time></p>\n{secs}'
            foot = shell[b:].replace(' aria-current="page"', '').replace('</div></footer>', links(ne, key) + '</div></footer>')
            open(os.path.join(folder, key + '.html'), 'w', encoding='utf8').write(head + body + foot)
        for f in sorted(os.listdir(folder)):   # the same links in the footer of every other page of the site
            if not f.endswith('.html') or f[:-5] in PAGES: continue
            p = os.path.join(folder, f); s = open(p, encoding='utf8').read()
            s2 = re.sub(r'<!--sales-->.*?<!--/sales-->', '', s, flags=re.S)
            s2 = re.sub(r'(<a href="privacy\.html"[^>]*>[^<]*</a>)(</div>(?:</footer>|<small>))', lambda m: m.group(1) + '<!--sales-->' + links(ne) + '<!--/sales-->' + m.group(2), s2, count=1)
            if s2 != s: open(p, 'w', encoding='utf8').write(s2)
    print('wrote', len(PAGES) * 2, 'pages', '(placeholders still showing)' if '[[' in ADDRESS + PHONE else '')
main()
