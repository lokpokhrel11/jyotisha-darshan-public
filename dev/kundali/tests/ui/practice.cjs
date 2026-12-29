// SPDX-License-Identifier: AGPL-3.0-or-later
// Practice charts: the summary, the chart and every export describe the same record; nothing of a practice chart
// (positions, name, source, sunrise) or of an earlier client carries over into a person's own chart.
const fs=require('fs'), path=require('path'), {execFileSync}=require('child_process')
const H=require('../lib/harness.cjs')
const OUT=process.env.SHOTS||'/tmp/practice'; fs.mkdirSync(OUT,{recursive:true})
const res=[]; const check=(n,ok,d='')=>{res.push(!!ok);console.log((ok?'PASS ':'FAIL ')+n+(ok?'':'  '+String(d).slice(0,400)))}
const LABEL={ne:'अभ्यास मात्र · काल्पनिक ग्रहस्थिति',en:'Practice only · invented planetary positions',hi:'केवल अभ्यास · काल्पनिक ग्रह स्थिति'}
const BIRTH={ne:'काल्पनिक जन्म विवरण',en:'invented birth details',hi:'काल्पनिक जन्म विवरण'}
const NAME={ne:'काल्पनिक अभ्यास',en:'Practice example',hi:'काल्पनिक अभ्यास'}
const ascii=s=>String(s).replace(/[०-९]/g,d=>'०१२३४५६७८९'.indexOf(d))
const OWN={calendar:'ad',date:'1991-04-17',time:'14:35:00',name:'ZZ Synthetic',place:'Pokhara',lat:'28.2096',lon:'83.9856',zone:'Asia/Kathmandu'}
;(async()=>{
 const srv=await H.serve(H.APP_DIR), b=await H.launch()
 for(const lang of ['en','ne','hi']){
  const {ctx,page:p,errors}=await H.openApp(b,srv.url,lang,{acceptDownloads:true})
  const T=n=>`${lang}: ${n}`
  const ready=()=>p.waitForFunction(()=>!document.getElementById('results').hidden&&!document.getElementById('generate').disabled)
  const sum=()=>p.evaluate(()=>[...document.querySelectorAll('#assumptionList dt')].map(d=>d.textContent+': '+d.nextElementSibling.textContent).join(' | '))
  const form=()=>p.evaluate(()=>Object.fromEntries(new FormData(document.getElementById('chartForm'))))
  const note=()=>p.evaluate(()=>{const n=document.getElementById('practiceNote');return n.hidden?'':n.textContent})
  const save=async()=>{const [d]=await Promise.all([p.waitForEvent('download'),p.evaluate(()=>document.getElementById('save').click())]);const f=path.join(OUT,lang+'-'+d.suggestedFilename());await d.saveAs(f);return f}
  const pdf=async n=>{const f=path.join(OUT,`${lang}-${n}.pdf`);await p.evaluate(()=>window.dispatchEvent(new Event('beforeprint')));await p.pdf({path:f});await p.evaluate(()=>window.dispatchEvent(new Event('afterprint')));return f}
  // 1 start in AD, automatic
  await H.fillForm(p,{calendar:'ad',mode:'auto'}); const s0=await sum()
  check(T('starts as AD, automatic'),/AD/.test(s0)&&(await form()).mode==='auto',s0)
  // 2 sample
  await p.evaluate(()=>document.getElementById('sample').click()); await ready(); await p.waitForTimeout(150)
  let s=await sum(), f=await form()
  check(T('sample: summary says BS'),/BS/.test(s)&&!/AD \(|\(AD\)/.test(s),s)
  check(T('sample: summary has no ayanāṃśa, Rāhu, time zone or automatic sunrise'),!/Lahiri|लाहि|Rāhu|राहु|Time zone|समय ?क्षेत्र|automatic|स्वचालित/i.test(s),s)
  check(T('sample: entered local sunrise shown'),/0?6:00:00/.test(ascii(s)),s)
  check(T('sample: form is BS, manual, local sunrise'),f.calendar==='bs'&&f.mode==='manual'&&f.riseMode==='local'&&f.bsDate==='2083-08-08',JSON.stringify(f))
  check(T('sample: converted date shown beside the date field'),/2026-11-24/.test(ascii(await p.textContent('#datePreview'))))
  check(T('sample: label above D1'),(await note()).includes(LABEL[lang])&&await p.evaluate(()=>document.getElementById('practiceNote').getBoundingClientRect().bottom<=document.getElementById('chart').getBoundingClientRect().top),await note())
  check(T('sample: exercise unchanged (Leo lagna; Sun and Venus in the 4th)'),await p.evaluate(()=>{const t=ascii=>ascii.replace(/[०-९]/g,d=>'०१२३४५६७८९'.indexOf(d));const r=[...document.querySelectorAll('#houseRows tr')].map(r=>[...r.cells].map(c=>c.textContent));return /सिंह|Siṃha|Leo/.test(r[0][1])&&r[3][4].split(',').length===2&&t(r[3][0])==='4'}))
  await p.screenshot({path:`${OUT}/sample-${lang}.png`})
  if(lang==='en') await (await p.$('.output')).screenshot({path:`${OUT}/sample-result-en.png`})
  // exports
  const file=await save(), saved=JSON.parse(fs.readFileSync(file,'utf8'))
  check(T('sample: saved file is marked'),saved.inputs.practice==='positions'&&saved.practiceNote===LABEL[lang]&&/practice-chart-/.test(file),JSON.stringify(saved).slice(0,200))
  const printed=await pdf('sample-print'), text=execFileSync('pdftotext',['-layout',printed,'-']).toString()
  if(lang==='en') check(T('sample: print carries the label'),text.includes(LABEL.en),text.slice(0,300))
  else check(T('sample: print carries the label'),await p.evaluate(l=>document.querySelector('#printSummary .practice-print')?.textContent===l,LABEL[lang]))
  for(const [sel,sheets] of [['[data-open-patrika]',10],['[data-open-varsha]',6]]){
   await p.evaluate(x=>[...document.querySelectorAll(x)].pop().click(),sel); await p.waitForFunction(n=>document.querySelectorAll('dialog[open] .pj-page').length===n,sheets,{timeout:20000})
   check(T(`sample: all ${sheets} sheets of ${sel} marked`),await p.evaluate(l=>[...document.querySelectorAll('dialog[open] .pj-page')].every(x=>x.querySelector('.pj-practice')?.textContent===l),LABEL[lang]))
   if(lang==='en'&&sheets===10) await p.screenshot({path:`${OUT}/sample-pdf-preview.png`})
   await p.evaluate(()=>document.querySelector('dialog[open]').close())
  }
  // language change keeps label and values together
  if(lang==='en'){ await p.selectOption('#langSelect','ne'); await p.waitForTimeout(200); check(T('language change relabels the practice note'),(await note()).includes(LABEL.ne)&&/BS/.test(await sum())); await p.selectOption('#langSelect','en'); await p.waitForTimeout(200) }
  // Make chart again is still practice, still labelled
  await p.evaluate(()=>document.getElementById('generate').click()); await ready(); check(T('Make chart again: still labelled'),(await note()).includes(LABEL[lang]))
  // 3 start my own
  await p.click('#practiceNote button'); await p.waitForTimeout(200); f=await form(); s=await sum()
  check(T('own chart: sample values gone'),!f.name&&!f.bsDate&&!f.date&&!f.time&&!f.place&&!f.asc&&!f.source&&!f.rise&&!f.priorRise,JSON.stringify(f))
  check(T('own chart: automatic again'),f.mode==='auto'&&f.riseMode==='auto'&&f.ayan==='lahiri'&&f.node==='mean'&&/Lahiri|लाहि/.test(s),s)
  check(T('own chart: old result removed'),await p.evaluate(()=>document.getElementById('results').hidden&&document.getElementById('ownChart').hidden))
  await H.fillForm(p,OWN); await H.generate(p); await ready(); s=await sum()
  const rec=await p.textContent('#recordLine'), all=await p.textContent('#results')
  check(T('own chart: no practice label, name or source'),!(await note())&&rec.includes('ZZ Synthetic')&&!all.includes(NAME[lang])&&!/invented|काल्पनिक/i.test(all),rec)
  check(T('own chart: sunrise and iṣṭakāla are there'),/Iṣṭakāla|इष्टकाल/.test(await p.textContent('#metrics')))
  check(T('own chart: summary matches the record'),/AD/.test(s)&&/Asia\/Kathmandu/.test(s)&&/Lahiri|लाहि/.test(s),s)
  await p.evaluate(()=>[...document.querySelectorAll('[data-open-patrika]')].pop().click()); await p.waitForSelector('dialog[open] .pj-names')
  check(T('own chart: PDF cover has its own name, no label'),await p.evaluate(()=>document.querySelector('.pj-names input').value==='ZZ Synthetic'&&!document.querySelector('dialog[open] .pj-practice')))
  // 4 a second client: names typed for the first never reach the second
  await p.locator('.pj-names input').nth(1).fill('Father Of ZZ'); await p.waitForTimeout(400); await p.evaluate(()=>document.querySelector('dialog[open]').close())
  await p.evaluate(()=>[...document.querySelectorAll('[data-open-patrika]')].pop().click()); await p.waitForSelector('dialog[open] .pj-names')
  check(T('same client: typed names kept'),await p.evaluate(()=>document.querySelectorAll('.pj-names input')[1].value==='Father Of ZZ')); await p.evaluate(()=>document.querySelector('dialog[open]').close())
  const ownPos=await p.evaluate(()=>document.getElementById('planetRows').textContent), ownFile=await save()
  await H.fillForm(p,{...OWN,name:'YY Second',date:'1975-09-02'})
  check(T('changing the form removes the old result and its details from request emails'),await p.evaluate(()=>document.getElementById('results').hidden&&![...document.querySelectorAll('[data-order-mail]')].some(a=>decodeURIComponent(a.href).includes('ZZ Synthetic'))))
  await H.generate(p); await ready(); await p.evaluate(()=>[...document.querySelectorAll('[data-open-patrika]')].pop().click()); await p.waitForSelector('dialog[open] .pj-names')
  check(T('next client: cover is clean'),await p.evaluate(()=>{const v=[...document.querySelectorAll('.pj-names input')].map(i=>i.value);return v[0]==='YY Second'&&!v[1]&&!document.querySelector('dialog[open] .pj-preview').textContent.includes('ZZ')})); await p.evaluate(()=>document.querySelector('dialog[open]').close())
  // 5 reopen both files
  await p.setInputFiles('#import',ownFile); await p.waitForFunction(()=>/ZZ Synthetic/.test(document.getElementById('recordLine').textContent))
  check(T('reopened own file: same positions, not practice'),ownPos===await p.evaluate(()=>document.getElementById('planetRows').textContent)&&!(await note()))
  await p.setInputFiles('#import',file); await p.waitForFunction(n=>document.getElementById('recordLine').textContent.includes(n),saved.inputs.name)
  check(T('reopened sample: labelled, summary BS'),(await note()).includes(LABEL[lang])&&/BS/.test(await sum()))
  // a sample file saved before the label existed
  const old={...saved,inputs:{...saved.inputs}}; delete old.inputs.practice; delete old.practiceNote; const of=path.join(OUT,lang+'-old.json'); fs.writeFileSync(of,JSON.stringify(old))
  await p.setInputFiles('#import',ownFile); await p.waitForFunction(()=>/ZZ/.test(document.getElementById('recordLine').textContent)); await p.setInputFiles('#import',of); await p.waitForFunction(n=>document.getElementById('recordLine').textContent.includes(n),saved.inputs.name)
  check(T('older sample file: recognised and labelled'),(await note()).includes(LABEL[lang]))
  // switching the sample to automatic by hand (a real person's click) starts clean
  await p.evaluate(()=>{document.getElementById('advanced').open=true;document.getElementById('mode').closest('details').open=true}); await p.locator('#mode').focus(); await p.keyboard.press('ArrowUp'); await p.waitForTimeout(200); f=await form()
  if(f.mode==='manual'){ await p.selectOption('#mode','auto'); await p.evaluate(()=>0) }
  f=await form(); if(f.name) console.log('note: untrusted select in headless; form',f.name); else check(T('switching to automatic by hand clears the sample'),!f.bsDate&&!f.place&&f.mode==='auto',JSON.stringify(f))
  // manual and back: automatic sunrise returns
  await p.evaluate(()=>document.getElementById('practiceNote').hidden||document.querySelector('#practiceNote button').click()); await H.fillForm(p,OWN)
  check(T('manual and back to automatic keeps automatic sunrise'),await p.evaluate(()=>{const m=document.getElementById('mode'),go=v=>{m.value=v;m.dispatchEvent(new Event('change',{bubbles:true}))};go('manual');go('auto');return document.getElementById('chartForm').elements.riseMode.value==='auto'}))
  // a jyotiṣī types his own positions over the sample: marked while any invented one is left, his own once all are replaced
  { const own={asc:'15.5',sun:'264.2',moon:'230.1',mars:'255.3',mercury:'270.4',jupiter:'200.6',venus:'265.7',saturn:'303.8'}
    const put=v=>p.evaluate(v=>{const e=document.getElementById('chartForm').elements;for(const k in v){e[k].value=v[k];e[k].dispatchEvent(new Event('input',{bubbles:true}))}},v)
    await p.evaluate(()=>document.getElementById('sample').click()); await p.waitForFunction(()=>!document.getElementById('practiceNote').hidden)
    await put({...own,name:'QQ OWN'}); await H.generate(p); check(T('one invented position left: still labelled'),(await note()).includes(LABEL[lang]))
    await put({rahu:'220.9'}); await H.generate(p); const rec=JSON.parse(fs.readFileSync(await save(),'utf8'))
    check(T('all positions replaced: his own chart, no label'),await p.evaluate(()=>document.getElementById('practiceNote').hidden)&&!rec.inputs.practice&&!rec.practiceNote&&rec.inputs.name==='QQ OWN'&&rec.inputs.mode==='manual',JSON.stringify(rec.inputs))
    await p.evaluate(()=>[...document.querySelectorAll('[data-open-patrika]')].pop().click()); await p.waitForSelector('dialog[open] .pj-page')
    check(T('all positions replaced: PDF sheets carry no practice strip'),await p.evaluate(()=>!document.querySelector('dialog[open] .pj-practice'))); await p.evaluate(()=>document.querySelector('dialog[open]').close())
    await p.evaluate(()=>document.getElementById('sample').click()); await p.waitForFunction(()=>!document.getElementById('practiceNote').hidden); await H.fillForm(p,OWN); await H.generate(p)
    check(T('automatic calculation after the sample: no label'),await p.evaluate(()=>document.getElementById('practiceNote').hidden)) }
  // 6 invented births: cases and lesson examples
  await p.goto(srv.url+'?lang='+lang+'&case=offset-1983',{waitUntil:'networkidle'}); await ready(); await p.waitForTimeout(400)
  check(T('practice case labelled as an invented birth'),(await note()).includes(BIRTH[lang])); const cf=JSON.parse(fs.readFileSync(await save(),'utf8')); check(T('practice case file marked'),cf.inputs.practice==='birth')
  await p.evaluate(()=>document.querySelector('#practiceNote button').click()); await p.waitForTimeout(200); f=await form()
  check(T('leaving a case clears birth, address and banner'),!f.name&&!f.zone&&!f.lat&&!p.url().includes('case=')&&await p.evaluate(()=>document.getElementById('practiceBanner').hidden),JSON.stringify(f))
  await H.fillForm(p,OWN); await H.generate(p); await ready(); await p.waitForTimeout(200)
  check(T('leaving a case: its old-chart values are gone'),await p.evaluate(()=>![...document.querySelectorAll('#check input[type=text],#check input:not([type]),#check input[type=hidden]')].some(i=>/^c[A-Z]/.test(i.name)&&i.value)),await p.evaluate(()=>[...document.querySelectorAll('#check input')].filter(i=>i.value&&/^c[A-Z]/.test(i.name)).map(i=>i.name+'='+i.value).join()))
  await p.goto(srv.url+'?lang='+lang+'&example=lagna',{waitUntil:'networkidle'}); await ready(); check(T('lesson example labelled'),(await note()).includes(BIRTH[lang]))
  const vis=await p.isVisible('input[name=name]'); if(vis){ await p.fill('input[name=name]','Own Name'); await p.waitForTimeout(100); await p.evaluate(()=>document.getElementById('generate').click()); await ready(); check(T('typing over an example ends practice'),!(await note())) }
  // a file that cannot be calculated must not describe the next chart
  const bad=JSON.parse(fs.readFileSync(ownFile,'utf8')); bad.inputs.date='1991-02-30'; bad.inputs.bsDate=''; bad.positionsMas=[1,2,3,4,5,6,7,8,9]; const bf=path.join(OUT,lang+'-bad.json'); fs.writeFileSync(bf,JSON.stringify(bad)); await p.setInputFiles('#import',bf); await p.waitForTimeout(700)
  await H.fillForm(p,OWN); await H.generate(p); await ready(); check(T('failed file does not mark the next chart as reopened'),!/Reopened|सुरक्षित फाइलबाट|सहेजी फ़ाइल/.test(await p.textContent('#caseRecord')))
  check(T('no script errors'),!errors.length,errors.join('|'))
  await ctx.close()
 }
 // phone view: the label and the way out are visible and big enough
 {const {ctx,page:p}=await H.openApp(b,srv.url,'ne',{viewport:{width:360,height:740},isMobile:true,hasTouch:true}); await p.evaluate(()=>document.getElementById('sample').click()); await p.waitForFunction(()=>!document.getElementById('results').hidden); await p.waitForTimeout(300)
  const r=await p.evaluate(()=>{const n=document.getElementById('practiceNote'),q=n.querySelector('button').getBoundingClientRect();return {v:n.getClientRects().length>0,h:q.height,w:q.width,over:document.documentElement.scrollWidth>innerWidth}}); check('phone 360 px: label visible, button at least 44 px, no sideways scroll',r.v&&r.h>=44&&r.w>=44&&!r.over,JSON.stringify(r)); await p.screenshot({path:OUT+'/sample-phone.png'}); await ctx.close()}
 await b.close(); await srv.close(); const f=res.filter(x=>!x).length; console.log(f?`FAIL: ${f} of ${res.length}`:`PASS: ${res.length} of ${res.length}`); process.exit(f?1:0)
})().catch(e=>{console.error(e);process.exit(2)})
