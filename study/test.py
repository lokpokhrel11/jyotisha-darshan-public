import sys,json
sys.path.insert(0,'practical')
from generate import launch,sync_playwright
with sync_playwright() as p:
 b,t,url=launch(p)
 errors=[]
 t.on('pageerror',lambda e:errors.append(str(e)))
 t.on('response',lambda r:errors.append(r.url) if r.status>=400 else None)
 t.set_default_timeout(5000)
 t.route('**/bhava-exam.js*',lambda r:r.fulfill(content_type='text/javascript',body=open('study/bhava-exam.js').read().replace('const sourceLabel=', 'window.bank=bank;const sourceLabel=')))
 t.goto(url+'study/')
 t.wait_for_selector('.sample',state='attached')
 assert not errors,errors
 bank=t.evaluate('bank')
 assert len(bank)==len({x['id'] for x in bank})==2366
 assert len({x['q'] for x in bank})==1934
 answers={}
 for x in bank:
  assert x['q'].strip() and x['a'].strip(),x
  assert answers.setdefault(x['q'],x['a'])==x['a'],x
  if x['type']=='recall': continue
  h,planet,d,direction=x['id'].lstrip('fd-').split('-')
  h,d=int(h),int(d)
  full=d in {'गुरु':[5,7,9],'शनि':[3,7,10],'मङ्गल':[4,7,8]}.get(planet,[7])
  assert full==(x['type']=='aspect')
  expected=(h-1+(d-1)*(1 if direction=='out' else -1))%12+1 if full else {3:25,10:25,4:75,8:75,5:50,9:50}[d]
  assert int(x['a'])==expected
 print('2366 IDs, 1934 distinct prompts, consistent duplicate answers, 1176 computed aspect answers passed')
 assert t.locator('.sample:not(.chart-sim)').count()==27
 assert t.locator('.chart-sim').count()==3
 assert t.locator('[data-week]').count()==15
 assert t.evaluate("new Set([...document.querySelectorAll('[id]')].map(x=>x.id)).size===document.querySelectorAll('[id]').length")
 assert t.evaluate("""[...document.querySelectorAll('input,select')].every(e=>e.labels.length||e.hasAttribute('aria-label'))""")
 # The hub shows one view at a time; for the full-document width check reveal every view.
 t.evaluate("document.querySelectorAll('.study-view,#weeks>details,#curriculum,#curriculum+p').forEach(e=>e.hidden=false)")
 for w in [360,390,768,1440]:
  t.set_viewport_size(dict(width=w,height=850))
  t.evaluate("document.querySelectorAll('details').forEach(e=>e.open=true)")
  t.wait_for_selector('.sample:not(.chart-sim) svg')
  t.evaluate('document.fonts.ready')
  overflow=t.evaluate('''()=>[...document.querySelectorAll('body *')].filter(e=>!e.closest('table')&&e.getBoundingClientRect().right>innerWidth+1).map(e=>e.outerHTML.slice(0,80))''')
  assert t.evaluate('document.documentElement.scrollWidth<=innerWidth'),(w,overflow[:5])
  print(w,'expanded panels document width passed. Outlying elements',len(overflow))
 print(t.evaluate('''()=>{
 let count=0
 for(const panel of document.querySelectorAll('.study-panel[id]')){
  for(const prefix of ['','ng-','l-','r-']){
   const get=name=>panel.querySelector('[data-'+prefix+name+']')
   const action=a=>panel.querySelector('[data-'+prefix+'action="'+a+'"]')
   if(!action('next'))continue
   const size=Number(get('progress').textContent.split('/')[1].split(' ')[0])
   if(!size)throw Error(panel.id)
   for(let i=0;i<size;i++){
    const ans=get(prefix?'a':'answer')
    if(!ans.hidden||!get(prefix?'q':'question').textContent.trim())throw Error(panel.id+' question '+i)
    action('reveal').click()
    if(ans.hidden||!ans.textContent.trim())throw Error(panel.id+' answer '+i)
    action('next').click()
    count++
   }
  }
 }
 const extra=(window.JDChapterDecks&&window.JDChapterDecks.count)||0
 if(count!==1190+extra)throw Error('count '+count)
 return count+' card cycles passed (1190 original + '+extra+' in chapters 12, 13, 15)'
 }'''))
 print(t.evaluate('''()=>{
 for(let h=1;h<=12;h++){
  const panel=document.querySelector('#bhava-study-'+h)
  const sel=(s,i)=>{const e=panel.querySelector(s);e.selectedIndex=i;e.dispatchEvent(new Event('change'));return e.value}
  for(let j=0;j<7;j++)for(let dir=0;dir<2;dir++){
   const planet=sel('[data-p]',j),m=sel('[data-m]',dir)
   const ds={'मङ्गल':[4,7,8],'गुरु':[5,7,9],'शनि':[3,7,10]}[planet]||[7]
   const target=d=>1+(h-1+(d-1)*(m==='in'?-1:1)+12)%12
   for(const tr of panel.querySelectorAll('[data-table] tbody tr')){
    const [d,v,p]=Array.from(tr.cells,c=>parseInt(c.textContent))
    if(v!==target(d)||p!==(ds.includes(d)?100:({3:25,10:25,4:75,8:75,5:50,9:50})[d]))throw Error(tr.textContent)
   }
   const planet2=sel('#dr-p-'+h,j),dir2=sel('#dr-m-'+h,dir)
   const full={'मङ्गल':[4,7,8],'गुरु':[5,7,9],'शनि':[3,7,10]}[planet2]||[7]
   const list=panel.querySelectorAll('[data-dr-read] p')
   if(list.length!==full.length)throw Error('count')
   full.forEach((d,k)=>{
    const n=1+(h-1+(d-1)*(dir2==='in'?-1:1)+12)%12
    if(!list[k].textContent.includes(n+' भाव'))throw Error('full '+list[k].textContent)
   })
  }
 }
 return '12 houses, seven planets and both directions passed'
 }'''))
 t.reload()
 t.wait_for_selector('.sample',state='attached')
 t.evaluate("""()=>{document.querySelector('[data-week]').click();const p=document.querySelector('#bhava-study-1');for(let a of ['reveal','missed'])p.querySelector('[data-action='+a+']').click()}""")
 t.reload()
 assert t.locator('[data-week]').first.is_checked()
 t.evaluate("location.hash='revision'")
 assert t.locator('#review-links button').count()==1
 t.click('#review-links button')
 assert t.locator('#bhava-study-1').evaluate('e=>e.open')
 assert t.locator('#bhava-study-1').is_visible()
 t.evaluate("location.hash='revision'")
 t.fill('#find','लग्नेश')
 assert t.locator('#results > *').count()>0
 t.fill('#find','F025')
 t.wait_for_selector('#results a[href="../practical/#F025"]')
 t.fill('#find','')
 t.evaluate("location.hash='bhava-exam'")
 t.evaluate("""()=>{const exam=document.querySelector('#bhava-exam');exam.open=true;exam.querySelector('[data-mode]').value='पूर्ण दृष्टि'}""")
 exam=t.locator('#bhava-exam')
 exam.locator('[data-start]').click()
 first=exam.locator('[data-question]').inner_text()
 correct=answers[first.split(' [')[0]]
 exam.locator('[data-options] button').filter(has_text=__import__('re').compile('^'+correct+'$')).click()
 assert 'सही' in exam.locator('[data-feedback]').inner_text()
 exam.locator('[data-next]').click()
 second=exam.locator('[data-question]').inner_text()
 incorrect=next(n for n in exam.locator('[data-options] button').all() if n.inner_text()!=answers[second.split(' [')[0]])
 incorrect.click()
 t.reload()
 t.evaluate("location.hash='revision'")
 t.locator('#review-links button').last.click()
 assert second==exam.locator('[data-question]').inner_text()
 assert not errors,errors
 print('Week and missed-card persistence, targeted exam revision, correct and incorrect scoring, study and case search passed')
 # Revisit without the test-only bank inspection hook.
 t.unroute_all()
 t.goto(url+'study/#week-12')
 t.wait_for_selector('#week-12[open]')
 t.wait_for_selector('.sample',state='attached')
 assert t.evaluate('''()=>{
  for(const reader of document.querySelectorAll('.sample:not(.chart-sim)')){
   if(reader.querySelector('select').options.length!==10)return false
   const select=reader.querySelector('select')
   select.selectedIndex=9;select.dispatchEvent(new Event('change'))
   if(!reader.querySelector('svg')||!reader.querySelector('a').href.endsWith(select.value))return false
  }
  return true
 }''')
 print('Unmodified scripts, all 27 chart selectors and week deep link passed')
 print(t.evaluate('''()=>{
  const years=[7,20,6,10,7,18,16,19,17]
  const d=document.getElementById('dasha-study'),g=document.getElementById('gochar-study')
  const change=(root,key,i)=>{
   const e=root.querySelector('[data-'+key+']')
   e.selectedIndex=i;e.dispatchEvent(new Event('change',{bubbles:true}))
  }
  for(let a=0;a<9;a++)for(let b=0;b<9;b++)for(let c=0;c<9;c++){
   change(d,'major',a);change(d,'minor',b);change(d,'sub',c)
   const text=d.querySelector('[data-result]').textContent
   const fmt=x=>Number(x.toFixed(4))
   if(!text.includes('अन्तर्दशा: '+fmt(years[a]*years[b]/120)+' वर्ष')||!text.includes('प्रत्यन्तर्दशा: '+fmt(years[a]*years[b]*years[c]/14400)+' वर्ष'))throw Error(text)
  }
  for(let moon=0;moon<12;moon++)for(let sat=0;sat<12;sat++){
   change(g,'moon',moon);change(g,'sat',sat)
   const text=g.querySelector('[data-result]').textContent
   if(!text.includes('शनि: '+((sat-moon+12)%12+1)+' औँ'))throw Error(text)
  }
  return '729 dasha subperiod combinations and 144 Saturn transit counts passed'
 }'''))
 t.goto(url+'study/#bhava-exam')
 exam=t.locator('#bhava-exam')
 starts=set()
 for i in range(6):
  exam.locator('[data-start]').click()
  starts.add(exam.locator('[data-question]').inner_text())
 assert len(starts)>1
 print('Exam reshuffling passed')
 links=set()
 for path in ['','course.html','practical/','study/']:
  t.goto(url+path)
  if path=='study/':t.wait_for_selector('.sample',state='attached')
  if path=='practical/':t.wait_for_selector('article')
  links.update(t.evaluate("[...document.links].map(a=>a.href).filter(h=>h.startsWith(location.origin))"))
 for href in set(link.split('#')[0] for link in links):
  assert t.request.get(href).ok,href
 for link in links:
  if link.startswith(url+'study/#'):
   assert t.evaluate("id=>!!document.getElementById(id)",link.split('#')[1]),link
 print('Local link destinations and study fragment IDs passed')
 # Chapter 12, 13 and 15 chart exercises: every case option reveals worked steps.
 t.goto(url+'study/#upaya-study')
 t.wait_for_selector('.chart-sim select option',state='attached')
 print(t.evaluate('''()=>{let n=0
  for(const sim of document.querySelectorAll('.chart-sim')){
   const sel=sim.querySelector('select'),btn=sim.querySelector('[data-sim-show]'),ol=sim.querySelector('[data-sim-steps]')
   for(let i=0;i<sel.options.length;i++){sel.selectedIndex=i;sel.dispatchEvent(new Event('change'))
    if(!ol.hidden)throw Error('steps visible before reveal')
    btn.click();if(ol.hidden||ol.children.length<4)throw Error(sel.value);btn.click();n++}}
  return n+' chapter chart exercises reveal worked steps'}'''))
 assert not errors,errors
