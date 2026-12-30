# Synapse

An AI learning portal for grades 9–12. Three modules cover how models learn, practical study tools and responsible use. Students can complete 15 lessons, experiment in four labs and pilot a ship in Signal Run.

[Open in GitHub Codespaces](https://codespaces.new/ForMyWebsite/AIWebmaster?quickstart=1)

## Preview the update

**Existing Codespace** — Check your branch and local changes with `git status`. On a clean `main`, run `git pull --ff-only origin main` and hard-refresh the preview. Save your own edits before integrating remote changes. The updated navigation includes **Signal Run**.

**New Codespace** — Start from `main`. The development container starts the server on port **4173** after attachment. Open that port in the **Ports** panel. The automatic server writes to `/tmp/synapse-preview.log`. If the server is stopped, run `npm run dev` from the repository root.

**Local development** — Use Node.js 20 or later. Run `npm run dev` and open [the local preview](http://127.0.0.1:4173/). Run `npm test` for 11 automated checks. There are no package dependencies, keys or sign-in requirements for the portal.

## Page guide

| Page | What students can do |
| --- | --- |
| Home | Start or resume a lesson, change a prediction chart, jump from a lesson map into a lab or mission, explore study prompts for six subjects and search the FAQ. |
| Modules | Search 15 lessons across three topics or filter to unfinished work. Each lesson has explanations, an example, a video with a viewing question and three scored questions with hints. |
| AI Lab | Classify a paper plane by its measurements, build a study prompt, check claims against evidence or edit a small training set to change a word prediction. |
| Signal Run | Choose one of three flight missions. Collect signals, avoid obstacles and steer through the lane that answers each question. |
| Glossary | Filter 45 terms by topic, look up definitions and practice recall with flashcards. |
| My progress | Inspect the lesson map, badges and flight records. Resume an unfinished topic or clear the records on a shared device. |
| References | Search 20 learning sources, find videos by lesson and review attribution, software licenses and the status of the two TSA documents. |

### How to play

Choose **Cruise**, **Sprint** or **Step by step**. Use A/D, the left and right arrow keys, 1–3 or the on-screen lanes. Fly through cyan diamonds for 20 points and avoid red triangles, which cost 25. Line up with the correct answer at the gate to score 100 points plus a streak bonus. Space advances toward the next item or gate. Read the explanation and press Enter to continue. Step-by-step mode waits for each input.

Complete all three questions for 10 XP per lesson. Finish all five lessons in a topic for its badge. Clear at least three of four gates in a single flight for a mission badge and 20 XP. Replaying can improve the best score. Each reward counts once. The maximum is **210 XP and six badges**.

## Development notes

- `public/index.html`, `pages.js` and `app.js` handle the browser interface, hash routes and storage. A static host only needs the contents of `public/`. The preview server serves that directory.
- `course.js`, `resources.js` and `videos.js` supply the lesson text, references, glossary and video information. Lessons only contact YouTube when students request the player. Video access depends on the network and publisher. A direct viewing link and written lesson remain available.
- `explore.js`, `showcase.js` and `lab.js` provide the interactive examples. The prompt builder composes text locally. Students choose whether to copy it.
- `motion.js` draws the surfaces and tracks pointer motion and scrolling. Offscreen surfaces stop drawing. The system motion preference and the footer's **Reduce animation** option limit movement. `arcade.js` runs the game and scoring. `flight.js` draws the track and ship.
- Completed lessons, mission records and the motion setting stay in the browser under the current site origin. A different Codespace, host, browser or device can have a separate record. Use **My progress → Reset progress** when sharing a browser.

## Competition status

This is an AI-assisted draft. OpenAI Codex produced the code, visuals, learning materials and tests under the requester's direction. The team needs to review what it can retain under the applicable rules, verify the work, document its own contributions, complete the two official forms and publish a stable, publicly accessible judging URL. See [the rubric and submission checklist](COMPETITION.md) and [the design and testing notes](design-qa.md).
