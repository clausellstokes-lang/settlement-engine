/**
 * narrativeText.js — executable narrative template tables.
 *
 * A+ Track H (data-schema.3): these two tables were previously in
 * src/data/narrativeData.js, which forced that pure-data file to import
 * `random` and `pickRandom2` from the generators layer. Both tables hold
 * per-call template closures that draw randomness at RENDER time:
 *   - PRESSURE_SENTENCES.succession_void draws `_rng()` for the "weeks ago" count.
 *   - POLITICAL_FLAVOR closures call `pickRandom2(...)` to choose a history event.
 * Neither draws at MODULE-LOAD time (no latent non-determinism), but both are
 * runtime imports, so the tables live here in the generators layer instead.
 *
 * The closure bodies are moved VERBATIM, so every rng / pickRandom2 call fires at
 * the same point in the same order — byte-identical, same-seed output preserved.
 *
 * The pure string tables (ARRIVAL_SCENES, TERRAIN_NARRATIVE_HOOKS)
 * stay in src/data/narrativeData.js.
 */

import { random as _rng } from "../kernel/rngContext.js";
import { pickRandom2 } from "./helpers.js"; /** A drawn history event of one type, by name ("this event" where none): the pool rows' own draw, in its own statement (TAIL-CLOSE-SRC-4, the chair's SR3 (a): the row keeps its declaration, the filter is read here). @param {any[]} r @param {string} type @returns {string} */ const drawnEventOfType = (r, type) => pickRandom2(r.filter((s) => s.type === type))?.name || "this event"; // one line, so no cited line moves
import { speakTierNoun } from "../domain/display/stateProse/stateProseKernel.js";
import { prosperityLabelOf } from "../domain/prosperityRank.js"; import { PROSPERITY_WORDS } from "../domain/facts/factVocabulary.js"; // BAR7-SCENES (item 3): the war row reads the purse by the prosperity atom's own ladder
import { powerNameWithArticle, powerVerb } from "../domain/display/powerSentenceName.js"; const agree = (/** @type {unknown} */ n, /** @type {string} */ one, /** @type {string} */ many) => powerVerb(n, one, many); /* NAMES-3 (CV7, the seventh chair's ruling, vetoable by the owner): a verb whose subject is a power (or its fallback wording), and an "it"/"its" said of a plural one, take that name's own number from the one reader; "they"/"their" after a singular one stand */ // BAR6-SCENES (LAW 10 rule 10h): a power inside a sentence takes its prose form; NAMES-1 (CN1): and its article
import { tierNounFor } from "../domain/display/stateProse/weaveBlock.js"; import { foodStoreWord, FAILED_SOURCE_WORDS } from "./economy/foodBalance.js"; // R2-CODE-A item 1: one line, so no cited line moves

// AMENDMENT B — THE CASING PASS. The ${govFaction}/${topFaction} interpolations
// carry a value that is usually lowercased ("the town council"), while their
// fallback strings are capitalised or not depending on POSITION. A capitalised
// "The …" fallback marks a SENTENCE-START interpolation (the author capitalised
// the fallback there); a lowercase "the …" fallback marks a mid-sentence one.
// capFirst uppercases the first letter of a set faction value so a sentence that
// OPENS on the interpolated value no longer reads "the town council announced …".
// It is idempotent (a value already capitalised — e.g. a FACTION_DESCRIPTORS name
// — is unchanged) and passes falsy through, so the fallback path is byte-identical.
// Applied ONLY at the capitalised-fallback (sentence-start) sites; the lowercase-
// fallback (mid-sentence) sites are left untouched. One-time golden shift (this
// branch parks for the regen); prose-only, so the structural diff stays clean.
const capFirst = (s) => (typeof s === "string" && s.length ? s[0].toUpperCase() + s.slice(1) : s);
/**
 * BAR7-SCENES (BRIEF-BAR7 item 3, 2026-11-17; the chair's PM1): the purse holds a margin, by the `prosperity: ≥ comfortable` band
 * (`facts/factVocabulary.js :: PROSPERITY_WORDS`, the label read by `prosperityRank.js :: prosperityLabelOf`, as `factsOf.prosperity`
 * reads it): the economy desk's ledger line "closes every year ahead" is the COMFORTABLE rung's. `r.prosperity` is the pressure
 * detail's own copy of `economicState.prosperity`.
 * @param {{ prosperity?: unknown } | null | undefined} r @returns {boolean}
 */
const purseHoldsMargin = (r) => PROSPERITY_WORDS.indexOf(prosperityLabelOf(r?.prosperity).toLowerCase()) >= PROSPERITY_WORDS.indexOf('comfortable');

/**
 * SIZE ruling 2 (2026-11-03): speak each line in the settlement's own tier noun ("the thorp no
 * longer has"), through the dossier kernel's own helper, on the pressure detail's tier.
 * Identity for a town or an unknown tier. Mapping the array draws nothing, so no pick moves.
 * @param {{tier?: unknown}} r @param {Array<string | { text: string }>} lines @returns {Array<string | { text: string }>}
 */
const speakTierLines = (r, lines) => {
  const noun = tierNounFor(r && r.tier);
  // a declared row (CENSUS-2d, R-C) keeps its declaration and speaks its text
  return lines.map((line) => (typeof line === 'string' ? speakTierNoun(line, noun) : { ...line, text: speakTierNoun(line.text, noun) }));
};

// ─── Per-stress pressure sentences (consumed by narrativeGenerator) ──────────
// Each value is a function (detail) => string[]. Only succession_void draws rng
// (a hoisted weeks count — see below). The single selector generatePressureSentence
// does ONE pickRandom2(templates) regardless of array length, so deepening any pool
// is DRAW-COUNT INVARIANT (only the chosen string moves; the per-step rng fork is
// unperturbed). CONTENT-GT-DOSSIER lane: index 0 of every pool is the pre-existing
// canonical string; new variants preserve the interpolated tokens (r.name/govFaction/
// topFaction/topNPCName+role/commodity/milForce) and, for the compound-branched
// wartime pool, the branch anchors "on the right side of it" (winning) / "losing
// people and resources" (losing) that narrativePressureCompound.test.js pins.
// ⛔ `r.commodity` IS SOMETIMES PLURAL, SO NO TEMPLATE MAY MAKE IT THE SUBJECT OF A
// NUMBER-SENSITIVE VERB. deriveTradeCommodity returns a bare label and four of its
// fifteen are plural (`gems`, `crafts`, `spices`, `medicinal herbs`), with the
// first-word fallback able to return others - and nothing on the object says which.
// A famine hook shipped reading "knows where the hoarded medicinal herbs IS, and
// isn't saying" on the Overview, the DM Summary and Table View at once. The cure is
// invariant phrasing, never agreement logic: there is no plural flag to read, and
// adding one would put a grammar field on the generated object to serve prose.
// Keep verbs after `${r.commodity}` number-free (`can be found`, `cannot`, `never
// came`), or make the commodity a modifier of a noun that carries the number itself
// (`the ${r.commodity} reserves`, `every ${r.commodity} cache`), as the pools around
// these three already do.
/**
 * R2-CODE-A-3 (round three #48): "Since the harvest failed … at least three powers are fighting over
 * the stores" printed in a one-power thorp whose famine failed its fishing and that keeps no granary.
 * The line now names the source the food record says failed (`foodBalance.js :: FAILED_SOURCE_WORDS`;
 * a grain failure, or a famine that names no source, keeps "the harvest", as that file's own famine note does), counts only the powers the record holds (`r.powerCount`, from
 * `powerStructure.factions`), and calls the food "the stores" only where a granary keeps them. A branch
 * inside the drawn row, so no draw moves.
 * @param {{ name?: unknown, powerCount?: unknown, foodRecord?: { failedSource?: unknown, hasGranary?: unknown } | null }} r @returns {string}
 */
