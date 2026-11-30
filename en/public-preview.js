'use strict';
const signs=['Aries','Taurus','Gemini','Cancer','Leo','Virgo','Libra','Scorpio','Sagittarius','Capricorn','Aquarius','Pisces'];
const lords=['Mars','Venus','Mercury','Moon','Sun','Mercury','Venus','Mars','Jupiter','Saturn','Saturn','Jupiter'];
const anga=[
 {name:'Lunar day (tithi)',count:'30',desc:'A lunar day, determined by the angular distance between the Sun and the Moon.'},
 {name:'Weekday (vāra)',count:'7',desc:'The sequence of seven days. In the traditional almanac the day begins at sunrise.'},
 {name:'Lunar mansion (nakṣatra)',count:'27',desc:'The 27 segments of the zodiac used to locate the Moon.'},
 {name:'Yoga',count:'27',desc:'A limb calculated from the sum of the longitudes of the Sun and the Moon.'},
 {name:'Half lunar day (karaṇa)',count:'11 kinds',desc:'Half of a lunar day; the almanac recognises 11 kinds of karaṇa.'}
];
const $=id=>document.getElementById(id);
$('year').textContent=new Date().getFullYear();
const menuButton=$('menu'),mainNav=$('nav');
function setMenuOpen(open){
 mainNav.classList.toggle('open',open);
 menuButton.setAttribute('aria-expanded',String(open));
 menuButton.setAttribute('aria-label',open?'Close the menu':'Open the menu');
}
menuButton.addEventListener('click',()=>setMenuOpen(menuButton.getAttribute('aria-expanded')!=='true'));
// An expanded phone menu must not remain marked open after rotating or widening the viewport.
const mobileMenuQuery=window.matchMedia('(max-width: 650px)');
const syncMenuViewport=()=>{if(!mobileMenuQuery.matches&&menuButton.getAttribute('aria-expanded')==='true')setMenuOpen(false);};
if(mobileMenuQuery.addEventListener)mobileMenuQuery.addEventListener('change',syncMenuViewport);
else if(mobileMenuQuery.addListener)mobileMenuQuery.addListener(syncMenuViewport);
mainNav.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>setMenuOpen(false)));
document.addEventListener('keydown',event=>{
 if(event.key==='Escape'&&menuButton.getAttribute('aria-expanded')==='true'){
  setMenuOpen(false);
  menuButton.focus();
 }
});
document.addEventListener('pointerdown',event=>{
 if(menuButton.getAttribute('aria-expanded')==='true'&&!mainNav.contains(event.target)&&!menuButton.contains(event.target))setMenuOpen(false);
});
function showAnga(i){$('angaTabs').querySelectorAll('button').forEach((b,j)=>{b.classList.toggle('selected',i===j);b.setAttribute('aria-pressed',String(i===j));});const a=anga[i];$('angaDetail').innerHTML=`<strong>${a.name}</strong> · ${a.count}<p>${a.desc}</p>`;}
anga.forEach((a,i)=>{const b=document.createElement('button');b.textContent=a.name;b.addEventListener('click',()=>showAnga(i));$('angaTabs').append(b);});showAnga(0);
$('openLesson').addEventListener('click',()=>{
 $('lesson').hidden=false;
 $('openLesson').setAttribute('aria-expanded','true');
 $('lesson').focus();
});
$('closeLesson').addEventListener('click',()=>{$('lesson').hidden=true;$('openLesson').setAttribute('aria-expanded','false');$('openLesson').focus();});
// Chapter 1 formative assessment. Each item includes its study-note section.
const questions=[
 {unit:'1.1',q:'Which of these is one of the five limbs of the almanac?',options:['Ascendant (lagna)','Half lunar day (karaṇa)','House ruler (bhāveśa)'],correct:1,why:'The five limbs are the lunar day, weekday, lunar mansion, yoga and half lunar day.'},
 {unit:'1.1',q:'You have noted the lunar day, weekday, lunar mansion and half lunar day. Which limb completes the almanac?',options:['House (bhāva)','Period (daśā)','Yoga'],correct:2,why:'Of the five limbs, only the yoga is missing from your list.'},
 {unit:'1.2',q:'How many lunar days are there in a lunar month?',options:['15','30','27'],correct:1,why:'There are 15 in the bright fortnight and 15 in the dark fortnight, 30 in all.'},
 {unit:'1.2',q:'There are 30 lunar days. How many distinct names do they have?',options:['15','16','30'],correct:1,why:'The 14 names from the first (pratipadā) to the fourteenth (caturdaśī) repeat in both fortnights. The fifteenth day of the bright fortnight is the full moon (pūrṇimā) and that of the dark fortnight is the new moon (amāvasyā), so there are 16 distinct names.'},
 {unit:'1.2',q:'The five groups repeat in order. Which group does the tenth lunar day belong to?',options:['Pūrṇā','Jayā','Riktā'],correct:0,why:'The lunar days fall into five groups: Nandā, Bhadrā, Jayā, Riktā and Pūrṇā. This sequence repeats three times, so the fifth, tenth and fifteenth lunar days belong to Pūrṇā.'},
 {unit:'1.2a',q:'Dividing 360° among 30 lunar days, what angle does one lunar day span?',options:['10°','12°','13°20′'],correct:1,why:'360° ÷ 30 = 12°.'},
 {unit:'1.2a',q:'How many arcminutes are there in one degree?',options:['30','60','100'],correct:1,why:'1 degree = 60 arcminutes; 1 arcminute = 60 arcseconds.'},
 {unit:'1.3',q:'How many traditional weekdays are there?',options:['5','7','9'],correct:1,why:'There are seven, from Sunday to Saturday.'},
 {unit:'1.4',q:'How many lunar mansions are there in the standard count?',options:['12','27','28'],correct:1,why:'The standard count divides the zodiac into 27 equal lunar mansions. A list of 28 that includes Abhijit is also found in the tradition, but this lesson uses 27.'},
 {unit:'1.4',q:'How many quarters (pāda) does each lunar mansion have?',options:['2','4','6'],correct:1,why:'27 × 4 = 108 quarters.'},
 {unit:'1.4',q:'Tiṣya is another name for which lunar mansion?',options:['Puṣya','Rohiṇī','Revatī'],correct:0,why:'In the notes, Tiṣya and Puṣya are names of the same eighth lunar mansion.'},
 {unit:'1.5',q:'What is the position of Śubha in the Viṣkumbha list of yogas?',options:['23','24','25'],correct:0,why:'Śubha is 23rd and Śukla is 24th.'},
 {unit:'1.6',q:'How many yogas are there in the Ānanda series?',options:['27','28','30'],correct:1,why:'The Ānanda series has 28 yogas and the Viṣkumbha series 27; they are separate lists.'},
 {unit:'1.7',q:'How many kinds of half lunar day (karaṇa) are there in all?',options:['7','11','15'],correct:1,why:'Bava, Bālava, Kaulava, Taitila, Gara, Vaṇija and Viṣṭi are the seven movable karaṇas. Śakuni, Catuṣpada, Nāga and Kiṃstughna are the four fixed ones. That makes 11 kinds in all.'},
 {unit:'1.8',q:'How many solar half-years (ayana) and seasons (ṛtu) are there?',options:['2 and 6','6 and 2','2 and 12'],correct:0,why:'There are two solar half-years and six seasons.'},
 {unit:'1.2a',q:'If the Sun\'s longitude is 350° and the Moon\'s is 14°, what is the Moon–Sun angular distance?',options:['24°','336°','14°'],correct:0,why:'14 − 350 = −336°. Adding 360° gives 24°.'},
 {unit:'1.2a',q:'If the Moon–Sun distance is exactly 180°, which lunar day begins?',options:['Full moon (pūrṇimā)','First lunar day of the dark fortnight','First lunar day of the bright fortnight'],correct:1,why:'180 ÷ 12 = 15, so fifteen lunar days are complete and the first lunar day of the dark fortnight (kṛṣṇa pratipadā) begins.'},
 {unit:'1.4',q:'What angle does one lunar mansion span?',options:['12°','3°20′','13°20′'],correct:2,why:'360° ÷ 27 = 13°20′.'},
 {unit:'1.4',q:'What angle does one quarter span?',options:['3°20′','3°30′','13°20′'],correct:0,why:'13°20′ = 800′. 800 ÷ 4 = 200′ = 3°20′.'},
 {unit:'1.4',q:'If the Moon\'s sidereal longitude is exactly 13°20′, which lunar mansion and quarter begin?',options:['Aśvinī, fourth quarter','Bharaṇī, first quarter','Bharaṇī, second quarter'],correct:1,why:'Once the first mansion\'s 13°20′ is complete, the first quarter of Bharaṇī begins. This is a rule of angular calculation.'}
];
let questionIndex=0,correctCount=0,answered=false,unitScores={};
function renderQuestion(){
 const q=questions[questionIndex];answered=false;
 $('questionTitle').textContent=q.q;$('quizFeedback').textContent='';
 $('quizProgress').textContent=`Question ${questionIndex+1} of ${questions.length} · Correct: ${correctCount} · Source section ${q.unit}`;
 $('quizOptions').replaceChildren();
 q.options.forEach((option,i)=>{const b=document.createElement('button');b.type='button';b.textContent=option;b.addEventListener('click',()=>{
  if(answered)return;answered=true;const ok=i===q.correct;if(ok)correctCount++;
  if(!unitScores[q.unit])unitScores[q.unit]={right:0,total:0};unitScores[q.unit].total++;if(ok)unitScores[q.unit].right++;
  $('quizFeedback').textContent=(ok?'Correct. ':'The correct answer is "'+q.options[q.correct]+'". ')+q.why;
  $('quizProgress').textContent=`Question ${questionIndex+1} of ${questions.length} · Correct: ${correctCount} · Source section ${q.unit}`;
  $('quizOptions').querySelectorAll('button').forEach((x,j)=>{x.disabled=true;if(j===q.correct){x.classList.add('correct-answer');x.setAttribute('aria-label',x.textContent+' (correct answer)')}else if(j===i){x.classList.add('incorrect-answer')}});
  $('nextQuestion').hidden=questionIndex===questions.length-1;
  if(questionIndex===questions.length-1){
   const passed=correctCount>=Math.ceil(questions.length*0.8);
   $('quizFeedback').textContent+=` Final result: ${correctCount}/${questions.length}. `+(passed?'You have completed the introductory assessment.':'Review the lesson and try again.');
   $('unitBreakdown').textContent='By section: '+Object.entries(unitScores).map(([unit,v])=>`${unit}: ${v.right}/${v.total}`).join(' · ');
   $('restartQuiz').hidden=false;
   try{localStorage.setItem('jd-chapter1-v05',JSON.stringify({score:correctCount,total:questions.length,completed:passed,units:unitScores}));}catch(e){}window.dispatchEvent(new Event('jyotisha-assessment-updated'));
  }
  $(questionIndex===questions.length-1?'restartQuiz':'nextQuestion').focus();
 });$('quizOptions').append(b);});$('nextQuestion').hidden=true;
}
$('nextQuestion').addEventListener('click',()=>{questionIndex++;renderQuestion();$('questionTitle').focus()});
$('restartQuiz').addEventListener('click',()=>{questionIndex=0;correctCount=0;unitScores={};$('restartQuiz').hidden=true;$('unitBreakdown').textContent='';renderQuestion();$('questionTitle').focus()});
function renderSavedChapter1Progress(){
 try{
  const prev=JSON.parse(localStorage.getItem('jd-chapter1-v05')||'null');
  $('savedProgress').textContent=prev&&prev.total===questions.length&&Number.isInteger(prev.score)
   ? `Last attempt: ${prev.score}/${prev.total} · ${prev.completed?'Standard met':'More practice needed'}`
   : '';
 }catch(e){}
}
window.addEventListener('jyotisha-assessment-updated',renderSavedChapter1Progress);
renderSavedChapter1Progress();
renderQuestion();
// Chapter 1 expanded learning tools. Angles are hypothetical teaching inputs.
const chapterAngle=v=>{v=v.trim().replace(/[०-९]/g,c=>String('०१२३४५६७८९'.indexOf(c)));if(/^\d+(?:\.\d+)?$/.test(v)){const n=Number(v);return n<360?Math.min(1295999999,Math.round(n*3600000)):null;}const p=v.split('/');if(p.length!==4||p.some(x=>!/^\d+$/.test(x)))return null;const [r,d,m,sec]=p.map(Number);return r<12&&d<30&&m<60&&sec<60?((r*30+d)*3600+m*60+sec)*1000:null;};
function validAngle(id){return chapterAngle($(id).value);}
$('tithiCalculate').addEventListener('click',()=>{
 const sun=validAngle('sunLongitude'),moon=validAngle('moonLongitude');
 if(sun===null||moon===null){$('tithiCalcResult').textContent='Both longitudes must be at least 0 and less than 360.';return;}
 const delta=(moon-sun+1296000000)%1296000000;const diff=delta/3600000;const idx=Math.floor(delta/43200000);const paksha=idx<15?'bright fortnight (śukla)':'dark fortnight (kṛṣṇa)';const bright=idx<15;
 const n=idx%15+1;const names=['Pratipadā','Dvitīyā','Tṛtīyā','Caturthī','Pañcamī','Ṣaṣṭhī','Saptamī','Aṣṭamī','Navamī','Daśamī','Ekādaśī','Dvādaśī','Trayodaśī','Caturdaśī'];
 const name=n===15?(bright?'Pūrṇimā (full moon)':'Amāvasyā (new moon)'):names[n-1];
 const completed=idx;const remainder=(delta%43200000)/3600000;
 const boundary=delta%43200000===0;
 const degreesIntoTithi=boundary?0:remainder;
 const elapsed=boundary?'A new lunar day begins exactly at this boundary.':completed+' segments of 12° are complete; '+degreesIntoTithi.toFixed(6)+'° of the current lunar day has elapsed.';
 $('tithiCalcResult').textContent='Moon '+(moon/3600000).toFixed(6)+'° − Sun '+(sun/3600000).toFixed(6)+'° = '+((moon-sun)/3600000).toFixed(6)+'°; within the 360° circle this is '+diff.toFixed(6)+'°. '+elapsed+' The lunar day is therefore '+name+', lunar day '+n+' of the '+paksha+'. '+(boundary?'This is a mathematical boundary; finding the actual clock time at which the lunar day changes requires a time-based astronomical calculation.':'This is practice with the hypothetical longitudes given, not today\'s almanac.');
});
// Source-verified Chapter 1 lists (PDF pp. 8–10).
const nakNames=['Aśvinī','Bharaṇī','Kṛttikā','Rohiṇī','Mṛgaśirā','Ārdrā','Punarvasu','Puṣya (Tiṣya)','Āśleṣā','Maghā','Pūrvaphālgunī','Uttaraphālgunī','Hasta','Citrā','Svātī','Viśākhā','Anurādhā','Jyeṣṭhā','Mūla','Pūrvāṣāḍhā','Uttarāṣāḍhā','Śravaṇa','Dhaniṣṭhā','Śatabhiṣā','Pūrvabhādrapadā','Uttarabhādrapadā','Revatī'];
const nakLords=['Ketu (7 yrs)','Venus (20 yrs)','Sun (6 yrs)','Moon (10 yrs)','Mars (7 yrs)','Rāhu (18 yrs)','Jupiter (16 yrs)','Saturn (19 yrs)','Mercury (17 yrs)'];
const ntable=document.createElement('div');ntable.className='nak-grid';nakNames.forEach((n,i)=>{const e=document.createElement('div');e.textContent=`${i+1}. ${n} · ${nakLords[i%9]}`;ntable.append(e);});$('nakshatraTable').append(ntable);
const yogas27=['Viṣkumbha','Prīti','Āyuṣmān','Saubhāgya','Śobhana','Atigaṇḍa','Sukarmā','Dhṛti','Śūla','Gaṇḍa','Vṛddhi','Dhruva','Vyāghāta','Harṣaṇa','Vajra','Siddhi','Vyatīpāta','Varīyān','Parigha','Śiva','Siddha','Sādhya','Śubha','Śukla','Brahma','Aindra','Vaidhṛti'];
const yogas28=['Ānanda','Kāladaṇḍa','Dhūmra','Dhātā','Saumya','Dhvāṅkṣa','Dhvaja','Śrīvatsa','Vajra','Mudgara','Chatra','Mitra','Mānasa','Padma','Lumba','Utpāta','Mṛtyu','Kāṇa','Siddhi','Śubha','Amṛta','Musala','Gada','Mātaṅga','Rākṣasa','Cara','Sthira','Vardhamāna'];
$('yoga27').textContent=yogas27.map((x,i)=>`${i+1}. ${x}`).join(' · ');
$('yoga28').textContent=yogas28.map((x,i)=>`${i+1}. ${x}`).join(' · ');
const lagna=$('lagna');
signs.forEach((sign,i)=>lagna.add(new Option(`${i+1} · ${sign}`,String(i+1))));
lagna.value='5';
// Fixed North Indian chart houses: 1 top diamond, 4 left diamond, 7 bottom diamond, 10 right diamond.
// Other houses occupy the corner triangles. Labels are at approximate visual centers.
const houseCenters=[[200,91],[105,51],[51,106],[92,200],[51,293],[106,348],[200,309],[294,348],[349,294],[309,200],[349,106],[294,51]];
const chartNumber=value=>String(value);
const roman=['I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII'];
let selectedHouse=1;
function updateChart(){
 const l=Number(lagna.value),g=$('chartLabels');g.replaceChildren();
 houseCenters.forEach(([x,y],i)=>{
  const n=i+1,r=(l+i-1)%12+1;
  const group=document.createElementNS('http://www.w3.org/2000/svg','g');
  group.setAttribute('role','button');group.setAttribute('tabindex','0');
  group.setAttribute('aria-label',`House ${n}, ${signs[r-1]}`);
  group.setAttribute('aria-pressed',String(n===selectedHouse));
  group.setAttribute('class','chart-house'+(n===selectedHouse?' selected':''));
  const hit=document.createElementNS('http://www.w3.org/2000/svg','circle');
  hit.setAttribute('cx',x);hit.setAttribute('cy',y-5);hit.setAttribute('r',28);hit.setAttribute('fill','transparent');
  const t=document.createElementNS('http://www.w3.org/2000/svg','text');
  t.setAttribute('x',x);t.setAttribute('y',y);t.setAttribute('font-size',n===selectedHouse?'28':'25');t.setAttribute('fill','currentColor');t.style.setProperty('font-weight','800','important');t.textContent=chartNumber(r);
  const sub=document.createElementNS('http://www.w3.org/2000/svg','text');
  sub.setAttribute('x',x);sub.setAttribute('y',y+14);sub.setAttribute('font-size','11');sub.setAttribute('fill','currentColor');sub.style.setProperty('font-weight','700','important');sub.textContent=roman[i];
  group.append(hit,t,sub);
  const select=()=>{selectedHouse=n;updateChart();g.children[i].focus();};
  group.addEventListener('click',select);
  group.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();select();}});
  g.append(group);
 });
 const r=(l+selectedHouse-2)%12+1;
 $('chartSelection').textContent=`House ${chartNumber(selectedHouse)} (${roman[selectedHouse-1]}) · Sign ${chartNumber(r)} (${signs[r-1]}) · Ruler: ${lords[r-1]} · ${[1,4,7,10].includes(selectedHouse)?'Angular house (kendra)':([5,9].includes(selectedHouse)?'Trinal house (trikoṇa)':([6,8,12].includes(selectedHouse)?'Difficult house (duḥsthāna)':'Other house'))}`;
}
lagna.addEventListener('change',updateChart);
$('newExample').addEventListener('click',()=>{
 lagna.value=String(Math.floor(Math.random()*12)+1);
 updateChart();
});
updateChart();
// No service worker in staging.


