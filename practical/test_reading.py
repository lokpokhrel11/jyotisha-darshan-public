from generate import launch, sync_playwright

with sync_playwright() as pw:
    b,t,url=launch(pw)
    errors=[]
    t.on('pageerror',lambda e:errors.append(str(e)))
    t.set_default_timeout(5500)
    t.goto(url+'practical/#mithun-6')
    t.wait_for_selector('.rail')
    t.locator('.panel:visible button',has_text='१').first.click()
    assert 'मिल्यो' in t.inner_text('.panel:visible')
    for w in [320,390,1280]:
        t.set_viewport_size({'width':w,'height':850})
        t.emulate_media(color_scheme='dark' if w==390 else 'light')
        t.evaluate("document.querySelectorAll('details').forEach(d=>d.open=true)")
        for i in range(4):
            t.locator('.rail button').nth(i).click()
            assert t.evaluate('document.documentElement.scrollWidth<=innerWidth'),(w,i)
        assert 'नमुना परीक्षामा' in t.inner_text('.panel:visible')
        if w==1280:
            t.locator('.work').screenshot(path='/tmp/view11.png')
    t.fill('.panel textarea','आफ्नो अभ्यास')
    t.reload()
    t.locator('.rail button').last.click()
    assert t.input_value('.panel textarea')=='आफ्नो अभ्यास'
    assert t.evaluate("""async()=>{
      const {model}=await import('./model.mjs')
      const {facts,guide}=await import('./reading.mjs')
      const {cases,P,S}=await fetch('cases.json').then(r=>r.json())
      const root=document.querySelector('.guide')
      const assert=(v,msg)=>{if(!v)throw Error(msg)}
      assert(String(model.house)==='1,11,11,1,10,9,9,1,6,12','model')
      assert(String(facts(model,5).incoming)==='1,2,5','5th')
      assert(String(facts(model,7).also)==='4','empty 7')
      assert(String(facts(model,10).incoming)==='7','10th')
      const seen=new Set(),prompts=new Set()
      const {situation}=await import('./reading-topics.mjs')
      for(const x of cases){
        const [j,action,prompt]=situation(x)
        assert(j!==x.h&&action&&prompt&&!prompt.includes('undefined'),x.id)
        prompts.add(prompt)
      }
      assert(prompts.size===120,'case prompts')
      for(const x of [model,...cases]){
        guide(root,x,P,S,{},()=>{})
        const home=root.querySelector('.lesson')
        if(x!==model)seen.add(home.querySelector('.panel:last-of-type details p:last-of-type').textContent)
        for(const b of root.querySelectorAll('[data-house]')){
          b.click()
          const h=+b.dataset.house
          const p=[3,6,4,2,1,4,6,3,5,7,7,5][(x.sign[0]+h-1)%12]
          assert(home.querySelector('fieldset [data-ok=true]').textContent===String(x.house[p]).replace(/\\d/g,d=>'०१२३४५६७८९'[d]),x.id+h)
          assert(home.querySelectorAll('[data-ok=true]').length===2,'two answers')
          assert(!home.textContent.includes('undefined'),x.id+h)
        }
      }
      return seen.size
    }""")==120
    assert not errors,errors
    print('All 121 charts × 12 houses, 120 scenarios, responsive layout and saved writing passed')
    b.close()
