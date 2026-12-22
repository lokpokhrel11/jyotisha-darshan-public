// Share one request between search and the embedded case readers.
window.practiceData=fetch('../practical/cases.json').then(response=>{
 if(!response.ok)throw Error('Case library unavailable')
 return response.json()
})
window.addEventListener('DOMContentLoaded',async()=>{
 try{
  const [{cases,P,S},{chart}]=await Promise.all([window.practiceData,import('../practical/chart.js')])
  function embed(parent,pool,task){
   const reader=document.createElement('details')
   reader.className='sample'
   reader.innerHTML='<summary>काल्पनिक चिना हेरेर अभ्यास गर्नुहोस्</summary><p></p><label>जातक छान्नुहोस् <select></select></label><div></div>'
   reader.querySelector('p').textContent=task
   const select=reader.querySelector('select')
   for(const c of pool)select.add(new Option(c.id+' · '+c.name,c.id))
   const show=()=>{
    const c=pool[select.selectedIndex]
    reader.querySelector('div').innerHTML=`<p>${c.situation}</p>
     <p>वि.सं. ${c.bs} · ${c.date} · ${c.weekday} · ${c.time} · काठमाडौँ</p>
     <p>सूर्योदय ${c.sunrise} · इष्टकाल ${c.ishta} · ${c.nak} चरण ${c.pada} · दशा ${c.dasha}</p>
     ${chart(c,c.sign,'D1 · '+c.id)}
     <p>${P.map((p,i)=>p+' '+S[c.sign[i]]+' (भाव '+c.house[i]+')').join(' · ')}</p>
     <a href="../practical/#${c.id}">चरणबद्ध फलादेश र पाँच प्रश्न →</a> · <a href="../practical/#mithun-${c.h}">यही भावको नमुना हेर्नुहोस्</a>`
   }
   select.onchange=show
   reader.ontoggle=()=>{if(reader.open)show()}
   parent.append(reader)
  }
  for(let n=1;n<=12;n++)embed(document.querySelector('#bhava-study-'+n),cases.filter(c=>c.h===n),'भावेशको स्थान र दुवैतर्फको दृष्टि छुट्याउनुहोस्।')
  const assignments=[
   [1,'जन्मबार र सूर्योदय टिप्नुहोस्।'],[4,'लग्नबाट चौथो भाव गन्नुहोस्।'],
   [3,'मङ्गलका तीन दृष्टि निकाल्नुहोस्।'],[6,'सूर्योदय र जन्म समयको अन्तर जाँच्नुहोस्।'],
   [5,'पूरा चिनामा भयात र भभोग तुलना गर्नुहोस्।'],[9,'जन्मको महादशा र अन्तर्दशा छुट्याउनुहोस्।'],
   [8,'खाली भावको स्वामी खोज्नुहोस्।'],[4,'आमाको स्थानबाट तेस्रो गन्नुहोस्।'],
   [1,'चन्द्र र लग्नेशको स्थिति तुलना गर्नुहोस्।'],[2,'द्वितीयेशलाई एकादश भावसँग तुलना गर्नुहोस्।'],
   [5,'पञ्चम भावबाट के निष्कर्ष निकाल्न मिल्दैन?'],[12,'विश्वास र तथ्य छुट्याएर ऐच्छिक अभ्यासबारे लेख्नुहोस्।'],
   [4,'घरको नक्साबिना दिशाबारे के भन्न सकिन्छ?'],[10,'केन्द्रमा स्व वा उच्च ग्रह खोज्नुहोस्।'],
   [11,'जन्मनक्षत्रको चरणसँग चन्द्रको अंश जाँच्नुहोस्।']
  ]
  assignments.forEach(([h,task],i)=>embed(document.querySelector('#week-'+(i+1)+' .course-sources'),cases.filter(c=>c.h===h),task))
 }catch{
  document.getElementById('curriculum').insertAdjacentText('afterend','चिना खुल्न सकेन। पुनः प्रयास गर्नुहोस्।')
 }
})
