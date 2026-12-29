# Synapse visual and functional review

**final result: passed** for the adapted design and local Chrome workflows described below. Competition readiness and cross-browser sign-off remain open.

## Comparison

The two user-supplied Swarm captures guided the art direction. The website uses its own educational content, independent particle calculations and learning controls. The source screenshots are not distributed.

- The original 1532 × 640 landing reference shows a slim black bar, left-aligned two-line title, a luminous blue arc and two visible actions. The first Synapse capture at that size pushed the actions below the fold. A shorter header and height-aware hero now keep both actions visible there. The revised screenshot also showed the adjusted letter spacing and blue highlights.
- The lower section preserves the reference’s split layout, with the curriculum on the left and a moving, triangular wireframe sphere on the right. The progress display uses actual results. The site uses one overlay and a module list to make room for lesson summaries. The sticky marketing navigation was omitted to leave room for reading.
- At narrow widths the arc moves above the headline, navigation collapses, lessons precede the module outline and the lab reflows into one column. Mobile and desktop full-page screenshots were reviewed for the home, lesson, module list, three labs, glossary, progress and references views.

## Checks performed

- The local Node server and an isolated headless Chrome 158 session ran together. The in-app browser could not connect across the local sandbox. Headless Chrome loaded the site with zero reported page errors, console errors or failing local requests on the tested routes.
- Tested 320, 375, 430, 768, 1024, 1440 and 1920 CSS pixels. The automated layout probe found one main heading per view and no page-level horizontal overflow. The 320 px check included the expanded classifier table.
- Tested skip link, mobile menu dismissal and selection, pause and resume, a reduced-motion session, blocked storage, unknown route, empty answer, hint, success, repeat check, reload, progression to 90 XP and three badges, cancel and reset.
- Changed the classifier vote count and measurements using the keyboard and plot. Tested required prompt fields, study method changes and copying. Selected incorrect and correct verdicts. Tested glossary search, filters, zero results and recovery.
- Five repository tests cover scoring, lesson integrity, internal destinations, classifier behavior across 1,800 combinations and local assets. Run them with `npm test`.
- A final local 1440 × 900 run measured 596 ms largest contentful paint and about 0.001 cumulative layout shift via browser performance observers. These are individual local readings. No field INP or production performance score was measured.

## Open verification

The Edge process exited during startup in the sandbox. Firefox was unavailable. Recheck those browsers, physical touch devices, assistive technologies, public hosting, source links and official PDFs before judging. This review does not certify WCAG conformance. No hosted Codespace or live competition submission was created.
