"""Run from repo root with Python Playwright and system Chromium."""
import json, threading, http.server, pathlib
from playwright.sync_api import sync_playwright

class Handler(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*args): pass

def launch(p):
    server=http.server.ThreadingHTTPServer(('127.0.0.1',0),Handler)
    threading.Thread(target=server.serve_forever,daemon=True).start()
    browser=p.chromium.launch(executable_path='/usr/bin/chromium')
    page=browser.new_page(locale='ne-NP', service_workers='block')
    page.on('pageerror',lambda e: print(e))
    return browser,page,'http://127.0.0.1:%s/'%server.server_port

if __name__=='__main__':
 with sync_playwright() as p:
    browser,page,url=launch(p)
    # Expose internal functions only inside this isolated generation session.
    page.route('**/v2/app.js',lambda r:r.fulfill(body=pathlib.Path('kundali/assets/v2/app.js').read_text()+'''
    window.generateCases=async()=>{
      const rows=[]
      const sample=await computeChart({mode:'auto',calendar:'ad',date:'2026-04-14',time:'12:00:00',zone:'Asia/Kathmandu',lat:'27.7172',lon:'85.3240',ayan:'lahiri',node:'mean',riseMode:'auto'},'काठमाडौँ')
      for(let i=0;rows.length<120 && i<3000;i++){
        const h=Math.floor(rows.length/10), slot=rows.length%10
        const date=isoDate(new Date(Date.UTC(1987,0,1+((i*137)%6701))))
        const time=formatClockAscii(28800+(i*1723)%50400)
        const record={mode:'auto',calendar:'ad',date,time,zone:'Asia/Kathmandu',lat:'27.7172',lon:'85.3240',ayan:'lahiri',node:'mean',riseMode:'auto'}
        const {dates,rise,period,position}=await computeChart(record,'काठमाडौँ')
        const a=position.concat(mod(position[8]+cycle/2,cycle))
        const s=a.map(x=>Math.floor(x/signSize)), target=(s[0]+h)%12
        if(slot<4&&!s.slice(1,8).includes(target))continue
        if(slot>=4&&slot<7&&!s.slice(1,8).some((x,k)=>s.slice(1,k+1).includes(x)))continue
        if(slot>=7&&s[rulers[target]+1]===d9Sign(a[rulers[target]+1]))continue
        if(calendars({calendar:'bs',bsDate:dates.bs}).ad!==date)throw Error(date)
        const step=Math.floor(a[2]/padaSize)
        rows.push({transit:sample.position,date,time,bs:dates.bs,weekday:weekdays[new Date(dates.day).getUTCDay()],sunrise:formatClockAscii(rise.local),ishta:duration(rise.elapsed),a,nak:nakshatras[Math.floor(step/4)].name,pada:step%4+1,elapsed:period.elapsed,total:period.total})
      }
      return rows
    }''',content_type='text/javascript'))
    page.goto(url+'kundali/')
    page.wait_for_function('()=>!!window.generateCases',timeout=8000)
    rows=page.evaluate('generateCases()')
    assert len(rows)==120
    pathlib.Path('practical/births.json').write_text(json.dumps(rows,ensure_ascii=False,indent=1))
