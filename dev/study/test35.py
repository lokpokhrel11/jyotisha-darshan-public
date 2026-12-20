from pathlib import Path
from playwright.sync_api import sync_playwright
import sys,json,threading
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
class Serve(SimpleHTTPRequestHandler):
    def log_message(self,*args):pass
http=ThreadingHTTPServer(('127.0.0.1',0),Serve)
threading.Thread(target=http.serve_forever,daemon=True).start()
root=f'http://127.0.0.1:{http.server_port}/study/notes/'
private=Path(sys.argv[1]).resolve()
bank=json.load(open('study/notes/extra.json'))
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/chromium')
    t=b.new_page()
    errors=[]
    t.on('pageerror',lambda e:errors.append(str(e)))
    def check():
        for w in (360,390,768,1440):
            t.set_viewport_size(dict(width=w,height=790))
            assert t.evaluate('document.documentElement.scrollWidth<=innerWidth'),w
    t.goto(root+'?set=extra')
    t.wait_for_selector('#list option',state='attached')
    check()
    got=t.evaluate("""()=>Array.from(document.querySelector('#list').options,opt=>{
      const el=id=>document.getElementById(id)
      el('list').value=opt.value;el('list').dispatchEvent(new Event('change'))
      if(!el('answer').hidden)throw Error('visible')
      el('show').click()
      if(el('answer').hidden)throw Error('invisible')
      return [el('question').textContent,el('reason').textContent]
    })""")
    assert got==[[x['q'],x['a']+' स्रोत खण्ड — '+x['ref']] for x in bank]
    print('All',len(got),'extra prompts and answer visibility match the dataset')
    t.fill('#find','१६९')
    assert t.locator('#list option').count()==sum('P169.' in x['ref'] for x in bank)
    t.goto(root+'?set=extra&open=1')
    t.wait_for_function("document.querySelector('#category').value==='खुला प्रश्न'")
    t.goto(root+'library.html')
    t.wait_for_selector('#pick option',state='attached')
    assert t.locator('#pick option').count()==len(bank)+173+360
    check()
    t.fill('#query','P062.005')
    assert t.locator('#pick option').count()
    t.fill('#query','')
    t.set_input_files('#input',str(private/'source35.json'))
    t.wait_for_function("document.querySelector('#status').textContent.startsWith('निजी पाठ')",timeout=60000)
    n=len(json.load(open(private/'library.json'))['units'])
    assert t.locator('#pick option').count()==n+len(bank)+173+360
    t.select_option('#kind','तालिका')
    check()
    count=t.evaluate("""()=>Array.from(document.querySelector('#pick').options,opt=>{
      const el=id=>document.getElementById(id)
      el('pick').value=opt.value;el('pick').dispatchEvent(new Event('change'))
      if(el('practice').hidden)return 0
      if(!el('solution').hidden)throw Error('visible')
      el('reveal').click()
      if(el('solution').hidden||!el('solution').querySelector('dd'))throw Error('no answer')
      return 1
    }).reduce((a,b)=>a+b,0)""")
    print(count,'table rows have active recall with reveal')
    t.select_option('#page','132')
    t.fill('#query','P132.026')
    t.fill('#draft','८ र ९')
    t.check('#flag')
    t.click('#reveal')
    assert '८,०००' in t.inner_text('#solution')
    assert '९,०००' in t.inner_text('#solution')
    t.click('#original summary')
    t.wait_for_function("document.querySelector('#photo img')?.naturalWidth>0")
    check()
    t.fill('#query','')
    t.check('#marked')
    assert t.locator('#pick option').count()==1 and t.input_value('#draft')=='८ र ९'
    t.uncheck('#marked')
    t.select_option('#page','')
    t.select_option('#kind','मूल चित्र')
    assert t.locator('#pick option').count()==41
    assert not errors,errors
    print('Private import, exercise filters, page image, notes, bookmarks, image count and 360/390/768/1440 widths passed')
    rules=json.loads(Path('study/notes/conditions.json').read_text())
    for i in range(120):
        ident=f'F{i+1:03}'
        t.goto(root+'?set=conditions&case='+ident)
        t.wait_for_selector('#list option',state='attached')
        outcomes=t.evaluate("""()=>Array.from(document.querySelector('#list').options,opt=>{
            const el=id=>document.getElementById(id)
            el('list').value=opt.value;el('list').dispatchEvent(new Event('change'))
            if(!el('answer').hidden)throw Error('visible')
            el('show').click()
            if(el('answer').hidden)throw Error('invisible')
            return [el('question').textContent,el('reason').textContent]
        })""")
        assert outcomes==[[r['q'],r['a']] for r in rules[i*3:i*3+3]]
    check()
    t.goto(root+'editions.html')
    check()
    assert not errors,errors
    print('120 conditional case routes, 360 reveals and editions layout passed')
    b.close()
http.shutdown()
