import {books} from '../public/content.js'
import {codes} from '../public/codes.js'
const alphabet='ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
const roomId=()=>Array.from(crypto.getRandomValues(new Uint8Array(6)),b=>alphabet[b%32]).join('')
async function digest(token){
  const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(token))
  return btoa(String.fromCharCode(...new Uint8Array(bytes)))
}
function reply(body,status=200){
  return Response.json(body,{status,headers:{'Cache-Control':'no-store'}})
}
const invalid=()=>reply({error:'入唔到房，請核對房號或者重新開房。'},404)

export async function handle(request,db){
  if(!request.headers.get('content-type')?.startsWith('application/json')||
      +request.headers.get('content-length')>1024)return reply({error:'格式錯誤'},400)
  const body=await request.json().catch(()=>null)
  if(typeof body?.token!=='string'||!/^[a-f0-9]{48}$/.test(body.token))return invalid()
  const {action,book,index,code}=body
  let {room}=body
  const hash=await digest(body.token)
  const now=Date.now()
  const query=(sql,...args)=>db.prepare(sql).bind(...args)
  if(action==='create'){
    if(!Number.isInteger(book)||!books[book])return reply({error:'請揀篇章。'},400)
    await query('DELETE FROM rooms WHERE expires <= ?',now).run()
    // One host secret per create. Repeating the same request recovers the same room.
    for(let retry=0;retry<4;retry++){
      await query('INSERT OR IGNORE INTO rooms(id,host,book,expires) VALUES(?,?,?,?)',
        roomId(),hash,book,now+20*60000).run()
      const own=await query('SELECT id FROM rooms WHERE host=?',hash).first()
      if(own){room=own.id;break}
    }
  }
  if(typeof room!=='string'||!/^[A-HJ-NP-Z2-9]{6}$/.test(room))return invalid()
  if(action==='join'){
    await query('UPDATE rooms SET guest=?, starts=?, expires=? WHERE id=? AND host<>? AND guest IS NULL AND expires>?',
      hash,now+4500,now+3600000,room,hash,now).run()
  }
  const read=()=>query('SELECT * FROM rooms WHERE id=? AND expires>? AND (host=? OR guest=?)',
    room,now,hash,hash).first()
  let row=await read()
  if(!row)return invalid()
  const me=row.host===hash?'a':'b'
  if(action==='submit'){
    if(!row.starts||row.starts>now)return reply({error:'未開始呀！'},409)
    if(!Number.isSafeInteger(index)||index<0||index>row[me])return reply({error:'進度唔一致。'},409)
    const text=books[row.book].plain
    if(!codes[text[index]]?.includes(code))return reply({error:'請再試呢個字。'},422)
    if(index===row[me]&&!row.winner){
      // Matching the index makes each character idempotent, even with concurrent retries.
      // Commit the winning character and seal both scores in one SQLite write.
      await query(`UPDATE rooms SET ${me}=${me}+1,
        winner=CASE WHEN ${me}+1=? THEN ? ELSE NULL END
        WHERE id=? AND ${me}=? AND winner IS NULL AND starts<=? AND expires>?
          AND ${me==='a'?'host':'guest'}=?`,
        text.length,me,room,index,now,now,hash).run()
      row=await read()
    }
  }else if(action==='leave'){
    if(!row.guest){
      await query('DELETE FROM rooms WHERE id=? AND host=? AND guest IS NULL',room,hash).run()
    }
    await query('UPDATE rooms SET winner=? WHERE id=? AND winner IS NULL AND guest IS NOT NULL AND (host=? OR guest=?)',
      me==='a'?'b':'a',room,hash,hash).run()
    return reply({left:true})
  }else if(!['create','join','poll'].includes(action))return invalid()
  if(!row)return invalid()
  return reply({room,me,book:row.book,start:row.starts,now:Date.now(),a:row.a,b:row.b,winner:row.winner})
}
