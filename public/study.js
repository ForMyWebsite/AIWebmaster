import { modules, lessonKey, completed } from './course.js'
import { glossary } from './resources.js'
import { videos } from './videos.js'
import { icon } from './icons.js'
import { predict } from './lab.js'

// Each classroom example compares the consequences of changing one choice.
// The short labels form the paths in the interactive lesson diagram.
const studyExamples = {
  'foundations/1': ['Choose a task for the garden photos', [
    ['Sort by label', 'Tree, flower, insect', 'Classification', 'Use labeled photos to learn which category fits a new image.'],
    ['Estimate a number', 'Days until bloom', 'Regression', 'Estimate a number here, such as the time it takes for a flower to bloom.'],
    ['Find groups', 'Similar colors', 'Clustering', 'Group photos by a shared feature, then decide what the groups mean.']
  ]],
  'foundations/2': ['Let nearby planes vote on this design', [
    ['Closest plane', '1 glider', 'Glider', 'The closest plane in the lab measures 12 × 19 cm. It gets the only vote.'],
    ['Closest three', '2 darts, 1 glider', 'Dart', 'Two nearby darts change the result for the very same plane.']
  ]],
  'foundations/3': ['Finish “The school band played a…”', [
    ['Song', 'a song', '…with lyrics.', 'Choosing “song” opens up a continuation about the words the choir sang.'],
    ['March', 'a march', '…in the parade.', 'Choosing “march” makes a parade a plausible setting.'],
    ['Concert', 'a concert', '…for our school.', 'A different word leads to a different audience and setting. These are invented examples.']
  ]],
  'foundations/4': ['Change the clues in a recycling photo', [
    ['Edge + shine', '2 × 1 + 3 × 1', 'Score of 5', 'A sample node gives two points to a curved edge and three to a shiny surface.'],
    ['Edge only', '2 × 1 + 3 × 0', 'Score of 2', 'The shiny patch is missing. Its input becomes zero, so only the edge contributes.'],
    ['Shine only', '2 × 0 + 3 × 1', 'Score of 3', 'The shiny surface carries more weight than the edge in this made-up node.']
  ]],
  'foundations/5': ['Inspect a filter’s mistakes in a sample inbox', [
    ['False alarm', 'Real tip → Junk', 'False positive', 'A real story was flagged. Look among flagged mail for errors that lower precision.'],
    ['Missed junk', 'Junk → Inbox', 'False negative', 'Spam slipped through. Look among all junk messages for misses that lower recall.']
  ]],
  'tools/1': ['Pick the task you need to do', [
    ['Quote a line', 'Exact wording', 'Original book', 'Find the passage and check its context and page number.'],
    ['Check a total', 'Arithmetic', 'Calculator', 'Enter the numbers from the source and double-check the units.'],
    ['Practice', 'New questions', 'Quiz prompt', 'When allowed, ask a model to turn a few shareable notes into practice questions.']
  ]],
  'tools/2': ['Build a history practice prompt', [
    ['Task', 'Help with history', 'Ask me a question', 'Start by specifying what you want the tutor to do.'],
    ['Context', 'Grade 10 history', 'Industrialization', 'Name the topic and level. Add any source limits from your teacher.'],
    ['Stopping point', 'One question', 'Wait for my reply', 'Try “Ask one grade 10 question about industrialization using my notes. Wait for my answer.”']
  ]],
  'tools/3': ['Test a claim against 18 recorded visits', [
    ['18 visits', 'Matches the log', 'Supported', 'The fictional log counts exactly 18 visits on Friday.'],
    ['18 students', 'Visitors may repeat', 'Unresolved', 'One student might have visited twice. The log does not tell us how many different people came.'],
    ['20 visits', 'Conflicts with 18', 'Contradicted', 'A claim of 20 Friday visits disagrees with the recorded total of 18.']
  ]],
  'tools/4': ['Turn a notice into a calendar entry', [
    ['Full notice', 'Chess, Thu, Room 4', 'Chess | Thu | 4', 'A complete example demonstrates the order of the three fields.'],
    ['Room missing', 'Choir, Fri', 'Choir | Fri | unknown', 'Use “unknown” to mark a missing field instead of guessing a room.'],
    ['Day missing', 'Art club, Room 2', 'Art club | unknown | 2', 'Test the rule on a missing day. Preserve the available room information.']
  ]],
  'tools/5': ['Choose a move in your study session', [
    ['Recall', 'Hide your notes', 'Name a feature', 'Try to recall one measurable input from the paper plane task before checking the notes.'],
    ['Check', 'Plane diagram', 'Wingspan', 'Wingspan is a feature. “Dart” is the category a model tries to predict.'],
    ['Transfer', 'Garden photos', 'Name a new feature', 'A photo’s colors can help describe it. Can the same color appear in different categories?']
  ]],
  'ethics/1': ['Compare caption accuracy in a fictional test', [
    ['All clips', '90 of 100 correct', '90% accuracy', 'The total hides the difference between the two recording environments.'],
    ['Quiet room', '90 of 90 correct', '100% accuracy', 'All the quiet clips were correct. They account for most of the test.'],
    ['Cafeteria', '0 of 10 correct', '0% accuracy', 'The model missed every noisy clip. More tests could help explain why.']
  ]],
  'ethics/2': ['Choose what to share from an interview', [
    ['Full transcript', 'Names and stories', 'Keep private', 'A classmate agreed to an interview. That does not give permission to upload it.'],
    ['Name removed', 'Unique team role', 'Still identifiable', 'A rare combination of grade, team and routine may still identify the speaker.'],
    ['Blank outline', 'No interview data', 'Use a template', 'Ask for an empty outline. Fill in the details inside your approved class workspace.']
  ]],
  'ethics/3': ['Check the assignment’s AI policy first', [
    ['No AI', 'Independent work', 'Write it yourself', 'Follow the assignment rules even when you can document how you used a tool.'],
    ['Ideas only', 'Brainstorming', 'Record the help', 'If allowed, record the tool and your use of the ideas. Develop your own argument.'],
    ['Unclear', 'Missing guidance', 'Ask the teacher', 'Describe the exact kind of help you want before using a tool.']
  ]],
  'ethics/4': ['Check a clip about a canceled concert', [
    ['Voice clip', 'Familiar voice', 'Unverified', 'A convincing voice cannot establish when a statement was made.'],
    ['Full recording', 'Last April', 'Different year', 'The cancellation was about an earlier concert. A shortened clip lost that detail.'],
    ['School calendar', 'Current event', 'Check the date', 'Check a current official notice and contact the organizer if the schedule is unclear.']
  ]],
  'ethics/5': ['Choose evidence for a fair essay review', [
    ['Detector alert', 'Automated flag', 'Investigate', 'A flag alone cannot establish who wrote the essay.'],
    ['Paper draft', 'Handwritten notes', 'Ask about revisions', 'Let the writer explain how the argument changed between the outline and the final draft.'],
    ['Appeal', 'New evidence', 'Human review', 'A reviewer needs authority to reconsider the initial decision when new evidence arrives.']
  ]]
}