const famineFoodIsPower = (r) => {
  const failed = r.foodRecord?.failedSource;
  const what = failed !== 'grain' && typeof failed === 'string' && failed in FAILED_SOURCE_WORDS ? `the ${FAILED_SOURCE_WORDS[/** @type {keyof typeof FAILED_SOURCE_WORDS} */ (failed)]} failed` : 'the harvest failed';
  const stores = r.foodRecord?.hasGranary === true ? 'the stores' : 'what food is left';
  const n = typeof r.powerCount === 'number' ? r.powerCount : 0;
  if (n >= 3) return `Since ${what}, everything in ${r.name} turns on food, and its strongest powers are each watching who holds ${stores}.`; // TAIL-NARRATIVE (B17142): the record counts the powers, not who fights; no number is claimed. TAIL-NARRATIVE-2 (READ-ALL-4): no fight is claimed either: the record's quarrels are not over the food
  if (n === 2) return `Since ${what}, everything in ${r.name} turns on food, and its two powers are each watching who holds ${stores}.`;
  return `Since ${what}, food is all that counts in ${r.name}, and every household is watching what the others eat.`; // R2-CODE-A-10 (CENSUS-2 b/famine:plenty): "who eats well" in a thorp at a third of its need, where nobody does
};

/** TAIL-NARRATIVE (READ-ALL 00338, 01722, 01760, 01720, B01841): the number words a fractured town's powers are counted in. */
/**
 * TAIL-NARRATIVE (READ-ALL 00338, 01722, 01760, 01720, B01841): a fractured town's powers, counted from the record
 * (`r.powerCount`, `powerStructure.factions`). "Three" is said only where the record holds three; elsewhere the row
 * claims no number. A branch inside the drawn row, so no draw moves.
 * @param {{ powerCount?: unknown }} r @returns {number}
 */
const powersHeld = (r) => (typeof r.powerCount === 'number' ? r.powerCount : 0);

/** BAR6-SCENES (LAW 10 rule 10h; F's census): a power named inside a pressure sentence takes its prose form ("The Guard", never the
 * roster label "Military/Guard": r2s-politically_fractured-metropolis-0); an empty name stays empty, so each slot's own fallback prints. */
