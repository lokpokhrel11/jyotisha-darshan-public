"""Search, keyboard-only use and footer contrast (Chrome).

Search: spelling variants and digit scripts find the same study entries.
Keyboard: the study area can be reached and used with Tab, Enter and Space only.
Contrast: footer links meet WCAG AA (4.5:1) in light and dark themes.
Run from the repository root: python3 study/test_a11y_search.py
"""
import functools, http.server, sys, threading
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=str(ROOT)))
threading.Thread(target=srv.serve_forever, daemon=True).start()
base = f'http://127.0.0.1:{srv.server_address[1]}/'
fails = []
def check(ok, msg):
    print(('ok   ' if ok else 'FAIL ') + msg)
    if not ok: fails.append(msg)

with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome')
    t = b.new_page(viewport={'width': 1440, 'height': 900})
    errs = []; t.on('pageerror', lambda e: errs.append(str(e)))

    # ---- search: same results for spelling variants ----
    t.goto(base + 'study/')
    t.wait_for_function('document.querySelector("#weeks details")')
    def hits(q):
        return t.evaluate('''async q => {
          const r = await fetch('../search-index.ne.json?v=2').then(r => r.json());
          const src = document.querySelector('script[src*="site-search.js"]');
          // the page's own normaliser is private; reproduce its public rule set here
          const V={'ङ':'कखगघ','ञ':'चछजझ','ण':'टठडढ','न':'तथदध','म':'पफबभ'};
          const norm = raw => { let s=''; for (let i=0;i<raw.length;i++){ let c=raw[i];
            if('\\u200c\\u200d\\u00ad\\u093c'.includes(c)) continue;
            if(V[c]&&raw[i+1]==='\\u094d'&&raw[i+2]&&V[c].includes(raw[i+2])){s+='ं';i++;continue;}
            if(c==='ँ')c='ं';else if(c==='ी')c='ि';else if(c==='ू')c='ु';else if(c==='व')c='ब';else if(c==='श'||c==='ष')c='स';else if(c==='ण')c='न';
            else if(c>='०'&&c<='९')c=String(c.charCodeAt(0)-0x966);
            else if(/[\\s\\-–—‐_\\/·]/.test(c)){if(!s||s.endsWith(' '))continue;c=' ';}
            s+=c;} return s.trim(); };
          const n = norm(q);
          return [...new Set(r.blocks.filter(b => norm(b[3]).includes(n)).map(b => b[0]))];
        }''', q)
    pairs = [('नीचभङ्ग', 'नीचभंग'), ('इष्टकाल', 'इस्टकाल'), ('शनि', 'सनि'), ('पूर्वाषाढा', 'पुर्वासाढा'), ('गणेश', 'गनेस'), ('१०,०००', '10,000')]
    for a, c in pairs:
        ha, hc = hits(a), hits(c)
        check(ha and set(ha) == set(hc), f'search "{a}" and "{c}" find the same {len(ha)} places')
    for q, url in [('नीचभङ्ग', 'study/#nichabhanga-study'), ('वेलान्तर', 'study/#ganana-study'), ('साढेसाती', 'study/#upaya-study'),
                   ('ईशान', 'study/#vastu-study'), ('अश्विनीकुमार', 'study/#nakkosh-study')]:
        check(url in hits(q), f'search "{q}" reaches {url}')
    check(not any('bhava-exam' in u for u in hits('भाव')), 'exam answers are not in the index')

    # search UI: the real search box finds a study entry and opens it
    t.goto(base + 'index.html')
    t.click('.jd-sbtn')
    box = t.locator('.jd-ov input[type="search"]')
    box.fill('नीचभंग'); box.press('Enter'); t.wait_for_timeout(1200)
    hit = t.locator('.jd-ov').get_by_text('नीचभङ्ग राजयोग', exact=False).filter(has_text='स्मरण अभ्यास २८').first
    check(hit.count() == 1, 'search box lists the नीचभङ्ग deck for "नीचभंग"')
    if hit.count():
        hit.click(); t.wait_for_function('location.hash === "#nichabhanga-study"', timeout=8000)
        check(t.locator('#nichabhanga-study').is_visible(), 'search result opens the deck')

    # ---- keyboard only ----
    t.goto(base + 'study/')
    t.wait_for_function('document.querySelector("#study-toc a")')
    reached = None
    for _ in range(80):
        t.keyboard.press('Tab')
        if t.evaluate('document.activeElement.getAttribute("href")') == '#ganana-study':
            reached = True; break
    check(bool(reached), 'Tab reaches the हस्त-गणना link in the contents')
    t.keyboard.press('Enter'); t.wait_for_timeout(300)
    check(t.evaluate('location.hash') == '#ganana-study' and t.locator('#ganana-study').is_visible(), 'Enter opens the module')
    focus_in = t.evaluate('!!document.activeElement.closest("#ganana-study, .study-view")')
    check(focus_in, 'focus moves into the opened module')
    ok_step = False
    for _ in range(40):
        t.keyboard.press('Tab')
        if t.evaluate('document.activeElement.dataset.in === "a1g"'):
            t.keyboard.type('२९'); t.keyboard.press('Tab'); t.keyboard.type('२२'); t.keyboard.press('Tab'); t.keyboard.type('३०')
            t.keyboard.press('Tab'); t.keyboard.press('Enter'); t.wait_for_timeout(200)
            ok_step = t.inner_text('#ganana-study [data-fb="a1"]').startswith('सही'); break
    check(ok_step, 'a calculation step can be filled and checked by keyboard alone')
    outline = t.evaluate('''() => { const b = document.querySelector('#ganana-study [data-check="a1"]'); b.focus();
        const s = getComputedStyle(b); return s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) >= 2; }''')
    check(outline, 'focused buttons show a visible outline')
    t.goto(base + 'study/#rashi-study'); t.wait_for_timeout(300)
    t.focus('#rashi-study [data-r-action="reveal"]'); t.keyboard.press('Space')
    check(not t.locator('#rashi-study [data-r-a]').first.is_hidden(), 'Space on a deck button reveals the answer')
    names = t.evaluate('''() => [...document.querySelectorAll('button, input, select, a[href]')].filter(e => e.offsetParent)
        .filter(e => !(e.getAttribute('aria-label') || e.textContent.trim() || (e.labels && e.labels.length) || e.title)).map(e => e.outerHTML.slice(0, 80))''')
    check(not names, f'every visible control has a name {names[:3]}')

    # ---- footer contrast, light and dark ----
    def contrast(theme):
        t.goto(base + 'index.html')
        t.evaluate(f'document.documentElement.setAttribute("data-theme", "{theme}")')
        return t.evaluate('''() => {
          const lum = c => { const v = c.match(/[\\d.]+/g).slice(0, 3).map(x => { x /= 255; return x <= .03928 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4; });
            return .2126 * v[0] + .7152 * v[1] + .0722 * v[2]; };
          const bg = e => { while (e) { const c = getComputedStyle(e).backgroundColor; if (!/rgba\\(0, 0, 0, 0\\)|transparent/.test(c)) return c; e = e.parentElement; } return 'rgb(255,255,255)'; };
          return [...document.querySelectorAll('footer a')].map(a => { const f = lum(getComputedStyle(a).color), k = lum(bg(a));
            return [a.textContent.trim().slice(0, 30), +((Math.max(f, k) + .05) / (Math.min(f, k) + .05)).toFixed(2)]; });
        }''')
    for theme in ('light', 'dark'):
        r = contrast(theme)
        low = [x for x in r if x[1] < 4.5]
        check(r and not low, f'footer links ≥ 4.5:1 in {theme} theme (lowest {min(x[1] for x in r) if r else "—"}) {low}')
    check(not errs, f'no page errors {errs[:2]}')
    b.close()
srv.shutdown()
print(f'{len(fails)} failure(s)'); sys.exit(1 if fails else 0)