// Only connect words used in their technical sense in this particular lesson.
const studyVocabulary = {
  'foundations/1': ['Machine learning','Model','Label','Supervised learning','Classification','Regression','Clustering'],
  'foundations/2': ['Feature','Nearest neighbor','Validation set','Test set'],
  'foundations/3': ['Token','Language model','Hallucination','Prompt','Context'],
  'foundations/4': ['Neural network','Weight','Activation function','Loss','Backpropagation'],
  'foundations/5': ['Confusion matrix','False positive','False negative','Accuracy','Precision','Recall'],
  'tools/1': ['Source','Retrieval practice'],
  'tools/2': ['Context','Prompt','Source','Iteration'],
  'tools/3': ['Source','Claim','Evidence'],
  'tools/4': ['Few-shot prompting','Prompt','Weight'],
  'tools/5': ['Retrieval practice','Feature','Label','Source'],
  'ethics/1': ['Coverage bias','Bias','Accuracy'],
  'ethics/2': ['Privacy','Prompt'],
  'ethics/3': ['Academic integrity','Attribution','Disclosure','Evidence','Source'],
  'ethics/4': ['Deepfake','Source','Claim','Context'],
  'ethics/5': ['Evidence','Automation bias','Human oversight']
}
function studyLinker(key){
  const terms=studyVocabulary[key]
  const alias={'Nearest neighbor':'nearest-neighbor','Few-shot prompting':'few-shot prompt'}
  const unseen=new Set(terms)
  const names=terms.map(t=>alias[t]||t)
  const pattern=new RegExp('\\b('+names.join('|')+')s?\\b','gi')
  return text=>text.replace(pattern,(word,base)=>{
    const term=terms[names.findIndex(name=>name.toLowerCase()===base.toLowerCase())]
    if(!unseen.delete(term))return word
    return `<button type="button" class="study-term" data-term="${term}" aria-haspopup="dialog">${word}</button>`
  })
}

