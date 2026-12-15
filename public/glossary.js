import {icon} from './icons.js'

// Use a single vocabulary for the highlighted phrases and the reference list.
// Each entry pairs a concept with a character the player can actually inspect.
const groups={
  '由字形到鍵盤':[
    ['倉頡','明','一種睇字嘅形狀嚟打字嘅方法。即使唔識讀，都可以按字形試吓拆。','睇到「明」左邊有日、右邊有月，就順住打 A、B，再撳空白鍵出字。'],
    ['字形','白','字寫出嚟嘅樣，包括筆畫點樣排、邊部分喺上面或者左邊。','「白」同「日」差一撇。多咗呢一撇，開頭就要加竹 H。'],
    ['筆畫','太','由落筆到提筆畫出嚟嘅一筆，例如橫、豎、撇、點。','「太」最下面嗰點係一筆，用戈 I。上面個大已經係一個字根，唔使逐筆打。'],
    ['字根','明','倉頡用嚟砌字嘅基本形狀。每個常用字根都有自己嘅英文字母掣，一粒掣仲可以代表幾種相似嘅形。','「日」同「月」係兩個字根。鍵盤上日配 A、月配 B，合埋就打到「明」。'],
    ['輔助字形','白','一個字根除咗本身個樣，仲可以代表其他形狀。呢啲形狀就叫輔助字形，都用返同一粒掣。','「白」頂頭嗰撇丿係竹嘅輔助字形。先撳竹 H，再撳日 A。'],
    ['倉頡碼','林','打出一個字要依次輸入嘅英文字母。每撳一個字母就係一碼。','「林」有兩個木，木對應 D，所以要打 DD，兩碼都要撳。'],
    ['拆字','休','望清楚個字，按位置分開幾部分，再睇每部分可以用咩字根表示。','「休」分開左邊亻同右邊木。亻認做人，木就用返木。'],
    ['取碼','早','拆開個字之後，決定揀邊幾個字根，同埋按咩次序輸入。','「早」上日下十，由上到下取日 A、十 J。']
  ],
  '常見部件':[
    ['部件','相','組成一個字嘅其中一部分。一個部件可以要用多過一個字根先打得出。','「相」由木同目組成。木一碼 D 就得，目要月 B 同山 U。'],
    ['偏旁','拍','組成合體字嘅部分，例如提手旁、三點水。放入字裏面，個樣有時會收窄。','「拍」左邊係提手旁扌，形狀變窄咗，仍然用手 Q。'],
    ['外框','回','喺外面包住其他部件嘅形狀。通常先取外框，再取入面嘅部分。','「回」嘅大框囗用田 W，入面個細口用口 R。'],
    ['草花頭','苗','寫喺字頂嘅艹，亦叫草字頭。見到呢個形，搵廿 T。','「苗」上面係艹，下面係田。先廿 T，後田 W。'],
    ['寶蓋頭','安','字頂好似屋頂嘅宀。喺呢類字入面用十 J。','「安」上面係宀，下面係女，順住打 J、V。'],
    ['三點水','沐','水做左邊偏旁時，常寫成氵，三點合埋用水 E。','「沐」右邊係木。先水 E，再木 D。'],
    ['企人邊','休','人喺字嘅左邊變成亻，仍然取人 O。','「休」左邊一撇一豎合埋當人，右邊係木。'],
    ['提手旁','扣','手做左邊偏旁時寫成扌，最尾一筆向右挑。用手 Q。','「扣」先取左邊手 Q，跟住取口 R。'],
    ['豎心旁','怕','心喺字左邊寫成忄，用心 P。留意中間有一豎。','「怕」左邊用心 P，右邊白取竹 H 同日 A。']
  ],
  '拆字同取碼規則':[
    ['分體字','想','按字形可以分開字首同字身嘅字。字首最多兩碼，字身最多三碼。','「想」上面係相，做字首先留 D、U，下面嘅心取 P。'],
    ['連體字','車','筆畫連住或者交疊，唔容易分成字首同字身嘅字。一般最多取四碼，超過先留頭三碼同尾碼。','「車」中間有一豎貫穿成個字，取十、田、十。'],
    ['字首','計','分體字最先拆出嚟嗰部分，可以喺左邊、上面或者外面。通常最多取兩碼。','「計」左邊嘅言係字首。言本身有四碼 YMMR，喺呢度留頭尾 YR。'],
    ['字身','港','分體字除咗字首之外，餘低嗰部分叫字身，最多取三碼。','「港」左邊氵係字首，右邊巷係字身。先取共 TC，再取巳嘅尾碼 U。'],
    ['首碼','千','取碼時最先打嗰一碼。','「千」頂頭一撇用竹 H，所以首碼係 H。'],
    ['尾碼','白','一個字或者一個部件最後取嗰一碼。','「白」先取竹，再取日，所以尾碼係日 A。'],
    ['精簡','主','有幾個合理拆法，就先揀用碼少嗰個。','「主」上面一點一橫可以合埋用卜 Y，加土 G 就夠。'],
    ['完整','生','用碼數一樣時，先取嗰碼盡量包含多啲筆畫。','「生」取咗第一撇之後，第二碼用手 Q，將較多筆畫收埋一齊，最後加一 M。'],
    ['省略','想','某部分嘅碼太多，就按佢喺字入面嘅位置，保留指定嘅碼。','「相」單獨打係 DBU。做「想」嘅字首只留 D 同 U，中間嘅 B 省去。'],
    ['包含省略','醋','字首或者字身要省碼，尾部又有三面或四面包圍住其他形狀，就要留意用外框做尾碼。','「酉」獨立打係 MCWM。做「醋」嘅字首時，留一 M 同外框田 W，框入面嘅一唔取。'],
    ['難字鍵','齊','X 掣叫「難」。指定難拆嘅字形先用呢粒掣，唔係一唔識就撳 X。','「齊」上面取卜 Y，下面用難 X。打「難」呢個字本身就要 TOOG。']
  ]
}
export const entries=new Map(Object.values(groups).flat().map(([term,...data])=>[term,data]))
const names=[...entries.keys()].sort((a,b)=>b.length-a.length)
const alias={'草字頭':'草花頭','草頭':'草花頭','第一碼':'首碼','最尾一碼':'尾碼','最後一碼':'尾碼'}
const pattern=new RegExp([...names,...Object.keys(alias)].sort((a,b)=>b.length-a.length).join('|'),'g')

