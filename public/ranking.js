import { icon } from './icons.js'

// The division thresholds, crest palettes and marks are all fixed. The roster
// uses the same data as the pilot card and the post-flight report.
const rankTiers=[
  ['Bronze',0,'#ffb581','#a45129','M30 35l12-7 12 7v5l-12-6-12 6z'],
  ['Silver',140,'#e0edff','#687e9e','M30 31l12-6 12 6v5l-12-6-12 6zm0 9 12-6 12 6v5l-12-6-12 6z'],
  ['Gold',260,'#ffe687','#c8780f','M42 22l4 9 10 1-7 7 2 10-9-5-9 5 2-10-7-7 10-1z'],
  ['Platinum',410,'#9fffee','#159b93','M42 21l12 9-12 20-12-20zm0 7-5 4 5 9 5-9z'],
  ['Diamond',600,'#9ee6ff','#2474df','M42 19l5 12 10 4-10 4-5 13-5-13-10-4 10-4z'],
  ['Elite',830,'#c3b2ff','#7144ef','M29 26l11 10v12L29 37zm26 0L44 36v12l11-11zm-13-7 6 6-6 7-6-7z'],
  ['Master',1100,'#ffa8cc','#c02b78','M28 32l11-4 3-10 3 10 11 4-9 6 3 12-8-7-8 7 3-12z'],
  ['Grandmaster',1420,'#ff9881','#e13629','M42 18l6 10-6 9-6-9zM28 28l14 14 14-14-4 14-10 9-10-9z'],
  ['Apex',1800,'#fff5c2','#ff9d20','M26 26l10 7 6-15 6 15 10-7-5 15H31zm6 18h20l-10 7z']
].map(([name,min,light,shade,mark],index)=>({name,min,light,shade,mark,index}))
const rankStartingRP=100
const rankLabel=n=>n.toLocaleString('en-US')
const rankSigned=n=>(n>0?'+':'')+rankLabel(n)
const rankAccuracy=(hits,answers)=>answers?Math.round(hits*100/answers)+'%':'—'
const rankSafe=text=>String(text).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[ch])
const rankNumber=n=>Number.isSafeInteger(n)&&n>=0?n:0
const rankTier=rp=>rankTiers.findLast(t=>rp>=t.min)||rankTiers[0]
const rankSettled=new WeakMap()

