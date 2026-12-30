# Synapse visual and functional review

**Local review passed in Chrome.** The checks below cover the expanded portal. Competition readiness and cross-browser verification remain open.

## Design decisions

The two sets of Swarm screenshots supplied by the requester guided the black and blue palette, slim navigation, spacious type, animated point surfaces and fine separator lines. The site renders its own graphics. The screenshots are not distributed.

- Home pairs a moving particle arc with a left-aligned introduction. The rotating mesh displays actual learning progress. A count-based predictor replaces the reference's incident chart, and a lesson map connects each topic to its practice lab and flight mission.
- The subject selector and highlighted study prompt adapt the reference's integration and policy examples. The FAQ supports search and topic filters. A moving blue horizon closes the page.
- Taller banners blend into the reading area on scroll. The lab knot, flight gates, orbiting progress rings and reference ribbons use a common particle renderer. The mobile layout moves the artwork above the copy. The footer and operating system support reduced motion.
- The full lesson works without external media. Lessons load a privacy-enhanced embedded player automatically. Playback waits for the viewer. The standalone file links directly to the publisher's YouTube page because local files may lack the web referrer the embedded player needs.

## Verification performed

- Ran the 19 repository tests with Node. They check lesson and video integrity, routes, flight controls and scoring logic, credit accounting, purchases, saved records, streak dates, lab calculations and bundled assets. Run `npm test` to repeat them.
- The earlier version was checked in isolated headless Chrome with the local preview server across 26 views at 320, 375, 430, 768, 1024, 1440 and 1920 CSS pixels. These included all lessons, four labs, home, catalog, progress, glossary, references and two game states. The layout probe checked for a single main heading, horizontal overflow and clipped buttons. The first run caught a long chart label at 1024 px. A container query fixed it. The repeat run reported no issues or page or console errors.
- For the redesigned site, repeated layout checks at all seven widths on the game menu, garage, shop, statistics, help, flight, results, modules, glossary overlay, lesson view and activity calendar. Checked the new lesson layouts and reviewed desktop and mobile screenshots. Tested skip navigation, mobile menu, changing particle frames, scrolling banners, reduced motion, homepage lesson map, prompt tabs, prediction chart, FAQ filters, empty states and recovery. Earlier Chrome checks also covered unavailable storage and an unknown route.
- Completed all 45 lesson checks with an incorrect response and retry during the course. Tested completion and resume behavior, three module badges and the 150 XP course total.
- Verified the 15 video IDs, titles and publishers against YouTube metadata. Confirmed that opening each of the 15 lessons creates its player without another click. Each player returned HTTP 200, with the expected video ID and title. A separate layout test used local frame substitutes to isolate layout from network variability. Inspected the first player preview. Full playback, captions for every video and access through school filters remain unverified.
- Tested the moving flight scene, timer, steering and keyboard controls. Cleared a sector in each mission and replayed a mission. Verified all three badges give 60 game XP total, including after replay. Tested a fourth answer lane after reaching the 250-point threshold. A missed pickup initially left a stale lane hint. The corrected version updates the hint after every object.
- In a fresh browser profile, four perfect four-gate sectors earned 296 credits. Canceled a purchase, then bought Prism, Ember paint, a Solar flare trail and the scanner upgrade. Verified the 165-credit deduction, reloaded, checked the equipped scanner and answered three questions incorrectly to inspect the review screen. Confirmed Reset progress removed the equipment and credits. A timed Cruise gate also completed. Unit tests cover all aircraft upgrades and the shield, magnet, scanner, double points and time shift effects.
- Verified the 15 completed lessons appeared on the module heatmap and the activity calendar. Checked the month/year switch and month drill-down. The tests cover leap days and current and longest streaks. Review runs used isolated browser profiles. No results ship in the site.
- Exercised the classifier, prompt validation, evidence verdicts, changes to the word predictor dataset, flashcards and reference search. Opened the standalone HTML copy and checked a lesson answer, classifier, references and flight start.
- One local Chrome load at 1440 × 900 recorded largest contentful paint of 560 ms and about 0.001 cumulative layout shift during the initial observation. This single local reading does not establish production performance. No field INP was measured.

## Remaining review

The local Edge process exited at startup and Firefox was unavailable. Test current versions of both, physical touch devices, assistive technologies and the final public deployment before judging. This review does not certify WCAG conformance. The student team must complete the official PDFs and confirm the final sources, rights and competition requirements in [COMPETITION.md](COMPETITION.md). No competition entry has been submitted.
