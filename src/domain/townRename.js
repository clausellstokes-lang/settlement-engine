/**
 * THE TOWN'S RENAME REACHES ITS STORED SENTENCES (point 124, unit K2; RENAME-BUILD's measure `M3-K2-stored.md`).
 *
 * A born town stores its own name in a few sentences written at birth: `arrivalScene`, `pressureSentence` and each crisis's
 * `summary` (`stress`, one entry or a list, and its `stressors` mirror); a town that has LIVED in a campaign also in its active
 * conditions' `causes[].reason` and its `populationHistory[].reason` (point 124c K2-12, TOWN_NAME_LIVED_KEYS). Measured on 1,800 births of every size, those are the
 * only stored homes of the name a page prints. The rename wrote `name` alone, so every page went on printing the old
 * name there. The rename now rewrites them, as `factionRename.js :: applyFactionRenameToSettlement` rewrites a power's
 * stored prose: by WHOLE-WORD substitution through the one helper `lib/wholeWord.js :: substituteWholeWord` (re-exported by `lib/narrativeMutations.js`)
 * (Unicode-aware, so "Ögedeidavan" and "Ásaker" match; a possessive "Linyuan's" is rewritten; "Fordham" is never "Ford").
 *
 * THE RULES (the hazards, each a test in tests/domain/townRename.test.js):
 *   - only the homes above, and case-sensitive: no other field is touched, and a lower-case common word never is;
 *   - an occurrence of the old name INSIDE another stored proper name of the record (a person, a house, a power, a quarter:
 *     "Ana Ford", "Ford Abbey") is masked and left as it is;
 *   - where the old name IS another stored name (a house called what the town is called), nothing but `name` is
 *     rewritten: the sentence cannot say which it means, and the rename does not guess.
 *   - a home the DM EDITED (`userEdits.js :: EDITABLE_FIELDS.settlement`, the ledger `_userEdits[home]`) is not rewritten:
 *     the field and the ledger's `value` are the DM's words, as typed; the ledger's `originalValue` (the engine's sentence)
 *     follows the rename through the ledger's own writer (`rekeyUserEditOriginal`), so a revert prints it under the new name
 *     (point 124's cure, the chair's ruling K2-3);
 *   - the AI narrative takes the same rewrite (`townNameRewrite`, read by `lib/narrativeMutations.js :: applyTownRenameToAiData`);
 *   - the campaign's stores take it too, over every member town's names (`renameTownInCampaign`, point 124c K2-12);
 *   - the town's event log takes it too, every rename record excepted (`renameTownInEventLog`, point 124c (A)).
 * A rename back restores the record byte for byte where the new name was in none of the homes before, SAVE TWO THINGS the
 * rename keeps for good (point 124c): a record that held no `id` now holds the one it derived before the first rename (K6: the
 * id is stored, never re-derived), and `config.customName` and `_config.customName` hold the CURRENT name (K2-11: the name is
 * regen-surviving), so after a rename back they hold the born name where they held none (or the DM's old custom name); and
 * the owner's mark `nameSetByOwner` holds the current name (point 124c (C)), where a born record holds none.
 * THE NAMED LIMIT (the chair's ruling K2-8, READER 124's finding 6): a town renamed to a word its own stored sentences
 * already hold, then renamed again or back, has that word rewritten too: the cascade cannot tell the town's new name from
 * the same word already standing in a home. Ana renamed Ford, where an arrival scene reads "Ana keeps the Ford gate",
 * reads "Ford keeps the Ford gate"; renamed back, "Ana keeps the Ana gate". Nothing is built for it (no new field);
 * its reach is measured in `docs/chair/2026-11-27/eleventh/rename/build/K2-PROOF.md` (the named limits).
 * Pure: the record handed in is never mutated.
 */
import { substituteWholeWord } from '../lib/wholeWord.js'; // K2-6: the leaf, never `narrativeMutations.js` (a lazy chunk)
import { bareNameOf, laterMentionWords, qualifiedPossessiveOf } from '../data/people/personMention.js'; // K12-S2: the printed forms, by the leaf that prints them
import { powerNameAfterArticle, powerNameWithArticle, powerPossessive, powerSentenceName } from '../data/people/powerSentenceName.js'; // K12-S2: a power's printed forms
import { isEdited, rekeyUserEditOriginal } from './userEdits.js';
import { deepClone } from './clone.js';
import { derivedSettlementIdOf } from './settlementId.js'; // K6: the id a record derives, one rule with the normalize

/** The stored sentence homes of a town's own name, each a top-level key whose value is a sentence. */
export const TOWN_NAME_SENTENCE_KEYS = Object.freeze(['arrivalScene', 'pressureSentence']);
/**
 * The LIVED homes of a town's name (point 124c, K2-12; READER 124's 33 leaves on a lived world): the world pulse writes a
 * sentence naming the town into each active condition's `causes[].reason` and each `populationHistory[].reason`.
 */
