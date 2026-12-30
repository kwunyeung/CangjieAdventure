import { createServer } from 'node:http'
import { bundle } from './build.mjs'
import {localDB} from './local-db.mjs'
import worker from '../worker/index.js'

// Local development uses a disposable inbox. Nothing is delivered externally.
export async function preview(port,send){
 const env={DB:localDB(),EMAIL:send?{send}:undefined,BETTER_AUTH_SECRET:crypto.randomUUID()}
 let assets=await bundle()
 return createServer(async(req,res)=>{
  try {
    if(!['127.0.0.1:'+port,'localhost:'+port].includes(req.headers.host))return res.writeHead(403).end()
    const localOrigin='http://'+req.headers.host
    if (req.url==='/') assets=await bundle()
    const request=new Request(localOrigin+req.url,{
      method:req.method,headers:{...req.headers,'cf-connecting-ip':'127.0.0.1'},
      ...(req.method==='POST'?{body:req,duplex:'half'}:{})
    })
    const path=new URL(request.url).pathname
    if(Object.hasOwn(assets,path)&&['GET','HEAD'].includes(req.method)){
      const [type,data]=assets[path]
      res.writeHead(200,{'Content-Type':type,'Cache-Control':'no-cache'})
      return res.end(req.method==='HEAD'?null:Buffer.from(data,'base64'))
    }
    const response=await worker.fetch(request,{...env,localOrigin})
    const headers=Object.fromEntries(response.headers)
    if(headers['set-cookie'])headers['set-cookie']=response.headers.getSetCookie()
    res.writeHead(response.status,headers)
    res.end(Buffer.from(await response.arrayBuffer()))
  } catch(e) {
    console.error(e)
    res.writeHead(500).end()
  }
 }).listen(port,'127.0.0.1')
}
if(process.argv[1]?.endsWith('/dev.mjs')){
  const port=Number(process.env.PORT||4173)
  await preview(port,async msg=>console.log('Local test inbox (not sent)',msg.text))
  console.log('Local http://localhost:'+port+'/')
}
