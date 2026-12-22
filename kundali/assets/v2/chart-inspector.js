import {L,lang,num} from './i18n.js'
import {aspects} from './aspects.mjs'
import {lord,strength,element,karaka} from './chart-facts.mjs'

// Short study prompts from study/bhava-study.js, in house order.
const names='प्रथम द्वितीय तृतीय चतुर्थ पञ्चम षष्ठ सप्तम अष्टम नवम दशम एकादश द्वादश'.split(' ')
const meanings=[
  'स्वभाव, सोचाइ, विवेक, शारीरिक बनोट र बल।',
  'धन सञ्चय, बोली, आफन्त, संस्कार र पैतृक सम्पत्ति।',
  'साहस, परिश्रम, भाइबहिनी, लेखन र छोटो यात्रा।',
  'आमा, घर, सुख, सवारी र सम्पत्ति।',
  'विद्या, सन्तान, प्रेम, आनन्द, कला र मन्त्र।',
  'रोग, शत्रु, प्रतिस्पर्धा, सेवा र जागिर।',
  'विवाह, दाम्पत्य, साझेदारी, व्यापार र विदेश।',
  'आयु, अवरोध, चिन्ता, रहस्य, जीवन बिमा र अनुसन्धान।',
  'धर्म, भाग्य, गुरु र उच्च अध्ययन।',
  'बुबा, कर्म, पेशा र जिम्मेवारी।',
  'आम्दानी र लाभ। बचतका लागि द्वितीय भाव पनि हेर्नुहोस्।',
  'खर्च, विदेश, एकान्त र परिवर्तन।'
]
const colors=['#a0440b','#27588a','#a02933','#12604b','#815413','#773879','#394995','#524177','#765032']
const night=['#ffb06e','#a4d6ff','#ff9ba1','#82dec2','#ffda83','#f2aff1','#aebaff','#d4b7ff','#eec29c']
const el=(parent,tag,text)=>{
  const item=document.createElement(tag)
  if(text)item.textContent=text
  parent.append(item)
  return item
}
function action(parent,title,fn){
  const b=el(parent,'button',title)
  b.type='button'
  b.onclick=fn
  return b
}
function jump(h,remedy){
  const report=document.getElementById('faladesh')
  report.open=true
  report.ontoggle()
  report.querySelectorAll('.fp-picker button')[h-1].click()
  const target=remedy?report.querySelector('.fp-timing'):report.querySelector('.fp-house:not([hidden])')
  if(remedy)target.open=true
  target.tabIndex=-1
  target.focus({preventScroll:true})
  target.scrollIntoView({block:'center'})
}

