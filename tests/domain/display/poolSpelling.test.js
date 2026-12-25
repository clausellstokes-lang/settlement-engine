/**
 * tests/domain/display/poolSpelling.test.js: A LINE STORED BEFORE THE POOLS WERE TURNED IS TODAY'S LINE (the owner's word of 2026-12-23:
 * every pool in British spelling at its source). `tests/fixtures/poolLinesBeforeOneSpelling.json` holds the older lines. The one
 * step a lookup takes (`poolSpelling.js :: asThePoolsSpell`) turns each into the line that took its place and leaves today's lines as
 * they are, and the readers that find a line by its words find the older one.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import BEFORE from '../../fixtures/poolLinesBeforeOneSpelling.json';
import { asThePoolsSpell } from '../../../src/domain/display/poolSpelling.js';
import { descTableLines, isKnownDescLine } from '../../../src/domain/display/institutionDescBritish.js';
import { serviceLinePrinted } from '../../../src/domain/display/serviceLinePrinted.js';
import { INSTITUTION_SERVICES, SERVICE_DESC_SIBLINGS } from '../../../src/data/institutionServices.js';
import { withHistoryShown } from '../../../src/domain/display/historyShown.js';
import { founderOf } from '../../../src/domain/facts/founder.js';
import { founderAgrees } from '../../../src/generators/narrative/foundingRowAdmits.js';
import { themeOfText, UNTYPED } from '../../../src/domain/hookThemes.js';
import { readerSummary } from '../../../src/domain/display/newsBody.js';
import { RUMOR_LINES } from '../../../src/data/rumors/rumorLines.js';
import { EDIT_RUMOURS, OWN_RUMOUR_PREFIX } from '../../../src/domain/rumors/rumourEdits.js';
import { rumorLiftable } from '../../../src/domain/rumors/rumorWords.js';
import { applyTownChange } from '../../../src/domain/townEdit/door.js';

/** @type {Array<[string, string]>} */ const LINES = /** @type {any} */ (BEFORE.lines);

describe('a line stored in the older spelling is found as the line of today', () => {
  it('every older line becomes the line that took its place, and today\'s line stays as it is', () => {
    expect(LINES.length).toBeGreaterThan(400);
    expect(LINES.filter(([was, is]) => asThePoolsSpell(was) !== is)).toEqual([]);
    expect(LINES.filter(([, is]) => asThePoolsSpell(is) !== is)).toEqual([]);
  });

  it('every line a lookup is keyed by stands still under the step: the houses\' and the services\'', () => {
    const services = [...Object.values(INSTITUTION_SERVICES).flatMap((s) => Object.values(s).map((x) => /** @type {any} */ (x)?.desc)),
      ...Object.values(SERVICE_DESC_SIBLINGS).flat().map((x) => (typeof x === 'string' ? x : /** @type {any} */ (x)?.text))].filter((l) => typeof l === 'string');
    expect([...descTableLines(), ...services].filter((l) => asThePoolsSpell(l) !== l)).toEqual([]);
  });

  it('a house\'s and a service\'s older line is known and prints as today\'s', () => {
    const known = LINES.filter(([, is]) => isKnownDescLine(is, ''));
    expect(known.length).toBeGreaterThan(42); // 43 since 2026-12-25: the pass over every sentence gave the other lines new words, so their older spelling is no line of today's
    expect(known.filter(([was]) => !isKnownDescLine(was, ''))).toEqual([]);
    const was = 'Personal protection for merchants, officials, and travelers.';
    expect(serviceLinePrinted(was)).toBe('Personal protection for merchants, officials, and travellers.');
    expect(serviceLinePrinted('Our own words for travelers')).toBe('Our own words for travelers'); // a maker's own line is not touched
  });

  it('a founder, an origin, a hook and a tension of before', () => {
    const by = 'religious authorities, as a center for the region'; // 2026-12-25: a line of today in its older spelling (the traders' line holds no such word now)
    expect(founderOf({ history: { founding: { foundedBy: by } } })).toEqual({ text: by, kind: 'religious' });
    expect(founderAgrees('developed around a sacred grove where the faithful came to live', by)).toBe(true);
    const reason = 'began when a merchant realised the local sheep produced finer wool than anything available on the open market';
    expect(founderAgrees(reason, 'merchants who saw before anyone else that there was money to be made here')).toBe(true);
    expect(founderAgrees(reason, by)).toBe(false);
    expect(founderAgrees(reason, 'a disbanded company')).toBe(false);
    expect(themeOfText('Two neighbors in dispute both want them as a witness.')).not.toBe(UNTYPED);
    const told = (/** @type {string} */ description) => /** @type {any} */ (withHistoryShown({ history: { currentTensions: [{ type: 'succession_crisis', description }] } })).history.currentTensions[0].description;
    const now = 'The ruler of the time was ageing or ill, and several people hoped to come next';
    expect(told(now)).not.toBe(now); // a past sentence is told in the present
    expect(told(now.replace('ageing', 'aging'))).toBe(told(now));
  });

  it('the oath question in both spellings prints names', () => {
    for (const word of ['honors', 'honours']) {
      const said = readerSummary(/** @type {any} */ ({ targetSaveId: 'a1', affectedSettlementIds: ['a1', 'b2'], summary: `Apply to disavow the oath to b2; dismissing or leaving it unanswered ${word} the oath.` }), new Map([['a1', 'Ash'], ['b2', 'Birch']]));
      expect(said).toContain('Birch');
      expect(said).not.toContain('b2'); // anchored: the same sentence is found to hold the name in its place, one line above
    }
  });
});

describe('a rumour in the maker\'s words that is a pool\'s line, kept in either spelling, is held as that pool\'s lines are', () => {
  /** @type {any} */ let town;
  beforeAll(async () => {
    const pipe = await import('../../../src/generators/generateSettlementPipeline.js');
    const dens = await import('../../../src/domain/density/densityCreateBoundary.js');
    await dens.loadGenerationLawPayloads();
    town = pipe.generateSettlementPipeline(dens.birthConfig({ settType: 'town', culture: 'germanic' }), null, { seed: 'rr-germanic-town-5', customContent: {} });
  }, 180_000);

  it('neither spelling is shown on a share, and a line of the maker\'s own is', () => {
    const id = `${OWN_RUMOUR_PREFIX}1`;
    const lift = (/** @type {string} */ words) => rumorLiftable(/** @type {any} */ (applyTownChange({ id: 'r1', name: town.name, settlement: town }, { kind: EDIT_RUMOURS, rumours: { added: [{ id, words }] } })).town.settlement, id);
    const line = RUMOR_LINES['true.crime.theft'].find((l) => /\borganized\b/.test(l.text));
    const now = String(line?.text).replace('{where}', 'the mill');
    expect(now).toContain('organized');
    expect(lift(now)).toBe(false);
    expect(lift(now.replace('organized', 'organised'))).toBe(false);
    expect(lift('A wolf was seen at the ford.')).toBe(true);
  });
});
