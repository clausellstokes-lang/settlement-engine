/**
 * @vitest-environment jsdom
 *
 * tests/ui/institutionLink.test.jsx: A HOUSE'S NAME IS THE ONE INLINE LINK TO ITS OWN ENTRY (LINKS 2, point B). Before it, the
 * press opened a small page of the house (`InstitutionCard.jsx`, gone); the honesty gate stands: a name with no house in the
 * roster, or a house this reader may not open, is plain words, never a dead link.
 */
import { describe, test, expect, afterEach, vi } from 'vitest';
import { render, cleanup, screen, fireEvent } from '@testing-library/react';
import InstitutionLink from '../../src/components/primitives/InstitutionLink.jsx';
import { DossierEntityContext } from '../../src/components/dossier/DossierEntityContext.jsx';
import { buildDossierEntityIndex } from '../../src/domain/dossier/entityLinks.js';
import { mentionScopeFor } from '../../src/domain/dossier/linkMentions.js';

afterEach(cleanup);

const mill = { id: 'inst_mill', name: 'Mill', priorityCategory: 'economy', tags: ['food'], catalogId: 'mill' };
const guilds = { id: 'inst_guilds', name: 'Merchant guilds (15-40)' };
const settlement = { institutions: [mill, guilds], powerStructure: { factions: [{ faction: 'Merchants', category: 'economy', power: 10 }] } };
const onPage = (/** @type {any} */ node, tabs = ['institutions', 'services', 'power']) => {
  const navigateToEntity = vi.fn();
  const view = render(
    <DossierEntityContext.Provider value={/** @type {any} */ ({ index: buildDossierEntityIndex(settlement), navigateToEntity, scope: mentionScopeFor(settlement, { tabs }) })}>{node}</DossierEntityContext.Provider>,
  );
  return { ...view, navigateToEntity };
};

describe('InstitutionLink', () => {
  test('a house\'s name goes to the house\'s own entry, and opens nothing in the tab\'s place', () => {
    const { container, navigateToEntity } = onPage(<InstitutionLink name="Mill" settlement={settlement} />);
    const link = screen.getByRole('link', { name: 'Go to Mill' });
    expect(link.getAttribute('aria-haspopup')).toBeNull();
    const before = container.innerHTML;
    fireEvent.click(link);
    expect(navigateToEntity.mock.calls).toEqual([['inst_mill']]);
    expect(container.innerHTML).toBe(before);
  });

  test('a power\'s name that stands for a house goes to that house, in its own words', () => {
    const { navigateToEntity } = onPage(<InstitutionLink name="Merchants" settlement={settlement}>Merchants</InstitutionLink>);
    fireEvent.click(screen.getByRole('link', { name: 'Go to Merchants' }));
    expect(navigateToEntity.mock.calls).toEqual([['inst_guilds']]);
  });

  test('a house object is taken as it is handed', () => {
    onPage(<InstitutionLink institution={mill} settlement={settlement} />);
    expect(screen.getByRole('link', { name: 'Go to Mill' })).toBeTruthy();
  });

  test('honesty gate: a name of no house, and a house this reader has no page for, are plain words', () => {
    onPage(<InstitutionLink name="Ghost Council" settlement={settlement} />);
    expect(screen.queryByRole('link')).toBeNull();
    expect(screen.getByText('Ghost Council')).toBeTruthy();
    cleanup();
    onPage(<InstitutionLink name="Mill" settlement={settlement} />, ['services']);
    expect(screen.queryByRole('link')).toBeNull();
    expect(screen.getByText('Mill')).toBeTruthy();
  });
});
