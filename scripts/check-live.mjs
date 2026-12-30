import assert from 'node:assert/strict'
import { randomBytes } from 'node:crypto'
import { readFile } from 'node:fs/promises'

const target = new URL(process.argv[2] ?? 'https://toog.it/')
const request = (path, options) => fetch(new URL(path,target), {
  signal: AbortSignal.timeout(15000), redirect: 'error', ...options
})

for (const name of ['index.html','game.js','style.css','codes.js','lighting.js']) {
  const file = await request(name === 'index.html' ? '/' : '/'+name)
  assert.equal(file.status,200,name+' is unavailable')
  assert.ok((await readFile('dist/client/'+name)).equals(Buffer.from(await file.arrayBuffer())),
    name+' does not match this build')
}

// A valid poll uses the normal database query without joining or changing a room.
const result = await request('/api/room',{
  method:'POST',
  headers:{Origin:target.origin,'Content-Type':'application/json'},
  body:JSON.stringify({action:'poll',room:'ZZZZZZ',token:randomBytes(24).toString('hex')})
})
assert.equal(result.status,404,'Expected the room API to reject an unknown player')
assert.equal(result.headers.get('Cache-Control'),'no-store')
assert.match((await result.json()).error,/入唔到房/)
console.log('Verified game assets and D1 room lookup at',target.origin)
