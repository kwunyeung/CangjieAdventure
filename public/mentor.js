import {byKey} from './content.js'
import {codes} from './codes.js'
import {cues} from './academy.js'
import {sunny} from './sunny.js'
import {diagram} from './notebook.js'
import {char} from './rules.js'

// A demonstration is separate from the exercise. Keep the student's own
// character, partial code and progress untouched while the teacher is on stage.
const talks=[
  ['明','今日我哋用日同月砌個「明」字。','日喺左邊，月喺右邊。先搵日嘅 A 掣，再搵月嘅 B 掣。'],
  ['白','今堂學認一撇。睇吓「白」字頂。','呢一撇同「竹」頂嗰撇一樣，用竹 H。下面個日就用 A。'],
  ['朋','今堂記住日、月、金、木、水、火、土。','由 A 排到 G，一個字根一粒掣。「朋」有兩個月，撳兩次 B。'],
  ['太','由竹 H 到弓 N，呢組字根幫你認筆畫。','先認竹字頭嘅撇。再睇「太」，大字下面嗰點就用戈 I。'],
  ['休','今堂搵出變窄咗嘅人、心同手。','「人」企喺「休」左邊變成亻，仍然用人 O。右邊係木 D。'],
  ['苗','今堂學草花頭同外框。','「苗」上面嘅艹用廿 T，下面嘅田用 W。陣間打「回」，外框都用 W。'],
  ['沐','今堂換一換左邊，睇吓個字點變。','「沐」左邊係三點水，取水 E。換成企人邊就變「休」，右邊都係木 D。'],
  ['明','今堂學分字首同字身。由左邊開始。','「明」左邊嘅日係字首，右邊嘅月係字身。先打字首，再打字身。'],
  ['早','今堂試吓由上打到落去。','「早」上面係日，下面係十。下面仲分左右嘅話，就先左後右。'],
  ['回','今堂分清楚大框同細口。','「回」外面嘅大框用田 W，入面嘅細口用口 R。先練田同口，再砌埋佢哋。'],
  ['工','今堂比較「工」自己做一個字，同做偏旁有咩分別。','單獨打「工」要一、中、一。去到「江」字右邊，成個工只用一 M。'],
  ['主','同一個字有幾種拆法，點樣揀？','先揀用碼少嗰個。「主」上面一點一橫合埋用卜 Y，下面取土 G。'],
  ['車','今堂拆筆畫連埋一齊嘅字。','「車」由上而下取十、田、十。連體字超過四碼，就留頭三碼同最後一碼。'],
  ['想','今堂試吓將「相」變成「想」。','「相」單獨打係 DBU。做「想」嘅字首只留頭尾 D、U，再加下面嘅心 P。'],
  ['港','今堂學點樣將字身縮到最多三碼。','「港」左邊用水 E。右邊先取「共」嘅 TC，淨返一格，「巳」就留尾碼 U。'],
  ['齊','今堂分清楚特別鍵同完整嘅字。','「齊」下面係指定嘅難字形，用 X。輪到打「難」字本身，就要打足 TOOG。'],
  ['明','到你自己拆字喇！今堂會收起提示。','好似「明」咁，先搵出兩部分，再決定先後次序。唔記得就撳字根提示。']
]
const shapes=['屋','廿同田都係字形類。仲有四個同伴，先認「尸」。','睇「屋」左上角，好似一頂帽。呢個形就係尸 S。跟住再認山 U、女 V 同卜 Y。']
const practice={
  dummy:['林','木人樁練連擊，打啱一個字就出一拳。','十個字都冇限時。試吓連續打啱，打錯就由頭數連擊。'],
  spar:['香','醒獅陣練拆長啲嘅字。','今次抽八個香港闖關會見到嘅字。慢慢拆，每打啱一個字就可以出招。'],
  review:['','一齊重練之前打錯過嘅字。','先試吓自己拆。今次冇撳錯就過關，仲未記熟嘅字會留低再練。']
}
function moreShapes(s){
  return s.mode==='learn'&&!s.review&&s.id===5&&s.index>=s.text.indexOf('尸')
}
export function newSection(s){
  return moreShapes(s)&&char(s)==='尸'
}
export function talk(s){
  const exercise=s.drill||(s.review?'review':null)
  const clip=exercise||(moreShapes(s)?'shapes':'lesson-'+(s.id+1))
  const [sample,goal,tip]=exercise?practice[exercise]:clip==='shapes'?shapes:talks[s.id]
  return {sample:sample||char(s),goal,tip,clip}
}
function example(c){
  const sequence=[...codes[c][0]].map((k,i)=>{
    const shape=cues[c]?.[i]||byKey(k)
    return `<div class="demoStep"><strong>${shape}</strong><span>${byKey(k)} <kbd>${k}</kbd></span></div>`
  }).join('<i>＋</i>')
  return `<div class="demoWord">${diagram(c,0)||c}</div><i>＝</i>${sequence}`
}
export function introduction(s){
  const {sample,goal,tip}=talk(s)
  const replay=s.replaying
  const label=replay?'繼續練習':newSection(s)?'試吓打「尸」':'開始練習'
  return `<div class="mentorFigure">${sunny()}<b>小晴</b></div>
    <div class="mentorBoard">
      <div class="mentorLines"><strong>${goal}</strong><p>${tip}</p></div>
      <div class="demo" aria-label="${sample}，倉頡碼 ${codes[sample][0]}">${example(sample)}</div>
      <button id="begin">${label}<small>Enter</small></button>
    </div>`
}
