const dashboard=document.querySelector('#progress')
const checks=Array.from(document.querySelectorAll('[data-week]'))
const weekKey='jd-weeks-173-v1'
function readState(key,fallback={}){
 try{
  const data=JSON.parse(localStorage.getItem(key))
  return data&&typeof data==='object'&&Array.isArray(data)===Array.isArray(fallback)?data:fallback
 }catch{return fallback}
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
 const targets=[]
 let known=0,missed=0,reverse=0
 for(const module of ['graha-bala','nakshatra','rashi','yoga','dasha','gochar',
 ...Array.from({length:12},(_,i)=>['study-bhava'+(i+1),'navagraha-'+(i+1),'lord-'+(i+1)]).flat()]){
  const ratings=readState('jd-'+module+'-v1')
  const house=module.match(/(\d+)$/)?.[1]
  const panel=document.getElementById(house?'bhava-study-'+house:module+'-study')
  const prefix=module.startsWith('lord')?'l-':module.startsWith('navagraha')?'ng-':house?'':'r-'
  for(const direction of prefix==='l-'?['forward','reverse']:['']){
   const count=Object.keys(ratings).filter(k=>k.startsWith(direction)&&ratings[k]===false).length
   if(count&&panel)targets.push({panel,prefix,direction,count})
  }
  for(const [key,value] of Object.entries(ratings)){
   if(key.startsWith('reverse')){reverse++;continue}
   if(value===true)known++
   if(value===false)missed++
  }
 }
 const links=document.querySelector('#review-links')
 links.replaceChildren()
 for(const {panel,prefix,direction,count} of targets){
  const button=document.createElement('button')
  const topic={'ng-':'नवग्रह','l-':direction==='reverse'?'भावेश उल्टो':'भावेश','':'भाव','r-':''}[prefix]
  button.textContent=panel.querySelector('summary').textContent+' · '+topic+' ('+count+')'
  button.onclick=()=>{
   panel.open=true
   if(direction){
    const select=panel.querySelector('[data-l-mode]')
    select.value=direction
    select.dispatchEvent(new Event('change'))
   }
   const action=panel.querySelector('[data-'+prefix+'action="review"]')
   for(let el=action;el;el=el.parentElement)if(el.tagName==='DETAILS')el.open=true
   action.click()
   action.focus()
   action.scrollIntoView({block:'center'})
  }
  links.append(button)
 }
 const failed=readState('jd-bhava-exam-v1',[])
 if(failed.length){
  const button=document.createElement('button')
  button.textContent='परीक्षाका छुटेका प्रश्न ('+failed.length+')'
  button.onclick=()=>{
   const exam=document.querySelector('#bhava-exam')
   exam.open=true
   exam.querySelector('[data-mode]').value='mixed'
   exam.querySelector('[data-house]').value='all'
   exam.querySelector('[data-review]').click()
   exam.scrollIntoView()
  }
  links.append(button)
 }
 for(const [prefix,label] of [['star','चिनो'],['rev','पुनरावृत्ति']]){
  const ids=Object.keys(answers).filter(k=>k.startsWith(prefix)&&/^F(0[0-9]{2}|1[01][0-9]|120)$/.test(k.slice(prefix.length))&&answers[k]===true)
  if(!ids.length)continue
  const group=document.createElement('details')
  const summary=document.createElement('summary')
  summary.textContent=label+' · चिना '+ids.length
  group.append(summary)
  for(const key of ids){
   const a=document.createElement('a')
   a.className='tag'
   a.textContent=key.slice(prefix.length)
   a.href='../practical/#'+a.textContent
   group.append(a)
  }
  links.append(group)
 }
 if(!links.children.length)links.textContent='अहिले छुटेका कार्ड वा परीक्षा प्रश्न छैनन्।'
 const attempts=labAttempts()
 const passed=checks.filter(c=>attempts[c.dataset.week]===true).length
 const repeat=checks.filter(c=>attempts[c.dataset.week]===false)
 if(repeat.length){
  if(!links.children.length)links.replaceChildren()
  for(const c of repeat){
   const a=document.createElement('a')
   a.className='tag'
   a.href='#week-'+c.dataset.week
   a.textContent='हप्ता '+c.dataset.week+' फेरि प्रयास गर्नुहोस्'
   links.append(a)
  }
 }
 const metrics=[['पूरा हप्ता',completed,15],['साप्ताहिक प्रश्न सही',passed,15],['सम्झिएका कार्ड',known,1190],['लेखिएका उत्तर',written,600]]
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
