// The geometry is drawn in local coordinates. Runner strides, scarf and the
// lion's eyes, crown and jaw move separately, independent of game timing.
import {chapter,phase} from './campaign.js'

const pi=Math.PI
const ink='#110f2c'
function pen(g){
  g.lineJoin='round'
  g.lineCap='round'
  const paint=(path,color,width,edge)=>{
    g.fillStyle=color
    g.fill(path)
    if(width){g.lineWidth=width;g.strokeStyle=edge||ink;g.stroke(path)}
  }
  const shape=(path,color,width=3,edge)=>paint(new Path2D(path),color,width,edge)
  const oval=(x,y,rx,ry,color,width=0,edge)=>{
    const p=new Path2D()
    p.ellipse(x,y,rx,ry,0,0,pi*2)
    paint(p,color,width,edge)
  }
  return {shape,oval}
}

export function runner(g,x,y,size,time,punch,stun,move){
  g.save()
  g.translate(x,y)
  g.scale(size/151,size/151)
  const stride=move?Math.sin(time*14):0
  const lift=Math.abs(stride)
  const {shape,oval}=pen(g)
  if(stun)g.rotate(-.18)
  g.translate(0,-lift*5)
  // The trailing leg lifts its heel to reveal the sole.
  for(const side of [-1,1]){
    const z=side*stride
    g.save()
    g.scale(side,1)
    g.translate(10,-50)
    g.rotate(.12+.27*z)
    shape('M-10 1 Q-12 23 -4 38 L11 38 Q15 22 13 -3 Z','#253966',4)
    shape('M0 2 L11 1 L11 29 L4 21 Z','#384e83',0)
    g.translate(2,38-18*Math.max(0,z))
    g.rotate(-z*.45)
    shape('M-11 -5 Q-9 -13 6 -10 L13 2 Q16 13 4 14 L-9 14 Q-14 9 -11 -5Z','#df3240',4)
    shape('M-11 -3 L9 -4 L11 1 L-11 3Z','#fff4d8',0)
    oval(1,8,12,5+Math.max(0,z)*5,'#ffd6a9',2)
    if(z>0)oval(1,9,8,5*z,'#943355')
    g.restore()
  }
  shape('M-21 -57 L-23 -40 L23 -40 L20 -57Z','#172649',4)
  for(const side of [-1,1]){
    g.save()
    g.scale(side,1);g.translate(19,-78);g.rotate(punch?-.5:.48*stride*side)
    shape('M-2 -6 Q17 -7 19 7 L16 13 L2 17 Z','#ffae20',4)
    shape('M5 16 L16 11 L22 26 L9 30 Z','#ed8f53',3)
    oval(16,28,11,10,'#462032',3)
    oval(19,25,6,4,'#ad5b39')
    g.restore()
  }
  shape('M-22 -82 Q0 -93 22 -81 L25 -47 Q1 -39 -25 -47Z','#ed7d0b',4)
  shape('M-17 -80 Q-2 -84 18 -80 L16 -50 L-15 -49 Z','#ffbd27',0)
  shape('M-13 -67 L0 -77 L13 -67 L0 -52 Z','#293458',2)
  shape('M-7 -66 L3 -72 L0 -65 L7 -66 L-4 -56 L-2 -63 Z','#ffe896',0)
  // Wind-driven scarf tails.
  g.save()
  g.translate(-16,-82);g.rotate(.16*Math.sin(time*10))
  shape('M9 -6 Q-15 -15 -33 -7 Q-49 0 -63 -5 Q-57 11 -42 12 Q-61 16 -65 30 Q-44 19 -31 23 Q-13 25 8 6 Z','#b81437',3)
  shape('M7 -6 Q-13 -11 -31 -4 Q-47 4 -57 0 Q-40 10 -18 2 L9 1Z','#ff4651',0)
  g.restore()
  oval(0,-83,28,10,'#ce1e32',4)
  oval(0,-89,24,5,'#ff5149')
  g.translate(1.6*stride,0)
  for(const side of [-1,1])oval(side*33,-97,7,9,'#f3a76a',3)
  shape('M-28 -88 Q-41 -95 -36 -112 L-44 -111 L-33 -126 L-43 -132 L-20 -135 L-28 -145 Q-8 -146 2 -140 L-3 -151 Q19 -150 27 -134 Q38 -135 42 -124 L33 -126 Q43 -115 38 -100 L33 -107 L29 -92 L22 -96 L18 -84 L9 -91 L0 -83 L-10 -90 L-20 -84 L-21 -94 Z','#141934',4)
  shape('M-34 -130 L-14 -133 L-21 -141 L1 -135 L3 -144 Q19 -139 26 -124 L20 -126 L23 -115 Q2 -129 -15 -115 L-11 -122 L-32 -113 L-23 -126 Z','#273965',0)
  shape('M-24 -127 L-6 -132 L-11 -129 L5 -130 L-5 -125Z','#465988',0)
  g.restore()
}

