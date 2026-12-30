import { icon } from './icons.js'
import { missions, airframes, abilities, fleetGoods, earnedTitles } from './fleet.js'
import { rules } from './run.js'

export const formatPoints=n=>n.toLocaleString('en-US')
export const accuracy=(correct,total)=>total?Math.round(correct/total*100)+'%':'—'
export function money(n){
  return `<span class="air-money"><i aria-hidden="true"></i>${formatPoints(n)} <span class="sr-only">credits</span></span>`
}
const craftById=id=>airframes.find(c=>c.id===id)
function cockpitNav(title,balance){
  return `<div class="bay-top"><button class="bay-back" data-view="menu">${icon('caret-left')}<span>Menu</span></button>
    <h2 tabindex="-1">${title}</h2>${money(balance)}</div>`
}
export function arcadePage(records,fleet,index=0,pace='cruise'){
  const aircraft=craftById(fleet.craft)
  return `<div class="air-home">
    <canvas aria-hidden="true"></canvas>
    <div class="air-content">
      <div class="air-intro">
        <h2 class="air-logo"><span>Signal</span> Run</h2>
        <p>Collect crystals. Dodge hazards. Fly through the right answer.</p>
      </div>
      <div class="air-balance">${money(fleet.credits)} <span>Flight credits</span></div>
      <div class="air-craft"><b>${aircraft.name}</b> ${fleet.owned.upgrade.includes(fleet.craft)?abilities[aircraft.power].name:aircraft.style}</div>
      <div class="air-picker">
        <label>Mission<select id="mission">${missions.map((m,i)=>`<option value="${i}" ${i===index?'selected':''}>${m.name}</option>`).join('')}</select></label>
        <label>Flight speed<select id="speed">${[['cruise','Cruise'],['sprint','Sprint'],['step','Step by step · untimed']].map(([id,title])=>`<option value="${id}" ${id===pace?'selected':''}>${title}</option>`).join('')}</select></label>
        <div class="air-record">${missionDetail(records,index)}</div>
        <button class="btn blue air-play" id="launch">${icon('play-fill')}Play</button>
      </div>
      <div class="air-links">
        ${[['garage','cube-focus','Garage'],['shop','circuitry','Shop'],['stats','chart-bar','Statistics'],['help','book-open','How to play']].map(([id,sym,name])=>`<button data-view="${id}">${icon(sym)}${name}</button>`).join('')}
      </div>
    </div>
  </div>`
}
export function missionDetail(records,i){
  return `<span>${icon('medal')}${missions[i].badge} · ${records[i].gates>=3?'Earned':records[i].gates+'/4'}</span><span>Best <b>${formatPoints(records[i].best)}</b> pts</span>`
}

