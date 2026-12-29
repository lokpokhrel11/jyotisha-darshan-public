// SPDX-License-Identifier: AGPL-3.0-or-later
// Kathmandu around the clock change of 1 January 1986, and every year 1950 to 2025, with the auditor's expected values:
// true time, lagna, BS date, sunrise and iṣṭakāla; clock times that never happened and offsets that do not fit are refused.
const fs=require('fs'),path=require('path'),H=require('../lib/harness.cjs')
const cases=JSON.parse(fs.readFileSync(path.join(__dirname,'nepal-1986.json'),'utf8')), secs=t=>t.split(':').reduce((a,x)=>a*60+ +x,0)
;(async()=>{ const s=await H.serve(process.argv[2]||H.APP_DIR),b=await H.launch(),{page:p,errors}=await H.openApp(b,s.url,'en'); const bad=[]; let made=0,refused=0
 await p.evaluate(()=>{const o=URL.createObjectURL.bind(URL);URL.createObjectURL=x=>{x.text().then(t=>{window.__saved=t});return o(x)}})
 for(const c of cases){ const f={calendar:'ad',mode:'auto',riseMode:c.rise,ayan:'lahiri',node:'mean',date:c.date,place:'Kathmandu',lat:'27.7172',lon:'85.3240',zone:'Asia/Kathmandu',offset:c.offset}
  if(c.mode==='ishta') Object.assign(f,{timeMode:'ishta',ishta:c.input}); else Object.assign(f,{timeMode:'clock',time:c.input}); if(c.rise==='local') Object.assign(f,{rise:'07:00:00',priorRise:'06:45:00'})
  await H.fillForm(p,f); await H.generate(p); const err=await p.textContent('#error'), shown=await p.evaluate(()=>!document.getElementById('results').hidden), id=[c.date,c.input,c.mode,c.offset].join(' ')
  if(c.reject){ if(!err||shown) bad.push([id,'should be refused']); else refused++; continue }
  if(err){ bad.push([id,err]); continue }
  await p.evaluate(()=>{window.__saved='';document.getElementById('save').click()}); await p.waitForFunction(()=>window.__saved); const j=JSON.parse(await p.evaluate(()=>window.__saved))
  const d=[['true time',j.astronomy.utc,c.utc],['clock time',j.inputs.time,c.time],['BS date',j.dates.bs,c.bs],['sunrise',j.sunrise.local,secs(c.sunrise)]].filter(x=>x[1]!==x[2])
  if(Math.abs(j.sunrise.elapsed-c.elapsed)>1) d.push(['iṣṭakāla',j.sunrise.elapsed,c.elapsed]); const l=Math.abs(j.positionsMas[0]/36e5-c.lagna)*3600; if(l>.01) d.push(['lagna, arcseconds',l,0])
  if(d.length) bad.push([id,JSON.stringify(d)]); else made++ }
 for(const x of bad.slice(0,8)) console.log('FAIL',x.join(' · ')); if(errors.length) console.log(errors)
 console.log((bad.length||errors.length?'FAIL: ':'PASS: ')+`${made} charts right, ${refused} refused as they should be, ${bad.length} wrong, of ${cases.length}`); await b.close(); process.exit(bad.length||errors.length?1:0) })()
