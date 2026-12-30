import test from 'node:test'
import assert from 'node:assert/strict'
import {localDB} from '../scripts/local-db.mjs'
import worker from '../worker/index.js'
import {configured} from '../worker/auth.js'
import {progress,merge} from '../public/progress.js'

function fixture(){
  const origin='https://toog.it',inbox=[]
  const env={DB:localDB(),localOrigin:origin,BETTER_AUTH_SECRET:crypto.randomUUID(),
    EMAIL:{async send(msg){inbox.push(msg)}}}
  let device=0
  function browser(){
    const ip='192.0.2.'+(++device)
    let cookie=''
    async function post(path,body,status=200,from=origin){
      const resp=await worker.fetch(new Request(origin+'/api/'+path,{method:'POST',
        headers:{Origin:from,'Content-Type':'application/json',Cookie:cookie,'cf-connecting-ip':ip},
        body:JSON.stringify(body)}),env)
      const data=await resp.json().catch(()=>null)
      assert.equal(resp.status,status,path+' '+(data?.code||data?.error||''))
      const session=resp.headers.getSetCookie().find(s=>s.includes('cj.session_token='))
      if(session)cookie=session.split(';')[0]
      return data
    }
    async function enter(email){
      await post('auth/email-otp/send-verification-otp',{email,type:'sign-in'})
      const mail=inbox.at(-1)
      assert.equal(mail.to,email)
      assert.equal(mail.from,'login@auth.toog.it')
      const otp=mail.text.match(/[0-9]{6}/)[0]
      await post('auth/sign-in/email-otp',{email,otp})
      return (await post('player',{action:'open'})).id
    }
    return {post,enter}
  }
  return {env,browser,inbox}
}

test('Free deployment keeps email off, requires the canonical Passkey origin and only saves after verification',async()=>{
  const {env,browser,inbox}=fixture()
  delete env.EMAIL
  const a=browser()
  assert.deepEqual(await a.post('player',{action:'open'}),{id:null,providers:[],email:false,canonical:true})
  await a.post('auth/email-otp/send-verification-otp',{type:'sign-in',email:'blocked@example.org'},503)
  await a.post('auth/sign-in/email-otp',{email:'blocked@example.org',otp:'123456'},503)
  assert.equal(inbox.length,0)
  const path='/api/auth/passkey/generate-register-options?context=new'
  const preview=await worker.fetch(new Request('https://preview.example.org'+path),env)
  assert.equal(preview.status,404)
  const r=await worker.fetch(new Request(env.localOrigin+path,{headers:{'cf-connecting-ip':'192.0.2.3'}}),env)
  assert.equal(r.status,200)
  assert.equal(r.headers.get('cache-control'),'no-store')
  const options=await r.json()
  assert.equal(options.rp.id,'toog.it')
  assert.equal(options.authenticatorSelection.userVerification,'required')
  assert.equal(options.authenticatorSelection.residentKey,'required')
  assert.equal(env.DB.sqlite.prepare('SELECT COUNT(*) AS n FROM user').get().n,0)
  await a.post('player',{action:'history'},401)
})

test('an account cannot lose its last Passkey when email is disabled',async()=>{
  const {env,browser}=fixture(),a=browser(),b=browser()
  await a.enter('one@example.org')
  await b.enter('two@example.org')
  delete env.EMAIL
  const db=env.DB.sqlite
  for(const key of ['first','second'])db.prepare(`INSERT INTO passkey
    (id,userId,publicKey,credentialID,counter,deviceType,backedUp)
    SELECT ?,id,'test',?,0,'singleDevice',0 FROM user WHERE email='one@example.org'`).run(key,key)
  await b.post('auth/passkey/delete-passkey',{id:'first'},400)
  await a.post('auth/passkey/delete-passkey',{id:'first'})
  await a.post('auth/passkey/delete-passkey',{id:'second'},400)
  assert.equal(db.prepare('SELECT COUNT(*) AS n FROM passkey').get().n,1)
})

test('verified email owns a private cloud save, OTP cannot be reused',async()=>{
  const {browser,inbox,env}=fixture(),a=browser(),b=browser(),email='first@example.org'
  assert.equal((await a.post('player',{action:'open'})).id,null)
  const id=await a.enter(email)
  assert.ok(id)
  const otp=inbox[0].text.match(/[0-9]{6}/)[0]
  await b.post('auth/sign-in/email-otp',{email,otp},400)
  await b.post('auth/email-otp/send-verification-otp',{email,type:'sign-in'},429)
  assert.equal(inbox.length,1)
  await b.post('player',{action:'sync',id},401)
  await a.post('player',{action:'history',id},403,'https://other.example')
  const save=await a.post('player',{action:'sync',id,progress:{learn:[2],missed:'明日',best:18}})
  assert.equal(save.progress.learn[0],2)
  env.DB.sqlite.exec('DELETE FROM mail_limits')
  assert.equal(await b.enter(email),id)
  assert.equal((await b.post('player',{action:'open'})).progress.best,18)
  const other=browser()
  assert.notEqual(await other.enter('second@example.org'),id)
  await other.post('player',{action:'history',id},409)
  await b.post('auth/sign-out',{})
  await b.post('player',{action:'history',id},401)
})

