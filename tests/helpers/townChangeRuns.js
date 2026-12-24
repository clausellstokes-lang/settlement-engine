/**
 * tests/helpers/townChangeRuns.js: the settlements and the changes on which the server's answer to a change of a settlement is held
 * against the browser's own door (tests/build/engineTownChange*.test.js, tests/lib/engineRemoteTownChange.test.js).
 */
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig } from '../../src/domain/density/densityCreateBoundary.js';
import { getFullCatalogWithTierMeta } from '../../src/data/institutionLookups.js';
import { applyTownChange } from '../../src/domain/townEdit/door.js';
import { WORKING_KINDS } from '../../src/domain/townEdit/crimeRule.js';
import { institutionChoices } from '../../src/domain/townEdit/institutionChoices.js';
import { institutionAbsorbs } from '../../src/domain/townEdit/institutionAbsorbs.js';
import { crisisChoices } from '../../src/domain/townEdit/crisisChoices.js';
import { goodChoices } from '../../src/domain/townEdit/goodFit.js';
import { importChoices } from '../../src/domain/townEdit/houseGoods.js';
import { PLACE_TERRAINS, resourceStateOf } from '../../src/domain/townEdit/placeFit.js';
import { RESOURCE_DATA } from '../../src/data/goods/identity.js';
import { rulerChoicesOf } from '../../src/domain/townEdit/rulerChoose.js';
import { governmentChoicesOf } from '../../src/domain/townEdit/governmentChoose.js';
import { CARD_KINDS, VEIL_OVERRIDE_KEY } from '../../src/domain/display/galleryVeil.js';
import { galleryMemberKey } from '../../src/domain/display/galleryMemberKey.js';

/** @typedef {Record<string, any>} Rec */
/** @param {any} v @returns {any} */
export const wire = (v) => JSON.parse(JSON.stringify(v));

/** Everything the catalogue does not already require, forced on: the config of the record lane's `deploy-check-force-all.json`. @returns {Rec} */
export function forceAll() {
  const toggles = Object.entries(getFullCatalogWithTierMeta()).flatMap(([group, rows]) => Object.entries(rows)
    .filter(([, def]) => !(/** @type {any} */ (def).required))
    .map(([name]) => [`metropolis::${group}::${name}`, { allow: true, require: true, forceExclude: false }]));
  return { settType: 'metropolis', _institutionToggles: Object.fromEntries(toggles) };
}

/** A settlement as the library holds it: born by the birth's own road, then through JSON. @param {Rec} config @param {string} seed @returns {Rec} */
export const bornAs = (config, seed) => wire(generateSettlementPipeline(birthConfig(config), null, { seed, customContent: {} }));

const labels = (/** @type {any} */ list) => (list ?? []).map((/** @type {any} */ x) => (typeof x === 'string' ? x : x.label));

/** One change of each of the kinds that work the settlement over. @param {Rec} settlement @returns {Array<{ kind: string } & Rec>} */
export function changesOf(settlement) {
  const rows = institutionChoices(settlement).groups.flatMap((/** @type {any} */ g) => g.rows);
  const oversized = rows.find((/** @type {any} */ r) => r.fit.reasons.some((/** @type {any} */ x) => x.code === 'size-above')) ?? rows[0];
  const held = settlement.institutions.find((/** @type {any} */ i) => !i.required) ?? settlement.institutions[0];
  const { primaryExports, primaryImports } = settlement.economicState;
  if (!labels(primaryExports).length || !labels(primaryImports).length) throw new Error('a settlement with no export or no import: choose another seed');
  const [ruler, government] = [rulerChoicesOf(settlement), governmentChoicesOf(settlement)].map((rows) => rows.find((/** @type {any} */ c) => !c.on)?.id);
  if (!ruler || !government) throw new Error('a settlement with one ruler or one government to choose: choose another seed');
  const changes = [
    { kind: 'add-institution', name: oversized.name },
    { kind: 'remove-institution', name: held.name },
    { kind: 'add-crisis', type: crisisChoices(settlement).rows[0].type },
    { kind: 'add-export', label: goodChoices(settlement).groups.flatMap((/** @type {any} */ g) => g.rows)[0].label },
    { kind: 'remove-export', label: labels(primaryExports)[0] },
    { kind: 'add-import', label: importChoices().find((l) => !labels(primaryImports).includes(l)) },
    { kind: 'remove-import', label: labels(primaryImports)[0] },
    { kind: 'change-place', size: settlement.tier === 'city' ? 'town' : 'city', population: 2207, terrain: PLACE_TERRAINS.find((t) => t !== settlement.config.terrainType) },
    { kind: 'change-resource', key: Object.keys(RESOURCE_DATA).find((key) => resourceStateOf(settlement.config, key) === 'none'), state: 'abundant' },
    { kind: 'choose-ruler', power: ruler },
    { kind: 'choose-government', name: government },
  ];
  return changes;
}

