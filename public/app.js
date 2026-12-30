import { modules, loadProgress, lessonKey } from './course.js'
import { bindLab } from './lab.js'
import { mountMotion } from './motion.js'
import { readRanking } from './ranking.js'
import { bindArcade } from './arcade.js'
import { readRecords, garageKey, readFleet } from './fleet.js'
import { bindStudy, bindDrawer, openGlossary } from './study.js'
import { bindHeatmap, bindCalendar, logActivity, resetActivity } from './activity.js'
import { bindHome, bindBoard } from './explore.js'
import { icon } from './icons.js'
import { routes, header, footer, homepage, catalog, lessonPage, checkResult, labPage,
  progressPage, referencesPage, notFound, gamePage, askQuestion, bindCatalog } from './pages.js'

const main=document.querySelector('main')
const topbar=document.querySelector('header')
document.querySelector('footer').innerHTML=footer
bindDrawer(document.querySelector('footer'))
const key='synapse.lessons.v1'
const storageError=()=>{document.querySelector('#storage-note').textContent='Browser storage is unavailable. Changes will only last until you reload.'}
const rankKey='synapse.ranking.v1'
let rank=readRanking(null)
const gameKey='synapse.flights.v1'
let done=new Set(), records=readRecords(null), fleet=readFleet(null), unmountGame
try {
  done=loadProgress(localStorage.getItem(key))
  records=readRecords(localStorage.getItem(gameKey))
  rank=readRanking(localStorage.getItem(rankKey))
  fleet=readFleet(localStorage.getItem(garageKey))
  localStorage.setItem(key,JSON.stringify([...done]))
} catch {storageError()}
function save(){
  try{localStorage.setItem(key,JSON.stringify([...done]))}catch{storageError()}
}
function saveGame(){
  try{
    localStorage.setItem(gameKey,JSON.stringify(records))
    localStorage.setItem(garageKey,JSON.stringify(fleet))
    localStorage.setItem(rankKey,JSON.stringify(rank))
  }catch{storageError()}
}
function bindLesson(m,i){
  const form=main.querySelector('#check')
  const lesson=m.lessons[i]
  const id=lessonKey(m,i)
  let current=0
  bindStudy(main,m,i)
  form.addEventListener('change',()=>{form.querySelector('#feedback').textContent=''})
  form.onsubmit=e=>{
    e.preventDefault()
    const feedback=form.querySelector('#feedback')
    const q=lesson.questions[current]
    if(form.querySelector('fieldset').disabled)return
    const choice=new FormData(form).get('choice')
    if(choice===null)return
    const correct=Number(choice)===q.answer
    logActivity('check',id,correct)
    if(!correct){
      feedback.textContent='Try again. '+q.hint
      feedback.className='hint'
      return
    }
    form.querySelector('button[type=submit]').hidden=true
    form.querySelector('fieldset').disabled=true
    feedback.className='correct'
    if(current<lesson.questions.length-1){
      feedback.innerHTML=`<h3>${icon('check-circle-fill')}Correct</h3><p>${q.why}</p>
        <div class="actions"><button type="button" class="btn blue">Next question ${icon('caret-right')}</button></div>`
      const next=feedback.querySelector('button')
      next.onclick=()=>{
        current++
        form.innerHTML=askQuestion(lesson,current,done.has(id))
        form.querySelector('legend').focus({preventScroll:true})
        form.scrollIntoView({block:'center'})
      }
      next.focus({preventScroll:true})
    }else{
      const fresh=!done.has(id)
      if(fresh)logActivity('lesson',id)
      done.add(id)
      save()
      const marker=main.querySelector('.lesson-link[aria-current="step"] .ordinal')
      if(marker)marker.outerHTML=icon('check-circle-fill','passed')+'<span class="sr-only">Complete</span>'
      form.querySelector('.meta').textContent='3 of 3 correct  /  Lesson complete'
      feedback.innerHTML=checkResult(m,i,done,fresh)
      feedback.querySelector('a').focus({preventScroll:true})
    }
    feedback.scrollIntoView({block:'nearest'})
  }
}
function bindReferences(){
  const input=main.querySelector('#source-search')
  const items=[...main.querySelectorAll('#source-list article')]
  input.oninput=()=>{
    let count=0
    const query=input.value.toLowerCase().trim()
    items.forEach(el=>{
      el.hidden=!el.textContent.toLowerCase().includes(query)
      if(!el.hidden)count++
    })
    main.querySelector('#source-count').textContent=count?count+' of '+items.length+' sources':'No matches. Try another topic.'
  }
  input.oninput()
}
function bindProgress(){
  bindBoard(main,done)
  bindCalendar(main)
  const modal=main.querySelector('dialog')
  main.querySelector('#reset').onclick=()=>modal.showModal()
  modal.onclose=()=>{
    if(modal.returnValue==='reset'){
      done.clear();records=readRecords(null);fleet=readFleet(null);rank=readRanking(null);resetActivity();save();saveGame();render()
    }
  }
}

