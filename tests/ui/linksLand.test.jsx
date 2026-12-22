/** @vitest-environment jsdom */
/**
 * A LINK TO A POWER LANDS ON THAT POWER'S OWN ROW (LINKS 2, point E): where the page prints a power otherwise than the record
 * stores it ("The Guard" for "Military/Guard"), the press opens the Power tab and brings into view the row of the power the
 * record stores, on the maker's page and the players', at a desk's width and at a phone's.
 */
import { afterEach, beforeAll, describe, expect, test, vi } from 'vitest';
import { act, cleanup, fireEvent, render, waitFor } from '@testing-library/react';
vi.mock('../../src/generators/aiLayer', () => ({ runTemplateNarrative: vi.fn() }));
vi.mock('../../src/lib/analytics.js', () => ({ track: vi.fn(), Funnel: { track: vi.fn() }, EVENTS: new Proxy({}, { get: (_t, k) => String(k) }) }));
import OutputContainer from '../../src/components/OutputContainer.jsx';
import PartyLinkView from '../../src/components/PartyLinkView.jsx';
import { atRestDossier } from '../../src/lib/gallery.js';
import { WALK_TOWNS, walkTown } from '../helpers/bareNamesWalk.jsx';

const OLD = 'Military/Guard';
/** @type {Element[]} */ let brought = [];
/** @type {any} */ (Element.prototype).scrollIntoView = function scrollIntoView() { brought.push(this); };
const width = (/** @type {boolean} */ phone) => { window.innerWidth = phone ? 390 : 1280; window.matchMedia = /** @type {any} */ ((q) => ({ media: q, matches: phone && /max-width/.test(q), addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} })); };
afterEach(cleanup);

describe('a link to a power whose name the page prints otherwise', () => {
  /** @type {any} */ let town;
  beforeAll(async () => {
    // RE-AIMED 2026-12-22 (RUN 2, a sample that moved, the law of the seat): the walk's own port holds no military power any more; of the ports
    // born `links-port-1`, `-2` and on, the second is the first that does
    const made = await walkTown({ ...WALK_TOWNS.find((t) => t.key === 'port'), seed: 'links-port-2' });
    // a town stored before the simpler names: its military power stands under its old name, wherever the record writes it
    const held = made.powerStructure.factions.find((f) => f.faction === 'Military');
    expect(held, 'the walk\'s port holds a military power').toBeTruthy();
    town = JSON.parse(JSON.stringify(made).replaceAll('"Military"', `"${OLD}"`));
  }, 120000);

  for (const face of ['maker', 'players']) for (const phone of [false, true]) test(`${face}, ${phone ? 'a phone' : 'a desk'}: "The Guard" brings the row of ${OLD}`, async () => {
    width(phone);
    const { container } = render(face === 'players'
      ? <PartyLinkView dossier={{ ...atRestDossier({ id: town.id, public_slug: 'p', name: town.name, tier: town.tier, data: town, gallery_share_dm: false }), unlisted: true }} auth={{ tier: 'anon' }} onReport={() => {}} reportBusy={false} />
      : <OutputContainer settlement={town} saveId={town.id} />);
    const tabs = (/** @type {string} */ label) => [...container.querySelectorAll(`[aria-label="${label}"] [role="tab"]`)];
    await waitFor(() => { if (!tabs('Dossier sections').length) throw new Error('no tabs yet'); }, { timeout: 20000 });
    for (const group of tabs('Dossier sections')) {
      if (container.querySelector('#sf-tab-institutions')) break;
      fireEvent.click(group);
    }
    fireEvent.click(/** @type {Element} */ (container.querySelector('#sf-tab-institutions')));
    const link = await waitFor(() => {
      const found = [...container.querySelectorAll('[data-testid="institution-backs"] [role="link"]')].find((a) => a.textContent === 'The Guard');
      if (!found) throw new Error('no link reads The Guard');
      return found;
    }, { timeout: 20000 });
    brought = [];
    fireEvent.click(link);
    await waitFor(() => { if (!container.querySelector('#sf-panel-power .lk-power-row')) throw new Error('the Power tab is not drawn'); }, { timeout: 20000 });
    await act(async () => { await new Promise((r) => setTimeout(r, 250)); });
    const rows = brought.map((el) => el.closest('.lk-power-at')?.querySelector('.lk-power-row .lk-entry__name')?.textContent).filter(Boolean);
    expect(rows.length, 'a row of the roster was brought into view').toBeGreaterThan(0);
    expect([...new Set(rows)]).toEqual([OLD]);
    expect(brought.at(-1)?.querySelector('.lk-power-row .lk-entry__name')?.textContent, 'and nothing else after it').toBe(OLD);
  }, 60000);
});
