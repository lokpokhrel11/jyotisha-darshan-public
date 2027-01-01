// A phone in dark mode must still print light paper, full tables and light charts.
const H=require('../lib/harness.cjs'),L=require('../patrika/lib.cjs')
let bad=0;const check=(n,ok,d='')=>{console.log((ok?'PASS ':'FAIL ')+n+(ok?'':' '+d));if(!ok)bad++}
;(async()=>{
 const srv=await H.serve(),b=await H.launch(),c=await b.newContext({viewport:{width:390,height:844},colorScheme:'dark',isMobile:true,hasTouch:true}),p=await c.newPage(),er=[];p.on('pageerror',e=>er.push(e.message))
 await p.goto(srv.url);await p.waitForFunction(()=>document.getElementById('generate')&&!document.getElementById('generate').disabled,null,{timeout:60000})
 await H.showChartView(p);await H.fillForm(p,L.CASES.female.birth);await H.generate(p)
 check('screen is dark',await p.evaluate(()=>document.documentElement.dataset.theme==='dark'))
 const ink=()=>p.evaluate(()=>{const k=document.querySelector('.chart-fig canvas'),d=k.getContext('2d').getImageData(Math.floor(k.width*.5),Math.floor(k.height*.12),1,1).data;return d[0]+d[1]+d[2]})
 const dark=await ink()
 await p.evaluate(()=>{window.print=()=>{};document.getElementById('print').click()})
 const light=await ink();check('chart is redrawn light before printing',dark<300&&light>600,dark+' '+light)
 await p.emulateMedia({media:'print',colorScheme:'dark'})
 const s=await p.evaluate(()=>{document.documentElement.dataset.theme='dark';document.querySelectorAll('#results details').forEach(d=>d.open=true);const lum=x=>x.match(/\d+/g).slice(0,3).reduce((a,y)=>a+ +y,0),t=document.querySelector('#secPlanets table')||document.querySelector('.table table');return {body:lum(getComputedStyle(document.body).backgroundColor),cell:lum(getComputedStyle(t.querySelector('tbody td')).color),row:getComputedStyle(t.querySelector('tbody tr')).display,metric:lum(getComputedStyle(document.querySelector('.metric')).backgroundColor)}})
 check('paper is white and text dark even if the theme stays dark',s.body>740&&s.cell<250&&s.metric>680,JSON.stringify(s));check('tables are not stacked',s.row==='table-row',s.row)
 await p.emulateMedia({media:'screen',colorScheme:'dark'});await p.evaluate(()=>{document.documentElement.dataset.theme='light';window.dispatchEvent(new Event('afterprint'))});await p.waitForTimeout(1300)
 check('screen returns to dark',await p.evaluate(()=>document.documentElement.dataset.theme==='dark'));check('no script errors',!er.length,er.join())
 await b.close();srv.close?.();process.exit(bad?1:0)
})().catch(e=>{console.error(e);process.exit(1)})
