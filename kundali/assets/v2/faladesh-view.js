import {chartData,reading,activePeriod,transit,remedies,ne} from './faladesh.mjs'
import {lang} from './i18n.js'

function add(parent,tag,text,cls){
  const node=document.createElement(tag)
  if(text)node.textContent=text
  if(cls)node.className=cls
  parent.append(node)
  return node
}
function fold(parent,title){
  const box=add(parent,'details')
  add(box,'summary',title)
  return box
}
function button(parent,label,fn){
  const b=add(parent,'button',label)
  b.type='button'
  b.onclick=fn
  return b
}
function printReport(source){
  const copy=source.cloneNode(true)
  copy.id='faladesh-print'
  for(const el of copy.querySelectorAll('.fp-proof:not([open])'))el.remove()
  for(const el of copy.querySelectorAll('button,.fp-screen,input,label'))el.remove()
  for(const el of copy.querySelectorAll('[hidden]'))el.hidden=false
  for(const el of copy.querySelectorAll('details'))el.open=true
  document.body.append(copy)
  try{window.print()}finally{copy.remove()}
}

export function setupReading(d,navAsc,ready){
  const root=document.getElementById('faladesh')
  root.hidden=!d||lang!=='ne'
  root.open=false
  root.replaceChildren()
  if(root.hidden)return
  if(!d)return
  add(root,'summary','मेरो फलादेश · बाह्र भाव, दशा र उपाय')
  // Defer report generation until requested. Never send chart data or write it to storage.
  root.ontoggle=()=>{
    if(!root.open||root.children.length>1||!d)return
    const box=add(root,'div',null,'fp')
    const P=['लग्न','सूर्य','चन्द्र','मङ्गल','बुध','बृहस्पति','शुक्र','शनि','राहु','केतु']
    const S='मेष वृष मिथुन कर्कट सिंह कन्या तुला वृश्चिक धनु मकर कुम्भ मीन'.split(' ')
    const x=chartData([d.houses[0].sign,...d.all.map(p=>p.sign)],[navAsc,...d.all.map(p=>p.navamsa)])
    const report=reading(x,P,S)
    add(box,'small','ज्योतिष दर्शन　/　कुण्डली कक्ष　·　फलादेश')
    const header=add(box,'div',null,'fp-head')
    add(header,'h2',S[x.sign[0]]+' लग्न · '+S[x.sign[2]]+' जन्मराशि')
    add(header,'p',d.mansion.name+' · चरण '+ne(d.pada+1)+'　/　'+d.tithiText+'　/　नवांश लग्न '+S[navAsc])
    add(header,'p','यो परम्परागत अध्ययन हो। स्वास्थ्य, विवाह वा आर्थिक निर्णयमा वास्तविक अवस्था र सम्बन्धित विशेषज्ञको सल्लाहलाई प्राथमिकता दिनुहोस्।','hint')
    add(box,'h3','एक नजरमा')
    const overview=add(box,'div',null,'fp-overview')
    for(const [title,text,why] of report.overview){
      const part=add(overview,'div')
      add(part,'strong',title)
      add(part,'p',text)
      add(part,'small',why)
    }
    const controls=add(box,'div',null,'fp-controls fp-screen')
    const mode=button(controls,'विद्यार्थी विधि',()=>{
      const on=mode.getAttribute('aria-pressed')!=='true'
      mode.setAttribute('aria-pressed',String(on))
      for(const item of box.querySelectorAll('.fp-proof'))item.open=on
    })
    mode.setAttribute('aria-pressed','false')
    const printButton=button(controls,'प्रतिवेदन छाप्नुहोस् / PDF',()=>printReport(box))
    add(box,'h3','कुन विषय हेर्ने?','fp-screen')
    const picker=add(box,'div',null,'fp-picker fp-screen')
    const panels=add(box,'div')
    function choose(h){
      Array.from(picker.children).forEach((b,i)=>b.setAttribute('aria-pressed',String(i===h-1)))
      Array.from(panels.children).forEach((el,i)=>el.hidden=i!==h-1)
    }
    const periodNotes=[]
    for(const row of report.houses){
      button(picker,ne(row.h)+' '+row.label,()=>choose(row.h))
      const panel=add(panels,'div',null,'fp-house')
      add(panel,'h3',ne(row.h)+' · '+row.title)
      add(panel,'small',row.scope.name+' भाव · '+row.scope.topics+' '+row.scope.ref,'fp-scope')
      add(panel,'p',row.meaning,'fp-lead')
      add(panel,'p',row.reason,'fp-reason')
      add(panel,'h4',['मन र व्यवहार','कमाइ र खर्च','भाइबहिनीसँगको सम्बन्ध','गृहसुख र निर्माण','उच्च अध्ययन','काम र परिश्रम','दाम्पत्य र साझेदारी','पेशामा प्रभाव','अवसर र पेशा','विद्या र मार्गदर्शन','धन सञ्चय','खर्च र आय'][row.h-1])
      add(panel,'p',row.interpretation)
      add(panel,'p',row.basis,'fp-reason')
      for(const text of row.context)add(panel,'p',text)
      const facets=add(panel,'div',null,'fp-facets')
      for(const item of row.facets){
        const block=add(facets,'div')
        add(block,'h4',item.title)
        add(block,'p',item.text)
        add(block,'small',item.ref)
      }
      periodNotes.push(add(panel,'p',null,'fp-period'))
      add(panel,'small','अध्ययन सन्दर्भ · '+row.ref+' · पूर्ण दृष्टि §३.६ · राशिस्वामी र ग्रहस्थिति · बृहज्जातक १.६, १.१३')
      const proof=fold(panel,'ग्रह, भावेश र दृष्टिको विस्तृत विवरण')
      proof.className='fp-proof'
      add(proof,'p','कालपुरुष · '+row.scope.body+' (§९.१० क)। शरीरका भाग सम्झने परम्परागत नक्सा हो, रोगको निदान होइन।')
      for(const text of row.evidence)add(proof,'p',text)

    }
    choose(1)
    const career=fold(box,'पेशा · नवांशका तीन बाटा')
    add(career,'p','बृहज्जातक १०.१–३ अनुसार लग्न, चन्द्र र सूर्यबाट दसौँ गन्नुहोस्। त्यस भावको स्वामी नवांशमा बसेको राशिको मालिक खोज्नुहोस्।')
    for(const {base,h,k,n,r,example} of report.routes){
      add(career,'b',base+'बाट दशम → जन्मभाव '+ne(h)+' → '+P[k]+' → नवांश '+S[n]+' → '+P[r])
      add(career,'p','ग्रन्थमा आएको क्षेत्रको उदाहरण · '+example+'।')
    }
    add(career,'p','तीनै आधारको पूर्ण बल तुलना नगरेकाले एउटै पेशा छानिएको छैन। आफ्नो सीप र अनुभवसँग दाँज्नुहोस्।','hint')
    const yogas=fold(box,'ग्रहबल र योग · कुन सर्त मिल्यो?')
    add(yogas,'p','§१४.१ र §१४.३ · धर्म–कर्माधिपति, गजकेसरी, बुधादित्य र नीचभङ्गको दोस्रो सर्त जाँचिएको छ।')
    if(!report.yoga.length)add(yogas,'p','यी चार जाँचमा मिल्ने सर्त भेटिएन।')
    for(const line of report.yoga)add(yogas,'p',line)
    add(yogas,'h4','जन्मराशिगत अवस्था र नवांश')
    const ul=add(yogas,'ul')
    x.sign.slice(1).forEach((s,i)=>add(ul,'li',report.planet(i+1)+' · नवांश '+S[x.nav[i+1]]))
    add(yogas,'small','राशिगत अवस्था मात्र। षड्बल गणना गरिएको छैन। राहु–केतुको दृष्टि र नीचभङ्गको तेस्रो सर्त पुष्टि हुन बाँकी छन्।')
    const time=fold(box,'दशा, गोचर र ऐच्छिक उपाय')
    time.className='fp-timing'
    const automatic=Boolean(d.metadata?.utc)
    const label=add(time,'label','हेर्ने मिति · ई.सं. (१२ बजे UTC) ')
    const date=add(label,'input')
    label.hidden=!automatic
    date.type='date'
    date.value=new Date().toISOString().slice(0,10)
    date.min='1900-01-01'
    date.max='2080-12-31'
    const output=add(time,'div')
    output.setAttribute('aria-live','polite')
    let run=0
    async function update(){
      const token=++run
      output.replaceChildren()
      periodNotes.forEach(note=>note.replaceChildren())
      printButton.disabled=false
      if(!date.value||!date.validity.valid){add(output,'p','ई.सं. १९००–२०८० भित्रको मिति छान्नुहोस्।');return}
      const at=date.valueAsNumber+432e5
      const birth=Date.parse(d.metadata?.utc)
      if(automatic&&at<birth){add(output,'p','जन्मपछिको समय छान्नुहोस्।');return}
      const fraction=d.period?d.period.elapsed/d.period.total:(d.moon%48000000)/48000000
      const pair=activePeriod(Math.floor(d.step/4),fraction,birth,at)
      if(automatic)add(output,'h4',ne(date.value)+' · १२:०० UTC')
      if(pair){
        report.houses.forEach((row,i)=>{
          const lines=[pair.major,pair.minor].map((p,j)=>row.dashaLinks[p]?P[p]+(j?' अन्तर्दशा':' महादशा')+' — '+row.dashaLinks[p]:'').filter(Boolean)
          if(lines.length)periodNotes[i].textContent='दशासँग सम्बन्ध · '+ne(date.value)+' · '+lines.join('। ')+'।'
        })
        add(output,'p','विंशोत्तरी · '+P[pair.major]+' महादशा / '+P[pair.minor]+' अन्तर्दशा। अन्तर्दशा सकिने मिति करिब '+ne(new Date(pair.end).toISOString().slice(0,10))+' (UTC)।')
        for(const p of new Set([pair.major,pair.minor]))add(output,'p',P[p]+' बसेको भाव '+ne(x.house[p])+' · '+report.houses[x.house[p]-1].title+'।')
        add(output,'small','गणकको ३६५.२५ दिनको वर्ष। '+(d.period?'नक्षत्रमा बितेको समयबाट':'चन्द्रको अंशबाट अनुमानित')+'। यो त्रिभागी वा योगिनी दशा होइन।')
      }else add(output,'p',Number.isFinite(birth)?'यो मिति गणना गरिएको दशाक्रमबाहिर छ।':'हातैले ग्रह राख्दा जन्मको UTC समय र अयनांश पुष्टि हुँदैन। मितिअनुसार दशा र गोचर हेर्न स्वचालित गणना रोज्नुहोस्।')
      const sky=automatic?add(output,'p','गोचर गणना हुँदै छ…'):null
      const options=remedies(x,pair)
      add(output,'h4','§१२.१–१२.२ · परम्परागत विकल्प')
      add(output,'p','नीच राशि वा ६, ८, १२ मा बसेका ग्रह जाँचेर दशा उपलब्ध हुँदा सम्बन्धित ग्रह पहिले देखाइन्छ। नीचभङ्ग भए माथिको योग पनि पढ्नुहोस्।')
      if(!options.length)add(output,'p','यी दुई आधारमा कुनै ग्रह छानिएन।')
      for(const o of options)add(output,'p',P[o.p]+' · '+o.reason+(o.priority===2?' · महादशा':o.priority===1?' · अन्तर्दशा':'')+' — '+o.option+'।')
      add(output,'small','आस्थाअनुसार रोज्न सकिने अभ्यास हुन्। खर्च, रत्न वा उपवास आवश्यक छैन।')
      if(!automatic)return
      printButton.disabled=true
      try{
        const swe=await ready()
        if(token!==run||!box.isConnected)return
        const [j,s]=transit(x,swe,d.record.ayan,at)
        const phase=[12,1,2].includes(s.distance)?'साढेसाती':[4,8].includes(s.distance)?'अढैया':[3,6,11].includes(s.distance)?'अनुकूल गोचर':'साढेसाती र अढैयाबाहिर'
        sky.textContent='जन्मको चन्द्रबाट गन्दा गुरु '+S[j.sign]+'मा ('+ne(j.distance)+'), शनि '+S[s.sign]+'मा ('+ne(s.distance)+')। §१२.७ अनुसार शनि · '+phase+'।'
      }catch{if(token===run)sky.textContent='गोचर उपलब्ध भएन।'}
      finally{if(token===run)printButton.disabled=false}
    }
    date.onchange=update
    update()
    const sources=fold(box,'स्रोत र व्याख्याको सीमा')
    add(sources,'p','§ ले अध्ययन सामग्रीको खण्ड जनाउँछ। फलादेशमा विभिन्न भाव र ग्रहस्थितिलाई मिलाएर व्याख्या गरिएको छ। सन्दर्भले आधारभूत नियम जनाउँछ, व्यक्तिगत निष्कर्ष ग्रन्थको उद्धरण होइन।')
    add(sources,'p','वराहमिहिर, बृहज्जातक · १.६ राशिस्वामी, १.१३ उच्च–नीच, २.१ कारक, २.१३ दृष्टि, २.१६–१७ नैसर्गिक मित्रता, १०.१–३ कर्म र नवांश। पूर्ण दृष्टि गणना §३.६ अनुसार।')
    add(sources,'small','Oriental Books Reprint Corporation, 2nd ed. 1979 · GRETIL, Mizue Sugita · sa_varAhamihira-bRhajjAtaka.xml')
  }
}
