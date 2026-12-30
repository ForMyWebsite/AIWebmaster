import {flightRenderer} from './flight.js'
import {icon} from './icons.js'

export const missions=[
  {name:'Pattern patrol',badge:'Data pilot',route:'foundations/1',rounds:[
    ['A system sorts photos into “tree” or “insect.” What is its task?', ['Translation','Classification','Generation'],1,'Classification assigns one of a set of labels.'],
    ['Which plane measurement can be used as a feature?', ['Wingspan','Glider label','Quiz score'],0,'A measured input like wingspan can help predict a label.'],
    ['Which examples give a fair test of a trained model?', ['Training set','Easy cases only','Unseen data'],2,'Set aside new examples with known answers to check how well a model generalizes.'],
    ['What does a text generator predict at each step?', ['Page number','Next token','A verified fact'],1,'A token can be a word, punctuation or part of a word. Likely text can still be wrong.'],
    ['Three neighbors are labeled dart, glider, dart. Which label wins?', ['Glider','Tie','Dart'],2,'Two votes out of three go to dart. This is a majority vote.'],
    ['A filter flags a legitimate email as spam. What happened?', ['False positive','Correct rejection','False negative'],0,'Spam is the positive class. The filter raised a false alarm.']
  ]},
  {name:'Prompt pursuit',badge:'Prompt pilot',route:'tools/2',rounds:[
    ['Which request gives a clear study task?', ['Help please','Do biology','Quiz me on cells'],2,'Naming a topic and an action makes a prompt more specific.'],
    ['An explanation is too advanced. What context would help?', ['Grade level','More emojis','A home address'],0,'Grade level helps set the vocabulary without sharing identifying details.'],
    ['A chatbot gives a book quote. Where should you check it?', ['The chatbot','The book','A class poll'],1,'Open the original edition and read the passage in context.'],
    ['You want practice before feedback. Which instruction fits?', ['Wait for my try','Tell me now','Write my draft'],0,'Ask for one question at a time and give your own answer first.'],
    ['What can demonstrate the output format you want?', ['A longer task','A sample reply','A secret key'],1,'A short example illustrates the structure you expect.'],
    ['A log lists 20 library visits. What does that establish?', ['20 students','Higher grades','20 visits'],2,'Counting visits cannot tell you how many people visited more than once.']
  ]},
  {name:'Trust circuit',badge:'Integrity pilot',route:'ethics/1',rounds:[
    ['A speech model has only heard one accent. What should you test?', ['More accents','Only that voice','Faster audio'],0,'Measure performance across speakers the model will encounter.'],
    ['Which data can you safely use for a sample school report?', ['Real grades','Private chats','Fictional records'],2,'Use invented examples to avoid exposing anyone’s personal information.'],
    ['The assignment’s AI rules are unclear. What comes first?', ['Guess','Ask the teacher','Hide AI use'],1,'Check the specific assignment’s rules before using a tool.'],
    ['A surprising clip looks real. What should you do before sharing?', ['Count likes','Trust the image','Check its origin'],2,'Trace the original recording and compare independent accounts.'],
    ['An automated decision affects a student. What safeguard matters?', ['Human review','A larger screen','Fewer appeals'],0,'Someone who can examine and correct an error should review important decisions.'],
    ['A teacher permits brainstorming. Who should write your argument?', ['A chatbot','You','A classmate'],1,'Keep authorship yours and disclose any approved help as required.']
  ]}
]
export function readRecords(raw){
  let records
  try{records=JSON.parse(raw)}catch{}
  return missions.map((_,i)=>{
    const r=records?.[i]
    return {best:Number.isInteger(r?.best)&&r.best>=0&&r.best<1000?r.best:0,
      gates:Number.isInteger(r?.gates)&&r.gates>=0&&r.gates<=4?r.gates:0}
  })
}
export const gameBadges=records=>records.filter(r=>r.gates>=3).length
export const gameXP=records=>gameBadges(records)*20
const laneNames=['Left','Center','Right']
export function arcadePage(records){
  return `<div class="wrap content arcade">
    <div class="flight-picker">
      <label>Mission<select id="mission">${missions.map((m,i)=>`<option value="${i}">${m.name}</option>`).join('')}</select></label>
      <label>Flight speed<select id="speed"><option value="12">Cruise · 12 seconds</option><option value="7">Sprint · 7 seconds</option><option value="0">Step by step · untimed</option></select></label>
      <p class="flight-best"></p>
    </div>
    <section class="flight" tabindex="-1" aria-label="Signal Run game">
      <div class="flight-hud"><span id="gate"></span><span id="combo"></span><strong id="points"></strong></div>
      <h2 id="task" aria-live="polite">Pick a mission and take the controls.</h2>
      <div class="track">
        <canvas role="img" aria-label="Three flight lanes with cyan diamonds to collect and red triangles to avoid. The next object is described below."></canvas>
        <div class="distance"><i></i></div>
      </div>
      <div id="radar" role="status"></div>
      <div class="lanes">${laneNames.map((name,i)=>`<button type="button" data-lane="${i}"><kbd>${i+1}</kbd><span>${name}</span></button>`).join('')}</div>
      <div class="flight-result" aria-live="polite"></div>
      <div class="flight-actions"><button type="button" class="btn blue" id="launch">Start flight</button>
        <span id="control-hint">Steer with A / D, arrow keys or the three lane buttons.</span>
        <button type="button" id="abort" hidden>End run</button>
      </div>
    </section>
    <div class="flight-help"><div><h2>How to fly</h2><p>Tap a lane or press 1, 2 or 3 to change lanes. You can also use the arrow keys or A and D. Line up with a cyan diamond to collect it. Avoid red triangles. Finish in the lane with the correct answer.</p>
      <p>Use Space to boost to the next object or gate. Choose step-by-step mode to move only when you’re ready. Press Enter after feedback to continue.</p></div>
      <div><h2>Earn a flight badge</h2><p>A correct gate is worth 100 points, a diamond adds 20 and a triangle costs 25. Each consecutive correct gate adds a 10-point streak bonus over the previous one.</p>
      <p>Clear at least three of four gates for a badge and 20 XP per mission. Replays can improve your best score.</p></div></div>
    <div class="flight-records">${missions.map((m,i)=>`<button data-mission="${i}" class="module-row">${icon(records[i].gates>=3?'seal-check':'medal')}<span>${m.name}<small>${m.badge} · ${records[i].gates}/4 gates</small></span>${icon('caret-right')}</button>`).join('')}</div>
  </div>`
}
export function bindArcade(root,records,saveRecord){
  const section=root.querySelector('.flight')
  const find=selector=>root.querySelector(selector)
  const scene=flightRenderer(find('.track canvas'))
  const speed=find('#speed'), mission=find('#mission'),launch=find('#launch'),abort=find('#abort')
  const buttons=[...section.querySelectorAll('[data-lane]')]
  let reduced=document.documentElement.classList.contains('still')
  let timedSpeed=speed.value
  if(reduced)speed.value='0'
  const preference=new MutationObserver(()=>{
    const next=document.documentElement.classList.contains('still')
    if(next===reduced)return
    reduced=next
    if(reduced){
      timedSpeed=speed.value
      speed.value='0'
      boost=0
      s.ship=s.lane
    }else if(s.mode!=='flying'&&s.mode!=='feedback')speed.value=timedSpeed
    configure(s.mode)
  })
  preference.observe(document.documentElement,{attributes:true,attributeFilter:['class']})
  const s={lane:1,ship:1,mode:'ready',distance:0,items:[],correct:0}
  let q,deck,round=0,points=0,gates=0,combo=0,runningTime=0,last=0,frame,visible=false,boost=0,record
  const observer=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting})
  observer.observe(section)
  function drawHUD(){
    find('#gate').textContent='Gate '+round+' / 4'
    find('#combo').textContent=combo>=2?combo+' in a row':gates+' correct'
    find('#points').textContent=points+' points'
    find('.flight-best').textContent='Best '+records[mission.value].best+' pts · '+records[mission.value].gates+'/4 gates'
  }
  function steer(lane) {
    if(s.mode==='feedback'||s.mode==='end')return
    s.lane=Math.min(2,Math.max(0,lane))
    if(reduced||!Number(speed.value))s.ship=s.lane
    buttons.forEach((b,i)=>b.setAttribute('aria-pressed',i===s.lane))
  }
  function configure(mode){
    s.mode=mode
    const live=mode==='flying',active=live||mode==='feedback'
    speed.disabled=mission.disabled=active
    root.querySelectorAll('[data-mission]').forEach(b=>b.disabled=active)
    abort.hidden=!active
    buttons.forEach(b=>b.disabled=mode==='feedback'||mode==='end')
    launch.textContent=live?(Number(speed.value)?'Boost':'Advance'):mode==='feedback'?'Next gate':mode==='end'?'Fly again':'Start flight'
    find('#control-hint').textContent=live?'Move with A / D, ← / → or 1–3. Space to advance.':mode==='feedback'?'Press Enter for the next gate.':'Steer with A / D, arrow keys or the three lane buttons.'
    drawHUD()
  }
  const report=()=> {
    const upcoming=s.items.find(item=>!item.done)
    const radar=find('#radar')
    radar.textContent=upcoming?(upcoming.hazard?'Avoid the red triangle':'Collect the cyan diamond')+' · '+laneNames[upcoming.lane]+' lane':'Choose the correct answer lane before the gate.'
    radar.dataset.kind=upcoming?.hazard?'danger':'safe'
  }
  function resetDistance(){
    s.distance=boost=0
    find('.distance i').style.transform='scaleX(0)'
  }
  function startGate(){
    round++
    q=deck.shift()
    s.correct=q[2]
    resetDistance()
    s.items=[.28,.52,.74].map((at,i)=>({at,lane:Math.floor(Math.random()*3),hazard:i===1,done:false}))
    configure('flying')
    find('#task').textContent=q[0]
    find('.flight-result').replaceChildren()
    buttons.forEach((b,i)=>{
      b.querySelector('span').textContent=q[1][i]
      b.classList.remove('right','wrong')
      b.setAttribute('aria-label',laneNames[i]+' lane, '+q[1][i])
    })
    steer(s.lane)
    report()
    section.focus({preventScroll:true})
    section.scrollIntoView({block:'center'})
  }
  function reset(){
    points=gates=round=combo=0
    resetDistance()
    s.items=[]
    configure('ready')
    steer(1)
    buttons.forEach((b,i)=>{
      b.classList.remove('right','wrong')
      b.querySelector('span').textContent=laneNames[i]
      b.removeAttribute('aria-label')
    })
    find('.flight-result').replaceChildren()
    find('#task').textContent='Collect diamonds. Dodge triangles. Fly through the right answer.'
    find('#radar').textContent='Clear 3 of 4 gates to earn the '+missions[mission.value].badge+' badge.'
    find('#radar').dataset.kind='safe'
  }
  function resolve(){
    const hit=s.lane===s.correct
    if(hit){points+=100+10*combo;gates++;combo++}else combo=0
    if(!reduced)scene?.burst(s.lane,hit?'#67ffcf':'#ff607a')
    buttons[s.correct].classList.add('right')
    if(!hit)buttons[s.lane].classList.add('wrong')
    const end=round===4
    configure(end?'end':'feedback')
    let summary=''
    if(end){
      const i=Number(mission.value)
      const fresh=gates>=3&&records[i].gates<3
      record=records[i]
      record.best=Math.max(record.best,points)
      record.gates=Math.max(record.gates,gates)
      saveRecord()
      drawHUD()
      const tile=find('[data-mission="'+i+'"]')
      tile.querySelector('small').textContent=missions[i].badge+' · '+record.gates+'/4 gates'
      if(record.gates>=3)tile.querySelector('.icon').outerHTML=icon('seal-check','passed')
      summary=`<h3>${gates}/4 gates · ${points} points</h3><p>${fresh?missions[i].badge+' earned · +20 XP':gates>=3?'Mission cleared. Best score saved for this session.':'Clear three gates in a run to earn the badge.'} <a href="#/learn/${missions[i].route}">Review topic</a> · <a href="#/progress">My progress</a></p>`
    }
    find('#radar').textContent=(hit?'Correct! ':'Correct lane · ')+q[1][s.correct]
    find('#radar').dataset.kind=hit?'safe':'danger'
    find('.flight-result').innerHTML=`<p>${q[3]}</p>${summary}`
    launch.focus({preventScroll:true})
    launch.scrollIntoView({block:'nearest'})
  }
  function advance(amount){
    s.distance=Math.min(1,s.distance+amount)
    for(const item of s.items){
      if(item.done||item.at>s.distance+.00001)continue
      item.done=true
      if(item.lane===s.lane){
        points=Math.max(0,points+(item.hazard?-25:20))
        if(!reduced)scene?.burst(s.lane,item.hazard?'#ff5871':'#37ffef')
        drawHUD()
      }
      report()
    }
    find('.distance i').style.transform='scaleX('+s.distance+')'
    if(s.distance>=1)resolve()
  }
  function action(){
    if(s.mode==='ready'||s.mode==='end'){
      reset()
      deck=[...missions[mission.value].rounds]
      for(let i=deck.length-1;i>0;i--){
        const j=Math.floor(Math.random()*(i+1))
        ;[deck[i],deck[j]]=[deck[j],deck[i]]
      }
      startGate()
    }else if(s.mode==='feedback')startGate()
    else{
      const target=s.items.find(item=>!item.done)?.at||1
      if(reduced||!Number(speed.value))advance(target-s.distance)
      else boost=target
    }
  }
  function tick(now){
    const dt=Math.min(.08,(now-last)/1000);last=now
    if(visible&&!document.hidden){
      if(!reduced)runningTime+=dt
      s.ship+=(s.lane-s.ship)*(1-Math.exp(-dt*14))
      if(s.mode==='flying'&&Number(speed.value)){
        if(boost>s.distance)advance(Math.min(boost-s.distance,dt*1.8))
        else advance(dt/Number(speed.value))
      }
      scene?.draw(runningTime,s,dt)
    }
    frame=requestAnimationFrame(tick)
  }
  buttons.forEach((b,i)=>b.onclick=()=>steer(i))
  find('.track').onclick=e=>{
    const bounds=e.currentTarget.getBoundingClientRect()
    steer(Math.floor((e.clientX-bounds.left)*3/bounds.width))
  }
  function keydown(e){
    if(e.altKey||e.ctrlKey||e.metaKey||e.target.closest('input,textarea,select'))return
    const key=e.key.toLowerCase()
    if(!section.contains(document.activeElement))return
    if(['a','arrowleft'].includes(key))steer(s.lane-1)
    else if(['d','arrowright'].includes(key))steer(s.lane+1)
    else if(['1','2','3'].includes(key))steer(Number(key)-1)
    else if(key===' '&&s.mode==='flying'){if(!e.repeat)action()}
    else if(key==='enter'&&s.mode==='feedback'&&e.target!==abort){if(!e.repeat)action()}
    else return
    e.preventDefault()
  }
  launch.onclick=action
  abort.onclick=()=>{reset();launch.focus()}
  mission.onchange=reset
  root.querySelectorAll('[data-mission]').forEach(b=>b.onclick=()=>{
    mission.value=b.dataset.mission;reset();section.scrollIntoView({block:'center'});launch.focus({preventScroll:true})
  })
  reset()
  document.addEventListener('keydown',keydown)
  frame=requestAnimationFrame(tick)
  return ()=>{observer.disconnect();preference.disconnect();scene?.destroy();cancelAnimationFrame(frame);document.removeEventListener('keydown',keydown)}
}
