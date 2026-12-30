// These measurements and class labels are invented for this exercise.
const planes = [
  [12, 19, 'Glider'], [10, 18, 'Dart'], [13, 20, 'Dart'],
  [7, 22, 'Dart'], [8, 27, 'Dart'], [12, 24, 'Dart'],
  [17, 13, 'Glider'], [21, 10, 'Glider'], [26, 12, 'Glider'],
  [23, 17, 'Glider'], [20, 21, 'Glider'], [16, 25, 'Dart']
]

export function predict(span, length, k) {
  const sorted = planes.map(([x, y, label], id) => ({
    x, y, label, id, distance: Math.sqrt((x - span) ** 2 + (y - length) ** 2)
  })).sort((a, b) => a.distance - b.distance || a.id - b.id)
  const voters = sorted.slice(0, k)
  const darts = voters.filter(p => p.label === 'Dart').length
  const label = darts > k / 2 ? 'Dart' : 'Glider'
  return { sorted, voters, label, votes: Math.max(darts, k - darts) }
}

function classifier() {
  return `
    <div class="lab-grid">
      <div>
        <h2>Glider or dart?</h2>
        <p>Give a paper airplane two measurements. The classifier finds the closest examples in a fictional set of 12 planes and lets them vote on the label.</p>
        <div class="lab-control">
          <label for="lab-span">Wingspan <span id="lab-span-value"></span></label>
          <input type="range" id="lab-span" min="1" max="30" value="12">
        </div>
        <div class="lab-control">
          <label for="lab-length">Body length <span id="lab-length-value"></span></label>
          <input type="range" id="lab-length" min="1" max="30" value="18">
        </div>
        <fieldset class="lab-control">
          <legend>How many neighbors vote?</legend>
          <div class="lab-options">
            <label><input type="radio" name="neighbors" value="1">Closest one</label>
            <label><input type="radio" name="neighbors" value="3" checked>Closest three</label>
          </div>
        </fieldset>
        <div class="lab-result" role="status" aria-atomic="true">
          <h3>Prediction <strong id="lab-label"></strong></h3>
          <p id="lab-votes"></p>
          <div class="lab-meter" aria-hidden="true"><span id="lab-vote-bar"></span></div>
          <p id="lab-rival"></p>
        </div>
      </div>
      <figure>
        <div class="lab-plot">
          <canvas width="960" height="960" id="lab-regions" aria-hidden="true"></canvas>
          <canvas width="960" height="960" id="lab-chart" aria-label="Paper airplane measurements. Exact values are listed in Training data." role="img"></canvas>
        </div>
        <figcaption>Tap the plot or use the sliders to move your plane. White lines show which neighbors vote.</figcaption>
        <div class="lab-options">
          <label><input type="checkbox" id="lab-show-map">Map all predictions</label>
          <button class="lab-light" type="button" id="lab-restart">Reset plane</button>
        </div>
        <p id="lab-map-key" hidden></p>
      </figure>
    </div>
    <p class="lab-tip">Try a 12 cm wingspan and an 18 cm body. Switch from three voters to one. A single unusual example can change the prediction.</p>
    <details>
      <summary>Training data and distances</summary>
      <p>Distance is the straight line between two points on this plot. Equal distances are resolved by the original order of the examples. The table shows the closest first.</p>
      <table>
        <caption>Fictional paper airplane data, all measurements in cm</caption>
        <thead><tr><th scope="col">Type</th><th scope="col">Span</th><th scope="col">Length</th><th scope="col" aria-label="Distance">Dist.</th><th scope="col">Votes?</th></tr></thead>
        <tbody id="lab-samples"></tbody>
      </table>
    </details>`
}