// Chapter 2: source-aligned introductory exercises (master notes, sections 2.1–2.6).
const meanings=['body, temperament','wealth, family','courage, siblings','mother, home','children, learning','illness, adversaries','marriage, foreign lands','death, obstacles','dharma, fortune','father, work','income, gains','expenditure, foreign lands'];
for(let i=1;i<=12;i++)$('houseMeaning').add(new Option(`House ${i}`,String(i)));
function updateHouseMeaning(){const n=Number($('houseMeaning').value);$('houseMeaningResult').textContent=`House ${n}: ${meanings[n-1]}.`;}
$('houseMeaning').addEventListener('change',updateHouseMeaning);updateHouseMeaning();
// The master notes' nine-planet exaltation teaching chart, section 2.1 (p. 12).
// This is a synthetic exercise, NOT a natal or astronomical chart.
const exaltedPlanets=[
 {name:'Sun',house:1},{name:'Moon',house:2},{name:'Rāhu',house:3},
 {name:'Jupiter',house:4},{name:'Mercury',house:6},{name:'Saturn',house:7},
 {name:'Ketu',house:9},{name:'Mars',house:10},{name:'Venus',house:12}
];
const chartPlanetShort={Sun:'Su',Moon:'Mo',Mars:'Ma',Mercury:'Me',Jupiter:'Ju',Venus:'Ve',Saturn:'Sa','Rāhu':'Ra',Ketu:'Ke'};
const exaltedByHouse=Object.fromEntries(exaltedPlanets.map(p=>[p.house,p.name]));
const ep=$('exaltedPlanet');exaltedPlanets.forEach((p,i)=>ep.add(new Option(p.name,String(i))));
let showExalted=false;
function drawExalted(){const g=$('exaltedChartLabels');g.replaceChildren();houseCenters.forEach(([x,y],i)=>{
 const n=i+1;const a=document.createElementNS('http://www.w3.org/2000/svg','text');a.setAttribute('x',x);a.setAttribute('y',y-5);a.setAttribute('font-size','18');a.textContent=chartNumber(n);g.append(a);
 const b=document.createElementNS('http://www.w3.org/2000/svg','text');b.setAttribute('x',x);b.setAttribute('y',y+10);b.setAttribute('font-size','10');b.textContent=roman[i];g.append(b);
 if(showExalted&&exaltedByHouse[n]){const c=document.createElementNS('http://www.w3.org/2000/svg','text');c.setAttribute('x',x);c.setAttribute('y',y+23);c.setAttribute('font-size','11');c.textContent=chartPlanetShort[exaltedByHouse[n]];c.setAttribute('aria-label',exaltedByHouse[n]);g.append(c);}
});}
function revealExalted(){const p=exaltedPlanets[Number(ep.value)];$('exaltedResult').textContent=`With Aries rising, the ${p.name} is placed in ${signs[p.house-1]}. Its sign number is ${p.house}, so this is house ${p.house}. This is a traditional teaching example of the signs of exaltation, not a real birth chart.`;}
$('exaltedReveal').addEventListener('click',revealExalted);
ep.addEventListener('change',()=>{$('exaltedResult').textContent='A different planet is selected. Show its answer.';});
$('exaltedToggle').addEventListener('click',()=>{showExalted=!showExalted;$('exaltedToggle').setAttribute('aria-pressed',String(showExalted));$('exaltedToggle').textContent=showExalted?'Hide the planets':'Show all planets in the chart';drawExalted();});
drawExalted();


