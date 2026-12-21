import {readings} from './model.mjs'
import {situation} from './reading-topics.mjs'
const ne=x=>String(x).replace(/\d/g,d=>'०१२३४५६७८९'[d])
const lord=[3,6,4,2,1,4,6,3,5,7,7,5]
const exalt=[null,0,1,9,5,3,11,6,2,8]
const friends=['','235','14','125','16','123','47','46']
const enemies=['','67','','4','2','46','12','123']
const topics=['स्वभाव र निर्णय','बचत, वाणी र परिवार','पहल, संवाद र भाइबहिनी','आमा, घर र सवारी','विद्या, प्रेम र सन्तान','सेवा, ऋण र प्रतिस्पर्धा','विवाह र साझेदारी','परिवर्तन र अवरोध','गुरु, धर्म र उच्च अध्ययन','पेशा र जिम्मेवारी','आय र लाभ','खर्च र विदेश']
const focus=['स्वभाव','सञ्चय','पहल','गृहसुख','विद्या','प्रतिस्पर्धा','साझेदारी','परिवर्तन','भाग्य','काम','लाभ','खर्च']
const karaka=[1,5,3,2,5,3,6,7,5,1,5,7]
const nums=topics.map((_,i)=>i+1)
const planets=nums.slice(0,9)
const element=['अग्नि','पृथ्वी','वायु','जल']
function strength(p,s){
 if(exalt[p]===s)return p===4?'उच्च र स्वगृही':'उच्च'
 if(p>7)return 'उच्चबाहेक बल वर्गीकरण रोकिएको'
 if((exalt[p]+6)%12===s)return 'नीच'
 const k=lord[s]
 return k===p?'स्वगृही':friends[p].includes(k)?'मित्र राशि':enemies[p].includes(k)?'शत्रु राशि':'सम राशि'
}
export function facts(x,h){
 const sign=(x.sign[0]+h-1)%12,p=lord[sign]
 const residents=n=>planets.filter(i=>x.house[i]===n)
 const other=nums.find(n=>n!==h&&lord[(x.sign[0]+n-1)%12]===p)
 return {sign,p,to:x.house[p],occupants:residents(h),other,also:other?residents(other):[],
 incoming:planets.filter(i=>x.outgoing[i].includes(h))}
}
// Trace a few testable links, keeping incoming and outgoing aspects distinct.
function synthesis(x,P){
 const a=n=>facts(x,n)
 const place=n=>P[a(n).p]+' → '+ne(a(n).to)
 const nine=a(9),ten=a(10)
 const how=nine.p===ten.p?'एउटै स्वामित्व':
   nine.to===ten.to?'युति':
   nine.to===10&&ten.to===9?'राशि परिवर्तन':
   x.outgoing[nine.p].includes(ten.to)?P[nine.p]+'को दृष्टि '+P[ten.p]+'मा':
   x.outgoing[ten.p].includes(nine.to)?P[ten.p]+'को दृष्टि '+P[nine.p]+'मा':'युति, दृष्टि र राशि परिवर्तन तीनै अनुपस्थित'
 const eclipsed=[1,2].filter(p=>[8,9].some(k=>x.house[p]===x.house[k]))
 const axis=planets.slice(0,7).map(p=>(x.house[p]-x.house[8]+12)%12)
 const split=axis.some(d=>d>6)&&axis.some(d=>d>0&&d<6)
 const weak=planets.slice(0,7).filter(p=>x.sign[p]===(exalt[p]+6)%12)
 return `<details><summary>समग्र जाँच · कर्म, धन र योग</summary>
 <p><b>स्वभाव र काम</b> · लग्नेश ${place(1)}। दशमेश ${place(10)}। भाग्येश ${place(9)}। नवमेश र दशमेशको सम्बन्ध — ${how}।</p>
 <p><b>कमाइ र बचत</b> · लाभेश ${place(11)}। धनेश ${place(2)}। व्ययेश ${place(12)}। ${a(11).to===a(2).to?'कमाइ र बचतका स्वामी एउटै भावमा छन्।':'कमाइको बाटो '+focus[a(11).to-1]+'सँग र सञ्चयको बाटो '+focus[a(2).to-1]+'सँग जोडिन्छ।'}</p>
 <p><b>नीचभङ्ग · §१४.३ को दोस्रो सर्त</b> · ${weak.map(p=>P[p]+' नीच छ। भाव '+ne(x.house[p])+([1,4,7,10].includes(x.house[p])?' केन्द्र भएकाले यो सर्त मिल्छ।':' केन्द्रबाहिर छ। अरू सर्त छुट्टै जाँचौँ।')).join(' ')||'सूर्यदेखि शनिसम्म कुनै ग्रह नीच राशिमा छैन।'}</p>
 <p><b>ग्रहण योग · §१४.१</b> · ${eclipsed.length?eclipsed.map(p=>P[p]+'सँग '+P[x.house[p]===x.house[8]?8:9]+' एउटै भावमा छ।').join(' '):'सूर्य र चन्द्र दुवै राहु र केतुभन्दा अलग भावमा छन्।'}</p>
 <p><b>कालसर्प · §१२.४</b> · राहु ${ne(x.house[8])} र केतु ${ne(x.house[9])}। ${split?'दुवैतिर ग्रह छन्। एकातिर मात्र हुनुपर्ने सर्त मिलेन।':axis.some(d=>d===0||d===6)?'सीमाकै भावमा ग्रह छ। राहु र केतुका अंशसँग त्यसको अंश दाँज्नुहोस्।':'सातै ग्रह एकातिर छन्।'}</p></details>`
}
const questions=[
'आफैँले निर्णय लिनुपर्ने काम कुन हो?', 'परिवारको साझा रकम र आफ्नै बचत कति छुट्याउनुभएको छ?',
'आफैँले पहल गरेको पछिल्लो काम के थियो?', 'यसले घरको दिनचर्यामा के फरक पार्छ?',
'यसमा पहिल्यै सिकेको कुन सीप काम लाग्छ?', 'कुन जिम्मेवारीमा नियमित परिश्रम सबैभन्दा बढी पर्छ?',
'अर्को पक्षसँग कुन कुरामा सहमति चाहिन्छ?', 'अचानक फेरिएको अवस्थाले कुन योजना बदलियो?',
'कसको मार्गदर्शन वा कुन अध्ययनले बाटो खोल्यो?', 'यसले कामको जिम्मेवारी कसरी बदल्छ?',
'अपेक्षित लाभ र अहिलेसम्म पाएको लाभमा कति अन्तर छ?', 'कुन खर्च नियमित हो र कुन एकपटक मात्र पर्छ?']

