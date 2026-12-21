"""Run from the repository root with python3 study/test_problems.py."""
import sys
sys.path.insert(0,'practical')
from generate import launch, sync_playwright

with sync_playwright() as p:
    browser, page, base = launch(p)
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.goto(base+'study/#problem-family')
    page.wait_for_selector('.case-pair svg')
    assert 'F055' in page.inner_text('.case-pair')
    page.fill('#problems article > section textarea','मूल, पहिलो चरण')
    page.reload()
    assert page.input_value('#problems article > section textarea')=='मूल, पहिलो चरण'
    page.evaluate("""async () => {
      const {lessons,tasks}=await import('./problems.mjs');
      const {cases}=await practiceData;
      const room=document.querySelector('#problems');
      if(lessons.length!==13) throw Error('lesson count');
      for(const l of lessons){
        const key='problem-'+l.id;
        JDStudyShow(key);
        await Promise.resolve();
        if(room.querySelectorAll('article > section .case-pair svg').length!==l.cases.length) throw Error(key);
        const box=room.querySelector('.transfer select');
        if(box.length!==120) throw Error('case count');
        for(const c of cases){
          box.value=c.id;
          box.onchange();
          const text=room.querySelector('.transfer section').textContent;
          if(!text.includes(c.id)||/undefined|NaN|null/.test(text))throw Error(key+c.id);
        }
        for(const [i,q] of tasks[l.id].slice(0,2).entries()){
          const node=room.querySelectorAll('fieldset')[i].parentNode;
          const id=key+':'+i;
          for(const [n,choice] of [q[2],q[1],q[1]].entries()){
            const buttons=[...node.querySelectorAll('fieldset div button')];
            if(new Set(buttons.map(b=>b.textContent)).size!==3)throw Error(id);
            buttons.find(b=>b.textContent===choice).click();
            if((id in JSON.parse(localStorage['jd-mistakes-v1']))!==(n<2))throw Error(id);
            node.querySelector('fieldset > button').click();
          }
        }
      }
    }""")
    for width in (320,390,1366):
        page.set_viewport_size({'width':width,'height':840})
        page.evaluate("""() => {
          for(const option of document.querySelectorAll('#problems > label option')){
            JDStudyShow(option.value);
            document.querySelectorAll('#problems details').forEach(d=>d.open=true);
            if(document.documentElement.scrollWidth>innerWidth) throw Error(option.value);
          }
        }""")
    assert not errors,errors
    print('13 lessons, 26 checks, 1,560 chart exercises, replay, notebook and saved writing passed')
    browser.close()
