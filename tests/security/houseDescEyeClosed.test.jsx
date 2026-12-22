/** @vitest-environment jsdom */
/**
 * houseDescEyeClosed.test.jsx — THE INSTITUTIONS' "DESCRIPTIONS" EYE, CLOSED, ON THE PLAYERS' PAGE (the sixteenth chair's
 * seat DESC-EYE, 2026-12-06).
 *
 * A game master may close the Descriptions eye of the Institutions section in a share's veil (`galleryVeil.js ::
 * CURATE_SECTIONS`, `class:institution:description`). The guarantee: on the players' page a house whose description the
 * share hides prints no description line at all, on the Institutions tab and on the search's house card (the same card).
 * What must not move: a house whose description the share shows prints its own line, at rest, with the eye open, and as
 * the one card a closed eye spares (`except:`). A house's crisis mark (`crisisStoppedRow.js`: "Scarce in the famine.") is its
 * state, not its description: under a closed eye the line holds that mark alone, read here by the leaf as the tab reads it.
 *
 * Rendered as the page renders it: the record through `toPublicSafe` and the share's veil (`projectShareVeil`), the tab and
 * the search mounted with `publicDossier`. 66 births, eleven of each tier, thorp to metropolis.
 *
 * THE POPOVER TOO, ONE RULE (the sixteenth chair's ruling, 2026-12-06): the house popover the Services and Power tabs open
 * (`InstitutionLink` -> `InstitutionCard`) holds the same guarantee. Under a closed eye no popover prints a description line;
 * at rest and with the eye open each prints the line it printed before (the house's authored identity one-liner).
 */
import React from 'react';
import { describe, it, expect, beforeAll, afterEach } from 'vitest';
import { render, cleanup, fireEvent } from '@testing-library/react';
import TOWNS from '../fixtures/surveyFinalTowns.json';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { withPublicProse } from '../../src/domain/display/publicProse.js';
import { composePublicProse } from '../../src/components/new/publicProseCompose.js';
import { toPublicSafe } from '../../src/domain/display/publicSafe.js';
import { CARD_KINDS, projectShareVeil, writeShareVeil } from '../../src/domain/display/galleryVeil.js';
import { entityAnchor } from '../../src/domain/dossier/entityLinks.js';
import { rowMarkText, rowShortOf, rowStoppedBy, stoppingCrisesOf } from '../../src/domain/display/crisisStoppedRow.js';
import InstitutionsTab from '../../src/components/new/tabs/InstitutionsTab.jsx';
import DossierSearchResults from '../../src/components/dossier/DossierSearchResults.jsx';
import ServicesTab from '../../src/components/new/tabs/ServicesTab.jsx';
import { PowerTab } from '../../src/components/new/tabs/PowerTab.jsx';
import { identityForInstitution } from '../../src/domain/display/institutionVocabulary.js';
import { collectSeedFailures, expectNoSeedFailures } from '../helpers/seedFailures.js';

const EYE = 'class:institution:description';
const TIERS = ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'];
const playersPage = (record, deltas) => projectShareVeil(toPublicSafe(record), writeShareVeil(null, deltas));

/** Each house's crisis mark on a page, by its card's anchor (the leaf's reading, as the tab's `markOf`). */
const marksOf = (page) => {
  const crises = stoppingCrisesOf(page);
  return new Map((page.institutions || []).map((inst) => [entityAnchor('institution', inst),
    rowStoppedBy(page, 'house', inst, crises) || rowShortOf(page, 'house', inst) ? rowMarkText(page, 'house', inst) : null]));
};
/** The cards that print a line beyond the house's crisis mark. */
const beyondMark = (page, cards) => { const marks = marksOf(page); return cards.filter((c) => c.desc !== null && c.desc !== marks.get(c.id)); };

/** Every house card the players' tab draws: its anchor and its description line (null where it prints none). */
const tabCards = (page) => {
  const { container, unmount } = render(<InstitutionsTab settlement={page} publicDossier />);
  const cards = [...container.querySelectorAll('[data-testid="institution-card"]')].map((card) => ({
    id: card.id, desc: card.querySelector('[data-testid="institution-desc"]')?.textContent ?? null,
  }));
  unmount();
  return cards;
};
/** The description lines the players' search prints on its house cards for one query. */
const searchLines = (page, query) => {
  const { container, unmount } = render(
    <DossierSearchResults settlement={page} query={query} tabs={[{ id: 'institutions', label: 'Institutions' }]} publicDossier playerView onOpenTab={() => {}} />,
  );
  const cards = container.querySelectorAll('[data-testid="institution-card"]').length;
  const lines = [...container.querySelectorAll('[data-testid="institution-card"]')].map((card) => ({
    id: card.id, desc: card.querySelector('[data-testid="institution-desc"]')?.textContent ?? null,
  }));
  unmount();
  return { cards, lines };
};

