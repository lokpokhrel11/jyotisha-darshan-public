// Run from repository root. Reads only the checked-in bank declarations.
import {readFileSync,writeFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import assert from 'node:assert/strict'
const read=p=>readFileSync(p,'utf8')
const bank=runInNewContext(read('study/bhava-exam.js').split('const sourceLabel=')[0]+'return bank;})()', {document:{getElementById:()=>({})}})
const weeks=runInNewContext(read('study/weeks.js').split('const curriculum=')[0]+'weeks')
assert.equal(bank.length,2366)
assert.equal(weeks.length,15)
const refs=['P003.006','P018.013','P035.004–005','P038.007','P069.001–003','P081.001–003','P089.006–010','P101.004','P107.023','P117.013','P123.006','P132.026','P144.026','P149.005–010','P167.005']
const rows=weeks.map(([title,pages,href,label,q,a],i)=>['W'+(i+1),title,refs[i],q,a,'study/#week-'+(i+1),'सम्पादकीय प्रश्न · सन्दर्भ मिलान'])
const labs=runInNewContext(read('study/labs.js').split('const labKey=')[0]+'labs')
assert.equal(labs.length,15)
labs.forEach(([ref,source,goal,q,options,key,why],i)=>{
 assert.equal(new Set(options).size,3)
 assert.ok(options[key])
 rows.push(['L'+(i+1),weeks[i][0],ref,q,options[key]+' · '+why,'study/#week-'+(i+1),source+' · सम्पादकीय अभ्यास'])
})
const refsById=JSON.parse(read('study/provenance.js').split('window.studyRefs=')[1].trim().slice(0,-1))
for(const x of bank){
 const full=x.type==='aspect'
 rows.push([x.id,x.cat,full?'P035.032–033':refsById[x.id]?.[0]||'',x.q,x.a,'study/#bhava-exam',full?'पूर्ण दृष्टि गणना':x.type==='fraction'?'पूरक परम्परा · पुष्टि बाँकी':refsById[x.id]?.[1]||'प्रति प्रश्न स्रोत मिलान बाँकी'])
}
const quote=x=>'"'+String(x).replaceAll('"','""')+'"'
writeFileSync('dev/study/trace.csv','\ufeff'+[['ID','Module','Source block','Question','Answer','Route','Status'],...rows].map(r=>r.map(quote).join(',')).join('\n'))