export function vehicleBay(fleet,shop,look,type){
  const craft=craftById(look.craft)
  const upgraded=fleet.owned.upgrade.includes(craft.id)
  const ability=abilities[craft.power]
  const ownsCraft=fleet.owned.craft.includes(craft.id)
  const id=type==='upgrade'?craft.id:look[type]
  const chosen=fleetGoods[type].find(item=>item.id===id)
  const has=fleet.owned[type].includes(id)
  const locked=type==='upgrade'&&!ownsCraft
  const labels={craft:'Aircraft',skin:'Skins',trail:'Trails',upgrade:'Upgrades'}
  const action=locked?'View aircraft':has?(type==='upgrade'?'Installed':fleet[type]===id?'Equipped':'Equip '+chosen.name):shop?'Buy for '+chosen.price+' credits':'View in shop'
  const inactive=has&&(type==='upgrade'||fleet[type]===id)||!has&&!locked&&shop&&chosen.price>fleet.credits
  return `<div class="bay">
    ${cockpitNav(shop?'Shop':'Garage',fleet.credits)}
    <div class="bay-grid">
      <div class="bay-preview">
        <div class="bay-model"><canvas aria-hidden="true"></canvas>
          <div class="bay-name"><span>${craft.style}</span><h3>${craft.name}</h3></div></div>
        <div class="bay-spec">
          <div>${icon('circuitry')} <strong>${ability.name}</strong> · ${upgraded?'Installed':'Upgrade available'}</div>
          <p>${ability.desc} With the upgrade, this activates on gates 1, 4, 7 and every third gate after that.</p>
          <div class="bay-paint"><span>Paint <b>${fleetGoods.skin.find(item=>item.id===look.skin).name}</b></span><span>Trail <b>${fleetGoods.trail.find(item=>item.id===look.trail).name}</b></span></div>
        </div>
      </div>
      <div class="bay-store">
        <div class="bay-tabs">${Object.entries(labels).map(([key,title])=>`<button data-part="${key}" aria-pressed="${key===type}">${title}</button>`).join('')}</div>
        <div class="bay-list">${fleetGoods[type].map((item,i)=>{
          const owned=fleet.owned[type].includes(item.id)
          const info=type==='craft'?abilities[item.power].name+' upgrade':type==='upgrade'?airframes[i].name:type==='skin'?'Airframe paint':'Engine trail'
          const status=owned?(type==='upgrade'?'Installed':fleet[type]===item.id?'Equipped':'Owned'):money(item.price)
          return `<button data-item="${item.id}" aria-pressed="${item.id===id}">
            ${item.color?`<i style="--paint:${item.color}" class="swatch ${type}"></i>`:icon(type==='craft'?'cube-focus':'circuitry')}
            <span>${item.name}<small>${info}</small></span>
            <span class="bay-tag">${status}</span></button>`
        }).join('')}</div>
        <p class="bay-note">${locked?'Unlock the '+craft.name+' before installing this upgrade.':!has&&chosen.price>fleet.credits?'Earn '+(chosen.price-fleet.credits)+' more credits in flight.':type==='upgrade'?'Upgrades activate automatically on the matching aircraft.':type==='craft'?'Each aircraft has its own upgrade. All fly at the same base speed.':'Use this look on any of your aircraft.'}</p>
        <button class="btn blue" id="fit" ${inactive?'disabled':''}>${action}</button>
        <button class="bay-swap" data-view="${shop?'garage':'shop'}">${shop?'Open garage':'Open shop'}${icon('caret-right')}</button>
        <p class="bay-announcement" role="status"></p>
      </div>
    </div>
    <dialog aria-labelledby="purchase-heading"><h3 id="purchase-heading">Buy ${type==='upgrade'?craft.name+' · ':''}${chosen.name}?</h3>
      <p>Spend ${chosen.price} flight credits. You’ll have ${Math.max(fleet.credits-chosen.price,0)} left.</p>
      <form method="dialog" class="actions"><button class="btn light" autofocus>Cancel</button><button class="btn blue" value="buy">Confirm purchase</button></form>
    </dialog>
  </div>`
}
function flightNumbers(rows){
  return `<dl class="flight-numbers">${rows.map(([key,value])=>`<div><dt>${key}</dt><dd>${value}</dd></div>`).join('')}</dl>`
}
export function statistics(fleet,records){
  const total=field=>fleet.performance.reduce((sum,m)=>sum+m[field],0)
  const ordered=fleet.performance.map((item,i)=>({...item,i})).filter(r=>r.answered).sort((a,b)=>b.correct/b.answered-a.correct/a.answered)
  return `<div class="bay">
    ${cockpitNav('Statistics',fleet.credits)}
    ${flightNumbers([
      ['Best flight',formatPoints(Math.max(...records.map(r=>r.best)))],['Accuracy',accuracy(total('correct'),total('answered'))],['Correct answers',total('correct')+'/'+total('answered')],['Best streak',fleet.streak],
      ['Flights',fleet.games],['Air time',Math.floor(fleet.time/60000)+'m '+Math.floor(fleet.time/1000%60)+'s'],['Furthest flight',(fleet.meters/1000).toFixed(2)+' km'],['Peak pace',fleet.peak?(fleet.peak/100).toFixed(2)+'×':'—'],
      ['Credits earned',formatPoints(fleet.earned)],['Aircraft',fleet.owned.craft.length+'/4'],['Crystals',fleet.crystals],['Free boxes',fleet.boxes]
    ])}
    <div class="bay-columns">
      <div><h3>Mission accuracy</h3>
        <p>${ordered.length>1&&ordered[0].correct/ordered[0].answered>ordered.at(-1).correct/ordered.at(-1).answered?
        'Strongest so far · '+missions[ordered[0].i].name+'. Practice '+missions[ordered.at(-1).i].name+' next.':'Fly a mission to practice. Choose its name to review the topic.'}</p>
        ${missions.map((m,i)=>`<a href="#/learn/${m.route}">${m.name} · ${fleet.performance[i].correct}/${fleet.performance[i].answered} <b>${accuracy(fleet.performance[i].correct,fleet.performance[i].answered)} ${icon('caret-right')}</b></a>`).join('')}
        <a class="text-link" href="#/progress">My progress ${icon('chart-bar')}</a></div>
      <div><h3>Achievements</h3>${earnedTitles(fleet).map(([title,goal,earned])=>`<div class="bay-title ${earned?'acquired':''}">${icon(earned?'seal-check':'medal')}<div>${title} · ${earned?'Earned':'Locked'}<small>${goal}</small></div></div>`).join('')}</div>
    </div>
  </div>`
}
export function howToFly(fleet){
  return `<div class="bay">
    ${cockpitNav('How to play',fleet.credits)}
    <div class="bay-columns">
      <div><h3>Steer through the answer</h3>
        <p>Tap a gate, swipe, use A and D, press the arrow keys or pick a lane with 1–4. You can change your mind until you cross the line. At ${rules.fourthLane} points, the next question gets a fourth lane.</p>
        <p>Space boosts to the next object. Enter continues after an explanation. Choose Step by step to advance only when ready. Three wrong answers end your flight. Select Land to finish early and keep your earnings.</p>
        <h3>Collect flight credits</h3>
        <p>Crystals give 20 points and 2 credits. A red hazard costs up to 25 points. Each correct answer gives 100 points and 8 credits. Consecutive correct answers give 2 extra credits and a rising bonus of 10 to 50 points.</p>
        <p>Reach a new 500-point milestone for 10 credits. Answer three or more of a sector’s four questions correctly for another 10 credits. The first successful sector in each mission earns its badge and 20 XP.</p>
      </div>
      <div><h3>Power up your aircraft</h3><p>Fly into a free mystery box to activate one of these abilities until the gate. Aircraft upgrades activate on the first gate and every third gate after it. Different powers work together.</p>
      ${Object.values(abilities).map(a=>`<div class="bay-title">${icon('circuitry')}<div>${a.name}<small>${a.desc}</small></div></div>`).join('')}
      <p>Spend earned credits in the shop on specific aircraft, paint, trails and upgrades. Power boxes only appear in flight.</p></div>
    </div>
  </div>`
}

