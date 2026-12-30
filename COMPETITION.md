# TSA Webmaster review

This map uses the supplied 2027–2028 high school Webmaster rating form. The theme is an AI learning portal for grades 9–12. The weights below describe the rubric and do not predict a score.

[National theme](https://tsaweb.org/competitions/themes-and-problems?hspage=4&mspage=1) · [Event guide and rating form, pp. 397–402, school-hosted copy](https://www.pca-tsa.org/HS/HS%20-%20Webmaster.pdf) · [National submission requirements](https://tsaweb.org/competitions/competitive-event-preconference-submission-requirements)

## Preliminary round

| Criterion | Weight and maximum | Evidence and remaining work |
| --- | --- | --- |
| Functional URL, go/no-go | Required | The app opens at the root of the public directory without authentication. A persistent public deployment and logged-out access test are still required. A Codespace can sleep or require login. |
| Theme | ×2, 20 | The homepage states the audience. Three modules teach AI through familiar school scenarios. |
| Theme challenges | ×3, 30 | Fifteen lessons with 45 knowledge checks cover foundations, practical techniques and responsible use. Four labs let students classify examples, draft a prompt, evaluate evidence and edit a training set. Signal Run mixes 108 questions across the three topics in Free Play and Ranked. Students can follow a missed answer back to a lesson. The module heatmap marks lessons to retry, and a calendar records dated answers and completions. My progress shows up to 210 XP, six badges and browser-local flight records. |
| Content | ×2, 20 | Lessons use garden photos, study tasks and interviews. The 45-term glossary drawer, 20 learning sources and 15 optional videos with viewing questions support follow-up. Examples and data are identified as fictional. |
| Layout and navigation | ×2, 20 | Common navigation and footer, deep links, lesson outline, direct lab links, focus states, mobile menu, skip link, resume action and search with reset. |
| Graphics and color scheme | ×2, 20 | Real-time particle surface and mesh, local typography and icons, a labeled scatterplot with a table alternative and eight original aircraft with rotatable previews. Keyboard and touch controls support both chase and cockpit views. System and page settings offer reduced motion. |
| Function and compatibility | ×1, 10 | See [design and testing notes](design-qa.md) and the [automated tests](test/). Both flight modes use timed gates. Recheck every route in current Chrome, Edge and Firefox after public deployment. |
| Spelling and grammar | ×1, 10 | Content uses U.S. English. Proofread final team edits, external citations and form text before submitting. |
| Reference page | ×1, 10 | References lists instructional sources, theme, software, design inspiration, art and license information. Both completed team PDFs are still missing. |
| Resources and AI Reflection | ×1, 10 | The team must complete its own form using the real development history, decisions, evidence of review and ethical reflection. The disclosure on the site cannot replace it. |

## Work still required before entry

1. Review the current TSA Honor Statement, full GenAI rules, event updates and Forms Appendix through the [TSA Student Member Site](https://tsamembership.registermychapter.com/members). The event permits GenAI subject to the general rules. Their full text and any state or local requirements were not supplied. Check what the team may retain. Verify current school-year creation, chapter eligibility and student contributions.
2. Confirm all rights. Geist and Phosphor license notices ship with the assets. Keep those notices with all copies. Check publisher permissions and school network access for each embedded video. Video files remain with the publishers. Record permissions for anything added. Do not claim Codex output as student-created work.
3. Complete the official **Student Copyright Checklist** (PDF, up to one page) and **Resources and AI Reflection** (PDF, up to four pages). Use the official forms and actual team information. Review any public copies for inappropriate personal information. Never upload private records to the public repository.
4. Put the approved PDFs in `public/documents/`. In `public/pages.js`, set `documents.copyright` to `'documents/copyright.pdf'` and `documents.reflection` to `'documents/reflection.pdf'` in the documents object. Run `npm test`. Check both links on References from a logged-out browser. Pending notices are deliberately visible until the files are linked.
5. Publish the completed public directory on an always-available web server. Verify that one URL opens the main page and every linked resource works without special credentials. Check the official deadline and stop changing the entry after it. No competition entry has been submitted.

## Development record

The requester supplied the learning brief, rubric screenshots, visual references, game feedback and quality standards. OpenAI Codex developed the implementation, source review, lesson copy, synthetic data, design, animation, tests and documentation. Earlier revisions expanded the original nine lessons, added a fourth lab, built the flight game and lesson map, and introduced the glossary drawer, embedded players, activity calendars and flight credits. The current revision mixes questions across topics, adds eight aircraft models and a cockpit view, and separates Free Play from Ranked. The project keeps prior lesson IDs and flight records. No student hours or independent student work are asserted. Team members should keep a separate, accurate record of their own contributions and decisions.

The portal and Free Play require no profile. Ranked uses a local display name and username and asks students to use an alias. The leaderboard labels its 216 computer pilots and scores as simulated. Ranking points change with Ranked results. Students spend only earned flight credits on selected items. Mystery boxes are free in-flight pickups. Students can clear their profile, history and learning records from My progress.

For the reflection, record which tools actually affected a decision, what alternatives the team considered, how students checked the results and what they changed. Describe concrete safeguards such as using invented datasets and keeping answers and prompt text in the browser. Opening a lesson requests a player from YouTube, which receives network information. Explain the limits of browser-only progress and a nearest-neighbor model trained on a dozen examples.

## Semifinal interview

The guide allows up to ten minutes for the interview. These separately assessed skills depend on student performance.

| Criterion | Maximum | Practice using the actual work |
| --- | --- | --- |
| Knowledge | 20 | Explain the training data, label votes, saved progress, animation math and how claims were verified. |
| Articulation | 10 | Trace one student task from the module list to an earned badge in plain language. |
| Delivery | 10 | Rehearse a short demonstration, including keyboard and reduced-motion use. |
| Engagement and participation | 10 | Give team members space to discuss their own work and respond to questions accurately. |
