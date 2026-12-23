/**
 * Step: resolveCrisisCast — the crisis record's derived cast (docs/DESIGN_CRISIS_TAB.md).
 *
 * Runs after the settlement is assembled: the NPCs, the one faction set and the legitimacy
 * pass all exist only once `assembleSettlement` has bundled them. Each active stress entry
 * on the record is replaced by a copy carrying `cast` (copy-on-write: see below), derived by
 * `src/domain/crisis/crisisCast.js :: deriveCrisisCast` over the whole town, worst crisis
 * first in the engine's severity order (`STRESS_SEVERITY_WEIGHT`, the order `generateStress`
 * already ranks by).
 *
 * ⛔ ONE DRAW AT MOST, AND ONLY FOR A TEMPORARY PERSON. The cast takes no draw; the occasional
 * roles are ranked over a hash of seed and crisis id. A temporary person is minted only when a
 * natural crisis's lever has neither a house nor an office-holder on the roster, at most one per
 * town, named by the NPC generator's own name helper on this step's own forked stream, so no
 * other step's stream moves. Under a held roster (`chooseOrPin(pins, 'npcs')`) nothing is
 * appended (EM-R2's producer gate, the same key assembleSettlement's appender honours); a
 * temporary person already on the held roster is reused by kind.
 *
 * ⛔ A WHOLE PERSON, AND A TRUE RECEIPT (R2-CODE-B-9; the chair's ruling of 2026-11-14 07:32). The
 * temporary person carries every field the record's contract asks of a born card: `memberships`
 * and `importance` (the record class register's `card-standing` group), by the roster's own rules
 * for a face of no power: `importance` 'minor' (people/castPowers.js, "a member ranked nowhere, or
 * a face of no power, is `minor`") and `structuralRank` from `structuralStandingOf` ('unaffiliated',
 * the field npcStructure.js writes on every card). The coherence receipt is written by
 * `assembleSettlement` BEFORE this step appends the person, so where a person is minted the
 * receipt is written again by its own writer over the final roster: its graph evidence counts the
 * person it now carries (V-EVIDENCE-ROSTER). No count is edited; a town that mints nobody keeps
 * the receipt assembleSettlement wrote, byte for byte. Draw-free.
 *
 * ⛔ ITS ROLE CLAIMS NO OFFICE (R2-CODE-B-12, the chair's ruling (c)): the person stands in where the record holds no
 * house and no office-holder for the lever, so its `role` is what it DOES in the crisis it was minted for, in lay words
 * (`STAND_IN_ROLE`, domain/crisis/crisisCast.js: "Tends the sick", never "Healer" beside "No healer is kept here").
 *
 * THE PEOPLE A CRISIS BRINGS (under the grid's law alone; `people/crisisPeople.js`): the first of a power the crisis raised is on the
 * roster already and is only named in its cast (`voice`). Where there is none, the crisis's people are made here, each on a stream of
 * its own: a member of a standing power where one is listed for them, a temporary person otherwise, no power of their own; no power's
 * figure moves here (the houses move theirs: `power/crisisFigures.js`, `power/crisisBonds.js`). A held roster makes nobody and names whoever stands.
 *
 * `crisisResolve` (src/domain/crisisLifecycle.js) removes a resolved crisis's temporary person.
 *
 * THE CRISIS HOOKS ARE NOT WRITTEN HERE (the HOOKS-UNDER-STRESS lane; the chair's ruling 4): the
 * plot hooks a crisis adds and the `{holder}` name in its `crisisHook` are both read off the cast
 * where they are shown (`src/domain/crisis/crisisHooks.js :: crisisHooksOf`, `crisisHookFor`), so
 * the entry keeps the catalog's sentence as its template and a DM's cast edit is never stale.
 */
import { chooseOrPin, registerStep } from '../pipeline.js';
import { STRESS_SEVERITY_WEIGHT } from '../stressGenerator.js';
import { drawName } from '../npcGenerator.js'; import { makeName, townNameLedger } from '../people/nameMaker.js';
import { deriveCrisisCast, castHash, STAND_IN_ROLE, STAND_IN_ROLE_FALLBACK } from '../../domain/crisis/crisisCast.js';
import { structuralStandingOf } from '../../domain/people/membership.js';
import { buildGenerationCoherenceReceipt } from '../generationCoherence.js';
import { ruledByTheGrid } from '../../domain/seat/seatLaw.js';
import { peopleOfTheCrises } from '../people/crisisPeople.js';

const UNPINNED = Symbol('unpinned');

/**
 * The stress container as a list of entries (the same objects the record holds; read only).
 * @param {unknown} stress
 * @returns {Array<Record<string, unknown>>}
 */
function entriesOf(stress) {
  if (Array.isArray(stress)) return stress.filter((e) => !!e && typeof e === 'object');
  return stress && typeof stress === 'object' ? [/** @type {Record<string, unknown>} */ (stress)] : [];
}

