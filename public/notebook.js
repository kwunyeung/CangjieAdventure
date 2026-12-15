import {entries,markTerms,glossaryButton,directory,filterTerms} from './glossary.js'
import {byKey,byRoot,lessons,pieces,shapes} from './content.js'
import {cues,details,extras,families} from './academy.js'
import {codes} from './codes.js'
import {icon} from './icons.js'
import {char,guided,targetCode,readyToCommit} from './rules.js'

// Chalk diagrams use separate stroke groups so they can light up in input order.
const strokes={
 苗:['M9 19H91 M31 8V30 M69 8V30','M17 89V39H83V89 M17 63H83 M50 39V87 M17 87H83'],
 回:['M10 92V10H90V92 M10 89H90','M32 68V32H68V68 M32 68H68'],
 屋:['M8 88Q20 73 20 34V10H86V30H20','M28 41H89','M55 42L34 60L78 56 M70 48L85 63','M58 59V87 M33 72H82 M22 88H94'],
 白:['M48 9 Q45 19 36 25','M20 90V26H80V90 M20 55H80 M20 86H80'],
 千:['M77 11Q54 21 19 24','M9 46H91 M50 21V92'],
 禾:['M79 10Q54 20 18 22','M10 40H90 M50 20V92 M48 41Q34 68 8 81 M52 41Q66 67 92 80'],
 太:['M13 35H87 M50 8Q49 68 9 88 M51 36Q61 71 91 86','M41 68L54 82'],
 川:['M20 14V44Q21 76 11 88','M49 17V83','M82 10V91'],
 丁:['M10 17H90','M57 18V82Q57 91 40 86'],
 工:['M17 18H83','M50 20V82','M9 83H91'],
 王:['M15 15H85','M50 17V86 M21 49H79 M8 86H92'],
 生:['M29 10Q25 29 11 43','M25 27H86 M21 56H80 M53 9V86','M9 87H91'],
 少:['M50 8V53Q50 58 39 55 M26 26Q20 42 9 52 M71 25L90 47','M76 54Q54 83 15 90']
}
export function diagram(c,step,done=false){
 if(!strokes[c])return ''
 return `<svg viewBox="0 0 100 100" class="strokeDiagram" aria-label="${c}">${strokes[c].map((d,i)=>`<path d="${d}" class="${done||i<step?'got':i===step?'focus':''}"/>`).join('')}</svg>`
}
export function splitParts(c){
 if(pieces[c])return pieces[c]
 const part=extras[c]
 if(!part)return
 const [type,a,b,split=1]=part
 return [type,a,b,'',split]
}
function instruction(c){
 const parts=splitParts(c)
 if(details[c])return details[c]
 if(parts?.[3])return parts[3]
 if(parts){
   const [type,a,b]=parts
   const [p,q]=({lr:['左邊','右邊'],in:['外面','入面'],tb:['上面','下面'],tri:['上面','下面']})[type]
   return `先睇${p}「${a}」，再睇${q}「${b}」。`
 }
 if(c==='日')return '倉頡睇字形。「日」本身就係字根，喺鍵盤搵返佢。'
 if(c==='月')return '「月」都係字根。望吓鍵盤，月同 B 喺同一粒掣。'
 return (shapes[c]||'「'+c+'」')+'，記住佢喺鍵盤嘅位置。'
}
function mapCue(shape,k){
 const root=byKey(k)
 return `<span class="mapping"><b>${shape}</b>${shape===root?'':`<i>取</i><b>${root}</b>`}<kbd>${k}</kbd></span>`
}
// Give just the reason for the current key. Keep the full derivation in worked().
const shapeLabels={
 亻:'企人邊',忄:'豎心旁',扌:'提手旁',氵:'三點水',艹:'草花頭',宀:'寶蓋頭',囗:'外框',
 丿:'斜撇',丶:'一點',丨:'直豎',亅:'豎鉤',灬:'下面四點',凵:'開口框',亠:'點加一橫',工:'右邊嘅',小:'上面嘅'
}
const positions={lr:['左邊','右邊'],tb:['上面','下面'],in:['外面','入面'],tri:['上面','左下','右下']}
// The same shape can play a different role inside another character.
const stepHints={
 日:['「日」本身就係字根'],竹:['睇「竹」頂頭嗰撇'],
 尸:['「屋」左上角就係「尸」'],田:['外框都可以用「田」'],廿:['草花頭都用「廿」'],
 白:[,'下面係「日」'],千:[,'下面係「十」'],禾:[,'下面係「木」'],太:['先取完整嘅「大」'],
 丁:['先取上面嘅「一」'],川:['左邊一豎用「中」','中間一豎都用「中」','右邊一豎再用「中」'],
 屋:['左上角係「尸」','「至」先取上橫「一」','中間取「戈」','下面係「土」'],
 茶:[,'中間係「人」','下面係「木」'],
 門:['門框先取「日」','門框再取「弓」'],工:['上橫取「一」',,'下橫再取「一」'],
 小:['中間個鉤用「弓」','兩邊嘅點合埋用「金」'],
 生:[,'先取完整嘅「手」','底下長橫係「一」'],王:['上面一橫取「一」','餘低嘅部分係「土」'],
 車:['上面取「十」','中間取「田」','下面再取「十」'],
 東:['先取穿過日嘅「木」','直畫穿過日就似「田」'],
 想:['「相」留頭碼「木」','跳過月，留尾碼「山」'],
 言:[,'口上面第一橫用「一」','第二橫再用「一」','最後係「口」'],
 港:[,'「共」先取頭碼「廿」','「共」再取尾碼「金」','「巳」只留尾碼「山」'],
 齊:[,'下面用「難」字鍵'],難:['難字先取「廿」']
}
function reason(c,step,root){
 const shape=cues[c]?.[step]??root
 const hint=stepHints[c]?.[step]
 if(hint)return hint
 if(shape!==root)return `${shapeLabels[shape]??'部件'}「${shape}」當「${root}」`
 const parts=splitParts(c)
 if(parts){
   const [type,a,b,,split]=parts
   const i=type==='tri'?step:Number(step>=split)
   const part=i?b:a
   if(type==='tri'||part===root)return `${positions[type][i]}係「${root}」`
   if(part==='言'&&step===1)return '「言」跳到尾碼「口」'
   const first=step===(i?split:0)
   return `「${part}」${first?'先':'再'}取「${root}」`
 }
 return c===root?`喺鍵盤搵「${root}」字根`:`${step?'跟住':'先'}取「${root}」`
}
export function note(s){
 const c=char(s), step=s.prefix.length, key=targetCode(s)[step]
 if(s.merged)return {label:'完成',text:`「${c}」打啱喇！`}
 if(readyToCommit(s))return {label:'出字',text:`撳 <kbd>空白</kbd> 打出「${c}」`}
 if(!guided(s)||!key)return {label:s.review?'重溫':'自己試',text:`試吓自己拆「${c}」！`}
 const why=reason(c,step,byKey(key)).replace(/「(.)」/g,'<mark>$1</mark>')
 return {label:`第 ${step+1} 碼`,text:`${why}，<span class="pressKey">撳 <kbd>${key}</kbd></span>`}
}
function worked(c,caption){
 const code=codes[c][0]
 const split=splitParts(c)?.[4]
 const omit={醋:'酉　M<del>C</del>W<del>M</del>　＋　昔 TA',想:'相　D<del>B</del>U　＋　心 P',計:'言　Y<del>MM</del>R　＋　十 J',語:'言　Y<del>MM</del>R　＋　吾 MMR',港:'氵 E　＋　共 TC　＋　巳 <del>R</del>U'}
 return `<div class="example"><div class="exampleTitle"><strong>${c}</strong><span>${caption||markTerms(instruction(c))}</span></div>
    ${omit[c]?`<div class="omit">${omit[c]}</div>`:''}
    <div class="exampleSteps">${[...code].map((k,i)=>`<div class="codeStep ${i===split?'split':''}">
      <span>${diagram(c,i)||cues[c]?.[i]||byKey(k)}</span><b>${byKey(k)} <kbd>${k}</kbd></b></div>`).join('')}</div></div>`
}
export function notebook(s){
 const l=lessons[s.id]
 const samples=[...new Set(char(s)+l.samples)]
 if(s.review)return `<div class="noteTools"><div class="lessonTitle">重練錯字</div>${glossaryButton}</div>
    <p>撳有底線嘅詞語睇解釋。先搵${markTerms('字根')}，再諗${markTerms('取碼')}次序。</p>${worked(char(s))}`
 return `<div class="noteTools"><div class="lessonTitle">第 ${s.id+1} 課　${l.title}</div>${glossaryButton}</div>
    <p class="termHint">撳有底線嘅詞語睇解釋同例字。</p><p>${markTerms(l.rule)}</p>
    ${worked(samples.shift())}<p>${markTerms(l.example)}</p>
    ${samples.map(sample=>worked(sample)).join('')}`
}
export function rootChart(key){
 const groups=['日月金木水火土','竹戈十大中一弓','人心手口','尸廿山女田卜']
 const [root,forms,example,why]=families.find(row=>byRoot(row[0])===key)??families[7]
 return `<div class="familyDetail"><div>${mapCue(forms,key)} <span>例字　<strong>${example}</strong> ${codes[example][0]}</span></div><p>${why}</p></div>
    <div class="noteTools"><p>撳字根睇例字。細字係部件嘅形狀，獨立成字時可能要拆多幾碼。</p>${glossaryButton}</div>
    ${groups.map((group,i)=>`<h3>${['哲理類','筆畫類','人身類','字形類'][i]}</h3><div class="families">${[...group].map(c=>{
      const k=byRoot(c),shape=families.find(f=>f[0]===c)[1]
      return `<button data-action="root-${k}" aria-pressed="${c===root}"><span>${c} <b>${k}</b></span><small>${shape}</small></button>`
    }).join('')}</div>`).join('')}
    <h3>特別鍵</h3><p>X 係「難」鍵，例字「齊」取 YX。部分鍵盤將 Z 標做「重」，用途視乎輸入法。獨立打「難」用 TOOG，「重」用 HJWG。</p>
    <p>遊戲以倉頡三代為主，部分字亦接受五代碼。</p>`
}

