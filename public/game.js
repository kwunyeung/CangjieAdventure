import {titleMenu} from './title.js'
import {newSection} from './mentor.js'
import {hallState,hallControls,walk,moveKey,drillWords} from './hall.js'
import {travel} from './scroll.js'
import {chapters,boss,chapter,deadline,pressure,retryBoss,phase} from './campaign.js'
import {notebook,rootChart,bindGlossary} from './notebook.js'
import {lessons,books,byRoot} from './content.js'
import {char,word,keyResult,start,advance,tick,guided,readyToCommit} from './rules.js'
import {icon} from './icons.js'
import {moves,unleash} from './moves.js'
import {stage} from './art.js'
import {render,$} from './view.js'
import {initKeyboard,keys} from './keyboard.js'
import {duel} from './duel.js'
import {cloudSave} from './cloud.js'

const modal=$('#modal'),page=$('#page')
const dictionary=bindGlossary(page,modal)
const menus={learn:'練功館',story:'香港闖關',read:'詩文練習',duel:'天下太平'}
const storage={
  get(k){try{return localStorage.getItem('cj.'+k)}catch{return null}},
  remove(k){try{localStorage.removeItem('cj.'+k)}catch{}},
  set(k,v){try{localStorage.setItem('cj.'+k,v)}catch{}}
}
let s={mode:'title'},art,frame,previous,hold=0,audio,muted=storage.get('sound')!=='yes'
const ui=document.documentElement
const faces=new Map([['sign','港式招牌'],['kai','楷書'],['ming','粗明體']])
const savedFace=storage.get('face')
ui.dataset.face=faces.has(savedFace)?savedFace:'sign'
function typePicker(sample='明'){
  return `<div class="typePicker" role="group" aria-label="字卡字體"><span>字卡字體</span>
    ${[...faces].map(([face,label])=>`<button data-face="${face}" aria-pressed="${face===ui.dataset.face}">
      <b aria-hidden="true">${sample}</b>${label}</button>`).join('')}</div>`
}
function chime(notes){
  if(muted||!window.AudioContext)return
  audio??=new AudioContext()
  audio.resume().catch(()=>{})
  notes.forEach((freq,i)=>{
    const o=audio.createOscillator(),g=audio.createGain(),when=audio.currentTime+i*.072
    o.type='sine';o.frequency.value=freq
    g.gain.setValueAtTime(.0001,when)
    g.gain.exponentialRampToValueAtTime(.105,when+.012)
    g.gain.exponentialRampToValueAtTime(.0001,when+.28)
    o.connect(g).connect(audio.destination)
    o.start(when);o.stop(when+.3)
  })
}
function sound(){
  for(const b of [$('#audio'),$('#titleAudio')]){
    b.innerHTML=icon(muted?'mute':'audio')
    b.ariaPressed=!muted
    b.title=b.ariaLabel=muted?'開啟音效':'靜音'
  }
}
function popup(title,html,locked=false){
  dictionary.reset()
  page.innerHTML=`<div class="heading"><h2 id="heading">${title}</h2>${locked?'':`<button class="close" data-action="close" aria-label="關閉">${icon('close')}</button>`}</div>${html}`
  if(locked&&s.over)page.insertAdjacentHTML('beforeend',button('title','返主選單')+
    (s.mode==='duel'||s.won?button('cloud',icon('cloud')+(store.id?'我的存檔':'儲存進度')):''))
  modal.dataset.lock=String(locked)
  if(!modal.open)modal.showModal()
  modal.scrollTop=0
  page.querySelector('button,select')?.focus({preventScroll:true})
}
function hide(){dictionary.reset();modal.close();previous=performance.now()}
function button(action,text,primary=false){
  return `<button data-action="${action}" class="option ${primary?'primary':''}">${text}</button>`
}
function choose(mode){
  if(s.mode==='duel'&&!s.over)return online.confirmLeave(()=>choose(mode))
  if(mode==='duel')return online.menu()
  let items=''
  if(mode==='story'){
    const rewards=chapters.map((c,i)=>`<b class="${store.data.seals[i]?'earned':''}">${c.seal}</b>`).join('')
    items=`<div class="seals">${rewards}</div>
    <p>墨獅王偷走咗「香港之光」四個字，成個維港熄晒燈。跟阿朗同茶記貓花卷，沿路搶返四個字！</p>
    <div class="destinations">${chapters.map((c,i)=>`<button class="destination" data-action="story-${i}" style="background-image:linear-gradient(transparent 0%,#081425fa),url(./${c.scene}.jpg)">
      <span>第 ${i+1} 關 · 橫向${c.view==='run'?' / 向前跑':''}</span><b>${c.title}</b><small>首領　${c.boss}</small></button>`).join('')}</div>
    <button class="arcade option" data-action="story-${chapters.length}">${icon('star')} 維港夜戰 · 無盡模式</button>`
  }else if(mode==='read'){
    items=`<div class="list">${books.map((book,i)=>`<div class="book panelrow"><span>${book.title}<small>${book.author} · ${book.plain.length} 字</small></span>${button('read-'+i,'照打',true)}${button('recall-'+i,'背誦')}</div>`).join('')}</div><p>照打會顯示全文。背誦會遮起部分字，唔記得就撳提示。</p>`
  }else{
    items=`<div class="actions lessonMenu">${button('home','行入練功館',true)}${button('mistakes','重練錯字')}</div><div class="list">${lessons.map(({title,desc},i)=>`<button class="panelrow" data-action="learn-${i}"><strong>${i+1}</strong><span>${title}<small>${desc}</small></span>${store.data.learn[i]===lessons[i].items.length?icon('check'):''}</button>`).join('')}</div>`
  }
  popup(icon(mode)+menus[mode],items,s.over)
  if(s.over&&mode!=='learn')page.insertAdjacentHTML('beforeend',button('home','返練功館'))
}
function launchChapter(id){
  if(id===chapters.length)return startGame('story',id)
  const c=chapters[id]
  popup('第 '+(id+1)+' 關　'+c.title,`<div class="chapterScene" style="background-image:linear-gradient(transparent 50%,#041124),url(./${c.scene}.jpg)"><b>${c.place}</b></div>
    <h3>${c.speaker}</h3><p>「${c.intro}」</p>
    <p class="mission">${c.mission}</p><p>每個字撳空白鍵出招。連續打啱儲滿五格，撳「必殺」或 Enter 令敵人停低三個字。</p><div class="actions">${button('go-'+id,'橫向闖關',true)}${c.view==='run'?button('run-'+id,'向前跑'):''}${button('map','揀關')}</div>`,s.over)
}
function startGame(mode,id=0,recall=false,options={}){
  hide()
  if(s.mode==='title'){
    $('#titleScreen').hidden=true
    $('#app').hidden=false
    art??=stage()
    frame=requestAnimationFrame(loop)
  }
  if(document.activeElement?.matches('button'))document.activeElement.blur()
  s=start(mode,id,recall)
  if(options.resume>0&&options.resume<s.text?.length)s.index=s.total=options.resume
  s.forward=!!options.forward
  $('#lesson').hidden=false
  $('#world').onclick=null
  $('#stations').onclick=null
  $('#stations').replaceChildren()
  if(options.hall){
    s.hall=hallState()
    s.completed=lessons.filter((_,i)=>store.data.learn[i]===lessons[i].items.length).length
    hallControls(s.hall,$('#world'),activate)
  }else if(mode==='learn'){
    $('#stations').innerHTML=`<button id="returnHall">${icon('learn')} 返練功館</button>`
    $('#returnHall').onclick=home
  }
  s.drill=options.drill

  if(options.checkpoint)retryBoss(s)
  if(options.practice){
    s.text=options.practice
    s.review=true
  }
  s.teaching=mode==='learn'&&!s.hall&&!options.fromWelcome
  hold=0
  $('#world').dataset.mode=mode
  $('#labels').innerHTML=$('#burst').innerHTML=$('#moveName').textContent=''
  for(const b of document.querySelectorAll('nav button'))b.toggleAttribute('aria-current',b.dataset.nav===mode)
  $('#pause').disabled=mode==='duel'
  $('#pause').title=mode==='duel'?'連線對戰期間唔可以暫停':'暫停'
  art.scene(mode==='story'?chapter(s).scene:mode==='learn'?'hall':mode==='read'?'ferry':'night')
  render(s)
  return s
}
function beginExercise(){
  s.teaching=s.replaying=false
  render(s)
}
$('#teacher').onclick=e=>{
  if(e.target.closest('#begin'))beginExercise()
}
$('#lesson').onclick=e=>{if(s.hall&&e.target.closest('#firstLesson'))activate('continue')}
$('#score').onclick=e=>{
  if(!e.target.closest('#askSunny')||s.over||s.merged)return
  s.teaching=s.replaying=true
  render(s)
}
function returnToTitle(){
  if(s.mode==='duel'&&!s.over)return online.confirmLeave(returnToTitle)
  hide()
  cancelAnimationFrame(frame)
  $('#app').hidden=true
  $('#titleScreen').hidden=false
  store.retry()
  mainMenu.select(s.mode)
  s={mode:'title'}
}
function home(){startGame('learn',0,false,{hall:true})}
function activate(action){
  if(action==='roots')return reference()
  if(action==='lessons')return choose('learn')
  if(action==='mistakes'){
    const words=store.data.missed
    if(words)return startGame('learn',lessons.length-1,false,{practice:words})
    return popup('重練錯字','<p>暫時冇錯字。喺練功館練習時，撳錯過嘅字會喺呢度重練。</p>'+button(s.over?'home':'close','知道喇',true),s.over)
  }
  if(action==='dummy'||action==='spar'){
    return startGame('learn',lessons.length-1,false,{drill:action,practice:drillWords(action)})
  }
  startGame('learn')
}
function help(){
  popup(icon('help')+'玩法說明',`${typePicker()}<h3>睇字形，搵字根</h3><p>「明」拆做左邊「日」同右邊「月」，先撳 A，再撳 B。見到候選字「明」，撳空白鍵就出字。每個字都要用空白鍵確認，先會計分同出招。</p>
    <p>打錯可以即刻再試。退格鍵可以刪走上一碼。手機上可以按住字根，滑到啱嘅鍵先放手。撳空白鍵旁邊嘅 A 可以顯示或收起英文字母。撳地球掣可以用手機鍵盤打英文字母，或者用倉頡輸入一個中文字，再撳空白鍵確認。撳「字根鍵盤」就切返嚟。喺主選單用方向鍵揀模式，撳 Enter 確定，或者直接撳選項。玩緊嗰陣撳左上角遊戲名就可以返主選單。</p>
    <h3>阿朗有咩招式？</h3>
    <p>由一碼到五碼，依次出流光拳、雙龍掌、旋風拳、雷霆拳同流星拳。碼愈多，逼近緊嘅敵人就退得愈遠。</p>
    <p>香港闖關同天下太平每個字一次打啱就儲氣。一兩碼儲一格，三四碼儲兩格，五碼儲三格。未儲滿打錯會散氣。五格全滿，撳「必殺」或者 Enter 出「醒獅破陣」！</p>
    <p>之後三個字會亮起字根提示。闖關時敵人會退後再停低，對戰時會預先顯示下面幾個字嘅倉頡碼。每個字仍然要自己打。</p>
    <h3>點樣過關？</h3>
    <p>練功館冇限時。小晴會先示範一次。撳「開始練習」、Enter 或者直接打第一個碼就可以試。撳右上角「小晴」可以再睇一次。撳方向鍵行近書架、卷軸、木人樁或者獅頭，再撳 Enter。用手機直接點選練習位置。先睇字卡旁邊小晴嘅提示，跟住金色字形逐碼打。撳對話框可以睇「拆字筆記」同換字體。有底線嘅詞語可以撳入去睇解釋。喺筆記同字根表都可以打開「詞彙表」查字。每課後段會收起提示。</p><p>闖關打啱一個字就出招，打完詞句就擊退小怪。阿朗會自動跑同轉線。綠條用完會扣一顆心，打啱字可以拖慢敵人進攻。紅條係首領體力。閘門落鎖後，打完三輪，三盞燈轉綠就會開閘。無盡模式嘅綠條限時固定。</p>
    <p>詩文會自動跳過標點。天下太平用房號同朋友一齊打同一篇，先完成嘅人就贏。連線期間唔會暫停。</p>
    <h3>換咗部機點繼續？</h3>
    <p>訪客可以玩晒全部模式。想換機繼續，先喺主選單左上角撳「雲端存檔」，建立 Passkey，揀埋帶走訪客進度同戰績。等到「已同步」先轉機。喺新機用同一條 Passkey 登入，撳「接住練」下面嘅課文，或者入「對戰紀錄」接手未完嘅對戰。記得保留 Passkey，喺共用裝置玩完要登出。</p>
    <p><a href="./credits.txt" target="_blank" rel="noopener">教材及授權</a>　<a href="./font-license.txt" target="_blank" rel="noopener">字體授權</a>　<a href="./three-license.txt" target="_blank" rel="noopener">Three.js</a></p>${button('close','明白喇',true)}`)
}
function reference(key='H'){
  popup(icon('keyboard')+'倉頡字根表',rootChart(key)+button('close','繼續玩',true))
}
$('#notepad').onclick=()=>{
  if(s.mode==='learn'&&!s.over)popup(icon('read')+'拆字筆記',typePicker(char(s))+notebook(s)+button('close','繼續練習',true))
}
function pause(){
  if(modal.open||s.mode==='duel'||s.over)return
  popup(icon('pause')+'暫停咗',`<p>${menus[s.mode]} · 已經打啱 ${s.total} 個字</p><div class="actions">${button('close','繼續玩',true)}${button('retry','再玩一次')}${button('choose','揀其他')}${button('title','返主選單')}</div>`)
}
function finish(){
  const {mode,id}=s
  if(s.night)store.update('best',null,s.total)
  if(s.drill){
    return popup('練功完成！',`<p>打啱 ${s.total} 個字，最高 ${s.bestCombo} 連擊。</p><div class="actions">${button('practice','再抽一組',true)}${button('home','返練功館')}</div>`,true)
  }
  const next=mode==='learn'&&id+1<lessons.length
  if(mode==='story'&&!s.night){
    const c=chapter(s)
    if(s.won)store.update('seals',id,1)
    const last=id===chapters.length-1
    const title=s.won?(last?'香港之光 · 完成故事！':'完成第 '+(id+1)+' 關！'):'休息一陣再嚟！'
    const message=s.won?c.outro:boss(s)?'差少少就打贏'+c.boss+'！可以由首領戰再試。':'啲墨仔追到喇。再試嗰陣，隨時撳字根提示。'
    const primary=s.won?button('next',last?'挑戰無盡模式':'下一關',true):button(boss(s)?'checkpoint':'retry',boss(s)?'再戰首領':'再試一次',true)
    chime(s.won?[523,659,784,1046]:[330,220])
    popup(icon('star')+title,`${s.won?'<div class="seals"><b class="earned">'+c.seal+'</b> 取回「'+c.seal+'」字</div>':''}
      <p>${message}</p><p>打啱 ${s.total} 個字　·　最高 ${s.bestCombo||0} 連擊</p>
      <div class="actions">${primary}${button('map','揀關')}${button('home','返練功館')}</div>`,true)
    return
  }
  const review=s.missed.length?button('review','重練錯字 · '+s.missed.length):''
  const extra=next?button('next',mode==='learn'?'下一課':'下一關',true):
    mode==='read'?button('recall-'+id,'遮字背誦',true):mode==='learn'?button('story-0','去香港闖關',true):''
  chime(s.won?[523,659,784,1046]:[440,330,220])
  popup(icon('star')+(s.won?'完成喇！':'維港夜戰結束'),
    `<p>打啱咗 ${s.total} 個字${s.night?'，守住 '+s.task+' 波，最高紀錄 '+store.data.best+' 字':'，撳錯咗 '+s.errors+' 次'}。</p>${mode==='read'?`<p class="completeText">${books[id].text}</p>`:''}
     <div class="actions">${extra}${review}${button('retry','再玩一次',!extra)}${button('choose','揀其他')}${button('home','返練功館')}</div>`,true)
}
const cloud=cloudSave({storage,popup,startGame,transfer:room=>online.transfer(room)})
const store=cloud.store
const online=duel({popup,button,hide,startGame,home,chime,store})
page.onclick=e=>{
  const face=e.target.closest('.typePicker button')?.dataset.face
  if(face){
    ui.dataset.face=face
    storage.set('face',face)
    for(const b of page.querySelectorAll('.typePicker button'))b.ariaPressed=String(b.dataset.face===face)
    return
  }
  const action=e.target.closest('button')?.dataset.action
  if(!action)return
  const [mode,id]=action.split('-')
  if(mode==='room')return online.action(id)
  if(action==='title')return returnToTitle()
  if(action==='cloud'){returnToTitle();return cloud.open()}
  if(action==='practice')return activate(s.drill)
  if(action==='mistakes')return activate('mistakes')
  if(mode==='root')return reference(id)
  if(mode==='map')return choose('story')
  if(mode==='story')return launchChapter(+id)
  if(mode==='go'||mode==='run')return startGame('story',+id,false,{forward:mode==='run'})
  if(action==='checkpoint')return startGame('story',s.id,false,{checkpoint:true,forward:s.forward})
  if(action==='review')return startGame('learn',s.id,false,{practice:s.missed.join('')})
  if(id!=null)return startGame(mode==='recall'?'read':mode,+id,mode==='recall',{resume:store.data[mode]?.[+id]})
  if(action==='close')hide()
  if(action==='retry')s.hall?home():startGame(s.mode,s.id,s.recall,{forward:s.forward,practice:s.review?s.text:null,drill:s.drill})
  if(action==='choose')choose(s.mode)
  if(action==='home')home()
  if(action==='next')s.mode==='story'?launchChapter(s.id+1):startGame(s.mode,s.id+1)
}
function dismiss(){
  if(!dictionary.back()&&modal.dataset.lock!=='true')hide()
}
modal.oncancel=e=>{e.preventDefault();dismiss()}
modal.onclick=e=>{if(e.target===modal)dismiss()}
function nextChar(){
  hold=0
  const wasLast=s.index===word(s).length-1
  advance(s)
  if(s.over)return finish()
  if(s.mode==='story'&&wasLast){
    art.enter()
    if(boss(s)&&!s.night&&phase(s)===0){
      chime([262,392,523])
      const badge=document.createElement('div')
      badge.className='bossEntry'
      badge.textContent='閘門已鎖！　'+chapter(s).boss+' 出現！'
      $('#burst').replaceChildren(badge)
      setTimeout(()=>badge.remove(),1350)
    }
  }
  if(newSection(s))s.teaching=true
  render(s)
}
function announce(tier){
  const el=$('#moveName')
  el.style.color=moves[tier].color
  const badge=document.createElement('b')
  badge.textContent=moves[tier].name+(s.combo>1?'  ×'+s.combo:'')
  el.replaceChildren(badge)
}
function special(){
  if(modal.open||s.mode==='duel'&&!online.ready()||!unleash(s))return
  art.summon()
  announce(6)
  chime([330,494,659,784,988])
  render(s)
}
$('#power').onclick=special
$('#power').onpointerdown=e=>e.preventDefault()
function input(key){
  if(s.mode==='title'||modal.open||s.over)return
  if(key===' '&&(!s.prefix||s.merged))return
  if(s.hall){
    if(key==='Backspace')return
    const welcomed=!s.hall.explored&&(key==='A'||key==='日')
    startGame('learn',0,false,{fromWelcome:welcomed})
    if(!welcomed)return
  }
  if(s.mode==='duel'&&!online.ready())return
  if(s.merged){
    if(key==='Backspace'||(boss(s)&&!s.night&&phase(s)===2&&s.index===s.text.length-1))return
    nextChar()
    if(s.over)return
  }
  if(s.teaching){
    if(key==='Backspace')return
    s.teaching=s.replaying=false
  }
  const outcome=keyResult(s,key)
  if(!outcome)return
  const b=key===' '?$('#space'):keys.get(key)
  if(b){
    b.classList.add(outcome==='wrong'?'wrong':'press')
    setTimeout(()=>b.classList.remove('wrong','press'),150)
  }
  if(outcome==='incomplete')s.wrongKey=' '
  if(outcome==='wrong'){
    s.wrongKey=key
    if(s.mode==='learn')store.update('missed',[...new Set((store.data.missed||'')+char(s))].join(''))
    chime([235,180])
    const el=s.mode==='learn'?$('#lesson'):$('#challenge')
    el.classList.add('shake');setTimeout(()=>el.classList.remove('shake'),220)
  }
  if(outcome==='ready')chime([587])
  if(outcome==='charge')chime([392+s.prefix.length*65])
  if(outcome==='hit'){
    if(s.mode==='learn'&&!s.review)store.update('learn',s.id,s.index+1)
    if(s.mode==='read')store.update(s.recall?'recall':'read',s.id,s.index+1)
    if(s.mode==='learn'&&s.review&&!s.missed.includes(char(s)))store.update('missed',(store.data.missed||'').replace(char(s),''))
    chime([523,784])
    art.hit(s.index===word(s).length-1&&(!boss(s)||s.night||phase(s)===chapter(s).phases.length-1),s.move)
    if(s.mode==='story'||s.mode==='duel'||s.drill)announce(s.move)
    if(s.mode==='duel')return online.submit(s.prefix)
    if(boss(s)&&!s.night&&s.index===s.text.length-1)chime(phase(s)===2?[659,784,988,1318]:[659,988])
    if(s.mode==='story'){
      const reward=document.createElement('div')
      reward.className='reward'
      reward.textContent=char(s)+'！'
      $('#burst .reward')?.remove()
      $('#burst').append(reward)
      setTimeout(()=>reward.remove(),850)
    }
    if(s.mode==='read'||s.mode==='story'&&s.index<word(s).length-1)return nextChar()
    hold=s.mode==='learn'?.48:boss(s)&&!s.night&&phase(s)===2?1.55:.61
  }
  render(s)
}
for(const b of document.querySelectorAll('nav button')){
  b.innerHTML=icon(b.dataset.nav)+b.textContent
  b.onclick=()=>b.dataset.nav==='learn'&&!s.hall&&s.mode!=='duel'?home():choose(b.dataset.nav)
}
$('#selectMode').onclick=()=>choose(s.mode)
const mainMenu=titleMenu(menus,chime,mode=>mode==='learn'?home():choose(mode))
$('#toTitle').onclick=returnToTitle
$('#titleAudio').onclick=$('#audio').onclick=()=>{muted=!muted;storage.set('sound',muted?'no':'yes');sound();chime([523,659])}
$('#titleHelp').onclick=$('#help').onclick=help
$('#pause').onclick=pause
$('#reference').innerHTML=icon('keyboard')+'<span>字根表</span>'
$('#reference').onclick=()=>reference()
$('#hint').onclick=()=>{
  if(s.merged||s.over)return
  if(s.hall)return activate('mistakes')
  if(s.teaching){
    s.teaching=s.replaying=false
    s.hint=true
  }else s.hint=!guided(s)
  s.miss=false
  render(s)
  if(!readyToCommit(s)&&s.hint&&s.mode==='learn'&&!$('#lesson .slots')&&byRoot(char(s)))$('#tip').innerHTML=`「${char(s)}」嘅字根就係佢自己，撳 <kbd>${byRoot(char(s))}</kbd>`
}
window.addEventListener('keydown',e=>{
  if(modal.open||e.altKey||e.ctrlKey||e.metaKey)return
  if(e.repeat){if(e.key===' '&&e.target.id!=='phoneCode')e.preventDefault();return}
  if(s.mode==='title')return mainMenu.keydown(e)
  if(e.target.id==='phoneCode'||e.isComposing)return
  if(e.key===' '||e.code==='Space'){
    if(!s.prefix&&e.target.closest('button')&&!e.target.closest('[data-key]'))return
    e.preventDefault();input(' ');return
  }
  if(e.key==='Enter'&&!$('#power').hidden&&!$('#power').disabled){e.preventDefault();special();return}
  if(s.teaching&&e.key==='Enter'&&!document.activeElement?.matches('button')){
    e.preventDefault();beginExercise();return
  }
  if(s.hall&&moveKey(s.hall,e.key,true)){
    e.preventDefault()
    if(document.activeElement?.matches('button'))document.activeElement.blur()
    return
  }
  if(s.hall&&e.key==='Enter'&&!document.activeElement?.matches('button')){
    e.preventDefault();activate(s.hall.near?.action||'continue');return
  }
  if(e.key==='Escape'){e.preventDefault();pause();return}
  const key=/^Key[A-Z]$/.test(e.code)?e.code.slice(-1):e.key==='Backspace'?e.key:e.key.toUpperCase()
  if(keys.has(key)||key==='Backspace'){e.preventDefault();input(key)}
})
window.addEventListener('keyup',e=>{if(s.hall)moveKey(s.hall,e.key,false)})
window.addEventListener('blur',()=>{if(s.hall)s.hall.dx=s.hall.dy=0})
document.addEventListener('visibilitychange',()=>{
  if(document.hidden&&s.mode==='story')pause()
})
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)')
function loop(now){
  const paused=modal.open||s.over
  const dt=Math.min(.25,(now-previous)/1000)
  previous=now
  if(!paused){
    if(s.hall){
      const h=s.hall,near=h.near
      const action=walk(h,dt,reducedMotion.matches)
      if(h.explored&&!$('#lesson').hidden)$('#lesson').hidden=true
      if(near!==h.near){
        for(const b of document.querySelectorAll('.station'))b.classList.toggle('near',b.dataset.station===h.near?.action)
        $('#tip').textContent=h.near?'撳 Enter　'+h.near.title:'點選位置，或用方向鍵行近再撳 Enter'
      }
      if(action)activate(action)
    }
    if(hold&&(hold-=dt)<=0)nextChar()
    if(!reducedMotion.matches)travel(s,dt)
    if(tick(s,dt)){
      art.hurt();chime([196,147])
      if(s.over)finish()
      else render(s)
    }
    if(!s.over&&deadline(s)){
      const meter=$('#challenge .time i')
      meter.style.transform=`scaleX(${1-pressure(s)})`
      meter.classList.toggle('alarm',pressure(s)>.72)
    }
  }
  art.draw(now,s,paused)
  frame=requestAnimationFrame(loop)
}
$("#titleHelp").innerHTML=$("#help").innerHTML=icon("help")
$("#pause").innerHTML=icon("pause")
$("#hint").setAttribute("aria-label","字根提示")
$("#reference").setAttribute("aria-label","倉頡字根表")
sound()
initKeyboard(input,()=>s.merged?'':s.prefix)