export const TOWN_NAME_LIVED_KEYS = Object.freeze(['activeConditions', 'populationHistory']);
/** The generation config homes whose `customName` names the town at a regeneration (K2-11). */
export const TOWN_NAME_CONFIG_KEYS = Object.freeze(['config', '_config']);
/** The crisis containers whose entries' `summary` is a stored sentence (one entry or a list; `stressors` mirrors `stress`). */
export const TOWN_NAME_CRISIS_KEYS = Object.freeze(['stress', 'stressors']);

/** @param {unknown} v @returns {string} */
const text = (v) => (typeof v === 'string' ? v.trim() : '');

/**
 * THE OWNER's MARK, `nameSetByOwner` (point 124c (C); the twelfth chair's rulings of 20:17 and 21:20 UTC on 2026-11-29): a top-level key of the
 * record holding the name the OWNER set by a rename. `renameTownInRecord` is its ONE writer, and every town rename passes
 * there (`settlementRenameHelpers.js :: renameSettlementImpl`, the saved row and the open record; the pending edit's unsaved
 * branch, `settlementPendingEdits.js`; the Library's detail copy, `components/settlements/helpers.js :: renameDetailSettlement`).
 * No tick and no birth writes it (a guard pins the writers: `tests/store/renameSurvivesRegeneration.test.js`). It is not on
 * the public top-level allowlist (`publicSafe.js :: PUBLIC_TOPLEVEL_KEYS`, its SQL twin), so no shared road carries it.
 *
 * THE NAME THE OWNER SET, while it is still the town's name (point 124c (C), the chair's condition (a) of 21:20): the mark
 * where it EQUALS the record's current `name`, else null. A name a tick or a birth wrote (a born town's draw; the lifecycle
 * resettle's "New X", `settlementLifecycleFirstClass.js`) carries no mark, and a mark that no longer names the town carries
 * nothing.
 * @param {unknown} settlement the town's record @returns {string | null}
 */
export function ownerSetNameOf(settlement) {
  if (!settlement || typeof settlement !== 'object') return null;
  const rec = /** @type {{ name?: unknown, nameSetByOwner?: unknown }} */ (settlement);
  const mark = text(rec.nameSetByOwner);
  return mark && mark === text(rec.name) ? mark : null;
}

/**
 * THE RECORD WITHOUT THE OWNER's MARK (point 124c (C); the twelfth chair's ruling of 22:26 UTC on 2026-11-29): a copy that
 * leaves out the mark, for the GALLERY IMPORT (`lib/importScrub.js :: scrubGalleryImportOwnerMark`), so an imported copy is
 * not "owner-renamed" by its importer. Pure, and REFERENCE-IDENTICAL where the record holds no mark.
 * @template T @param {T} settlement @returns {T}
 */
export function withoutOwnerMark(settlement) {
  if (!settlement || typeof settlement !== 'object' || !Object.hasOwn(settlement, 'nameSetByOwner')) return settlement;
  const out = /** @type {Record<string, unknown>} */ ({ ...settlement });
  delete out.nameSetByOwner;
  return /** @type {T} */ (out);
}

/**
 * THE ONE READER's NAME RULE (point 124c (C)/(D)): a stored generation config with the owner's name as its `customName`, where
 * the owner set it by a rename (`ownerSetNameOf`); otherwise the config as stored. Read by the DM layer's re-derivation at a
 * tick (`editSlice.js :: storedConfigFor`) and by the Library's "Apply Saved Configuration & Regenerate"
 * (`components/settlements/helpers.js :: applySavedConfigOf`). Pure.
 * @template {object} T
 * @param {T} config the stored config @param {unknown} settlement the town's record @returns {T}
 */
export function configWithOwnerName(config, settlement) {
  const owned = ownerSetNameOf(settlement);
  if (!owned || !config || typeof config !== 'object' || Array.isArray(config)) return config;
  return /** @type {{ customName?: unknown }} */ (config).customName === owned ? config : /** @type {T} */ ({ ...config, customName: owned });
}

/**
 * Every other proper name the record stores: its people, houses, powers and quarters (the keys a born record carries:
 * `scripts/check-observed-shape-readers.mjs`; the legacy top-level `factions` is not read, PEOPLE-5's FPZ).
 * @param {{ npcs?: unknown, institutions?: unknown, powerStructure?: { factions?: unknown } | null, spatialLayout?: { quarters?: unknown } | null }} s @returns {string[]}
 */
