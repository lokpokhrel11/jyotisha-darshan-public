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
function chart(x,sign,label){
 const points=[[180,90],[90,37],[36,90],[90,180],[36,270],[90,323],[180,270],[270,323],[324,270],[270,180],[324,90],[270,37]]
 return `<div><h3>${label}</h3><svg viewBox="-2 -2 364 364" role="img" aria-label="${label} · ग्रह विवरण तल तालिकामा"><path d="M0 0H360V360H0Z M0 0L360 360M360 0L0 360M180 0L360 180 180 360 0 180Z" fill="none" stroke="#9d783c" stroke-width="1.6"/>${points.map(([a,b],i)=>{
 const s=(sign[0]+i)%12
 const names=['','सू','च','मं','बु','गु','शु','श','रा','के'].filter((n,j)=>n&&sign[j]===s)
 const lines=names.join(' ').match(/(?:\S+\s*){1,3}/gu)||[]
 return `<g text-anchor="middle" transform="translate(${a},${b-lines.length*7})"><text fill="#805615" y="5">${s+1}</text>${lines.map((v,k)=>`<text y="${21+k*15}" font-size="13">${v}</text>`).join('')}</g>`
 }).join('')}</svg></div>`
}
function render(){
 const hash=location.hash.slice(1),x=cases.find(c=>c.id===hash)
 $('#filters').style.display=x?'none':'grid'
 $('h1').textContent=x?x.id+' · '+x.name:'व्यावहारिक फलादेश'
 summary()
 if(!x){
 if(/^H\d+$/.test(hash))filter.value=hash.slice(1)
 const rows=cases.filter(c=>(!filter.value||c.h==filter.value)&&(c.id+' '+c.title+' '+c.situation).toLowerCase().includes(search.value.trim().toLowerCase())&&[true,state['star'+c.id],state['rev'+c.id],c.questions.some(q=>!state[q.id]?.trim())][statusFilter.selectedIndex])
 const h=houses[filter.value-1]
 view.innerHTML=(h?`<section><h2>${h.title} भाव</h2>पहिले राशि र स्वामी पत्ता लगाउनुहोस्। त्यसपछि निवासी ग्रह, बाहिर जाने र भित्र आउने दृष्टि छुट्याउनुहोस्। तीन तहमा एउटै चिना पुनः पढ्नुहोस्।</section>`:'')+`<p role="status">${rows.length} अभ्यास चिना</p><div class="grid">${rows.map(c=>`<article><a href="#${c.id}">${c.title} · ${c.id} ${state['star'+c.id]?'★':''}<h3>${c.name}</h3></a>${c.situation}<p>${c.questions.filter(q=>state[q.id]?.trim()).length}/5 उत्तर</p></article>`).join('')}</div>`
 return
 }
 view.innerHTML=`<a href="#H${x.h}">← ${x.title} भाव</a> <button id="star">★ चिनो</button><button id="rev">पुनरावृत्ति</button>
 <h2>${x.situation}</h2><section>वि.सं. ${x.bs} · ई.सं. ${x.date} · ${x.weekday} · ${x.time}<br>काठमाडौँ 27.7172°N 85.3240°E · Asia/Kathmandu UTC+05:45<br>सूर्योदय ${x.sunrise} · इष्टकाल ${x.ishta}<br>लग्न ${S[x.sign[0]]} · जन्मराशि ${S[x.sign[2]]} · ${x.nak} चरण ${x.pada}<br>महादशा / अन्तर्दशा ${x.dasha} · महादशा शेष ${x.balance} वर्ष
 <details><summary>अभ्यास मिति · 2026-04-14 · 12:00 NPT</summary>गुरु ${S[Math.floor(x.transit[5]/108000000)]} · शनि ${S[Math.floor(x.transit[7]/108000000)]} · दशा / अन्तर्दशा ${x.reviewPair}</details>
 भयात ${x.elapsed.toFixed(1)} सेकेन्ड · भभोग ${x.total.toFixed(1)} सेकेन्ड<div class="grid">${chart(x,x.sign,'D1 · जन्मकुण्डली')}${chart(x,x.nav,'D9 · नवांश')}</div>
 <table><thead><tr><th>ग्रह</th><th>D1 राशि</th><th>भाव</th><th>D9</th><th>दृष्टि → भाव</th></tr></thead><tbody>${P.map((p,i)=>`<tr><th>${p}</th><td>${S[x.sign[i]]} ${(x.a[i]%108000000/3600000).toFixed(4)}°</td><td>${x.house[i]}</td><td>${S[x.nav[i]]}</td><td>${x.outgoing[i].join(', ')||'—'}</td></tr>`).join('')}</tbody></table>
 <details><summary>सबै भावमा आउने पूर्ण दृष्टि</summary>${houses.map(c=>c.title+' ← '+(P.filter((_,n)=>x.outgoing[n].includes(c.h)).join(', ')||'छैन')).join('<br>')}</details></section>
 ${x.questions.map(q=>`<section id="${q.id}"><h3>${q.id} · ${['आधारभूत','मध्यम','उन्नत'][q.level-1]}</h3>${q.q}<br><small>अध्ययन नोट · ${q.refs.join(' · ')} (पृष्ठ.खण्ड)</small><p>${q.choices?.map(v=>`<button data-choice="${v}">${v}</button>`).join('')||''}<span role="status"></span></p>
 <label>आफ्नो तर्क<textarea></textarea></label>
 <button class="hint">सङ्केत</button><button class="show">समाधान हेर्नुहोस्</button><div class="tips"></div><div hidden><ol>${q.answer.map(a=>'<li>'+a+'</li>').join('')}</ol><strong>सामान्य भूल</strong> · ${q.mistake||['राशि अङ्कलाई भाव क्रम ठान्नु।','युति देख्दैमा फल निश्चित मान्नु।','जन्मदशालाई वर्तमान दशा मान्नु।'][q.level-1]}</div></section>`).join('')}
 <a href="#H${x.h}">भाव सूची</a> · <a href="#${cases[(cases.indexOf(x)+1)%120].id}">अर्को चिना →</a>`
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
 hint.onclick=()=>{box.querySelector('.tips').append(q.hints[n++]+' ');hint.disabled=n===2}
 box.querySelector('.show').onclick=()=>{box.lastElementChild.hidden=!box.lastElementChild.hidden}
 box.querySelectorAll('[data-choice]').forEach(b=>b.onclick=()=>box.querySelector('span').textContent=b.dataset.choice===q.key?'सही। अब कारण लेख्नुहोस्।':'फेरि गन्नुहोस्।')
 }
}
search.oninput=statusFilter.onchange=render
filter.onchange=()=>{history.replaceState(null,'','#H'+filter.value);render()}
window.onhashchange=()=>{render();window.scrollTo(0,0);$('h1').focus({preventScroll:true})}
render()
