"""Hub-level browser checks for study/ (routing, layout, storage robustness).

Complements study/test.py (content, counts and scoring). Run from the
repository root:  python -B study/test_hub.py
Serves the checkout at the root and beneath /jyotisha-darshan-public/ as on
GitHub Pages. Needs Python Playwright and Chromium/Chrome (CHROME_PATH).
Writes nothing into the repository.
"""
import functools, http.server, os, shutil, socketserver, sys, tempfile, threading
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CHROME = os.environ.get('CHROME_PATH') or next((p for p in ('/usr/bin/chromium', '/usr/bin/google-chrome') if os.path.exists(p)), None)
WEEKS = [f'week-{n}' for n in range(1, 16)]
MODULES = ['rashi-study', 'graha-bala-study', 'nakshatra-study', 'yoga-study', 'dasha-study', 'gochar-study', 'upaya-study', 'vastu-study', 'nakkosh-study', 'nichabhanga-study', 'ganana-study'] + [f'bhava-study-{h}' for h in range(1, 13)] + ['bhava-exam', 'source-audit']
failures = []


def check(cond, msg):
    print(('PASS ' if cond else 'FAIL ') + msg)
    if not cond:
        failures.append(msg)


def serve(directory):
    class Quiet(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a):
            pass
    httpd = socketserver.TCPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=directory))
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    return httpd, httpd.server_address[1]


