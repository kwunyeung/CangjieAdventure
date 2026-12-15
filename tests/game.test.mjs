import test from 'node:test'
import assert from 'node:assert/strict'
import {books,lessons,waves,roots,byRoot,pieces} from '../public/content.js'
import {codes} from '../public/codes.js'
import {start,keyResult,advance,targetCode,stages,wave,tick,isMasked} from '../public/rules.js'

test('Cangjie keys and alternatives',()=>{
  for(const root of roots.replace('難',''))assert.equal(codes[root][0],byRoot(root))
  for(const [c,list] of Object.entries(codes)){
    for(const code of list){
      assert.match(code,/^[A-Y]{1,5}$/)
      const state=start('learn',0)
      state.text=c
      let last
      for(const key of code)last=keyResult(state,key)
      assert.equal(last,'ready',c)
      assert.equal(state.total,0)
      assert.equal(keyResult(state,' '),'hit',c)
    }
  }
  for(const [char,[,,,,split]] of Object.entries(pieces))assert(split>0&&split<codes[char][0].length)
  for(const word of waves.flat())for(const c of word)assert(codes[c]?.length,c)
})
test('prefix survives a wrong key, erase and resume',()=>{
  const s=start('learn',0)
  s.index=2
  assert.equal(keyResult(s,'A'),'charge')
  assert.equal(keyResult(s,'Q'),'wrong')
  assert.equal(s.prefix,'A')
  assert.equal(keyResult(s,'Backspace'),'erase')
  assert.equal(s.prefix,'')
  keyResult(s,'A')
  assert.equal(keyResult(s,' '),'incomplete')
  assert.equal(keyResult(s,'B'),'ready')
  assert.equal(keyResult(s,'Backspace'),'erase')
  assert.equal(s.prefix,'A')
  assert.equal(keyResult(s,'B'),'ready')
  assert.equal(keyResult(s,' '),'hit')
  assert.equal(keyResult(s,' '),undefined)
  assert.equal(s.total,1)
  advance(s)
  assert.equal(targetCode(s),'D')
})
test('finish every lesson, story stage and book',()=>{
  for(const [mode,items] of Object.entries({learn:lessons,story:stages,read:books})){
    items.forEach((item,id)=>{
      const state=start(mode,id,true)
      if(mode==='read')assert.equal(item.lines.join(''),item.text)
      let n=0
      while(!state.over){
        const code=targetCode(state)
        assert(code&&n++<200)
        if(mode==='read'&&state.index===1)assert(isMasked(state))
        for(const k of code)keyResult(state,k)
        assert(!state.merged)
        assert.equal(keyResult(state,' '),'hit')
        assert(state.merged)
        advance(state)
      }
      assert(state.won)
    })
  }
})
test('endless play advances to groups, bosses, timeout and retry',()=>{
  const s=start('story',4)
  assert.equal(s.wave.word.length,1)
  assert.equal(wave(3).word.length,2)
  assert.equal(wave(6).word.length,3)
  assert.equal(wave(9).group,2)
  assert(wave(11).boss)
  for(let n=0;n<30;n++){
    while(!s.over&&s.task===n){
      for(const k of targetCode(s))keyResult(s,k)
      assert.equal(keyResult(s,' '),'hit')
      advance(s)
    }
  }
  assert.equal(s.task,30)
  for(let i=0;i<3;i++)assert(tick(s,1000))
  assert(s.over&&!s.won)
  assert.equal(start('story',4).lives,3)
})
