/**
 * domain/display/stateProse/crimeLineDisqualifiers.js — THE CRIME DESK'S LINES AND WHAT MAKES EACH FALSE
 * (W2-A-LEAVES-2, 2026-11-13; REVIEW-W2A F3; the chair's ruling: "each line of the crime desk carries the
 * disqualifier for the stored state that makes it false, and the true lines print again").
 *
 * WHY THIS FILE. The first seat silenced the capture-pressure lens wherever the hall's stored state was `none`
 * (cure 5a): 288 lines left the page, and by the review's read 92 of them were plainly true and 164 not refuted.
 * The owner's design is the opposite: a line is in its pool unless something about the town makes IT false, and
 * that disqualifier is declared ON THE LINE. The lines are the corpus's (`RECEIPT_POOLS_DOSSIER_STATE.md`, the
 * writing lane's alone), and the vocabulary has no atom yet for the two facts they turn on, so the declarations
 * live here, keyed by each line's identity (its block, its pool, its `vid`, and the words it opens with, which
 * the suite holds against the corpus so a re-generated corpus cannot shift a declaration onto another line), and
 * the desks enforce them AT THE DRAW: the kernel draws, uniformly, among the lines no declaration strikes. The
 * hand-back asks the writing lane to carry each declaration onto its variant and the instrument lane to give the
 * vocabulary its two atoms; this table then goes.
 *
 * THE TWO FACTS, each read from its one home:
 *   - AN OFFICIAL IN A CRIMINAL'S PAY: the cast (`facts/officialsInPay.js`: by office, or a member of the ruling
 *     power), or the hall's own rung at `corrupted`/`capture`. Measured on the census's 720: at the
 *     hall's stored state `none`, 41 of 585 towns hold one, so the stored state alone cannot decide a line about
 *     bought officials (the chair's example, "bought officials where the hall is free", would have struck the
 *     line in those 41 where the page's own "Who answers to whom" shows the official in partnership).
 *   - NO AGENT IN THE HALL: the hall's stored rung (`powerStructure.criminalCaptureState`) at `none` or
 *     `adversarial`, the two rungs the hall card writes for "nobody at its head answers to the criminals"
 *     (`data/people/dmPowerLines.js :: CAPTURE_LINES`).
 *
 * Pure: no randomness, no clock, no write. Every view is built once per block, pool and admitted set.
 */
import { corruptOfficialsOf, officialsInCriminalPayOf } from '../../facts/officialsInPay.js';

/** The hall's rungs at which the criminals hold it. */
const HALL_HELD = Object.freeze(['corrupted', 'capture']);

/** The facts a declaration may name, and how each strikes a line. */
export const CRIME_LINE_FACTS = Object.freeze({
  // the criminals holding the hall (`corrupted`, `capture`: an agent at its head, or the second and the third, or a
  // criminal ruling power) is itself an official in their pay
  // for any audience but the DM's both facts are unknown (null, ''), and nothing is struck: see crimeLineFactsOf
  'no official in pay': (/** @type {CrimeLineFacts} */ f) => f.officialsInPay === 0 && !HALL_HELD.includes(f.captureState),
  // or the live tension that officials took bribes, which every reader is told (round 2 of the readings, who rules)
  'an official in pay': (/** @type {CrimeLineFacts} */ f) => (f.officialsInPay ?? 0) > 0 || HALL_HELD.includes(f.captureState) || f.scandal === true,
  'no agent in the hall': (/** @type {CrimeLineFacts} */ f) => f.captureState === 'none' || f.captureState === 'adversarial',
  // BAR3-LABELS-2 item 5 (C20093): an official who sells: one in criminal pay, or one the page prints corrupt
  // (`facts/officialsInPay.js :: corruptOfficialsOf`: "Flaw: corrupt" on a person of the hall, the watch or the ruling power)
  'an official who sells': (/** @type {CrimeLineFacts} */ f) => (f.officialsInPay ?? 0) > 0 || HALL_HELD.includes(f.captureState) || (f.corruptOfficials ?? 0) > 0 || f.scandal === true,
  // SLIPS (20, 276): the structure's note beside the line says that the one criminal power answers to one head
  // (`defenseDisplay.js :: crimeAnswersToOneHead`, printed to every reader); the defence desk hands it in
  'one head': (/** @type {CrimeLineFacts} */ f) => f.oneHead === true,
});

