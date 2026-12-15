import test from 'node:test'
import assert from 'node:assert/strict'
import {bundle} from '../scripts/build.mjs'
import {localDB} from '../scripts/local-db.mjs'
import worker from '../worker/index.js'

const origin='https://kwunyeung.github.io'
const endpoint='https://example.test/api/room'
test('Pages runs under a subdirectory and only rooms use a separate host',async()=>{
  const files=await bundle(endpoint)
  const read=url=>Buffer.from(files[url][1],'base64').toString()
  assert.ok(read('/game.js').includes(endpoint))
  assert.ok(read('/game.js').includes('./lighting.js'))
  assert.ok(read('/game.js').includes('./codes.js'))
  for(const path of ['/','/game.js','/style.css','/title.css']){
    assert.doesNotMatch(read(path),/(?:src=|href=|url\(|import\()["']?\//)
  }
  assert.ok(!Object.keys(files).some(name=>name.includes('voice')))
  const local=await bundle()
  assert.ok(!Buffer.from(local['/game.js'][1],'base64').toString().includes(endpoint))
})

test('Only the Pages origin can read cross-origin room replies, including errors',async()=>{
  const env={DB:localDB(),assets:{}}
  function ask(from,method='OPTIONS',url=endpoint,action='POST'){
    const headers={Origin:from,'Content-Type':'application/json'}
    if(method==='OPTIONS')headers['Access-Control-Request-Method']=action
    const body=method==='POST'?JSON.stringify({token:'a'.repeat(48),book:0,action}):undefined
    return worker.fetch(new Request(url,{method,headers,body}),env)
  }
  const preflight=await ask(origin)
  assert.equal(preflight.status,204)
  assert.equal(preflight.headers.get('Access-Control-Allow-Methods'),'POST')
  assert.equal(preflight.headers.get('Access-Control-Allow-Headers'),'Content-Type')
  const created=await ask(origin,'POST',endpoint,'create')
  assert.equal(created.status,200)
  const error=await ask(origin,'POST')
  assert.equal(error.status,404)
  for(const response of [preflight,created,error]){
    assert.equal(response.headers.get('Access-Control-Allow-Origin'),origin)
    assert.equal(response.headers.has('Access-Control-Allow-Credentials'),false)
  }
  for(const response of [await ask(origin+'.example.org'),await ask(origin+'.example.org','POST'),
    await ask(origin,'OPTIONS',endpoint,'DELETE'),await ask(origin,'OPTIONS','https://example.test/')]){
    assert.ok(!response.ok)
    assert.equal(response.headers.has('Access-Control-Allow-Origin'),false)
  }
})