const say = (/** @type {unknown} */ n) => (n ? powerNameWithArticle(n) : n); // NAMES-1 (CN1, the seventh chair's ruling, vetoable by the owner): WITH ITS ARTICLE, lower-case ("the Elder Council"); a slot that opens a sentence takes its capital from capFirst; the tier's own wording ("the town council") reads as before
const PRESSURE_ROWS = {
  under_siege: (r) => [
    `${r.name} is surrounded and its supply lines are cut. People are losing heart, and ${r.govFaction || "the leadership"} ${agree(r.govFaction || "the leadership", "is", "are")} deciding whether to ask for terms or wait for relief that may not come.`, // R2-CODE-A-3 (the increment's ww-1070, ww-1225): who treats is the seat's holder (the crisis cast's treater, cast after this line), so the line names the governing power, never the first card
    { text: `The siege has entered its second week, and ${r.govFaction || "the council"} ${agree(r.govFaction || "the council", "controls", "control")} the rationing and the gates, and through them nearly everything else.`, needs: ['gate'] },
    `Every ${foodStoreWord(r.foodRecord)} cache in ${r.name} has been inventoried and argued over. The next argument will be about what to give up and what to hold.`,
    { text: `The walls of ${r.name} have held so far, but the relief has not come and people are starting to blame ${r.govFaction || "the council"}.`, needs: ['walls'] },
    { text: `${r.name} counts its mouths and its days of ${foodStoreWord(r.foodRecord)} every morning, and the people on the walls have stopped trusting each other.`, needs: ['walls'] },
    `Three days ago word came into ${r.name} that the relief column had turned back, but ${r.topNPCName ? r.topNPCName + ", the " + r.topNPCRole + "," : "the leadership"} has not told anyone and is finding it hard to keep quiet.`,
  ],
  famine: (r) => [
    { text: `${r.name} is two bad weeks away from starving. The last ${foodStoreWord(r.foodRecord)} reserves are in a few hands, and whoever holds them is keeping quiet.`, needs: ['institution: granary'] }, // R2-CODE-A-3 (round three #40, #4): reserves are a common store, so the line needs a granary; R2-CODE-A P1 (c): it named the leading power as the holder; the record names the holder only in the crisis cast (the granary lever), derived AFTER this line is drawn (steps/resolveCrisisCast.js), so the line names none
    famineFoodIsPower(r), // R2-CODE-A-3 (round three #48): the source the famine failed, and the powers the record holds
    `${r.topNPCName ? r.topNPCName + ", the " + r.topNPCRole + "," : "Someone"} knows where the hoarded ${foodStoreWord(r.foodRecord)} can be found and is not saying; someone close to ${r.topNPCName && r.topNPCRole ? "the " + r.topNPCRole : "them"} is among the hoarders.`,
    r.hasBakery ? `The bakers of ${r.name} have started putting things in the bread that are not flour. Everyone can taste it and nobody has complained.` : `People in ${r.name} are stretching their food with things that are not food. Everyone can taste it and nobody has complained.`, // R2-CODE-A-3 (the increment's ww-28): the bakers only where the roster holds a bakery (genPressureDetail's hasBakery); a branch inside the drawn row, so no draw moves
    { text: `${capFirst(r.govFaction) || "The council"} of ${r.name} promised a fair share of the ${foodStoreWord(r.foodRecord)} reserves last week, and little of it has reached the poor.`, needs: ['institution: granary'] }, // R2-CODE-A-3 (#40, #4): as row 0
    { text: `The market still opens in ${r.name} and people still queue, but they are too hungry to haggle. They take what they are given and work out how long it will last.`, needs: ['market'] },
  ],
  occupied: (r) => [
    `${r.name} is occupied; ${r.govFaction || "the administration"} can still meet, but nothing decided there stands until the occupiers agree.`,
    `The occupation has split ${r.name}. Some families work with the occupiers and others, often next door, hide the people who fight them.`,
    `${r.topNPCName ? r.topNPCName + ", the " + r.topNPCRole + "," : "The most senior local official"} has to enforce the occupiers' orders and is also expected to protect the people those orders are aimed at, and cannot do both for long.`,
    `The occupiers of ${r.name} have left the old arrangements standing, so ${r.govFaction || "the council"} still ${agree(r.govFaction || "the council", "meets", "meet")} and ${agree(r.govFaction || "the council", "presides", "preside")} and ${agree(r.govFaction || "the council", "signs", "sign")} whatever needs signing, and everyone knows it means nothing.`, // NAMES-1 (CN1): the power named with its article, outside a bracket
    `Every household in ${r.name} has decided what it would do if the occupiers asked it for names.`,
    { text: `The curfew in ${r.name} is enforced unevenly on purpose, so that nobody can tell on which night or in which street a checkpoint will stop them.`, needs: ['tier: ≥ village'] }, // BAR6-SCENES (LAW 5 widened, the size class; BRIEF-BAR6 B4): a street is a village's or larger; a smaller place resolves to the next row
  ],
  politically_fractured: (r) => [
    { text: `${r.name} has no effective government; ${r.topFaction || "the leading power"} controls one district and the institutions inside it, a rival controls another, and most of the trouble happens in between.`, needs: ['tier: ≥ town'] }, // BAR6-SCENES (LAW 5 widened, the size class; BRIEF-BAR6 B4): a district is a town's or larger; a smaller place resolves to the next row
    powersHeld(r) === 3 ? `Three powers in ${r.name} are each waiting for one of the others to slip, and meanwhile nothing gets mended and no quarrel gets settled.` : powersHeld(r) > 3 ? `The powers of ${r.name} are each waiting for one of the others to slip, and meanwhile nothing gets mended and no quarrel gets settled.` : `The powers of ${r.name} are each waiting for the other to slip, and meanwhile nothing gets mended and no quarrel gets settled.`, // TAIL-NARRATIVE (00338): the number only where the record holds it
    powersHeld(r) === 3 ? `${r.topNPCName ? r.topNPCName + ", the " + r.topNPCRole + "," : "The most senior figure"} is the only person all three powers will still speak to, so any peace will have to go through them, if nobody gets to them first.` : `${r.topNPCName ? r.topNPCName + ", the " + r.topNPCRole + "," : "The most senior figure"} is the only person every power here will still speak to, so any peace will have to go through them, if nobody gets to them first.`, // TAIL-NARRATIVE (01722, 01760, 01720, B01841): the number only where the record holds it
    `Nothing gets decided in ${r.name}, because any decision would be a win for one power and the others will not allow it.`,
    { text: `${r.name} has two of everything now, two watches and two courts of a kind, and people have learned which one to ask for which favour.`, needs: ['watch'] },
    { text: `The last thing ${r.topFaction || "the leading power"} and ${agree(r.topFaction || "the leading power", "its", "their")} rivals agreed on in ${r.name} was to keep their quarrel off the streets, and even that is beginning to fail.`, needs: ['tier: ≥ village'] }, // BAR6-SCENES (LAW 5 widened, the size class; BRIEF-BAR6 B4): the streets are a village's or larger
  ],
  indebted: (r) => [
    { text: `${r.name} owes more than it can repay; the creditor's representative arrived last month, and every civic decision since has been made with one eye on what they might accept as part payment.`, needs: ['crisis body: indebted'] }, // BIRTH-1 D7 (the tenth chair's rulings G17 (2), G18): the representative is named only where the creditor's own power stands on the roster (`crisisBody.js`); a refused row resolves to the next admitted one, and the twin below where none is (never drawn)
    r.topFaction && r.govFaction && (r.topFaction === r.seatPower || String(r.topFaction).toLowerCase() === String(r.govFaction).toLowerCase())
      ? `${capFirst(r.topFaction)} took the loans and ${agree(r.topFaction, "is", "are")} now repaying them, and nobody here has forgotten whose decision the borrowing was.`
      : `${capFirst(r.topFaction) || "The dominant power"} took the loans, and people here have not forgotten that ${r.govFaction || "the current council"} ${agree(r.govFaction || "the current council", "is", "are")} repaying them.`, // TAIL-NARRATIVE (03831): one power in both slots is not contrasted with itself; a branch inside the drawn row
    `The debt has a clause that ${r.topNPCName ? r.topNPCName + " has read" : "almost nobody has read"} and that would start the whole argument over again if it became public.`,
    r.hasWarehouse ? `The creditor has begun taking payment from ${r.name} in things other than coin (a warehouse here, a toll right there). It is all legal and written down, and each time a little more goes.` : `The creditor has begun taking payment from ${r.name} in things other than coin (a field here, a right of way there). It is all legal and written down, and each time a little more goes.`, // TAIL-NARRATIVE (20366): a warehouse only where the roster holds one (genPressureDetail's hasWarehouse); a branch inside the drawn row
    r.hasCivicHall ? `${r.name} still paints its civic buildings and still held its festival, and everyone knows it was done on borrowed money.` : `${r.name} still keeps up its appearances and still held its festival, and everyone knows it was done on borrowed money.`, // TAIL-NARRATIVE (01333): civic buildings only where a hall or courthouse stands (genPressureDetail's hasCivicHall); a branch inside the drawn row
    `The interest on ${r.name}'s debt has grown past what the ${r.commodity || "trade"} can bring in. The accounts have been altered twice to hide it, and a third time will not work.`,
    { text: `${r.name} owes more than it can repay; the creditor's letters began last month, and every civic decision since has been made with one eye on what the creditor might accept as part payment.`,
      twinOf: `${r.name} owes more than it can repay; the creditor's representative arrived last month, and every civic decision since has been made with one eye on what they might accept as part payment.`, excludes: ['crisis body: indebted'] },
  ],
  recently_betrayed: (r) => [
    `Someone in ${r.name} sold something important not long ago. Now everyone suspects everyone, and no deal is struck without a witness.`,
    `The betrayal is not over yet, and ${r.topNPCName ? r.topNPCName + ", the " + r.topNPCRole + "," : "the most senior official"} knows more than they have said about what was sold and to whom.`,
    `${capFirst(r.govFaction) || "The council"} ${agree(r.govFaction || "The council", "has", "have")} been investigating the betrayal for three weeks with nothing to show for it. Either they are bad at it or they do not like where it leads.`,
    `Since the betrayal people in ${r.name} have been locking their doors and breaking off in the middle of sentences. They still trust each other, but only so far.`,
    `Everyone in ${r.name} has a private list of who might have done it. No two lists agree, and the suspicion is doing nearly as much harm as the betrayal did.`,
    `The betrayal cost ${r.name} something definite (a contract, a caravan, a name that vouched for the place), but the loss is only now showing in the accounts, and the two have not been connected.`,
  ],
  infiltrated: (r) => [
    `${r.name} does not know it has been infiltrated. For months ${r.govFaction || "the council"} ${agree(r.govFaction || "the council", "has", "have")} been leaning one way in everything, and it is only now beginning to show.`,
    `Someone has lived in ${r.name} long enough to learn its weak points, its powers and whom it trusts, and is using what they know.`,
    `Three small things have gone wrong in ${r.name} lately. People put it down to bad luck, but somebody is behind them.`,
    `The only signs of infiltration in ${r.name} are small ones: a meeting moved at the wrong moment, a shipment held up just long enough, a post given to the second-best candidate for no reason anyone remembers.`,
    `Whoever is working inside ${r.name} has asked for nothing yet; they are still earning trust, and ${r.govFaction || "the council"} ${agree(r.govFaction || "the council", "has", "have")} not noticed.`,
    `${r.topNPCName ? r.topNPCName + ", the " + r.topNPCRole + "," : "One trusted figure"} now handles a surprising amount of ${r.name}'s private business, though it was never decided that they should.`,
  ],
  plague_onset: (r) => [
    { text: `Something is spreading in ${r.name}. The quarantine is only partial, the healers cannot keep up, and the ${r.topNPCRole || "official"} who first identified it has stopped talking about it.`, needs: ['healer'] },
    "The sickness is not a plague yet, but too many people are getting round the quarantine.",
    `${capFirst(r.govFaction) || "The council"} ${agree(r.govFaction || "The council", "is", "are")} playing the outbreak down, and people are being told things that are not true.`,
    `People in ${r.name} who can afford it are leaving or shutting themselves away from the sickness. The rest can do neither, and they have noticed.`,
    { text: `The healers of ${r.name} have stopped arguing about what the illness is and started arguing about what to do with the bodies.`, needs: ['healer'] },
    { text: `One quarter of ${r.name} has been cordoned off, and the people inside and the people outside give different reasons for it.`, needs: ['population: > small'] },
  ],
  succession_void: (r) => {
    const weeksAgo = Math.floor(_rng() * 8) + 2;
    return [
      `${r.name}'s last strong leader died ${weeksAgo} weeks ago, and ${r.topFaction || "the dominant power"} ${agree(r.topFaction || "the dominant power", "is", "are")} taking over the offices before anyone else can claim them.`,
      `Three people in ${r.name} believe they should be in charge, and all three are behaving as if they already were.`,
      "Everyone can see the seat is empty, and every claimant is buying support with promises that will have to be paid.",
      `The old ruler of ${r.name} left no clear heir, and everyone who did well under the old order is gathering followers to back a claim.`,
      { text: `For the moment ${r.name} is run by three people who do not trust one another: one holds the keys, one the seals and one the granary.`, needs: ['institution: granary'] },
      { text: `The next ruler of ${r.name} will be whoever the merchants and the creditors decide to deal with, since the ${r.commodity || "trade"} will count for more than blood or law.`, needs: ['market'] }, // R2-CODE-A-6 (CENSUS-2 a/merchants): merchants only where the roster holds a market
    ];
  },
  monster_pressure: (r) => [
    `${r.name}'s outlying farms are being hit one after another, each one near the last, and whatever is doing it seems to choose them.`,
    { text: `The defences of ${r.name} were built for quieter years than these, as ${r.topNPCName ? r.topNPCName + ", the " + r.topNPCRole + "," : r.milForce || "the defenders"} warned at the last muster.`, needs: ['guardPresence'] }, // TAIL-NARRATIVE (HIGH 20438, 20439): defences and a muster need a force that musters (a watch, a militia, a garrison or a hired company)
    { text: "Three farmsteads have been abandoned in the last month, and the families who left them saw something that they have not reported to the authorities.", needs: ['tier: ≥ hamlet'] }, // TAIL-NARRATIVE (00172): three farmsteads and the authorities are not a thorp's
    { text: `${r.name} has given up its outlying ground (fields left unworked, a mill ${r.millExports ? 'kept turning for its buyers' : 'standing idle'}) so that ${r.milForce || "the defenders"} can hold what is left.`, needs: ['institution: mill'] }, // TAIL-NARRATIVE-2 (READ-ALL-4): "trading the harvest it needs" beside a 17% surplus: the line claims the ground given up, not a need // TAIL-NARRATIVE (00708): no idle mill where the trade record sells its flour (genPressureDetail's millExports); a branch inside the drawn row
    `The bounty ${r.govFaction || "the council"} posted for the creature has brought the wrong sort of hunters to ${r.name}, who are more dangerous than useful and expect to be paid whether or not the thing is dead.`,
    { text: `Whatever is preying on ${r.name} knows when the patrols pass and where the walls are thin. No beast would, and nobody wants to be the first to say so.`, needs: ['walls'] },
  ],
  // Compound-branched pools: the DATA branch (r.compound) selects a variant array,
  // then generatePressureSentence does ONE pickRandom2 over it. Every winning-branch
  // variant keeps "on the right side of it"; every losing-branch variant keeps
  // "losing people and resources" and never the winning anchor (the pins).
  insurgency: (r) => {
    var o, d, l;
    return (((o = r.compound) == null ? void 0 : o.criminalEffective) || 0) >
      (((d = r.compound) == null ? void 0 : d.militaryEffective) || 0) &&
      (((l = r.compound) == null ? void 0 : l.economyOutput) || 50) < 48
      ? [
          `The commons of ${r.name} have stopped obeying. ${capFirst(r.govFaction) || "The governing authority"} still ${agree(r.govFaction || "The governing authority", "holds", "hold")} the buildings and the official seal, but ${agree(r.govFaction || "The governing authority", "its", "their")} orders go unanswered, and whoever first offers something better will find people ready to follow.`, // TAIL-NARRATIVE (07115, 10848, 07638): no rival power presumed, no "power leader"
          { text: `The streets of ${r.name} are quiet. ${capFirst(r.govFaction) || "The governing authority"} ${agree(r.govFaction || "The governing authority", "gives", "give")} orders that are not obeyed, and every one of them makes ${agree(r.govFaction || "The governing authority", "it", "them")} look weaker.`, needs: ['population: ≥ middling'] }, // R2-CODE-A-6 (CENSUS-2 c/streets; the chair's ruling (f)): plural streets not below the middling band
          r.hasForce
            ? `It is not called a revolt in ${r.name} yet, but rents go unpaid, summonses go unanswered, and the men ${r.govFaction || "the governing authority"} ${agree(r.govFaction || "the governing authority", "sends", "send")} to enforce them turn back or change sides.`
            : `It is not called a revolt in ${r.name} yet, but dues go unpaid and summonses go unanswered, and ${r.govFaction || "the governing authority"} ${agree(r.govFaction || "the governing authority", "has", "have")} no one to send who would be obeyed.`, // TAIL-NARRATIVE (11487, B10954): men sent to enforce only where a force stands (genPressureDetail's hasForce); a branch inside the drawn row
        ]
      : [
          ['thorp', 'hamlet'].includes(String(r.tier || ''))
            ? `The challenge to ${r.govFaction || "the current authority"} in ${r.name} comes from inside. A few households have drawn together, dues are held back and decisions left unmade. ${capFirst(r.govFaction) || "The governing power"} ${agree(r.govFaction || "The governing power", "knows", "know")} it, and cannot move against them without making them stronger.`
            : `The challenge to ${r.govFaction || "the current authority"} in ${r.name} comes from its own officials. Taxes are held back and decisions left unsigned while they look for allies. ${capFirst(r.govFaction) || "The governing power"} ${agree(r.govFaction || "The governing power", "knows", "know")} it, and cannot move against them without making them stronger.`, // TAIL-NARRATIVE (20149): a thorp or a hamlet has no officials to hold back taxes; a branch inside the drawn row
          `The insurgency in ${r.name} is run by clerks. Permits stall and funds arrive short and late, and each of the people doing it can point to a rule that excuses them. ${capFirst(r.govFaction) || "The governing power"} ${agree(r.govFaction || "The governing power", "is", "are")} being held up by ${agree(r.govFaction || "The governing power", "its", "their")} own rules, which the clerks know better than anyone.`,
          `There is no marching in ${r.name}. The opposition to ${r.govFaction || "the current authority"} is patient and does everything by the book, and it means to take the settlement over whole, without a fight. It is not far off.`,
        ];
  },
  // WIRING-W0 (2026-11-07, R-W7 e): THE DIRECTION IS THE RECORD'S (`r.migrationDirection`, from
  // stress[].direction; domain/migrationDirection.js), never this closure's. The economy branch below
  // chooses only the TONE of an arrival; a record that declares departures reads the third set.
  mass_migration: (r) => speakTierLines(r, (() => {
    var o;
    if (r.migrationDirection === 'departures') return [
      `${r.name} is emptying by the season. The families who could leave have gone, and ${r.govFaction || "the governing authority"} ${agree(r.govFaction || "the governing authority", "is", "are")} keeping the same offices running on half the hands.`,
      { text: `The road out of ${r.name} is busier than the road in. Shuttered houses stand on every street, and the people who stayed are counting who will go next.`, needs: ['tier: ≥ village'] }, // BAR6-SCENES (LAW 5 widened, the size class; BRIEF-BAR6 B4): every street is a village's or larger
      `Every month fewer hearths are lit in ${r.name}. ${capFirst(r.govFaction) || "The governing authority"} ${agree(r.govFaction || "The governing authority", "has", "have")} stopped calling it a bad season, and ${agree(r.govFaction || "The governing authority", "has", "have")} no answer for people who ask what it is.`,
    ];
    return (((o = r.compound) == null ? void 0 : o.economyOutput) || 50) >= 50
      ? [
          // COHERENCE-PRESUME: the market was incidental and the draw never honoured its `needs` (presume-village-38)
          { text: `${r.name} is taking in more people than it was built for, and faster than ${r.govFaction || "the governing authority"} can cope with. The newcomers and the old residents share streets but not a language or customs, and neither side trusts the other.`, needs: ['tier: ≥ village'] }, // BAR6-SCENES (LAW 5 widened, the size class; BRIEF-BAR6 B4): the streets are a village's or larger
          `More people came to ${r.name} for the ${r.commodity || "trade"} than there is work for. Housing is short, rents have doubled, and the newcomers who were welcomed as labour a year ago are now called a problem.`,
          `Newcomers have built a second, poorer town at the edges of ${r.name}, and ${r.govFaction || "the governing authority"} ${agree(r.govFaction || "the governing authority", "has", "have")} not decided whether ${agree(r.govFaction || "the governing authority", "it governs", "they govern")} it; until ${agree(r.govFaction || "the governing authority", "it does", "they do")}, the outer town keeps its own rules.`,
        ]
      // ONE DIRECTION (chair ruling 2, 2026-10-30, ODQ §934.101): mass migration is an INFLUX everywhere it is
      // named (the crisis card: "receiving more people than its infrastructure was built for"), so the weak-economy
      // arm tells the same arrival as a town that cannot carry it, never a departure. Three lines for three, so the
      // draw does not move.
      : [
          { text: `${r.name} is taking in more people than it can feed. The newcomers came for work the town no longer has, and ${r.govFaction || "the governing authority"} ${agree(r.govFaction || "the governing authority", "is", "are")} rationing what there is between families who have lived here for generations and families who arrived last month.`, needs: ['starving'] },
          `Every season brings more households to ${r.name} and no more work. The newcomers camp where they can, and ${r.govFaction || "the governing authority"} ${agree(r.govFaction || "the governing authority", "is", "are")} counting heads ${agree(r.govFaction || "the governing authority", "it has", "they have")} no plan for.`,
          `The road into ${r.name} is busier than the road out, and ${r.govFaction || "the governing authority"} can neither turn people away nor find them all work. The old residents are keeping count of who arrived.`,
        ];
  })()),
  wartime: (r) => {
    var o, d;
    // BAR2-PLACES (the chair's ruling (PL6), 2026-11-15): ONE FACT for how the war goes for the town: the crisis summary's
    // (`r.warGoesWell`, stressNarrative.js :: wartimeGoesWell); the compound scores decide only where no summary stands.
    return (typeof r.warGoesWell === 'boolean' ? r.warGoesWell : (((o = r.compound) == null ? void 0 : o.militaryEffective) || 50) >= 55 &&
      (((d = r.compound) == null ? void 0 : d.economyOutput) || 50) >= 45)
      ? [
          { text: `${r.name} is at war and, for now, on the right side of it. There are contracts to fill, the garrison has been reinforced and the war chest is paying. The men who left to fight have not come back.`, needs: ['garrison'] },
          { text: `The war is going well for ${r.name}, which is on the right side of it. The forges are running day and night on the army's contracts, and the place now needs the war to go on to pay for what it has already cost.`, needs: ['institution: smith', 'trade at work: ironwork in full'] }, // BAR8-SCENES (item 2, K's 12b, 2026-11-17): forges running day and night want no smiths' house marked (`trade at work: ironwork in full`): it printed over smiths every one "Curtailed by the war." (bar0-city-wartime-rand-45, C7246); its twin below keeps the slot // SEAM-SCENES (2026-11-17, runC 6b-denied): forges running day and night want a smith with its iron (r2s-wartime-village-0: its one Blacksmith "Short of iron."); the twin below keeps the slot
          // BAR3-PLACES-2 (C34042, 2026-11-15): no trade is said to have "never paid better": the named commodity is the
          // town's, and where it is the trade the History calls under strain (bar0-city-wartime-rand-13: the fish trade) the
          // line was false; the war's contracts are what pays (true wherever the war goes the town's way).
          // TAIL-CONTENT-CLOSE-1 (2026-11-15): the forges are named only where a smith stands; where no row of the pool is
          // admitted, the same war is told without them (never drawn: narrativeGenerator.js reaches it by resolution only)
          { text: `The war is going well for ${r.name}, which is on the right side of it and lives on the army's contracts. The place now needs the war to go on to pay for what it has already cost.`,
            twinOf: `The war is going well for ${r.name}, which is on the right side of it. The forges are running day and night on the army's contracts, and the place now needs the war to go on to pay for what it has already cost.` },
          { text: `There is a war on, and ${r.name} is prospering on the right side of it, with full warehouses, a reinforced garrison and coin moving fast. All of it goes if the war turns.`, needs: ['garrison', 'prosperity: ≥ comfortable'] }, // TAIL-NARRATIVE (01079): "prospering" needs a town the record calls comfortable or better
        ]
      : [
          // BAR6-SCENES (LAW 9 rule 9f; REVIEW-WIDE-6 C76517): "loyal" is refused where the public legitimacy is in crisis; the
          // pool's own resolution (narrativeGenerator.js :: generatePressureSentence) gives the next row, draw-free, true there
          // BAR7-SCENES (BRIEF-BAR7 item 3, 2026-11-17; the chair's PM1: THE OVERVIEW YIELDS; REVIEW-BAR-6 C15153): "cannot afford … It
          // is also running thin" presumed a purse the record may not hold: bar0-city-wartime-rand-43 printed it beside the economy
          // desk's "closes every year ahead" (prosperity Comfortable). Where the purse holds a margin (`prosperity: ≥ comfortable`,
          // read by the atom's own ladder, `purseHoldsMargin` below) the row names the requisition and denies no margin: a branch
          // inside the drawn row (as `hasWorkshop` below), because a refused row here resolves to the pool's next row, never to a twin
          { text: purseHoldsMargin(r)
            ? `${r.name} is losing people and resources to a war it had no say in. Conscription has taken some of its skilled hands. ${capFirst(r.govFaction) || "The governing authority"} signed a requisition order last week that ${agree(r.govFaction || "The governing authority", "it", "they")} could not refuse, and ${agree(r.govFaction || "The governing authority", "has", "have")} paid it. The settlement is loyal.`
            : `${r.name} is losing people and resources to a war it had no say in. Conscription has taken some of its skilled hands. ${capFirst(r.govFaction) || "The governing authority"} signed a requisition order last week that ${agree(r.govFaction || "The governing authority", "it", "they")} cannot afford and could not refuse. The settlement is loyal, but it is running thin.`, excludes: ['legitimacy crisis'] },
          `What ${r.name} sees of the war is demands, for men, for ${r.commodity || foodStoreWord(r.foodRecord)} and for coin, and none of them can be refused. ${r.name} is losing people and resources it will not get back, and most people here will never see the front.`,
          `Everyone ${r.name} could spare has gone to the war, and some it could not. The place is losing people and resources bit by bit (${r.hasWorkshop ? "a workshop closed for want of a master" : "a trade left without its master"}, a field left unsown), while ${r.govFaction || "the governing authority"} ${agree(r.govFaction || "the governing authority", "reports", "report")} that it is loyal and ${agree(r.govFaction || "the governing authority", "does", "do")} not mention the rest.`, // R2-CODE-A-6 (CENSUS-2 a/workshops): a workshop only where the roster holds a house of craft (genPressureDetail's hasWorkshop); a branch inside the drawn row, so no draw moves
        ];
  },
  // religious_conversion (FIXED): the old selector picked one of three SCENARIOS by
  // name.length % 3 — deterministic per name, so a settlement could never vary its
  // sentence across regens (the survey's CRITICAL finding). Now the closure returns
  // ALL scenario×phrasing variants and generatePressureSentence's single pickRandom2
  // selects one — draw-count unchanged (pickRandom2 already fired on the 1-element
  // array), real re-roll variety gained. Index 0 stays the canonical scenario-0 line.
  religious_conversion: (r) => [
    `The new faith in ${r.name} has no building yet, only its congregation, and ${r.govFaction || "the authorities"} cannot decide whether to treat it as a matter of faith or of politics; both sides read the delay as a sign.`,
    { text: `${r.name}'s religious community has formally split, and each side holds services, keeps records and claims the legitimate succession. It is no longer clear whose sanction a legal document needs, and ${r.hasCourt ? "the courts are" : `${r.govFaction || "the council"} ${agree(r.govFaction || "the council", "is", "are")}`} not equipped to settle it quickly.`, needs: ['institution: temple'] }, // R2-CODE-A-7 (record 422; the chair's ruling): a court only where a courthouse stands on the roster (genPressureDetail's hasCourt), else the governing council; a branch inside the drawn row, so no draw moves
    `The conversion order in ${r.name} was accepted within the week, faster than anyone expected, and nobody in authority is asking whether the old rites still go on behind closed doors.`,
    `The young of ${r.name} have gone over to the new faith first, and the old faith has not found a way to win them back. Every festival now draws two crowds in two different places, and one is much older than the other.`,
    `${capFirst(r.govFaction) || "The authorities"} in ${r.name} backed the winning faith too early and too openly, and now ${agree(r.govFaction || "The authorities", "finds", "find")} that what began as a matter of belief is all about who owes whom.`,
    `The theology of the conversion in ${r.name} was settled quickly. The fighting is over property: which endowments, burial rights and festival days go with the congregation.`,
  ],
  slave_revolt: (r) => [
    { text: `The revolt in ${r.name} is too big to put down by force alone. The enslaved are organized and hold whole districts, and the governing power has not committed what it would take to crush them. The slave trade has stopped, but it is not settled what ${r.name} becomes afterwards or who will decide.`, needs: ['population: ≥ middling'] }, // R2-CODE-A-6 (CENSUS-2 c/districts; the chair's ruling (f)): districts not below the middling band
    `${r.name} no longer works as it did. The people whose forced labour it was built on have risen and will not go back, and the settlement is finding out how much of its wealth came from them.`,
    `The rising in ${r.name} had been coming for a long time, though ${r.govFaction || "the governing power"} ${agree(r.govFaction || "the governing power", "is", "are")} speaking of it as if it came from nowhere. The grievances were real and old, and they had been ignored.`,
    `Neither side can win in ${r.name}. The enslaved cannot hold the whole settlement, and ${r.govFaction || "the governing power"} cannot retake it without destroying what made it worth holding. Sooner or later they will have to bargain, and neither of them wants to.`,
  ],
};
/** BAR6-SCENES (LAW 10 rule 10h): every stressor's rows read the powers by their prose form (`say`), the record's labels untouched. */
export const PRESSURE_SENTENCES = /** @type {typeof PRESSURE_ROWS} */ (/** @type {unknown} */ (Object.freeze(Object.fromEntries(Object.entries(PRESSURE_ROWS).map(([stress, rows]) => [stress,
  (/** @type {any} */ r) => rows(r && typeof r === 'object' ? { ...r, topFaction: say(r.topFaction), govFaction: say(r.govFaction), seatPower: say(r.seatPower) } : r)])))));

