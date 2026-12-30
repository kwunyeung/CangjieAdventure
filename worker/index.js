import { handle } from './rooms.js'

// Workers Static Assets serves the game directly. Only API calls and misses
// reach this handler. Only the game on this exact origin can post from a browser.
export default {
  async fetch(request,env){
    const url=new URL(request.url)
    if(url.pathname!=='/api/room')return new Response('Not found',{status:404})
    if(request.method!=='POST')return new Response(null,{status:405,headers:{Allow:'POST'}})
    const origin=request.headers.get('Origin')
    if(origin!==null&&origin!==url.origin)
      return new Response(null,{status:403,headers:{'Cache-Control':'no-store'}})
    let response
    try { response=await handle(request,env.DB) }
    catch { response=Response.json({error:'暫時連唔到，請再試。'},{status:503}) }
    response.headers.set('Cache-Control','no-store')
    return response
  }
}