// Keep both axes at the same scale so straight-line distances are meaningful.
const origin = 62, bottom = 417, unit = 13
function plot(canvas, span, length, { sorted, voters }) {
  const ctx = canvas.getContext('2d')
  if (!ctx) { canvas.hidden = true; return }
  ctx.setTransform(2, 0, 0, 2, 0, 0)
  ctx.clearRect(0, 0, 480, 480)
  const x = n => origin + unit * n
  const y = n => bottom - unit * n
  function line(a, b, c, d, color, width = 1) {
    ctx.lineWidth = width
    ctx.strokeStyle = color
    ctx.beginPath()
    ctx.moveTo(a, b)
    ctx.lineTo(c, d)
    ctx.stroke()
  }
  function point(px, py, type) {
    ctx.beginPath()
    if (type === 'Glider') {
      ctx.arc(px, py, 6, 0, 2 * Math.PI)
      ctx.fillStyle = '#628cff'
    } else if (type === 'Dart') {
      ctx.moveTo(px, py - 8)
      ctx.lineTo(px - 7, py + 6)
      ctx.lineTo(px + 7, py + 6)
      ctx.fillStyle = '#62e3de'
    } else {
      ctx.arc(px, py, 10, 0, 2 * Math.PI)
      ctx.strokeStyle = '#fff'
      ctx.lineWidth = 2.5
      ctx.stroke()
      return
    }
    ctx.fill()
  }
  // Enlarge axis labels on phones without crowding the tick marks.
  const compact = canvas.clientWidth < 384
  ctx.font = (compact ? '21px' : '16px') + ' system-ui, sans-serif'
  ctx.fillStyle = '#c0cde4'
  for (let n = 0; n <= 30; n += compact ? 10 : 5) {
    line(x(n), y(0), x(n), y(30), '#243657')
    line(x(0), y(n), x(30), y(n), '#243657')
    ctx.textAlign = 'center'
    ctx.fillText(n, x(n), y(0) + 23)
    ctx.textAlign = 'right'
    ctx.fillText(n, x(0) - 7, y(n) + 5)
  }
  ctx.textAlign = 'center'
  ctx.fillText('Wingspan (cm)', x(15), 469)
  ctx.save()
  ctx.rotate(-Math.PI / 2)
  ctx.fillText('Body length (cm)', -y(15), 20)
  ctx.restore()
  for (const p of voters) line(x(span), y(length), x(p.x), y(p.y), '#fff', 2)
  for (const p of sorted) point(x(p.x), y(p.y), p.label)
  point(x(span), y(length), 'Your plane')
  ctx.textAlign = 'left'
  ;['Glider', 'Dart', 'Your plane'].forEach((type, i) => {
    const px = [78, 207, 307][i]
    point(px, 12, type)
    ctx.fillStyle = '#fff'
    ctx.fillText(type, px + 16, 17)
  })
}