function otherNamesOf(s) {
  /** @type {string[]} */
  const out = [];
  /** @param {unknown} list @param {string[]} keys */
  const take = (list, keys) => {
    if (!Array.isArray(list)) return;
    for (const row of list) for (const k of keys) { const n = text(row?.[k]); if (n) out.push(n); }
  };
  take(s.npcs, ['name']);
  take(s.institutions, ['name']);
  take(s.powerStructure?.factions, ['name', 'faction']);
  take(s.spatialLayout?.quarters, ['name']);
  return out;
}

/**
 * A NAME-BEARING FIELD of a stored record (READER 124c's stopper; the twelfth chair's ruling of 20:10 UTC on 2026-11-29): a
 * key `name`, `faction` or `label`, or any key ending in `Name` (`npc1Name`, `npc2Name`, `holderName`, `eventName`,
 * `governingName`, `typeName`, `neighbourName`, ...). Measured on the lived world: the traditions and festivals
 * (`traditions[].name`), the houses, people, powers, quarters, services and chains (`label`), the history's events
 * (`legacyAnnotations[].eventName`), the relationships' kinds and ends. `title` is NOT one: it holds a role ("the alewife")
 * or a sentence, never a name.
 */
const NAME_BEARING_KEY = /^(?:name|faction|label)$|[a-z]Name$/;

/**
 * EVERY PROPER NAME A STORED RECORD HOLDS (the stopper's cure, in general form): a walker over the whole record that takes the
 * string under every name-bearing key. Each is a SHIELD of a rename: a stored name that holds the old name as a word is left
 * whole, so a rename never rewrites another town's festival, house or person ("The Great Greening Vigil" stays when a town
 * named Vigil is renamed). The caller leaves out the values equal to the old name (the town or person itself and the
 * references to it), which the rename sets by equality.
 * @param {unknown} record @returns {string[]}
 */
export function storedNamesOf(record) {
  /** @type {Set<string>} */
  const out = new Set();
  const seen = new WeakSet();
  /** @param {unknown} v @param {string} key */
  const walk = (v, key) => {
    if (typeof v === 'string') { if (key && NAME_BEARING_KEY.test(key)) { const t = v.trim(); if (t) out.add(t); } return; }
    if (!v || typeof v !== 'object' || seen.has(v)) return;
    seen.add(v);
    if (Array.isArray(v)) { for (const x of v) walk(x, key); return; }
    for (const [k, x] of Object.entries(v)) walk(x, k);
  };
  walk(record, '');
  return [...out];
}

/** The shields of one rename: the record's stored names less the old and the new name. @param {unknown} record @param {string} from @param {string} to */
const storedShieldsOf = (record, from, to) => storedNamesOf(record).filter((n) => n !== from && n !== to);

/** @param {string} str @returns {string} */
const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * THE SHIELD's PLACEHOLDER (the chair's ruling K2-9, READER 124's plants). A shielding name is masked before the whole-word
 * substitution runs and restored after it. The placeholder holds NO word character: its delimiter is U+E000 and its index is
 * written in the private-use digits U+E001 to U+E0FF (base 255), never in ASCII digits or letters, so no town's name (a
 * town may be named "1" or "a") can equal it or any part of it. FAIL CLOSED: a home that already holds a character of that
 * range is left as it is, and a rename whose old or new name holds one rewrites no home (`townNameRewrite` gives null).
 */
const MASK_RANGE = /[\uE000-\uE0FF]/u;
/** @param {number} i @returns {string} the index in private-use digits */
const maskDigits = (i) => { let n = i; let out = ''; do { out = String.fromCharCode(0xE001 + (n % 255)) + out; n = Math.floor(n / 255); } while (n > 0); return out; };
/** @param {string} digits @returns {number} */
const unmaskDigits = (digits) => [...digits].reduce((n, c) => n * 255 + (c.charCodeAt(0) - 0xE001), 0);

/** @typedef {{ from: string, to: string, shields: string[] }} RenameStep one form of the old name, what is written in its place, the stored names that shield it */

/**
 * One sentence, each step's old form rewritten wherever it is not inside another stored name, IN ONE PASS (K12-S1, the
 * thirteenth chair's ruling of 09:53 UTC on 2026-11-30, READER 124d's stopper): what a step writes is MASKED (the K2-9
 * placeholder) from every later step, so a later form never finds the old name inside a new name that holds it ("Minghao Ma"
 * -> "Old Minghao Ma" never writes "Old Old Minghao Ma"); a step's shields are restored after it, as the steps ran apart before.
 * @param {string} sentence @param {RenameStep[]} steps
 * @returns {string}
 */
