import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile, access } from 'node:fs/promises'
import { modules, path, score, completed, loadProgress, nextKey } from '../public/course.js'
import { homepage, catalog, lessonPage, progressPage, labPage, referencesPage, glossaryPage, header, footer } from '../public/pages.js'
import { glossary, sources } from '../public/resources.js'
import { predict } from '../public/lab.js'

test('every lesson has a unique address and a scorable check', () => {
  assert.equal(new Set(path).size,9)
  for(const m of modules) {
    assert.equal(m.lessons.length,3)
    for(const l of m.lessons) {
      assert.equal(new Set(l.options).size,3)
      assert.ok(l.options[l.answer] && l.hint && l.why)
    }
  }
})

test('stored progress ignores invalid entries and repeated awards', () => {
  for(const data of ['oops','{}','null','["unknown"]'])assert.equal(loadProgress(data).size,0)
  const done=loadProgress(JSON.stringify([path[0],path[0],path[1],path[2],'bad',null]))
  assert.equal(score(done),30)
  assert.equal(completed(modules[0],done),3)
  assert.equal(nextKey(done),path[3])
  const full=new Set(path)
  assert.equal(score(full),90)
  assert.equal(nextKey(full),undefined)
  assert.match(progressPage(full),/All modules complete/)
})

test('all module and lab destinations resolve, with one main heading per view', async ()=>{
  const done=new Set()
  const entries=new Map([
    ['#/',homepage(done)],['#/modules',catalog(done)],['#/progress',progressPage(done)],
    ['#/glossary',glossaryPage()],['#/references',referencesPage()],['#/lab',labPage()]
  ])
  for(const m of modules){
    entries.set('#/lab/'+m.tool,labPage(m.tool))
    m.lessons.forEach((_,i)=>entries.set('#/learn/'+m.id+'/'+(i+1),lessonPage(m,i,done)))
  }
  for(const [route,html] of entries){
    assert.equal((html.match(/<h1>/g)||[]).length,1,route)
    const page=header(route)+html+footer
    assert.doesNotMatch(page,/undefined|\[object Object\]/)
    for(const [,href] of page.matchAll(/(?:src|href)="([^"]+)"/g)){
      if(href.startsWith('#/')) assert.ok(entries.has(href),href)
      else if(!href.startsWith('https://'))await access(new URL('../public/'+href,import.meta.url))
    }
  }
  for(const [term,def,id] of glossary)assert.ok(term && def && modules.some(m=>m.id===id))
  for(const [,title,url,note] of sources)assert.ok(title && note && new URL(url).protocol==='https:')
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