// In the first lesson the input picture changes along with the prediction task.
function gardenFigure(index){
  const figures=[
    `<path d="M20 32V23M21 3L9 24H32Z" stroke="#6becce" fill="#113f42"/>
      <path d="M61 31V11m0 18q-9-1-9-7 8 0 9 7" stroke="#6becce"/>
      <g fill="#ecafff" stroke="none">
        <circle cx="61" cy="9" r="5"/><circle cx="61" cy="18" r="5"/>
        <circle cx="56" cy="13.5" r="5"/><circle cx="66" cy="13.5" r="5"/>
        <circle cx="61" cy="13.5" r="3" fill="#543060"/>
      </g>
      <path d="M94 6l12 22m0-22L94 28m-3-11h18"/><circle cx="100" cy="10" r="5" fill="#bcd5ff"/>
      <ellipse cx="100" cy="20" rx="7" ry="10" fill="#347bff"/><path d="M100 10v19"/>`,
    `<path d="M16 30H108M16 26v8m92-8v8" stroke="#77aaff"/>
      <path d="M19 25V15q-8 0-8-7 8 0 8 7m0 4q9 0 9-7-9 0-9 7M60 25V12M101 25V10" stroke="#6becce"/>
      <circle cx="60" cy="10" r="6" fill="#377966" stroke="#6becce"/>
      <g fill="#ecafff" stroke="none">
        <circle cx="101" cy="6" r="5"/><circle cx="101" cy="15" r="5"/>
        <circle cx="96" cy="10" r="5"/><circle cx="106" cy="10" r="5"/>
        <circle cx="101" cy="10" r="3" fill="#543060"/>
      </g>`,
    ['#6becce','#ecafff','#649eff'].map((color,i)=>`<g transform="translate(${20+i*40} 18)">
      <circle r="16" stroke="${color}" stroke-dasharray="3 3" stroke-width="1"/>
      <g fill="${color}" stroke="none"><circle cx="-7" cy="3" r="4"/><circle cx="3" cy="6" r="3"/><circle cx="4" cy="-5" r="5"/></g>
    </g>`).join('')
  ]
  return `<svg viewBox="0 0 120 36" aria-hidden="true" stroke="#aacaff" stroke-width="2" fill="none" stroke-linejoin="round">${figures[index]}</svg>`
}

function studyMatrix(index){
  return `<table class="study-matrix">
    <caption>20 fictional messages</caption>
    <thead><tr><th scope="col">Actual mail</th><th scope="col">Flagged</th><th scope="col">Inbox</th></tr></thead>
    <tbody>
      <tr><th scope="row">Junk</th><td>6</td><td>${index===1?'<strong>2 missed</strong>':'2'}</td></tr>
      <tr><th scope="row">Real</th><td>${index===0?'<strong>2 flagged</strong>':'2'}</td><td>10</td></tr>
    </tbody>
  </table>`
}

