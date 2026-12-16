import {introduction} from './mentor.js'
import {sunny} from './sunny.js'
import {cues} from './academy.js'
import {indicators} from './gate.js'
import {books,lessons,byKey} from './content.js'
import {chapter,boss,health,deadline} from './campaign.js'
import {note,splitParts,diagram} from './notebook.js'
import {icon} from './icons.js'
import {char,word,targetCode,isMasked,guided,stages,readyToCommit} from './rules.js'
import {fullPower,hasPower} from './moves.js'
import {codes} from './codes.js'
import {keys} from './keyboard.js'
export const $=sel=>document.querySelector(sel)

function slots(s){
  const code=targetCode(s)
  return `<div class="slots">${[...code].map((k,i)=>{
    const filled=i<s.prefix.length
    const shown=filled||guided(s)
    return `<span class="slot ${filled?'filled':i===s.prefix.length?'current':''}">${shown?byKey(k)+'<em>'+k+'</em>':'·'}</span>`
  }).join('')}</div>`
}
function tablet(s){
  const letter=char(s)
  const parts=splitParts(letter)
  let body=`<strong>${letter}</strong>`
  if(!s.merged&&guided(s)&&diagram(letter,0))body=diagram(letter,s.prefix.length)
  else if(parts&&!s.merged&&guided(s)){
    const [layout,a,b,,split]=parts
    const cells=layout==='tri'?[a,...b]:[a,b]
    const active=layout==='tri'?s.prefix.length:Number(s.prefix.length>=split)
    const compact=(layout==='lr'&&'亻扌氵忄'.includes(a))||(layout==='tb'&&'宀艹'.includes(a))
    const arrangement=layout==='in'?(a==='門'?'inside doorFrame':'inside'):layout
    body=`<div class="parts ${arrangement}${compact?' compact':''}">${cells.map((v,i)=>
      `<span class="${i===active?'active':i<active?'done':''}"><b style="font-size:${v.length===1?1:.5}em">${v}</b></span>`
    ).join('')}</div>`
  }
  return `<div class="tablet" aria-label="${letter}">${body}<i class="spark s1"></i><i class="spark s2"></i><i class="spark s3"></i></div>`+
    (targetCode(s).length>1||!guided(s)?slots(s):'')
}
function showNote(s){
  const panel=$('#notepad')
  if(s.mode!=='learn'||s.teaching||s.hall||s.drill||s.over){
    panel.replaceChildren()
    return
  }
  // Keep the portrait and button mounted as the player types.
  if(!panel.firstElementChild)panel.innerHTML=`<button id="notes" aria-label="拆字筆記" aria-describedby="noteLine" aria-haspopup="dialog">
    <span class="noteSunny">${sunny()}</span>
    <span class="noteHead">小晴 <span class="noteStep"></span>
      <span class="noteOpen">${icon('read')} 拆字筆記 ${icon('down')}</span></span>
    <span class="noteText" id="noteLine"></span></button>`
  const {label,text}=note(s)
  $('.noteStep').textContent=label
  $('#noteLine').innerHTML=text
}
function marked(s,letter,i){
  const hide=s.recall&&i%3===1&&i>=s.index&&(i!==s.index||isMasked(s))
  return `<span class="${i<s.index?'typed':i===s.index?'now':''}">${hide?'□':letter}</span>`
}
function passage(s){
  let n=0
  const rows=books[s.id].lines.map(line=>{
    const from=n
    const html=line.replace(/\p{Script=Han}/gu,c=>marked(s,c,n++))
    return {html,active:s.index>=from&&s.index<n}
  })
  const at=rows.findIndex(row=>row.active)
  const pos=Math.max(0,Math.min(rows.length-3,at-1))
  return `<div class="reading">${rows.slice(pos,pos+3).map(row=>`<div class="${row.active?'line':''}">${row.html}</div>`).join('')}</div>`
}
export function activity(s){
  if(s.mode==='learn')return ''
  let html=''
  if(s.mode==='story'){
    const answer=[...word(s)].map((c,i)=>marked(s,c,i)).join('')
    const level=chapter(s)
    const prompt=s.night?'':stages[s.id][s.task][1]
    const timer=deadline(s)?`<div class="time" title="敵人蓄力"><i></i></div>`:''
    if(boss(s)){
      const [hp,max]=health(s)
      html=`<div class="bossbar"><b>${level.boss}</b> ${s.night?'首領戰':indicators(s)} <span>HP ${hp}/${max}</span></div>
        <div class="health"><i style="width:${100*hp/max}%"></i></div>
        <small>${prompt||'守住維港！'}</small><div class="phrase">${answer}</div>`
    }else if(s.night)html=`<small>${s.wave.group>1?'連環挑戰 · 仲有 '+s.wave.group+' 隻':'維港夜戰'}</small><div class="phrase">${answer}</div>`
    else if(s.id===0){
      html=`<small>補返落單嗰個字</small><div class="phrase">${prompt.replace('_',s.merged?answer:'<span class="blank">＿</span>')}</div>`
      if(!s.merged)html+='<div class="order">打出「'+char(s)+'」</div>'
    }else if(s.id===1)html=`<small>打出站名</small><div class="phrase">${prompt.replace('_',answer)}</div>`
    else html=`<small>${prompt}</small><div class="phrase">${answer}</div>`
    html+=timer
  }else html=passage(s)
  return `<div class="quest">${html}${slots(s)}</div>`
}
function progress(value,max){
  const track=max<=10?`<span class="track">${Array.from({length:max},(_,i)=>`<b class="${i<value?'on':''}"></b>`).join('')}</span>`:''
  return `${icon('star')}${track}<span>${value} <em>/ ${max}</em></span>`
}
function explain(s,key){
  const c=char(s)
  if(s.merged)return `<b>${c}</b>　打啱喇！`
  if(readyToCommit(s))return `<b class="candidate">${c}</b>　撳 <kbd>空白</kbd> 出字`
  const next=`「${byKey(key)}」<kbd>${key}</kbd>`
  const part=s.mode==='learn'&&cues[c]?.[s.prefix.length]
  const alternate=part&&part!==byKey(key)
  if(s.miss){
    if(s.wrongKey===' ')return `未打齊碼，跟住撳${next}`
    if(alternate)
      return `「${c}」入面嘅「${part}」用${next}，再試吓！`
    return `撳咗 ${s.wrongKey}，試吓撳${next}`
  }
  if(s.mode==='learn'){
    if(!guided(s))return '試吓自己拆「'+c+'」，需要時可以揭提示。'
    if(alternate)return `「${c}」嘅「${part}」用${next}`
    if(c==='日'&&s.index===0)return '日頭嘅「日」，撳 <kbd>A</kbd> 試吓！'
    return `「${c}」${s.prefix?'跟住':'先'}撳${next}`
  }
  if(s.mode==='duel'&&s.boost&&guided(s))return word(s).slice(s.index,s.index+s.boost).split('').map(letter=>`${letter} <kbd>${codes[letter][0]}</kbd>`).join(' ')
  if(isMasked(s))return '記唔記得呢個字？需要時可以揭提示。'
  if(guided(s))return `「${c}」下一個字根係${next}`
  const chain=s.combo>1?`<b>${s.combo} 連擊</b>　`:''
  const code=s.prefix?`已打 ${s.prefix}`:'輸入倉頡碼'
  return `${chain}${code}　<b>${c}</b>`
}
export function render(s){
  const {mode,id,index,task}=s
  const ready=readyToCommit(s)
  $('#space').classList.toggle('target',ready)
  $('#phoneSpace').classList.toggle('target',ready)
  const gauge=$('#power')
  gauge.hidden=!hasPower(s)
  if(!gauge.hidden){
    const full=s.power===fullPower
    gauge.disabled=!full
    gauge.classList.toggle('active',!!s.boost)
    gauge.ariaLabel=full?'出必殺技醒獅破陣':s.boost?'必殺技仲有 '+s.boost+' 字':'能量 '+s.power+' / '+fullPower
    gauge.querySelector('strong').textContent=full?'必殺 ↵':s.boost?'醒獅 × '+s.boost:'能量 '+s.power+'/'+fullPower
    gauge.querySelector('i').style.setProperty('--fill',100*(s.boost?s.boost/3:s.power/fullPower)+'%')
  }
  const name=mode==='learn'?lessons[id].title:mode==='story'?chapter(s).title:books[id].title
  const label=mode==='learn'?`第 ${id+1} 課`:mode==='story'?(s.night?'無盡':'第 '+(id+1)+' 關'):mode==='read'?books[id].author:'對戰'
  $('#selectMode').innerHTML=`${icon(mode)}<small>${label}</small><i></i>${name}${icon('down')}`
  $('#score').innerHTML=s.night?`<span class="lives">${'♥'.repeat(s.lives)}</span> 第 ${task+1} 波　${s.total} 字`:
    mode==='story'?`<span class="lives" aria-label="剩餘 ${s.lives} 顆心">${'♥'.repeat(s.lives)}</span><span>${boss(s)?'首領戰':chapter(s).mob+' '+(task+1)+' / '+chapter(s).orders.length}</span>`:mode==='duel'?'':progress(index+1,word(s).length)
  $('#world').classList.toggle('exploring',!!s.hall)
  $('#world').classList.toggle('teaching',!!s.teaching)
  $('#teacher').innerHTML=s.teaching?introduction(s):''
  showNote(s)
  if(s.hall){
    $('#selectMode').innerHTML=icon('learn')+' 阿朗練功館 '+icon('down')
    $('#score').innerHTML=icon('star')+s.completed+' / '+lessons.length+' 課'
  }
  $('#world').classList.toggle('drilling',!!s.drill)
  if(s.drill){
    $('#selectMode').innerHTML=icon('learn')+(s.drill==='dummy'?'木人樁 · 連擊':'醒獅陣 · 試招')+icon('down')
    $('#score').innerHTML=progress(index+1,word(s).length)
  }
  if(mode==='learn'&&!s.hall){
    if(s.review&&!s.drill)$('#selectMode').innerHTML=icon('learn')+' 重練錯字 '+icon('down')
    if(s.teaching)$('#score').innerHTML=icon('learn')+(s.replaying?'重溫':word(s).length+' 題')
    else $('#score .star').outerHTML='<button id="askSunny" aria-label="重溫小晴講解">小晴</button>'
  }
  $('#world').dataset.perspective=mode==='story'?(s.forward?'run':'side'):''
  $('#world').classList.toggle('boss',boss(s))
  $('#lesson').innerHTML=mode==='learn'&&!s.teaching?tablet(s):''
  if(s.hall)$('#lesson').insertAdjacentHTML('beforeend',`<button id="firstLesson" class="firstMove" aria-label="睇小晴示範第一課">${sunny()}<span>小晴教你拆字<br>撳 A 再撳空白鍵</span></button>`)
  $('#challenge').innerHTML=activity(s)
  const key=ready?undefined:targetCode(s)[s.prefix.length]
  $('#tip').innerHTML=s.hall?'點選位置，或用方向鍵行近再撳 Enter':explain(s,key)
  if(s.drill)$('#tip').innerHTML='<b>'+s.combo+' 連擊</b>　'+$('#tip').innerHTML
  if(s.teaching)$('#tip').innerHTML=s.replaying?'繼續打「'+char(s)+'」':
    guided(s)?'撳 <kbd>'+key+'</kbd> 開始打「'+char(s)+'」':'第一題係「'+char(s)+'」，準備好就開始！'
  $('#tip').classList.toggle('error',!s.teaching&&!ready&&s.miss)
  $('#hint').innerHTML=icon('hint')+'<span>'+(guided(s)?'收起提示':'字根提示')+'</span>'
  $('#hint').setAttribute('aria-pressed',guided(s))
  $('#hint').ariaLabel=guided(s)?'收起提示':'字根提示'
  if(s.hall){
    $('#hint').innerHTML=icon('hint')+'<span>重練錯字</span>'
    $('#hint').ariaLabel='重練錯字'
    $('#hint').removeAttribute('aria-pressed')
  }
  if(s.teaching){
    $('#hint').innerHTML=icon('hint')+'<span>字根提示</span>'
    $('#hint').ariaLabel='字根提示'
    $('#hint').removeAttribute('aria-pressed')
  }
  for(const [k,b] of keys)b.classList.toggle('target',!s.merged&&guided(s)&&k===key)
}
