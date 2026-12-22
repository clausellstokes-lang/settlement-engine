/**
 * A ONE-WORD NAME IS TAKEN BESIDE ANOTHER LIVING PERSON'S SAME GIVEN NAME (the twenty-fifth chair's ruling of 04:50 UTC on
 * 2026-12-21): at the draw, a name is taken also when one of the two names is a single word and equals the other person's
 * given name, in that town, both ways round ("Thordis" beside "Thordis Grettisdottir"). The rule has one home,
 * `nameMaker.js :: nameTakenInTown`, read by every maker of a name and by the adding of a person.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { generateSettlementPipeline } from '../../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../../src/domain/density/densityCreateBoundary.js';
import { NAME_FORM_ROWS } from '../../../src/data/people/nameFormRows.js';
import { readNameParts } from '../../../src/data/people/nameParts.js';
import * as maker from '../../../src/generators/people/nameMaker.js';

const SIZES = ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'];
const bare = (/** @type {unknown} */ name) => String(name || '').replace(/\s+\([^()]*\)$/, '').trim();
/** The people of a town whose given name is another person's whole one-word name. @param {unknown[]} names */
const pairsOf = (names) => {
  const all = names.map(bare).filter(Boolean);
  const ones = new Set(all.filter((n) => !/\s/.test(n)));
  return all.filter((n) => /\s/.test(n) && ones.has(readNameParts(n).given));
};

describe('a one-word name beside the same given name', () => {
  beforeAll(async () => { await loadGenerationLawPayloads(); });

  it('no town of the two hundred holds such a pair, but the one exempt shape, counted', () => {
    // EXEMPT (the chair, 05:38 UTC on 2026-12-21): a woman of a Latin great house whose name is her house's own pair, handed
    // with no try to spend, where an earlier person bears the pair's first word alone. COUNTED AND PINNED: a third is a red.
    // RE-AIMED 2026-12-21 by NAMES WIRE 3 (the chair's word): one to two, the same exempt shape met once more because the pools are four times as long
    const great = new Set(NAME_FORM_ROWS.latin.pools.great.filter((/** @type {any} */ g) => g.woman).map((/** @type {any} */ g) => `${g.family.replace(/ius$/, 'ia')} ${g.woman}`));
    /** @type {string[]} */ const held = []; /** @type {string[]} */ const exempt = [];
    for (let n = 0; n < 200; n += 1) {
      const town = generateSettlementPipeline(birthConfig({ settType: SIZES[n % 6] }), null, { seed: `names2-one-${n}`, customContent: {} });
      for (const pair of pairsOf((town.npcs || []).map((/** @type {any} */ p) => p.name))) (great.has(pair) ? exempt : held).push(`names2-one-${n}: ${pair}`);
    }
    expect(held).toEqual([]);
    // RE-AIMED 2026-12-22 by NAMES WIRE 4's towns of one people: two to none; the first that meets the shape again is a red
    expect(exempt).toEqual([]);
  }, 600000);

  it('the rule, both ways round, in its one home', () => {
    const town = maker.townNamesOf([{ name: 'Thordis' }, { name: 'Gorm Norason' }, { name: 'Six Deer' }]);
    const taken = (/** @type {string} */ name) => maker.nameTakenInTown(name, town.takenNames, town.takenGivens);
    expect(taken('Thordis Grettisdottir'), 'a whole name whose given name is a one-word name of the town').toBe(true);
    expect(taken('Gorm'), "a one-word name that is another person's given name").toBe(true);
    expect(taken('gorm norason'), 'the whole name, as before').toBe(true);
    expect(taken('Gorm Hrolfsson'), 'two whole names of one given name stand, as before').toBe(false);
    expect(taken('Sigrid'), 'a free one-word name').toBe(false);
    expect(taken('Six Reed'), 'a day name is not a one-word name').toBe(false);
  });
});