function bindClassifier(lab) {
  const span = lab.querySelector('#lab-span')
  const length = lab.querySelector('#lab-length')
  const canvas = lab.querySelector('#lab-chart')
  const map = lab.querySelector('#lab-regions')
  const show = lab.querySelector('#lab-show-map')
  const key = lab.querySelector('#lab-map-key')
  if (!canvas.getContext('2d') || !map.getContext('2d')) {
    canvas.hidden = map.hidden = true
    show.disabled = true
    lab.querySelector('figcaption').textContent = 'The chart is unavailable here. Use the sliders to change your plane and open Training data below for exact distances.'
  }
  let mappedK
  function mapRegions(k) {
    // Each cell is one attainable slider position. Only k changes this map.
    const ctx = map.getContext('2d')
    if (!ctx) return
    ctx.setTransform(2, 0, 0, 2, 0, 0)
    let darts = 0
    for (let x = 1; x <= 30; x++) for (let y = 1; y <= 30; y++) {
      const dart = predict(x, y, k).label === 'Dart'
      if (dart) darts++
      ctx.fillStyle = dart ? '#08605d' : '#204db8'
      ctx.fillRect(origin + unit * x - 6, bottom - unit * y - 6, 12, 12)
    }
    key.textContent = `Of 900 possible planes, ${darts} are labeled dart (teal) and ${900 - darts} glider (blue). Switch the vote size to see the boundary move.`
    mappedK = k
  }
  function update() {
    const k = Number(lab.querySelector('input[name=neighbors]:checked').value)
    const result = predict(span.valueAsNumber, length.valueAsNumber, k)
    for (const input of [span, length]) {
      input.setAttribute('aria-valuetext', input.value + ' cm')
      lab.querySelector('#' + input.id + '-value').textContent = input.value + ' cm'
    }
    lab.querySelector('#lab-label').textContent = result.label
    lab.querySelector('#lab-votes').textContent = k === 1
      ? 'The closest example alone decides the label.'
      : `${result.votes} of the 3 nearest examples voted for this label.`
    const otherK = k === 1 ? 3 : 1
    const other = predict(span.valueAsNumber, length.valueAsNumber, otherK)
    lab.querySelector('#lab-rival').textContent = `With ${otherK === 1 ? 'one voter' : 'three voters'}, the label ${result.label === other.label ? 'stays' : 'changes to'} “${other.label}.”`
    lab.querySelector('#lab-vote-bar').style.transform = `scaleX(${result.votes / k})`
    if (show.checked && mappedK !== k) mapRegions(k)
    map.classList.toggle('lab-map-visible', show.checked)
    key.hidden = !show.checked
    lab.querySelector('#lab-samples').innerHTML = result.sorted.map((p, i) =>
      `<tr><th scope="row">${p.label}</th><td>${p.x}</td><td>${p.y}</td><td>${p.distance.toFixed(2)}</td><td>${i < k ? 'Yes' : 'No'}</td></tr>`
    ).join('')
    plot(canvas, span.valueAsNumber, length.valueAsNumber, result)
  }
  canvas.addEventListener('click', event => {
    const rect = canvas.getBoundingClientRect()
    const x = ((event.clientX - rect.left) * 480 / rect.width - origin) / unit
    const y = (bottom - (event.clientY - rect.top) * 480 / rect.height) / unit
    if (Math.min(x, y) < 0 || Math.max(x, y) > 30) return
    span.value = Math.round(x)
    length.value = Math.round(y)
    update()
  })
  lab.querySelector('#lab-restart').onclick = () => {
    span.value = 12
    length.value = 18
    lab.querySelector('input[name=neighbors][value="3"]').checked = true
    show.checked = false
    update()
  }
  lab.addEventListener('input', update)
  update()
}

const methods = [
  ['Quiz me', 'Ask me three questions, one at a time. Wait for my answer before explaining what I got right or missed.'],
  ['Give hints', 'First ask what I have tried. Offer one hint at a time and let me work out the next step myself.'],
  ['Check my reasoning', 'Ask me to explain my reasoning. Point out one gap and ask a follow-up question so I can revise my explanation.']
]

function promptBuilder() {
  return `
    <div class="lab-grid">
      <div>
        <h2>Build a study prompt</h2>
        <p>Choose the help you want. This tool assembles a template on your device. It sends nothing to an AI service.</p>
        <div class="lab-control">
          <label for="lab-topic">Subject or topic</label>
          <input required type="text" id="lab-topic" maxlength="120" value="high school biology" aria-describedby="lab-topic-error">
          <span id="lab-topic-error" class="lab-error"></span>
        </div>
        <div class="lab-control">
          <label for="lab-goal">What do you want to understand?</label>
          <textarea id="lab-goal" rows="3" maxlength="320" required aria-describedby="lab-goal-error">How does light affect the rate of photosynthesis?</textarea>
          <span id="lab-goal-error" class="lab-error"></span>
        </div>
        <fieldset class="lab-control">
          <legend>Study method</legend>
          <div class="lab-options">${methods.map(([name], i) =>
            `<label><input type="radio" name="method" value="${i}" ${i === 0 ? 'checked' : ''}>${name}</label>`
          ).join('')}</div>
        </fieldset>
        <fieldset class="lab-control">
          <legend>Add a study constraint</legend>
          <div class="lab-options">
            <label><input type="checkbox" id="lab-notes">Use only my notes</label>
            <label><input type="checkbox" id="lab-brief">Keep replies brief</label>
          </div>
        </fieldset>
      </div>
      <div class="lab-preview">
        <h3>Your prompt</h3>
        <p class="lab-copy" id="lab-copy" tabindex="0"></p>
        <button type="button" id="lab-clipboard">Copy prompt</button>
        <p role="status" id="lab-feedback"></p>
        <details>
          <summary>Compare the three methods</summary>
          ${methods.map(([name, text]) => `<p class="lab-compare"><strong>${name}</strong><br>${text}</p>`).join('')}
        </details>
      </div>
    </div>
    <p class="lab-tip">Before pasting, check your teacher’s AI policy and remove personal details. Compare any answer with your class materials.</p>`
}

