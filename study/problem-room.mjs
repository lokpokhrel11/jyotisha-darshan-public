import {lessons,tasks} from './problems.mjs';
import {chart} from '../practical/chart.js';

const room=document.querySelector('#problems');
const ne=x=>String(x).replace(/\d/g,d=>'०१२३४५६७८९'[d]);
const link=l=>`<a href="#problem-${l.id}">${l.title}</a>`;
const storage='jd-problems-v1';
function read(){
  try {return JSON.parse(localStorage.getItem(storage))||{}} catch {return {}}
}
function save(key,value){
  try {localStorage.setItem(storage,JSON.stringify({...read(),[key]:value}))}
  catch {room.querySelector('[role=alert]').textContent='यस उपकरणमा उत्तर सुरक्षित भएन।'}
}
room.innerHTML=`<h2>प्रश्नबाट चिना पढौँ</h2>
<p>पहिले प्रश्न बुझ्नुहोस्। त्यसपछि भाव, भावेश, कारक र दृष्टि छुट्याएर आफ्नो तर्क लेख्नुहोस्। यहाँका चिना काल्पनिक हुन्।</p>
<label>विषय छान्नुहोस् <select>${lessons.map(l=>`<option value="problem-${l.id}">${l.title}</option>`).join('')}</select></label>
<p role="alert"></p><article></article>`;
const select=room.querySelector('select');
select.onchange=()=>{location.hash=select.value};
for(const l of lessons){
  const anchor=document.createElement('span');
  anchor.id='problem-'+l.id;
  anchor.hidden=true;
  anchor.dataset.reading=[l.title,l.refs,l.ask,...l.read].join(' ');
  room.prepend(anchor);
}
function related(root,items){
  const panel=document.createElement('details');
  panel.className='related-problems';
  panel.innerHTML=`<summary>प्रश्नबाट चिना पढौँ · ${ne(items.length)} पाठ</summary>${items.map(link).join('')}`;
  (root.querySelector('.course-sources')||root.querySelector('summary')).after(panel);
}
for(let i=1;i<=12;i++){
  const items=lessons.filter(l=>l.houses.includes(i));
  if(items.length) related(document.getElementById('bhava-study-'+i),items);
}
for(const [n,items] of [[7,lessons.filter(l=>l.id==="study"||l.id==="contact")],[10,lessons.slice(-2)],[11,lessons.slice(0,11)]])
  related(document.getElementById('week-'+n),items);

