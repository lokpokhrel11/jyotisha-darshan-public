import {chart} from './chart.js'
const $=s=>document.querySelector(s)
async function loadCases(){
 try{
  const response=await fetch('cases.json')
  if(!response.ok)throw Error('Unavailable')
  return await response.json()
 }catch{
  $('#view').innerHTML='<p role="alert">चिना सूची खुल्न सकेन। इन्टरनेट जाँच्नुहोस्।</p><button>पुनः प्रयास गर्नुहोस्</button>'
  $('#view button').onclick=()=>location.reload()
  return {cases:[]}
 }
}
const {cases,P,S}=await loadCases()
const view=$('#view'),filter=$('select'),statusFilter=$('select:last-child'),search=$('input')
const key='jd-practical-v1'
let state={}
function stored(){
 try{
  const data=JSON.parse(localStorage.getItem(key))
  if(data&&typeof data==='object'&&!Array.isArray(data))return data
 }catch{}
 return {}
}
state=stored()
const written=id=>typeof state[id]==='string'&&state[id].trim()
const summary=()=>$('#summary').textContent='लेखिएका उत्तर '+cases.flatMap(x=>x.questions).filter(q=>written(q.id)).length+' / 600 · यही उपकरणमा मात्र'
function save(id){
 try{localStorage.setItem(key,JSON.stringify({...stored(),[id]:state[id]}))}catch{$('#notice').textContent='उत्तर सुरक्षित भएन।'}
 summary()
}
const houses=cases.filter((_,i)=>i%10===0)
houses.forEach(x=>filter.add(new Option(x.title,x.h)))
function render(){
 const hash=location.hash.slice(1),x=cases.find(c=>c.id===hash)
 $('#filters').style.display=x?'none':'grid'
 $('h1').textContent=x?x.id+' · '+x.name:'व्यावहारिक फलादेश'
 summary()
 if(!x){
 filter.value=/^H\d+$/.test(hash)?hash.slice(1):''
 const rows=cases.filter(c=>(!filter.value||c.h==filter.value)&&studyText([c.id,c.title,c.situation,c.nak,c.dasha,...c.questions.map(q=>q.q)].join(' ')).includes(studyText(search.value))&&[true,state['star'+c.id],state['rev'+c.id],c.questions.some(q=>!written(q.id))][statusFilter.selectedIndex])
 const h=houses[filter.value-1]
 view.innerHTML=(h?`<section><h2>${h.title} भाव</h2>पहिले राशि र स्वामी पत्ता लगाउनुहोस्। त्यसपछि निवासी ग्रह, बाहिर जाने र भित्र आउने दृष्टि छुट्याउनुहोस्। तीन तहमा एउटै चिना पुनः पढ्नुहोस्।</section>`:'')+`<p role="status">${rows.length} अभ्यास चिना</p><div class="grid">${rows.map(c=>`<article><a href="#${c.id}">${c.title} · ${c.id} ${state['star'+c.id]?'★':''}<h3>${c.name}</h3></a>${c.situation}<p>${c.questions.filter(q=>written(q.id)).length}/5 उत्तर</p></article>`).join('')}</div>`
 return
 }
 view.innerHTML=`<a href="../study/#bhava-study-${x.h}">स्मरण अभ्यास</a> · <a href="#H${x.h}">← ${x.title} भाव</a> <button id="star">★ चिनो</button><button id="rev">पुनरावृत्ति</button>
 <h2>${x.situation}</h2><section>वि.सं. ${x.bs} · ई.सं. ${x.date} · ${x.weekday} · ${x.time}<br>काठमाडौँ 27.7172°N 85.3240°E · Asia/Kathmandu UTC+05:45<br>सूर्योदय ${x.sunrise} · इष्टकाल ${x.ishta}<br>लग्न ${S[x.sign[0]]} · जन्मराशि ${S[x.sign[2]]} · ${x.nak} चरण ${x.pada}<br>महादशा / अन्तर्दशा ${x.dasha} · महादशा शेष ${x.balance} वर्ष
 <details><summary>अभ्यास मिति · 2026-04-14 · 12:00 NPT</summary>गुरु ${S[Math.floor(x.transit[5]/108000000)]} · शनि ${S[Math.floor(x.transit[7]/108000000)]} · दशा / अन्तर्दशा ${x.reviewPair}</details>
 भयात ${x.elapsed.toFixed(1)} सेकेन्ड · भभोग ${x.total.toFixed(1)} सेकेन्ड<div class="grid">${chart(x,x.sign,'D1 · जन्मकुण्डली')}${chart(x,x.nav,'D9 · नवांश')}</div>
 <table><thead><tr><th>ग्रह</th><th>D1 राशि</th><th>भाव</th><th>D9</th><th>दृष्टि → भाव</th></tr></thead><tbody>${P.map((p,i)=>`<tr><th>${p}</th><td>${S[x.sign[i]]} ${(x.a[i]%108000000/3600000).toFixed(4)}°</td><td>${x.house[i]}</td><td>${S[x.nav[i]]}</td><td>${x.outgoing[i].join(', ')||'—'}</td></tr>`).join('')}</tbody></table>
 <details><summary>सबै भावमा आउने पूर्ण दृष्टि</summary>${houses.map(c=>c.title+' ← '+(P.filter((_,n)=>x.outgoing[n].includes(c.h)).join(', ')||'छैन')).join('<br>')}</details></section>
 <p><a href="../study/notes/?case=${x.id}">थप चार अभ्यास · तिथि, ग्रहबल, नाता र नक्षत्र →</a> · <a href="../study/notes/?set=conditions&case=${x.id}">खाली भाव, ग्रहण योग र पापकर्तरीको जाँच →</a> · <a href="../study/notes/?set=extra&page=${x.id}">जन्मनक्षत्र र फलादेश →</a></p>
 ${x.questions.map(q=>`<section id="${q.id}"><h3>${q.id} · ${['आधारभूत','मध्यम','उन्नत'][q.level-1]}</h3>${q.q}<br><small>अध्ययन नोट · ${q.refs.join(' · ')} (पृष्ठ.खण्ड)</small><p>${q.choices?.map(v=>`<button data-choice="${v}">${v}</button>`).join('')||''}<span role="status"></span></p>
 <label>आफ्नो तर्क<textarea></textarea></label>
 <button class="hint">सङ्केत</button><button class="show">समाधान हेर्नुहोस्</button><div class="tips"></div><div hidden><ol>${q.answer.map(a=>'<li>'+a+'</li>').join('')}</ol><strong>सामान्य भूल</strong> · ${q.mistake||['राशि अङ्कलाई भाव क्रम ठान्नु।','युति देख्दैमा फल निश्चित मान्नु।','जन्मदशालाई वर्तमान दशा मान्नु।'][q.level-1]}</div></section>`).join('')}
 <a href="#H${x.h}">भाव सूची</a> · <a href="#${cases[(cases.indexOf(x)+1)%120].id}">अर्को चिना →</a>`
 for(const id of ['star','rev']){
 const btn=$('#'+id),k=id+x.id
 const sync=()=>{btn.setAttribute('aria-pressed',!!state[k]);btn.style.background=state[k]?'#805615':''}
 sync()
 btn.onclick=()=>{state[k]=!state[k];save(k);sync()}
 }
 for(const q of x.questions){
 const box=document.getElementById(q.id),area=box.querySelector('textarea'),hint=box.querySelector('.hint')
 area.value=state[q.id]||''
 area.oninput=()=>{state[q.id]=area.value;save(q.id)}
 let n=0
 hint.onclick=()=>{box.querySelector('.tips').append(q.hints[n++]+' ');hint.disabled=n===2}
 const reveal=box.querySelector('.show')
 reveal.setAttribute('aria-expanded','false')
 reveal.onclick=()=>{
  const solution=box.lastElementChild
  solution.hidden=!solution.hidden
  reveal.textContent=solution.hidden?'समाधान हेर्नुहोस्':'समाधान बन्द गर्नुहोस्'
  reveal.setAttribute('aria-expanded',String(!solution.hidden))
 }
 box.querySelectorAll('[data-choice]').forEach(b=>b.onclick=()=>box.querySelector('span').textContent=b.dataset.choice===q.key?'सही। अब कारण लेख्नुहोस्।':'फेरि गन्नुहोस्।')
 }
}
$('#allCases').onclick=()=>{filter.value='';search.value='';statusFilter.selectedIndex=0;if(!location.hash)render()}
search.oninput=statusFilter.onchange=render
filter.onchange=()=>{history.replaceState(null,'','#H'+filter.value);render()}
window.onhashchange=()=>{if(cases.length)render();window.scrollTo(0,0);$('h1').focus({preventScroll:true})}
if(cases.length)render()
window.addEventListener('pageshow',e=>{if(e.persisted&&cases.length){state=stored();render()}})