function bindPrompt(lab) {
  const topic = lab.querySelector('#lab-topic')
  const goal = lab.querySelector('#lab-goal')
  const preview = lab.querySelector('#lab-copy')
  const button = lab.querySelector('#lab-clipboard')
  const feedback = lab.querySelector('#lab-feedback')
  function update(event) {
    const method = lab.querySelector('input[name=method]:checked').value
    const subject = topic.value.trim()
    const question = goal.value.trim()
    const notes = lab.querySelector('#lab-notes').checked
    const brief = lab.querySelector('#lab-brief').checked
    for (const [input, message] of [[topic, 'Enter a topic.'], [goal, 'Add a study question or goal.']]) {
      const error = !input.value.trim()
      input.setAttribute('aria-invalid', String(error))
      lab.querySelector('#' + input.id + '-error').textContent = error ? message : ''
    }
    button.disabled = !subject || !question
    const parts = [
      `I’m studying ${subject}. Here’s what I’m working on.`,
      question,
      methods[method][1],
      notes ? 'Ask for my study notes before starting. Use only those notes and flag any gaps.' : 'Flag anything uncertain and suggest what I should check in my textbook.',
      brief ? 'Keep each reply under 50 words.' : ''
    ]
    preview.textContent = button.disabled ? 'Fill in both fields to build your prompt.' : parts.filter(Boolean).join('\n\n')
    lab.querySelectorAll('.lab-compare').forEach((p, i) => p.classList.toggle('lab-chosen', i === Number(method)))
    if (event?.target.matches('input[type=radio], input[type=checkbox]')) labFlash(preview)
    feedback.textContent = button.disabled ? 'Your prompt needs a topic and a goal.' :
      question.split(/\s+/).length < 4 ? 'Try naming a specific step or idea that confuses you.' :
      'The prompt asks you to do the thinking. Can you explain the answer without looking it up?'
  }
  lab.addEventListener('input', update)
  button.addEventListener('click', async () => {
    const text = preview.textContent
    try {
      await navigator.clipboard.writeText(text)
      if (text === preview.textContent) {
        feedback.textContent = 'Prompt copied to your clipboard.'
        labFlash(feedback)
      }
    } catch {
      if (text !== preview.textContent || !preview.isConnected) return
      preview.focus()
      const range = document.createRange()
      range.selectNodeContents(preview)
      const selection = window.getSelection()
      selection.removeAllRanges()
      selection.addRange(range)
      feedback.textContent = 'Clipboard access is unavailable. Use your device’s Copy command on the selected prompt.'
    }
  })
  update()
}

const claims = [
  ['Thursday had eight more visits than Tuesday.', 0, 'Subtract 12 from 20. Both counts refer to visits, so the difference is eight.'],
  ['The review sheets caused the rise in visits.', 2, 'The timing fits, but the log gives no reasons for visiting. A test on Friday could also explain the change.'],
  ['Tuesday’s session lasted longer than Thursday’s.', 1, 'Both sessions ran from 3 to 4 p.m. Each lasted one hour.']
]
const judgments = ['Supported', 'Contradicted', 'Not enough evidence']

function labFlash(element) {
  if (!element.animate || window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
    document.documentElement.classList.contains('still')) return
  element.animate([{ color: '#65dcff', transform: 'translateY(2px)' }, { transform: 'translateY(0)' }], { duration: 220, easing: 'ease-out' })
}

