import { modules, loadProgress, lessonKey } from './course.js'
import { bindLab } from './lab.js'
import { mountMotion } from './motion.js'
import { icon } from './icons.js'
import { routes, header, footer, homepage, catalog, lessonPage, checkResult, labPage,
  glossaryPage, bindGlossary, progressPage, referencesPage, notFound } from './pages.js'

const main=document.querySelector('main')
const topbar=document.querySelector('header')
document.querySelector('footer').innerHTML=footer
const key='synapse.lessons.v1'
const storageError=()=>{document.querySelector('#storage-note').textContent='Browser storage is unavailable. Changes will only last until you reload.'}
let done=new Set()
try {
  done=loadProgress(localStorage.getItem(key))
  localStorage.setItem(key,JSON.stringify([...done]))
} catch {storageError()}
function save(){
  try{localStorage.setItem(key,JSON.stringify([...done]))}catch{storageError()}
}
function bindLesson(m,i){
  const form=main.querySelector('#check')
  const lesson=m.lessons[i]
  const feedback=form.querySelector('#feedback')
  form.addEventListener('change',()=>{feedback.textContent=''})
  form.onsubmit=e=>{
    e.preventDefault()
    if(Number(new FormData(form).get('choice'))!==lesson.answer){
      feedback.textContent='Try again. '+lesson.hint
      feedback.className='hint'
      return
    }
    const id=lessonKey(m,i)
    const fresh=!done.has(id)
    done.add(id)
    save()
    const current=main.querySelector('.lesson-link[aria-current="step"] .ordinal')
    if(current)current.outerHTML=icon('check-circle-fill','passed')+'<span class="sr-only">Complete</span>'
    form.querySelector('button').hidden=true
    form.querySelector('fieldset').disabled=true
    form.querySelector('.meta').textContent='Quick check  /  Completed'
    feedback.className='correct'
    feedback.innerHTML=checkResult(m,i,done,fresh)
    feedback.querySelector('a').focus({preventScroll:true})
    feedback.scrollIntoView({block:'nearest'})
  }
}
function bindProgress(){
  const modal=main.querySelector('dialog')
  main.querySelector('#reset').onclick=()=>modal.showModal()
  modal.onclose=()=>{
    if(modal.returnValue==='reset'){
      done.clear(); save(); render()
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
  if(e.key==='Escape'&&topbar.classList.contains('open')){
    menuOpen(false)
    topbar.querySelector('#menu').focus()
  }
})
document.addEventListener('click',e=>{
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
  const parts=location.hash.replace(/^#\/?/,'').split('/')
  let page=parts[0]||'home'
  const section=modules.find(m=>m.id===parts[1])
  const index=Number(parts[2])-1
  const labValid=['classifier','prompt','evidence',undefined].includes(parts[1])
  let view,bind
  if(parts.length>(page==='learn'?3:page==='lab'?2:1))page='missing'
  switch(page){
    case 'home':view=homepage(done);break
    case 'modules':view=catalog(done);break
    case 'learn':
      if(section?.lessons[index]){view=lessonPage(section,index,done);bind=()=>bindLesson(section,index)}
      break
    case 'lab':if(labValid){view=labPage(parts[1]);bind=()=>bindLab(main)} break
    case 'glossary':view=glossaryPage();bind=()=>bindGlossary(main);break
    case 'progress':view=progressPage(done);bind=bindProgress;break
    case 'references':view=referencesPage();break
  }
  topbar.classList.remove('open')
  topbar.innerHTML=header(page)
  main.innerHTML=view||notFound()
  main.dataset.page=page in routes || page==='learn'?page:'missing'
  document.title=(page==='home'&&view?'Artificial Intelligence for Students':main.querySelector('h1').textContent)+' | Synapse'
  const description=main.querySelector('.hero p, .banner p, .intro')
  if(description)document.querySelector('meta[name="description"]').content=description.textContent
  if(!first){window.scrollTo(0,0);main.focus({preventScroll:true})}
  bind?.()
  const pause=main.querySelector('.pause')
  pause.onclick=mountMotion(paused=>{
    const text=paused?'Play motion':'Pause motion'
    pause.title=text
    pause.setAttribute('aria-label',text)
    pause.innerHTML=icon(paused?'play-fill':'pause-fill')
  })
}
window.addEventListener('storage',e=>{
  if(e.key===key||e.key===null){
    done=loadProgress(e.newValue)
    if(['home','progress','modules'].includes(main.dataset.page))render(true)
  }
})
window.addEventListener('hashchange',()=>render())
render(true)