function rewrite(sentence, steps) {
  if (MASK_RANGE.test(sentence)) return sentence; // FAIL CLOSED (K2-9 (b)): a home already holding the mask's range
  /** @type {string[]} */
  const held = [];
  const mask = (/** @type {string} */ m) => { held.push(m); return `\uE000${maskDigits(held.length - 1)}\uE000`; };
  const unmask = (/** @type {string} */ t, /** @type {(i: number) => boolean} */ keep) => t.replace(/\uE000([\uE001-\uE0FF]+)\uE000/gu, (/** @type {string} */ m, /** @type {string} */ d) => (keep(unmaskDigits(d)) ? m : held[unmaskDigits(d)]));
  let out = sentence;
  for (const { from, to, shields } of steps) {
    const start = held.length;
    for (const name of shields) out = out.replace(new RegExp(escapeRegex(name), 'gu'), mask);
    const end = held.length;
    out = unmask(substituteWholeWord(out, from, mask(to)), (i) => i < start || i >= end); // the step's shields back; what it wrote stays masked
  }
  return unmask(out, () => false);
}

/**
 * THE ONE RULE OF A TOWN's RENAME, for any text: whole word, the record's other stored names shielding, and NOTHING
 * rewritten where the old name IS another stored name (the do-nothing rule: `null`). The record's cascade below and the AI
 * narrative's (`narrativeMutations.js :: applyTownRenameToAiData`) both read it, so the two follow one rule.
 * @param {object} settlement the town's record (before or after the rename: its other names are the same)
 * @param {string} oldName @param {string} newName
 * @returns {((v: unknown) => unknown) | null} the rewrite of a text (a non-string is handed back), or null where nothing is rewritten
 */
export function townNameRewrite(settlement, oldName, newName) {
  if (!settlement || typeof settlement !== 'object') return null;
  const others = otherNamesOf(/** @type {Parameters<typeof otherNamesOf>[0]} */ (settlement));
  const { people, powers } = printedFormsOf(/** @type {Parameters<typeof printedFormsOf>[0]} */ (settlement)); // T2: every printed form shields (a power's "the Xiaxian Company")
  const step = stepOver([...others, ...storedShieldsOf(settlement, text(oldName), text(newName))], oldName, newName, false, [...people, ...powers]);
  return step ? ruleOf([step]) : null;
}

/**
 * THE SAME RULE FOR A PERSON's RENAME (point 124c, K2-10: the person's rename reaches the AI copy, with the town's shields). The
 * other stored names are the record's people, houses, powers and quarters, AND the town's own name, less the renamed person
 * itself (its entry, under its new name where the record handed in is renamed already, else under its old one). Where the old
 * name IS another stored name (two people of one name, a house of the same name, the town), nothing is rewritten (null).
 * @param {object} settlement the town's record (before or after the person's rename)
 * @param {string} oldName @param {string} newName
 * @returns {((v: unknown) => unknown) | null}
 */
export function personNameRewrite(settlement, oldName, newName) {
  if (!settlement || typeof settlement !== 'object') return null;
  const steps = personStepsOf(settlement, text(oldName), text(newName));
  return steps ? ruleOf(steps) : null;
}

/**
 * The person's sentence rule as steps, run in one pass (K12-S1): THE SECOND FORM first (K12, point 124d): the generator writes
 * the possessive of a born name that holds its role in brackets STRIPPED ("Masao Deng the brewer's", never "Masao Deng (the
 * brewer)'s"), so that form is rewritten to the new name's own possessive (stripped again where the new name holds a bracket),
 * and a rename back restores it byte for byte; then the full name. NULL (nothing moves) where the full name's rule is null (the
 * do-nothing rule); where the NEW name is a name another entity holds, in any printed form (K12-S4, row 8: the card's name
 * moves, as on the line, and the rename back is byte for byte); and, in a text that does not say by id whom it means (`keyed`
 * false), where the OLD name is another entity's printed form (K12-S2 (2): "Masao Deng" is also "Masao Deng (the brewer)"'s
 * bare base). Every printed form of every other entity shields (K12-S2 (1)).
 * @param {object} settlement @param {string} from @param {string} to @param {boolean} [keyed] a goal keyed by id to the person
 * @returns {RenameStep[] | null}
 */
function personStepsOf(settlement, from, to, keyed = false) {
  const { names, forms, held } = personShieldsOf(settlement, from, to);
  if (held.includes(to) || (!keyed && forms.includes(from))) return null;
  const full = stepOver(names, from, to, false, forms);
  if (!full) return null;
  const possessive = qualifiedPossessiveOf(from) || qualifiedPossessiveOf(to) ? stepOver(names, possessiveOf(from), possessiveOf(to), false, forms) : null;
  return possessive ? [possessive, full] : [full];
}

/** @param {string} name @returns {string} the possessive a sentence prints for `name` (the leaf's stripped form where it holds a bracket) */
const possessiveOf = (name) => qualifiedPossessiveOf(name) || `${name}'s`;

