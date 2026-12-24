/** The two settled tables: every entry has a kind, every crisis row names an entry of its kind, and the readers take the right row. */
import { describe, expect, it } from 'vitest';
import { SERVICE_KINDS, housePaysFor, nobodyPaysFor, serviceKindOf } from '../../src/data/serviceKinds.js';
import { CRISIS_SERVICES, MIGRATION_SERVICES, crisesActOn, crisisActOn } from '../../src/data/crisisServices.js';
import { STRESS_TYPE_MAP } from '../../src/data/stressTypes.js';

const tables = [...Object.entries(CRISIS_SERVICES), ...Object.entries(MIGRATION_SERVICES)];

describe('the tables hold together', () => {
  it('every crisis of the site has its table', () => {
    expect([...Object.keys(CRISIS_SERVICES), 'mass_migration'].sort()).toEqual(Object.keys(STRESS_TYPE_MAP).sort());
  });
  it('a crisis names kinds that exist, and apart from them only entries of that kind', () => {
    const wrong = tables.flatMap(([crisis, table]) => Object.entries(table).flatMap(([kind, act]) => (
      !SERVICE_KINDS[kind] ? [`${crisis}: ${kind}`]
        : Object.keys(act.except || {}).filter((name) => !SERVICE_KINDS[kind].services[name]).map((name) => `${crisis}: ${kind}: ${name}`))));
    expect(wrong).toEqual([]);
  });
  it('they are frozen to the last row', () => {
    expect(Object.isFrozen(SERVICE_KINDS.made_to_order.services['Custom commissions'][0])).toBe(true);
    expect(Object.isFrozen(CRISIS_SERVICES.under_siege.burial.except.Burial.at)).toBe(true);
  });
});

describe('the readers', () => {
  it('nobody pays, the institution pays, and an entry the table does not know', () => {
    expect(serviceKindOf('Dispute mediation', 'Village elder')?.kind).toBe('mediation');
    expect(nobodyPaysFor('Dispute mediation')).toBe(true);
    expect(nobodyPaysFor('Bounty hunting')).toBe(false);
    expect(housePaysFor('Sell stolen goods')).toBe(true);
    expect(serviceKindOf('Dragon grooming', 'My own stable')).toBeNull();
    expect(nobodyPaysFor('Dragon grooming')).toBe(false);
  });
  it('an entry sorted by institution takes the row of its own', () => {
    for (const [kind, { services }] of Object.entries(SERVICE_KINDS)) {
      for (const [name, own] of Object.entries(services)) for (const entry of [own].flat()) for (const house of entry.houses || []) {
        expect(serviceKindOf(name, house.toUpperCase()), `${kind}: ${name}`).toEqual({ kind, entry });
      }
    }
  });
  it('the row by name and institution stands before the row by name, and that before the kind', () => {
    const own = CRISIS_SERVICES.under_siege.burial;
    expect(crisisActOn('under_siege', 'Burial', 'cemetery network')).toBe(own.except.Burial.at['Cemetery network']);
    expect(crisisActOn('under_siege', 'Burial', 'Burial ground')).toBe(own);
    expect(crisisActOn('under_siege', 'Resurrection services', 'Great cathedral')).toMatchObject({ want: 1, hands: 1, stops: false });
    expect(crisisActOn('infiltrated', 'Burial', 'Burial ground')).toBeNull();
  });
  it('several crises multiply, and one that stops a service stops it', () => {
    const [name, house] = ['Convoy escort', "Carriers' guild"];
    const one = crisisActOn('famine', name, house), two = crisisActOn('under_siege', name, house);
    expect(crisesActOn(['famine', 'under_siege'], name, house)).toEqual({ want: one.want * two.want, hands: one.hands * two.hands, stops: true, stoppedBy: 'under_siege' });
    expect(crisesActOn([], name, house)).toEqual({ want: 1, hands: 1, stops: false, stoppedBy: null });
  });
  it('a migration reads its direction in either spelling', () => {
    const [name, house] = ['Accommodation', "Travelers' inn"];
    const [out, inn] = [MIGRATION_SERVICES.departures.rooms ?? null, MIGRATION_SERVICES.arrivals.rooms ?? null];
    expect(out).not.toEqual(inn);
    for (const d of ['departures', 'exodus']) expect(crisisActOn('mass_migration', name, house, d)).toEqual(out);
    for (const d of ['arrivals', 'influx', undefined]) expect(crisisActOn('mass_migration', name, house, d)).toEqual(inn);
  });
});
