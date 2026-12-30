import {betterAuth} from 'better-auth'
import {emailOTP} from 'better-auth/plugins/email-otp'
import {passkey} from '@better-auth/passkey'

const providers=['google','apple','github','microsoft']
export const originFor=env=>env.localOrigin||'https://toog.it'
const newRegistration={
  requireSession:false,
  // Only the server chooses an identity. Nothing is persisted until the
  // authenticator verifies the challenge and local user verification.
  async resolveUser(){
    const id='new-'+crypto.randomUUID()
    return {id,name:'玩家 '+id.slice(4,10).toUpperCase()}
  },
  async afterVerification({ctx,user,context}){
    if(context!=='new'||!user.id.startsWith('new-')||ctx.body.createSession!==true)
      throw Error('Invalid signup')
    // Better Auth requires a unique email. This reserved domain cannot receive mail.
    const account=await ctx.context.internalAdapter.createUser({
      email:user.id+'@passkey.invalid',emailVerified:false,name:user.name
    })
    return {userId:account.id}
  }
}

export function configured(env){
  const enabled={}
  for(const name of providers){
    const key=name.toUpperCase()
    const clientId=env[key+'_CLIENT_ID'],clientSecret=env[key+'_CLIENT_SECRET']
    if(clientId&&clientSecret)enabled[name]={clientId,clientSecret,
      ...(name==='microsoft'?{tenantId:'common'}:{})}
  }
  return enabled
}

export async function hash(value){
  const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(value))
  return Array.from(new Uint8Array(bytes),v=>v.toString(16).padStart(2,'0')).join('')
}

// Each counter is incremented atomically across Worker instances. Reserve
// capacity before issuing a code so a rate-limited request cannot replace it.
async function reserve(db,key,limit,until,now){
  return (await db.prepare(`INSERT INTO mail_limits(bucket,hits,expires) VALUES(?,1,?)
    ON CONFLICT(bucket) DO UPDATE SET hits=CASE WHEN expires<=? THEN 1 ELSE hits+1 END,
    expires=CASE WHEN expires<=? THEN excluded.expires ELSE expires END
    WHERE hits<? OR expires<=?`).bind(key,until,now,now,limit,now).run()).meta.changes===1
}
async function canMail(env,email,ip){
  const db=env.DB,now=Date.now(),date=new Date(now)
  const monthEnd=Date.UTC(date.getUTCFullYear(),date.getUTCMonth()+1,1)
  const address=await hash(email),source=await hash(ip)
  if(!await reserve(db,'ip:'+source,24,now+3600000,now)||
     !await reserve(db,'wait:'+address,1,now+60000,now)||
     !await reserve(db,'inbox:'+address,5,now+3600000,now)||
     !await reserve(db,'global',2000,monthEnd,now))return false
  await db.prepare('DELETE FROM mail_limits WHERE expires<=?').bind(now).run()
  return true
}

export function authFor(env,signup=false){
  const baseURL=originFor(env),socialProviders=configured(env)
  if(!env.BETTER_AUTH_SECRET)throw Error('Missing auth configuration')
  return betterAuth({
    appName:'倉頡大冒險',baseURL,secret:env.BETTER_AUTH_SECRET,
    database:env.DB.sqlite??env.DB,
    socialProviders,
    trustedOrigins:socialProviders.apple?['https://appleid.apple.com']:[],
    account:{encryptOAuthTokens:true,accountLinking:{
      enabled:true,disableImplicitLinking:true,allowDifferentEmails:true
    }},
    advanced:{cookiePrefix:'cj',ipAddress:{ipAddressHeaders:['cf-connecting-ip']}},
    session:{expiresIn:60*60*24*30,updateAge:86400},
    rateLimit:{enabled:true,storage:'database',window:60,max:60},
    plugins:[
      emailOTP({otpLength:6,expiresIn:600,allowedAttempts:5,storeOTP:'encrypted',
        async sendVerificationOTP({email,otp,type}){
          if(type!=='sign-in')throw Error('Unsupported mail type')
          await env.EMAIL.send({to:email,from:'login@auth.toog.it',
            subject:'倉頡大冒險｜登入驗證碼',
            text:'你嘅登入驗證碼係 '+otp+'。\n\n請喺 10 分鐘內返到倉頡大冒險輸入呢 6 個數字。唔好將驗證碼交畀其他人。\n如果你冇申請登入，可以忽略呢封電郵。'})
        }}),
      passkey({rpID:new URL(baseURL).hostname,rpName:'倉頡大冒險',origin:baseURL,
        registration:signup?newRegistration:undefined,
        authenticatorSelection:{residentKey:'required',userVerification:'required'}})
    ]
  })
}

