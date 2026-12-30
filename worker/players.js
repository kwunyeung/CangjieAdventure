import {SignJWT,jwtVerify} from 'jose'
import {progress,merge} from '../public/progress.js'
import {hash,sessionUser,configured,originFor} from './auth.js'

const ok=(data,status=200)=>Response.json(data,{status})
const signingKey=secret=>new TextEncoder().encode('cj-match-v1:'+secret)
const issuer='cj:duel'
export async function guestResult(row,me,secret){
  if(!secret||!row.winner||row[me==='a'?'host_player':'guest_player'])return
  // The room token hash never leaves the server. A retry gets the same claim ID.
  const id=await hash([row[me==='a'?'host':'guest'],row.id,row.starts].join(':'))
  return new SignJWT({book:row.book,won:Number(row.winner===me),mine:row[me],
    theirs:row[me==='a'?'b':'a'],ended:row.ended||Date.now()})
    .setProtectedHeader({alg:'HS256'}).setIssuer(issuer).setJti(id).setIssuedAt()
    .setExpirationTime('90d').sign(signingKey(secret))
}
async function claim(env,id,token){
  let result
  try{
    result=(await jwtVerify(token,signingKey(env.BETTER_AUTH_SECRET),
      {issuer,algorithms:['HS256'],requiredClaims:['exp','jti']})).payload
  }catch{return ok({error:'呢場訪客紀錄已失效。'},400)}
  await env.DB.prepare(`INSERT INTO duel_results(player,book,won,mine,theirs,ended,receipt)
    VALUES(?,?,?,?,?,?,?) ON CONFLICT(receipt) DO NOTHING`)
    .bind(id,result.book,result.won,result.mine,result.theirs,result.ended,result.jti).run()
  return ok({ok:true})
}

export async function identify(request,env){
  const user=await sessionUser(request,env)
  if(!user)return null
  const result=await env.DB.prepare('SELECT id FROM players WHERE identity=?').bind(user.id).first()
  if(result)return result.id
  await env.DB.prepare('INSERT OR IGNORE INTO players(identity) VALUES(?)').bind(user.id).run()
  return (await env.DB.prepare('SELECT id FROM players WHERE identity=?').bind(user.id).first()).id
}

export async function player(request,env){
  const body=await request.json().catch(()=>null)
  if(!body)return ok({error:'格式錯誤'},400)
  const options={providers:Object.keys(configured(env)),email:!!env.EMAIL,canonical:new URL(request.url).origin===originFor(env)}
  const id=await identify(request,env)
  if(!id)return body.action==='open'?ok({...options,id:null}):ok({error:'請重新登入。'},401)
  if(body.action!=='open'&&body.id!==id)return ok({error:'帳戶已經改變，請重新登入。'},409)
  const sql=(str,...params)=>env.DB.prepare(str).bind(...params)
  if(body.action==='claim')return claim(env,id,body.token)
  if(body.action==='history'){
    const cursor=Number.isSafeInteger(body.before)?body.before:Number.MAX_SAFE_INTEGER
    const {results}=await sql(`SELECT id,book,won,mine,theirs,ended FROM duel_results
      WHERE player=? AND id<? ORDER BY id DESC LIMIT 11`,id,cursor).all()
    const stats=await sql('SELECT count(*) total,coalesce(sum(won),0) wins FROM duel_results WHERE player=?',id).first()
    const room=await sql(`SELECT id AS room, book FROM rooms WHERE
      (host_player=? OR guest_player=?) AND expires>? AND winner IS NULL ORDER BY expires DESC LIMIT 1`,id,id,Date.now()).first()
    return ok({games:results.slice(0,10),more:results.length>10,room,...stats})
  }
  if(body.action!=='open'&&body.action!=='sync')return ok({error:'請重新整理。'},400)
  for(let attempt=0;attempt<5;attempt++){
    const row=await sql('SELECT progress,revision FROM players WHERE id=?',id).first()
    const existing=progress(JSON.parse(row.progress))
    if(body.action==='open')return ok({id,...options,progress:existing})
    const updated=merge(existing,body.progress,body.previous)
    const json=JSON.stringify(updated)
    if(json===row.progress)return ok({id,progress:updated})
    const saved=await sql('UPDATE players SET progress=?,revision=revision+1 WHERE id=? AND revision=?',
      json,id,row.revision).run()
    if(saved.meta.changes)return ok({id,progress:updated})
  }
  return ok({error:'請再同步。'},503)
}
