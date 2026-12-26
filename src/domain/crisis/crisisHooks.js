/**
 * domain/crisis/crisisHooks.js — THE HOOKS A CRISIS ADDS, BOUND TO ITS CAST.
 *
 * SOAK-1000 §3 (2026-11-03) measured that stress does not move the number of plot hooks (η 0.09):
 * a crisis added hooks no faster than calm did, and the count was a tier step. The chair's rule
 * (the HOOKS-UNDER-STRESS lane, 2026-11-04): each ACTIVE crisis contributes at least one hook bound
 * to its cast — the holder of a line role, by name, with the role's reason as the hook's fact — and
 * one bound to a lever — what the players can push, and the faction that loses — collected FIRST,
 * ahead of the hooks every place carries, so the tier's count stays the floor and not the whole.
 *
 * ⭐ DERIVED, NEVER INVENTED. Every name, house, reason and stake in these sentences is read off
 * the crisis record's own `cast` (`src/domain/crisis/crisisCast.js :: deriveCrisisCast`). The
 * sentence frames below are new prose and are listed in the lane's report as proposals for the
 * chair; nothing else here authors a word.
 *
 * ⛔ NO DRAW, AND NOTHING STORED. The line role, the lever and the losing faction are each the
 * FIRST that fits, in the cast's own order; nothing is chosen by chance, so no stream moves
 * anywhere — a calm place is untouched by construction (it has no crisis entry to read). The
 * hooks are read off the cast where the page reads them (`collectPlotHooks`, through
 * `effectiveCastOf`, so the DM's cast is the one named) and where the record is checked
 * (`hookTruthFindings`): a stored copy would carry person and faction names that the rename
 * cascades do not reach (measured: four undeclared paths in each of the two rename
 * denominators) and would go stale under the DM's cast edit.
 *
 * ⛔ A HOOK CHECKS THE PLACE BEFORE IT IS STORED. Each sentence is spoken through the estate's
 * one tier-noun rewrite and read by the one classifier (`src/domain/coherence/hookTruth.js`);
 * where the crisis's own noun is what the record contradicts (a famine entry on a place the food
 * analysis calls fed), the sentence says "the crisis" instead; where it still contradicts the
 * record, it is not written.
 *
 * Pure: no store, no React, no I/O, no rng.
 */

import { hookTruthViolations, settlementHookFacts, speakHookTruthfully } from '../coherence/hookTruth.js';
import { CAST_REASONS, effectiveCastOf, requiredRolesOf } from './crisisCast.js';
import { powerOfReason } from './powerOfReason.js';
import { resolveDeclared, resolveSibling, lineText } from '../facts/drawDeclared.js'; // S-E-3-a: resolveSibling, the print-only gate
import { factsOf } from '../facts/factsOf.js';
// NAMES BUILD 2, unit 2 (CN-4): a house a hook names reads the door, handed the record the hooks are composed for.
import { institutionHouseLabelShownIn } from '../display/institutionDisplayNameShown.js';
import { pluralPowerName } from '../display/governanceAccount.js';
import { powerNameInSentence, withPowerVerb } from '../display/powerSentenceName.js';

/** @typedef {import('./crisisCast.js').CrisisCast} CrisisCast */
/** @typedef {import('./crisisCast.js').CastRow} CastRow */
/** @typedef {import('./crisisCast.js').CrisisRole} CrisisRole */

/**
 * A stored crisis hook. `link` names the cast member the hook is bound to, so the page can link
 * the card to the person or house.
 * @typedef {{ text: string, bound: 'cast' | 'lever', link: { kind: 'npc' | 'faction' | 'institution', id: string, label: string } | null }} CrisisHook
 */

/** The noun each kind is spoken of by: its one home is the leaf `crisisNoun.js` (COHERENCE-UPKEEP-7), re-exported here. */
export { CRISIS_NOUN } from './crisisNoun.js';
import { CRISIS_NOUN } from './crisisNoun.js';

/** The noun of last resort: an unknown kind, or a noun the record contradicts. */
const PLAIN_NOUN = 'crisis';

/** The crisis nouns that take a plural verb ("the raids turn"; B3: "The raids turns on …"). */
const PLURAL_NOUNS = Object.freeze(new Set(['raids']));

