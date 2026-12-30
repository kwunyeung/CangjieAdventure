import { createServer } from 'node:http'
import { bundle } from './build.mjs'
import {localDB} from './local-db.mjs'
import worker from '../worker/index.js'

const env = {DB:localDB()}
const port=Number(process.env.PORT||4173)
let assets=await bundle()
createServer(async(req,res)=>{
  try {
    if (req.url==='/') assets=await bundle()
    const request=new Request('http://127.0.0.1:'+port+req.url,{
      method:req.method,headers:req.headers,
      ...(req.method==='POST'?{body:req,duplex:'half'}:{})
    })
    const path=new URL(request.url).pathname
    if(Object.hasOwn(assets,path)&&['GET','HEAD'].includes(req.method)){
      const [type,data]=assets[path]
      res.writeHead(200,{'Content-Type':type,'Cache-Control':'no-cache'})
      return res.end(req.method==='HEAD'?null:Buffer.from(data,'base64'))
    }
    const response=await worker.fetch(request,env)
    res.writeHead(response.status,Object.fromEntries(response.headers))
    res.end(Buffer.from(await response.arrayBuffer()))
  } catch(e) {
    console.error(e)
    res.writeHead(500).end()
  }
}).listen(port,'127.0.0.1',()=>console.log('Local http://127.0.0.1:'+port+'/'))
