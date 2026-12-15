// Run against a local preview, or pass the deployed Pages URL as the first argument.
import {chromium,webkit} from 'playwright-core'
import assert from 'node:assert/strict'
import {tmpdir} from 'node:os'
import {join} from 'node:path'

const safari=process.env.BROWSER==='webkit'
const browser=await (safari?webkit:chromium).launch(safari?{}:{channel:'chrome'})
const errors=[]
try{
  const page=await browser.newPage({hasTouch:true,isMobile:true,reducedMotion:'reduce'})
  page.on('pageerror',e=>errors.push(e.message))
  page.setDefaultTimeout(7000)
  await page.goto(process.argv[2]||'http://127.0.0.1:4173/')
  await page.tap('[data-play=learn]')
  const key=k=>page.locator('[data-key="'+k+'"]')
  const setSize=(width,height)=>page.setViewportSize({width,height})
  for(const [width,height] of [[320,568],[375,667],[393,659],[430,932],[844,390],[390,844]]){
    await setSize(width,height)
    const box=await page.locator('#keyboard').boundingBox()
    const a=await key('A').boundingBox()
    const z=await key('Z').boundingBox()
    assert.ok(Math.abs(a.x+a.width/2-box.x-box.width*.10)<1)
    assert.ok(Math.abs(z.x+z.width/2-box.x-box.width*.20)<1)
    assert.ok(Math.abs(z.y-a.y-a.height)<1)
    assert.ok(box.y+box.height<=height)
    if(width<height)assert.equal(a.height,height<=645?50:54)
    assert.equal(await page.locator('#keyboard .key').count(),26)
    // The edges and spaces between visible caps must also hit the right letter.
    const missed=await page.locator('.key').evaluateAll(keys=>keys.filter(key=>{
      const {x,y,width,height}=key.getBoundingClientRect()
      return [[1,height/2],[width-1,height/2],[width/2,1],[width/2,height-1]].some(
        ([dx,dy])=>document.elementFromPoint(x+dx,y+dy)?.closest('button')!==key)
    }).map(key=>key.dataset.key))
    assert.deepEqual(missed,[],width+' px')
  }
  const a=await key('A').boundingBox()
  await page.tap('#firstLesson')
  assert.deepEqual(await key('A').boundingBox(),a)
  await page.touchscreen.tap(a.x+1,a.y+1)
  await key('B').tap()
  await page.locator('.tablet[aria-label=明]').waitFor()
  assert.deepEqual(await key('A').boundingBox(),a)
  const filled=()=>page.locator('.slot.filled').count()
  if(!safari){
    const session=await page.context().newCDPSession(page)
    const touch=(type,...xs)=>session.send('Input.dispatchTouchEvent',{
      type,touchPoints:xs.map(x=>({x,y:a.y+a.height/2}))
    })
    await touch('touchStart',a.x+1.5*a.width)
    await touch('touchMove',a.x+.5*a.width)
    await page.waitForSelector('[data-key=A].touching')
    await page.screenshot({path:join(tmpdir(),'cj-touch-preview.png')})
    await touch('touchEnd')
    assert.equal(await filled(),1)
    assert.equal(await page.locator('#tip.error').count(),0)
    await key('Backspace').tap()
    assert.equal(await filled(),0)
    await touch('touchStart',a.x+1.5*a.width)
    await touch('touchCancel')
    assert.equal(await page.locator('.touching,#tip.error').count(),0)
  }
  await key('A').tap()
  await page.tap('#usePhone')
  assert.equal(await page.inputValue('#phoneCode'),'A')
  assert.ok(await page.locator('#keyboard').isHidden())
  for(const [width,height] of [[320,280],[844,158],[390,475]]){
    await setSize(width,height)
    await page.waitForFunction(h=>Math.abs(document.querySelector('#app').clientHeight-h)<2,height)
    const tile=await page.locator('.tablet').boundingBox()
    const panel=await page.locator('#console').boundingBox()
    assert.ok(tile.height>=32&&tile.y>=0&&tile.y+tile.height<=panel.y,JSON.stringify({width,height,tile,panel}))
    assert.ok(panel.y+panel.height<=height+1)
  }
  await page.keyboard.press('Backspace')
  assert.equal(await filled(),0)
  await page.keyboard.type('a')
  assert.equal(await filled(),1)
  assert.equal(await page.locator('#tip.error').count(),0)
  await page.tap('#useRoots')
  await setSize(390,844)
  assert.equal(await filled(),1)
  await key('B').tap()
  await page.locator('.tablet[aria-label=木]').waitFor()
  await page.tap('#usePhone')
  await page.keyboard.type('d')
  await page.locator('.tablet[aria-label=林]').waitFor()
  assert.equal(await filled(),0)
  await page.keyboard.press('Enter')
  assert.ok(await page.locator('#keyboard').isVisible())
  assert.deepEqual(errors,[])
  console.log(browser.browserType().name(),'keyboard layout, touch targets, input switching and deletion OK')
}finally{await browser.close()}