// This operates only on the authored plain text, never on generated HTML.
export function markTerms(text){
  const used=new Set()
  return text.replace(pattern,(label,offset)=>{
    const term=alias[label]||label
    if(used.has(term)||used.size===4)return label
    if(term==='完整'&&text[offset-1]!=='「')return label
    if(term==='字形'&&text[offset+2]==='類')return label
    used.add(term)
    return `<button class="term" data-term="${term}">${label}</button>`
  })
}
export const glossaryButton=`<button data-glossary class="dictionary">${icon('read')} 詞彙表</button>`

export function directory(){
  return `<label class="searchTerms">搵詞語<input type="search" autocomplete="off" placeholder="例如字根、艹、白" aria-label="搜尋詞彙"></label>
    <p class="noTerms" hidden>搵唔到，試吓另一個字或者部件。</p>
    ${Object.entries(groups).map(([title,rows])=>`<section class="termGroup"><h3>${title}</h3><div>${rows.map(([name])=>`<button data-term="${name}">${name}</button>`).join('')}</div></section>`).join('')}`
}

export function filterTerms(panel,query){
  const q=query.trim().toLowerCase()
  for(const btn of panel.querySelectorAll('[data-term]')){
    const term=btn.dataset.term
    const keywords=Object.keys(alias).filter(k=>alias[k]===term)
    btn.hidden=![term,...keywords,...entries.get(term)].join(' ').toLowerCase().includes(q)
  }
  for(const section of panel.querySelectorAll('.termGroup'))section.hidden=!section.querySelector('button:not([hidden])')
  panel.querySelector('.noTerms').hidden=!!panel.querySelector('.termGroup:not([hidden])')
}