/**
 * A house as a sentence speaks it (SW-6 CRISIS-SURFACES, B3: "the Blacksmiths (3-10)", "the Inns and taverns
 * (district)", "the Professional city watch"): the setting-neutral label (`institutionDisplayName`), without the
 * roster's count or district tag, and lower-led where the catalogue's sentence case would put a capital mid-
 * sentence. A name with a capital past its first letter (a DM's own "Stormwatch Keep") keeps its case.
 * @param {string} name @param {unknown} [record] the record the hooks are composed for (the door's culture); none: the label
 * @returns {string}
 */
export function houseInProse(name, record) {
  // ROUND THREE, ruling (a): the house's label first (the one display leaf: no count range, household
  // range or floor, gate or condition; "(50-100+)" was missed by this function's own pattern), then the
  // district tag a sentence does not speak.
  const label = institutionHouseLabelShownIn(name, /** @type {never} */ (record)).replace(/\s*\(district\)\s*$/i, '').trim();
  return /^[A-Z][^A-Z]*$/.test(label) ? label[0].toLowerCase() + label.slice(1) : label;
}

/**
 * The line roles as a clause naming their holder. PROPOSAL C1 (the lane's report): one clause per
 * line role, the holder's name in it, so a house or an institution reads as well as a person.
 * @type {Readonly<Record<string, (holder: string) => string>>}
 */
export const LINE_ROLE_CLAUSE = Object.freeze({
  // W7 HOOKS (the owner's style law of 2026-11-07; worklist rows 262, 272): the holder first, in plain verbs.
  brunt: (h) => `${h} takes the worst of it`,
  lever: (h) => `${h} holds the key to it`,
  instigator: (h) => `${h} is stirring it`,
  target: (h) => `it is aimed at ${h}`,
  defender: (h) => `${h} leads the defence`,
  treater: (h) => `${h} is the one who would come to terms`,
  // SW-6 CRISIS-SURFACES (W4 row 262; B3's garbled line "Occupation Authority speaks for the occupier here: leads
  // the occupying power"): the occupier's orders reach the place through the holder, a person or the house itself.
  face: (h) => `the occupier's orders come through ${h}`,
});

/**
 * The reasons a line role's clause already says (SW-6 CRISIS-SURFACES, B3: "leads the defence: leads the
 * military"; "speaks for the occupier here: leads the occupying power"). Where the holder's reason is one of
 * these, the cast hook is the clause alone, never the clause and its echo.
 * @type {ReadonlySet<string>}
 */
const CLAUSE_SAYS = new Set([CAST_REASONS.face, CAST_REASONS.defenderMilitary]);

/** @param {unknown} v @returns {string} */
const str = (v) => (typeof v === 'string' ? v : '');

/**
 * R1 (RULING-R, the eleventh chair, 2026-11-27): `deriveCrisisCast` stores a passed-over pick's reason with the fixed
 * suffix "; " + `CAST_REASONS.nextInLine`, the builder's note of why the first choice was skipped. It is not prose: the
 * reason prints without it (here and on the Crisis page), and the stored reason keeps it. Only that suffix is cut.
 */
const NEXT_IN_LINE_SUFFIX = `; ${CAST_REASONS.nextInLine}`;

/** The gaining power's reason as settlements saved long ago hold it: "its" was read as the crisis's own. */
const GAINS_AS_ONCE_STORED = 'its power gains from the crisis';
/** The one who would treat, as stored before: said of the Artisans too, who are no merchants. */
const TREATER_AS_ONCE_STORED = "a member of the merchants' power, with the seat itself in dispute";

/**
 * A stored cast reason as it prints: the next-in-line note dropped, an old wording in today's; anything else (a non-string included) passes through.
 * @template T @param {T} reason @returns {T}
 */
export function castReasonShown(reason) {
  const said = typeof reason === 'string' && reason.endsWith(NEXT_IN_LINE_SUFFIX) ? reason.slice(0, -NEXT_IN_LINE_SUFFIX.length) : reason;
  return /** @type {T} */ (said === GAINS_AS_ONCE_STORED ? CAST_REASONS.instigatorGains : said === TREATER_AS_ONCE_STORED ? CAST_REASONS.treaterMerchantMember : said);
}

/**
 * @typedef {Object} HookSettlement
 * @property {Array<{ id?: unknown, name?: unknown, memberships?: unknown }>=} npcs
 * @property {unknown=} powerStructure
 */

