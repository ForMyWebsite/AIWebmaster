# Synapse visual and functional review

This document separates the checks for the current Signal Run game from the earlier Chrome review of the portal. Competition readiness and cross-browser verification remain open.

## Design decisions

The two sets of Swarm screenshots supplied by the requester guided the black and blue palette, slim navigation, spacious type, animated point surfaces and fine separator lines. The site renders its own graphics. The screenshots are not distributed.

- Home pairs a moving particle arc with a left-aligned introduction. The rotating mesh displays actual learning progress. A count-based predictor replaces the reference's incident chart, and a lesson map connects each topic to its practice lab and Signal Run.
- The subject selector and highlighted study prompt adapt the reference's integration and policy examples. The FAQ supports search and topic filters. A moving blue horizon closes the page.
- Taller banners blend into the reading area on scroll. The lab knot, orbiting progress rings and reference ribbons use a common particle renderer. Signal Run projects its gates onto the runway and shifts from daylight to a starry sky over a long flight. The footer and operating system support reduced motion.
- The full lesson works without external media. Lessons load a privacy-enhanced embedded player automatically. Playback waits for the viewer. The standalone file links directly to the publisher's YouTube page because local files may lack the web referrer the embedded player needs.

## Signal Run design and review checklist

The garage uses the same aircraft models as the chase camera. Students can inspect the shape, paint and attachments before spending credits. The first-person camera sits behind a visible nose. The canopy, angled consoles, stick and throttles use projected geometry. The ship, gates, crystal pickups, mystery boxes and hazards share a flight path. The radar and approach indicators reflect the same distances used to resolve crossings. A separate text display keeps the current question, speed and lane choices available in either view.

The deck contains 36 questions per topic. Each group of three draws one from each topic. Speed increases as the student progresses, while the flight report links missed answers to the relevant lessons. Free Play removes the life limit. Both modes have timed gates, so students who need unlimited reading time can use the untimed lesson quizzes.

Run `npm test` for the repository checks. For a manual review of the current game, use a clean browser profile and repeat the following checks at phone, tablet and desktop sizes.

1. Confirm that Free Play starts without a profile, continues through three misses and past the fourth question, and leaves RP unchanged. Check the fourth lane after 250 points and compare the speed at gates 1 and 20.
2. Use the keyboard, lane buttons and swipe gestures. Switch views with C and the camera button. Check the answer labels at both ends of the runway, the instrument readings and the camera preference after reloading.
3. In Ranked, try empty and invalid profile fields, then create a fictional local pilot. Verify the third wrong answer ends a flight and that the RP breakdown agrees with the standings and history. Check the 15 RP early exit after the countdown, the zero floor and the absence of duplicate charges on reload.
4. Inspect all eight aircraft previews. Try rotating the model, canceling and confirming a purchase, and changing the equipped aircraft. Check the attachment for each power and its effect on the next gate. Test both WebGL 2 and the Canvas fallback.
5. Check that each topic checkpoint carries across flights and that replaying a cleared topic does not award its XP twice. Follow a missed answer to its lesson. Reset progress and verify that the local pilot, history and equipment are cleared.

## Signal Run verification

The revised game was tested locally in isolated Chrome profiles. No scores or purchases from review sessions ship with the site.

