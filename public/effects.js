import {lion} from './arcade.js'
import {moves} from './moves.js'

const tau=2*Math.PI

// Draw in the direction of flight. The same curves also fit the receding road.
export function attack(g,tier,age,fromX,fromY,x,y,size){
  if(age<0||age>.61||!size)return
  const f=Math.min(1,age/.18)
  const fade=Math.max(0,1-(age-.18)/.43)
  const dist=Math.hypot(x-fromX,y-fromY)
  const color=moves[tier].color
  g.save()
  g.translate(fromX,fromY)
  g.rotate(Math.atan2(y-fromY,x-fromX))
  g.globalCompositeOperation='lighter'
  g.lineCap=g.lineJoin='round'
  function trail(points,width,light=color,opacity=1){
    g.beginPath()
    for(const [a,b] of points)g.lineTo(a,b)
    for(const [w,c,alpha] of [[width*2,light,.24],[width,light,.64],[width*.32,'#fff7d5',.96]]){
      g.globalAlpha=Math.min(1,fade)*alpha*opacity
      g.lineWidth=Math.max(.8,w)
      g.strokeStyle=c
      g.stroke()
    }
  }
  if(tier===1){
    trail([[dist*f*.28,0],[dist*f,0]],size*.072)
  }else if(tier===2){
    for(const side of [-1,1]){
      const path=[]
      for(let i=0;i<=32;i++){
        const u=i/32
        path.push([u*dist*f,side*size*.3*Math.sin(u*tau)*Math.sin(u*Math.PI)])
      }
      trail(path,size*.09,side===1?'#25dbff':color)
    }
  }else if(tier===3){
    for(let i=0;i<4;i++){
      const path=[]
      for(let j=0;j<=28;j++){
        const a=(j/28-.5)*Math.PI
        const r=size*(.27+i*.09)
        path.push([dist*f*(i+1)/4+Math.cos(a)*r*.47,Math.sin(a)*r])
      }
      trail(path,size*.055)
    }
  }else if(tier===4){
    for(let j=0;j<3;j++){
      const path=[]
      for(let i=0;i<=18;i++){
        const u=i/18
        const jitter=Math.sin(i*62.2+j*23+Math.floor(age*24)*384)
        path.push([dist*f*u,size*Math.sin(Math.PI*u)*((j-1)*.19+.18*jitter)])
      }
      trail(path,size*.047)
    }
  }else if(tier===5){
    for(let i=0;i<5;i++){
      const u=Math.min(1,Math.max(0,age*5-i*.17))
      const h=size*(1.2+.22*i)
      const dx=size*(.3+.3*i)
      const px=dist+(i-2)*size*.13
      const start=Math.max(0,u-.68)
      trail([[px-dx*(1-start),-h*(1-start)],[px-dx*(1-u),-h*(1-u)]],size*.094,i%2?'#ffb338':color)
    }
  }else{
    for(let i=-2;i<=2;i++){
      const path=[]
      for(let j=0;j<=24;j++){
        const u=j/24
        path.push([dist*f*u,size*i*.19*Math.sin(Math.PI*u)])
      }
      trail(path,size*(i===0?.2:.056),i===0?'#ffb412':color)
    }
  }
  if(tier>1&&age>=.18){
    g.translate(dist,0)
    const radius=size*(.24+.1*tier)*Math.sqrt(1-fade)
    for(let i=0;i<tier;i++){
      const a=tau*i/tier+age*6
      const arc=[]
      for(let j=0;j<=16;j++){
        const b=a+j/20*tau/tier
        arc.push([Math.cos(b)*radius,Math.sin(b)*radius])
      }
      trail(arc,size*.043)
    }
  }
  g.restore()
}

export function summonLion(g,age,W,H){
  if(age<0||age>1.2)return
  const p=age/1.2
  const size=Math.min(H*.49,W*.33)
  const x=W*(.22+.65*(1-(1-p)**2))
  const y=H*.82-size*.18*Math.sin(p*Math.PI)
  g.save()
  g.globalAlpha=Math.min(1,p*8,(1-p)*4)
  g.globalCompositeOperation='lighter'
  for(let i=0;i<16;i++){
    const dy=Math.sin(i*2.22)*size*.54
    const length=size*(.67+i%5*.41)
    const beam=g.createLinearGradient(x-length,0,x,0)
    beam.addColorStop(0,'#fa450000')
    beam.addColorStop(1,i%2?'#fff9bc':'#ffad26')
    g.fillStyle=beam
    g.fillRect(x-length,y+dy,length,1.5+i%4)
  }
  g.globalCompositeOperation='source-over'
  g.shadowColor='#ffaf18';g.shadowBlur=19
  lion(g,x,y+size*.51,size*Math.min(1,p*7),{night:true,guardian:true},age*2,0,false,Math.max(0,4*p-3))
  g.restore()
}
