/** @vitest-environment jsdom */
/**
 * editPageNameOnly.test.jsx: THE READERS' SIDE (EDIT PAGE 3; the chair's ruling of 22:03 UTC, (A), and G-P1's pin).
 *
 *   G-P2  On the Gallery's page, the players' page and "Preview as reader" (both its ways), a card served by its name alone
 *         is drawn by its name alone: a person after the last group of the people, under no heading; a power at its served
 *         place with no kind chip and no share; an event at its place in the annals and not on the timeline; a tension by
 *         its name where it has one, on the History tab and on the Overview, and not at all where it has none. None of an
 *         empty fold or box, a chip, a number, the word "undefined", or a heading that states a membership.
 *   G-P1  On those pages no mark of the kit stands, on any tab: none of the names the kit froze (its classes, its
 *         attributes, its parts' spoken names). A CASE THAT MUST RUN ON THE MERGED TREE: here the kit is not on the lane, so
 *         this pin holds by the kit's absence; green in the join and red on the merged tree stops the merge.
 *
 * The served record is cut here as the server's cut sends a closed card (by its name and its own id; a person by its name):
 * the page is handed what a reader would be handed. The maker's own page is never handed such a card.
 */
import { act } from 'react';
import { afterEach, beforeAll, describe, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render, waitFor } from '@testing-library/react';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const mocks = vi.hoisted(() => ({ store: {} }));
vi.mock('../../src/store/index.js', () => {
  const useStore = (selector) => (selector ? selector(mocks.store) : mocks.store);
  useStore.subscribe = () => () => {}; useStore.getState = () => mocks.store; useStore.setState = () => {};
  return { useStore, default: useStore };
});
vi.mock('../../src/lib/supabase.js', () => {
  const builder = () => {
    const b = {};
    for (const m of ['select', 'eq', 'in', 'order', 'range', 'limit', 'maybeSingle', 'single', 'update']) b[m] = () => b;
    b.then = (resolve) => resolve({ data: [], error: null, count: 0 });
    return b;
  };
  return {
    supabase: {
      from: () => builder(),
      rpc: () => Promise.resolve({ data: null, error: null }),
      auth: { getSession: () => Promise.resolve({ data: { session: null } }), onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }) },
    },
    isConfigured: true,
  };
});
vi.mock('../../src/generators/aiLayer', () => ({ runTemplateNarrative: vi.fn() }));
vi.mock('../../src/lib/analytics.js', () => ({ track: vi.fn(), Funnel: { track: vi.fn() }, EVENTS: new Proxy({}, { get: (_t, k) => String(k) }) }));

import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { fetchPublicDossier, fetchPartyLinkDossier } from '../../src/lib/gallery.js';
import PublicDossierView from '../../src/components/PublicDossierView.jsx';
import PartyLinkView from '../../src/components/PartyLinkView.jsx';
import SharingPreview from '../../src/components/gallery/SharingPreview.jsx';
import { isNameOnlyCard, nameOnlyOf } from '../../src/domain/display/nameOnlyCard.js';
import { storeFor } from '../components/pageCensusWalk.shared.mjs';
import { derivePowerStrata } from '../../src/domain/dossier/powerStrata.js';
import { rosterShownOf } from '../../src/components/new/tabs/powerView.js';
import { foldSeat } from '../../src/domain/openSettlement.js';

window.matchMedia = window.matchMedia || (() => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} }));
afterEach(cleanup);

const TENSION_NAMED = 'Zq Quarrel Unspoken';
let served = null;
let row = null;
let linkRow = null;
/** The closed cards' names. */
const names = { person: '', power: '', event: '' };

