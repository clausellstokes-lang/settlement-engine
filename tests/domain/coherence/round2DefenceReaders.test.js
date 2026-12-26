/** round2DefenceReaders.test.js: the reader's face: one note for every loose structure (the chair's word, 2026-12-26). */
import { beforeAll, describe, expect, test } from 'vitest';
import { birthConfig, loadGenerationLawPayloads } from '../../../src/domain/density/densityCreateBoundary.js';
import { generateSettlementPipeline } from '../../../src/generators/generateSettlementPipeline.js';
import { DEFAULT_CONFIG } from '../../../src/store/configSlice.js';
import { composePublicProse } from '../../../src/components/new/publicProseCompose.js';
import { criminalRingNoteRead, defenseDeskRead } from '../../../src/components/new/defenseDeskRead.js';
import { crimeStructureServed, LOOSE_NOTE_FOR_READERS, SMALL_DEALING_NOTES, deriveCriminalStructure } from '../../../src/domain/display/defenseDisplay.js';
import { projectShareVeil, writeShareVeil } from '../../../src/domain/display/galleryVeil.js';
import { toPublicSafe } from '../../../src/domain/display/publicSafe.js';
import { PUBLIC_PROSE_LAW, PUBLIC_PROSE_VERSION } from '../../../src/domain/display/publicProse.js';
import { buildPrintProse } from '../../../src/domain/display/stateProse/printProse.js';
import { institutionalCatalog } from '../../../src/data/institutionalCatalog.js';
import { DOSSIER_STATE_PROSE_DEFENSE } from '../../../src/data/dossierStateProse/defense.generated.js';
import { buildViewModel } from '../../../src/pdf/lib/viewModel.js';

