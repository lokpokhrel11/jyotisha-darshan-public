// SPDX-License-Identifier: AGPL-3.0-or-later
// Packs for jyotiṣīs: a wrong code is refused, a pack counts down once per PDF, the same PDF is free again,
// removing and re-entering a code does not refill it, the PDF carries the jyotiṣī's name, Lok's offers are hidden.
const path=require('node:path'), crypto=require('node:crypto'), fs=require('node:fs')
const H=require('../lib/harness.cjs')
const SECRET=/jd-pack-v1[^\n]*\|([0-9a-f]{32})'/.exec(fs.readFileSync(path.join(__dirname,'../../../../kundali/assets/v2/patrika.js'),'utf8'))[1]
const A='ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
const b32=(b,n)=>{let v=0,k=0,o='';for(const x of b){v=(v<<8)|x;k+=8;while(k>=5&&o.length<n){o+=A[(v>>>(k-5))&31];k-=5}v&=0xffff}return o}
const code=(name,size,ser)=>'P'+size+'-'+ser+'-'+b32(crypto.createHash('sha256').update('jd-pack-v1|'+name.toLowerCase()+'|'+size+'|'+ser+'|'+SECRET).digest(),6)
const yearly=(name,until)=>b32(crypto.createHash('sha256').update('jd-pro-v1|'+name.toLowerCase()+'|'+until+'|'+SECRET).digest(),10)
const OUT=process.env.SHOTS||'/tmp'; const res=[]; const check=(n,ok,d='')=>{res.push(ok);console.log((ok?'PASS ':'FAIL ')+n+(ok?'':'  '+d))}
;(async()=>{
 const srv=await H.serve(H.APP_DIR), b=await H.launch(), errors=[]
 const ctx=await b.newContext({viewport:{width:390,height:844},serviceWorkers:'block'}), p=await ctx.newPage(); p.on('pageerror',e=>errors.push(e.message))
 const url=srv.url+'?lang=en'
 const NAME='Test Acharya'
 const enter=async(name,c,until)=>{ if(!await p.$('.pro-dialog')) await p.evaluate(()=>document.querySelector('[data-pro-open]').click()); await p.fill('.pro-form [name=name]',name); await p.fill('.pro-form [name=title]','Pt.'); await p.fill('.pro-form [name=code]',c); await p.fill('.pro-form [name=until]',until||''); await p.click('.pro-form .feature-btn'); await p.waitForTimeout(150); return p.evaluate(()=>[document.querySelector('.pro-dialog .pj-msg').textContent,document.querySelector('.pro-dialog .pj-ok').textContent])}
 const closeDlg=()=>p.evaluate(()=>document.querySelectorAll('dialog[open]').forEach(d=>d.close()))
 await p.goto(url+'&case=offset-1983',{waitUntil:'networkidle'}); await p.waitForFunction(()=>document.getElementById('results')&&!document.getElementById('results').hidden,null,{timeout:60000}); await p.waitForTimeout(800)
 const kase=url+'&case=offset-1983', kase2=url+'&case=tradition-1990'
 const load=async u=>{await p.goto(u,{waitUntil:'networkidle'});await p.waitForFunction(()=>document.getElementById('results')&&!document.getElementById('results').hidden,null,{timeout:60000});await p.waitForTimeout(800)}
 check('offers are in the page without a code',await p.evaluate(()=>document.querySelector('#nextSteps a[href="#chartConsult"]').getClientRects().length>0))
 let m=await enter(NAME,code('Someone Else','03','AAA')); check('code for another name refused',/do not match/.test(m[0]),m.join('|'))
 m=await enter(NAME,code(NAME,'03','AAA').replace('P03','P99')); check('altered count refused',/do not match/.test(m[0]),m.join('|'))
 m=await enter(NAME,code(NAME,'03','AAA')); await p.waitForTimeout(300); check('trial of 3 accepted',/3 of 3/.test(m[1]),m.join('|'))
 check('Save stays readable under the pointer',await p.evaluate(()=>{const x=getComputedStyle(document.querySelector('.pro-form .feature-btn'));return x.backgroundColor==='rgb(122, 31, 31)'}))
 await p.evaluate(()=>document.querySelector('.pro-dialog').scrollTo(0,0)); await p.screenshot({path:OUT+'/packs-code.png'})
 m=await enter(NAME,code(NAME,'03','AAA')); check('same pack twice refused',/already/.test(m[0])&&/3 of 3/.test(m[1]),m.join('|'))
 await closeDlg()
 check('offers hidden with a code',await p.evaluate(()=>['#chartConsult','#jhalak','.review-offer','.milan-offers','.nama-package','.catalogue','#nextSteps a[href="#chartConsult"]'].every(i=>getComputedStyle(document.querySelector(i)).display==='none')))
 const openP=async(sel='[data-open-patrika]')=>{await p.evaluate(s=>[...document.querySelectorAll(s)].pop().click(),sel);await p.waitForSelector('.pj-dialog[open]');await p.waitForTimeout(400)}
 const st=()=>p.evaluate(()=>({t:document.querySelector('.pj-order').textContent,spend:!!document.querySelector('.pj-spend'),dl:!!document.querySelector('.pj-download')&&!document.querySelector('.pj-download').disabled,sign:document.querySelector('.pj-sign-name')?.textContent}))
 await openP(); let s=await st(); check('asks before using one',s.spend&&!s.dl&&/3 of 3/.test(s.t),JSON.stringify(s)); check('signature is the jyotiṣī\'s',s.sign===NAME,s.sign)
 await p.screenshot({path:OUT+'/packs-spend.png'})
 await p.click('.pj-spend'); await p.waitForTimeout(500); s=await st(); check('one used, PDF open',s.dl&&!s.spend&&/2 of 3/.test(s.t),JSON.stringify(s))
 await p.click('.pj-download'); await p.waitForSelector('.pj-files a',{timeout:90000}); check('PDF file made',true)
 check('locked sections open for that chart',await p.evaluate(()=>document.getElementById('results').classList.contains('is-full')))
 await load(kase); await openP(); s=await st(); check('same PDF free after reload',s.dl&&/2 of 3/.test(s.t),JSON.stringify(s)); await closeDlg()
 await openP('[data-open-varsha]'); await p.waitForTimeout(1500); s=await st(); check('varṣaphala counts separately',s.spend,JSON.stringify(s)); await p.click('.pj-spend'); await p.waitForTimeout(1500); s=await st(); check('second used',/1 of 3/.test(s.t),s.t); await closeDlg()
 await load(kase2); await openP(); s=await st(); check('another chart is not open',s.spend&&!s.dl); await p.click('.pj-spend'); await p.waitForTimeout(500); s=await st(); check('third used',/0 of 3/.test(s.t)&&s.dl,s.t); await closeDlg()
 await openP('[data-open-varsha]'); await p.waitForTimeout(1500); s=await st(); check('empty pack: normal order shown, no download',!s.spend&&!s.dl&&/new pack/.test(s.t),s.t.slice(0,200)); await closeDlg()
 await p.evaluate(()=>document.querySelector('[data-pro-open]').click()); await p.click('.pro-form .link-btn'); await p.waitForTimeout(150)
 m=await enter(NAME,code(NAME,'03','AAA')); check('re-entering does not refill',/0 of 3/.test(m[1]),m.join('|'))
 m=await enter(NAME,code(NAME,'10','BBB')); check('pack of ten adds up',/10 of 13/.test(m[1]),m.join('|'))
 m=await enter('Another Name',''); check('changed name without a code refused',/do not match/.test(m[0])&&/10 of 13/.test(m[1]),m.join('|'))
 m=await enter(NAME,yearly(NAME,'2099-01-01'),'2098-01-01'); check('yearly code with wrong date refused, packs kept',/do not match/.test(m[0])&&/10 of 13/.test(m[1]),m.join('|'))
 m=await enter(NAME,yearly(NAME,'2099-01-01'),'2099-01-01'); check('yearly licence still works beside packs',/2099/.test(m[1])&&/10 of 13/.test(m[1]),m.join('|')); await closeDlg()
 await openP('[data-open-varsha]'); await p.waitForTimeout(1500); s=await st(); check('yearly licence uses no pack',s.dl&&!s.spend); await closeDlg()
 await p.evaluate(()=>localStorage.clear())
 for(const [lang,w] of [['ne',390],['en',1100],['hi',390]]){await p.setViewportSize({width:w,height:900});await p.goto(srv.url+'?lang='+lang+'#proInfo',{waitUntil:'networkidle'});await p.waitForTimeout(500);await p.click('#tabbar [data-tab="seva"]').catch(()=>{});await p.evaluate(()=>document.querySelector('.seva-pro a')?.click());await p.waitForTimeout(400)
  const el=await p.$('#proInfo'); await el.screenshot({path:`${OUT}/packs-info-${lang}.png`}); check('info page fits '+lang,await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
  if(lang!=='ne'){const left=await p.evaluate(()=>{const o=[];const w=document.createTreeWalker(document.getElementById('proInfo'),4);for(let n;n=w.nextNode();)if(/[ऀ-ॿ]/.test(n.nodeValue))o.push(n.nodeValue.trim());return o});if(lang==='en')check('no Nepali left in English',!left.length,left.join('|'));else check('no Nepali verbs left in Hindi',!left.some(t=>/हुन्छ|नुहोस्/.test(t)),left.join('|'))}
 }
 check('no page errors',!errors.length,errors.join('|'))
 await b.close(); srv.close?.(); const f=res.filter(x=>!x).length; console.log(f?`FAIL: ${f} of ${res.length}`:`PASS: ${res.length} of ${res.length}`); process.exit(f?1:0)
})().catch(e=>{console.error(e);process.exit(2)})
