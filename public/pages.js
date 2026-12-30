import { modules, path, completed, nextKey, lessonKey, score } from './course.js'
import { glossary, sources } from './resources.js'
import { icon } from './icons.js'
import { renderLab } from './lab.js'

import { homeSections, dashboard } from './explore.js'
import { arcadePage, gameXP, gameBadges, readRecords } from './arcade.js'
import { videos } from './videos.js'

export const routes={home:'Home',modules:'Modules',lab:'AI Lab',game:'Signal Run',glossary:'Glossary',references:'References',progress:'My progress'}
export const url = key => '#/'+(key==='home'?'':key)
const logo=`<a class="wordmark" href="#/" aria-label="Synapse home"><img src="assets/mark.svg" width="40" height="40" alt="">synapse</a>`
function nav(current,footer=false){
  return Object.entries(routes).filter(([id])=>footer||id!=='progress')
    .map(([id,name])=>`<a href="${url(id)}" ${current===id?'aria-current="page"':''}>${name}</a>`).join('')
}
export function header(page) {
  return `<div class="bar">${logo}
    <nav aria-label="Main" id="navigation">${nav(page==='learn'?'modules':page)}</nav>
    <div class="utilities"><a class="btn blue progress-link" href="#/progress" ${page==='progress'?'aria-current="page"':''}>
      ${icon('chart-bar')}<span>My progress</span></a>
    <button type="button" id="menu" aria-expanded="false" aria-controls="navigation" aria-label="Open menu">${icon('list')}</button></div>
  </div>`
}
export const footer=`<div class="bar">${logo}<nav aria-label="Footer">${nav('',true)}</nav><label class="motion-setting"><input id="reduce" type="checkbox">Reduce animation</label></div>`