/**
 * The other stored names of a person's rename (its shields), less the renamed person itself (its entry, under its old name
 * where the record handed in holds it, else under its new one: the AI copy reads a record renamed already). `names`: the
 * record's people, houses, powers and quarters, every stored name, and the town's own name (the do-nothing set). `forms` (K12-S2):
 * every OTHER form the generator prints those entities in, each from the function that prints it: another person's stripped
 * possessive, bare base and later-mention words (`data/people/personMention.js`), a power's sentence name, article forms and
 * possessive (`data/people/powerSentenceName.js`). A house's prose forms are the twelve catalogue labels (`houseSentenceName.js`),
 * none of which holds a person's name, so its stored name is its one form here. `held`: the names another entity holds, in any
 * form (K12-S4).
 * @param {object} settlement @param {string} from @param {string} to
 * @returns {{ names: string[], forms: string[], held: string[] }}
 */
function personShieldsOf(settlement, from, to) {
  const rec = /** @type {Parameters<typeof otherNamesOf>[0] & { name?: unknown }} */ (settlement);
  const people = Array.isArray(rec.npcs) ? rec.npcs.map((n) => text(n?.name)) : [];
  const self = people.includes(from) ? people.indexOf(from) : people.indexOf(to);
  const others = otherNamesOf({ ...rec, npcs: Array.isArray(rec.npcs) ? rec.npcs.filter((_n, i) => i !== self) : rec.npcs });
  const town = text(rec.name);
  const named = [...others, ...storedShieldsOf(rec, from, to)]; // the stopper: every stored name shields
  const { people: personForms, powers: powerForms } = printedFormsOf(rec, self);
  const printed = [...new Set([...personForms, ...powerForms])].filter((n) => n && !others.includes(n) && n !== town);
  // K12-S5 (the thirteenth chair's ruling of 12:42 UTC): HELD for the do-nothing rule is another entity's FULL stored name (a
  // person's, with its bracket if it has one; a house's; a power's, its article forms included; the town's). A namesake's bare base,
  // stripped possessive or later word is NOT held: a DM who drops a bracket ("Masao Deng (the warehouse factor)" to "Masao Deng",
  // beside "Masao Deng (the brewer)") runs the cascade, and the dropped person's sentences follow.
  return { names: town ? [...named, town] : named, forms: printed, held: [...others, ...(town ? [town] : []), ...powerForms] };
}

/**
 * EVERY OTHER FORM THE GENERATOR PRINTS THE RECORD's ENTITIES IN (K12-S2; T2), each from the function that prints it: a person's
 * stripped possessive, bare base and later-mention words (`data/people/personMention.js`), a power's sentence name, article
 * forms and possessive (`data/people/powerSentenceName.js`, from its generated label, `faction`; a legacy `name` shields by its
 * stored letters). A house's prose forms are the twelve catalogue labels (`houseSentenceName.js`), none of which holds a
 * person's or a town's name, so its stored name is its one form. Shields of a person's rename and of the town's.
 * @param {{ npcs?: unknown, powerStructure?: { factions?: unknown } | null }} rec @param {number} [skip] a person left out (the renamed one)
 * @returns {{ people: string[], powers: string[] }}
 */
function printedFormsOf(rec, skip = -1) {
  /** @type {string[]} */ const people = [];
  /** @type {string[]} */ const powers = [];
  (Array.isArray(rec.npcs) ? rec.npcs : []).forEach((p, i) => { const n = text(p?.name); if (i !== skip && n) people.push(qualifiedPossessiveOf(n) || '', bareNameOf(n), ...laterMentionWords(n)); });
  for (const f of Array.isArray(rec.powerStructure?.factions) ? rec.powerStructure.factions : []) {
    const n = text(f?.faction);
    if (n) powers.push(powerSentenceName(n), powerNameWithArticle(n), powerNameWithArticle(n, true), powerNameAfterArticle(n), powerPossessive(n));
  }
  return { people: people.filter(Boolean), powers: powers.filter(Boolean) };
}

/**
 * THE RULE OF A GOAL KEYED TO THE RENAMED PERSON (K12, point 124d; the twelfth chair's ruling of 03:09 UTC on 2026-11-30: BUILD;
 * K12-S1, one pass). The generator names a bracketed person in a goal by the BARE BASE ("Clear the debt to Pradeep Kapur ..."), a
 * base a second person shares ("Pradeep Kapur (the boat-headman)"), so the text alone cannot say who is meant. The CALLER says
 * it: this rule is applied ONLY to a goal whose keyed intent targets the renamed person by its durable id (`factionRename.js ::
 * applyNpcRenameToSettlement`). It is the sentence rule with ONE MORE STEP, run first in the same pass: the old name's bare base,
 * whole word, to the new name's own bare base (`personMention.js :: bareNameOf`, the goal's own spelling), with the sentence
 * rule's shields and do-nothing (null where that rule is null, or where a stored name IS the bare base), the renamed person's own
 * bracketed forms shielding. Where the two bare bases are equal ("Minghao Ma" -> "Minghao Ma (the elder)"), the step writes the
 * base as it stands and claims it, so no later step rewrites it. The goal SAYS whom it means, so the old name's being another
 * entity's printed form does not stop it (K12-S2 (2)). A rename back restores the bare base byte for byte. Every other home of a
 * bare base is a NAMED LIMIT: the text cannot say which person it means, and the rename does not guess.
 * @param {object} settlement the town's record (before or after the person's rename)
 * @param {string} oldName @param {string} newName
 * @returns {((v: unknown) => unknown) | null}
 */