const labRecords = [
  {
    title: 'Study session log',
    lines: ['Tuesday, 3–4 p.m. · 12 visits', 'Thursday, 3–4 p.m. · 20 visits', 'Staff put out new review sheets on Thursday. We counted every entry, including repeat visits.'],
    claims,
    takeaway: 'Visits rose from 12 to 20, while the cause remains unknown.'
  },
  {
    title: 'Club survey',
    lines: ['The robotics club asked 24 of its members how they would prefer to learn a new skill.', '11 chose a workshop, 9 chose a video and 4 chose a book. Each student chose once.'],
    claims: [
      ['Most students at this school want workshops.', 2, 'Only robotics club members responded. Other students may have different preferences.'],
      ['More than half of respondents chose a workshop.', 1, 'Half of 24 is 12. A workshop got the most votes, but only 11.'],
      ['Two more members chose a workshop than a video.', 0, 'Eleven minus nine is two. Both counts come from the same survey.']
    ],
    takeaway: 'Workshops were the most popular choice among the 24 club members surveyed.'
  }
]

function evidence(record = labRecords[0]) {
  return `
    <div class="lab-grid lab-evidence">
      <div>
        <h2>Check the claims</h2>
        <p>Read this fictional school record. Which parts of the sample AI summary can you defend using only this source?</p>
        <div class="lab-actions" aria-label="Choose a source" role="group">
          ${labRecords.map((r, i) => `<button type="button" class="lab-light" data-record="${i}" aria-pressed="${r === record}">${r.title}</button>`).join('')}
        </div>
        <div class="lab-result">
          <h3>${record.title}</h3>
          ${record.lines.map(line => `<p>${line}</p>`).join('')}
        </div>
      </div>
      <div>
        <h3>Sample AI summary</h3>
        ${record.claims.map(([claim], i) => `
          <fieldset class="lab-control">
            <legend>“${claim}”</legend>
            <div class="lab-options">${judgments.map((answer, j) =>
              `<label><input type="radio" name="claim-${i}" value="${j}">${answer}</label>`
            ).join('')}</div>
            <p class="lab-explain" role="status"></p>
          </fieldset>`).join('')}
        <div class="lab-meter" aria-hidden="true"><span id="lab-correct"></span></div>
        <p id="lab-score" role="status">Choose a verdict for each claim.</p>
        <button type="button" class="lab-light" id="lab-retry" disabled>Try again</button>
      </div>
    </div>`
}

function bindEvidence(lab) {
  let record = labRecords[0]
  const answers = labRecords.map(() => [])
  function update() {
    const fields = [...lab.querySelectorAll('fieldset')]
    let correct = 0
    fields.forEach((field, i) => {
      const choice = field.querySelector('input:checked')
      if (!choice) return
      answers[labRecords.indexOf(record)][i] = choice.value
      const [, answer, why] = record.claims[i]
      const match = Number(choice.value) === answer
      if (match) correct++
      const explanation = field.querySelector('.lab-explain')
      const text = (match ? 'Correct. ' : 'Try again. ') + why
      if (explanation.textContent !== text) {
        explanation.textContent = text
        explanation.classList.toggle('lab-right', match)
        labFlash(explanation)
      }
    })
    lab.querySelector('#lab-retry').disabled = !lab.querySelector('input:checked')
    lab.querySelector('#lab-correct').style.transform = `scaleX(${correct / record.claims.length})`
    lab.querySelector('#lab-score').textContent = correct === record.claims.length
      ? 'All three correct. ' + record.takeaway
      : `${correct} of ${record.claims.length} correct. You can change any verdict.`
  }
  lab.addEventListener('change', update)
  lab.addEventListener('click', event => {
    const target = event.target.closest('[data-record], #lab-retry')
    if (!target) return
    const retry = target.id === 'lab-retry'
    const index = retry ? labRecords.indexOf(record) : Number(target.dataset.record)
    record = labRecords[index]
    if (retry) answers[index] = []
    lab.querySelector('.lab-evidence').outerHTML = evidence(record)
    answers[index].forEach((selection, i) => {
      lab.querySelector(`input[name="claim-${i}"][value="${selection}"]`).checked = true
    })
    if (answers[index].length) update()
    lab.querySelector(retry ? 'input' : '[aria-pressed=true]').focus({ preventScroll: !retry })
  })
}