// Chapter 2 formative assessment, sourced from master notes sections 2.1–2.6.
const chapter2Questions=[
 ['2.1','In the diamond-style chart used here, where is the first house?',['The top centre diamond','The left centre diamond','The bottom centre diamond'],0,'The first house is the large diamond at the top centre.'],
 ['2.1','Where is the fourth house?',['Right centre','Left centre','Bottom centre'],1,'The fourth house is the diamond at the left centre.'],
 ['2.1','Where is the seventh house?',['Top centre','Bottom centre','Right centre'],1,'The seventh house is the diamond at the bottom centre.'],
 ['2.1','Where is the tenth house?',['Right centre','Left centre','Top centre'],0,'The tenth house is the diamond at the right centre.'],
 ['2.1','Where is the second house?',['The upper-right triangle','The upper-left triangle','The lower-left triangle'],1,'The second house is the upper-left triangle.'],
 ['2.2','With Virgo rising, the twelfth house shows 5 and Su. Which reading is correct?',['The Sun is in the fifth house','The Sun is in Leo, in the twelfth house','The Sun is in Virgo'],1,'5 is the sign number of Leo. The position of the cell marks the twelfth house, and Su is the abbreviation for the Sun.'],
 ['2.2','When does the position of a house change?',['When the ascendant changes','When a planet moves','It does not change in the diamond layout used here'],2,'In the diamond layout used here, the house positions are fixed.'],
 ['2.3','Which planet rules Scorpio?',['Mars','Mercury','Venus'],0,'Signs 1 and 8 are ruled by Mars.'],
 ['2.3','Which planet rules Sagittarius?',['Saturn','Jupiter','Moon'],1,'Signs 9 and 12 are ruled by Jupiter.'],
 ['2.3','What rule does this lesson follow for Rāhu and Ketu as sign rulers?',['Each rules two signs','At this level they are not given signs of their own','Both rule Leo'],1,'In this lesson\'s introductory table of sign rulers, Rāhu and Ketu are not treated as ruling any sign; traditions differ on this point.'],
 ['2.4','With Leo rising, which sign is in the first house?',['Aries','Leo','Virgo'],1,'The ascendant sign itself occupies the first house.'],
 ['2.4','With Leo rising, which sign falls in the ninth house?',['Aries','Pisces','Sagittarius'],0,'Counting Leo as the first, then Virgo second, Libra third and so on, Aries falls ninth.'],
 ['2.4','With Leo rising, which house holds a planet in Sagittarius?',['Fifth','Ninth','Second'],0,'Counting from Leo: Leo first, Virgo second, Libra third, Scorpio fourth and Sagittarius fifth.'],
 ['2.4','With Scorpio rising, which sign is in the sixth house?',['Aries','Pisces','Gemini'],0,'Scorpio first, Sagittarius second, Capricorn third, Aquarius fourth, Pisces fifth and Aries sixth.'],
 ['2.5','Children and learning are key words of which house?',['Third','Fifth','Eighth'],1,'In this lesson\'s introductory table the fifth house is associated with children and learning.'],
 ['2.6','Which is the correct group of angular houses (kendra)?',['1, 4, 7, 10','1, 5, 9','6, 8, 12'],0,'The four angular houses in this lesson are 1, 4, 7 and 10.'],
 ['2.6','Which pair of trinal houses (trikoṇa) is given in this chapter\'s practice list?',['1, 5, 9','5, 9','4, 7, 10'],1,'The practice list in this chapter treats the fifth and ninth houses as the trinal pair. Some traditional schemes also include the first house (the ascendant) and call 1, 5 and 9 trinal. The question asks for the pair in this practice list, not a general definition.'],
 ['Exaltation chart','In the teaching chart of exalted planets with Aries rising, where is Jupiter?',['Fourth house, Cancer','Ninth house, Sagittarius','Tenth house, Capricorn'],0,'In the source diagram Jupiter is in Cancer, the fourth house.'],
 ['Exaltation chart','Which house is empty in this teaching chart?',['Fifth','Seventh','Tenth'],0,'The fifth, eighth and eleventh houses are empty.'],
 ['Exaltation chart','Where is Mars in this teaching chart?',['First house, Aries','Tenth house, Capricorn','Sixth house, Virgo'],1,'Mars is in Capricorn, in the tenth house.']
];
const examForm=$('chapter2ExamForm'),examQuestions=$('chapter2ExamQuestions'),examResults=$('examResults');
function renderChapter2Exam(){examQuestions.replaceChildren();chapter2Questions.forEach((q,i)=>{const fs=document.createElement('fieldset');fs.className='exam-question';const lg=document.createElement('legend');lg.textContent=`${i+1}. [${q[0]}] ${q[1]}`;fs.append(lg);q[2].forEach((answer,j)=>{const label=document.createElement('label');label.className='exam-option';const radio=document.createElement('input');radio.type='radio';radio.name=`chapter2q${i}`;radio.value=String(j);label.append(radio,document.createTextNode(' '+answer));fs.append(label);});examQuestions.append(fs);});examResults.hidden=true;examResults.replaceChildren();updateChapter2Progress();}
function updateChapter2Progress(){let done=0;chapter2Questions.forEach((q,i)=>{if(examForm.querySelector(`input[name="chapter2q${i}"]:checked`))done++;});$('examProgress').textContent=`Answered: ${done}/${chapter2Questions.length}`;}
examForm.addEventListener('change',event=>{updateChapter2Progress();if(event.target.matches('input[type="radio"]')){examResults.hidden=true;examResults.replaceChildren();}});
examForm.addEventListener('submit',event=>{event.preventDefault();const answers=chapter2Questions.map((q,i)=>examForm.querySelector(`input[name="chapter2q${i}"]:checked`));if(answers.some(a=>!a)){examResults.hidden=false;examResults.textContent=`Answer the remaining ${answers.filter(a=>!a).length} question(s) before checking your result.`;const first=answers.findIndex(a=>!a);const target=examQuestions.querySelectorAll('fieldset.exam-question')[first];if(target){target.setAttribute('tabindex','-1');target.focus({preventScroll:true});target.scrollIntoView({behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'center'});}return;}let score=0;const summary=document.createElement('div');const title=document.createElement('h3');chapter2Questions.forEach((q,i)=>{const chosen=Number(answers[i].value);const ok=chosen===q[3];if(ok)score++;const p=document.createElement('p');p.textContent=`${i+1}. ${ok?'✓ Correct':'✗ Review'} · ${q[4]}${ok?'':` Correct answer: ${q[2][q[3]]}.`}`;summary.append(p);});title.textContent=`Result: ${score}/20 · ${score>=16?'Practice target met':'More practice recommended'}`;examResults.replaceChildren(title,summary);examResults.hidden=false;title.tabIndex=-1;title.focus({preventScroll:true});try{localStorage.setItem('jyotisha-chapter2-score',JSON.stringify({score,total:20}));}catch(e){}window.dispatchEvent(new Event('jyotisha-assessment-updated'));examResults.scrollIntoView({behavior:'smooth',block:'start'});});
// Shuffle the question objects together with their answer keys and explanations.
// Reject an unchanged order so every reset visibly changes the sequence.
function reshuffleChapter2Questions(){
  const previous=chapter2Questions.slice();
  for(let i=chapter2Questions.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1));
    [chapter2Questions[i],chapter2Questions[j]]=[chapter2Questions[j],chapter2Questions[i]];
  }
  if(chapter2Questions.every((q,i)=>q===previous[i])){
    [chapter2Questions[0],chapter2Questions[1]]=[chapter2Questions[1],chapter2Questions[0]];
  }
}
$('examReset').addEventListener('click',()=>{
  examForm.reset();

  reshuffleChapter2Questions();
  renderChapter2Exam();
  // Return to the beginning so the cleared selections are immediately visible.
  const firstQuestion=examQuestions.querySelector('fieldset');
  if(firstQuestion){firstQuestion.setAttribute('tabindex','-1');firstQuestion.focus({preventScroll:true});firstQuestion.scrollIntoView({behavior:'smooth',block:'start'});}
});
renderChapter2Exam();


