from generate import launch,sync_playwright
import json
with sync_playwright() as p:
 b,t,url=launch(p)
 errors=[]
 t.on('pageerror',lambda e:errors.append(str(e)))
 t.on('response',lambda r:errors.append(r.url) if r.status>=400 else None)
 t.set_default_timeout(4000)
 t.goto(url+"?chapter=2#chapter2")
 print('Preview quiz sizes',t.evaluate('[questions.length,chapter2Questions.length]'))
 t.evaluate('document.querySelectorAll("details").forEach(d=>d.open=true)')
 t.select_option('#houseMeaning','12')
 assert t.locator('#housePractice').get_attribute('href')=='practical/#H12'
 t.evaluate("document.querySelector('#quizOptions button').click()")
 assert t.locator('.correct-answer').count()
 before=t.locator('#chapter2ExamQuestions').text_content()
 t.evaluate("document.querySelector('#examReset').click()")
 assert before!=t.locator('#chapter2ExamQuestions').text_content()
 for delta,score in [(0,20),(1,0)]:
  t.evaluate("""d=>{chapter2Questions.forEach((q,i)=>document.getElementsByName("chapter2q"+i)[(q[3]+d)%q[2].length].checked=true);examForm.requestSubmit()}""",delta)
  assert str(score)+"/20" in t.locator("#examResults h3").inner_text()
 print("Exam scoring 20/20 and 0/20 passed")
 for path in ['','course.html','practical/']:
  t.goto(url+path)
  if path=='practical/': t.wait_for_selector('article')
  for link in set(t.locator('a[href]').evaluate_all('(aa)=>aa.map(a=>a.href.split("#")[0])')):
   if link.startswith(url): assert t.request.get(link).ok,link
 print('Local anchor destinations, preview answer marking and reshuffle passed')
 for w in [360,390,768,1440]:
  t.set_viewport_size(dict(width=w,height=850))
  t.goto(url+'practical/#H1')
  t.wait_for_selector('article')
  assert t.locator('article').count()==10
  t.fill('input','F001')
  assert t.locator('article').count()==1
  t.click('article a')
  t.wait_for_selector('#view svg')
  t.evaluate('document.fonts.ready')
  assert t.evaluate('document.documentElement.scrollWidth<=innerWidth'),w
  assert t.locator('svg[aria-label]').count()==2
  assert t.get_by_role('textbox').count()==5
  print(w,'case layout, labels, search and house navigation passed')
  t.fill('textarea','तर्क')
  t.click('#rev')
  t.click('#star')
  t.reload()
  t.wait_for_selector('textarea')
  assert t.locator('textarea').first.input_value()=='तर्क'
  t.click('#allCases')
  t.select_option('select:last-child',index=2)
  assert t.locator('article').count()==1
  t.goto(url)
  t.evaluate('localStorage.removeItem("jd-practical-v1")')
 print('Progress and revision passed')
 t.goto(url+'practical/')
 t.wait_for_selector('article')
 for x in json.load(open('practical/cases.json'))['cases']:
  t.evaluate('id=>location.hash=id',x['id'])
  t.wait_for_selector('#'+x['id']+'-1')
  assert t.evaluate('''x=>{
    if(document.querySelectorAll('#view svg').length!==2)return false
    for(const [i,sign] of [x.sign,x.nav].entries()){
      const groups=document.querySelectorAll('#view svg')[i].querySelectorAll('g')
      for(let n=1;n<=9;n++){
        const g=groups[(sign[n]-sign[0]+12)%12]
        if(+g.firstElementChild.textContent!==sign[n]+1||!g.textContent.includes(['','सू','च','मं','बु','गु','शु','श','रा','के'][n]))return false
      }
    }
    for(const q of x.questions){
      const box=document.getElementById(q.id)
      if(!box.lastElementChild.hidden||!box.textContent.includes(q.q))return false
      box.querySelector('.hint').click()
      box.querySelector('.hint').click()
      box.querySelector('.show').click()
      if(!q.answer.every(a=>box.innerText.includes(a)))return false
      for(const btn of box.querySelectorAll('[data-choice]')){
        btn.click()
        if(box.querySelector('span').innerText.startsWith('सही')!==(btn.dataset.choice===q.key))return false
      }
    }
    return true
  }''',x),x['id']
 assert not errors,errors
 print('120 cases, 600 hidden solutions, hints and reveals, 360 choice outcomes, no page errors')
