# Synapse

An interactive AI learning portal for grades 9–12. Students work through nine short lessons, practice in three browser-based labs and earn 10 XP for each completed lesson. Each of the three modules has its own badge.

[Open in GitHub Codespaces](https://codespaces.new/ForMyWebsite/AIWebmaster?quickstart=1)

## Preview

Create a Codespace from `main`. The dev container starts the preview on port **4173** after attachment. Open that port in the **Ports** panel if a preview does not appear. If the server is stopped, run `npm run dev` in the repository root. The automatic server log is in `/tmp/synapse-preview.log`.

With Node.js 20 or later installed locally, use the same command and open [the local preview](http://127.0.0.1:4173/). No package installation, accounts, API keys or database are needed. Run `npm test` for the five included checks.

## How it works

- `public/index.html` loads the site. Hash links preserve deep links in a Codespaces preview or on a static host under a subdirectory.
- `public/pages.js` renders the views. `public/app.js` connects navigation, lesson checks, storage and reset actions.
- `public/course.js` contains the lesson material and scoring rules. Repeat checks never award extra XP.
- `public/lab.js` contains the airplane classifier, study prompt builder and evidence exercise. Inputs stay on the page. The builder composes text locally and never calls a chatbot.
- `public/resources.js` supplies the glossary and source list. Local asset licenses accompany the files under `public/assets/`.
- `public/motion.js` computes a point surface and a rotating mesh. The pause button, system motion preference and offscreen detection limit animation.
- `server.mjs` serves only the public files. A static hosting service only needs the contents of `public/`.

Completion IDs and the motion setting stay in the browser for the current site origin. A new Codespace or a new host can have a different origin. Progress does not follow the student across devices. For shared computers, use **My progress → Reset progress** between students.

## Competition status

This is an AI-assisted draft. OpenAI Codex produced the initial code, visuals, learning materials and tests. The student team must review the applicable rules, verify the material, document its own work, and complete the required forms. See [the rubric and submission checklist](COMPETITION.md) and [the design and testing notes](design-qa.md).

The repository and Codespaces workspace are development resources. The judging URL must open the working site without a sign-in.
