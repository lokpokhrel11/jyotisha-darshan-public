"""Phase A checks: six areas, phone bottom bar, मेरो प्रगति page, backup and restore,
no overflow from 320 px, dark-mode button contrast.
Run from the repository root: python3 study/test_phase_a.py"""
import functools, http.server, json, sys, threading
from pathlib import Path
from playwright.sync_api import sync_playwright
ROOT = Path(__file__).resolve().parent.parent
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=str(ROOT)))
threading.Thread(target=srv.serve_forever, daemon=True).start()
url = f'http://127.0.0.1:{srv.server_address[1]}/study/'
fails = []
def check(ok, msg):
    print(('ok   ' if ok else 'FAIL ') + msg)
    if not ok: fails.append(msg)
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome')
    ctx = b.new_context(viewport={'width': 1440, 'height': 900}, accept_downloads=True)
    t = ctx.new_page(); errs = []; t.on('pageerror', lambda e: errs.append(str(e)))
    t.goto(url); t.wait_for_function('document.querySelector("#study-toc details")')
    check(t.locator('#study-toc details.toc-group').count() == 6, 'contents column has six areas')
    check(t.locator('#study-toc a[data-target]').count() >= 30, 'every destination still listed')
    check(not t.locator('.study-tabbar').is_visible(), 'bottom bar hidden on desktop')
    # progress page with real data, then backup → wipe → restore
    t.evaluate("localStorage.setItem('jd-weeks-173-v1', JSON.stringify({1:true,2:true})); localStorage.setItem('jd-rashi-v1', JSON.stringify({0:true,1:false})); localStorage.setItem('jd-exam-stats-v1', JSON.stringify({a:{correct:3,total:4}})); localStorage.setItem('other-site-key','x')")
    t.goto(url + '#my-progress'); t.wait_for_selector('#progress-summary .stat')
    txt = t.inner_text('#progress-summary')
    check('२/१५' in txt and '७५%' in txt, 'progress page shows weeks and exam score from storage')
    with t.expect_download() as d: t.click('#backup-save')
    path = d.value.path(); data = json.load(open(path, encoding='utf-8'))
    check(data['app'] == 'jyotisha-darshan-study' and data['version'] == 1 and 'jd-rashi-v1' in data['data'] and 'other-site-key' not in data['data'], 'backup file is versioned and holds only study keys')
    t.evaluate("localStorage.clear()"); t.reload(); t.wait_for_selector('#progress-summary .stat')
    check('०/१५' in t.inner_text('#progress-summary'), 'cleared storage shows empty progress, nothing invented')
    t.once('dialog', lambda dl: dl.accept())
    t.set_input_files('#backup-load', path); t.wait_for_timeout(1500); t.wait_for_selector('#progress-summary .stat')
    check(t.evaluate("JSON.parse(localStorage.getItem('jd-weeks-173-v1'))['2']") is True, 'restore brings progress back')
    bad = Path('/tmp/not-backup.json'); bad.write_text('{"app":"x","data":{}}')
    t.set_input_files('#backup-load', str(bad)); t.wait_for_timeout(300)
    check('होइन' in t.inner_text('#backup-msg'), 'a foreign file is refused')
    # phone: bottom bar
    for w in (320, 390, 768):
        m = ctx.new_page(); m.set_viewport_size({'width': w, 'height': 800})
        m.goto(url + '#rashi-study'); m.wait_for_timeout(400)
        bar = m.locator('.study-tabbar a')
        check(bar.count() == 6 and m.locator('.study-tabbar').is_visible(), f'{w}px: six-item bottom bar visible')
        check(m.locator('.study-tabbar a[aria-current="page"]').get_attribute('data-area') == 'recall', f'{w}px: current area marked')
        small = m.evaluate("[...document.querySelectorAll('.study-tabbar a')].filter(a=>a.getBoundingClientRect().height<44).length")
        check(small == 0, f'{w}px: bar targets at least 44px tall')
        hb = m.evaluate("document.querySelector('.study-tabbar').getBoundingClientRect().height")
        check(40 <= hb <= 90, f'{w}px: bar is a thin strip ({hb:.0f}px), not covering the page')
        check(not m.evaluate('document.documentElement.scrollWidth > innerWidth + 1'), f'{w}px: no horizontal overflow')
        m.click('.study-tabbar a[data-area="exam"]'); m.wait_for_timeout(300)
        check(m.evaluate('location.hash') == '#bhava-exam' and m.locator('#bhava-exam').is_visible(), f'{w}px: bar opens परीक्षा')
        m.close()
    # dark mode: maroon button contrast
    t.goto(url); t.evaluate("document.documentElement.setAttribute('data-theme','dark')"); t.wait_for_selector('.home-btn.primary')
    ratio = t.evaluate('''() => { const lum = c => { const v = c.match(/[\\d.]+/g).slice(0,3).map(x => { x/=255; return x<=.03928?x/12.92:((x+.055)/1.055)**2.4 }); return .2126*v[0]+.7152*v[1]+.0722*v[2] };
      const s = getComputedStyle(document.querySelector('.home-btn.primary')); const a = lum(s.color), b = lum(s.backgroundColor); return (Math.max(a,b)+.05)/(Math.min(a,b)+.05) }''')
    check(ratio >= 4.5, f'dark-mode primary button contrast {ratio:.2f}:1')
    check(not errs, f'no page errors {errs[:2]}')
    b.close()
srv.shutdown(); print(f'{len(fails)} failure(s)'); sys.exit(1 if fails else 0)
