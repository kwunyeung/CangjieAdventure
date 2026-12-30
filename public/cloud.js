import {startAuthentication,startRegistration} from '@simplewebauthn/browser'
import {api,saveStore} from './save.js'
import {lengths} from './progress.js'
import {lessons,books} from './content.js'
import {icon} from './icons.js'
import {$} from './view.js'

const names={google:'Google',apple:'Apple',github:'GitHub',microsoft:'Microsoft'}
const supported=()=>!!window.PublicKeyCredential
const reply=(action,caption,primary=false)=>`<button type="button" class="option ${primary?'primary':''}" data-cloud="${action}">${caption}</button>`
const count=(data,k)=>data[k].filter((value,i)=>value===lengths[k][i]).length
const labels={guest:'雲端存檔',synced:'我的存檔',pull:'同步中',pending:'同步中',expired:'重新登入',offline:'等待同步'}
const messages={synced:'已同步',pull:'讀取中',pending:'同步中',expired:'請再登入',offline:'已存喺本機，連線後再試'}

export function cloudSave({storage,popup,startGame,transfer}){
  const trigger=$('#cloud')
  let providers=[],email='',mailEnabled=false,include=false,waiting=false,codeSent=0
  const active=panel=>panel?.isConnected&&$('#modal').open
  function badge(state){
    trigger.innerHTML=icon('cloud')+'<span>'+labels[state]+'</span>'
    trigger.dataset.state=state
    const tip=$('#syncTip')
    if(tip)tip.textContent=messages[state]||''
  }
  const store=saveStore(storage,badge)
  badge(store.state)
  function show(title,body){
    popup(icon('cloud')+title,`<section id="cloudPanel">${body}<p role="status" id="cloudNote"></p></section>`)
    const panel=$('#cloudPanel')
    panel.onclick=e=>{
      const action=e.target.closest('[data-cloud]')?.dataset.cloud
      if(action)run(action)
    }
    panel.onsubmit=e=>{e.preventDefault();run(e.target.dataset.submit)}
  }
  function note(text){if($('#cloudNote'))$('#cloudNote').textContent=text}
  function summary(){
    const d=store.data
    return `<div class="saveGrid"><div>練功館<b>${count(d,'learn')}<small> / ${lessons.length} 課</small></b></div>
      <div>香港闖關<b>${count(d,'seals')}<small> / ${d.seals.length} 關</small></b></div>
      <div>詩文練習<b>${count(d,'read')}<small> / ${books.length} 篇</small></b></div></div>`
  }
  function providersUI(link=false){
    return providers.filter(n=>Object.hasOwn(names,n)).map(n=>reply((link?'link:':'login:')+n,
      (link?'連結 ':'用 ')+names[n]+(link?'':' 登入'))).join('')
  }
  function login(){
    show('雲端存檔',`<div class="saveIntro">訪客都可以玩晒四個模式</div>
      <p>登入之後，喺手機同電腦都可以接住練，仲可以翻查「天下太平」戰績。</p>
      ${store.hasGuest()?summary()+'<label class="saveImport"><input type="checkbox" id="bring" checked>將本機訪客進度同戰績搬入帳戶</label>':''}
      ${supported()?`<div class="loginWays">
        ${reply('passkey',icon('passkey')+'用 Passkey 登入',true)}
        ${reply('register','首次存檔 · 建立 Passkey')}
        </div><small>用面容、指紋或裝置解鎖碼確認。轉機前，記得同步 Passkey 或者加多一條。遺失所有 Passkey 就可能攞唔返存檔。</small>`:
        '<p>呢個瀏覽器未支援 Passkey。請用支援 Passkey 嘅瀏覽器登入。</p>'}
      ${mailEnabled?`<form data-submit="send"><label for="saveEmail">電郵地址</label>
      <input type="email" id="saveEmail" placeholder="you@example.com" required maxlength="254" autocomplete="email" autocapitalize="none">
      <button class="option primary">寄登入驗證碼</button></form>`:''}
      ${providers.length?'<div class="loginWays">'+providersUI()+'</div>':''}
      <p><small>共用裝置玩完記得登出。</small></p>`)
    if(mailEnabled)$('#saveEmail').value=email
  }
  function verification(){
    show('輸入驗證碼',`<p>已寄去 <b id="sentTo"></b>，請喺 10 分鐘內輸入。</p>
      <form data-submit="verify"><label for="otp">6 位數字</label>
      <input id="otp" autocomplete="one-time-code" inputmode="numeric" pattern="[0-9]{6}" maxlength="6" required placeholder="000000">
      <button class="option primary">登入並同步</button></form>
      <div class="actions">${reply('resend','重新寄出')}${reply('back','改電郵')}</div>`)
    $('#sentTo').textContent=email
    $('#otp').focus()
    const button=$('[data-cloud="resend"]')
    function clock(){
      if(!button.isConnected)return
      const left=Math.ceil((codeSent+60000-Date.now())/1000)
      button.disabled=left>0
      button.textContent=left>0?'重寄（'+left+' 秒）':'重新寄出'
      if(left>0)setTimeout(clock,1000)
    }
    clock()
  }
  function overview(){
    const d=store.data
    const pending=['learn','read','recall'].flatMap(k=>d[k].map((v,i)=>{
      if(!v||v>=lengths[k][i])return ''
      const title=k==='learn'?'第 '+(i+1)+' 課 · '+lessons[i].title:(k==='recall'?'背誦':'照打')+' · '+books[i].title
      return `<button class="panelrow" data-cloud="resume:${k}:${i}"><span>${title}<small>由第 ${v+1} 個字繼續</small></span>${icon('play')}</button>`
    })).join('')
    show('我的存檔',`<div class="syncLine"><span>玩家 · ${store.id.slice(0,6).toUpperCase()}</span>
      <b id="syncTip">${messages[store.state]}</b></div>${summary()}
      <p class="saveDetail">待重練 ${d.missed.length} 字　·　背誦 ${count(d,'recall')} 篇　·　夜戰最高 ${d.best} 字</p>
      <div class="list">${reply('history',icon('duel')+'天下太平 · 對戰紀錄',true)}
      ${pending?'<h3>接住練</h3>'+pending:''}</div>
      <hr><div class="actions">${reply('sync','即時同步')}${supported()?reply('keys',icon('passkey')+'管理 Passkey'):''}${reply('logout','登出')}</div>
      ${providers.length?'<div class="loginWays">'+providersUI(true)+'</div>':''}`)
  }
  async function historyPage(before){
    const panel=$('#cloudPanel')
    const info=await api('player',{action:'history',id:store.id,before:before?Number(before):undefined})
    if(!active(panel))return
    const list=info.games.map(g=>{
      const book=books[g.book],date=new Date(g.ended).toLocaleString('zh-HK',{month:'short',day:'numeric',year:'numeric',hour:'2-digit',minute:'2-digit'})
      const reason=Math.max(g.mine,g.theirs)<book.plain.length?(g.won?'對手離開':'中途離開'):'完成'
      return `<div class="resultLine"><b class="${g.won?'win':''}">${g.won?'勝':'負'}</b>
        <span>${book.title}<small>${date} · ${reason}</small></span><strong>${g.mine} : ${g.theirs}</strong></div>`
    }).join('')
    show('對戰紀錄',`<div class="matchTotals">共 ${info.total} 場　<b>${info.wins} 勝</b>　${info.total-info.wins} 負</div>
      ${info.room?reply('transfer:'+info.room.room,'接手未完對戰 · '+books[info.room.book].title,true)+'<p>接手後，舊裝置會離開呢間房。</p>':''}
      ${list||'<p>暫時未有賽果。去「天下太平」開房，同朋友比一場！</p>'}
      <div class="actions">${reply('overview','返存檔')}${before?reply('history','最新'):''}
      ${info.more?reply('history:'+info.games.at(-1).id,'較早紀錄'):''}</div>`)
  }
  async function keys(){
    const panel=$('#cloudPanel')
    const list=await api('auth/passkey/list-user-passkeys')
    if(!active(panel))return
    show('管理 Passkey',`<p>用裝置嘅面容、指紋或解鎖碼登入。遊戲唔會收到你嘅生物辨識資料。</p>
      ${list.length===1?'<p>得返一條 Passkey。想移除佢，請先新增另一條。</p>':''}
      <div id="keyList" class="list"></div><div class="actions">${reply('add',icon('passkey')+'新增 Passkey',true)}${reply('overview','返存檔')}</div>`)
    for(const [i,key] of list.entries()){
      const row=document.createElement('div')
      row.className='panelrow'
      row.innerHTML='<span></span>'+reply('delete','移除')
      row.firstChild.textContent=(key.name||'Passkey')+' '+(i+1)+' · '+new Date(key.createdAt).toLocaleString('zh-HK')
      row.lastChild.disabled=list.length===1
      row.lastChild.onclick=e=>{e.stopPropagation();if(confirm('移除呢條 Passkey？請確定另一條仲用到。'))run('delete',key.id)}
      $('#keyList').append(row)
    }
  }
  async function signIn(){
    const panel=$('#cloudPanel')
    const result=await api('player',{action:'open'})
    if(!result.id)throw Error('missing session')
    providers=result.providers
    mailEnabled=result.email
    await store.enter(result,include)
    include=false;email='';codeSent=0
    if(active(panel))overview()
  }
  async function run(action,keyId){
    if(waiting)return
    const [kind,k,num]=action.split(':')
    if(kind==='resume')return startGame(k==='learn'?'learn':'read',+num,k==='recall',{resume:store.data[k][num]})
    if(kind==='transfer')return transfer(k)
    if(kind==='overview')return overview()
    if(kind==='back')return login()
    const panel=$('#cloudPanel')
    waiting=true
    panel.setAttribute('aria-busy','true')
    note('處理緊…')
    try{
      if(kind==='history')return await historyPage(k)
      if(kind==='keys')return await keys()
      if(kind==='sync'){await store.flush();if(active(panel))overview();return}
      if(kind==='logout'){await store.logout();if(active(panel))login();return}
      if(kind==='delete'){await api('auth/passkey/delete-passkey',{id:keyId});return await keys()}
      if(['register','add','passkey'].includes(kind)){
        const register=kind!=='passkey',signup=kind==='register',query=signup?'?context=new':''
        if(kind!=='add')include=!!$('#bring')?.checked
        const optionsJSON=await api('auth/passkey/generate-'+(register?'register':'authenticate')+'-options'+query)
        if(!active(panel))return
        const {clientExtensionResults,...response}=register?await startRegistration({optionsJSON}):await startAuthentication({optionsJSON})
        await api('auth/passkey/verify-'+(register?'registration':'authentication')+query,
          {response,...(register?{name:'倉頡大冒險',createSession:signup}:{})})
        return kind==='add'?await keys():await signIn()
      }
      if(kind==='login'||kind==='link'){
        sessionStorage.setItem('cj.import',$('#bring')?.checked?'yes':'no')
        const res=await api('auth/'+(kind==='login'?'sign-in/social':'link-social'),
          {provider:k,callbackURL:location.origin+'/?cloud=ok',errorCallbackURL:location.origin+'/?cloud=error',disableRedirect:true})
        location.assign(res.url)
        return
      }
      if(kind==='send'||kind==='resend'){
        if(kind==='send'){
          email=$('#saveEmail').value.trim().toLowerCase()
          include=!!$('#bring')?.checked
        }
        await api('auth/email-otp/send-verification-otp',{email,type:'sign-in'})
        codeSent=Date.now()
        if(active(panel))verification()
        return
      }
      if(kind==='verify'){
        await api('auth/sign-in/email-otp',{email,otp:$('#otp').value.trim()})
        return await signIn()
      }
    }catch(e){
      if(!active(panel))return
      if(e.status===401||e.status===409){login();note('請重新登入。');return}
      note(e.status===429?'試得太密，請稍後再試。':kind==='verify'&&e.status===400?'驗證碼唔啱或者已過期，請再試。':
        ['register','passkey','add'].includes(kind)?'未完成 Passkey 驗證。第一次存檔請揀「建立 Passkey」。':
        kind==='send'||kind==='resend'?'暫時寄唔到，請核對電郵地址再試。':'未能連線，請稍後再試。')
    }finally{waiting=false;panel.removeAttribute('aria-busy')}
  }
  async function open(callback){
    show('雲端存檔','<p>讀取中…</p>')
    const panel=$('#cloudPanel')
    try{
      if(store.id)await store.flush().catch(e=>{if(store.state!=='expired')throw e})
      const result=await api('player',{action:'open'})
      if(!panel.isConnected||!$('#modal').open)return
      if(!result.canonical)return show('雲端存檔','<p>請用 <a href="https://toog.it/">toog.it</a> 登入同同步進度。</p>')
      providers=result.providers
      mailEnabled=result.email
      if(result.id){
        await store.enter(result,callback==='ok'&&sessionStorage.getItem('cj.import')==='yes')
        sessionStorage.removeItem('cj.import')
        if(active(panel))overview()
      }else if(codeSent>Date.now()-600000)verification()
      else login()
      if(callback==='error')note('未能完成登入，請再試。')
      else if(store.state==='expired')note('登入已過期，請再登入同步存檔。')
    }catch{
      if(!active(panel))return
      if(store.id&&store.state!=='expired')overview()
      else login()
      note('暫時讀唔到雲端進度，請再試。')
    }
  }
  trigger.onclick=()=>open()
  const cb=new URL(location.href).searchParams.get('cloud')
  if(cb){window.history.replaceState(null,'',location.pathname);open(cb)}
  else store.retry()
  return {open,store}
}
