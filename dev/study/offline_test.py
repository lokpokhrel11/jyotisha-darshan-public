import csv,sys,json
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(sys.argv[1]).resolve()
rows=list(csv.DictReader((root/'review35.csv').open(encoding='utf-8-sig')))
pending={x['ID'] for x in rows if x['PreviousLink']=='0' and not x['Extra']}
units=json.loads((root/'library.json').read_text())['units']
assert {k for x in units for k in x.get('pending',[])}==pending
assert len(set(x['key'] for x in units))==len(units)
from http.server import HTTPServer,BaseHTTPRequestHandler
import threading
class Single(BaseHTTPRequestHandler):
    def do_GET(self):
        if self.path!='/': return self.send_error(404)
        data=(root/'Study-35.html').read_bytes()
        self.send_response(200)
        self.send_header('Content-Type','text/html')
        self.send_header('Content-Length',str(len(data)))
        self.end_headers()
        self.wfile.write(data)
http=HTTPServer(('127.0.0.1',0),Single)
threading.Thread(target=http.serve_forever,daemon=True).start()
url=f'http://127.0.0.1:{http.server_port}/'
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/chromium')
    t=b.new_page(viewport=dict(width=360,height=790))
    errors=[]
    t.on('pageerror',lambda e:errors.append(str(e)))
    t.on('request',lambda r:errors.append(r.url[:50]) if r.url.startswith('http') and r.url!=url else None)
    t.goto(url,timeout=90000)
    t.context.set_offline(True)
    t.wait_for_selector('#pick option',state='attached')
    t.check('#pending')
    assert t.locator('#pick option').count()==sum(bool(u.get('pending')) for u in units)
    print(len(pending),'remaining IDs match private context queue')
    t.select_option('#kind','पाठ')
    assert t.locator('#solution').is_hidden()
    t.click('#reveal')
    assert t.locator('#solution').is_visible()
    t.click('#jump button:first-child')
    assert not t.is_checked('#pending') and t.locator('#card').is_visible()
    t.fill('#query','F120-')
    assert t.locator('#pick option').count()==3
    assert 'ग्रह · राशि' in t.inner_text('#lesson')
    t.fill('#query','')
    t.select_option('#kind','')
    t.select_option('#page','173')
    t.click('#original summary')
    t.wait_for_function("document.querySelector('#photo img')?.naturalWidth>0")
    assert not errors,errors
    print('Offline file, passage reveal, related exercise, chart positions and page 173 rendered without further HTTP requests')
    b.close()