// A reproducible field of 216 fictional pilots. Ties favor the local player.
const rankRoster=(()=>{
  const calls=['Orbit','Dusk','Comet','Arctic','Solar','Aero','Mist','Delta','North','Cloud','Lunar','Sky','Ruby','Reef','Frost','Swift','Quiet','Indigo','Jet','Silver','Ember','Polar','Zenith','Cobalt']
  const suffix=['Kite','Runner','Scout','Wing','Pilot','Glider','Finch','Racer','Fox']
  return rankTiers.flatMap((tier,t)=>calls.map((_,i)=>{
    const prefix=calls[(i*7)%calls.length],tail=suffix[(t+i)%suffix.length]
    const width=(rankTiers[t+1]?.min??2040)-tier.min
    const rp=tier.min+Math.floor(((i+5*t)%calls.length+.35+(i*3+t)%5/10)*width/calls.length)
    return {name:prefix+' '+tail,username:(prefix+(i%2?'_':'')+tail+(i%3?'':t+1)).toLowerCase(),rp}
  })).sort((a,b)=>b.rp-a.rp)
})()
function rankPosition(rp){
  return 1+rankRoster.filter(pilot=>pilot.rp>rp).length
}
function profileFields(name,username){
  name=typeof name==='string'?name.trim().replace(/ +/g,' '):''
  username=typeof username==='string'?username.trim():''
  const errors={}
  if(name.length<2||name.length>22||!/^\p{L}[\p{L}\p{M}\p{N} '\u2019-]+$/u.test(name)){
    errors.name='Start with a letter. Use 2–22 letters, numbers, spaces, hyphens or apostrophes.'
  }
  if(!/^[a-z][a-z0-9_]{2,15}$/i.test(username)){
    errors.username='Start with a letter. Use 3–16 English letters, digits or underscores.'
  }else if(rankRoster.some(pilot=>pilot.username===username.toLowerCase())){
    errors.username='A simulated pilot already uses this username. Try a different one.'
  }
  return {errors,profile:Object.keys(errors).length?null:{name,username}}
}

function rankMetrics(s){
  const answers=rankNumber(s.answers),hits=Math.min(answers,rankNumber(s.hits))
  const speed=Number.isFinite(s.speed)?Math.round(Math.min(2.7,Math.max(1,s.speed))*100)/100:1
  const abandoned=typeof s.abandoned==='boolean'?s.abandoned:(s.lives??3-answers+hits)>0
  return {answers,hits,speed,score:rankNumber(s.score),longest:Math.min(hits,rankNumber(s.longest)),abandoned}
}
function rankState(profile,rp,history){
  return {profile,rp,history,position:profile?rankPosition(rp):null,tier:rankTier(rp).name}
}
export function readRanking(raw){
  let data
  try{data=JSON.parse(raw)}catch{}
  const {profile}=profileFields(data?.profile?.name,data?.profile?.username)
  if(!profile)return rankState(null,rankStartingRP,[])
  const history=[]
  if(Array.isArray(data.history)){
    for(const entry of data.history){
      if(!Number.isSafeInteger(entry?.at)||entry.at<=0||entry.at>8640000000000000)continue
      const prior=rankNumber(entry.prior),rp=rankNumber(entry.rp)
      history.push({...rankMetrics(entry),at:entry.at,prior,rp})
    }
  }
  const rp=Number.isSafeInteger(data.rp)&&data.rp>=0?data.rp:history.at(-1)?.rp??rankStartingRP
  return rankState(profile,rp,history)
}

// The early landing fee matches the maximum possible loss on a normal finish.
// Credits, purchases and lesson XP never enter this calculation.
function rankingBreakdown(run){
  if(run.abandoned)return [['Early landing',-15]]
  const values=[
    ['Round cost',-15],
    ['Accuracy · '+rankAccuracy(run.hits,run.answers),Math.round(13*run.hits/Math.max(1,run.answers))],
    ['Flight score · '+rankLabel(run.score),Math.min(14,Math.floor(run.score/225))],
    ['Questions · '+run.answers,Math.min(18,Math.floor(run.answers/2))],
    ['Longest streak · '+run.longest,Math.min(10,run.longest)],
    ['Difficulty · '+run.speed.toFixed(2)+'×',Math.min(10,Math.floor(6*(run.speed-1)+.0001))]
  ]
  if(values.reduce((sum,row)=>sum+row[1],0)===0)values.push(['Accuracy tiebreak',run.hits*2>=run.answers?1:-1])
  return values
}
export function settleRanking(rank,s){
  if(!rank.profile||s.type==='free'||s.mode==='free')return null
  if(rankSettled.has(s))return rankSettled.get(s)
  const run=rankMetrics(s)
  const prior=rank.rp
  const change=rankingBreakdown(run).reduce((sum,row)=>sum+row[1],0)
  const rp=Math.min(Number.MAX_SAFE_INTEGER,Math.max(0,prior+change))
  const result={...run,prior,rp,at:Date.now()}
  rank.history.push(result)
  rank.rp=rp
  rank.tier=rankTier(rp).name
  rank.position=rankPosition(rp)
  rankSettled.set(s,result)
  return result
}

function rankEmblem(tier){
  const layers=1+Math.floor(tier.index/3)
  const wings=Array.from({length:layers},(_,i)=>`<path transform="translate(${i*4} ${i*9})" fill="${i%2?'var(--metal)':'var(--glint)'}" d="M2 20 24 26 28 36 10 30zM82 20 60 26 56 36 74 30z"/>`).join('')
  return `<svg class="rank-crest" aria-hidden="true" viewBox="0 0 84 72" style="--glint:${tier.light};--metal:${tier.shade}">
    ${wings}
    <path fill="var(--metal)" d="M42 5 69 18 63 48 42 68 21 48 15 18z"/>
    <path fill="var(--glint)" d="M42 5 15 18 21 48 24 45 21 21 42 11 63 21 69 18zM64 38 62 49 42 68 42 59z"/>
    <path fill="#09142b" d="M42 11 63 21 58 45 42 59 26 45 21 21z"/>
    <path fill="var(--metal)" opacity=".36" d="M42 11 63 21 58 45 42 59z"/>
    <path fill="var(--glint)" fill-rule="evenodd" d="${tier.mark}"/>
    ${tier.index>=6?'<path fill="var(--glint)" d="M30 7 26 0 37 5zm24 0 4-7-11 5z"/>':''}
  </svg>`
}
function rankProgress(rp){
  const tier=rankTier(rp),next=rankTiers[tier.index+1]
  return next?`<div class="rank-advance"><div aria-hidden="true"><i style="width:${100*(rp-tier.min)/(next.min-tier.min)}%"></i></div>
    <span>${rankLabel(next.min-rp)} RP to ${next.name}</span></div>`:'<div class="rank-advance">Top tier reached</div>'
}
function rankMovement(result){
  if(!result)return 'First flight pending'
  const before=rankPosition(result.prior),after=rankPosition(result.rp)
  const diff=Math.abs(before-after)
  return diff?`<span class="${after<before?'rank-plus':'rank-minus'}">#${before} → #${after} · ${after<before?'Up':'Down'} ${diff}</span>`:'Position held at #'+after
}
function rankRules(){
  return `<details class="rank-rules"><summary>How ranking points work</summary>
    <p>Start with ${rankStartingRP} ranking points (RP). Only Ranked changes your RP. Spend flight credits in the shop. RP is never spent.</p>
    <p>A ranked flight costs 15 RP. Reach zero lives to earn the following back.</p>
    <ul><li>Accuracy earns 13 times your fraction correct, rounded to the nearest point.</li>
      <li>Every 225 flight points earn 1 RP, up to 14.</li><li>Every two questions earn 1 RP, up to 18.</li>
      <li>Your best correct streak adds 1 RP per answer, up to 10.</li>
      <li>Each full sixth of a speed increase above 1× adds 1 RP, up to 10.</li></ul>
    <p>A tied result gains 1 RP at 50% accuracy or better and loses 1 otherwise. The balance stops at zero. Landing early always costs 15 RP, even before the first question. Ties on the board favor you.</p>
  </details>`
}
function rankChange(change){
  return `<strong class="${change>0?'rank-plus':change<0?'rank-minus':''}">${rankSigned(change)} RP</strong>`
}
function rankPointsTable(result){
  const parts=rankingBreakdown(result)
  const excess=result.rp-result.prior-parts.reduce((n,row)=>n+row[1],0)
  if(excess)parts.push(['Zero RP limit',excess])
  return `<div class="rank-calc">${parts.map(([key,n])=>`<div><span>${key}</span>${rankChange(n)}</div>`).join('')}</div>`
}
export function rankResult(result){
  if(!result)return ''
  const {prior,rp}=result
  const tier=rankTier(rp),was=rankTier(prior)
  return `<section class="rank-report">
    <div class="rank-result-top">
      ${rankEmblem(tier)}
      <div><h3>${was.index===tier.index?tier.name:was.name+' → '+tier.name} · ${rankChange(rp-prior)}</h3>
        <p>${rankLabel(prior)} RP → ${rankLabel(rp)} RP</p></div>
      <div><p>${rankMovement(result)}</p>${rankProgress(rp)}</div>
    </div>
    ${result.abandoned?'<p>You landed before losing all three lives. Early landings cost 15 RP and earn no rank bonuses.</p>':''}
    ${rankPointsTable(result)}
    <button type="button" class="bay-swap" data-view="leaderboard">Simulated leaderboard ${icon('caret-right')}</button>
  </section>`
}
export function rankingCard(rank){
  const tier=rankTier(rank.rp)
  const label=rank.profile?`${tier.name} · ${rankLabel(rank.rp)} RP`:'View pilot standings'
  return `<button type="button" class="rank-card" data-view="leaderboard">
    ${rankEmblem(tier)}<span>${label}<small>${rank.profile?'#'+rankPosition(rank.rp)+' · ':''}Simulated leaderboard</small></span>${icon('caret-right')}
  </button>`
}
function rankHeader(title){
  return `<div class="bay-top"><button type="button" class="bay-back" data-view="menu">${icon('caret-left')}Menu</button>
    <h2 tabindex="-1">${title}</h2></div>`
}
export function profilePage(rank){
  return `<div class="bay rank-bay">${rankHeader('Pilot profile')}
    <div class="rank-enroll">
      <div class="rank-intro">${rankEmblem(rankTier(rank.rp))}
        <h3>Fly Ranked</h3>
        <p>Start in Bronze with ${rankStartingRP} RP. Compete against 216 simulated pilots. Your profile and history stay in this browser.</p>
        <p>Three missed answers end a run. Landing early costs 15 RP, down to zero.</p>
      </div>
      <form class="rank-form" novalidate>
        <h3>Choose your pilot name</h3>
        <p>Use an alias. Keep your real name and school private.</p>
        <label for="rank-name">Display name</label>
        <input id="rank-name" name="alias" autocomplete="off" required maxlength="22" placeholder="Blue Horizon" aria-describedby="rank-name-error">
        <span id="rank-name-error" role="alert"></span>
        <label for="rank-username">Username</label>
        <input id="rank-username" name="handle" autocapitalize="none" autocomplete="off" spellcheck="false" required maxlength="16" placeholder="blue_horizon" aria-describedby="rank-username-error rank-alias-note">
        <span id="rank-username-error" role="alert"></span>
        <p id="rank-alias-note">Unique on this local board. Use 3–16 letters, digits or underscores, starting with a letter.</p>
        <button type="submit" class="btn blue">${icon('play-fill')}Create profile and fly</button>
      </form>
    </div>${rankRules()}
  </div>`
}
function rankOverview(rank){
  if(!rank.profile)return `<section class="rank-id">
    ${rankEmblem(rankTiers[0])}
    <h3>Your first rank</h3><p>Start in Bronze with 100 RP. Create a local profile to add yourself to the board.</p>
    <button type="button" data-view="profile" class="btn blue">Create profile</button>
  </section>`
  const tier=rankTier(rank.rp),rows=rank.history,last=rows.at(-1)
  const total=key=>rows.reduce((sum,entry)=>sum+entry[key],0)
  const best=key=>rows.reduce((max,entry)=>Math.max(max,entry[key]),0)
  const facts=[['Best flight',rankLabel(best('score'))+' pts'],['Peak RP',rankLabel(Math.max(rankStartingRP,rank.rp,best('rp')))],['Ranked flights',rankLabel(rows.length)],['Accuracy',rankAccuracy(total('hits'),total('answers'))],['Best streak',rankLabel(best('longest'))]]
  return `<section class="rank-id">
    <div class="rank-identity">${rankEmblem(tier)}<div><h3>${rankSafe(rank.profile.name)}</h3><p>@${rankSafe(rank.profile.username)}</p></div></div>
    <div class="rank-division" style="--glint:${tier.light}"><b>${tier.name}</b><strong>${rankLabel(rank.rp)} RP</strong></div>
    ${rankProgress(rank.rp)}
    <div class="rank-place">#${rankPosition(rank.rp)} <small>of ${rankRoster.length+1}</small></div>
    <p>${rankMovement(last)}${last?' · '+rankChange(last.rp-last.prior):''}</p>
    <dl>${facts.map(([label,value])=>`<div><dt>${label}</dt><dd>${value}</dd></div>`).join('')}</dl>
  </section>`
}
function rankStandings(rank){
  const pilots=rankRoster.slice()
  if(rank.profile)pilots.splice(rankPosition(rank.rp)-1,0,{...rank.profile,rp:rank.rp,local:true})
  return pilots
}
function rankTable(rank,nearby,page){
  const pilots=rankStandings(rank)
  const size=nearby?9:12
  const start=nearby?Math.max(0,Math.min(rankPosition(rank.rp)-5,pilots.length-size)):page*size
  const visible=pilots.slice(start,start+size)
  return `<table class="rank-table"><caption class="sr-only">Simulated standings · positions ${start+1} to ${start+visible.length}</caption>
    <thead><tr><th scope="col">#</th><th scope="col">Pilot</th><th scope="col">Tier</th><th scope="col">RP</th></tr></thead>
    <tbody>${visible.map((pilot,i)=>{
      const tier=rankTier(pilot.rp)
      return `<tr${pilot.local?' class="rank-local"':''}>
        <td>${start+i+1}</td>
        <th scope="row">${rankSafe(pilot.name)}${pilot.local?'<b>You</b>':''}<small>@${rankSafe(pilot.username)}</small></th>
        <td><span class="rank-type" style="--glint:${tier.light}">${rankEmblem(tier)}<span>${tier.name}</span></span></td>
        <td>${rankLabel(pilot.rp)}</td></tr>`
    }).join('')}</tbody></table>
    ${nearby?'':rankPager(page,size,pilots.length)}`
}
function rankPager(page,size,count){
  const pages=Math.ceil(count/size)
  if(pages<2)return ''
  return `<div class="rank-pager">
    <button type="button" data-turn="-1" ${page===0?'disabled':''} aria-label="Previous page">${icon('caret-left')}</button>
    <span>Page ${page+1} of ${pages}</span>
    <button type="button" data-turn="1" ${page+1>=pages?'disabled':''} aria-label="Next page">${icon('caret-right')}</button>
  </div>`
}
function rankHistory(rank,page){
  if(!rank.history.length)return '<p class="rank-empty">Finish a Ranked flight to see the results and RP breakdown here.</p>'
  const rows=rank.history.slice().reverse().slice(page*8,page*8+8)
  const dates=new Intl.DateTimeFormat('en-US',{month:'short',day:'numeric',year:'numeric',hour:'numeric',minute:'2-digit'})
  return rows.map((run,i)=>`<details class="rank-row">
    <summary>
      <span>Flight ${rank.history.length-page*8-i} · ${run.abandoned?'Landed early':rankLabel(run.score)+' pts'}
        <small>${dates.format(run.at)}</small></span>
      <span>${rankChange(run.rp-run.prior)}<small>${rankLabel(run.rp)} RP</small></span>
    </summary>
    <p>${run.hits} of ${run.answers} correct · ${rankMovement(run)}</p>
    ${rankPointsTable(run)}
  </details>`).join('')+rankPager(page,8,rank.history.length)
}
function rankLadder(rank){
  return rankTiers.map(tier=>`<div class="rank-ladder" style="--glint:${tier.light}">
    ${rankEmblem(tier)}<strong>${tier.name}${rank.profile&&tier===rankTier(rank.rp)?' · You':''}</strong><span>${rankLabel(tier.min)} RP</span>
  </div>`).join('')
}
function renderRankTab(rank,tab,page){
  if(tab==='history')return rankHistory(rank,page)
  if(tab==='tiers')return rankLadder(rank)
  return rankTable(rank,tab==='nearby',page)
}
export function leaderboardPage(rank){
  const tabs=rank.profile?{nearby:'Nearby',all:'All pilots',history:'History',tiers:'Tiers'}:{all:'All pilots',tiers:'Tiers'}
  return `<div class="bay rank-bay">
    ${rankHeader('Leaderboard')}
    <div class="rank-grid">
      <aside>${rankOverview(rank)}${rankRules()}</aside>
      <section>
        <p class="rank-caption">Local standings · The 216 computer pilots and their scores are simulated. Your profile stays in this browser.</p>
        <div class="bay-tabs" role="group" aria-label="Leaderboard views">
          ${Object.entries(tabs).map(([key,name],i)=>`<button type="button" data-rank-tab="${key}" aria-pressed="${i===0}">${name}</button>`).join('')}
        </div>
        <div class="rank-results">${renderRankTab(rank,Object.keys(tabs)[0],0)}</div>
        <span role="status" class="sr-only rank-status"></span>
      </section>
    </div>
  </div>`
}

export function bindRanking(root,rank,save,onReady){
  const form=root.querySelector('.rank-form')
  if(form){
    form.onsubmit=e=>{
      e.preventDefault()
      const name=form.elements.alias,username=form.elements.handle
      const {errors,profile}=profileFields(name.value,username.value)
      for(const field of [name,username]){
        const error=errors[field.id.slice(5)]
        field.setAttribute('aria-invalid',String(Boolean(error)))
        form.querySelector('#'+field.id+'-error').textContent=error||''
      }
      if(!profile){(errors.name?name:username).focus();return}
      if(rank.profile)return
      Object.assign(rank,rankState(profile,rankStartingRP,[]))
      save()
      onReady()
    }
    return
  }
  const list=root.querySelector('.rank-results')
  if(!list)return
  const tabs=[...root.querySelectorAll('[data-rank-tab]')]
  let current=tabs[0],page=0
  function render(){
    const tab=current.dataset.rankTab
    list.innerHTML=renderRankTab(rank,tab,page)
    root.querySelector('.rank-status').textContent=current.textContent+', page '+(page+1)
  }
  tabs.forEach(button=>button.onclick=()=>{
    if(button===current)return
    current=button
    for(const b of tabs)b.setAttribute('aria-pressed',String(b===current))
    page=0
    render()
  })
  list.onclick=e=>{
    const turn=e.target.closest('[data-turn]')
    if(!turn||turn.disabled)return
    page+=Number(turn.dataset.turn)
    render()
    const next=list.querySelector('[data-turn="'+turn.dataset.turn+'"]:enabled')||list.querySelector('[data-turn]:enabled')
    next?.focus({preventScroll:true})
    current.scrollIntoView({block:'start'})
  }
}