function start(done){
  const key=nextKey(done)
  return `<a class="btn blue" href="${key?'#/learn/'+key:'#/progress'}">${key?(done.size?'Resume learning':'Start learning'):'View results'}${icon('caret-right')}</a>`
}
function banner(title,lead='',label=''){
  return `<section class="banner">
    <canvas aria-hidden="true" data-field="banner"></canvas>
    <div class="wrap banner-inner">${label?`<div class="meta">${label}</div>`:''}<h1>${title}</h1>${lead?`<p>${lead}</p>`:''}</div>
  </section>`
}
const status = n=> n===5? 'Completed' : n? n+'/5 complete' : '5 lessons'
const openModule=(m,done)=>'#/learn/'+lessonKey(m,Math.max(0,m.lessons.findIndex((_,i)=>!done.has(lessonKey(m,i)))))
export function homepage(done,records=readRecords(null)) {
  return `<section class="hero">
    <canvas aria-hidden="true" data-field="arc"></canvas>
    <div class="hero-copy wrap">
      <div class="kicker">${icon('graduation-cap')} Grades 9–12</div>
      <h1>Artificial Intelligence<br>for Students</h1>
      <p>See how AI learns, experiment in four interactive labs, and test your skills in a flight game.</p>
      <div class="actions">${start(done)}<a href="#/game" class="btn light">${icon('play-fill')}Play Signal Run</a></div>
    </div>
    
  </section>
  <section class="path-section">
    <div class="wrap split">
      <div class="path-copy">
        <h2>Learning modules</h2>
        <p>Choose a topic. Answer three questions in each lesson to earn 10 XP.</p>
        <div class="module-list">${modules.map(m=>`
          <a href="${openModule(m,done)}" class="module-row">
            ${icon(m.symbol)}
            <div><h3>${m.title}</h3><p>${m.summary}</p></div>
            <span class="count">${status(completed(m,done))}</span>${icon('caret-right')}
          </a>`).join('')}
        </div>
      </div>
      <div class="globe"><canvas aria-hidden="true" data-field="sphere"></canvas>
        <a href="#/progress" class="mini-score">
          <div>${icon('trophy')}<span>My progress</span><strong>${score(done)+gameXP(records)} XP</strong></div>
          <progress aria-label="Completed lessons" max="15" value="${done.size}"></progress>
          <span>${done.size} of 15 lessons complete</span>
        </a>
      </div>
    </div>
  </section>${homeSections(done)}`
}
const moduleLink=(m,i,done,selected=false)=>{
  const key=lessonKey(m,i)
  return `<a class="lesson-link" href="#/learn/${key}" ${selected?'aria-current="step"':''}>
    ${done.has(key)?icon('check-circle-fill','passed')+'<span class="sr-only">Complete</span>':`<span class="ordinal">${i+1}</span>`}
    <span>${m.lessons[i].name}</span>${icon('caret-right')}</a>`
}
export function catalog(done){
  return banner('Learning modules','Explore 15 video lessons. Finish the five lessons in any module to earn its badge.')+`<div class="wrap catalog content"><div class="catalog-row"><label class="searchbox">${icon('magnifying-glass')}<input type="search" aria-label="Find a lesson" id="lesson-search" placeholder="Find a lesson" maxlength="80"></label><label><input id="unread" type="checkbox"> Unfinished only</label><p id="catalog-count" role="status"></p></div>${modules.map(m=>`
    <section class="subject">
      <div>${icon(m.symbol,'big')}<h2>${m.title}</h2><p>${m.summary}</p>
        <a class="text-link" href="#/lab/${m.tool}">${icon('flask')}${m.link}</a>
      </div>
      <div>
        <div class="meta subject-meta">${completed(m,done)} of 5 lessons complete</div>
        ${m.lessons.map((_,i)=>moduleLink(m,i,done)).join('')}
      </div>
    </section>`).join('')}</div>`
}
export function bindCatalog(root) {
  const input=root.querySelector('#lesson-search'), unread=root.querySelector('#unread')
  function filter(){
    let n=0
    root.querySelectorAll('.subject').forEach((subject,j)=>{
      let shown=0
      subject.querySelectorAll('.lesson-link').forEach((a,k)=>{
        const m=modules[j],l=m.lessons[k]
        const haystack=[m.title,l.name,l.intro,...l.sections.flat()].join(' ').toLowerCase()
        a.hidden=!!(unread.checked&&a.querySelector('.passed'))||!haystack.includes(input.value.toLowerCase().trim())
        if(!a.hidden)shown++
      })
      subject.hidden=!shown
      n+=shown
    })
    root.querySelector('#catalog-count').textContent=n?n+' of 15 lessons':'No lessons found. Try another search or show completed lessons.'
  }
  input.oninput=unread.onchange=filter
  filter()
}
function videoLesson(key){
  const video=videos[key]
  return `<section class="lesson-video">
    <div class="meta">Video · ${video.by}</div>
    <h2>${video.title}</h2>
    <p>${video.focus}</p>
    <div class="video-spot"><button class="btn blue" type="button" data-video="${video.id}">${icon('play-fill')}Load video</button></div>
    <small>Loads YouTube on request. If the player is blocked, <a target="_blank" rel="noopener noreferrer" href="https://www.youtube.com/watch?v=${video.id}">open the video on YouTube</a>.</small>
  </section>`
}
export function askQuestion(lesson,n,passed){
  const item=lesson.questions[n]
  return `<div class="meta">Question ${n+1} of ${lesson.questions.length} &nbsp; / &nbsp; ${passed?'Review':'10 XP for all three'}</div>
    <fieldset><legend tabindex="-1">${item.question}</legend>
    ${item.options.map((answer,j)=>`<label><input type="radio" name="choice" value="${j}" required><span>${answer}</span></label>`).join('')}
    </fieldset>
    <div id="feedback" role="status" aria-live="polite"></div>
    <button type="submit" class="btn blue">Check answer</button>`
}
export function lessonPage(m,i,done) {
  const lesson=m.lessons[i]
  return banner(lesson.name,'',m.title+' &nbsp;/&nbsp; Lesson '+(i+1)+' of 5')+`
    <div class="wrap content reading">
      <aside><a class="text-link back" href="#/modules">${icon('caret-left')}All modules</a>
        <h2>${m.title}</h2>${m.lessons.map((_,index)=>moduleLink(m,index,done,index===i)).join('')}
        <a class="text-link" href="#/lab/${m.tool}">${icon('flask')}${m.link}</a>
      </aside>
      <article><p class="intro">${lesson.intro}</p>
        ${lesson.sections.map(([title,text])=>`<h2>${title}</h2><p>${text}</p>`).join('')}
        <blockquote>${lesson.example}</blockquote>
        ${videoLesson(lessonKey(m,i))}
        <form id="check" class="check">${askQuestion(lesson,0,done.has(lessonKey(m,i)))}</form>
        <div class="actions lesson-end"><a class="text-link" href="#/references">Lesson sources</a>
        <a class="text-link" href="#/glossary">Glossary</a></div>
      </article>
    </div>`
}
export function checkResult(m,i,done,newAward) {
  const earned = newAward && completed(m,done)===m.lessons.length
  const next=nextKey(done)
  const forward=path[path.indexOf(lessonKey(m,i))+1]
  const key=forward&&!done.has(forward)?forward:next
  return `<h3>${icon('check-circle-fill')}Correct${newAward?' · +10 XP':''}</h3>
    <p>${m.lessons[i].questions.at(-1).why}</p>
    ${earned?`<p class="earned">${icon('medal')}Badge earned &nbsp;·&nbsp; ${m.badge}</p>`:''}
    <div class="actions"><a class="btn blue" href="${key?'#/learn/'+key:'#/progress'}">${key?'Next lesson':'View progress'}${icon('caret-right')}</a>
    ${key?'<a class="text-link" href="#/progress">My progress</a>':''}</div>`
}
export const gamePage=records=>banner('Signal Run','Pilot a ship through four AI decisions. Choose a lane, collect diamonds and earn a badge for each mission.','Flight arcade')+arcadePage(records)
export const labPage = tool=>banner('AI Lab','Test a classifier, build a prompt, evaluate evidence or explore a word prediction model.')+`<section class="wrap content lab-wrap">${renderLab(tool)}</section>`
export function glossaryPage(){
  return banner('AI glossary','Look up a term or explore the vocabulary in each module.')+`
  <section class="wrap content dictionary">
    <div class="flash">
      <div><span class="meta">Flashcards</span><h2 id="flash-term"></h2><p id="flash-def" aria-live="polite"></p></div>
      <div class="actions"><button class="btn blue" id="reveal">Show definition</button><button id="another" class="btn light">Next term</button></div>
    </div>
    <div class="filters">
      <label>Search terms and definitions<div class="searchbox">${icon('magnifying-glass')}<input type="search" id="search" placeholder="Try “token”" maxlength="90"></div></label>
      <label>Module<select id="filter"><option value="all">All modules</option>${modules.map(m=>`<option value="${m.id}">${m.title}</option>`).join('')}</select></label>
    </div>
    <p id="count" role="status"></p>
    <dl></dl>
    <button class="btn light" id="clear" hidden>Clear filters</button>
  </section>`
}
export function bindGlossary(main){
  const input=main.querySelector('#search'), filter=main.querySelector('#filter'),clear=main.querySelector('#clear')
  let list=[],card=0
  const front=main.querySelector('#flash-term'),back=main.querySelector('#flash-def'),reveal=main.querySelector('#reveal')
  function draw(){
    main.querySelector('.flash').hidden=!list.length
    if(!list.length)return
    front.textContent=list[card][0]
    back.textContent='How would you explain this term to a friend?'
    reveal.textContent='Show definition'
    reveal.setAttribute('aria-expanded','false')
    main.querySelector('#another').disabled=list.length===1
  }
  reveal.onclick=()=>{
    if(reveal.getAttribute('aria-expanded')==='true')return draw()
    back.textContent=list[card][1]
    reveal.textContent='Hide definition'
    reveal.setAttribute('aria-expanded','true')
  }
  main.querySelector('#another').onclick=()=>{card=(card+1)%list.length;draw()}
  function refresh(){
    const q=input.value.trim().toLowerCase()
    const terms=glossary.filter(([term,def,id])=>(filter.value==='all'||filter.value===id)&&(term+' '+def).toLowerCase().includes(q))
    list=terms;card=0;draw()
    main.querySelector('#count').textContent=terms.length?terms.length+(terms.length===1?' term':' terms'):'No terms found. Try a shorter search or another module.'
    main.querySelector('dl').innerHTML=terms.map(([term,def])=>`<div><dt>${term}</dt><dd>${def}</dd></div>`).join('')
    clear.hidden=!!terms.length
  }
  input.oninput=filter.onchange=refresh
  clear.onclick=()=>{input.value='';filter.value='all';refresh();input.focus()}
  refresh()
}
export function progressPage(done,records=readRecords(null)) {
  const total=modules.filter(m=>completed(m,done)===m.lessons.length).length
  return banner('My progress','Track lesson checks and flight records. Earn up to 150 XP from lessons and 60 XP from Signal Run.')+`
    <div class="content wrap progress">
      <section class="totals">
        <div><strong>${score(done)+gameXP(records)}</strong> / 210 XP</div>
        <div><strong>${done.size}</strong> / 15 lessons</div>
        <div><strong>${total+gameBadges(records)}</strong> / 6 badges</div>
        ${done.size<15?start(done):'<a class="btn blue" href="#/modules">Review lessons</a>'}
      </section>
      <progress max="15" value="${done.size}" aria-label="Total lessons completed"></progress>
      ${dashboard(done,records)}
      <h2>${done.size===15?'All modules complete':'Module badges'}</h2>
      ${modules.map(m=>{
        const n=completed(m,done)
        return `<a href="${openModule(m,done)}" class="module-row ${n===5?'won':''}">${icon(n===5?'seal-check':'medal')}
          <div><h3>${m.badge}</h3><p>${m.title} · ${n}/5 lessons</p></div>
          <span class="count">${n===5?'Earned':n*10+' / 50 XP'}</span>${icon('caret-right')}</a>`
      }).join('')}
      <div class="reset-row"><p>Progress is stored only in this browser on this device. Clearing site data will erase it.</p>
        <button class="text-link" id="reset" ${done.size||records.some(r=>r.best||r.gates)?'':'disabled'}>Reset progress</button>
      </div>
      <dialog aria-labelledby="reset-title">
        <h2 id="reset-title">Reset progress?</h2>
        <p>This will erase all lesson checks, flight records, XP and badges from this browser. This can’t be undone.</p>
        <form method="dialog" class="actions"><button class="btn light" autofocus>Cancel</button>
          <button value="reset" class="btn danger">Reset progress</button></form>
      </dialog>
    </div>`
}
export function referencesPage(){
  return banner('References','Sources, software credits and competition documents for Synapse.')+`
    <div class="wrap content citations">
      <section><div><h2>Learning sources</h2><p>Search by organization, title or topic.</p><label class="searchbox">${icon('magnifying-glass')}<input aria-label="Search learning sources" type="search" id="source-search" placeholder="Find a source"></label><p id="source-count" role="status"></p></div><div id="source-list">
        ${sources.map(([who,name,url,why])=>`<article><span>${who}</span>
          <h3><a href="${url}" target="_blank" rel="noopener noreferrer">${name}${icon('arrow-up-right')}</a></h3><p>${why}</p></article>`).join('')}
      </div></section>
      <section><h2>Lesson videos</h2><div>${modules.map(m=>`<details class="video-list"><summary>${m.title} · 5 videos</summary>${m.lessons.map((l,i)=>{
          const v=videos[lessonKey(m,i)]
          return `<article><span>${v.by}</span><h3><a href="https://www.youtube.com/watch?v=${v.id}" target="_blank" rel="noopener noreferrer">${v.title}${icon('arrow-up-right')}</a></h3><a href="#/learn/${lessonKey(m,i)}">${l.name}</a></article>`
        }).join('')}</details>`).join('')}<p>Videos remain with their publishers. YouTube hosts the embedded players. Captions and availability depend on the publisher.</p></div></section>
      <section><h2>Design and development</h2><div>
        <article><h3>Project and authorship</h3>
        <p>The project follows the <a href="https://tsaweb.org/competitions/themes-and-problems?hspage=4&mspage=1">TSA high school Webmaster theme</a> and the <a href="https://www.pca-tsa.org/HS/HS%20-%20Webmaster.pdf">2027–2028 event guide and rating form</a>. The supplied screenshots of Swarm inspired the composition and color palette. All site graphics are rendered independently of those screenshots.</p>
        <p>OpenAI Codex generated the implementation, game, activities, explanations and practice questions with direction from the project requester. The airplane dataset, library log, prompts and classroom cases are invented teaching examples. The lab runs locally and does not contact an AI service.</p></article>
        <article><h3>Software and graphics</h3><p>HTML, CSS and JavaScript modules use Canvas 2D for the particle field, rotating mesh, flight game and classifier plot. Browser storage keeps progress and motion preferences. A Node.js preview server supports GitHub Codespaces. No website builder, CMS or front-end framework is used.</p>
        <p><a href="https://github.com/vercel/geist-font">Geist</a> by the Geist Project Authors · <a href="assets/OFL.txt">SIL Open Font License 1.1</a>.</p>
        <p><a href="https://github.com/phosphor-icons/core">Phosphor Icons</a>, including the intersecting circles mark · <a href="assets/PHOSPHOR.txt">MIT license</a>.</p></article>
      </div></section>
      <section><h2>TSA documents</h2><div id="documents">
        <article><h3>Student Copyright Checklist</h3><p>${documentLink('copyright','One-page PDF pending team completion.')}</p></article>
        <article><h3>Resources and AI Reflection</h3><p>${documentLink('reflection','PDF pending team completion, up to four pages.')}</p></article>
      </div></section>
    </div>`
}
// Set these to the team’s actual completed documents before submitting.
const documents={copyright:null,reflection:null}
const documentLink=(id,pending)=>documents[id]?`<a href="${documents[id]}">Download PDF</a>`:pending
export const notFound=()=>banner('Page not found','That address doesn’t match a lesson or tool.')+'<div class="wrap content"><a class="btn blue" href="#/">Return home</a></div>'