export function inspector(canvas,redraw){
  const d9=canvas.id==='navamsa',kind=d9?'D9':'D1'
  const tools=el(canvas.parentElement,'div')
  tools.className='ci-tools'
  const picker=el(tools,'select')
  const label=el(tools,'label')
  const toggle=el(label,'input')
  toggle.type='checkbox'
  const caption=el(label,'span')
  const card=el(canvas.parentElement,'div')
  card.className='ci-card'
  card.hidden=true
  card.setAttribute('aria-live','polite')
  let data,spots=[],selected=''
  function reset(next){
    data=next
    selected=''
    card.hidden=true
    card.replaceChildren()
    picker.replaceChildren()
    if(!next)return
    const hint=L('ग्रह वा भाव छुनुहोस्','Tap a planet or house','ग्रह या भाव चुनें')
    picker.setAttribute('aria-label',kind+' · '+hint)
    picker.add(new Option(hint,''))
    next.planets.forEach((p,i)=>picker.add(new Option(p,'p'+i)))
    next.houses.forEach((v,i)=>picker.add(new Option(L('भाव ','House ','भाव ')+num(i+1)+' · '+next.signs[v.sign],'h'+i)))
    caption.textContent=L('अंश','Degrees','अंश')
    label.hidden=d9
  }
  function close(){
    selected=picker.value=''
    card.hidden=true
    card.replaceChildren()
    redraw()
  }
  function select(key){
    if(!data||!key)return close()
    selected=picker.value=key
    redraw()
    const {houses,planets,signs,metadata,inSign,naks}=data
    const planet=key[0]==='p'
    const i=+key.slice(1)
    const index=planet?houses.findIndex(v=>v.planets.some(p=>p.index===i)):i
    const {sign,planets:occupants}=houses[index]
    const ruler=lord[sign]-1
    const owners=houses.flatMap((v,j)=>lord[v.sign]===i+1?[num(j+1)]:[])
    const natal=data.all[i]
    const incoming=houses.flatMap((v,j)=>v.planets.filter(p=>aspects(p.index+1,j+1).includes(index+1)).map(p=>planets[p.index]))
    const none=L('छैन','None','नहीं')
    const house=L('भाव','House','भाव')
    card.hidden=false
    card.replaceChildren()
    const head=el(card,'div')
    head.className='ci-head'
    el(head,'strong',kind+' · '+(planet?planets[i]:lang==='ne'?names[index]+' भाव · '+signs[sign]:house+' '+num(index+1)))
    const dismiss=action(head,'×',()=>{close();picker.focus({preventScroll:true})})
    dismiss.setAttribute('aria-label',L('बन्द गर्नुहोस्','Close','बंद करें'))
    function field(dl,k,v){
      el(dl,'dt',k)
      el(dl,'dd',v)
    }
    const explain=!planet&&lang==='ne'
    if(explain)el(card,'p',meanings[index]).className='ci-meaning'
    const info=el(card,'dl')
    const prefix=d9?'D1 · ':''
    if(planet){
      field(info,prefix+L('अंश','Longitude in sign','अंश'),inSign(natal.value))
      field(info,house,num(index+1))
    }else if(!index&&!d9)field(info,L('लग्नांश','Ascendant','लग्नांश'),inSign(data.asc))
    if(!explain)field(info,L('राशि','Sign','राशि'),signs[sign])
    if(planet){
      const speed=metadata?.speeds?.[Math.min(i,7)]
      field(info,prefix+L('गति','Motion','गति'),!Number.isFinite(speed)?L('उपलब्ध छैन','Unavailable','उपलब्ध नहीं'):speed<0?L('वक्री','Retrograde','वक्री'):speed===0?L('स्थिर','Stationary','स्थिर'):L('मार्गी','Direct','मार्गी'))
      field(info,prefix+L('नक्षत्र','Nakshatra','नक्षत्र'),naks[Math.floor(natal.step/4)].name+' ('+num(natal.step%4+1)+')')
      field(info,L('हेरेका भाव','Aspects to','दृष्टि'),i>=7?L('पुष्टि बाँकी','Unconfirmed','पुष्टि शेष'):aspects(i+1,index+1).map(n=>num(n)).join(', '))
    }else{
      field(info,L('ग्रह','Planets','ग्रह'),occupants.map(p=>planets[p.index]).join(', ')||none)
      field(info,L('भावेश','House lord','भावेश'),planets[ruler]+' → '+house+' '+num(1+houses.findIndex(v=>v.planets.some(p=>p.index===ruler))))
      field(info,L('हेर्ने ग्रह','Aspected by','दृष्टि देने वाले'),incoming.join(', ')||none)
    }
    const more=el(card,'details')
    el(more,'summary',L('सम्बन्ध र दृष्टि','Relationships and aspects','सम्बन्ध और दृष्टि'))
    const extra=el(more,'dl')
    if(planet){
      field(extra,L('राशिस्वामी','Sign lord','राशि स्वामी'),planets[ruler])
      if(owners.length)field(extra,L('स्वामित्व (रेखाङ्कित राशि)','Rules (underlined signs)','स्वामित्व (रेखांकित राशि)'),owners.join(', '))
      field(extra,L('युति','Conjunction','युति'),occupants.filter(p=>p.index!==i).map(p=>planets[p.index]).join(', ')||none)
      field(extra,L('हेर्ने ग्रह','Aspected by','दृष्टि देने वाले'),incoming.join(', ')||none)
      field(extra,prefix+L('नक्षत्र स्वामी','Star lord','नक्षत्र स्वामी'),planets[data.order[Math.floor(natal.step/4)%9]])
      field(extra,d9?'D1':'D9',signs[d9?natal.sign:natal.navamsa])
      if(lang==='ne')field(extra,'राशिगत अवस्था',strength(i+1,sign))
    }
    if(lang==='ne'){
      field(extra,'राशि तत्त्व',element[sign%4])
      if(!planet&&!d9)field(extra,'अभ्यासको कारक',planets[karaka[index]-1])
    }
    el(more,'small',L('§३.६ · पूर्ण दृष्टि मात्र। राहु–केतुको दृष्टि समावेश छैन।','§3.6 · Full aspects only. Node aspects excluded.','§३.६ · केवल पूर्ण दृष्टि। राहु–केतु की दृष्टि शामिल नहीं है।'))
    if(lang==='ne'){
      const h=d9?(planet?natal.house:data.all[ruler].house):index+1
      action(card,(d9&&!planet?'D1 · '+planets[ruler]+' रहेको भाव ':'D1 · भाव ')+num(h)+' को फलादेश',()=>jump(h,false))
      action(card,'दशा र उपाय',()=>jump(h,true))
    }
    if(card.getBoundingClientRect().bottom>innerHeight-90)card.scrollIntoView({block:'end'})
  }
  picker.onchange=()=>select(picker.value)
  toggle.onchange=redraw
  canvas.onclick=e=>{
    if(!data)return
    const r=canvas.getBoundingClientRect()
    const x=(e.clientX-r.left)*720/r.width,y=(e.clientY-r.top)*720/r.height
    let best=Infinity,choice=''
    for(const spot of spots){
      const dist=Math.hypot(spot.x-x,spot.y-y)
      if(dist<best&&dist<(spot.key[0]==='h'?105:Math.max(34,720*19/r.width))){
        best=dist;choice=spot.key
      }
    }
    if(choice)select(choice)
    else close()
  }
  canvas.parentElement.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&selected){close();picker.focus()}
  })
  // One coordinate system for glyphs, hit targets and arrows, in all three layouts.
  function draw(ctx,cells,face,size,signPx,ink){
    spots=[]
    const palette=document.documentElement.dataset.theme==='dark'?night:colors
    const font='600 '+size+'px '+face
    ctx.font=font
    for(const c of cells){
      const {x,y,width,house,h}=c
      spots.push({key:'h'+h,x,y:y-signPx*.34})
      const count=house.planets.length
      const degrees=toggle.checked&&!d9&&count<=4
      const per=Math.max(2,Math.min(c.per,degrees?2:3))
      const lines=Math.ceil(count/per)
      const gap=Math.min(size*1.1,Math.min(78,698-y-size*.34)/Math.max(1,lines))
      for(let j=0;j<count;j++){
        const p=house.planets[j]
        const cols=Math.min(count-Math.floor(j/per)*per,per)
        const dx=Math.min(width/cols,size*(degrees?2.7:1.6))
        const name=data?.short[p.index]||''
        const degree=degrees?num(Math.floor((p.value%108000000)/3600000))+'°':''
        spots.push({key:'p'+p.index,x:x+(j%per-(cols-1)/2)*dx,y:y+size*.34+(Math.floor(j/per)+.5)*gap,
          text:name+degree,color:palette[p.index],width:dx*.94,gap})
      }
    }
    const start=spots.find(s=>s.key===selected)
    const arrow=(a,b)=>{
      const angle=Math.atan2(b.y-a.y,b.x-a.x)
      const length=Math.hypot(b.y-a.y,b.x-a.x)-22
      ctx.save()
      ctx.translate(a.x,a.y);ctx.rotate(angle)
      ctx.strokeStyle=ink;ctx.lineWidth=3;ctx.setLineDash([7,7])
      ctx.beginPath();ctx.moveTo(22,0);ctx.lineTo(length,0);ctx.stroke()
      ctx.setLineDash([]);ctx.beginPath();ctx.moveTo(length-12,-7);ctx.lineTo(length,0);ctx.lineTo(length-12,7);ctx.stroke()
      ctx.restore()
    }
    if(start){
      const i=+selected.slice(1)
      const byKey=k=>spots.find(s=>s.key===k)
      for(const c of cells)for(const p of c.house.planets){
        const targets=aspects(p.index+1,c.h+1)
        if(selected==='p'+p.index)for(const h of targets)arrow(start,byKey('h'+(h-1)))
        if(selected==='h'+i&&targets.includes(i+1))arrow(byKey('p'+p.index),start)
      }
    }
    ctx.save()
    ctx.textBaseline='middle'
    ctx.lineJoin='round'
    const bg=getComputedStyle(document.documentElement).getPropertyValue('--chart-bg')
    for(const s of spots){
      const active=s===start
      const sign=!s.text
      const text=sign?num(cells.find(c=>'h'+c.h===s.key).house.sign+1):s.text
      ctx.font=sign?'600 '+signPx+'px '+face:'600 '+Math.min(size,s.gap)+'px '+face
      const width=s.width||100
      const w=Math.min(width,ctx.measureText(text).width)
      if(active){
        const height=sign?signPx:Math.min(size,s.gap)
        ctx.fillStyle=ink
        ctx.fillRect(s.x-w/2-4,s.y-height*.58,w+8,height*1.16)
      }else if(sign&&selected.startsWith('p')&&lord[+cells.find(c=>'h'+c.h===s.key).house.sign]===Number(selected.slice(1))+1){
        ctx.fillStyle=ink
        ctx.fillRect(s.x-w/2,s.y+signPx*.46,w,3)
      }
      ctx.strokeStyle=active?ink:bg;ctx.lineWidth=active?1:5
      ctx.strokeText(text,s.x,s.y,width)
      ctx.fillStyle=active?bg:sign?ink:s.color
      ctx.fillText(text,s.x,s.y,width)
    }
    ctx.restore()
  }
  return {draw,reset}
}
