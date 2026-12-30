import {flightRenderer} from './flight.js'
import {missions,abilities,fleetGoods,loadout,purchase,equip} from './fleet.js'
import {newRun,startRound,targetSpeed,gateSeconds,takeItem,scoreGate,bankRun,rules} from './run.js'
import {arcadePage,missionDetail,vehicleBay,statistics,howToFly,reportView,formatPoints,money} from './hangar.js'
import {logActivity} from './activity.js'
import {icon} from './icons.js'

function cockpit(){
  return `<div class="air-flight" tabindex="-1">
    <div class="air-hud">
      <span id="air-gate"></span><span id="air-speed"></span>
      <span id="air-life"></span><b id="air-score"></b><span id="air-coins"></span>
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
    <div class="air-distance"><i></i></div>
    <div class="air-controls">
      <div class="air-guidance"><span id="radar" role="status"></span>
        <small>Tap a gate or use A / D, arrows or number keys. Space to advance.</small>
      </div>
      <div id="air-lanes" role="group" aria-label="Steer by number"></div>
      <button class="btn blue" id="advance"></button>
    </div>
  </div>`
}
export function bindArcade(main,records,fleet,save,mission=0){
  const root=main.querySelector('.air')
  const find=sel=>root.querySelector(sel)
  const isReduced=()=>document.documentElement.classList.contains('still')
  let pace=isReduced()?'step':'cruise'
  let screen,scene,look,category='craft',s,seen=true
  let lastTime=0,t=0,frame,delay=0,boost=0,toastUntil=0,prevScroll=0
  let gates=[],laneBtns=[],active=false
  function renderScene(){
    scene?.destroy()
    const canvas=find('canvas')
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
      present(arcadePage(records,fleet,mission,pace),reset?'#launch':'h2',reset)
      find('#mission').onchange=e=>{
        mission=Number(e.target.value)
        find('.air-record').innerHTML=missionDetail(records,mission)
      }
      find('#speed').onchange=e=>pace=e.target.value
      find('#launch').onclick=start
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
    s={...look,mode:'preview',powers:{},lane:1,ship:1,lanes:3,items:[],upgraded:fleet.owned.upgrade.includes(look.craft)||type==='upgrade'}
    present(vehicleBay(fleet,shop,look,type),focus,reset)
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
    records[mission].best=Math.max(records[mission].best,s.score)
    bankRun(fleet,s)
    save()
  }
  function start(){
    active=true
    screen='play'
    root.dataset.view=screen
    s=newRun(fleet,mission,pace)
    s.reduced=isReduced()
    present(cockpit(),'.air-flight')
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
        steer(Math.floor((e.clientX-rect.left)*s.lanes/rect.width))
      }
    }
    find('#advance').onclick=advance
    find('#land').onclick=finish
    nextGate()
    if(!s.reduced&&pace!=='step'){
      s.mode='countdown'
      delay=2.4
      find('#advance').disabled=true
      find('#countdown').hidden=false
      find('#countdown').textContent='3'
    }else s.started=true
  }
  function finish(){
    if(!active)return
    active=false
    commit()
    show(s.started?'end':'menu')
  }
  function hud(){
    find('#air-gate').textContent='Gate '+(s.answers+(s.mode==='feedback'?0:1))
    find('#air-life').textContent=(rules.missLimit-s.answers+s.hits)+' lives'
    find('#air-score').textContent=formatPoints(s.score)+' pts'
    find('#air-coins').innerHTML=money(s.credits)
    find('.air-powers').innerHTML=Object.keys(s.powers).map(k=>`<span>${abilities[k].name} · ${k==='shield'?'1 hit':'1 gate'}</span>`).join('')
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
    if(s.reduced||pace==='step')s.ship=s.lane
    for(const buttons of [gates,laneBtns])buttons.forEach((b,i)=>b.setAttribute('aria-pressed',s.lane===i))
  }
  function nextGate(){
    const previous=s.lanes
    startRound(s)
    boost=0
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
    find('#advance').textContent=pace==='step'?'Advance':'Boost'
    find('.air-flight').focus({preventScroll:true})
    hud()
    if(s.lanes!==previous)notify('Fourth lane unlocked','#93edff')
    else if(s.answers>0&&s.answers%4===0)notify('Sector '+(1+s.answers/4),'#adceff')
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
    toastUntil=t+1.32
    if(!s.reduced)el.animate([{opacity:0,transform:'translate(-50%,10px)'},{opacity:1,transform:'translate(-50%,0)'}],{duration:165})
  }
  function resolve(){
    const result=scoreGate(s,records)
    logActivity('gate',mission,result.right)
    commit()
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
    const bonus=result.fresh?missions[mission].badge+' earned · +20 XP':result.reward?'Sector cleared · +10 credits included':''
    panel.innerHTML=`<strong>${result.right?'Correct · +'+result.points+' points · +'+result.credits+' credits':'Correct answer · '+s.options[s.correct]}</strong>
      <p>${s.why}</p>${bonus?'<b>'+bonus+'</b>':''}`
    find('#radar').textContent=result.over?'Out of lives':s.expired.length?s.expired.join(' + ')+' expired':s.combo?s.combo+' correct in a row':'Next gate ready'
    find('#advance').textContent=result.over?'Results':'Next gate'
    find('#advance').focus({preventScroll:true})
    delay=5.5
  }
  function move(amount){
    s.distance=Math.min(1,s.distance+amount)
    s.travel=s.answers+s.distance
    for(const item of s.items){
      if(item.done||s.distance+.00001<item.at)continue
      const event=takeItem(s,item)
      if(event){
        scene?.burst(s.lane,event[1])
        notify(...event)
      }
      markScanner()
      hud()
    }
    if(s.distance>=1)resolve()
  }
  function advance(){
    if(s.mode==='feedback'){
      if(s.last.over)finish()
      else nextGate()
    }else if(s.mode==='flying'){
      const target=s.items.find(item=>!item.done)?.at||1
      if(pace==='step')move(target-s.distance)
      else boost=target
    }
  }

  function tick(dt){
    if(s.mode==='countdown'){
      delay-=dt
      const el=find('#countdown')
      if(delay<=0){
        s.started=true
        s.mode='flying'
        el.hidden=true
        find('#advance').disabled=false
      }else{
        const n=String(Math.ceil(delay/.8))
        if(el.textContent!==n){
          el.textContent=n
          if(!s.reduced)el.animate([{transform:'scale(1.24)'},{transform:'scale(1)'}],{duration:220})
        }
      }
    }else if(s.mode==='flying'){
      s.seconds+=dt
      s.speed+=(targetSpeed(s)-s.speed)*(1-Math.exp(-dt*1.25))
      if(pace!=='step')s.peak=Math.max(s.peak,rules[pace]/gateSeconds(s))
      if(pace!=='step')move(boost>s.distance?Math.min(boost-s.distance,dt*1.25):dt/gateSeconds(s))
    }else if(s.mode==='feedback'&&pace!=='step'&&(delay-=dt)<=0){
      advance()
      if(!active)return
    }
    s.ship+=(s.lane-s.ship)*(1-Math.exp(-dt*14))
    const rate=find('#air-speed')
    const paceText=pace==='step'?'Steps':(rules[pace]/gateSeconds(s)).toFixed(2)+'×'
    if(rate.textContent!==paceText)rate.textContent=paceText
    if(t>=toastUntil&&find('#pickup').textContent)find('#pickup').textContent=''
    find('.air-distance i').style.transform='scaleX('+s.distance+')'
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
    else if((key===' '||key==='enter'&&s.mode==='feedback')&&e.target!==find('#land')){
      if(!e.repeat)advance()
    }else return
    e.preventDefault()
  }
  function scroll(){
    if(screen!=='menu')return
    const value=isReduced()?0:Math.min(90,scrollY*.21)
    if(value!==prevScroll)find('canvas').style.transform='translateY('+value+'px)'
    prevScroll=value
  }
  function onHide(){
    if(active)commit()
  }
  const visibility=new IntersectionObserver(items=>seen=items[0].isIntersecting)
  visibility.observe(root)
  const motion=new MutationObserver(()=>{
    if(isReduced()){
      pace='step'
      if(screen==='menu')find('#speed').value=pace
      if(active){
        s.pace=pace
        if(s.mode==='flying')find('#advance').textContent='Advance'
      }
    }
    scroll()
  })
  motion.observe(document.documentElement,{attributes:true,attributeFilter:['class']})
  root.addEventListener('click',navigate)
  root.addEventListener('keydown',keys)
  window.addEventListener('scroll',scroll,{passive:true})
  window.addEventListener('pagehide',onHide)
  show('menu',false)
  frame=requestAnimationFrame(animate)
  return ()=>{
    onHide()
    visibility.disconnect()
    motion.disconnect()
    window.removeEventListener('pagehide',onHide)
    window.removeEventListener('scroll',scroll)
    cancelAnimationFrame(frame)
    scene?.destroy()
  }
}
