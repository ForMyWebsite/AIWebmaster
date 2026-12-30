import {extendedRounds} from './rounds.js'

export const missions=[
  {name:'Pattern patrol',badge:'Data pilot',route:'foundations/1',rounds:[
    ['A system sorts photos into “tree” or “insect.” What is its task?', ['Translation','Classification','Generation','Clustering'],1,'Classification assigns one of a set of labels.',1],
    ['Which plane measurement can be used as a feature?', ['Wingspan','Glider label','Quiz score','Final label'],0,'A measured input like wingspan can help predict a label.',1],
    ['Which examples give a fair test of a trained model?', ['Training set','Easy cases only','Unseen data','Duplicate data'],2,'Set aside new examples with known answers to check how well a model generalizes.',2],
    ['What does a text generator predict at each step?', ['Page number','Next token','A verified fact','Fact source'],1,'A token can be a word, punctuation or part of a word. Likely text can still be wrong.',3],
    ['Three neighbors are labeled dart, glider, dart. Which label wins?', ['Glider','Tie','Dart','Always a tie'],2,'Two votes out of three go to dart. This is a majority vote.',2],
    ['A filter flags a legitimate email as spam. What happened?', ['False positive','Correct rejection','False negative','True negative'],0,'Spam is the positive class. The filter raised a false alarm.',5],
    ['What changes when a neural network learns?', ['Its weights','Your data rights','Your screen','The test labels'],0,'Training adjusts weights to reduce errors on examples.',4],
    ['What do you call a correct alert?', ['False alarm','True positive','Miss','True negative'],1,'An alert is positive. It is true when the event actually happened.',5],
    ['Which task predicts a number?', ['Group photos','Name a bird','Estimate height','Flag spam'],2,'Estimating a numeric value like height is regression.',1]
  ]},
  {name:'Prompt pursuit',badge:'Prompt pilot',route:'tools/2',rounds:[
    ['Which request gives a clear study task?', ['Help please','Do biology','Quiz me on cells','Give a grade'],2,'Naming a topic and an action makes a prompt more specific.',2],
    ['An explanation is too advanced. What context would help?', ['Grade level','More emojis','A home address','My full name'],0,'Grade level helps set the vocabulary without sharing identifying details.',2],
    ['A chatbot gives a book quote. Where should you check it?', ['The chatbot','The book','A class poll','Auto-complete'],1,'Open the original edition and read the passage in context.',3],
    ['You want practice before feedback. Which instruction fits?', ['Wait for my try','Tell me now','Write my draft','Guess at once'],0,'Ask for one question at a time and give your own answer first.',5],
    ['What can demonstrate the output format you want?', ['A longer task','A sample reply','A secret key','A deadline'],1,'A short example illustrates the structure you expect.',4],
    ['A log lists 20 library visits. What does that establish?', ['20 students','Higher grades','20 visits','Unique visitors'],2,'Counting visits cannot tell you how many people visited more than once.',3],
    ['Which tool can add a column of prices exactly?', ['Text generator','Image model','Spreadsheet','Transcriber'],2,'A spreadsheet uses the formula you enter and lets you check it.',1],
    ['A model invents a study. What should you look for?', ['A longer reply','A real paper','More detail','A higher score'],1,'Check that the paper exists and supports the claim before you cite it.',3],
    ['What is retrieval practice?', ['Recalling facts','Copying notes','Skimming text','Reading hints'],0,'Try to recall an answer before checking your notes.',5]
  ]},
  {name:'Trust circuit',badge:'Integrity pilot',route:'ethics/1',rounds:[
    ['A speech model has only heard one accent. What should you test?', ['More accents','Only that voice','Faster audio','Just speed'],0,'Measure performance across speakers the model will encounter.',1],
    ['Which data can you safely use for a sample school report?', ['Real grades','Private chats','Fictional records','Class photos'],2,'Use invented examples to avoid exposing anyone’s personal information.',2],
    ['The assignment’s AI rules are unclear. What comes first?', ['Guess','Ask the teacher','Hide AI use','Skip the rules'],1,'Check the specific assignment’s rules before using a tool.',3],
    ['A surprising clip looks real. What should you do before sharing?', ['Count likes','Trust the image','Check its origin','Count shares'],2,'Trace the original recording and compare independent accounts.',4],
    ['An automated decision affects a student. What safeguard matters?', ['Human review','A larger screen','Fewer appeals','Hide reasons'],0,'Someone who can examine and correct an error should review important decisions.',5],
    ['A teacher permits brainstorming. Who should write your argument?', ['A chatbot','You','A classmate','A tutor'],1,'Keep authorship yours and disclose any approved help as required.',3],
    ['Who can clarify the rules for an assignment?', ['A chatbot','A search engine','A friend','Your teacher'],3,'Ask your teacher what help is allowed and how to disclose it.',3],
    ['Which action protects a classmate’s privacy?', ['Use initials','Share the chat','Ask for grades','Use a made-up case'],3,'A made-up case avoids exposing real details about classmates.',2],
    ['What can a high AI detector score prove by itself?', ['Who wrote it','Nothing certain','A copied quote','Cheating'],1,'Detector scores can be wrong. Ask about drafts and the writing process.',5]
  ]}
]
missions.forEach((m,i)=>m.rounds.push(...extendedRounds[i]))