const BLOCK = 'block:defense.criminalStructure';
const SITE = 'defense:criminal';
/** Every crime house of the catalogue, by its name. */
const HOUSES = [...new Set(Object.values(institutionalCatalog).flatMap((/** @type {any} */ size) => Object.entries(size.Criminal ?? size.criminal ?? {}).map(([key, row]) => String(/** @type {any} */ (row)?.name ?? key))))].sort();
/** @type {any} */ let TOWN = null;
beforeAll(async () => {
  await loadGenerationLawPayloads();
  const s = /** @type {any} */ (generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, settType: 'town' }), null, { seed: 'r2-readers', customContent: {} }));
  const honest = (/** @type {any} */ i) => !/criminal/i.test(`${i.category} ${i.priorityCategory} ${(i.tags || []).join(' ')}`) && !HOUSES.includes(i.name);
  const weak = { faction: 'Organized Crime', category: 'criminal', power: 2, rawPower: 2, powerLabel: 'Marginal' };
  const eco = s.economicState;
  // one loose structure by a weak power alone; no house, no kind of crime, no chain and no flag of a house stands beside it
  TOWN = { ...s, id: 'r2-readers', institutions: s.institutions.filter(honest), powerStructure: { ...s.powerStructure, factions: [...s.powerStructure.factions.filter((/** @type {any} */ f) => f.category !== 'criminal'), weak] },
    economicState: { ...eco, activeChains: (eco.activeChains ?? []).filter((/** @type {any} */ c) => c?.needKey !== 'criminal_economy'), compound: { ...eco.compound, inst: { ...eco.compound?.inst, hasBlackMarket: false, hasThievesGuild: false, hasSmuggling: false, hasGangInfra: false } }, safetyProfile: { ...eco.safetyProfile, criminalInstitutions: [], crimeTypes: [] } } };
}, 120_000);
/** The town with one crime house, as the forge flags it. @param {string | null} name */
const withHouse = (name) => {
  if (!name) return TOWN;
  const n = name.toLowerCase(); const eco = TOWN.economicState;
  const inst = { ...eco.compound.inst, hasBlackMarket: /black market/.test(n), hasThievesGuild: /thieves' guild/.test(n), hasSmuggling: /smuggl/.test(n), hasGangInfra: /gang|multiple criminal/.test(n) };
  return { ...TOWN, institutions: [...TOWN.institutions, { name, category: 'Criminal', priorityCategory: 'criminal', tags: ['criminal'] }], economicState: { ...eco, compound: { ...eco.compound, inst } } };
};
/** The copy a reader is served. @param {any} s @param {any} [prose] */
const served = (s, prose = composePublicProse(s)) => projectShareVeil(toPublicSafe({ ...s, publicProse: prose }), writeShareVeil({}, [{ address: BLOCK, hidden: false }]));
/** What its page prints. @param {any} copy */
const page = (copy) => {
  const csd = crimeStructureServed(copy, deriveCriminalStructure(copy));
  return { name: csd?.label ?? null, note: csd ? criminalRingNoteRead(copy, csd, { publicDossier: true }) : null, line: /** @type {any} */ (defenseDeskRead(copy, { publicDossier: true, tier: copy.tier, crimStructure: csd?.key ?? null }).criminal).structure?.sentence ?? null };
};
const keyOf = (/** @type {any} */ s) => deriveCriminalStructure(s)?.key ?? null;
const FACE = { name: 'Loosely organized', note: LOOSE_NOTE_FOR_READERS, line: null };
const loose = () => HOUSES.filter((h) => keyOf(withHouse(h)) === 'semi-organized');

describe('the reader\'s face: one note for every loose structure', () => {
  test('the ground: a loose town, with and without a house', () => {
    expect(HOUSES.length).toBeGreaterThan(15);
    expect(keyOf(TOWN)).toBe('semi-organized');
    expect(loose()).toEqual(expect.arrayContaining(['Black market', 'Street gang', 'Smuggling operation', "Assassins' guild", 'Multiple criminal factions']));
  });
  test('the page', () => {
    const block = (/** @type {any} */ copy) => JSON.stringify(copy.publicProse?.blocks?.[SITE] ?? null);
    const bare = served(TOWN);
    expect(page(bare)).toEqual(FACE);
    for (const house of loose()) {
      const copy = served(withHouse(house));
      expect(copy.institutions.some((/** @type {any} */ i) => i.name === house), house).toBe(false);
      expect([block(copy), page(copy)], house).toEqual([block(bare), page(bare)]);
    }
  });
  test('the page and the print, from a house alone', () => {
    const bare = { ...TOWN, powerStructure: { ...TOWN.powerStructure, factions: TOWN.powerStructure.factions.filter((/** @type {any} */ f) => f.category !== 'criminal') } };
    const alone = HOUSES.map((h) => ({ h, s: { ...withHouse(h), powerStructure: bare.powerStructure } })).filter(({ s }) => keyOf(s) === 'semi-organized');
    expect(alone.length).toBeGreaterThan(5);
    const face = (/** @type {any} */ s) => { const copy = served(s); return { blocks: copy.publicProse.blocks, page: page(copy), print: /** @type {any} */ (buildViewModel({ settlement: copy })).defense }; };
    const first = face(alone[0].s);
    expect(first.page).toEqual(FACE);
    for (const { h, s } of alone) expect(face(s), h).toEqual(first);
  });
  test('the players\' view, and an open house', () => {
    for (const house of [null, ...loose()]) {
      const s = withHouse(house); const csd = deriveCriminalStructure(s);
      expect(criminalRingNoteRead(s, csd, { playerView: true }), String(house)).toBe(LOOSE_NOTE_FOR_READERS);
      expect(/** @type {any} */ (defenseDeskRead(s, { playerView: true, tier: s.tier, crimStructure: csd?.key ?? null }).criminal).structure, String(house)).toBeNull();
      const open = toPublicSafe({ ...s, publicProse: composePublicProse(s) });
      expect(page(open), `${house}, open`).toEqual(FACE);
    }
  });
  test('an older copy', () => {
    const lines = /** @type {any} */ (DOSSIER_STATE_PROSE_DEFENSE)['DS-DEF-4'].pools['structure semi-organized'].map((/** @type {any} */ v) => v.text.replace(/\{settlement\}/g, TOWN.name));
    const notes = [...Object.values(SMALL_DEALING_NOTES), 'The criminals are organized enough to hold routes and streets, but nobody rules them all. Gangs may be at odds, so what they do is harder to foresee than under one guild.',
      'Organized Crime answers to one head and holds routes and territories, but rival gangs contest its ground: nobody rules all the crime here.', 'Organized Crime answers to one head, but it is too weak to decide what crime is allowed here.', null];
    for (const ringNote of notes) for (const sentence of lines) {
      const copy = served(TOWN, { v: PUBLIC_PROSE_VERSION, law: PUBLIC_PROSE_LAW, blocks: { [SITE]: { structure: { glance: '', sentence, detail: [] }, capture: null, ...(ringNote ? { ringNote } : {}) } } });
      expect(page(copy), `${ringNote} / ${sentence}`).toEqual(FACE);
    }
  });
  test('the print', () => {
    for (const house of [null, ...loose()]) {
      const copy = served(withHouse(house)); const { name, note, line } = page(copy);
      const vm = /** @type {any} */ (buildViewModel({ settlement: copy }));
      expect([vm.defense.criminalStructure?.label, vm.defense.criminalStructure?.note], String(house)).toEqual([name, note]);
      const printed = JSON.stringify(buildPrintProse(copy));
      for (const v of /** @type {any} */ (DOSSIER_STATE_PROSE_DEFENSE)['DS-DEF-4'].pools['structure semi-organized']) expect(printed.includes(JSON.stringify(v.text.replace(/\{settlement\}/g, copy.name)).slice(1, 40)), `${house}: ${line}`).toBe(false);
    }
  });
  test('a power at the head of the crime beside rival gangs', () => {
    const headed = (/** @type {string} */ h) => { const s = withHouse(h); return { ...s, powerStructure: { ...s.powerStructure, factions: s.powerStructure.factions.map((/** @type {any} */ f) => (f.category === 'criminal' ? { ...f, power: 20, rawPower: 20, powerLabel: 'Notable' } : f)) } }; };
    const s = headed('Multiple criminal factions');
    expect(keyOf(s)).toBe('semi-organized');
    expect(page(served(s))).toEqual(FACE);
    expect(/** @type {any} */ (buildViewModel({ settlement: served(s) })).defense.criminalStructure.label).toBe(FACE.name);
  });
  test('the maker\'s own page keeps the note that fits, and a structure that is not loose keeps its own on every page', () => {
    const smuggled = withHouse('Smuggling operation');
    const own = { ...smuggled, powerStructure: { ...smuggled.powerStructure, factions: smuggled.powerStructure.factions.filter((/** @type {any} */ f) => f.category !== 'criminal') } };
    expect(criminalRingNoteRead(own, deriveCriminalStructure(own), {})).toBe(SMALL_DEALING_NOTES.routes);
    const ring = withHouse("Thieves' guild chapter"); const csd = deriveCriminalStructure(ring);
    expect(csd?.key).toBe('organized');
    expect(criminalRingNoteRead(ring, csd, { playerView: true })).not.toBe(LOOSE_NOTE_FOR_READERS);
  });
});