/** @typedef {{ officialsInPay: number|null, captureState: string, corruptOfficials?: number|null, oneHead?: boolean, scandal?: boolean, unpaidRule?: boolean, occupiersRule?: boolean }} CrimeLineFacts */
/** @typedef {{ opens: string, falseWhere: keyof typeof CRIME_LINE_FACTS, says: string }} CrimeLineDeclaration */

/** @param {string} opens @param {keyof typeof CRIME_LINE_FACTS} falseWhere @param {string} says @returns {Readonly<CrimeLineDeclaration>} */
const line = (opens, falseWhere, says) => Object.freeze({ opens, falseWhere, says });

/**
 * THE DECLARATIONS: `<block>::<pool>` → `vid` → what the line opens with, the fact that makes it false, and what
 * it says that the fact contradicts. A line not named here presumes neither fact.
 * @type {Readonly<Record<string, Readonly<Record<number, Readonly<CrimeLineDeclaration>>>>>}
 */
export const CRIME_LINE_DISQUALIFIERS = Object.freeze({
  // The ADVANCING pool carries no declaration: the writing lane re-said its two lines that had officials already taking
  // criminal money (v1 "is reaching the officials … one at a time", v3 "are spending money their posts never paid
  // them") as officials who COULD be bought (W2-WRITE round 1, 91592cbf), and its eleven lines now presume neither
  // fact. Keyed by vid, the two declarations had moved onto the re-said lines and struck them where they are true.
  'DS-POW-6::capture pressure RECOVERING (strong security, prosperity)': Object.freeze({
    1: line('The criminals at {settlement} are losing their grip on the hall', 'no agent in the hall', 'the criminals had a grip on the hall'),
    2: line('The approach was made at {settlement} and did not take', 'an official in pay', 'no official was bought'),
    3: line('The criminals at {settlement} still own a few officials', 'no official in pay', 'the criminals own officials'),
    // the line W2-WRITE-3 wrote for the case the table left empty (a5e74f02): true where no official sold
    4: line('Criminal money finds little purchase at {settlement}', 'an official who sells', 'no official sells'),
    5: line('{settlement} is doing well, and those who decide things there', 'an official who sells', 'nobody takes a gift'),
  }),
  'DS-DEF-4::structure semi-organized': Object.freeze({
    2: line('Everyone at {settlement} knows someone takes a cut, but who it is changes', 'one head', 'no one person takes the cut'),
    7: line('No one boss runs the crime at {settlement}', 'one head', 'the crime has no head'),
  }),
  'DS-DEF-4::capture equilibrium': Object.freeze({
    // RULING CL2 (BAR3-LABELS-3; the chair's, 2026-11-15; vetoable by the owner): a line that says the hall's people are not
    // for sale is refused beside an official the page prints corrupt, as beside one in criminal pay ('an official who sells')
    1: line('The {seat} at {settlement} and the criminal interest have found a line and both keep to it; nothing is bought here', 'an official who sells', 'nothing is bought'),
  }),
  'DS-DEF-4::capture none': Object.freeze({
    2: line('There is a criminal interest at {settlement} with the means to reach into the hall and it has not', 'an official in pay', 'the criminals have reached no one'),
    // RULING CL2: the hall's business is not straight beside an official the page prints corrupt
    3: line('Whatever is run at {settlement} is run outside the hall, and business with the hall is straight', 'an official who sells', 'business with the hall is straight'),
  }),
});

/**
 * The two facts for one record, as an audience may read them: BOTH are veiled (the cast's allegiances and the hall's
 * rung are stripped from the public record), so only the DM's audience reads them; for every other audience they are
 * unknown and strike nothing, and the line reads as at the base (W2-A-LEAVES-2, F3c: the veil's invariance pin).
 * @param {{ npcs?: unknown, powerStructure?: { criminalCaptureState?: unknown } | null } | null | undefined} settlement
 * @param {unknown} [audience] the desk's audience (`'dm'` reads the cast)
 * @returns {CrimeLineFacts}
 */
