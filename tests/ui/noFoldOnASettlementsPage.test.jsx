/** @vitest-environment jsdom */
/**
 * noFoldOnASettlementsPage.test.jsx: NOTHING ON A SETTLEMENT'S PAGE FOLDS, ON A DESK OR A TABLET (NO FOLDS; the owner's words, UTC:
 * 2026-12-21, about 21:42, "I at least stand by that there should not be any collapse on the desktop/tablet."; 2026-12-22, about 00:38,
 * "remove all of the collapsibles accross the dossier!"; about 00:51, "Bookmark can still fold but that's the only exception").
 *
 * HELD, at a desk's width, for a thorp, a town and a city: every tab of a town just forged, of the maker's saved town and of the
 * players' page (the dossier's own container, each tab pressed); the search's results; and the pages: adding a house, a trade good, a
 * crisis, a person; a person's; whom a house backs; the powers' names; a part's editing page; versions and what changed between two;
 * sharing; the notices above the tabs; a house's own card. On each, whatever opens or shuts is the bookmark's or stands on MENUS below,
 * by name; anything else is red: a <details>, a <summary>, an aria-expanded, a triangle or a plus drawn on a press, a press that says
 * "Show more".
 *
 * NOT READ HERE: a phone, where the people's list keeps one line a person that opens on a press (tests/components/
 * peopleOpenBySize.test.jsx) and "Actions" is a menu; a mark a style sheet draws (read in the browser, the lane's STATE).
 */
import React, { act } from 'react';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, beforeAll, describe, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render, waitFor } from '@testing-library/react';

// the War and Faith tabs, off on the site, are read too: a tab that comes back comes back with no fold
vi.mock('../../src/config/dossierWorldTabs.js', async () => (await import('../helpers/worldTabsSwitch.jsx')).SWITCHES_MODULE);
vi.mock('../../src/lib/supabase.js', () => ({ supabase: {}, isConfigured: false }));

import OutputContainer from '../../src/components/OutputContainer.jsx';
import DossierRail from '../../src/components/organic/DossierRail.jsx';
import DossierSearchResults from '../../src/components/dossier/DossierSearchResults.jsx';
import DossierSessionNotices from '../../src/components/dossier/DossierSessionNotices.jsx';
import TownAddingPage from '../../src/components/townPages/TownAddingPage.jsx';
import EditingPage from '../../src/components/editKit/EditingPage.jsx';
import VersionsTab from '../../src/components/settlement/VersionsTab.jsx';
import MakerSharing from '../../src/components/gallery/MakerSharing.jsx';
import { RegenerationDeltaCard } from '../../src/components/primitives/RegenerationDeltaCard.jsx';
import { EditKitContext, INERT_KIT } from '../../src/components/editKit/EditKitContext.jsx';
import { useEditKitState } from '../../src/components/editKit/editKitState.js';
import HistoryTab from '../../src/components/new/tabs/HistoryTab.jsx';
import { useStore } from '../../src/store/index.js';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { galleryMemberKey, toPublicSafe } from '../../src/domain/display/publicSafe.js';
import { preloadCampaignRuntimeForStore } from '../../src/store/campaignRuntimeBridge.js';

/** THE MENUS, each by its name: a choice of one from a list, or a press that opens a dialog. None hides a part of the page. */
const MENUS = [
  ['the page list of the docked row', 'select.lk-sl-select'],
  ['the house a new person belongs to', '[data-town-page="new-person"] #tp-person-affiliation select, [data-town-page="person"] #tp-person-affiliation select'],
  ['a house\'s name, whose press opens the house\'s card', 'button[aria-haspopup="dialog"][aria-label^="Go to "]:not([aria-expanded])'],
];
/** THE BOOKMARK, the owner's one exception: its box on a desk, its row and the row's "Actions" on a tablet. */
const BOOKMARK = '.lk-dr, .lk-dr-row__more';
/** THE RUMOURS TAB'S TWO FOLDS are opened on a lane of their own; this row reads the tab's own source and is gone with them. */
const RUMOURS_WAITS = readFileSync(join(process.cwd(), 'src/components/new/tabs/RumorsTab.jsx'), 'utf8').includes('<Fold summary="DM truth">');

