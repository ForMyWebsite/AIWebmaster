import {icon} from './icons.js'
import {modules,completed,lessonKey} from './course.js'
import {labTokenCounts} from './lab.js'
import {missions} from './fleet.js'
import {showcase,bindShowcase} from './showcase.js'

const demos=[
  ['classifier','cube-focus','Glider or dart?','Change a paper plane’s dimensions and see which examples decide its label.'],
  ['prompt','chats-circle','Build a study prompt','Choose a study method and give the model boundaries for feedback.'],
  ['evidence','shield-check','Check a claim','Compare a summary with two school records. Which claims hold up?'],
  ['tokens','circuitry','Predict the next word','Edit the training set and see how the probabilities change.']
]
const samples=[
  ['At school we',['read','learn','read','write','read','count','build','read','learn','build','write','play','learn','read','play','code','write','learn','read','draw']],
  ['At recess we',['play','run','talk','play','walk','run','rest','read','play','play','walk','run','talk','read','eat','play','run','play','play','meet']],
  ['In science we',['test','plan','build','measure','observe','measure','test','test','test','build','observe','measure','build','mix','test','plan','graph','graph','record','measure']]
]
export function homeSections(done) {
  return `<section class="explore">
    <div class="wrap">
    <div class="predict-demo">
      <div><span class="eyebrow">AI Lab</span>
        <h2>What comes next?</h2><p>Pick a phrase and watch the predictions change. This tiny model counts which words followed the phrase in 20 invented classroom sentences.</p>
        <p>Try the most likely word, then pick a different ending. Does the sentence still make sense?</p>
        <a class="text-link" href="#/lab/tokens">Change the training data ${icon('caret-right')}</a>
      </div>
      <div class="distribution">
        <h3>Next word prediction</h3>
        <div class="samples">${samples.map(([label],i)=>`<button data-corpus="${i}" aria-pressed="${i===0}">${label}…</button>`).join('')}</div>
        <p class="completion" aria-live="polite"></p>
        <div class="histogram" role="group" aria-label="Choose a word. The height shows how often it follows this phrase."></div>
        <div class="prediction-stat" aria-live="polite"></div>
      </div>
    </div>
    <div class="demo-grid">${demos.map(([id,symbol,title,summary])=>`<a href="#/lab/${id}">${icon(symbol)}
      <div><h3>${title}</h3><p>${summary}</p></div>${icon('caret-right')}</a>`).join('')}</div></div>
  </section>
  <section class="path-planner wrap" aria-labelledby="planner-title">
    <div class="planner-nav">
      <h2 id="planner-title">Choose your next challenge</h2>
      <a class="text-link" href="#/progress">All progress ${icon('caret-right')}</a>
    </div>
    ${lessonMap(done)}
  </section>
  ${showcase()}
  <section class="play-now">
    <canvas aria-hidden="true" data-field="planet"></canvas>
    <div class="wrap">
      <span class="eyebrow">Signal Run</span><h2>Ready to take the controls?</h2>
      <p>Fly through the correct answers, collect credits and upgrade your aircraft.</p>
      <div class="actions"><a class="btn blue" href="#/game">${icon('play-fill')}Play Signal Run</a><a class="btn light" href="#/progress">${icon('chart-bar')}My progress</a></div>
    </div>
  </section>`
}
export function bindHome(root,done){
  bindShowcase(root)
  bindBoard(root,done)
  const plot=root.querySelector('.histogram')
  function display(index){
    root.querySelectorAll('[data-corpus]').forEach((b,i)=>b.setAttribute('aria-pressed',index===i))
    const [label,words]=samples[index]
    const counts=labTokenCounts(label.split(' '),words.map(word=>label+' '+word),3)
    const list=[...counts].sort((a,b)=>b[1]-a[1])
    plot.innerHTML=list.map(([word,n])=>`<button type="button" aria-label="${word} · ${n*5}%">
        <span>${n*5}%</span><span class="bins" style="--bins:${n}"></span><span>${word}</span></button>`).join('')
    function choose(i) {
      const [word,count]=list[i]
      root.querySelector('.completion').innerHTML=label+' <strong>'+word+'</strong>.'
      root.querySelector('.prediction-stat').textContent='“'+word+'” follows this phrase '+count+' out of 20 times ('+count*5+'%).'
      plot.querySelectorAll('button').forEach((btn,j)=>btn.setAttribute('aria-pressed',j===i))
    }
    plot.querySelectorAll('button').forEach((btn,i)=>btn.onclick=()=>choose(i))
    choose(0)
  }
  root.querySelectorAll('[data-corpus]').forEach((b,i)=>b.onclick=()=>display(i))
  display(0)
}
function lessonMap(done){
  const next=modules.findIndex(m=>completed(m,done)<m.lessons.length)
  const active=Math.max(next,0)
  return `<div class="study-board">
    <div class="board-switch">
      <div class="meta">Lesson map</div>
      ${modules.map((m,i)=>`<button type="button" data-topic="${i}" aria-pressed="${i===active}">${icon(m.symbol)}${m.title}</button>`).join('')}
    </div><div class="board-detail" aria-live="polite">${boardTopic(active,done)}</div>
  </div>`
}
export function dashboard(done,records){
  return `${lessonMap(done)}
  <div class="results">
    <h2>Flight records</h2>
    <p>Flights mix all three topics. For each topic, get three of four answers right to earn 20 XP and a badge. Your answers carry over between flights.</p>
    ${missions.map((m,i)=>`<a class="module-row ${records[i].gates>=3?'won':''}" href="#/game">${icon(records[i].gates>=3?'seal-check':'medal')}
       <div><h3>${m.badge}</h3><p>${m.name} · ${records[i].gates}/4 gates</p></div>
       <span class="count">Best · ${records[i].best} pts</span>${icon('caret-right')}</a>`).join('')}
  </div>`
}
function boardTopic(index,done){
  const m=modules[index],n=completed(m,done)
  return `<div class="topic-title"><h3>${m.title}</h3><span>${n} of 5 complete</span></div>
    <div class="segments" aria-hidden="true">${m.lessons.map((_,i)=>`<i class="${done.has(lessonKey(m,i))?'filled':''}"></i>`).join('')}</div>
    <p>Open a lesson to study or review it. Each complete segment is worth 10 XP.</p>
    <div class="nodes">${m.lessons.map((lesson,i)=>{
       const id=lessonKey(m,i),passed=done.has(id)
       return `<a href="#/learn/${id}" class="${passed?'node-done':''}"><span>${passed?icon('check')+'<span class="sr-only">Complete</span>':i+1}</span>${lesson.name}</a>`
    }).join('')}</div>
    <div class="board-links">
      <a class="text-link" href="#/lab/${m.tool}">${icon('flask')}${m.link}</a>
      <a class="text-link" href="#/game">${icon('play-fill')}Play Signal Run</a>
    </div>`
}
export function bindBoard(root,done){
  const tabs=root.querySelectorAll('.board-switch button')
  tabs.forEach((b,i)=>b.onclick=()=>{
    tabs.forEach((btn,j)=>btn.setAttribute('aria-pressed',j===i))
    root.querySelector('.board-detail').innerHTML=boardTopic(i,done)
  })
}