// Ten original sentences. Each word is one token, and no sequence crosses
// a sentence boundary. Every continuation is counted, including repeats.
const labCorpus = [
  'We track birds at dawn', 'We track birds at noon', 'We track birds near water',
  'We track stars at night', 'We track clouds at dawn',
  'Teams track clouds at noon', 'Teams track clouds in winter', 'Teams track clouds from space',
  'Teams track clouds near mountains', 'Teams track stars in winter'
]

export function labTokenCounts(words, examples, depth) {
  const context = words.slice(-depth)
  const counts = new Map()
  for (const sentence of examples) {
    const tokens = sentence.trim().split(/\s+/)
    for (let i = context.length; i < tokens.length; i++) {
      if (!context.every((word, j) => word === tokens[i - context.length + j])) continue
      counts.set(tokens[i], (counts.get(tokens[i]) || 0) + 1)
    }
  }
  return counts
}

function labTokenView() {
  return `
    <div class="lab-grid lab-tokens">
      <div>
        <h2>What comes next?</h2>
        <p>Each word is one token in this tiny language model. It counts what followed the highlighted words in ten example sentences.</p>
        <fieldset class="lab-control">
          <legend>Opening words</legend>
          <div class="lab-options">
            <label><input type="radio" name="lab-start" value="We" checked>We track</label>
            <label><input type="radio" name="lab-start" value="Teams">Teams track</label>
          </div>
        </fieldset>
        <fieldset class="lab-control">
          <legend>How much context can the model see?</legend>
          <div class="lab-options">
            <label><input type="radio" name="lab-depth" value="1">Last word</label>
            <label><input type="radio" name="lab-depth" value="2" checked>Last two words</label>
          </div>
        </fieldset>
        <p class="lab-tip">Switch to one word. Now both openings end in “track,” so both get the same predictions. What changes if you remove a training example?</p>
      </div>
      <div>
        <h3>Build your sentence</h3>
        <p id="lab-sequence" aria-live="polite"></p>
        <div class="lab-actions">
          <button class="lab-light" type="button" id="lab-sample">Sample next word</button>
          <button class="lab-light" type="button" id="lab-undo">Undo</button>
          <button class="lab-light" type="button" id="lab-reset">Reset</button>
        </div>
        <p id="lab-counts" role="status"></p>
        <div id="lab-probabilities"></div>
      </div>
    </div>
    <details class="lab-corpus">
      <summary>Inspect and change training examples <span id="lab-enabled"></span></summary>
      <p>Turn sentences on or off to retrain the model. Highlighted words match its current context. The next word in each matching line contributes one vote.</p>
      <div class="lab-lines">
        ${labCorpus.map((line, i) => `<label><input type="checkbox" value="${i}" checked><span>${line}</span></label>`).join('')}
      </div>
      <button type="button" class="lab-light" id="lab-all">Include all examples</button>
    </details>
    <p class="lab-tip">This is an n-gram model. It divides each word’s vote count by the total number of matches. Sampling uses those probabilities. A common word is more likely to appear, but you can also pick a rare one yourself.</p>`
}

