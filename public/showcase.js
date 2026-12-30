import { icon } from './icons.js'

const parts = [
  ['Goal','Name the skill','Choose one thing you want to do better by the end of the session.'],
  ['Context','Set the level','Tell the tutor what you already know. Leave out personal details.'],
  ['Task','Ask for one challenge','Specify the type of practice and give yourself time to respond.'],
  ['Feedback','Keep the next move yours','Ask for a hint or a follow-up question before seeing a solution.']
]

const examples = {
  Biology: [
    'Help me predict how water moves across a cell membrane.',
    'I know what a concentration gradient is. I’m new to osmosis.',
    'Describe a cell in salt water. Ask which way water moves and wait for my reasoning.',
    'If I get stuck, ask me to compare the concentrations on each side before giving a hint.'
  ],
  Algebra: [
    'Help me decide how to solve a pair of linear equations.',
    'I can solve for one variable. I’m learning substitution and elimination.',
    'Give me two equations with a whole-number solution. Ask which method I’d choose, then wait.',
    'Check my choice. If my first step has an error, point to the line and let me try again.'
  ],
  History: [
    'Help me distinguish a primary source from a secondary source.',
    'I’m studying factory work during the Industrial Revolution.',
    'Describe two fictional sources about a mill. Ask me to classify each and wait for my explanation.',
    'If I miss a clue, ask who created the source and when. Let me revise my answer.'
  ],
  English: [
    'Help me explain how word choice creates a mood.',
    'I can identify adjectives but struggle to explain their effect.',
    'Write two original sentences about an empty hallway. Ask how the scene feels and wait.',
    'Ask me to support my answer with a word from the passage. Then suggest one word to swap.'
  ],
  Physics: [
    'Help me tell velocity and acceleration apart.',
    'I understand speed but sometimes forget about direction.',
    'Describe a bike turning a corner at constant speed. Ask what changes and wait for my prediction.',
    'If I’m unsure, ask me to sketch the direction of motion at two points on the turn.'
  ],
  Spanish: [
    'Help me practice ordering lunch in Spanish.',
    'I know food vocabulary and present-tense verbs. Keep the conversation at a beginner level.',
    'Play the server in a café. Ask one short question in Spanish and wait for my reply.',
    'If I make a mistake, give one clue in English and let me correct the sentence myself.'
  ]
}
const subjects = Object.keys(examples)
const questions = [
  ['Lessons','Where should I start?', 'If AI is new to you, start with <a href="#/learn/foundations/1">What makes a system learn?</a> Then try sorting paper planes in the AI Lab. You can also jump straight to any of the 15 lessons.'],
  ['Lessons','Do I need to know how to code?', 'No. You’ll experiment with examples, diagrams and short questions. Look up unfamiliar terms in the <button class="study-term" data-open-glossary aria-haspopup="dialog">AI glossary</button>.'],
  ['Lessons','What if I get a check wrong?', 'Read the hint, revisit the example and try again. Mistakes cost no XP. Answer all three checks correctly to complete a lesson.'],
  ['AI Lab','What can I try in the AI Lab?', 'The <a href="#/lab">four activities</a> let you classify paper airplanes, build a study prompt, compare claims with evidence and explore how a model predicts the next word.'],
  ['AI Lab','Does copying a prompt send it to a chatbot?', 'No. Copying places the example on your clipboard. Use it only with a tool your teacher allows, leave out personal information and check the response against your class materials.'],
  ['Game','How do I steer in Signal Run?', 'Choose a mission in <a href="#/game">Signal Run</a>. Use the arrow keys, A and D, or the lane buttons. Collect crystals, avoid red hazards and reach each gate in the lane with the correct answer.'],
  ['Game','How do I upgrade an aircraft?', 'Earn flight credits from crystals and correct answers. Open Shop, choose Upgrades, then select your aircraft. Check the price and confirm. Once installed, its power activates on gates 1, 4, 7 and every third gate after that.'],
  ['Game','Can I play without a timer?', 'Yes. Select Step by step under Flight speed before starting. You decide when to move forward. On a keyboard, press Space to advance and Enter to continue after feedback.'],
  ['Progress','How do I earn XP and badges?', 'Each completed lesson earns 10 XP. Finish all five lessons in a module for its badge. In each of the three missions, clear at least three gates in a four-question sector to earn a flight badge and 20 XP. Each reward counts once.'],
  ['Progress','Where is my progress saved?', '<a href="#/progress">My progress</a> shows your results in this browser on this device. Clearing site data removes those records. If your browser blocks storage, progress may disappear on reload.'],
  ['Progress','Can I replay a mission to improve my score?', 'Yes. Your best flight score can improve even after you earn the mission badge. Flight points and XP are separate, so another run won’t add the same 20 XP again.']
]
const topics = ['All', ...new Set(questions.map(([topic])=>topic))]

function editor(subject) {
  return examples[subject].map((line,i)=>`<div id="show-line-${i}" class="show-line"><b>${parts[i][0]}</b> ${line}</div>`).join('')
}