def run(base, browser, full):
    ctx = browser.new_context(viewport={'width': 1440, 'height': 900})
    pg = ctx.new_page()
    errors = []
    pg.on('pageerror', lambda e: errors.append(str(e)))
    pg.on('response', lambda r: r.status >= 400 and errors.append(f'{r.status} {r.url}'))
    visible_views = lambda: pg.evaluate("[...document.querySelectorAll('.study-view')].filter(v=>!v.hidden).map(v=>v.dataset.view)")
    visible_weeks = lambda: pg.evaluate("[...document.querySelectorAll('#weeks>details')].filter(d=>!d.hidden).map(d=>d.id)")

    pg.goto(base + 'study/', wait_until='networkidle')
    check(visible_views() == ['dashboard'], f'{base}: bare study/ opens the dashboard view only')
    targets = (['dashboard', 'revision', 'curriculum'] + WEEKS + MODULES) if full else ['week-3', 'bhava-study-2', 'bhava-exam']
    for t in targets:
        pg.evaluate(f"location.hash='{t}'")
        pg.wait_for_timeout(30)
        v = visible_views()
        if t.startswith('week-'):
            ok = v == ['weeks'] and visible_weeks() == [t] and pg.evaluate(f"document.getElementById('{t}').open")
        elif t == 'curriculum':
            ok = v == ['weeks'] and len(visible_weeks()) == 15
        elif t in MODULES:
            ok = v == [t] and pg.evaluate(f"document.getElementById('{t}').open")
        else:
            ok = v == [t]
        check(ok, f'{base}: #{t} shows only its view' + (' and opens it' if t in MODULES or t.startswith('week-') else ''))
        if t in MODULES or t.startswith('week-'):
            check(pg.evaluate(f"document.activeElement===document.querySelector('#{t} > summary')"), f'#{t}: focus moves to its heading')
            check(pg.evaluate(f"document.querySelector('#study-toc a[aria-current=page]')?.dataset.target==='{t}'"), f'#{t}: contents column marks it current')
    if full:
        pg.evaluate("location.hash='nonexistent'"); pg.wait_for_timeout(30)
        check(visible_views() == ['dashboard'], 'unknown fragment falls back to the dashboard')
        pg.evaluate("location.hash='week-3'"); pg.wait_for_timeout(30)
        pg.evaluate("location.hash='bhava-study-5'"); pg.wait_for_timeout(30)
        pg.go_back(); pg.wait_for_timeout(80)
        check(visible_weeks() == ['week-3'] and visible_views() == ['weeks'], 'Back returns to the previous view')
        pg.go_forward(); pg.wait_for_timeout(80)
        check(visible_views() == ['bhava-study-5'], 'Forward returns to the next view')
        # picker navigates
        pg.set_viewport_size({'width': 390, 'height': 844})
        pg.select_option('#study-picker', 'week-7'); pg.wait_for_timeout(60)
        check(visible_weeks() == ['week-7'], 'phone picker opens the chosen week')
        pg.set_viewport_size({'width': 1440, 'height': 900})
        # every week has the required parts and a next step
        for w in WEEKS:
            h3 = pg.evaluate(f"[...document.querySelectorAll('#{w} h3')].map(h=>h.textContent)")
            need = ['यो हप्ता के सिक्ने', 'पढ्ने खण्ड', 'समाधानसहितको उदाहरण', 'आफैँ जाँच', 'अभ्यास र गणक', 'पुनरावृत्ति']
            check(all(n in h3 for n in need), f'#{w}: objectives, reading, worked example, self-check, practice and revision present')
            check(pg.locator(f'#{w} .pager a').count() >= 1 and pg.locator(f'#{w} [data-week]').count() == 1, f'#{w}: completion control and next step present')
        # model answers stay hidden until asked for
        check(pg.evaluate("[...document.querySelectorAll('#weeks .card details')].every(d=>!d.open)"), 'week model answers start closed')
        # storage robustness
        for bad in ["'{broken'", "'null'", "'5'", "'[1,2'"]:
            pg.evaluate(f"localStorage.setItem('jd-weeks-173-v1',{bad});localStorage.setItem('jd-exam-stats-v1',{bad});localStorage.setItem('jd-practical-v1',{bad});localStorage.setItem('jd-study-bhava2-v1',{bad})")
            n = len(errors)
            pg.reload(wait_until='networkidle'); pg.wait_for_timeout(80)
            check(len(errors) == n and pg.inner_text('#progress').strip() != '', f'stored value {bad} in every key: dashboard still renders without errors')
        pg.evaluate("localStorage.clear()")
        # storage unavailable (private mode style): page still works
        ctx2 = browser.new_context()
        ctx2.add_init_script("Object.defineProperty(window,'localStorage',{get(){throw new DOMException('denied','SecurityError')}})")
        p2 = ctx2.new_page(); e2 = []
        p2.on('pageerror', lambda e: e2.append(str(e)))
        p2.goto(base + 'study/#week-2', wait_until='networkidle')
        check(p2.evaluate("!document.getElementById('week-2').hidden && document.getElementById('week-2').open"), 'with storage blocked the hub still routes')
        print(f'INFO page errors with storage blocked: {len(e2)}' + (f' (first: {e2[0][:120]})' if e2 else ''))
        ctx2.close()
        # homepage learning group
        pg.goto(base + 'index.html', wait_until='networkidle')
        labels = pg.evaluate("[...document.querySelectorAll('.learn-hub a strong')].map(a=>a.textContent)")
        check(all(k in labels for k in ['अध्ययन', '१५ हप्ता', 'स्मरण', 'परीक्षा', 'चिना अभ्यास', 'गणक', 'मेरो प्रगति']), 'homepage group exposes अध्ययन, १५ हप्ता, स्मरण, परीक्षा, चिना अभ्यास, गणक, मेरो प्रगति')
        # layout at four widths
        for w in (360, 390, 768, 1440):
            pg.set_viewport_size({'width': w, 'height': 860})
            for v in ['dashboard', 'week-5', 'bhava-study-7', 'bhava-exam', 'revision']:
                pg.goto(base + f'study/#{v}', wait_until='networkidle')
                over = pg.evaluate('document.documentElement.scrollWidth - innerWidth')
                picker = pg.evaluate("getComputedStyle(document.querySelector('.study-pick')).display!=='none'")
                side = pg.evaluate("getComputedStyle(document.querySelector('.study-side')).display!=='none'")
                small = pg.evaluate("""[...document.querySelectorAll('#study-main button, #study-main select, #study-main summary, .week-actions label')]
                    .filter(b=>b.offsetParent&&!b.closest('[hidden]')).filter(b=>b.getBoundingClientRect().height<43.5).map(b=>b.tagName+':'+b.textContent.slice(0,20))""")
                check(over <= 0, f'{w}px #{v}: no horizontal overflow')
                check((picker and not side) if w < 1024 else (side and not picker), f'{w}px #{v}: {"picker" if w < 1024 else "contents column"} shown')
                check(not small, f'{w}px #{v}: visible controls at least 44 px tall' + ('' if not small else f' ({len(small)} smaller, e.g. {small[:3]})'))
                top = pg.evaluate("document.querySelector('.study-pick').getBoundingClientRect().top")
                if w < 1024:
                    check(top < 400, f'{w}px #{v}: picker visible near the top on load')
    check(not errors, f'{base}: no page errors or failed requests' + ('' if not errors else ': ' + '; '.join(errors[:3])))
    ctx.close()


def main():
    tmp = tempfile.mkdtemp()
    try:
        os.symlink(ROOT, os.path.join(tmp, 'jyotisha-darshan-public'))
        a, ap = serve(ROOT)
        b, bp = serve(tmp)
        with sync_playwright() as p:
            br = p.chromium.launch(executable_path=CHROME) if CHROME else p.chromium.launch()
            run(f'http://127.0.0.1:{ap}/', br, True)
            run(f'http://127.0.0.1:{bp}/jyotisha-darshan-public/', br, False)
            br.close()
        a.shutdown(); b.shutdown()
    finally:
        shutil.rmtree(tmp, ignore_errors=True)
    print(f'\n{len(failures)} failure(s)')
    sys.exit(1 if failures else 0)


if __name__ == '__main__':
    main()
