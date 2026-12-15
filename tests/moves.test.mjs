import test from 'node:test'
import assert from 'node:assert/strict'
import {start,advance,keyResult,targetCode,tick,readyToCommit} from '../public/rules.js'
import {moves,unleash,fullPower} from '../public/moves.js'

function finish(s){
  for(const k of targetCode(s))keyResult(s,k)
  assert(readyToCommit(s))
  assert.equal(keyResult(s,' '),'hit')
  advance(s)
}

test('a finished code is editable and each length has a distinct move',()=>{
  const s=start('learn',0)
  s.text='一禾川醋輪'
  for(let i=1;i<=5;i++){
    finish(s)
    assert.equal(s.move,i)
    assert(moves[i].name)
    assert.equal(s.power,0)
  }
  assert(s.won)
  assert.equal(unleash(s),false)
})
test('only Space accepts a matching system character',()=>{
  const s=start('learn',0)
  s.index=2
  assert.equal(keyResult(s,' '),undefined)
  assert.equal(keyResult(s,'昌'),'wrong')
  assert.equal(keyResult(s,'明'),'ready')
  assert.equal(s.prefix,'AB')
  assert.equal(s.total,0)
  assert.equal(keyResult(s,' '),'hit')
  assert.equal(s.total,1)
})
for(const mode of ['story','duel'])test(mode+' builds power from clean codes, with three boosted confirmations',()=>{
  const s=start(mode,1)
  s.text='輪一川輪禾禾禾一'
  finish(s)
  assert.equal(s.power,3)
  assert.equal(unleash(s),false)
  keyResult(s,'Q')
  assert.equal(s.power,0)
  finish(s)
  assert.equal(s.power,0)
  finish(s)
  finish(s)
  assert.equal(s.power,fullPower)
  const count=s.total
  assert(unleash(s))
  assert(!unleash(s))
  assert.equal(s.total,count)
  for(let left=3;left;left--){
    assert.equal(s.boost,left)
    assert.equal(tick(s,500),false)
    finish(s)
    assert.equal(s.move,6)
    assert.equal(s.power,0)
  }
  assert.equal(s.boost,0)
  assert.equal(tick(s,500),mode==='story')
})
