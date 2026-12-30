import {missions,airframes,loadout,abilities,earnedTitles} from './fleet.js'

// The timer runs only during active flight. Reading feedback never consumes flight time.
export const rules={
  fourthLane:250,cruise:13,sprint:9.8,minSeconds:6.75,
  perGate:.043,perPoint:.00016,maxSpeed:1.84,sectorLength:4,missLimit:3
}
function shuffled(values,random){
  const list=[...values]
  for(let i=list.length-1;i>0;i--){
    const j=Math.floor(random()*(i+1))
    ;[list[i],list[j]]=[list[j],list[i]]
  }
  return list
}
export function newRun(fleet,index,pace,random=Math.random){
  return {
    ...loadout(fleet),index,pace,random,deck:[],missed:[],initialTitles:earnedTitles(fleet).map(t=>t[2]),
    mode:'countdown',score:0,credits:0,answers:0,hits:0,combo:0,sectorHits:0,shields:0,
    distance:0,travel:0,seconds:0,speed:1,peak:1,lanes:3,lane:1,ship:1,items:[],powers:{},disabled:-1,
    correct:-1,started:false,bonusXP:0,boxes:0,crystals:0,perfect:0,longest:0,banked:0,milestone:0
  }
}

export function startRound(s){
  const mission=missions[s.index],random=s.random
  if(s.answers%rules.sectorLength===0)s.sectorHits=0
  if(!s.deck.length){
    s.deck=shuffled(mission.rounds,random)
    if(s.deck.at(-1)[0]===s.question)s.deck.reverse()
  }
  const [question,options,answer,why,lesson]=s.deck.pop()
  s.question=question
  s.why=why
  s.lesson=mission.route.split('/')[0]+'/'+lesson
  s.distance=0
  s.disabled=-1
  s.powers={}
  s.expired=[]
  s.last=null
  s.mode='flying'
  s.lanes=s.score>=rules.fourthLane?4:s.lanes
  const incorrect=shuffled(options.filter((_,i)=>i!==answer),random).slice(0,s.lanes-1)
  s.options=shuffled([options[answer],...incorrect],random)
  s.correct=s.options.indexOf(options[answer])
  const pattern=s.answers>=6?['box','crystal','hazard','crystal','hazard']:['box','crystal','hazard','crystal']
  s.items=pattern.map((type,i)=>({
    type,lane:Math.floor(random()*s.lanes),at:.13+i*.51/(pattern.length-1),done:false
  }))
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
  return Math.min(rules.maxSpeed,1+rules.perGate*(s.answers+s.distance)+rules.perPoint*s.score)
}
export function gateSeconds(s){
  const base=Math.max(rules.minSeconds,rules[s.pace]/s.speed)
  return s.powers.slow?base/.7:base
}
function addPoints(s,points){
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
    const powers=Object.keys(abilities).filter(key=>!s.powers[key]&&(s.pace!=='step'||key!=='slow'))
    const key=powers[Math.floor(s.random()*powers.length)]
    applyPower(s,key)
    s.boxes++
    return [abilities[key].name+' active','#ffe374']
  }
  if(s.powers.shield){
    delete s.powers.shield
    s.shields++
    return ['Shield absorbed the hit','#49faff']
  }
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
    s.sectorHits++
    s.combo++
    s.longest=Math.max(s.longest,s.combo)
    s.credits+=8+(s.combo>1?2:0)
    addPoints(s,(100+Math.min(5,s.combo-1)*10)*(s.powers.double?2:1))
  }else{
    s.combo=0
    s.missed.push({question:s.question,answer:s.options[s.correct],why:s.why,lesson:s.lesson})
  }
  const rec=records[s.index]
  const checkpoint=s.answers%rules.sectorLength===0
  const reward=checkpoint&&s.sectorHits>=3
  const fresh=reward&&rec.gates<3
  if(checkpoint){
    if(s.sectorHits===4)s.perfect++
    if(reward)s.credits+=10
    rec.gates=Math.max(rec.gates,s.sectorHits)
  }
  rec.best=Math.max(rec.best,s.score)
  if(fresh)s.bonusXP=20
  s.expired=Object.keys(s.powers).map(k=>abilities[k].name)
  s.powers={}
  s.last={right,points:s.score-before,credits:s.credits-prior,fresh,checkpoint,reward,over:s.answers-s.hits>=rules.missLimit}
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
  fleet.performance[s.index].answered+=delta('answers')
  fleet.performance[s.index].correct+=delta('hits')
  s.saved={ms:Math.round(s.seconds*1000)}
  for(const key of ['credits','boxes','crystals','perfect','hits','answers'])s.saved[key]=s[key]
}
