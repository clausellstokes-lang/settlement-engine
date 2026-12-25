// narrativeData.js — PURE DATA (A+ Track H / data-schema.3).
//
// The two executable template tables that drew randomness at render time —
// PRESSURE_SENTENCES (succession_void calls rng) and POLITICAL_FLAVOR (closures
// call pickRandom2) — were moved to src/generators/narrativeText.js, which is
// allowed to import from the generators layer. This file now holds only pure
// string tables: no runtime imports, no RNG capture. Covered by the src/data
// purity lint (eslint.config.js) + tests/domain/dataPurity.test.js.

// THE CRISIS-SCOPED FLAGS (CENSUS-2e unit 1, R-AF): the ledger's opted ARRIVAL_SCENES pools; in these a line
// that says nothing of a crisis is calm. The arrival site's wiring passes `crisisScoped: true` for them.
export const ARRIVAL_SCENES_CRISIS_SCOPED = Object.freeze(['market', 'ordinary']);

export const ARRIVAL_SCENES = {
  market: [
    { text: (r) =>
      `The noise of ${r}'s market carries out to the road, all voices and animals and things being loaded and dropped.`, crisis: ['any'] },
    (r) =>
      `${r}'s market day is noisy and crowded, but it has been held in the same place for so long that everybody knows where to stand.`,
    { text: (r) =>
      `By mid-morning the road into ${r} is thick with carts, all of them heading for the same square, and you have only to follow them.`, crisis: ['any'] },
    { text: (r) =>
      `You reach ${r} as everyone else is leaving. The market has ended for the day, and people are going home with their purchases and their news.`, crisis: ['any'] },
    // L2 (PAGE-2's lines, 2026-11-20; docs/chair/2026-11-20/content/page/L2-LINES.md): APPENDED, so every line above keeps its index.
    // The pool is crisis-scoped: a line true under any crisis writes `crisis: any`; the settled hum writes nothing and stays calm
    { text: (r) =>
      `Every path into ${r} seems to lead to the same place, and you follow the people carrying baskets until it does.`, crisis: ['any'] },
    (r) =>
      `Awnings of every colour cover the middle of ${r}, and the buying and selling under them has settled into a steady hum.`,
    { text: (r) =>
      `Someone on the road into ${r} asks whether you are buying or selling, and seems satisfied with either answer.`, crisis: ['any'] },
  ],
  river: [
    (r) =>
      "You smell the river first: reeds, clean water and the mud of a bank that people use every day.",
    (r) =>
      `${r} runs along the water, messy at the waterfront and tidier as you go inland.`,
    { text: (r) =>
      `Round the bend in the river you hear ${r}: a mill wheel, boats knocking against a jetty, someone calling a tally across the water.`, needs: ['institution: mill', 'institution: docks'] }, // R2-CODE-A-4 (CENSUS-2 a/docks): a jetty only where the roster holds a landing (the docks atom)
    { text: (r) =>
      `By road you come into ${r} the back way, past the yards and the drying nets, because the place faces the river.`, needs: ['trade at work: fish'] }, // BAR6-CULTURE (B4): declares what it presumes
    // L2 (PAGE-2's lines, 2026-11-20): APPENDED; each says only the river and its bank, as the first two lines do
    (r) =>
      `The road into ${r} follows the river for the last mile, and most of the houses keep to the bank.`,
    (r) =>
      `You come into ${r} along the riverbank, where steps go down to the water and someone is filling a bucket at the bottom of them.`,
    (r) =>
      `Trees lean over the river on the way into ${r}, and the first houses stand just above the line where the bank turns to mud.`,
    (r) =>
      `The river bends around ${r}, so that you see the settlement twice on the way in: once across the water, and once on arriving.`,
  ],
  port: [
    // R2-CODE-A item 4 (the cold list REVIEW-W2A-3, HIGH #1): the four harbour scenes declare the docks; 44 of
    // the census's 92 port scenes are a shore with no harbour, and the two rows after them say only the shore.
    { text: (r) =>
      `The harbour at ${r} lies beyond the last rise. There are masts above the roofs and gulls over the quays, and the air smells of salt.`, needs: ['docks'] },
    { text: (r) =>
      `On the sea side of ${r} warehouses and chandlers crowd the waterfront, and the older streets climb up behind them.`, needs: ['tier: ≥ village', 'docks'] }, // BAR6-CULTURE (6a, B4): a size word declares its band
    { text: (r) =>
      `From the road into ${r} you hear rigging knocking against masts, dock crews calling out cargo tallies and the surf on the harbour wall.`, needs: ['docks'] },
    { text: (r) =>
      `The road into ${r} drops towards a crowd of masts, and the working port smells of tar, salt, fish and woodsmoke.`, needs: ['docks'] },
    { text: (r) =>
      `You can taste the salt a mile short of ${r}, and then the road comes down to the sea.`, needs: ['coast'] },
    { text: (r) =>
      `${r} faces the open water, and the wind off the sea carries salt and weed a long way inland.`, needs: ['coast'] },
    // L2 (PAGE-2's lines, 2026-11-20): APPENDED; the shore's two declare the coast, the moorings the docks, as their siblings do
    { text: (r) =>
      `The last stretch of road into ${r} runs beside the sea, and the sound of the surf keeps you company the whole way.`, needs: ['coast'] },
    { text: (r) =>
      `Gulls ride the wind above ${r}, and the roofs nearest the water are crusted pale with salt.`, needs: ['coast'] },
    { text: (r) =>
      `Boats ride at their moorings in the harbour below ${r}, and the smell of tar and rope comes up the road to meet you.`, needs: ['docks'] },
  ],
  smoke: [
    { text: (r) =>
      `Smoke from a hundred cookfires in ${r} drifts towards you, and no two of them smell the same.`, needs: ['population: ≥ middling'] },
    (r) => `For a long time ${r} is only a smear of smoke on the horizon.`,
    (r) =>
      `You smell woodsmoke, bread and livestock in ${r}, as you would anywhere that people have cooked the same suppers side by side for generations.`,
    (r) =>
      `The smoke above ${r} stands straight up in the still air in a dozen thin columns.`,
    // L2 (PAGE-2's lines, 2026-11-20): APPENDED; smoke seen and smelt on the way in, and no count of fires (the cookfire line declares its own)
    (r) => `Smoke on the skyline is all you see of ${r} for the last hour of the road, and then the roofs are suddenly there.`,
    (r) => `The wind brings you the smoke of ${r} in gusts, now strong, now gone, as the road winds towards it.`,
    (r) => `Woodsmoke hangs low over ${r} in the morning air, and the roofs show through it one at a time as you come closer.`,
  ],
  guild: [
    { text: (r) =>
      `You can hear somebody hammering metal in ${r}'s smithing quarter, in a craftsperson's steady rhythm.`, needs: ['institution: smith'] },
    (r) => `${r} smells of sawdust and tallow, and sharply of a tanner at the edge of town.`,
    { text: (r) =>
      `A lathe whines in ${r}, there is a smell of fresh shavings, and behind an open workshop door people are working without hurry.`, excludes: ['crisis: threat', 'crisis: hunger'] }, // BAR6-CULTURE (B4): declares what it presumes. SEAM-CULTURE (2026-11-17, BRIEF-BAR6-SEAM item 4: the table's row 141, whose reason named a guild-roster key no route reaches, `arrivalScene.js :: ROUTE_TO_SCENE`): the dye-vats named a dyer no declaration gave; the lathe's own shavings stand in, and its unhurried ease is refused under the whole of its family (threat and hunger), as the door asks of a new line. Was "the reek of the dye-vats", `excludes: ['crisis: threat']`.
    { text: (r) =>
      `There is no more room inside the walls of ${r}, so timber is stacked to season along the approach, with half-finished goods under the eaves.`, needs: ['timber at hand', 'walls'] }, // BAR6-CULTURE (B4): declares what it presumes
  ],
  ordinary: [
    (r) =>
      `${r} is an ordinary place. People live there and work and argue and sleep.`,
    { text: (r) =>
      `The houses gather along the road into ${r} so gradually that you can't say where the settlement begins.`, crisis: ['any'] },
    (r) =>
      `From the road ${r} looks like a working settlement of reasonable size, with nothing to admire and nothing to complain of.`,
    { text: (r) =>
      `A child runs past you on the road into ${r}, chasing something or being chased. Nobody in the street pays attention.`, crisis: ['any'], needs: ['tier: ≥ village'] }, // BAR6-CULTURE (6a-w, 16 small towns of the 720): a street is a village's; its twin below (the slot keeps its draw)
    { text: (r) =>
      `A child runs past you on the road into ${r}, chasing something or being chased. Nobody else on the road pays attention.`, twinOf: 'A child runs past you on the road into {name}, chasing something or being chased. Nobody in the street pays attention.', crisis: ['any'], needs: ['tier: ≤ hamlet'] }, // BAR6-CULTURE: the small-place twin. VETOABLE wording (the owner's).
    { text: (r) =>
      `A merchant argues with a carter on the road into ${r} about the size of a load, as they clearly do every day.`, crisis: ['any'], needs: ['market'] }, // R2-CODE-A-4 (CENSUS-2 a/merchants): a daily merchant only where the roster holds a market
    { text: (r) =>
      `The first person you meet on the road into ${r} wants to know your business, and the second already knows it.`, crisis: ['any'] },
    // L2 (PAGE-2's lines, 2026-11-20): APPENDED. The pool is crisis-scoped (silence reads calm): a line true under any crisis
    // writes `crisis: any`, as its siblings do; the two everyday scenes a crisis could belie write nothing and stay calm
    { text: (r) =>
      `The first building you pass on the way into ${r} is somebody's house, and so is the second, and so, it turns out, is most of the rest.`, crisis: ['any'] },
    { text: (r) =>
      `A dog trots out to look you over on the road into ${r}, decides you are of no interest, and trots back.`, crisis: ['any'] },
    (r) =>
      `Washing hangs in the yards along the road into ${r}, and someone calls a greeting from behind it without looking to see who you are.`,
    (r) =>
      `A cart has stopped half across the road into ${r} while its driver talks to someone over a fence, and nobody minds going round it.`,
    { text: (r) =>
      `You pass a few doors on the road, then a well, and then you are in ${r}.`, crisis: ['any'] },
    { text: (r) =>
      `There is nothing much to look at as you come into ${r}: a mended fence, a painted door, a bench beside a house.`, crisis: ['any'] },
  ],
};