export function showcase() {
  return `
  <section class="show-stage" id="show-prompts" aria-labelledby="show-heading">
    <div class="wrap show-frame">
      <div class="show-heading">
        <span class="show-tag">Study prompts</span>
        <h2 id="show-heading">What are you studying?</h2>
        <p>Choose a subject, then select a step to see how it shapes the prompt.</p>
      </div>
      <div class="show-subjects" role="tablist" aria-label="School subjects">
        ${subjects.map((subject,i)=>`<button type="button" role="tab" id="show-tab-${i}" aria-selected="${!i}" aria-controls="show-panel" tabindex="${i?-1:0}">${subject}</button>`).join('')}
      </div>
      <div class="show-panel" id="show-panel" role="tabpanel" aria-labelledby="show-tab-0">
        <div class="show-steps" role="group" aria-label="Highlight a prompt step">
          ${parts.map(([,name,tip],i)=>`<button type="button" aria-pressed="${!i}" aria-controls="show-line-${i}" aria-describedby="show-line-${i}">
            <span aria-hidden="true">0${i+1}</span><strong>${name}</strong><span>${tip}</span>
          </button>`).join('')}
        </div>
        <div class="show-preview">
          <div class="show-editor">
            <div class="show-toolbar"><strong>biology.txt</strong>
              <button type="button" class="show-copy">Copy prompt</button>
            </div>
            <div class="show-code">${editor(subjects[0])}</div>
          </div>
          <p class="show-status" role="status"></p>
          <textarea class="show-manual" aria-label="Select and copy the study prompt" readonly hidden></textarea>
        </div>
      </div>
    </div>
  </section>
  <section class="show-faq" id="show-faq" aria-labelledby="show-questions">
    <div class="wrap show-frame">
      <div class="show-side">
        <span class="show-tag">FAQ</span>
        <h2 id="show-questions">Common questions</h2>
        <label class="show-search">${icon('magnifying-glass')}<span class="sr-only">Search questions and answers</span>
          <input type="search" placeholder="Search questions" maxlength="120" aria-controls="show-results">
        </label>
        <p class="show-count" role="status">${questions.length} questions</p>
      </div>
      <div class="show-answers">
        <div class="show-topics" role="group" aria-label="Filter questions by topic">
          ${topics.map((topic,i)=>`<button type="button" aria-pressed="${!i}">${topic}</button>`).join('')}
        </div>
        <div id="show-results">
          ${questions.map(([topic,q,a])=>`<details data-topic="${topic}"><summary>${q}${icon('caret-down')}</summary><p>${a}</p></details>`).join('')}
          <div class="show-empty" hidden><p>No questions match. Try another term or topic.</p><button type="button" class="btn light">Clear filters</button></div>
        </div>
      </div>
    </div>
  </section>`
}

function bindPrompts(root) {
  const tabs = [...root.querySelectorAll('[role=tab]')]
  const steps = [...root.querySelectorAll('.show-steps button')]
  const code = root.querySelector('.show-code')
  const status = root.querySelector('.show-status')
  const fallback = root.querySelector('.show-manual')
  const copy = root.querySelector('.show-copy')
  let subject = subjects[0], step = 0
  function highlight(index) {
    step = index
    steps.forEach((button,i)=>{
      button.setAttribute('aria-pressed', i===step)
      code.children[i].classList.toggle('show-active', i===step)
    })
  }
  function choose(index) {
    tabs.forEach((button,i)=>{
      button.tabIndex = i===index ? 0 : -1
      button.setAttribute('aria-selected',i===index)
    })
    subject = subjects[index]
    root.querySelector('#show-panel').setAttribute('aria-labelledby',tabs[index].id)
    root.querySelector('.show-toolbar strong').textContent = subject.toLowerCase()+'.txt'
    code.innerHTML = editor(subject)
    status.textContent = ''
    fallback.hidden = true
    highlight(step)
  }
  tabs.forEach((tab,i)=>{
    tab.onclick = ()=>choose(i)
    tab.onkeydown = event=>{
      const index = {ArrowRight:i+1, ArrowLeft:i-1, Home:0, End:tabs.length-1}[event.key]
      if(typeof index!=='number')return
      event.preventDefault()
      const next = (index+tabs.length)%tabs.length
      choose(next)
      tabs[next].focus()
    }
  })
  steps.forEach((button,i)=>{ button.onclick = ()=>highlight(i) })
  highlight(0)
  copy.onclick = async()=>{
    const name = subject
    const text = examples[name].join('\n')
    copy.disabled = true
    fallback.hidden = true
    status.textContent = ''
    try {
      await navigator.clipboard.writeText(text)
      if(name===subject) status.textContent = name+' prompt copied.'
    } catch {
      if(name!==subject) return
      status.textContent = 'Automatic copying is unavailable. Copy the selected text below.'
      fallback.value = text
      fallback.hidden = false
      fallback.focus()
      fallback.select()
    } finally {copy.disabled = false}
  }
}

function bindQuestions(root) {
  const search = root.querySelector('input')
  const filters = [...root.querySelectorAll('.show-topics button')]
  const empty = root.querySelector('.show-empty')
  const rows = [...root.querySelectorAll('details')]
  let topic = 'All'
  function filter() {
    const terms = search.value.toLowerCase().trim().split(/\s+/)
    let count = 0
    rows.forEach(row=>{
      const text = (row.dataset.topic+' '+row.textContent).toLowerCase()
      row.hidden = (topic!=='All' && row.dataset.topic!==topic) || !terms.every(term=>text.includes(term))
      if(!row.hidden) count++
    })
    root.querySelector('.show-count').textContent = count+(count===1?' question':' questions')
    filters.forEach(button=>button.setAttribute('aria-pressed',button.textContent===topic))
    empty.hidden = count>0
  }
  filters.forEach(button=>{ button.onclick = ()=>{topic = button.textContent; filter()} })
  search.oninput = filter
  empty.querySelector('button').onclick = ()=>{topic='All';search.value='';filter();search.focus()}
}

export function bindShowcase(root) {
  const prompts = root.querySelector('.show-stage')
  const faq = root.querySelector('.show-faq')
  if(prompts) bindPrompts(prompts)
  if(faq) bindQuestions(faq)
}