registerStep('resolveCrisisCast', {
  deps: ['assembleSettlement'],
  reads: ['generationContext', 'generationRepairs', 'settlement'],
  provides: ['crisisCast'],
  // writes `cast` onto each stress entry of the assembled record, and may append ONE temporary
  // person to its roster (and then re-writes the coherence receipt over that roster)
  mutates: ['settlement'],
  phase: 'assembly',
}, (ctx, rng) => {
  const settlement = /** @type {Record<string, unknown> | undefined} */ (ctx.settlement);
  if (!settlement) return { crisisCast: {} };
  const entries = entriesOf(settlement.stress);
  if (!entries.length) return { crisisCast: {} };
  const ranked = entries
    .map((e, at) => ({ e, at }))
    .sort((a, b) => ((/** @type {Record<string, number>} */ (STRESS_SEVERITY_WEIGHT))[String(b.e.type)] || 0)
      - ((/** @type {Record<string, number>} */ (STRESS_SEVERITY_WEIGHT))[String(a.e.type)] || 0) || (a.at - b.at))
    .map(({ e }) => e);
  const seed = String(ctx._seed ?? settlement._seed ?? '');
  const held = chooseOrPin(ctx.__pins || null, 'npcs', () => UNPINNED) !== UNPINNED;
  const npcs = Array.isArray(settlement.npcs) ? /** @type {Array<Record<string, unknown>>} */ (settlement.npcs) : [];
  const config = /** @type {Record<string, unknown>} */ (settlement.config || {});

  /** @type {Array<Record<string, unknown>>} */
  const minted = [];
  const casts = deriveCrisisCast(/** @type {never} */ (settlement), /** @type {never} */ (ranked), seed, {
    mintTemporary: held ? undefined : (kind, crisisId) => {
      const gender = castHash(seed, crisisId, 'temporary-gender') < 1 / 2 ? 'female' : 'male';
      const id = `npc_temp_${kind}`;
      // NAME FORMS BUILD 2 (unit 4): today's two draws, the name made by the culture's own rule and held to the town's (nameMaker.js)
      const tier = String(settlement.tier || 'town'); const drawn = drawName(String(config.culture || 'germanic'), gender, tier); const town = townNameLedger([...npcs, ...minted]);
      const name = makeName({ ...drawn, gender, tier, id, townName: typeof settlement.name === 'string' ? settlement.name : null, takenNames: town.takenNames, takenGivens: town.takenGivens, heldSeats: town.heldSeats, birth: seed }).name; // N-43, find 2: a seat keyed by the birth as well
      if (!name) return null;
      const memberships = /** @type {never[]} */ ([]);
      minted.push({
        id, name, gender, role: STAND_IN_ROLE[crisisId] || STAND_IN_ROLE_FALLBACK, category: 'civic',
        power: 1, influence: 'low', memberships,
        importance: 'minor', structuralRank: structuralStandingOf({ memberships }).standing,
        temporary: true, temporaryKind: kind, crisisIds: [crisisId],
      });
      return { id, name };
    },
  });

  /** @type {ReturnType<typeof peopleOfTheCrises>} */
  const brought = ruledByTheGrid(config) ? peopleOfTheCrises(settlement, ranked.map((e) => String(e.type)), [...npcs, ...minted], seed, held) : [];
  for (const { crisis, row } of brought) {
    const cast = casts.get(crisis);
    if (cast && row) cast.roles.push(row);
  }

  /** @type {Record<string, unknown>} */
  const crisisCast = {};
  for (const entry of entries) {
    const cast = casts.get(String(entry.type));
    if (cast) crisisCast[String(entry.type)] = cast;
  }
  // ⛔ COPY-ON-WRITE, NEVER IN PLACE. The record's stress entries are the SAME objects
  // `ctx.stress` holds (assembleSettlement places the array by reference) and, on a
  // regeneration, the authored `config.stressorEdits.added` entries themselves (frozen store
  // state). Writing `cast` onto them in place was an undeclared write of `ctx.stress` (the
  // strict data-flow contract) and a TypeError on a frozen entry (undo → regenerate). So the
  // record gets a NEW container of entry copies carrying `cast`; the inputs are left untouched.
  const withCast = (/** @type {unknown} */ e) => {
    if (!e || typeof e !== 'object') return e;
    const cast = casts.get(String((/** @type {Record<string, unknown>} */ (e)).type));
    return cast ? { .../** @type {Record<string, unknown>} */ (e), cast } : e;
  };
  const recast = (/** @type {unknown} */ container) => (Array.isArray(container)
    ? container.map(withCast)
    : withCast(container));
  // The stressors alias (normalizeSettlement) may be the same container or a separate one.
  const aliased = settlement.stressors === settlement.stress;
  const hasTwin = Object.prototype.hasOwnProperty.call(settlement, 'stressors');
  settlement.stress = recast(settlement.stress);
  if (hasTwin) settlement.stressors = aliased ? settlement.stress : recast(settlement.stressors);
  // A temporary person serves every crisis whose lever it holds.
  for (const person of minted) {
    const serves = Object.entries(crisisCast)
      .filter(([, c]) => (/** @type {{ roles: Array<{ id: string }> }} */ (c)).roles.some((r) => r.id === person.id))
      .map(([k]) => k);
    person.crisisIds = serves;
    npcs.push(person);
  }
  const made = brought.flatMap(({ card }) => (card ? [card] : []));
  npcs.push(...made);
  const ties = brought.flatMap((b) => b.ties || []);
  if (ties.length) settlement.relationships = [...(Array.isArray(settlement.relationships) ? settlement.relationships : []), ...ties];
  const added = minted.length + made.length;
  if (added && !Array.isArray(settlement.npcs)) settlement.npcs = npcs;
  // The receipt counts after the mint (see the header): its own writer, the same context.
  if (added) {
    settlement.generationCoherenceReceipt = buildGenerationCoherenceReceipt(settlement, {
      seed: ctx._seed,
      generationContext: ctx.generationContext,
      generationRepairs: ctx.generationRepairs,
    });
  }
  void rng;
  return { crisisCast };
});
