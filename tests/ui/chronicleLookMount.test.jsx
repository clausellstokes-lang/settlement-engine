/** @vitest-environment jsdom */
/**
 * chronicleLookMount.test.jsx: THE CHRONICLE IS DRAWN IN THE KIT'S DEVICES (LOOK NOTES B 1, 2026-12-15; the owner's order
 * of 2026-12-14, "get rid of the old look now in favor for the new look on all surfaces"). The tab is handed its entries
 * (OutputContainer.jsx :: collectChronicle) and draws them as handed; its faces differ by what it is handed: the maker's
 * page (the save's own log, party and authored rows, and a world row with its address), a reader's page (the projected
 * public chronicle) and the empty chronicle. On each the tab is a kit page: each row an entry of the annals, its day in
 * the margin key, its source the clerk's word with its hover words, its address a comma line of links; and none of the old
 * tab's own boxes (an inline edge or ground) and no icon.
 */
import React from 'react';
import { describe, it, expect, afterEach } from 'vitest';
import { render, cleanup } from '@testing-library/react';
import ChronicleTab from '../../src/components/new/tabs/ChronicleTab.jsx';
import { collectChronicle } from '../../src/components/OutputContainer.jsx';
import { RealmEntityContext } from '../../src/components/map/RealmEntityContext.jsx';
import { entityAnchor } from '../../src/domain/dossier/entityLinks.js';

afterEach(() => cleanup());

const settlement = { recentEvents: [] };
const makersLog = [
  { appliedAt: '2026-01-05T00:00:00Z', narrativeSummary: 'The maker held a festival in the square.', event: { id: 'own-1', type: 'festival', cause: 'authoring' } },
  { appliedAt: '2026-01-09T00:00:00Z', narrativeSummary: 'The party cleared the flooded mine.', event: { id: 'own-2', type: 'mine_cleared', cause: 'party_action', partyCaused: true } },
];
const projected = [
  { appliedAt: '2026-02-03T00:00:00Z', narrativeSummary: 'A tremor damaged the granary.', event: { id: 'evt-1', type: 'natural_disaster', cause: 'world_event' } },
  { appliedAt: '2026-02-10T00:00:00Z', narrativeSummary: 'The party cleared the flooded mine.', event: { id: 'evt-2', type: 'mine_cleared', cause: 'party_action', partyCaused: true } },
];
/** A world row as the dossier re-attaches it (collectChronicle's address block), with every part of the address. */
const worldRow = {
  id: 'pulse-1', source: 'world', partyCaused: false, title: 'trade_embargo', summary: 'The Iron Hand closed the river road.',
  relativeLabel: 'Day 3',
  address: { subject: { factionId: 'f1', settlementId: 's1' }, affectedSettlementIds: ['s2', 's3', 's2'], reason: 'grain_shortage' },
};
const web = {
  resolveSubject: () => [
    { role: 'settlement', settlementSaveId: 's1', entityId: null, label: 'Thornbury', linked: true },
    { role: 'faction', settlementSaveId: 's1', entityId: 'f1', label: 'Iron Hand', linked: true },
  ],
  resolveSettlement: (id) => [{ role: 'settlement', settlementSaveId: id, entityId: null, label: `Town ${id}`, linked: true }],
};

/** Every element of the page that paints a box of its own: an inline edge or ground that is not "none". The live realm
 *  link (RealmEntityLink, a bare button whose own edge and ground are none) is excepted: it is drawn in the look's link
 *  form (`lookLink.js`) and its file is the map's and the primitives'. */
const ownBoxes = (container) => [...container.querySelectorAll('[style]')].filter((el) => {
  if (el.matches('[role="link"][data-realm-entity-key]')) return false;
  const s = el.getAttribute('style') || '';
  return /(^|;)\s*(background|border)[a-z-]*\s*:\s*(?!none\s*(;|$))/i.test(s);
});

