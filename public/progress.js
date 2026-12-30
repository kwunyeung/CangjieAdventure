import {lessons,books} from './content.js'
import {chapters} from './campaign.js'
import {codes} from './codes.js'

export const lengths={
  learn:lessons.map(l=>l.items.length),read:books.map(b=>b.plain.length),
  recall:books.map(b=>b.plain.length),seals:chapters.map(()=>1)
}
const clamp=(v,max)=>Number.isSafeInteger(v)?Math.max(0,Math.min(max,v)):0
const mistakes=str=>[...new Set(typeof str==='string'?str:'')].filter(c=>Object.hasOwn(codes,c))
export function progress(data={}){
  const out={best:clamp(data?.best,1e7),missed:mistakes(data?.missed).join('')}
  for(const [group,sizes] of Object.entries(lengths))
    out[group]=sizes.map((n,i)=>clamp(data?.[group]?.[i],n))
  return out
}
// Keep the furthest confirmed character, not the most recently opened device.
// Apply only changes to the mistake list since that device's last sync.
export function merge(remote,local,previous=''){
  const out=progress(remote),next=progress(local),before=mistakes(previous)
  out.best=Math.max(out.best,next.best)
  for(const group of Object.keys(lengths))
    next[group].forEach((n,i)=>{out[group][i]=Math.max(n,out[group][i])})
  const missed=new Set(out.missed)
  for(const c of before)if(!next.missed.includes(c))missed.delete(c)
  for(const c of next.missed)if(!before.includes(c))missed.add(c)
  out.missed=[...missed].join('')
  return out
}
