const el=id=>document.getElementById(id)
const num=n=>Number(n).toLocaleString('ne-NP')
const norm=t=>t.normalize('NFC').replace(/[०-९]/g,c=>'०१२३४५६७८९'.indexOf(c)).toLowerCase()
const file=async name=>(await fetch(name+'.json')).json()
const [catalog,pages,extra,conditions]=await Promise.all(['catalog','pages','extra','conditions'].map(file))
const dbKey='jd.source35'
let state={}, items=[],results=[],current,images
function warning(){el('status').textContent='टिप्पणी सुरक्षित हुन सकेन। डाउनलोड गरेर राख्नुहोस्।'}
try{state=JSON.parse(localStorage.getItem(dbKey))||{}}catch{warning()}
function save(patch){
 state[current.key]={...state[current.key],...patch}
 try{localStorage.setItem(dbKey,JSON.stringify(state))}catch{warning()}
}
const conditionLinks=new Map(conditions.map((x,i)=>[x.id,'./?set=conditions&case='+x.case+'#'+(i%3+1)]))
const controls=['query','page','kind','marked','pending']
const byKey=new Map(extra.map((e,i)=>[e.id,i+1]))
for(const p of catalog)el('page').add(new Option(num(p.page),p.page))
const initPage=Number(new URLSearchParams(location.search).get('page'))
if(initPage>=1&&initPage<=173)el('page').value=initPage
function start(list){
 items=list
 const select=el('kind')
 select.replaceChildren(new Option('सबै',''))
 for(const t of new Set(items.map(e=>e.kind)))select.add(new Option(t,t))
 for(const item of items){
  item.label=item.q||item.content.find(Boolean)||'मूल चित्र'
  item.search=norm([item.label,item.content?.join(" "),item.key,item.ids.join(' '),item.kind,item.section,item.chapter,item.head?.join(' ')].join(' '))
 }
 filter()
}
function filter(){
 const term=norm(el('query').value.trim()),p=+el('page').value,kind=el('kind').value
 results=items.filter(x=>(!el("pending").checked||x.pending?.length)&&(!p||x.page===p||x.ids.some(k=>+k.slice(1,4)===p))&&(!kind||x.kind===kind)&&(!el('marked').checked||state[x.key]?.flag)&&x.search.includes(term))
 el('pick').replaceChildren(...results.map((x,i)=>new Option(num(x.page)+' · '+x.kind+' · '+(x.q||x.kind==='तालिका'?x.label.slice(0,62):x.label.split(/\s+/).slice(0,4).join(' ')+' …'),i)))
 el('count').textContent=num(results.length)+' नतिजा'+(el('pending').checked?' · '+num(new Set(results.flatMap(x=>x.pending)).size)+' फरक खण्ड':'')
 el('card').hidden=!results.length
 show(0)
}
function node(tag,s,target){
 const elem=document.createElement(tag)
 elem.textContent=s
 target.append(elem)
 return elem
}
function link(title,url){
 node('a',title,el('jump')).href=url
 el('jump').append(' ')
}
function show(i){
 current=results[i]
 el('next').disabled=!current||i===results.length-1
 el('back').disabled=!current||!i
 el('pick').disabled=!current
 if(!current)return
 el('pick').value=i
 const {page,ids,key,q,a,head,content,kind,section,badges}=current
 const solution=el('solution'),lesson=el('lesson')
 for(const id of ['lesson','solution','jump','photo'])el(id).replaceChildren()
 el('trail').textContent=['पृ. '+num(page),kind,section,...(badges||[]),ids.join(' ')||key].filter(Boolean).join(' · ')
 el('heading').textContent=q||current.chapter||'मूल चित्र'
 el('draft').value=state[key]?.draft||''
 el('flag').checked=!!state[key]?.flag
 el('practice').hidden=false
 reveal(false)
 if(current.pending?.length)node('p','छुट्टै अभ्यास बाँकी · '+current.pending.join(' '),lesson)
 if(q){
  const c=catalog[page-1]
  node('p',current.status,lesson)
  if(/^N[0-9]/.test(key))node('p',num(c.tables)+' तालिका · '+num(c.images)+' मूल चित्र',lesson)
  node('p',a,solution)
 }else if(kind==='तालिका'&&head.length&&content.filter(Boolean).length>=2){
  const first=content.findIndex(Boolean)
  const fields=content.map((v,j)=>j).filter(j=>j!==first&&content[j])
  node('p',(head[first]||'विषय')+' — '+content[first],lesson)
  node('p',fields.map(j=>head[j]||'स्तम्भ '+num(j+1)).join(' · ')+' सम्झेर लेख्नुहोस्।',lesson)
  const dl=node('dl','',solution)
  for(const j of fields){
   node('dt',head[j]||'स्तम्भ '+num(j+1),dl)
   node('dd',content[j],dl)
  }
 }else if(kind==='तालिका'){
  node('p',content.join(' · '),lesson)
  el('practice').hidden=true
 }else{
  const words=content.join(' ').trim().split(/\s+/)
  const cue=words.length>9?words.slice(0,4).join(' ')+' …':section||kind
  node('p',cue,lesson)
  const task={
   'चित्र अंश':'मूल चित्र खोल्नुहोस्। यो सङ्केत कुन स्थानमा छ? छेउका अङ्क भाव, राशि वा अंशमध्ये कुन हुन्? अस्पष्ट भए अनुमान नगर्नुहोस्।',
   'चित्र विवरण':'मूल चित्र र यसको परिचय मिलाउनुहोस्। चित्रमा प्रत्यक्ष देखिने र लेखकले व्याख्या गरेको कुरा छुट्याउनुहोस्।',
   'शीर्षक':'यस खण्डमा के सिकिन्छ? कुन भनाइ कक्षाको हो र कुन पूरक हो भनेर मूल पृष्ठबाट टिप्नुहोस्।',
   'स्तम्भ':'तालिकाका शीर्षक र एकाइ सम्झनुहोस्। एउटा पङ्क्ति छानेर शीर्षकअनुसार पढ्नुहोस्।',
   'मूल चित्र':'चित्रको एउटा उदाहरण छान्नुहोस्। दिइएका तथ्य, गणना र अनिश्चित भाग छुट्याउनुहोस्।',
   'गणना':'एकाइ र आरम्भबिन्दु लेख्नुहोस्। मूल मानबाट फेरि हिसाब गरी गोलाइ जाँच्नुहोस्।',
   'सच्याइ':'पहिलेको र सच्याइएको पाठ छुट्याउनुहोस्। परिवर्तनको आधार कुन हो?',
   'सर्त वा भिन्न मत':'दुई पठन वा सर्त छुट्याउनुहोस्। कुन प्रमाणले कुन पठनलाई समर्थन गर्छ?'
  }[kind]
  node('p','स्वाध्याय · '+(task||'यस अंशको मुख्य कुरा आफ्नै शब्दमा लेख्नुहोस्। लागू हुने सर्त र अपवाद उल्लेख छन् कि छैनन्? उदाहरण दिन मिल्छ भने एउटा दिनुहोस्।'),lesson)
  node('p',content.join(' · ')||'तलको मूल चित्र हेर्नुहोस्।',solution)
  node('p','मूल पृष्ठसँग तुलना गर्नुहोस्। पाठमा नभएको अनुमान छुट्याउनुहोस्। यो स्वतः निकालिएको अंश हो।',solution)
 }
 link('पृष्ठको अभ्यास','./#'+page)
 if(current.case)link(current.case+' · चिना','../../practical/#'+current.case)
 if(current.kind==='श्लोक तुलना')link('संस्करण','editions.html')
 const related=current.extra||[]
 for(const ref of related.filter(r=>byKey.has(r)))link(ref,'./?set=extra#'+byKey.get(ref))
 const cases=related.filter(r=>conditionLinks.has(r))
 if(cases.length){
  const chooser=node('select','',el('jump'))
  chooser.setAttribute('aria-label','सम्बन्धित चिना अभ्यास')
  chooser.add(new Option('सम्बन्धित चिना अभ्यास ('+num(cases.length)+')',''))
  for(const id of cases)chooser.add(new Option(id,conditionLinks.get(id)))
  chooser.onchange=()=>{if(chooser.value)location.assign(chooser.value)}
 }
 el('original').hidden=!images
 el('original').open=kind==='मूल चित्र'
 if(el('original').open)photo()
}
function photo(){
 if(!images||!current||el('photo').firstChild)return
 const img=new Image()
 img.alt='मूल पृष्ठ '+num(current.page)
 img.src='data:image/jpeg;base64,'+images[current.page-1]
 el('photo').append(img)
}
function reveal(open){
 el('solution').hidden=!open
 el('reveal').setAttribute('aria-expanded',String(open))
 el('reveal').textContent=open?'लुकाउने':'उत्तर वा मूल पाठ हेर्ने'
}
el('original').ontoggle=()=>{if(el('original').open)photo()}
el('zoom').onclick=()=>el('photo').firstChild?.classList.toggle('zoom')
el('pick').onchange=e=>show(+e.target.value)
el('next').onclick=()=>show(+el('pick').value+1)
el('back').onclick=()=>show(+el('pick').value-1)
el('reveal').onclick=()=>reveal(el('solution').hidden)
el('draft').oninput=e=>save({draft:e.target.value})
el('flag').onchange=e=>{save({flag:e.target.checked});if(el('marked').checked)filter()}
for(const id of controls)el(id).oninput=filter
el('download').onclick=()=>{
 const url=URL.createObjectURL(new Blob([JSON.stringify(state,null,2)],{type:'application/json'}))
 const a=document.createElement('a')
 a.href=url
 a.download='source-review-notes.json'
 a.click()
 setTimeout(()=>URL.revokeObjectURL(url),2000)
}
const publicItems=[...pages,...extra,...conditions].map((e,i)=>({...e,key:e.id||'N'+(i+1),kind:e.topic,ids:e.ref.split(' '),page:+e.ref.slice(1,4)}))
function loadSource(data){
 if(data.source!=='aa12309346ba0ace849ea98415f1e5b82a1324bcf8b6c470273f894f495e031b'||data.images.length!==173||new Set(data.units.flatMap(x=>x.ids)).size!==4257)throw Error()
 images=data.images
 el('load').open=false
 el('scope').hidden=false
 el('status').textContent='निजी पाठ खुल्यो। तालिकाका उत्तर मूल चित्रसँग मिलाउनुहोस्।'
 start([...data.units,...publicItems])
}
el('input').onchange=async e=>{
 if(!e.target.files.length)return
 try{loadSource(JSON.parse(await e.target.files[0].text()))}
 catch{el('status').textContent='फाइल मिलेन। स्रोत प्याकेजको source35.json छान्नुहोस्।'}
}
start(publicItems)