function studyClips(index){
  const rows=[['Quiet',90],['Noisy',10]]
  return `<div class="study-clip-matrix">${rows.map(([name,n],j)=>
    `<div class="study-clips${index&&index!==j+1?' muted':''}">
      <span>${name} · ${j===0?'90 correct':'10 missed'}</span>
      <div aria-hidden="true">${'<i></i>'.repeat(n)}</div>
    </div>`).join('')}</div>`
}

function studyPath(key,index){
  const row=studyExamples[key][1][index]
  if(key==='foundations/5'){
    return `${studyMatrix(index)}<p><b>${row[2]}.</b> ${row[3]}</p>`
  }
  if(key==='ethics/1'){
    return `${studyClips(index)}<p><b>${row[1]} · ${row[2]}.</b> ${row[3]}</p>`
  }
  let visual=''
  if(key==='foundations/1')visual=gardenFigure(index)
  if(key==='foundations/2'){
    const {voters}=predict(12,18,index?3:1)
    visual=`<span class="study-voters" aria-hidden="true">${voters.map(v=>`<span class="${v.label}"></span>`).join('')}</span>`
  }
  return `<div class="study-track"><strong>${visual}${row[1]}</strong>
    <span class="study-track-line" aria-hidden="true"></span>
    <strong>${row[2]}</strong></div><p>${row[3]}</p>`
}
function studyDemo(key){
  const [title,rows]=studyExamples[key]
  return `<section class="study-demo" aria-labelledby="study-demo-title">
    <h2 id="study-demo-title">${title}</h2>
    <div role="group" class="study-options" aria-labelledby="study-demo-title">
      ${rows.map(([name],index)=>`<button type="button" aria-pressed="${index===0}" aria-controls="study-output">${name}</button>`).join('')}
    </div>
    <div id="study-output" aria-live="polite" aria-atomic="true">${studyPath(key,0)}</div>
  </section>`
}

function studyVideo(key){
  const {title,id,by,focus}=videos[key]
  const watch=`https://www.youtube.com/watch?v=${id}`
  const local=globalThis.location?.protocol==='file:'
  return `<section class="lesson-video" id="study-watch" tabindex="-1">
    <div class="meta">Video · ${by}</div><h2>${title}</h2>
    <p>${focus}</p>
    ${local?`<a class="btn blue study-watch-link" target="_blank" rel="noopener noreferrer" href="${watch}">${icon('play-fill')} Watch on YouTube</a>`:
    `<div class="video-spot">
      <iframe title="${title}" data-video="${id}" src="https://www.youtube-nocookie.com/embed/${id}?cc_lang_pref=en&amp;cc_load_policy=1&amp;rel=0"
        loading="eager" allow="encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>
    </div>
    <small><span class="study-video-note">Player blocked?</span> <a target="_blank" rel="noopener noreferrer" href="${watch}">Open on YouTube ${icon('arrow-up-right')}</a></small>`}
  </section>`
}

function studyOutline(m,i,done){
  const count=completed(m,done)
  return `<aside class="study-outline">
    <a class="text-link" href="#/modules">${icon('caret-left')}All modules</a>
    <button class="study-toggle" aria-expanded="false" aria-controls="study-lessons">Lessons ${icon('caret-down')}</button>
    <div id="study-lessons">
      <h2>${m.title}</h2>
      <div class="study-tally">
        <progress max="${m.lessons.length}" value="${count}" aria-label="Lessons completed"></progress>
        <span>${count} of ${m.lessons.length} complete</span>
      </div>
      ${m.lessons.map((lesson,index)=>{
        const key=lessonKey(m,index)
        return `<a class="lesson-link" href="#/learn/${key}" ${index===i?'aria-current="step"':''}>
          ${done.has(key)?icon('check-circle-fill','passed')+'<span class="sr-only">Complete</span>':`<span class="ordinal">${index+1}</span>`}
          <span>${lesson.name}</span>
        </a>`
      }).join('')}
      <a class="text-link study-lab" href="#/lab/${m.tool}">${icon('flask')}${m.link}</a>
      <button type="button" class="text-link" data-term="" aria-haspopup="dialog">${icon('book-open')}Glossary &amp; flashcards</button>
    </div>
  </aside>`
}

