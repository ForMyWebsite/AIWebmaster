import { modules, path, lessonKey, completed } from './course.js'
import { icon } from './icons.js'

// Group answers by the local calendar day, keeping only counts and the last
// outcome. Older completion IDs never acquire invented completion dates.
const activityKey='synapse.activity.v1'
const dayCode=date=>[date.getFullYear(),date.getMonth()+1,date.getDate()].map(n=>String(n).padStart(2,'0')).join('-')
const formatDay=new Intl.DateTimeFormat('en-US',{month:'long',day:'numeric',year:'numeric'})
const formatMonth=new Intl.DateTimeFormat('en-US',{month:'long',year:'numeric'})
const shortMonth=new Intl.DateTimeFormat('en-US',{month:'short'})
const countLabel=(n,name)=>n+' '+name+(n===1?'':'s')
const emptyDay=()=>({checks:{},flights:[0,0],lessons:[]})
let activityCache={}, activityTemporary=false

function activityWarning(){
  activityTemporary=true
  const note=globalThis.document?.querySelector('#storage-note')
  if(note)note.textContent='Learning activity could not be saved. New activity will last until you reload.'
}

function readActivity(){
  if(activityTemporary)return activityCache
  let raw
  try{raw=localStorage.getItem(activityKey)}
  catch{activityWarning();return activityCache}
  const validPair=v=>Array.isArray(v)&&[v[0],v[1]].every(n=>Number.isSafeInteger(n)&&n>=0)&&v[0]>=v[1]
  const safe={}
  try{
    for(const [stamp,value] of Object.entries(JSON.parse(raw)||{})){
      if(!/^\d{4}-\d{2}-\d{2}$/.test(stamp)||dayCode(new Date(stamp+'T12:00:00'))!==stamp||!value)continue
      const d=emptyDay()
      if(validPair(value.flights))d.flights=value.flights.slice(0,2)
      for(const [id,counts] of Object.entries(value.checks||{})){
        if(path.includes(id)&&validPair(counts)&&counts[0]&&typeof counts[2]==='boolean')d.checks[id]=counts.slice(0,3)
      }
      if(Array.isArray(value.lessons))d.lessons=[...new Set(value.lessons.filter(key=>path.includes(key)))]
      if(d.lessons.length||d.flights[0]||Object.keys(d.checks).length)safe[stamp]=d
    }
  }catch{/* Malformed records do not affect lesson or game data. */}
  activityCache=safe
  return safe
}
function writeActivity(days){
  activityCache=days
  try{
    localStorage.setItem(activityKey,JSON.stringify(days))
    activityTemporary=false
  }catch{activityWarning()}
}
export function resetActivity(){writeActivity({})}
export function hasActivity(){return Object.keys(readActivity()).length>0}

export function logActivity(type,id,correct=true,now=new Date()){
  if(type!=='gate'&&(!['lesson','check'].includes(type)||!path.includes(id)))return
  const days=readActivity()
  if(type==='lesson'&&Object.values(days).some(d=>d.lessons.includes(id)))return
  const d=days[dayCode(now)]??=emptyDay()
  if(type==='lesson')d.lessons.push(id)
  else{
    const counts=type==='gate'?d.flights:(d.checks[id]??=[0,0,false])
    counts[0]++
    if(correct)counts[1]++
    if(type==='check')counts[2]=Boolean(correct)
  }
  writeActivity(days)
}

// Ordinal days avoid counting a daylight saving transition as a missed day.
export function studyStreaks(days,today=new Date()){
  const stamp=dayCode(today)
  let previous=-Infinity,current=0,longest=0
  for(const key of Object.keys(days).filter(k=>k<=stamp).sort()){
    const day=Date.parse(key)/86400000
    current=day-previous===1?current+1:1
    previous=day
    longest=Math.max(longest,current)
  }
  if(Date.parse(stamp)/86400000-previous>1)current=0
  return {current,longest}
}