export function personBareNameRewrite(settlement, oldName, newName) {
  if (!settlement || typeof settlement !== 'object') return null;
  const from = text(oldName); const to = text(newName);
  const steps = personStepsOf(settlement, from, to, true);
  if (!steps) return null; // the sentence rule's do-nothing, unchanged
  const { names, forms } = personShieldsOf(settlement, from, to);
  const own = qualifiedPossessiveOf(from) ? [from, possessiveOf(from)] : []; // the renamed person's bracketed forms: the sentence rule's
  const bare = stepOver([...names, ...own], bareNameOf(from), bareNameOf(to), true, forms);
  return bare ? ruleOf([bare, ...steps]) : null;
}

/**
 * The one rule over a list of other stored names: whole word, each name that holds the old one shielding, and nothing where
 * the old name IS one of them.
 * @param {string[]} others @param {string} oldName @param {string} newName
 * @returns {((v: unknown) => unknown) | null}
 */
function ruleOver(others, oldName, newName) {
  const step = stepOver(others, oldName, newName);
  return step ? ruleOf([step]) : null;
}

/**
 * One step of the rule (K12-S1): null where nothing is rewritten. `claim`: a step whose two forms are equal still claims its
 * form (it is written as it stands, and no later step of the pass rewrites it). `printed` (K12-S2): other entities' printed
 * forms, which shield (each that holds the old name) and never make the step do nothing.
 * @param {string[]} others @param {string} oldName @param {string} newName @param {boolean} [claim] @param {string[]} [printed]
 * @returns {RenameStep | null}
 */
function stepOver(others, oldName, newName, claim = false, printed = []) {
  const from = text(oldName);
  const to = text(newName);
  if (!from || !to || (from === to && !claim)) return null;
  if (MASK_RANGE.test(from) || MASK_RANGE.test(to)) return null; // FAIL CLOSED (K2-9 (b)): a name holding the mask's range
  if (others.includes(from)) return null;
  return { from, to, shields: [...others, ...printed].filter((n) => n !== from && substituteWholeWord(n, from, '\uE001') !== n) };
}

/** @param {RenameStep[]} steps @returns {(v: unknown) => unknown} */
const ruleOf = (steps) => (v) => (typeof v === 'string' ? rewrite(v, steps) : v);

/**
 * THE CAMPAIGN's STORES THAT NAME ITS TOWNS (point 124c, K2-12: measured on observed-shape-corpus.mjs producer 2's campaign,
 * `docs/chair/2026-11-28/twelfth/rename-tail/K2-12-MEASURE.md`): the news, the pulse history and the proposals and the
 * relationships (`worldState`), the regional graph's event log and channels, and the chronicles. The campaign's own `name`
 * is the DM's words and is never touched.
 */
export const CAMPAIGN_TOWN_NAME_STORES = Object.freeze(['wizardNews', 'worldState', 'regionalGraph', 'chronicles']);
/** A NAME FIELD of a town (set by equality, never by the sentence rule): `settlementName`, `sourceSettlementName`, `townName`, … */
const TOWN_NAME_FIELD = /^(?:settlementName|townName)$|[a-z](?:SettlementName|TownName)$/;

/**
 * Every other stored proper name of a campaign's member towns, for the shields of one town's rename: each member town's name
 * and its people, houses, powers and quarters (the renamed town's own other names among them), less the renamed town's name.
 * @param {ReadonlyArray<object | null | undefined>} memberRecords the member saves' records
 * @param {string} oldName the renamed town's name before the rename
 * @returns {string[]}
 */
export function campaignOtherNames(memberRecords, oldName) {
  const from = text(oldName);
  /** @type {string[]} */
  const out = [];
  let selfSkipped = false;
  for (const r of memberRecords || []) {
    if (!r || typeof r !== 'object') continue;
    const rec = /** @type {Parameters<typeof otherNamesOf>[0] & { name?: unknown }} */ (r);
    const own = text(rec.name);
    if (own && (own !== from || selfSkipped)) out.push(own); else if (own === from) selfSkipped = true;
    out.push(...otherNamesOf(rec));
    out.push(...storedNamesOf(rec).filter((n) => n !== from)); // READER 124c's stopper: every member's every stored name shields
  }
  return out;
}

