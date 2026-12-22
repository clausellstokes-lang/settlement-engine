/**
 * editTabsNoMarks.jsx: THE CASES OF A TAB THAT TAKES NO MARK OF THE KIT (EDIT TABS 2, unit (5): Economics, Resources, Outlook and
 * Defense). By the rules of a hang, an eye stands only where the veil and the server withhold a part by an address of its own,
 * and a quill only on words stored in the town's record that the maker may change; every line of these four tabs is worked out
 * by the engine, composed as the page draws, the catalogue's, or a copy of a card whose one eye stands on its own tab, and their
 * sections that the share holds back to start with wait for the chair's one unit. So each guarantee is held as NONE:
 *   G-T1: on every page, the maker's own in Edit mode included, the tab's markup equals the tab drawn with no provider at all;
 *         and the tab's files import nothing of the kit.
 *   G-T2: in Edit mode on the maker's own page, with every part answering as hidden, edited and held, the tab carries no part,
 *         no mark, no kit word and no kit name: a census of none. No kind of part lives in the tab's own record.
 *   G-T3: nothing is written: no press reaches the kit's doors, no browser storage, no store key moves, no fold moves.
 *   G-T4: nothing of how a person looks, talks or fidgets is printed (each person's look, voice and tell, read from the town).
 *   (G-T5 and G-T7 hold by having no field.)
 * A positive control in each: the forged town draws the tab's own words, so no case passes on an empty page.
 */
import React from 'react';
import { readFileSync } from 'node:fs';
import { describe, it, expect, beforeAll, afterEach, vi } from 'vitest';
import { render, cleanup, fireEvent } from '@testing-library/react';

import { EditKitContext, INERT_KIT } from '../../src/components/editKit/EditKitContext.jsx';
import { PART_KINDS, partAt } from '../../src/domain/editKit/partFields.js';
import { useStore } from '../../src/store/index.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';

const dials = { tradeRouteAccess: 'random_trade', culture: 'random_culture', monsterThreat: 'random_threat', nearbyResourcesRandom: true,
  selectedStressesRandom: true, _randomizePriorities: true, magicExists: true, contentProfile: 'grounded' };

/** A forged town of the given size, as the census births make one (a stress forced where `stress` is named, as they force one).
 * @param {string} tier @param {string} seed @param {string|null} [stress] */
export const forgedTown = (tier, seed, stress = null) =>
  generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, ...dials, settType: tier,
    ...(stress ? { selectedStressesRandom: false, selectedStresses: [stress] } : {}) }), null, { seed, customContent: {} });

const SAYS = /hidden from readers|edited|readers see|hide |show |edit |could not|secret/i;
function kitTrace(container) {
  const named = [...container.querySelectorAll('[aria-label],[title]')]
    .map((el) => `${el.getAttribute('aria-label') || ''} ${el.getAttribute('title') || ''}`).filter((w) => SAYS.test(w));
  return {
    parts: container.querySelectorAll('[data-edit-kit-part]').length,
    marks: container.querySelectorAll('[data-mark]').length,
    words: container.querySelectorAll('.ek-words, .ek-marks, .ek-failed').length,
    named,
  };
}
const NOTHING = { parts: 0, marks: 0, words: 0, named: [] };

/** Every kit the cases draw under: the maker's page in and out of Edit mode, and one not the maker's. */
const kitsOf = () => {
  const full = { ...INERT_KIT, isHidden: () => true, isEdited: () => true, hasPart: () => true, failedEye: () => 'hide',
    secretEye: () => ({ closed: true, inert: false }), toggleHide: vi.fn(), openPart: vi.fn(),
    editOf: (part, field) => ({ part, field, html: '<b>Maker words</b>', font: 'lora', size: 'body', ink: 'ink' }) };
  return [{ ...full, owner: true, editing: true }, { ...full, owner: true, editing: false }, { ...full, owner: false, editing: true }];
};

/** The look, voice and tell of every person of the town (X-48), as stored: the words no tab may print. @param {any} s */
const lookWordsOf = (s) => (s?.npcs || []).flatMap((n) => [
  ...Object.values(n?.physical || {}), n?.personality?.tell, n?.personality?.speech, ...Object.values(n?.presentation || {}),
]).filter((w) => typeof w === 'string' && w.trim().length >= 12);

/**
 * @param {{ name: string, files: string[], recordKeys: string[], tier: string, seed: string, stress?: string, control: RegExp,
 *   draw: (settlement: any, props: Record<string, unknown>) => React.ReactElement, kitImport?: string|null,
 *   marks?: ((settlement: any) => { eyes: string[], quills: string[] })|null }} spec
 *   `marks` (QUILLS 1; the chair's named ruling of 2026-12-22): a tab the one table hangs marks on holds, in Edit mode on the maker's own
 *   page, exactly these, each by its address, so that a mark too many is as red as one too few; everywhere else it holds none, as before.
 *   `kitImport`: the one line of the kit a tab's files may hold (the Rumours tab alone, by the chair's named change under the
 *   owner's words of 2026-12-21, "So remove the rumors and news section from share"); none given, no line of the kit at all.
 */
