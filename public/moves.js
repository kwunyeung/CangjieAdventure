export const fullPower=5
export const moves=[null,
  {name:'流光拳',color:'#48efeb'},
  {name:'雙龍掌',color:'#ffb337'},
  {name:'旋風拳',color:'#75ff88'},
  {name:'雷霆拳',color:'#bc8bff'},
  {name:'流星拳',color:'#ff6642'},
  {name:'醒獅破陣',color:'#ffda52'}
]

export const hasPower=s=>s.mode==='story'||s.mode==='duel'
export function breakChain(s){
  s.dirty=true
  s.combo=0
  if(s.power<fullPower)s.power=0
}

// Called once per confirmed character, never on a partial code or a network retry.
export function strike(s){
  const length=s.prefix.length
  s.combo++
  s.bestCombo=Math.max(s.bestCombo||0,s.combo)
  s.total++
  s.move=s.boost?6:length
  if(s.boost)s.boost--
  else if(hasPower(s)&&!s.dirty)s.power=Math.min(fullPower,s.power+Math.ceil(length/2))
  if(s.mode==='story')s.elapsed=Math.max(0,s.elapsed-2*(1+length))
}

export function unleash(s){
  if(!hasPower(s)||s.over||s.power!==fullPower||s.boost)return false
  s.power=0
  s.boost=3
  s.elapsed=0
  return true
}