const paths=new Set(['sign-in/social','sign-in/email-otp','sign-out','link-social','list-accounts',
  'email-otp/send-verification-otp','passkey/generate-register-options','passkey/verify-registration',
  'passkey/generate-authenticate-options','passkey/verify-authentication','passkey/list-user-passkeys',
  'passkey/delete-passkey'])
export async function login(request,env){
  const url=new URL(request.url),path=url.pathname.slice('/api/auth/'.length)
  const callback=path.startsWith('callback/')&&Object.hasOwn(configured(env),path.slice(9))
  if(url.origin!==originFor(env)||(!paths.has(path)&&!callback))return new Response(null,{status:404})
  if(!callback&&request.method==='POST'&&request.headers.get('origin')!==url.origin)
    return new Response(null,{status:403})
  if(path==='email-otp/send-verification-otp'||path==='sign-in/email-otp'){
    if(!env.EMAIL)return Response.json({code:'UNAVAILABLE'},{status:503})
    const input=await request.clone().json().catch(()=>null)
    const email=typeof input?.email==='string'?input.email.trim().toLowerCase():''
    if(email.length>254||email.endsWith('.invalid')||!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email))
      return Response.json({code:'INVALID_EMAIL'},{status:400})
    if(path==='email-otp/send-verification-otp'){
      if(input.type!=='sign-in')return new Response(null,{status:400})
      if(!await canMail(env,email,request.headers.get('cf-connecting-ip')||'local'))
        return Response.json({code:'TOO_MANY_REQUESTS'},{status:429})
    }
  }
  if(path==='passkey/delete-passkey'){
    if(request.method!=='POST')return new Response(null,{status:405})
    const user=await sessionUser(request,env)
    if(!user)return new Response(null,{status:401})
    if(!env.EMAIL||!user.emailVerified){
      const id=(await request.json().catch(()=>null))?.id
      if(typeof id!=='string')return new Response(null,{status:400})
      // Check and delete atomically, even if two devices remove keys at once.
      const result=await env.DB.prepare(`DELETE FROM passkey WHERE id=? AND userId=?
        AND EXISTS(SELECT 1 FROM passkey WHERE userId=? AND id<>?)`).bind(id,user.id,user.id,id).run()
      return result.meta.changes?Response.json({ok:true}):Response.json({code:'LAST_KEY'},{status:400})
    }
  }
  const signup=(path==='passkey/generate-register-options'||path==='passkey/verify-registration')&&
    url.searchParams.get('context')==='new'
  if(signup&&await sessionUser(request,env))return new Response(null,{status:409})
  const response=await authFor(env,signup).handler(request)
  // The game only uses the HttpOnly session cookie, never session tokens in JS.
  if(response.ok&&['passkey/verify-registration','passkey/verify-authentication','sign-in/email-otp'].includes(path))
    return Response.json({ok:true},{headers:response.headers})
  return response
}

export async function sessionUser(request,env){
  if(!request.headers.has('cookie')||new URL(request.url).origin!==originFor(env))return null
  const session=await authFor(env).api.getSession({headers:request.headers,query:{disableRefresh:true}})
  return session?.user??null
}