function quiz(node,id,task){
  const [prompt,answer,b,c,why]=task;
  const choices=[answer,b,c];
  for(let i=2;i>0;i--){
    const j=Math.floor(Math.random()*(i+1));
    [choices[i],choices[j]]=[choices[j],choices[i]];
  }
  const box=document.createElement('fieldset');
  box.innerHTML=`<legend>${prompt}</legend><div></div><p role="status"></p>`;
  const feedback=box.querySelector('p');
  const old=read()[id];
  if(old) feedback.textContent=old.ok?'अघिल्लो प्रयास सही थियो।':'फेरि प्रयास गर्नुहोस्।';
  for(const choice of choices){
    const button=document.createElement('button');
    button.textContent=choice;
    button.onclick=()=>{
      const ok=choice===answer;
      save(id,{ok,attempts:(read()[id]?.attempts||0)+1});
      JD.result(id,ok,prompt);
      box.querySelectorAll('button').forEach(el=>{el.disabled=true});
      feedback.textContent=(ok?'सही। ':'फेरि विचार गर्नुहोस्। सही उत्तर — '+answer+' । ')+why;
      const retry=document.createElement('button');
      retry.textContent='फेरि अभ्यास';
      retry.onclick=()=>{box.remove();quiz(node,id,task);node.lastChild.querySelector('button').focus()};
      box.append(retry);
    };
    box.querySelector('div').append(button);
  }
  node.append(box);
}
function figure(c,P,S,houses){
  const sign=h=>(c.sign[0]+h-1)%12;
  const lord=h=>JD.data.rashi[sign(h)][2];
  const planets=P.slice(1).map((_,i)=>i+1);
  const names=indices=>indices.map(i=>P[i]).join('、 ')||'—';
  const rows=[...new Set([1,...houses])].map(h=>{
    const r=JD.data.rashi[sign(h)];
    const owner=P.indexOf(lord(h));
    return `<div><b>${ne(h)} · ${r[1]} · ${r[3]}</b>
      <div>स्वामी ${lord(h)} → भाव ${ne(c.house[owner])}</div>
      <div>स्थिति · ${names(planets.filter(i=>c.house[i]===h))}</div>
      <div>पूर्ण दृष्टि · ${names(planets.filter(i=>c.outgoing[i].includes(h)))}</div></div>`;
  });
  const nak=JD.data.nakshatra[Math.floor(c.a[2]/48000000)];
  return `<section>${chart(c,c.sign,'राशिचक्र · '+c.id)}
    <p>चन्द्र · ${S[c.sign[2]]} · ${c.nak} · चरण ${ne(c.pada)}</p>
    <details><summary>ग्रह र भावको विवरण</summary>
    ${P.map((p,i)=>`<div>${p} · ${S[c.sign[i]]} · भाव ${ne(c.house[i])}</div>`).join('')}</details>
    <details><summary>सङ्केत हेर्नुहोस्</summary>
    <p>नक्षत्र स्वामी · ${nak[2]} · नाडी · ${nak[5]}</p>
    <div class="evidence">${rows.join('')}</div>
    <small>राहु–केतुको पूर्ण दृष्टि गणनामा समावेश छैन। गुरुजीबाट पुष्टि बाँकी छ।</small></details>
    <a href="../practical/#${c.id}">मूल चिना ${c.id} ↗</a></section>`;
}
function render(route){
  const target=route==='problems'?read().last:route;
  const l=lessons.find(x=>'problem-'+x.id===target)||lessons[0];
  const i=lessons.indexOf(l), key='problem-'+l.id;
  const [basic,applied,[prompt,...solution]]=tasks[l.id];
  select.value=key;
  save('last',key);
  const article=room.querySelector('article');
  article.innerHTML=`<section class="jd-panel">
    <small>पाठ ${ne(i+1)} / ${ne(lessons.length)} · अध्ययन नोट ${l.refs}</small>
    <h3>${l.ask}</h3>
    ${l.read.map((p,j)=>`<p class="reason"><b>${ne(j+1)}</b>${p}</p>`).join('')}
    <div class="bhava-links">${l.houses.map(h=>`<a href="#bhava-study-${h}">भाव ${ne(h)}</a>`).join('')}</div>
    <details><summary>राशिको तत्त्व र ग्रहको कारकत्व कसरी छुट्याउने?</summary>
    <p>§२.३ अनुसार सिंह अग्नि राशि हो। §३.१ मा सूर्यको कारकत्वमा अग्नितत्त्व र चन्द्रको सूचीमा पानी उल्लेख छ। चन्द्र सिंहमा पुग्दा चन्द्रको कारकत्व र सिंहको तत्त्व अलग लेख्नुहोस्। भावको तत्त्वको चर्चा §२.६ क मा छ।</p>
    <p>चिनामा माथिल्लो बीचको कोठा लग्न हो। त्यहाँबाट घडीको सुई घुम्ने उल्टो दिशामा भाव गन्नुहोस्। कोठाको अङ्क राशि हो। बाह्रै राशिको तत्त्व र नक्षत्रका लागि <a href="#diagrams">चित्र अभ्यास</a> हेर्नुहोस्।</p></details>
    </section>
    <section class="jd-panel"><h3>१ · आधारभूत अभ्यास</h3></section>
    <section class="jd-panel"><h3>२ · सर्त र गन्ती</h3></section>
    <section class="jd-panel"><h3>३ · चिना विश्लेषण</h3><p>${prompt}</p>
    <div class="case-pair">चिना खुल्दै छ…</div>
    <label>आफ्नो तर्क लेख्नुहोस् <textarea placeholder="देखिएको तथ्य, मिलेको सर्त र अपुग विवरण…" rows="5"></textarea></label>
    <small>उत्तर यसै उपकरणमा र ब्याकअपमा रहन्छ। वास्तविक व्यक्तिको निजी विवरण नलेख्नुहोस्।</small>
    <details class="model"><summary>नमुना उत्तरसँग दाँज्नुहोस्</summary>
    <ol>${solution.map(s=>`<li>${s}</li>`).join('')}</ol>
    <p>आफैँ जाँच्नुहोस्। कुन भावबाट गन्नुभयो? कुन सर्त मिल्यो? कुन निष्कर्ष निकाल्न मिल्दैन?</p></details></section>
    <details class="jd-panel transfer"><summary>अर्को चिनामा यही प्रश्न जाँचौँ · १२० चिना</summary>
    <label>काल्पनिक चिना छान्नुहोस् <select></select></label><button>अर्को चिना →</button><section></section></details>
    <div class="bhava-links"><a href="#problem-${l.id}">यस पाठको लिङ्क</a>
    ${i?link(lessons[i-1]):''}${lessons[i+1]?'अर्को पाठ → '+link(lessons[i+1]):'<a href="#dashboard">मेरो अध्ययन</a>'}</div>`;
  quiz(article.children[1],key+':0',basic);
  quiz(article.children[2],key+':1',applied);
  const text=article.querySelector('textarea');
  text.value=read()[key]||'';
  text.oninput=()=>save(key,text.value);
  const pair=article.querySelector('.case-pair');
  const more=article.querySelector(".transfer");
  window.practiceData.then(({cases,P,S})=>{
    pair.innerHTML=l.cases.map(id=>figure(cases.find(c=>c.id===id),P,S,l.houses)).join('');
    practiceMore(more,l,{cases,P,S});
  }).catch(()=>{more.hidden=true;pair.textContent='चिना खुल्न सकेन। इन्टरनेट जाँचेर पृष्ठ फेरि खोल्नुहोस्।'});
}
window.renderProblem=render;

