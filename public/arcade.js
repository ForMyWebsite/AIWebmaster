import {drawAircraft} from './aircraft.js'
import {profilePage,leaderboardPage,bindRanking,settleRanking} from './ranking.js'
import {flightRenderer} from './flight.js'
import {missions,airframes,abilities,fleetGoods,loadout,purchase,equip} from './fleet.js'
import {newRun,startRound,advanceFlight,approachInfo,scoreGate,bankRun} from './run.js'
import {arcadePage,launchText,modeDescription,vehicleBay,statistics,howToFly,reportView,formatPoints,money} from './hangar.js'
import {logActivity} from './activity.js'
import {icon} from './icons.js'

function cockpit(){
  return `<div class="air-flight" tabindex="-1">
    <div class="air-hud">
      <div class="gate-info"><b id="air-gate"></b><span id="gate-range"></span></div><span id="air-speed"></span>
      <span id="air-life"></span><span id="air-streak"></span><b id="air-score"></b><span id="air-coins"></span>
      <button id="land">Land</button>
    </div>
    <div class="air-task"><h2 id="task" aria-live="polite"></h2>
      <div class="air-powers" role="status"></div>
    </div>
    <div class="air-track">
      <canvas aria-hidden="true"></canvas>
      <div class="air-answers" role="group" aria-label="Answer gates"></div>
      <div id="pickup" role="status"></div><div id="countdown" aria-live="assertive" hidden></div>
      <div class="air-feedback" hidden aria-live="polite"></div>
    </div>
    <div class="air-distance" aria-hidden="true"><i></i></div>
    <div class="air-controls">
      <div class="air-guidance"><span id="radar" role="status"></span><span id="item-range"></span>
        <small>Tap a lane or steer with A / D, arrows or 1–4. Press C to change views.</small>
      </div>
      <div id="air-lanes" role="group" aria-label="Steer by number"></div>
      <button id="camera" aria-keyshortcuts="C" aria-label="Switch to cockpit">
        <svg width="21" height="21" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.7" fill="none" aria-hidden="true"><path d="M3 6h4l2-3h6l2 3h4a1 1 0 0 1 1 1v12H2V7a1 1 0 0 1 1-1Z"/><circle cx="12" cy="12" r="4"/></svg>
        <span>Cockpit</span><kbd>C</kbd></button>
    </div>
  </div>`
}
function inspectAircraft(root,look,fleet,state){
  for(const thumb of root.querySelectorAll('.plane-thumb')){
    const craft=thumb.dataset.model
    const installed=fleet.owned.upgrade.includes(craft)
    const preview=!!thumb.closest('.upgrade')
    const power=airframes.find(model=>model.id===craft).power
    drawAircraft(thumb.getContext('2d'),106,62,97,{
      ...look,craft,mode:'thumbnail',upgraded:installed||preview,powers:preview?{[power]:1}:{},
      spin:0,reduced:true,turn:0,speed:1
    },0,true)
  }
  const model=root.querySelector('.bay-model canvas')
  const rotate=delta=>{
    state.spin+=delta
    const degrees=((Math.round(state.spin*180/Math.PI)%360)+360)%360
    model.setAttribute('aria-valuenow',degrees)
  }
  rotate(0)
  root.querySelectorAll('[data-rotate]').forEach(btn=>btn.onclick=()=>rotate(+btn.dataset.rotate*Math.PI/6))
  model.onkeydown=e=>{
    if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
      rotate((e.key==='ArrowRight'?1:-1)*Math.PI/12)
      e.preventDefault()
    }
  }
  let lastX
  model.onpointerdown=e=>{lastX=e.clientX;model.setPointerCapture(e.pointerId)}
  model.onpointermove=e=>{
    if(model.hasPointerCapture(e.pointerId)&&lastX!=null){
      rotate((e.clientX-lastX)*Math.PI*2/model.clientWidth)
      lastX=e.clientX
    }
  }
  model.onlostpointercapture=()=>{lastX=null}
}