const OPENS = 'details, summary, [aria-expanded], select, [aria-haspopup], [role="combobox"], [role="menu"], [popover]';
const TRIANGLE = /[\u25B2-\u25C5\u2303\u2304]/;
const MORE = /^(show|hide|expand|collapse|more|less|read more|(show|see|view) (more|less|all))$/i;

/** Everything drawn under `root` that opens or shuts and is neither the bookmark's nor a named menu, one line each. */
function foldsIn(root) {
  const out = [];
  const name = (el) => `${el.tagName.toLowerCase()}.${String(el.getAttribute('class') || '').split(' ')[0]} "${(el.getAttribute('aria-label') || el.textContent || '').trim().slice(0, 50)}"`;
  const excused = (el) => !!el.closest(BOOKMARK) || MENUS.some(([, sel]) => el.matches(sel))
    || (RUMOURS_WAITS && !!el.closest('#sf-panel-rumors, [role="region"][aria-label="Search results"]') && /^DM truth/.test((el.closest('details')?.textContent || '').trim()));
  for (const el of root.querySelectorAll(OPENS)) if (!excused(el)) out.push(name(el));
  for (const el of root.querySelectorAll('button, a, [role="button"], h2, h3, h4, summary')) {
    if (excused(el)) continue;
    const words = (el.textContent || '').trim();
    if (TRIANGLE.test(words) || /(^|\s)[+\u2212]$/.test(words) || MORE.test(words)) out.push(`${name(el)}: a drawn sign or word of a fold`);
  }
  return [...new Set(out)];
}

const SIZES = ['thorp', 'town', 'city'];
/** @type {Record<string, any>} */
const towns = {};
beforeAll(async () => {
  window.matchMedia = /** @type {any} */ (() => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} }));
  Element.prototype.scrollIntoView = () => {};
  window.scrollTo = () => {};
  await Promise.all([loadGenerationLawPayloads(), preloadCampaignRuntimeForStore(useStore)]);
  for (const size of SIZES) {
    // a crisis, so that the Crisis tab is drawn
    towns[size] = generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, settType: size, selectedStresses: ['famine'], selectedStressesRandom: false }), null, { seed: `no-fold-${size}`, customContent: {} });
  }
}, 120_000);
afterEach(cleanup);

/** The maker's one save, in the site's own store. */
function keep(settlement) {
  const row = { id: 's1', name: settlement.name, tier: settlement.tier, timestamp: '2026-12-22T00:00:00.000Z', settlement, campaignState: { phase: 'draft', eventLog: [], locks: {} } };
  act(() => { useStore.setState({ settlement, savedSettlements: [row], activeSaveId: 's1', townEdit: null, aiSettlement: null, lastRegenerationDelta: null }); });
  return row;
}
const KIT = { ...INERT_KIT, owner: true, editing: true };

/** Presses every tab of the drawn dossier and reads the whole container at each. */
async function readEveryTab(container) {
  const main = () => [...container.querySelectorAll('[role="tab"]')].filter((t) => !String(t.id).startsWith('sf-tab-'));
  const pages = () => [...container.querySelectorAll('[role="tab"][id^="sf-tab-"]')];
  await waitFor(() => expect(pages().length).toBeGreaterThan(0));
  const found = []; const read = [];
  for (let g = 0; g < Math.max(1, main().length); g++) {
    if (main()[g]) fireEvent.click(main()[g]);
    await waitFor(() => expect(pages().length).toBeGreaterThan(0));
    for (let i = 0; i < pages().length; i++) {
      const id = pages()[i].id.slice('sf-tab-'.length);
      if (read.includes(id)) continue;
      fireEvent.click(pages()[i]);
      await waitFor(() => { const p = container.querySelector(`#sf-panel-${id}`); expect(p).toBeTruthy(); expect(p.querySelector('[aria-busy="true"]')).toBeNull(); }, { timeout: 20_000 });
      read.push(id);
      for (const f of foldsIn(container)) found.push(`${id}: ${f}`);
    }
  }
  return { found, read };
}

