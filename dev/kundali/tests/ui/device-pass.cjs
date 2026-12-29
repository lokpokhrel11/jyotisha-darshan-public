// SPDX-License-Identifier: AGPL-3.0-or-later
// UX-9 device and accessibility pass (run by hand: python3 -m http.server 8795 in the repo root, then node this file). Writes /tmp/ux9.json.
const {chromium}=require('playwright');const fs=require('fs');
const B='http://localhost:8795/kundali/';const tabs=['home','kundali','seva','learn','more'];
(async()=>{const b=await chromium.launch();const out=[];
async function audit(p,label){return p.evaluate(label=>{
 const vw=innerWidth, vh=innerHeight;const vis=e=>{const r=e.getBoundingClientRect();const s=getComputedStyle(e);return r.width>0&&r.height>0&&s.visibility!=='hidden'};
 const over=[...document.querySelectorAll('body *')].filter(e=>vis(e)&&e.getBoundingClientRect().right>vw+1&&!e.closest('.table,.dasha-timeline,.section-nav,.tabbar,pre,[class*=scroll]')).slice(0,5).map(e=>e.tagName+'.'+String(e.className).split(' ')[0]+'#'+e.id);
 const ctrls=[...document.querySelectorAll('main button,main a[href],main input,main select,main summary,#tabbar a,#sectionNav a')].filter(vis);
 const small=ctrls.filter(e=>{const r=e.getBoundingClientRect();const inline=getComputedStyle(e).display==='inline'&&e.tagName==='A';return !inline&&(r.height<44||r.width<24)});
 const bar=document.getElementById('tabbar'), br=bar.getBoundingClientRect(), fixedBottom=getComputedStyle(bar).position==='fixed'&&br.bottom>=vh-1&&br.top>vh/2;
 const pad=parseFloat(getComputedStyle(document.body).paddingBottom)||0;
 return {label,sw:document.documentElement.scrollWidth,vw,over,small:small.length,smallEx:small.slice(0,4).map(e=>e.tagName+':'+(e.textContent||e.name||e.id).trim().slice(0,16)+':'+Math.round(e.getBoundingClientRect().height)),coverOK:!fixedBottom||pad>=br.height-2};},label);}
const sizes=[[320,640],[360,780],[390,844],[430,932],[768,1024],[1024,768],[1440,900]];
for(const [w,h] of sizes) for(const orient of (w<800?['p','l']:['p'])){const [vw,vh]=orient==='p'?[w,h]:[h,w];
 for(const lang of (w===390||w===1440?['ne','en','hi']:['ne'])) for(const theme of (w===390&&lang==='ne'&&orient==='p'?['light','dark']:['light'])){
  const ctx=await b.newContext({viewport:{width:vw,height:vh},colorScheme:theme,reducedMotion:'reduce'});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
  await p.addInitScript(([l,t])=>{localStorage.setItem('jyotisha-kundali-lang',l);localStorage.setItem('jyotisha-kundali-theme',t)},[lang,theme]);
  await p.goto(B);await p.waitForTimeout(1200);
  for(const t of tabs){await p.click(`#tabbar [data-tab="${t}"]`);await p.waitForTimeout(150);out.push({w:vw,h:vh,lang,theme,view:t,...await audit(p,t),errs:errs.length});}
  await p.goto(B+'?case=offset-1983');await p.waitForTimeout(5000);
  for(const g of ['overview','planets','dasha','kp','audit']){const l=p.locator(`#sectionNav [data-rsec-link="${g}"]`);if(await l.isVisible())await l.click();await p.waitForTimeout(150);out.push({w:vw,h:vh,lang,theme,view:'chart-'+g,...await audit(p,g),errs:errs.length});}
  await p.click('#navCheck');await p.click('#checkRun');await p.waitForTimeout(4000);out.push({w:vw,h:vh,lang,theme,view:'check',...await audit(p,'check'),errs:errs.length});
  await ctx.close();}}
// text enlargement 200% at 390
{const ctx=await b.newContext({viewport:{width:390,height:844}});const p=await ctx.newPage();await p.goto(B);await p.waitForTimeout(1000);
 await p.evaluate(()=>{document.documentElement.style.fontSize='200%'});for(const t of tabs){await p.click(`#tabbar [data-tab="${t}"]`);await p.waitForTimeout(150);out.push({w:390,lang:'ne',theme:'light',view:'zoom200-'+t,...await audit(p,t)});}await ctx.close();}
// keyboard: tab through home and check focus visible
{const ctx=await b.newContext({viewport:{width:1280,height:900}});const p=await ctx.newPage();await p.goto(B);await p.waitForTimeout(1000);
 const res=[];for(let i=0;i<25;i++){await p.keyboard.press('Tab');res.push(await p.evaluate(()=>{const e=document.activeElement;const s=getComputedStyle(e);return [e.tagName+':'+(e.textContent||'').trim().slice(0,14),s.outlineStyle!=='none'&&parseFloat(s.outlineWidth)>0||s.boxShadow!=='none']}));}
 out.push({keyboard:res});
 // form-state: fill name, go to services, come back
 await p.click('#tabbar [data-tab="kundali"]');await p.fill('input[name=name]','परीक्षण');await p.click('#tabbar [data-tab="seva"]');await p.goBack();await p.waitForTimeout(300);out.push({formKept:await p.inputValue('input[name=name]')});await ctx.close();}
fs.writeFileSync('/tmp/ux9.json',JSON.stringify(out,null,1));
const rows=out.filter(o=>o.view);const bad=rows.filter(o=>o.sw>o.vw||o.over?.length||!o.coverOK||o.errs);
console.log('runs',rows.length,'problems',bad.length);bad.slice(0,15).forEach(o=>console.log(o.w+'x'+o.h,o.lang,o.theme,o.view,'sw',o.sw,o.over,o.coverOK,o.errs));
const sm={};rows.forEach(o=>{if(o.small){for(const x of o.smallEx)sm[x.replace(/:\d+$/,'')]=(sm[x.replace(/:\d+$/,'')]||0)+1}});console.log('small targets',Object.entries(sm).sort((a,b)=>b[1]-a[1]).slice(0,15));
console.log('keyboard',out.find(o=>o.keyboard).keyboard.filter(k=>!k[1]).slice(0,8),'formKept',out.find(o=>'formKept' in o).formKept);
await b.close();})();
