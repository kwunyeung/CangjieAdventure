import test from 'node:test'
import assert from 'node:assert/strict'
import {localDB} from '../scripts/local-db.mjs'
import {handle} from '../worker/rooms.js'
import {books} from '../public/content.js'
import {codes} from '../public/codes.js'

test('D1 room admission, clock, replay, simultaneous finish and expiry',async t=>{
  const db=localDB()
  t.mock.timers.enable({apis:['Date'],now:12000000})
  let room
  async function call(user,action,fields={},expected=200){
    const token=user.repeat(48)
    const req=new Request('https://example.test/api/room',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({token,room,action,...fields})})
    const res=await handle(req,db)
    const result=await res.json()
    assert.equal(res.status,expected,JSON.stringify(result))
    assert(!JSON.stringify(result).includes(token))
    return result
  }
  const a=await call('a','create',{book:0})
  room=a.room
  assert.equal((await call('a','create',{book:1})).room,room)
  assert.equal(a.start,null)
  await call('c','poll',{},404)
  const b=await call('b','join',{book:4})
  assert.equal(b.book,0)
  assert.equal(b.start,(await call('a','poll')).start)
  assert.equal(b.me,'b')
  await call('c','join',{},404)
  const text=books[0].plain
  const answer=index=>({index,code:codes[text[index]][0]})
  await call('a','submit',answer(0),409)
  t.mock.timers.tick(5000)
  await call('a','submit',answer(1),409)
  await call('a','submit',{index:0,code:'Z'},422)
  await Promise.all([1,2,3].map(()=>call('a','submit',answer(0))))
  assert.equal((await call('a','poll')).a,1)
  for(let i=0;i<text.length;i++)
    await Promise.all(['a','b'].map(who=>call(who,'submit',answer(i))))
  const result=await call('a','poll')
  assert.equal(result[result.winner],text.length)
  assert.equal(result.a+result.b,2*text.length-1)
  assert.equal((await call('b','poll')).winner,result.winner)
  t.mock.timers.tick(3600001)
  await call('a','poll',{},404)
})