beforeAll(async () => {
  await loadGenerationLawPayloads();
  const town = generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, settType: 'town' }), null, { seed: 'epno-2', customContent: {} });
  served = structuredClone(town);
  // a person: its name alone (no id), in every home of its kind
  const p = served.npcs[3];
  names.person = p.name;
  served.npcs[3] = { name: p.name };
  for (const f of served.powerStructure?.factions || []) {
    if (Array.isArray(f.members)) f.members = f.members.map((m) => (m?.name === p.name ? { name: p.name } : m));
  }
  // a power, not the governing one: its name and its own id
  const fs = served.powerStructure.factions;
  const at = fs.findIndex((f, i) => i > 0 && !f.isGoverning);
  names.power = fs[at].faction;
  fs[at] = { faction: fs[at].faction, ...(typeof fs[at].id === 'string' ? { id: fs[at].id } : {}) };
  // an event: its name, in the annals and on the strip of years
  const ev = served.history.historicalEvents[1];
  names.event = ev.name;
  served.history.historicalEvents[1] = { name: ev.name };
  served.history.eventsTimeline = served.history.eventsTimeline.map((te) => (te?.name === ev.name ? { name: ev.name } : te));
  // a tension that has a name, and one that has none
  served.history.currentTensions.push({ name: TENSION_NAMED, id: 'tension-zq-named' }, { id: 'tension-zq-unnamed' });
  row = { id: 'zq-save', name: served.name, tier: served.tier, slug: 'zq-slug', public_slug: 'zq-slug', author_name: 'Zq Maker',
    data: served, gallery_share_dm: false, is_owner: false };
  // the players' read sends the record under its own key (get_unlisted_dossier's shape)
  linkRow = { ...row, data: undefined, dossier: served };
  mocks.store = { ...storeFor(served, vi.fn), settlement: null, savedSettlements: [], auth: { tier: 'anon' }, customContent: { traditions: [] }, systemState: null };
}, 600000);

/** The three pages, "Preview as reader" by each of its ways. */
const PAGES = {
  'the Gallery\'s page': async () => <PublicDossierView dossier={await fetchPublicDossier(null, { answer: row })} showHeader={false} />,
  'the players\' page': async () => <PartyLinkView dossier={await fetchPartyLinkDossier(null, { answer: linkRow })} auth={{ tier: 'anon' }} onReport={vi.fn()} reportBusy={false} />,
  '"Preview as reader", Public': async () => <SharingPreview way="gallery" dossier={await fetchPublicDossier(null, { answer: row })} />,
  '"Preview as reader", Private': async () => <SharingPreview way="link" dossier={await fetchPartyLinkDossier(null, { answer: linkRow })} auth={{ tier: 'anon' }} />,
};

async function mount(page) {
  const el = await PAGES[page]();
  let view;
  await act(async () => { view = render(el); });
  await waitFor(() => expect(view.container.querySelector('[role="tabpanel"]')).not.toBeNull(), { timeout: 20000 });
  return view.container;
}

/** Open a tab by the word its control prints, its group first where the tab stands in a group that is shut. */
async function openTab(c, label, mark) {
  const find = () => [...c.querySelectorAll('[role="tab"]')].find((b) => b.textContent.trim() === label);
  if (!find()) {
    for (const g of [...c.querySelectorAll('[aria-label="Dossier sections"] [role="tab"]')]) {
      await act(async () => { fireEvent.click(g); });
      if (find()) break;
    }
  }
  const tab = find();
  expect(tab, `the page has a control for ${label}`).toBeTruthy();
  await act(async () => { fireEvent.click(tab); });
  let panel = null;
  await waitFor(() => { panel = c.querySelector(`[role="tabpanel"] ${mark}`); expect(panel).not.toBeNull(); }, { timeout: 20000 });
  return panel;
}

/** The entries of a region whose name is these words. */
const entriesNamed = (root, words) => [...root.querySelectorAll('.lk-entry')].filter((e) => e.querySelector('.lk-entry__name')?.textContent.trim() === words);