export function guide(root,x,P,S,state,save){
 const demo=x.id==='mithun'
 const list=a=>a.map(i=>P[i]).join(' र ')||'छैन'
 const planet=i=>P[i]+' · '+S[x.sign[i]]+' · भाव '+ne(x.house[i])+' · '+strength(i,x.sign[i])
 const addr=h=>'भाव '+ne(h)+' ('+focus[h-1]+')'
 const overview=nums.map(n=>{
  const f=facts(x,n)
  return '<tr><th>'+ne(n)+' · '+S[f.sign]+'</th><td>'+list(f.occupants)+'</td><td>'+P[f.p]+' → '+ne(f.to)+'</td><td>'+list(f.incoming)+'</td></tr>'
 }).join('')
 const strengthTable=planets.map(i=>'<li>'+planet(i)+' · '+element[x.sign[i]%4]+'</li>').join('')
 const asc=facts(x,1)
 const sunMoon=demo?'§१ · सूर्य अश्विनी ३ र चन्द्र भरणी २। मूल चिनाको अंशअनुसार चन्द्र सूर्यभन्दा करिब १०° अगाडि छ। १२° नपुगेकाले शुक्ल प्रतिपदा चल्दै छ। नवांशमा लग्न मीन र चन्द्र कन्यामा छन्। जन्मसमय केही मिनेट फरक पर्दा नवांश लग्न बदलिन सक्छ।':'जन्मनक्षत्र '+x.nak+' · चरण '+ne(x.pada)+'। नवांशमा लग्न '+S[x.nav[0]]+' र चन्द्र '+S[x.nav[2]]+'।'
 const summary=demo?'बुध दशममा → दशमेश गुरु नवममा → नवमेश शनि लग्नमा। यो तीन स्वामीको क्रम हो। लाभमा धनेश र तृतीयेश भेटिए। पढाइ, काम र कमाइको सम्बन्धलाई जातकले गरेको एउटा कामबाट जाँचौँ।':'पहिले '+topics[x.h-1]+' हेर्नुहोस्। त्यसपछि नमुनाको यही भावसँग दाँज्नुहोस्।'
 root.innerHTML=`<h2>चिना पढ्ने क्रम</h2><p><b>${S[x.sign[0]]} लग्न</b> · लग्नेश ${planet(asc.p)}। जन्मराशि ${S[x.sign[2]]}।</p>
 <details><summary>आधार · राशि, तत्त्व, बल र नवांश</summary>${sunMoon}<ul>${strengthTable}</ul>§३.४–३.५ · यो राशिगत अवस्था हो।</details>
 <details><summary>बाह्रै भावको नक्सा · स्वामी कहाँ गयो?</summary><table><thead><tr><th>भाव र राशि</th><th>ग्रह</th><th>स्वामी → भाव</th><th>हेर्ने ग्रह</th></tr></thead><tbody>${overview}</tbody></table>§३.६ · राहु–केतुको दृष्टि पुष्टि हुन बाँकी छ।</details>
 ${synthesis(x,P)}<p>${summary}</p><div class="picks" role="group" aria-label="भाव छान्नुहोस्">${nums.map(n=>`<button data-house="${n}">${ne(n)} ${focus[n-1]}</button>`).join('')}</div>
 <div class="lesson"></div>`
 const box=root.querySelector('.lesson')
 const buttons=[...root.querySelectorAll('[data-house]')]
 function show(h){
  buttons.forEach((b,i)=>b.setAttribute('aria-pressed',i+1===h))
  const map=root.closest('.work')?.querySelector('.maps svg')
  map?.querySelectorAll('g').forEach((g,i)=>g.classList.toggle('tracked',i===h-1))
  const main=!demo&&h===x.h
  const [title,compare,ref,reason,spoken]=readings[h-1]
  const [j,action,prompt]=main?situation(x):[compare,'']
  const f=facts(x,h),g=facts(x,j),p=f.p,q=g.p
  const other=f.occupants.length?'यहाँ बसेका ग्रहको गुण पनि जोडौँ।':f.other?
   '§७.३ · '+P[p]+'को अर्को घर '+addr(f.other)+' मा ग्रह '+(f.also.length?'छन्। '+list(f.also)+'को प्रभाव पनि जाँचौँ।':'छैन। त्यसैले त्यहाँबाट थप ग्रह जोडिँदैन।'):
   '§७.३ · '+P[p]+'को एउटा मात्र राशि छ। स्वामी बसेको भाव र आउने दृष्टि हेरौँ।'
  const tied=p===q||f.to===g.to||f.to===j||g.to===h||x.outgoing[p].includes(g.to)||x.outgoing[q].includes(f.to)
  const evidence=p===q?'दुवैको स्वामी एउटै ग्रह '+P[p]+' हो।':
    f.to===g.to?'दुवै स्वामी भाव '+ne(f.to)+' मा सँगै छन्।':
    f.to===j&&g.to===h?'दुवै स्वामीले एकअर्काको राशि साटेका छन्।':
    f.to===j?P[p]+' दोस्रो विषयकै '+addr(j)+' मा छ।':
    g.to===h?P[q]+' पहिलो विषयकै '+addr(h)+' मा छ।':
    x.outgoing[p].includes(g.to)?P[p]+'ले '+P[q]+'लाई देख्छ।':
    x.outgoing[q].includes(f.to)?P[q]+'ले '+P[p]+'लाई देख्छ।':
    'स्वामीहरू अलग छन्। युति र प्रत्यक्ष दृष्टि दुवै छैनन्।'
  const link=tied?'दुई विषयको सम्बन्ध यसरी खुल्छ।':'यहाँ दुई प्रश्नको छुट्टाछुट्टै उत्तर खोजौँ।'
  const specific=P[p]+' → '+addr(f.to)+'। '+P[q]+' → '+addr(g.to)+'। '+evidence
  const method=[
   '§९.१ · स्वभावका तीन आधार मिलाउनुहोस्। लग्नमा ग्रह — '+list(f.occupants)+'। लग्नेश '+P[p]+' भाव '+ne(f.to)+' मा छ। चन्द्र '+S[x.sign[2]]+'मा छ।',
   '§१०.१ · आम्दानीका लागि एकादशेश '+P[facts(x,11).p]+' र खर्चका लागि द्वादशेश '+P[facts(x,12).p]+' हेर्नुहोस्। धनेशको बाटो '+addr(f.to)+' हो।',
   '§१०.२–१०.३ · पराक्रमको फल '+addr(f.to)+' सँग जोडिन्छ। परिश्रमको प्रश्नमा शनि '+addr(x.house[7])+' मा छ।',
   '§७.१ · आमाको प्रश्नमा चन्द्र '+addr(x.house[2])+' मा छ। घरको प्रश्नमा चतुर्थेशको गन्तव्य '+addr(f.to)+' प्राथमिक हुन्छ।',
   '§११.१ · सन्तानको प्रश्नमा गुरु '+addr(x.house[5])+' मा छ। अध्ययनको प्रश्नमा नवमेश '+P[facts(x,9).p]+' कहाँ गयो हेर्नुहोस्।',
   '§१०.२ · परिश्रम जाँच्दा षष्ठेश र शनि दाँजौँ। '+(p===7?'शनि स्वयं षष्ठेश हो।':x.house[7]===f.to?'दुवै एउटै भावमा छन्।':'शनि '+addr(x.house[7])+' मा छ।'),
   '§११.६ · विवाहमा शुक्रबाट सातौँ गन्दा '+addr((x.house[6]+5)%12+1)+' पर्छ। व्यापारको साझेदारीमा §१०.७ हेर्नुहोस्।',
   '§७.१ · अष्टमेशको गन्तव्य '+addr(f.to)+' हो। अष्टम भावमा आउने दृष्टि र अष्टमेशमा आउने दृष्टि अलग गन्नुहोस्।',
   '§१०.९ · भाग्येशले लग्नेशलाई '+(x.outgoing[p].includes(asc.to)?'देख्छ।':'देख्दैन।')+' लग्नेशसँगको युति र दृष्टि अलग जाँच्नुहोस्।',
   '§१०.१ · कर्मेशको बाटो '+addr(f.to)+' हो। कमाइका लागि एकादशेश '+P[facts(x,11).p]+'को बाटो '+addr(facts(x,11).to)+' अलग हेर्नुहोस्।',
   '§१०.१ · लाभेश '+addr(f.to)+' मा छ। बचतका लागि धनेश '+P[facts(x,2).p]+' बसेको '+addr(facts(x,2).to)+' हेर्नुहोस्।',
   '§१०.१ · खर्चको बाटो '+addr(f.to)+' हो। बचतका लागि धनेश '+P[facts(x,2).p]+'को स्थान '+addr(facts(x,2).to)+' सँग हिसाब मिलाउनुहोस्।'
  ][h-1]
  const talk=demo?spoken:(tied?'दुवै विषय जोडिएकाले निर्णय गर्दा '+focus[j-1]+'को पक्ष पनि सँगै हेरौँ। ':'यी दुई विषयको छुट्टै हिसाब गरौँ। ')+(prompt||questions[f.to-1])
  const draft='reading:'+x.id+':'+h
  const quiz=(prompt,answer,options)=>`<fieldset><legend>${prompt}</legend>${options.map(n=>`<button data-ok="${n===answer}">${ne(n)}</button>`).join('')}<div role="status"></div></fieldset>`
  const options=[...new Set([h,f.to,g.to,((f.to+5)%12)+1,...nums])].slice(0,3).sort((a,b)=>a-b)
  box.innerHTML=`<h3 tabindex="-1">${ne(h)} · ${topics[h-1]}</h3>
   <p>${demo?title:main?x.situation:'यस भावलाई '+addr(j)+' सँग दाँज्दा के फरक देखिन्छ?'}</p>
   <button class="peek">चिनामा यो भाव हेर्नुहोस् ↑</button><div class="rail" role="group" aria-label="पाठका चरण">${['खोजौँ','जाँचौँ','जोडौँ','बताऔँ'].map((s,i)=>`<button>${ne(i+1)} ${s}</button>`).join('')}</div>
   <div class="panel"><b>§७.१ · लग्नबाट ${ne(h)} गन्नुहोस्।</b>
   <p>${S[f.sign]} · ${element[f.sign%4]} तत्त्व · बसेका ग्रह — ${list(f.occupants)}।</p>
   ${quiz('यस राशिको स्वामी कुन भावमा छ?',f.to,options)}
   <details><summary>सङ्केत</summary>पहिले ${S[f.sign]}को स्वामी ${P[p]} खोज्नुहोस्। अङ्कले राशि जनाउँछ। माथिको बीचको कोठाबाट बायाँतिर भाव गन्नुहोस्।</details></div>
   <div class="panel"><b>भावेश · ${planet(p)}</b>
   <p>भावलाई हेर्ने ग्रह — ${list(f.incoming)}। भावेशसँगै — ${list(facts(x,f.to).occupants.filter(i=>i!==p))}। भावेशलाई हेर्ने ग्रह — ${list(facts(x,f.to).incoming)}।</p>
   <p>${other}</p><p>अभ्यासको कारक · ${planet(karaka[h-1])}।</p>
   <small>§३.६ · ${P[p]}को स्थानलाई १ मानेर गन्दा दृष्टि पर्ने भाव — ${ne(x.outgoing[p].join(', '))}।</small></div>
   <div class="panel"><b>${addr(h)} र ${addr(j)}</b><p>${S[f.sign]} र ${S[g.sign]}का स्वामी खोजेर उनीहरू बसेको भाव जाँच्नुहोस्।</p>
   ${quiz('यी दुई भावका स्वामीको सम्बन्ध कुन हो?',p===q?'एउटै स्वामी':f.to===g.to?'युति':x.outgoing[p].includes(g.to)||x.outgoing[q].includes(f.to)?'दृष्टि':'युति र दृष्टि दुवै छैनन्',['एउटै स्वामी','युति','दृष्टि','युति र दृष्टि दुवै छैनन्'])}
   <details><summary>सम्बन्ध जाँच्नुहोस्</summary>${specific} ${link}
   ${demo?'<p>'+reason+'</p><small>'+ref+'</small>':'<p>'+method+'</p>'}</details></div>
   <div class="panel"><label>जातकलाई दुई वाक्यमा के भन्नुहुन्छ? एउटा आधार र एउटा प्रश्न लेख्नुहोस्।<textarea></textarea></label>
   <small>यसै उपकरणमा सुरक्षित हुन्छ। व्यक्तिगत विवरण नलेख्नुहोस्।</small>
   <details><summary>नमुना उत्तरसँग दाँज्नुहोस्</summary><b>आधार</b><p>${demo?reason:specific+' '+method}</p>
   <b>जातकसँग संवाद</b><p>${talk}</p>${action?'<b>व्यावहारिक सुझाव</b><p>'+action+'</p>':''}
   <small>सम्पादकीय अभ्यास · ${demo?ref:'§७.१–७.३'}। स्रोतका नियम र अभ्यासका सुझाव छुट्याउनुहोस्।</small></details>
   <a href="${demo?'#H'+h:'#mithun-'+h}">${demo?'यही भावका दस चिना अभ्यास गर्नुहोस्':'नमुना चिनामा यही भाव हेर्नुहोस्'} →</a></div>
   <button class="advance"></button>`
  box.querySelector('.peek').onclick=()=>map?.scrollIntoView({block:'center'})
  const area=box.querySelector('textarea')
  const slot=document.createComment('draft')
  area.replaceWith(slot)
  area.value=state[draft]||''
  area.oninput=()=>{state[draft]=area.value;save()}
  for(const b of box.querySelectorAll('[data-ok]'))b.onclick=()=>{
   const field=b.parentElement,ok=b.dataset.ok==='true'
   field.querySelector('[role=status]').textContent=ok?'मिल्यो। '+(field===box.querySelector('fieldset')?planet(p):specific):'फेरि हेर्नुहोस्। '+(field===box.querySelector('fieldset')?S[f.sign]+'को स्वामी '+P[p]+' खोजेर लग्नबाट गन्नुहोस्।':P[p]+' र '+P[q]+'को स्थान र दृष्टि दाँज्नुहोस्।')
  }
  const stages=[...box.querySelectorAll('.rail button')],next=box.querySelector('.advance')
  function step(i){
   if(i===3)slot.replaceWith(area)
   else if(area.isConnected)area.replaceWith(slot)
   stages.forEach((b,k)=>b.setAttribute('aria-pressed',k===i))
   box.querySelectorAll('.panel').forEach((el,k)=>el.hidden=k!==i)
   next.textContent=i===3?(h===12?'पहिलो भावमा फर्कनुहोस्':'अर्को भाव →'):'अब '+stages[i+1].textContent+' →'
   next.onclick=()=>i===3?choose(h%12+1):stepAndFocus(i+1)
  }
  function stepAndFocus(i){step(i);stages[i].focus()}
  stages.forEach((b,i)=>b.onclick=()=>step(i))
  step(0)
 }
 function choose(h){show(h);box.querySelector('h3').focus()}
 buttons.forEach((b,i)=>b.onclick=()=>choose(i+1))
 show(x.h)
}