// Chapter links focus on their lesson and record the visit on this browser.
(function(){
 const key='jyotisha-public-opened-v1';
 const chapter=new URLSearchParams(location.search).get('chapter');
 const groups={
  1:['pathshala'],
  2:['chapter2','practice','planetExample','chapter2exam']
 };
 function readOpened(){
  try{
   const saved=JSON.parse(localStorage.getItem(key)||'[]');
   return new Set(saved.filter(n=>n===1||n===2));
  }catch(e){return new Set();}
 }
 if(chapter==='1'||chapter==='2'){
  const opened=readOpened();
  opened.add(Number(chapter));
  try{localStorage.setItem(key,JSON.stringify([...opened]));}catch(e){}
  if(chapter==='1')$('lesson').hidden=false;
  document.body.classList.add('chapter-focus');
  document.querySelectorAll('main > section').forEach(section=>{
   section.classList.toggle('chapter-focus-hidden',!groups[chapter].includes(section.id));
  });
 }
 const note=document.createElement('p');
 note.className='note';
 function render(){
  note.textContent=`Chapters opened: ${readOpened().size}/2. Practice results are saved in this browser only.`;
 }
 $('dashboard').append(note);
 render();
 window.addEventListener('pageshow',render);
 window.addEventListener('storage',render);
})();

