// SPDX-License-Identifier: AGPL-3.0-or-later
// The 447 births of the independent audit (28 December 2026), checked exactly: no tolerance on any date, year or length.
// Usage: births.cjs [app dir] [report.json]
const fs=require('fs'),path=require('path'),H=require('../lib/harness.cjs')
const cases=JSON.parse(fs.readFileSync(path.join(__dirname,'births-447.json'),'utf8'))
const SIGNS='Aries Taurus Gemini Cancer Leo Virgo Libra Scorpio Sagittarius Capricorn Aquarius Pisces'.split(' ')
const MONTHS='Caitra Vaiśākha Jyeṣṭha Āṣāḍha Śrāvaṇa Bhādrapada Āśvina Kārttika Mārgaśīrṣa Pauṣa Māgha Phālguna'.split(' ')
;(async()=>{ const s=await H.serve(process.argv[2]||H.APP_DIR),b=await H.launch(),{page:p,errors}=await H.openApp(b,s.url,'en'); const bad=[],count={}
 const same=(c,k,got,want)=>{ count[k]??=[0,0]; count[k][0]++; if(String(got)!==String(want)){count[k][1]++;bad.push({birth:c.date+' '+c.time,check:k,app:String(got),expected:String(want)})} }
 for(const c of cases){ await H.fillForm(p,{calendar:'ad',mode:'auto',riseMode:'auto',ayan:'lahiri',node:'mean',date:c.date,time:c.time,place:'Kathmandu',lat:'27.7172',lon:'85.324',zone:'Asia/Kathmandu'}); await H.generate(p)
  const r=await H.extract(p); if(r.error){same(c,'chart',r.error,'made');continue}
  const m=Object.fromEntries(r.metrics), nak=/ · (\d) · /.exec(m['Nakṣatra and pāda']), lunar=/^(.+) · Śaka (\d+) · VS (\d+)$/.exec(m['Lunar month · amānta'])
  same(c,'pāda',nak?.[1],c.pada); same(c,'tithi',m['Tithi at birth'],c.tithi); same(c,'yoga',m.Yoga,c.yoga); same(c,'karaṇa',m['Karaṇa'],c.karana)
  same(c,'navāṃśa lagna',m['Navāṃśa lagna'],SIGNS[c.d9lagna]); same(c,'weekday from sunrise',m['Weekday (from sunrise)']||('no sunrise: '+m['Weekday (from midnight)']),c.weekday)
  same(c,'lunar month',lunar?.[1].replace(/^adhika /i,''),MONTHS[c.month-1]); same(c,'Śaka year',lunar?.[2],c.saka); same(c,'Vikram year',lunar?.[3],c.vs)
  same(c,'daśā balance',r.dasha[0][1],`${c.balance[0]} y ${c.balance[1]} m ${c.balance[2]} d`)
  c.ends.forEach(([lord,date],i)=>{ same(c,'daśā lord',r.dasha[i][0].split(' · ')[0],lord); same(c,'daśā end date',/AD (\d{4}-\d\d-\d\d)/.exec(r.dasha[i][2])?.[1],date) }) }
 for(const [k,[n,f]] of Object.entries(count)) console.log((f?'FAIL ':'ok   ')+k.padEnd(24)+(n-f)+' of '+n)
 for(const x of bad.slice(0,12)) console.log('     ',JSON.stringify(x)); if(errors.length) console.log('page errors',errors)
 if(process.argv[3]) fs.writeFileSync(process.argv[3],JSON.stringify({count,bad},null,1))
 console.log(bad.length||errors.length?'FAIL '+bad.length+' differences':'PASS: 447 births, no difference'); await b.close(); process.exit(bad.length||errors.length?1:0) })()