/**
 * How a cast row is named in a hook: a person with their house, a house by its name, an
 * institution with its article. A person's "house" is the power their reason speaks of
 * (`crisisCast.js :: powerOfReason`), and their FIRST-RANK power where it speaks of none.
 * @param {HookSettlement} s @param {CastRow} row @param {string} kind the crisis @param {CrisisCast} cast
 * @returns {string}
 */
function holderWords(s, row, kind, cast) {
  if (row.kind === 'npc') {
    // R1 CRISIS, class 18: of a person's powers the one the reason speaks of, never the first of them beside another's loss
    const house = powerOfReason(/** @type {never} */ (s), kind, cast, row, str(castReasonShown(row.reason)));
    // TAIL-CRISIS-2 batch 3: a power named in a sentence takes its prose form from its leaf ("Military/Guard" → "The Guard")
    // row 1450: every power takes its article ("of the Military", "of the Town Council"; "of Religion")
    return house ? `${row.name} of ${powerNameInSentence(house)}` : row.name;
  }
  // ROUND THREE item 4 (the chair's ruling): a hook names a house through houseInProse, never raw.
  return row.kind === 'institution' ? `the ${houseInProse(row.name, s)}` : powerNameInSentence(row.name); // row 1450: a power with its article
}

/**
 * A cast sentence whose holder is a power with a plural name takes its verbs and its "its" in the plural ("the Grain
 * Holders take the worst of it"). Every other sentence as it is. @param {string} said @param {CastRow} holder @returns {string}
 */
function inHolderNumber(said, holder) {
  if (holder.kind !== 'faction' || !pluralPowerName(holder.name)) return said;
  let out = said;
  for (const [one, many] of HOLDER_VERBS) out = withPowerVerb(out, holder.name, one, many).replace(new RegExp(`(, which .*, )${one}\\b`), `$1${many}`); // beside the name, or after what is said of it
  for (const [one, many] of HOLDER_REASON_VERBS) out = out.replace(one, many);
  return out.replace(/(: )(its|the hunger falls first on its)\b/, (_m, head, words) => `${head}${words.replace('its', 'their')}`);
}
/** The clauses' verbs in both numbers. @type {ReadonlyArray<readonly [string, string]>} */
const HOLDER_VERBS = Object.freeze([['takes', 'take'], ['holds', 'hold'], ['is stirring', 'are stirring'], ['leads', 'lead'], ['is the one who', 'are the ones who']]);
/** The reasons said of the holder in a relative clause, in both numbers. @type {ReadonlyArray<readonly [string, string]>} */
const HOLDER_REASON_VERBS = Object.freeze([['which already carries', 'which already carry'], ['and gains as the seat', 'and gain as the seat'], ['which holds', 'which hold'], ['which stands to gain', 'which stand to gain']]);

/**
 * ROUND THREE item 4, ruling (c) (the third seat's named twin: "the houses of worship is stirring it"): every
 * LINE_ROLE_CLAUSE verb is singular, so a house whose label is a plural ("Houses of worship", "Inns and taverns") holds
 * no clause: the cast hook is not written for it (the lever hook is unchanged). The head is the label before " of ", and a
 * pair joined by "and" is plural; the head word's plural is the powers' own reader (`pluralPowerName`). No draw.
 * @param {CastRow} row @param {HookSettlement} s the record the hooks are composed for @returns {boolean}
 */
function pluralHouseHolder(row, s) {
  if (row.kind !== 'institution') return false;
  const head = houseInProse(row.name, s).split(/\s+of\s+/i)[0];
  return /\sand\s/i.test(head) || pluralPowerName(head);
}

/** @param {CastRow} row */
const linkOf = (row) => ({ kind: row.kind, id: row.id, label: row.name });

/**
 * The cast's line-role holder a hook is bound to: the first line role (the kind's required roles,
 * in the cast's own order) held by a PERSON, else the first held at all.
 * @param {string} kind @param {CrisisCast} cast
 * @returns {CastRow | null}
 */
export function lineRoleHolderOf(kind, cast) {
  const line = new Set(requiredRolesOf(kind));
  const rows = (Array.isArray(cast?.roles) ? cast.roles : []).filter((r) => line.has(r.role) && !!str(r.name));
  return rows.find((r) => r.kind === 'npc') || rows[0] || null;
}