/* Public dashboard: show saved assessment results without accessing paid chapters. */
(function(){
 const dashboard=document.getElementById('dashboard');
 if(!dashboard)return;
 const panel=document.createElement('div');
 panel.className='cards two';
 panel.setAttribute('aria-label','Practice progress in the free chapters');
 const entries=[
  {name:'Chapter 1 · The almanac',key:'jd-chapter1-v05',total:questions.length,pass:Math.ceil(questions.length*0.8)},
  {name:'Chapter 2 · Signs and houses',key:'jyotisha-chapter2-score',total:20,pass:16}
 ];
 function render(){
  panel.replaceChildren();
  for(const entry of entries){
   const tile=document.createElement('article');tile.className='tile';
   const heading=document.createElement('h3');heading.textContent=entry.name;
   const result=document.createElement('p');
   let saved=null;try{saved=JSON.parse(localStorage.getItem(entry.key)||'null')}catch(e){}
   if(saved&&saved.total===entry.total&&Number.isInteger(saved.score)&&saved.score>=0&&saved.score<=entry.total){
    result.textContent='Last attempt: '+saved.score+'/'+saved.total+'. '+(saved.score>=entry.pass?'Practice target met.':'You can practise again.');
   }else result.textContent='No practice result saved yet.';
   tile.append(heading,result);panel.append(tile);
  }
 }
 dashboard.append(panel);render();
 window.addEventListener('jyotisha-assessment-updated',render);
 window.addEventListener('storage',render);
 window.addEventListener('pageshow',render);
})();