// ─── Historical character flavor text (consumed by narrativeGenerator/history) ──
// POLITICAL_FLAVOR maps history-event-type patterns to arrays of description
// template functions. Several call pickRandom2(...) at render time to select a
// representative event from the supplied list.
// CENSUS-2e unit 2 (ledger docs/census/declarations/POLITICAL_FLAVOR.json): a row that presumes a
// fact is the declared `{ text: <template>, needs?, crisis? }` (R-C), read through `textOf` by
// historyCoherence.js until CENSUS-1f wires the cascade through `drawDeclared`. The reserve row's
// walls stay with POLITICAL_FLAVOR_SIBLINGS below (CENSUS-1c, resolved after the draw), so the row
// declares only its granaries. NOT declared, recorded in the lane doc: catastrophic[1] (its walls
// and militia are one BRANCH of the closure, monster incursions only; a row atom would refuse the
// other branch) and religious_heavy[0] / [2] (their clergy and institution want a sacred house of
// any kind, not a temple: waiting on sacredHouse, R-AE).
/** The ledger's `{crisis-scoped}` pools (R-AF): the cascade's wiring passes `crisisScoped: true`. */
export const POLITICAL_FLAVOR_CRISIS_SCOPED = Object.freeze(['stable']);
/**
 * #9 (STYLE-RULINGS §1, W5 HIS 2026-11-07): THE HISTORICAL CHARACTER READS THE MAJOR EVENTS. The
 * `stable` pool is drawn at 15 per cent on ANY record, so its lines that deny a great event ("no
 * dramatic history", "events that left no monuments") printed over towns whose History tab lists a
 * major or catastrophic row. A row whose severity is `major` or `catastrophic` is a major event
 * (historyData's ladder: minor · major · catastrophic); with one on the record those lines name it.
 * @param {{severity?: unknown}} e @returns {boolean}
 */