/**
 * The cast's lever a hook is bound to — the first house the crisis turns on that has a holder,
 * else the first house — and the power that would lose by its giving way (R1 CRISIS, class 6): one
 * that loses by the crisis AND that this house stands behind, by the page's own list
 * (`powerSupport.js :: institutionBackers`). Null where the house stands behind none that loses.
 * `alone`: no other power loses by the crisis, so that this one loses the most.
 * @param {CrisisCast} cast @param {unknown} settlement the record, whose houses back its powers
 * @returns {{ lever: import('./crisisCast.js').CastLever | null, loser: import('./crisisCast.js').CastStake | null, alone: boolean }}
 */
export function leverAndLoserOf(cast, settlement) {
  const levers = (Array.isArray(cast?.levers) ? cast.levers : []).filter((l) => !!str(l.institution));
  const lever = levers.find((l) => !!str(l.holderName)) || levers[0] || null;
  const losers = (Array.isArray(cast?.stakes) ? cast.stakes : []).filter((k) => k.stake === 'loses' && !!str(k.factionId));
  const backed = lever && losers.length && settlement && typeof settlement === 'object' ? institutionBackers(/** @type {never} */ (settlement)).get(lever.institution) || [] : [];
  return { lever, loser: losers.find((k) => backed.includes(k.factionId)) || null, alone: losers.length === 1 };
}

/**
 * The cast hook's sentence for a noun. PROPOSAL C1.
 * @param {string} noun @param {string} clause @param {string} reason
 */
const castSentence = (noun, clause, reason) => (CLAUSE_SAYS.has(reason) ? `In the ${noun}, ${clause}.` : `In the ${noun}, ${clause}: ${reason}.`);

/**
 * THE REASONS THAT ARE A VERB'S PREDICATE (TAIL-CRISIS-2 batch 3; READ-ALL 11595 11549 11671 11569 11668 B11049 B11090:
 * "In the debt crisis, Eir Ragnarsson of Household Council is the one who would come to terms: holds the seat." — the clause
 * after the colon has no subject). These reasons say what the HOLDER does, so they are said of the holder, as a relative
 * clause beside its name ("Eir Ragnarsson of Household Council, who holds the seat, is the one who would come to terms."),
 * never after a colon. The other reasons are a noun or a whole clause, which a colon can hold. No draw; no new words.
 * @type {ReadonlySet<string>}
 */
const PREDICATE_REASONS = new Set(['leverRuns', 'instigatorRival', 'instigatorBacked', 'instigatorGains', 'instigatorRaised', 'targetSeat', 'targetSeatContested', 'scapegoatSeat',
  'scapegoatLever', 'defenderMilitary', 'defenderOffice', 'treaterSeat', 'face'].map((k) => /** @type {Record<string, unknown>} */ (CAST_REASONS)[k]).filter((r) => typeof r === 'string'));

/**
 * The cast hook's sentence, its reason said of the holder where the reason is a predicate.
 * @param {string} noun @param {(holder: string) => string} clauseOf @param {string} words the holder's words @param {CastRow} holder
 * @returns {string}
 */
function castSentenceOf(noun, clauseOf, words, holder) {
  const reason = str(castReasonShown(holder.reason));
  if (CLAUSE_SAYS.has(reason) || !PREDICATE_REASONS.has(reason)) return castSentence(noun, clauseOf(words), reason);
  // TAIL-CRISIS-3 (batch 3's inheritors read): the rival's reason is its POWER's standing ("already carries more weight than
  // whoever holds the seat", "stands to gain from the crisis"), never the person's, so the clause is said of the person's power
  const who = holder.kind !== 'npc' ? 'which' : reason === CAST_REASONS.instigatorRival || reason === CAST_REASONS.instigatorGains ? 'whose power' : 'who';
  return `In the ${noun}, ${clauseOf(`${words}, ${who} ${reason},`)}.`.replace(/,\.$/, '.');
}

/**
 * The lever hook's sentence for a noun. PROPOSAL L1 (with a loser) and L2 (none loses).
 * @param {string} noun @param {string} house @param {string} holder @param {import('./crisisCast.js').CastStake | null} loser
 * @param {HookSettlement} s the record the hooks are composed for @param {boolean} alone no other power loses by the crisis
 */
