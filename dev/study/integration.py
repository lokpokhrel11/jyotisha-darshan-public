"""Exercise source files under the production-style subpath, without contacting production."""
import mimetypes,sys,os
from urllib.parse import urlsplit,unquote
from pathlib import Path
from playwright.sync_api import sync_playwright
out=Path(sys.argv[1])
out.mkdir(exist_ok=True)
base='https://local.test/jyotisha-darshan-public/'
with sync_playwright() as p:
 engine=sys.argv[2] if len(sys.argv)>2 else 'chromium'
 executable=os.getenv("TEST_BROWSER_PATH","/usr/bin/chromium" if engine=="chromium" else None)
 b=getattr(p,engine).launch(executable_path=executable)
 t=b.new_page(locale='ne-NP',service_workers='block',reduced_motion='reduce')
 t.set_default_timeout(9000)
 errors=[]
 t.on('pageerror',lambda e:errors.append(str(e)))
 def serve(route):
  url=route.request.url
  if not url.startswith(base):return route.abort()
  name=unquote(urlsplit(url).path.split('/',2)[2])
  path=Path(name)
  if path.is_dir():path/='index.html'
  if not path.is_file() or not path.resolve().is_relative_to(Path.cwd()):
   errors.append(name)
   return route.fulfill(status=404,body='')
  route.fulfill(path=path,content_type=mimetypes.guess_type(str(path))[0] or 'application/octet-stream')
 t.route('**/*',serve)
 print(engine,b.version)
 for w in ((360,390,768,1440) if '--quick' not in sys.argv else ()):
  t.set_viewport_size(dict(width=w,height=880))
  for name in ('index.html','course.html','study/','practical/'):
   t.goto(base+name)
   if name=='study/':t.wait_for_selector('.sample',state='attached')
   if name=='practical/':t.wait_for_selector('#view article')
   t.evaluate('document.fonts.ready')
   assert t.locator('.learn-nav a').count()==7
   assert all(a.startswith(base) for a in t.locator('.learn-nav a').evaluate_all('as=>as.map(a=>a.href)'))
   if name.endswith('.html'):
    t.locator('.learning-hub').evaluate("el=>el.scrollIntoView({block:'center'})")
    assert t.locator('.hub-grid a').count()==6
   t.screenshot(path=out/f'{w}-{name.split(".")[0].strip("/")}.png')
   assert t.evaluate('document.documentElement.scrollWidth<=innerWidth'),(w,name)
  print(w,'four routes and navigation layout passed')
 t.goto(base+'index.html')
 t.click('.jd-sbtn')
 t.fill('.jd-form input','लग्नेश')
 t.press('.jd-form input','Enter')
 t.click('.jd-res a[href*="revision"]')
 t.wait_for_load_state("load")
 t.wait_for_function("()=>document.querySelector('#find')?.value==='लग्नेश'")
 assert t.input_value('#find')=='लग्नेश'
 t.select_option('#scope','case')
 t.fill('#find','F०२५')
 t.click('#results a[href="../practical/#F025"]')
 t.fill('textarea','मेरो तर्क')
 t.click('#star')
 t.click('#themeToggle')
 theme=t.evaluate('document.documentElement.dataset.theme')
 t.click('.learn-nav a[href$="#dashboard"]')
 t.wait_for_selector('#progress progress')
 assert theme==t.evaluate('document.documentElement.dataset.theme')
 t.click("#review-links details summary")
 t.wait_for_selector('#review-links a[href$="F025"]')
 assert '1/600' in t.inner_text('#progress')
 t.evaluate("document.querySelector('[data-week]').click()")
 t.goto(base+'course.html')
 t.wait_for_selector('.hub-resume[href$="#week-2"]')
 t.click('.hub-resume')
 t.wait_for_selector('#week-2[open]')
 assert t.evaluate("""()=>{
  const labs=document.querySelectorAll('.weekly-lab')
  if(labs.length!==15)return false
  for(const lab of labs){
   const buttons=lab.querySelectorAll('button')
   if(buttons.length!==3)return false
   let correct=0
   for(const btn of buttons){
    btn.click()
    if(lab.querySelector('[role=status]').textContent.startsWith('सही।'))correct++
   }
   if(correct!==1)return false
  }
  return true
 }""")
 print("15 weekly drills, 45 answer outcomes passed")
 assert not errors,errors
 print('Search handoff, case filter, Nepali digits, bookmark, theme, dashboard and week resume passed')