/** A card drawn by its name alone: its whole text is the name; no fold, no chip, no box beyond the lead. */
function expectNameAlone(entry, words, where) {
  expect(entry.textContent.trim(), `${where}: the name alone, nothing beside it`).toBe(words);
  expect(entry.querySelector('details, .lk-fold, .lk-entry__parts, .lk-entry__desc, .lk-entry__line, .lk-entry__key, .lk-clerk'), `${where}: no fold, chip, box or margin`).toBeNull();
  expect(entry.closest('.lk-fold'), `${where}: not inside a card's fold`).toBeNull();
}

describe('the helper: a card served by its name alone', () => {
  test('each kind\'s name keys and its own id, nothing else; a card of any other kind never', () => {
    expect(isNameOnlyCard('npc', { name: 'A' })).toBe(true);
    expect(isNameOnlyCard('npc', { name: 'A', role: 'Smith' })).toBe(false);
    expect(isNameOnlyCard('npc', { id: null, name: 'A', role: null, title: undefined }), 'a reader\'s fixed shape, its absent keys empty').toBe(true);
    expect(isNameOnlyCard('npc', { id: null, name: 'A', role: '' }), 'an empty word is a value the card holds').toBe(false);
    expect(isNameOnlyCard('faction', { faction: 'F', id: 'f' })).toBe(true);
    expect(isNameOnlyCard('faction', { faction: 'F', power: 3 })).toBe(false);
    expect(isNameOnlyCard('event', { title: 'E', id: 'e' })).toBe(true);
    expect(isNameOnlyCard('event', { name: 'E', yearsAgo: 4 })).toBe(false);
    expect(isNameOnlyCard('tension', { id: 't' })).toBe(true);
    expect(nameOnlyOf('tension', { id: 't' }), 'a tension with no name has none to be drawn by').toBe('');
    expect(isNameOnlyCard('institution', { name: 'I' }), 'an institution draws its name alone already').toBe(false);
    expect(isNameOnlyCard('npc', null)).toBe(false);
    expect(isNameOnlyCard('npc', ['name'])).toBe(false);
  });
});

