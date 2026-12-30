# Synapse visual and functional review

**Local review passed in Chrome.** The checks below cover the expanded portal. Competition readiness and cross-browser verification remain open.

## Design decisions

The two sets of Swarm screenshots supplied by the requester guided the black and blue palette, slim navigation, spacious type, animated point surfaces and fine separator lines. The site renders its own graphics. The screenshots are not distributed.

- Home pairs a moving particle arc with a left-aligned introduction. The rotating mesh displays actual learning progress. A count-based predictor replaces the reference's incident chart, and a lesson map connects each topic to its practice lab and flight mission.
- The subject selector and highlighted study prompt adapt the reference's integration and policy examples. The FAQ supports search and topic filters. A moving blue horizon closes the page.
- Taller banners blend into the reading area on scroll. The lab knot, flight gates, orbiting progress rings and reference ribbons use a common particle renderer. The mobile layout moves the artwork above the copy. The footer and operating system support reduced motion.
- The full lesson works without external media. Video embeds load on request. The standalone file links directly to the publisher's YouTube page because local files may lack the web referrer the embedded player needs.

## Verification performed

- Ran the 11 repository tests with Node. They check lesson, question and video integrity, routes, stored record handling, compatibility with the earlier nine lesson keys, lab calculations, mission scoring and bundled assets. Run `npm test` to repeat them.
- Used isolated headless Chrome with the local preview server to check 26 views at 320, 375, 430, 768, 1024, 1440 and 1920 CSS pixels. These included all lessons, four labs, home, catalog, progress, glossary, references and two game states. The layout probe checked for a single main heading, horizontal overflow and clipped buttons. The first run caught a long chart label at 1024 px. A container query fixed it. The repeat run reported no issues or page or console errors.
- Inspected desktop and narrow screenshots. Tested skip navigation, mobile menu, changing particle frames, scrolling banners, reduced motion, homepage lesson map, prompt tabs, prediction chart, FAQ filters, empty states and recovery. Earlier Chrome checks also covered unavailable storage and an unknown route.
- Completed all 45 lesson checks with an incorrect response and retry during the course. Tested completion and resume behavior, three module badges and the 150 XP course total.
- Verified the 15 video IDs, titles and publishers against YouTube metadata. Confirmed that all 15 lesson players were created only on request and that each embed URL returned a successful HTTP response. Inspected the first player preview. Full playback, captions for every video and access through school filters remain unverified.
- Tested the moving flight scene, arrow keys, A/D, number keys, on-screen lane buttons, Space and Enter. Completed each mission in untimed mode with four correct gates, eight diamonds and no hazards hit, scoring 620 points per run. Replayed a mission, checked that total XP stayed at 210 with six badges, reloaded the records, canceled a reset and then confirmed a reset. Checked that ending a flight returns the distance bar to zero.
- Exercised the classifier, prompt validation, evidence verdicts, changes to the word predictor dataset, flashcards and reference search. Opened the standalone HTML copy and checked a lesson answer, classifier, references and flight start.
- One local Chrome load at 1440 × 900 recorded largest contentful paint of 1,384 ms and no layout shift during the initial observation. This single local reading does not establish production performance. No field INP was measured.

## Remaining review

The local Edge process exited at startup and Firefox was unavailable. Test current versions of both, physical touch devices, assistive technologies and the final public deployment before judging. This review does not certify WCAG conformance. The student team must complete the official PDFs and confirm the final sources, rights and competition requirements in [COMPETITION.md](COMPETITION.md). No competition entry has been submitted.
