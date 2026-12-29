import { modules, path, completed, nextKey, lessonKey, score } from './course.js'
import { glossary, sources } from './resources.js'
import { icon } from './icons.js'
import { renderLab } from './lab.js'

export const routes={home:'Home',modules:'Modules',lab:'AI Lab',glossary:'Glossary',references:'References',progress:'My progress'}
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
export const footer=`<div class="bar">${logo}<nav aria-label="Footer">${nav('',true)}</nav></div>`
const motionControl='<button class="pause" type="button" aria-label="Pause motion"></button>'
function start(done){
  const key=nextKey(done)
  return `<a class="btn blue" href="${key?'#/learn/'+key:'#/progress'}">${key?(done.size?'Resume learning':'Start learning'):'View results'}${icon('caret-right')}</a>`
}
function banner(title,lead='',label=''){
  return `<section class="banner">
    <canvas aria-hidden="true" data-field="mini"></canvas>
    <div class="wrap">${label?`<div class="meta">${label}</div>`:''}<h1>${title}</h1>${lead?`<p>${lead}</p>`:''}</div>${motionControl}
  </section>`
}
const status = n=> n===3? 'Completed' : n? n+'/3 complete' : '3 lessons'
const openModule=(m,done)=>'#/learn/'+lessonKey(m,Math.max(0,m.lessons.findIndex((_,i)=>!done.has(lessonKey(m,i)))))
export function homepage(done) {
  return `<section class="hero">
    <canvas aria-hidden="true" data-field="arc"></canvas>
    <div class="hero-copy wrap">
      <div class="kicker">${icon('graduation-cap')} Grades 9–12</div>
      <h1>Artificial Intelligence<br>for Students</h1>
      <p>Discover how AI learns, build better study prompts, and practice checking the answers you get.</p>
      <div class="actions">${start(done)}<a href="#/lab" class="btn light">${icon('flask')}Explore AI Lab</a></div>
    </div>
    ${motionControl}
  </section>
  <section class="path-section">
    <div class="wrap split">
      <div class="path-copy">
        <h2>Learning modules</h2>
        <p>Choose a topic. Pass each lesson’s quick check to earn 10 XP.</p>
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
          <div>${icon('trophy')}<span>My progress</span><strong>${score(done)} XP</strong></div>
          <progress aria-label="Completed lessons" max="9" value="${done.size}"></progress>
          <span>${done.size} of 9 lessons complete</span>
        </a>
      </div>
    </div>
  </section>`
}
const moduleLink=(m,i,done,selected=false)=>{
  const key=lessonKey(m,i)
  return `<a class="lesson-link" href="#/learn/${key}" ${selected?'aria-current="step"':''}>
    ${done.has(key)?icon('check-circle-fill','passed')+'<span class="sr-only">Complete</span>':`<span class="ordinal">${i+1}</span>`}
    <span>${m.lessons[i].name}</span>${icon('caret-right')}</a>`
}
export function catalog(done){
  return banner('Learning modules','Choose any lesson. Complete all three checks in a module to earn its badge.')+`<div class="wrap catalog content">${modules.map(m=>`
    <section class="subject">
      <div>${icon(m.symbol,'big')}<h2>${m.title}</h2><p>${m.summary}</p>
        <a class="text-link" href="#/lab/${m.tool}">${icon('flask')}${m.link}</a>
      </div>
      <div>
        <div class="meta subject-meta">${completed(m,done)} of 3 lessons complete</div>
        ${m.lessons.map((_,i)=>moduleLink(m,i,done)).join('')}
      </div>
    </section>`).join('')}</div>`
}
export function lessonPage(m,i,done) {
  const lesson=m.lessons[i]
  return banner(lesson.name,'',m.title+' &nbsp;/&nbsp; Lesson '+(i+1)+' of 3')+`
    <div class="wrap content reading">
      <aside><a class="text-link back" href="#/modules">${icon('caret-left')}All modules</a>
        <h2>${m.title}</h2>${m.lessons.map((_,index)=>moduleLink(m,index,done,index===i)).join('')}
        <a class="text-link" href="#/lab/${m.tool}">${icon('flask')}${m.link}</a>
      </aside>
      <article><p class="intro">${lesson.intro}</p>
        ${lesson.sections.map(([title,text])=>`<h2>${title}</h2><p>${text}</p>`).join('')}
        <blockquote>${lesson.example}</blockquote>
        <form id="check" class="check">
          <div class="meta">Quick check &nbsp; / &nbsp; ${done.has(lessonKey(m,i))?'Completed · 10 XP earned':'10 XP'}</div>
          <fieldset><legend>${lesson.question}</legend>
          ${lesson.options.map((answer,j)=>`<label><input type="radio" name="choice" value="${j}" required><span>${answer}</span></label>`).join('')}
          </fieldset>
          <div id="feedback" role="status" aria-live="polite"></div>
          <button type="submit" class="btn blue">Check answer</button>
        </form>
        <div class="actions lesson-end"><a class="text-link" href="#/references">Lesson sources</a>
        <a class="text-link" href="#/glossary">Glossary</a></div>
      </article>
    </div>`
}
export function checkResult(m,i,done,newAward) {
  const earned = newAward && completed(m,done)===3
  const next=nextKey(done)
  const forward=path[path.indexOf(lessonKey(m,i))+1]
  const key=forward&&!done.has(forward)?forward:next
  return `<h3>${icon('check-circle-fill')}Correct${newAward?' · +10 XP':''}</h3>
    <p>${m.lessons[i].why}</p>
    ${earned?`<p class="earned">${icon('medal')}Badge earned &nbsp;·&nbsp; ${m.badge}</p>`:''}
    <div class="actions"><a class="btn blue" href="${key?'#/learn/'+key:'#/progress'}">${key?'Next lesson':'View progress'}${icon('caret-right')}</a>
    ${key?'<a class="text-link" href="#/progress">My progress</a>':''}</div>`
}
export const labPage = tool=>banner('AI Lab','Experiment with a classifier, write a study prompt or check a claim against its source.')+`<section class="wrap content lab-wrap">${renderLab(tool)}</section>`
export function glossaryPage(){
  return banner('AI glossary','Look up a term or explore the vocabulary in each module.')+`
  <section class="wrap content dictionary">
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
  function refresh(){
    const q=input.value.trim().toLowerCase()
    const terms=glossary.filter(([term,def,id])=>(filter.value==='all'||filter.value===id)&&(term+' '+def).toLowerCase().includes(q))
    main.querySelector('#count').textContent=terms.length?terms.length+(terms.length===1?' term':' terms'):'No terms found. Try a shorter search or another module.'
    main.querySelector('dl').innerHTML=terms.map(([term,def])=>`<div><dt>${term}</dt><dd>${def}</dd></div>`).join('')
    clear.hidden=!!terms.length
  }
  input.oninput=filter.onchange=refresh
  clear.onclick=()=>{input.value='';filter.value='all';refresh();input.focus()}
  refresh()
}
export function progressPage(done) {
  const total=modules.filter(m=>completed(m,done)===3).length
  return banner('My progress','Each correct lesson check earns 10 XP. Finish a module to collect its badge.')+`
    <div class="content wrap progress">
      <section class="totals">
        <div><strong>${score(done)}</strong> / 90 XP</div>
        <div><strong>${done.size}</strong> / 9 lessons</div>
        <div><strong>${total}</strong> / 3 badges</div>
        ${done.size<9?start(done):'<a class="btn blue" href="#/modules">Review lessons</a>'}
      </section>
      <progress max="9" value="${done.size}" aria-label="Total lessons completed"></progress>
      <h2>${done.size===9?'All modules complete':'Module badges'}</h2>
      ${modules.map(m=>{
        const n=completed(m,done)
        return `<a href="${openModule(m,done)}" class="module-row ${n===3?'won':''}">${icon(n===3?'seal-check':'medal')}
          <div><h3>${m.badge}</h3><p>${m.title} · ${n}/3 lessons</p></div>
          <span class="count">${n===3?'Earned':n*10+' / 30 XP'}</span>${icon('caret-right')}</a>`
      }).join('')}
      <div class="reset-row"><p>Progress is stored only in this browser on this device. Clearing site data will erase it.</p>
        <button class="text-link" id="reset" ${done.size?'':'disabled'}>Reset progress</button>
      </div>
      <dialog aria-labelledby="reset-title">
        <h2 id="reset-title">Reset progress?</h2>
        <p>This will erase all lesson checks, XP and badges from this browser. This can’t be undone.</p>
        <form method="dialog" class="actions"><button class="btn light" autofocus>Cancel</button>
          <button value="reset" class="btn danger">Reset progress</button></form>
      </dialog>
    </div>`
}
export function referencesPage(){
  return banner('References','Sources, software credits and competition documents for Synapse.')+`
    <div class="wrap content citations">
      <section><h2>Learning sources</h2><div>
        ${sources.map(([who,name,url,why])=>`<article><span>${who}</span>
          <h3><a href="${url}" target="_blank" rel="noopener noreferrer">${name}${icon('arrow-up-right')}</a></h3><p>${why}</p></article>`).join('')}
      </div></section>
      <section><h2>Design and development</h2><div>
        <article><h3>Project and authorship</h3>
        <p>The project follows the <a href="https://tsaweb.org/competitions/themes-and-problems?hspage=4&mspage=1">TSA high school Webmaster theme</a> and the <a href="https://www.pca-tsa.org/HS/HS%20-%20Webmaster.pdf">2027–2028 event guide and rating form</a>. Two supplied screenshots of Swarm inspired the composition and color palette. All site graphics are rendered independently of those screenshots.</p>
        <p>OpenAI Codex generated the initial implementation, activities, explanations and practice questions with direction from the project requester. The airplane dataset, library log, prompts and classroom cases are invented teaching examples. The lab runs locally and does not contact an AI service.</p></article>
        <article><h3>Software and graphics</h3><p>HTML, CSS and JavaScript modules use Canvas 2D for the particle field, rotating mesh and classifier plot. Browser storage keeps progress and motion preferences. A Node.js preview server supports GitHub Codespaces. No website builder, CMS or front-end framework is used.</p>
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
