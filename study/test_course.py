"""Run from the repo root. Check the student path and its stored answers."""
import sys
sys.path.insert(0,'practical')
from generate import launch, sync_playwright

with sync_playwright() as p:
    browser, page, base = launch(p)
    errors = []
    page.on('pageerror',lambda error:errors.append(str(error)))
    page.set_default_timeout(10000)
    page.goto(base+'study/#week-4')
    page.wait_for_selector('#week-4 .jd-steps')
    page.evaluate("localStorage.setItem('jd-rashi-v1','{\u00220\u0022:true}')")
    def stage(n,i):
        page.evaluate("""([n,i])=>{
          JDStudyShow('week-'+n);
          document.querySelectorAll('#week-'+n+' .jd-steps button')[i].click()
        }""",[n,i])
    stage(4,2)
    page.fill('#week-4 .step-input:first-of-type input','५:०९')
    page.click('#week-4 .step-input:first-of-type button')
    assert '८ होइन' in page.inner_text('#week-4 .step-input:first-of-type')
    assert page.locator('#week-4 .step-input:visible').count()==1
    page.evaluate("JDStudyShow('dashboard')")
    page.locator('#home summary',has_text='गल्ती पुस्तिका').click()
    page.locator('#home details a',has_text='संशोधित सूर्योदय').click()
    assert page.locator('#week-4 .attempts').is_visible()
    answers=[
      ['२५°','३','भरणी'], ['वृश्चिक','११','५ भाव'],['7','11','2'],
      ['०५:१३','१४:२२','549','२२/५२/३०'],['१४/४०','५५/५८','८८०','३३५८','२'],
      ['2478','७.३८','मङ्गल'],['सिंह','6','5'],['शनि','11','3'],['2','5','10'],
      ['बुध','6','12'],['बुध','गुरु','9'],['मकर','3','0'],['ईशान','शुक्र','उत्तर'],
      ['4','स्वगृही','2'],['कर्कट','जल','बृहस्पति']]
    for n,values in enumerate(answers,1):
        stage(n,2)
        if n in (5,6):
            assert 'तपाईं' in page.inner_text(f'#week-{n} .carry')
        page.evaluate("""([n,values])=>{
          const w=document.querySelector('#week-'+n);
          const rows=w.querySelectorAll('.step-input');
          if(rows.length!==values.length) throw Error('wrong count');
          rows.forEach((r,i)=>{
            if(r.hidden)throw Error('hidden step '+n+'/'+i);
            const input=r.querySelector('input');
            input.value=values[i];input.oninput();r.querySelector('button').click();
            if(!r.querySelector('[role=status]').textContent.includes('मिल्यो')) throw Error(n+'/'+i);
          });
        }""",[n,values])
    stage(5,3)
    page.fill('#week-5 textarea','सीमा जाँच')
    page.reload()
    assert page.input_value('#week-5 textarea')=='सीमा जाँच'
    assert 'सबै चरण' in page.text_content('#week-5 output')
    stage(5,1)
    page.locator('#week-5 .recall-state button').first.click()
    page.evaluate("JDStudyShow('dashboard')")
    page.locator('#home a',has_text='फेरि सम्झौँ').click()
    assert page.locator('#week-5 [data-stage="1"]').is_visible()
    page.evaluate("""()=>{
      JDStudyShow('diagrams');
      const [sign,star,pada]=document.querySelectorAll('.jd-wheels select');
      for(let k=0;k<108;k++){
        star.value=Math.floor(k/4);pada.value=k%4;pada.onchange();
        const row=JD.data.nakshatra[+star.value];
        if(JD.data.rashi[+sign.value][1]!==row[8][k%4])throw Error('sign '+k);
        if(!document.querySelector('.jd-wheels details div').textContent.includes(row[7][k%4]))throw Error('name '+k);
      }
    }""")
    for w in [320,390,1366]:
        page.set_viewport_size(dict(width=w,height=820))
        page.evaluate("""()=>{
          for(const theme of ['dark','light']){
            document.documentElement.dataset.theme=theme;
            for(let n=1;n<=15;n++){
              JDStudyShow('week-'+n);
              const week=document.getElementById('week-'+n);
              for(let j=0;j<4;j++){
                week.activate(j);
                if(week.querySelectorAll('[data-stage]:not([hidden])').length!==1 ||
                   document.documentElement.scrollWidth>innerWidth)throw Error([innerWidth,n,j]);
              }
            }
          }
        }""")
    assert page.evaluate("localStorage['jd-rashi-v1']")=='{"0":true}'
    assert not errors,errors
    print('15 weeks, four stages, Jhapa carryover, stored writing, notebook, 108 padas and responsive checks passed')
    browser.close()
