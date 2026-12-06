# SITE-WORDS 2: state

Updated 2026-12-06T16:20Z. Branch `lane/site-words-2-2026-12-06`. Product words read at 209acefc40 (`lane/fourth-join-2026-12-06`). Nothing built, run or changed in the product.

## Unit 1, About: DONE (`PAGE-about.md`)

- Files read whole: `src/components/about/AboutWhatThisIs.jsx`, `src/components/howto/AboutManifesto.jsx`, `src/components/about/CompareSection.jsx`, `src/components/howto/aboutSchematics.jsx`, `src/components/howto/ForgeExactDemo.jsx`, `src/components/howto/FoundersRoll.jsx`, `src/components/organic/HouseColophon.jsx`; around the line: `src/lib/routes.js` (82, 117, 392-396, 459), `src/lib/seo.js` (60-100), `src/lib/flagRegistry.js`, `src/components/primitives/PageHeader.jsx` (props), `src/design/organic/logo.js:101`, `src/config/entitlementLadder.js:243`, the counts in `compendiumData.generated.js`.
- Measured against the start message: About mounts NO questions tab. `AccountFAQ.jsx` is mounted by the Guide (`HowToUse.jsx:509`) and Account. B5 goes to the Guide's table. CONFIRMED.
- Counts: 92 rows; visible words 2,869 today, 1,996 after (30% cut); 27 points today, 26 after; words to a point 106 to 77 (peers 61, thin); devices about 20 to 6 (peers 5).
- Signs before and after: RULE B 4 to 0; W1 28 to 0; W2 3 to 0; W3 3 to 0; W4 1 to 0; W5 13 to 1 (the owner's description); W6 1 to 0; W9 1 to 0; W11 2 to 0; W12 3 to 0; W13 2 to 0; A1 7 to 1; A8 2 to 0; A12 1 to 0; A13 8 to 5 (one claim in five lines, held for the owner).
- Found: the covenant's "No change can happen without leaving a receipt" against the registry: 115 of 158 operations carry no receipt reference (CONFIRMED by count). Held for the owner, PAGE-about section 7.
- Pins that hold a changed line: `tests/ui/aboutManifesto.test.jsx:47`. None changed.
- PLAUSIBLE: the founders' roll prints nothing today; no meta test reads the title by text; "no wall-clock input" in the tick.

## Unit 2, the Guide: STOPPED by the context limit (`PAGE-guide.md`)

- Tabled in page order: the head (title, description, eyebrow, h1, subtitle), the section menu, Quick start (six steps, the aside, the tip), the voiced coda (the form that prints: `handbookVoice: true`, `src/lib/flagRegistry.js:117`), Power user (three blocks), and the Living World's first line (`HowToUse.jsx:552-554`). B5 written in at its place as RULED. A short table keeps the plain form in step (B9, B10 as ruled).
- STOPPED BEFORE: `src/components/howto/LivingWorldTab.jsx` (not read); the Reference (`HowToUse.jsx:445-499`, read, not tabled); the questions (`AccountFAQ.jsx` and its answers in `src/copy/en.js`, not read). The next seat starts at `LivingWorldTab.jsx`.
- Files read: `HandbookVoiced.jsx` whole; `HowToUse.jsx` whole (comment lines skipped); `aboutMapping.js:60-92`; `ModeSelector.jsx:24-25`; searches for each named control.
- Counts for the rows tabled: 1,227 words today, 885 after (28%); devices about 9 to 2 (peers 1).
- Signs before and after: RULE B 5 to 0; W1 10 to 0; W5 5 to 0; W6 1 to 0; W7 1 to 0; W9 1 to 0; W10 1 to 0; W11 8 to 0; W12 6 to 0; A1 2 to 0; A8 4 to 0; A12 1 to 0; A13 5 to 0 (two items marked UNPROVEN for the builder).
- Found: four controls named by names the product no longer prints ("Institution Configuration", "Stress Conditions", "Link Neighbour", "Set as Neighbour"; `git grep -i` over `src/components`, `src/copy`): two renamed, two kept and marked UNPROVEN. With B7 applied, the voiced coda never says the Narrative Layer is AI: V4b adds the landing's own disclosure.
- Pins that hold a changed line: `VOICED_ANCHOR` ("This one keeps a world.") in `tests/components/handbookVoice.test.jsx:155,161,188,205`; `STEPS` at `:44`; `tests/components/howToInversion.test.jsx:35-36`; `tests/build/prerenderRoutes.test.js:46,49`; the heading pins listed in PAGE-guide section 5. None changed.
- PLAUSIBLE: "Generate" as the Create button's label; "the Institutions step"; the seven relationship types; "Map AI Prompt"; the price "$2.99" is UNPROVEN.

## Context

About 180k tokens at the end of unit 2 (own count). Stopped under the 200k line.
