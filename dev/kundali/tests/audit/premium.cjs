// SPDX-License-Identifier: AGPL-3.0-or-later
// Names on the three paid PDFs (independent premium audit, 28 December 2026).
//  1. Names typed for one chart or pair never reach another, even one with the very same details.
//  2. A name the user erases stays erased: in the sample, on reopening, after a language change and in the PDF.
// The PDFs are real downloads made with a yearly licence code. Their sheets are pictures, so each is compared, picture for
// picture, with the PDF of the same birth made in a new browser session that never saw the other names.
// Needs pdfimages (poppler-utils). APP under test: KUNDALI_APP_DIR. FAST=1 leaves the PDFs out.
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),crypto=require('node:crypto'),{execFileSync}=require('node:child_process')
const H=require('../lib/harness.cjs')
const SECRET=/jd-pack-v1[^\n]*\|([0-9a-f]{32})'/.exec(fs.readFileSync(path.join(H.APP_DIR,'assets/v2/patrika.js'),'utf8'))[1]
const A32='ABCDEFGHJKLMNPQRSTUVWXYZ23456789',b32=(b,n)=>{let v=0,k=0,o='';for(const x of b){v=(v<<8)|x;k+=8;while(k>=5&&o.length<n){o+=A32[(v>>>(k-5))&31];k-=5}v&=0xffff}return o}
const PRO='Test Acharya',UNTIL='2099-01-01',YEARLY=b32(crypto.createHash('sha256').update('jd-pro-v1|'+PRO.toLowerCase()+'|'+UNTIL+'|'+SECRET).digest(),10)
const OUT=process.env.SHOTS||fs.mkdtempSync(path.join(os.tmpdir(),'premium-'));fs.mkdirSync(OUT,{recursive:true})
const FAST=!!process.env.FAST,LANGS=(process.env.LANGS||'en,ne,hi').split(','),res=[]
const check=(n,ok,d='')=>{res.push(!!ok);console.log((ok?'PASS ':'FAIL ')+n+(ok?'':'  '+String(d).slice(0,300)))}
const POK={calendar:'ad',date:'1991-04-17',time:'14:35:00',name:'',place:'Pokhara',lat:'28.2096',lon:'83.9856'}
const A={...POK,name:'AmberQA',zone:'Asia/Kathmandu'},B={...POK,name:'BlueQA',date:'1975-09-02',time:'07:45:00',place:'Kathmandu',lat:'27.7172',lon:'85.324',zone:'Asia/Kathmandu'}
const NY={...POK,date:'1990-10-28',time:'01:30:00',place:'New York',lat:'40.7128',lon:'-74.006',zone:'America/New_York'}
const P1={name:'AmberQA',date:'1991-04-17',time:'14:35:00',place:'Pokhara'},P2={name:'BlueQA',date:'1994-09-02',time:'07:45:00',place:'Kathmandu'},P3={name:'CoralQA',date:'1989-01-20',time:'10:10:00',place:'Pokhara'}
const TYPED={patrika:['MarkName','MarkFather','MarkMother','MarkGotra'],varsha:['MarkYear'],milan:['MarkGroom','MarkGgotra','MarkBride','MarkBgotra']},KINDS=['patrika','varsha'],SHEETS={patrika:11,varsha:6,milan:8}
const DEVA='अम्बर देवी',GROOM={en:'Groom',ne:'वर',hi:'वर'},BRIDE={en:'Bride',ne:'कन्या',hi:'कन्या'}
;(async()=>{
const srv=await H.serve(H.APP_DIR),b=await H.launch(),t0=Date.now()
for(const lang of LANGS){
 const T=s=>lang+' '+s,errors=[]
 const session=async()=>{const s=await H.openApp(b,srv.url,lang),p=s.page;p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(90000)
  await p.evaluate(()=>document.querySelector('[data-pro-open]').click());await p.fill('.pro-form [name=name]',PRO);await p.fill('.pro-form [name=code]',YEARLY);await p.fill('.pro-form [name=until]',UNTIL);await p.click('.pro-form .feature-btn');await p.waitForTimeout(250);await p.evaluate(()=>document.querySelectorAll('dialog[open]').forEach(d=>d.close()))
  const X={p,ctx:s.ctx}
  X.chart=async x=>{await H.fillForm(p,x);await H.generate(p);const e=await p.textContent('#error');if(e.trim())throw Error(e)}
  X.open=async k=>{await p.evaluate(k=>[...document.querySelectorAll(k==='milan'?'.milan-more button':'[data-open-'+k+']')].pop().click(),k);await p.waitForSelector('dialog[open] .pj-page')}
  X.close=()=>p.evaluate(()=>document.querySelector('dialog[open]').close())
  const BOXES='dialog[open] .pj-names > label input, dialog[open] .pj-names input[name=gotra]'   // the four names on the cover, or the names of the other PDFs
  X.vals=()=>p.locator(BOXES).evaluateAll(a=>a.map(i=>i.value))
  X.type=async v=>{const i=p.locator(BOXES);for(const [n,t] of v.entries())if(t!==null)await i.nth(n).fill(t);const ok=p.locator('dialog[open] input[name=gotraOk]');if(await ok.count()&&await ok.isVisible()&&!await ok.isChecked())await ok.check();await p.waitForTimeout(450)}   // the sample is redrawn 250 ms after typing
  X.sheets=()=>p.locator('dialog[open] .pj-page').allTextContents()
  X.cover=()=>p.evaluate(()=>[...document.querySelectorAll('dialog[open] .pj-page')[0].querySelectorAll('.pj-fields dd')].map(d=>d.textContent))
  X.pdf=async id=>{await p.waitForFunction(()=>{const d=document.querySelector('dialog[open] .pj-download');return d&&!d.disabled});await p.click('dialog[open] .pj-download');await p.waitForSelector('dialog[open] .pj-files a')
   const [d]=await Promise.all([p.waitForEvent('download'),p.click('dialog[open] .pj-files a')]);const dir=path.join(OUT,lang+'-'+id);fs.rmSync(dir,{recursive:true,force:true});fs.mkdirSync(dir);const f=path.join(dir,'file.pdf');await d.saveAs(f)
   execFileSync('pdfimages',['-all',f,path.join(dir,'s')]);return fs.readdirSync(dir).filter(n=>/^s-/.test(n)).sort().map(n=>crypto.createHash('sha256').update(fs.readFileSync(path.join(dir,n))).digest('hex'))}
  X.pair=async(g,r)=>{await p.evaluate(([x,y])=>{const f=document.getElementById('milanForm');for(const [s,o] of [['groom',x],['bride',y]])for(const [k,v] of Object.entries({Cal:'ad',Name:o.name,Date:o.date,Time:o.time,Place:o.place})){const i=f.elements[s+k];if(i.value===v)continue;i.value=v;for(const e of ['input','change'])i.dispatchEvent(new Event(e,{bubbles:true}))}},[g,r]);await X.match()}
  X.match=async()=>{for(let i=0;i<4;i++){await p.evaluate(()=>{document.querySelector('.milan-more')?.remove();document.getElementById('milanForm').dispatchEvent(new Event('submit',{cancelable:true}))});await p.waitForFunction(()=>!document.querySelector('#milanForm button[type=submit]').disabled);if(await p.locator('.milan-more button').count())return
   await p.evaluate(()=>document.querySelectorAll('#milanForm select[id$=PlaceChoice]').forEach(s=>{if(!s.hidden&&s.options.length>1&&!s.value||s.selectedIndex<1&&s.options.length>1){s.selectedIndex=1;s.dispatchEvent(new Event('change',{bubbles:true}))}}))}
   throw Error(await p.textContent('#milanError'))}
  X.save=async f=>{const [d]=await Promise.all([p.waitForEvent('download'),p.evaluate(()=>document.getElementById('save').click())]);await d.saveAs(f);return f}
  X.load=async f=>{await p.evaluate(()=>{window.__r=0;addEventListener('chartready',()=>{window.__r++},{once:true})});await p.setInputFiles('#import',f);await p.waitForFunction(()=>window.__r)}
  return X}
 const none=v=>v.every(x=>!x),marks=(s,re=/Mark/)=>s.map((t,i)=>re.test(t)?i+1:0).filter(Boolean)
 // A real PDF of `make` from a session that never saw another name: what the same file must look like afterwards.
 const refs={};const ref=async(id,k,make,names)=>{if(!refs[id+k]){const X=await session();await make(X);await X.open(k);if(names)await X.type(names);refs[id+k]=await X.pdf('ref-'+id+'-'+k);await X.ctx.close()}return refs[id+k]}
 const same=(n,got,want,count)=>check(T(n),got.length===count&&JSON.stringify(got)===JSON.stringify(want),`${got.length} sheets, different: ${got.map((h,i)=>h===want[i]?0:i+1).filter(Boolean)}`)
 const X=await session(),{p}=X

 // --- 1. names never pass from one record to another ---
 const next=async(label,first,second,own='',id=null)=>{
  await first();for(const k of KINDS){await X.open(k);await X.type(TYPED[k]);check(T(`${label}: names typed for the first are on its ${k}`),marks(await X.sheets()).length>0);await X.close()}
  await second();for(const k of KINDS){await X.open(k);const v=await X.vals(),s=await X.sheets();check(T(`${label}: ${k} opens clean, ${SHEETS[k]} sheets`),v[0]===own&&none(v.slice(1))&&!marks(s).length&&s.length===SHEETS[k],JSON.stringify([v,marks(s)]))
   if(id&&!FAST)same(`${label}: ${k} PDF is the same as one made in a new session`,await X.pdf(id+'-'+k),await ref(id,k,Y=>second(Y)),SHEETS[k]);await X.close()}}
 const mk=x=>(Y=X)=>Y.chart(x)
 await next('client A then client B',mk(A),mk(B),'BlueQA','switch')
 await next('no name, +05:30 then +05:45',mk({...POK,zone:'',offset:'+05:30'}),mk({...POK,zone:'',offset:'+05:45'}),'','offset')
 await next('no name, Asia/Kathmandu then +05:30 by hand',mk({...POK,zone:'Asia/Kathmandu'}),mk({...POK,zone:'',offset:'+05:30'}))
 await next('no name, the repeated clock hour in New York',mk({...NY,offset:'-04:00'}),mk({...NY,offset:'-05:00'}))
 await next('same name, corrected offset',mk({...A,zone:'',offset:'+05:30'}),mk({...A,zone:'',offset:'+05:45'}),'AmberQA')
 await next('two unnamed charts with every detail the same',mk({...POK,zone:'Asia/Kathmandu'}),mk({...POK,zone:'Asia/Kathmandu'}))
 {const f=path.join(OUT,lang+'-anon1.json'),g=path.join(OUT,lang+'-anon2.json');await X.chart({...POK,zone:'Asia/Kathmandu'});await X.save(f);fs.copyFileSync(f,g)
  await next('two unnamed births from two saved files',(Y=X)=>Y.load(f),(Y=X)=>Y.load(g),'','files')
  const h=path.join(OUT,lang+'-A.json'),i=path.join(OUT,lang+'-B.json');await X.chart(A);await X.save(h);await X.chart(B);await X.save(i)
  await next('saved file A then saved file B',()=>X.load(h),()=>X.load(i),'BlueQA')
  await next('chart on screen then a saved file of an identical birth',mk({...POK,zone:'Asia/Kathmandu'}),()=>X.load(f))}

 // matching: either partner replaced, or a second pair with every detail the same
 const pairNext=async(label,one,two,own,id)=>{await X.pair(...one);await X.open('milan');await X.type(TYPED.milan);check(T(`${label}: names typed for the first pair are on its report`),marks(await X.sheets()).length>1);await X.close()
  await X.pair(...two);await X.open('milan');const v=await X.vals(),s=await X.sheets();check(T(`${label}: report opens clean, 8 sheets`),JSON.stringify(v)===JSON.stringify([own[0],'',own[1],''])&&!marks(s).length&&s.length===8,JSON.stringify([v,marks(s)]))
  if(id&&!FAST)same(`${label}: PDF is the same as one made in a new session`,await X.pdf(id),await ref(id,'milan',Y=>Y.pair(...two)),8);await X.close()}
 const no=x=>({...x,name:''})
 await pairNext('groom replaced',[P1,P2],[P3,P2],['CoralQA','BlueQA'],'groom')
 await pairNext('bride replaced',[P1,P2],[P1,{...P3,name:'CoralQA'}],['AmberQA','CoralQA'])
 await pairNext('two unnamed pairs with every detail the same',[no(P1),no(P2)],[no(P1),no(P2)],['',''],'pairs')

 // clear everything
 await X.chart({...POK,zone:'Asia/Kathmandu'});for(const k of KINDS){await X.open(k);await X.type(TYPED[k]);await X.close()}
 await Promise.all([p.waitForNavigation(),p.evaluate(()=>document.querySelector('[data-clear-all]').click())]);await p.waitForFunction(()=>!document.getElementById('generate').disabled);await H.showChartView(p)
 await X.chart({...POK,zone:'Asia/Kathmandu'});for(const k of KINDS){await X.open(k);check(T(`after "clear all": ${k} is clean`),none(await X.vals())&&!marks(await X.sheets()).length,await X.vals());await X.close()}

 // --- 2. an erased name stays erased ---
 const other=lang==='en'?'ne':'en',relang=async l=>{await p.selectOption('#langSelect',l);await p.waitForTimeout(400)}
 const PROD={patrika:{make:Y=>Y.chart(A),own:['AmberQA','','',''],seen:/AmberQA/,cover:[0]},varsha:{make:Y=>Y.chart(A),own:['AmberQA'],seen:/AmberQA/,cover:[0]},milan:{make:Y=>Y.pair(P1,P2),own:['AmberQA','','BlueQA',''],seen:/AmberQA|BlueQA/,cover:[0,2]}}
 for(const [k,q] of Object.entries(PROD)){
  const names=t=>q.own.map((v,i)=>q.cover.includes(i)?t:null),coverHas=async t=>{const c=await X.cover();return q.cover.every(i=>c[i]===t)}
  await q.make(X);await X.open(k);const c0=await X.cover();check(T(`${k}: the chart's own name is offered and printed`),JSON.stringify(await X.vals())===JSON.stringify(q.own)&&q.cover.every(i=>c0[i]===q.own[i]),c0)
  for(const [what,t] of [['erased',''],['only spaces','   ']]){
   if(what!=='erased'){await X.type(names('Someone'));}
   await X.type(names(t));let s=await X.sheets();check(T(`${k}, ${what}: name on no sheet of the sample`),!marks(s,q.seen).length&&!marks(s,/Someone/).length&&await coverHas(''),JSON.stringify([marks(s,q.seen),await X.cover()]))
   if(k==='milan')check(T(`${k}, ${what}: the other sheets say groom and bride`),s.slice(1).join(' ').includes(GROOM[lang])&&s.slice(1).join(' ').includes(BRIDE[lang]))
   await X.close();await X.open(k);s=await X.sheets();check(T(`${k}, ${what}: still empty when opened again`),none(await X.vals())&&!marks(s,q.seen).length&&await coverHas(''),JSON.stringify([await X.vals(),marks(s,q.seen)]))}
  await X.close();await relang(other);await X.open(k);check(T(`${k}: still empty after changing the language`),none(await X.vals())&&!marks(await X.sheets(),q.seen).length,await X.vals());await X.close();await relang(lang);await X.open(k)
  // With the name erased, the PDF must be, picture for picture, the PDF of a birth that never had a name.
  if(!FAST){const got=await X.pdf('erased-'+k);const unnamed=k==='milan'?Y=>Y.pair(no(P1),no(P2)):Y=>Y.chart({...A,name:''});const want=await ref('unnamed',k,unnamed)
   same(`${k}: erased name, the PDF is the same as that of an unnamed birth`,got,want,SHEETS[k])
   const named=await ref('named',k,Y=>q.make(Y));check(T(`${k}: and differs from the cover with the name`),got[0]!==named[0])}
  await X.type(names(DEVA));check(T(`${k}: a name in another script is printed as typed`),await coverHas(DEVA)&&!marks(await X.sheets(),q.seen).length,await X.cover());await X.close();await X.open(k)
  check(T(`${k}: an edited name is kept when opened again`),await X.vals().then(v=>q.cover.every(i=>v[i]===DEVA))&&await coverHas(DEVA),await X.vals())
  if(!FAST){const got=await X.pdf('edited-'+k);same(`${k}: edited name in the PDF, as in a new session`,got,await ref('edited',k,Y=>q.make(Y),names(DEVA)),SHEETS[k])}
  await X.type(q.own);check(T(`${k}: the original name can be put back`),JSON.stringify(await X.cover().then(c=>q.cover.map(i=>c[i])))===JSON.stringify(q.cover.map(i=>q.own[i])));await X.close()}

 // the name on the picture for sharing follows the same rule
 await X.chart(A);await p.evaluate(()=>{const i=document.querySelector('.share-side input');i.value='MarkShare';i.dispatchEvent(new Event('input',{bubbles:true}))});await X.chart(B)
 check(T('share picture: the name typed for A is not offered for B'),!await p.evaluate(()=>document.querySelector('.share-side input').value))
 {const f=path.join(OUT,lang+'-A.json');await p.evaluate(()=>{const i=document.querySelector('.share-side input');i.value='MarkShare';i.dispatchEvent(new Event('input',{bubbles:true}))});await relang(other);check(T('share picture: kept through a language change'),await p.evaluate(()=>document.querySelector('.share-side input').value==='MarkShare'));await relang(lang);await X.load(f);check(T('share picture: cleared when a saved file is opened'),!await p.evaluate(()=>document.querySelector('.share-side input').value))}
 check(T('no script errors'),!errors.length,errors.join('|'));await X.ctx.close()
}
await b.close();srv.close();const f=res.filter(x=>!x).length;console.log(`${Math.round((Date.now()-t0)/1000)} s`);console.log(f?`FAIL: ${f} of ${res.length}`:`PASS: ${res.length} of ${res.length}`);process.exit(f?1:0)
})().catch(e=>{console.error(e);process.exit(2)})
