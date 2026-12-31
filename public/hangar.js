import {rankingCard,rankResult,readRanking} from './ranking.js'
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
export function arcadePage(records,fleet,rank=readRanking(null),type='free'){
  const aircraft=craftById(fleet.craft)
  return `<div class="air-home">
    <canvas aria-hidden="true"></canvas>
    <div class="air-content">
      <div class="air-intro">
        <h2 class="air-logo"><span>Signal</span> Run</h2>
        <p>Three AI topics. One flight. Steer through the right answer.</p>
      </div>
      <div class="air-balance">${money(fleet.credits)} <span>Flight credits</span></div>
      <div class="air-craft"><b>${aircraft.name}</b> ${fleet.owned.upgrade.includes(fleet.craft)?abilities[aircraft.power].name:aircraft.style}</div>
      <div class="air-picker">
        <div role="group" aria-label="Game mode" class="air-mode">
          <button type="button" data-mode="free" aria-pressed="${type==='free'}">${icon('arrows-clockwise')}Free Play</button>
          <button type="button" data-mode="ranked" aria-pressed="${type==='ranked'}">${icon('trophy')}Ranked</button>
        </div>
        <div class="air-record" aria-live="polite">
          <span id="mode-info">${modeDescription(type)}</span>
          <span>Best <b>${formatPoints(Math.max(fleet.best,...records.map(r=>r.best)))}</b> pts</span>
        </div>
        <button class="btn blue air-play" id="launch">${icon('play-fill')}<span>${launchText(type,rank)}</span></button>
        ${rankingCard(rank)}
      </div>
      <div class="air-links">
        ${[['garage','cube-focus','Garage'],['shop','circuitry','Shop'],['stats','chart-bar','Statistics'],['help','book-open','How to play']].map(([id,sym,name])=>`<button data-view="${id}">${icon(sym)}${name}</button>`).join('')}
      </div>
    </div>
  </div>`
}
export const launchText=(type,rank)=>type==='free'?'Start flight':rank.profile?'Play Ranked':'Set up Ranked'
export const modeDescription=type=>type==='free'?'Unlimited lives · No RP change':'3 lives · Land early for −15 RP'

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
        <div class="bay-model"><canvas tabindex="0" role="slider" aria-label="Rotate aircraft. Drag or use left and right arrows" aria-valuemin="0" aria-valuemax="359" aria-valuenow="0"></canvas>
          <div class="air-rotate"><button data-rotate="-1" aria-label="Rotate left">${icon('caret-left')}</button>Rotate<button data-rotate="1" aria-label="Rotate right">${icon('caret-right')}</button></div>
          <div class="bay-name"><span>${craft.style}</span><h3>${craft.name}</h3></div></div>
        <div class="bay-spec">
          <div>${icon('circuitry')} <strong>${ability.name}</strong> · ${upgraded?'Installed':'Upgrade available'}</div>
          <p>${ability.desc} With the upgrade, this activates on gates 1, 4, 7 and every third gate after that.</p>
          <div class="bay-paint"><span>Paint <b>${fleetGoods.skin.find(item=>item.id===look.skin).name}</b></span><span>Trail <b>${fleetGoods.trail.find(item=>item.id===look.trail).name}</b></span></div>
        </div>
      </div>
      <div class="bay-store">
        <div class="bay-tabs">${Object.entries(labels).map(([key,title])=>`<button data-part="${key}" aria-pressed="${key===type}">${title}</button>`).join('')}</div>
        <div class="bay-list ${type}">${fleetGoods[type].map((item,i)=>{
          const owned=fleet.owned[type].includes(item.id)
          const plane=airframes[i]
          const info=type==='craft'?plane.style:type==='upgrade'?plane.name:type==='skin'?'Airframe paint':'Engine trail'
          const perk=type==='craft'?abilities[plane.power].name+(fleet.owned.upgrade.includes(item.id)?' installed':' upgrade'):''
          const status=owned?(type==='upgrade'?'Installed':fleet[type]===item.id?'Equipped':'Owned'):money(item.price)
          return `<button data-item="${item.id}" aria-pressed="${item.id===id}">
            ${item.color?`<i style="--paint:${item.color}" class="swatch ${type}"></i>`:`<canvas class="plane-thumb" width="220" height="126" aria-hidden="true" data-model="${item.id}"></canvas>`}
            <span>${item.name}<small>${info}</small>${perk?`<small class="bay-perk">${perk}</small>`:''}</span>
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
      ['Best flight',formatPoints(Math.max(fleet.best,...records.map(r=>r.best)))],['Accuracy',accuracy(total('correct'),total('answered'))],['Correct answers',total('correct')+'/'+total('answered')],['Best streak',fleet.streak],
      ['Flights',fleet.games],['Air time',Math.floor(fleet.time/60000)+'m '+Math.floor(fleet.time/1000%60)+'s'],['Furthest flight',(fleet.meters/1000).toFixed(2)+' km'],['Peak pace',fleet.peak?(fleet.peak/100).toFixed(2)+'×':'—'],
      ['Credits earned',formatPoints(fleet.earned)],['Aircraft',fleet.owned.craft.length+'/'+airframes.length],['Crystals',fleet.crystals],['Free boxes',fleet.boxes]
    ])}
    <div class="bay-columns">
      <div><h3>Accuracy by topic</h3>
        <p>${ordered.length>1&&ordered[0].correct/ordered[0].answered>ordered.at(-1).correct/ordered.at(-1).answered?
        'Strongest so far · '+missions[ordered[0].i].name+'. Practice '+missions[ordered.at(-1).i].name+' next.':'Select a topic to review the related lesson.'}</p>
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
        <p>Tap a gate or pickup, swipe sideways or steer with A / D, the arrow keys or 1–4. The highlighted runway lane shows where your aircraft is. Steer early enough to cross the lane divider before you reach the striped gate line.</p>
        <p>Press C or use the camera button to switch between chase and cockpit views. The right cockpit display shows the gate distance, estimated arrival time and a map of upcoming objects.</p>
        <h3>Read the approach</h3>
        <p>The top clock counts down to the answer gate. Below the runway, a second clock tracks the next object. The strip marks each box with a gold square, each crystal with a blue diamond and each hazard with a red triangle. An arrow at the edge points to a lane outside your view.</p>
        <p>Flights mix model basics, study tools and responsible use. Speed rises with every gate. A fourth lane opens on the next gate at ${rules.fourthLane} points.</p>
        <h3>Free Play or Ranked</h3>
        <p>Free Play has unlimited lives. Land whenever you want a report. Ranked starts with three lives. Each wrong answer costs one life, even with a shield. After your last life, review your rank change against a simulated leaderboard.</p>
        <p>Landing early or leaving an active Ranked flight costs 15 RP, down to zero. Only completed Ranked results can raise RP. Flight credits are separate.</p>
        <h3>Collect flight credits</h3>
        <p>Crystals give 20 points and 2 credits. A red hazard costs up to 25 points. Each correct answer gives 100 points and 8 credits. Consecutive correct answers give 2 extra credits and a rising bonus of 10 to 50 points.</p>
        <p>Reach a new 500-point milestone for 10 credits. Earn another 10 credits for getting three or more of four questions right in the same topic. Each topic tracks groups of four across flights and awards a badge and 20 XP the first time you pass.</p>
      </div>
      <div><h3>Power up your aircraft</h3><p>Fly into a free mystery box to activate one of these abilities until the gate. Aircraft upgrades activate on the first gate and every third gate after it. Different powers work together.</p>
      ${Object.values(abilities).map(a=>`<div class="bay-title">${icon('circuitry')}<div>${a.name}<small>${a.desc}</small></div></div>`).join('')}
      <p>Spend earned credits in the shop on specific aircraft, paint, trails and upgrades. Power boxes only appear in flight.</p></div>
    </div>
  </div>`
}

export function reportView(fleet,s,records){
  const unlocked=earnedTitles(fleet).filter((item,i)=>item[2]&&!s.initialTitles[i])
  const modeTitle=s.type==='ranked'?'Ranked':'Free Play'
  const message=s.last?.over?'Flight over':s.answers&&s.hits===s.answers?'Perfect accuracy':'Flight complete'
  const mistakes=s.missed
  return `<div class="bay debrief">
    ${cockpitNav(message,fleet.credits)}
    <div class="bay-score"><div><span>${modeTitle} · Flight score</span><h3>${formatPoints(s.score)} <small>pts</small></h3>
      <p>Personal best · ${formatPoints(Math.max(fleet.best,...records.map(r=>r.best)))} points</p></div>
      <div class="actions"><button class="btn blue" data-view="play">${icon('play-fill')}Play again</button><button class="btn light" data-view="menu">Main menu</button></div>
    </div>
    ${rankResult(s.rankResult)}
    ${flightNumbers([['Correct',s.hits],['Missed',s.answers-s.hits],['Accuracy',accuracy(s.hits,s.answers)],['Credits','+'+s.credits],['Distance',s.travel.toFixed(2)+' km'],['Streak',s.longest],['Crystals',s.crystals],['Boxes',s.boxes]])}
    <div class="bay-earnings">
    ${s.won.map(badge=>`<div>${icon('medal')}${badge} earned · +20 XP</div>`).join('')}
    ${s.milestone?`<div>${icon('trophy')}${500*s.milestone} points reached · +${10*s.milestone} credits included</div>`:''}
    ${unlocked.map(([title])=>`<div>${icon('seal-check')}${title} earned</div>`).join('')}
    </div>
    ${mistakes.length?`<h3>Review your answers</h3>${mistakes.map(item=>`<article class="flight-review"><h4>${item.question}</h4><p><b>${item.answer}.</b> ${item.why}</p><a class="text-link" href="#/learn/${item.lesson}">Review lesson ${icon('caret-right')}</a></article>`).join('')}`:
    `<p>${s.answers?'You cleared every gate you reached.':'Try again when you’re ready.'}</p>`}
    <button class="bay-swap" data-view="shop">Visit the shop ${icon('caret-right')}</button>
  </div>`
}
