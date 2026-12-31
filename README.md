# Synapse

An AI learning portal for grades 9–12. Three modules cover how models learn, practical study tools and responsible use. Students can complete 15 lessons, experiment in four labs and pilot a ship in Signal Run.

[Open in GitHub Codespaces](https://codespaces.new/ForMyWebsite/AIWebmaster?quickstart=1)

## Preview the update

**Existing Codespace** — Check your branch and local changes with `git status`. On a clean `main`, run `git pull --ff-only origin main` and hard-refresh the preview. Save your own edits before integrating remote changes. The updated Signal Run menu shows **Free Play**, **Ranked** and the simulated leaderboard.

**New Codespace** — Start from `main`. The development container starts the server on port **4173** after attachment. Open that port in the **Ports** panel. The automatic server writes to `/tmp/synapse-preview.log`. If the server is stopped, run `npm run dev` from the repository root.

**Local development** — Use Node.js 20 or later. Run `npm run dev` and open [the local preview](http://127.0.0.1:4173/). Run `npm test` for automated checks. There are no package dependencies, keys or sign-in requirements for the portal.

## Page guide

| Page | What students can do |
| --- | --- |
| Home | Start or resume a lesson, change a prediction chart, jump from a lesson map into a lab or Signal Run, explore study prompts for six subjects and search the FAQ. |
| Modules | Use the heatmap to find unfinished work or questions to retry. All 15 lessons include a hands-on example, guided reading, a video, practice, a three-question quiz and an integrated glossary with 45 terms and flashcards. |
| AI Lab | Classify a paper plane by its measurements, build a study prompt, check claims against evidence or edit a small training set to change a word prediction. |
| Signal Run | Fly through a mix of questions from all three topics, try two camera views, customize eight aircraft, review mistakes and track a personal best or local rank. |
| My progress | Explore month and year activity calendars, current and longest streaks, the lesson map, badges and flight records. Resume an unfinished topic or clear the records on a shared device. |
| References | Search 20 learning sources, find videos by lesson and review attribution, software licenses and the status of the two TSA documents. |

### How to play

Open [Signal Run](http://127.0.0.1:4173/#/game) in the local preview and choose a mode.

- **Free Play** gives you unlimited lives. Choose **Land** when you want to review your answers. Your ranking points stay the same.
- **Ranked** asks for a display name and username. Use an alias and keep your school private. New pilots start in Bronze with 100 ranking points (RP). Each flight gives you three lives. Each wrong answer costs a life. The third miss ends the flight. Your accuracy, score, question count, best streak and speed determine how much RP you gain or lose. Leaving a Ranked flight early after the countdown costs 15 RP, down to zero.

**Steer** with A/D or left/right arrows, press 1–4 to pick a lane, swipe sideways or tap an answer gate. Your lane at the finish line determines your answer. Press **C** or use the camera button to switch between chase and cockpit views. Gates arrive automatically. Every three questions cover all three topics. The game reshuffles after 108 distinct questions and keeps going. At 250 points the next gate opens a fourth lane. By gate 20 you have about four seconds to choose, before any slowdown power.

**Read the approach** using the distance and seconds beside the gate number. The strip below the runway marks the next crystal, mystery box or hazard and tells you which lane it occupies. Line up the nose before reaching it. Starting a turn at the last instant can leave you in the previous lane at contact. In cockpit view, the right console tracks approaching objects. Time shift updates both countdowns.

**Check standings** to find your pilot among 216 fictional competitors. The leaderboard shows nine tiers from Bronze to Apex. Open **History** to see the RP breakdown of a previous flight. The board is a local simulation. The portal does not send your profile or flight results to other players.

### Aircraft and rewards

Vector is free. Collect crystals and answer questions to earn flight credits. Streaks, topic checkpoints and score milestones add bonuses. Choose an aircraft in **Garage** and drag its preview or use the rotation controls to inspect it. Spend credits in **Shop** on specific aircraft, paint, trails or upgrades. Purchases use earned credits only. RP and lesson XP cannot be spent.

An installed upgrade activates at gates 1, 4, 7 and every third gate thereafter. Free mystery boxes on the route also grant a temporary power through the current gate.

| Aircraft | Upgrade | Effect |
| --- | --- | --- |
| Vector, Atlas | Shield | Block one hazard. A wrong answer still costs a life in Ranked. |
| Prism, Wraith | Scanner | Mark one wrong answer and close its lane after the last pickup. |
| Falcon | Double points | Double the points for a correct answer. |
| Nova, Solstice | Magnet | Draw in crystals from every lane. |
| Kestrel | Time shift | Slow the flight by 30%. |

Complete all three questions for 10 XP per lesson. Finish all five lessons in a topic for its badge. Signal Run tracks each topic in groups of four answers, even across flights. The first time you get at least three of four right in a topic, you earn its flight badge and 20 XP. These checkpoints do not end a flight. The total across lessons and flights is **210 XP and six badges**.

## Development notes

- `public/index.html`, `pages.js` and `app.js` handle the browser interface, hash routes and storage. A static host only needs the contents of `public/`. The preview server serves that directory.
- `course.js`, `resources.js` and `videos.js` supply the lesson text, references, glossary and video information. A lesson loads its YouTube privacy-enhanced player immediately without autoplay. The external network receives a request even if the student does not press play. Video access depends on the network and publisher. A direct viewing link and written lesson remain available.
- `explore.js`, `showcase.js` and `lab.js` provide the interactive examples. The prompt builder composes text locally. Students choose whether to copy it.
- `motion.js` draws the surfaces and tracks pointer motion and scrolling. Offscreen surfaces stop drawing. The system motion preference and the footer's **Reduce animation** option limit movement.
- `study.js` and `study.css` isolate the lesson layout. The previous lesson design is preserved in Git commit `54e3e8b`.
- `arcade.js` connects input and timing to the game. `run.js` sets the pace, lane threshold, question order and scoring. `fleet.js` and `rounds.js` hold the aircraft, upgrades and questions. `hangar.js` builds the menus. `ranking.js` handles profiles, RP, flight history and the simulated standings.
- `flightPath.js` projects lane and distance coordinates for both views and translates taps back to lanes. `flight.js` draws the runway and gates, `pickups.js` draws rotating objects, and `cockpit.js` projects the nose, canopy, controls and instruments onto the canvas. `run.js` calculates the crossing times and checks the physical lane at each crossing. `aircraft.js` uses WebGL 2 when available and falls back to Canvas 2D. Garage thumbnails and the chase view share the aircraft models.
- `activity.js` stores local calendar dates and counts of lesson and flight answers. Prior lesson IDs retain completion credit without invented dates. The calendar starts with the first dated activity.
- Completed lessons, equipment, credits, activity, flight records, camera preference, pilot profile, rank history and the motion setting stay in the browser under the current site origin. A different Codespace, host, browser or device can have a separate record. **My progress → Reset progress** clears learning and game data, including the local pilot profile.

## Competition status

This is an AI-assisted draft. OpenAI Codex produced the code, visuals, learning materials and tests under the requester's direction. The team needs to review what it can retain under the applicable rules, verify the work, document its own contributions, complete the two official forms and publish a stable, publicly accessible judging URL. See [the rubric and submission checklist](COMPETITION.md) and [the design and testing notes](design-qa.md).
