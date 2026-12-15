import {phase} from './campaign.js'

// Gate in the playfield, separate from the HUD. It closes on entry,
// stays locked between rounds, then rises after the last hit.
export function gate(g,W,H,s,seconds){
  const count=phase(s)+(s.merged&&s.index===s.text.length-1?1:0)
  const cleared=count===3
  const progress=cleared?Math.max(0,1-Math.max(0,seconds-.28)*1.8):Math.min(1,seconds*2.3)
  const wide=s.forward
  const w=wide?Math.min(W*.59,H*1.25):Math.min(W*.30,H*.92)
  const compact=W<(wide?860:680)
  const base=H*(wide?.88:.9)
  const top=compact?H*.607:wide?H*.542:H*.24
  const height=base-top
  const x=wide?(W-w)/2:W-w
  const beam=Math.max(6,w*.054)
  g.save()
  g.translate(x,base-height)
  const steel=g.createLinearGradient(0,0,w,0)
  ;['#101a31','#425578','#1a2942','#596280','#11172b'].forEach((color,i)=>steel.addColorStop(i/4,color))
  const portal=g.createLinearGradient(0,0,0,height)
  portal.addColorStop(0,'#056778')
  portal.addColorStop(.65,'#7ef9df')
  portal.addColorStop(1,'#fffeca')
  g.fillStyle=cleared?portal:'#0b1224db'
  g.fillRect(0,0,w,height)
  g.save()
  g.beginPath();g.rect(0,0,w,height);g.clip()
  g.translate(0,-height*(1-progress))
  g.fillStyle=steel;g.fillRect(0,0,w,height)
  for(let i=0;i<12;i++){
    g.fillStyle='#061328';g.fillRect(0,height*i/12,w,4)
    g.fillStyle='#7d879e';g.fillRect(0,height*i/12+4,w,2)
  }
  g.fillStyle='#11152a';g.fillRect(0,height*.895,w,height*.105)
  for(let i=0;i<10;i++){
    g.fillStyle='#ffc544';g.beginPath()
    const p=w/10
    g.moveTo(p*i,height*.9);g.lineTo(p*(i+.45),height*.9)
    g.lineTo(p*i,height);g.lineTo(p*(i-.45),height);g.fill()
  }
  g.restore()
  for(const left of [0,w-beam]){
    g.fillStyle='#101a2b';g.fillRect(left,0,beam,height)
    g.fillStyle='#62718c';g.fillRect(left,0,beam*.28,height)
    for(let i=1;i<8;i++){
      g.fillStyle=cleared?'#51ffcb':'#ff5461'
      g.fillRect(left+beam*.31,height*i/8,beam*.5,height*.046)
    }
  }
  g.fillStyle=steel;g.fillRect(0,-beam,w,beam*2)
  const r=Math.min(w*.057,H*.032)
  g.fillStyle='#0d1425';g.fillRect(w*.5-5*r,-1.55*r,r*10,r*3.1)
  for(let i=0;i<3;i++){
    g.fillStyle=i<count?'#44ffb9':'#ff2946';g.shadowColor=g.fillStyle;g.shadowBlur=12
    g.beginPath();g.arc(w*.5+(i-1)*r*3,0,r,0,2*Math.PI);g.fill()
    g.shadowBlur=0
  }
  g.restore()
}
export function indicators(s){
  const count=phase(s)+Number(s.merged&&s.index===s.text.length-1)
  return `<span class="lock ${count===3?'unlocked':''}" aria-label="${count===3?'已開閘':'閘門已鎖'}，三盞燈中已解開 ${count} 盞"><svg viewBox="0 0 24 24" class="icon"><path d="M5 10H19V21H5ZM8 10V7A4 4 0 0 1 16 7${count===3?'':'V10'}M12 14V17"/></svg>
    ${count===3?'開閘！':'閘門已鎖'} ${[0,1,2].map(n=>`<i class="${n<count?'lit':''}"></i>`).join('')}</span>`
}
