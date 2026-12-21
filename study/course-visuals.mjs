import {chart} from '../practical/chart.js';
const ne=n=>String(n).replace(/\d/g,d=>'०१२३४५६७८९'[d]);
const slot=n=>document.querySelector('#week-'+n+' .visual-aid');

const compass=['वायव्य','उत्तर','ईशान','पश्चिम','बीच','पूर्व','नैऋत्य','दक्षिण','आग्नेय'];
function drawPlan(turned){
 const root=slot(13);
 const order=turned?[...compass].reverse():compass;
 root.innerHTML=`<div class="floor-plan">${order.map(d=>`<div>${d==='ईशान'?'पढाइ':d==='आग्नेय'?'भान्सा':d==='उत्तर'?'उत्तर':d==='बीच'?'घर':'·'}</div>`).join('')}</div><button type="button">नक्सा १८०° घुमाउनुहोस्</button>`;
 root.querySelector('button').onclick=()=>drawPlan(!turned);
}
drawPlan(false);
const lines={
  1:['सूर्य ३५०°','०° / ३६०°','चन्द्र १५°'],
  4:['सूर्योदय ५:१७','समय मिलान','जन्म १४:१५'],
  5:['कृत्तिका ८/१२','जन्म २२/५२','भोलि ४/१०'],
  6:['पूरा ३३५८ पला','बितेको ८८० पला','बाँकी कति?']
};
for(const [n,labels] of Object.entries(lines))
 slot(n).innerHTML=`<ol class="sequence">${labels.map(x=>`<li>${x}</li>`).join('')}</ol>`;
window.practiceData.then(({cases,P,S})=>{
 window.coursePath.forEach(({chart:id},i)=>{
   if(!id)return;
   const c=cases.find(x=>x.id===id);
   slot(i+1).innerHTML=`${chart(c,c.sign,'अभ्यास चिना · '+id)}
    <details><summary>चित्रको लिखित विवरण</summary>
    ${P.map((p,k)=>`<div>${p} · ${S[c.sign[k]]} · भाव ${ne(c.house[k])}</div>`).join('')}</details>`;
 });
}).catch(()=>{
 for(const el of document.querySelectorAll('.visual-aid:empty'))el.textContent='चिना खुल्न सकेन। इन्टरनेट जाँचेर पृष्ठ फेरि खोल्नुहोस्।';
});