function checkHistory(days){
  const history={}
  for(const date of Object.keys(days).sort()){
    for(const [id,[attempts,right,last]] of Object.entries(days[date].checks)){
      const record=history[id]??={attempts:0,right:0}
      record.attempts+=attempts
      record.right+=right
      record.last=last
    }
  }
  return history
}

const lessonLevels=['New','Started','Retry','Complete']
function heatLegend(labels){
  return labels.map((label,i)=>`<span><i aria-hidden="true" data-level="${i}">${labels===lessonLevels?levelMark(i):''}</i>${label}</span>`).join('')
}
function levelMark(level){
  if(level===3)return icon('check')
  if(level===2)return icon('arrows-clockwise')
  if(level===1)return '<i></i>'
  return ''
}

export function moduleHeatmap(done){
  const history=checkHistory(readActivity())
  return `<section class="lesson-heat" aria-labelledby="lesson-heat-title">
    <div class="heat-intro">
      <h2 id="lesson-heat-title">Lesson heatmap</h2>
      <p>Select a number to open a lesson. Look for the retry symbol to revisit a question you missed.</p>
      <button type="button" class="text-link" data-open-glossary>${icon('book-open')}Open glossary</button>
    </div>
    <div class="heat-matrix">
      ${modules.map(m=>`<div class="heat-row">
        <div>${m.title}<span>${completed(m,done)} / ${m.lessons.length}</span></div>
        ${m.lessons.map((lesson,i)=>{
          const id=lessonKey(m,i),record=history[id]
          const level=done.has(id)?3:!record?0:record.last?1:2
          const summary=lessonLevels[level]+(record?' · '+record.right+' correct in '+countLabel(record.attempts,'attempt'):'')
          return `<a href="#/learn/${id}" data-level="${level}" data-heat-tip="${lesson.name} — ${summary}"
              aria-label="${m.title}, lesson ${i+1}, ${lesson.name}. ${summary}">${i+1}${levelMark(level)}</a>`
        }).join('')}
      </div>`).join('')}
      <div class="heat-scale">${heatLegend(lessonLevels)}</div>
    </div>
    <div class="heat-tip" aria-hidden="true" hidden></div>
  </section>`
}

// Each control already has a full accessible name, including the same details
// as the visual hint. Escape dismisses the hint without moving focus.
function bindHeatTips(area){
  const tip=area.querySelector('.heat-tip')
  const hide=()=>{tip.hidden=true}
  function show(e){
    const anchor=e.target.closest('[data-heat-tip]')
    if(!anchor||anchor.disabled||e.pointerType==='touch')return
    if(e.relatedTarget&&anchor.contains(e.relatedTarget))return
    const box=anchor.getBoundingClientRect(),parent=area.getBoundingClientRect()
    tip.textContent=anchor.dataset.heatTip
    tip.hidden=false
    const left=box.left-parent.left+(box.width-tip.offsetWidth)/2
    tip.style.left=Math.max(0,Math.min(left,parent.width-tip.offsetWidth-2))+'px'
    const clear=box.top-tip.offsetHeight> (document.querySelector('header')?.offsetHeight||0)+8
    tip.style.top=(clear?box.top-parent.top-tip.offsetHeight-7:box.bottom-parent.top+7)+'px'
  }
  area.addEventListener('pointerover',show)
  area.addEventListener('focusin',show)
  area.addEventListener('focusout',hide)
  area.addEventListener('pointerout',e=>{
    const anchor=e.target.closest('[data-heat-tip]')
    if(anchor&&!anchor.contains(e.relatedTarget))hide()
  })
  area.addEventListener('keydown',e=>{if(e.key==='Escape')hide()})
  return hide
}

export function bindHeatmap(root){
  const area=root.querySelector('.lesson-heat')
  if(area)bindHeatTips(area)
}