export function reportView(fleet,s,records){
  const unlocked=earnedTitles(fleet).filter((item,i)=>item[2]&&!s.initialTitles[i])
  const mission=missions[s.index]
  const message=s.last?.over?'Flight over':s.answers&&s.hits===s.answers?'Perfect accuracy':'Flight complete'
  const mistakes=[...new Map(s.missed.map(item=>[item.question,item])).values()]
  return `<div class="bay debrief">
    ${cockpitNav(message,fleet.credits)}
    <div class="bay-score"><div><span>${mission.name} · Flight score</span><h3>${formatPoints(s.score)} <small>pts</small></h3>
      <p>Personal best · ${formatPoints(records[s.index].best)} points</p></div>
      <div class="actions"><button class="btn blue" data-view="play">${icon('play-fill')}Play again</button><button class="btn light" data-view="menu">Main menu</button></div>
    </div>
    ${flightNumbers([['Correct',s.hits],['Missed',s.answers-s.hits],['Accuracy',accuracy(s.hits,s.answers)],['Credits','+'+s.credits],['Distance',s.travel.toFixed(2)+' km'],['Streak',s.longest],['Crystals',s.crystals],['Boxes',s.boxes]])}
    <div class="bay-earnings">
    ${s.bonusXP?`<div>${icon('medal')}${mission.badge} earned · +20 XP</div>`:''}
    ${s.milestone?`<div>${icon('trophy')}${500*s.milestone} points reached · +${10*s.milestone} credits included</div>`:''}
    ${unlocked.map(([title])=>`<div>${icon('seal-check')}${title} earned</div>`).join('')}
    </div>
    ${mistakes.length?`<h3>Review your answers</h3>${mistakes.map(item=>`<article class="flight-review"><h4>${item.question}</h4><p><b>${item.answer}.</b> ${item.why}</p><a class="text-link" href="#/learn/${item.lesson}">Review lesson ${icon('caret-right')}</a></article>`).join('')}`:
    `<p>${s.answers?'You cleared every gate you reached.':'Choose a flight speed from the menu to try again.'}</p>`}
    <button class="bay-swap" data-view="shop">Visit the shop ${icon('caret-right')}</button>
  </div>`
}
