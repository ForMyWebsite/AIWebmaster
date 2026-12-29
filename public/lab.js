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
        </div>
      </div>
      <figure>
        <canvas width="960" height="960" id="lab-chart" aria-label="Paper airplane measurements. Exact values are listed in Training data." role="img"></canvas>
        <figcaption>Tap the plot or use the sliders to move your plane. White lines show which neighbors vote.</figcaption>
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
      </div>
      <div class="lab-preview">
        <h3>Your prompt</h3>
        <p class="lab-copy" id="lab-copy" tabindex="0"></p>
        <button type="button" id="lab-clipboard">Copy prompt</button>
        <p role="status" id="lab-feedback"></p>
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
  function update() {
    const method = lab.querySelector('input[name=method]:checked').value
    const subject = topic.value.trim()
    const question = goal.value.trim()
    for (const [input, message] of [[topic, 'Enter a topic.'], [goal, 'Add a study question or goal.']]) {
      const error = !input.value.trim()
      input.setAttribute('aria-invalid', String(error))
      lab.querySelector('#' + input.id + '-error').textContent = error ? message : ''
    }
    button.disabled = !subject || !question
    preview.textContent = button.disabled ? 'Fill in both fields to build your prompt.' :
      `I’m studying ${subject}. Here’s what I’m working on.\n\n${question}\n\n${methods[method][1]}\n\nFlag anything uncertain and suggest what I should check in my textbook.`
    feedback.textContent = button.disabled ? 'Your prompt needs a topic and a goal.' :
      question.split(/\s+/).length < 4 ? 'Try naming a specific step or idea that confuses you.' :
      'The prompt asks you to do the thinking. Can you explain the answer without looking it up?'
  }
  lab.addEventListener('input', update)
  button.addEventListener('click', async () => {
    const text = preview.textContent
    try {
      await navigator.clipboard.writeText(text)
      if (text === preview.textContent) feedback.textContent = 'Prompt copied to your clipboard.'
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

function evidence() {
  return `
    <div class="lab-grid lab-evidence">
      <div>
        <h2>Check the claims</h2>
        <p>Read the fictional school library log. Which parts of the sample AI summary can you defend using only this source?</p>
        <div class="lab-result">
          <h3>Study session log</h3>
          <p>Tuesday, 3–4 p.m. · 12 visits</p>
          <p>Thursday, 3–4 p.m. · 20 visits</p>
          <p>Staff put out new review sheets on Thursday. We counted every entry, including repeat visits.</p>
        </div>
      </div>
      <div>
        <h3>Sample AI summary</h3>
        ${claims.map(([claim], i) => `
          <fieldset class="lab-control">
            <legend>“${claim}”</legend>
            <div class="lab-options">${judgments.map((answer, j) =>
              `<label><input type="radio" name="claim-${i}" value="${j}">${answer}</label>`
            ).join('')}</div>
            <p class="lab-explain" role="status"></p>
          </fieldset>`).join('')}
        <p id="lab-score" role="status">Choose a verdict for each claim.</p>
      </div>
    </div>`
}

function bindEvidence(lab) {
  const fields = [...lab.querySelectorAll('fieldset')]
  lab.addEventListener('change', () => {
    let correct = 0
    fields.forEach((field, i) => {
      const choice = field.querySelector('input:checked')
      if (!choice) return
      const [, answer, why] = claims[i]
      const match = Number(choice.value) === answer
      if (match) correct++
      const explanation = field.querySelector('.lab-explain')
      const text = (match ? 'Correct. ' : 'Try again. ') + why
      if (explanation.textContent !== text) explanation.textContent = text
    })
    lab.querySelector('#lab-score').textContent = correct === claims.length
      ? 'All three correct. A defensible summary would say that visits rose from 12 to 20, while the cause remains unknown.'
      : `${correct} of ${claims.length} correct. You can change any verdict.`
  })
}

const activities = [
  ['classifier', 'Classifier', classifier, bindClassifier],
  ['prompt', 'Prompt builder', promptBuilder, bindPrompt],
  ['evidence', 'Evidence check', evidence, bindEvidence]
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
