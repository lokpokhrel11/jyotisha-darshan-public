// SPDX-License-Identifier: AGPL-3.0-or-later
// BS dates typed key by key with digits only, as on a phone's number keypad, in the birth form and in kuṇḍalī milān.
const H=require('../lib/harness.cjs');let bad=0,n=0;const check=(t,ok,d='')=>{n++;if(!ok)bad++;console.log((ok?'PASS ':'FAIL ')+t+(ok?'':'  '+d))}
;(async()=>{const s=await H.serve(H.APP_DIR,{asShipped:true}),b=await H.launch(),{page:p,errors}=await H.openApp(b,s.url,'ne',{viewport:{width:390,height:844},isMobile:true,hasTouch:true})
 const type=async(sel,keys)=>{await p.fill(sel,'');await p.click(sel);for(const k of keys)await p.keyboard.press(k==='<'?'Backspace':k).catch(()=>p.keyboard.insertText(k));return p.inputValue(sel)}
 const deva=async(sel,t)=>{await p.fill(sel,'');await p.click(sel);for(const k of t)await p.keyboard.insertText(k);return p.inputValue(sel)}
 const T=[['20500415','2050-04-15'],['2050415','2050-04-15'],['20501231','2050-12-31'],['2050-04-15','2050-04-15'],['2050/4/15','2050-04-15'],['2050.04.15','2050-04-15'],['205004<<815','2050-08-15'],['2050101','2050-10-1'],['2050041599','2050-04-15']]
 const run=async(where,sel)=>{check(where+': opens the number keypad',await p.getAttribute(sel,'inputmode')==='numeric');for(const [k,w] of T){const v=await type(sel,k);check(`${where}: ${k} → ${w}`,v===w,v)}const v=await deva(sel,'२०५००४१५');check(where+': Devanagari digits',v==='२०५०-०४-१५',v)}
 await p.selectOption('#chartForm [name=calendar]','bs');await run('birth form','#chartForm [name=bsDate]')
 await p.fill('#chartForm [name=bsDate]','2050-04-15');await p.locator('#chartForm [name=bsDate]').evaluate(e=>{e.setSelectionRange(3,4)});await p.keyboard.insertText('1');check('a correction in the middle is left alone',await p.inputValue('#chartForm [name=bsDate]')==='2051-04-15',await p.inputValue('#chartForm [name=bsDate]'))
 await p.evaluate(()=>{location.hash='#milan'});await p.waitForSelector('#milanForm',{state:'visible'})
 for(const w of ['groom','bride'])await p.selectOption(`#milanForm [name=${w}Cal]`,'bs');await run('milān','#milanForm [name=groomBs]')
 await type('#milanForm [name=groomBs]','20450815');await type('#milanForm [name=brideBs]','20500415');for(const [w,t,c] of [['groom','07:20','Kathmandu'],['bride','14:35','Pokhara']]){await p.fill(`#milanForm [name=${w}Name]`,w);await p.fill(`#milanForm [name=${w}Time]`,t);await p.fill(`#milanForm [name=${w}Place]`,c)}
 for(let i=0;i<4;i++){await p.click('#milanForm button[type=submit]');await p.waitForTimeout(2500);if(await p.isVisible('#milanOut'))break;for(const w of ['groom','bride'])if(await p.isVisible(`#${w}PlaceChoice`))await p.locator(`#${w}PlaceChoice`).selectOption({index:1})}
 check('milān is calculated from two typed BS dates',await p.isVisible('#milanOut')&&!(await p.textContent('#milanError')).trim(),await p.textContent('#milanError'))
 await H.showChartView(p);await p.setViewportSize({width:844,height:390});await p.waitForTimeout(400);check('no script errors',!errors.length,errors.join('|'))
 await b.close();s.close();console.log(bad?`FAIL: ${bad} of ${n}`:`PASS: ${n} of ${n}`);process.exit(bad?1:0)})().catch(e=>{console.error(e);process.exit(2)})
