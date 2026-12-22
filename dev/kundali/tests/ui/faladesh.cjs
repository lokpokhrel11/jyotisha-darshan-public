const H=require('../lib/harness.cjs')
const assert=require('node:assert/strict')
const lib=require('../../../../practical/cases.json')
;(async()=>{
 const {chartData,reading,activePeriod,remedies,transit}=await import('../../../../kundali/assets/v2/faladesh.mjs')
 const {model}=await import('../../../../practical/model.mjs')
 for(const c of [model,...lib.cases]){
  const x=chartData(c.sign,c.nav)
  assert.deepEqual(x.house,c.house)
  assert.deepEqual(x.outgoing,c.outgoing)
  const r=reading(x,lib.P,lib.S)
  assert.equal(r.houses.length,12)
  assert(!/undefined|NaN/.test(JSON.stringify(r)))
  assert.equal(r.routes.length,3)
  assert.equal(r.overview.length,3)
  for(const row of r.houses){
   assert(row.reason && row.basis && row.interpretation && row.ref.includes('§'))
   assert(!row.meaning.includes('?'))
   assert(!('ask' in row))
   if(c.sign[0]===2&&row.h===2)assert.match(row.dashaLinks[2],/धनेश/)
  }
 }
 const m=reading(model,lib.P,lib.S)
 assert.deepEqual(m.routes.map(t=>[t.h,t.k,t.r]),[[10,5,7],[8,7,5],[8,7,5]])
 assert.deepEqual(m.weak,[4])
 assert.match(m.gain,/धनेश चन्द्र/)
 assert.match(m.houses[1].meaning,/पहल/)
 assert.match(m.houses[1].reason,/तृतीयेश सूर्य/)
 assert.match(m.houses[1].basis,/व्ययेश शुक्र/)
 assert.match(m.houses[6].reason,/मङ्गलको सातौँ दृष्टि/)
 assert.match(m.houses[9].context.join(' '),/छुट्टाछुट्टै प्रमाण/)
 assert.match(m.houses[9].dashaLinks[7],/पूर्ण दृष्टि/)
 // Gemini ascendant, second lord Moon in Taurus (exalted but in house twelve).
 const shifted=[...model.sign]
 shifted[2]=1
 const mixed=reading(chartData(shifted,model.nav),lib.P,lib.S).houses[1]
 assert.match(mixed.meaning,/विदेश/)
 assert.match(mixed.meaning,/कठिनाइ/)
 assert.match(mixed.context.join(' '),/उच्च वा स्वगृही/)
 assert.doesNotMatch(mixed.reason,/तृतीयेश सूर्य/)
 assert(m.yoga.some(s=>s.includes('नीचभङ्ग')))
 assert(m.career.includes('बृहस्पतिले शनिलाई'))
 assert.deepEqual(remedies(model,{major:9,minor:8}).map(o=>o.p),[9,8,4])
 const yr=365.25*864e5
 assert.equal(activePeriod(0,0,0,-1),null)
 assert.equal(activePeriod(0,0,0,0).major,9)
 assert.equal(activePeriod(0,0,0,7*yr).major,6)
 assert.equal(activePeriod(0,.99,0,0).minor,4)
 assert.equal(activePeriod(0,0,0,7*yr*7/120).minor,6)
 assert.deepEqual(transit(model,{SE_SIDM_LAHIRI:1,swe_set_sid_mode(){},swe_calc_ut:()=>[359]},'lahiri',0)[1],{sign:11,distance:12})
 console.log('Passed 121 charts, career paths, node remedies and period boundaries')
 const srv=await H.serve(),b=await H.launch()
 try{
  const {page,errors,ctx}=await H.openApp(b,srv.url,'ne')
  page.setDefaultTimeout(8000)
  await H.fillForm(page,{calendar:'ad',date:'1988-02-14',time:'07:40:00',place:'Ghorahi'});await H.generate(page)
  await page.waitForSelector('#faladesh summary')
  await ctx.setOffline(true)
  await page.click('#faladesh summary')
  assert.equal(await page.locator('.fp-overview strong').count(),3)
  assert(await page.locator('.fp-period:not(:empty)').count()>0)
  await page.locator('.fp-picker button').nth(1).click()
  assert.equal(await page.locator('.fp-house:visible .fp-reason:visible').count(),2)
  assert(await page.locator('.fp-house:visible small').isVisible())
  await page.click('.fp-controls button:first-child')
  for(const width of [1280,360,320]){
   await page.setViewportSize({width,height:830})
   for(let i=0;i<12;i++){
    await page.locator('.fp-picker button').nth(i).click()
    assert.equal(await page.locator('.fp-house:visible').count(),1)
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
   }
  }
  await page.locator('.fp>details summary').nth(2).click()
  await page.waitForFunction(()=>document.querySelector('.fp').textContent.includes('जन्मको चन्द्रबाट'))
  assert.deepEqual(errors,[])
  await page.evaluate(()=>{window.print=()=>{window.snapshot=document.querySelector('#faladesh-print')?.cloneNode(true)}})
  await page.click('.fp-controls button:last-child')
  assert.equal(await page.evaluate(()=>window.snapshot.querySelectorAll('.fp-house:not([hidden])').length),12)
  if(process.env.FP_SAMPLE){
   await page.setViewportSize({width:1200,height:960})
   await page.locator('#faladesh').screenshot({path:'/tmp/fp12.png'})
   await page.evaluate(()=>document.body.append(window.snapshot))
   await page.pdf({path:process.env.FP_SAMPLE,format:'A4',margin:{top:'12mm',bottom:'12mm',left:'15mm',right:'15mm'}})
  }
  if(!process.env.FP_SAMPLE){
   await page.setViewportSize({width:1280,height:900})
   await page.evaluate(()=>document.getElementById('sample').click())
   await page.waitForFunction(()=>!document.getElementById('faladesh').open&&!document.getElementById('results').hidden)
   await page.click('#faladesh summary')
   assert((await page.locator('.fp [aria-live]').textContent()).includes('स्वचालित गणना'))
   assert.deepEqual(errors,[])
  }
  console.log('Offline reading, narrow layouts and printable copy passed')
 }finally{await b.close();srv.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