const FACES = {
  'a town just forged': (s) => <OutputContainer settlement={s} hideHeader />,
  'the maker\'s saved town': (s) => <EditKitContext.Provider value={KIT}><OutputContainer settlement={s} readOnly saveId="s1" /></EditKitContext.Provider>,
  'the players\' page': (s) => <OutputContainer settlement={toPublicSafe(s)} readOnly playerView />,
  'a shared page that shows the maker\'s part': (s) => <OutputContainer settlement={toPublicSafe(s)} readOnly playerView={false} />,
};
/** Tabs every size and face draws. */
const ALWAYS = ['overview', 'substrate', 'institutions', 'services', 'economics', 'resources', 'power', 'defense', 'magic', 'viability', 'npcs', 'relationships', 'daily_life', 'traditions', 'history', 'rumors'];

describe('every tab of a settlement\'s page', () => {
  for (const size of SIZES) for (const [face, draw] of Object.entries(FACES)) {
    test(`${size}: ${face}: nothing opens or shuts but the bookmark and the named menus`, async () => {
      keep(towns[size]);
      const { container } = render(draw(towns[size]));
      const { found, read } = await readEveryTab(container);
      expect(read, 'NOT VACUOUS: the tabs were pressed and drawn').toEqual(expect.arrayContaining(ALWAYS));
      expect(found).toEqual([]);
    }, 120_000);
  }
});

const inRail = (settlement, child) => <EditKitContext.Provider value={KIT}><DossierRail name="A page" settlement={settlement}>{child}</DossierRail></EditKitContext.Provider>;
/** The History tab under the maker's own kit, its first quill pressed: the part's editing page. */
function Editing({ settlement }) {
  const kit = useEditKitState({ owner: true, saveId: 's1', overrides: null, edits: [], record: settlement, saveEdits: async () => [], updateSavedSettlement: () => {} });
  React.useEffect(() => {
    if (!kit.editing) kit.toggleEditing();
    else if (!kit.openAddress) document.querySelector('button[aria-label^="Edit "]')?.click();
  }, [kit]);
  return (
    <EditKitContext.Provider value={kit}>
      <DossierRail name="History" settlement={settlement}>{kit.openAddress ? <EditingPage address={kit.openAddress} /> : <HistoryTab settlement={settlement} narrativeNote={null} />}</DossierRail>
    </EditKitContext.Provider>
  );
}
const DELTA = { directEffects: [{ label: 'Food', before: 'adequate', after: 'strained' }], preservedCanon: [{ type: 'npc', label: 'Mara' }] };
const FINDINGS = { ok: false, summary: 'x', violations: [{ kind: 'invented_entity', field: 'f', key: 'k', label: 'A stranger', detail: 'Not in the town.' }, { kind: 'removed_entity', field: 'f', key: 'j', label: 'A lost one', detail: 'Gone.' }] };

