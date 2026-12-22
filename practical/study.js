import {guide} from './reading.mjs?v=3'
import {model} from './model.mjs'
import {chart} from './chart.js'
const $=s=>document.querySelector(s)
const {cases,P,S}=await fetch('cases.json').then(r=>r.json())
const view=$('#view'),filter=$('select'),statusFilter=$('select:last-child'),search=$('input')
const key='jd-practical-v1'
let state={}
try{state=JSON.parse(localStorage.getItem(key))||{}}catch{}
const summary=()=>$('#summary').textContent='लेखिएका उत्तर '+cases.flatMap(x=>x.questions).filter(q=>state[q.id]?.trim()).length+' / 600 · यही उपकरणमा मात्र'
function save(){
 try{localStorage.setItem(key,JSON.stringify(state))}catch{$('#notice').textContent='उत्तर सुरक्षित भएन।'}
 summary()
}
const houses=cases.filter((_,i)=>i%10===0)
houses.forEach(x=>filter.add(new Option(x.title,x.h)))
function render(){
 const hash=location.hash.slice(1),x=cases.find(c=>c.id===hash)
 const sample=/^mithun(?:-([1-9]|1[0-2]))?$/.exec(hash)
 $('#filters').style.display=x||sample?'none':'grid'
 $('h1').textContent=x?x.id+' · '+x.name:'व्यावहारिक फलादेश'
 summary()
 if(sample){
  $('h1').textContent='मिथुन लग्न · नमुना फलादेश'
  view.innerHTML=`<a href="#">← अभ्यास सूची</a><p>यो अभ्यास तोकिएका नमुना चिनाका लागि हो। भाव खोज्नुहोस्, ग्रहबल र दृष्टि जाँच्नुहोस्, अर्को भावसँग जोड्नुहोस् अनि आफ्नो फलादेश लेखेर नमुनासँग दाँज्नुहोस्।</p>
  <div class="work"><div class="maps">${chart(model,model.sign,'जन्मकुण्डली · D1')}<details><summary>नवांशसँग दाँज्नुहोस्</summary>${chart(model,model.nav,'नवांश · D9')}${P.map((p,i)=>p+' · '+S[model.nav[i]]).join(' / ')}</details></div><section class="guide"></section></div>
  <details><summary>समग्र फलादेश · एकैपटक कसरी सुनाउने?</summary>
  <p>तपाईंको चिनामा सिकाइ, काम र आफ्नै पहलबाट आएको कमाइ आपसमा जोडिएका छन्। पढेको विषय कहाँ काम लाग्यो र आफैँ अघि सरेर कुन अवसर पाउनुभयो? प्रतिस्पर्धामा तयारीका लागि नियमित समय छुट्याउने र घरमा जिम्मेवारी बाँड्ने विषय सँगै हेरौँ। सम्बन्धमा आफ्नै रोजाइ र साझा निर्णय दुवैबारे कुरा गरौँ।</p>
  <b>आधार जाँचौँ · §१२.४ र §१४.१</b>
  <p>दशमेश गुरु र पञ्चमेश शुक्रको युति छ। गुरुको पाँचौँ दृष्टि नवमेश शनिमा पर्छ। राहु र केतुको एकातिर लग्नमा शनि र मङ्गल छन्, अर्कातिर नवममा गुरु र शुक्र छन्। त्यसैले कालसर्पको सर्त पुग्दैन। सूर्य र चन्द्रसँग राहु वा केतु नबसेकाले ग्रहण योग पनि छैन।</p>
  <p>घटना कहिले भन्ने प्रश्नमा मितिसहितको दशा चाहिन्छ। यस अभ्यासमा जन्मविवरण राखिएको छैन।</p></details>`
  guide($('.guide'),{...model,h:Number(sample[1]||1)},P,S,state,save)
  return
 }
 if(!x){
 if(/^H\d+$/.test(hash))filter.value=hash.slice(1)
 const rows=cases.filter(c=>(!filter.value||c.h==filter.value)&&(c.id+' '+c.title+' '+c.situation).toLowerCase().includes(search.value.trim().toLowerCase())&&[true,state['star'+c.id],state['rev'+c.id],c.questions.some(q=>!state[q.id]?.trim())][statusFilter.selectedIndex])
 const h=houses[filter.value-1]
 view.innerHTML=`<section class="intro"><a href="#mithun-${h?.h||1}">नमुना फलादेश · मिथुन लग्नबाट सिकौँ →</a><br>पहिले नमुना हेर्नुहोस्। त्यसपछि तलको कुनै चिना रोजेर त्यही विधि प्रयोग गर्नुहोस्।</section>`+(h?`<section><h2>${h.title} भाव</h2>पहिले राशि र स्वामी पत्ता लगाउनुहोस्। त्यसपछि निवासी ग्रह, बाहिर जाने र भित्र आउने दृष्टि छुट्याउनुहोस्। तीन तहमा एउटै चिना पुनः पढ्नुहोस्।</section>`:'')+`<p role="status">${rows.length} अभ्यास चिना</p><div class="grid">${rows.map(c=>`<article id="${c.id}">${houses[c.h-1]===c?`<span id="H${c.h}"></span>`:''}<a href="#${c.id}">${c.title} · ${c.id} ${state['star'+c.id]?'★':''}<h3>${c.name}</h3></a>${c.situation}<p>${c.questions.filter(q=>state[q.id]?.trim()).length}/5 उत्तर</p></article>`).join('')}</div>`
 return
 }
 view.innerHTML=`<a href="../study/#bhava-study-${x.h}">स्मरण अभ्यास</a> · <a href="#H${x.h}">← ${x.title} भाव</a> <button id="star">★ चिनो</button><button id="rev">पुनरावृत्ति</button>
 <h2>${x.situation}</h2>
 <div class="work"><div class="maps">${chart(x,x.sign,'जन्मकुण्डली · '+x.id)}</div><section class="guide"></section></div>
 <details><summary>ग्रहस्पष्ट, नवांश र गणना हेर्नुहोस्</summary>वि.सं. ${x.bs} · ई.सं. ${x.date} · ${x.weekday} · ${x.time}<br>काठमाडौँ 27.7172°N 85.3240°E · Asia/Kathmandu UTC+05:45<br>सूर्योदय ${x.sunrise} · इष्टकाल ${x.ishta}<br>लग्न ${S[x.sign[0]]} · जन्मराशि ${S[x.sign[2]]} · ${x.nak} चरण ${x.pada}<br>महादशा / अन्तर्दशा ${x.dasha} · महादशा शेष ${x.balance} वर्ष
 <details><summary>अभ्यास मिति · 2026-04-14 · 12:00 NPT</summary>गुरु ${S[Math.floor(x.transit[5]/108000000)]} · शनि ${S[Math.floor(x.transit[7]/108000000)]} · दशा / अन्तर्दशा ${x.reviewPair}</details>
 भयात ${x.elapsed.toFixed(1)} सेकेन्ड · भभोग ${x.total.toFixed(1)} सेकेन्ड<div class="grid">${chart(x,x.nav,'D9 · नवांश')}</div>
 <table><thead><tr><th>ग्रह</th><th>D1 राशि</th><th>भाव</th><th>D9</th><th>दृष्टि → भाव</th></tr></thead><tbody>${P.map((p,i)=>`<tr><th>${p}</th><td>${S[x.sign[i]]} ${(x.a[i]%108000000/3600000).toFixed(4)}°</td><td>${x.house[i]}</td><td>${S[x.nav[i]]}</td><td>${x.outgoing[i].join(', ')||'—'}</td></tr>`).join('')}</tbody></table>
 <details><summary>सबै भावमा आउने पूर्ण दृष्टि</summary>${houses.map(c=>c.title+' ← '+(P.filter((_,n)=>x.outgoing[n].includes(c.h)).join(', ')||'छैन')).join('<br>')}</details></details>
 <h2>थप अभ्यास · पाँच प्रश्न</h2>
 ${x.questions.map(q=>`<section id="${q.id}"><h3>${q.id} · ${['आधारभूत','मध्यम','उन्नत'][q.level-1]}</h3>${q.q}<br><small>अध्ययन नोट · ${(q.secs||[]).map(s=>/^[०-९]/.test(s)?'§'+s:s).join(' · ')}</small><p>${q.choices?.map(v=>`<button data-choice="${v}">${v}</button>`).join('')||''}<span role="status"></span></p>
 <label>आफ्नो तर्क<textarea></textarea></label>
 <button class="hint">सङ्केत</button><button class="show">समाधान हेर्नुहोस्</button><div class="tips"></div><div hidden><ol>${q.answer.map(a=>'<li>'+a+'</li>').join('')}</ol><p><strong>सामान्य भूल</strong> · ${q.mistake||['राशि अङ्कलाई भाव क्रम ठान्नु।','युति देख्दैमा फल निश्चित मान्नु।','जन्मदशालाई वर्तमान दशा मान्नु।'][q.level-1]}</p>${q.alt?`<p><strong>अर्को सम्भावित अर्थ</strong> · ${q.alt}</p>`:''}${q.uncertain?`<p><strong>अनिश्चितता</strong> · ${q.uncertain}</p>`:''}</div></section>`).join('')}
 <a href="#H${x.h}">भाव सूची</a> · <a href="#${cases[(cases.indexOf(x)+1)%120].id}">अर्को चिना →</a>`
 guide($('.guide'),x,P,S,state,save)
 for(const id of ['star','rev']){
 const btn=$('#'+id),k=id+x.id
 const sync=()=>{btn.setAttribute('aria-pressed',!!state[k]);btn.style.background=state[k]?'#805615':''}
 sync()
 btn.onclick=()=>{state[k]=!state[k];save();sync()}
 }
 for(const q of x.questions){
 const box=document.getElementById(q.id),area=box.querySelector('textarea'),hint=box.querySelector('.hint')
 area.value=state[q.id]||''
 area.oninput=()=>{state[q.id]=area.value;save()}
 let n=0
 hint.onclick=()=>{box.querySelector('.tips').append(q.hints[n++]+' ');hint.disabled=n>=q.hints.length}
 box.querySelector('.show').onclick=()=>{box.lastElementChild.hidden=!box.lastElementChild.hidden}
 box.querySelectorAll('[data-choice]').forEach(b=>b.onclick=()=>box.querySelector('span').textContent=b.dataset.choice===q.key?'सही। अब कारण लेख्नुहोस्।':'फेरि गन्नुहोस्।')
 }
}
search.oninput=statusFilter.onchange=render
filter.onchange=()=>{history.replaceState(null,'','#H'+filter.value);render()}
window.onhashchange=()=>{render();window.scrollTo(0,0);$('h1').focus({preventScroll:true})}
render()
