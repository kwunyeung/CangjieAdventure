import test from 'node:test'
import {bundle} from '../scripts/build.mjs'
import {existsSync,readdirSync,readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {lessons,cues,families} from '../public/academy.js'
import {entries,markTerms} from '../public/glossary.js'
import {talk,newSection,introduction} from '../public/mentor.js'
import {codes} from '../public/codes.js'
import {byRoot,byKey} from '../public/content.js'
import {start,keyResult,advance,targetCode,tick} from '../public/rules.js'
import {note,notebook,rootChart,diagram} from '../public/notebook.js'
import {boss,chapter,chapters,health,phase,retryBoss} from '../public/campaign.js'
import {indicators} from '../public/gate.js'
import {travel} from '../public/scroll.js'
import {hallState,goTo,stations,walk,hallCamera,drillWords} from '../public/hall.js'

test('illustrated lessons pair every cue and family with the right code',()=>{
  assert.equal(lessons.length,17)
  assert.equal(families.length,24)
  const lookup=new Map()
  for(const [root,forms,example] of families){
    const k=byRoot(root)
    assert(codes[example][0].includes(k))
    assert(rootChart(k).includes(example))
    for(const shape of forms.replaceAll(' ',''))lookup.set(shape,k)
  }
  for(const [c,parts] of Object.entries(cues)){
    const keys=[...parts].map(shape=>lookup.get(shape)??byRoot(shape))
    assert.equal(keys.join(''),codes[c][0],c)
  }
  for(const [i,l] of lessons.entries()){
    const s=start('learn',i)
    for(const c of l.items){
      const notes=notebook(s)
      assert(notes.replace(/<[^>]+>/g,'').includes(l.rule))
      assert.doesNotMatch(notes,/<span>\d+<\/span>/)
      assert.match(notes,/data-term=/)
      const svg=diagram(c,0)
      if(svg)assert.equal(svg.split('<path').length-1,targetCode(s).length,c)
      s.index++
    }
  }
})
test('Sunny explains the current root and keeps independent practice unprompted',()=>{
  for(const [id,l] of lessons.entries()){
    const s=start('learn',id)
    for(const c of l.items){
      if(s.index>=l.show)assert.doesNotMatch(note(s).text,/<kbd>|<mark>/)
      s.hint=true
      for(const key of targetCode(s)){
        const {text,label}=note(s)
        assert.equal(label,`第 ${s.prefix.length+1} 碼`)
        assert(text.includes(`<mark>${byKey(key)}</mark>`),c+' '+text)
        assert(text.includes(`<kbd>${key}</kbd>`),c+' '+text)
        assert.doesNotMatch(text,/undefined/)
        keyResult(s,key)
      }
      assert.match(note(s).text,/空白/)
      assert.equal(keyResult(s,' '),'hit')
      assert.match(note(s).text,/打啱/)
      advance(s)
    }
  }
  const s={...start('learn',4),text:'休',review:true}
  assert.doesNotMatch(note(s).text,/企人邊|<kbd>/)
  keyResult(s,'A')
  assert.match(note(s).text,/企人邊.*亻.*人.*<kbd>O/)
  keyResult(s,'O')
  assert.doesNotMatch(note(s).text,/木|<kbd>/)
  s.hint=true
  assert.match(note(s).text,/右邊.*木.*<kbd>D/)
  keyResult(s,'Backspace')
  assert.match(note(s).text,/企人邊/)
})
test('all three card typefaces and credits ship with the browser build',async()=>{
  const files=await bundle()
  for(const font of ['signboard','kai','ming']){
    const [type,data]=files['/'+font+'.woff2']
    assert.equal(type,'font/woff2')
    assert.equal(Buffer.from(data,'base64').toString('ascii',0,4),'wOF2')
  }
  const credits=Buffer.from(files['/font-license.txt'][1],'base64').toString()
  assert.match(credits,/Adventure Signboard/)
  assert.match(credits,/SIL OPEN FONT LICENSE/)
})
test('the game ships sound effects without narration or speech controls',async()=>{
  const files=await bundle()
  assert(!Object.keys(files).some(key=>key.startsWith('/voice/')))
  const game=Buffer.from(files['/game.js'][1],'base64').toString()
  assert.doesNotMatch(game,/speechSynthesis|SpeechSynthesisUtterance|聽講解|data-voice|\/voice\//)
  assert.match(game,/createOscillator/)
})
test('archived scripts and any local renders match the lessons and practice activities',()=>{
  const clips=['hello',...lessons.map((_,id)=>talk(start('learn',id)).clip)]
  const s=start('learn',5)
  s.index=s.text.indexOf('尸')
  clips.push(talk(s).clip)
  for(const drill of ['dummy','spar',undefined]){
    clips.push(talk({...s,review:true,drill}).clip)
  }
  const scripts=JSON.parse(readFileSync('scripts/voice/lines.json','utf8'))
  assert.deepEqual(clips.sort(),Object.keys(scripts).sort())
  if(existsSync('public/voice')){
    assert.deepEqual(clips.map(k=>k+'.m4a').sort(),readdirSync('public/voice').filter(n=>n.endsWith('.m4a')).sort())
  }
})
test('Sunny introduces every lesson, plus the transition from frames to other roots',()=>{
  for(const id of lessons.keys()){
    const s=start('learn',id)
    const {goal,tip,sample}=talk(s)
    assert(goal&&tip&&codes[sample])
    assert(introduction(s).includes(goal))
  }
  const s=start('learn',5)
  assert(s.text.startsWith('苗回'))
  assert.match(talk(s).tip,/艹.*廿 T.*田.*W/)
  s.index=s.text.indexOf('尸')
  assert(newSection(s))
  assert.equal(talk(s).sample,'屋')
  assert.match(talk(s).tip,/尸 S/)
  s.review=true
  assert(!newSection(s))
  assert.match(talk(s).goal,/重練/)
})

test('terms are matched as whole phrases and every entry has a usable example',()=>{
  for(const [term,[example,plain,caption]] of entries){
    assert(codes[example]?.length&&plain&&caption,term)
    const linked=markTerms('「'+term+'」')
    assert(linked.includes('data-term="'+term+'"'),term)
    assert.equal(linked.match(/<button/g).length,1)
  }
  assert.equal(markTerms('完整嘅字'),'完整嘅字')
  assert.match(markTerms('草字頭'),/data-term="草花頭"/)
  assert.equal(markTerms('輔助字形同包含省略').match(/<button/g).length,2)
})

test('walking, camera projection, station arrival and drill keyboards',()=>{
  const hall=hallState()
  for(const station of stations){
    goTo(hall,station)
    const events=[]
    for(let n=0;n<120;n++){
      const action=walk(hall,1/60,false)
      if(action)events.push(action)
      const {x,width,offset}=hallCamera({hall},390,450)
      assert(x>0&&x<390)
      assert(Math.abs((x+offset)/width-hall.x)<.001)
    }
    assert.deepEqual(events,[station.action])
    assert.equal(hall.near,station)
  }
  for(const kind of ['dummy','spar']){
    const word=drillWords(kind)
    assert.equal(new Set(word).size,kind==='dummy'?10:8)
    for(const c of word)assert(codes[c]?.length,c)
  }
})
test('scenery scrolls across encounters, freezes at the gate and all three rounds are needed',()=>{
  for(const id of chapters.keys()){
    const s=start('story',id)
    let lights=0
    while(!s.over){
      const locked=boss(s)
      const x=s.distance||0
      travel(s,.1)
      if(locked){
        assert.equal(s.distance,x)
        assert.equal(phase(s),lights)
      }else assert(s.distance>x)
      const previous=locked&&health(s)[0]
      for(const key of targetCode(s))keyResult(s,key)
      if(locked)assert.equal(health(s)[0],previous)
      assert.equal(keyResult(s,' '),'hit')
      if(locked){
        assert.equal(health(s)[0],previous-1)
        if(s.index===s.text.length-1)lights++
        assert.equal(indicators(s).split('class="lit"').length-1,lights)
        assert.equal(indicators(s).includes('開閘！'),lights===3)
      }
      advance(s)
    }
    assert.equal(lights,3)
    assert(s.won)
  }
})
test('a lost fight can restart at the first round with fresh lives',()=>{
  for(const id of chapters.keys()){
    const loss=start('story',id)
    retryBoss(loss)
    for(let i=0;i<3;i++)assert(tick(loss,100))
    assert(loss.over&&!loss.won)
    const s=start('story',id)
    retryBoss(s)
    assert.equal(s.lives,3)
    assert.equal(s.text,chapter(s).phases[0][0])
    assert.equal(health(s)[0],health(s)[1])
  }
})
