import test from 'node:test'
import assert from 'node:assert/strict'
import {bundle} from '../scripts/build.mjs'
import {localDB} from '../scripts/local-db.mjs'
import worker from '../worker/index.js'

test('Workers Builds publishes only the full commit ID in version.json',async()=>{
  const commit='1234567890abcdef'.repeat(2)+'12345678'
  const files=await bundle(commit)
  const [type,data]=files['/version.json']
  assert.equal(type,'application/json')
  assert.deepEqual(JSON.parse(Buffer.from(data,'base64').toString()),{commit})
  assert.equal((await bundle('unknown'))['/version.json'],undefined)
})

test('Static assets include the game with a same-origin room API',async()=>{
  const files=await bundle()
  const client=Buffer.from(files['/game.js'][1],'base64').toString()
  assert.ok(client.includes('"/api/room"'))
  assert.doesNotMatch(client,/chatgpt\.site|github\.io/)
  for(const file of ['/','/style.css','/game.js','/lighting.js','/codes.js'])assert.ok(files[file])
  assert.ok(!Object.keys(files).some(name=>/voice|hosting\.json|worker|\.sql|^\/api\//.test(name)))
})

test('The room API accepts same-origin JSON on production and previews',async()=>{
  for(const origin of ['https://toog.it','https://preview.example','http://127.0.0.1:4173']){
    const env={DB:localDB()}
    const ask=(from,method='POST',path='/api/room')=>worker.fetch(new Request(origin+path,{
      method,headers:{Origin:from,'Content-Type':'application/json'},
      body:method==='POST'?JSON.stringify({token:'a'.repeat(48),book:0,action:'create'}):undefined
    }),env)
    const created=await ask(origin)
    assert.equal(created.status,200)
    assert.match((await created.json()).room,/^[A-Z2-9]{6}$/)
    assert.equal(created.headers.get('Cache-Control'),'no-store')
    assert.equal((await ask(origin,'GET')).status,405)
    assert.equal((await ask(origin,'POST','/api/missing')).status,404)
    for(const from of ['https://toog.it.example.org','http://toog.it','null']){
      const response=await ask(from)
      assert.equal(response.status,403)
      assert.equal(response.headers.has('Access-Control-Allow-Origin'),false)
      assert.equal((await ask(from,'OPTIONS')).status,405)
    }
  }
})
