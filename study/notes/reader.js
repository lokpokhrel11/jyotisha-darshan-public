const $=id=>document.getElementById(id)
const ne=n=>n.toLocaleString('ne-NP')
const key='jd.pageReview.1'
const warn=()=>$('warning').textContent='भण्डारण उपलब्ध छैन। आफ्नो उत्तर छुट्टै राख्नुहोस्।'
let state={},sources=[],ids=[],page
try{state=JSON.parse(localStorage.getItem(key))||{}}catch{warn()}
let pages
try{pages=await (await fetch('pages.json')).json()}catch(e){
 $('progress').textContent='पृष्ठ खुलेन। फेरि प्रयास गर्नुहोस्।'
 throw e
}
function save(change){
 state[page]={...state[page],...change}
 try{localStorage.setItem(key,JSON.stringify(state))}catch{warn()}
 progress()
}
function progress(){
 const count=Object.values(state).filter(x=>x.done).length
 $('progress').textContent=ne(ids.length)+' पृष्ठ भेटिए · जम्मा '+ne(count)+' / १७३ स्वमूल्याङ्कन पूरा'
}
function search(){
 const term=$('find').value.trim().replace(/[०-९]/g,x=>'०१२३४५६७८९'.indexOf(x)).toLowerCase()
 ids=[]
 $('list').replaceChildren()
 pages.forEach(({q,a,topic,ref},i)=>{
  const n=i+1
  if($('only').checked&&!state[n]?.mark)return
  if(term&&(/^\d+$/.test(term)?Number(term)!==n:
    ![q,a,topic,ref,sources[i]?.text].join(' ').toLowerCase().includes(term)))return
  ids.push(n)
  $('list').add(new Option(ne(n)+' · '+topic+' · '+q,n))
 })
 draw(ids.includes(+location.hash.slice(1))?+location.hash.slice(1):ids[0])
}
function draw(n){
 $('source').replaceChildren()
 $('reader').hidden=!n
 progress()
 if(!n)return
 page=n
 const lesson=pages[n-1],s=state[n]||{}
 $('list').value=n
 $('prev').disabled=n===ids[0]
 $('next').disabled=n===ids.at(-1)
 $('topic').textContent=lesson.ref+' · '+lesson.topic+' · '+lesson.status
 $('question').textContent=lesson.q
 $('draft').value=s.draft||''
 $('mark').checked=!!s.mark
 $('reason').textContent=lesson.a
 $('done').textContent=s.done?'पूरा भयो ✓ · फेरि खोल्ने':'आफ्नो उत्तर जाँचेँ'
 reveal(false)
 const source=sources[n-1]
 if(!source)return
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
$('done').onclick=()=>{save({done:!state[page]?.done});draw(page)}
$('only').onchange=$('find').oninput=search
window.onhashchange=search
$('file').onchange=async e=>{
 const file=e.target.files[0]
 if(!file)return
 try{
  const data=JSON.parse(await file.text())
  if(data.source!=='aa12309346ba0ace849ea98415f1e5b82a1324bcf8b6c470273f894f495e031b'||data.pages.length!==173)throw Error()
  const items=data.pages.map(({image,rows},i)=>{
   if(typeof image!=='string'||!rows.some(r=>r[0]===pages[i].ref))throw Error()
   return {image,rows,text:rows.flat().join(' ')}
  })
  sources=items
  $('message').textContent='१७३ पृष्ठ खुले। मूल चित्रसँग अक्षर र तालिका जाँच्नुहोस्।'
  search()
 }catch{$('message').textContent='स्रोत खुलेन। यही संस्करणको reader.json रोज्नुहोस्।'}
}
search()
