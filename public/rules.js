import {strike,breakChain} from './moves.js'
import {codes} from './codes.js'
import {lessons,books,waves} from './content.js'
import {stages,deadline,chapters} from './campaign.js'

export {stages}
export function wave(n, random=Math.random){
  // First nine targets teach the rhythm before groups and bosses join in.
  const level=Math.min(3,Math.floor(n/3))
  const boss=n>=11 && n%4===3
  const group=n<9||boss?1:Math.min(3,2+Math.floor((n-9)/8))
  const pool=waves[level]
  const first=Math.floor(random()*pool.length)
  const targets=Array.from({length:group},(_,i)=>pool[(first+i)%pool.length])
  if(boss)targets[0]='我喺碼頭等你一齊飲茶啦'
  const word=targets[0]
  const limit=Math.max(6,20-n*.35)+targets.join('').length*Math.max(2,5-n*.08)
  return {word,boss,group,targets,limit}
}
export function start(mode,id,recall=false) {
  const night=mode==='story'&&id===chapters.length
  const text=mode==='learn'?lessons[id].items:mode==='story'?stages[id]?.[0][0]:books[id].plain
  return {mode,id,recall,night,text,index:0,task:0,prefix:'',power:0,boost:0,dirty:false,move:0,hint:null,miss:false,total:0,combo:0,errors:0,
    missed:[],review:false,lives:3,elapsed:0,wave:night?wave(0):null,over:false,won:false,merged:false}
}
export const word=s=>s.wave?.word??s.text
export const char=s=>word(s)[s.index]
export const readyToCommit=s=>!s.merged&&!s.over&&!!s.prefix&&!!codes[char(s)]?.includes(s.prefix)
export const targetCode=s=>codes[char(s)]?.find(code=>code.startsWith(s.prefix))||''
export const isMasked=s=>s.recall && s.index%3===1 && !s.hint && !s.miss
export const guided=s=>s.miss||(s.hint??(!!s.boost||s.mode==='learn'&&!s.review&&s.index<lessons[s.id].show))
export function keyResult(s,key){
  if (s.over||s.merged) return
  if(key==='Backspace'){
    s.prefix=s.prefix.slice(0,-1)
    s.miss=false
    return 'erase'
  }
  if(key===' '){
    if(!s.prefix)return
    if(!readyToCommit(s)){
      s.miss=true
      breakChain(s)
      return 'incomplete'
    }
    s.miss=false
    strike(s)
    s.merged=true
    return 'hit'
  }
  const options=codes[char(s)]
  // A phone IME can return a resolved character instead of individual keys.
  // Stage it only if it matches this prompt. Space is still required.
  const next=key===char(s)?targetCode(s):s.prefix+key
  if(!options?.some(code=>code.startsWith(next))){
    s.miss=true
    s.errors++
    if(s.mode==='learn'&&!s.missed.includes(char(s)))s.missed.push(char(s))
    breakChain(s)
    return 'wrong'
  }
  s.miss=false
  s.prefix=next
  return readyToCommit(s)?'ready':'charge'
}
export function advance(s){
  s.prefix=''
  s.dirty=s.merged=s.miss=false
  s.hint=null
  s.index++
  if(s.index<word(s).length)return
  if(s.mode==='story'){
    s.index=0
    if(s.wave?.group>1){
      s.wave.group--
      s.wave.targets.shift()
      s.wave.word=s.wave.targets[0]
      return
    }
    s.task++
    s.elapsed=0
    if(s.night){
      s.wave=wave(s.task)
      return
    }
    if(s.task<stages[s.id].length){
      s.text=stages[s.id][s.task][0]
      return
    }
  }
  s.over=s.won=true
}
export function tick(s,dt){
  if(s.over||s.merged||s.boost)return false
  const limit=deadline(s)
  if(!limit)return false
  s.elapsed+=dt
  if(s.elapsed<limit)return false
  s.elapsed=0
  breakChain(s)
  s.lives--
  s.over=!s.lives
  return true
}
