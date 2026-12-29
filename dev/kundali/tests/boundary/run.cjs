// SPDX-License-Identifier: AGPL-3.0-or-later
// Runs the boundary births through the app and keeps, for each, what is shown on the page and what the saved file holds.
const fs=require('fs'),path=require('path'),H=require('../lib/harness.cjs')
const cases=JSON.parse(fs.readFileSync(process.argv[2],'utf8')), out={}
;(async()=>{const s=await H.serve(H.APP_DIR),b=await H.launch(); const {page:p,errors}=await H.openApp(b,s.url,'en')
 await p.evaluate(()=>{const o=URL.createObjectURL.bind(URL);window.__saved='';URL.createObjectURL=x=>{x.text().then(t=>{window.__saved=t});return o(x)}})
 for(const c of cases){ await H.fillForm(p,{calendar:'ad',mode:'auto',riseMode:'auto',date:c.date,time:c.time,place:c.place,lat:String(c.lat),lon:String(c.lon),zone:c.zone,ayan:c.ayan,node:c.node}); await H.generate(p)
  const r=await H.extract(p); let saved=null; if(!r.error){await p.evaluate(()=>{window.__saved='';document.getElementById('save').click()});await p.waitForFunction(()=>window.__saved);saved=JSON.parse(await p.evaluate(()=>window.__saved))}
  out[c.id]={case:c,error:r.error,metrics:Object.fromEntries(r.metrics),houses:r.houses,planets:r.planets,dasha0:r.dasha?.[0],audit:r.audit,positions:saved?.positionsMas,astronomy:saved?.astronomy&&{offset:saved.astronomy.offset,lunar:saved.astronomy.lunar},sunrise:saved?.sunrise,timing:saved?.nakshatraTiming}}
 fs.writeFileSync(process.argv[3],JSON.stringify(out)); console.log(Object.keys(out).length,'charts, page errors',errors.length); await b.close(); process.exit()})()