/** Each kind's draw, checked on one page. */
const KINDS = {
  'a person: after the last group, under no heading': async (c) => {
    const people = await openTab(c, 'NPCs', '.lk-people-page');
    const pe = entriesNamed(people, names.person);
    expect(pe, 'the person: drawn once').toHaveLength(1);
    expectNameAlone(pe[0], names.person, 'the person');
    expect(pe[0].closest('.lk-people-group'), 'the person: under no group\'s heading').toBeNull();
    const groups = [...people.querySelectorAll('.lk-people-group')];
    expect(groups.length, 'anchored: the people stand in groups').toBeGreaterThan(0);
    expect(groups.at(-1).compareDocumentPosition(pe[0]) & Node.DOCUMENT_POSITION_FOLLOWING, 'the person: after the last group').toBeTruthy();
    expect(people.textContent).not.toMatch(/undefined/); // anchored: the same page is found to hold the person's entry and its groups above
  },
  'a power: at its place, no kind chip, no share': async (c) => {
    const power = await openTab(c, 'Power', '.lk-power-page');
    const roster = power.querySelector('.lk-power-roster');
    expect(roster, 'anchored: the roster stands').not.toBeNull();
    const po = entriesNamed(power, names.power);
    expect(po.length, 'the power: drawn').toBeGreaterThan(0);
    for (const e of po) expectNameAlone(e, names.power, 'the power');
    const rows = [...roster.querySelector('.lk-secfold__body').children].filter((e) => e.querySelector('.lk-entry__name') || e.matches('.lk-entry'));
    const drawnNames = rows.map((e) => (e.querySelector('.lk-entry__name')?.textContent || '').trim());
    // RE-AIMED (the twenty-fifth chair, 2026-12-22): this birth keeps its government on the list of powers, and the page opens such a
    // record with the government beside its power (lib/gallery.js :: foldNow); the page's own order is the opened record's
    const opened = foldSeat(served, { audience: 'reader' });
    const placed = rosterShownOf(derivePowerStrata(opened).roster, opened).map((x) => x.row.name);
    expect(drawnNames, 'the power: at its place in the roster, every row in the page\'s own order').toEqual(placed);
    expect(drawnNames, 'anchored: the closed power is in the roster').toContain(names.power);
    expect(power.textContent).not.toMatch(/undefined/); // anchored: the same page is found to hold the power's entry above
  },
  'an event: in the annals by its name, not on the strip of years': async (c) => {
    const history = await openTab(c, 'History', '.lk-history-page');
    const ev = entriesNamed(history.querySelector('.lk-history-annals'), names.event);
    expect(ev, 'the event: drawn once in the annals').toHaveLength(1);
    expectNameAlone(ev[0], names.event, 'the event');
    const strip = history.querySelector('[data-testid="history-timeline"]');
    expect(strip, 'anchored: the strip of years stands').not.toBeNull();
    const openTicks = served.history.eventsTimeline.filter((te) => !isNameOnlyCard('event', te)).length;
    expect(openTicks, 'anchored: the strip has ticks of open events').toBeGreaterThan(0);
    expect(strip.textContent).toMatch(/\S/);
    expect(strip.textContent).not.toMatch(/undefined/); // anchored: the same strip is found to hold words on the line above
    expect([...strip.querySelectorAll('[title]')].length, 'the event: no tick of its own on the strip').toBe(openTicks);
    expect(history.textContent).not.toMatch(/undefined/); // anchored: the same page is found to hold the event in its annals above
  },
  'an event by its name alone: after every dated event in the annals, the gap above it (the chair, 02:29 UTC)': async (c) => {
    const history = await openTab(c, 'History', '.lk-history-page');
    const annals = [...history.querySelector('.lk-history-annals').children];
    const at = annals.findIndex((e) => e.querySelector('.lk-entry__name')?.textContent.trim() === names.event);
    expect(at, 'anchored: the event in the annals').toBeGreaterThan(-1);
    const dated = annals.filter((e) => e.matches('.lk-entry--keyed'));
    expect(dated.length, 'anchored: the annals hold dated events').toBeGreaterThan(0);
    for (const d of dated) expect(annals.indexOf(d), 'every dated event before the name-only one').toBeLessThan(at);
    expect(annals[at - 1].matches('.lk-entry--keyed'), 'the name-only one straight after the last dated event').toBe(true);
    const sheet = readFileSync(join(process.cwd(), 'src/styles/nameOnlyCard.css'), 'utf8');
    expect(sheet, 'the people\'s gap above it').toMatch(/\.lk-history-annals > \.lk-history-annal\.lk-entry--keyed \+ \.lk-history-annal:not\(\.lk-entry--keyed\) \{ margin-top: 1\.6rem; \}/);
    expect(sheet).toMatch(/\.lk-people-group \+ \.lk-people-person:not\(:has\(> \.lk-fold\)\) \{ margin-top: 1\.6rem; \}/);
  },
  'a tension: its name where it has one, nothing where it has none (History)': async (c) => {
    const history = await openTab(c, 'History', '.lk-history-page');
    // RE-AIMED (merge 16, the chair's word of 10:20 UTC): C7 (bc20ce6939a9) removed the fold; it read closest('details')
    const tensions = history.querySelector('#history-tensions')?.closest('.lk-secfold');
    expect(tensions, 'anchored: the tensions stand').not.toBeNull();
    const te = entriesNamed(tensions, TENSION_NAMED);
    expect(te, 'the named tension: drawn once').toHaveLength(1);
    expectNameAlone(te[0], TENSION_NAMED, 'the named tension');
    expect(tensions.querySelectorAll('.lk-entry'), 'the unnamed tension: not drawn at all').toHaveLength(served.history.currentTensions.length - 1);
    expect(tensions.textContent).not.toMatch(/undefined/); // anchored: the same section is found to hold the named tension above
  },
  'a tension: its name where it has one, nothing where it has none (Overview)': async (c) => {
    const overview = await openTab(c, 'Overview', '.lk-overview-page');
    // RE-AIMED (merge 16, the chair's word of 10:20 UTC): C7 (bc20ce6939a9) removed the fold; it read closest('details')
    const ot = overview.querySelector('#overview-tensions')?.closest('.lk-secfold');
    expect(ot, 'anchored: the Overview\'s tensions stand').not.toBeNull();
    const ote = entriesNamed(ot, TENSION_NAMED);
    expect(ote, 'the named tension on the Overview: drawn once').toHaveLength(1);
    expectNameAlone(ote[0], TENSION_NAMED, 'the named tension on the Overview');
    const conflicts = (served.conflicts || []).length;
    expect(ot.querySelectorAll('.lk-entry'), 'the unnamed tension on the Overview: not drawn at all').toHaveLength(served.history.currentTensions.length - 1 + conflicts);
    expect(ot.textContent).not.toMatch(/undefined/); // anchored: the same section is found to hold the named tension above
  },
};

