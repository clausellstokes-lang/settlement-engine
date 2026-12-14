# ENGINE-CURE CHECK 1: REPORT (the one reading of ENGINE-CURE 19's unit; written 01:58 UTC on 2026-12-14)

A reader seat of the nineteenth chair. It read `lane/engine-cure-2026-12-06` at `43fdbb56194d` (ENGINE-CURE 19's close) and
changed no source and no test. Every figure below was executed in this seat's own container, on the tip or on a base
worktree at `00ede09b525f`. The probes are in `tools/` beside this file.

THE GUARANTEE READ (N-58 point 1 (a)): in every town, however it is made, every power's stored strength word is the band of
its stored share by the one band table, the one-Dominant rule after, and every stored sentence settled to a power's word is
settled to the word the town stores.

VERDICT: TWO FINDS. Find 1 is a road the builder did not walk: a Make Changes event that moves a share and sets no word. It
predates the cure. Find 2 is inside the cure's own lines: the second reading misses a claim the power step has already put
in its "hall" form. Everything else read holds as the builder said.

## 1. The roads

Each town on a road was made by the store's own generate action, as a signed-in person makes it (Germanic, Civilized threat,
seed `golden-master-v3`; Forest and Isolated for the hamlet, Plains and Road for the rest). Each road was walked by the
product's own action or function (`tools/roads.probe.mjs`, 74 walks, no error).

