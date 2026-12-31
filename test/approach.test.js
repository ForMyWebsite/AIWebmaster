import test from 'node:test'
import assert from 'node:assert/strict'
import {readFleet,readRecords} from '../public/fleet.js'
import {flightPath} from '../public/flightPath.js'
import {newRun,startRound,advanceFlight,approachInfo,secondsTo,applyPower,scoreGate} from '../public/run.js'

function flight(answers=0,camera='chase'){
  const fleet=readFleet(null)
  fleet.camera=camera
  const s=newRun(fleet,'free',()=>0)
  s.started=true
  s.answers=s.travel=answers
  if(answers>=3)s.lanes=4
  startRound(s)
  return s
}

function close(actual,expected,tolerance=1e-6){
  assert.ok(Math.abs(actual-expected)<tolerance,`${actual} should be within ${tolerance} of ${expected}`)
}

test('gates and pickups stay in their projected lane through a turn and meet the same plane at contact',()=>{
  for(const [width,height] of [[320,302],[1440,629]]){
    for(const pov of [0,.5,1]){
      const s=flight(19)
      s.ship=1.65
      const view={pov,turn:.7,surge:.8}
      let lastWidth=0
      for(const distance of [0,.23,.61,.96,1]){
        s.distance=distance
        const camera=flightPath(width,height,s,view)
        const p=camera.depthAt(camera.gateZ)
        assert.ok(p*camera.stride>lastWidth)
        lastWidth=p*camera.stride
        for(let i=0;i<s.lanes;i++){
          const [x,y]=camera.point(i+.5,p,.105*height)
          assert.equal(camera.laneAt(x,y),i)
          const landing=camera.point(i+.5,1)
          assert.equal(camera.laneAt(...landing),i)
        }
        if(distance===1){
          close(p,1)
          const [x,y]=camera.point(camera.eye,p,camera.nearY-camera.interceptY)
          close(x,camera.contact[0])
          close(y,camera.interceptY)
          if(pov===1)close(x,width/2)
        }
      }
    }
  }
})

test('the approach display predicts actual crossings at different speeds and frame rates',()=>{
  for(const answers of [0,19,83]){
    for(const fps of [15,60,144]){
      const s=flight(answers)
      s.items=[{type:'crystal',at:.375,lane:1}]
      const start=approachInfo(s)
      assert.equal(start.meters,1000)
      assert.equal(start.next.meters,375)
      assert.equal(start.next.aligned,true)
      assert.ok(start.next.seconds>0&&start.next.seconds<start.seconds)
      let elapsed=0,arrived=false
      while(!arrived&&elapsed<10){
        const now=approachInfo(s)
        close(now.seconds,start.seconds-elapsed)
        close(now.meters,1000*(1-s.distance),1)
        if(now.next){
          close(now.next.seconds,start.next.seconds-elapsed)
          assert.equal(s.crystals,0)
        }else{
          assert.ok(elapsed>=start.next.seconds-1e-6)
          assert.equal(s.crystals,1)
        }
        arrived=advanceFlight(s,1/fps)
        elapsed+=1/fps
      }
      assert.ok(arrived)
      assert.ok(elapsed>=start.seconds-1e-6&&elapsed<start.seconds+1/fps+1e-6)
      assert.equal(s.travel,answers+1)
      close(s.seconds,start.seconds)
      assert.equal(advanceFlight(s,1/fps),false)
      assert.equal(approachInfo(s).meters,0)
      assert.equal(approachInfo(s).seconds,0)
    }
  }
})

test('changing cameras in a turn leaves alignment, rewards and gate timing unchanged',()=>{
  const chase=flight(19),pilot=flight(19,'cockpit')
  const crossings=[[],[]]
  for(let frame=0;frame<400;frame++){
    const arrivals=[chase,pilot].map((s,i)=>{
      if(frame%33===0)s.lane=(s.lane+1)%s.lanes
      if(i&&frame%25===0){
        s.camera=s.camera==='chase'?'cockpit':'chase'
        s.pov=Number(s.camera==='cockpit')
      }
      return advanceFlight(s,1/60,(item,event)=>crossings[i].push([item.type,item.lane,frame,event]))
    })
    assert.equal(arrivals[0],arrivals[1])
    assert.deepEqual(approachInfo(chase),approachInfo(pilot))
    for(const key of ['distance','ship','kmh','score','credits'])assert.equal(chase[key],pilot[key])
    if(arrivals[0])break
  }
  assert.equal(chase.distance,1)
  assert.equal(crossings[0].length,chase.items.length)
  assert.deepEqual(crossings[0],crossings[1])
  assert.deepEqual(scoreGate(chase,readRecords(null)),scoreGate(pilot,readRecords(null)))
})

test('a last-moment turn uses the physical lane at contact for both crystals and answers',()=>{
  const s=flight()
  s.items=[{type:'crystal',at:.25,lane:2}]
  while(secondsTo(s,.25)>.06)advanceFlight(s,.05)
  advanceFlight(s,secondsTo(s,.25)-.002)
  s.lane=2
  assert.equal(approachInfo(s).lane,1)
  assert.equal(approachInfo(s).next.aligned,false)
  advanceFlight(s,.05)
  assert.equal(s.crystals,0)
  assert.equal(approachInfo(s).next,null)
  while(secondsTo(s)>.06)advanceFlight(s,.05)
  advanceFlight(s,secondsTo(s)-.002)
  assert.equal(approachInfo(s).lane,2)
  s.lane=0
  assert.ok(advanceFlight(s,.05))
  assert.equal(s.lane,2)
  assert.equal(scoreGate(s,readRecords(null)).right,s.correct===2)
})

test('a shield and a hazard in the same frame resolve in order at their exact locations',()=>{
  const s=flight(80)
  // The seeded random source grants a shield from the box.
  s.items=[{type:'box',at:.004,lane:1},{type:'hazard',at:.012,lane:1}]
  s.score=100
  const events=[]
  advanceFlight(s,.06,item=>{
    assert.equal(s.distance,item.at)
    events.push([item.type,s.boxes,s.shields])
  })
  assert.deepEqual(events,[['box',1,0],['hazard',1,1]])
  assert.equal(s.score,100)
  assert.ok(s.distance>.012)
  close(s.seconds,.06)
})

test('Time shift recalculates the clock while the magnet collects off-lane crystals only at contact',()=>{
  const s=flight(40,'cockpit')
  s.items=[{type:'crystal',at:.6,lane:3}]
  advanceFlight(s,.05)
  const normal=approachInfo(s)
  applyPower(s,'slow')
  applyPower(s,'magnet')
  const slowed=approachInfo(s)
  assert.ok(slowed.seconds>normal.seconds)
  assert.ok(slowed.next.seconds>normal.next.seconds)
  assert.equal(slowed.next.meters,normal.next.meters)
  assert.equal(slowed.next.aligned,false)
  assert.equal(slowed.next.magnetic,true)
  let left=slowed.next.seconds
  while(left>.06){
    advanceFlight(s,.05)
    left-=.05
    close(secondsTo(s,.6),left)
  }
  advanceFlight(s,left-.001)
  assert.equal(s.crystals,0)
  advanceFlight(s,.002)
  assert.equal(s.crystals,1)
  assert.equal(s.credits,2)
  assert.equal(approachInfo(s).next,null)
  advanceFlight(s,.05)
  assert.equal(s.crystals,1)
})
