// SPDX-License-Identifier: AGPL-3.0-or-later
// Clock changes, historical offsets, calendar conversion, bad dates, and the three chart layouts read back from what is drawn.
const H=require('../lib/harness.cjs'); const res=[]; const check=(n,ok,d='')=>{res.push(!!ok);console.log((ok?'PASS ':'FAIL ')+n+(ok?'':'  '+String(d).slice(0,400)))}
const P={ktm:{place:'Kathmandu',lat:'27.7172',lon:'85.324',zone:'Asia/Kathmandu'},ny:{place:'New York',lat:'40.7128',lon:'-74.006',zone:'America/New_York'},cal:{place:'Kolkata',lat:'22.5726',lon:'88.3639',zone:'Asia/Kolkata'},del:{place:'Delhi',lat:'28.6139',lon:'77.209',zone:'Asia/Kolkata'}}
;(async()=>{const s=await H.serve(H.APP_DIR),b=await H.launch(); const {page:p,errors}=await H.openApp(b,s.url,'en')
 const run=async f=>{await H.fillForm(p,{calendar:'ad',mode:'auto',riseMode:'auto',...f});await H.generate(p);return H.extract(p)}
 const utc=r=>(/UTC (\S+Z) · \S+ \((\S+)\)/.exec(r.audit.join(' '))||[]).slice(1).join(' ').replace('−','-')
 const good=async(n,f,want)=>{const r=await run(f);check(n+' → '+want,!r.error&&utc(r)===want,r.error||utc(r));return r}
 const bad=async(n,f,re=/./)=>{const r=await run(f);check(n+' → refused, no chart shown ('+r.error.slice(0,70)+')',r.error&&re.test(r.error)&&!r.resultsShown,r.error+' shown '+r.resultsShown)}
 await good('Kathmandu 1985-12-31 23:59',{...P.ktm,date:'1985-12-31',time:'23:59:00'},'1985-12-31T18:29:00Z +05:30')
 await bad('Kathmandu 1986-01-01 00:05, never on the clock',{...P.ktm,date:'1986-01-01',time:'00:05:00'},/never happened/)
 await good('Kathmandu 1986-01-01 00:15',{...P.ktm,date:'1986-01-01',time:'00:15:00'},'1985-12-31T18:30:00Z +05:45')
 await bad('New York 2024-03-10 02:30, never on the clock',{...P.ny,date:'2024-03-10',time:'02:30:00'},/never happened/)
 await bad('New York 2024-11-03 01:30, happened twice',{...P.ny,date:'2024-11-03',time:'01:30:00'},/twice.*−04:00.*−05:00/)
 check('repeated time: the UTC offset field is opened for the person',await p.evaluate(()=>document.getElementById('advanced').open))
 await good('New York 2024-11-03 01:30 with −04:00',{...P.ny,date:'2024-11-03',time:'01:30:00',offset:'-04:00'},'2024-11-03T05:30:00Z -04:00')
 await good('New York 2024-11-03 01:30 with −05:00',{...P.ny,date:'2024-11-03',time:'01:30:00',offset:'-05:00'},'2024-11-03T06:30:00Z -05:00')
 await bad('New York 2024-11-03 01:30 with +05:30, impossible there',{...P.ny,date:'2024-11-03',time:'01:30:00',offset:'+05:30'})
 await good('Kolkata 1943-06-15 06:30, war time +06:30',{...P.cal,date:'1943-06-15',time:'06:30:00'},'1943-06-15T00:00:00Z +06:30')
 await good('Delhi 1942-07-01 06:30, between the two war-time periods',{...P.del,date:'1942-07-01',time:'06:30:00'},'1942-07-01T01:00:00Z +05:30')
 await good('Delhi 1945-10-16 06:30, after war time',{...P.del,date:'1945-10-16',time:'06:30:00'},'1945-10-16T01:00:00Z +05:30')
 const w=await run({...P.del,date:'1943-06-15',time:'06:30:00'}); check('war-time births carry a caution about old Indian clocks',/Caution/.test(w.audit.join(' ')))
 // days whose midnight is missing or comes twice still have a sunrise
 for(const [f,rise,wd] of [[{...P.ktm,date:'1986-01-01',time:'10:00:00'},'06:58:39','Wednesday'],[{...P.ktm,date:'1986-01-02',time:'04:00:00'},'06:58:55','Wednesday'],[{place:'Havana',lat:'23.13',lon:'-82.38',zone:'America/Havana',date:'2018-11-04',time:'10:00:00'},'06:40:10','Sunday']]){const m=Object.fromEntries((await run(f)).metrics);check(`${f.place} ${f.date} ${f.time}: sunrise ${rise}, iṣṭakāla and weekday from sunrise`,m['Local sunrise']===rise&&m['Iṣṭakāla']&&m['Weekday (from sunrise)']===wd,JSON.stringify(m))}
 // iṣṭakāla across Nepal's change of 1 January 1986: 18 h after a 06:58 sunrise the clock shows 01:13, not 00:58
 {const r=await run({...P.ktm,date:'1985-12-31',timeMode:'ishta',ishta:'45:0:0'});check('iṣṭakāla 45 ghaṭī from 1985-12-31 Kathmandu → 1986-01-01, clock moved by 15 min',/AD 1986-01-01/.test(r.record)&&/0[01]:\d\d:\d\d/.test(r.record)&&/45 ghaṭī 0 pala/.test(Object.fromEntries(r.metrics)['Iṣṭakāla']),r.error+r.record+JSON.stringify(r.metrics))}
 // noon and midnight
 const n0=await good('00:00 is the start of the day',{...P.ktm,date:'2001-02-17',time:'00:00:00'},'2001-02-16T18:15:00Z +05:45'), n12=await good('12:00 is noon',{...P.ktm,date:'2001-02-17',time:'12:00:00'},'2001-02-17T06:15:00Z +05:45')
 // calendars
 const bs=async(d,want)=>{const r=await run({...P.ktm,calendar:'bs',bsDate:d,time:'10:00:00'});check(`BS ${d} = AD ${want}`,r.record.includes('AD '+want),r.error||r.record); const q=await run({...P.ktm,date:want,time:'10:00:00'}); const c=await p.evaluate(()=>document.getElementById('datePreview').textContent); check(`AD ${want} = BS ${d}`,c.includes('BS '+d),c)}
 await bs('2080-12-30','2024-04-12'); await bs('2081-01-01','2024-04-13'); await bs('2081-12-31','2025-04-13'); await bs('2082-01-01','2025-04-14'); await bs('2081-02-32','2024-06-14'); await bs('2081-03-01','2024-06-15'); await bs('2082-03-01','2025-06-15'); await bs('2045-08-15','1988-11-30'); await bs('2000-01-01','1943-04-14')
 for(const d of ['2081-13-01','2081-00-10','2081-01-32','2081-02-33','1999-12-30','2091-01-01','abc']) await bad('BS '+d,{...P.ktm,calendar:'bs',bsDate:d,time:'10:00:00'})
 for(const [d,t] of [['','10:00:00'],['1991-01-01','']]) { const r=await run({...P.ktm,date:d,time:t}); const v=await p.evaluate(()=>document.getElementById('results').hidden); check(`missing ${d?'time':'date'} → no chart`,v) }
 // layouts: read the words and places actually drawn on the canvas, and the PDF's own drawing
 await p.evaluate(()=>{const o=CanvasRenderingContext2D.prototype.fillText;window.__t={};CanvasRenderingContext2D.prototype.fillText=function(t,x,y,...r){(window.__t[this.canvas.id]||=[]).push([String(t),x,y]);return o.call(this,t,x,y,...r)};const c=CanvasRenderingContext2D.prototype.fillRect;CanvasRenderingContext2D.prototype.fillRect=function(x,y,w,h){if(w===720)window.__t[this.canvas.id]=[];return c.call(this,x,y,w,h)}})
 const SIGNS='Aries Taurus Gemini Cancer Leo Virgo Libra Scorpio Sagittarius Capricorn Aquarius Pisces'.split(' '), SHORT={Sun:'Su',Moon:'Mo',Mars:'Ma',Mercury:'Me',Jupiter:'Ju',Venus:'Ve',Saturn:'Sa','Rāhu':'Ra',Ketu:'Ke'}
 const north=[[360,205],[185,81],[81,180],[190,360],[81,540],[185,631],[360,514],[535,631],[639,540],[530,360],[639,180],[535,81]]
 const south=[[1,0],[2,0],[3,0],[3,1],[3,2],[3,3],[2,3],[1,3],[0,3],[0,2],[0,1],[0,0]].map(([c,r])=>[99+c*174,99+r*174]), east=[[360,128],[167,89],[89,167],[128,360],[89,553],[167,631],[360,592],[553,631],[631,553],[592,360],[631,167],[553,89]]
 let seen=0, wrong=[]
 for(const [i,f] of [['a',{...P.ktm,date:'1962-02-04',time:'06:10:00'}],['b',{...P.ny,date:'1999-08-11',time:'23:40:00'}],['c',{...P.del,date:'2020-01-15',time:'13:05:00'}],['d',{...P.ktm,date:'1975-06-30',time:'18:45:00'}],['e',{...P.del,date:'1988-12-01',time:'03:20:00'}]]){
  const r=await run(f), lag=SIGNS.indexOf(r.metrics[0][1].split(' ')[0]), d9=SIGNS.indexOf(Object.fromEntries(r.metrics)['Navāṃśa lagna'])
  for(const style of ['north','south','east']){ await p.evaluate(v=>{const s=document.getElementById('chartStyle');s.value=v;s.dispatchEvent(new Event('change'))},style); await p.waitForTimeout(60)
   const t=await p.evaluate(()=>window.__t)
   for(const [id,l,col] of [['chart',lag,2],['navamsa',d9,4]]) for(const row of r.planets){ const pl=row[0].split(' ·')[0], sign=SIGNS.indexOf(row[col]), hit=t[id].find(x=>x[0]===SHORT[pl]||x[0].startsWith(SHORT[pl]))
     const spots=style==='north'?north:style==='south'?south:east; let best=0,dist=1e9; spots.forEach(([x,y],k)=>{const d=hit?Math.hypot(hit[1]-x,hit[2]-y):1e9;if(d<dist){dist=d;best=k}}); const got=style==='north'?(l+best)%12:best; seen++; if(got!==sign) wrong.push([i,style,id,pl,SIGNS[got],SIGNS[sign],hit]) } }
  // PDF sheet 4 (D1) and 5 (D9): sign number beside each planet
  await p.evaluate(()=>[...document.querySelectorAll('[data-open-patrika]')].pop().click()); await p.waitForSelector('dialog[open] .pj-chart')
  const pdf=await p.evaluate(()=>{const C=[[50,28],[25,11],[11,25],[26,50],[11,75],[25,89],[50,72],[75,89],[89,75],[74,50],[89,25],[75,11]];return [...document.querySelectorAll('dialog[open] .pj-page')].slice(4,6).map(pg=>{const svg=pg.querySelector('.pj-chart svg'),o={};const near=t=>{const x=+t.getAttribute('x'),y=+t.getAttribute('y');let b=0,d=1e9;C.forEach((c,i)=>{const q=Math.hypot(x-c[0],y-c[1]);if(q<d){d=q;b=i}});return b};const num={},pl={};for(const t of svg.querySelectorAll('text')){const h=near(t);if(/^\d+$/.test(t.textContent))num[h]=+t.textContent;else for(const w of t.textContent.split(/\s+/))pl[w.replace(/\.$/,'')]=h}return Object.fromEntries(Object.entries(pl).map(([k,h])=>[k,num[h]-1]))})})
  await p.evaluate(()=>document.querySelector('dialog[open]').close())
  r.planets.forEach(row=>{const pl=SHORT[row[0].split(' ·')[0]];[[0,2],[1,4]].forEach(([k,col])=>{seen++;if(pdf[k][pl]!==SIGNS.indexOf(row[col]))wrong.push([i,'pdf',k,pl,pdf[k][pl],row[col]])})}) }
 check(`every planet drawn in the right sign: D1 and D9, North, South, East and PDF (${seen} placements)`,!wrong.length,JSON.stringify(wrong.slice(0,6)))
 check('no script errors',!errors.length,errors.join('|'))
 const f=res.filter(x=>!x).length; console.log(f?`FAIL: ${f} of ${res.length}`:`PASS: ${res.length} of ${res.length}`); await b.close(); process.exit(f?1:0)
})().catch(e=>{console.error(e);process.exit(2)})
