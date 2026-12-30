import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile, access } from 'node:fs/promises'
import { modules, path, lessonKey, score, completed, loadProgress, nextKey } from '../public/course.js'
import * as pages from '../public/pages.js'
import { glossary, sources } from '../public/resources.js'
import { renderLab, predict, labTokenCounts } from '../public/lab.js'
import { videos } from '../public/videos.js'
import { missions, readRecords, gameBadges, gameXP, readFleet, airframes } from '../public/fleet.js'
import {arcadePage, vehicleBay} from '../public/hangar.js'

const tools=['classifier','prompt','evidence','tokens']

test('15 distinct lessons each include an example and three scorable questions', () => {
  assert.equal(modules.length,3)
  assert.equal(path.length,15)
  assert.equal(new Set(path).size,15)
  const questions=new Set()
  for(const m of modules) {
    assert.equal(m.lessons.length,5)
    assert.ok(tools.includes(m.tool) && m.badge)
    m.lessons.forEach((lesson,i)=>{
      assert.equal(lessonKey(m,i),m.id+'/'+(i+1))
      assert.ok(lesson.name && lesson.intro && lesson.example)
      assert.ok(lesson.sections.length && lesson.sections.every(([title,text])=>title&&text))
      assert.equal(lesson.questions.length,3)
      for(const q of lesson.questions){
        assert.equal(q.options.length,3)
        assert.equal(new Set(q.options).size,3)
        assert.ok(q.question && q.options[q.answer] && q.hint && q.why)
        questions.add(q.question)
      }
    })
  }
  assert.equal(questions.size,45)
})

test('every lesson has a distinct video ID, publisher and viewing question',()=>{
  assert.deepEqual(Object.keys(videos).sort(),[...path].sort())
  assert.equal(new Set(Object.values(videos).map(v=>v.id)).size,15)
  for(const key of path){
    const {id,title,by,focus}=videos[key]
    assert.match(id,/^[A-Za-z0-9_-]{11}$/)
    assert.ok(title && by && focus,key)
  }
})

test('stored progress ignores invalid entries and repeated awards', () => {
  for(const data of ['oops','{}','null','["unknown"]'])assert.equal(loadProgress(data).size,0)
  const done=loadProgress(JSON.stringify([path[0],path[0],path[1],path[2],'bad',null]))
  assert.equal(score(done),30)
  assert.equal(completed(modules[0],done),3)
  assert.equal(nextKey(done),path[3])
  const full=new Set(path)
  assert.equal(score(full),150)
  assert.equal(nextKey(full),undefined)
  for(const m of modules)assert.equal(completed(m,full),5)
  // The original nine saved keys must still load after expanding the course.
  const prior=modules.flatMap(m=>[1,2,3].map(i=>m.id+'/'+i))
  const returning=loadProgress(JSON.stringify(prior))
  assert.equal(score(returning),90)
  assert.equal(nextKey(returning),'foundations/4')
  assert.deepEqual(loadProgress(JSON.stringify([...returning])),returning)
})

test('every portal destination resolves with one main heading and no broken local links', async ()=>{
  const done=new Set()
  const entries=new Map([
    ['#/',pages.homepage(done)],['#/modules',pages.catalog(done)],['#/progress',pages.progressPage(done)],
    ['#/references',pages.referencesPage()],['#/lab',pages.labPage()],
    ['#/game',pages.gamePage(readRecords(null))]
  ])
  for(const tool of tools)entries.set('#/lab/'+tool,pages.labPage(tool))
  for(const i of [1,2,3])entries.set('#/game/'+i,pages.gamePage(readRecords(null)))
  for(const m of modules){
    m.lessons.forEach((_,i)=>{
      const key=lessonKey(m,i)
      const html=pages.lessonPage(m,i,done)
      assert.ok(html.includes(videos[key].id),key+' must link to its video')
      entries.set('#/learn/'+key,html)
    })
  }
  assert.match(pages.progressPage(new Set(path)),/All modules complete/i)
  for(const [route,html] of entries){
    assert.equal((html.match(/<h1\b/g)||[]).length,1,route)
    const page=pages.header(route.split('/')[1]||'home')+html+pages.footer
    assert.doesNotMatch(page,/undefined|\[object Object\]/,route)
    for(const [,href] of page.matchAll(/\s(?:src|href)="([^"]+)"/g)){
      if(href.startsWith('#/')) assert.ok(entries.has(href),route+' links to '+href)
      else if(href.startsWith('#')) assert.ok(page.includes('id="'+href.slice(1)+'"'),href)
      else if(!href.startsWith('https://'))await access(new URL(href,new URL('../public/',import.meta.url)))
    }
  }
})

test('glossary categories and source citations are complete',()=>{
  assert.ok(glossary.length && sources.length)
  for(const [term,def,id] of glossary)assert.ok(term && def && modules.some(m=>m.id===id))
  for(const [,title,url,note] of sources)assert.ok(title && note && new URL(url).protocol==='https:')
})