export function crimeLineFactsOf(settlement, audience) {
  return {
    officialsInPay: audience === 'dm' ? officialsInCriminalPayOf(settlement).length : null,
    // the cast's flaws are the DM's card's (the same veil as the allegiances)
    corruptOfficials: audience === 'dm' ? corruptOfficialsOf(settlement).length : null,
    // the hall's rung is veiled too (`publicSafe.js`, `galleryVeil.js` strip it): the DM's alone
    captureState: audience === 'dm' ? String(settlement?.powerStructure?.criminalCaptureState ?? '') : '',
    // two facts that no veil covers: the tension is printed to every reader, and so are the size and who rules
    scandal: scandalStands(settlement), unpaidRule: ruledWithoutPay(settlement),
    occupiersRule: /** @type {{ powerStructure?: { seat?: { kind?: unknown } | null } | null } | null | undefined} */ (settlement)?.powerStructure?.seat?.kind === 'occupation',
  };
}

/** Is there proof today that officials took bribes (`history.currentTensions`, as `facts/uprising.js` reads a rising)? @param {unknown} settlement @returns {boolean} */
export function scandalStands(settlement) {
  const tensions = /** @type {{ history?: { currentTensions?: unknown } | null } | null | undefined} */ (settlement)?.history?.currentTensions;
  return Array.isArray(tensions) && tensions.some((t) => t && typeof t === 'object' && t.type === 'corruption_scandal');
}
/** Do those who decide here do it without pay: any ruler of a thorp or a hamlet, and the Elders at every size? @param {unknown} settlement @returns {boolean} */
export function ruledWithoutPay(settlement) {
  const s = /** @type {{ tier?: unknown, powerStructure?: { factions?: unknown } | null } | null | undefined} */ (settlement);
  const rows = s?.powerStructure?.factions;
  return ['thorp', 'hamlet'].includes(String(s?.tier)) || (Array.isArray(rows) && rows.some((r) => r?.isGoverning === true && /^(?:the )?elders$/i.test(String(r.faction ?? '').trim())));
}

/**
 * THE LINES THAT SPEAK OF PAID OFFICIALS, and those for a place that has none (round 1 of the readings, who rules), asked of every audience beside the table above. A thorp, a
 * hamlet and the Elders of any place decide things without pay. (The fourth line of ADVANCING speaks of the few who hold office in the smallest places, and stands there.)
 * @type {Readonly<Record<string, Readonly<Record<number, Readonly<{ opens: string, falseWhere: 'nobody is paid to rule' | 'somebody is paid to rule' }>>>>>}
 */
export const PAID_RULE_DISQUALIFIERS = Object.freeze({
  'DS-POW-6::capture pressure ADVANCING (weak security, poor prosperity)': Object.freeze({
    1: ofThePaid('Criminal money would go a long way with the officials of {settlement}'),
    2: ofThePaid('It gets easier each season to buy an official at {settlement}'),
    3: ofThePaid('Officials at {settlement} are badly paid and hardly watched'),
    5: ofThePaid("Whoever holds {settlement}'s streets now, nobody is watching its officials"),
    6: ofThePaid("The war has everyone's attention, and {settlement}'s officials"),
    7: ofThePaid('{settlement} has a watch, but nobody keeps an eye on the officials'),
    8: ofThePaid("A watch walks {settlement}'s streets, but the danger is in the hall"),
    9: ofThePaid('Nobody at {settlement} has time to watch the officials'),
    10: ofThePaid("{settlement}'s officials are poorly paid and, with the war on"),
    11: ofThePaid("{settlement}'s officials work under the occupiers' eye now"),
    12: ofTheUnpaid('Those who decide things at {settlement} are paid nothing for it'),
  }),
  'DS-POW-6::capture pressure RECOVERING (strong security, prosperity)': Object.freeze({
    3: ofThePaid('The criminals at {settlement} still own a few officials'),
    4: ofThePaid('Criminal money finds little purchase at {settlement}'),
    5: ofTheUnpaid('{settlement} is doing well, and those who decide things there'),
  }),
  'DS-POW-6::GM ADVISORY: officials with criminal arrangements': Object.freeze({ 1: ofThePaid('Some officials of the {seat} at {settlement}') }),
});
/** @param {string} opens */
function ofThePaid(opens) { return Object.freeze({ opens, falseWhere: /** @type {const} */ ('nobody is paid to rule') }); }
/** @param {string} opens */
function ofTheUnpaid(opens) { return Object.freeze({ opens, falseWhere: /** @type {const} */ ('somebody is paid to rule') }); }
const PAID_RULE_FACTS = Object.freeze({
  'nobody is paid to rule': (/** @type {CrimeLineFacts} */ f) => f.unpaidRule === true,
  'somebody is paid to rule': (/** @type {CrimeLineFacts} */ f) => f.unpaidRule !== true || f.occupiersRule === true, // the occupiers decide, and nobody says that they are not paid
});

