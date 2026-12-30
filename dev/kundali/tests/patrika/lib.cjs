// SPDX-License-Identifier: AGPL-3.0-or-later
// Opens the janmapatrikā window with a yearly test licence, fills the family form and saves the real PDF.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),H=require('../lib/harness.cjs')
const SECRET=/jd-pack-v1[^\n]*\|([0-9a-f]{32})'/.exec(fs.readFileSync(path.join(H.APP_DIR,'assets/v2/patrika.js'),'utf8'))[1]
const A32='ABCDEFGHJKLMNPQRSTUVWXYZ23456789',b32=(b,n)=>{let v=0,k=0,o='';for(const x of b){v=(v<<8)|x;k+=8;while(k>=5&&o.length<n){o+=A32[(v>>>(k-5))&31];k-=5}v&=0xffff}return o}
const PRO='Test Acharya',UNTIL='2099-01-01',YEARLY=b32(crypto.createHash('sha256').update('jd-pro-v1|'+PRO.toLowerCase()+'|'+UNTIL+'|'+SECRET).digest(),10)
exports.session=async(b,url,lang='ne',opts={},licence=true)=>{
 const s=await H.openApp(b,url,lang,opts),p=s.page;p.setDefaultTimeout(90000)
 if(licence){await p.evaluate(()=>document.querySelector('[data-pro-open]').click());await p.fill('.pro-form [name=name]',PRO);await p.fill('.pro-form [name=code]',YEARLY);await p.fill('.pro-form [name=until]',UNTIL);await p.click('.pro-form .feature-btn')
  await p.waitForTimeout(600);await p.evaluate(()=>document.querySelector('dialog[open]')?.close())}
 const D='dialog[open] '
 const X={p,ctx:s.ctx,errors:s.errors}
 X.chart=async f=>{await H.fillForm(p,f);await H.generate(p);const e=await p.textContent('#error');if(e.trim())throw Error(e)}
 X.open=async()=>{await p.evaluate(()=>[...document.querySelectorAll('[data-open-patrika]')].pop().click());await p.waitForSelector(D+'.pj-page')}
 X.close=()=>p.evaluate(()=>document.querySelector('dialog[open]')?.close())
 X.family=async v=>{const {gotra,gotraMode,confirm=true,sex,...rest}=v
  if(sex!==undefined)await p.selectOption(D+'select[name=sex]',sex)
  if(gotraMode)await p.check(D+`.pj-gotra-modes input[value=${gotraMode}]`)
  if(gotra!==undefined){await p.fill(D+'input[name=gotra]',gotra);if(gotra&&confirm&&await p.isVisible(D+'input[name=gotraOk]'))await p.check(D+'input[name=gotraOk]')}
  if(Object.keys(rest).length)await p.evaluate(()=>{const m=document.querySelector('dialog[open] .pj-more');if(m)m.open=true})
  for(const [k,t] of Object.entries(rest))await p.fill(D+`input[name=${k}]`,t)
  await p.waitForTimeout(450)}
 X.sheets=()=>p.locator(D+'.pj-page').allTextContents()
 X.values=()=>p.evaluate(()=>Object.fromEntries([...document.querySelectorAll('dialog[open] .pj-names input[name],dialog[open] .pj-names select')].filter(i=>i.type!=='radio').map(i=>[i.name,i.type==='checkbox'?i.checked:i.value])))
 X.prose=()=>p.evaluate(()=>[...document.querySelectorAll('dialog[open] .pj-prose p')].map(x=>x.textContent))
 X.pdf=async f=>{await p.waitForFunction(()=>{const d=document.querySelector('dialog[open] .pj-download');return d&&!d.disabled&&!d.hidden});await p.click(D+'.pj-download');await p.waitForSelector(D+'.pj-files a')
  const [d]=await Promise.all([p.waitForEvent('download'),p.click(D+'.pj-files a')]);await d.saveAs(f);return d.suggestedFilename()}
 // Text or tables that pass the frame, or run into the sheet number.
 X.overflow=()=>p.evaluate(()=>[...document.querySelectorAll('dialog[open] .pj-page')].map((g,i)=>{const f=g.getBoundingClientRect(),k=f.height/1123,b=g.querySelector('.pj-body').getBoundingClientRect(),n=g.querySelector('.pj-num').getBoundingClientRect();
  const wide=[...g.querySelectorAll('.pj-body *')].filter(e=>e.getBoundingClientRect().right>f.right-60*k).length;return {sheet:i+1,spare:Math.round((n.top-b.bottom)/k),wide}}).filter(x=>x.spare<2||x.wide))
 return X}
exports.CASES={
 male:{birth:{calendar:'ad',date:'1985-12-07',time:'05:10:00',name:'दीपक शर्मा (नमुना)',place:'Kathmandu',lat:'27.7172',lon:'85.324',zone:'Asia/Kathmandu'},
  family:{sex:'male',father:'रामप्रसाद शर्मा',mother:'सीता शर्मा',gotra:'काश्यप',usualName:'दीपु',ritualName:'टेकनाथ',grandfather:'हरिप्रसाद शर्मा',grandmother:'लक्ष्मी शर्मा',greatGrandfather:'कृष्णप्रसाद शर्मा',pravara:'काश्यप, आवत्सार, नैध्रुव',vamsha:'नमुना वंश',thar:'शर्मा',deity:'नमुना कुलदेवता',origin:'गोरखा'}},
 female:{birth:{calendar:'ad',date:'1998-05-11',time:'14:42:00',name:'दीपा अधिकारी (नमुना)',place:'Pokhara',lat:'28.2096',lon:'83.9856',zone:'Asia/Kathmandu'},
  family:{sex:'female',father:'गोविन्द अधिकारी',mother:'राधा अधिकारी',gotra:'भारद्वाज',grandfather:'केशव अधिकारी'}},
 custom:{birth:{calendar:'ad',date:'2004-08-10',time:'09:25:00',name:'माया गुरुङ (नमुना)',place:'Pokhara',lat:'28.2096',lon:'83.9856',zone:'Asia/Kathmandu'},
  family:{sex:'female',father:'धन गुरुङ',mother:'सुन गुरुङ',gotra:'नमुना परिवारको गोत्र नाम'}},
 unknown:{birth:{calendar:'ad',date:'2018-05-25',time:'21:15:00',name:'आरव थापा (नमुना)',place:'Surrey BC',lat:'49.1913',lon:'-122.849',zone:'America/Vancouver'},
  family:{sex:'male',father:'विकास थापा',mother:'अनिता थापा',gotraMode:'unknown'}}}