function leverSentence(noun, house, holder, loser, s, alone) {
  const run = holder ? `, run by ${holder}` : '';
  // SW-6 CRISIS-SURFACES (W4 rows 266, 267; B3): the verb agrees with a plural noun, and the house reads as prose.
  const [turns, goes] = PLURAL_NOUNS.has(noun) ? ['turn', 'go'] : ['turns', 'goes'];
  const place = houseInProse(house, s);
  // W7 HOOKS (rows 263, 271): what the crisis turns on and who loses, in plain words; "the players can push
  // on" was machinery (the DM decides what the players push on).
  return loser
    ? `The ${noun} ${turns} on the ${place}${run}: if it gives way, ${loserClause(loser, alone)}.`
    : `The ${noun} ${turns} on the ${place}${run}. Whoever wins it over decides how the ${noun} ${goes}.`;
}

/**
 * The losing power's clause (SW-6, SW-10's referral 2026-11-09: "Religious Authorities loses most … its"): a plural
 * power (`governanceAccount.js :: pluralPowerName`, the head word) takes a plural verb and "their".
 * R1 CRISIS, class 6: "most" only of the one power that loses.
 * @param {import('./crisisCast.js').CastStake} loser @param {boolean} alone @returns {string}
 */
export function loserClause(loser, alone) {
  // TAIL-CRISIS-2 batch 3 (READ-ALL 20875: "Military/Guard loses most"): the power by its prose form (`powerSentenceName`)
  // row 1450: every power takes its article ("the Grain Holders lose most")
  const name = powerNameInSentence(loser.factionId);
  const plural = pluralPowerName(name);
  const reason = plural ? loser.reason.replace(/\bits\b/g, 'their') : loser.reason;
  return `${name} ${plural ? 'lose' : 'loses'} ${alone ? 'most' : 'by it'}, because ${reason}`;
}

/**
 * Speak one sentence as this place may: the tier noun rewritten, the crisis's own noun dropped
 * for "the crisis" where the record contradicts it, and nothing at all where it still does.
 * @param {(noun: string) => string} compose @param {string} noun
 * @param {import('../coherence/hookTruth.js').HookFacts} facts
 * @returns {string}
 */
function speakTrue(compose, noun, facts) {
  for (const n of noun === PLAIN_NOUN ? [noun] : [noun, PLAIN_NOUN]) {
    const text = speakHookTruthfully(compose(n), facts);
    if (text && hookTruthViolations(text, facts).length === 0) return text;
  }
  return '';
}

/**
 * The hooks one active crisis adds: one bound to its cast, one bound to its lever, each present
 * only where the cast holds what the sentence names and the record does not contradict it.
 * @param {unknown} settlement the record (its NPCs, food and defence facts)
 * @param {{ type?: unknown, cast?: CrisisCast | null }} entry the crisis entry and the cast to read
 * @param {import('../coherence/hookTruth.js').HookFacts} [facts] the place's facts, when the caller holds them
 * @returns {CrisisHook[]}
 */
export function crisisHooksOf(settlement, entry, facts = settlementHookFacts(settlement)) {
  const cast = entry?.cast;
  const kind = str(entry?.type);
  if (!cast || !kind) return [];
  const s = /** @type {HookSettlement} */ (settlement && typeof settlement === 'object' ? settlement : {});
  const noun = CRISIS_NOUN[kind] || PLAIN_NOUN;
  /** @type {CrisisHook[]} */
  const out = [];

  const holder = lineRoleHolderOf(kind, cast);
  // CENSUS-1d unit 2 (Appendix B row 94, kind T): the role's clause is resolved through
  // `resolveDeclared` (a declared clause is answered by this record's `factsOf`, read only when it
  // declares) and noted in the ledger; a clause is a template of the holder.
  const roleClause = holder && LINE_ROLE_CLAUSE[holder.role]
    ? lineText(resolveDeclared(LINE_ROLE_CLAUSE[holder.role], {
      facts: () => factsOf(settlement), poolId: `LINE_ROLE_CLAUSE.${holder.role}`, surface: 'crisis',
    }).line)
    : null;
  const clauseOf = roleClause && defenderWaits(holder, settlement) ? wouldLeadTheDefence : roleClause; // ROUND 2 (force, 4)
  if (holder && clauseOf && str(holder.reason) && !pluralHouseHolder(holder, s)) {
    const text = speakTrue((n) => inHolderNumber(castSentenceOf(n, clauseOf, holderWords(s, holder, kind, cast), holder), holder), noun, facts);
    if (text) out.push({ text, bound: 'cast', link: linkOf(holder) });
  }

  const { lever, loser, alone } = leverAndLoserOf(cast, s);
  // ROUND 2 (force, 4): beside an occupation nobody of the place holds its works or its watch against a siege, so nobody wins them over
  const theirs = kind === 'under_siege' && occupiersHold(settlement) && !/granar/i.test(str(lever?.institution));
  if (lever && !theirs) {
    const text = speakTrue((n) => leverSentence(n, lever.institution, str(lever.holderName), loser, s, alone), noun, facts);
    if (text) {
      out.push({ text, bound: 'lever', link: loser ? { kind: 'faction', id: loser.factionId, label: loser.factionId } : null });
    }
  }
  return out;
}

