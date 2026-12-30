import test from 'node:test'
import assert from 'node:assert/strict'
import {readFleet,readRecords,purchase,equip,missions,airframes,gameXP} from '../public/fleet.js'
import {startRound,newRun,applyPower,takeItem,scoreGate,bankRun,gateSeconds,rules,targetSpeed} from '../public/run.js'
import {path} from '../public/course.js'
import {lessonPage,header} from '../public/pages.js'
import {modules} from '../public/course.js'

test('the fourth lane opens between questions and the speed has a reading floor',()=>{
  for(let index=0;index<3;index++){
    const s=newRun(readFleet(null),index,'sprint')
    const seen=new Set()
    for(let i=0;i<missions[index].rounds.length;i++){
      s.score=i?rules.fourthLane:rules.fourthLane-1
      startRound(s)
      seen.add(s.question)
      assert.equal(s.options.length,i?4:3)
      assert.equal(new Set(s.options).size,s.lanes)
      assert.ok(path.includes(s.lesson))
      assert.ok(s.options[s.correct])
      assert.equal(s.items[0].type,'box')
    }
    assert.equal(seen.size,9)
    s.answers=90
    s.speed=targetSpeed(s)
    assert.equal(s.speed,rules.maxSpeed)
    assert.ok(gateSeconds(s)>=rules.minSeconds)
    applyPower(s,'slow')
    assert.ok(gateSeconds(s)>rules.minSeconds)
  }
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
    const s=newRun(f,0,'step')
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
  const s=newRun(readFleet(null),1,'step',()=>0)
  startRound(s)
  s.lane=s.items[0].lane
  takeItem(s,s.items[0])
  takeItem(s,s.items[0])
  assert.equal(s.boxes,1)
  assert.equal(s.powers.shield,1)
  applyPower(s,'magnet')
  s.lane=1
  takeItem(s,s.items[1])
  assert.equal(s.score,20)
  assert.equal(s.credits,2)
  s.lane=0
  takeItem(s,s.items[2])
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
  const s=newRun(fleet,0,'step')
  s.started=true
  for(let i=0;i<12;i++){
    startRound(s)
    s.lane=s.correct
    const last=scoreGate(s,records)
    assert.equal(last.fresh,i===3)
    bankRun(fleet,s)
    bankRun(fleet,s)
  }
  assert.equal(gameXP(records),20)
  assert.equal(fleet.games,1)
  assert.equal(fleet.performance[0].answered,12)
  assert.equal(fleet.perfect,3)
  assert.equal(s.score,1650)
  assert.equal(fleet.credits,178)
  assert.equal(fleet.credits,fleet.earned)
  assert.equal(readRecords(JSON.stringify(records))[0].best,1650)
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
