/** @vitest-environment jsdom */
/**
 * S4 OF THE LANE SEARCH WORDS (2026-12-25): THE SEAT, A GOOD, A GROUP OF ARMS, THE CRISIS AND A RUMOUR ARE DRAWN AMONG THE RESULTS, each by
 * the piece of its own page, and each OPENS ITS PAGE AT ITS PLACE: by a press of its name, and by Enter in the search line where it is the
 * best result; for the maker and for a reader, on a desk and on a phone.
 */
import React from 'react';
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, waitFor } from '@testing-library/react';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { foldSeat } from '../../src/domain/openSettlement.js';
import { toPublicSafe } from '../../src/domain/display/publicSafe.js';
import { projectShareVeil, writeShareVeil } from '../../src/domain/display/galleryVeil.js';
import { composePublicProse } from '../../src/components/new/publicProseCompose.js';
import { rumorLiftable, townRumorWordsOf } from '../../src/domain/rumors/rumorWords.js';
import { enumerateDossierObjects } from '../../src/domain/dossier/dossierSearch.js';
import { useStore } from '../../src/store/index.js';
import OutputContainer from '../../src/components/OutputContainer.jsx';

let makers = null; let readers = null;
beforeAll(async () => {
  await loadGenerationLawPayloads();
  const config = birthConfig({ settType: 'town', culture: 'germanic', selectedStresses: ['under_siege'], selectedStressesRandom: false });
  const t = JSON.parse(JSON.stringify(foldSeat(generateSettlementPipeline(config, null, { seed: 'search-kinds-1', customContent: {} }))));
  const lifted = writeShareVeil({}, townRumorWordsOf(t).filter((w) => rumorLiftable(t, w.id)).map((w) => ({ address: `card:rumor:${w.id}`, hidden: false })));
  makers = t;
  readers = projectShareVeil(toPublicSafe({ ...t, publicProse: composePublicProse(t, { memberOverrides: lifted }) }), lifted);
}, 120_000);
const PAGES = { seat: 'power', good: 'economics', force: 'defense', rumour: 'rumors' };
/** @type {Element[]} what was brought to the top, in turn */ let brought = [];
beforeEach(() => { brought = []; act(() => { useStore.setState({ settlement: null, savedSettlements: [], campaigns: [], editMode: false, getCampaignForSettlement: () => null }); }); Element.prototype.scrollIntoView = function into() { brought.push(this); }; });
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });
const phone = () => vi.stubGlobal('matchMedia', (query) => ({ matches: /max-width/.test(query), media: query, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} }));

const FACES = [['the maker', () => ({ settlement: makers }), {}], ['a reader', () => ({ settlement: readers, readOnly: true, playerView: true }), { publicDossier: true, playerView: true }]];
/** One thing of each kind on this face, with the words it is found by. */
function askedOf(settlement, viewer) {
  const things = enumerateDossierObjects(settlement, viewer).objects;
  return ['seat', 'good', 'force', 'crisis', 'rumour'].map((type) => { const o = things.find((x) => x.type === type); return { type, o, query: type === 'seat' ? 'who rules' : o?.names[0] || o?.text[0] }; });
}
const tabOf = (c) => (c.querySelector('[id^="sf-tab-"][aria-selected="true"]')?.id || '').replace('sf-tab-', '');

describe.each(FACES)('%s', (who, propsOf, viewer) => {
  it.each([['a desk', false], ['a phone', true]])('each of the five kinds is drawn, and its name opens its page at its place, on %s', async (_at, small) => {
    if (small) phone();
    const props = propsOf();
    const { container, findByRole } = render(<OutputContainer {...props} />);
    const field = await findByRole('searchbox', { name: 'Search this dossier' }, { timeout: 20000 });
    for (const { type, o, query } of askedOf(props.settlement, viewer)) {
      expect(o, `NOT VACUOUS: ${who} has a ${type}`).toBeTruthy();
      fireEvent.change(field, { target: { value: query } });
      const piece = await waitFor(() => { const el = [...container.querySelectorAll(`[data-search-object="${type}"]`)].find((x) => type !== 'rumour' || x.textContent.includes(o.text[0].slice(0, 20))); expect(el, `${type}: "${query}" is drawn`).toBeTruthy(); return el; }, { timeout: 20000 });
      brought = [];
      fireEvent.click(piece.querySelector('.lk-entry__name button, .lk-crisis-event button'));
      await waitFor(() => { expect(container.querySelector('[data-search-object]')).toBeNull(); expect(brought.map((el) => el.id), `${type}: brought to its place`).toContain(o.meta.at); }, { timeout: 20000 });
      expect(field.value, 'the search ends').toBe('');
      expect(tabOf(container), type).toBe(type === 'crisis' ? (viewer.playerView ? 'overview' : 'crisis') : PAGES[type]);
      expect(container.querySelector(`[id="${o.meta.at}"]`), `${type}: the place stands on the page`).toBeTruthy();
    }
  }, 120_000);

  it('Enter opens the best result at its place', async () => {
    const props = propsOf();
    const { container, findByRole } = render(<OutputContainer {...props} />);
    const field = await findByRole('searchbox', { name: 'Search this dossier' }, { timeout: 20000 });
    const rumour = askedOf(props.settlement, viewer).find((x) => x.type === 'rumour');
    fireEvent.change(field, { target: { value: rumour.query } });
    await waitFor(() => expect(container.querySelector('[data-search-object="rumour"]')).toBeTruthy(), { timeout: 20000 });
    fireEvent.keyDown(field, { key: 'Enter' });
    await waitFor(() => expect(brought.map((el) => el.id)).toContain(rumour.o.meta.at), { timeout: 20000 });
    expect(tabOf(container)).toBe('rumors');
  }, 60_000);
});
