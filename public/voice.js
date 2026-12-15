// Serve locally generated Cantonese clips from the game itself. The same
// AudioContext powers effects and the volume-driven mouth animation.
import {icon} from './icons.js'

let current
function readLocal(text,done){
  const synth=window.speechSynthesis
  const voice=synth?.getVoices().find(v=>v.localService&&/^(yue|zh[-_]HK)/i.test(v.lang))
  if(!voice){done();return}
  const msg=new SpeechSynthesisUtterance(text)
  msg.voice=voice
  msg.lang=voice.lang
  msg.rate=.92
  msg.onend=msg.onerror=done
  synth.speak(msg)
}

function indicate(active){
  const button=document.querySelector('[data-voice]')
  if(!button)return
  button.setAttribute('aria-pressed',active)
  button.ariaLabel=active?'停止播放':button.id==='listen'?'聽小晴講解':'聽小晴介紹第一課'
  button.querySelector('.icon').outerHTML=icon(active?'pause':'audio')
  if(button.id==='listen')button.querySelector('span').textContent=active?'停低':'聽講解'
}
export function stopVoice(){
  if(!current)return
  const job=current
  current=null
  job.abort.abort()
  cancelAnimationFrame(job.frame)
  job.source?.stop()
  job.source?.disconnect()
  job.meter?.disconnect()
  job.portrait?.style.removeProperty('--mouth')
  if(job.system)window.speechSynthesis?.cancel()
  indicate(false)
}
export function speaking(){return !!current}
export async function playVoice(context,clip,text){
  stopVoice()
  const job={abort:new AbortController(),portrait:document.querySelector('.sunny')}
  current=job
  const done=()=>{if(job===current)stopVoice()}
  const fallback=()=>{job.system=true;readLocal(text,done)}
  if(!clip)return fallback()
  indicate(true)
  if(!context)return fallback()
  try{
    await context.resume()
    if(current!==job)return
    const reply=await fetch('/voice/'+clip+'.m4a',{signal:job.abort.signal})
    if(!reply.ok)throw new Error('Missing clip')
    const buffer=await context.decodeAudioData(await reply.arrayBuffer())
    if(current!==job)return
    const source=job.source=context.createBufferSource()
    source.buffer=buffer
    source.onended=done
    const meter=job.meter=context.createAnalyser()
    meter.fftSize=512
    const samples=new Float32Array(meter.fftSize)
    source.connect(meter).connect(context.destination)
    source.start()
    let mouth=.24
    function animate(){
      if(job!==current||!job.portrait?.isConnected)return
      meter.getFloatTimeDomainData(samples)
      let power=0
      for(const x of samples)power+=x*x
      const target=.24+Math.min(.98,Math.sqrt(power/samples.length)*8)
      mouth+=.47*(target-mouth)
      job.portrait.style.setProperty('--mouth',mouth.toFixed(2))
      job.frame=requestAnimationFrame(animate)
    }
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches)animate()
  }catch{
    if(current===job)fallback()
  }
}