/**
 * A STORE's EVERY STRING UNDER THE TOWN's NEW NAME (K2-12; point 124c (A)): each string by the rule `said`, each town NAME FIELD
 * (`TOWN_NAME_FIELD`, and the news's `settlementNames`, a list or a map by id) set by equality. Pure: a new value is built.
 * @param {unknown} v @param {string} key the key `v` stands under @param {(v: unknown) => unknown} said @param {string} from @param {string} to
 * @returns {unknown}
 */
function sayEverywhere(v, key, said, from, to) {
  if (typeof v === 'string') return TOWN_NAME_FIELD.test(key) ? (v === from ? to : v) : said(v);
  if (Array.isArray(v)) return key === 'settlementNames' ? v.map((x) => (x === from ? to : x)) : v.map((x) => sayEverywhere(x, '', said, from, to));
  if (v && typeof v === 'object') {
    /** @type {Record<string, unknown>} */ const o = {};
    for (const [k, x] of Object.entries(v)) o[k] = key === 'settlementNames' ? (x === from ? to : x) : sayEverywhere(x, k, said, from, to);
    return o;
  }
  return v;
}

/**
 * THE TOWN's EVENT LOG UNDER ITS NEW NAME (point 124c (A); READER 124c's finding, the twelfth chair's ruling of 20:17 UTC on
 * 2026-11-29): a save's `campaignState.eventLog` (and the open save's live copy) is a stored home of the town's name. A DM's
 * canon event says it ("Merchant Guilds took power in Koltun by coup.", CHANGE_RULING_POWER's line) and the Chronicle, the
 * shared chronicle, the PDF and Foundry print it. Every entry takes the record's own rule (`townNameRewrite`, handed in as
 * `said`) over every string it holds, as the campaign's stores do (`sayEverywhere`), EXCEPT EVERY RENAME RECORD, old or new
 * (the chair's ruling of 21:33 UTC, superseding 21:28): a `RENAME_SETTLEMENT` row ("X is now known as Y.", written by
 * `settlementRenameHelpers.js :: renameSettlementImpl` on a canon save, and appended after this runs) keeps the words it was
 * written with, recognised by its kind and never by its wording. So Hartstadt -> Morrowfen -> Hartstadt leaves "Hartstadt is
 * now known as Morrowfen." and "Morrowfen is now known as Hartstadt.", never "Hartstadt is now known as Hartstadt.". Pure: the
 * log handed in is never mutated; it is handed back where nothing changes, and an entry that does not change is the same
 * entry.
 * @template T
 * @param {T[]} eventLog @param {((v: unknown) => unknown) | null} said `townNameRewrite(...)` @param {string} oldName @param {string} newName
 * @returns {T[]}
 */
export function renameTownInEventLog(eventLog, said, oldName, newName) {
  if (!said || !Array.isArray(eventLog)) return eventLog;
  const from = text(oldName); const to = text(newName);
  let changed = false;
  const out = eventLog.map((e) => {
    if (!e || typeof e !== 'object' || /** @type {{ type?: unknown }} */ (e).type === 'RENAME_SETTLEMENT') return e; // every rename record keeps its words
    const next = sayEverywhere(e, '', said, from, to);
    if (JSON.stringify(next) === JSON.stringify(e)) return e;
    changed = true;
    return /** @type {T} */ (next);
  });
  return changed ? out : eventLog;
}

/**
 * THE CAMPAIGN UNDER A TOWN's NEW NAME (K2-12): every string of its stores by the record's own rule (`ruleOver` over the
 * campaign's other stored names: whole word, each name holding the old one shielding, fail closed), and each town NAME FIELD
 * (`TOWN_NAME_FIELD`, and the news's `settlementNames`, a list or a map by id) set by equality. Where the old name IS another
 * stored name of the campaign (two towns of one name; a person named as the town), NOTHING in the campaign is rewritten.
 * Pure: the campaign handed in is never mutated; it is handed back where nothing changes.
 * @template {object} T
 * @param {T} campaign @param {string} oldName @param {string} newName @param {string[]} others `campaignOtherNames(...)`
 * @returns {T}
 */
export function renameTownInCampaign(campaign, oldName, newName, others) {
  if (!campaign || typeof campaign !== 'object') return campaign;
  const from = text(oldName); const to = text(newName);
  const said = ruleOver(others, from, to);
  if (!said) return campaign;
  const c = /** @type {Record<string, unknown>} */ (campaign);
  let out = /** @type {Record<string, unknown> | null} */ (null);
  for (const k of CAMPAIGN_TOWN_NAME_STORES) {
    if (!(k in c)) continue;
    const next = sayEverywhere(c[k], k, said, from, to);
    if (JSON.stringify(next) === JSON.stringify(c[k])) continue;
    out = out || { ...c };
    out[k] = next;
  }
  return /** @type {T} */ (out || campaign);
}

