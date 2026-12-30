import test from 'node:test'
import assert from 'node:assert/strict'
import {readFleet,readRecords,purchase,equip,missions,airframes,gameXP} from '../public/fleet.js'
import {startRound,newRun,applyPower,takeItem,scoreGate,bankRun,gateSeconds,rules,advanceSpeed} from '../public/run.js'
import {path} from '../public/course.js'
import {lessonPage,header} from '../public/pages.js'
import {modules} from '../public/course.js'

test('Free Play flies through two complete mixed decks, with new questions until each deck runs out',()=>{
  const s=newRun(readFleet(null),'free',()=>.36)
  const records=readRecords(null)
  const deckSize=missions.reduce((n,m)=>n+m.rounds.length,0)
  const review=new Set()
  for(let deck=0;deck<2;deck++){
    const seen=new Set(),topics=new Set()
    for(let i=0;i<deckSize;i++){
      const previous=s.question
      startRound(s)
      assert.notEqual(s.question,previous)
      seen.add(s.question)
      topics.add(s.index)
      if(i%3===2){
        assert.equal(topics.size,3)
        topics.clear()
      }
      assert.equal(new Set(s.options).size,s.lanes)
      assert.ok(path.includes(s.lesson))
      assert.ok(s.options[s.correct])
      assert.equal(s.items[0].type,'box')
      assert.equal(s.items.length,s.answers<6?3:s.answers<15?4:5)
      assert.ok(s.items.every((item,i)=>!i||item.lane!==s.items[i-1].lane))
      s.lane=i%2?s.correct:(s.correct+1)%s.lanes
      if(s.lane!==s.correct)review.add(s.question)
      const result=scoreGate(s,records)
      assert.equal(result.over,false)
      assert.equal(s.lives,null)
    }
    assert.equal(seen.size,deckSize)
  }
  assert.equal(s.answers,216)
  assert.equal(s.hits,108)
  assert.deepEqual(s.missed.map(m=>m.question),[...review])
})

test('flight pace rises to under four seconds by gate 20 and Time shift temporarily slows it',()=>{
  const s=newRun(readFleet(null)),records=readRecords(null)
  assert.ok(gateSeconds(s)>8 && gateSeconds(s)<9)
  for(let i=1;i<=100;i++){
    startRound(s)
    const before=s.speed
    for(let frame=0;frame<540 && s.distance<1;frame++)advanceSpeed(s,1/60)
    assert.ok(s.speed>before && s.speed<=rules.maxSpeed)
    assert.equal(s.travel,i)
    if(i===20)assert.ok(gateSeconds(s)<4)
    s.lane=s.correct
    scoreGate(s,records)
  }
  assert.ok(gateSeconds(s)>3.25)
  startRound(s)
  const fast=s.kmh
  applyPower(s,'slow')
  advanceSpeed(s,1)
  assert.ok(Math.abs(s.kmh/fast-.7)<.01)
  scoreGate(s,records)
  startRound(s)
  advanceSpeed(s,1)
  assert.ok(s.kmh>=fast*.99)
})

test('the fourth lane opens at the next gate after the threshold and stays open',()=>{
  const s=newRun(readFleet(null)),records=readRecords(null)
  s.score=rules.fourthLane-1
  startRound(s)
  takeItem(s,{type:'crystal',lane:s.lane})
  assert.equal(s.options.length,3)
  s.lane=(s.correct+1)%3
  scoreGate(s,records)
  startRound(s)
  assert.equal(s.options.length,4)
  takeItem(s,{type:'hazard',lane:s.lane})
  assert.ok(s.score<rules.fourthLane)
  s.lane=(s.correct+1)%4
  scoreGate(s,records)
  startRound(s)
  assert.equal(s.options.length,4)
})

test('only the third wrong answer ends Ranked, even across a long run or with a shield',()=>{
  const s=newRun(readFleet(null),'ranked'),records=readRecords(null)
  assert.equal(s.lives,3)
  for(let i=1;i<=84;i++){
    startRound(s)
    const miss=i%28===0
    applyPower(s,'shield')
    s.lane=miss?(s.correct+1)%s.lanes:s.correct
    const result=scoreGate(s,records)
    assert.equal(result.over,i===84)
    assert.equal(s.lives,3-Math.floor(i/28))
    assert.equal(scoreGate(s,records),undefined)
  }
  assert.equal(s.hits,81)
  assert.equal(s.missed.length,3)
})

