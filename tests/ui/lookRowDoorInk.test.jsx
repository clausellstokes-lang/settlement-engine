/**
 * @vitest-environment jsdom
 *
 * LOOK 1, row L1 (the census's owner sheet, rows i-14 and i-15: "Military/Guard" at #a0762a on the page's paper, 3.62
 * to 1): a door to a thing of the town drawn with no ink of its caller's takes its sentence's ink over one thin line in the
 * quiet ink (6.31 to 1; the owner's words of 2026-12-22), not the gold; a caller's own ink still wins.
 */
import React from 'react';
import { describe, it, expect, afterEach } from 'vitest';
import { render, cleanup } from '@testing-library/react';
import { DossierEntityContext } from '../../src/components/dossier/DossierEntityContext.jsx';
import { useDossierEntityNav } from '../../src/components/dossier/useNavigateToEntity.js';
import EntityLink from '../../src/components/primitives/EntityLink.jsx';
import { factionIdFromName } from '../../src/lib/entities.js';

afterEach(cleanup);

const settlement = {
  id: 'settlement.ashford',
  name: 'Ashford',
  npcs: [],
  powerStructure: { factions: [{ faction: 'Military/Guard', power: 60, desc: 'The watch.' }] },
};

function Harness({ children }) {
  const value = useDossierEntityNav(settlement, () => {}, [{ id: 'power' }]);
  return <DossierEntityContext.Provider value={value}>{children}</DossierEntityContext.Provider>;
}

describe('a door with no ink of its caller (L1)', () => {
  it('stands in the ink of its sentence with the one clear line in the quiet ink under it, never the gold', () => {
    const { container } = render(<Harness><EntityLink id={factionIdFromName('Military/Guard')} type="faction" fallback="Military/Guard" /></Harness>);
    const door = container.querySelector('[role="link"][data-entity-type="faction"]');
    expect(door, 'anchored: the door is drawn').toBeTruthy();
    expect(door.textContent).toBe('Military/Guard');
    expect(door.style.color).toBe('inherit'); // RE-AIMED (LINKS 1): the one link form (lookLink.js), old #6b5340
    expect(door.style.textDecorationColor).toBe('var(--_ink-secondary)');
  });
  it("a caller's own ink still wins", () => {
    const { container } = render(<Harness><EntityLink id={factionIdFromName('Military/Guard')} type="faction" fallback="Military/Guard" style={{ color: 'rgb(1, 2, 3)' }} /></Harness>);
    expect(container.querySelector('[role="link"][data-entity-type="faction"]').style.color).toBe('rgb(1, 2, 3)');
  });
});
