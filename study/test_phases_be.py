"""From repo root: python3 study/test_phases_be.py"""
import json
import sys
sys.path.insert(0, 'practical')
from generate import launch, sync_playwright

with sync_playwright() as p:
    browser, page, base = launch(p)
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.set_default_timeout(12000)
    page.set_viewport_size({'width': 320, 'height': 800})
    page.goto(base+'study/')
    def stored(key):
        return page.evaluate('k=>JSON.parse(localStorage.getItem(k))', 'jd-'+key+'-v1')
    def route(name):
        page.evaluate('name=>JDStudyShow(name)',name)
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),name
    page.evaluate("""() => {
        localStorage['jd-rashi-v1']='{"0":true,"1":false}';
        localStorage['jd-lord-1-v1']='{"reverse2":false}';
        localStorage['jd-checked-v1']='{"A":{"correct":0,"total":4},"B":{"correct":2,"total":5}}';
    }""")
    page.reload()
    state=stored('srs')
    assert state['rashi:0']['reps']==1 and state['rashi:1']['due']==state['rashi:1']['last']
    assert 'lord-1:reverse2' in state
    assert stored('rashi')=={'0':True,'1':False}
    page.reload()
    assert stored('srs')==state
    assert page.evaluate("""()=>{
      const day=86400000;
      const first=[1,2,3,4].map(g=>JD.schedule(null,g,0));
      return first.map(s=>s.due).join()===[600000,day,3*day,7*day].join()
        && !JD.schedule(first[3],3,7*day-1).retained
        && JD.schedule(first[3],3,7*day).retained
        && !JD.schedule(first[3],1,7*day).retained;
    }""")
    assert 'B · ४०%' in page.inner_text('#home') and 'A ·' not in page.inner_text('#home')
    page.locator('#home .jd-panel button').first.click()
    page.locator('#home button',has_text='उत्तर हेर्नुहोस्').click()
    page.locator('#home button',has_text='सम्झिएँ').click()
    assert sum(v['streak'] for v in stored('mistakes').values())==1
    route('rashi-study')
    deck=page.locator('#rashi-study')
    deck.locator('summary',has_text='चिनो र टिपोट').click()
    deck.locator('textarea').fill('परीक्षण <script>')
    deck.locator('button',has_text='चिनो राख्नुहोस्').click()
    assert stored('notes')['rashi:0']['star']
    deck.locator('[data-r-action=reveal]').click()
    deck.locator('button',has_text='सजिलो').click()
    assert stored('srs')['rashi:0']['reps']==2
    deck.locator('[data-r-action=reveal]').click()
    deck.locator('[data-r-action=missed]').click()
    for n in range(2):
        route('dashboard')
        page.locator('#home summary',has_text='गल्ती पुस्तिका').click()
        page.locator('#home details a',has_text=stored('mistakes')['rashi:1']['title']).first.click()
        deck.locator('[data-r-action=reveal]').click()
        deck.locator('[data-r-action=known]').click()
    assert 'rashi:1' not in stored('mistakes')
    route('ganana-study')
    page.click('[data-tab=B]')
    page.click('[data-new]')
    given=page.inner_text('.g-given')
    page.locator('[data-in=b1]').first.check()
    page.click('[data-check=b1]')
    if 'calc:b1' not in stored('mistakes'):
        page.locator('[data-in=b3m]').fill('999')
        page.click('[data-check=b3]')
    calc=next(k for k in stored('mistakes') if k.startswith('calc:'))
    route('dashboard')
    page.locator('#home summary',has_text='गल्ती पुस्तिका').click()
    page.locator('#home details a',has_text=stored('mistakes')[calc]['title']).click()
    assert page.inner_text('.g-given')==given
    route('bhava-exam')
    page.evaluate("JD.retryExam('rashi-0')")
    page.click('#bhava-exam [data-reveal]')
    page.click('#bhava-exam [data-missed]')
    assert 'exam:rashi-0' in stored('mistakes')
    route('diagrams')
    page.select_option('#jd-planet','2')
    assert '४、 ७、 ८' in page.inner_text('.jd-chart + p')
    assert page.locator('.jd-wheels g').count()==39
    assert page.locator('.jd-line button').count()==9
    assert page.locator('.jd-steps').count()==15
    route('week-1')
    page.locator('#week-1 .jd-steps button').last.click()
    page.reload()
    assert page.locator('#week-1 .jd-steps button').last.get_attribute('aria-pressed')=='true'
    route('my-progress')
    with page.expect_download() as download:
        page.click('#backup-save')
    path=download.value.path()
    before=json.loads(path.read_text())['data']
    page.evaluate('localStorage.clear()')
    page.reload()
    page.once('dialog',lambda d:d.accept())
    with page.expect_navigation():
        page.set_input_files('#backup-load',path)
    for key in ['srs','notes','mistakes','checked']:
        assert stored(key)==json.loads(before['jd-'+key+'-v1'])
    assert not errors,errors
    print('Migration, scheduling, notebook, notes, diagrams, units and backup passed')
    browser.close()
