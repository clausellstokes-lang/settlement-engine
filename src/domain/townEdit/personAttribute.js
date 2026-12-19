/**
 * domain/townEdit/personAttribute.js: A PERSON'S ATTRIBUTES, ANOTHER OPTION (TOWN PEOPLE 4, unit P3), a kind of the one
 * door, with the lister the person's page reads.
 *
 * THE ATTRIBUTES THE SITE PRINTS, in the simulator's order (AMEND 1's MEASURE.md (M5)): `PERSON_ATTRIBUTES`. For each,
 * `personAttributeOptions(settlement, id, attribute)` lists the options that fit what is above it, drawing nothing,
 * from the pool the simulator draws from, filtered as it filters; and the kind `set-person-attribute` sets the
 * attribute to a chosen option or asks the simulator for another. NEVER the looks, the tell or the speech (X-48): no
 * function here lists, sets or returns them (`never_offered`).
 *
 * THE CHANGE: `{ kind: 'set-person-attribute', id, attribute, value?, ask? }`.
 *   - `value`: one of the options the lister gives; absent, the simulator is asked for another.
 *   - `ask`: the count of asks the page has made for this person and attribute (0 when absent): the draw is on a stream
 *     keyed by the town's seed, the person, the attribute and that count, so the same ask gives the same option.
 *
 * BUILT SO FAR: `hook` (the person's one plot hook). The other attributes of the order answer `not_built` until they
 * are built, each by its own step here.
 *
 * REFUSALS: `unknown_person`, `unknown_attribute`, `never_offered`, `not_built`, `not_an_option` (a value the lister
 * does not give), `no_option` (no other option fits; the maker is left with typed words), `no_seed`.
 */
import { createPRNG } from '../../kernel/prng.js';
import { familyOfInstitution } from '../../data/institutionalCatalog.js';
import { hookPoolFor } from '../../generators/people/poolMap.js';
import { spareHookLine } from '../../generators/people/representatives.js';
import { rareRowOf, rareRowsStandingFor } from '../../generators/people/rareSecrets.js';
import { resolveGenerationWorldLaw } from '../../generators/generationContext.js';

/** @typedef {Record<string, unknown>} Rec */
/** @typedef {import('./delta.js').DeltaLine} DeltaLine */
/** @typedef {import('./delta.js').LeftLine} LeftLine */

export const SET_PERSON_ATTRIBUTE = 'set-person-attribute';

/** The attributes the site prints, in the simulator's order (MEASURE.md (M5)). */
export const PERSON_ATTRIBUTES = Object.freeze(['name', 'title', 'temperament', 'secret', 'standing', 'presentation', 'hook', 'tie', 'goal']);
/** What is never offered (X-48): how a person looks, talks or fidgets. */
export const NEVER_OFFERED = Object.freeze(['looks', 'physical', 'age', 'build', 'feature', 'clothes', 'tell', 'speech']);

/** @param {unknown} v @returns {Rec} */
const rec = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? /** @type {Rec} */ (v) : {});
/** @param {unknown} v @returns {Rec[]} */
const list = (v) => (Array.isArray(v) ? v.map(rec) : []);
/** @param {unknown} v @returns {string} */
const text = (v) => (typeof v === 'string' ? v.trim() : '');

/**
 * THE HOOK'S OPTIONS: the lines of the person's hook pool (the pool their face draws from, `poolMap.js ::
 * hookPoolFor`, as the birth keys it) that the place admits (each row's declaration, read by the simulator's own walk,
 * `representatives.js :: spareHookLine`) and that no other person of the town holds, the person's own line left out.
 * @param {Rec} settlement @param {Rec} card @returns {string[]}
 */
