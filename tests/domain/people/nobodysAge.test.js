/**
 * nobodysAge.test.js: NOBODY'S AGE LEAVES THE RECORD (RANKS A, the owner's order of 2026-12-24; its proof, case 1).
 *
 * A person's rough age stands at `npc.physical.age` and keeps a family straight. No door prints, shares, downloads or
 * sends it. Forty forged settlements of every size are walked, each word of them: the view the book and the Foundry
 * files print from, the cards' roots lines, the shared copy (a reader's and the whole share), and the maker's own files.
 */
import { beforeAll, describe, expect, it, vi } from 'vitest';

vi.mock('../../../src/lib/supabase.js', () => ({ isConfigured: false, supabase: null }));

import { generateSettlementPipeline } from '../../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../../src/store/configSlice.js';
import { buildViewModel } from '../../../src/pdf/lib/viewModel.js';
import { buildFoundryModuleFiles } from '../../../src/foundry/moduleBuilder.js';
import { toPublicSafe } from '../../../src/domain/display/publicSafe.js';
import { filesWithoutSeeds } from '../../../src/lib/exportSeedStrip.js';
import { looksWithoutAge, withoutAges } from '../../../src/domain/people/ageStaysHere.js';
import { rootsLineOf } from '../../../src/domain/voices/roots.js';
import { ageWordsIn, textsOf } from '../../helpers/ageWords.js';

const SIZES = ['thorp', 'hamlet', 'village', 'town', 'city'];
const TOWNS = SIZES.flatMap((size) => Array.from({ length: 8 }, (_, i) => ({ size, seed: `nobodys-age-${size}-${i}` })));
/** The roads of a record that tell of its people. */
const PEOPLES = ['npcs', 'relationships', 'prominentRelationship', 'conflicts', 'stress', 'stressors', 'powerStructure', 'coherenceNotes'];

/** Whether an `age` stands under any `physical`. @param {any} v @returns {boolean} */
const holdsAge = (v) => (Array.isArray(v) ? v.some(holdsAge) : !!v && typeof v === 'object'
  && ((!!v.physical && typeof v.physical === 'object' && Object.hasOwn(v.physical, 'age')) || Object.values(v).some(holdsAge)));

/** @type {any[]} */ let towns;
beforeAll(async () => {
  await loadGenerationLawPayloads();
  towns = TOWNS.map(({ size, seed }) => generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, settType: size }), null, { seed, customContent: {} }));
}, 180000);

describe('nobody\'s age leaves the record', () => {
  it('the record holds it: the walk below has something to miss', () => {
    for (const s of towns) expect(s.npcs.filter((n) => typeof n.physical?.age === 'string').length > s.npcs.length / 2, s.name).toBe(true);
  });

  it('no line of the people tells an age', () => {
    const told = towns.flatMap((s) => textsOf(Object.fromEntries(PEOPLES.map((k) => [k, s[k]])))
      .concat(s.npcs.map((n) => [`roots:${n.id}`, rootsLineOf(s, n) || '']))
      .filter(([, text]) => ageWordsIn(text).length).map(([path, text]) => `${s._seed}${path}: ${text}`));
    expect(told).toEqual([]);
  });

  it('the view the book and the Foundry files print from carries none, and no file of the module says one', () => {
    for (const s of towns) {
      const vm = buildViewModel({ settlement: s, dmView: true });
      const files = buildFoundryModuleFiles({ settlement: s, vm, variant: 'canon_dossier', faithUnlocked: false }).files;
      const text = files.map((f) => (typeof f.data === 'string' ? f.data : typeof f.content === 'string' ? f.content : JSON.stringify(f))).join('\n');
      expect(s.npcs.some((n) => text.includes(n.name)), `${s._seed}: the files tell the people`).toBe(true);
      for (const n of s.npcs) {
        const row = vm.npcs.sorted.find((r) => r.id === n.id);
        expect(Object.hasOwn(row, 'age'), `${s._seed} ${n.id}`).toBe(false);
        expect(textsOf(row).filter(([, t]) => t === (n.physical?.age ?? null)), `${s._seed} ${n.id}`).toEqual([]);
        if (n.physical?.age) expect(text.includes(n.physical.age), `${s._seed} ${n.id}: ${n.physical.age}`).toBe(false);
      }
    }
  });

  it('the shared copy carries none: a reader\'s, the whole share, and a person the maker reveals', () => {
    for (const s of towns) {
      expect(holdsAge(s), s._seed).toBe(true);
      expect(holdsAge(toPublicSafe(s)), `${s._seed}: a reader's`).toBe(false);
      expect(holdsAge(toPublicSafe(s, { full: true })), `${s._seed}: the whole share`).toBe(false);
      const revealed = toPublicSafe(s, { memberOverrides: Object.fromEntries(s.npcs.map((n) => [String(n.id), { revealDm: true }])) });
      expect(holdsAge(revealed), `${s._seed}: revealed`).toBe(false);
      // the rest of a person's looks stays
      expect(toPublicSafe(s, { full: true }).npcs[0].physical).toEqual(looksWithoutAge(s.npcs[0].physical));
    }
  });

  it('the maker\'s own files carry none, their earlier versions and a campaign\'s members included; the store is not touched', () => {
    const s = towns[20];
    const save = { id: 'a', settlement: s, versionHistory: [{ id: 'v', settlement: s }] };
    const campaign = { id: 'c', name: 'Vale', worldState: { pausedAdvance: { preIntervalUndo: { saves: [{ id: 'a', settlement: s }] } } } };
    const files = filesWithoutSeeds({ saves: [save], campaigns: [campaign] });
    expect(holdsAge(files)).toBe(false);
    expect(holdsAge(save) && holdsAge(campaign)).toBe(true);
    expect(files.saves[0].settlement.npcs.map((n) => n.name)).toEqual(s.npcs.map((n) => n.name));
  });

  it('a record without it is read back without complaint', () => {
    const s = withoutAges(towns[20]);
    expect(withoutAges(s), 'the same record back where there is none').toBe(s);
    expect(() => buildViewModel({ settlement: s, dmView: true })).not.toThrow();
    for (const n of s.npcs) expect(rootsLineOf(s, n)).toBeNull();
  });
});
