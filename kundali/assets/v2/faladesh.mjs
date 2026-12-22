// Pure whole-sign interpretation. No birth record or personal identifier is needed.
import {aspects} from './aspects.mjs'
import {facts,strength,nums,planets,topics,lord,element} from './chart-facts.mjs'
import {mahadashas,DASHA_ORDER,DASHA_YEARS} from './milan-calc.js'

export const ne=s=>String(s).replace(/\d/g,d=>'०१२३४५६७८९'[d])
const area=['आफ्नै निर्णय','परिवार र बचत','आफ्नो पहल','घर र सुख','पढाइ र सिर्जना','सेवा र प्रतिस्पर्धा','साझेदारी','परिवर्तन र अवरोध','उच्च अध्ययन र मार्गदर्शन','पेशा','आम्दानी','खर्च र टाढाको बसाइ']
const labels=['स्वभाव','धन','पराक्रम','घर','विद्या','प्रतिस्पर्धा','विवाह','परिवर्तन','भाग्य','पेशा','लाभ','खर्च']
const questions=[
 'ठूलो निर्णय गर्दा आफैँ सुरु गरेको काम र अरूबाट पाएको जिम्मा कसरी छुट्याउनुहुन्छ?',
 'पछिल्लो महिना थप आम्दानीमध्ये कति रकम सञ्चय भयो?',
 'आफ्नो पहलबाट सुरु भएको काममा कसले के जिम्मा लियो?',
 'घरको कुन व्यवस्थाले तपाईंलाई सबैभन्दा बढी आराम दिन्छ?',
 'आफैँ रुचि लिएर सिकेको विषयलाई कहाँ प्रयोग गर्नुभयो?',
 'प्रतिस्पर्धाको तयारी गर्दा दैनिक कामको कुन भागसँग समय जुध्छ?',
 'आफ्नो रोजाइ र दुवैको साझा निर्णय मिलाउन कुन विषयमा संवाद चाहिन्छ?',
 'योजना अचानक फेरिएमा कुन जिम्मेवारी पहिले सम्हाल्नुपर्छ?',
 'कसको मार्गदर्शनले तपाईंको काम गर्ने तरिका बदल्यो?',
 'अहिलेको काममा सबैभन्दा बढी प्रयोग हुने सीप के हो?',
 'कुन प्रयासबाट नियमित कमाइ आयो र कुनबाट एकपटक मात्र लाभ भयो?',
 'यात्रा, बसाइ र अध्ययनका खर्चमध्ये कुन नियमित हो?']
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
 const gain=connection(2,11),love=connection(5,7),career=connection(9,10)
 const marriage=[love,sees(a(7).p,1)?'सप्तमेशले लग्न देख्छ।':'',sees(a(1).p,7)?'लग्नेशले सप्तम देख्छ।':''].filter(Boolean)
 const moon=x.house[2]
 const balance=h=>{
  const f=a(h),p=f.p
  const lines=[]
  if(f.incoming.includes(5))lines.push('गुरुको दृष्टिले यस भावलाई सहयोग गर्छ।')
  if(sees(p,h)&&p!==5)lines.push('भावेशले आफ्नै भावलाई देख्छ।')
  if(strength(p,x.sign[p])==='नीच')lines.push('भावेश नीच छ। '+(centre(f.to)?'तर केन्द्रमा हुँदा नीचभङ्गको दोस्रो सर्त मिल्छ।':'बाँकी नीचभङ्ग सर्त अलग जाँच्नुहोस्।'))
  return lines.join(' ')
 }
 const meaning=[
  (moon===a(1).to?'लग्नेश र चन्द्र सँगै छन्। आफ्नो निर्णय र मनको रुचि दुवैलाई ‘'+at(moon)+'’ सँग जोडेर पढौँ। ':'लग्नेशले देखाएको क्षेत्र ‘'+dest(1)+'’ र मनको कारक चन्द्र बसेको क्षेत्र ‘'+at(moon)+'’ दाँजौँ। ')+(a(1).occupants.length?'लग्नमा '+list(a(1).occupants)+'को प्रत्यक्ष प्रभाव पनि पढिन्छ।':'लग्न खाली छ। त्यसैले लग्नेशको अवस्था पहिले हेरिन्छ।'),
  'धनको स्रोत खोज्दा '+dest(2)+'बाट सुरु गरौँ। '+(gain?'कमाइ र सञ्चयका स्वामीबीच सम्बन्ध छ। '+gain:'कमाइको बाटो '+dest(11)+'सँग जोडिन्छ। आय र बचतको छुट्टाछुट्टै हिसाब हेरौँ।'),
  'भाइबहिनी वा आफ्नै प्रयासको विषय '+dest(3)+'सँग जोडिन्छ। '+(connection(1,3)||'मङ्गलबाट तेस्रो गन्दा भाव '+ne((x.house[3]+1)%12+1)+' पर्छ। त्यहाँ बसेका ग्रह — '+list(a((x.house[3]+1)%12+1).occupants)+'।'),
  'घरको विषयमा '+dest(4)+' जोडिन्छ। चन्द्रको स्थानअनुसार सुखको आधार '+at(moon)+' हो। '+'आमाको विषयमा चन्द्रको अवस्था पनि जाँचौँ।',
  'विद्या र सिर्जनाको सम्बन्ध '+dest(5)+'सँग छ। '+(connection(5,9)||'उच्च अध्ययनका लागि नवमेशको बाटो '+dest(9)+'सँग दाँजौँ।'),
  'प्रतिस्पर्धा वा विवादको सन्दर्भ '+dest(6)+'मा खोजौँ। '+(connection(6,10)||'दैनिक पेशाको जिम्मेवारी '+dest(10)+'सँग जोडिन्छ।')+(x.house[7]===a(6).to&&a(6).p!==7?' षष्ठेशसँग शनि भएकाले निरन्तर परिश्रमको पक्ष पनि आउँछ।':''),
  (marriage.length?'प्रेम र विवाहको सम्बन्ध जाँच्दा यी आधार भेटिए। '+marriage.join(' '):'सप्तमेशको स्थानले सम्बन्धको प्रश्नलाई '+dest(7)+'सँग जोड्छ।')+' शुक्रबाट सातौँ गन्दा भाव '+ne((x.house[6]+5)%12+1)+' पर्छ। '+(a(7).incoming.some(p=>p===3||p===7)?'सप्तममा क्रूर दृष्टि पनि छ। निर्णय र जिम्मेवारी बाँड्ने विषयमा दुवैको अपेक्षा सुनौँ।':''),
  'अचानक फेरबदलको प्रश्नमा ‘'+dest(8)+'’ को भूमिका जाँचौँ। '+(connection(8,10)||'कर्मस्थानको छुट्टै आधार '+dest(10)+' हो।')+' पुरानो काम रोकिँदा प्रयोग गर्न सकिने सीपको सूची बनाऔँ।',
  'अवसर आउने बाटोमा '+dest(9)+'को भूमिका छ। '+(sees(a(9).p,1)||sees(a(9).p,a(1).to)?'भाग्येशको दृष्टि '+(sees(a(9).p,1)?'लग्नमा':'लग्नेशमा')+' पर्छ। ':'')+(career||'भाग्यस्थानमा बसेका ग्रह — '+list(a(9).occupants)+'।'),
  'कर्मेशको स्थानले पेशालाई '+dest(10)+'सँग जोड्छ। '+(career||'कामबाट लाभ हेर्दा एकादशेशको गन्तव्य '+dest(11)+' पनि हेरौँ।'),
  'आयसँग '+dest(11)+' जोडिन्छ। '+(a(3).to===11?'तृतीयेश लाभमा भएकाले आफ्नै पहलबाट आएको काम छुट्याएर हेरौँ।':'आफ्नो प्रयासको बाटो '+dest(3)+'सँग दाँजौँ।')+' बचतको छुट्टै आधार '+dest(2)+' हो।',
  'खर्चको उद्देश्य बुझ्न '+dest(12)+'मा गएको रकम हेरौँ। '+(connection(9,12)||'विदेश बसाइको प्रश्नमा यात्राको उद्देश्य र नियमित खर्च अलग गरौँ।')]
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
  return {h,label:labels[h-1],title:topics[h-1],meaning:[meaning[h-1],balance(h)].filter(Boolean).join(' '),evidence,ask:questions[h-1],ref:'§७.१–७.३ · §'+refs[h-1]}
 })
 // Bṛhajjātaka 10.1–3: present all three reference points, without selecting a strongest one.
 const routes=[0,2,1].map(p=>{
  const h=(x.house[p]+8)%12+1,k=a(h).p,n=x.nav[k],r=lord[n]
  return {base:P[p],h,k,n,r,example:trades[r-1]}
 })
 const weak=planets.filter(p=>strength(p,x.sign[p])==='नीच')
 const yoga=[]
 if(career&&a(9).p!==a(10).p)yoga.push('धर्म–कर्माधिपति सम्बन्ध · '+career)
 if(centre(from(x.sign[2],x.sign[5])))yoga.push('गजकेसरीको स्थानगत सर्त · चन्द्रबाट गुरु '+ne(from(x.sign[2],x.sign[5]))+'औँ स्थानमा छ।')
 if(x.house[1]===x.house[4])yoga.push('बुधादित्य · सूर्य र बुध एउटै भावमा छन्।')
 for(const p of weak)yoga.push(planet(p)+'। '+(centre(x.house[p])?'केन्द्रमा भएकाले §१४.३ को नीचभङ्ग सर्त २ मिल्छ।':'केन्द्रमा छैन। §१४.३ को दोस्रो सर्त मिलेन।'))
 return {houses,routes,weak,yoga,planet,career,gain}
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