/** The settlement once a crisis was added, and the change that ends it. @param {Rec} settlement @returns {[Rec, Rec]} */
export function withACrisis(settlement) {
  const { type } = crisisChoices(settlement).rows[0];
  const laid = /** @type {any} */ (applyTownChange({ settlement }, { kind: 'add-crisis', type }));
  if (!laid.ok) throw new Error(`the crisis was refused: ${laid.code}`);
  return [wire(laid.town.settlement), { kind: 'remove-crisis', type }];
}

/** Every kind once: what stands, and the change made of it. @param {Rec} settlement @returns {Array<[Rec, { kind: string } & Rec]>} */
export function everyKind(settlement) {
  const runs = [...changesOf(settlement).map((c) => /** @type {[Rec, any]} */ ([settlement, c])), /** @type {[Rec, any]} */ (withACrisis(settlement))];
  const kinds = runs.map(([, c]) => c.kind).sort();
  if (JSON.stringify(kinds) !== JSON.stringify([...WORKING_KINDS].sort())) throw new Error(`the runs hold ${kinds.join(', ')}`);
  return runs;
}

/**
 * An institution that takes in smaller ones the forge does not protect: each leaves first, as a removal, and is worked three times.
 * [the size, the seed, the institution, how many it takes in, the workings of the change, those under another ruler]
 */
export const ADDS_THAT_TAKE_IN = /** @type {const} */ ([
  ['town', 'putback-4', "Furrier's district", 1, 7, 8],
  ['village', 'smaller-42', "Caravan masters' exchange", 2, 10, 11],
  ['city', 'smaller-77', "Mages' district", 2, 10, 11],
]);
/** How many smaller institutions an added one takes in here. @param {Rec} settlement @param {string} name @returns {number} */
export const takesIn = (settlement, name) => institutionAbsorbs(settlement, name).takesIn.filter((s) => !s.protected).length;

/** The settlement under another ruler of the maker's choice: a seat the working would not have given. @param {Rec} settlement @returns {Rec} */
export function underAnotherRuler(settlement) {
  const other = rulerChoicesOf(settlement).find((/** @type {any} */ c) => !c.on);
  const laid = /** @type {any} */ (applyTownChange({ settlement }, { kind: 'choose-ruler', power: other.id }));
  if (!laid.ok) throw new Error(`the ruler was refused: ${laid.code}`);
  return wire(laid.town.settlement);
}

/** A saved row round the settlement, with all that a library row holds: words and hides on what a change may take away. @param {Rec} settlement @returns {Rec} */
export function savedRow(settlement) {
  const quarrels = [settlement.powerStructure?.conflicts, settlement.conflicts].flatMap((home) => (Array.isArray(home) ? home : []));
  const house = settlement.institutions.find((/** @type {any} */ i) => !i.required) ?? settlement.institutions[0];
  const people = settlement.npcs;
  return {
    id: 'save-1', name: settlement.name, tier: settlement.tier, timestamp: '2026-12-23T00:00:00.000Z', settlement, phase: 'draft', canonizedAt: null,
    campaignState: { phase: 'draft', canonizedAt: null, history: [{ note: 'kept here' }] }, config: settlement.config, seed: 's', tags: [], notes: 'mine',
    dossier_edits: quarrels.map((/** @type {any} */ q) => ({ part: `card:conflict:${CARD_KINDS.conflict.idOf(q)}`, field: 'desc', text: 'My own words.' })),
    gallery_member_overrides: {
      ...Object.fromEntries(people.map((/** @type {any} */ p, /** @type {number} */ n) => [galleryMemberKey(p), { revealDm: n % 2 === 0, note: 'kept here' }])),
      [VEIL_OVERRIDE_KEY]: {
        mode: 'live', at: '2026-12-23T00:00:00.000Z', snapshot: { settlement: 'kept here' },
        deltas: [
          { address: `card:institution:${CARD_KINDS.institution.idOf(house)}`, hidden: true },
          ...(settlement.relationships ?? []).slice(0, 5).map((/** @type {any} */ t) => ({ address: `card:relationship:${t.id}`, hidden: true })),
        ],
      },
    },
    aiData: { aiSettlement: null }, versionHistory: [{ id: 'v1' }], gallery_slug: null,
  };
}