| Road | Reached at launch | Towns walked | Verdict |
|---|---|---|---|
| Create (the store's generate action, through the boundary) | yes | hamlet, town, city, metropolis | HOLDS: 0 words off |
| Re-roll the people (`regenSection('npcs')`) | yes | the four | HOLDS: every share, word and description equal |
| Re-roll the history (`regenSection('history')`) | yes | the four | HOLDS: the same |
| Make Changes: change of ruling power, every target, cause coup and cause election | yes: a saved settlement's page in edit mode (a premium or founder account); no door | town (3 targets), city (4), metropolis (6); the hamlet holds one power and has no target | FIND 1: 8 of 13 targets leave a word off its share, under both causes |
| Make Changes: add a faction | yes | the four | HOLDS: the new row carries no share and no word |
| Make Changes: shift the size (promotion, demotion) | yes | the four | HOLDS: the roster untouched |
| Undo, in canon (a change of ruling power taken back) | yes | the four | HOLDS: the roster restored |
| Gallery copy, the client's half (`importGallerySettlement`) | yes: the Settlements tab | the four | HOLDS: the client rewrites no share or word. The served record was not walked (under `supabase`) |
| Account file import (`prepareSettlementEntry`) | yes | the four | HOLDS |
| A load (`normalizeSettlement`) | yes | the four | HOLDS |
| An older stored shape (no `schemaVersion`: the migrations run) | yes | the four | HOLDS: no share or word written. A town stored before the cure keeps its stale word; none exists at launch, since nothing has shipped |
| The Surveyor's Build (no boundary, as `ConstructionPanel.jsx` calls it) | for its entitled accounts only | the four sizes | HOLDS: 0 words off |
| Forge (the Create boundary) | yes | the builder's 525 | HOLDS (the builder's measure, run again here) |
| A card's plain edit of a share; prose edits; renames | yes | read from the code, NOT walked | the share is refused at the door (`not_a_draft_field`); a prose edit is the person's own words; a rename writes names |
| Decrees applied at a world tick; the world pulse | NO: the Realm's door | not walked | named |
| A town made or re-rolled by the hosted engine | yes | not walked | its bundle is built from the source: the cure reaches it when the bundle is rebuilt from the joined tree (the owner's deploy) |

## 2. The sentences, by kind

Over the 525 reference births through the boundary and the bar5 law's `r2r-metropolis-3` (`tools/sentences.probe.mjs`).
Sixty of the 525 were read whole as the Power tab is handed them, by an even stride, plus the builder's three table towns:
63 towns, 219 powers, every size (thorp 10, hamlet 11, village 9, town 12, city 10, metropolis 11) and all twelve cultures.
The census shape, as a person makes a town with every dial on Random, is read by `tools/fell.probe.mjs` (300 towns,
`r2r-<size>-0` to `49`), since no word falls in the 525.

| Kind | Read over | Count | Verdict |
|---|---|---|---|
| A word off the band of its share (one-Dominant rule after) | 525 and 1 | 0 | holds |
| A commanding claim beside Minor or Suppressed (the two laws' patterns) | 525 and 1 | 0 | holds |
| law1c and law1d (bar5's detector over the printed lines) | the 63 read | 0 | holds |
| A declared line that reads a power's word, refused by the final facts | the 63 read | 0 (none printed) | holds |
| A little-say line beside Significant or above | 525 and 1 | 0 | holds |
| The underworld's line against the seat's word, both ways | 525 and 1 | 0 | holds |
| The clergy's two lines against their own predicate, both ways | 525 and 1 | 0 | holds |
| THE BUILDER'S NAMED KIND: a rung written for a lower word, beside a word that ROSE | 525 | 184 rows in 141 towns (20 in the 63 read) | NAMED, not a find: none is false of its word (below) |
| A noble body's face below the band of its power's risen word | 525 | 109 faces in 109 towns | NAMED (the chair's ruling stands, section 3) |
| A commanding claim in its "hall" form, beside a word the conservation LOWERED | 300 census towns | 3 rows in 3 towns | FIND 2 |
| A line no settler writes to a word (a ladder line drawn from the raw figure, a seat-holder's line) beside a lowered word | 300 census towns | 4 rows | NAMED, not this unit's: not settled to a word |

THE NAMED KIND, by rung: "Minor landed families with limited political reach; present in civic life but rarely decisive."
settled at Suppressed, beside Minor, 72; "Magical practitioners are consulted but not formally empowered. ..." settled at
Suppressed, beside Minor, 64; "Merchants with local reach; a consistent civic presence without yet being the dominant
commercial voice." settled at Minor, beside Significant, 48. The first two are the ladder's own line for a Minor power of
their kind, and the third is true of a Significant power that is not the leading merchant voice. Three, as the Create page
makes them (the reference configuration through the boundary, Civilized threat, seed `golden-master-v3`):
- City, Germanic, Forest, Isolated: Merchant Guilds, 24, Significant: "Merchants with local reach; a consistent civic
  presence without yet being the dominant commercial voice." (the claim it replaced at Minor: "The ruling class and the
  merchant class are the same people; ...").
- City, Germanic, Coastal, Port: Arcane Orders, 11, Minor: "Magical practitioners are consulted but not formally empowered.
  Their influence is advisory, transactional, and quietly resented."
- Metropolis, Germanic, Plains, Road: Noble Houses, 11, Minor: "Minor landed families with limited political reach; present
  in civic life but rarely decisive."

## 3. The chair's rulings judged

| Ruling | Old: truly stale? | New: holds its test's own predicate? | Judged |
|---|---|---|---|
| `defenseUnderworldLine` premise, "Minor" to "Significant" | YES: at the base the Thieves' Guild stores 18 beside "Minor"; 18 is Significant | YES: 18 beside "Significant" at the tip; the file green | stands |
| `seatOutranked` control, `r2s-under_siege-city-1` to `-4` | YES: at the base the seat stored 60 beside "Significant" (band Dominant), so it read as outranked by a Strong power; at the tip it is Dominant and outranked by none | YES: the Merchant Guild Council, 13, Minor, under Military/Guard, 27, Strong, true words both | stands |
| `houseDescLateReRead` KEEP, `r2r-city-29` to `-139` | YES: no rival of standing only because Merchant Guilds (21) and the Thieves' Guild (20) stored "Minor"; at the tip both are Significant and the original is rightly refused | YES: no power off the seat at Significant or above at any step; "hold exclusive civic power" prints | stands |
| `stressLateReRead` NEVER, `r2s-insurgency-metropolis-1` to `-3` | YES: no rival only because Merchant Guilds (19) and Religious Authorities (18) stored "Minor"; at the tip the strong line rightly prints | YES: the rival fact false after every step of the pipeline (the class's "at any point"); the plain line prints | stands |
| The 109 noble faces under a risen word, NAMED, NOT BUILT | | | stands: no contradiction on a card (below) |

The four tests run green at the tip by name (4 files, 20 cases).

THE 109 FACES, as a person meets them: in every one the power's word rose from Suppressed to Minor, and the face kept the
stored influence "low" (figure 3 in 84, 1 in 25) where the rule gives "moderate". The card's Standing line reads the share's
rank, not the influence ("first of Noble Families, the weakest power here"), so nothing on the card contradicts the word. A
hook prints an influence tag only for "high" and "moderate", so these print none where the rule would print "Moderate
influence". The printed dossier's person card prints the figure (`PWR`), a band lower. That last was read from the code and
not rendered. A person sees an absent tag and a figure a band lower, never a sentence against the word: the ruling is right.

## 4. Nothing else moved (the builder's field proof, run once)

Through the boundary, 296 of 525 towns move, and only the word (847), the clergy line (17) and the institutions' twin (24).
As the golden master runs, the dump is byte-identical at base and tip (`f8a32fcc...`). The two laws' corpora: 75 of 99 move,
the word (127) and descriptions (27), the builder's figures exactly. No person, institution or share moves: no birth moves
that the unit does not explain.

## 5. FOR THE BUILDER

FIND 1: A CHANGE OF RULING POWER LEAVES THE NEW STRONGER POWER UNDER ITS OLD WORD. Road: a saved settlement's page, edit
mode, Make Changes, "Change of ruling power", any target, cause Coup or Election. Make a Town (Germanic, Plains, Road,
Civilized threat; seed `golden-master-v3`) while signed in, and give the seat to Religious Authorities. The Power tab then
reads "Religious Authorities, 29, Significant", but 29 is Strong by the engine's own bands. Stored: `power` 29, `powerLabel`
"Significant". The same in the City (Military/Guard 26 "Significant"; Merchant Guilds 25 "Significant"; Noble Families 21
"Minor") and the Metropolis (Merchant Guilds 22 "Minor"; Military/Guard 22 "Minor"; Religious Authorities 21 "Minor"; The
Mages' Compact 11 "Suppressed"). The event adds 6 to the winner's share, renormalises nothing and sets no word. The same
code stands at the base; it is not the cure's. Beside it, not the unit's: the shares then total 106, or 133 to 139 after an
election, which keeps the deposed seat's row at its full share.

FIND 2: A CLAIM THE TABLE REFUSES STANDS BESIDE A WORD THE CONSERVATION LOWERED, WHEN THE CLAIM ALREADY READS "THE HALL".
Road: the Create page itself. Make a Metropolis with trade route, culture, threat, resources and stresses on Random,
priorities randomised, magic on, grounded content; the seeds `r2r-metropolis-35`, `-22`, `-43` give Weimiao, Vatanshari,
Hochstift. The Power tab reads "The Commercial Circle, 10, Minor" beside "Dominant commercial class at a trade nexus; they
set prices, control warehousing, and fund the hall."; "The Landed Bloc, 12, Minor" beside "Hereditary landowners whose land
rights and military obligations are structurally embedded in governance here; the hall works alongside them, not over
them."; "The Guild Alliance, 6, Suppressed" beside "Established merchant community; fund civic works and expect access to
the hall in return." At the power step the rungs run before the seat's words, so a seat that is no council has its claims
put in the "hall" form after the rungs read them. The second reading (`settleClaimsToFinalLabel` over `CLAIM_RUNGS`)
matches a claim spelled whole only from its first letter, in the council form, so the hall form is never read again. The
first two are red by `powerDescClaimLabel`'s own predicate at the tip, and at the base each stood beside the stale word. 3
rows in 3 of 300 census-shaped towns; none in the 525.
