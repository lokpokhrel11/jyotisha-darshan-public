// SPDX-License-Identifier: AGPL-3.0-or-later
// Upgrade on a device that has the version now live (LIVE=<commit>), with purchased codes, then offline, then rollback.
const fs=require('fs'),os=require('os'),path=require('path'),{execFileSync}=require('child_process');const H=require('../lib/harness.cjs');
const REF=process.env.LIVE||'2f7b198';
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'k-')),load=ref=>{fs.rmSync(tmp,{recursive:true,force:true});fs.mkdirSync(tmp);if(ref)execFileSync('sh',['-c',`git -C "${H.REPO}" archive ${ref} kundali | tar -x -C "${tmp}" --strip-components=1`]);else fs.cpSync(H.APP_DIR,tmp,{recursive:true})};
const res=[],check=(n,ok,d='')=>{res.push(!!ok);console.log((ok?'PASS ':'FAIL ')+n+' '+d)};
(async()=>{load(REF);const s=await H.serve(tmp,{asShipped:true}),b=await H.launch(),c=await b.newContext({serviceWorkers:'allow'}),p=await c.newPage();const er=[];p.on('pageerror',e=>er.push(e.message));
const until=async f=>{const t=Date.now();while(Date.now()-t<60000){const k=await p.evaluate(()=>caches.keys());if(k.length===1&&f(k[0])){await p.waitForTimeout(600);return}await p.waitForTimeout(300)}throw Error('cache wait')};
const ready=async()=>{await p.waitForFunction(()=>!document.getElementById('generate').disabled,null,{timeout:30000})},ver=()=>p.evaluate(async()=>(await (await fetch('assets/v2/app.js')).text()).match(/APP_VERSION = '([^']+)/)[1]);
await p.goto(s.url+'?lang=en',{waitUntil:'networkidle'});await p.waitForFunction(()=>!!navigator.serviceWorker.controller,null,{timeout:60000});await p.reload();await ready();
await p.evaluate(()=>{localStorage.setItem('kundali-packs','{"codes":["P10ABCDEFGHI"],"used":{"JD-AAAAAA":"2026-12-28"}}');localStorage.setItem('kundali-patrika-unlocked','{"JD-BBBBBB":"XXXX-XXXX"}')});
check('live version installed',(await ver())==='2026.12.29-p19',await ver());await p.waitForTimeout(1500);const old=(await p.evaluate(()=>caches.keys()))[0];
load(null);await p.reload();await ready();await until(k=>k!==old);check('open page offers the update',await p.evaluate(()=>!document.getElementById('updateNote').hidden));
await p.reload();await ready();check('after one reload: new version',(await ver())===/APP_VERSION = '([^']+)'/.exec(require('fs').readFileSync(require('path').join(H.APP_DIR,'assets/v2/app.js'),'utf8'))[1],await ver());check('purchased codes and pack count kept',await p.evaluate(()=>/P10ABC/.test(localStorage['kundali-packs'])&&/JD-BBBBBB/.test(localStorage['kundali-patrika-unlocked'])));
await c.setOffline(true);await p.reload();await ready();await H.showChartView(p);await p.evaluate(()=>document.getElementById('sample').click());await p.waitForTimeout(600);check('offline restart from the cache works and is the new version',/Practice only/.test(await p.textContent('#practiceNote')));await c.setOffline(false);
load(REF);await p.reload();await ready();await until(k=>k===old);await p.reload();await ready();check('rollback to the live version works',(await ver())==='2026.12.29-p19');check('no script errors',!er.length,er.join());
console.log(res.every(Boolean)?'PASS upgrade':'FAIL upgrade');await b.close();process.exit()})().catch(e=>{console.error(e);process.exit(2)})
