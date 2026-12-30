import { handle } from './rooms.js'
import {login} from './auth.js'
import {player} from './players.js'

// Workers Static Assets serves the game directly. Only API calls and misses
// reach this handler. Only the game on this exact origin can post from a browser.
export default {
  async fetch(request,env){
    const url=new URL(request.url)
    if(url.pathname.startsWith('/api/auth/')){
      if(+request.headers.get('content-length')>32768)return new Response(null,{status:413})
      try{
        const response=await login(request,env)
        response.headers.set('Cache-Control','no-store')
        return response
      }
      catch{return Response.json({code:'LOGIN_UNAVAILABLE'},{status:503})}
    }
    const profile=url.pathname==='/api/player'
    if(!profile&&url.pathname!=='/api/room')return new Response('Not found',{status:404})
    if(request.method!=='POST')return new Response(null,{status:405,headers:{Allow:'POST'}})
    const origin=request.headers.get('Origin')
    if((profile||origin!==null)&&origin!==url.origin)
      return new Response(null,{status:403,headers:{'Cache-Control':'no-store'}})
    if(profile&&(!request.headers.get('content-type')?.startsWith('application/json')||
        +request.headers.get('content-length')>8192))return new Response(null,{status:400})
    let response
    try { response=profile?await player(request,env):await handle(request,env.DB,env) }
    catch { response=Response.json({error:'暫時連唔到，請再試。'},{status:503}) }
    response.headers.set('Cache-Control','no-store')
    return response
  }
}
