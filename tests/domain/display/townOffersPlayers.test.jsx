/** @vitest-environment jsdom */
// BH-5: the players' page prints a derived row only from what the shared page itself shows. The page's record is
// built as the party link builds it (the public projection, then the share's veil); a row is derived from that
// record, under a house that prints a row of its own there, and a criminal row only beside a criminal row there.
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { toPublicSafe } from '../../../src/domain/display/publicSafe.js';
import { projectShareVeil, writeShareVeil } from '../../../src/domain/display/galleryVeil.js';
import { entityIdFor } from '../../../src/domain/dossier/entityLinks.js';
import { servicesShownOf, townOffersOf } from '../../../src/domain/display/townOffers.js';
import { ServicesTab } from '../../../src/components/new/tabs/ServicesTab.jsx';
import { expectAbsentWithAnchor } from '../../helpers/anchoredNegatives.js';

afterEach(cleanup);

const row = (name, institution) => ({ name, desc: `${name}.`, institution });
const CHAPTER = { name: "Thieves' guild chapter", category: 'Criminal' };
const COLLEGE = { name: 'Bardic college', category: 'Entertainment' };
const SCRIBE = { name: 'Scroll scribe', category: 'Information' };

/** The owner's record: a city with a thieves' chapter, a bardic college and a scroll scribe, each printing a row. */
const owner = () => ({
  name: 'Testford',
  tier: 'city',
  config: { priorityMagic: 60 },
  institutions: [{ ...CHAPTER }, { ...COLLEGE }, { ...SCRIBE }],
  availableServices: {
    criminal: [row('Theft coordination', CHAPTER.name)],
    entertainment: [row('Performance', COLLEGE.name)],
    // the chapter also prints a lawful row, so a criminal row is held back by its own rule, not by an empty house
    information: [row('Document writing', SCRIBE.name), row('Rumour trading', CHAPTER.name)],
  },
});

/** The players' page of the owner's record under the share's deltas. @param {Array<{address: string, hidden: boolean}>} deltas */
const pageOf = (deltas = []) => projectShareVeil(toPublicSafe(owner()), writeShareVeil({}, deltas));
const shownNames = (rec) => Object.values(servicesShownOf(rec, { audience: 'player' }) || {}).flat().map((r) => r.name);
const idOf = (inst) => entityIdFor('institution', inst);
/** Every part of a house shown, and the criminal services category shown. */
const SHOW_CHAPTER = [
  { address: `card:institution:${idOf(CHAPTER)}`, hidden: false },
  ...['description', 'function', 'services', 'people'].map((f) => ({ address: `field:institution:${idOf(CHAPTER)}:${f}`, hidden: false })),
];
const SHOW_CRIMINAL_SERVICES = { address: 'block:services.criminal', hidden: false };

describe('the players\' page', () => {
  it('under the default share: the scribe\'s scrolls and the college\'s performer print; the thief does not', () => {
    const names = shownNames(pageOf());
    expect(names).toContain('Spell scrolls');
    expect(names).toContain('Performer hire');
    expectAbsentWithAnchor(names, 'Thief hire', 'Performer hire');
    // the same rule on the owner's own record prints the thief
    expect(shownNames(owner())).toContain('Thief hire');
  });

  it('a house whose services the share hides gets no derived row', () => {
    const page = pageOf([{ address: `field:institution:${idOf(COLLEGE)}:services`, hidden: true }]);
    const names = shownNames(page);
    expect(names).toContain('Spell scrolls');
    expectAbsentWithAnchor(names, 'Performer hire', 'Spell scrolls');
    expectAbsentWithAnchor(townOffersOf(page).map((r) => r.name), 'Performer hire', 'Spell scrolls');
  });

  it('a criminal house shown with the criminal services category still hidden gets no criminal row', () => {
    const page = pageOf(SHOW_CHAPTER);
    expect(page.institutions.map((i) => i.name)).toContain(CHAPTER.name);
    expect(shownNames(page)).toContain('Rumour trading');
    expectAbsentWithAnchor(shownNames(page), 'Thief hire', 'Rumour trading');
  });

  it('a criminal house and the criminal services category both shown: the thief prints', () => {
    expect(shownNames(pageOf([...SHOW_CHAPTER, SHOW_CRIMINAL_SERVICES]))).toContain('Thief hire');
  });

  it('the players\' Services tab prints what the page derives, and nothing the share hides', () => {
    const page = pageOf([{ address: `field:institution:${idOf(COLLEGE)}:services`, hidden: true }]);
    const { container } = render(<ServicesTab services={page.availableServices} settlement={page} playerView publicDossier />);
    const text = container.textContent || '';
    expect(text).toContain('Spell scrolls');
    expectAbsentWithAnchor(text, 'Performer hire', 'Spell scrolls');
    expectAbsentWithAnchor(text, 'Thief hire', 'Spell scrolls');
  });
});
