# Synapse

An AI learning portal for grades 9–12. Three modules cover how models learn, practical study tools and responsible use. Students can complete 15 lessons, experiment in four labs and pilot a ship in Signal Run.

[Open in GitHub Codespaces](https://codespaces.new/ForMyWebsite/AIWebmaster?quickstart=1)

## Preview the update

**Existing Codespace** — Check your branch and local changes with `git status`. On a clean `main`, run `git pull --ff-only origin main` and hard-refresh the preview. Save your own edits before integrating remote changes. The updated Signal Run screen shows **Play**, **Garage**, **Shop**, **Statistics** and **How to play**.

**New Codespace** — Start from `main`. The development container starts the server on port **4173** after attachment. Open that port in the **Ports** panel. The automatic server writes to `/tmp/synapse-preview.log`. If the server is stopped, run `npm run dev` from the repository root.

**Local development** — Use Node.js 20 or later. Run `npm run dev` and open [the local preview](http://127.0.0.1:4173/). Run `npm test` for 19 automated checks. There are no package dependencies, keys or sign-in requirements for the portal.

## Page guide

| Page | What students can do |
| --- | --- |
| Home | Start or resume a lesson, change a prediction chart, jump from a lesson map into a lab or mission, explore study prompts for six subjects and search the FAQ. |
| Modules | Use the heatmap to find unfinished work or questions to retry. All 15 lessons include a hands-on example, guided reading, a video, practice, a three-question quiz and an integrated glossary with 45 terms and flashcards. |
| AI Lab | Classify a paper plane by its measurements, build a study prompt, check claims against evidence or edit a small training set to change a word prediction. |
| Signal Run | Fly three missions at a rising pace, collect free power-ups, unlock and customize four planes, review mistakes and improve a personal best. |
| My progress | Explore month and year activity calendars, current and longest streaks, the lesson map, badges and flight records. Resume an unfinished topic or clear the records on a shared device. |
| References | Search 20 learning sources, find videos by lesson and review attribution, software licenses and the status of the two TSA documents. |

### How to play

Choose **Cruise**, **Sprint** or **Step by step**. Tap an answer gate, use a swipe, steer with A/D or the arrow keys, or select a lane by number. The fourth lane opens at the next question once you reach 250 points. Space advances to the next object or gate. After the explanation, Enter starts the next question. Step by step waits for each input. Three wrong answers end the flight. Choose **Land** to finish early.

The first of four aircraft is free. Earn flight credits from crystals, correct answers, streaks, sectors and score milestones. Use the shop to buy specific planes, paint, trails or upgrades. The garage lets you compare designs and change equipment. Purchases cost only earned credits. No money or payment service is involved. Mystery boxes appear for free on the track. Their temporary powers expire at the next gate or when a shield absorbs a collision.

A plane upgrade activates automatically on questions 1, 4, 7 and every third question thereafter. Vector gets a shield, Prism eliminates one wrong answer, Falcon doubles correct-answer points and Nova attracts crystals. See **How to play** for scoring details. The pace and lane threshold are configurable in `public/run.js`.

Complete all three questions for 10 XP per lesson. Finish all five lessons in a topic for its badge. Clear at least three of four gates in the same sector for a mission badge and 20 XP. Replaying can improve the best score. Each reward counts once. The maximum is **210 XP and six badges**.

## Development notes

- `public/index.html`, `pages.js` and `app.js` handle the browser interface, hash routes and storage. A static host only needs the contents of `public/`. The preview server serves that directory.
- `course.js`, `resources.js` and `videos.js` supply the lesson text, references, glossary and video information. A lesson loads its YouTube privacy-enhanced player immediately without autoplay. The external network receives a request even if the student does not press play. Video access depends on the network and publisher. A direct viewing link and written lesson remain available.
- `explore.js`, `showcase.js` and `lab.js` provide the interactive examples. The prompt builder composes text locally. Students choose whether to copy it.
- `motion.js` draws the surfaces and tracks pointer motion and scrolling. Offscreen surfaces stop drawing. The system motion preference and the footer's **Reduce animation** option limit movement.
- `arcade.js` connects input and timing to `run.js` for gameplay, `fleet.js` for upgrades, `hangar.js` for menus and `flight.js` for drawing the scene. `study.js` and `study.css` isolate the lesson layout. The previous lesson design is preserved in Git commit `54e3e8b`.
- `activity.js` stores local calendar dates and counts of lesson and flight answers. Prior lesson IDs retain completion credit without invented dates. The calendar starts with the first dated activity.
- Completed lessons, equipment, credits, activity, mission records and the motion setting stay in the browser under the current site origin. A different Codespace, host, browser or device can have a separate record. Use **My progress → Reset progress** when sharing a browser.

## Competition status

This is an AI-assisted draft. OpenAI Codex produced the code, visuals, learning materials and tests under the requester's direction. The team needs to review what it can retain under the applicable rules, verify the work, document its own contributions, complete the two official forms and publish a stable, publicly accessible judging URL. See [the rubric and submission checklist](COMPETITION.md) and [the design and testing notes](design-qa.md).
