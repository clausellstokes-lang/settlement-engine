/** @vitest-environment jsdom */
/**
 * refusedForcesShown.test.jsx — FORCED-A (2) (the chair's ruling of 2026-12-05 on the owner's question): A HOUSE THE USER
 * REQUIRED AND THE WORLD REFUSED IS SAID ON THE OWNER'S INSTITUTIONS TAB, read from the record's own judgment (the one the
 * history page stores), with the reason only where the record states it; and a house excluded that a tier-keyed require
 * kept is said as kept. A players' page prints none of it.
 * On FAITH's shapes: a forced Wizard's tower where magic does not exist; a forced Shipyard on plains with a road route; and
 * P2, a tier-keyed require beside an `all::` exclude of the same house.
 */
import React from 'react';
import { describe, it, expect, afterEach, beforeAll } from 'vitest';
import { render, cleanup } from '@testing-library/react';
import InstitutionsTab from '../../src/components/new/tabs/InstitutionsTab.jsx';
import { refusedForcesOf, REFUSED_FORCE_REASONS } from '../../src/domain/display/refusedForcesShown.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { institutionalCatalog } from '../../src/data/institutionalCatalog.js';
import { toPublicSafe } from '../../src/domain/display/publicSafe.js';
import { projectShareVeil, writeShareVeil } from '../../src/domain/display/galleryVeil.js';

/** The catalogue shelf a house stands on at a tier. @param {string} tier @param {string} name */
const shelfOf = (tier, name) => /** @type {string} */ (Object.entries(/** @type {any} */ (institutionalCatalog)[tier]).find(([, v]) => v && v[name])?.[0]);
/** A city born with one house required. @param {string} seed @param {string} name @param {object} extra */
const forced = (seed, name, extra) => generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, settType: 'city', ...extra,
  _institutionToggles: { [`city::${shelfOf('city', name)}::${name}`]: { require: true } } }), null, { seed, customContent: {} });
const partyLink = (/** @type {any} */ record) => projectShareVeil(toPublicSafe(record), writeShareVeil(null, []));

/** @type {Record<string, any>} */ const T = {};
beforeAll(async () => {
  if (typeof window !== 'undefined' && !window.matchMedia) {
    window.matchMedia = /** @type {any} */ (() => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} }));
  }
  await loadGenerationLawPayloads();
  T.magic = forced('forced-a-magic-0', "Wizard's tower", { magicExists: false });
  T.ship = forced('forced-a-ship-0', 'Shipyard', { terrainType: 'plains', tradeRouteAccess: 'road' });
  T.placed = forced('forced-a-placed-0', "Wizard's tower", { magicExists: true });
  T.kept = generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, settType: 'city', magicExists: true, _institutionToggles: {
    [`city::${shelfOf('city', "Wizard's tower")}::Wizard's tower`]: { require: true },
    [`all::${shelfOf('city', "Wizard's tower")}::Wizard's tower`]: { allow: false, require: false, forceExclude: true },
  } }), null, { seed: 'forced-a-kept-0', customContent: {} });
  T.plain = generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, settType: 'city' }), null, { seed: 'forced-a-plain-0', customContent: {} });
}, 300000);
afterEach(() => cleanup());

describe('FORCED-A (2): a refused force is said on the owner\'s Institutions tab', () => {
  it('THE LEAF: each refused house, from the record\'s judgment, with the reason the record states', () => {
    expect(T.magic.institutions.some((/** @type {any} */ i) => i.name === "Wizard's tower"), 'anti-vacuity: the world refused it').toBe(false);
    expect(refusedForcesOf(T.magic)).toEqual([{ name: "Wizard's tower", kind: 'notPlaced', reason: 'magic', line: "Not placed: Wizard's tower. This world has no working magic." }]);
    expect(T.ship.institutions.some((/** @type {any} */ i) => i.name === 'Shipyard'), 'anti-vacuity: the world refused it').toBe(false);
    expect(refusedForcesOf(T.ship)).toEqual([{ name: 'Shipyard', kind: 'notPlaced', reason: 'water', line: 'Not placed: Shipyard. This settlement has no sea access.' }]);
    // P2: the tier-keyed require kept the house the `all::` key excluded; said once, as kept
    expect(T.kept.institutions.some((/** @type {any} */ i) => i.name === "Wizard's tower"), 'anti-vacuity: the require kept it').toBe(true);
    expect(refusedForcesOf(T.kept)).toEqual([{ name: "Wizard's tower", kind: 'kept', reason: null, line: "Kept although excluded: Wizard's tower." }]);
    // a force the world honoured, and a town with no force: nothing to say
    expect(T.placed.institutions.some((/** @type {any} */ i) => i.name === "Wizard's tower"), 'anti-vacuity: the force was honoured').toBe(true);
    expect(refusedForcesOf(T.placed)).toEqual([]);
    // THE CHAIR'S QUESTION (measured): the owner takes a placed required house off the roster AFTER the birth (an event's
    // removal, domain/events/mutateEntities.js): the line is the bare one, since the world's law admits the house here
    const removed = { ...T.placed, institutions: T.placed.institutions.filter((/** @type {any} */ i) => i.name !== "Wizard's tower") };
    expect(refusedForcesOf(removed)).toEqual([{ name: "Wizard's tower", kind: 'notPlaced', reason: null, line: "Not placed: Wizard's tower." }]);
    expect(refusedForcesOf(T.plain)).toEqual([]);
    expect(refusedForcesOf(null)).toEqual([]);
    expect(Object.keys(REFUSED_FORCE_REASONS)).toEqual(['magic', 'water', 'law']);
  });

  it('THE OWNER\'S PAGE says it once, beside the houses; A PLAYERS\' PAGE (the party link\'s record, and the tab as shared) says none of it', () => {
    for (const [town, line] of /** @type {Array<[any, string]>} */ ([[T.magic, "Not placed: Wizard's tower. This world has no working magic."], [T.ship, 'Not placed: Shipyard. This settlement has no sea access.'], [T.kept, "Kept although excluded: Wizard's tower."]])) {
      const owner = render(<InstitutionsTab settlement={town} />);
      expect(owner.getByTestId('institutions-refused-forces').textContent).toBe(line);
      cleanup();
      for (const shared of [town, partyLink(town)]) {
        const players = render(<InstitutionsTab settlement={shared} publicDossier />);
        expect(players.getByTestId('institutions-stack'), 'anti-vacuity: the players\' page renders its houses').toBeTruthy();
        expect(players.queryByTestId('institutions-refused-forces')).toBeNull(); // anchored: the stack above is the same render
        expect(/Not placed:|Kept although excluded:/.test(players.container.textContent)).toBe(false); // anchored: the stack above is the same render
        cleanup();
      }
    }
    const plain = render(<InstitutionsTab settlement={T.plain} />);
    expect(plain.getByTestId('institutions-stack')).toBeTruthy();
    expect(plain.queryByTestId('institutions-refused-forces')).toBeNull(); // anchored: the stack above is the same render
  });
});
