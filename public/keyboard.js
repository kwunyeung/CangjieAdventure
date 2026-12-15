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
  bottom.insertAdjacentHTML('afterbegin',`<button class="sideKey" id="usePhone" aria-label="用手機英文鍵盤"><span>ABC</span></button>`)
  bottom.insertAdjacentHTML('beforeend',`<button class="sideKey" data-key="Backspace" aria-label="刪除上一碼"><span>${icon('erase')}</span></button>`)
  bottom.lastElementChild.onclick=()=>input('Backspace')
  touchTyping(board,input)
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
        if(!t.target.closest('[data-key]'))continue
        e.preventDefault()
      }else if(!fingers.has(t.identifier))continue
      const key=document.elementFromPoint(t.clientX,t.clientY)?.closest('#keyboard [data-key]')
      const previous=fingers.get(t.identifier)
      if(end)fingers.delete(t.identifier)
      else fingers.set(t.identifier,key)
      if(previous&&![...fingers.values()].includes(previous))previous.classList.remove('touching')
      if(!end)key?.classList.add('touching')
      if(e.type==='touchend'&&key)input(key.dataset.key)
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
  document.querySelector('#usePhone').onclick=()=>{
    app.classList.add('usingPhone')
    field.placeholder='用英文鍵盤打倉頡碼'
    field.value=prefix()
    field.focus({preventScroll:true})
    fit()
  }
  document.querySelector('#useRoots').onclick=()=>field.blur()
  field.onblur=()=>app.classList.remove('usingPhone')
  viewport?.addEventListener('resize',fit)
  viewport?.addEventListener('scroll',fit)
  field.onkeydown=e=>{
    if(e.isComposing)return
    if(e.key==='Enter'||e.key==='Escape')field.blur()
  }
  field.oninput=e=>{
    if(e.isComposing)return
    if(e.inputType==='deleteContentBackward')input('Backspace')
    else if(e.inputType==='insertText'&&/^[a-z]$/i.test(e.data))input(e.data.toUpperCase())
    field.value=prefix()
  }
  field.oncompositionend=()=>{
    field.value=prefix()
    field.placeholder='請切換到英文鍵盤'
  }
}