// ARRIVAL_ADDONS RETIRED 2026-10-02 (the Voice Program wave 3): a second approach
// sentence appended after the arrival scene's opener, which restated it ("The harbour
// at X announces itself…" then "The harbour of X announces itself…"). The scene's
// beats after the opener now speak of the place itself (src/generators/narrative/arrivalScene.js).

// ─── Terrain narrative hooks ─────────────────────────────────────────────────
// Used by narrativeGenerator.js to build settlement founding descriptions.
// Previously in sharedConstants.js (now deleted).
export const TERRAIN_NARRATIVE_HOOKS = {
  crossroads: [
    "grew where two major trade routes cross",
    "was established as a market town where merchants could meet",
    "began as a customs post where trade roads crossed",
    "developed from a rest stop for travelling caravans",
    "was founded when a powerful merchant family built a counting house at the junction",
    "grew from a seasonal fair that became year-round as traders chose to winter here",
  ],
  river: [
    "developed around an important river ford",
    "grew up beside a strategic bridge crossing",
    "was founded where the river became navigable for laden vessels",
    "began as a riverside mill settlement",
    "was established by a family granted mill rights by a distant lord who never visited",
    "grew around a ferry crossing, where the first bridge was built only three generations ago",
  ],
  port: [
    "was founded as a coastal trading port",
    "grew from a fishing village into a maritime hub",
    "was established for the sake of its natural harbour",
    "began as a naval base protecting the coast",
    "was built around a single family of shipwrights, whose yard outlasted them",
    "grew because a famous navigator retired here and others followed",
  ],
  road: [
    "grew along a major overland trade route",
    "was established as a waystation for travellers",
    "developed at a defensible position on the road",
    "began as a place to collect tolls, and became a permanent post",
    "was founded by a disbanded military unit that liked the ground and stayed",
    "grew because a healer of some local renown settled here and people followed",
  ],
  isolated: [
    "was founded by religious hermits seeking isolation",
    "grew around a valuable deposit in the ground",
    "was established as a frontier outpost, and outlasted the need for one",
    "developed from a hidden refuge whose people kept out of sight for a generation",
    "was settled by families who had fled from something and would not say what",
    "grew from a single household that others joined over the decades",
  ],
  mountain: [
    "was founded to work the rich mineral deposits here",
    "grew at a strategic mountain pass",
    "was established as a stronghold, and people settled round it for safety",
    "began as a mining camp that became permanent when families arrived",
    "began where two rival companies of miners agreed to share what they had built",
    "grew because the pass could only be crossed safely with local guides",
  ],
  forest: [
    "grew from a logging camp",
    "was founded by foresters managing the woodland under charter",
    "developed around a sacred grove where the faithful came to live",
    "began as the hunting lodge of a noble who died without heirs",
    "was established by charcoal-burners who had to live beside their work",
    "grew when a travelling herbalist found what they were looking for and refused to leave",
  ],
  plains: [
    "grew as an agricultural market centre",
    "was founded on rich farmland granted to a favoured noble",
    "developed where herders used to gather for a season, until some of them stayed",
    "began as a grain store for a larger city that no longer exists",
    "was settled by veterans granted land after a forgotten war",
    "grew because the soil here bears a crop that is hard to raise anywhere else",
  ],
};

