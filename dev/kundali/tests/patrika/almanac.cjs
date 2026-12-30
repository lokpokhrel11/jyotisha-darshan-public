// SPDX-License-Identifier: AGPL-3.0-or-later
// The values p23 adds (sunset, dinamāna, rātrimāna, added and true months): 70 births saved from the app, then worked out
// again by almanac.py. Usage: node almanac.cjs && needs python3 with pyswisseph.
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),{execFileSync}=require('node:child_process'),L=require('./lib.cjs'),H=require('../lib/harness.cjs')
const PLACES=[['Kathmandu','27.7172','85.324','Asia/Kathmandu'],['Surrey BC','49.1913','-122.849','America/Vancouver'],['Chennai','13.0827','80.2707','Asia/Kolkata'],['Sydney','-33.8688','151.2093','Australia/Sydney'],['London','51.5074','-0.1278','Europe/London'],['Tromso','69.6492','18.9553','Europe/Oslo']]
;(async()=>{const srv=await H.serve(H.APP_DIR),b=await H.launch(),{page:p}=await H.openApp(b,srv.url,'en'),out=[]
 let k=7;const rnd=n=>(k=(k*1103515245+12345)&0x7fffffff)%n,two=n=>String(n).padStart(2,'0'),list=[]
 for(let i=0;i<46;i++)list.push([`${1955+rnd(70)}-${two(1+rnd(12))}-${two(1+rnd(28))}`,`${two(rnd(24))}:${two(rnd(60))}:00`,PLACES[i%6]])
 // Around added months: 2001 Āśvina, 2004 Śrāvaṇa, 2007 Jyeṣṭha, 2010 Vaiśākha, 2012 Bhādra, 2015 Āṣāḍha, 2018 Jyeṣṭha, 2020 Āśvina, 2023 Śrāvaṇa; and the omitted month of 1983
 for(const d of ['2001-09-10','2001-09-25','2001-10-10','2001-10-20','2004-07-10','2004-07-25','2004-08-20','2007-05-10','2007-06-20','2010-04-08','2010-04-20','2012-09-20','2015-06-10','2015-07-20','2018-05-10','2018-06-20','2020-09-10','2020-10-20','2023-07-10','2023-08-20','1983-01-20','1982-10-10','1983-02-20','1963-10-25'])list.push([d,'12:00:00',PLACES[0]])
 for(const [date,time,[place,lat,lon,zone]] of list){await H.fillForm(p,{calendar:'ad',date,time,name:'',place,lat,lon,zone,advanced:true});await H.generate(p)
  const e=(await p.textContent('#error')).trim();if(e){console.log('left out',date,time,place,e);continue}
  const [d]=await Promise.all([p.waitForEvent('download'),p.evaluate(()=>document.getElementById('save').click())]);const c=JSON.parse(fs.readFileSync(await d.path(),'utf8'));out.push({date,time,place,lat:+lat,lon:+lon,utc:c.astronomy.utc,jd:c.astronomy.jd,sunrise:c.sunrise,lunar:c.astronomy.lunar})}
 const f=path.join(os.tmpdir(),'patrika-almanac.json');fs.writeFileSync(f,JSON.stringify(out));await b.close();srv.close()
 console.log(execFileSync('python3',[path.join(__dirname,'almanac.py'),f],{encoding:'utf8'}))
})().catch(e=>{console.error(e.stdout||e);process.exit(1)})
