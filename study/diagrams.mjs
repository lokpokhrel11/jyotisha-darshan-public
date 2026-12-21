import {aspects} from '../practical/aspect-rule.mjs';

const root=document.getElementById('diagrams');
const ne=n=>String(n).replace(/\d/g,d=>'०१२३४५६७८९'[d]);
const planets='सूर्य चन्द्र मङ्गल बुध बृहस्पति शुक्र शनि राहु केतु'.split(' ');
const options=items=>items.map((v,i)=>`<option value="${i}">${v}</option>`).join('');
root.innerHTML=`<h2>चित्र अभ्यास</h2>
<section class="jd-panel"><h3>कुण्डली · पूर्ण दृष्टि</h3>
<label>ग्रह <select id="jd-planet">${options(planets)}</select></label>
<label>भाव <select id="jd-house">${options(Array.from({length:12},(_,i)=>ne(i+1)))}</select></label>
<div class="jd-chart"></div><p aria-live="polite"></p></section>
<div class="jd-wheels"></div><section class="jd-panel"><h3>विंशोत्तरी दशा · वर्ष</h3>
<div class="jd-line"></div><p aria-live="polite"></p></section>
<details><summary>गुरुजीबाट पुष्टि बाँकी</summary>
नीचभङ्गको तेस्रो नियममा “बलवान ग्रह”, शुक्र र मङ्गलका प्रार्थना मन्त्र, वास्तुमा शौचालयको दिशा, चार जिल्लाको समयान्तर र राहु–केतुको “आफैँमा” दृष्टि।</details>`;
const planet=root.querySelector('#jd-planet'), house=root.querySelector('#jd-house');
const chart=root.querySelector('.jd-chart');
const centers=[[150,75],[75,28],[28,75],[75,150],[28,225],[75,272],[150,225],[225,272],[272,225],[225,150],[272,75],[225,28]];
function draw(){
  const p=+planet.value+1,h=+house.value+1,targets=aspects(p,h);
  chart.innerHTML=`<svg viewBox="0 0 300 300" aria-hidden="true">
  <path d="M0 0H300V300H0Z M0 0L300 300 M300 0L0 300 M150 0L300 150 150 300 0 150Z" fill="none" stroke="currentColor"/>
  ${targets.map(t=>`<line x1="${centers[h-1][0]}" y1="${centers[h-1][1]}" x2="${centers[t-1][0]}" y2="${centers[t-1][1]}" stroke="var(--s-gold)" stroke-width="3" stroke-dasharray="5 3"/>`).join('')}
  ${centers.map(([x,y],i)=>`<g transform="translate(${x} ${y})"><circle r="18" fill="${i+1===h?'#112941':targets.includes(i+1)?'#ead096':'var(--s-surface)'}"/><text y="5" text-anchor="middle" fill="${i+1===h?'white':targets.includes(i+1)?'#112941':'currentColor'}">${i+1===h?planets[p-1]:ne(i+1)}</text></g>`).join('')}</svg>`;
  chart.nextElementSibling.textContent=planets[p-1]+' · भाव '+ne(h)+' — '+(p>=8?'“आफैँमा” दृष्टि गुरुजीबाट पुष्टि बाँकी।':'पूर्ण दृष्टि पर्ने भाव '+targets.map(ne).join('、 '));
}
planet.onchange=house.onchange=draw;
draw();
for(const [deck,title] of [['rashi','राशि'],['nakshatra','नक्षत्र']]){
  const rows=JD.data[deck], step=360/rows.length;
  const panel=document.createElement('section');
  panel.className='jd-panel';
  panel.innerHTML=`<h3>${title} चक्र</h3><svg viewBox="-150 -150 300 300" aria-hidden="true">
    ${rows.map((row,i)=>`<g data-index="${i}" transform="rotate(${i*step})">
    <path d="M0 0 L0 -144 A144 144 0 0 1 ${144*Math.sin(step*Math.PI/180)} ${-144*Math.cos(step*Math.PI/180)}Z" stroke="var(--s-gold)"/>
    <text transform="rotate(${step/2}) translate(0 -121) rotate(${-i*step-step/2})" text-anchor="middle" y="5">${ne(i+1)}</text></g>`).join('')}
    <circle r="83" fill="var(--s-surface)"/><text text-anchor="middle" y="5" fill="currentColor"></text></svg>
    <label>${title} <select>${options(rows.map(r=>ne(r[0])+' · '+r[1]))}</select></label><p aria-live="polite"></p>`;
  root.querySelector('.jd-wheels').append(panel);
  const select=panel.querySelector('select');
  select.onchange=()=>{
    const row=rows[+select.value];
    panel.querySelectorAll('g').forEach((g,i)=>g.classList.toggle('selected',i===+select.value));
    panel.querySelector('svg > text').textContent=row[1];
    panel.querySelector('p').textContent=ne(row.slice(2,7).join(' · '));
  };
  panel.querySelectorAll('g').forEach((g,i)=>g.onclick=()=>{select.value=i;select.onchange()});
  select.onchange();
}
const {g,y}=JD.data.dasha,line=root.querySelector('.jd-line');
let elapsed=0;
g.forEach((name,i)=>{
  const b=document.createElement('button'),start=elapsed;
  elapsed+=y[i];
  b.textContent=name+' · '+ne(y[i]);
  b.style.setProperty('--duration',y[i]*5+'%');
  b.onclick=()=>{
    for(const child of line.children) child.setAttribute('aria-pressed',child===b);
    line.nextElementSibling.textContent=name+' · वर्ष '+ne(start+1)+'–'+ne(start+y[i]);
  };
  line.append(b);
});
line.firstChild.click();
