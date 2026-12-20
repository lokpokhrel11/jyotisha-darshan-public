"""Run from the repo with one or more ZIP paths. Only serve files from each ZIP."""
import sys,zipfile,mimetypes
from urllib.parse import urlsplit
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium')
 for path in sys.argv[1:]:
  with zipfile.ZipFile(path) as z:
   assert z.testzip() is None
   assert not any(n.endswith('.pdf') or '/private/' in n for n in z.namelist())
   t=b.new_page(locale='ne-NP',service_workers='block',viewport={'width':390,'height':850})
   errors=[]
   t.on('pageerror',lambda e:errors.append(str(e)))
   def serve(route):
    name=urlsplit(route.request.url).path.strip('/')
    if not name or route.request.url.endswith('/'):name+='/index.html'
    key='jyotisha/'+name.lstrip('/')
    if key not in z.namelist():
     errors.append(key)
     return route.fulfill(status=404,body='')
    route.fulfill(body=z.read(key),content_type=mimetypes.guess_type(key)[0] or 'application/octet-stream')
   t.route('**/*',serve)
   t.goto('https://archive.test/study/')
   assert t.locator('[data-week]').count()==15
   assert t.locator('[data-ng-progress]').count()==12
   # The study-jump list was replaced by the contents column and picker (Claude continuation).
   assert t.locator('#study-toc a').count()>=25 and t.locator('#study-picker option').count()>=25
   t.goto('https://archive.test/practical/#F120')
   t.wait_for_selector('svg',timeout=10000)
   assert t.locator('textarea').count()==5
   assert not errors,errors
   print(path.split('/')[-1],'CRC and Chromium startup passed',flush=True)
   t.close()
 b.close()