export function noMarksCases({ name, files, recordKeys, tier, seed, stress = null, control, draw, kitImport = null, marks = null }) {
  let town;
  beforeAll(async () => { await loadGenerationLawPayloads(); town = await forgedTown(tier, seed, stress); }, 180_000);
  afterEach(() => { cleanup(); vi.restoreAllMocks(); });

  const drawn = (kit, props = {}) => render(kit ? <EditKitContext.Provider value={kit}>{draw(town, props)}</EditKitContext.Provider> : draw(town, props));

  describe(`${name}: G-T1, the kit changes nothing of the tab on any page`, () => {
    it('the positive control: the forged town draws the tab\'s own words', () => {
      expect(drawn(null).container.textContent).toMatch(control);
    });
    it('under every kit, the maker\'s own in Edit mode included, the markup equals the tab with no provider', () => {
      for (const props of [{}, { publicDossier: true }, { playerView: true }]) {
        const bare = drawn(null, props).container.innerHTML;
        cleanup();
        for (const kit of marks ? kitsOf().filter((k) => !k.owner) : kitsOf()) {
          const { container, unmount } = drawn(kit, props);
          expect(container.innerHTML).toBe(bare);
          unmount();
        }
      }
    });
    if (!marks) it('the tab\'s files import nothing of the kit', () => {
      // RE-AIMED (the chair's named change, LIFT 2's S): was no line naming the kit; now exactly the lines `kitImport` names (none
      // for every tab but the Rumours tab, so the same as before for them)
      for (const f of files) expect(readFileSync(f, 'utf8').split('\n').filter((l) => /editKit\//.test(l))).toEqual(kitImport ? [kitImport] : []);
    });
  });

  if (marks) describe(`${name}: G-T2 and G-T3, exactly the marks of the table, and nothing written`, () => {
    it('in Edit mode on the maker\'s own page: each mark of the table by its address, and not one more; a press opens its one door and writes nothing', () => {
      const spies = [vi.spyOn(Storage.prototype, 'setItem'), vi.spyOn(Storage.prototype, 'removeItem')];
      const before = Object.fromEntries(Object.entries(useStore.getState()).filter(([, v]) => typeof v !== 'function'));
      const kit = { ...INERT_KIT, owner: true, editing: true, record: town, hasPart: (a) => partAt(town, a) !== null, toggleHide: vi.fn(), openPart: vi.fn() };
      const { container } = drawn(kit);
      const { eyes, quills } = marks(town);
      expect(eyes.length + quills.length, 'the control: the forged town holds texts of the table').toBeGreaterThan(0);
      for (const b of container.querySelectorAll('.ek-mark')) fireEvent.click(b);
      expect(kit.toggleHide.mock.calls.map((c) => c[0]).sort()).toEqual([...eyes].sort());
      expect(kit.openPart.mock.calls.map((c) => c[0]).sort()).toEqual([...quills].sort());
      expect(container.querySelectorAll('[data-mark]').length).toBe(eyes.length + quills.length);
      for (const s of spies) expect(s).not.toHaveBeenCalled();
      const after = useStore.getState();
      for (const [k, v] of Object.entries(before)) expect(after[k]).toBe(v);
    });
  });

  if (!marks) describe(`${name}: G-T2, a census of none`, () => {
    it('in Edit mode on the maker\'s own page, every part answering hidden, edited and held: no part, mark, word or name', () => {
      for (const kit of kitsOf()) {
        const { container, unmount } = drawn(kit);
        expect(kitTrace(container)).toEqual(NOTHING);
        unmount();
      }
    });
    it('no kind of part lives in the tab\'s own record', () => {
      const homes = Object.values(PART_KINDS).flatMap((k) => [k.home || [], ...(k.lists || [])]).map((p) => p[0]);
      for (const key of recordKeys) expect(homes).not.toContain(key);
    });
  });

  if (!marks) describe(`${name}: G-T3, nothing is written`, () => {
    it('no press reaches the kit\'s doors; no storage, no store key, no fold moves', () => {
      const spies = [vi.spyOn(Storage.prototype, 'setItem'), vi.spyOn(Storage.prototype, 'removeItem')];
      const before = Object.fromEntries(Object.entries(useStore.getState()).filter(([, v]) => typeof v !== 'function'));
      const [kit] = kitsOf();
      const { container } = drawn(kit);
      const folds = [...container.querySelectorAll('details')].map((d) => d.open);
      for (const b of container.querySelectorAll('.ek-mark')) fireEvent.click(b);
      expect(kit.toggleHide).not.toHaveBeenCalled();
      expect(kit.openPart).not.toHaveBeenCalled();
      for (const s of spies) expect(s).not.toHaveBeenCalled();
      const after = useStore.getState();
      for (const [k, v] of Object.entries(before)) expect(after[k]).toBe(v);
      expect([...container.querySelectorAll('details')].map((d) => d.open)).toEqual(folds);
    });
  });

  describe(`${name}: G-T4, nothing of how a person looks, talks or fidgets`, () => {
    it('no line of the tab prints a person\'s look, voice or tell, in or out of Edit mode', () => {
      const words = lookWordsOf(town);
      expect(words.length).toBeGreaterThan(0);
      for (const kit of [null, ...kitsOf()]) {
        const { container, unmount } = drawn(kit);
        for (const w of words) expect(container.textContent).not.toContain(w);
        unmount();
      }
    });
  });
}
