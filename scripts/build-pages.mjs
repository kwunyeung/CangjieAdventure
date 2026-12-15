import { mkdirSync, writeFileSync } from 'node:fs'
import { bundle } from './build.mjs'

// Only export the browser assets served by the Worker, never the source tree.
const files=await bundle('https://cangjie-harbour-arcade.orange-crown-2363.chatgpt.site/api/room')
mkdirSync('outputs/pages',{recursive:true})
for(const [route,[,data]] of Object.entries(files)){
  const name=route==='/'?'index.html':route.slice(1)
  writeFileSync('outputs/pages/'+name,Buffer.from(data,'base64'))
}
writeFileSync('outputs/pages/.nojekyll','')
