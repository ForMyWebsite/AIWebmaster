import {missions,airframes,loadout,abilities,earnedTitles} from './fleet.js'

// Each gate covers one virtual kilometre. The first gates accelerate most visibly.
export const rules={fourthLane:250,baseSeconds:8.4,maxSpeed:2.55,speedRamp:14,sectorLength:4,missLimit:3}

function shuffled(values,random){
  const list=[...values]
  for(let i=list.length-1;i>0;i--){
    const j=Math.floor(random()*(i+1))
    ;[list[i],list[j]]=[list[j],list[i]]
  }
  return list
}

// Each group of three covers all three topics. Applied cases follow the introduction.
function flightDeck(random,repeat){
  const pools=missions.map(m=>repeat?shuffled(m.rounds,random):[
    ...shuffled(m.rounds.slice(0,6),random),
    ...shuffled(m.rounds.slice(6,18),random),
    ...shuffled(m.rounds.slice(18),random)
  ])
  const deck=[]
  for(let i=0;i<pools[0].length;i++){
    const order=shuffled(missions.map((_,index)=>index),random)
    if(order[0]===deck.at(-1)?.index)order.reverse()
    for(const index of order)deck.push({index,round:pools[index][i]})
  }
  return deck
}

export function newRun(fleet,type='free',random=Math.random){
  return {
    ...loadout(fleet),type,random,index:0,deck:[],missed:[],initialTitles:earnedTitles(fleet).map(t=>t[2]),
    lives:type==='ranked'?rules.missLimit:null,won:[],sectors:fleet.sectors.map(group=>group.slice()),
    topics:missions.map(()=>({answered:0,correct:0,points:0})),
    mode:'countdown',score:0,credits:0,answers:0,hits:0,combo:0,shields:0,
    distance:0,travel:0,seconds:0,speed:1,peak:0,lanes:3,lane:1,ship:1,items:[],powers:{},disabled:-1,
    correct:-1,started:false,boxes:0,crystals:0,perfect:0,longest:0,milestone:0,
    camera:fleet.camera,pov:Number(fleet.camera==='cockpit'),turn:0,velocity:0,spin:0,
    fx:{shield:0,magnet:0,double:0,assist:0,slow:0},impact:0,shieldHit:0,pass:0,
    kmh:Math.round(3600/rules.baseSeconds),slowdown:1
  }
}

export function startRound(s){
  const random=s.random
  if(!s.deck.length){
    s.deck=flightDeck(random,!!s.answers)
    if(s.deck[0].round[0]===s.question){
      const other=s.deck.findIndex((q,i)=>i>0&&q.index===s.deck[0].index)
      ;[s.deck[0],s.deck[other]]=[s.deck[other],s.deck[0]]
    }
  }
  const {index,round}=s.deck.shift()
  s.index=index
  const mission=missions[index]
  const [question,options,answer,why,lesson]=round
  s.question=question
  s.why=why
  s.lesson=mission.route.split('/')[0]+'/'+lesson
  s.distance=0
  s.disabled=-1
  s.powers={}
  s.expired=[]
  s.last=null
  s.mode='flying'
  if(s.lanes===3&&s.score>=rules.fourthLane){
    // Preserve the physical position on the runway as the lane markings split.
    s.ship=(s.ship+.5)*4/3-.5
    s.lanes=4
  }
  const incorrect=shuffled(options.filter((_,i)=>i!==answer),random).slice(0,s.lanes-1)
  s.options=shuffled([options[answer],...incorrect],random)
  s.correct=s.options.indexOf(options[answer])
  const pattern=s.answers>=15?['box','crystal','hazard','crystal','hazard']:
    s.answers>=6?['box','crystal','hazard','crystal']:['box','hazard','crystal']
  // Leave a clear line of sight to the next object, even on the outer lanes.
  let previous=-1
  s.items=pattern.map((type,i)=>{
    const lane=i?(previous+1+Math.floor(random()*(s.lanes-1)))%s.lanes:Math.floor(random()*s.lanes)
    previous=lane
    return {type,lane,at:.15+i*.51/(pattern.length-1),done:false}
  })
  if(s.upgraded&&s.answers%3===0)applyPower(s,airframes.find(f=>f.id===s.craft).power)
}

export function applyPower(s,key){
  if(s.powers[key]||!Object.hasOwn(abilities,key))return
  s.powers[key]=1
  if(key==='assist'){
    const lanes=s.options.map((_,i)=>i).filter(i=>i!==s.correct)
    s.disabled=lanes[Math.floor(s.random()*lanes.length)]
  }
}
export function targetSpeed(s){
  return 1+(rules.maxSpeed-1)*(1-Math.exp(-(s.answers+s.distance)/rules.speedRamp))
}
export function gateSeconds(s){
  return rules.baseSeconds/(s.speed*s.slowdown)
}

