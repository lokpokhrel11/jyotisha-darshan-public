const H=require('../lib/harness.cjs'),assert=require('node:assert/strict')
;(async()=>{
  const srv=await H.serve(),b=await H.launch()
  try{
    const {page:t,errors}=await H.openApp(b,srv.url,'ne',{viewport:{width:390,height:910},hasTouch:true})
    t.setDefaultTimeout(6000)
    await t.evaluate(()=>{
      const fill=CanvasRenderingContext2D.prototype.fillText
      CanvasRenderingContext2D.prototype.fillText=function(text,x,y,...args){
        if(['chart','navamsa'].includes(this.canvas.id))(this.canvas.points??={})[text]={x,y}
        return fill.call(this,text,x,y,...args)
      }
    })
    await t.click('#sample')
    const chart=t.locator('#chart'),card=t.locator('.ci-card').first(),picker=t.locator('.ci-tools select').first()
    await chart.waitFor()
    for(const style of ['north','east','south']){
      await t.selectOption('#chartStyle',style)
      const position=await chart.evaluate(c=>{
        const {x,y}=c.points['सू.']
        return {x:1+x*c.clientWidth/720,y:1+y*c.clientHeight/720}
      })
      await chart.tap({position})
      assert.equal(await picker.inputValue(),'p0')
      const fields=await card.locator('dl').first().locator('dd').allTextContents()
      assert.equal(fields[1],'४')
      assert.equal(fields[5],'१०')
      await card.locator('.ci-head button').click()
      assert.ok(await card.isHidden())
    }
    await t.locator('.ci-tools input').first().check()
    for(const fig of await t.locator('.chart-fig').all()){
      for(let i=0;i<12;i++){
        await fig.locator('.ci-tools select').selectOption('h'+i)
        assert.ok(await fig.locator('.ci-meaning').innerText())
        if(i===7)assert.match(await fig.locator('.ci-card').innerText(),/अष्टम भाव.*[\s\S]*जीवन बिमा र अनुसन्धान/)
      }
      await fig.locator('.ci-tools select').selectOption('')
    }
    await picker.selectOption('h9')
    assert.match(await card.innerText(),/सूर्य/)
    await picker.press('Escape')
    assert.ok(await card.isHidden())
    await picker.selectOption('p7')
    assert.match(await card.innerText(),/पुष्टि बाँकी/)
    await picker.selectOption('p0')
    await card.locator('button').nth(1).click()
    assert.equal(await t.locator('.fp-picker button').nth(3).getAttribute('aria-pressed'),'true')
    await card.locator('button').last().click()
    assert.ok(await t.locator('.fp-timing').evaluate(e=>e.open))
    await t.locator('.ci-tools select').last().selectOption('p0')
    assert.match(await t.locator('.ci-card').last().innerText(),/D1 · नक्षत्र/)
    assert.ok(await t.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
    assert.deepEqual(errors,[])
    console.log('Chart inspector OK')
  }finally{await b.close();srv.close()}
})()