test('expired codes and mail requests over the site budget are rejected',async()=>{
  const {browser,inbox,env}=fixture(),a=browser(),email='expired@example.org'
  await a.post('auth/email-otp/send-verification-otp',{email,type:'sign-in'})
  const otp=inbox[0].text.match(/[0-9]{6}/)[0]
  env.DB.sqlite.exec("UPDATE verification SET expiresAt='2000-01-01T00:00:00.000Z'")
  await a.post('auth/sign-in/email-otp',{email,otp},400)
  env.DB.sqlite.exec("UPDATE mail_limits SET hits=2000 WHERE bucket='global'")
  await a.post('auth/email-otp/send-verification-otp',{email:'limit@example.org',type:'sign-in'},429)
  assert.equal(inbox.length,1)
})

test('partial lessons, texts, seals and reviewed mistakes merge without regression',()=>{
  const original=progress({learn:[4],missed:'日月',read:[12],seals:[1],best:46})
  const a=merge(original,{learn:[1,5],missed:'月明',recall:[7]},'日月')
  const b=merge(a,{...original,learn:[6],best:9},'日月')
  assert.deepEqual(b.learn.slice(0,2),[6,5])
  assert.equal(b.missed,'月明')
  assert.equal(b.read[0],12)
  assert.equal(b.recall[0],7)
  assert.equal(b.best,46)
  assert.equal(b.seals[0],1)
  assert.equal(progress({missed:'<x>',learn:[999]}).missed,'')
  assert.equal(progress({learn:[999]}).learn[0],6)
  assert.deepEqual(configured({GOOGLE_CLIENT_ID:'incomplete'}),{})
  for(const name of ['GOOGLE','APPLE','GITHUB','MICROSOFT']){
    const enabled=configured({[name+'_CLIENT_ID']:'test',[name+'_CLIENT_SECRET']:'test'})
    assert.deepEqual(Object.keys(enabled),[name.toLowerCase()])
  }
})

test('only the two players get their server result, even across devices and room cleanup',async()=>{
  const {browser,env}=fixture(),a=browser(),b=browser(),next=browser()
  const id=await a.enter('host@example.org'),guestId=await b.enter('other@example.org')
  const token='a'.repeat(48),fresh='f'.repeat(48),guest='b'.repeat(48)
  const {room}=await a.post('room',{action:'create',player:id,token,book:0})
  await a.post('room',{action:'join',token:fresh,room},404)
  await b.post('room',{action:'join',token:guest,room})
  env.DB.sqlite.exec('DELETE FROM mail_limits')
  assert.equal(await next.enter('host@example.org'),id)
  assert.equal((await next.post('player',{action:'history',id})).room.room,room)
  await next.post('room',{action:'transfer',token:fresh,room,player:id})
  await a.post('room',{action:'poll',token,room},404)
  await b.post('room',{action:'leave',room,token:guest})
  await b.post('room',{action:'leave',room,token:guest})
  env.DB.sqlite.exec('DELETE FROM rooms')
  const history=await next.post('player',{action:'history',id})
  assert.equal(history.total,1)
  assert.equal(history.wins,1)
  assert.equal((await b.post('player',{action:'history',id:guestId})).wins,0)
  assert.equal(history.room,null)
})

test('guest match proof imports once and cannot be edited to change the score',async()=>{
  const {browser}=fixture(),a=browser(),b=browser()
  const token='a'.repeat(48)
  const {room}=await a.post('room',{action:'create',token,book:1})
  await b.post('room',{action:'join',token:'b'.repeat(48),room})
  const {receipt}=await a.post('room',{action:'leave',room,token})
  assert.ok(receipt)
  const id=await a.enter('visitor@example.org')
  await a.post('player',{action:'claim',id,token:receipt+'abc'},400)
  for(let i=0;i<2;i++)await a.post('player',{action:'claim',id,token:receipt})
  const stats=await a.post('player',{action:'history',id})
  assert.equal(stats.total,1)
  assert.equal(stats.wins,0)
})
