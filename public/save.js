import {lengths,progress,merge} from './progress.js'

export async function api(path,data){
  const abort=new AbortController(),timer=setTimeout(()=>abort.abort(),15000)
  try{
    const r=await fetch('/api/'+path,{method:data?'POST':'GET',credentials:'same-origin',
      cache:'no-store',signal:abort.signal,keepalive:path==='player',
      ...(data?{headers:{'Content-Type':'application/json'},body:JSON.stringify(data)}:{})})
    const body=await r.json().catch(()=>null)
    if(!r.ok||!body)throw Object.assign(new Error('Request failed'),{status:r.status})
    return body
  }finally{clearTimeout(timer)}
}

export function saveStore(storage,notify){
  const read=k=>{try{return JSON.parse(storage.get(k))}catch{return null}}
  const put=(k,v)=>storage.set(k,JSON.stringify(v))
  function guest(){
    if(read('guest'))return progress(read('guest'))
    // Import the original per-device course flags on first use.
    const v=progress({best:Number(storage.get('best')),missed:storage.get('missed')})
    v.learn=lengths.learn.map((n,i)=>storage.get('course.'+i)?n:0)
    v.seals=v.seals.map((_,i)=>storage.get('seal'+i)?1:0)
    return v
  }
  const saved=storage.get('owner')
  let id=/^[a-f0-9]{32}$/.test(saved)?saved:'',data=id?progress(read('save.'+id)?.data):guest()
  let base=progress(read('save.'+id)?.base),timer,running,state=id?'pull':'guest'
  function status(next){state=next;notify(next)}
  function persist(){
    if(id)put('save.'+id,{base,data})
    else put('guest',data)
  }
  const dirty=()=>JSON.stringify(data)!==JSON.stringify(base)
  function schedule(){
    if(!id)return
    status('pending')
    if(!timer)timer=setTimeout(()=>flush().catch(()=>{}),850)
  }
  function detach(next){
    clearTimeout(timer);timer=null
    if(!dirty())storage.remove('save.'+id)
    if(storage.get('owner')===id)storage.remove('owner')
    try{sessionStorage.removeItem('cj.match')}catch{}
    id='';data=guest();base=progress()
    status(next)
  }
  function update(group,i,n){
    if(group==='best')data.best=Math.max(data.best,n)
    else if(group==='missed')data.missed=i
    else data[group][i]=Math.max(data[group][i],n)
    persist()
    schedule()
  }
  async function refresh(){
    const owner=id
    if(!owner)return
    const sent=progress(data)
    const result=await api('player',{action:'sync',id:owner,progress:sent,previous:base.missed})
    if(owner!==id)return
    base=progress(result.progress)
    data=merge(base,data,sent.missed)
    persist()
    if(dirty())schedule()
    else status('synced')
  }
  async function flush(){
    if(!id)return
    clearTimeout(timer);timer=null
    if(running){await running;if(!dirty())return}
    running=refresh().catch(e=>{
      if(e.status===401||e.status===409)detach('expired')
      else status('offline')
      throw e
    }).finally(()=>{running=null})
    return running
  }
  function receipts(){
    const entries=read('receipts')
    return Array.isArray(entries)?entries.filter(v=>typeof v==='string'):[]
  }
  function record(token){
    if(!token)return
    put('receipts',[...new Set([...receipts(),token])].slice(-100))
  }
  async function enter(result,includeGuest){
    if(running)await running.catch(()=>{})
    const oldGuest=guest()
    id=result.id
    storage.set('owner',id)
    const cached=read('save.'+id)
    base=progress(result.progress)
    data=merge(base,cached?.data,cached?.base?.missed)
    if(includeGuest)data=merge(data,oldGuest)
    persist()
    status('synced')
    if(dirty())await flush()
    if(includeGuest){
      put('guest',progress())
      for(const token of receipts()){
        try{await api('player',{action:'claim',id,token})}
        catch(e){if(e.status!==400)throw e}
        put('receipts',receipts().filter(t=>t!==token))
      }
    }
  }
  async function logout(){
    if(state!=='expired')await flush()
    await api('auth/sign-out',{})
    detach('guest')
  }
  function retry(){if(id&&state!=='expired')flush().catch(()=>{})}
  addEventListener('online',retry)
  document.addEventListener('visibilitychange',()=>{
    if(!document.hidden||dirty())retry()
  })
  addEventListener('storage',e=>{
    if(e.key==='cj.owner'&&e.newValue!==id)location.reload()
  })
  return {get data(){return data},get id(){return id},get state(){return state},
    update,enter,logout,flush,record,receipts,retry,
    hasGuest:()=>JSON.stringify(guest())!==JSON.stringify(progress())||!!receipts().length}
}