/** @type {Map<unknown, Map<string, unknown>>} */
const VIEWS = new Map();

/**
 * The corpus as the draw sees it for one block and these facts: each declared pool keeps the lines no
 * declaration strikes; every other pool, and every other block, is the corpus's own object.
 * @template T
 * @param {T} corpus the desk's corpus (block id → block)
 * @param {string} blockId
 * @param {CrimeLineFacts} facts
 * @returns {T}
 */
export function corpusAdmittingCrimeLines(corpus, blockId, facts) {
  return corpusAdmittingLines(corpusAdmittingLines(corpus, blockId, facts, CRIME_LINE_DISQUALIFIERS, CRIME_LINE_FACTS), blockId, facts, PAID_RULE_DISQUALIFIERS, PAID_RULE_FACTS);
}

/**
 * The same draw for any table of this shape (the seat's lines: `seatLineDisqualifiers.js`).
 * @template T, F
 * @param {T} corpus @param {string} blockId @param {F} facts
 * @param {Readonly<Record<string, Readonly<Record<number, Readonly<{ falseWhere: string | ReadonlyArray<string> }>>>>>} table
 * @param {Readonly<Record<string, (facts: F) => boolean>>} tests
 * @returns {T}
 */
export function corpusAdmittingLines(corpus, blockId, facts, table, tests) {
  const c = /** @type {Record<string, { pools?: Record<string, ReadonlyArray<{ vid?: unknown }>> } & Record<string, unknown>>} */ (/** @type {unknown} */ (corpus));
  const block = c?.[blockId];
  if (!block?.pools) return corpus;
  /** @type {Record<string, ReadonlyArray<{ vid?: unknown }>>} */ const pools = {};
  /** @type {string[]} */ const struck = [];
  for (const [key, declared] of Object.entries(table)) {
    const [b, pool] = [key.slice(0, key.indexOf('::')), key.slice(key.indexOf('::') + 2)];
    const variants = block.pools[pool];
    if (b !== blockId || !Array.isArray(variants)) continue;
    const kept = variants.filter((v) => {
      const d = typeof v?.vid === 'number' ? declared[v.vid] : undefined;
      const out = Boolean(d && [d.falseWhere].flat().some((where) => tests[where](facts)));
      if (out) struck.push(`${pool}#${v.vid}`);
      return !out;
    });
    if (kept.length !== variants.length) pools[pool] = Object.freeze(kept);
  }
  if (!struck.length) return corpus;
  const id = struck.join('|');
  let byCorpus = VIEWS.get(corpus);
  if (!byCorpus) { byCorpus = new Map(); VIEWS.set(corpus, byCorpus); }
  const held = byCorpus.get(`${blockId}|${id}`);
  if (held) return /** @type {T} */ (held);
  const view = Object.freeze({ ...c, [blockId]: Object.freeze({ ...block, pools: Object.freeze({ ...block.pools, ...pools }) }) });
  byCorpus.set(`${blockId}|${id}`, view);
  return /** @type {T} */ (/** @type {unknown} */ (view));
}