/** The triggers pressed and the profile pages found, counted by the case that presses them. */
const tally = { pressed: 0, found: 0 };
/**
 * THE CHAIR'S NAMED RE-AIM (POP-UPS 9, P1: the profile is a page drawn in the tab's place, not a popover): press one trigger
 * inside its host, read the profile page's heading and its description line (null where it prints none), press the way back.
 */
const openPopover = (trigger) => {
  const host = trigger.closest('[data-institution-page-host]');
  if (!host) throw new Error(`no host holds ${trigger.textContent}`);
  tally.pressed += 1;
  fireEvent.click(trigger);
  const page = host.parentElement?.querySelector(':scope > [data-institution-page]');
  if (!page) throw new Error(`no profile page opened for ${trigger.textContent}`);
  tally.found += 1;
  const read = { house: page.querySelector('h2')?.textContent ?? '', line: page.querySelector('header p')?.textContent ?? null };
  fireEvent.click([...page.querySelectorAll('button')].find((b) => b.textContent === 'Back'));
  return read;
};
const triggersIn = (el) => [...el.querySelectorAll('[role="link"][data-institution-link]')];
/** Every house popover the players' Services tab opens, in page order. */
const servicesPopovers = (page) => {
  const { container, unmount } = render(<ServicesTab services={page.availableServices} settlement={page} narrativeNote={null} publicDossier />);
  const out = triggersIn(container).map((t) => ({ name: t.textContent, ...openPopover(t) }));
  unmount();
  return out;
};
/** Every house popover the players' Power tab opens: the roster's rows, then each power's houses, its card opened in turn. */
const powerPopovers = (page) => {
  const { container, unmount } = render(<PowerTab powerStructure={page.powerStructure} settlement={page} narrativeNote={null} publicDossier />);
  const out = triggersIn(container).map((t) => ({ name: t.textContent, ...openPopover(t) }));
  const cards = [...container.querySelectorAll('[role="button"][aria-label$=" power details"]')];
  for (const card of cards) {
    fireEvent.click(card);
    const detail = container.querySelector(`#${card.getAttribute('aria-controls')}`);
    if (!detail) throw new Error(`${card.getAttribute('aria-label')}: no detail opened`);
    out.push(...triggersIn(detail).map((t) => ({ name: t.textContent, ...openPopover(t) })));
  }
  unmount();
  return out;
};
const popoversOf = (page) => [...servicesPopovers(page), ...powerPopovers(page)];

afterEach(() => cleanup());