function menuOpen(open) {
  const menu=topbar.querySelector('#menu')
  topbar.classList.toggle('open',open)
  menu.setAttribute('aria-expanded',String(open))
  menu.setAttribute('aria-label',open?'Close menu':'Open menu')
  menu.innerHTML=icon(open?'x':'list')
}
document.addEventListener('keydown',e=>{
  const glossary=document.querySelector('#study-glossary[open]')
  if(e.key==='Escape'&&glossary){
    e.preventDefault()
    glossary.close()
    return
  }
  if(e.key==='Escape'&&topbar.classList.contains('open')){
    menuOpen(false)
    topbar.querySelector('#menu').focus()
  }
})
document.addEventListener('click',e=>{
  if(e.target.closest('[data-open-glossary]'))openGlossary()
  if(e.target.closest('#menu')) {
    const opening=!topbar.classList.contains('open')
    menuOpen(opening)
    if (opening) topbar.querySelector('nav a').focus()
  } else if(topbar.classList.contains('open')) menuOpen(false)
  if(e.target.closest('a.skip')){
    e.preventDefault()
    main.focus()
  }
  const link=e.target.closest('a[href^="#/"]')
  if(link && link.hash===(location.hash||'#/') && !e.ctrlKey && !e.metaKey && !e.shiftKey){
    e.preventDefault()
    main.focus({preventScroll:true})
    window.scrollTo(0,0)
  }
})
document.addEventListener('focusin',e=>{
  if(!topbar.contains(e.target)&&topbar.classList.contains('open'))menuOpen(false)
})
function render(first=false) {
  document.querySelector('#study-glossary[open]')?.close()
  unmountGame?.();unmountGame=null
  const parts=location.hash.replace(/^#\/?/,'').split('/')
  let page=parts[0]||'home'
  const section=modules.find(m=>m.id===parts[1])
  const index=Number(parts[2])-1
  const labValid=['classifier','prompt','evidence','tokens',undefined].includes(parts[1])
  let view,bind
  if(parts.length>(page==='learn'?3:['game','lab'].includes(page)?2:1))page='missing'
  switch(page){
    case 'home':view=homepage(done,records);bind=()=>bindHome(main,done);break
    case 'modules':view=catalog(done);bind=()=>{bindCatalog(main);bindHeatmap(main,done)};break
    case 'learn':
      if(section?.lessons[index]){view=lessonPage(section,index,done);bind=()=>bindLesson(section,index)}
      break
    case 'lab':if(labValid){view=labPage(parts[1]);bind=()=>bindLab(main)} break
    case 'game':
      if(parts[1]===undefined||/^[123]$/.test(parts[1])){
        view=gamePage()
        bind=()=>{unmountGame=bindArcade(main,records,fleet,rank,saveGame)}
      }
      break
    case 'glossary':
      history.replaceState(null,'','#/modules')
      page='modules'
      view=catalog(done)
      bind=()=>{bindCatalog(main);bindHeatmap(main,done);openGlossary()}
      break
    case 'progress':view=progressPage(done,records,!!rank.profile||fleet.games>0);bind=bindProgress;break
    case 'references':view=referencesPage();bind=bindReferences;break
  }
  topbar.classList.remove('open')
  topbar.innerHTML=header(page)
  main.innerHTML=view||notFound()
  main.dataset.page=page in routes || page==='learn'?page:'missing'
  document.title=(page==='home'&&view?'Artificial Intelligence for Students':main.querySelector('h1').textContent)+' | Synapse'
  if(page==='game')document.querySelector('meta[name="description"]').content='Pilot a plane through AI questions, collect credits, and upgrade your aircraft in Signal Run.'
  const description=main.querySelector('.hero p, .banner p, .intro')
  if(description)document.querySelector('meta[name="description"]').content=description.textContent
  if(!first){window.scrollTo(0,0);main.focus({preventScroll:true})}
  mountMotion()
  bind?.()
}
window.addEventListener('storage',e=>{
  if(e.key===key||e.key===null)done=loadProgress(e.newValue)
  else if(e.key===gameKey){
    records.splice(0,records.length,...readRecords(e.newValue))
  }else if(e.key===rankKey){
    Object.assign(rank,readRanking(e.newValue))
  }else if(e.key===garageKey){
    Object.assign(fleet,readFleet(e.newValue))
  }else if(e.key!=='synapse.activity.v1')return
  if(e.key===null){records=readRecords(null);fleet=readFleet(null);rank=readRanking(null)}
  if(['home','progress','modules'].includes(main.dataset.page))render(true)
})
window.addEventListener('hashchange',()=>render())
render(true)
