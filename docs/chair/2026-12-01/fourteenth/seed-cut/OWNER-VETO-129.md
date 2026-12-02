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

## Under the owner's word of 2026-12-02 (SEED-5): what changed for his users, and what is left

His bar: no easily accessible manual way, on the website, to put a seed in and generate. TIP-129.md's last section lists every way a person could hand the website a seed and what each does now; none is honoured.

**What an honest DM loses (CONFIRMED by runs; each is the price of closing a road):**
- An off-stage counterparty (a "phantom") imported from the DM's own account export becomes a different town when forged than it would have before the export. The import drops its seed, and the Forge mints a new one.
- An account export made before this point keeps each version-history snapshot's seed. Imported now, such a snapshot comes back without it: reverting to it and then regenerating builds a different world than the original, and a history reroll words its events differently. An export made now loses nothing new; its snapshots already leave without their seed.
- Map work (the gallery's map page and map import, the map editor) is tabled as the owner's separate program (129-S13); what is built there is pushed and held for his word.

**Left as they are (inert, because nothing on the website accepts a seed):**
- A realm imported from an older account file keeps the old default name it was stored with. It prints as plain "Instant Realm" everywhere he sees it.
- His first pair of statements (the count and the UPDATE for stored default realm names) does not reach those imported rows, a seed typed with trailing whitespace, or a legacy row's inner name.
- Both pairs of statements are OPTIONAL tidying. TIP-129.md says what the UPDATE does if it meets a row it cannot change: it stops, and it changes nothing.

## More lines that rest on a seed (found after the first list; untouched)

| # | where it prints | the line, as printed |
|---|---|---|
| 12 | About, the tick diagram's first input box (`aboutSchematics.jsx`) | "seed" |
| 13 | The pantheon author's latent-pantheon heading (`src/copy/deityAuthoring.js` `latentLabel`) | "Latent pantheon in every seed" |
| 14 | Its detail line (`deityAuthoring.js` `latentDetail`) | "Every settlement is generated with gods already latent in its seed, identical for every account. Tier never touches generation." |
| 15 | Status page, the generation row (`public/status.html`) | "Forging a settlement from a seed." |
| 16 | The content sample's receipt (`ContentSampleReceipt.jsx`) | "Unsaved sample settlement · same seed before and after" |
| 17 | The admin trends panel, staff only (`AdminTrendsPanel.jsx`) | "Pick a config signature to see the output spread across seeds." |

**MARKED, then CHANGED on his deferral (below): the Covenant page, "No lock-in" (line 9 above).** "The simulation is deterministic: the same seed makes the same world, everywhere." After this point a person can neither see nor type a seed. A promise that rests on him holding one, and carrying it elsewhere, is a promise he cannot use. The product still keeps each world exactly as it was made; the sentence now describes something he cannot reach. The owner's to reword or keep.

## Words changed on the owner's deferral (129-S14; the chair's words, 2026-12-02)

| page | before | after |
|---|---|---|
| Terms (`TermsPage.jsx`) | "Shared surfaces show a sanitized, public projection: the generation seed and private configuration are never exposed on them." | "Shared surfaces show a sanitized, public projection: the generation seed and private configuration are not shown on them." |
| Privacy (`PrivacyPage.jsx`) | "Generation seeds and private configuration are never exposed on shared or gallery surfaces." | "Generation seeds and private configuration are not shown on shared or gallery pages." |
| Covenant, "No lock-in" (`CovenantPage.jsx`, line 9 of the first list) | "The simulation is deterministic: the same seed makes the same world, everywhere." | "The simulation is deterministic: a saved world rebuilds the same way, every time." (the rest of the paragraph stands) |

The other lines that rest on a seed (the first list, and lines 12 to 17) stay untouched, the owner's.
