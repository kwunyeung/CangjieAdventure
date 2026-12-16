import { build } from 'esbuild'
import { existsSync, readFileSync, mkdirSync, cpSync, writeFileSync } from 'node:fs'

// Both hosts serve the same self-contained client. Only the room API varies.
export async function bundle(roomEndpoint='/api/room') {
  const files = {}
  const asset = (url, type, bytes) => {
    files[url] = [type, Buffer.from(bytes).toString('base64')]
  }
  for (const scene of ['cafe','tram','ferry','night','hall'])
    asset('/'+scene+'.jpg','image/jpeg',readFileSync('public/'+scene+'.jpg'))
  for (const art of ['title-logo','title-characters'])
    asset('/'+art+'.webp','image/webp',readFileSync('public/'+art+'.webp'))
  for (const font of ['signboard','kai','ming'])
    asset('/'+font+'.woff2','font/woff2',readFileSync('public/'+font+'.woff2'))
  asset('/font-license.txt','text/plain; charset=utf-8',readFileSync('public/font-license.txt'))
  asset('/title.css','text/css; charset=utf-8',readFileSync('public/title.css'))
  asset('/fighters.png','image/png',readFileSync('public/fighters.png'))
  asset('/','text/html; charset=utf-8',readFileSync('public/index.html'))
  asset('/style.css','text/css; charset=utf-8',readFileSync('public/style.css'))
  asset('/three-license.txt','text/plain; charset=utf-8',readFileSync('node_modules/three/LICENSE'))
  asset('/credits.txt','text/plain; charset=utf-8',readFileSync('public/credits.txt'))
  asset('/codes.js','text/javascript; charset=utf-8',readFileSync('public/codes.js'))
  const result = await build({entryPoints:['public/game.js','public/lighting.js'], bundle:true, write:false,
    define:{ROOM_ENDPOINT:JSON.stringify(roomEndpoint)},
    minify:true,format:'esm',external:['./lighting.js','./codes.js'],outdir:'client', target:'es2021'})
  for (const file of result.outputFiles)
    asset('/'+file.path.split('/').pop(),'text/javascript; charset=utf-8',file.contents)
  return files
}

if (process.argv[1]?.endsWith('/build.mjs')) {
  mkdirSync('dist/server',{recursive:true})
  // The hosting manifest belongs to the private deployment, not the public source.
  if (existsSync('.openai/hosting.json')) cpSync('.openai/hosting.json','dist/.openai/hosting.json')
  cpSync('drizzle','dist/.openai/drizzle',{recursive:true})
  const worker = await build({entryPoints:['worker/index.js'], bundle:true, write:false, format:'esm',target:'es2022'})
  writeFileSync('dist/server/index.js','const ASSET_DATA = '+JSON.stringify(await bundle())+';\n'+worker.outputFiles[0].text)
}
