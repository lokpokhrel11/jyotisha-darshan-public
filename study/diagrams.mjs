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
// One pada is 1/108 of the circle. A sign spans nine, a nakshatra four.
const wheel=root.querySelector('.jd-wheels');
const signs=JD.data.rashi, stars=JD.data.nakshatra;
function point(radius,index){
  const theta=index*Math.PI/54;
  return [radius*Math.sin(theta),-radius*Math.cos(theta)];
}
function band(inner,outer,index,size){
  return `M${point(inner,index)} L${point(outer,index)} A${outer} ${outer} 0 0 1 ${point(outer,index+size)} L${point(inner,index+size)} A${inner} ${inner} 0 0 0 ${point(inner,index)} Z`;
}
function ring(rows,size,inner,outer){
  return rows.map((row,i)=>{
    const [x,y]=point((inner+outer)/2,i*size+size/2);
    return `<g data-part="${i*size}"><path d="${band(inner,outer,i*size,size)}" stroke="var(--s-gold)"/>
      <text x="${x}" y="${y+5}" text-anchor="middle">${ne(i+1)}</text></g>`;
  }).join('');
}
const names=rows=>options(rows.map(r=>ne(r[0])+' · '+r[1]));
wheel.innerHTML=`<section class="jd-panel"><h3>एउटै चक्र · १२ राशि र २७ नक्षत्र</h3>
  <p>भित्र राशि, बाहिर नक्षत्र। हरेक सानो धर्साले एउटा चरण छुट्याउँछ। पुनर्वसुको तेस्रोबाट चौथो चरणमा गएर राशि दाँज्नुहोस्।</p>
  <div class="work-space"><svg viewBox="-168 -168 336 336" aria-hidden="true">
  ${ring(signs,9,57,103)}${ring(stars,4,104,150)}
  ${Array.from({length:108},(_,i)=>`<path data-pada="${i}" d="${band(151,165,i,1)}" stroke="var(--s-surface)"/>`).join('')}
  <text y="-4" text-anchor="middle" fill="currentColor"></text><text y="17" text-anchor="middle" fill="currentColor"></text></svg>
  <div><label>राशि <select>${names(signs)}</select></label>
  <label>नक्षत्र <select>${names(stars)}</select></label>
  <label>चरण <select>${options(['१','२','३','४'])}</select></label>
  <button type="button">← अघिल्लो चरण</button><button type="button">अर्को चरण →</button>
  <p aria-live="polite"></p>
  <details><summary>पहिले सम्झेर गुण र नामाक्षर जाँच्नुहोस्</summary><div></div></details></div></div>
  <a href="#week-15">चरणबाट राशि निकाल्ने अभ्यास →</a></section>`;
const [signPicker,starPicker,padaPicker]=wheel.querySelectorAll('select');
let current;
function setPada(index){
  current=(index+108)%108;
  const si=Math.floor(current/9),ni=Math.floor(current/4),pi=current%4;
  const r=signs[si],s=stars[ni];
  signPicker.value=si;
  starPicker.value=ni;
  padaPicker.value=pi;
  wheel.querySelectorAll('g').forEach((el,i)=>el.classList.toggle('selected',i===si||i===12+ni));
  wheel.querySelectorAll('[data-pada]').forEach((el,i)=>el.setAttribute('fill',i===current?'var(--s-maroon)':'var(--s-gold)'));
  const [top,bottom]=wheel.querySelectorAll('svg > text');
  top.textContent=r[1];
  wheel.querySelector('[aria-live]').textContent=`${s[1]} · चरण ${ne(pi+1)} → ${r[1]} · ${r[3]} तत्त्व`;
  const reveal=wheel.querySelector('details');
  reveal.open=false;
  reveal.querySelector('div').textContent=`राशिस्वामी ${r[2]} · ${r[4]} · ${r[5]}। नक्षत्रस्वामी ${s[2]} · नाडी ${s[5]} · नामाक्षर ${s[7][pi]}।`;
  bottom.textContent='चरण '+ne(pi+1);
}
signPicker.onchange=()=>setPada(+signPicker.value*9);
starPicker.onchange=()=>setPada(+starPicker.value*4);
padaPicker.onchange=()=>setPada(+starPicker.value*4+ +padaPicker.value);
wheel.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>setPada(current+(i?1:-1)));
wheel.querySelectorAll('[data-part],[data-pada]').forEach(el=>el.onclick=()=>setPada(Number(el.dataset.part??el.dataset.pada)));
setPada(26);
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
