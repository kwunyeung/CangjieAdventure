// Original arcade badges, drawn on a 24 by 24 grid.
const badges={
  learn:`<path fill="#252034" d="M11 2h2v2h2v1h2v1h2v1h4v4h-2v1h-1v7h2v3H2v-3h2v-7H3v-1H1V7h4V6h2V5h2V4h2z"/>
    <path fill="#ff6541" d="M11 4h2v1h2v1h2v1h2v1h3v2H2V8h3V7h2V6h2V5h2zM5 12h14v7H5z"/>
    <path fill="#ba2037" d="M3 9h18v2H3zM5 14h14v2H5z"/>
    <path fill="#ffdf7c" d="M5 8h14v1H5zM4 11h16v2H4zM3 19h18v2H3z"/>
    <path fill="#381934" d="M7 13h10v6H7z"/><path fill="#fff6bf" d="M8 14h3v5H8zM13 14h3v5h-3z"/>`,
  story:`<path fill="#102436" d="M11 0h2v3h6v1h2v17h-2v2h-4v-2H9v2H5v-2H3V4h2V3h6z"/>
    <path fill="#23bc90" d="M5 4h14v1h1v14H4V5h1z"/><path fill="#057272" d="M4 9h16v2H4zM4 17h16v3H4z"/>
    <path fill="#193b57" d="M5 6h14v4H5zM5 11h14v5H5z"/>
    <path fill="#b9fbff" d="M6 6h3v3H6zM11 6h2v3h-2zM15 6h3v3h-3zM6 12h5v3H6zM13 12h5v3h-5z"/>
    <path fill="#ffe578" d="M4 16h16v1H4zM5 18h3v1H5zM16 18h3v1h-3z"/><path fill="white" d="M11 17h2v2h-2z"/>`,
  read:`<path fill="#142342" d="M1 4h3V3h6v1h4V3h6v1h3v16h-9v1h-4v-1H1z"/>
    <path fill="#4e9bff" d="M2 6h20v13h-8v1h-4v-1H2z"/>
    <path fill="#ffe497" d="M3 5h7v1h4V5h7v12h-7v1h-4v-1H3z"/>
    <path fill="#fffce6" d="M4 4h6v1h1v11h-1v-1H4zM14 4h6v11h-6v1h-1V5h1z"/>
    <path fill="#975e49" d="M5 7h4v1H5zM5 10h4v1H5zM5 13h3v1H5zM15 7h4v1h-4zM15 10h4v1h-4zM16 13h3v1h-3z"/>
    <path fill="#ff4b59" d="M15 4h3v5h-1V8h-1v1h-1z"/>`,
  duel:`<g id="playerBlade" stroke="#171630" stroke-width="1.3" stroke-linejoin="round">
      <path fill="#80cfff" d="M3 1l5 1 11 12-5 4L3 6Z"/>
      <path fill="white" stroke="none" d="M4 3l3 1 10 11-1 1Z"/>
      <path fill="#ff6252" d="M15 17l3-3 5 6-3 3Z"/>
      <path fill="#ffd35c" d="M12 19l7-7 2 2-7 7Z"/>
    </g><use href="#playerBlade" transform="translate(24 0) scale(-1 1)"/>`
}

export function titleMenu(menus,chime,play){
  const sky=document.querySelector('.titleSky')
  for(let i=0;i<32;i++){
    const glint=document.createElement('i')
    glint.style.cssText=`left:${(i*47.3+2)%99}%;top:${(i*31.7+5)%50}%;width:${.44+(i%4)*.3}vmin;animation-delay:-${(i*.74)%7}s`
    sky.append(glint)
  }
  const list=document.querySelector('#titleChoices')
  const choices=Object.keys(menus).map(mode=>{
    const b=document.createElement('button')
    b.dataset.play=mode
    b.innerHTML=`<svg viewBox="0 0 24 24" aria-hidden="true">${badges[mode]}</svg>
      <span>${menus[mode]}</span><i aria-hidden="true"></i>`
    list.append(b)
    return b
  })
  let current=0
  function pick(i,focus=false){
    const changed=current!==i
    current=i
    choices.forEach((b,n)=>b.toggleAttribute('data-picked',n===i))
    if(focus)choices[i].focus({preventScroll:true})
    if(changed)chime([392+i*66])
  }
  choices.forEach((b,i)=>{
    b.onpointermove=e=>{if(e.pointerType==='mouse'&&current!==i)pick(i,list.contains(document.activeElement))}
    b.onfocus=()=>pick(i)
    b.onclick=()=>{
      pick(i,true)
      chime([523,659,784])
      play(b.dataset.play)
    }
  })
  pick(0)
  return {
    select(mode){pick(choices.findIndex(b=>b.dataset.play===mode),true)},
    keydown(e){
      const step={ArrowUp:-1,ArrowDown:1,ArrowLeft:-1,ArrowRight:1}[e.key]
      if(step){
        e.preventDefault()
        pick((current+step+choices.length)%choices.length,true)
      }else if((e.key==='Enter'||e.key===' ')&&!e.target.closest('.tools,#cloud')){
        e.preventDefault()
        choices[current].click()
      }
    }
  }
}
