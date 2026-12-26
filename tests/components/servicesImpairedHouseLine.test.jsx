/**
 * @vitest-environment jsdom
 *
 * servicesImpairedHouseLine.test.jsx — DS-SUP-3's SECOND LENS, JOINED TO ITS ROW
 * (owner order 2026-09-19: "some other sections need the same adjustment" — the
 * adjustment the Defense tab already has).
 *
 * ── THE DEFECT ───────────────────────────────────────────────────────────────
 * `services.catalogStanding` draws TWO lenses of DS-SUP-3. Lens A is about the
 * CATALOG — where the town stands against what a place its rung is expected to
 * keep — and frames the catalog correctly. Lens B names ONE HOUSE, by name
 * (`{institution}`, filled from ServicesTab's own impairment sets), and it
 * printed in the same paragraph at the TOP of the tab: a sentence about a
 * particular building, a screen and a half above the row that building's service
 * sits on, leaving the reader to pair the two by searching for a name. That is
 * the shape the owner reported on the Defense tab's threat sentences, and the
 * cure there is the model: the sentence renders UNDER the row it is about.
 *
 * ── WHAT IS PINNED, AND WHY BOTH HALVES ──────────────────────────────────────
 * PRESENCE alone would pass if the sentence were rendered twice; ABSENCE alone
 * would pass if the desk fell silent and the page printed nothing anywhere. So
 * the arms are: the sentence reaches the reader EXACTLY ONCE, inside the joined
 * element; and the POSITION paragraph, proven live by lens A, does not carry it.
 *
 * ⚠ THE SENTENCES ARE COMPUTED THROUGH THE SHIPPED READ PATH, never written out
 * (tests/helpers/drawnProse.js, and `tests/lint/proseDrawnAnchors.walker.test.js`
 * refuses a literal). Which member a pool draws is a function of the seed and the
 * draw rule, so a literal anchor reds on a re-index while the thing it guards is
 * perfectly well.
 */
import { afterEach, describe, expect, test } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';

import { DossierEntityContext } from '../../src/components/dossier/DossierEntityContext.jsx';
import { buildDossierEntityIndex } from '../../src/domain/dossier/entityLinks.js';
import { ServicesTab } from '../../src/components/new/tabs/ServicesTab.jsx';
import { deriveNotableAbsences } from '../../src/domain/display/servicesDisplay.js';
import {
  impairedServicePoolKey, serviceCatalogPoolKey,
} from '../../src/domain/display/stateProse/economyStateProse.js';
import { drawnMember, poolMemberTexts } from '../helpers/drawnProse.js';
import { factsOf } from '../../src/domain/facts/factsOf.js';
import { expectAbsentWithAnchor } from '../helpers/anchoredNegatives.js';
import { pickKeyOf } from '../../src/domain/display/pickKey.js'; // point 124: the desk's draw key

afterEach(cleanup);

const SEED = 'impairburg-1';
const HOUSE = 'Blacksmith'; // one whose services depend on what it works with
const TOWN = 'Impairburg';

/**
 * ⚠ THE CATALOG IS A MAP, NOT A LIST OF KEYS. `deriveNotableAbsences(tier, map)`
 * asks `Array.isArray(map[k]) && map[k].length` of each expected category, so a
 * fixture that handed it an ARRAY of category names would read EVERY category as
 * missing and the catalog lens would draw the food-gap pool for a town with a
 * tavern. The same object is the tab's `services` prop, so the desk's reading and
 * the rendered catalog are one catalog rather than two that happen to agree.
 *
 * A town tier expects food, healing, equipment, information and lodging; this one
 * keeps three of the five: with one kind missing no line is drawn (ROUND 2, trade 5), and with two the catalogue's own is.
 */
const SERVICES = Object.freeze({
  equipment: [
    { name: 'Smith', institution: HOUSE },
    { name: 'Wheelwright', institution: 'The Wheel Yard' },
  ],
  food: [{ name: 'Tavern' }],
  healing: [{ name: 'Herbalist' }],
});

/**
 * A town whose smithy is open and short of what it works with. The dependency is
 * `critical`, and its good stands on no list of what comes in, so `supplyShown.js` calls the institution
 * short; the service names the blacksmith as its institution — the join key.
 */
function settlement() {
  return {
    id: 'settlement.impairburg',
    _seed: SEED,
    name: TOWN,
    tier: 'town',
    config: { tradeRouteAccess: 'road' },
    availableServices: SERVICES,
    institutions: [
      { name: HOUSE, category: 'economy', priorityCategory: 'economy' },
    ],
    economicState: {
      tradeDependencies: [{
        institution: HOUSE,
        resource: 'iron',
        impact: 'The ore road is cut at the pass.',
        severity: 'critical',
        affectedServices: ['Smith'],
      }],
    },
  };
}

