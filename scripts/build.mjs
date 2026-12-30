import { build } from 'esbuild'
import { readFileSync, mkdirSync, writeFileSync, rmSync } from 'node:fs'

// Only the explicitly listed browser assets go into the public directory.
export async function bundle(commit = process.env.WORKERS_CI_COMMIT_SHA) {
  const files = {}
  const asset = (url, type, bytes) => {
    files[url] = [type, Buffer.from(bytes).toString('base64')]
  }
  // Only label a build when Cloudflare supplies a full Git commit ID.
  if (/^[a-f0-9]{40}$/.test(commit ?? ''))
    asset('/version.json','application/json',JSON.stringify({commit})+'\n')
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
    minify:true,format:'esm',external:['./lighting.js','./codes.js'],outdir:'client', target:'es2021'})
  for (const file of result.outputFiles)
    asset('/'+file.path.split('/').pop(),'text/javascript; charset=utf-8',file.contents)
  return files
}

if (process.argv[1]?.endsWith('/build.mjs')) {
  const files=await bundle()
  // Never publish stale files left by a previous build.
  rmSync('dist/client',{recursive:true,force:true})
  mkdirSync('dist/client',{recursive:true})
  for(const [route,[,data]] of Object.entries(files)){
    const name=route==='/'?'index.html':route.slice(1)
    writeFileSync('dist/client/'+name,Buffer.from(data,'base64'))
  }
}
