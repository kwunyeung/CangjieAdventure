// Training is untimed. Walk with the arrow keys or tap the floor.
// Activating a prop runs to its position before opening the drill.
export const stations=[
  {x:.114,title:'字根書架',action:'roots'},
  {x:.29,title:'拆字卷軸',action:'lessons'},
  {x:.746,title:'木人樁',action:'dummy'},
  {x:.916,title:'醒獅陣',action:'spar'}
]
export function hallState(){
  return {x:.371,y:.91,dx:0,dy:0,facing:1,walking:false,target:null,near:null}
}
export function walk(h,dt,instant){
  const prev=h.x
  if(h.target){
    const {x,y,action}=h.target
    const length=Math.hypot(x-h.x,(y-h.y)*.4)
    const step=instant?1:Math.min(1,dt*.53/Math.max(length,.0001))
    h.x+=(x-h.x)*step
    h.y+=(y-h.y)*step
    if(step===1){h.target=null;h.arrived=action}
  }else{
    h.x=Math.min(.95,Math.max(.05,h.x+dt*.39*h.dx))
    h.y=Math.min(.968,Math.max(.77,h.y+dt*.34*h.dy))
  }
  h.walking=Math.abs(prev-h.x)>.0001||h.dy!==0
  if(prev!==h.x)h.facing=Math.sign(h.x-prev)
  h.near=stations.find(v=>Math.abs(v.x-h.x)<.079)
  const action=h.arrived
  h.arrived=null
  return action
}
export function goTo(h,place){
  h.explored=true
  h.dx=h.dy=0
  h.target={x:place.x,y:.85,action:place.action}
}
export function hallControls(h,world,activate){
  const labels=document.querySelector('#stations')
  labels.innerHTML=stations.map(({x,title,action})=>`<button class="station" data-station="${action}" style="left:${x*100}%">${title}</button>`).join('')
  labels.onclick=e=>{
    const place=stations.find(p=>p.action===e.target.closest('button')?.dataset.station)
    if(place)goTo(h,place)
  }
  world.onclick=e=>{
    if(e.target.closest('button'))return
    const bounds=world.getBoundingClientRect()
    const x=(e.clientX-bounds.x+(h.offset||0))/(h.width||bounds.width)
    const y=(e.clientY-bounds.y)/bounds.height
    if(e.target.closest('#lesson'))return activate('continue')
    const place=stations.find(v=>Math.abs(v.x-x)<.07)
    if(place&&y<.755)goTo(h,place)
    else if(y>.68){
      h.explored=true
      h.target={x:Math.min(.95,Math.max(.05,x)),y:Math.min(.965,Math.max(.77,y))}
    }
  }
}
export function moveKey(h,key,down){
  if(!['ArrowLeft','ArrowRight','ArrowDown','ArrowUp'].includes(key))return false
  if(down){h.target=null;h.explored=true}
  if(key==='ArrowLeft'||key==='ArrowRight')h.dx=down?(key==='ArrowLeft'?-1:1):0
  else h.dy=down?(key==='ArrowUp'?-1:1):0
  return true
}
// Keep the hall in proportion on tall phones. Floor taps and the hero share
// the same camera offset, even when the entire backdrop cannot fit.
export function hallCamera(s,w,h){
  const width=w/h<1.82?Math.round(2.36*h):w
  const anchor=s.hall?.x??(s.drill==='dummy'?.746:.5)
  const screen=s.drill==='dummy'?.8:anchor
  const offset=Math.round(Math.min(width-w,Math.max(0,width*anchor-w*screen)))
  if(s.hall)Object.assign(s.hall,{offset,width})
  return {width,offset,x:width*anchor-offset}
}
export function drillWords(kind){
  const pool=kind==='dummy'?'日月木火土山口明林昌早千白拍沐休扣苗炎字':'香茶北角中環上船碼頭月光港之光星夜風早晨'
  const letters=[...pool]
  for(let i=letters.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1))
    ;[letters[i],letters[j]]=[letters[j],letters[i]]
  }
  return [...new Set(letters)].slice(0,kind==='dummy'?10:8).join('')
}