/**
 * The record under its new name, the stored sentences that held the old one rewritten.
 * @template {object} T
 * @param {T} settlement the town's record
 * @param {string} oldName its name before the rename
 * @param {string} newName its name after it
 * @returns {T} a new record (the one handed in where nothing changes)
 */
export function renameTownInRecord(settlement, oldName, newName) {
  if (!settlement || typeof settlement !== 'object') return settlement;
  const from = text(oldName);
  const to = text(newName);
  let out = /** @type {Record<string, unknown>} */ ({ ...settlement });
  // K6 (point 124c): A RECORD WITH NO STORED ID TAKES THE ID IT DERIVES BEFORE ITS NAME CHANGES. The normalize gives an id-less,
  // seed-less record the hash of its NAME (`settlementId.js :: contentId`); renamed before that id was stored, every later
  // normalize minted another, and every page keyed on it re-dealt. The four writers of a town's rename all pass here.
  const heldId = /** @type {{ id?: unknown }} */ (settlement).id;
  if (to && to !== from && !(typeof heldId === 'string' && heldId !== '')) out.id = derivedSettlementIdOf(/** @type {Record<string, unknown>} */ (settlement));
  if (to || !('name' in out)) out.name = to || out.name;
  // K2-11 (point 124c): THE NEW NAME IS REGEN-SURVIVING, ALWAYS (the lifecycle re-founding's own rule,
  // `worldPulse/settlementLifecycleFirstClass.js`). The generator names a town from `customName` first (`assembleSettlement.js`)
  // and draws the generated name either way, so a regeneration from the stored config (the DM layer's re-derivation at a tick;
  // the Library's apply-and-regenerate) named a renamed town by its BORN or its old custom name. Both config homes now hold the
  // new name, whether or not the DM named the town at creation. The save row's own `config` column is left as its creator wrote it
  // (K2-11 amended): its one reader, `editSlice.js :: storedConfigFor`, carries the OWNER's name over it (`configWithOwnerName`).
  if (to && to !== from) {
    out = { ...out, nameSetByOwner: to }; // (C): THE OWNER's MARK, its one writer (an object-literal key: gate 0 reads it)
    for (const k of TOWN_NAME_CONFIG_KEYS) {
      const c = out[k];
      if (c && typeof c === 'object' && !Array.isArray(c)) out[k] = { .../** @type {Record<string, unknown>} */ (c), customName: to };
    }
  }
  const said = townNameRewrite(settlement, from, to);
  if (!said) return /** @type {T} */ (out);
  let copied = false;
  for (const k of TOWN_NAME_SENTENCE_KEYS) {
    if (isEdited(out, k)) {
      // EDITED (K2-3 (A)): the DM's words stay; the engine's original follows through the ledger's own writer, on a copy of
      // the record (the one handed in is never mutated; an edited home is rare, so the copy is taken only then)
      if (!copied) { out = deepClone(out); copied = true; } // the sanctioned seam (K2-4): the store hands in an immer draft, which structuredClone refuses, so `deepClone` takes its JSON path there
      rekeyUserEditOriginal(out, k, said);
      continue;
    }
    if (typeof out[k] === 'string') out[k] = said(out[k]);
  }
  /** @param {{ summary?: unknown } | null | undefined} e @returns {unknown} a crisis entry, its `summary` said under the new name */
  const entry = (e) => (e && typeof e === 'object' && typeof e.summary === 'string' ? { ...e, summary: said(e.summary) } : e);
  /** @param {unknown} v a crisis container: one entry or a list (TOWN_NAME_CRISIS_KEYS) */
  const crisis = (v) => (Array.isArray(v) ? v.map(entry) : v && typeof v === 'object' ? entry(v) : v);
  if ('stress' in out) out.stress = crisis(out.stress);
  if ('stressors' in out) out.stressors = crisis(out.stressors);
  // K2-12: the lived homes (TOWN_NAME_LIVED_KEYS)
  /** @param {unknown} e @returns {unknown} an entry whose `reason` is said under the new name */
  const reasoned = (e) => (e && typeof e === 'object' && typeof /** @type {{ reason?: unknown }} */ (e).reason === 'string' ? { ...e, reason: said(/** @type {{ reason: string }} */ (e).reason) } : e);
  if (Array.isArray(out.activeConditions)) {
    out.activeConditions = out.activeConditions.map((c) => (c && typeof c === 'object' && Array.isArray(/** @type {{ causes?: unknown }} */ (c).causes)
      ? { ...c, causes: /** @type {{ causes: unknown[] }} */ (c).causes.map(reasoned) } : c));
  }
  if (Array.isArray(out.populationHistory)) out.populationHistory = out.populationHistory.map(reasoned);
  return /** @type {T} */ (out);
}
