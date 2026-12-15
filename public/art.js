import {attack,summonLion} from './effects.js'
import {moves} from './moves.js'
import {hallCamera} from './hall.js'
import {gate} from './gate.js'
import {scenery,foreground} from './scroll.js'
import {boss,chapter,pressure,phase} from './campaign.js'
import {road,runner,lion,wings} from './arcade.js'
const sheet=new Image()
sheet.src='./fighters.png'
// Bounds, foot centres and baselines for the eight frames.
const frames=[
  [8,9,212,256,133,259],[280,10,212,256,389,259],[542,10,220,256,659,259],[808,10,252,256,928,259],
  [30,324,198,176,130,489],[296,318,196,177,396,482],[550,326,215,177,661,491],[835,313,209,184,934,481]
]
const TAU=Math.PI*2
const clamp=v=>Math.max(0,Math.min(1,v))
export function stage(){
  const canvas=document.querySelector('#field')
  const bg=document.querySelector('#backdrop')
  const ctx=canvas.getContext('2d')
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  const actors=[]
  let W,H,gateAt=null,t=0,enter=0,last=0,hit=-5,hurt=-5,summonAt=-5,shot,light,nextLight=0,scene='cafe'
  const motes=Array.from({length:42},()=>[Math.random(),Math.random(),Math.random()])
  if(!reduced.matches)import('./lighting.js').then(m=>{light=m.lighting(document.querySelector('#light'),sheet)}).catch(()=>{})
  function resize(){
    W=canvas.clientWidth;H=canvas.clientHeight
    const d=Math.min(2,devicePixelRatio,2048/W)
    canvas.width=W*d;canvas.height=H*d;ctx.setTransform(d,0,0,d,0,0)
    bg.style.backgroundSize=scene==='hall'?'100% 100%':W<1.65*H?'auto 100%':'100% '+Math.max(H,Math.min(W*.435,H*1.3))+'px'
    bg.style.backgroundPosition=W<1.65*H?'30% bottom':'50% 74%'
  }
  new ResizeObserver(resize).observe(canvas)
  resize()
  function glow(x,y,r,color,intensity=1,ratio=1){
    if(!(r>0&&intensity>0))return
    ctx.save()
    ctx.translate(x,y);ctx.scale(1,ratio)
    const g=ctx.createRadialGradient(0,0,0,0,0,r)
    g.addColorStop(0,'rgba('+color+','+clamp(intensity)+')')
    g.addColorStop(.44,'rgba('+color+','+clamp(.38*intensity)+')')
    g.addColorStop(1,'rgba('+color+',0)')
    ctx.fillStyle=g;ctx.fillRect(-r,-r,2*r,2*r)
    ctx.restore()
  }
  function actor(id,x,y,height,tilt=0,alpha=1,bright=1){
    if(!sheet.complete||!sheet.naturalWidth||height<=0)return
    const [sx,sy,w,h,cx,foot]=frames[id]
    const scale=height/(id<4?240:158)
    if(!tilt&&alpha===1)actors.push({
      left:x+(sx-cx)*scale,bottom:y+(sy+h-foot)*scale,
      width:w*scale,height:h*scale,crop:frames[id]
    })
    ctx.save();ctx.globalAlpha=alpha;ctx.translate(x,y);ctx.rotate(tilt);ctx.scale(scale,scale)
    if(bright!==1)ctx.filter='brightness('+bright+')'
    ctx.drawImage(sheet,sx,sy,w,h,sx-cx,sy-foot,w,h)
    ctx.restore()
  }
  function sparks(x,y,r,age,color){
    if(age<0||age>1)return
    ctx.save()
    ctx.globalAlpha=1-age
    ctx.shadowBlur=10;ctx.shadowColor=color
    ctx.lineCap='round'
    ctx.strokeStyle=color;ctx.lineWidth=4*(1-age)+1
    ctx.beginPath();ctx.arc(x,y,r*Math.sqrt(age),0,TAU);ctx.stroke()
    ctx.strokeStyle='#fffbd0'
    for(let i=0;i<22;i++){
      const a=i*2.4,far=r*(.6+Math.sin(i*34)**2)*Math.sqrt(age)
      ctx.beginPath()
      ctx.moveTo(x+Math.cos(a)*far*.7,y+Math.sin(a)*far*.7)
      ctx.lineTo(x+Math.cos(a)*far,y+Math.sin(a)*far)
      ctx.stroke()
    }
    ctx.restore()
  }
  function draw(now,s,paused){
    const dt=paused||!last?0:Math.min((now-last)/1000,.08)
    t+=dt;last=now
    if(s.teaching||!W||!H||(paused&&t>0))return
    const story=s.mode==='story',night=s.night,learn=s.mode==='learn'
    const move=!reduced.matches
    const time=move?t:0
    const age=t-hit,tier=shot?.tier||1
    const danger=pressure(s)
    const leader=boss(s),forward=story&&s.forward
    const impact=shot&&age>.18&&age<.6
    const travel=shot&&age<=.18
    const charge=s.prefix.length&&!s.merged?1:0
    const hall=s.hall
    const cleared=leader&&!night&&phase(s)===2&&s.merged&&s.index===s.text.length-1
    const escape=move&&cleared?clamp((age-.52)/.97):0
    const cam=learn?hallCamera(s,W,H):null
    if(learn){
      bg.style.backgroundSize=cam.width+'px 100%'
      bg.style.backgroundPosition=(-cam.offset)+'px 0'
    }
    const size=hall?Math.min(W*.226,H*(hall.y-.5),195):learn?Math.min(W*.245,H*.405,226):Math.min(W*.215,H*(forward?.302:.32),195)*(1-escape*(forward?.72:.28))
    const py=H*(hall?hall.y:learn?.887:forward?.977-.178*escape:.916-.055*escape)
    const run=move?1-Math.exp(-Math.max(0,t-enter)*1.6):1
    const lane=s.task%2?1:-1
    const offset=Math.min(.24*W,.56*H)
    const startX=hall?cam.x:learn?(W<660?W*.154:Math.max(W*.174,W/2-Math.min(W*.245,H*.71))):
      forward?W/2+lane*offset*(s.task?2*run-1:run):W*(.11+.105*(1-Math.exp(-t*1.75)))
    const px=startX+((forward?.5:.855)*W-startX)*escape
    const scale=.34+run*.45+danger*.30
    const ex=forward?W/2-lane*offset*(leader?1:scale):
      leader?W*((W<680?.603:.765)-.065*danger):W*(1.06-.37*run-.33*danger)
    const enemyY=forward?H*(leader?.862:.67+.18*scale):py
    const enemyHeight=leader?Math.min(W*.26,H*(forward?.296:W<680?.319:.4)):size*(forward?scale*.85:.72)
    const radius=Math.min(.42*H,W<660?.285*W:W<801?.30*W:.18*W,236)
    actors.length=0
    ctx.clearRect(0,0,W,H)
    if(story&&!forward)scenery(bg,s,W,H)
    if(forward){
      bg.style.backgroundPosition='50% 56%'
      road(ctx,W,H,scene==='night',move?(s.distance||0)*1.55:0)
    }else if(story)foreground(ctx,s,W,H)
    if(!story&&!learn){
      document.querySelector('#light').hidden=true
      if(s.mode==='duel'){
        const h=Math.min(W*.16,H*.22)
        const x=W*(W<700?.43:.30),y=H*.95
        const dx=move?Math.sin(clamp(age/.4)*Math.PI)*h*.25:0
        actor(age<.31?3:0,x+dx,y,h)
        if(move&&shot){
          attack(ctx,tier,age,x+h*.3,y-h*.53,W*.8,H*.86,h)
          sparks(W*.8,H*.86,h*.86,(age-.18)/.42,moves[tier].color)
        }
        if(move)summonLion(ctx,t-summonAt,W,H)
      }
      return
    }
    if(leader&&!night){
      if(gateAt===null)gateAt=t
      gate(ctx,W,H,s,move?(cleared?age:t-gateAt):1)
    }
    if(learn&&!hall){
      glow(.5*W,.46*H,radius*1.03,'255,196,51',.67)
      glow(.5*W,.866*H,radius*.88,'255,235,109',.98,.18)
      glow(.5*W,.86*H,radius*.67,'255,254,201',1,.12)
    }
    for(const [u,v,z] of motes){
      const x=(u*W+Math.sin(time*.65+z*43)*18),y=(1-((v+time*(.023+z*.031))%1))*H
      glow(x,y,2+z*4,'255,208,86',.32)
      ctx.fillStyle='rgba(255,250,200,'+(.52+Math.sin(z*62+time)*.34)+')'
      ctx.beginPath();ctx.arc(x,y,z*1.8+.55,0,TAU);ctx.fill()
    }
    const punch=age<.3,stun=t-hurt<.46
    const swing=move?Math.sin(clamp(age/.34)*Math.PI):0
    const leap=swing*size*[0,.19,.28,.36,.52,.27,.54][tier]
    const rise=move?4*clamp(age/.42)*(1-clamp(age/.42))*size*[0,0,.045,.21,.09,.37,.21][tier]:0
    const hx=px+(forward?0:leap)-(stun?size*.13:0),hy=py-rise+(!move?0:story&&!leader?Math.abs(Math.sin(time*11))*(-.037*size):Math.sin(time*3)*2)
    glow(px,py,size*.62,'44,13,15',.8,.16)
    if(charge||punch)glow(hx,hy-size*.5,size*.92,'57,252,239',.84)
    const frame=stun?0:punch?3:(hall?.walking||story&&!leader||escape>0)&&move?1+Math.floor(t*9)%2:0
    if(punch&&move&&story&&!forward){
      for(let i=1;i<=Math.ceil(tier/2);i++)
        actor(i===1?3:2,hx-size*.14*i,hy+rise*.23*i,size,0,.32/i)
    }
    if(forward)runner(ctx,hx,hy-leap*.48,size,time,punch,stun,move&&(!leader||escape>0))
    else if(hall&&hall.facing===-1){
      ctx.save();ctx.translate(hx*2,0);ctx.scale(-1,1)
      actor(frame,hx,hy,size,0,.999)
      ctx.restore()
    }else actor(frame,hx,hy,size,stun?-.21:swing*[0,0,.08,-.21,.14,-.29,.15][tier],1,stun?1.72:1)
    if(story&&!(cleared&&age>=.6)){
      const count=s.wave?.group||1
      for(let i=count-1;i>=0;i--){
        const x=ex+i*Math.min(size*.91,W*.096)
        const lift=move?Math.max(0,Math.sin(t*4+i))**3*size*.11:0
        const struck=!i&&impact, retreat=struck&&shot.clear
        const fraction=clamp((age-.18)/.42)
        const offset=struck?size*(retreat?fraction*1.5:(.2+.075*tier)*Math.sin(fraction*Math.PI)):0
        const exit=retreat?fraction:0
        const targetX=x+offset*(forward?-lane:1)
        const targetY=enemyY-lift-size*.62*Math.sin(exit*Math.PI)
        glow(x,enemyY,enemyHeight*.77,'24,7,34',.82,.16)
        if(leader){
          const reveal=night||!move||cleared?1:clamp((t-gateAt-.38)*3)
          glow(x,enemyY-enemyHeight*.5,enemyHeight,'255,25,115',.75*reveal*(1-exit))
          if(reveal)lion(ctx,targetX,targetY,enemyHeight*reveal,s,time,danger,struck&&fraction<.48,exit)
        }else{
          if(!night&&s.id!==0&&!retreat)wings(ctx,targetX,targetY-enemyHeight*.48,enemyHeight,time,chapter(s).color)
          actor(struck?7:stun||danger>.76?6:lift>3?5:4,targetX,targetY,enemyHeight,exit,1-exit,struck?1.4:1)
        }
      }
    }
    const handX=hx+(forward?-lane*size*.24:size*(punch?.45:.39)),handY=hy-size*.5
    let destX=learn?.5*W:ex,destY=learn?.58*H:enemyY-enemyHeight*.54
    if(s.drill==='dummy'){
      destX=cam.x
      destY=H*(.52+.085*(s.index%3))
      const r=Math.min(.075*H,.08*W)
      ctx.save()
      ctx.shadowColor='#ff3317';ctx.shadowBlur=12
      for(let i=4;i>0;i--){
        ctx.fillStyle=i%2?'#e33220':'#ffefb8'
        ctx.beginPath();ctx.arc(destX,destY,r*i/4,0,TAU);ctx.fill()
      }
      ctx.restore()
    }else if(s.drill==='spar'){
      const h=Math.min(H*.36,W*.26)
      destX=W*.825;destY=H*.83-h*.51
      glow(destX,destY,h,'253,89,101',.78)
      const recoil=impact&&move?Math.sin((age-.18)/.42*Math.PI)*.2*h:0
      lion(ctx,destX+recoil,H*.83-recoil,h,{night:true},time,0,impact&&age<.38,0)
    }
    if(danger>.48){
      const f=clamp((danger-.72)/.28)
      const bx=destX+(hx-destX)*f,by=destY+(handY-destY)*f
      const ball=size*(.13+danger*.16)
      glow(bx,by,ball*1.7,'255,34,104',.7)
      glow(bx,by,ball,'255,108,40',1)
      glow(bx,by,ball*.52,'255,249,152',1)
      ctx.save()
      ctx.strokeStyle='#fff4c4';ctx.lineWidth=2
      ctx.beginPath();ctx.arc(bx,by,ball*.76,time*8,time*8+4.3);ctx.stroke()
      ctx.restore()
    }
    if(shot&&move)attack(ctx,tier,age,handX,handY,destX,destY,size)
    if(story&&move)summonLion(ctx,t-summonAt,W,H)
    const f=clamp(age/.18)
    const x=handX+(destX-handX)*f,y=handY+(destY-handY)*f
    if(charge||travel){
      const cx=travel?x:handX,cy=travel?y:handY
      const r=size*(travel?.43:.27+.04*s.prefix.length)
      ctx.save()
      ctx.globalCompositeOperation='lighter'
      glow(cx,cy,r,'0,246,224',.96);glow(cx,cy,r*.5,'220,255,255',.98)
      ctx.restore()
    }
    if(impact&&move)sparks(x,y,size*.97,(age-.18)/.42,moves[tier].color)
    if(stun)glow(px,py-size*.5,size,'255,42,66',.64)
    if(hall)document.querySelector('#light').hidden=true
    if(!hall&&light&&now>nextLight){
      const base=learn&&!travel&&!impact
      try {light({W,H,time,x:base?W*.5:shot?x:handX,y:base?H*.86:shot?y:handY,
        r:base?radius*.68:impact?size*(.2+age):size*.24,accent:shot?moves[tier].color:null,
        power:impact||travel||charge?1:0,learn,travel,flash:travel||impact,actors,night})} catch {
        light=null
        document.querySelector('#light').hidden=true
      }
      nextLight=now+(shot||story?15:32)
    }
    if(age>.61)shot=null
  }
  return {
    enter(){enter=t;shot=null;hit=-5},
    scene(name){summonAt=-5;gateAt=null;enter=0;scene=name;bg.replaceChildren();bg.style.transform="none";resize();bg.style.backgroundImage='url(./'+name+'.jpg)';hit=hurt=-5;shot=null;t=0},
    hit(clear,tier){hit=t;shot={clear,tier}},
    summon(){summonAt=t},
    hurt(){hurt=t},
    draw
  }
}
