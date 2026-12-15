import {cafe,tram,ferry} from './content.js'

// The last word in each fight restores a character from the waterfront sign.
export const chapters=[
  {
    title:'茶記失字案',scene:'cafe',view:'side',place:'北角 · 茶餐廳',seal:'香',
    speaker:'花卷',intro:'阿朗，你睇！張落單紙啲字俾墨仔食晒！頭先有隻紅獅叼住「香」字走入廚房，快啲追！',
    mission:'補返落單紙，追入廚房。頭六題可以慢慢打。',
    mob:'墨仔',boss:'爐火獅',color:'#ff673e',orders:cafe,
    phases:[['火','熄咗爐邊嘅火！'],['奶茶','沖返杯奶茶！'],['香','攞返第一個字！']],
    outro:'奶茶香一飄出嚟，爐火獅就打咗個乞嗤，噴出一張電車飛。背面寫住「北角往中環」。'
  },
  {
    title:'叮叮追逐戰',scene:'tram',view:'run',place:'北角至中環 · 電車路',seal:'港',
    speaker:'叮叮司機',intro:'頭先隻綠獅跳上車頂，連啲站名都捲走埋！阿朗，幫我逐個站搵返條路。',
    mission:'打啱站名追住電車。揀向前跑，阿朗就會自動轉線。',
    mob:'飛墨仔',boss:'電軌獅',color:'#1bd4ab',orders:tram,
    phases:[['開門','解開車門！'],['中環','搶返尾站個牌！'],['港','截住電軌獅！']],
    outro:'車門打開，電軌獅甩低個「港」字。花卷發現一串濕腳印，一直去到中環碼頭。'
  },
  {
    title:'小輪風暴',scene:'ferry',view:'side',place:'中環碼頭 · 天星小輪',seal:'之',
    speaker:'花卷',intro:'大風吹到聽唔清楚呀！我留喺岸邊睇住隻藍獅，你上船搵佢，記住打字覆我！',
    mission:'沿甲板向前衝。打字報平安，再搶返被浪捲走嘅字。',
    mob:'浪墨仔',boss:'浪花獅',color:'#53aeff',orders:ferry,
    phases:[['小心','提花卷小心大浪！'],['碼頭見','約定落船地點！'],['之','收返第三個字！']],
    outro:'大浪一退，「之」字浮返上水面。海中心有一盞燈仲閃緊。墨獅王匿咗喺嗰度！'
  },
  {
    title:'維港決戰',scene:'night',view:'run',place:'維多利亞港 · 霓虹橋',seal:'光',
    speaker:'墨獅王',intro:'你哋仲差一個字！我守住呢條光橋，睇吓你可唔可以喺熄燈之前追到我！',
    mission:'衝過光橋，逐字打穿三層墨甲，重新點亮維港。',
    mob:'暗夜墨仔',boss:'墨獅王',color:'#eb69ff',
    orders:[['明','點着第一盞燈'],['月光','照亮海面'],['星光','跟住光點跑'],['加油','花卷幫你打氣']],
    phases:[['香港','打穿第一層墨甲！'],['維港夜景','衝破第二層！'],['香港之光','一齊點着招牌！']],
    outro:'「香港之光」四個字重新亮起。墨獅王縮返做一滴墨，喺落單紙寫低「唔該，奶茶一杯！」花卷笑住請佢返茶記。'
  }
]
export const endless={title:'維港夜戰',scene:'night',view:'side',boss:'墨獅王',mob:'墨仔',color:'#eb69ff'}
export const stages=chapters.map(c=>[...c.orders,...c.phases])
export function chapter(s){return s.night?endless:chapters[s.id]}
export function boss(s){
  return s.mode==='story'&&(s.night?s.wave.boss:s.task>=chapter(s).orders.length)
}
export function phase(s){return s.night?0:s.task-chapter(s).orders.length}
export function health(s){
  const lines=s.night?[[s.wave.word]]:chapter(s).phases
  const sum=entries=>entries.reduce((n,[text])=>n+text.length,0)
  return [Math.max(0,sum(lines.slice(phase(s)))-s.index-Number(s.merged)),sum(lines)]
}
export function deadline(s){
  if(s.mode!=='story')return 0
  if(s.night)return s.wave.limit
  if(s.id===0&&!boss(s))return 0
  const base=boss(s)?22-2*phase(s):30
  return base-2*s.id+s.text.length*3
}
export function pressure(s){
  const limit=deadline(s)
  return limit?Math.min(1,s.elapsed/limit):0
}
export function retryBoss(s){
  s.task=chapter(s).orders.length
  s.text=stages[s.id][s.task][0]
}