export function lion(g,x,y,height,s,time,pressure,flash,exit){
  const c=s.guardian?{color:'#43e7cd',seal:'朗'}:chapter(s),accent=c.color
  const gold='#ffd264',cream='#fff3c4',dark='#361637'
  const power=s.night?2:phase(s)
  g.save()
  g.translate(x,y-height*.51-height*.05*Math.sin(time*3.7))
  g.rotate(Math.sin(time*3)*.035+exit*.65)
  g.scale(height/200,height/200)
  g.globalAlpha=1-exit
  if(flash)g.filter='brightness(1.9)'
  const {shape,oval}=pen(g)
  // Aura and concentric wards disappear one at a time as the player breaks the seal.
  for(let i=0;i<3-power;i++){
    g.save()
    g.rotate(time*(i%2?.65:-.6)+i)
    g.setLineDash([32,12,6,12])
    g.lineWidth=3
    g.strokeStyle=accent
    g.shadowColor=accent;g.shadowBlur=10
    g.beginPath();g.arc(0,0,98+i*7,0,2*pi);g.stroke()
    g.restore()
  }
  for(const side of [-1,1]){
    g.save();g.scale(side,1)
    shape('M42 -53 Q76 -89 104 -61 Q96 -52 103 -44 Q99 -17 65 -22 Z',accent,6)
    shape('M61 -48 Q80 -67 94 -58 L82 -52 L92 -43 Q86 -34 71 -34 Z',dark,3)
    shape('M43 -51 Q68 -79 67 -98 Q91 -73 68 -40Z',gold,5)
    shape('M60 -52 L72 -80 L72 -57 Z',cream,0)
    shape('M37 -8 Q93 -29 104 8 L94 7 Q106 38 87 54 L82 43 Q85 66 61 79 L58 65 Q47 87 23 85 L25 37 Z',accent,5)
    shape('M62 -4 Q84 -3 97 9 L80 6 L90 21 L66 14 L86 33 L63 25 Z',cream,0)
    g.restore()
  }
  oval(0,1,78,78,dark,6)
  oval(0,-12,74,66,accent,4)
  // Three different crest silhouettes and a fourth crown for the finale.
  if(s.id===0)shape('M-32 -63 Q-40 -82 -18 -97 L-16 -81 Q-3 -91 0 -111 Q13 -106 18 -86 L29 -95 Q42 -63 20 -55Z','#ff8f1b',4)
  else if(s.id===1)shape('M-10 -64 L-24 -86 L7 -111 L3 -90 L26 -94 L8 -61 Z',gold,4)
  else if(s.id===2)shape('M-28 -61 Q-24 -104 16 -98 Q45 -95 33 -74 Q30 -91 14 -81 L25 -61Z','#97f9ff',5)
  else shape('M-43 -58 L-53 -94 L-22 -79 L0 -111 L22 -79 L53 -94 L43 -58 Z',gold,5)
  g.save();g.translate(0,Math.sin(time*6)*4+pressure*12)
  shape('M-47 29 Q-54 77 0 93 Q54 77 47 29Z',cream,5)
  shape('M-41 37 Q-39 77 0 76 Q39 77 41 37Z','#230e29',4)
  oval(0,63,20,8,'#ff547b')
  for(const side of [-1,1]){
    g.save();g.scale(side,1)
    shape('M16 73 L28 49 L34 69Z',cream,2)
    g.restore()
  }
  g.restore()
  for(const side of [-1,1]){
    g.save();g.scale(side,1)
    oval(40,-5,35,35,cream,5)
    oval(36,-4,24,25,gold,4)
    oval(32,-4,18,20,ink,2)
    oval(28,0,10,11,pressure>.7?'#ff5847':accent)
    oval(35,-11,6,6,'#fff')
    shape('M3 -26 Q34 -61 75 -52 L65 -44 L79 -37 Q57 -41 47 -26 L12 -10 Z',cream,4)
    shape('M12 -26 L44 -45 L28 -26 Z',gold,0)
    shape('M6 22 Q46 13 57 27 Q70 43 41 53 L44 44 L27 48 L29 41 L7 44 Z',cream,4)
    oval(46,36,8,7,accent,2)
    shape('M11 37 L26 39 L19 59 Z',cream,3)
    g.restore()
  }
  oval(0,19,25,15,ink,3)
  oval(-9,14,8,4,'#805880')
  oval(0,-56,24,25,gold,4)
  oval(0,-56,19,19,dark)
  g.fillStyle=cream;g.textAlign='center';g.textBaseline='middle'
  g.font='900 26px "PingFang HK",sans-serif'
  g.fillText(c.seal||'墨',0,-54)
  g.restore()
}

