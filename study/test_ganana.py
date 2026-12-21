"""Checks for study/ganana.js (हस्त-गणना अभ्यास).

1. Guruji's worked examples reproduce the answers printed in the notes.
2. 500 generated problems of each kind agree with an independent Python solver.
3. Entering the right values marks every step correct; a wrong value is refused;
   progress survives a reload and malformed storage does not break the page.
Run from the repository root: python3 study/test_ganana.py
"""
import functools, http.server, json, random, re, sys, threading
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
ND = '०१२३४५६७८९'
def num(s): return int(''.join(str(ND.index(c)) if c in ND else c for c in s))

# ---- independent solvers (written from the notes, pp. 38–66) ----
def py_A(q):
    if q['dir'] == 'to':
        return {'vip': q['min'] * 150}
    assert q['vip'] % 150 == 0, q
    return {'min': q['vip'] // 150}

def py_B(q):
    b = q['birth']
    if q.get('pre'): plus, b24 = 24, b + 1440
    elif b >= 780: plus, b24 = 12, b
    elif b < 60: plus, b24 = 12, b + 1440
    else: plus, b24 = 0, b
    gs = q['sunrise'] - 4
    sec = abs(q['vel']); m = sec // 60 + (1 if sec % 60 >= 30 else 0)
    vel = -m if q['vel'] < 0 else m
    diff = b24 + vel - gs
    assert 0 <= diff < 1440, q
    return {'plus': plus, 'gs': gs, 'vel': vel, 'diff': diff, 'vip': diff * 150}

def py_C(q):
    if q.get('kshaya'):
        av, nak, bhayat, bhabhog = 3, q['k'] + 1, q['ishta'] - q['e'], q['e2'] - q['e']
    elif q['ishta'] <= q['e']:
        av, nak, bhayat, bhabhog = 1, q['k'], 3600 - q['g'] + q['ishta'], 3600 - q['g'] + q['e']
    else:
        av, nak, bhayat, bhabhog = 2, q['k'] + 1, q['ishta'] - q['e'], 3600 - q['e'] + q['n']
    assert 0 <= bhayat < bhabhog, q
    pada = 1
    while pada < 4 and bhayat * 4 >= pada * bhabhog: pada += 1
    return {'avastha': av, 'nak': nak % 27, 'bhayat': bhayat, 'bhabhog': bhabhog, 'pada': pada}

def book_vip(s):  # "२२ घडी ५२ पला ३० विपला" → vipala
    g = re.search(r'([०-९]+) घडी', s); p = re.search(r'([०-९]+) पला', s); v = re.search(r'([०-९]+) विपला', s)
    return num(g.group(1)) * 3600 + (num(p.group(1)) * 60 if p else 0) + (num(v.group(1)) if v else 0)

def serve():
    class Q(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
    h = functools.partial(Q, directory=str(ROOT))
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), h)
    threading.Thread(target=s.serve_forever, daemon=True).start()
    return s

fails = []
def check(ok, msg):
    if not ok: fails.append(msg); print('FAIL', msg)

