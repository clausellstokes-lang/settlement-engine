/** @vitest-environment jsdom */
/**
 * houseNamesPrimitives.test.jsx - NAMES BUILD 1, unit 2 (CN-4), batch `src/components/primitives`: THE TWO PRIMITIVES THAT
 * PRINT A HOUSE'S NAME READ THE DOOR, handed the record their caller hands (the chair's N-8 point 4 (a) and (b); N-16 point
 * 4 (a): on a reader's page the door is handed the record the page is handed and nothing else).
 *
 * REDS WHEN: `InstitutionLink` (its label) or `EntityLink` (a door to a house, resolved or not) prints "Druid Circle" in a
 * town of the five, where the door's one row prints "Grove Circle"; or prints anything but "Druid Circle" in a town of the
 * six or for a record that names no culture; or `EntityLink` handed no record prints anything but the seam's label.
 */
import { afterEach, describe, expect, test } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import InstitutionLink from '../../src/components/primitives/InstitutionLink.jsx';
import EntityLink from '../../src/components/primitives/EntityLink.jsx';
import { DossierEntityContext } from '../../src/components/dossier/DossierEntityContext.jsx';

afterEach(cleanup);

/** @param {string | null} culture */
const townOf = (culture) => ({ ...(culture ? { config: { culture } } : {}), institutions: [{ name: 'Druid Circle', category: 'Religious' }] });
// RE-AIMED 2026-12-14 by NAMES ROWS B 1 (COMMON point 16 (a), N-96): the Germanic-inspired "Druid Circle" row is built (N-39 point 3 (e)), so a town of it prints "Grove Circle": the pin moved by exactly its ruled cell.
// RE-AIMED 2026-12-22 (RUN 2, row 392): the house prints in sentence case, "Grove circle" and "Druid circle"; the stored name is unchanged, and the word that may not print is refused in either case.
const CASES = /** @type {const} */ ([['south_asian', 'Grove circle'], ['steppe', 'Grove circle'], ['mixed', 'Grove circle'], ['germanic', 'Grove circle'], [null, 'Druid circle']]);

/** @param {any} record @param {any} index */
const linkIn = (record, index) => render(
  <DossierEntityContext.Provider value={{ index, navigateToEntity: () => {}, scope: null }}>
    <EntityLink id="institution.druid_circle" type="institution" fallback="Druid Circle" record={record} />
  </DossierEntityContext.Provider>,
).container.textContent;

describe('unit 2, the primitives: a house\'s name through the door', () => {
  test.each(CASES)('InstitutionLink in a town of culture %s prints "%s"', (culture, word) => {
    const town = townOf(culture);
    const { container } = render(<InstitutionLink name="Druid Circle" settlement={town} />);
    expect(container.textContent).toBe(word);
  });

  test.each(CASES)('EntityLink to a house, resolved and unresolved, in a town of culture %s prints "%s"', (culture, word) => {
    const town = townOf(culture);
    expect(linkIn(town, { resolve: () => ({ type: 'institution', currentName: 'Druid Circle' }) })).toBe(word);
    cleanup();
    expect(linkIn(town, null)).toBe(word);
  });

  test('EntityLink handed no record prints the seam\'s label, as before', () => {
    expect(linkIn(undefined, { resolve: () => ({ type: 'institution', currentName: 'Merchant guilds (15-40)' }) })).toBe('Merchant guilds');
    cleanup();
    expect(linkIn(undefined, null)).toBe('Druid circle');
  });
});