export const STRESS_DESCS = {
  under_siege: [
    { text: r =>
      `The gates of ${r} are closed. There are people on the walls. They are watching the treeline. A face shows at the grille of the small side gate, looks you over, and is gone.`, needs: ['gate', 'walls'] },
    { text: r =>
      `${r}'s gates are shut and barred. The guards challenge anyone who comes near and let nothing through, and they look as if they expect this to last.`, needs: ['gate', 'guardPresence'] }, // R2-CODE-A-10 (the bar's HIGH #35): a siege's gates are shut; it said them open, every cart searched
    { text: r =>
      `From outside, ${r} still seems itself: smoke from cookfires, a murmur from the square. But the gate is shut fast, and the guards stop talking when strangers come in sight.`, needs: ['gate', 'market', 'tier: ≥ town', 'guardPresence'] }, // R2-CODE-A-10 (#35): not ordinary from a road its besiegers hold; R2-CODE-A-12 (L46): under a siege no line hears a market trading; the square is a town's (every market town holds one; no village does)
    { text: r =>
      `The approach to ${r} is quieter than it should be. The farms outside are empty and the road has not been mended lately. The settlement itself is intact, but everyone from around it has gone behind the walls.`, needs: ['walls'] },
    // CONTENT-GT-FINAL (Charge 4): every pool below grew +2. Selection is a single
    // pickRandom2 (draw-count invariant); the stressTypeContentWave probes are pool-robust
    // (they assert the scene opens on a member of the pool, not on fixed phrases).
    { text: r =>
      `The fields around ${r} were harvested early and in haste, and the carts are gone. Behind the walls, what is in the granaries is already being counted.`, needs: ['walls', 'institution: granary'] },
    { text: r =>
      `A thrown stone sits half-buried a hundred paces short of ${r}'s wall. Nobody has had time to haul it away.`, needs: ['walls'] },
    // The Voice Program wave 4 (2026-10-02): structure-free, so a settlement with no wall, gate, market or guard
    // still opens on its stress (src/generators/narrative/arrivalScene.js draws only the vignettes whose structures it holds).
    (n) => `${n} has drawn in on itself. Every family from the outlying fields is sleeping under a neighbour's roof, the livestock are penned between the houses, and someone is always watching the treeline.`,
    (n) => `There are campfires on the hill above ${n}, and they are not ${n}'s. The people inside keep their own fires low and their voices down, and they count the strangers' fires every night.`,
    (n) => `Carts and timber block the lanes into ${n}, piled in a hurry and manned around the clock. The faces behind them are farmers' faces, and none of them has slept.`,
  ],
  famine: [
    { text: r =>
      `The merchant quarter of ${r} looks prosperous, with new paint, loaded carts and produce on a market stall. When you walk further in, the houses are shuttered and people sit on their doorsteps with nothing to do.`, needs: ['market', 'population: ≥ middling'] }, // R2-CODE-A-4 (CENSUS-2 c/quarters): a merchant quarter, at the middling band
    { text: r =>
      `The market in ${r} is open, the streets are swept and the guards are at their posts. It takes a moment to notice that no children are playing outside.`, needs: ['market', 'guardPresence'] },
    { text: r =>
      `The first thing you see in ${r} is a queue at the granary gate, and it is not a market queue. People wait there every day for what they are owed, and are not certain they will get it.`, needs: ['institution: granary'] },
    { text: r =>
      `The streets of ${r} are clear, and rationing markers are painted on the doors. A guard patrol passes and everyone steps aside.`, needs: ['tier: ≥ village', 'patrol'] }, // BAR2-PLACES (the chair's grant VW2; REVIEW-BAR-2 C34238, C34241): order enforced and a patrol passing need a force that keeps patrol (a watch or a garrison); a militia alone "cannot maintain consistent patrol" // BAR6-CULTURE (6a, B4): a size word declares its band
    r =>
      `There are no dogs in ${r} any more, and nobody in the settlement will talk about it.`,
    { text: r =>
      `The prices chalked outside ${r}'s market gate have been rubbed out and rewritten so often that the board has gone grey. Nobody pays them. The real trading is done in back rooms, in kind.`, needs: ['market'] },
    // The Voice Program wave 4 (2026-10-02): structure-free, so a settlement with no wall, gate, market or guard
    // still opens on its stress (src/generators/narrative/arrivalScene.js draws only the vignettes whose structures it holds).
    (n) => `The smoke from ${n}'s chimneys is thin. People here look at your pack before they look at your face, and then look away, ashamed of having looked.`,
    { text: r =>
      `${r} is quiet and hungry. Rationing markers are painted on the doors, and people keep to their own thresholds.`, twinOf: 'The streets of {name} are clear, and rationing markers are painted on the doors. A guard patrol passes and everyone steps aside.', excludes: ['patrol'] }, // BAR2-PLACES (VW2): its twin where no force keeps patrol (the slot keeps its draw)
  ],
  occupied: [
    { text: r =>
      `The flags above ${r}'s gatehouse are not the settlement's own, and neither is the uniform of the two soldiers at the gate. They look at your papers because they have been told to look at papers.`, needs: ['gate'] },
    { text: r =>
      `${r} looks normal until you reach the gate, where the guard asks where you are from, writes it down, and asks how long you intend to stay.`, needs: ['gate', 'guardPresence'] },
    { text: r =>
      `Someone has tried to scrub a symbol off the wall near the gate of ${r}, but it can still be read.`, needs: ['gate'] },
    { text: r =>
      `The streets of ${r} are orderly and the market is open. The soldiers at the gates wear armour that is not local, and everyone does what they are supposed to.`, needs: ['tier: ≥ village', 'market', 'gate'] }, // BAR6-CULTURE (6a, B4): a size word declares its band
    r =>
      `${r}'s notices are posted in two languages now, the local one second. The new lettering is neat and official and on every door that matters, because the occupation intends to stay.`,
    { text: r =>
      `At ${r}'s gate the queue divides in two: residents with papers, and everyone else. The residents' line is longer and moves slower, and no one in it complains where the soldiers can hear.`, needs: ['gate'] },
    // The Voice Program wave 4 (2026-10-02): structure-free, so a settlement with no wall, gate, market or guard
    // still opens on its stress (src/generators/narrative/arrivalScene.js draws only the vignettes whose structures it holds).
    (n) => `Strangers in foreign colours stand about in the middle of ${n}, and the locals walk around them as if they were furniture nobody wanted.`,
  ],
  politically_fractured: [
    { text: r =>
      `${r} has two gates. The eastern one is controlled by one power, the western by another. You can tell by the pennants. The road you are on leads to the eastern gate.`, needs: ['gate'] },
    { text: r =>
      `The gate guard at ${r} asks where you intend to stay: which inn, which district. The answer apparently matters. They note it and say nothing further.`, needs: ['tier: ≥ town', 'gate', 'institution: tavern', 'guardPresence'] }, // BAR6-CULTURE (6a, B4): a size word declares its band
    r =>
      `The same symbol has been painted on fence posts and milestones along the road into ${r}. It belongs to one power or another, and the paint is fresh.`,
    r =>
      `${r} is quieter than it should be. People here have learned to be careful what they say when strangers can hear.`,
    { text: r =>
      `Two tax collectors work ${r}'s market, in different sashes and with different ledgers, and ignore each other. Some traders pay one, some the other, some both, and it is hard to see why.`, needs: ['market'] },
    { text: r =>
      `The council hall of ${r} is dark; the business of governing has moved to two different taverns at opposite ends of town. People notice which one you drink in.`, needs: ['institution: tavern'] },
  ],
  indebted: [
    { text: r =>
      `${r} is in reasonable shape. The walls are standing, though one section is new brick that doesn't match the old. The market is open and the main street is paved, but the paving needed repair five years ago and still does.`, needs: ['tier: ≥ village', 'walls', 'market'], excludes: ['crisis: threat'] }, // BAR6-CULTURE (6a, B4): a size word declares its band
    { text: _r =>
      "A building near the gate has a new sign, freshly painted with the name of an outside creditor. The creditor has opened an office here, and the locals walk past it without looking in.", needs: ['gate'] },
    { text: r =>
      `${r} gets by. The market is busy enough, the streets clean enough and the civic buildings kept up just enough, and nothing more is being spent.`, needs: ['tier: ≥ village', 'market'] }, // BAR6-CULTURE (6a, B4): a size word declares its band
    { text: r =>
      `The merchant district of ${r} looks prosperous. The rest of the settlement, further in, has been waiting some years for its share.`, needs: ['market', 'population: ≥ middling'] }, // R2-CODE-A-3 (the increment's ww-920): a district is a size error below the middling band (ruling (f))
    { text: r =>
      `The finest building in ${r} is a new stone counting house that belongs to nobody local. A clerk who arrived with the ledgers polishes its brass plate every day, and everything else in town is working to pay for it.`, needs: ['institution: bank'] }, // COHERENCE-PRESUME: it printed in towns with no counting house
    { text: r =>
      `On market day in ${r} the stalls pay their pitch fees to a factor before they sell a thing. The factor's book has more names in it than the market has stalls.`, needs: ['market'] },
    // R2-CODE-A-14, the chair's ruling (s2) on L05 (HIGH, carried): a merchant district needs a market (as its famine
    // twin's merchant quarter does); THE SLOT IS KEPT AND TAKES A TWIN TRUE WITHOUT ONE (no district, no quarter, no
    // market), reached only by resolution where [3] is drawn and refused, so no draw moves (arrivalScene.js :: drawAdmitted).
    { text: r =>
      `The best-kept street of ${r} looks prosperous. The rest of the settlement, further in, has been waiting some years for its share.`,
    twinOf: "The merchant district of {name} looks prosperous. The rest of the settlement, further in, has been waiting some years for its share.",
    needs: ['population: ≥ middling'], excludes: ['market'] },
  ],
  recently_betrayed: [
    { text: r =>
      `The guard at ${r}'s gate is polite and writes down more than guards usually do. In the space of five minutes three different people ask you your business.`, needs: ['gate', 'guardPresence'] },
    r =>
      `Something has happened in ${r} lately. People watch the street from their doorways and lower their voices as you pass.`,
    { text: r =>
      `A notice at the gate of ${r} asks for information about one event, and names somebody at the council offices to tell. The date on it is recent.`, needs: ['gate'] },
    { text: r =>
      `${r} looks ordinary from the road, but the people at the gate look tired and watch everybody closely.`, needs: ['gate'] },
    r =>
      `There are new locks all over ${r}. You can see the bright hasps on doors and shutters as you walk in, bought all at once by people who used not to need them.`,
    { text: r =>
      `Conversation in ${r}'s common room stops when the door opens, then starts again about nothing in particular. Nobody means to say any more about what happened here.`, needs: ['institution: tavern'] },
  ],
  infiltrated: [
    { text: r =>
      `The gate of ${r} is attended, the market sounds busy, and there is nothing odd about the place at all.`, needs: ['gate', 'market'], excludes: ['crisis: threat', 'crisis: hunger', 'crisis: succession', 'crisis: unrest'] },
    { text: r =>
      `Gate, road, market noise, smoke, the usual questions from the guard: there is nothing about ${r} worth writing down.`, needs: ['gate', 'market', 'guardPresence'], excludes: ['crisis: threat', 'crisis: hunger', 'crisis: succession', 'crisis: unrest'] },
    { text: r =>
      `When you answer a question at the gate of ${r}, one guard glances at another. It is probably nothing.`, needs: ['gate', 'guardPresence'] },
    { text: r =>
      `${r}'s streets are clean, its market busy and its walls in good repair. If there are problems, they do not show from the outside.`, needs: ['tier: ≥ village', 'market', 'walls'], excludes: ['crisis: threat', 'crisis: hunger', 'crisis: succession', 'crisis: unrest'] }, // BAR6-CULTURE (6a, B4): a size word declares its band
    { text: r =>
      `The watch in ${r} changes on the hour, the market closes at dusk, and the innkeeper remembers your name on the second morning.`, needs: ['watch', 'market', 'institution: tavern'], excludes: ['crisis: threat', 'crisis: hunger', 'crisis: succession', 'crisis: unrest'] },
    { text: r =>
      `${r} has a good inn, fair prices and guards who ask you nothing. It is a week before it strikes you that the welcome was practised.`, needs: ['institution: tavern', 'guardPresence'], excludes: ['crisis: hunger'] },
    // The Voice Program wave 4 (2026-10-02): structure-free, so a settlement with no wall, gate, market or guard
    // still opens on its stress (src/generators/narrative/arrivalScene.js draws only the vignettes whose structures it holds).
    (n) => `${n} is friendly. Everyone you meet is helpful, and everyone you meet asks one question more than they need to: where you are going next, and who you know there.`,
    { text: (n) => `Quarrels in ${n} are over faster than they should be, and nobody can tell you who settled them.`, excludes: ['crisis: unrest'] },
    (n) => `In ${n} the same stranger turns up wherever you go, at the well, on the road, at the edge of a conversation. He never says much.`,
  ],
  plague_onset: [
    { text: r =>
      `A quarter mile from the gates of ${r} you are stopped at a makeshift checkpoint by people with cloth over their faces. They want to know where you came from and when.`, needs: ['gate'] },
    { text: r =>
      `The gate of ${r} is open and the market is running, but people in the street keep further apart than usual. A cart passes with a symbol on its barrels that you have seen once before, on a quarantine notice.`, needs: ['gate', 'market'] },
    { text: r =>
      `Near the gate of ${r} a healer has set up in a temporary shelter, with two attendants and a queue that is not long yet.`, needs: ['gate', 'healer'] },
    { text: r =>
      `Several of ${r}'s market stalls are closed and have been for a while. The others are busy.`, needs: ['market'] },
    { text: r =>
      `${r}'s gate stands open, but the gatekeeper waves you through from a distance, and the well just inside has been roped off under a painted sign that you can't make out from horseback.`, needs: ['gate'] },
    { text: r =>
      `At midday someone in ${r} is burning bedding or clothes in a yard behind the healer's house. The street watches and says nothing.`, needs: ['healer'] },
    // The Voice Program wave 4 (2026-10-02): structure-free, so a settlement with no wall, gate, market or guard
    // still opens on its stress (src/generators/narrative/arrivalScene.js draws only the vignettes whose structures it holds).
    (n) => `${n} smells of vinegar and woodsmoke. Doors that should be open are shut, and the people who do come out keep a careful distance from one another, and from you.`,
  ],
  succession_void: [
    { text: r =>
      `Two sets of pennants hang above ${r}'s main gate, in different colours and at exactly the same height.`, needs: ['gate'] },
    r =>
      `${r} is waiting for news. People go about their business, but they keep an eye on who is talking to whom.`,
    { text: r =>
      `The road into ${r} is muddy and rutted, and there are a great many horses at the inn you pass. People have been arriving in a hurry.`, needs: ['institution: tavern'] },
    { text: r =>
      `The flagpole above the council building in ${r} is empty. The market is open and the gates are attended, but someone took the standard down and hasn't put up another.`, needs: ['market', 'gate'] },
    { text: r =>
      `Building has stopped all over ${r}, and scaffolding stands empty against the dressed stone. Nobody is sure any more who is paying for it.`, needs: ['tier: ≥ town'] }, // R2-CODE-A-3 (the increment's ww-540): no masons or great house the roster cannot name (record 386 (3)); stone building work at a town's size
    { text: r =>
      `In ${r}'s taproom they drink to "the settlement", because naming anybody in particular has become a risk.`, needs: ['institution: tavern'] },
  ],
  monster_pressure: [
    { text: r =>
      `The walls of ${r} are new or newly repaired, with the mortar still pale, and there are more torches at the gate than a settlement this size needs.`, needs: ['walls', 'gate'] },
    { text: r =>
      `Outside ${r}'s wall you count three farms that have not been worked lately, the fields untended and the doors standing open.`, needs: ['walls'] },
    { text: r =>
      `Beside the usual guards at ${r}'s gate stand several people in road-worn equipment who are clearly neither local nor merchants. The settlement is paying for help.`, needs: ['gate', 'guardPresence'] },
    { text: r =>
      `Even on a market day in ${r}, hunters check their arrows, militia drill in the square within sight of the gate, and the blacksmith works past dark.`, needs: ['market', 'institution: smith', 'militia', 'gate'] },
    r =>
      `The last mile of road into ${r} runs between new timber watchtowers, put up in a hurry and manned. The fields between them have gone to seed.`,
    { text: r =>
      `The fletcher's is the busiest shop in ${r}. The militia board outside the gate offers a standing bounty and does not say what for.`, needs: ['militia', 'gate'] },
    // The Voice Program wave 4 (2026-10-02): structure-free, so a settlement with no wall, gate, market or guard
    // still opens on its stress (src/generators/narrative/arrivalScene.js draws only the vignettes whose structures it holds).
    (n) => `${n} keeps its doors barred in daylight. Claw marks score the timber of the outermost houses, old ones and new ones, and the newest have not yet weathered.`,
    (n) => `Every household in ${n} keeps a spear by the door, and the children know which way to run. If anyone asks what from, people say the woods.`,
    (n) => `Fresh earth marks a row of graves at the edge of ${n}, all dug in the same week. The people who dug them still glance at the treeline while they work.`,
  ],
  insurgency: [
    { text: r =>
      `There is no toll-keeper at the gate of ${r}, and nobody collecting the road tax that a settlement this size always collects. The guards are there, but they are watching the town.`, needs: ['gate', 'guardPresence'] },
    { text: r =>
      `${r}'s gate stands open and unmanned. Further in there are two kinds of notice on the same wall, the official ones and hand-lettered ones that somebody keeps tearing down and somebody else keeps putting back.`, needs: ['gate'] },
    { text: r =>
      `The soldiers on ${r}'s streets move in pairs and do not stop. People watch them pass without any expression, having already picked a side.`, needs: ['tier: ≥ village', 'soldiers'] }, // BAR6-CULTURE (6a, B4): a size word declares its band
    { text: r =>
      `Not every order that leaves the council building in ${r} is followed, and people in the street know which. The watch patrols and the market runs all the same.`, needs: ['market', 'watch'] },
    { text: r =>
      `The garrison of ${r} patrols only by daylight, and by the third day its route is easy to predict. After dark somebody else has the town.`, needs: ['garrison'] },
    { text: r =>
      `Someone has been chalking a sign on ${r}'s walls faster than the watch can scrub it off, and by now there is a scrubbed patch on every corner.`, needs: ['walls', 'watch'] },
    // The Voice Program wave 4 (2026-10-02): structure-free, so a settlement with no wall, gate, market or guard
    // still opens on its stress (src/generators/narrative/arrivalScene.js draws only the vignettes whose structures it holds).
    (n) => `Slogans are scratched into the doors of ${n} overnight and half scrubbed away by morning. People on their way past read them without stopping, and most agree with them.`,
  ],
  mass_migration: [
    { text: r =>
      `The road into ${r} is crowded with families and carts piled with household goods. They are not from here and they are not passing through, and the gate guard has stopped checking papers because there are too many.`, needs: ['migration: influx', 'gate', 'guardPresence'] },
    { text: r =>
      `There are tents and lean-tos and cookfires outside the walls of ${r}, on what used to be common pasture. The people there arrived too late to get inside, and they watch you warily.`, needs: ['migration: influx', 'walls'] },
    // ONE DIRECTION (chair ruling 2, 2026-10-30): these two vignettes told a departure beside a crisis card that says
    // the town is receiving people; they now tell the arrival. Same count, so the draw does not move.
    { text: r =>
      `Half of ${r} seems to have arrived this year. You pass loaded wagons on the road heading in, and inside the walls every spare room has a family in it. The people who were here first are wondering how much more they can give.`, needs: ['migration: influx', 'walls'] },
    { text: r =>
      `You can pick out three languages in ${r}'s market, and there are more. The old families and the newcomers trade at the same stalls and avoid each other's eyes.`, needs: ['migration: influx', 'market'] },
    { text: r =>
      `Recent graves lie along the road to ${r} in neat rows, unmarked but tended. A great many people set out for this place, and not all of them arrived.`, needs: ['migration: influx'] },
    { text: r =>
      `The queue at ${r}'s smithy is for wheel-rims, and nobody is asking for ploughshares. The people still coming in have brought everything they own with them.`, needs: ['migration: influx', 'institution: smith'] },
  ],
  wartime: [
    { text: r =>
      `Heavy army wagons have rutted the road to ${r} deep. At the gate a clerk with an army seal records what comes and goes.`, needs: ['gate'] },
    { text: r =>
      `${r}'s young men have left. The stalls and the fields of ${r} are worked by the old, the very young and the women, and the recruiting notice at the gate has gone soft with weather.`, needs: ['gate', 'market'] },
    { text: r =>
      `There are more soldiers than citizens visible on ${r}'s main street, and the citizens are the ones stepping aside. A requisition column is being loaded in the square: grain, cloth, iron, and the settlement's own carts to carry it away.`, needs: ['tier: ≥ village', 'market', 'soldiers'] }, // BAR6-CULTURE (6a, B4): a size word declares its band
    { text: r =>
      `The forge fires in ${r} burn past dark and the coin is moving, and all of it goes on a war that is not being fought here.`, needs: ['institution: smith', 'prosperity: ≥ moderate'], excludes: ['crisis: hunger', 'crisis: under_siege', 'war: front'] }, // TAIL-NARRATIVE-5 (N18 (1)): the coin moves only where the record's prosperity is not below moderate
    r =>
      `${r}'s noticeboard is a wall of stamped requisition orders, each replacing the one before. Somebody has pinned a small hand-lettered paper underneath: prayers offered nightly, all welcome.`,
    r =>
      `The horses in ${r}'s paddocks are old, or lame, or foals. Every sound animal of working age has a receipt where it used to be, and the receipts do not say when the army returns them.`, // BAR3-PLACES (H2, 2026-11-15): no crown, no kingdom: a city-state at war answers to no higher lord, so the line names the war's own officers (true wherever it prints).
    // TAIL-NARRATIVE-5 (N18 (1)): THE SLOT IS KEPT: a poor town at war takes the twin that says what the war takes, reached
    // only by resolution where [3] is drawn and refused (arrivalScene.js :: drawAdmitted), so no draw moves.
    { text: r =>
      `The forge fires in ${r} burn past dark, but the place is as poor as ever. The coin they earn leaves with the carts, and all of it goes on a war that is not being fought here.`,
    twinOf: 'The forge fires in {name} burn past dark and the coin is moving, and all of it goes on a war that is not being fought here.',
    needs: ['institution: smith'], excludes: ['prosperity: ≥ moderate', 'crisis: hunger', 'crisis: under_siege', 'war: front'] },
  ],
  religious_conversion: [
    { text: r =>
      `Two temples face each other across ${r}'s central square, and only one has a queue. The other's doors are open, but hardly anyone walks up its steps.`, needs: ['institution: temple', 'market'] },
    { text: r =>
      `At the shrine by ${r}'s gate one symbol has been chiselled away and another set in its place, though the outline of the old one still shows. Someone has been scratching at the new one.`, needs: ['institution: temple', 'gate'] },
    { text: r =>
      `It is a holy day in ${r}, and you can't tell which one. Some shops are shut and draped and others are pointedly open, and two processions are forming at opposite ends of the settlement.`, needs: ['population: ≥ middling'] }, // R2-CODE-A-4 (CENSUS-2 c/quarters): shops and quarters are a size error below the middling band (ruling (f))
    { text: r =>
      `The bells of ${r} ring twice for every hour: one set of chimes, then another from a different quarter, a beat later and out of tune. Nobody in the street looks up.`, needs: ['institution: temple', 'population: ≥ middling'] }, // R2-CODE-A-4 (CENSUS-2 c/quarters): a different quarter, at the middling band
    { text: r =>
      `The busiest people in ${r} are the three workmen paid to take one set of holy symbols down and put another up, and they have stopped joking about it.`, needs: ['sacredHouse'] }, // R2-CODE-A-3 (the increment's ww-58): no mason's yard the roster cannot name (record 386 (3)); the symbols are a sacred house's
    r => // R2-CODE-A-12 (ruling (3)): a count word reads the roster; no roster holds two burial houses here, so the rows are the graves'
      `The dead of ${r} are buried in two rows now, the old faith's and the new. Whoever digs the graves digs both, and is careful not to say which they prefer.`,
  ],
  slave_revolt: [
    { text: r =>
      `${r}'s gates are shut in daylight, and the smoke inside is too thick and too dark to be from cookfires. The guards on the wall are facing inward, towards their own streets.`, needs: ['tier: ≥ village', 'gate', 'walls', 'guardPresence'] }, // BAR6-CULTURE (6a, B4): a size word declares its band
    { text: r =>
      `Overturned carts block the road to ${r}, and armed men who are not the regular watch want to know your business before they let you within sight of the gate.`, needs: ['gate', 'watch'] },
    { text: r =>
      `From the gate of ${r} you can see the slave market, deserted and ringed by guards, and the empty auction platform. The chains are still there, but nobody is in them.`, needs: ['market', 'gate', 'guardPresence'] },
    { text: r =>
      `Labourers are carrying bodies through ${r}'s streets under cloth, as fast as they can. The rising is not over. You can hear it, somewhere in the lower districts.`, needs: ['tier: ≥ village', 'population: ≥ middling'] }, // R2-CODE-A-4 (CENSUS-2 c/streets, c/districts): streets and lower districts, at the middling band // BAR6-CULTURE (6a, B4): a size word declares its band
    r =>
      `One building in ${r} is shuttered and scorched, and nothing around it has burned. Somebody set that fire on purpose.`, // R2-CODE-A-4 (record 386 (3)/(4)): no manacle-maker's shop the roster cannot name; read where it prints, a hamlet of 48 up
    r =>
      `${r}'s field hands work without overseers today, or the overseers have dressed like the hands. From the road you cannot tell which.`,
  ],
};

