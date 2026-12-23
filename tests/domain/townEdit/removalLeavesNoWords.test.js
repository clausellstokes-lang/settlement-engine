/**
 * NO NAME IS LEFT HANGING (REMOVING 1, (g)): a removed siege leaves none of its goals, secrets, notes or house descriptions; the record's
 * own battery finds nothing new; and where a removed name still stands is found, a maker's own words apart from the rest.
 */
import { beforeAll, expect, test } from 'vitest';
import { generateSettlementPipeline } from '../../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../../src/domain/density/densityCreateBoundary.js';
import { applyTownChange } from '../../../src/domain/townEdit/door.js';
import { recordBatteryFindings } from '../../../src/generators/recordBatteryFindings.js';
import { namesStanding } from '../../../src/domain/townEdit/namesStanding.js';
import { expectPresentThenAbsent } from '../../helpers/anchoredNegatives.js';

beforeAll(loadGenerationLawPayloads);

// RE-AIMED 2026-12-23 (the tuning, 3d53e4737e to d4c98b156a): rm-words-1 to rm-words-2: the first city's citadel keeps a secret of its own house ("In a siege, the stores
// would come up short"), a line of no crisis, which stays; the second holds the siege's goals and note and no such line
test('a siege removed takes its words along', () => {
  const s = JSON.parse(JSON.stringify(generateSettlementPipeline({ ...birthConfig({ settType: 'city', selectedStresses: ['under_siege'], selectedStressesRandom: false }), _seatLawVersion: 3 }, null, { seed: 'rm-words-2', customContent: {} })));
  expect(s.npcs.some((p) => [p.goal?.intent?.short, p.goal?.intent?.long].some((i) => i?.family === 'CRISIS'))).toBe(true);
  const known = new Set(recordBatteryFindings(s).map((f) => JSON.stringify(f)));
  const done = applyTownChange({ id: 'w', settlement: s }, { kind: 'remove-crisis', type: 'under_siege' });
  expect(done.ok).toBe(true);
  const after = done.town.settlement;
  expect(after.npcs.filter((p) => /\bsieg|besieg/i.test(JSON.stringify([p.goal?.short, p.goal?.long, p.secret]))).map((p) => [p.goal, p.secret])).toEqual([]);
  expect(after.npcs.filter((p) => !p.secret).map((p) => p.id)).toEqual(after.npcs.filter((p) => !s.npcs.find((q) => q.id === p.id)?.secret).map((p) => p.id));
  expect(after.institutions.filter((i) => /cut off by the siege|while the siege|siege lasts/i.test(String(i.desc))).map((i) => i.name)).toEqual([]);
  expectPresentThenAbsent(JSON.stringify(s.coherenceNotes ?? []), JSON.stringify(after.coherenceNotes ?? []), 'active siege');
  expect(after.history.historicalEvents).toEqual(s.history.historicalEvents);
  expect(recordBatteryFindings(after).filter((f) => !known.has(JSON.stringify(f)))).toEqual([]);
});

test('a secret of the crisis\'s own table stored in the person\'s own form ("telling himself") leaves with the crisis', () => {
  const s = JSON.parse(JSON.stringify(generateSettlementPipeline({ ...birthConfig({ settType: 'town', selectedStresses: ['infiltrated'], selectedStressesRandom: false }), _seatLawVersion: 3 }, null, { seed: 'rm-words-2', customContent: {} })));
  const what = 'Was recruited by the infiltrating party a year ago and has been passing low-level information, telling himself it doesn\'t matter';
  const [him, other] = s.npcs.slice(-2);
  him.secret = { what, stakes: 'His place in the settlement.' };
  other.secret = { what: 'Waters the ale and tells himself it is a kindness', stakes: 'His place in the settlement.' };
  const done = applyTownChange({ id: 'w', settlement: s }, { kind: 'remove-crisis', type: 'infiltrated' });
  expect(done.ok).toBe(true);
  const secretOf = (id) => done.town.settlement.npcs.find((p) => p.id === id)?.secret;
  expect(secretOf(him.id)?.what).not.toBe(what);
  expect(secretOf(other.id)).toEqual(other.secret); // a line of no crisis stays
}, 60_000);

test('where a name still stands: whole words, a longer name of a standing house aside, the maker\'s words apart', () => {
  const town = {
    institutions: [{ name: 'Water mill', desc: 'The Water mill grinds for all.' }],
    npcs: [{ id: 'npc_mill', goal: { short: 'Buy the Mill back.' }, _userEdits: { hook: { value: 'Hides in the Mill.' } } }],
    config: { note: 'Mill' }, economicState: { chains: [{ resourceKey: 'Mill' }], situationDesc: 'Iron is dear.' },
  };
  expect(namesStanding(town, 'Mill')).toEqual({ parts: ['npcs'], own: ['npcs'] });
  expect(namesStanding(town, 'iron')).toEqual({ parts: [], own: [] });
  expect(namesStanding(town, 'iron', { anyCase: true })).toEqual({ parts: ['economicState'], own: [] });
});