// Keep the actual page nodes, including a dictionary search and the exact
// position in a long lesson, until the student comes back.
export function bindGlossary(page,modal){
  const history=[]
  function back(){
    const prev=history.pop()
    if(!prev)return false
    page.replaceChildren(...prev.nodes)
    prev.trigger.focus({preventScroll:true})
    modal.scrollTop=prev.scroll
    return true
  }
  page.addEventListener('click',e=>{
    const trigger=e.target.closest('button')
    if(!trigger)return
    if(trigger.hasAttribute('data-back'))return back()
    const term=trigger.dataset.term
    if(!entries.has(term)&&!trigger.hasAttribute('data-glossary'))return
    const list=!!page.querySelector('.termGroup')
    const fromTerm=!!page.querySelector('.termDetail')
    // Opening the index from a definition replaces that definition. Keep the
    // originating note (including the exact link that opened it) as the parent.
    if(!fromTerm){
      const title=page.querySelector('#heading').textContent.trim()
      history.push({trigger,scroll:modal.scrollTop,nodes:[...page.childNodes],
        label:list?'詞彙表':title.replace('倉頡字根表','字根表')})
    }
    const prev=history.at(-1).label
    const toolbar=`<div class="heading termHeading"><h2 id="heading" tabindex="-1">${term||'倉頡詞彙表'}</h2>
      ${term?`<button data-back class="close" aria-label="返${prev}">${icon('close')}</button>`:`<button data-back class="dictionary">返${prev}</button>`}</div>`
    if(term){
      const [c,definition,example]=entries.get(term)
      page.innerHTML=toolbar+`<div class="termDetail"><p>${definition}</p>${worked(c,example)}
        <div class="actions"><button class="option primary" data-back>繼續睇${prev}</button>${list?'':glossaryButton}</div></div>`
    }else{
      page.innerHTML=toolbar+directory()
      page.querySelector('input').oninput=e=>filterTerms(page,e.target.value)
    }
    modal.scrollTop=0
    page.querySelector('#heading').focus({preventScroll:true})
  })
  return {back,reset(){history.length=0}}
}