function dailyStats(day=emptyDay()){
  let checks=0,correct=day.flights[1]
  for(const [attempts,right] of Object.values(day.checks)){
    checks+=attempts
    correct+=right
  }
  return {answers:checks+day.flights[0],correct,lessons:day.lessons.length,gates:day.flights[0],checks}
}
function periodStats(days,prefix){
  const stats={active:0,lessons:0,answers:0}
  for(const [key,day] of Object.entries(days)){
    if(!key.startsWith(prefix))continue
    const data=dailyStats(day)
    stats.active++
    stats.lessons+=data.lessons
    stats.answers+=data.answers
  }
  return stats
}
function calendarDays(days,year,month,today,mini){
  const length=new Date(year,month+1,0).getDate()
  const offset=new Date(year,month,1).getDay()
  return Array.from({length},(_,i)=>{
    const date=new Date(year,month,i+1),stamp=dayCode(date)
    const {answers,lessons}=dailyStats(days[stamp])
    const level=answers>=10?4:answers>=6?3:answers>=3?2:answers>0?1:0
    const start=i===0?' style="grid-column:'+(offset+1)+'"':''
    const status=stamp>today?'future':level
    if(mini)return `<i${start} data-level="${status}"></i>`
    const detail=formatDay.format(date)+' · '+(stamp>today?'Upcoming':countLabel(answers,'answer')+' · '+countLabel(lessons,'lesson')+' completed')
    return `<button type="button" data-date="${stamp}"${start} data-level="${status}" data-heat-tip="${detail}"
       aria-label="${detail}" ${stamp===today?'aria-current="date"':''} ${stamp>today?'disabled':''}>${i+1}</button>`
  }).join('')
}
function annualView(days,year,today){
  return `<div class="activity-year">${Array.from({length:12},(_,month)=>{
    const first=new Date(year,month,1)
    const {active,lessons}=periodStats(days,dayCode(first).slice(0,7))
    const detail=formatMonth.format(first)+' · '+countLabel(active,'active day')+' · '+countLabel(lessons,'lesson')+' completed'
    return `<button type="button" data-month="${month}" aria-label="Open ${detail}" data-heat-tip="${detail}" ${dayCode(first)>today?'disabled':''}>
      <span>${shortMonth.format(first)}<small>${countLabel(active,'day')}</small></span>
      <span class="activity-mini" aria-hidden="true">${calendarDays(days,year,month,today,true)}</span></button>`
  }).join('')}</div>`
}
export function activityCalendar(){
  return `<section class="study-activity" aria-labelledby="activity-title">
    <div class="activity-heading">
      <h2 id="activity-title">Learning activity</h2>
      <div class="activity-modes" role="group" aria-label="Calendar view">
        <button type="button" data-period="month">Month</button><button type="button" data-period="year">Year</button>
      </div>
    </div>
    <div class="activity-layout">
      <div class="activity-chart">
        <div class="activity-date">
          <button type="button" data-step="-1">${icon('caret-left')}</button>
          <h3 aria-live="polite"></h3>
          <button type="button" data-step="1">${icon('caret-right')}</button>
          <button type="button" class="text-link" data-today>Today</button>
        </div>
        <div class="activity-plot"></div>
        <div class="heat-scale"><strong>Daily answers</strong>${heatLegend(['0','1–2','3–5','6–9','10+'])}</div>
      </div>
      <div class="activity-details">
        <dl class="activity-counts"></dl>
        <div class="activity-readout" role="status"></div>
        <p class="activity-note">Lesson checks and flight answers count, including retries. Answer each day to keep your streak. Earlier lessons without saved dates stay on your lesson map.</p>
      </div>
    </div>
    <div class="heat-tip" aria-hidden="true" hidden></div>
  </section>`
}