const isMajorEvent = (e) => e?.severity === 'major' || e?.severity === 'catastrophic'; /** R2-CODE-A-2 (the cold list REVIEW-W2A-3, MEDIUM #817): THE THREE LINES THAT NAME A MAJOR EVENT READ HOW MANY THERE ARE. Each named the first and denied the rest ("aside", "Apart from", "the one event"); with two or more on the record they name the first two and deny none. A branch inside the drawn closure, so no draw moves. @param {Array<{severity?: unknown, name?: unknown}>} r @returns {string[]} the major events' names, in the record's order */ const majorNamesOf = (r) => r.filter(isMajorEvent).map((e) => String(e.name));

export const POLITICAL_FLAVOR = {
  political_heavy: [
    // COHERENCE-PRESUME (the chair's ruling B): an event past sixty years is older than its bearers
    // (heraldCausalGrammar.js :: TIME_BANDS), so the two lines below name no living witness of one.
    // The one pick each line made is made in the same place; only the words follow its age.
    (r) => {
      const e = pickRandom2(r.filter((s) => s.type === "political"));
      return `Power here has changed hands ${r.length > 2 ? "more than once " : ""}${e?.yearsAgo > 60 ? "" : "within living memory"}`.trimEnd()
        + `, and since the ${e?.name || "last upheaval"} nobody has been sure who really rules`;
    },
    (r) => {
      const e = pickRandom2(r.filter((s) => s.type === "political"));
      return e?.yearsAgo > 60
        ? `People here still argue about the ${e.name}, and every family still teaches its children which side it took`
        : `People here still argue about the ${e?.name || "this event"}, and those who lived through it talk as if it were last year`;
    },
    (r) =>
      `The current governing arrangements are a compromise nobody fully chose, left over from the ${pickRandom2(r.filter((s) => s.type === "political"))?.name || "this event"}`,
    // TAIL-NARRATIVE-2 (the chair's ruling (N9), READ-ALL B00042): "Authority here has a provisional quality …" LEFT THIS
    // POOL: it printed in 4 towns and was false in 2 (the public's legitimacy Approved), no rewording held, and the fact it
    // needs (the legitimacy label) is not an atom for four towns; the one pick re-draws inside this pool.
    // TAIL-NARRATIVE-2 (N9's inheritors read): "… but not whether they deserve it, and the powers are still arguing the
    // second point" was false in all 4 towns that print it (legitimacy Approved or Endorsed in three, one power in the
    // fourth): the line keeps its event and claims neither a contested right nor a plurality of powers.
    (r) =>
      `The ${pickRandom2(r.filter((s) => s.type === "political"))?.name || "this event"} decided who holds power here, and every household still tells it the way its own side remembers it`,
    (r) =>
      `People still ask in private whether the ${pickRandom2(r.filter((s) => s.type === "political"))?.name || "this event"} gave the present rulers any right to rule, and nobody in charge wants the question asked aloud`,
  ],
  // R-AO (CENSUS-2f): in the mixed pools (disaster_heavy, religious_heavy, magical_heavy) every bare row was read and
  // presumes nothing: marked `colour: true`. `stable` is crisis-scoped, so its bare rows presume calm and stay bare.
  disaster_heavy: [
    { text: (r) =>
      `People here take few risks and like to be prepared. They learned it in the ${pickRandom2(r.filter((s) => s.type === "disaster"))?.name || "this event"}, and they still talk about who was left behind`, colour: true },
    { text: (r) =>
      `Visitors find the people here too cautious and too fond of doing everything themselves. It goes back to the ${pickRandom2(r.filter((s) => s.type === "disaster"))?.name || "this event"}`, colour: true },
    { text: (r) =>
      `Most things here are dated from the ${pickRandom2(r.filter((s) => s.type === "disaster"))?.name || "this event"}, though a whole generation has grown up since who know it only from stories`, colour: true },
    { text: (r) =>
      `The ${pickRandom2(r.filter((s) => s.type === "disaster"))?.name || "this event"} made people here practical, and outsiders take it for coldness`, colour: true },
    { text: (r) =>
      `The settlement keeps more in reserve than its size explains: granaries a little too large, walls a little too strong. It has done so since the ${pickRandom2(r.filter((s) => s.type === "disaster"))?.name || "this event"}, and has never been talked out of the expense`, needs: ['institution: granary'] },
    { text: (r) =>
      `A good many customs here seem excessive. They were needed after the ${pickRandom2(r.filter((s) => s.type === "disaster"))?.name || "this event"} and have never been dropped`, colour: true },
  ],
  economic_heavy: [
    { text: (r) =>
      `There were merchants here before the ${drawnEventOfType(r, "economic")}, but it made them what they are now`, needs: ['market'] }, // R2-CODE-A-7 (step 1 item 2): a merchant class only where the roster holds a market
    (r) =>
      ((e) => (e?.yearsAgo > 60 ? `Money is made quickly here and sometimes lost as quickly. The ${e.name} is long past, but nobody has forgotten it` : `Money is made quickly here and sometimes lost as quickly. The ${e?.name || "this event"} is recent enough for everyone to remember it`))(pickRandom2(r.filter((s) => s.type === "economic"))), // R2-CODE-A-2 (cold #181): the one pick, then its age (ruling B: past sixty years an event is not recent)
    (r) =>
      `The ${pickRandom2(r.filter((s) => s.type === "economic"))?.name || "this event"} changed how this place looks as well as how its people live together`,
    (r) =>
      `Since the ${pickRandom2(r.filter((s) => s.type === "economic"))?.name || "this event"} people here have talked about money openly, which shocks some visitors`,
    (r) =>
      `A family's standing here goes by its money, and the families that came out of the ${pickRandom2(r.filter((s) => s.type === "economic"))?.name || "this event"} with money still run most things`,
    (r) =>
      ((e) => (e?.yearsAgo > 60 ? `People here are careful not to show off their money. The ${e.name} is long past, but flaunting wealth still looks like having learned nothing from it` : `People here are careful not to show off their money. The ${e?.name || "this event"} is recent enough that flaunting wealth looks like having learned nothing from it`))(pickRandom2(r.filter((s) => s.type === "economic"))), // R2-CODE-A-2 (cold #181): as above
  ],
  catastrophic: [
    (r) => {
      const s = r.find((o) => o.severity === "catastrophic") || r[0];
      return s.type === "disaster"
        ? `Everything before the ${s.name} is referred to as 'the old settlement'. What exists now was built after it, by other people with other ideas`
        : s.type === "occupation_infiltration"
          ? `The ${s.name} is over, but people here still watch strangers and mind what they say about those in charge, and official records from that time are not trusted`
          : `Everything before the ${s.name} is referred to as 'the old settlement'. What exists now was built after it, by other people with other ideas`;
    },
    // CENSUS-2g unit 4 (R-AS amended, the chair's answer 1): LISTED, not split, not declared. The
    // branch is chosen by the EVENT'S TYPE, so the monster branch presumes walls + a militia it never
    // verifies; printed in 0 of 1,000, both facts true on the final record wherever it could print;
    // waits on a per-branch closure declaration channel (the mechanism lane's wave 2). The other
    // branch is colour. A split would move 166 of 1,000 births by the modulus (refused).
    (r) => {
      const s = r.find((o) => o.severity === "catastrophic") || r[0];
      return s.type === "monster_incursion"
        ? `This settlement has walls where others do not, because of the ${s.name}. Its militia still drills, and there are paths nearby that people will not take`
        : `This place is older than the ${s.name}, but people here date everything from it`;
    },
    (r) => {
      const s = r.find((o) => o.severity === "catastrophic") || r[0];
      return s.type === "political"
        ? `The ${s.name} left a government that not everyone here has ever accepted, and people will give you different answers about who has the right to rule`
        : `Ask anyone here what year something happened and they will say whether it was before or after the ${s.name}`;
    },
    (r) => {
      const s = r.find((o) => o.severity === "catastrophic") || r[0];
      return s.type === "economic"
        ? `Debt and speculation have been disliked here since the ${s.name}, and the merchants keep more coin in hand than they do in other places like it`
        : `The ${s.name} changed everything here; the place was rebuilt afterwards`;
    },
    (r) =>
      `Older residents still talk about 'the original settlement' and 'what we have now', meaning before and after the ${(r.find((o) => o.severity === "catastrophic") || r[0]).name}`,
    (r) => {
      const s = r.find((o) => o.severity === "catastrophic") || r[0];
      return s.type === "religious"
        ? `Civic and religious authority here have been very careful with each other ever since the ${s.name}`
        : `The ${s.name} is why this place looks as it does, and little here is as it was before`;
    },
    (r) => {
      const s = r.find((o) => o.severity === "catastrophic") || r[0];
      // COHERENCE-PRESUME (the chair's ruling B): past sixty years nobody who lived through it is alive
      return s.yearsAgo > 60
        ? `The story of the ${s.name} is still told here, and every family has its own part of it`
        : `The story of the ${s.name} is still told here by people who lived through it`;
    },
    // TAIL-NARRATIVE (READ-ALL HIGH 00053): "nobody expects it" printed in a town under the siege it names; the row is
    // not said while a siege or a plague is in force (the two disasters the record's events can name and its crises be).
    { text: (r) => {
      const s = r.find((o) => o.severity === "catastrophic") || r[0];
      return s.type === "disaster" || s.type === "monster_incursion"
        ? `Nobody expected the ${s.name}, so every plan made here now allows for another`
        : `The ${s.name} changed what people here believe can happen to them, and they have not felt quite safe since`;
    }, excludes: ['crisis: under_siege', 'crisis: plague_onset'] },
  ],
  layered_history: [
    (r) =>
      `Most things here go back to the ${r[0].name}, and what has happened since was added on top`,
    (r) =>
      `The first rules here date from the ${r[0].name}, and they have been changed a good deal since`,
    (r) =>
      `People of different ages will give you different answers about what shaped this settlement. The ${r
        .map((s) => s.name)
        .slice(0, 2)
        .join(" and the ")} left different marks on different people`,
    (r) =>
      "Several important things have happened here, none of them decisive, and the place came by its character slowly",
    (r) =>
      "So much has happened here that people disagree about which part matters most, and they enjoy the argument",
    (r) =>
      `Each generation here has added its own arrangements and left the old ones standing. The oldest go back to the ${r[0].name}`,
    (r) =>
      "Everything here has been patched and compromised over so often that nobody remembers how it was meant to work, but it does work",
  ],
  stable: [
    // #9: the denial reads the major events first (see isMajorEvent above).
    (r) =>
      (majorNamesOf(r).length > 1 ? `It came through the ${majorNamesOf(r)[0]} and the ${majorNamesOf(r)[1]} and carried on, which took more work than it looks` : r.some(isMajorEvent)
        ? `Apart from the ${r.find(isMajorEvent).name}, its history is steady, and that took more work than it looks`
        : "It has had no catastrophe, no conquest and no great disruption, and that took more work than it looks"),
    { text: (r) =>
      "An ordinary place that has outlasted some grander neighbours", crisis: ['any'] },
    { text: (r) =>
      (majorNamesOf(r).length > 1 ? `It has come through the ${majorNamesOf(r)[0]} and the ${majorNamesOf(r)[1]}, and travellers still remember the place kindly` : r.some(isMajorEvent) ? `The ${r.find(isMajorEvent).name} aside, the history here is long and steady, and travellers remember the place kindly` : "There is no dramatic history here, and travellers remember the place kindly"),
      // BAR8-SCENES (item 5, K's 12c, 2026-11-17): a past called "long and steady" is not said under a live siege, famine, occupation,
      // plague or war the line does not name ("The Succession Crisis aside, the history here is long and steady" in an occupied town,
      // bar0-town-occupied-rand-45, C36585): the crisis atoms of the live crisis, never `crisis: any` (R6); a calm town and the other
      // crises keep it; under the five its twin (BR23 (2), below, by `twinKey`: `historyCoherence.js :: flavorOf`) keeps the slot
      twinKey: 'stable: long and steady',
      crisis: ['calm', 'politically_fractured', 'indebted', 'recently_betrayed', 'infiltrated', 'succession_void', 'monster_pressure', 'insurgency', 'religious_conversion', 'slave_revolt', 'mass_migration'],
      excludes: ['crisis: under_siege', 'crisis: famine', 'crisis: occupied', 'crisis: plague_onset', 'crisis: wartime'] },
    (r) =>
      // BAR3-PLACES (H6, 2026-11-15): no stability and no one kind of tension claimed (a contested seat and a live quarrel
      // of another kind printed beside it): the oldest quarrels only, beside whatever else divides the place.
      "Its oldest quarrels are about inheritances that were never settled and debts rolled over until the original amount was forgotten",
    { text: (r) =>
      r.length >= 3
        ? `No one thing made this place what it is. It has had ${r
            .map((s) => s.name)
            .slice(0, -1)
            .join(
              ", ",
            )} and ${r[r.length - 1].name}`
        : majorNamesOf(r).length > 1 ? `The ${majorNamesOf(r)[0]} and the ${majorNamesOf(r)[1]} are the events people here still date things by` : r.some(isMajorEvent)
          ? `The ${r.find(isMajorEvent).name} ${eventVerb(r.find(isMajorEvent).name)} the one event people here still date things by; the rest of its history is quieter`
          : "Nothing big has ever happened here, as far as anyone knows", crisis: ['any'] },
    { text: (r) =>
      r.some((s) => s.type === "economic")
        ? `This place made its name in trade, and people here would sooner talk about the ${(r.find((s) => s.type === "economic") || r[0]).name} than about any battle`
        : "Records here are kept carefully and disputes settled by precedent, after some bad experience of doing without", needs: ['exports', 'law: ≥ strained'], crisis: ['any'] }, // TAIL-NARRATIVE (00138): "made its name in trade" needs a town that sells something // BAR7-SCENES (item 4, LOW; REVIEW-BAR-6 C20639): disputes settled by precedent want a law the page does not print as Collapsed or Critical (a besieged hamlet with no court printed it); a refused row moves to the admitted argmax
    { text: (r) =>
      "Outsiders see a busy market here. The people who live in the place know a good deal more about it.", needs: ['market'], excludes: ['crisis: hunger', 'crisis: under_siege', 'crisis: plague_onset'], crisis: ['any'] }, // BAR7-SCENES (BRIEF-BAR7 item 2, 2026-11-17; REVIEW-BAR-6 C45015): no busy market under the crises that stop, starve or empty a market (`data/crisisDependence.js`: a market lives on goods, gatherings and its food; a siege stops the goods, a famine starves its food, an outbreak keeps people from gathering); a refused row moves to the admitted argmax
    (r) =>
      (r.some(isMajorEvent) // TAIL-NARRATIVE (B00101): with a major event on the record it is named, never denied; a branch inside the drawn closure
        ? `It came through the ${majorNamesOf(r).slice(0, 2).join(' and the ')} in one piece, and the people here count that as an achievement`
        : "Nothing has ever forced this place to change much, and the people here count that as an achievement"),
    (r) =>
      r.length >= 2
        ? "Beside whatever else divides it, its oldest quarrels are the domestic kind: inheritances, boundaries, who goes first at the festival. Each generation takes them up again and none has settled them"
        : r.some(isMajorEvent) // TAIL-NARRATIVE (HIGH B00096): a major event on the record is named, never denied
          ? `Apart from the ${r.find(isMajorEvent).name}, little has happened here worth writing down, and the people here are proud of that`
          : "Little has happened here worth writing down, and the people here are proud of that",
    // BAR8-SCENES (BR23 (2), 2026-11-17; a TWIN given by name, VETOABLE wording): under a live hard crisis, the past told without
    // calling the present steady; the branch of two great events is the original's own, true under any crisis
    { text: (r) =>
      (majorNamesOf(r).length > 1 ? `It has come through the ${majorNamesOf(r)[0]} and the ${majorNamesOf(r)[1]}, and travellers still remember the place kindly` : r.some(isMajorEvent) ? `The ${r.find(isMajorEvent).name} ${eventVerb(r.find(isMajorEvent).name)} the one great event in its past, and what it faces now may be the second` : "No great event marks its past, and what it faces now may be the first"),
      twinOf: 'stable: long and steady', crisis: ['under_siege', 'famine', 'occupied', 'plague_onset', 'wartime'] },
  ],
  religious_heavy: [
    // CENSUS-2f unit 5: [0]'s persisting institution and [2]'s local clergy presume a house of worship of any kind (R-AE's
    // `sacredHouse`, settled at this draw on all 1,000 soak births — R-V, R-AN); a refused row moves to the admitted argmax.
    { text: (r) =>
      `The ${pickRandom2(r.filter((s) => s.type === "religious"))?.name || "this event"} split the faith here; its house of worship survived, but the congregation never came back together`, needs: ['sacredHouse'] },
    { text: (r) =>
      `There is an official account of the ${pickRandom2(r.filter((s) => s.type === "religious"))?.name || "this event"} and an unofficial one, and people here can tell which side you are on by which one you know`, colour: true },
    { text: (r) =>
      `Since the ${drawnEventOfType(r, "religious")} the local clergy and the civic authority have been polite to each other and put everything in writing`, needs: ['church'] }, // TAIL-NARRATIVE (00014): a local clergy needs a church; a wayside shrine is a sacred house and keeps none
    { text: (r) =>
      `Ordinary people here argue about points of theology that other places leave to the priests. The ${pickRandom2(r.filter((s) => s.type === "religious"))?.name || "this event"} got them started`, colour: true },
    { text: (r) =>
      `The ${pickRandom2(r.filter((s) => s.type === "religious"))?.name || "this event"} divided people here. Everyone remembers which side each family was on, and some still hold it against them`, colour: true },
    { text: (r) =>
      `There are more holy days here than an outsider can keep track of. Since the ${pickRandom2(r.filter((s) => s.type === "religious"))?.name || "this event"} two sides have claimed the same ones, and each keeps them as loudly as the other`, colour: true },
    { text: (r) =>
      `People here are careful when they talk about doctrine. During the ${pickRandom2(r.filter((s) => s.type === "religious"))?.name || "this event"} it was dangerous to sound too certain`, excludes: ['heresy: hunted'] }, // FAITH-CURE AR-10 (the fifteenth chair, 2026-12-04): the danger is not past where the faith hunts heresy now (DS-FTH-4's 'hunted' line)
  ],
  magical_heavy: [
    { text: (r) =>
      `After the ${pickRandom2(r.filter((s) => s.type === "magical"))?.name || "this event"} this settlement became more careful about magic than its neighbours are`, colour: true },
    { text: (r) =>
      `The ${pickRandom2(r.filter((s) => s.type === "magical"))?.name || "this event"} left the settlement more dependent on arcane resources, and more wary of them`, needs: ['magic', 'magic reliance: ≥ relied-upon'] }, // BAR5-MAGIC (rule 1a): a dependence the page's reliance word bears out
    { text: (r) =>
      `The ${drawnEventOfType(r, "magical")} is still discussed here, carefully. The details are not shared with outsiders`, needs: ['magic'] }, // TAIL-NARRATIVE (00010): no practitioners are claimed; the page's own Arcane Support row may say there are none
    { text: (r) =>
      `Ask about the rules on magic here and you will get a long answer, most of it about the ${pickRandom2(r.filter((s) => s.type === "magical"))?.name || "this event"}`, colour: true },
    { text: (r) =>
      `The settlement relies on arcane workings it has not entirely trusted since the ${pickRandom2(r.filter((s) => s.type === "magical"))?.name || "this event"}`, needs: ['magic', 'magic reliance: ≥ relied-upon'] }, // BAR5-MAGIC (rule 1a): a dependence the page's reliance word bears out
    { text: (r) =>
      `There are places in and around the settlement where nobody goes. The custom started with the ${pickRandom2(r.filter((s) => s.type === "magical"))?.name || "this event"}`, colour: true },
    { text: (r) =>
      `People here ask the magic-workers for help and have watched them closely since the ${pickRandom2(r.filter((s) => s.type === "magical"))?.name || "this event"}`, needs: ['magic', 'magic reliance: ≥ present'] }, // BAR5-MAGIC (rule 1a, the inheritor read): magic-workers need a practitioner, which the page's None denies
  ],
};