export function wings(g,x,y,size,time,color){
  const {shape}=pen(g)
  for(const dir of [-1,1]){
    g.save();g.translate(x,y);g.scale(dir*size/100,size/100);g.rotate(Math.sin(time*9)*.32)
    shape('M30 0 Q65 -42 105 -24 L88 -12 L96 -5 L73 2 L83 14 Q60 24 30 18 Z',color,4)
    shape('M36 5 L88 -18 L65 0Z','#fff7be',0)
    g.restore()
  }
}

// Points at constant world-space intervals pass the camera at increasing scale.
// The rails, poles and shadows use one projection with a common vanishing point.
export function road(g,W,H,night,t){
  const horizon=H*.535,depth=H-horizon,half=Math.min(W*.49,H*1.15)
  const paths=(x,z)=>[W*.5+half*x*z,horizon+depth*z]
  const band=(l,r,z1,z2,color)=>{
    g.fillStyle=color;g.beginPath()
    g.moveTo(...paths(l,z1));g.lineTo(...paths(l,z2))
    g.lineTo(...paths(r,z2));g.lineTo(...paths(r,z1));g.closePath();g.fill()
  }
  g.save()
  const light=night?'#51ffeb':'#ffe79b',iron=night?'#170e39':'#61402d'
  const floor=g.createLinearGradient(0,horizon,0,H)
  floor.addColorStop(0,night?'#7c3bb7':'#ffe0a9')
  floor.addColorStop(1,night?'#0b102c':'#87563f')
  band(-1,1,0,1,floor)
  const offset=t*2.1%1
  for(let i=19;i>=0;i--){
    const z=1/(1+(i-offset)*.51)
    band(-1,1,z*.965,z,night?'#9143d67a':'#5733286b')
    band(-1,1,z*.993,z,night?'#ab88ffaa':'#f8ce979c')
    if(i%2===0)band(-.014,.014,z*.90,z,light)
  }
  for(const dir of [-1,1]){
    for(const lane of [.25,.67]){
      band((lane-.032)*dir,(lane+.032)*dir,0,1,iron)
      band((lane-.018)*dir,(lane+.004)*dir,0,1,night?'#46e9fc':'#fff4de')
    }
    band(.92*dir,1.02*dir,0,1,iron)
    band(.94*dir,.97*dir,0,1,light)
    for(let i=8;i>=0;i--){
      const z=1/(1+(i-(t*.72%1))*1.12)
      const [x,y]=paths(dir,z)
      const k=Math.min(H,W*.9)*z
      if(y>H+1)continue
      g.fillStyle=iron
      g.fillRect(x-.016*k,y-.59*k,.032*k,.59*k)
      g.fillStyle=night?'#9328ae':'#ef8242'
      g.fillRect(x-.012*k,y-.56*k,.012*k,.55*k)
      g.shadowBlur=12*z;g.shadowColor=light
      g.fillStyle=light
      g.fillRect(x-.026*k,y-.56*k,.052*k,.12*k)
      g.fillRect(x-.019*k,y-.18*k,.038*k,.04*k)
      g.shadowBlur=0
    }
  }
  g.restore()
}
