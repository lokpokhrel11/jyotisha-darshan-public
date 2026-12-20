(()=>{
 const entries=document.querySelectorAll('.learn-nav a')
 function sync(){
  for(const el of entries){
   const target=new URL(el.href)
   const here=location.pathname.replace(/index\.html$/,'')===target.pathname
   const current=here&&(!target.hash||target.hash===location.hash||
    (target.hash==='#curriculum'&&location.hash.startsWith('#week-'))||
    (target.hash==='#study-jump'&&location.hash.includes('-study')))
   if(current)el.setAttribute('aria-current','location')
   else el.removeAttribute('aria-current')
  }
  const resume=document.querySelector('.hub-resume')
  if(!resume)return
  try{
   const saved=JSON.parse(localStorage.getItem('jd-weeks-173-v1'))||{}
   const cases=JSON.parse(localStorage.getItem('jd-practical-v1'))||{}
   const done=Array.from({length:15},(_,i)=>saved[i+1]===true)
   const count=done.filter(Boolean).length
   const written=Object.keys(cases).filter(k=>/^F\d{3}-[1-5]$/.test(k)&&typeof cases[k]==='string'&&cases[k].trim()).length
   const next=done.indexOf(false)+1
   resume.href=next?'study/#week-'+next:'study/#bhava-exam'
   resume.textContent=next?'हप्ता '+next+' खोल्नुहोस्':'परीक्षा दिनुहोस्'
   document.getElementById('caseProgress').textContent='यस उपकरणमा · पूरा हप्ता '+count+'/15 · लेखिएका उत्तर '+written+'/600'
  }catch{document.getElementById('caseProgress').textContent='यस उपकरणको प्रगति पढ्न सकिएन।'}
 }
 for(const name of ['pageshow','hashchange','storage'])window.addEventListener(name,sync)
 sync()
})()
