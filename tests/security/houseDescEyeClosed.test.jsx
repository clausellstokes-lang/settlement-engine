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
 * THE SAME AT THE END OF EVERY LINK (the sixteenth chair's ruling "THE POPOVER TOO, ONE RULE", 2026-12-06; the small page of a
 * house is gone since LINKS 2, 2026-12-22, and the link goes to the house's entry): a house's name on the Services and Power tabs
 * (`InstitutionLink`) goes to its entry on Institutions, and there the same holds. Under a closed eye no entry a link reaches
 * prints a description line; at rest and with the eye open each prints the house's own line.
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
import { buildDossierEntityIndex, entityAnchor } from '../../src/domain/dossier/entityLinks.js';
import { rowMarkText, rowShortOf, rowStoppedBy, stoppingCrisesOf } from '../../src/domain/display/crisisStoppedRow.js';
import InstitutionsTab from '../../src/components/new/tabs/InstitutionsTab.jsx';
import DossierSearchResults from '../../src/components/dossier/DossierSearchResults.jsx';
import ServicesTab from '../../src/components/new/tabs/ServicesTab.jsx';
import { PowerTab } from '../../src/components/new/tabs/PowerTab.jsx';
import { descOfOrdinaryTimes, institutionDescShown } from '../../src/domain/display/institutionDescShown.js';
import { thorpePrinted } from '../../src/domain/display/thorpePrinted.js';
import { DossierEntityContext } from '../../src/components/dossier/DossierEntityContext.jsx';
import { mentionScopeFor } from '../../src/domain/dossier/linkMentions.js';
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

/** The links pressed and the entries they reached, counted by the case that presses them. */
const tally = { pressed: 0, found: 0 };
/**
 * THE CHAIR'S NAMED RE-AIM (LINKS 2, point C): a house's name goes to the house's entry on Institutions. A page is mounted as the
 * dossier mounts it, its index beneath it; one link is pressed, and the entry it goes to is read where the players' Institutions
 * tab draws it: its house's name and its description line (null where it prints none beyond the house's crisis mark).
 */
const entriesOf = (page) => {
  const { container, unmount } = render(<InstitutionsTab settlement={page} publicDossier />);
  const marks = marksOf(page);
  const entries = new Map([...container.querySelectorAll('[data-testid="institution-card"]')].map((card) => {
    const line = card.querySelector('[data-testid="institution-desc"]')?.textContent ?? null;
    return [card.id, { house: card.querySelector('.lk-entry__name')?.textContent ?? '', line: line === marks.get(card.id) ? null : line }];
  }));
  unmount();
  return entries;
};
const readerOf = (page) => {
  const index = buildDossierEntityIndex(page);
  const entries = entriesOf(page);
  /** @type {string[]} */ const went = [];
  const value = { index, navigateToEntity: (id) => { went.push(id); }, scope: mentionScopeFor(page, { publicDossier: true }) };
  const mount = (node) => render(<DossierEntityContext.Provider value={value}>{node}</DossierEntityContext.Provider>);
  const openEntry = (trigger) => {
    tally.pressed += 1;
    went.length = 0;
    fireEvent.click(trigger);
    const entry = entries.get(index.resolve(went[0])?.anchor);
    if (!entry) throw new Error(`no entry reached for ${trigger.textContent}`);
    tally.found += 1;
    return entry;
  };
  return { mount, openEntry };
};
const triggersIn = (el) => [...el.querySelectorAll('[role="link"][data-entity-type="institution"]')];
/** Every entry the houses' links of the players' Services tab reach, in page order. */
const servicesEntries = (page, { mount, openEntry }) => {
  const { container, unmount } = mount(<ServicesTab services={page.availableServices} settlement={page} narrativeNote={null} publicDossier />);
  const out = triggersIn(container).map((t) => ({ name: t.textContent, ...openEntry(t) }));
  unmount();
  return out;
};
/** Every entry the houses' links of the players' Power tab reach: the roster's rows, then each power's houses, its card opened in turn. */
const powerEntries = (page, { mount, openEntry }) => {
  const { container, unmount } = mount(<PowerTab powerStructure={page.powerStructure} settlement={page} narrativeNote={null} publicDossier />);
  const out = triggersIn(container).map((t) => ({ name: t.textContent, ...openEntry(t) }));
  const cards = [...container.querySelectorAll('[role="button"][aria-label$=" power details"]')];
  for (const card of cards) {
    fireEvent.click(card);
    const detail = container.querySelector(`#${card.getAttribute('aria-controls')}`);
    if (!detail) throw new Error(`${card.getAttribute('aria-label')}: no detail opened`);
    out.push(...triggersIn(detail).map((t) => ({ name: t.textContent, ...openEntry(t) })));
  }
  unmount();
  return out;
};
const reachedOf = (page) => { const reader = readerOf(page); return [...servicesEntries(page, reader), ...powerEntries(page, reader)]; };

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

  it('on a players\' page, a house whose description the share hides prints no description line in the entry its links reach', () => {
    let opened = 0;
    tally.pressed = 0; tally.found = 0;
    const failures = collectSeedFailures(births.map((b) => b.seed), (seed, k) => {
      const closed = playersPage(births[k].record, [{ address: EYE, hidden: true }]);
      const reached = reachedOf(closed);
      opened += reached.length;
      expect(reached.filter((p) => p.line !== null).map((p) => `${p.house}: ${p.line}`), `${seed}, the entries the Services and Power links reach`).toEqual([]);
    });
    expectNoSeedFailures(failures, 'a closed Descriptions eye leaves no description line in any entry a link reaches');
    expect(opened).toBeGreaterThan(1000); // NOT VACUOUS: the two tabs reached entries on every tier
    expect(tally.found).toBe(tally.pressed); // an entry for every link pressed
    expect(tally.found).toBeGreaterThan(0);
  }, 900000);

  it('at rest and with the eye open, the entry a house\'s links reach prints the house\'s own line', () => {
    let lines = 0;
    tally.pressed = 0; tally.found = 0;
    const failures = collectSeedFailures(births.map((b) => b.seed), (seed, k) => {
      const { record } = births[k];
      const restPage = playersPage(record, []);
      const rest = reachedOf(restPage);
      // anchored: each line an entry prints holds a house's own description as this reader's page shows it, and no stand-in
      // RE-AIMED 2026-12-25: the shown line -> beside a crisis's mark, that line as in ordinary times, by 1a01cedf9 (a stopped house is described as in ordinary times)
      const marks = marksOf(restPage);
      const own = (restPage.institutions || []).map((i) => {
        const shown = institutionDescShown(i, restPage, { audience: 'reader' });
        return marks.get(entityAnchor('institution', i)) ? descOfOrdinaryTimes(shown, restPage, { audience: 'reader' }) : shown;
        // RE-AIMED 2026-12-26: a page says "thorpe" where the record says "thorp" (row 1463, `thorpePrinted.js`, which the tab's line goes through)
      }).filter(Boolean).map((line) => thorpePrinted(line));
      expect(rest.filter((p) => p.line !== null && !own.some((d) => p.line.endsWith(d))).map((p) => `${p.house}: ${p.line}`), `${seed} at rest`).toEqual([]);
      lines += rest.filter((p) => p.line !== null).length;
      expect(reachedOf(playersPage(record, [{ address: EYE, hidden: false }])), `${seed} with the eye open`).toEqual(rest);
    });
    expectNoSeedFailures(failures, 'a shown description leaves each entry its line');
    expect(lines).toBeGreaterThan(1000);
    expect(tally.found).toBe(tally.pressed); // an entry for every link pressed
    expect(tally.found).toBeGreaterThan(0);
  }, 900000);
});