export function advanceSpeed(s,dt){
  s.speed=targetSpeed(s)
  s.slowdown+=((s.powers.slow ? .7 : 1)-s.slowdown)*(1-Math.exp(-dt*7))
  s.peak=Math.max(s.peak,s.speed*s.slowdown)
  s.kmh=Math.round(3600/gateSeconds(s))
  s.distance=Math.min(1,s.distance+dt/gateSeconds(s))
  s.travel=s.answers+s.distance
}

function addPoints(s,points){
  const topic=s.topics[s.index]
  topic.points=Math.max(0,topic.points+points)
  s.score=Math.max(0,s.score+points)
  const tier=Math.floor(s.score/500)
  if(tier>s.milestone){
    s.credits+=(tier-s.milestone)*10
    s.milestone=tier
  }
}
export function takeItem(s,item){
  if(item.done)return
  item.done=true
  if(s.lane!==item.lane&&!(s.powers.magnet&&item.type==='crystal'))return
  if(item.type==='crystal'){
    s.credits+=2
    s.crystals++
    addPoints(s,20)
    return ['+20 points · +2 credits','#65faff']
  }
  if(item.type==='box'){
    const powers=Object.keys(abilities).filter(key=>!s.powers[key])
    const key=powers[Math.floor(s.random()*powers.length)]
    applyPower(s,key)
    s.boxes++
    return [abilities[key].name+' active','#ffe374']
  }
  if(s.powers.shield){
    delete s.powers.shield
    s.shields++
    s.shieldHit=1
    return ['Shield absorbed the hit','#49faff']
  }
  s.impact=1
  addPoints(s,-25)
  return ['Hazard · −25 points','#ff647b']
}

export function scoreGate(s,records){
  if(s.mode!=='flying')return
  const right=s.lane===s.correct
  const before=s.score,prior=s.credits
  s.answers++
  if(right){
    s.hits++
    s.combo++
    s.longest=Math.max(s.longest,s.combo)
    s.credits+=8+(s.combo>1?2:0)
    addPoints(s,(100+Math.min(5,s.combo-1)*10)*(s.powers.double?2:1))
  }else{
    if(s.type==='ranked')s.lives--
    s.combo=0
    if(!s.missed.some(m=>m.question===s.question)){
      s.missed.push({question:s.question,answer:s.options[s.correct],why:s.why,lesson:s.lesson})
    }
  }
  const rec=records[s.index],group=s.sectors[s.index],topic=s.topics[s.index]
  topic.answered++
  if(right)topic.correct++
  group.push(right)
  const checkpoint=group.length===rules.sectorLength
  const count=group.filter(Boolean).length
  const reward=checkpoint&&count>=3
  const fresh=reward&&rec.gates<3
  if(checkpoint){
    if(count===rules.sectorLength)s.perfect++
    if(reward)s.credits+=10
    rec.gates=Math.max(rec.gates,count)
    group.length=0
  }
  rec.best=Math.max(rec.best,topic.points)
  if(fresh)s.won.push(missions[s.index].badge)
  s.expired=Object.keys(s.powers).map(k=>abilities[k].name)
  s.powers={}
  s.pass=1
  s.last={right,points:s.score-before,credits:s.credits-prior,fresh,checkpoint,reward,over:s.lives===0}
  s.mode='feedback'
  return s.last
}

// Commit deltas at each gate and on exit. A repeated flush cannot pay twice.
export function bankRun(fleet,s){
  const old=s.saved||{}
  const delta=key=>s[key]-(old[key]||0)
  if(!s.started)return
  if(!s.saved)fleet.games++
  fleet.credits+=delta('credits')
  fleet.earned+=delta('credits')
  fleet.boxes+=delta('boxes')
  fleet.crystals+=delta('crystals')
  fleet.perfect+=delta('perfect')
  fleet.time+=Math.round(s.seconds*1000)-(old.ms||0)
  fleet.peak=Math.max(fleet.peak,Math.round(s.peak*100))
  fleet.meters=Math.max(fleet.meters,Math.round(s.travel*1000))
  fleet.streak=Math.max(fleet.streak,s.longest)
  fleet.best=Math.max(fleet.best,s.score)
  fleet.sectors=s.sectors.map(group=>group.slice())
  s.topics.forEach((topic,i)=>{
    fleet.performance[i].answered+=topic.answered-(old.topics?.[i].answered||0)
    fleet.performance[i].correct+=topic.correct-(old.topics?.[i].correct||0)
  })
  s.saved={ms:Math.round(s.seconds*1000),topics:s.topics.map(row=>({...row}))}
  for(const key of ['credits','boxes','crystals','perfect'])s.saved[key]=s[key]
}
