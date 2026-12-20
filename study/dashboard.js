const dashboard=document.querySelector('#progress')
const checks=Array.from(document.querySelectorAll('[data-week]'))
const weekKey='jd-weeks-173-v1'
function readState(key,fallback={}){
 try{return JSON.parse(localStorage.getItem(key))??fallback}catch{return fallback}
}
function updateProgress(){
 const weekly=readState(weekKey)
 checks.forEach(c=>c.checked=weekly[c.dataset.week]===true)
 const completed=checks.filter(c=>c.checked).length
 const next=checks.find(c=>!c.checked)
 const stats=Object.values(readState('jd-exam-stats-v1'))
 const sum=field=>stats.reduce((n,x)=>n+(Number(x?.[field])||0),0)
 const answers=readState('jd-practical-v1')
 const written=Object.keys(answers).filter(k=>/^F\d{3}-[1-5]$/.test(k)&&String(answers[k]).trim()).length
 let known=0,missed=0,reverse=0
 for(const module of ['graha-bala','nakshatra','rashi','yoga','dasha','gochar',
 ...Array.from({length:12},(_,i)=>['study-bhava'+(i+1),'navagraha-'+(i+1),'lord-'+(i+1)]).flat()]){
  for(const [key,value] of Object.entries(readState('jd-'+module+'-v1'))){
   if(key.startsWith('reverse')){reverse++;continue}
   if(value===true)known++
   if(value===false)missed++
  }
 }
 const metrics=[['पूरा हप्ता',completed,15],['सम्झिएका कार्ड',known,1190],['लेखिएका उत्तर',written,600]]
 dashboard.innerHTML=metrics.map(([title,n,total])=>`<label>${title} · ${n}/${total}<progress max="${total}" value="${n}"></progress></label>`).join('')+
 `<p>कार्ड पुनरावृत्ति ${missed} · उल्टो अभ्यास ${reverse} · परीक्षा सही ${sum('correct')}/${sum('total')}</p>
 <a href="${next?'#week-'+next.dataset.week:'#bhava-exam'}">${next?'हप्ता '+next.dataset.week+' खोल्नुहोस्':'परीक्षा दिनुहोस्'}</a> · <a href="../practical/">चिना अभ्यास</a>`
}
for(const c of checks)c.onchange=()=>{
 const saved=readState(weekKey)
 saved[c.dataset.week]=c.checked
 try{localStorage.setItem(weekKey,JSON.stringify(saved))}catch{dashboard.textContent='प्रगति सुरक्षित भएन।';return}
 updateProgress()
}
window.addEventListener('pageshow',updateProgress)
window.addEventListener('storage',updateProgress)
document.addEventListener('click',e=>{
 if(e.target.closest('button'))updateProgress()
})
updateProgress()
