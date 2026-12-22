// Pure whole-sign interpretation. No birth record or personal identifier is needed.
import {scope} from './house-scope.mjs'
import {aspects} from './aspects.mjs'
import {facts,strength,nums,planets,topics,lord,element} from './chart-facts.mjs'
import {mahadashas,DASHA_ORDER,DASHA_YEARS} from './milan-calc.js'

export const ne=s=>String(s).replace(/\d/g,d=>'०१२३४५६७८९'[d])
const area=['आफ्नै निर्णय','परिवार र बचत','आफ्नो पहल','घर र सुख','पढाइ र सिर्जना','सेवा र प्रतिस्पर्धा','साझेदारी','परिवर्तन र अवरोध','उच्च अध्ययन र मार्गदर्शन','पेशा','आम्दानी','खर्च र टाढाको बसाइ']
const labels=['स्वभाव','धन','पराक्रम','घर','विद्या','प्रतिस्पर्धा','विवाह','परिवर्तन','भाग्य','पेशा','लाभ','खर्च']
const refs=['९.१','१०.१','८.६','८.५–८.७','७.३ · §११.१','८.८ · §१०.२','११.६','७.१ · §१०.८','१०.९','१०.१','१०.१','१०.१']
const practices=['','आइतबार सूर्यलाई जल अर्पण','सोमबार पानी र खाना खेर नफाल्ने अभ्यास','मङ्गलबार गणेश स्मरण','बुधबार विष्णु स्मरण','बिहीबार गुरु वा तुलसीको सेवा','शुक्रबार लक्ष्मी स्मरण','शनिबार अनुशासनको अभ्यास','काली स्मरण','केही समय मौन अभ्यास']
const trades=['सुन वा औषधिसम्बन्धी सामग्री','खेती वा पानीसँग सम्बन्धित काम','धातु वा अग्निसँग जोडिएको काम','लेखन, गणित वा शिल्प','धार्मिक कार्य','रत्न, चाँदी वा पशुपालन','शारीरिक श्रम वा भार वहन']
const centre=h=>[1,4,7,10].includes(h)
const from=(base,target)=>(target-base+12)%12+1
export function chartData(sign,nav){
 if(![sign,nav].every(a=>a.length===10&&a.every(s=>Number.isInteger(s)&&s>=0&&s<12)))throw Error('Invalid sign')
 const house=sign.map(s=>from(sign[0],s))
 return {sign,nav,house,outgoing:house.map((h,p)=>aspects(p,h))}
}
export function reading(x,P,S){
 const data=nums.map(h=>facts(x,h))
 const a=h=>data[h-1],list=ids=>ids.map(p=>P[p]).join(', ')||'छैन'
 const at=h=>area[h-1],dest=h=>at(a(h).to)
 const planet=p=>P[p]+' · '+S[x.sign[p]]+' · भाव '+ne(x.house[p])+' · '+strength(p,x.sign[p])
 const sees=(p,h)=>x.outgoing[p].includes(h)
 function connection(h,j){
  const u=a(h),v=a(j),p=u.p,q=v.p
  if(p===q)return 'दुवै भावको स्वामी '+P[p]+' हो।'
  if(u.to===v.to)return P[p]+' र '+P[q]+' भाव '+ne(u.to)+' मा सँगै छन्।'
  if(u.to===j&&v.to===h)return P[p]+' र '+P[q]+'ले राशि साटेका छन्।'
  if(sees(p,v.to)&&sees(q,u.to))return P[p]+' र '+P[q]+'को परस्पर दृष्टि छ।'
  if(sees(p,v.to))return P[p]+'ले '+P[q]+'लाई देख्छ।'
  if(sees(q,u.to))return P[q]+'ले '+P[p]+'लाई देख्छ।'
  return ''
 }
 // Separate a lord occupying a related house from a connection between lords.
 const names='लग्नेश धनेश तृतीयेश चतुर्थेश पञ्चमेश षष्ठेश सप्तमेश अष्टमेश भाग्येश कर्मेश लाभेश व्ययेश'.split(' ')
 const key=h=>names[h-1]+' '+P[a(h).p]
 const houseName='लग्न धन पराक्रम सुख विद्या प्रतिस्पर्धा विवाह परिवर्तन भाग्य कर्म लाभ व्यय'.split(' ')
 const where=h=>h===1?'लग्न':houseName[h-1]+'भाव ('+ne(h)+')'
 const place=h=>key(h)+' '+where(a(h).to)+'मा छ ('+S[x.sign[a(h).p]]+')।'
 const high=p=>/उच्च|स्वगृही/.test(strength(p,x.sign[p]))
 const angle=h=>centre(h)||h===5||h===9
 const relation=(h,j)=>[
  a(h).to===j?key(h)+' '+ne(j)+' नम्बर भावमा छ।':'',
  a(j).to===h?key(j)+' '+ne(h)+' नम्बर भावमा छ।':'',
  connection(h,j)
 ].filter(Boolean).join(' ')
 const gain=relation(2,11),career=connection(9,10)
 const moon=x.house[2]
 const near=(h,p)=>a(h).occupants.includes(p)
 const aspect=(p,h)=>P[p]+'को '+({3:'तेस्रो',4:'चौथो',5:'पाँचौँ',7:'सातौँ',8:'आठौँ',9:'नवौँ',10:'दसौँ'})[from(x.house[p],h)]+' दृष्टि '+where(h)+'मा पर्छ।'
 const linked=(h,j)=>Boolean(relation(h,j))
 const effort=a(3).to===11||a(11).to===1||a(11).to===3
 const income=effort?'आफैँले सुरु गरेको काम वा जुटाएको सम्पर्कबाट आम्दानी हुने सङ्केत छ।':
  a(11).to===11?'लाभेश आफ्नै भावमा भएकाले आयको पक्ष बलियो छ।':
  'आम्दानीको सम्भावित माध्यम '+dest(11)+' हो।'
 const cash={
  2:'परिवार वा आफ्नै स्रोतबाट धन जुट्ने सङ्केत छ।',
  6:'नोकरी वा नियमित सेवाबाट धन जुट्ने सङ्केत छ।',
  11:'नयाँ आम्दानीबाट धन सञ्चय गर्ने योग छ।',
  12:'टाढाको ठाउँ वा विदेशबाट धन आउने र खर्च पनि बढ्ने सङ्केत छ।'
 }[a(2).to]||'धन जुट्ने सम्भावित माध्यम '+dest(2)+' हो।'
 const savingSupport=angle(a(2).to)||high(a(2).p)||a(2).occupants.some(p=>high(p)||[1,4,5,7,9,10].some(j=>a(j).p===p))
 const savingRisk=[6,8,12].includes(a(2).to)||strength(a(2).p,x.sign[a(2).p])==='नीच'
 const saving=savingRisk?(savingSupport?'सञ्चयका अनुकूल आधार पनि छन्, तर कमाएको रकम टिकाउन कठिनाइ देखिन्छ।':'आय भए पनि रकम टिकाउन कठिनाइ देखिन्छ।'):
  savingSupport?'धन सञ्चयका लागि अनुकूल आधार छ।':a(2).to===11?'यहाँ धन जम्मा हुनेभन्दा कमाइको बाटो खुल्ने सङ्केत बढी स्पष्ट छ।':'सञ्चयका लागि धनेशको उच्च वा स्वगृही अवस्था र केन्द्र वा त्रिकोणको बल यहाँ भेटिएन।'
 const costs=a(12).to===9?'उच्च शिक्षा वा लामो यात्रामा खर्च हुन सक्छ।':
  'खर्चसँग जोडिएको क्षेत्र '+dest(12)+' हो।'
 const cashFlow=a(2).to===11&&effort?'आफ्नै पहलबाट आएको कमाइ धन सञ्चयको प्रमुख स्रोत बन्न सक्छ।':cash
 const spending=a(12).to===9&&a(5).p===a(12).p?'विद्याको स्वामीले खर्चको भाव पनि सम्हालेकाले उच्च शिक्षामा खर्च हुने सङ्केत विशेष छ।':costs
 const study=linked(5,9)
 const work=linked(9,10)
 const pressure=a(7).incoming.filter(p=>p===3||p===7)
 const love=linked(5,7)
 const change=linked(8,10)||sees(a(8).p,10)
 const lead=[
  near(1,3)&&near(1,7)?'नयाँ काम थाल्दा छिटो निर्णय गर्ने तर जिम्मा लिएपछि पटकपटक जाँच्ने प्रवृत्ति देखिन्छ।':
   moon===a(1).to?'रुचि र निर्णय एउटै दिशामा केन्द्रित छन्। यहाँ मुख्य विषय '+at(moon)+' हो।':
   'निर्णयमा '+dest(1)+' प्राथमिक हुन्छ। मनको चासो भने '+at(moon)+'तर्फ देखिन्छ।',
  cashFlow+' '+saving,
  a(3).to===11?'नयाँ काम थाल्ने आँट र आफ्नै प्रयासबाट आम्दानी गर्ने योग छ।'+(high(a(3).p)?' तृतीयेश '+P[a(3).p]+' '+strength(a(3).p,x.sign[a(3).p])+' भएकाले पराक्रमको पक्ष बलियो छ।':''):a(3).to===10?'पेशामा आफैँ अग्रसर भएर जिम्मेवारी लिने प्रवृत्ति छ।':'आफ्नो पहल र छोटो यात्राको मुख्य प्रयोजन '+dest(3)+' हुन सक्छ।',
  linked(4,10)?'पेशाको जिम्मेवारी र घरको व्यवस्था एकअर्कामा निर्भर देखिन्छन्। काम फेरिँदा बसाइको व्यवस्था पनि विचारणीय हुन्छ।':
   linked(4,6)?'घर निर्माणमा ऋण वा मातृपक्षको सहयोगको भूमिका हुन सक्छ।':'गृहसुखको प्रमुख आधार '+dest(4)+' देखिन्छ।',
  study?'सुरुको रुचि वा पढाइलाई उच्च अध्ययनसम्म लैजाने योग छ।':'पढाइ र सिर्जनात्मक रुचि मुख्यतः '+dest(5)+'सँग जोडिन्छन्।',
  near(6,8)?'प्रतिस्पर्धामा नतिजा नआउन्जेल प्रयास गरिरहने प्रवृत्ति देखिन्छ।':
   linked(6,10)?'दैनिक काममै प्रतिस्पर्धा र विवाद व्यवस्थापनको जिम्मेवारी पर्न सक्छ।':'प्रतिस्पर्धा वा मतभेदको सम्भावित क्षेत्र '+dest(6)+' हो।',
  love?'प्रेम सम्बन्ध विवाहसम्म पुग्ने एउटा आधार छ। आफ्नो रोजाइले जीवनसाथी चयनमा भूमिका खेल्न सक्छ।':
   'जीवनसाथी वा साझेदारसँगको साझा चासो '+dest(7)+' हुन सक्छ।',
  change?'परिवर्तनको असर पेशा वा कामको जिम्मेवारीमा पर्न सक्छ। पद र कामको स्वरूप फेरिनु यसका सम्भावित रूप हुन्।':
   'अचानक फेरबदल वा अवरोधको सम्भावित क्षेत्र '+dest(8)+' हो।',
  a(9).to===1?'अवसरलाई उपयोग गर्ने मुख्य माध्यम आफ्नै पहल हो।':a(9).to===5?'विद्या र सिर्जनात्मक कामबाट अवसर खुल्ने सङ्केत छ।':'अवसर आउने प्रमुख माध्यम '+dest(9)+' देखिन्छ।',
  a(10).to===9?'पढेको विषय काममा प्रयोग गर्ने र अनुभवी व्यक्तिबाट सिकेर अघि बढ्ने योग छ।':
   a(10).to===10?'कर्मेश आफ्नै भावमा भएकाले पेशागत पक्ष बलियो छ।':
   'कामको मुख्य क्षेत्र वा जिम्मेवारी '+dest(10)+'सँग जोडिन सक्छ।',
  income,costs
 ]
 // A second, topic-specific check. Each interpretation travels with its evidence.
 function compare(h){
  const pair=(j,yes,no)=>[linked(h,j)?yes:no,place(j)+' '+connection(h,j)]
  switch(h){
   case 1:return [near(1,3)&&near(1,7)?'मङ्गलको तत्परता र शनिको धैर्य दुवै '+dest(1)+'मा प्रकट हुन सक्छन्।':
    angle(a(1).to)&&high(a(1).p)?'केन्द्र वा त्रिकोणमा बलियो लग्नेशले निर्णय कार्यान्वयनमा साथ दिन्छ।':'मनको रुचि बुझ्न चन्द्रको स्थान पनि महत्त्वपूर्ण छ।',
    'चन्द्र '+S[x.sign[2]]+' राशिमा, भाव '+ne(moon)+'। लग्नमा '+list(a(1).occupants)+'।']
   case 2:return [a(2).to===11&&effort?
    'आफूले सुरु गरेको कामबाट भएको लाभमध्ये केही रकम '+(a(12).to===9?'पढाइ वा यात्रामा जान सक्छ।':dest(12)+'मा खर्च हुन सक्छ।'):income+' '+costs,
    [place(11),a(3).to===11&&a(2).to!==11?place(3):'',connection(2,11),place(12)].filter(Boolean).join(' ')]
   case 3:{
    const third=(x.house[3]+1)%12+1
    const check=third===3?'मङ्गल लग्नमा भएकाले मङ्गलबाट तेस्रो स्थान र जन्मकुण्डलीको तेस्रो भाव एउटै हो।':'मङ्गलबाट तेस्रो स्थान जन्मभाव '+ne(third)+' हो। त्यहाँका ग्रह — '+list(a(third).occupants)+'।'
    const links=[[1,'भाइबहिनीबीच सहयोगको सङ्केत छ।'],[6,'भाइबहिनीसँग मतभेदको सम्भावना छ।'],[8,'भाइबहिनीसँगको काममा अवरोध आउन सक्छ।'],[9,'भाइबहिनीमार्फत अवसर आउन सक्छ।']].filter(([j])=>linked(3,j))
    return [links.length?links.map(([,t])=>t).join(' '):'भाइबहिनीसँग सहयोग वा मतभेदमध्ये कुनै एउटा पक्षलाई प्राथमिकता दिने स्पष्ट सम्बन्ध भेटिएन।',
     (links.length?links.map(([j])=>place(j)+' '+connection(3,j)).join(' '):'तृतीयेशको लग्नेश, षष्ठेश, अष्टमेश वा भाग्येशसँग युति, राशि परिवर्तन वा पूर्ण दृष्टिको सम्बन्ध छैन।')+' '+check]
   }
   case 4:return [(moon===11?'आर्थिक उपलब्धिले घरमा सन्तुष्टि दिन सक्छ। ':'भावनात्मक सन्तुष्टिको स्रोत '+at(moon)+' देखिन्छ। ')+(linked(4,8)?'चतुर्थ र अष्टम भावको सम्बन्धले निर्माणमा अवरोधको सङ्केत पनि दिन्छ।':''),
    'सुखको कारक चन्द्र भाव '+ne(moon)+' मा छ। '+[10,6,8].filter(j=>linked(4,j)).map(j=>place(j)+' '+connection(4,j)).join(' ')]
   case 5:return pair(9,sees(5,5)?'बृहस्पतिको दृष्टिले पनि विद्याको पक्षलाई साथ दिन्छ।':'उच्च अध्ययनमा '+dest(9)+'को भूमिका देखिन्छ।','उच्च अध्ययनको छुट्टै आधार '+dest(9)+' हो।')
   case 6:return [x.house[7]===a(6).to&&a(6).p!==7?'एकै पटकको प्रयासभन्दा नियमित परिश्रम महत्त्वपूर्ण देखिन्छ।':'कामको जिम्मेवारीमा '+dest(10)+'को भूमिका छ।',
    place(10)+' '+connection(6,10)+' शनि भाव '+ne(x.house[7])+' मा छ।']
   case 7:return [pressure.length?'दाम्पत्यमा निर्णय र जिम्मेवारी बाँड्ने विषयमा मतभेद आउन सक्छ।':
    love?'पञ्चम भावले प्रेम र सप्तमले विवाह जनाउँछन्। यी दुईबीचको सम्बन्धले रोजाइको पक्षलाई बल दिन्छ।':'व्यापारिक साझेदारीमा बुधको अवस्था पनि विचारणीय छ।',
    place(5)+' '+connection(5,7)+' शुक्रबाट सातौँ स्थान जन्मभाव '+ne((x.house[6]+5)%12+1)+' हो।'+(!love&&!pressure.length?' व्यापारको कारक बुध — '+planet(4)+'।':'')]
   case 8:return [change?'काम फेरिए पनि '+dest(10)+'सँग सम्बन्धित अनुभव उपयोगी रहन सक्छ।':'पेशा परिवर्तनको प्रत्यक्ष सम्बन्ध यी जाँचमा भेटिएन।',
    place(10)+' '+connection(8,10)+(sees(a(8).p,10)?' '+aspect(a(8).p,10):'')]
   case 9:return pair(10,'सिकेको ज्ञान पेशामा लगाउँदा अवसरको उपयोग हुन सक्छ।','पेशातर्फ भने '+dest(10)+'को भूमिका छुट्टै देखिन्छ।')
   case 10:return pair(9,work&&a(5).to===9?'विद्या र काम दुवैको सम्बन्ध उच्च अध्ययनसँग छ।':'उच्च अध्ययन वा मार्गदर्शनले पेशालाई साथ दिन सक्छ।','अवसरको अर्को माध्यम '+dest(9)+' हो।')
   case 11:return [gain?'लाभ र धन सञ्चयबीच प्रत्यक्ष सम्बन्ध छ। '+saving:'आयको स्रोत र बचतको आधार फरक छन्। '+cash,place(3)+' '+place(2)+' '+connection(2,11)]
   case 12:return [a(2).to===12?'टाढाको ठाउँबाट आम्दानी हुने सम्भावना पनि छ।':linked(5,12)?(a(12).to===9&&a(5).p===a(12).p?spending:'पढाइ वा सिर्जनात्मक काममा पनि रकम जान सक्छ।'):income,
    place(2)+' '+(linked(5,12)?place(5)+' '+connection(5,12):place(11)+' '+place(3))]
  }
 }
 // Bṛhajjātaka 10.1–3: present all three reference points, without selecting a strongest one.
 const routes=[0,2,1].map(p=>{
  const h=(x.house[p]+8)%12+1,k=a(h).p,n=x.nav[k],r=lord[n]
  return {base:P[p],h,k,n,r,example:trades[r-1]}
 })
 // Supporting readings use separate reference points. Count the starting house as one.
 const countFrom=(p,n)=>(x.house[p]+n-2)%12+1
 const point=(p,n)=>{
  const target=countFrom(p,n)
  return P[p]+' बसेको '+where(x.house[p])+'बाट '+ne(n)+' गन्दा '+where(target)+' पर्छ। '+place(target)
 }
 const position=p=>P[p]+' '+where(x.house[p])+'मा छ ('+S[x.sign[p]]+')।'
 const traits=['','नेतृत्व र आत्मसम्मान','कल्पनाशीलता र संवेदनशीलता','छिटो प्रतिक्रिया दिने बानी','तर्क र बोल्ने सीप','उदारता र धार्मिक रुचि','कलाप्रेम र सौन्दर्यबोध','अनुशासन र धैर्य','फरक बाटो रोज्ने प्रवृत्ति','अन्तर्मुखी स्वभाव']
 function facets(h){
  const items=[]
  function add(title,text,ref){items.push({title,text,ref:'§'+ref})}
  const u=a(h)
  switch(h){
   case 1:{
    const ids=u.occupants.length?u.occupants:[u.p]
    add('व्यक्तित्व', (u.occupants.length?'लग्नमा रहेका ग्रहको प्रभाव · ':'लग्न खाली भएकाले लग्नेशको स्वभाव मुख्य आधार हो। ')+ids.map(i=>P[i]+' — '+traits[i]).join('। ')+'।','९.१')
    break
   }
   case 2:{
    const supports=[]
    if(u.occupants.some(i=>high(i)))supports.push('धनभावमा उच्च वा स्वगृही ग्रह छ')
    if(high(u.p))supports.push(key(2)+' '+strength(u.p,x.sign[u.p])+' छ')
    if(sees(5,2))supports.push('बृहस्पतिको धनभावमा दृष्टि छ')
    if(a(1).to===2&&u.to===1)supports.push('लग्नेश र धनेशको राशि परिवर्तन छ')
    if(a(1).to===u.to&&angle(u.to))supports.push('लग्नेश र धनेश केन्द्र वा त्रिकोणमा सँगै छन्')
    if(sees(a(1).p,2)||sees(a(1).p,u.to))supports.push('लग्नेशले '+(sees(a(1).p,2)?'धनभाव':'धनेश')+'लाई हेर्छ')
    add('पैतृक सम्पत्ति',supports.length?supports.join('। ')+'। पैतृक सम्पत्तिका लागि यो अनुकूल आधार हो।':'पैतृक सम्पत्तिका लागि धनेशको उच्च वा स्वगृही अवस्था, गुरुको धनभावमा दृष्टि तथा लग्नेशसँगका जाँचिएका अनुकूल सम्बन्ध भेटिएनन्। यसले हक वा अंशको फैसला गर्दैन।','८.३')
    if(near(2,8)||strength(u.p,x.sign[u.p])==='नीच')add('पारिवारिक संस्कार',(near(2,8)?'धनभावमा राहु छ।':'धनेश नीच छ।')+' पारिवारिक परम्परालाई निरन्तरता दिन कठिनाइ पर्न सक्छ।','८.४')
    break
   }
   case 3:{
    const slow=near(u.to,7)&&u.p!==7
    add('पराक्रम र परिश्रम',slow?'तृतीयेशसँग शनि भएकाले प्रयास र उपलब्धिबीच समय लाग्न सक्छ।':
      sees(7,3)?(sees(5,3)?'बृहस्पतिको दृष्टिले प्रयासमा साथ दिन्छ। ':'')+'तृतीयमा शनिको दृष्टिले नतिजाका लागि निरन्तर अभ्यास र धैर्य चाहिने देखाउँछ।':
      'परिश्रमको कारक शनिको प्रभाव '+at(x.house[7])+'मा देखिन्छ। '+position(7),'१०.२ · §७.२')
    add('छोटो यात्रा','तृतीयेश '+P[u.p]+' '+where(u.to)+'मा भएकाले छोटो यात्राको सम्भावित उद्देश्य '+([
     'व्यक्तिगत काम','परिवार वा धनको काम','भाइबहिनीसँग भेट','घरजग्गाको काम वा आमासँग भेट','पढाइ वा सन्तानको काम','सेवा वा जागिर','व्यापारिक भेटघाट','अनुसन्धान वा बिमाको काम','उच्च अध्ययन वा धार्मिक काम','पेशागत जिम्मेवारी','आय जुटाउने काम','विदेश यात्राको तयारी वा खर्चको व्यवस्था'
    ][u.to-1])+' हो।','१०.३')
    const direct=near(3,4)||sees(4,3)||u.p===4||near(u.to,4)
    add(direct?'सञ्चार र बजार प्रवर्द्धन':'लेखन र सञ्चार',position(4)+' '+(direct?(u.p===4?'बुध नै तृतीयेश हो।':near(3,4)?'बुध तृतीयमै छ।':sees(4,3)?'बुधले तृतीयलाई हेर्छ।':'बुध र तृतीयेश सँगै छन्।')+' त्यसैले सञ्चारको सीप र बजार प्रवर्द्धनबीच प्रत्यक्ष सम्बन्ध देखिन्छ।':(x.house[4]===10?'बुध लेखन र गणितको कारक भएकाले काममा लेखन वा हिसाबको सीप प्रयोग हुन सक्छ। ':'लेखनको कारक बुध हो। ' )+'सिर्जनात्मक पक्ष पञ्चमबाट हेरिन्छ। '+place(5)),'३.१ · §१०.३ · §१०.८')
    break
   }
   case 4:
    add('मातृसुख','आमाको विषयमा लग्नबाट चौथो र चन्द्रबाट चौथो हेरिन्छ। '+point(2,4),'८.१ · §८.५')
    add('सवारी','सवारीको सुविधाका लागि चतुर्थसँग शुक्रको अवस्था जोडिन्छ। '+position(6)+' शुक्रको अवस्था — '+strength(6,x.sign[6])+'।','१०.४')
    break
   case 5:
    add('विद्यालय र कलेज','विद्यालयको पढाइमा पञ्चमसँग बुध र उच्च शिक्षामा नवमसँग गुरु हेरिन्छ। '+position(4)+' '+position(5),'११.४')
    if(!sees(5,5))add('सन्तान','सन्तानको अर्को आधार बृहस्पतिबाट पाँचौँ स्थान हो। '+point(5,5),'८.१ · §११.१')
    break
   case 6:
    add('मामा र सानिमा','आमाको चौथो भावबाट तेस्रो गन्दा छैटौँ भाव पर्छ। मावलीको अर्को आधार बुध हो। '+point(4,4),'८.१–८.२')
    if(linked(4,6))add('घर निर्माण र ऋण','सुख र षष्ठ भावको सम्बन्धले घर निर्माणमा ऋण वा मावलीको सहयोगको सम्भावना देखाउँछ। '+place(4)+' '+connection(4,6),'८.७')
    break
   case 7:
    add('व्यापार र साझेदारी','व्यापारका लागि सप्तमसँग बुध र साझेदारसँग मिलेर काम गर्न तृतीय पनि हेरिन्छ। '+position(4)+' '+place(3)+(u.to===6?' सप्तमेश षष्ठमा हुँदा व्यापारबारे दुई नियम बाझिएकाले नाफा वा घाटाको निष्कर्ष राखिएको छैन।':''),'१०.५–१०.७')
    break
   case 8:
    add('अनुसन्धान',near(8,8)?'अष्टममा राहुले आधुनिक विषयको अनुसन्धानतर्फ सङ्केत गर्छ।':near(5,9)||near(8,9)?position(9)+' केतुको यो स्थान अनुसन्धानमा रुचिको एउटा आधार हो।':'विद्यावारिधिका लागि अष्टम र केतु दुवै हेरिन्छन्। '+position(9)+' पञ्चम वा अष्टममा केतु हुनुपर्ने एउटा सर्त यहाँ मिलेन।','१०.८ · §११.४')
    break
   case 9:
    add('गुरु र उच्च शिक्षा',position(5)+' गुरुको अवस्था — '+strength(5,x.sign[5])+'। '+(near(9,5)?'उच्च शिक्षाको कारक गुरु उच्च शिक्षाकै भावमा छ।':sees(5,9)?'गुरुको दृष्टिले उच्च अध्ययनलाई पनि साथ दिन्छ।':'उच्च शिक्षामा नवमेशसँगै गुरुको स्थान पनि हेरिन्छ।'),'१०.९ · §११.४')
    break
   case 10:
    add('बुबा र पितृस्थान','बुबाका लागि लग्नबाट दशम र सूर्यबाट नवम गनिन्छ। '+point(1,9)+' लग्नबाट नवमलाई पितृस्थान भनिन्छ।','८.१')
    break
   case 11:
    add('इच्छापूर्ति र विवाह',linked(7,11)?'सप्तम र लाभभावको सम्बन्धले आफ्नै रोजाइको विवाहलाई एउटा थप आधार दिन्छ। '+place(7)+' '+connection(7,11):'सप्तमेश '+P[a(7).p]+' र लाभेश '+P[u.p]+'बीच जाँचिएको प्रत्यक्ष सम्बन्ध भेटिएन। विवाहको इच्छाबारे पञ्चम र सप्तमको छुट्टै विवेचना सप्तम भावमा छ।','११.६')
    break
   case 12:
    add('यात्रा र विदेश','लामो यात्राको आधार नवम हो। विदेशको विषय सप्तम र द्वादश दुवैमा पर्छ। '+place(9)+' '+place(7)+' यी स्थानबाट मात्र बसाइ स्थायी हुन्छ भन्ने निष्कर्ष निस्कँदैन।','२.५ · §१०.३')
    break
  }
  return items
 }
 const houses=nums.map(h=>{
  const f=a(h),p=f.p,companions=a(f.to).occupants.filter(i=>i!==p)
  const evidence=['भाव '+ne(h)+' · '+S[f.sign]+' · '+element[f.sign%4]+' तत्त्व। निवासी — '+list(f.occupants)+'। दृष्टि दिने — '+list(f.incoming)+'।',
    'भावेश '+planet(p)+'। युति — '+list(companions)+'। भावेशलाई हेर्ने — '+list(a(f.to).incoming)+'।']
  if(!f.occupants.length)evidence.push(f.other?'खाली भाव · स्वामीको अर्को घर '+S[a(f.other).sign]+'मा ग्रह — '+list(f.also)+'।':'यो स्वामीको अर्को राशि छैन।')
  if([2,4,5,7].includes(h))evidence.push('सम्बन्धित कारक · '+planet(({2:5,4:2,5:5,7:6})[h])+'।')
  if(h===1)evidence.push('मन · '+planet(2)+'। लग्नको राशिस्वामी र चन्द्रलाई सँगै पढ्ने।')
  if(h===6)evidence.push('परिश्रम · '+planet(7)+'। कर्मेश '+planet(a(10).p)+'।')
  if(h===7)evidence.push('पञ्चमेश '+planet(a(5).p)+'। लग्नेश '+planet(a(1).p)+'।')
  if(h===9||h===10)evidence.push(h===9?'दशमेश '+planet(a(10).p)+'।':'नवमेश '+planet(a(9).p)+'।')
  if(h===2||h===11||h===12)evidence.push('धनेश '+P[a(2).p]+' → '+ne(a(2).to)+' · लाभेश '+P[a(11).p]+' → '+ne(a(11).to)+' · व्ययेश '+P[a(12).p]+' → '+ne(a(12).to)+'।')
  if(h===7&&x.house[3]===1)evidence.push('लग्नमा मङ्गल। परिहार जाँच्दा मङ्गलसँग युति वा मङ्गलमा दृष्टि दिने गुरु र शनिमध्ये — '+list([5,7].filter(i=>sees(i,1)||x.house[i]===1))+'।')
  const [interpretation,basis]=compare(h)
  const state=strength(p,x.sign[p])
  const reasons=[place(h)+' '+names[h-1]+'को अवस्था — '+state+'।']
  if(h===2&&a(2).to===11&&a(3).to===11)reasons.push(key(3)+' पनि त्यहीँ छ। तेस्रो भावले पहल, एघारौँले आय र दोस्रोले सञ्चय जनाउँछन्।')
  if(f.occupants.length)reasons.push('भाव '+ne(h)+' मा '+list(f.occupants)+'।')
  if(f.incoming.length)reasons.push(f.incoming.map(i=>aspect(i,h)).join(' '))
  const context=[]
  if(sees(p,h))context.push(key(h)+'ले आफ्नै भावलाई हेर्नु यस पक्षको अनुकूल आधार हो।')
  if(f.incoming.includes(5)&&p!==5&&!(h===5&&study)&&h!==3)context.push('बृहस्पतिको दृष्टि यस पक्षको अनुकूल आधार हो।')
  if(h===2||h===11){
   const signs=[]
   if(angle(a(2).to))signs.push('धनेश केन्द्र वा त्रिकोणमा छ')
   if(high(a(2).p))signs.push('धनेश उच्च वा स्वगृही छ')
   if(a(2).occupants.some(i=>high(i)))signs.push('धनभावमा उच्च वा स्वगृही ग्रह छ')
   if([1,4,5,7,9,10].some(j=>a(j).to===2))signs.push('केन्द्र वा त्रिकोणको स्वामी धनभावमा छ')
   if([6,8,12].includes(a(2).to))signs.push('धनेश दुःस्थानमा छ')
   if(strength(a(2).p,x.sign[a(2).p])==='नीच')signs.push('धनेश नीच छ')
   if(signs.length)context.push('सञ्चयको आधार · '+signs.join('। ')+'।')
   else if(a(2).to===11)context.push('धनेश केन्द्र वा त्रिकोणमा छैन। धनभावमा पनि उच्च वा स्वगृही ग्रह अथवा केन्द्र वा त्रिकोणका स्वामी छैनन्। त्यसैले आय बढेसँगै बचत पनि उत्तिकै बढ्ने आधार कमजोर छ।')
   if(h===2&&!f.incoming.length&&!f.occupants.length)context.push('धनभाव खाली छ र जाँचिएका ग्रहको पूर्ण दृष्टि पनि छैन। त्यसैले बोलीको शैलीबारे यो भावबाट मात्र छुट्टै निष्कर्ष निकालिएको छैन।')
   if(a(3).to===11&&high(a(3).p))context.unshift(key(3)+' लाभभावमा '+strength(a(3).p,x.sign[a(3).p])+' भएकाले आफ्नै पहलको पक्ष थप बलियो छ।')
  }
  if(h===2){
   const voice=[...f.occupants,...f.incoming]
   const soft=voice.filter(i=>i===5||i===6),sharp=voice.filter(i=>[1,3,7].includes(i))
   if(soft.length||sharp.length)context.push('पारिवारिक संवादमा '+(soft.length&&sharp.length?'मधुर र कडा दुवै शैली':soft.length?'मधुर बोली':'कडा बोली')+'को सङ्केत छ। धनभावमा उपस्थिति वा दृष्टि — '+list([...soft,...sharp])+'।')
  }
  if(h===5&&love)context.push(('प्रेम र विवाहको सम्बन्ध पनि छ। '+place(7)+' '+connection(5,7)).trim())
  if(h===5&&sees(5,5))context.push('सन्तानको विषयमा पञ्चम भावमा बृहस्पतिको दृष्टि अनुकूल आधार हो। बृहस्पतिबाट पाँचौँ स्थान जन्मभाव '+ne((x.house[5]+3)%12+1)+' हो।')
  if(h===6&&x.house[7]===a(6).to&&p!==7&&sees(7,10))context.push(key(6)+' र शनि एउटै भावमा छन्। शनिको दशममा पनि दृष्टि भएकाले कामको जिम्मेवारीसँगै तयारीलाई निरन्तरता दिनुपर्ने देखिन्छ।')
  if(h===7&&(sees(p,1)||sees(a(1).p,7)))context.push((sees(p,1)?'सप्तमेशले लग्नलाई':'लग्नेशले सप्तमलाई')+' हेरेकाले आफ्नो रोजाइको अर्को आधार मिल्छ।')
  if(h===9&&(sees(p,1)||sees(p,a(1).to)))context.push('भाग्येशले '+(sees(p,1)?'लग्न':'लग्नेश')+'लाई हेर्नु अनुकूल सङ्केत हो।')
  if(h===10){
   if(a(5).to===9&&work)context.push(place(5))
   const match=routes.find(t=>routes.filter(u=>u.r===t.r).length>=2)
   if(match){
    const same=routes.filter(t=>t.r===match.r),bases=same.map(t=>t.base)
    context.push('नवांशमा '+bases.join(' र ')+'बाट गणना गर्दा एउटै ग्रह '+P[match.r]+' दोहोरिन्छ। '+(new Set(same.map(t=>t.h)).size<same.length?'गणनाको आरम्भ एउटै राशिबाट दोहोरिएकाले यसलाई छुट्टाछुट्टै प्रमाण मानिएको छैन। ':'')+'बृहज्जातक १०.१–३ मा यसको उदाहरण '+match.example+' हो। यो सम्भावित क्षेत्र हो, निश्चित पेशा होइन।')
   }
  }
  for(const i of new Set([p,...f.occupants])){
   if(strength(i,x.sign[i])!=='नीच')continue
   context.push(P[i]+' '+S[x.sign[i]]+'मा नीच छ। '+(centre(x.house[i])?'तर केन्द्रमा हुँदा नीचभङ्गको दोस्रो सर्त मिल्छ। त्यसैले नीच भएकै आधारमा यो पक्ष कमजोर ठहरिँदैन।':'केन्द्रमा हुनुपर्ने दोस्रो सर्त मिल्दैन।')+' (§१४.३)')
  }
  const dashaLinks=Object.fromEntries(planets.map(i=>{
   const links=[]
   if(i===p)links.push(names[h-1])
   if(f.occupants.includes(i))links.push('यस भावमा स्थिति')
   if(f.incoming.includes(i))links.push('यस भावमा पूर्ण दृष्टि')
   if(companions.includes(i))links.push(names[h-1]+'सँग युति')
   return [i,links.join(', ')]
  }))
  return {h,dashaLinks,scope:scope[h-1],facets:facets(h),label:labels[h-1],title:h===3?'पराक्रम, भाइबहिनी र छोटो यात्रा':topics[h-1],meaning:lead[h-1],reason:reasons.join(' '),
   interpretation,basis:basis.trim().replace(/ +/g,' '),context,evidence,ref:'§७.१–७.३ · §'+refs[h-1]}
 })
 const weak=planets.filter(p=>strength(p,x.sign[p])==='नीच')
 const yoga=[]
 if(career&&a(9).p!==a(10).p)yoga.push('धर्म–कर्माधिपति सम्बन्ध · '+career)
 if(centre(from(x.sign[2],x.sign[5])))yoga.push('गजकेसरीको स्थानगत सर्त · चन्द्रबाट गुरु '+ne(from(x.sign[2],x.sign[5]))+'औँ स्थानमा छ।')
 if(x.house[1]===x.house[4])yoga.push('बुधादित्य · सूर्य र बुध एउटै भावमा छन्।')
 for(const p of weak)yoga.push(planet(p)+'। '+(centre(x.house[p])?'केन्द्रमा भएकाले §१४.३ को नीचभङ्ग सर्त २ मिल्छ।':'केन्द्रमा छैन। §१४.३ को दोस्रो सर्त मिलेन।'))
 const overview=[
  ['पेशा',lead[9],place(10)+(career?' '+place(9)+' '+career:'')],
  ['आय',income,place(11)+(a(3).to===11?' '+place(3):'')],
  ['सञ्चय र खर्च',saving+' '+costs,place(2)+' '+place(12)]
 ]
 return {overview,houses,routes,weak,yoga,planet,career,gain}
}

