// SPDX-License-Identifier: AGPL-3.0-or-later
// Follows made-up names and birth details through every local feature and looks for them in requests, addresses, storage,
// caches and the console. Then checks what is left after a reload, after leaving and coming back, and after clearing.
const fs=require('fs'),path=require('path'),http=require('http'); const H=require('../lib/harness.cjs')
const res=[]; const check=(n,ok,d='')=>{res.push(!!ok);console.log((ok?'PASS ':'FAIL ')+n+(ok?'':'  '+String(d).slice(0,500)))}
const T={name:'Qzxname Vbnmtest',father:'Qzxfather Wrtytest',groom:'Qzxgroom Aa',bride:'Qzxbride Bb',card:'Qzxcard Cc'}, MARKS=['qzx','vbnm','wrty','1973-08-19','2030-05-04','11:47:23','11%3a47','1976-02-27','1979-10-06','budhanilkantha','lamahi']
const hit=s=>MARKS.filter(m=>String(s).toLowerCase().includes(m)||decodeURIComponent(String(s).replace(/%(?![0-9a-f]{2})/gi,'%25')).toLowerCase().includes(m))
;(async()=>{const s=await H.serve(H.APP_DIR),b=await H.launch(); const log=[],cons=[]
 const ctx=await b.newContext({viewport:{width:1280,height:900},acceptDownloads:true,timezoneId:'Etc/UTC'}); ctx.on('request',r=>log.push({u:r.url(),m:r.method(),b:r.postData()||'',h:JSON.stringify(r.headers())}))
 const p=await ctx.newPage(); p.on('console',m=>cons.push(m.text())); p.on('pageerror',e=>cons.push(e.message))
 await p.goto(s.url+'?lang=en',{waitUntil:'networkidle'}); await p.waitForFunction(()=>!document.getElementById('generate').disabled); await H.showChartView(p)
 const fill=async()=>{await H.fillForm(p,{calendar:'ad',mode:'auto',riseMode:'auto',date:'1973-08-19',time:'11:47:23',name:T.name,place:'Lamahi, Dang'});await H.generate(p);const c=await p.evaluate(()=>!document.getElementById('birthplaceChoice').hidden);if(c){await p.evaluate(()=>{const m=document.getElementById('birthplaceMatches');m.selectedIndex=1;m.dispatchEvent(new Event('change',{bubbles:true}))});await H.generate(p)}await p.waitForFunction(()=>!document.getElementById('results').hidden)}
 await fill(); check('synthetic chart made through the place search',(await p.textContent('#recordLine')).includes(T.name))
 const [d]=await Promise.all([p.waitForEvent('download'),p.evaluate(()=>document.getElementById('save').click())]); const f='/tmp/privacy-chart.json'; await d.saveAs(f); check('file name carries no name',!/qzx/i.test(d.suggestedFilename()),d.suggestedFilename())
 await p.setInputFiles('#import',f); await p.waitForTimeout(700)
 // PDF, names, both products
 await p.evaluate(()=>[...document.querySelectorAll('[data-open-patrika]')].pop().click()); await p.waitForSelector('dialog[open] .pj-names'); await p.locator('.pj-names input').nth(1).fill(T.father); await p.waitForTimeout(400)
 const order=await p.textContent('dialog[open] .pj-order-no'); check('order number does not show birth details',/^JD-[A-Z0-9]{6}$/.test(order)&&!hit(order).length,order); const pdfHref=await p.evaluate(()=>[...document.querySelectorAll('dialog[open] a')].map(a=>a.href).join(' ')); check('payment links carry no birth details',!hit(pdfHref).length,pdfHref)
 await p.evaluate(()=>{const c=document.querySelector('dialog[open]');c.close()})
 // a licensed copy makes the file itself
 await p.evaluate(()=>{const c=document.getElementById('shareCard');c.open=true}); await p.waitForTimeout(300); await p.fill('#shareCard input',T.card); await p.waitForTimeout(500)
 const share=await p.evaluate(()=>[...document.querySelectorAll('#shareCard a')].map(a=>a.href)); check('WhatsApp and Facebook links: no name, date, time or place',share.length===2&&!hit(share.join(' ')).length,share.join(' '))
 // matching
 await p.evaluate(async T=>{const f=document.getElementById('milanForm').elements,set=(n,v)=>{f[n].value=v;f[n].dispatchEvent(new Event('input',{bubbles:true}));f[n].dispatchEvent(new Event('change',{bubbles:true}))};for(const [w,n,dt] of [['groom',T.groom,'1976-02-27'],['bride',T.bride,'1979-10-06']]){set(w+'Cal','ad');set(w+'Name',n);set(w+'Date',dt);set(w+'Time','11:47');set(w+'Place','Kathmandu')}document.getElementById('milanForm').requestSubmit()},T)
 await p.waitForTimeout(1500); let ms=await p.evaluate(()=>!document.getElementById('milanOut').hidden); if(!ms){await p.evaluate(()=>{for(const w of ['groom','bride']){const c=document.getElementById(w+'PlaceChoice');if(!c.hidden){c.selectedIndex=1}}document.getElementById('milanForm').requestSubmit()});await p.waitForTimeout(1200);await p.evaluate(()=>{for(const w of ['groom','bride']){const c=document.getElementById(w+'PlaceChoice');if(!c.hidden&&c.selectedIndex<1){c.selectedIndex=1}}if(document.getElementById('milanOut').hidden)document.getElementById('milanForm').requestSubmit()});await p.waitForTimeout(1200);ms=await p.evaluate(()=>!document.getElementById('milanOut').hidden)} check('matching made with two synthetic people',ms,await p.textContent('#milanError'))
 for(const t of ['seva','upahar','sikne','kundali']) await p.evaluate(t=>document.querySelector(`#tabbar [data-tab="${t}"]`)?.click(),t)
 await p.waitForTimeout(600)
 // ---- what left the page
 const out=log.filter(r=>!r.u.startsWith('blob:')&&!r.u.startsWith('data:')); const outside=out.filter(r=>!r.u.startsWith(s.url)); check(`no request to any other site (${out.length} requests)`,!outside.length,outside.map(r=>r.u).join(' '))
 check('no birth detail in any request, address or header',!out.some(r=>hit(r.u+r.b+r.h).length),JSON.stringify(out.find(r=>hit(r.u+r.b+r.h).length))); check('only GET, nothing uploaded',out.every(r=>r.m==='GET'&&!r.b))
 check('page address and history carry nothing',!hit(p.url()).length,p.url()); check('console is clean of birth details',!hit(cons.join(' ')).length,cons.join(' | '))
 const store=()=>p.evaluate(async()=>{const o={local:{...localStorage},session:{...sessionStorage},cookie:document.cookie,db:(await indexedDB.databases?.()||[]).map(x=>x.name),cache:[]};for(const k of await caches.keys())for(const r of await (await caches.open(k)).keys())o.cache.push(r.url);return JSON.stringify(o)})
 const st=await store(); check('nothing personal in storage, cookies or caches',!hit(st).length,st.slice(0,400)); console.log('  stored keys:',Object.keys(JSON.parse(st).local).join(', '))
 // service handoff: only a mail draft that the person sees and sends
 const mail=await p.evaluate(()=>[...document.querySelectorAll('[data-order-mail]')].map(a=>[a.dataset.orderMail,a.href])); const withData=mail.filter(m=>hit(m[1]).length).map(m=>m[0]); console.log('  mail drafts that include the birth details on screen:',withData.join(', ')); check('request drafts are mail drafts to Lok only',mail.every(m=>m[1].startsWith('mailto:lokpokhrel11@yahoo.com')))
 // ---- what stays on a shared device
 const left=()=>p.evaluate(()=>[...document.querySelectorAll('input,select,textarea')].map(e=>e.value).join('|')+'|'+document.getElementById('recordLine').textContent+document.getElementById('milanOut').textContent)
 await p.reload({waitUntil:'networkidle'}); await p.waitForTimeout(500); check('after a reload every birth detail is gone',!hit(await left()).length,hit(await left()).join())
 const other=await new Promise(r=>{const x=http.createServer((q,a)=>{a.setHeader('Content-Type','text/html');a.end('<h1>other</h1>')});x.listen(0,'127.0.0.1',()=>r(x))}); const awayAndBack=async()=>{await p.goto(`http://127.0.0.1:${other.address().port}/`); await p.goBack({waitUntil:'load'}); await p.waitForTimeout(1200); return hit(await left())}
 await H.showChartView(p); await fill(); console.log('  Back in the same tab without clearing shows again (documented on the privacy page):',(await awayAndBack()).length>0)
 // the clear button
 await H.showChartView(p); await p.waitForFunction(()=>!document.getElementById('generate').disabled); await fill(); const btn=await p.$('#clearAll'); check('a clear button is offered with a chart',btn&&await btn.isVisible()); if(btn){await btn.click();await p.waitForTimeout(1500);await p.waitForFunction(()=>!document.getElementById('generate').disabled);check('clear removes the chart, the form and the names',!hit(await left()).length&&await p.evaluate(()=>document.getElementById('results').hidden),hit(await left()).join());check('after clearing, Back does not bring anything back',!(await awayAndBack()).length)} other.close()
 const ac=await p.evaluate(()=>['chartForm','milanForm','checkForm'].every(i=>document.getElementById(i).autocomplete==='off')); check('the browser is asked not to remember names typed in the forms',ac)
 await b.close(); await s.close(); const x=res.filter(x=>!x).length; console.log(x?`FAIL: ${x} of ${res.length}`:`PASS: ${res.length} of ${res.length}`); process.exit(x?1:0)
})().catch(e=>{console.error(e);process.exit(2)})