/**
 * The two sentences this position draws, through the shipped read path.
 *
 * 2026-11-15 (BAR2-CLOSE-SWEEP-B): the spec passes the facts the desk passes (`factsOf`, as
 * `economyStateProse` hands in through `factsAnswered.js`). BAR2-CORPUS batch 1 (d89e61aac,
 * C2273) declared `no crisis: under_siege` on DS-SUP-3 "ONE EXPECTED CATEGORY MISSING" v2, so the
 * pool now declares fact atoms and a read with no facts draws nothing (drawnProse.js cause 5).
 */
function drawnPair(s) {
  const shared = {
    // point 124: drawn on the desk's own key, the town's pick key (its id `settlement.impairburg`; SEED where none)
    leaf: 'economy', blockId: 'DS-SUP-3', seed: pickKeyOf(s, SEED), audience: 'dm',
    slots: { settlement: TOWN, institution: HOUSE },
    facts: factsOf(s),
  };
  return {
    catalog: drawnMember({
      ...shared,
      poolKey: serviceCatalogPoolKey(deriveNotableAbsences(s.tier, s.availableServices), s.tier),
    }),
    impaired: drawnMember({ ...shared, poolKey: impairedServicePoolKey(HOUSE) }),
  };
}

const renderTab = (s) => render(
  <ServicesTab services={SERVICES} settlement={s} narrativeNote={null} />,
);