srv = serve(); url = f'http://127.0.0.1:{srv.server_address[1]}/study/#ganana-study'
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome')
    pg = b.new_page(viewport={'width': 390, 'height': 900})
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto(url); pg.wait_for_function('window.JDGanana')
    G = pg.evaluate('JSON.parse(JSON.stringify({EX: JDGanana.EX}))')['EX']

    # 1. printed answers
    n = 0
    for q in G['A']:
        r = pg.evaluate('q => JDGanana.solveA(q)', q); py = py_A(q); n += 1
        if q['dir'] == 'to':
            check(r['vip'] == py['vip'] == book_vip(q['book']), f"A {q['label']}: {r} vs {q['book']}")
        else:
            h, m = re.findall(r'[०-९]+', q['book'])
            check(r['min'] == py['min'] == num(h) * 60 + num(m), f"A {q['label']}")
    for q in G['B']:
        r = pg.evaluate('q => JDGanana.solveB(q)', q); py = py_B(q); n += 1
        check(r['vip'] == py['vip'] == book_vip(q['book']), f"B {q['label']}: {r['vip']} vs {book_vip(q['book'])}")
    for q in G['C']:
        r = pg.evaluate('q => JDGanana.solveC(q)', q); py = py_C(q); n += 1
        vals = re.findall(r'([०-९]+)/([०-९]+)', q['book'])
        want = [num(a) * 60 + num(b_) for a, b_ in vals]
        got = [r['bhabhog']] if len(want) == 1 else [r['bhayat'], r['bhabhog']]
        check(got == want and r == py, f"C {q['label']}: {got} vs {want}")
    print(f'{n} worked examples from the notes reproduce the printed answers')

    # 2. generated problems vs independent solver
    for kind, py in (('A', py_A), ('B', py_B), ('C', py_C)):
        res = pg.evaluate('''k => { let s = 20261220; const rnd = () => (s = (s * 1103515245 + 12345) % 2147483648) / 2147483648;
            const out = []; for (let i = 0; i < 500; i++) { const q = JDGanana['make' + k](rnd); out.push([q, JDGanana['solve' + k](q)]); } return out; }''', kind)
        bad = 0
        for q, r in res:
            want = py(q)
            if any(r[k] != v for k, v in want.items()): bad += 1; print('MISMATCH', kind, q, r, want)
            if kind == 'C':
                check(3270 <= want['bhabhog'] <= 3990, f'C bhabhog out of range {q}')
            if kind == 'B':
                check(0 <= want['vip'] < 60 * 3600, f'B ishtakala out of range {q}')
        check(bad == 0, f'{kind}: {bad} mismatches'); print(f'{kind}: 500 generated problems agree with the independent solver')

    # 3. UI: fill right answers for every example in every tab, then one wrong value
    def fill(step, values):
        for k, v in values.items():
            radios = pg.locator(f'#ganana-study input[type=radio][data-in="{k}"][value="{v}"]')
            if radios.count(): radios.first.check(); continue
            pg.fill(f'#ganana-study [data-in="{k}"]', ''.join(ND[int(c)] if c.isdigit() else c for c in str(v)))
        pg.click(f'#ganana-study [data-check="{step}"]')
        return pg.inner_text(f'#ganana-study [data-fb="{step}"]')

    steps = {'A': None, 'B': ['b1', 'b2', 'b3', 'b4', 'b5'], 'C': ['c1', 'c2', 'c3', 'c4', 'c5']}
    total = 0
    for tab in 'ABC':
        pg.click(f'#ganana-study [data-tab="{tab}"]')
        for i, q in enumerate(G[tab]):
            pg.select_option('#ganana-study [data-ex]', str(i))
            if tab == 'A':
                r = py_A(q)
                vals = ({'a1g': r['vip'] // 3600, 'a1p': r['vip'] // 60 % 60, 'a1v': r['vip'] % 60} if q['dir'] == 'to'
                        else {'a1h': r['min'] // 60, 'a1m': r['min'] % 60})
                t = fill('a1', vals); check(t.startswith('सही'), f'UI A {i}: {t}'); total += 1
            elif tab == 'B':
                r = py_B(q)
                want = {'b1': {'b1': r['plus']}, 'b2': {'b2h': r['gs'] // 60, 'b2m': r['gs'] % 60}, 'b3': {'b3m': r['vel']},
                        'b4': {'b4h': r['diff'] // 60, 'b4m': r['diff'] % 60}, 'b5': {'b5g': r['vip'] // 3600, 'b5p': r['vip'] // 60 % 60, 'b5v': r['vip'] % 60}}
                for st in steps['B']:
                    t = fill(st, want[st]); check(t.startswith('सही'), f'UI B {i} {st}: {t}'); total += 1
            else:
                r = py_C(q)
                want = {'c1': {'c1': r['avastha']}, 'c2': {'c2': r['nak']}, 'c3': {'c3g': r['bhayat'] // 60, 'c3p': r['bhayat'] % 60},
                        'c4': {'c4g': r['bhabhog'] // 60, 'c4p': r['bhabhog'] % 60}, 'c5': {'c5n': r['pada']}}
                for st in steps['C']:
                    t = fill(st, want[st]); check(t.startswith('सही'), f'UI C {i} {st}: {t}'); total += 1
    print(f'{total} steps accept the right answer (Nepali digits)')
    pg.click('#ganana-study [data-tab="B"]'); pg.select_option('#ganana-study [data-ex]', '0')
    t = fill('b5', {'b5g': 1, 'b5p': 2, 'b5v': 3}); check(t.startswith('मिलेन'), 'wrong value refused')
    pg.click('#ganana-study [data-show="b4"]'); check('उत्तर' in pg.inner_text('#ganana-study [data-fb="b4"]'), 'show answer')
    pg.click('#ganana-study [data-new]'); check(pg.locator('#ganana-study [data-step="b1"]').count() == 1, 'new problem renders')
    saved = pg.evaluate("JSON.parse(localStorage.getItem('jd-ganana-v1'))")
    check(saved['B']['t'] > 0 and saved['B']['c'] > 0, f'progress saved {saved}')
    pg.reload(); pg.wait_for_function('window.JDGanana')
    check('पहिलो प्रयासमै' in pg.inner_text('#ganana-study [data-score]'), 'progress shown after reload')
    pg.evaluate("localStorage.setItem('jd-ganana-v1','[oops')"); pg.reload(); pg.wait_for_function('window.JDGanana')
    check(pg.locator('#ganana-study [data-step="a1"]').count() == 1, 'malformed storage tolerated')
    for w in (360, 768, 1440):
        pg.set_viewport_size({'width': w, 'height': 900}); pg.click('#ganana-study [data-tab="C"]')
        ow = pg.evaluate('document.documentElement.scrollWidth > innerWidth + 1')
        check(not ow, f'no horizontal overflow at {w}')
    check(not errs, f'page errors {errs}')
    b.close()
srv.shutdown()
print(f'{len(fails)} failure(s)'); sys.exit(1 if fails else 0)