function hookOptions(settlement, card) {
  const institutions = list(settlement.institutions);
  const config = rec(settlement.config);
  const inst = rec(card.institution);
  const house = inst.kind === 'house' ? institutions.find((i) => String(i.name || '') === String(inst.key || '')) || null : null;
  const family = house ? familyOfInstitution(house) : null;
  const { pool } = house ? hookPoolFor(text(inst.title) || text(card.role), family?.shelf ?? null) : hookPoolFor(null, null, { category: text(card.category) || 'other' });
  const own = Array.isArray(card.plotHooks) ? text(card.plotHooks[0]) : '';
  const held = new Set(list(settlement.npcs).filter((p) => p.id !== card.id).flatMap((p) => (Array.isArray(p.plotHooks) ? p.plotHooks : [])).map(text).filter(Boolean));
  if (own) held.add(own);
  const worldLaw = resolveGenerationWorldLaw(null, config);
  const stress = Array.isArray(config.stressTypes) ? config.stressTypes.map((/** @type {unknown} */ type) => ({ type })) : undefined;
  /** @type {string[]} */
  const out = [];
  // the walk is handed an accept that collects each admitted, unheld line and refuses it, so the walk reads every row
  spareHookLine([pool], held, '', { worldLaw, institutions, tier: String(settlement.tier || 'town'), stress }, (line) => { if (!out.includes(line)) out.push(line); return false; });
  return out;
}

/** The listers built so far, by attribute. @type {Record<string, (settlement: Rec, card: Rec) => string[]>} */
const LISTERS = { hook: hookOptions };

/**
 * The options for one attribute of one person, drawing nothing.
 * @param {Rec} settlement the town's record @param {unknown} id @param {unknown} attribute
 * @returns {{ ok: true, options: string[], current: string | null } | { ok: false, code: string }}
 */
export function personAttributeOptions(settlement, id, attribute) {
  const word = typeof attribute === 'string' ? attribute : '';
  if (NEVER_OFFERED.includes(word)) return { ok: false, code: 'never_offered' };
  if (!PERSON_ATTRIBUTES.includes(word)) return { ok: false, code: 'unknown_attribute' };
  const card = list(rec(settlement).npcs).find((p) => p.id != null && String(p.id) === String(id));
  if (!card) return { ok: false, code: 'unknown_person' };
  const lister = LISTERS[word];
  if (!lister) return { ok: false, code: 'not_built' };
  const current = word === 'hook' ? (Array.isArray(card.plotHooks) && text(card.plotHooks[0])) || null : null;
  return { ok: true, options: lister(rec(settlement), card), current };
}

/**
 * @param {Rec} settlement @param {Rec} change
 * @returns {{ ok: true, settlement: Rec, delta: DeltaLine[], left: LeftLine[] } | { ok: false, code: string }}
 */
function apply(settlement, change) {
  const listed = personAttributeOptions(settlement, change.id, change.attribute);
  if ('code' in listed) return { ok: false, code: listed.code };
  const seed = settlement._seed ?? settlement.id;
  if (seed == null || seed === '') return { ok: false, code: 'no_seed' };
  const attribute = String(change.attribute);
  const id = String(change.id);
  const options = 'options' in listed ? listed.options : [];
  let value;
  if (change.value !== undefined) {
    value = text(change.value);
    if (!options.includes(value)) return { ok: false, code: 'not_an_option' };
  } else {
    if (!options.length) return { ok: false, code: 'no_option' };
    const ask = Number.isInteger(change.ask) && Number(change.ask) >= 0 ? Number(change.ask) : 0;
    const stream = createPRNG(String(seed)).fork('town-edit').fork('attribute').fork(attribute).fork(id).fork(`ask-${ask}`);
    value = options[Math.floor(stream.random() * options.length)];
  }
  const people = list(settlement.npcs);
  const card = /** @type {Rec} */ (people.find((p) => String(p.id) === id));
  /** @type {DeltaLine[]} */
  const delta = [];
  /** @type {LeftLine[]} */
  const left = [];
  if (attribute === 'hook') {
    // what is below the hook: a very rare secret whose holder's words read the hook (rareSecrets.js, `notHookWords`),
    // asked again by the writer's own reading, draw-free; one that no longer stands is listed, not dealt again
    const rare = rareRowOf(card.secret);
    card.plotHooks = [value];
    delta.push({ op: 'change', thing: { kind: 'person', id }, field: 'plotHooks', cause: 'attribute_set' });
    if (rare) {
      const standing = rareRowsStandingFor(settlement, people, list(settlement.relationships), id, { seed: String(seed), worldLaw: resolveGenerationWorldLaw(null, rec(settlement.config)) });
      if (!standing[rare.family].some((r) => r.key === rare.row.key)) left.push({ thing: { kind: 'person', id }, cause: 'secret_unfit' });
    }
  }
  return { ok: true, settlement, delta, left };
}

export default { kind: SET_PERSON_ATTRIBUTE, apply };