/* Chapter 1 subsection bookmarks stay in this browser. */
(function(){
 const units = [...document.querySelectorAll('#chapter1Expanded details[id^="intro-unit-"]')];
 const lesson = document.getElementById('lesson');
 if(!units.length || !lesson)return;
 const key = 'jyotisha-intro-last-unit';
 const resume = document.createElement('a');
 resume.className = 'button';
 resume.textContent = 'Continue from the last section';
 resume.hidden = true;
 document.getElementById('openLesson').after(resume);
 function remember(unit){
  resume.href = '?chapter=1#'+unit.id;
  resume.hidden = false;
  try{localStorage.setItem(key,unit.id);}catch(_){}
 }
 for(const unit of units){
  unit.addEventListener('toggle',()=>{if(unit.open)remember(unit);});
 }
 try{
  const last=units.find(unit=>unit.id===localStorage.getItem(key));
  if(last)remember(last);
 }catch(_){}
 function openUnit(){
  const unit=units.find(item=>'#'+item.id===location.hash);
  if(!unit)return;
  lesson.hidden=false;
  document.getElementById('openLesson').setAttribute('aria-expanded','true');
  unit.open=true;
  remember(unit);
  requestAnimationFrame(()=>unit.scrollIntoView({block:'start'}));
 }
 openUnit();
 window.addEventListener('hashchange',openUnit);
})();


(function(){
 if(location.hash!=='#tithiCalculate')return;
 const lesson=document.getElementById('lesson');
 lesson.hidden=false;
 document.getElementById('openLesson').setAttribute('aria-expanded','true');
 requestAnimationFrame(()=>document.getElementById('tithiCalculate').scrollIntoView({block:'center'}));
})();