// Transfer exercises check chart facts only. No score for a person's health,
// relationships or safety. D1 house numbers are one-based, sign indices zero-based.
function transfer(l,c,P,S){
  const h=c.house;
  const sign=n=>(c.sign[0]+n-1)%12;
  const owner=n=>P.indexOf(JD.data.rashi[sign(n)][2]);
  const path=n=>`भाव ${ne(n)} · ${S[sign(n)]} → ${P[owner(n)]} → भाव ${ne(h[owner(n)])}`;
  const at=(start,ordinal)=>1+(start+ordinal-2)%12;
  const seventh=at(h[6],7);
  const yes=b=>b?'छ':'छैन';
  const show=i=>ne(c.outgoing[i].join('、 '));
  const nak=JD.data.nakshatra[Math.floor(c.a[2]/48000000)];
  const a=owner(1), b=owner(7);
  const same=h[a]===h[b];
  const exchange=h[a]===7 && h[b]===1;
  const positions=(...ids)=>ids.map(i=>P[i]+' · '+ne(h[i])).join('、 ');
  const checks={
    love:['लग्नेश र सप्तमेशको युति छ? लग्नेश सप्तममा र सप्तमेश लग्नमा छन्? एकले अर्कोलाई पूर्ण दृष्टिले देख्छ?',
      `${path(1)}। ${path(7)}। युति ${yes(same)}। लग्न र सप्तमका राशिको साटासाट ${yes(exchange)}। ${P[a]}को पूर्ण दृष्टि पर्ने भाव ${show(a)}। ${P[b]}को पूर्ण दृष्टि पर्ने भाव ${show(b)}। यी दुईबीच कम्तीमा एकतर्फी पूर्ण दृष्टि ${yes(c.outgoing[a].includes(h[b])||c.outgoing[b].includes(h[a]))}।`],
    contact:['सप्तमेशको गन्तव्य र शुक्रबाट सातौँ पर्ने भाव एउटै हो?',
      `${path(7)}। शुक्र भाव ${ne(h[6])} मा छ। त्यहाँबाट सातौँ भाव ${ne(seventh)} हो। दुई गन्तव्य ${h[b]===seventh?'मिल्छन्':'फरक छन्'}।`],
    timing:['पञ्चमेश र सप्तमेश टिपेर शुक्रबाट सातौँमा कुन ग्रह छ जाँच्नुहोस्।',
      `${path(5)}। ${path(7)}। शुक्रबाट सातौँ भाव ${ne(seventh)} हो। त्यहाँ बसेका ग्रह · ${P.filter((_,i)=>i>0&&h[i]===seventh).join('、 ')||'कुनै छैन'}। यसबाट मात्र वर्ष खुल्दैन।`],
    mars:['लग्नबाट मङ्गलको स्थान कुन कुन सूचीमा पर्छ? दोस्रो भावको भिन्नता सम्झनुहोस्।',
      `मङ्गल भाव ${ne(h[3])} मा छ। यो भाव §११.३ क को सूचीमा ${yes([1,4,7,8,12].includes(h[3]))} र §११.६ को परिचयमा ${yes([1,2,4,7,8,12].includes(h[3]))}। यो सूचीको तुलना मात्र हो।`],
    tension:['गुरु तृतीय र शनि पञ्चममा छन्? षष्ठदेखि मङ्गल, राहु र शनिको क्रम पनि जाँच्नुहोस्।',
      `${positions(5,7)}। पहिलो सर्त पूरा भएको ${yes(h[5]===3&&h[7]===5)}। ${positions(3,8,7)}। दोस्रो क्रम मिलेको ${yes(h[3]===6&&h[8]===7&&h[7]===8)}।`],
    family:['चन्द्रको नक्षत्र र चरण लेख्नुहोस्। मूलको चौथो चरणसँगै शनि द्वितीयमा छ?',
      `${c.nak} · चरण ${ne(c.pada)}। शनि भाव ${ne(h[7])} मा छ। दुवै अंश एकै चिनामा भेटिएको ${yes(c.nak==='मूल'&&c.pada===4&&h[7]===2)}। परिवारमा कसैलाई दोष दिन मिल्दैन।`],
    health:['शुक्र र केतु सँगै छन्? त्यहाँ शनिको पूर्ण दृष्टि पर्छ? ग्रहस्थितिमा मात्र सीमित रहनुहोस्।',
      `${positions(6,9,7)}। शनिको पूर्ण दृष्टि ${show(7)} मा पर्छ। युति र दृष्टि दुवै सर्त मिलेको ${yes(h[6]===h[9]&&c.outgoing[7].includes(h[6]))}। यो स्वास्थ्य परीक्षण होइन।`],
    consent:['पञ्चम र सप्तमका स्वामी खोज्नुहोस्। यसबाट सहमतिबारे के थाहा हुन्छ?',
      `${path(5)}। ${path(7)}। यी ग्रहस्थितिबाट व्यक्तिको सहमति वा सुरक्षाको अवस्था खुल्दैन।`],
    match:['चन्द्रराशिको तत्त्व र नक्षत्रको नाडी छुट्याउनुहोस्। यस चन्द्रराशिबाट पाँचौँ र नवौँ राशि कुन हुन्?',
      `${S[c.sign[2]]} · ${JD.data.rashi[c.sign[2]][3]}। ${c.nak} · ${nak[5]} नाडी। पाँचौँ ${S[(c.sign[2]+4)%12]} र नवौँ ${S[(c.sign[2]+8)%12]}।`],
    children:['पञ्चमेश कहाँ छ? गुरुबाट पाँचौँ र लग्नबाट पञ्चम एउटै पर्छन्?',
      `${path(5)}। गुरु भाव ${ne(h[5])} मा छ। गुरुबाट पाँचौँ भाव ${ne(at(h[5],5))} हो। गन्तव्य ${h[5]===1?'मिल्छन्':'फरक छन्'}।`],
    study:['पञ्चमेश र बुध कहाँ छन्? पञ्चम खाली छ कि छैन?',
      `${path(5)}। बुध भाव ${ne(h[4])} मा छ। पञ्चम ${h.includes(5)?'खाली छैन':'खाली छ'}।`],
    trade:['बुध र सप्तमेशको स्थान लेख्नुहोस्। सप्तमेश आफ्नै सप्तमबाट बाह्रौँमा छ?',
      `${path(7)}। बुध भाव ${ne(h[4])} मा छ। सप्तमेश षष्ठमा ${yes(h[b]===6)}।`],
    money:['धनेश, एकादशेश र द्वादशेशको गन्तव्य छुट्याउनुहोस्। धनेश ६, ८ वा १२ मध्ये कतै छ?',
      `${path(2)}। ${path(11)}। ${path(12)}। धनेश ती तीन भावमध्ये एउटामा ${yes([6,8,12].includes(h[owner(2)]))}।`]
  };
  return checks[l.id];
}

function practiceMore(panel,l,{cases,P,S}){
  const picker=panel.querySelector('select');
  const area=panel.querySelector('section');
  for(const c of cases) picker.add(new Option(c.id+' · '+S[c.sign[0]]+' लग्न',c.id));
  picker.selectedIndex=cases.findIndex(c=>!l.cases.includes(c.id));
  function update(){
    const c=cases[picker.selectedIndex], key='transfer-'+l.id+'-'+c.id;
    const [q,a]=transfer(l,c,P,S);
    area.innerHTML=`<h3>${q}</h3><div class="case-pair">${figure(c,P,S,l.houses)}</div>
      <label>मेरो अभ्यास · ${c.id}<textarea rows="3"></textarea></label>
      <details><summary>आफ्नो गन्ती जाँच्नुहोस्</summary><p>${a}</p></details>`;
    const input=area.querySelector('textarea');
    input.value=read()[key]||'';
    input.oninput=()=>save(key,input.value);
  }
  picker.onchange=update;
  panel.querySelector('button').onclick=()=>{
    picker.selectedIndex=(picker.selectedIndex+1)%cases.length;
    update();
  };
  update();
}