export function bindCalendar(root){
  const area=root.querySelector('.study-activity')
  if(!area)return
  const hideTip=bindHeatTips(area)
  const days=readActivity(), now=new Date(), today=dayCode(now)
  const first=Object.keys(days).sort()[0]||today
  const earliest=new Date(Math.min(now.getFullYear()-1,Number(first.slice(0,4))),0,1)
  const {current,longest}=studyStreaks(days,now)
  const plot=area.querySelector('.activity-plot')
  const readout=area.querySelector('.activity-readout')
  let year=now.getFullYear(),month=now.getMonth(),mode='month'
  function selectDay(stamp){
    const d=dailyStats(days[stamp])
    for(const button of plot.querySelectorAll('[data-date]')){
      const selected=button.dataset.date===stamp
      button.tabIndex=selected?0:-1
      button.setAttribute('aria-pressed',selected)
    }
    const text=days[stamp]?countLabel(d.checks,'lesson check')+' · '+countLabel(d.gates,'flight answer')+
      '<br>'+d.correct+' correct · '+countLabel(d.lessons,'lesson')+' completed':'No activity recorded on this day.'
    readout.innerHTML='<h3>'+formatDay.format(new Date(stamp+'T12:00:00'))+'</h3><p>'+text+'</p>'
  }
  function draw(){
    hideTip()
    const annual=mode==='year'
    const firstDay=new Date(year,month,1)
    const prefix=dayCode(firstDay).slice(0,annual?4:7)
    const stats=periodStats(days,prefix)
    area.querySelector('.activity-date h3').textContent=annual?String(year):formatMonth.format(firstDay)
    for(const button of area.querySelectorAll('[data-period]'))button.setAttribute('aria-pressed',button.dataset.period===mode)
    for(const button of area.querySelectorAll('[data-step]')){
      const previous=button.dataset.step==='-1'
      button.setAttribute('aria-label',(previous?'Previous ':'Next ')+mode)
      button.disabled=previous?(annual?year<=earliest.getFullYear():firstDay<=earliest):today.startsWith(prefix)
    }
    const metrics=[['Active days',stats.active],['Lessons finished',stats.lessons],['Current streak',countLabel(current,'day')],['Longest streak',countLabel(longest,'day')]]
    area.querySelector('.activity-counts').innerHTML=metrics.map(([label,value])=>`<div><dt>${label}</dt><dd>${value}</dd></div>`).join('')
    if(annual){
      plot.innerHTML=annualView(days,year,today)
      readout.innerHTML=`<h3>${countLabel(stats.answers,'answer')} in ${year}</h3><p>Choose a month to inspect individual days.</p>`
    }else{
      plot.innerHTML=`<div class="activity-month" role="group" aria-label="Days of the month. Use arrow keys to move between dates.">
        ${['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map(day=>'<span aria-hidden="true">'+day+'</span>').join('')}
        ${calendarDays(days,year,month,today,false)}</div>`
      const active=Object.keys(days).filter(key=>key.startsWith(prefix)&&key<=today).sort().at(-1)
      selectDay(today.startsWith(prefix)?today:active||dayCode(firstDay))
    }
  }
  area.addEventListener('click',e=>{
    const target=e.target.closest('button')
    if(!target||target.disabled)return
    const {date,period,step,month:index}=target.dataset
    if(date){
      selectDay(date)
      return
    }
    if(step){
      const move=new Date(year,month+(mode==='year'?12:1)*Number(step),1)
      year=move.getFullYear()
      month=move.getMonth()
    }else if(period)mode=period
    else if(index!==undefined){month=Number(index);mode='month'}
    else if(target.hasAttribute('data-today')){year=now.getFullYear();month=now.getMonth();mode='month'}
    if(year===now.getFullYear())month=Math.min(month,now.getMonth())
    draw()
    if(index!==undefined)plot.querySelector('[aria-pressed=true]')?.focus()
    if(target.disabled)area.querySelector('[data-step]:enabled')?.focus()
  })
  plot.addEventListener('keydown',e=>{
    if(!e.target.dataset.date)return
    const delta={ArrowUp:-7,ArrowDown:7,ArrowLeft:-1,ArrowRight:1}[e.key]
    if(!delta)return
    e.preventDefault()
    const buttons=[...plot.querySelectorAll('[data-date]:enabled')]
    const target=buttons[buttons.indexOf(e.target)+delta]
    if(target){selectDay(target.dataset.date);target.focus()}
  })
  draw()
}