test('specific purchases check cost and ownership, survive reload and cannot be charged twice',()=>{
  const f=readFleet('no data')
  assert.equal(purchase(f,'craft','nova'),false)
  f.credits=400
  assert.equal(purchase(f,'upgrade','nova'),false)
  assert.equal(equip(f,'craft','nova'),false)
  assert.equal(purchase(f,'craft','nova'),true)
  assert.equal(purchase(f,'craft','nova'),false)
  assert.equal(purchase(f,'upgrade','nova'),true)
  assert.equal(purchase(f,'skin','aurora'),true)
  assert.equal(purchase(f,'trail','rose'),true)
  assert.equal(f.credits,130)
  assert.equal(equip(f,'craft','nova'),true)
  assert.equal(equip(f,'skin','aurora'),true)
  assert.equal(equip(f,'trail','rose'),true)
  assert.deepEqual(readFleet(JSON.stringify(f)),f)
  const bad=readFleet('{"craft":"unknown","credits":-1,"owned":{"upgrade":["nova"]}}')
  assert.deepEqual(bad,readFleet(null))
})

test('every aircraft upgrade activates on the first and fourth gates, then expires',()=>{
  for(const craft of airframes){
    const f=readFleet(null)
    f.credits=500
    purchase(f,'craft',craft.id)
    equip(f,'craft',craft.id)
    purchase(f,'upgrade',craft.id)
    const s=newRun(f)
    const records=readRecords(null)
    for(let i=1;i<=4;i++){
      startRound(s)
      assert.equal(!!s.powers[craft.power],i===1||i===4)
      if(s.powers.assist)assert.ok(s.disabled>=0&&s.disabled!==s.correct)
      s.lane=s.correct
      const result=scoreGate(s,records)
      if(i===1)assert.equal(result.points,craft.power==='double'?200:100)
      assert.deepEqual(s.powers,{})
    }
  }
})

test('a pickup works once, shield absorbs a single hazard and magnet pulls a crystal',()=>{
  const s=newRun(readFleet(null),'free',()=>0)
  startRound(s)
  s.lane=s.items[0].lane
  takeItem(s,s.items[0])
  takeItem(s,s.items[0])
  assert.equal(s.boxes,1)
  assert.equal(s.powers.shield,1)
  applyPower(s,'magnet')
  s.lane=1
  takeItem(s,s.items.find(item=>item.type==='crystal'))
  assert.equal(s.score,20)
  assert.equal(s.credits,2)
  s.lane=s.items.find(item=>item.type==='hazard').lane
  takeItem(s,s.items.find(item=>item.type==='hazard'))
  assert.equal(s.score,20)
  assert.equal(s.shields,1)
  takeItem(s,{type:'hazard',lane:s.lane,done:false})
  assert.equal(s.score,0)
  s.lane=(s.correct+1)%s.lanes
  const last=scoreGate(s,readRecords(null))
  assert.equal(last.right,false)
  assert.equal(s.missed[0].why,s.why)
})

test('checkpoints save incremental credits, personal bests, stats and one XP award per mission',()=>{
  const records=readRecords(null),fleet=readFleet(null)
  const s=newRun(fleet)
  s.started=true
  for(let i=0;i<12;i++){
    startRound(s)
    s.lane=s.correct
    const last=scoreGate(s,records)
    assert.equal(last.fresh,i>=9)
    bankRun(fleet,s)
    bankRun(fleet,s)
  }
  assert.equal(gameXP(records),60)
  assert.equal(fleet.games,1)
  for(const topic of fleet.performance)assert.deepEqual(topic,{answered:4,correct:4})
  assert.equal(fleet.perfect,3)
  assert.equal(s.score,1650)
  assert.equal(fleet.credits,178)
  assert.equal(fleet.credits,fleet.earned)
  assert.equal(readFleet(JSON.stringify(fleet)).best,1650)
  assert.equal(readRecords(JSON.stringify(records)).reduce((total,record)=>total+record.best,0),1650)
})

test('a partial topic checkpoint persists across flights and awards each badge only once',()=>{
  let fleet=readFleet(null)
  fleet.camera='cockpit'
  const records=readRecords(null)
  for(let flight=0;flight<4;flight++){
    const s=newRun(fleet)
    assert.equal(s.camera,'cockpit')
    assert.equal(s.pov,1)
    s.started=true
    for(let gate=0;gate<6;gate++){
      startRound(s)
      s.lane=s.correct
      scoreGate(s,records)
    }
    bankRun(fleet,s)
    fleet=readFleet(JSON.stringify(fleet))
    for(const sector of fleet.sectors)assert.equal(sector.length,flight%2?0:2)
    assert.equal(s.won.length,flight===1?3:0)
  }
  assert.equal(fleet.games,4)
  assert.equal(gameXP(records),60)
})

test('the glossary is contextual and all lessons have embedded players without autoplay',()=>{
  assert.doesNotMatch(header('home'),/#\/glossary/)
  for(const m of modules)for(let i=0;i<m.lessons.length;i++){
    const html=lessonPage(m,i,new Set())
    assert.match(html,/<iframe[^>]+youtube-nocookie\.com\/embed\//)
    assert.doesNotMatch(html,/Load video|autoplay=1/i)
    assert.match(html,/data-term=/)
  }
})