// ── The crisis hook's name slot (CRISIS-2's open note; docs/DESIGN_CRISIS_TAB.md) ──────────

/**
 * The `{holder}` slot of each catalog `crisisHook` that NAMES a role the cast holds. `phrase` is
 * the sentence's own words for the role, which the slot replaces; `fill` says how the name
 * stands in it. Only a PERSON holding the role fills the slot; a crisis with no such holder
 * keeps its sentence as written. The two sentences that name the governing FACTION (insurgency,
 * slave revolt) take no slot here: a faction name stored in prose needs a row in the faction
 * rename cascade (`src/domain/factionRename.js`), which is the chair's to rule with the cast's
 * own open rows, so they are a proposal in the lane's report. A test
 * holds every phrase to occur exactly once in its catalog sentence, so this is a slot in the
 * sentence, never a second one. ONE EXCEPTION, ruled (128-S8): the occupation's collaborator sentence cannot stand without a
 * name ("…include someone the players will recognise" was the party clause whole), so its slot carries that sentence after
 * the phrase: a holder prints it with the name; no holder, it is omitted and the hook ends on the sentence before.
 *
 * ⛔ A FILL THAT NAMES A ROLE READS THE ROSTER (R2-CODE-B-9; CENSUS-2 at the lane's tip, r2r-town-37:
 * "Maisa ibn Battuta, the healer who identified the outbreak first, has gone quiet." of the dean of
 * the parish churches). `holds` is the holder's OWN roster role the fill's words name: the slot fills
 * only a holder whose card's `role` it matches, and a holder of another role leaves the sentence's own
 * words. The slots that stand replace their phrase with the name and print no role, so none carries `holds`
 * (the plague's did; its slot is gone).
 * @type {Readonly<Record<string, ReadonlyArray<{ role: CrisisRole, phrase: string, fill: string, kinds: ReadonlyArray<'npc' | 'faction' | 'institution'>, holds?: RegExp, carries?: string }>>>}
 */
export const CRISIS_HOOK_SLOTS = Object.freeze({
  under_siege: Object.freeze([
    Object.freeze({ role: /** @type {CrisisRole} */ ('treater'), phrase: 'Someone in the leadership', fill: '{holder}', kinds: Object.freeze(/** @type {const} */ (['npc'])) }),
    Object.freeze({ role: /** @type {CrisisRole} */ ('defender'), phrase: 'Someone else', fill: '{holder}', kinds: Object.freeze(/** @type {const} */ (['npc'])) }),
  ]),
  famine: Object.freeze([
    Object.freeze({ role: /** @type {CrisisRole} */ ('lever'), phrase: 'A grain merchant', fill: '{holder}', kinds: Object.freeze(/** @type {const} */ (['npc'])) }),
  ]),
  occupied: Object.freeze([
    Object.freeze({ role: /** @type {CrisisRole} */ ('collaborator'), phrase: 'known faces.', fill: `known faces. ${OCCUPIED_COLLABORATOR_SENTENCE}`, carries: OCCUPIED_COLLABORATOR_SENTENCE, kinds: Object.freeze(/** @type {const} */ (['npc'])) }),
  ]),
  // R1 CRISIS, class 17 (2026-12-25): the outbreak has no slot. Its sentence tells of somebody nobody can reach ("has gone quiet … the
  // way to them lies through a quarantine"); filled, it named the healer who stands at their own counter two pages on.
});

/**
 * The entry's crisis hook with its slots filled from the cast by name. A slot with no fitting
 * holder leaves the sentence's own words; a sentence that does not carry the phrase (a custom
 * kind, a DM's own text) is returned as it is. A slot that `holds` a role fills only a holder
 * whose own card on `roster` carries it (no card read, no role known: the sentence as written).
 * @param {string} kind @param {unknown} text @param {CrisisCast | null | undefined} cast
 * @param {unknown} [roster] the record's `npcs`, where a slot's holder's own role is read
 * @returns {string}
 */
