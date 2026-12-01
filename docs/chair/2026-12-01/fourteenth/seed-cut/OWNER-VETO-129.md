# OWNER-VETO-129: words that point 129 did not change, and words it did, for the owner

Point 129 (the owner's rule of 2026-12-01: no seed shown to anyone, and no way to type or pass one in to generate) left these lines **untouched** on the chair's instruction (decision SEED-3: words to his users are the owner's). Each promises determinism. None asks a person to type a seed, and none shows one. Each is listed as printed today, with where it prints.

| # | where it prints | the line, as printed |
|---|---|---|
| 1 | Landing page, the brief card (`src/copy/landing.js` `brief.deterministic`) | "Same seed, same town. Every time." |
| 2 | About, "What this is" (`AboutManifesto.jsx`) | "The same seed yields the same world, every time, so the town you prepped last week is byte-for-byte the town at the table tonight." |
| 3 | About, the Covenant claim (`AboutManifesto.jsx`) | "The same seed can never yield a different world." |
| 4 | About, the tick diagram's caption (`AboutManifesto.jsx`) | "Your seed, your constraints, and the prior state feed one deterministic tick." |
| 5 | About, the tick diagram's spoken label (`aboutSchematics.jsx`, aria-label) | "… the same seed always yields the same result." |
| 6 | About, "See it for yourself" (`ForgeExactDemo.jsx`) | "Same seed, same world. No re-roll behind your back." |
| 7 | About, the comparison (`CompareSection.jsx`) | "… reproducible from its seed, and saved." |
| 8 | Roadmap card `same-seed` (`src/data/roadmapLedger.js`) | title "Same seed, same world, forever"; summary "A world is stable and reproducible. The same seed always builds the same place, down to the last street, so what you share is exactly what the table gets." |
| 9 | Covenant page, "No lock-in" (`CovenantPage.jsx`) | "The simulation is deterministic: the same seed makes the same world, everywhere." |
| 10 | Status page (`public/status.html`) | "Your same seed still builds the same world once service returns." |
| 11 | A landing map exhibit (`public/landing-maps/k4-exhibit/index.html`) | "Same seed → the same town, forever." |

Line 8's summary says "what you share is exactly what the table gets". With the seed no longer shown or typed, sharing happens only through the product's own share surfaces, so the sentence still reads true there. It is listed because it is the nearest of these lines to a promise about sharing a seed.

## Words point 129 DID change (the chair's decisions; listed for the owner's veto)

| where | before | after |
|---|---|---|
| The realm's Surprise-me hint (`InstantWorldEntry.jsx`) | "Surprise me rerolls the seed and every unpinned knob. Kept knobs hold. Same seed always rebuilds the same realm." | "Surprise me rerolls every unpinned knob. Kept knobs hold." |
| A new realm's default name (`composeInstantWorld.js`), and a stored default as it prints | D10 (by message) | "Instant Realm" |
| `docs/CREATOR_KIT.md` §1 | "That makes a **curated seed** the most honest marketing asset there is: anyone can paste it and get the exact town in the screenshot." | "That makes a **curated seed** the most honest marketing asset there is: the town in the screenshot is one the product keeps in its committed showcase set and rebuilds exactly, every time." |
| `docs/CREATOR_KIT.md` §2 | "Each captured from a **curated seed** so the caption can name the seed and a reader can reproduce it." | "Each captured from a **curated seed**, so the shot is one the product can rebuild exactly." |
| The Bounty page (`BountyPage.jsx`) | "Include the world seed and what you were looking at, if you can. The seed is the world, bit for bit, so a seed lets us stand exactly where you stood." | "Tell us what you were looking at, and send it from the feedback button inside that town." |
