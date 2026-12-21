/**
 * @vitest-environment jsdom
 *
 * LOOK 1, row L1 (the census's owner sheet, rows i-14 and i-15: "Military/Guard" at #a0762a on the page's paper, 3.62
 * to 1): a door to a thing of the town drawn with no ink of its caller's takes the house's quiet ink #6b5340 (6.31 to 1),
 * not the gold; a caller's own ink still wins.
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
  it('is drawn in #6b5340, its underline in the same ink at half, never the gold', () => {
    const { container } = render(<Harness><EntityLink id={factionIdFromName('Military/Guard')} type="faction" fallback="Military/Guard" /></Harness>);
    const door = container.querySelector('button[data-entity-type="faction"]');
    expect(door, 'anchored: the door is drawn').toBeTruthy();
    expect(door.textContent).toBe('Military/Guard');
    expect(door.style.color).toBe('rgb(107, 83, 64)');
    expect(door.style.textDecorationColor).toBe('rgba(107, 83, 64, 0.5)');
  });
  it("a caller's own ink still wins", () => {
    const { container } = render(<Harness><EntityLink id={factionIdFromName('Military/Guard')} type="faction" fallback="Military/Guard" style={{ color: 'rgb(1, 2, 3)' }} /></Harness>);
    expect(container.querySelector('button[data-entity-type="faction"]').style.color).toBe('rgb(1, 2, 3)');
  });
});