describe('every page a settlement\'s page opens', () => {
  for (const size of SIZES) {
    const adding = (s) => {
      const house = s.institutions.find((i) => i?.name);
      return [['institution', 5], ['trade', 5], ['crisis', 3], ['person', 1], [`person:${galleryMemberKey(s.npcs[0])}`, 1], [`backs:${house.name}`, 1], ['powers', 1]];
    };
    test(`${size}: adding a house, a trade good, a crisis and a person; a person's; whom a house backs; the powers' names`, async () => {
      const s = towns[size];
      const found = [];
      for (const [kind, least] of adding(s)) {
        keep(s);
        const { container, unmount } = render(inRail(s, <TownAddingPage kind={kind} saveId="s1" onClose={() => {}} />));
        await waitFor(() => expect(container.querySelector('[data-town-page]')).toBeTruthy());
        await waitFor(() => expect(container.querySelectorAll('[data-town-choice], textarea, input, select').length, `NOT VACUOUS: ${kind}`).toBeGreaterThanOrEqual(least));
        if (least > 1) {
          // each choice stands open with nothing before it: it is itself the press that chooses it (LISTS 1)
          const rows = [...container.querySelectorAll('[data-town-choice]')];
          // RE-AIMED (REMOVING 1, (k)): was none pressed on opening; now the settlement's own names are, and no other
          const held = new Set([...s.institutions.map((i) => i.name), ...[s.stress].flat().map((e) => e?.type), ...s.economicState.primaryExports.map((g) => `export:${g}`), ...s.economicState.primaryImports.map((g) => `import:${g}`)]);
          expect(rows.every((b) => b.tagName === 'BUTTON' && b.getAttribute('aria-pressed') === String(held.has(b.dataset.townChoice))), `${kind}: every choice offers its press`).toBe(true);
        }
        for (const f of foldsIn(container)) found.push(`${kind}: ${f}`);
        unmount();
      }
      expect(found).toEqual([]);
    }, 120_000);
  }

  test('the search\'s results, a part\'s editing page, versions, what changed between two, sharing, the notices, a house\'s card', async () => {
    const s = towns.town;
    const row = keep(s);
    const tabs = ALWAYS.map((id) => ({ id, label: id }));
    const pages = {
      'the search\'s results': [<DossierSearchResults query="market" settlement={s} tabs={tabs} saveId="s1" onOpenTab={() => {}} />, '.lk-entry'],
      'a part\'s editing page': [<Editing settlement={s} />, '[data-edit-kit-page] [role="textbox"]'],
      versions: [<VersionsTab save={row} />, 'button'],
      'what changed between two versions': [<RegenerationDeltaCard delta={DELTA} heading="What the world did between these points" />, '#regen-delta-body'],
      sharing: [inRail(s, <MakerSharing saveId="s1" save={row} settlement={s} auth={{ user: { id: 'm' } }} />), '[data-sharing-form]'],
      'the notices above the tabs': [<DossierSessionNotices showNarrative violations={FINDINGS} onDismissViolations={() => {}} regenDelta={DELTA} onDismissRegenDelta={() => {}} partialFailure={{ failedFields: ['history'] }} aiError="Save it first." />, '#ai-violations-body'],
    };
    const found = [];
    for (const [page, [el, holds]] of Object.entries(pages)) {
      let view;
      await act(async () => { view = render(<React.Suspense fallback={null}>{el}</React.Suspense>); });
      await waitFor(() => expect(view.container.querySelectorAll(holds).length, `NOT VACUOUS: ${page}`).toBeGreaterThan(0));
      for (const f of foldsIn(document.body)) found.push(`${page}: ${f}`);
      view.unmount();
    }
    // a house's own card, opened from its name on the Power tab
    const { container } = render(FACES['the maker\'s saved town'](s));
    await waitFor(() => expect(container.querySelector('[role="tab"]')).toBeTruthy());
    for (const t of [...container.querySelectorAll('[role="tab"]')]) { if (container.querySelector('#sf-tab-power')) break; fireEvent.click(t); }
    fireEvent.click(container.querySelector('#sf-tab-power'));
    // (LISTS 1's base) a house's name opens the house's page in the tab's place (LINKS 1), no dialog: the name by its own mark
    const link = await waitFor(() => { const b = container.querySelector('#sf-panel-power [data-institution-link]'); expect(b).toBeTruthy(); return b; }, { timeout: 20_000 });
    fireEvent.click(link);
    await waitFor(() => expect(document.querySelector('[data-institution-page]'), 'the house\'s page is open').toBeTruthy());
    for (const f of foldsIn(document.body)) found.push(`a house's card: ${f}`);
    expect(found).toEqual([]);
  }, 120_000);
});

describe('the reader itself', () => {
  const read = (el) => { const { container } = render(el); return foldsIn(container); };
  test('it sees each kind of fold, and passes the bookmark and the named menus', () => {
    expect(read(<details><summary>More of it</summary>words</details>)).toHaveLength(2);
    expect(read(<button type="button" aria-expanded="false">Details</button>)).toHaveLength(1);
    expect(read(<button type="button" aria-haspopup="menu">A menu with no name here</button>)).toHaveLength(1);
    expect(read(<select aria-label="An unnamed picker"><option>a</option></select>)).toHaveLength(1);
    expect(read(<button type="button">Show more</button>)).toHaveLength(1);
    expect(read(<button type="button">Trade {'\u25BE'}</button>)).toHaveLength(1);
    expect(read(<button type="button">A step +</button>)).toHaveLength(1);
    expect(read(<aside className="lk-dr"><details><summary>Jump to</summary></details></aside>)).toEqual([]);
    expect(read(<select className="lk-sl-select" aria-label="Pages"><option>a</option></select>)).toEqual([]);
    expect(read(<button type="button" aria-haspopup="dialog" aria-label="Go to Mill">Mill</button>)).toEqual([]);
  });
});