export function slotCrisisHook(kind, text, cast, roster = []) {
  let line = str(text);
  const slots = CRISIS_HOOK_SLOTS[/** @type {keyof typeof CRISIS_HOOK_SLOTS} */ (kind)];
  if (!line || !slots || !cast) return line;
  const roles = Array.isArray(cast.roles) ? cast.roles : [];
  const cards = /** @type {Array<{ id?: unknown, name?: unknown, role?: unknown }>} */ (Array.isArray(roster) ? roster : []);
  /** @param {CastRow} row @returns {string} the holder's own roster role, the same card holderWords reads */
  const rosterRoleOf = (row) => str(cards.find((n) => !!n && (str(n.id) || str(n.name)) === row.id)?.role);
  /** @type {Set<string>} one person fills one slot: two slots of one sentence name two people */
  const named = new Set();
  for (const slot of slots) {
    const row = roles.find((r) => r.role === slot.role && slot.kinds.includes(r.kind) && !!str(r.name)
      && (!slot.holds || slot.holds.test(titleWordKey(rosterRoleOf(r))))); // CULTURE-TRUE 127 (127-17): a rule reads 127's printed forms as their faces (the title door)
    // A STORED HOOK THAT ALREADY CARRIES THE SLOT'S SENTENCE (128-S10): a town saved before 128-S8 stores the line's text,
    // its collaborator sentence included ("…include someone the players will recognise."). It prints as the line printed
    // it: the holder's name before the stored words, as the line's slot put it; with no holder, as stored. The slot adds
    // no sentence of its own beside it, and nothing stored is rewritten. The words are the record's, never this file's.
    const lead = slot.carries ? slot.carries.split('{holder}')[0] : '';
    if (lead && line.includes(lead)) {
      if (row && !named.has(`${row.kind}:${row.id}`)) {
        named.add(`${row.kind}:${row.id}`);
        const at = line.indexOf(lead) + lead.length;
        line = `${line.slice(0, at)}${row.name}, ${line.slice(at)}`;
      }
      continue;
    }
    if (!row || named.has(`${row.kind}:${row.id}`) || !line.includes(slot.phrase)) continue;
    named.add(`${row.kind}:${row.id}`);
    const filled = slot.fill.split('{holder}').join(row.name);
    line = line.replace(slot.phrase, () => filled);
  }
  return line;
}

/**
 * THE CRISIS HOOK AS A READER SHOWS IT (the chair's ruling 4, 2026-11-04): the entry's stored
 * sentence is the TEMPLATE — the catalog's own words, never stored filled — and every surface that
 * prints it fills the `{holder}` slot here, from the cast the page shows (`effectiveCastOf`: the
 * DM's word where the DM spoke), so a cast edit renames the holder everywhere at once.
 * @param {unknown} settlement
 * @param {{ type?: unknown, crisisHook?: unknown, cast?: CrisisCast | null, _userEdits?: Record<string, { value?: unknown }> } | null | undefined} entry
 * @returns {string}
 */
export function crisisHookFor(settlement, entry) {
  if (!entry || typeof entry !== 'object') return '';
  const s = /** @type {HookSettlement} */ (settlement && typeof settlement === 'object' ? settlement : {});
  const { cast } = effectiveCastOf(/** @type {never} */ (s), /** @type {never} */ (entry));
  // SURVEY S-E-3-a: the stored hook re-answered on the FINAL record against the print-only set (`stressTypes.js ::
  // STRESS_TYPE_PRINT_SIBLINGS`): admitted, as stored; refused, its twin; with none admitted, as stored (the birth's rule)
  const hook = typeof entry.crisisHook === 'string'
    ? resolveSibling(entry.crisisHook, STRESS_TYPE_PRINT_SIBLINGS, { facts: () => factsOf(/** @type {never} */ (s)), poolId: 'stressTypes:STRESS_TYPE_PRINT_SIBLINGS', surface: 'crisis', drawKind: 'T' })
    : entry.crisisHook;
  return crisisLinePrinted(slotCrisisHook(str(entry.type), hook, cast, s.npcs)); // second pass, rows 1277, 1281, 1282
}
import { STRESS_TYPE_PRINT_SIBLINGS, OCCUPIED_COLLABORATOR_SENTENCE } from '../../data/stressTypes.js'; // SURVEY S-E-3-a: the print-only set; at the END, so no cited line moves

