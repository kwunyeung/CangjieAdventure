import {books} from './content.js'
import {icon} from './icons.js'
import {advance} from './rules.js'
import {$,render} from './view.js'

const secret=()=>Array.from(crypto.getRandomValues(new Uint8Array(24)),n=>n.toString(16).padStart(2,'0')).join('')
const session={
  read(){try{return JSON.parse(sessionStorage.getItem('cj.match'))}catch{return null}},
  save(v){try{sessionStorage.setItem('cj.match',JSON.stringify(v))}catch{}}
}
const other=me=>me==='a'?'b':'a'
const flags=`<svg class="flag" viewBox="0 0 34 30"><path d="M4 30V1" stroke="#ebf8ff" stroke-width="3"/><path d="M6 2 Q14 -2 19 3 T33 4L31 17Q23 20 17 16T6 16Z" fill="currentColor"/></svg>`
const plane=`<svg class="plane" viewBox="0 0 55 36"><path fill="currentColor" d="M0 3L7 4L16 13H26L16 0H23L39 13L52 16Q58 18 52 20L39 23L23 36H16L26 23H16L7 32H0L6 18Z"/></svg>`
function castle(score,max,side){
  const power=score/max
  const tiles=[...'天下太平'].map((c,i)=>`<b class="${power>=(i+1)/8?'on':''}">${c}</b>`).join('')
  return `<div class="fort ${side} ${power>=.65?'shield':''}">
    ${power>=.5?flags:''}${power>=.8?plane:''}
    <div class="walls">${tiles}</div><div class="gate"></div>
  </div>`
}
async function send(payload){
  const timer=new AbortController()
  const id=setTimeout(()=>timer.abort(),6000)
  try{
    const r=await fetch('/api/room',{method:'POST',credentials:payload.player?'same-origin':'omit',referrerPolicy:'no-referrer',signal:timer.signal,headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)})
    const body=await r.json()
    if(!r.ok)throw Object.assign(new Error(body.error),{status:r.status})
    return body
  }finally{clearTimeout(id)}
}
export function duel({popup,button,hide,startGame,home,chime,store}){
  let game,auth,view,queue=[],wake,clock,begin,leaving,loading=false,posting=false
  let generation=0
  function menu(){
    const old=session.read()
    popup(icon('duel')+'天下太平',`<p>兩個人打同一篇，先打完就贏。每個字撳空白鍵確認。連續打啱儲滿五格，撳「必殺」或 Enter 可以預先睇三個字嘅倉頡碼。</p>
      <label for="book">房主揀篇章</label>
      <select id="book">${books.map((b,i)=>`<option value="${i}">${b.title} · ${b.plain.length} 字</option>`).join('')}</select>
      ${button('room-create','開房',true)}
      <hr><label for="room">有朋友嘅房號？</label>
      <div class="actions"><input id="room" maxlength="6" autocomplete="off" spellcheck="false" placeholder="6 位房號" autocapitalize="characters">${button('room-join','加入房間',true)}</div>
      <p>朋友加入就倒數。唔使入名，等候室保留 20 分鐘。</p>
      ${old?button('room-resume','返回上一間房'):''}
      <p id="error" role="alert"></p>`)
    $('#room').onkeydown=e=>{if(e.key==='Enter')action('join')}
  }
  function stop(){
    generation++
    clearTimeout(wake);clearInterval(clock)
    posting=false;loading=false
    queue=[]
    session.save(null)
  }
  function end(won,forfeit){
    store.record(view.receipt)
    stop()
    game.over=true
    chime(won?[523,659,784,1046]:[440,330,220])
    popup(icon('duel')+(won?'你贏咗！':'對手贏咗！'),`<p>${forfeit?'對手離開咗。':''}《${books[game.id].title}》</p>
      <p>你打啱 ${view[view.me]} 個字，對手打啱 ${view[other(view.me)]} 個字。</p>
      <div class="actions">${button('room-again','再開一局',true)}${button('home','返學堂')}</div>`,true)
  }
  function status(){
    const el=$('#connection')
    if(!el)return
    const wait=Math.ceil((begin-performance.now())/1000)
    const msg=!view.start?'等緊朋友加入…':wait>0?'一齊開始　'+wait:loading?'連線中斷，重試緊…':queue.length&&game.merged?'確認賽果中…':''
    if(msg!==el.textContent)el.textContent=msg
  }
  function paint(){
    const {room,me}=view
    const mine=view[me],theirs=view[other(me)],max=books[game.id].plain.length
    $('#labels').innerHTML=`<div class="versus">
      <div class="me">你　${mine} / ${max}</div><span>VS</span><div class="them">對手　${theirs} / ${max}</div>
      </div>${castle(mine,max,'me')}${castle(theirs,max,'them')}
      <button id="roomCode" title="複製房號">房號 ${room} ${icon('copy')}</button><div id="connection" role="status"></div>`
    $('#roomCode').onclick=async()=>{
      try{await navigator.clipboard.writeText(room);$('#roomCode').textContent='已複製 '+room}
      catch{$('#roomCode').textContent=room}
    }
    status()
  }
  function apply(next,latency){
    const changed=!view||view.a!==next.a||view.b!==next.b||view.start!==next.start
    if(next.start&&!view?.start)begin=performance.now()+next.start-next.now-latency/2
    view=next
    if(next.winner)return end(next.winner===next.me,next[next.winner]<books[next.book].plain.length)
    if(next[next.me]>game.index){
      game.index=next[next.me]
      game.prefix=''
      game.merged=game.hint=game.miss=false
      render(game)
    }
    if(changed)paint()
  }
  // One in-flight request per player. Lost acknowledgements re-send the same position.
  async function sync(){
    if(posting||game.over)return
    clearTimeout(wake)
    const local=generation
    posting=true
    const item=queue[0]
    try{
      const before=performance.now()
      const next=await send({...auth,...(item||{action:'poll'})})
      if(generation!==local)return
      loading=false
      while(queue.length&&queue[0].index<next[next.me])queue.shift()
      apply(next,performance.now()-before)
    }catch(err){
      if(generation!==local)return
      if(err.status===404){
        stop();game.over=true
        popup('房間已經失效',button('room-again','返去開房',true),true)
        return
      }
      loading=true
    }finally{
      if(generation===local){
        posting=false
        wake=setTimeout(sync,loading?1200:queue.length?40:850)
      }
    }
  }
  function confirmLeave(after){
    leaving=after
    popup('離開房間？',`<p>對戰期間離開，對方會贏出呢一局。</p><div class="actions">${button('close','留低',true)}${button('room-leave','離開房間')}</div>`)
  }
  async function action(id){
    if(id==='again'){home();return menu()}
    if(id==='leave'){
      const info=auth
      stop()
      send({...info,action:'leave'}).then(r=>store.record(r.receipt)).catch(()=>{})
      home()
      return leaving()
    }
    if(!$('#room')||loading)return
    const room=$('#room').value.trim().toUpperCase()
    const info=id==='resume'?session.read():{token:secret(),room,book:+$('#book').value}
    if(id==='join'&&!/^[A-HJ-NP-Z2-9]{6}$/.test(room)){
      $('#error').textContent='請輸入 6 位英文字母或數字。';return
    }
    const error=$('#error')
    error.textContent='連線中…'
    loading=true
    const before=performance.now()
    try{
      const player=id!=='resume'&&store.state!=='expired'&&store.id||undefined
      const initial=await send({...info,player,action:id==='resume'?'poll':id})
      if(!error.isConnected||!$('#modal').open){
        send({room:initial.room,token:info.token,action:'leave'}).catch(()=>{})
        return
      }
      auth={room:initial.room,token:info.token}
      session.save(auth)
      view=null
      game=startGame('duel',initial.book)
      clock=setInterval(status,120)
      apply(initial,performance.now()-before)
      if(!game.over)wake=setTimeout(sync,500)
    }catch(err){
      if(err.status===401)store.retry()
      error.textContent=err.status===401?'登入已過期，再試可以訪客身份玩。':err.status===404?'搵唔到房，或者房間已滿。':'連唔到伺服器，請再試。'
      if(id==='resume'&&err.status===404)session.save(null)
    }finally{loading=false}
  }
  return {menu,action,confirmLeave,
    transfer(room){menu();$('#room').value=room;return action('transfer')},
    ready(){return view?.start&&performance.now()>=begin&&!game.merged&&!game.over},
    submit(code){
      queue.push({index:game.index,code,action:'submit'})
      if(game.index<books[game.id].plain.length-1)advance(game)
      render(game)
      status()
      sync()
    }
  }
}
