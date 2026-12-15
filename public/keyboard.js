import {byKey} from './content.js'
import {icon} from './icons.js'

export const keys=new Map()

export function initKeyboard(input,prefix){
  const board=document.querySelector('#keyboard')
  for(const letters of ['QWERTYUIOP','ASDFGHJKL','ZXCVBNM']){
    const row=document.createElement('div')
    row.className='row'
    for(const letter of letters){
      const button=document.createElement('button')
      const root=byKey(letter)??'重'
      const special=letter==='X'||letter==='Z'
      button.className='key'+(special?' special':'')
      button.innerHTML=`<span class="keycap"><small>${letter}</small>${root}</span>`
      button.dataset.key=letter
      button.dataset.preview=letter+' '+root
      button.setAttribute('aria-label',button.dataset.preview+(special?' 特別鍵':''))
      button.onclick=()=>input(letter)
      keys.set(letter,button)
      row.append(button)
    }
    board.append(row)
  }
  const bottom=board.lastElementChild
  bottom.insertAdjacentHTML('beforeend',`<button class="sideKey" data-key="Backspace" aria-label="刪除上一碼"><span>${icon('erase')}</span></button>`)
  bottom.lastElementChild.onclick=()=>input('Backspace')
  document.querySelector('#usePhone').innerHTML=icon('globe')
  document.querySelector('#space').onclick=()=>input(' ')
  document.querySelector('#letters').onclick=e=>{
    e.currentTarget.ariaPressed=String(!board.classList.toggle('rootsOnly'))
  }
  touchTyping(document.querySelector('#console'),input)
  phoneTyping(input,prefix)
}

// Keep a separate preview per thumb. A lift outside the keys cancels that touch.
// Suppress the emulated mouse click, but keep click support for assistive technology.
function touchTyping(board,input){
  const fingers=new Map()
  function change(e){
    const end=e.type==='touchend'||e.type==='touchcancel'
    for(const t of e.changedTouches){
      if(e.type==='touchstart'){
        if(!e.cancelable||!t.target.closest('[data-key]'))continue
        e.preventDefault()
      }else if(!fingers.has(t.identifier))continue
      const key=document.elementFromPoint(t.clientX,t.clientY)?.closest('#console [data-key]')
      const previous=fingers.get(t.identifier)
      if(end)fingers.delete(t.identifier)
      else fingers.set(t.identifier,key)
      if(previous&&![...fingers.values()].includes(previous))previous.classList.remove('touching')
      if(!end)key?.classList.add('touching')
      if(e.type==='touchend'&&key)input(key.dataset.key==='Space'?' ':key.dataset.key)
    }
  }
  for(const type of ['touchstart','touchmove','touchend','touchcancel'])
    board.addEventListener(type,change,{passive:type!=='touchstart'})
}

function phoneTyping(input,prefix){
  const app=document.querySelector('#app')
  const field=document.querySelector('#phoneCode')
  const viewport=window.visualViewport
  // On iOS the software keyboard shrinks the visual viewport, not the layout viewport.
  function fit(){
    if(document.activeElement!==field)return
    app.style.setProperty('--visible-height',(viewport?.height??innerHeight)+'px')
    app.style.setProperty('--visible-top',(viewport?.offsetTop??0)+'px')
  }
  let composing=false, pending=0
  function sync(){
    field.value=prefix()
    field.setSelectionRange(field.value.length,field.value.length)
  }
  function accept(key){
    input(key)
    if(document.activeElement===field)sync()
  }
  document.querySelector('#usePhone').onclick=()=>{
    app.classList.add('usingPhone')
    field.focus({preventScroll:true})
    sync()
    fit()
  }
  document.querySelector('#useRoots').onclick=()=>field.blur()
  const space=document.querySelector('#phoneSpace')
  // WebKit can blur an input before firing click on the adjacent button.
  for(const button of [space,document.querySelector('#power')]){
    button.addEventListener('mousedown',e=>e.preventDefault())
    button.addEventListener('touchstart',e=>{
      if(e.cancelable&&document.activeElement===field)e.preventDefault()
    },{passive:false})
    button.addEventListener('touchend',e=>{
      if(document.activeElement!==field||!e.cancelable)return
      e.preventDefault()
      const t=e.changedTouches[0]
      if(button.contains(document.elementFromPoint(t.clientX,t.clientY)))button.click()
    },{passive:false})
  }
  space.onclick=()=>{if(!composing)accept(' ')}
  field.onblur=()=>{
    composing=false
    cancelAnimationFrame(pending)
    app.classList.remove('usingPhone')
  }
  viewport?.addEventListener('resize',fit)
  viewport?.addEventListener('scroll',fit)
  field.onkeydown=e=>{
    if(composing||e.isComposing||e.keyCode===229)return
    if(e.key==='Enter'||e.key==='Escape')field.blur()
    if(e.key===' '||e.key==='Backspace'){
      e.preventDefault()
      if(!e.repeat)accept(e.key)
    }
  }

  // iOS may send only an input event, or finish composition before/after it.
  // Never rewrite the marked text while the IME owns it.
  function consume(text){
    if(document.activeElement!==field)return
    if(/^[a-z]$/i.test(text))accept(text.toUpperCase())
    else if(/^[ \u00a0\u3000]$/.test(text))accept(' ')
    else if(/^\p{Script=Han}$/u.test(text))accept(text)
    else sync()
  }
  field.addEventListener('compositionstart',()=>{composing=true})
  field.addEventListener('compositionend',e=>{
    composing=false
    cancelAnimationFrame(pending)
    pending=requestAnimationFrame(()=>consume(e.data||field.value.slice(prefix().length)))
  })
  field.oninput=e=>{
    if(composing||e.isComposing)return
    cancelAnimationFrame(pending)
    if(e.inputType?.startsWith('delete'))return accept('Backspace')
    if(e.inputType==='insertFromPaste'||e.inputType==='insertFromDrop')return sync()
    const previous=prefix()
    const delta=field.value.startsWith(previous)?field.value.slice(previous.length):field.value
    consume(e.data?.length===1?e.data:delta)
  }
}
