import sys
sys.path.insert(0,'practical')
from generate import launch,sync_playwright
from pathlib import Path
out=Path(sys.argv[1])
out.mkdir(exist_ok=True)
with sync_playwright() as pw:
 b,t,url=launch(pw)
 for width in [360,390,768,1440]:
  t.set_viewport_size(dict(width=width,height=900))
  for path,target in [('study/','#dashboard'),('study/#bhava-study-2','#bhava-study-2'),('practical/#F021','h1')]:
   t.goto(url+path)
   if path.startswith('study'):
    t.wait_for_selector('.sample',state='attached')
    if target.startswith('#bhava'):
     t.locator(target+' .sample summary').click()
     target+='+chart'
     t.wait_for_selector('.sample svg')
   else:t.wait_for_selector('#view svg')
   t.evaluate('document.fonts.ready')
   t.evaluate("s=>document.querySelector(s).scrollIntoView()",target.replace('+chart',' .sample'))
   t.screenshot(path=out/(str(width)+'-'+target.strip('#')+'.png'))
   assert t.evaluate('document.documentElement.scrollWidth<=innerWidth')
   assert t.evaluate('''[...document.querySelectorAll('button,select,input,textarea')].every(e=>e.textContent.trim()||e.labels?.length||e.getAttribute('aria-label')||e.closest('label'))''')
  print(width,'layout, control names and captures passed',flush=True)