export function studyPage(m,i,done,askQuestion){
  const key=lessonKey(m,i)
  const lesson=m.lessons[i]
  const linkTerms=studyLinker(key)
  return `<div class="wrap content study-layout">
    ${studyOutline(m,i,done)}
    <article class="study-article">
      <div class="study-jump" role="group" aria-label="Jump to a lesson section">
        <button data-jump="study-read">${icon('book-open')}Read</button>
        <button data-jump="study-watch">${icon('play-fill')}Watch</button>
        <button data-jump="study-practice">${icon('flask')}Practice</button>
        <button data-jump="check">${icon('check-circle-fill')}Quiz</button>
      </div>
      <p class="intro">${lesson.intro}</p>
      ${studyDemo(key)}
      <div class="study-notes" id="study-read" tabindex="-1">
        ${lesson.sections.map(([title,text])=>`<section><h2>${title}</h2><p>${linkTerms(text)}</p></section>`).join('')}
      </div>
      <div class="study-terms">
        <span>Key terms</span>
        ${studyVocabulary[key].map(term=>`<button type="button" data-term="${term}" aria-haspopup="dialog">${term}</button>`).join('')}
      </div>
      ${studyVideo(key)}
      <section id="study-practice" tabindex="-1">
        <h2>Try it yourself</h2>
        <p>${lesson.example}</p>
        <a href="#/lab/${m.tool}" class="text-link">${m.link}${icon('caret-right')}</a>
      </section>
      <form class="check" id="check" aria-label="Lesson quiz" tabindex="-1">${askQuestion(lesson,0,done.has(key))}</form>
      <div class="actions lesson-end">
        <a class="text-link" href="#/references">Lesson sources</a>
        <button class="text-link" type="button" data-term="" aria-haspopup="dialog">${icon('book-open')}Glossary</button>
      </div>
    </article>
  </div>`
}

export function bindStudy(root,m,i){
  const lesson=root.querySelector('.study-layout')
  const toggle=lesson.querySelector('.study-toggle')
  toggle.onclick=()=>toggle.setAttribute('aria-expanded',toggle.getAttribute('aria-expanded')!=='true')
  lesson.querySelectorAll('[data-term]').forEach(b=>b.onclick=()=>openGlossary(b.dataset.term))
  lesson.querySelectorAll('[data-jump]').forEach(b=>b.onclick=()=>{
    const target=lesson.querySelector('#'+b.dataset.jump)
    target.focus({preventScroll:true})
    target.scrollIntoView({block:'start'})
  })
  const key=lessonKey(m,i)
  const controls=lesson.querySelectorAll('.study-options button')
  controls.forEach((b,index)=>b.onclick=()=>{
    controls.forEach(c=>c.setAttribute('aria-pressed',c===b))
    lesson.querySelector('#study-output').innerHTML=studyPath(key,index)
  })
  const player=lesson.querySelector('iframe')
  if(player)player.onerror=()=>{
    player.hidden=true
    lesson.querySelector('.study-video-note').textContent='The player could not connect.'
  }
  const current=lesson.querySelector('.lesson-link[aria-current]')
  if(current.querySelector('.ordinal')){
    // The existing quiz replaces this lesson's number with a check on first completion.
    const observer=new MutationObserver(()=>{
      if(!current.querySelector('.passed'))return
      const bar=lesson.querySelector('.study-tally progress')
      bar.value++
      bar.nextElementSibling.textContent=bar.value+' of '+bar.max+' complete'
      observer.disconnect()
    })
    observer.observe(current,{childList:true})
  }
}