- All 34 Node tests passed. They cover the portal and game, including two passes through the full deck, an 84-gate Ranked run, rank calculation and recovery of saved state.
- A real-time Ranked flight lost a life on each wrong answer, ended on the third miss and saved its report. Reloading restored the pilot and RP. A second flight landed after the countdown and lost 15 RP once.
- A browser test with an accelerated clock completed a 35-gate Ranked flight with 32 correct answers and a promotion to Silver. A separate 120-gate Free Play flight had 108 unique questions before the reshuffle, four lanes, all five power types and unchanged RP. The test clock ran only in the isolated browser.
- Bought Atlas, Nova, both upgrades and Ember paint with earned credits. Checked the 465-credit deduction, loadout and camera setting after reload. Canceled a purchase in another session. Confirmed that clearing progress removed the local pilot, history and inventory.
- Checked keyboard steering, clickable gates, the C shortcut and camera button. Chrome touch emulation covered a swipe, lane buttons, gate selection and camera switching. Compared all eight previews and checked the Canvas fallback with WebGL disabled.
- Checked the game menu, garage, standings, profile and flight across 320, 375, 430, 768, 1024, 1440 and 1920 px widths. A landscape check at 844 × 390 found controls below the fold. The revised flight layout uses the available screen height and keeps Land and the camera control visible. Screenshots at gate 21 also covered four lanes in both views and the nighttime transition.
- Checked approach timing at gates 1, 20 and 84 with simulated 15, 60 and 144 fps steps. The tests compare displayed estimates with actual contact, including last-instant turns, multiple objects in a single frame, camera changes, Time shift and Magnet. Projection checks cover all four lanes on a narrow and wide canvas through the camera transition.
- In Chrome, clicked all three gate faces in both views and verified the corresponding lane selection. Checked the cockpit at all seven widths and in phone landscape. Phone checks used browser emulation.

## Earlier portal verification

The following observations predate the current game revision.

- Ran the repository tests with Node to check lesson and video integrity, routes, flight scoring logic, credit accounting, purchases, saved records, streak dates, lab calculations and bundled assets.
- The earlier version was checked in isolated headless Chrome with the local preview server across 26 views at 320, 375, 430, 768, 1024, 1440 and 1920 CSS pixels. These included all lessons, four labs, home, catalog, progress, glossary, references and two game states. The layout probe checked for a single main heading, horizontal overflow and clipped buttons. The first run caught a long chart label at 1024 px. A container query fixed it. The repeat run reported no issues or page or console errors.
- For the redesigned site, repeated layout checks at all seven widths on the game menu, garage, shop, statistics, help, flight, results, modules, glossary overlay, lesson view and activity calendar. Checked the new lesson layouts and reviewed desktop and mobile screenshots. Tested skip navigation, mobile menu, changing particle frames, scrolling banners, reduced motion, homepage lesson map, prompt tabs, prediction chart, FAQ filters, empty states and recovery. Earlier Chrome checks also covered unavailable storage and an unknown route.
- Completed all 45 lesson checks with an incorrect response and retry during the course. Tested completion and resume behavior, three module badges and the 150 XP course total.
- Verified the 15 video IDs, titles and publishers against YouTube metadata. Confirmed that opening each of the 15 lessons creates its player without another click. Each player returned HTTP 200, with the expected video ID and title. A separate layout test used local frame substitutes to isolate layout from network variability. Inspected the first player preview. Full playback, captions for every video and access through school filters remain unverified.
- Tested the earlier flight scene, timer, steering and keyboard controls. Verified the three badges gave 60 game XP total, including after replay. Tested a fourth answer lane after reaching the 250-point threshold. A missed pickup initially left a stale lane hint. The corrected version updated the hint after every object.
- Canceled a purchase, then bought Prism, Ember paint, a Solar flare trail and the scanner upgrade. Verified the 165-credit deduction, reloaded, checked the equipped scanner and inspected the review screen. Confirmed Reset progress removed the equipment and credits.
- Verified the 15 completed lessons appeared on the module heatmap and the activity calendar. Checked the month/year switch and month drill-down. The tests cover leap days and current and longest streaks. Review runs used isolated browser profiles. No results ship in the site.
- Exercised the classifier, prompt validation, evidence verdicts, changes to the word predictor dataset, flashcards and reference search. Opened the standalone HTML copy and checked a lesson answer, classifier, references and flight start.
- One local Chrome load at 1440 × 900 recorded largest contentful paint of 560 ms and about 0.001 cumulative layout shift during the initial observation. This single local reading does not establish production performance. No field INP was measured.

## Remaining review

The local Edge process exited at startup and Firefox was unavailable. Test current versions of both, physical touch devices, assistive technologies and the final public deployment before judging. This review does not certify WCAG conformance. The student team must complete the official PDFs and confirm the final sources, rights and competition requirements in [COMPETITION.md](COMPETITION.md). No competition entry has been submitted.
