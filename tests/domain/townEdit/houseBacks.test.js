/**
 * WHO A HOUSE BACKS, THROUGH THE ONE DOOR (TOWN SECOND 4, STEP 6; the owner's word of about 03:41 UTC on 2026-12-20: "The only
 * thing I will change is one thing, per each institution per each dossier, being able to edit who they back."; the chair's ruling
 * of 11:01 UTC on 2026-12-20, point 2). The kind `set-backs` writes the house's `backs` edit (X-45: several powers, one line);
 * `recorded` lets it go; a power stamped hidden is refused (guard (a) at the write). Nothing else of power moves.
 */
import { describe, expect, test } from 'vitest';
import { applyTownChange } from '../../../src/domain/townEdit/door.js';
import { deriveFactionSupport, houseBacksShownOf } from '../../../src/domain/dossier/powerSupport.js';

const TOWN = () => ({
  name: 'Orderby', tier: 'village', population: 300,
  institutions: [
    { name: 'Granary', category: 'Economy', factionSource: 'Merchant Council' },
    { name: 'Old mill', category: 'Economy' },
  ],
  powerStructure: { factions: [
    { faction: 'Merchant Council', category: 'merchant', power: 60 },
    { faction: 'Town Council', category: 'government', power: 40, isGoverning: true },
    { faction: 'The Quiet Hand', category: 'other', power: 15, hidden: true },
  ] },
});
const ROW = (settlement = TOWN()) => ({ id: 's1', name: settlement.name, settlement });
const AT = '2026-12-20T11:30:00.000Z';

describe('set-backs: who a house backs, through the one door', () => {
  test('several powers are written as one line in the roster\'s order; the delta names the house and its field alone', () => {
    const result = applyTownChange(ROW(), { kind: 'set-backs', house: 'Granary', powers: ['Town Council', 'Merchant Council'], at: AT });
    expect(result.ok).toBe(true);
    const house = result.town.settlement.institutions[0];
    expect(house._userEdits.backs.value).toBe('Merchant Council · Town Council');
    expect(result.delta).toEqual([{ op: 'change', thing: { kind: 'institution', name: 'Granary' }, field: 'backs', cause: 'maker_backs' }]);
    expect([...houseBacksShownOf(result.town.settlement).get('Granary')].map((b) => [b.faction, b.basis]))
      .toEqual([['Merchant Council', 'authored'], ['Town Council', 'authored']]);
    // the Power page's "Backed by" follows by itself; the powers' figures do not move
    expect(deriveFactionSupport(result.town.settlement).get('Town Council').map((e) => [e.name, e.basis])).toContainEqual(['Granary', 'authored']);
    expect(result.town.settlement.powerStructure).toEqual(TOWN().powerStructure);
  });

  test('none chosen is a word too: the house backs nobody', () => {
    const result = applyTownChange(ROW(), { kind: 'set-backs', house: 'Granary', powers: [], at: AT });
    expect(result.ok).toBe(true);
    expect(result.town.settlement.institutions[0]._userEdits.backs.value).toBe('');
    expect(houseBacksShownOf(result.town.settlement).get('Granary')).toEqual([]);
  });

  test('"As recorded" lets the maker\'s word go, back to the derived list', () => {
    const first = applyTownChange(ROW(), { kind: 'set-backs', house: 'Granary', powers: [], at: AT });
    const back = applyTownChange(first.town, { kind: 'set-backs', house: 'Granary', recorded: true });
    expect(back.ok).toBe(true);
    expect(back.town.settlement.institutions[0]._userEdits).toBeUndefined();
    expect(houseBacksShownOf(back.town.settlement).get('Granary').map((b) => b.faction)).toEqual(['Merchant Council']);
    expect(back.delta).toEqual([{ op: 'change', thing: { kind: 'institution', name: 'Granary' }, field: 'backs', cause: 'as_recorded' }]);
  });

  test('guard (a) at the write: a power stamped hidden is refused, and nothing is written', () => {
    const row = ROW();
    const before = JSON.stringify(row);
    expect(applyTownChange(row, { kind: 'set-backs', house: 'Granary', powers: ['The Quiet Hand'], at: AT })).toEqual({ ok: false, code: 'hidden_power' });
    // the chair's ruling of 11:19 UTC, 4 (a): in any letter case the reading would accept, the hidden name is refused as hidden
    expect(applyTownChange(row, { kind: 'set-backs', house: 'Granary', powers: ['Town Council', 'the quiet hand'], at: AT })).toEqual({ ok: false, code: 'hidden_power' });
    expect(JSON.stringify(row)).toBe(before);
  });

  test('refusals: an unknown house, an unknown power, a malformed change, nothing to let go, the same word twice', () => {
    expect(applyTownChange(ROW(), { kind: 'set-backs', house: 'Smithy', powers: [] })).toEqual({ ok: false, code: 'unknown_house' });
    expect(applyTownChange(ROW(), { kind: 'set-backs', house: 'Granary', powers: ['Guild of Bells'] })).toEqual({ ok: false, code: 'unknown_power' });
    expect(applyTownChange(ROW(), { kind: 'set-backs', house: 'Granary', powers: 'Town Council' })).toEqual({ ok: false, code: 'bad_change' });
    expect(applyTownChange(ROW(), { kind: 'set-backs', house: 'Granary', recorded: true })).toEqual({ ok: false, code: 'nothing_to_change' });
    const once = applyTownChange(ROW(), { kind: 'set-backs', house: 'Granary', powers: ['Town Council'], at: AT });
    expect(applyTownChange(once.town, { kind: 'set-backs', house: 'Granary', powers: ['Town Council'], at: AT })).toEqual({ ok: false, code: 'nothing_to_change' });
  });

  test('the same town and the same change give the same town; a canon town is refused by the door', () => {
    const change = { kind: 'set-backs', house: 'Old mill', powers: ['Merchant Council'], at: AT };
    expect(JSON.stringify(applyTownChange(ROW(), change))).toBe(JSON.stringify(applyTownChange(ROW(), change)));
    const canon = { ...ROW(), settlement: { ...TOWN(), phase: 'canon' }, campaignState: { phase: 'canon' } };
    expect(applyTownChange(canon, change)).toEqual({ ok: false, code: 'canon_locked' });
  });
});