describe('the Descriptions eye, closed, on the players\' page', () => {
  /** @type {Array<{ tier: string, seed: string, record: any }>} */ const births = [];
  beforeAll(async () => {
    await loadGenerationLawPayloads();
    for (const tier of TIERS) {
      const rows = TOWNS.filter((t) => t.config.settType === tier);
      for (let n = 0; n < 11; n++) {
        const seed = `desc-eye-${tier}-${n}`;
        const town = generateSettlementPipeline(birthConfig(rows[n % rows.length].config), null, { seed, customContent: {} });
        births.push({ tier, seed, record: withPublicProse(town, composePublicProse(town)) });
      }
    }
  }, 300000);

  it('on a players\' page, a house whose description the share hides prints no description line', () => {
    let houses = 0; let searched = 0;
    const failures = collectSeedFailures(births.map((b) => b.seed), (seed, k) => {
      const { record } = births[k];
      const closed = playersPage(record, [{ address: EYE, hidden: true }]);
      const cards = tabCards(closed);
      houses += cards.length;
      expect(beyondMark(closed, cards).map((c) => `${c.id}: ${c.desc}`), seed).toEqual([]);
      const first = closed.institutions?.[0]?.name;
      if (first) {
        const found = searchLines(closed, first);
        searched += found.cards;
        expect(beyondMark(closed, found.lines).map((c) => `${c.id}: ${c.desc}`), `${seed}, the search for ${first}`).toEqual([]);
      }
    });
    expectNoSeedFailures(failures, 'a closed Descriptions eye leaves no description line under any house');
    // NOT VACUOUS: every tier drew houses, and the search drew house cards
    expect(houses).toBeGreaterThan(1000);
    expect(searched).toBeGreaterThan(births.length - 1);
  }, 600000);

  it('a house whose description the share shows prints its own line: at rest, with the eye open, and as the card a closed eye spares', () => {
    let spared = 0;
    const failures = collectSeedFailures(births.map((b) => b.seed), (seed, k) => {
      const { record } = births[k];
      const rest = tabCards(playersPage(record, []));
      // anchored: at rest every house prints a line, so the closed page's silence above is the eye's
      expect(rest.filter((c) => c.desc === null).map((c) => c.id), `${seed} at rest`).toEqual([]);
      expect(tabCards(playersPage(record, [{ address: EYE, hidden: false }])), `${seed} with the eye open`).toEqual(rest);
      const house = toPublicSafe(record).institutions?.[0];
      if (!house) return;
      const exception = `field:institution:${CARD_KINDS.institution.idOf(house)}:description`;
      const page = playersPage(record, [{ address: EYE, hidden: true }, { address: exception, hidden: false }]);
      const anchor = entityAnchor('institution', page.institutions.find((i) => i.name === house.name));
      const cards = tabCards(page);
      const own = cards.filter((c) => c.id === anchor);
      expect(own.length, `${seed}: the spared house is drawn`).toBe(1);
      expect(own[0].desc, `${seed}: the spared house prints the line it prints at rest`).toBe(rest.find((c) => c.id === anchor)?.desc);
      expect(own[0].desc).toBeTruthy();
      expect(beyondMark(page, cards.filter((c) => c.id !== anchor)).map((c) => c.id), `${seed}: only the spared house prints a line`).toEqual([]);
      spared++;
    });
    expectNoSeedFailures(failures, 'a shown description prints its own line');
    expect(spared).toBe(births.length);
  }, 600000);

  it('on a players\' page, a house whose description the share hides prints no description line in its profile page', () => {
    let opened = 0;
    tally.pressed = 0; tally.found = 0;
    const failures = collectSeedFailures(births.map((b) => b.seed), (seed, k) => {
      const closed = playersPage(births[k].record, [{ address: EYE, hidden: true }]);
      const popovers = popoversOf(closed);
      opened += popovers.length;
      expect(popovers.filter((p) => p.line !== null).map((p) => `${p.house}: ${p.line}`), `${seed}, the Services and Power popovers`).toEqual([]);
    });
    expectNoSeedFailures(failures, 'a closed Descriptions eye leaves no description line in any house popover');
    expect(opened).toBeGreaterThan(1000); // NOT VACUOUS: the two tabs opened popovers on every tier
    expect(tally.found).toBe(tally.pressed); // a profile page for every trigger pressed
    expect(tally.found).toBeGreaterThan(0);
  }, 900000);

  it('at rest and with the eye open, a house profile page prints the line it printed before: the house\'s identity one-liner', () => {
    let lines = 0;
    tally.pressed = 0; tally.found = 0;
    const failures = collectSeedFailures(births.map((b) => b.seed), (seed, k) => {
      const { record } = births[k];
      const restPage = playersPage(record, []);
      const rest = popoversOf(restPage);
      // anchored: each line a popover prints is a house's authored identity one-liner, as before the ruling
      const identities = new Set((restPage.institutions || []).map((i) => identityForInstitution(i)).filter(Boolean));
      expect(rest.filter((p) => p.line !== null && !identities.has(p.line)).map((p) => `${p.house}: ${p.line}`), `${seed} at rest`).toEqual([]);
      lines += rest.filter((p) => p.line !== null).length;
      expect(popoversOf(playersPage(record, [{ address: EYE, hidden: false }])), `${seed} with the eye open`).toEqual(rest);
    });
    expectNoSeedFailures(failures, 'a shown description leaves each popover its line');
    expect(lines).toBeGreaterThan(1000);
    expect(tally.found).toBe(tally.pressed); // a profile page for every trigger pressed
    expect(tally.found).toBeGreaterThan(0);
  }, 900000);
});