function bindLabTokens(lab) {
  const q = selector => lab.querySelector(selector)
  const switches = [...lab.querySelectorAll('.lab-lines input')]
  const sequence = q('#lab-sequence')
  const bars = q('#lab-probabilities')
  const sample = q('#lab-sample')
  const undo = q('#lab-undo')
  let words = ['We', 'track']
  let pool = []

  function update() {
    const depth = Number(q('input[name=lab-depth]:checked').value)
    const active = labCorpus.filter((_, i) => switches[i].checked)
    const counts = labTokenCounts(words, active, depth)
    const options = [...counts].sort((a, b) => b[1] - a[1])
    pool = options.flatMap(([word, count]) => Array(count).fill(word))
    const total = pool.length
    const complete = words.length === 5
    const prefix = words.slice(0, -depth).join(' ')
    const context = words.slice(-depth).join(' ')
    // All words come exclusively from the fixed local corpus.
    sequence.innerHTML = complete ? words.join(' ') + '.' : `${prefix} <mark>${context}</mark> …`
    q('#lab-enabled').textContent = `(${active.length} of ${labCorpus.length} active)`
    q('#lab-all').disabled = active.length === labCorpus.length
    switches.forEach((input, i) => {
      const line = labCorpus[i]
      const match = !complete && input.checked && line.includes(context + ' ')
      input.nextElementSibling.innerHTML = match ? line.replace(context, `<mark>${context}</mark>`) : line
    })
    undo.disabled = words.length === 2
    sample.disabled = complete || !total
    let status = `Choose a next word from ${total} matching ${total === 1 ? 'example' : 'examples'}.`
    if (!total) status = 'No matching examples. Change the context, undo a word or include more sentences below.'
    if (complete) status = active.includes(words.join(' '))
      ? 'Your sentence matches a training example. Undo a word to try another ending.'
      : 'Your sentence combines familiar word sequences into a new line. Compare it with the training examples.'
    q('#lab-counts').textContent = status
    bars.innerHTML = complete ? '' : options.map(([word, count]) => `
      <button type="button" class="lab-prob" data-next="${word}" aria-label="Choose ${word}, ${count} of ${total} matches, ${+(100 * count / total).toFixed(1)}%">
        <strong>${word}</strong><span>${count} of ${total}</span><b>${+(100 * count / total).toFixed(1)}%</b>
        <span class="lab-meter"><span style="width:${100 * count / total}%"></span></span>
      </button>`).join('')
  }

  function append(word, moveFocus) {
    if (!pool.includes(word) || words.length >= 5) return
    words.push(word)
    update()
    labFlash(sequence)
    if (moveFocus || sample.disabled) (bars.firstElementChild || undo).focus()
  }

  bars.onclick = event => {
    const button = event.target.closest('[data-next]')
    if (button) append(button.dataset.next, true)
  }
  sample.onclick = () => append(pool[Math.floor(Math.random() * pool.length)], false)
  undo.onclick = () => {
    if (words.length > 2) words.pop()
    update()
    if (undo.disabled) (sample.disabled ? q('#lab-reset') : sample).focus({preventScroll:true})
  }
  function includeAll() {
    switches.forEach(box => { box.checked = true })
    update()
  }
  q('#lab-all').onclick = () => {
    includeAll()
    q('.lab-corpus summary').focus({preventScroll:true})
  }
  q('#lab-reset').onclick = () => {
    q('input[name=lab-start][value="We"]').checked = true
    q('input[name=lab-depth][value="2"]').checked = true
    words = ['We', 'track']
    includeAll()
  }
  lab.onchange = event => {
    if (event.target.name === 'lab-start') words = [event.target.value, 'track']
    update()
  }
  update()
}

const activities = [
  ['classifier', 'Classifier', classifier, bindClassifier],
  ['prompt', 'Prompt builder', promptBuilder, bindPrompt],
  ['evidence', 'Evidence check', evidence, bindEvidence],
  ['tokens', 'Token predictor', labTokenView, bindLabTokens]
]

export function renderLab(tool = 'classifier') {
  const [active, , render] = activities.find(([id]) => id === tool) || activities[0]
  return `
    <div class="lab-shell" data-activity="${active}">
      <nav class="lab-nav" aria-label="Lab activities">
        ${activities.map(([id, title]) =>
          `<a href="#/lab/${id}" ${id === active ? 'aria-current="page"' : ''}>${title}</a>`
        ).join('')}
      </nav>
      ${render()}
    </div>`
}

export function bindLab(root) {
  const lab = root.querySelector('.lab-shell')
  if (!lab) return
  const [, , , bind] = activities.find(([id]) => id === lab.dataset.activity)
  bind(lab)
}