export const STRESS_NOTES = {
    under_siege: [
      'The settlement is under siege, and nothing else matters until the siege is broken.',
      'Whatever the site was chosen for matters little to the people now deciding whether its walls can hold.',
      'These walls were built in case they were ever needed. They are needed now.', // TAIL-NARRATIVE-5 (N18 (2)): a note claims nothing of the founding; who built the walls is not on the record
    ],
    famine: [
      'This place has fed its people well enough in other years, but this year its food is failing and families are going hungry.', // TAIL-NARRATIVE-5 (N18 (2)): no founding cause; no harvest where the failed source may be the catch or the herds
      'What usually feeds the settlement has failed this year, and its children are going hungry.',
      'The country around the settlement looks the same as ever, but the food has come in short, and the winter ahead will be hard.',
    ],
    occupied: [
      'The settlement\'s own rulers used to give the orders, and now they take them from foreign officers.', // TAIL-NARRATIVE-5 (N18 (2)): no founding claimed: a crown's or a consortium's founding did not govern itself
      "Nobody here chose the people who rule it now, and they answer to someone far away.",
      'The settlement always made its own decisions, or believed it did, until the occupation.',
    ],
    politically_fractured: [
      'The people of the settlement no longer agree on what it is for, and nobody expects them to agree again soon.',
      'Its people work as hard as they ever did, but they argue about where the settlement is going.',
      'Every power here tells the settlement\'s story its own way, and the settlement has split along those lines.', // TAIL-NARRATIVE-5 (the chair's style-law red): the retired word's word; every printing town holds two powers or more
    ],
    indebted: [
      'The first settlers built something worth having. Their descendants have borrowed against it until the settlement owes more than it owns.',
      'Every generation since the founding has borrowed a little more against what the founders left, and the lenders want it back.',
      'The lenders own much of what the founders built, because it has been borrowed against so many times.',
    ],
    recently_betrayed: [
      'The settlement runs on trust between its households, and one of its own has just broken that trust.',
      'Someone inside has just broken a promise, and neighbours here live by their promises.',
      'People here trusted each other without thinking about it until someone inside betrayed them.',
    ],
    infiltrated: [
      'The settlement has always trusted familiar faces, and it still does. Someone living here now is using that trust to hide.', // TAIL-NARRATIVE-5 (N18 (2)): no founders who all knew each other beside a consortium, a decree or three merged places
      'A place this size still trusts faces it knows, and one of them is lying to it.',
      'Someone who does not belong goes unnoticed, because the settlement still believes it knows who lives inside its walls.',
    ],
    plague_onset: [
      'The sickness came in the way everything else here comes in, before anyone thought to stop it.',
      'This was a good place to settle, and the sickness found its way here all the same.',
      'Before anyone could shut a door, the sickness had reached the settlement as easily as news does.',
    ],
    succession_void: [
      'The founding generation is gone, and nobody agrees who should lead now.',
      'The founders settled many things but never who would rule after them. The seat is empty and rivals are fighting over it.',
      'Every office here was handed down from the founders, and now nobody can agree who it passes to.',
    ],
    monster_pressure: [
      'The founders knew this ground was dangerous and settled anyway. Now the danger has come back to the fields.',
      'The first settlers judged this land worth its dangers. With something coming out of the wild again, people are asking whether they were right.',
      'Something from the wild is coming back for the land the founders cleared.',
    ],
    insurgency: [
      'People here no longer accept the authority the settlement was founded on, and have not agreed on another.',
      'The founders assumed the settlement could always be governed. Now some of its own people are refusing to be.',
      'The rules the founders set have outlived the reasons for them, and people have stopped obeying.',
    ],
    mass_migration: [
      'The settlement was never built for this many. Now newcomers crowd in, and half the faces are strangers.', // TAIL-NARRATIVE-5 (N18 (2)): no founding of a few families beside a decree, a consortium or a noble's grant; R2-CODE-A-4 (CENSUS-2 c/streets): no streets said of a thorp or a hamlet; true at every size
      'The settlement was laid out for the people it used to hold. Its houses and its water were never meant for this many.', // R2-CODE-A-4 (CENSUS-2 c/streets): as above
      'So many newcomers have arrived so fast that the settlement has lost track of the faces inside its walls.',
    ],
    wartime: [
      'The settlement grew up in quieter years. Now it feeds and arms a war.',
      'There is a war to pay for now, and the bill grows every season.',
      'Now the army takes what the settlement used to sell, and pays what the army thinks fair.', // R2-CODE-A-4 (CENSUS-2 a/market): no market said where the roster holds none; true at every size
    ],
    religious_conversion: [
      'The faith the settlement was founded under has since lost its place here, and people dispute the oaths and endowments made in its name.',
      'The first stones were laid with prayers the settlement no longer says, and the land and duties promised in them are now in dispute.',
      'The settlement was consecrated in a faith now out of favour, and nobody agrees what that old blessing still binds them to.',
    ],
    slave_revolt: [
      'The settlement ran on slaves it never counted as its own people. Now they have risen.',
      'For years this place has run on enslaved hands, and they have turned against it.',
      'Its masters worked it with slaves and kept the profits. The slaves have risen, and they mean to take back what was taken from them.',
    ],
  };

/**
 * THE DEPARTURES SET of the migration founding note (R-W7 e; STYLE-RULINGS §1(b); WAVE-RULINGS
 * item 8; W5 HIS 2026-11-07). `STRESS_NOTES.mass_migration` is the ARRIVALS set; a settlement whose
 * declared `stress[].direction` is `departures` (read through the config's projection,
 * `migrationDirectionOfConfig`) draws from these instead, so a town that is emptying is never told
 * as one that is crowding. Same register and length as the arrivals set; index 0 is canonical.
 */
export const MASS_MIGRATION_DEPARTURE_NOTES = [
  'The families the settlement was built for are leaving, and houses stand empty on every street.', // TAIL-NARRATIVE-5 (N18 (2)): as the arrivals set: no founding claimed
  'The settlement was laid out for more people than it now holds; whole rows that were once full are shuttered.',
  'There are fewer households here every season, as one after another takes the road.',
];
