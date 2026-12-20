const $=id=>document.getElementById(id)
const ne=n=>n.toLocaleString('ne-NP')
const caseId=new URLSearchParams(location.search).get('case')
const applied=/^F(00[1-9]|0[1-9]\d|1[01]\d|120)$/.test(caseId)
const params=new URLSearchParams(location.search)
const conditional=params.get('set')==='conditions'&&applied
const extra=!applied&&params.get('set')==='extra'
const key='jd.pageReview.1'+(conditional?'rules.'+caseId:applied?caseId:extra?'.extra':'')
const entry=n=>extra?pages[n-1].id:n
const pageRef=n=>'P'+String(n).padStart(3,'0')+'.'
const warn=()=>$('warning').textContent='भण्डारण उपलब्ध छैन। आफ्नो उत्तर छुट्टै राख्नुहोस्।'
let state={},sources=[],ids=[],page
try{state=JSON.parse(localStorage.getItem(key))||{}}catch{warn()}
let pages
try{pages=await (await fetch(conditional?'conditions.json':applied?'applied.json':extra?'extra.json':'pages.json')).json()}catch(e){
 $('progress').textContent='पृष्ठ खुलेन। फेरि प्रयास गर्नुहोस्।'
 throw e
}
if(applied){
 pages=pages.filter(x=>x.id.startsWith(caseId+'-'))
 document.querySelector('h1').textContent=caseId+' · चिना र स्रोत'
 document.querySelector('main>p').textContent='गणना र परम्परागत तालिकाको तुलना गर्नुहोस्। यी अभ्यासबाट वास्तविक घटना निश्चित हुँदैनन्।'
 const link=document.createElement('a')
 link.href='../../practical/#'+caseId
 link.textContent='जन्म विवरण र चिना खोल्ने ↗'
 link.target='_blank'
 link.rel='noopener'
 document.querySelector('main>p').append(' ',link)
 document.querySelector('details').hidden=true
 $('find').placeholder='क्रम वा विषय'
}
if(extra){
 document.title='उदाहरण र अपवाद · ज्योतिष दर्शन'
 document.querySelector('h1').textContent='उदाहरण र अपवाद'
 document.querySelector('main>p').textContent='अध्ययन नोटका तालिका, हिसाब र फरक मतलाई तुलना गर्नुहोस्। प्रश्न सम्पादकीय हुन्। खुला प्रश्नका उत्तरले प्रमाणको सीमा जनाउँछन्। परम्परागत व्याख्या वैज्ञानिक प्रमाण होइन।'
 $('filter').hidden=false
 for(const t of new Set(pages.map(x=>x.topic)))$('category').add(new Option(t,t))
 if(params.has('verses'))$('category').value='श्लोक तुलना'
 if(params.has('open'))$('category').value='खुला प्रश्न'
 $('category').onchange=search
 $('find').value=params.get('page')||''
 $('find').placeholder='पृष्ठ अङ्क वा शब्द'
 document.querySelector('details').hidden=true
}
function save(change){
 state[entry(page)]={...state[entry(page)],...change}
 try{localStorage.setItem(key,JSON.stringify(state))}catch{warn()}
 progress()
}
function progress(){
 const count=Object.values(state).filter(x=>x.done).length
 $('progress').textContent=ne(ids.length)+' अभ्यास भेटिए · जम्मा '+ne(count)+' / '+ne(pages.length)+' स्वमूल्याङ्कन पूरा'
}
function search(){
 const term=$('find').value.trim().replace(/[०-९]/g,x=>'०१२३४५६७८९'.indexOf(x)).toLowerCase()
 ids=[]
 $('list').replaceChildren()
 pages.forEach(({q,a,topic,ref},i)=>{
  const n=i+1
  if(extra&&$('category').value&&topic!==$('category').value)return
  if($('only').checked&&!state[entry(n)]?.mark)return
  if(term&&(/^\d+$/.test(term)?(extra?!ref.includes(pageRef(+term)):Number(term)!==n):
    ![q,a,topic,ref,sources[i]?.text].join(' ').replace(/[०-९]/g,x=>'०१२३४५६७८९'.indexOf(x)).toLowerCase().includes(term)))return
  ids.push(n)
  $('list').add(new Option(ne(n)+' · '+topic+' · '+q,n))
 })
 draw(ids.includes(+location.hash.slice(1))?+location.hash.slice(1):ids[0])
}
function draw(n){
 $('source').replaceChildren()
 $('related').replaceChildren()
 $('reader').hidden=!n
 progress()
 if(!n)return
 page=n
 const lesson=pages[n-1],s=state[entry(n)]||{}
 if(extra){
  if(lesson.case){
   const a=document.createElement('a')
   a.href='../../practical/#'+lesson.case
   a.textContent=lesson.case+' · चिना'
   $('related').append(a,' ')
  }
  for(const ref of new Set(lesson.ref.split(' ').map(r=>+r.slice(1,4)))){
   const a=document.createElement('a')
   a.textContent='पृ. '+ne(ref)+' '
   a.href='./#'+ref
   $('related').append(a,' ')
  }
 }else if(!applied){
  const a=document.createElement('a')
  a.href='library.html?page='+n
  a.textContent='यस पृष्ठको स्रोत र अभ्यास'
  $('related').append(a)
 }
 if(extra&&lesson.topic==='श्लोक तुलना'){
  const anchor=document.createElement('a')
  anchor.href='editions.html'
  anchor.textContent='संस्करण विवरण'
  $('related').append(anchor)
 }
 $('list').value=n
 $('prev').disabled=n===ids[0]
 $('next').disabled=n===ids.at(-1)
 $('topic').textContent=(lesson.id?lesson.id+' · ':'')+(extra?lesson.ref.split(' ')[0]+' · '+['','आधारभूत','मध्यम','उन्नत'][lesson.level]:lesson.ref)+' · '+lesson.topic+' · '+lesson.status
 $('question').textContent=lesson.q
 $('draft').value=s.draft||''
 $('mark').checked=!!s.mark
 $('reason').textContent=lesson.a+(extra?' स्रोत खण्ड — '+lesson.ref:'')
 $('done').textContent=s.done?'पूरा भयो ✓ · फेरि खोल्ने':'आफ्नो उत्तर जाँचेँ'
 reveal(false)
 const source=sources[n-1]
 if(!source)return
 const first=source.rows.find(r=>!$('kind').value||r[2]===$('kind').value)
 if(!$('blocks').value.startsWith('P'+String(n).padStart(3,'0')+'.')){
  $('blocks').value=first?.[0]||''
  if(first)inspect(false)
  else for(const id of ['passage','task','comment']){$(id).textContent='';$(id).value=''}
 }
 $('comment').disabled=!first
 const wrap=document.createElement('div'),img=new Image()
 wrap.style.overflow='auto'
 img.alt='अध्ययन नोट पृष्ठ '+ne(n)
 img.src='data:image/jpeg;base64,'+source.image
 const zoom=document.createElement('button')
 zoom.textContent='चित्र ठूलो वा सानो पार्ने'
 zoom.onclick=img.onclick=()=>{img.style.width=img.style.width?'':'1200px';img.style.maxWidth='none'}
 wrap.append(img)
 $('source').append(zoom,wrap)
 for(const [id,text] of source.rows){
  const p=document.createElement('p')
  p.textContent=id+' · '+text
  if(id===lesson.ref)p.style.background='#fae8b7'
  $('source').append(p)
 }
}
function reveal(show){
 $('answer').hidden=!show
 $('show').setAttribute('aria-expanded',show)
 $('show').textContent=show?'उत्तर लुकाउने':'नमुना उत्तर हेर्ने'
}
function go(n){
 history.replaceState(null,'','#'+n)
 draw(n)
 $('question').focus({preventScroll:true})
}
$('prev').onclick=()=>go(ids[ids.indexOf(page)-1])
$('next').onclick=()=>go(ids[ids.indexOf(page)+1])
$('list').onchange=e=>go(+e.target.value)
$('show').onclick=()=>reveal($('answer').hidden)
$('draft').oninput=e=>save({draft:e.target.value})
$('mark').onchange=e=>{
 save({mark:e.target.checked})
 if($('only').checked)search()
}
$('done').onclick=()=>{save({done:!state[entry(page)]?.done});draw(page)}
$('only').onchange=$('find').oninput=search
window.onhashchange=search
$('file').onchange=async e=>{
 const file=e.target.files[0]
 if(!file)return
 try{
  const data=JSON.parse(await file.text())
  if(data.images&&data.rows)data.pages=data.images.map((image,i)=>({image,rows:data.rows[i]}))
  if(data.source!=='aa12309346ba0ace849ea98415f1e5b82a1324bcf8b6c470273f894f495e031b'||data.pages.length!==173)throw Error()
  const items=data.pages.map(({image,rows},i)=>{
   if(typeof image!=='string'||!rows.some(r=>r[0]===pages[i].ref))throw Error()
   return {image,rows,text:rows.flat().join(' ')}
  })
  sources=items
  $('message').textContent='१७३ पृष्ठ खुले। मूल चित्रसँग अक्षर र तालिका जाँच्नुहोस्।'
  $('tools').hidden=false
  populate()
  search()
 }catch{$('message').textContent='स्रोत खुलेन। यही संस्करणको source35.json वा reader.json रोज्नुहोस्।'}
}
search()
let comments={}
try{comments=JSON.parse(localStorage.getItem(key+'.comments'))||{}}catch{warn()}
const prompts={
 'उदाहरण':'दिइएका मान र खोजिएको उत्तर छुट्याउनुहोस्। बीचका चरण आफैँ निकालेर मूल चित्रसँग मिलाउनुहोस्।',
 'प्रश्न':'पहिले आफ्नै उत्तर लेख्नुहोस्। कुन नियम वा तालिकाले उत्तरलाई आधार दिन्छ?',
 'खुला प्रश्न':'कुन दुई सम्भावित पढाइ छन्? गुरुजीसँग पुष्टि गर्नुपर्ने शब्द वा सर्त टिप्नुहोस्।',
 'स्रोत जाँच':'चित्र, तालिका र सारांश तुलना गर्नुहोस्। नमिलेका शब्द मूल पृष्ठसहित टिप्नुहोस्।',
 'समाधान उल्लिखित':'सच्याइअघिको दाबी र पछिको उत्तर तुलना गर्नुहोस्। कुन उदाहरणमा फरक पर्छ?'
}
function populate(){
 const list=$('blocks'),kind=$('kind').value
 const rows=sources.flatMap(s=>s.rows).filter(r=>!kind||r[2]===kind)
 list.replaceChildren(...rows.map(([id,text])=>new Option(id+' · '+text.slice(0,55),id)))
 inspect(false)
}
function inspect(move){
 const id=$('blocks').value
 if(!id)return
 const n=Number(id.slice(1,4))
 if(move){
  $('find').value=''
  $('only').checked=false
  history.replaceState(null,'','#'+n)
  search()
 }
 const [,text,kind]=sources[n-1].rows.find(r=>r[0]===id)
 $('passage').textContent=id+' · '+text
 $('task').textContent=prompts[kind]||'नियम, अपवाद र उदाहरण छुट्याउनुहोस्। तालिका भए शीर्षकसँग स्तम्भ मिलाउनुहोस्।'
 $('comment').value=comments[id]||''
}
$('kind').onchange=()=>{populate();inspect(true)}
$('blocks').onchange=()=>inspect(true)
$('comment').oninput=e=>{
 comments[$('blocks').value]=e.target.value
 try{localStorage.setItem(key+'.comments',JSON.stringify(comments))}catch{warn()}
}
$('export').onclick=()=>{
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([JSON.stringify(comments,null,2)],{type:'application/json'}))
 a.download='jyotisha-review.json'
 a.click()
 setTimeout(()=>URL.revokeObjectURL(a.href),1000)
}