/** The kit page's common form on a face with rows. */
function expectKitAnnals(container, rows) {
  expect(container.querySelector('article.lk-page.lk-chronicle-page'), 'the kit page').toBeTruthy();
  const entries = [...container.querySelectorAll('section.lk-entry.lk-chronicle-annal')];
  expect(entries, 'each row an entry of the annals').toHaveLength(rows.length);
  entries.forEach((el, i) => {
    expect(el.querySelector('.lk-entry__key')?.textContent, `row ${i}: its day in the margin key`).toBe(rows[i].relativeLabel || '');
    expect(el.querySelector('.lk-entry__name')?.textContent, `row ${i}: its title the entry's name`).toBeTruthy();
    expect(el.querySelector('.lk-word')?.textContent, `row ${i}: its source the clerk's word`).toMatch(/^(Party|Edit|World)$/);
    if (rows[i].id) expect(el.id, `row ${i}: its address as a link target`).toBe(entityAnchor('event', { id: rows[i].id }));
  });
  expect(ownBoxes(container).map((el) => el.getAttribute('style')), 'no box of the old tab').toEqual([]);
  expect(container.querySelectorAll('svg'), 'no icon').toHaveLength(0);
}

describe('the Chronicle in the kit\'s devices, on every face', () => {
  it('the maker\'s page: the save\'s own rows and a world row with its whole address', () => {
    const entries = [worldRow, ...collectChronicle({ campaignState: { startedAt: '2026-01-01T00:00:00Z', eventLog: makersLog } }, settlement)];
    expect(entries.map((e) => e.source), 'NOT VACUOUS: a world, an authored and a party row').toEqual(expect.arrayContaining(['world', 'manual', 'party']));
    const { container } = render(
      <RealmEntityContext.Provider value={{ web, navigateToRealmEntity: () => {} }}><ChronicleTab entries={entries} /></RealmEntityContext.Provider>,
    );
    expectKitAnnals(container, entries);
    const world = container.querySelector('section.lk-chronicle-annal');
    expect([...world.querySelectorAll('.lk-chronicle-chain .lk-comma__item')].map((n) => n.textContent), 'the subject\'s chain, linked').toEqual(['Thornbury', 'Iron Hand']);
    expect(world.querySelector('.lk-chronicle-chain [role="link"][aria-label="Go to Iron Hand"]')).toBeTruthy();
    const affects = world.querySelector('.lk-chronicle-affects');
    expect(affects.querySelector('.lk-comma__label').textContent).toBe('Affects');
    expect([...affects.querySelectorAll('.lk-comma__item')].map((n) => n.textContent), 'each settlement once, linked').toEqual(['Town s2', 'Town s3']);
    expect(world.querySelector('.lk-chronicle-because').textContent).toBe('Becausegrain shortage');
    expect(world.querySelector('.lk-word > [title]').getAttribute('title')).toBe('Driven by the wider world');
    expect([...container.querySelectorAll('.lk-word > [title]')].map((w) => w.getAttribute('title'))).toEqual(expect.arrayContaining(['A change you made', 'Caused by the party']));
  });

  // RE-AIMED (CHRONICLE 1, D; the owner's word of 2026-12-23, "Chronicles does not show in shared"): a reader has no chronicle; rows of this shape are drawn on the maker's own page
  it('rows as a share once projected them: none for a reader; on the maker\'s page, drawn as handed', () => {
    expect(collectChronicle(null, settlement), 'a reader').toEqual([]);
    const entries = collectChronicle({ campaignState: { eventLog: projected } }, settlement);
    expect(entries.length, 'NOT VACUOUS').toBe(2);
    const { container } = render(<ChronicleTab entries={entries} />);
    expectKitAnnals(container, entries);
    expect(container.textContent).toContain('A tremor damaged the granary.');
    expect(container.querySelector('.lk-chronicle-chain, .lk-chronicle-affects, .lk-chronicle-because'), 'no address the reader was not handed').toBeNull();
  });

  it('the empty chronicle: the one sentence on a kit page, and no box of the old tab', () => {
    const { container } = render(<ChronicleTab entries={[]} />);
    expect(container.querySelector('article.lk-page.lk-chronicle-page p.lk-chronicle-empty')?.textContent).toBe('No chronicle yet.');
    expect(ownBoxes(container)).toEqual([]);
    expect(container.querySelectorAll('[style]'), 'no inline style at all').toHaveLength(0);
  });
});
