import {boss,chapter} from './campaign.js'

// Distance in screen heights survives every hit and enemy change. Pausing, a
// chapter boss, or the reduced motion preference holds all scenery in place.
export function travel(s,dt){
  if(s.mode==='story'&&!s.over&&!boss(s))s.distance=(s.distance||0)+dt*.63
}
export function scenery(bg,s,w,h){
  const span=Math.round(h*2.35)
  if(+bg.dataset.viewport!==w||+bg.dataset.span!==span||!bg.childElementCount){
    bg.dataset.viewport=w
    bg.dataset.span=span
    bg.style.backgroundImage='none'
    const tiles=Math.ceil(w/span)+2
    bg.innerHTML=Array.from({length:tiles},(_,i)=>
      `<div class="panorama ${chapter(s).scene}" style="width:${span+1}px;left:${i*span}px;background-image:url(./${chapter(s).scene}.jpg)"></div>`).join('')
  }
  const distance=(s.distance||0)*h
  bg.style.transform=`translate3d(${-(distance*.29%span)}px,0,0)`
}
// Join each painted city block behind architectural posts. The skyline
// travels slower than the walkway, street lamps and the near platform edge.
export function foreground(g,s,w,h){
  const dist=(s.distance||0)*h
  const night=s.id>=3
  const ferry=s.id===2
  g.save()
  const base=h*.89
  if(s.id!==0){
    const stride=h*(ferry?.68:.98)
    const rail=ferry?'#28504c':night?'#302352':'#1b4343'
    for(let x=stride-dist*.68%stride;x<w+stride;x+=stride){
      const width=h*.014
      const top=h*(ferry?.75:.56)
      g.fillStyle=rail;g.fillRect(x-width,top,width*2,base-top)
      g.fillStyle=night?'#bc5bf1':'#ffdc83';g.fillRect(x-width,top,width*.4,base-top)
      g.shadowBlur=12;g.shadowColor=night?'#ff3ef5':'#ffbd44'
      g.fillStyle=night?'#ffe4ff':'#ffedac'
      g.fillRect(x-2*width,top-4*width,width*4,width*4)
      g.shadowBlur=0
    }
    g.fillStyle=rail;g.fillRect(0,h*.769,w,h*.018)
    g.fillStyle=night?'#fc4dda':'#ffda88';g.fillRect(0,h*.766,w,h*.006)
  }
  const colors=[['#aa7139','#e7ad5d','#fff2b8'],['#304443','#698686','#ffd758'],['#5d322d','#bc7243','#ffbb71'],['#0d1836','#383064','#37f1eb']][Math.min(3,s.id)]
  const step=h*.31
  g.fillStyle=colors[0];g.fillRect(0,base,w,h-base)
  for(let x=-dist%step;x<w;x+=step){
    g.fillStyle=colors[1];g.fillRect(x,base,step-2,h*.074)
    g.fillStyle=colors[2];g.fillRect(x,base,step-3,h*.008)
    g.fillStyle=colors[0];g.fillRect(x+.03*h,base+h*.02,4,4)
    g.fillStyle=colors[2];g.fillRect(x+.022*h,base+h*.083,.112*h,h*.007)
  }
  g.restore()
}