/**
 * THE SPLIT, AS THE SLIDERS SET IT (TOWN SECOND 5, unit 2; the owner's words of 2026-12-20, 13:14 and 14:01 UTC). The step carries
 * each listed power's whole share, adding up to one hundred; it stores the push (the split less the base points as the base stands
 * at that save) and nothing else; a split equal to the base stores no push.
 */
describe('set-backs with a split: the push is stored, never the base', () => {
  const SPLIT = (pairs) => ({ kind: 'set-backs', house: 'Granary', split: pairs, at: AT });

  test('a split is stored as the push on the base: the Granary (base: the merchants whole) at sixty and forty', () => {
    const result = applyTownChange(ROW(), SPLIT([['Merchant Council', 60], ['Town Council', 40]]));
    expect(result.ok).toBe(true);
    expect(result.town.settlement.institutions[0]._userEdits.backs.value).toBe('Merchant Council -40 · Town Council +40');
    // RE-AIMED (TOWN SECOND 5, unit 4): the house's line first, then the powers the feed moved, each by its field (the receipt, R1)
    expect(result.delta[0]).toEqual({ op: 'change', thing: { kind: 'institution', name: 'Granary' }, field: 'backs', cause: 'maker_backs' });
    expect(result.delta.slice(1).every((l) => l.op === 'change' && l.thing.kind === 'power' && l.cause === 'maker_backs')).toBe(true);
    expect(result.delta.slice(1).map((l) => l.thing.name)).toContain('Town Council');
    expect(houseBacksShownOf(result.town.settlement).get('Granary').map((b) => [b.faction, b.share]))
      .toEqual([['Merchant Council', 0.6], ['Town Council', 0.4]]);
    // RE-AIMED (TOWN SECOND 5, unit 4; the owner's words of 13:24 and 13:28 UTC, the chair's ruling of 16:27 UTC): a push now feeds
    // influence; the listed powers' total holds, the share moves toward the pushed power, the seat and the hidden row do not move
    const [merchants, council, hidden] = result.town.settlement.powerStructure.factions;
    const [m0, c0, h0] = TOWN().powerStructure.factions;
    expect(merchants.power + council.power).toBe(m0.power + c0.power);
    expect(council.power).toBeGreaterThan(c0.power);
    expect(merchants.power).toBeLessThan(m0.power);
    expect(council.isGoverning).toBe(true);
    expect(hidden).toEqual(h0);
  });

  test('a split equal to the base stores no push: the house reads as one no maker touched', () => {
    expect(applyTownChange(ROW(), SPLIT([['Merchant Council', 100]]))).toEqual({ ok: false, code: 'nothing_to_change' });
    const first = applyTownChange(ROW(), SPLIT([['Merchant Council', 60], ['Town Council', 40]]));
    const back = applyTownChange(first.town, SPLIT([['Merchant Council', 100], ['Town Council', 0]]));
    expect(back.ok).toBe(true);
    expect(back.town.settlement.institutions[0]._userEdits).toBeUndefined();
    expect(houseBacksShownOf(back.town.settlement).get('Granary').map((b) => [b.faction, b.basis])).toEqual([['Merchant Council', 'founded']]);
  });

  test('an old line of names is replaced by the push; the same split twice is nothing to change', () => {
    const old = applyTownChange(ROW(), { kind: 'set-backs', house: 'Granary', powers: ['Town Council'], at: AT });
    const pushed = applyTownChange(old.town, SPLIT([['Merchant Council', 30], ['Town Council', 70]]));
    expect(pushed.town.settlement.institutions[0]._userEdits.backs.value).toBe('Merchant Council -70 · Town Council +70');
    expect(applyTownChange(pushed.town, SPLIT([['Merchant Council', 30], ['Town Council', 70]]))).toEqual({ ok: false, code: 'nothing_to_change' });
  });

  test('refusals: a share not whole from nought to a hundred, a split that does not add up to a hundred, a name twice, an unknown or hidden power', () => {
    const row = ROW();
    const before = JSON.stringify(row);
    expect(applyTownChange(row, SPLIT([['Merchant Council', 60.5], ['Town Council', 39.5]]))).toEqual({ ok: false, code: 'bad_change' });
    expect(applyTownChange(row, SPLIT([['Merchant Council', 120], ['Town Council', -20]]))).toEqual({ ok: false, code: 'bad_change' });
    expect(applyTownChange(row, SPLIT([['Merchant Council', 60], ['Town Council', 30]]))).toEqual({ ok: false, code: 'bad_change' });
    expect(applyTownChange(row, SPLIT([['Merchant Council', 50], ['Merchant Council', 50]]))).toEqual({ ok: false, code: 'bad_change' });
    expect(applyTownChange(row, SPLIT('Merchant Council 100'))).toEqual({ ok: false, code: 'bad_change' });
    expect(applyTownChange(row, SPLIT([['Guild of Bells', 100]]))).toEqual({ ok: false, code: 'unknown_power' });
    expect(applyTownChange(row, SPLIT([['Town Council', 50], ['The Quiet Hand', 50]]))).toEqual({ ok: false, code: 'hidden_power' });
    expect(applyTownChange(row, SPLIT([['Town Council', 50], ['the quiet hand', 50]]))).toEqual({ ok: false, code: 'hidden_power' });
    expect(applyTownChange(row, SPLIT([['Town Council', 100], ['The Quiet Hand', 0]]))).toEqual({ ok: false, code: 'hidden_power' });
    expect(JSON.stringify(row)).toBe(before);
  });
});