describe('ServicesTab — the impaired house is named where its row is', () => {
  test('the fixture really produces an impaired house (the join has a subject)', () => {
    // ⛔ WITHOUT THIS, EVERY ARM BELOW IS ABOUT A TOWN WITH NOTHING WRONG WITH IT.
    // `supplyShown.js` is what turns the need into the state, and
    // a shape change there would make the join silent and the negatives vacuous.
    expect(impairedServicePoolKey(HOUSE)).toBe('A CATEGORY PRESENT BUT ITS CHAIN IMPAIRED');
    const { impaired, catalog } = drawnPair(settlement());
    expect(catalog.length).toBeGreaterThan(0);
    expect(impaired.length).toBeGreaterThan(0);
    expect(impaired).not.toBe(catalog); // anchored: both are non-empty drawn members of the same block, proven on the two lines above; two lenses that drew one sentence would make the join untestable.

    // ⛔ THE POOL IS ABOUT THE HOUSE; THE DRAWN MEMBER NEED NOT SAY SO, AND AN ARM
    // THAT DEMANDED IT WAS WRONG RATHER THAN STRICT. Of this pool's three variants
    // two name `{institution}` and the `[street]` one deliberately does not ("The
    // house is still there and cannot do half of what it is known for…") — a
    // perfectly good sentence about a house the ROW names. Asserting the drawn text
    // carried the name made the arm a function of the seed, which is exactly the
    // brittleness tests/helpers/drawnProse.js exists to remove. The real claim is
    // that this pool is the one whose subject is a named house AND that this slot
    // bag can fill it, and that is a property of the POOL, not of the draw.
    const members = poolMemberTexts({
      leaf: 'economy', blockId: 'DS-SUP-3', seed: SEED, audience: 'dm',
      poolKey: impairedServicePoolKey(HOUSE),
      slots: { settlement: TOWN, institution: HOUSE },
    });
    expect(
      members.some((text) => text.includes(HOUSE)),
      'no member of the impaired-house pool names the house — the `{institution}` slot is unfilled '
      + 'or the pool key resolves somewhere else, and the join below would be about nothing',
    ).toBe(true);
    expect(members).toContain(impaired); // the drawn member is one of this pool's own

    renderTab(settlement());
    expect(screen.getByText('Smith'), 'the impaired service row does not render').toBeTruthy();
  });

  test('the sentence reaches the reader EXACTLY ONCE, inside the joined element', () => {
    const s = settlement();
    const { impaired } = drawnPair(s);
    renderTab(s);
    const found = screen.getAllByText(impaired);
    expect(found, 'the impaired-house sentence is printed more than once, or not at all').toHaveLength(1);
    expect(
      found[0].closest('[data-testid="services-impaired-house-line"]'),
      'the sentence renders somewhere other than the row it was joined to',
    ).toBeTruthy();
  });

  test('it renders UNDER the impaired house\'s own row, not above the list', () => {
    const s = settlement();
    const { impaired } = drawnPair(s);
    renderTab(s);
    const joined = screen.getByTestId('services-impaired-house-line');
    const row = screen.getByText('Smith');
    // The joined element follows the row in document order, and both sit in the
    // same category list — which is what "under its row" means in the DOM.
    expect(
      row.compareDocumentPosition(joined) & Node.DOCUMENT_POSITION_FOLLOWING,
      'the sentence does not follow the row it is about',
    ).toBeTruthy();
    expect(joined.textContent).toContain(impaired);
  });

  test('it is OUTSIDE every control — nothing lengthens a button\'s accessible name', () => {
    // The Defense idiom's own constraint: the sentence sits in the card, not in
    // the toggle, so no reader hears a paragraph read out as a button's name.
    const s = settlement();
    const { impaired } = drawnPair(s);
    render(
      <DossierEntityContext.Provider value={{ index: buildDossierEntityIndex(s), navigateToEntity: () => {} }}>
        <ServicesTab services={SERVICES} settlement={s} narrativeNote={null} />
      </DossierEntityContext.Provider>,
    );
    const joined = screen.getByTestId('services-impaired-house-line');
    expect(joined.closest('button'), 'the sentence is inside a control').toBeNull();
    // RE-AIMED 2026-12-22 (RUN 2, the owner's words of 2026-12-22: no fold on a settlement's page, and a name is a link): the groups'
    // heads fold no more, so the page's controls are the houses' names, live where the dossier hands its index as here
    const controls = [...screen.queryAllByRole('link'), ...screen.queryAllByRole('button')];
    expect(controls.length, 'the tab rendered no controls, so the exclusion below is vacuous').toBeGreaterThan(0);
    for (const control of controls) {
      // anchored: the sentence is proven present in the joined element above and the control list is proven non-empty on the line above, so an empty text or a vanished sentence cannot pass this.
      expect(`${control.getAttribute('aria-label') || ''} ${control.textContent || ''}`, 'a control now reads the corpus sentence aloud').not.toContain(impaired);
    }
  });

  test('the POSITION paragraph keeps lens A and no longer carries lens B', () => {
    const s = settlement();
    const { catalog, impaired } = drawnPair(s);
    renderTab(s);
    // The position block, located by the lens it still draws. Its own paragraph is
    // the collection under test, and lens A is the liveness anchor: a desk that
    // fell silent would empty it and make this negative vacuous.
    const positionBlock = screen.getByText(catalog).closest('p'); // the tab's own paragraph (T-19: re-aimed at the switch from the old box)
    expect(positionBlock, 'the catalog paragraph is gone — the position fell silent').toBeTruthy();
    expectAbsentWithAnchor(
      positionBlock.textContent, impaired, catalog,
      'DS-SUP-3 lens B left the catalog paragraph for the row it names',
    );
    // RS-15 (chair ruling 2026-10-30) under THE BLOCK LAW (X-16, BUILD-W2-BLOCKLAW U4): lens A
    // sits DIRECTLY UNDER the one Not-available line it bands (coupling; prose never above
    // the fact it explains), and both sit above the first category card. This town keeps
    // four of a town's five categories, so the line names the fifth.
    const absence = screen.getByText((_, el) => el?.tagName === 'P' // the tab's line (T-19: re-aimed from the old box)
      && /^Usual in a town, missing here:/.test(el.textContent || ''));
    expect(absence.textContent).toBe('Usual in a town, missing here: Information, Lodging.'); // RE-AIMED 2026-12-22 (RUN 2, row 545)
    expect(absence.compareDocumentPosition(positionBlock) & Node.DOCUMENT_POSITION_FOLLOWING,
      'the catalog sentence does not follow the absence line it explains').toBeTruthy();
    const firstCard = document.getElementById('svc-cat-equipment');
    expect(positionBlock.compareDocumentPosition(firstCard) & Node.DOCUMENT_POSITION_FOLLOWING,
      'the catalog sentence is not above the category cards').toBeTruthy();
  });

  test('a town with no impaired house draws nothing there (R-DST-K)', () => {
    const s = settlement();
    s.economicState.tradeDependencies = [];
    s.economicState.primaryImports = ['Iron ore', 'Iron']; // what the blacksmith works with comes in
    renderTab(s);
    expect(
      screen.queryByTestId('services-impaired-house-line'),
      'the join renders an empty element for a town with nothing short',
    ).toBeNull();
    // …and the catalog lens still speaks, so the silence above is about lens B
    // alone rather than about a desk that stopped being called.
    expect(screen.getByText(drawnPair(s).catalog)).toBeTruthy();
    cleanup();
    // RS-15 (chair ruling 2026-10-30): on a COMPLETE catalog lens A is silent too, and so is
    // the Not-available line. Every member of the complete-catalog pool is absent from the
    // page, anchored on the rows that do render.
    const full = { ...SERVICES, information: [{ name: 'Town crier' }], lodging: [{ name: 'Common room' }] };
    const done = { ...s, availableServices: full };
    const { container } = render(<ServicesTab services={full} settlement={done} narrativeNote={null} />);
    expect(container.textContent).toContain('Town crier');
    expect(serviceCatalogPoolKey([], 'town')).toBeNull(); // ROUND 2, trade 5: the pool is closed
    const completeMembers = poolMemberTexts({
      leaf: 'economy', blockId: 'DS-SUP-3', seed: SEED, audience: 'dm',
      poolKey: 'COMPLETE FOR ITS TIER', slots: { settlement: TOWN },
    });
    expect(completeMembers.length).toBeGreaterThan(0);
    for (const member of completeMembers) {
      // anchored: the pool is proven non-empty above and this render is proven live by "Town crier".
      expect(container.textContent, 'the complete-catalog lens still speaks').not.toContain(member.slice(12, 60));
    }
    // anchored: the same render is proven live above ("Town crier" renders).
    expect(container.textContent).not.toContain('Not available');
    // anchored: the same render, and the line's words of today (RE-AIMED 2026-12-22 (RUN 2, row 545)
    expect(container.textContent).not.toContain('missing here');
  });
});