/**
 * DECLARED SIBLINGS (CENSUS-1c unit 1; `docs/DESIGN_POOL_CENSUS.md` §3.1, the twin tables
 * dissolved): the walls-free twin of POLITICAL_FLAVOR.disaster_heavy's reserve sentence (F11, rung 2B: soak1k-6879), keyed by SENTENCE because the line goes on to name a drawn event. Each set is the original line, declaring what it presumes, and beside it its
 * twin with the complementary atom (`twinOf` the original). The original stays where this table's
 * string consumers read it; the draw site resolves a drawn key through
 * `domain/facts/drawDeclared.js :: resolveSibling` (the original if the record admits it, else the
 * twin). Retired from the text-keyed tables `defenceTwinLines.js` / `inlandHookLines.js` (F5, F10),
 * every twin to the byte. VETOABLE wording, as before (the owner's).
 */
export const POLITICAL_FLAVOR_SIBLINGS = Object.freeze({
  'The settlement keeps more in reserve than its size explains: granaries a little too large, walls a little too strong.': Object.freeze([
    Object.freeze({ text: 'The settlement keeps more in reserve than its size explains: granaries a little too large, walls a little too strong.', needs: Object.freeze(['walls']) }),
    Object.freeze({ text: 'The settlement keeps more in reserve than its size explains: granaries a little too large, stores a little too deep.', twinOf: 'The settlement keeps more in reserve than its size explains: granaries a little too large, walls a little too strong.', excludes: Object.freeze(['walls']) }),
  ]),
});
import { eventVerb } from './narrative/siegeCapability.js'; // a plural event name takes "are"; at the end, so no cited line moves
