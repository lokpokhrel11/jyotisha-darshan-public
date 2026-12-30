// SPDX-License-Identifier: AGPL-3.0-or-later
// The janmapatrikā's family form: wording for each sex, gotra only when confirmed, and nothing passing between clients.
// Real PDFs are saved and compared. All people are invented. Needs poppler-utils. OUT=<folder> keeps the PDFs.
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),crypto=require('node:crypto'),{execFileSync}=require('node:child_process')
const L=require('./lib.cjs'),H=require('../lib/harness.cjs'),C=L.CASES,OUT=process.env.OUT||fs.mkdtempSync(path.join(os.tmpdir(),'family-'));fs.mkdirSync(OUT,{recursive:true})
const res=[],check=(n,ok,d='')=>{res.push(!!ok);console.log((ok?'PASS ':'FAIL ')+n+(ok?'':'  '+(typeof d==='string'?d:JSON.stringify(d)).slice(0,500)))}
const pics=f=>{const d=fs.mkdtempSync(path.join(os.tmpdir(),'pics-'));execFileSync('pdfimages',['-all',f,path.join(d,'s')]);return fs.readdirSync(d).sort().map(n=>crypto.createHash('sha256').update(fs.readFileSync(path.join(d,n))).digest('hex'))}
const SAY={male:['काश्यपगोत्रे कुमारो जातः','तस्य जन्मपत्रिकेयं'],female:['भारद्वाजगोत्रे कन्या जाता','तस्या जन्मपत्रिकेयं'],custom:['«नमुना परिवारको गोत्र नाम» इति प्रसिद्धे गोत्रे कन्या जाता','तस्या जन्मपत्रिकेयं'],unknown:['वृश्चिकलग्ने कुमारो जातः','तस्य जन्मपत्रिकेयं']}
const empty=v=>Object.entries(v).filter(([k,x])=>k!=='name'&&x).length===0,all=c=>Object.entries(c.family).filter(([k])=>!['sex','gotraMode'].includes(k)).map(x=>x[1]).concat(c.birth.name)
;(async()=>{const srv=await H.serve(H.APP_DIR),b=await H.launch(),fresh={}
 for(const lang of ['ne','en','hi']){const X=await L.session(b,srv.url,lang)
  for(const [k,c] of Object.entries(C)){await X.chart(c.birth);await X.open();const T=s=>`${lang} ${k}: ${s}`
   check(T('opens with only the chart\'s own name'),empty(await X.values()),await X.values());await X.family(c.family)
   const s=await X.sheets(),t=(await X.prose()).join(' ').replace(/[\u00a0]/g,' '),o=await X.overflow(),whole=s.join(' ')
   check(T('11 sheets, nothing outside the frame'),s.length===11&&!o.length,o);check(T('Sanskrit agrees with the sex and gotra'),SAY[k].every(x=>t.includes(x))&&!t.includes(c.family.sex==='male'?'कन्या जाता':'कुमारो जातः'),t)
   check(T('no broken text'),!/undefined|null|NaN|\[object/.test(whole));check(T('verse agrees'),s[10].includes(c.family.sex==='male'?'यस्यैषा':'यस्याः सा')&&s[10].includes(c.family.sex==='male'?'स दीर्घजीवी':'सा दीर्घजीविनी'))
   check(T('every family line is printed'),all(c).every(x=>whole.includes(x)));if(k==='unknown')check(T('अज्ञातम् printed, no gotra in the statement'),s[0].includes('अज्ञातम्')&&!t.includes('गोत्रे'))
   if(lang==='ne'||k==='female'){const f=path.join(OUT,`${k}-${lang}.pdf`),name=await X.pdf(f),info=execFileSync('pdfinfo',[f],{encoding:'utf8'});if(lang==='ne')fresh[k]=pics(f)
    check(T('PDF: 11 A4 pages, no family detail in its file name or properties'),/Pages:\s+11/.test(info)&&/A4/.test(info)&&!all(c).some(x=>info.includes(x)||name.includes(x)),info)}
   await X.close()}
  check(lang+': no script errors',!X.errors.length,X.errors);await X.ctx.close()}

 // --- gotra is never assumed ---
 {const X=await L.session(b,srv.url,'ne'),{p}=X;await X.chart({...C.male.birth,name:'राम भारद्वाज शर्मा'});await X.open();const D='dialog[open] ',has=async w=>(await X.sheets()).join(' ').includes(w)
  check('gotra: nothing chosen from the name',empty(await X.values())&&!await p.locator(D+'.pj-gotra-modes input:checked').count()&&!(await X.prose()).join().includes('गोत्रे'))
  await p.fill(D+'input[name=gotra]','Kashyap');await p.waitForTimeout(400);const hits=await p.locator(D+'.pj-gotra-hits button').allTextContents()
  check('gotra: काश्यप and कश्यप offered as two choices',hits.includes('काश्यप')&&hits.includes('कश्यप'),hits);check('gotra: typed but not confirmed is on no sheet',!await has('Kashyap')&&!await has('गोत्रे'))
  await p.locator(D+'.pj-gotra-hits button',{hasText:/^कश्यप$/}).click();await p.waitForTimeout(400);check('gotra: a picked spelling still waits for the tick',await p.inputValue(D+'input[name=gotra]')==='कश्यप'&&!await p.isChecked(D+'input[name=gotraOk]')&&!await has('कश्यप'))
  await p.check(D+'input[name=gotraOk]');await p.waitForTimeout(400);check('gotra: printed once confirmed',(await X.prose())[0].includes('कश्यपगोत्रे'))
  await p.fill(D+'input[name=gotra]','कश्य');await p.waitForTimeout(400);check('gotra: an edit takes the confirmation back',!await p.isChecked(D+'input[name=gotraOk]')&&!await has('कश्यपगोत्रे'))
  await X.family({gotra:'अत्रि'});for(const [m,w] of [['hide','गोत्र'],['unknown','अत्रि']]){await p.check(D+`.pj-gotra-modes input[value=${m}]`);await p.waitForTimeout(400);check(`gotra: "${m}" removes it everywhere`,!await has('अत्रि')&&(m!=='hide'||!(await X.sheets())[0].includes(w)))}
  await p.check(D+'.pj-gotra-modes input[value=known]');await p.fill(D+'input[name=gotra]','«x»');await p.waitForTimeout(400);check('gotra: quotation marks are refused with a message',await p.isVisible(D+'.pj-gotra-say.pj-warn')&&!await p.isVisible(D+'input[name=gotraOk]')&&!await has('«x»'))
  const evil='<img src=x onerror=window.__bad=1>';await X.family({gotra:evil,father:evil,deity:evil});check('typed markup stays text',await has(evil)&&!await p.evaluate(()=>window.__bad||document.querySelector('dialog[open] .pj-page img[src=x]')))
  const long='श्रीमद्राजाधिराजवीरविक्रमबहादुरशमशेरजङ्गबहादुरराणा'.slice(0,60);const every=Object.fromEntries(Object.keys(C.male.family).filter(k=>k!=='sex').map(k=>[k,long]));await X.family({sex:'female',...every,samvatsara:'नमुना'});await p.fill(D+'input[name=name]',long);await p.waitForTimeout(450)
  check('longest names in every box stay inside the frame',!(await X.overflow()).length,await X.overflow());check('gotra rules: no script errors',!X.errors.length,X.errors);await X.ctx.close()}

 // --- one client after another in one sitting, against PDFs from sittings that never saw the others ---
 {const X=await L.session(b,srv.url,'ne'),{p}=X,sent=[];p.on('request',r=>sent.push(r.url()+(r.postData()||'')));const A=C.male,B=C.female,left=async(n,c)=>{const t=(await X.sheets()).join(' ')+JSON.stringify(await X.values());check(n,!all(c).some(x=>t.includes(x)),all(c).filter(x=>t.includes(x)))}
  const same=async(n,k)=>{const f=path.join(OUT,'switch-'+k+'.pdf');await X.pdf(f);const g=pics(f);check(n,g.length===11&&JSON.stringify(g)===JSON.stringify(fresh[k]),g.map((h,i)=>h===fresh[k][i]?0:i+1).filter(Boolean))}
  await X.chart(A.birth);await X.open();await X.family(A.family);await same('client A: PDF as in a fresh sitting','male');await X.close()
  await X.chart(B.birth);await X.open();await left('client B: nothing of A',A);check('client B: every box empty',empty(await X.values()),await X.values());await X.family(B.family);await same('client B after A: PDF identical to a fresh sitting','female');await X.close()
  await X.chart({...B.birth,name:''});await X.open();await left('same birth, no name: nothing of B',B);await left('same birth, no name: nothing of A',A);check('same birth, no name: every box empty',empty(await X.values()));await X.close()
  for(const k of ['custom','unknown']){await X.chart(C[k].birth);await X.open();await left(k+': nothing of B',B);await X.family(C[k].family);await same(k+' after others: PDF identical to a fresh sitting',k);await X.close()}
  await X.chart(A.birth);await X.open();check('client A again: asked afresh',empty(await X.values()));await X.family(A.family);await X.close();await X.open();check('same chart reopened: details kept',(await X.values()).gotra==='काश्यप'&&(await X.values()).gotraOk===true);
  await p.click('dialog[open] .pj-download');await X.close();await X.chart(B.birth);await X.open();await left('switched while A\'s PDF was being made: nothing of A',A);await p.waitForTimeout(6000);check('and no file of A appears',!await p.locator('.pj-files a').count());await X.family(B.family);await same('and B\'s PDF is identical to a fresh sitting','female');await X.close()
  const kept=await p.evaluate(()=>JSON.stringify([{...localStorage},{...sessionStorage},location.href,document.title,history.state]));check('no family detail kept in storage or the address',![...all(A),...all(B)].some(x=>kept.includes(x)));check('nothing sent anywhere',!sent.some(u=>!u.startsWith(srv.url)&&!/^(data|blob):/.test(u))&&!sent.some(u=>/%E0%A4|[\u0900-\u097f]/.test(u)),sent.filter(u=>!u.startsWith(srv.url)).slice(0,3))
  check('switching: no script errors',!X.errors.length,X.errors);await X.ctx.close()}

 // --- positions typed by hand: no almanac facts, so no such clauses --- and a phone, offline
 {const X=await L.session(b,srv.url,'ne',{viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:2,serviceWorkers:'allow'}),{p}=X
  await p.waitForFunction(()=>navigator.serviceWorker?.controller||navigator.serviceWorker?.ready.then(r=>!!r.active),null,{timeout:60000});await p.waitForTimeout(2500);await X.ctx.setOffline(true);await p.reload();await p.waitForFunction(()=>!document.getElementById('generate').disabled,null,{timeout:30000});await H.showChartView(p)
  await X.chart(C.female.birth);await X.open();await X.family(C.female.family);const f=path.join(OUT,'offline-phone.pdf');await X.pdf(f);check('phone size, offline: 11-page PDF',pics(f).length===11)
  check('phone size: the window does not scroll sideways',await p.evaluate(()=>{const d=document.querySelector('dialog[open]');return d.scrollWidth<=d.clientWidth+1}));await p.locator('dialog[open] .pj-gotra').scrollIntoViewIfNeeded();await p.screenshot({path:path.join(OUT,'phone-form.png')});await X.close();check('phone: no script errors',!X.errors.length,X.errors);await X.ctx.close()}
 await b.close();srv.close();const bad=res.filter(x=>!x).length;console.log(bad?`FAIL: ${bad} of ${res.length}`:`PASS: ${res.length} of ${res.length}`);process.exit(bad?1:0)
})().catch(e=>{console.error(e);process.exit(2)})