export function readRecords(raw){
  let records
  try{records=JSON.parse(raw)}catch{}
  return missions.map((_,i)=>{
    const r=records?.[i]
    return {best:Number.isSafeInteger(r?.best)&&r.best>=0?r.best:0,
      gates:Number.isInteger(r?.gates)&&r.gates>=0&&r.gates<=4?r.gates:0}
  })
}
export const gameBadges=records=>records.filter(r=>r.gates>=3).length
export const gameXP=records=>gameBadges(records)*20

export const airframes=[
  {id:'vector',name:'Vector',price:0,power:'shield',style:'Twin-engine interceptor',tuning:35},
  {id:'prism',name:'Prism',price:65,power:'assist',style:'Reconnaissance wing',tuning:45},
  {id:'falcon',name:'Falcon',price:90,power:'double',style:'Swept-wing racer',tuning:55},
  {id:'nova',name:'Nova',price:110,power:'magnet',style:'Long-range collector',tuning:60},
  {id:'kestrel',name:'Kestrel',price:140,power:'slow',style:'Air superiority fighter',tuning:60},
  {id:'wraith',name:'Wraith',price:175,power:'assist',style:'Stealth delta',tuning:65},
  {id:'atlas',name:'Atlas',price:200,power:'shield',style:'Armored spacecraft',tuning:70},
  {id:'solstice',name:'Solstice',price:240,power:'magnet',style:'Deep-space explorer',tuning:80}
]
export const abilities={
  shield:{name:'Shield',desc:'A force field blocks one hazard through this gate.'},
  assist:{name:'Scanner',desc:'Rule out one wrong answer. That lane closes after the last pickup.'},
  double:{name:'Double points',desc:'Double the points from a correct answer at this gate.'},
  magnet:{name:'Magnet',desc:'Pull in crystals from every lane through this gate.'},
  slow:{name:'Time shift',desc:'Slow the flight by 30% through this gate.'}
}
export const fleetGoods={
  craft:airframes,
  skin:[
    {id:'arctic',name:'Arctic',price:0,color:'#e5f4ff'},
    {id:'ember',name:'Ember',price:25,color:'#ff7949'},
    {id:'ion',name:'Ion',price:40,color:'#53f6cd'},
    {id:'aurora',name:'Aurora',price:60,color:'#cc8cff'}
  ],
  trail:[
    {id:'blue',name:'Afterburn',price:0,color:'#44cbff'},
    {id:'gold',name:'Solar flare',price:30,color:'#ffe093'},
    {id:'rose',name:'Plasma',price:40,color:'#ff6597'}
  ],
  upgrade:airframes.map(f=>({id:f.id,name:abilities[f.power].name,price:f.tuning}))
}
export const garageKey='synapse.hangar.v1'
const natural=value=>Number.isSafeInteger(value)&&value>=0?value:0
export function readFleet(json){
  let data
  try{data=JSON.parse(json)}catch{}
  const stats={camera:data?.camera==='cockpit'?'cockpit':'chase'}
  stats.sectors=missions.map((_,i)=>{
    const row=data?.sectors?.[i]
    return Array.isArray(row)&&row.length<4&&row.every(x=>typeof x==='boolean')?row.slice():[]
  })
  for(const field of ['best','credits','earned','games','streak','meters','time','peak','boxes','crystals','perfect']){
    stats[field]=natural(data?.[field])
  }
  stats.performance=missions.map((_,i)=>{
    const row=data?.performance?.[i], answered=natural(row?.answered)
    return {answered,correct:Math.min(answered,natural(row?.correct))}
  })
  stats.owned={}
  for(const [type,goods] of Object.entries(fleetGoods)){
    const owned=data?.owned?.[type]
    stats.owned[type]=goods.filter(item=>!item.price||(
      Array.isArray(owned)&&owned.includes(item.id)&&(type!=='upgrade'||stats.owned.craft.includes(item.id))
    )).map(item=>item.id)
    if(type!=='upgrade')stats[type]=stats.owned[type].includes(data?.[type])?data[type]:goods[0].id
  }
  return stats
}
export function purchase(fleet,type,id){
  const item=fleetGoods[type]?.find?.(part=>part.id===id)
  if(!item||fleet.owned[type].includes(id)||fleet.credits<item.price)return false
  if(type==='upgrade'&&!fleet.owned.craft.includes(id))return false
  fleet.credits-=item.price
  fleet.owned[type].push(id)
  return true
}
export function equip(fleet,type,id){
  if(!['craft','skin','trail'].includes(type)||!fleet.owned[type].includes(id))return false
  fleet[type]=id
  return true
}
export function earnedTitles(fleet){
  return [
    ['In the air','Answer a flight question',fleet.performance.some(row=>row.answered)],
    ['Clean sweep','Get all four gates right in a sector',fleet.perfect>0],
    ['Crystal wing','Collect 25 crystals',fleet.crystals>=25],
    ['On a roll','Get six answers right in a row',fleet.streak>=6],
    ['Test pilot','Upgrade an aircraft',fleet.owned.upgrade.length>0],
    ['Full fleet','Unlock the original four aircraft',airframes.slice(0,4).every(c=>fleet.owned.craft.includes(c.id))],
    ['Flight museum','Unlock all eight aircraft',fleet.owned.craft.length===airframes.length]
  ]
}
export function loadout(fleet){
  const {craft,skin,trail}=fleet
  return {craft,skin,trail,upgraded:fleet.owned.upgrade.includes(craft)}
}