export function activePeriod(nak,fraction,birth,at){
 if(!Number.isFinite(birth)||at<birth||!(fraction>=0&&fraction<=1))return null
 const md=mahadashas(nak,fraction,birth).find(d=>at>=d.start&&at<d.end)
 if(!md)return null
 const k=DASHA_ORDER.indexOf(md.lord),span=DASHA_YEARS[k]*365.25*864e5
 // The first period starts before birth. Recover its full length before subdividing.
 let start=md.end-span
 for(let i=0;i<9;i++){
  const n=(k+i)%9,end=i===8?md.end:start+span*DASHA_YEARS[n]/120
  if(at<end)return {major:md.lord+1,minor:DASHA_ORDER[n]+1,end}
  start=end
 }
 return null
}
export function remedies(x,period){
 return planets.filter(p=>strength(p,x.sign[p])==='नीच'||[6,8,12].includes(x.house[p])).map(p=>({
  p,priority:period?.major===p?2:period?.minor===p?1:0,
  reason:[strength(p,x.sign[p])==='नीच'?'नीच राशि':'',[6,8,12].includes(x.house[p])?'भाव '+ne(x.house[p]):''].filter(Boolean).join(' र '),
  option:practices[p]
 })).sort((a,b)=>b.priority-a.priority)
}
export function transit(x,swe,ayan,at){
 const mode={lahiri:swe.SE_SIDM_LAHIRI,raman:swe.SE_SIDM_RAMAN,krishnamurti:swe.SE_SIDM_KRISHNAMURTI}[ayan]
 if(mode==null)throw Error('ayan')
 swe.swe_set_sid_mode(mode,0,0)
 return [swe.SE_JUPITER,swe.SE_SATURN].map(code=>{
  const deg=swe.swe_calc_ut(at/864e5+2440587.5,code,swe.SEFLG_MOSEPH|swe.SEFLG_SIDEREAL|swe.SEFLG_SPEED)[0]
  if(!Number.isFinite(deg))throw Error('transit')
  const sign=Math.floor(((deg%360+360)%360)/30)
  return {sign,distance:from(x.sign[2],sign)}
 })
}
