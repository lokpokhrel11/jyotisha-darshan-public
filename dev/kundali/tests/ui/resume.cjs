// The one tick: unticked nothing is kept; ticked the work returns; unticking and clearing remove it.
const H=require('../lib/harness.cjs'),L=require('../patrika/lib.cjs')
let bad=0;const check=(n,ok,d='')=>{console.log((ok?'PASS ':'FAIL ')+n+(ok?'':' '+JSON.stringify(d)));if(!ok)bad++}
;(async()=>{
 const srv=await H.serve(),b=await H.launch(),er=[],{page:p}=await H.openApp(b,srv.url,'ne',{viewport:{width:390,height:844},isMobile:true,hasTouch:true});p.on('pageerror',e=>er.push(e.message))
 const ready=()=>p.waitForFunction(()=>document.getElementById('generate')&&!document.getElementById('generate').disabled&&!document.documentElement.classList.contains('is-returning'),null,{timeout:60000})
 const kept=()=>p.evaluate(()=>localStorage.getItem('kundali-resume-v1')),snap=()=>p.evaluate(()=>({rec:document.getElementById('recordLine').textContent,tab:document.body.dataset.tab,y:Math.round(scrollY),open:[...document.querySelectorAll('#results details')].map(d=>+d.open).join('')}))
 const make=async()=>{await H.showChartView(p);await H.fillForm(p,L.CASES.female.birth);await H.generate(p);await p.waitForTimeout(600)},tick=(v,id='keepChart')=>p.evaluate(([v,id])=>{const t=document.getElementById(id);if(t.checked!==v)t.click()},[v,id])
 const away=async()=>{await p.goto('about:blank');await p.goto(srv.url);await ready();await p.waitForTimeout(1900)}
 await ready();check('the tick starts empty',await p.evaluate(()=>![...document.querySelectorAll('[data-keep]')].some(t=>t.checked)))
 await make();check('unticked: nothing is written',!await kept());await away();check('unticked: nothing returns',(await snap()).rec==='')
 await make();const rec=(await snap()).rec;await tick(true);await p.waitForTimeout(600);check('ticking does not disturb the chart',(await snap()).rec===rec&&!!rec)
 check('both ticks agree',await p.evaluate(()=>[...document.querySelectorAll('[data-keep]')].every(t=>t.checked)))
 await p.evaluate(()=>{const d=document.querySelectorAll('#results details');d[0].open=!d[0].open;document.getElementById('secPlanets')?.scrollIntoView()});await p.waitForTimeout(700)
 const a=await snap();await away();const z=await snap();check('ticked: chart, page, sections and place return',a.rec===z.rec&&a.tab===z.tab&&a.open===z.open&&Math.abs(a.y-z.y)<60,[a,z])
 check('it is not called an opened file',await p.evaluate(()=>document.getElementById('importError').hidden))
 await p.evaluate(()=>{const f=document.getElementById('milanForm').elements,s=(k,v)=>{f[k].value=v;for(const t of ['input','change'])f[k].dispatchEvent(new Event(t,{bubbles:true}))};for(const [w,d] of [['groom','1990-05-05'],['bride','1993-08-08']]){s(w+'Cal','ad');s(w+'Date',d);s(w+'Time','10:20');s(w+'Place','Pokhara')}location.hash='#milan'})
 for(let i=0;i<3&&await p.evaluate(()=>document.getElementById('milanOut').hidden);i++){await p.evaluate(()=>{for(const w of ['groom','bride']){const c=document.getElementById(w+'PlaceChoice');if(!c.hidden)c.value='0'}document.getElementById('milanForm').requestSubmit()});await p.waitForTimeout(2200)}
 const mt=()=>p.evaluate(()=>document.getElementById('milanOut').hidden?'':document.querySelector('.milan-total').textContent),m=await mt();await p.waitForTimeout(500);await away();check('matching returns with the chart',!!m&&m===await mt()&&(await snap()).rec===rec,[m,await mt()])
 await tick(false,'keepMilan');check('unticking deletes at once',!await kept()&&!await p.evaluate(()=>localStorage.getItem('kundali-keep')));check('the open chart stays on screen',(await snap()).rec===rec);await p.waitForTimeout(600);check('and is not written again',!await kept())
 await tick(true);await p.waitForTimeout(600);check('ticked again: kept again',!!await kept())
 await p.evaluate(()=>document.getElementById('clearAll').click());await p.waitForTimeout(700);await ready();await p.waitForTimeout(600);check('clear removes details and permission',!await kept()&&!await p.evaluate(()=>localStorage.getItem('kundali-keep'))&&(await snap()).rec==='')
 check('no script errors',!er.length,er);await b.close();process.exit(bad?1:0)
})().catch(e=>{console.error(e);process.exit(1)})