export function bindArcade(main,records,fleet,rank,save){
  const root=main.querySelector('.air')
  const find=sel=>root.querySelector(sel)
  const isReduced=()=>document.documentElement.classList.contains('still')
  let type='free'
  let screen,scene,look,category='craft',s,seen=true
  let lastTime=0,t=0,frame,delay=0,toastUntil=0,prevScroll=0
  let gates=[],laneBtns=[],active=false
  function renderScene(){
    scene?.destroy()
    const canvas=find('canvas:not(.plane-thumb)')
    scene=canvas?flightRenderer(canvas):null
  }
  function present(html,focus='h2',reset=true){
    root.innerHTML=html
    renderScene()
    if(reset){
      window.scrollTo({top:0,behavior:'instant'})
      prevScroll=0
    }
    find(focus)?.focus({preventScroll:true})
  }
  function show(view,reset=true,focus){
    screen=view
    root.dataset.view=view
    gates=[];laneBtns=[]
    if(view==='menu'){
      look=loadout(fleet)
      s={...look,mode:'menu',lane:1,ship:1,lanes:3,powers:{},items:[]}
      present(arcadePage(records,fleet,rank,type),reset?'#launch':'h2',reset)
      const modes=[...root.querySelectorAll('[data-mode]')]
      modes.forEach(b=>b.onclick=()=>{
        type=b.dataset.mode
        modes.forEach(el=>el.setAttribute('aria-pressed',el===b))
        find('#mode-info').textContent=modeDescription(type)
        find('#launch span:last-child').textContent=launchText(type,rank)
      })
      find('#launch').onclick=start
    }else if(view==='leaderboard'||view==='profile'){
      present(view==='profile'?profilePage(rank):leaderboardPage(rank))
      bindRanking(root,rank,save,()=>{type='ranked';start()})
    }else if(view==='garage'||view==='shop'){
      if(reset){look=loadout(fleet);category='craft'}
      bay(focus,reset)
    }else if(view==='play')start()
    else if(view==='stats')present(statistics(fleet,records))
    else if(view==='help')present(howToFly(fleet))
    else if(view==='end')present(reportView(fleet,s,records))
  }
  function bay(focus,reset=false){
    const shop=screen==='shop',type=category,id=type==='upgrade'?look.craft:look[type]
    const part=fleetGoods[type].find(item=>item.id===id)
    const spin=s?.mode==='preview'?s.spin:0
    const power=airframes.find(c=>c.id===look.craft).power
    s={...look,mode:'preview',spin,powers:type==='upgrade'?{[power]:1}:{},lane:1,ship:1,lanes:3,items:[],upgraded:fleet.owned.upgrade.includes(look.craft)||type==='upgrade'}
    present(vehicleBay(fleet,shop,look,type),focus,reset)
    inspectAircraft(root,look,fleet,s)
    const list=find('.bay-list')
    const selected=list.querySelector('[aria-pressed=true]')
    if(selected)list.scrollTop=Math.max(0,selected.offsetTop-(list.clientHeight-selected.offsetHeight)/2)
    const announce=msg=>find('.bay-announcement').textContent=msg
    const itemSelector='[data-item="'+id+'"]'
    find('#fit').onclick=()=>{
      if(type==='upgrade'&&!fleet.owned.craft.includes(id)){
        category='craft';bay(itemSelector);return
      }
      if(fleet.owned[type].includes(id)){
        if(equip(fleet,type,id)){
          save();bay(itemSelector);announce(part.name+' equipped.')
        }
      }else if(!shop)show('shop',false,itemSelector)
      else{
        const dialog=find('dialog')
        dialog.onclose=()=>{
          if(dialog.returnValue!=='buy')return
          dialog.returnValue=''
          if(!purchase(fleet,type,id)){
            bay(itemSelector);announce('Purchase unavailable. Check your credits and aircraft.');return
          }
          if(type!=='upgrade')equip(fleet,type,id)
          save();bay(itemSelector)
          find('.bay-model').classList.add('fitted')
          announce(part.name+(type==='upgrade'?' installed.':' purchased and equipped.'))
        }
        dialog.showModal()
      }
    }
  }
  function navigate(e){
    const btn=e.target.closest('button')
    if(!btn||!root.contains(btn))return
    if(btn.dataset.view){
      const switching=['shop','garage'].includes(screen)&&['shop','garage'].includes(btn.dataset.view)
      show(btn.dataset.view,!switching)
      if(switching)window.scrollTo(0,0)
    }else if(btn.dataset.part){
      category=btn.dataset.part
      look=loadout(fleet)
      bay('[data-part="'+category+'"]')
    }else if(btn.dataset.item){
      look[category==='upgrade'?'craft':category]=btn.dataset.item
      bay('[data-item="'+btn.dataset.item+'"]')
    }
  }
  function commit(){
    if(!s.started)return
    bankRun(fleet,s)
    save()
  }
  function start(){
    if(type==='ranked'&&!rank.profile)return show('profile')
    active=true
    screen='play'
    root.dataset.view=screen
    s=newRun(fleet,type)
    s.reduced=isReduced()
    present(cockpit(),'.air-flight')
    find('#air-life').toggleAttribute('data-ranked',s.type==='ranked')
    const track=find('.air-track')
    let startX
    track.onpointerdown=e=>{startX=e.clientX}
    track.onpointercancel=()=>{startX=null}
    track.onpointerup=e=>{
      if(startX==null||s.mode!=='flying')return
      const dx=e.clientX-startX
      startX=null
      if(Math.abs(dx)>30)steer(s.lane+Math.sign(dx))
      else if(!e.target.closest('button')){
        const rect=track.getBoundingClientRect()
        const lane=scene?.laneAt(e.clientX-rect.left,e.clientY-rect.top)
        if(lane!=null)steer(lane)
      }
    }
    find('#camera').onclick=switchView
    cameraLabel()
    find('#land').onclick=finish
    nextGate()
    s.mode='countdown'
    delay=2.4
    find('#countdown').hidden=false
    find('#countdown').textContent='3'
  }
  function cameraLabel(){
    const button=find('#camera')
    const label=s.camera==='cockpit'?'Chase':'Cockpit'
    button.querySelector('span').textContent=label
    button.setAttribute('aria-label','Switch to '+label.toLowerCase()+' view (C)')
  }
  function switchView(){
    fleet.camera=s.camera=s.camera==='cockpit'?'chase':'cockpit'
    cameraLabel()
    save()
  }
  function settle(){
    if(s.started&&s.type==='ranked'&&!s.rankResult)s.rankResult=settleRanking(rank,s)
    commit()
  }
  function finish(){
    if(!active)return
    active=false
    settle()
    show(s.started?'end':'menu')
  }
  function hud(){
    find('#air-gate').textContent='Gate '+(s.answers+(s.mode==='feedback'?0:1))
    find('#air-life').textContent=s.lives===null?'Free Play':s.lives+(s.lives===1?' life':' lives')
    find('#air-streak').textContent=s.combo+' streak'
    find('#air-score').textContent=formatPoints(s.score)+' pts'
    find('#air-coins').innerHTML=money(s.credits)
    const tray=find('.air-powers')
    const activePowers=Object.keys(s.powers)
    for(const node of [...tray.children]){
      if(!s.powers[node.dataset.power])node.remove()
    }
    for(const key of activePowers){
      if(tray.querySelector('.power-'+key))continue
      const tag=document.createElement('span')
      tag.className='power-'+key
      tag.dataset.power=key
      tag.textContent=abilities[key].name+' · '+(key==='shield'?'1 hit':key==='double'?'2×':'1 gate')
      tray.append(tag)
      if(!s.reduced)tag.animate([{opacity:0,transform:'translateY(-6px)'},{opacity:1,transform:'none'}],{duration:190})
    }
    const upcoming=s.items.find(item=>!item.done)
    const status=find('#radar')
    status.textContent=upcoming?({crystal:'Crystal',hazard:'Avoid hazard',box:'Mystery box'})[upcoming.type]+' · lane '+(upcoming.lane+1):'Fly through the correct answer'
    status.dataset.type=upcoming?.type||'answer'
  }
  function steer(lane){
    if(s.mode!=='flying')return
    let target=Math.min(s.lanes-1,Math.max(0,lane))
    if(target===s.disabled&&s.items.every(item=>item.done)){
      target+=target>s.lane?1:-1
      if(target>=s.lanes||target<0)return
    }
    s.lane=target
    for(const buttons of [gates,laneBtns])buttons.forEach((b,i)=>b.setAttribute('aria-pressed',s.lane===i))
  }
  function nextGate(){
    const previous=s.lanes
    startRound(s)
    find('.air-distance').innerHTML='<i></i>'+s.items.map(item=>`<em class="${item.type}" style="left:${item.at*100}%"></em>`).join('')
    find('.air-feedback').hidden=true
    find('#pickup').textContent=''
    find('#task').textContent=s.question
    find('.air-answers').innerHTML=s.options.map((opt,i)=>`<button data-lane="${i}"><b>${i+1}</b> <span>${opt}</span></button>`).join('')
    find('#air-lanes').innerHTML=s.options.map((opt,i)=>`<button aria-label="Lane ${i+1} · ${opt}">${i+1}</button>`).join('')
    gates=[...root.querySelectorAll('[data-lane]')]
    laneBtns=[...root.querySelectorAll('#air-lanes button')]
    for(const buttons of [gates,laneBtns])buttons.forEach((b,i)=>b.onclick=()=>steer(i))
    steer(s.lane)
    markScanner()
    find('.air-flight').focus({preventScroll:true})
    hud()
    updateApproach()
    if(s.lanes!==previous)notify('Fourth lane unlocked','#93edff')

  }
  function markScanner(){
    if(s.disabled<0)return
    const i=s.disabled
    for(const b of [gates[i],laneBtns[i]]){
      b.classList.add('scanned')
      b.setAttribute('aria-label','Lane '+(i+1)+' · ruled out · '+s.options[i])
    }
    if(s.items.every(item=>item.done)){
      gates[i].disabled=laneBtns[i].disabled=true
      if(s.lane===i)steer(i===0?1:i-1)
    }
  }
  function notify(text,color){
    const el=find('#pickup')
    el.textContent=text
    el.style.color=color
    toastUntil=t+.88
    if(!s.reduced)el.animate([{opacity:0,transform:'translate(-50%,10px)'},{opacity:1,transform:'translate(-50%,0)'}],{duration:165})
  }
  function resolve(){
    const doubled=s.powers.double
    const result=scoreGate(s,records)
    logActivity('gate',s.index,result.right)
    if(result.over)settle()
    else commit()
    hud()
    scene?.burst(s.lane,result.right?'#6cf7ca':'#ff7862')
    for(const buttons of [gates,laneBtns])buttons.forEach((b,i)=>{
      b.disabled=true
      if(i===s.correct)b.classList.add('right')
      else if(i===s.lane)b.classList.add('wrong')
    })
    const panel=find('.air-feedback')
    find('#pickup').textContent=''
    panel.hidden=false
    panel.classList.toggle('miss',!result.right)
    const bonus=result.fresh?missions[s.index].badge+' earned · +20 XP':result.reward?'Sector cleared · +10 credits included':''
    const multiplier=doubled?'<span class="multiplier"> (2×)</span>':''
    panel.innerHTML=`<strong>${result.right?'Correct · +'+result.points+' points'+multiplier+' · +'+result.credits+' credits':'Correct answer · '+s.options[s.correct]}</strong>
      <p>${s.why}</p>${bonus?'<b>'+bonus+'</b>':''}`
    if(!s.reduced&&result.right){
      find('#air-score').animate([{color:doubled?'#ffe078':'#84ffde',transform:'translateY(-3px)'},{color:'#fff',transform:'none'}],{duration:420})
    }
    find('#radar').textContent=result.over?'Out of lives':s.expired.length?s.expired.join(' + ')+' expired':s.combo?s.combo+' correct in a row':'Next gate ready'
    delay=result.over?2.7:!result.right?3.45:bonus?2.3:Math.max(.95,1.85-(s.speed-1)*.55)
  }
  function updateApproach(){
    const info=s.approach=approachInfo(s)
    const change=(selector,value)=>{
      const node=find(selector)
      if(node.textContent!==value)node.textContent=value
    }
    const feedback=s.mode==='feedback'
    const range=target=>target.meters+' m · '+(Math.ceil(target.seconds*10)/10).toFixed(1)+' s'
    change('#gate-range',feedback?'Crossed':range(info))
    find('.gate-info').classList.toggle('imminent',!feedback&&info.seconds<=1.5)
    const next=info.next
    let hint=''
    if(!feedback){
      if(next){
        const cue=next.magnetic?'Magnet':next.type==='hazard'?(next.aligned?'Move!':'Clear'):
          next.aligned?'Aligned':next.lane<info.lane?'Left':'Right'
        hint=range(next)+' · '+cue
      }else hint='Lane '+(info.lane+1)
    }
    change('#item-range',hint)
    find('#item-range').classList.toggle('warning',!!(next?.type==='hazard'&&next.aligned))
    const progress=find('.air-distance')
    progress.firstElementChild.style.transform='scaleX('+s.distance+')'
    const marks=progress.querySelectorAll('em')
    marks.forEach((mark,i)=>mark.classList.toggle('passed',s.items[i].done))
    for(const buttons of [gates,laneBtns])buttons.forEach((b,i)=>{
      b.classList.toggle('occupied',i===info.lane)
    })
  }
  function move(dt){
    const crossed=advanceFlight(s,dt,(item,event)=>{
      if(event){
        scene?.burst(Math.round(s.ship),event[1])
        notify(...event)
      }
      markScanner()
      hud()
    })
    if(crossed){
      for(const buttons of [gates,laneBtns])buttons.forEach((b,i)=>b.setAttribute('aria-pressed',s.lane===i))
      resolve()
    }
  }
  function cameraMotion(dt){
    const target=s.camera==='cockpit'?1:0
    const strength=s.reduced?1:1-Math.exp(-dt*10)
    s.pov+=(target-s.pov)*strength
    if(Math.abs(s.pov-target)<.002)s.pov=target
    s.pass=Math.max(0,s.pass-dt/.72)
    s.impact=Math.max(0,s.impact-dt/.46)
    s.shieldHit=Math.max(0,s.shieldHit-dt/.65)
    for(const k in s.fx){
      const value=s.powers[k]?1:0
      s.fx[k]+=strength*(value-s.fx[k])
      if(Math.abs(value-s.fx[k])<.004)s.fx[k]=value
    }
    if(s.reduced){s.turn=0;return}
    s.turn+=(Math.tanh(s.velocity*.21)-s.turn)*strength
  }
  function tick(dt){
    if(s.mode==='countdown'){
      delay-=dt
      const el=find('#countdown')
      if(delay<=0){
        s.started=true
        s.mode='flying'
        el.hidden=true
      }else{
        const n=String(Math.ceil(delay/.8))
        if(el.textContent!==n){
          el.textContent=n
          if(!s.reduced)el.animate([{transform:'scale(1.24)'},{transform:'scale(1)'}],{duration:220})
        }
      }
    }else if(s.mode==='flying'){
      move(dt)
    }else if(s.mode==='feedback'){
      // The pilot coasts past the plane of the gate while reading the answer.
      // Keep this leg separate from the next kilometre of scored flight.
      s.runout+=dt*s.kmh/3600
      if((delay-=dt)<=0){
        if(s.last.over){finish();return}
        nextGate()
      }
    }
    cameraMotion(dt)
    const rate=find('#air-speed')
    const speedText=s.kmh+' km/h'
    if(rate.textContent!==speedText)rate.textContent=speedText
    if(t>=toastUntil&&find('#pickup').textContent)find('#pickup').textContent=''
    updateApproach()
  }
  function animate(now){
    const dt=Math.max(0,Math.min(.07,(now-lastTime)/1000))
    lastTime=now
    if(seen&&!document.hidden&&scene){
      t+=dt
      s.reduced=isReduced()
      if(active)tick(dt)
      if(scene){
        const output=scene.draw(t,s,dt)
        if(active)output.gates.forEach(({x,y,width},i)=>{
          const el=gates[i]
          if(!el)return
          el.style.width=Math.max(30,width)+'px'
          el.style.transform='translate3d('+x+'px,'+y+'px,0) translate(-50%,-50%)'
        })
      }
    }
    frame=requestAnimationFrame(animate)
  }
  function keys(e){
    if(!active||e.altKey||e.metaKey||e.ctrlKey||!root.contains(document.activeElement))return
    const key=e.key.toLowerCase()
    if(key==='a'||key==='arrowleft')steer(s.lane-1)
    else if(key==='d'||key==='arrowright')steer(s.lane+1)
    else if(/^[1-4]$/.test(key)&&Number(key)<=s.lanes)steer(Number(key)-1)
    else if(key==='c'){if(!e.repeat)switchView()}
    else return
    e.preventDefault()
  }
  function scroll(){
    if(screen!=='menu')return
    const value=isReduced()?0:Math.min(90,scrollY*.21)
    if(value!==prevScroll)find('canvas').style.transform='translateY('+value+'px)'
    prevScroll=value
  }
  function onHide(){
    if(active&&s.started){active=false;settle()}
  }
  const visibility=new IntersectionObserver(items=>seen=items[0].isIntersecting)
  visibility.observe(root)
  const motion=new MutationObserver(scroll)
  motion.observe(document.documentElement,{attributes:true,attributeFilter:['class']})
  root.addEventListener('click',navigate)
  root.addEventListener('keydown',keys)
  window.addEventListener('scroll',scroll,{passive:true})
  const restore=()=>{if(screen==='play'&&!active)show('end')}
  window.addEventListener('pagehide',onHide)
  window.addEventListener('pageshow',restore)
  show('menu',false)
  frame=requestAnimationFrame(animate)
  return ()=>{
    onHide()
    visibility.disconnect()
    motion.disconnect()
    window.removeEventListener('pagehide',onHide)
    window.removeEventListener('pageshow',restore)
    window.removeEventListener('scroll',scroll)
    cancelAnimationFrame(frame)
    scene?.destroy()
  }
}
