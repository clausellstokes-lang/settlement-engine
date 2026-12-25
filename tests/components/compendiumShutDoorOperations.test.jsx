/** @vitest-environment jsdom */
/**
 * compendiumShutDoorOperations.test.jsx: WHILE A DOOR IS SHUT ITS OPERATIONS DO NOT PRINT IN THE COMPENDIUM, on the
 * Operations tab and in the A to Z alike, nor in the Compendium's search or in a count that names them; THEY COME BACK
 * WITH THE DOOR (the nineteenth chair's ruling N-122 point 5 (b); PLAIN LAST 1, unit 3, 2026-12-14).
 *
 * The 79 are PLAIN REST 3's count less one (80 until 2026-12-25), read here from the one list beside the doors' record
 * (src/lib/underDevelopmentOperations.js). With the doors as the registry has them, none of the 79 prints and each of
 * the other operations prints. With one door opened by the one helper (tests/helpers/openDoors.js), that door's
 * operations print again and the other doors' stay out.
 */
import { afterEach, describe, expect, test, vi } from 'vitest';
// RE-AIMED (CURES AFTER 16, item (32)): the Compendium's Operations section is hidden as the build stands
// (lib/compendiumOperationsGate.js compendiumOperationsShown; its HIDDEN branch is held by tests/ui/compendiumOperationsHidden.test.jsx).
// This file reads the section drawn: the build's switch is set on before the modules load (the search index is built at
// load), and again before each case where the file clears its stubs; every assertion is as it was.
vi.hoisted(() => { vi.stubEnv('VITE_COMPENDIUM_OPERATIONS_SHOWN', 'true'); });
import { cleanup, render } from '@testing-library/react';

const H = vi.hoisted(() => ({ open: /** @type {string[]} */ ([]) }));
vi.mock('../../src/lib/underDevelopment.js', async (importOriginal) => {
  const actual = await importOriginal();
  const { openDoors } = await import('../helpers/openDoors.js');
  return { ...actual, doorClosed: (name) => openDoors(actual, H.open).doorClosed(name) };
});
vi.mock('../../src/hooks/useIsMobile.js', () => ({ default: () => false, getIsMobile: () => false }));

import { OperationsHub } from '../../src/components/compendium/RegistryHubs.jsx';
import { AtoZIndex } from '../../src/components/compendium/CompendiumDashboard.jsx';
import { searchCompendium } from '../../src/domain/compendium/searchIndex.js';
import { slug } from '../../src/components/compendium/registrySlug.js';
import { COMPENDIUM_DATA as CD } from '../../src/domain/compendium/generated/compendiumData.generated.js';
import { DOOR } from '../../src/lib/underDevelopment.js';
import { DOOR_OPERATIONS } from '../../src/lib/underDevelopmentOperations.js';

afterEach(() => { cleanup(); H.open = []; });

const SHUT = new Set(Object.values(DOOR_OPERATIONS).flat());
const ALL = CD.operations.entries;
const OPEN_ONES = ALL.filter((o) => !SHUT.has(o.opType));

/** The opTypes whose cards the Operations tab draws. */
const cardsOnTab = () => {
  const { container } = render(<OperationsHub />);
  const ids = [...container.querySelectorAll('[id^="op-"]')].map((el) => el.id);
  const text = container.textContent;
  cleanup();
  return { ids: new Set(ids), text };
};
/** The A to Z's operation links, by their anchor. */
const linksInAtoZ = () => {
  const { container } = render(<AtoZIndex onNavigate={() => {}} />);
  const hrefs = [...container.querySelectorAll('a[href*="#op-"]')].map((a) => a.getAttribute('href').split('#')[1]);
  cleanup();
  return new Set(hrefs);
};
const anchor = (o) => `op-${slug(o.opType)}`;

describe('the shut doors\' operations, in the Compendium', () => {
  test('anti-vacuity: 79 operations of the shut doors, every one of them in the Compendium\'s data', () => {
    expect(SHUT.size).toBe(79); // 80 until 2026-12-25: the archive's import went with the account's file
    const ids = new Set(ALL.map((o) => o.opType));
    expect([...SHUT].filter((op) => !ids.has(op))).toEqual([]);
    expect(OPEN_ONES.length).toBeGreaterThan(0);
  });

  test('with the doors shut: none of the 79 prints on the Operations tab or in the A to Z; each of the others does', () => {
    const tab = cardsOnTab();
    const az = linksInAtoZ();
    const shutPrinted = ALL.filter((o) => SHUT.has(o.opType) && (tab.ids.has(anchor(o)) || az.has(anchor(o)))).map((o) => o.opType);
    expect(shutPrinted, 'an operation of a shut door prints').toEqual([]);
    const openMissing = OPEN_ONES.filter((o) => !tab.ids.has(anchor(o)) || !az.has(anchor(o))).map((o) => o.opType);
    expect(openMissing, 'an operation of no shut door is missing').toEqual([]);
    expect(tab.text, 'the tab\'s count names only what it prints').toContain(`${OPEN_ONES.length} operations`);
  });

  test('with the doors shut: the Compendium\'s search finds none of the 79', () => {
    const found = ALL.filter((o) => SHUT.has(o.opType))
      .filter((o) => searchCompendium(o.label).some((r) => r.anchor === anchor(o)))
      .map((o) => o.opType);
    expect(found).toEqual([]);
    const probe = OPEN_ONES[0];
    expect(searchCompendium(probe.label).some((r) => r.anchor === anchor(probe)), 'anti-vacuity: an open operation is found').toBe(true);
  });

  test('one door opened: its operations print again, and the other doors\' stay out', () => {
    H.open = [DOOR.CUSTOM_CONTENT];
    const tab = cardsOnTab();
    const az = linksInAtoZ();
    const back = DOOR_OPERATIONS[DOOR.CUSTOM_CONTENT];
    const absent = back.filter((op) => !tab.ids.has(`op-${slug(op)}`) || !az.has(`op-${slug(op)}`));
    expect(absent, 'an operation of the opened door is still missing').toEqual([]);
    const still = [...DOOR_OPERATIONS[DOOR.REALM], ...DOOR_OPERATIONS[DOOR.SHARE_MAPS]]
      .filter((op) => tab.ids.has(`op-${slug(op)}`) || az.has(`op-${slug(op)}`));
    expect(still, 'an operation of a door still shut prints').toEqual([]);
    expect(tab.text).toContain(`${OPEN_ONES.length + back.length} operations`);
  });
});