describe('G-P2: a closed card drawn by its name alone on every reader\'s page', () => {
  for (const page of Object.keys(PAGES)) {
    for (const [kind, check] of Object.entries(KINDS)) {
      test(`${kind}, on ${page}`, async () => {
        expect(names.person && names.power && names.event, 'anchored: the closed cards are chosen').toBeTruthy();
        await check(await mount(page));
      }, 120000);
    }
  }
});

/** THE NAMES THE KIT FROZE (`lane/edit-kit-2026-12-18`, its STATE's hand-off): its classes, its attributes, its parts' spoken names. */
const KIT_SELECTOR = '.ek-marks, .ek-mark, .ek-mark--eye, .ek-mark--quill, .ek-mark--closed, .ek-mark--gold, [data-edit-kit-part], [data-edit-kit-failed], [data-mark], [class*="ek-mark"]';
const KIT_WORDS = /Hidden from readers|Edited: readers see your words|Edited by you|Show .*['\u2019]s secret|Hide .*['\u2019]s secret|Secrets stay hidden on a private link/i;

describe('G-P1: no mark of the kit on a reader\'s page, on any tab (A CASE FOR THE MERGED TREE)', () => {
  for (const page of Object.keys(PAGES)) {
    test(`every tab of ${page}`, async () => {
      const c = await mount(page);
      const groups = () => [...c.querySelectorAll('[aria-label="Dossier sections"] [role="tab"]')];
      const subs = () => [...c.querySelectorAll('[aria-label="Dossier pages"] [role="tab"]')];
      let walked = 0;
      for (let g = 0; g < groups().length; g++) {
        await act(async () => { fireEvent.click(groups()[g]); });
        for (let i = 0; i < subs().length; i++) {
          await act(async () => { fireEvent.click(subs()[i]); });
          await waitFor(() => expect((c.querySelector('[role="tabpanel"]')?.textContent || '').length).toBeGreaterThan(15), { timeout: 15000 }).catch(() => null);
          // every fold opened, so a mark inside one is seen
          for (const d of c.querySelectorAll('details')) d.open = true;
          const label = `${(groups()[g]?.textContent || '').trim()}/${(subs()[i]?.textContent || '').trim()}`;
          expect(c.querySelectorAll(KIT_SELECTOR), `${page}, ${label}: no mark of the kit`).toHaveLength(0);
          const said = [c.textContent, ...[...c.querySelectorAll('[aria-label],[title]')].flatMap((n) => [n.getAttribute('aria-label') || '', n.getAttribute('title') || ''])].join(' | ');
          expect(said, `${page}, ${label}: the page's words are read`).toContain((subs()[i]?.textContent || '').trim());
          expect(said, `${page}, ${label}: no word or spoken name of the kit`).not.toMatch(KIT_WORDS); // anchored: the same words are found to hold the tab's own name on the line above
          walked += 1;
        }
      }
      expect(walked, 'anchored: the walk reached the tabs').toBeGreaterThanOrEqual(8);
    }, 300000);
  }
});