import { titleWordKey } from '../../data/holderTitleForms.js'; // CULTURE-TRUE 127 (127-17 (3))
import { crisisLinePrinted } from '../display/crisisLinePrinted.js';

/**
 * A stress entry's own note ("if nothing is done") as it prints: the stored text read again on the final record against its
 * declared set, so a siege at a port says what the sea still brings, a crisis added after the birth included. Admitted, or with
 * no twin admitted, as stored.
 * @param {unknown} settlement @param {{ viabilityNote?: unknown } | null | undefined} entry @returns {string}
 */
export function crisisNoteFor(settlement, entry) {
  const note = str(entry?.viabilityNote);
  return note && settlement && typeof settlement === 'object'
    ? foodStillGrown(settlement, String(resolveSibling(note, STRESS_TYPE_PRINT_SIBLINGS, { facts: () => factsOf(/** @type {never} */ (settlement)), poolId: 'stressTypes:STRESS_TYPE_PRINT_SIBLINGS', surface: 'crisis', drawKind: 'T' }) ?? note))
    : note;
}
/**
 * R1 CRISIS, class 16: a siege's note says that part of the usual food is still produced; where the food record grows none, it says so.
 * @param {unknown} settlement @param {string} note @returns {string}
 */
function foodStillGrown(settlement, note) {
  const grown = /** @type {{ economicState?: { foodSecurity?: { foodRecord?: { grownPct?: unknown } | null } | null } | null }} */ (settlement).economicState?.foodSecurity?.foodRecord?.grownPct;
  return grown === 0 ? note.replace('only part of the usual food is still produced here', 'no food is produced here') : note;
}
import { institutionBackers } from '../dossier/powerSupport.js'; // R1 CRISIS, class 6: whom a house stands behind
// ── ROUND 2 (force, 4; 2026-12-25) ── WHO LEADS A DEFENCE WHILE OCCUPIERS HOLD THE PLACE. A siege's cast names a person or a house that defends, and an
// occupation may be in force beside the siege. The works and the arms are the occupiers' then, so the part is told as one that its holder would have. The
// stored cast stays as it is. (Held by tests/domain/coherence/round2ForceChanged.test.js.)
import { activeCrisisTypes } from '../facts/crisisKind.js';
import { CRISIS_ROLE_LABEL, factionsOf, isOccupier } from './crisisCast.js';
import { firstRankMembershipOf, powerOrderOf } from '../people/membership.js';

/** Is an occupation in force? @param {unknown} record @returns {boolean} */
export const occupiersHold = (record) => !!record && typeof record === 'object' && activeCrisisTypes(record).includes('occupied');
/**
 * Does the defender wait for the occupiers' leave? The place's own people do, and its houses; one whose first power is the occupying one gives the orders.
 * @param {{ role?: unknown, kind?: unknown, id?: unknown } | null | undefined} row a row of the cast, or a part nobody holds @param {unknown} record @returns {boolean}
 */
export function defenderWaits(row, record) {
  if (row?.role !== 'defender' || !occupiersHold(record)) return false;
  const s = /** @type {Parameters<typeof factionsOf>[0]} */ (record);
  const card = row.kind === 'npc' ? (Array.isArray(s.npcs) ? s.npcs : []).find((n) => !!n && (str(n.id) || str(n.name)) === row.id) : null;
  const power = row.kind === 'faction' ? row.id : firstRankMembershipOf(card, powerOrderOf(s))?.power;
  return !factionsOf(s).some((f) => isOccupier(f) && (f.faction || f.name) === power);
}
/** The defender's part as a clause naming its holder. VETOABLE wording. @param {string} holder @returns {string} */
export const wouldLeadTheDefence = (holder) => `${holder} would lead the defence if the occupiers allowed it`;
/** The same as the reason a person stands on tonight's sheet. @param {string} it the crisis in a sentence @returns {string} */
export const wouldLeadIn = (it) => `Would lead the defence in ${it} if the occupiers allowed it.`;
/** A part's label on the crisis page. @param {{ role: string, kind?: unknown, id?: unknown }} row @param {unknown} record @returns {string} */
export const roleLabelHere = (row, record) => (defenderWaits(row, record) ? 'would defend' : /** @type {Record<string, string>} */ (CRISIS_ROLE_LABEL)[row.role] || row.role);
