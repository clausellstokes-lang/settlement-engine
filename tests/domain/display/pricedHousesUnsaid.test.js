/**
 * pricedHousesUnsaid.test.js: a shared page tells nothing of a house its maker hides, nor by the rows of its prices and its wants
 * (economicState.offerSteps, economicState.supplyMarks). The server's half: tests/security/hiddenPowersUnsaid.pglite.test.js.
 */
import { describe, expect, it } from 'vitest';
import { projectShareVeil, writeShareVeil } from '../../../src/domain/display/galleryVeil.js';
import { readerFaceOf } from '../../../src/domain/seat/readerFace.js';

const GUILD = "Thieves' guild (powerful)";
const town = () => ({
  name: 'Quill Ford', tier: 'city', population: 9000,
  institutions: [{ name: GUILD, catalogId: 'thieves_guild_powerful', category: 'criminal' }, { name: 'Town hall', catalogId: 'town_hall', category: 'government' }],
  availableServices: { legal: [{ name: 'A hearing', institution: 'Town hall', price: 'double' }] },
  economicState: {
    priceSteps: [{ ware: 'paper', step: 'double' }],
    offerSteps: [{ name: 'Thief hire', institution: GUILD, step: 'double' }, { name: 'A task', institution: 'Town hall', step: 'double' }],
    supplyMarks: [{ house: GUILD, state: 'short', wares: ['paper'] }, { house: 'Town hall', state: 'short', wares: ['paper'] }],
  },
});
const told = (/** @type {any} */ s) => [s.economicState.offerSteps.map((/** @type {any} */ r) => r.institution), s.economicState.supplyMarks.map((/** @type {any} */ r) => r.house)];

describe('the prices and the wants of a hidden house', () => {
  it('a house of crime, hidden as it is by default, is named by neither list, and no row is left without its name', () => {
    const page = /** @type {any} */ (projectShareVeil(town(), writeShareVeil(null, {})));
    expect(JSON.stringify(page)).not.toContain('Thieves');
    expect(told(page)).toEqual([['Town hall'], ['Town hall']]);
    expect([page.economicState.priceSteps, page.availableServices.legal[0].price]).toEqual([[{ ware: 'paper', step: 'double' }], 'double']);
  });
  it('a settlement whose powers are all shown keeps its rows', () => {
    expect(told(readerFaceOf(town()))).toEqual([[GUILD, 'Town hall'], [GUILD, 'Town hall']]);
  });
  it('a ruined house that the page lists keeps the rows the record holds of it, as its maker sees them', () => {
    const more = town();
    Object.assign(more.institutions[1], { status: 'ruined', _worldPulseInactive: true });
    expect(told(projectShareVeil(more, writeShareVeil(null, {})))).toEqual([['Town hall'], ['Town hall']]);
  });
});
