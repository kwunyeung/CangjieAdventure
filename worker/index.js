import { handle } from './rooms.js'

const gameOrigins=new Set(['https://toog.it','https://kwunyeung.github.io'])
async function rooms(request,db){
  const origin=request.headers.get('Origin')
  const fromGame=gameOrigins.has(origin)
  if(request.method==='OPTIONS'){
    if(!fromGame||request.headers.get('Access-Control-Request-Method')!=='POST')
      return new Response(null,{status:403,headers:{'Cache-Control':'no-store'}})
    return new Response(null,{status:204,headers:{
      'Access-Control-Allow-Origin':origin,
      'Access-Control-Allow-Methods':'POST',
      'Access-Control-Allow-Headers':'Content-Type',
      'Access-Control-Max-Age':'600',
      'Vary':'Origin, Access-Control-Request-Method'
    }})
  }
  let response
  try { response=await handle(request,db) }
  catch { response=Response.json({error:'暫時連唔到，請再試。'},{status:503}) }
  response.headers.set('Cache-Control','no-store')
  response.headers.set('Vary','Origin')
  if(fromGame)response.headers.set('Access-Control-Allow-Origin',origin)
  return response
}

export default {
  async fetch(request, env) {
    const path=new URL(request.url).pathname
    if(path==='/api/room' && ['POST','OPTIONS'].includes(request.method))
      return rooms(request,env.DB)
    const files=env.assets ?? ASSET_DATA
    if (!Object.hasOwn(files,path) || !['GET','HEAD'].includes(request.method))
      return new Response('Not found',{status:404})
    const [type,b64]=files[path]
    return new Response(request.method==='HEAD'?null:Uint8Array.from(atob(b64),c=>c.charCodeAt(0)),{
      headers:{'Content-Type':type,'Cache-Control':type.startsWith('image/')?'public,max-age=86400':'no-cache',
        'X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer'}
    })
  }
}