test('all four lab routes select their own activity and expose the other tools',()=>{
  for(const tool of tools){
    const html=renderLab(tool)
    assert.ok(html.includes('data-activity="'+tool+'"'))
    assert.equal((html.match(/aria-current="page"/g)||[]).length,1)
    assert.ok(html.includes('href="#/lab/'+tool+'" aria-current="page"'))
    for(const destination of tools)assert.ok(html.includes('href="#/lab/'+destination+'"'))
  }
  assert.equal(renderLab(),renderLab('classifier'))
})

test('token predictions count context, repeats and removed samples without crossing sentence boundaries',()=>{
  const lines=['We track birds at dawn','We track clouds at noon','Teams track clouds in winter']
  const counts=(words,examples,depth)=>Object.fromEntries(labTokenCounts(words,examples,depth))
  assert.deepEqual(counts(['We','track'],lines,2),{birds:1,clouds:1})
  assert.deepEqual(counts(['We','track'],lines,1),{birds:1,clouds:2})
  assert.deepEqual(counts(['We','track'],lines.slice(1),2),{clouds:1})
  assert.deepEqual(counts(['track'],[],1),{})
  assert.deepEqual(counts(['at','dawn'],lines,2),{})
  assert.deepEqual(counts(['one'],['one two one three one two'],1),{two:2,three:1})
})

test('the launch menu has exactly two modes and every aircraft has a preview in both bays',()=>{
  const view=arcadePage(readRecords(null),readFleet(null))
  assert.doesNotMatch(view,/undefined|\[object Object\]/)
  assert.match(view,/Garage/)
  assert.match(view,/Shop/)
  assert.deepEqual([...view.matchAll(/data-mode="([^"]+)"/g)].map(m=>m[1]),['free','ranked'])
  assert.doesNotMatch(view,/untimed|sprint|cruise|boost/i)
  assert.equal(airframes.length,8)
  const fleet=readFleet(null)
  for(const shop of [true,false])for(const part of ['craft','upgrade']){
    const html=vehicleBay(fleet,shop,fleet,part)
    assert.deepEqual([...html.matchAll(/<canvas[^>]+data-model="([^"]+)"/g)].map(m=>m[1]),airframes.map(plane=>plane.id))
  }
})

test('all flight missions have distinct answer lanes, explanations and a valid review lesson',()=>{
  assert.equal(missions.length,3)
  assert.equal(new Set(missions.map(m=>m.badge)).size,3)
  const questions=new Set()
  for(const m of missions){
    assert.ok(path.includes(m.route),m.route)
    assert.ok(m.name && m.badge)
    assert.equal(m.rounds.length,36)
    for(const [question,choices,correct,why,lesson] of m.rounds){
      assert.ok(path.includes(m.route.split('/')[0]+'/'+lesson),question)
      assert.equal(choices.length,4)
      assert.equal(new Set(choices).size,4)
      assert.ok(question && choices[correct] && why)
      questions.add(question)
    }
  }
  assert.equal(questions.size,108)
})

test('mission records recover safely and award 20 XP once per cleared mission',()=>{
  const empty=missions.map(()=>({best:0,gates:0}))
  for(const raw of [null,'broken','{}','[]','[null]'])assert.deepEqual(readRecords(raw),empty)
  const bad=[{best:-1,gates:-1},{best:'20',gates:1.5},{best:1.5,gates:5}]
  assert.deepEqual(readRecords(JSON.stringify(bad)),empty)
  const records=readRecords('[{"best":200,"gates":2},{"best":300,"gates":3},{"best":400,"gates":4}]')
  assert.equal(gameBadges(records),2)
  assert.equal(gameXP(records),40)
  records[1].gates=4
  assert.equal(gameXP(records),40)
  records[0].gates=3
  assert.equal(gameXP(records),60)
  assert.equal(score(new Set(path))+gameXP(records),210)
  assert.deepEqual(readRecords(JSON.stringify(records)),records)
})

test('the classroom example changes predictions when more neighbors vote',()=>{
  assert.equal(predict(12,18,1).label,'Glider')
  assert.equal(predict(12,18,3).label,'Dart')
  for(let span=1;span<=30;span++)for(let length=1;length<=30;length++)for(const k of [1,3]){
    const {sorted,voters,label,votes}=predict(span,length,k)
    assert.equal(sorted.length,12)
    assert.ok(sorted.every((p,i)=>!i||sorted[i-1].distance<=p.distance))
    assert.deepEqual(voters,sorted.slice(0,k))
    assert.ok(votes>k/2)
    assert.equal(voters.filter(p=>p.label===label).length,votes)
  }
})

test('self-hosted assets and licenses ship together', async()=>{
  const file=path=>readFile(new URL('../public/assets/'+path,import.meta.url))
  assert.equal((await file('geist.woff2')).subarray(0,4).toString(),'wOF2')
  assert.match(String(await file('OFL.txt')),/Open Font License/i)
  assert.match(String(await file('PHOSPHOR.txt')),/MIT License/i)
})
