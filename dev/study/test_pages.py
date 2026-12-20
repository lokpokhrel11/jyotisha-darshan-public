import sys,json
from pathlib import Path
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path='/usr/bin/chromium')
 tab=browser.new_page()
 errors=[]
 tab.on('pageerror',lambda e:errors.append(str(e)))
 tab.goto('http://127.0.0.1:8187/study/notes/#40')
 tab.wait_for_selector('#list option',state='attached')
 for width in (360,390,768,1440):
  tab.set_viewport_size({'width':width,'height':800})
  assert tab.evaluate('document.documentElement.scrollWidth<=innerWidth')
 assert tab.locator('#list').input_value()=='40'
 tab.fill('#draft','२३ घडी')
 tab.check('#mark')
 tab.reload()
 tab.wait_for_function("document.querySelector('#draft').value==='२३ घडी'")
 tab.check('#only')
 assert tab.locator('#list option').count()==1
 tab.uncheck('#only')
 tab.fill('#find','१६०')
 assert tab.locator('#list').input_value()=='160'
 tab.fill('#find','')
 data=json.loads(Path('study/notes/pages.json').read_text())
 actual=tab.evaluate("""()=>Array.from(document.querySelector('#list').options,opt=>{
 const el=id=>document.getElementById(id)
 el('list').value=opt.value;el('list').dispatchEvent(new Event('change'))
 if(!el('answer').hidden)throw Error('answer')
 el('show').click()
 if(el('answer').hidden)throw Error('hidden')
 el('done').click()
 return [el('question').textContent,el('reason').textContent]
 })""")
 assert actual==[[r['q'],r['a']] for r in data]
 print('173 prompts, reveals, self-checks and answers match dataset. Widths 360/390/768/1440, bookmark filter, numeric search and draft persistence passed.')
 if len(sys.argv)>1:
  tab.click('summary')
  tab.set_input_files('#file',str(Path(sys.argv[1]).resolve()))
  tab.wait_for_function("document.querySelector('#source img')?.naturalWidth>0")
  tab.fill('#find','P010.002')
  assert tab.locator('#list').input_value()=='10'
  print('Private source image rendered, source-only ID search passed.')
 assert not errors,errors