export function glossaryDrawer(){
  return `<dialog id="study-glossary" aria-labelledby="study-glossary-title">
    <div class="study-drawer-header">
      <h2 id="study-glossary-title" tabindex="-1">AI glossary</h2>
      <form method="dialog"><button type="submit" aria-label="Close glossary">${icon('x')}</button></form>
    </div>
    <div class="study-drawer-body">
      <div class="filters">
        <label>Search terms and definitions<span class="searchbox">${icon('magnifying-glass')}<input type="search" id="search" placeholder="Try “token”" maxlength="90"></span></label>
        <label>Module<select id="filter"><option value="all">All modules</option>${modules.map(m=>`<option value="${m.id}">${m.title}</option>`).join('')}</select></label>
      </div>
      <div class="study-drawer-info"><p id="count" role="status"></p><button class="text-link" id="clear" hidden>Clear filters</button></div>
      <details class="study-cards">
        <summary>${icon('arrows-clockwise')}Practice with flashcards ${icon('caret-down')}</summary>
        <div>
          <h3 id="flash-term" aria-live="polite"></h3>
          <p id="flash-def" aria-live="polite"></p>
          <div class="actions"><button class="btn blue" id="reveal" aria-controls="flash-def">Show definition</button><button id="another" class="btn light">Next term</button></div>
        </div>
      </details>
      <dl></dl>
    </div>
  </dialog>`
}

export function bindDrawer(root){
  const drawer=root.querySelector('#study-glossary')
  const input=drawer.querySelector('#search'),filter=drawer.querySelector('#filter')
  const clear=drawer.querySelector('#clear'),cards=drawer.querySelector('.study-cards')
  const front=drawer.querySelector('#flash-term'),back=drawer.querySelector('#flash-def')
  const reveal=drawer.querySelector('#reveal'),next=drawer.querySelector('#another')
  let list=[],card=0

  function draw(shown=false){
    if(!list.length)return
    front.textContent=list[card][0]
    back.textContent=shown?list[card][1]:'How would you explain this term to a friend?'
    reveal.textContent=shown?'Hide definition':'Show definition'
    reveal.setAttribute('aria-expanded',shown)
    next.disabled=list.length===1
  }
  reveal.onclick=()=>draw(reveal.getAttribute('aria-expanded')!=='true')
  next.onclick=()=>{card=(card+1)%list.length;draw()}

  function refresh(){
    const q=input.value.trim().toLowerCase()
    const exact=([t])=>Number(t.toLowerCase()===q)
    list=glossary.filter(([term,def,id])=>(filter.value==='all'||filter.value===id)&&(term+' '+def).toLowerCase().includes(q))
      .sort((a,b)=>exact(b)-exact(a))
    card=0
    cards.hidden=!list.length
    draw()
    drawer.querySelector('#count').textContent=list.length?list.length+(list.length===1?' term':' terms'):'No terms found. Try another search.'
    drawer.querySelector('dl').innerHTML=list.map(([term,def])=>`<div><dt>${term}</dt><dd>${def}</dd></div>`).join('')
    clear.hidden=!input.value&&filter.value==='all'
  }
  input.oninput=filter.onchange=refresh
  clear.onclick=()=>{input.value='';filter.value='all';refresh();input.focus()}
  drawer.addEventListener('click',e=>{
    if(e.target!==drawer)return
    const box=drawer.getBoundingClientRect()
    if(e.clientX<box.left||e.clientY<box.top||e.clientX>box.right||e.clientY>box.bottom)drawer.close()
  })
  refresh()
}

export function openGlossary(query=''){
  const drawer=document.querySelector('#study-glossary')
  drawer.querySelector('.study-cards').open=false
  drawer.querySelector('#filter').value='all'
  const input=drawer.querySelector('#search')
  input.value=query
  input.dispatchEvent(new Event('input'))
  drawer.showModal()
  drawer.scrollTop=0
  // Avoid opening the mobile keyboard over the definition just requested.
  if(!query)input.focus()
}
