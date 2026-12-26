/** @vitest-environment jsdom */
/**
 * tests/ui/sampleWordsShown.test.jsx: WHAT IS WRITTEN FOR A SAMPLE, ON THE PAGE OF WHOEVER SAVED IT (SAMPLE WORDS, 2026-12-25). Its page in the
 * Gallery: sharedSampleWords.test.jsx. RE-AIMED (SAMPLE WORDS I8): the page was also a visit's draft on Create; a visit leads to the Gallery now, so the cases
 * that stood on that draft stand on the saved page, and a draft there wears none of it.
 *
 *   1. nothing written reaches the store, a save, an export, a version, a shared page, the players' view, a count or a message to a server;
 *   2. the pair in the black bar: "Enhanced" at first, a press changes the text and nothing else, and it is the page's own state;
 *   3. the thesis, the notes, the hours and Guidance are read as a narrated settlement's are, and "Simulated" shows none of them;
 *   4. "Available at launch" stands on the label line of the narrated passage while purchases are closed;
 *   5. the maker's own words stand over both texts;
 *   6. Edit mode and the search show the words that stand on the page, and a rule reads the forge's own;
 *   7. no text jumps into the other: the page waits a short while for the words, and never changes once it stands.
 */
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';

const held = vi.hoisted(() => ({ words: /** @type {any} */ (null), here: true, ask: /** @type {null | (() => Promise<any>)} */ (null), sent: /** @type {any[]} */ ([]), open: false }));
vi.mock('../../src/lib/sampleWordsLoad.js', () => ({
  isWritten: (/** @type {string} */ id) => id === 'sample-cnocby' && !!held.words,
  wordsHere: () => (held.here ? held.words : null), askForWords: () => (held.ask ? held.ask() : Promise.resolve(held.words)),
}));
vi.mock('../../src/lib/analytics.js', async (real) => {
  const mod = /** @type {any} */ (await real());
  const track = (/** @type {any[]} */ ...given) => { held.sent.push(['count', ...given]); };
  return { ...mod, track, Funnel: { ...mod.Funnel, track } };
});
vi.mock('../../src/lib/saves.js', async (real) => {
  const mod = /** @type {any} */ (await real());
  const say = (/** @type {string} */ name, /** @type {any} */ answer) => (/** @type {any[]} */ ...given) => { held.sent.push([name, ...given]); return Promise.resolve(answer); };
  return { ...mod, saves: { ...mod.saves, save: say('save', 'row-9'), update: say('update', {}), list: () => Promise.resolve([]) } };
});
vi.mock('../../src/utils/generateSettlementPDF.js', () => ({ generateSettlementPDF: async (/** @type {any[]} */ ...given) => { held.sent.push(['pdf', ...given]); } }));
vi.mock('../../src/lib/launchGate.js', async (real) => ({ ...(/** @type {any} */ (await real())), purchasesOpen: () => held.open }));

import { useStore } from '../../src/store/index.js';
import { preloadCampaignRuntimeForStore } from '../../src/store/campaignRuntimeBridge.js';
import OutputContainer from '../../src/components/OutputContainer.jsx';
import PublicDossierView from '../../src/components/PublicDossierView.jsx';
import PastDossier from '../../src/components/dossier/PastDossier.jsx';
import { WizardOutputToolbar } from '../../src/components/generate/WizardOutputToolbar.jsx';
import { SaveToLibraryButton } from '../../src/components/generate/SaveToLibraryButton.jsx';
import ExportDraftButton from '../../src/components/generate/ExportDraftButton.jsx';
import { EditKitContext } from '../../src/components/editKit/EditKitContext.jsx';
import EditingPage from '../../src/components/editKit/EditingPage.jsx';
import { TellingContext, WORDS_WAIT_MS } from '../../src/components/dossier/useSampleWords.js';
import { keptKitOf } from '../../src/components/editKit/keptKit.js';
import { composeTonightSheet } from '../../src/domain/summary/tonightSheet.js';
import { printRecordOf } from '../../src/domain/display/printRecord.js';
import { toPublicSafe } from '../../src/domain/display/publicSafe.js';
import { standingWords } from '../../src/lib/sampleWords.js';
import { withWritten, writtenFor } from '../../src/domain/display/writtenWords.js';
import { searchDossier } from '../../src/domain/dossier/dossierSearch.js';
import { SAMPLE_SETTLEMENTS } from '../../src/data/sampleSettlements.js';
import { forgeSample, withNeeds } from '../../scripts/sample-words.mjs';
import { emptyFile } from '../helpers/sampleWordsGuard.js';
import { ARRIVAL, wordsOfMine } from '../helpers/sampleWordsOfMine.js';

/** @type {any} */ let TOWN;
/** @type {any} */ let WORDS;
/** @type {string[]} every written text, and a piece of it that no forge writes */ let WRITTEN;
const FIRST = useStore.getState();
const clone = (/** @type {any} */ v) => JSON.parse(JSON.stringify(v));
/** Whatever is handed, with everything a reader of an object could find in it, symbols and all. @param {any} v */
const deep = (v) => { const seen = new Set(); let out = ''; const walk = (/** @type {any} */ x) => { if (typeof x === 'string') out += `${x}\n`; else if (x && typeof x === 'object' && !seen.has(x)) { seen.add(x); for (const k of Reflect.ownKeys(x)) { try { walk(x[k]); } catch { /* a getter of the window's */ } } } }; walk(v); return out; };
const nothingWrittenIn = (/** @type {any} */ v, /** @type {string} */ where) => { const all = deep(v); for (const w of WRITTEN) expect(all.includes(w), `${where}: ${w}`).toBe(false); };

beforeAll(async () => {
  window.scrollTo = () => {};
  window.HTMLElement.prototype.scrollIntoView = function () {};
  await preloadCampaignRuntimeForStore(useStore);
  TOWN = forgeSample(SAMPLE_SETTLEMENTS[0]);
  WORDS = wordsOfMine(TOWN);
  WRITTEN = ['Smoke comes first', 'Nothing else will do', 'never said aloud', 'keeps its own counsel', 'anyone else', 'never unseen', 'smoke goes up before', 'burns longer than the rest',
    'Every gate squeaks', 'borrowed a ladder', 'keeps an eye on', 'locked tonight', 'count the coins aloud', 'already knows'];
  expect(WRITTEN.filter((w) => !deep(WORDS).includes(w))).toEqual([]);
}, 60_000);
beforeEach(() => {
  Object.assign(held, { words: WORDS, here: true, ask: null, sent: [], open: false });
  history.replaceState(null, ''); localStorage.clear();
  useStore.setState({ ...FIRST, auth: { ...FIRST.auth, tier: 'free', role: 'user', user: { id: 'u-1', email: 'maker@example.test' } }, settlement: TOWN, activeSaveId: null, aiSettlement: null, aiDailyLife: null,
    savedSettlements: [], savedSettlementsLoaded: true, savedSettlementsOwnerId: 'u-1' }, true);
  vi.stubGlobal('fetch', vi.fn(async (/** @type {any[]} */ ...given) => { held.sent.push(['fetch', ...given]); return new Response('{}'); }));
});
afterEach(() => { cleanup(); vi.unstubAllGlobals(); vi.useRealTimers(); });

const savedRow = (more = {}) => ({ id: 'x', name: TOWN.name, tier: TOWN.tier, settlement: TOWN, ...more });
const panel = () => /** @type {HTMLElement} */ (screen.getByRole('tabpanel'));
const text = () => String(panel().textContent);
const tab = (/** @type {string} */ id) => act(async () => { fireEvent.click(/** @type {HTMLElement} */ (document.getElementById(`sf-tab-${id}`))); });
const group = (/** @type {string} */ name) => act(async () => { fireEvent.click(screen.getAllByRole('tab', { name })[0]); });
const pair = () => screen.queryByRole('group', { name: 'Text shown' });
const press = (/** @type {string} */ name) => act(async () => { fireEvent.click(within(/** @type {HTMLElement} */ (pair())).getByRole('button', { name })); });
const drawn = async (/** @type {string} */ id) => waitFor(() => { if (!document.getElementById(`sf-panel-${id}`)?.textContent || document.querySelector('[aria-busy=true]')) throw new Error(`waiting for ${id}`); }, { timeout: 15_000 });
/** The saved settlement's page as the Library draws it. */
async function savedPage(/** @type {any} */ { kit = null, town = TOWN, arrive = 'overview', beside = null } = {}) {
  useStore.setState({ savedSettlements: [savedRow({ settlement: town })], activeSaveId: 'x', settlement: town });
  const page = <OutputContainer settlement={town} readOnly saveId="x" rail={{ arrive }} suppressNarrativeCta />;
  const view = render(kit ? <EditKitContext.Provider value={kit}>{page}</EditKitContext.Provider> : <>{beside}{page}</>);
  await drawn(arrive);
  return view;
}
/** The made draft as Create draws it: its bar above, the dossier under it. */
async function draftPage() {
  const view = render(<><WizardOutputToolbar settlement={TOWN} maxWidth={1000} /><OutputContainer hideHeader draft={{ settlement: TOWN }} /></>);
  await drawn('overview');
  return view;
}

describe('1. nothing written leaves the page', () => {
  it('the store holds what it held, and the counts, the saves and the messages carry none of it', async () => {
    await savedPage({ beside: <SaveToLibraryButton {...{ settlement: TOWN, canSave: true, saveId: null, onSignIn: () => {} }} /> });
    const before = deep(useStore.getState());
    expect(text()).toContain('Smoke comes first');
    nothingWrittenIn(useStore.getState(), 'the store');
    await press('Simulated');
    await press('Enhanced');
    await group('World');
    await drawn('npcs');
    expect(deep(useStore.getState()).length).toBeGreaterThan(before.length * 0.9);
    await act(async () => { fireEvent.click(screen.getAllByRole('button', { name: /Save to Library/ })[0]); });
    await waitFor(() => expect(held.sent.some(([what]) => what === 'save')).toBe(true), { timeout: 15_000 });
    await act(async () => { await new Promise((r) => setTimeout(r, 50)); });
    expect(held.sent.some(([what]) => what === 'count'), 'positive control: counts were read').toBe(true);
    nothingWrittenIn(held.sent, 'what was sent');
    nothingWrittenIn(useStore.getState(), 'the store after a save');
    nothingWrittenIn({ ...localStorage }, 'the browser\'s store');
  }, 60_000);

  it('an export takes the forge\'s own text', async () => {
    held.open = true;
    useStore.setState({ auth: { ...useStore.getState().auth, tier: 'premium', role: 'admin' } });
    await savedPage({ beside: <ExportDraftButton /> });
    expect(text()).toContain('Smoke comes first');
    await act(async () => { fireEvent.click(screen.getAllByRole('button', { name: /Export dossier/ })[0]); });
    const go = await waitFor(() => { const b = screen.getAllByRole('button', { hidden: true }).filter((x) => /^(Export|Download|Make)/.test(String(x.textContent)) && x.textContent !== 'Export dossier').at(-1); if (!b) throw new Error(`the sheet: ${screen.getAllByRole('button', { hidden: true }).map((x) => x.textContent).join(' | ')}`); return b; });
    await act(async () => { fireEvent.click(/** @type {HTMLElement} */ (go)); });
    await waitFor(() => expect(held.sent.some(([what]) => what === 'pdf')).toBe(true), { timeout: 10_000 });
    nothingWrittenIn(held.sent, 'the export');
  }, 60_000);

  it('a shared page, the players\' view and a version show the forge\'s own text and no pair', async () => {
    const shared = toPublicSafe(TOWN);
    for (const [where, page] of /** @type {[string, any][]} */ ([
      ['the Gallery', <PublicDossierView key="a" dossier={{ settlement: TOWN, name: TOWN.name, tier: TOWN.tier, viewCount: 1, shareDm: true }} />],
      ['a private link', <PublicDossierView key="b" dossier={{ settlement: shared, name: TOWN.name, tier: TOWN.tier, viewCount: 1, shareDm: false }} />],
      ['the players\' view of a saved one', <OutputContainer key="c" settlement={TOWN} readOnly saveId="x" playerView suppressNarrativeCta />],
      ['a version', <PastDossier key="d" state={{ settlement: TOWN }} />],
    ])) {
      const { container } = render(page);
      await drawn('overview');
      expect(pair(), where).toBeNull();
      nothingWrittenIn(String(container.textContent), where);
      expect(container.textContent, `${where}: positive control`).toContain(TOWN.arrivalScene.slice(0, 40));
      cleanup();
    }
  }, 60_000);

  it('a record with written texts hung on it is written out without them', () => {
    const told = withWritten(TOWN, standingWords(TOWN, WORDS)?.places ?? []);
    expect(writtenFor(told, 'arrivalScene')).toMatch(/^Smoke comes first/);
    expect(writtenFor({ ...told }, 'arrivalScene'), 'a spread copy keeps it').toMatch(/^Smoke comes first/);
    expect(JSON.stringify(told)).toBe(JSON.stringify(TOWN));
    expect(Object.keys(told)).toEqual(Object.keys(TOWN));
    nothingWrittenIn(structuredClone(told), 'a structured clone');
  });
});

describe('2. the pair', () => {
  it('stands in a saved page\'s bar, "Enhanced" at first, and changes the text alone; a draft on Create has none, and the forge\'s own text', async () => {
    const draft = await draftPage();
    expect(pair()).toBeNull();
    expect(draft.container.textContent).toContain(TOWN.arrivalScene.slice(0, 40));
    nothingWrittenIn(String(draft.container.textContent), 'the draft');
    cleanup();
    {
      const { container } = await savedPage();
      const bar = /** @type {HTMLElement} */ (container.querySelector('[data-dark-bar]'));
      expect(within(bar).getByRole('group', { name: 'Text shown' })).toBeTruthy();
      const on = (/** @type {string} */ name) => within(bar).getByRole('button', { name }).getAttribute('aria-pressed');
      expect([on('Enhanced'), on('Simulated')]).toEqual(['true', 'false']);
      await group('World');
      await drawn('npcs');
      expect(text()).toContain('Nothing else will do.');
      const [entries, address, mode] = [history.length, location.href, useStore.getState().showNarrative];
      const prefs = JSON.stringify(useStore.getState().userPrefs);
      await press('Simulated');
      expect([on('Enhanced'), on('Simulated')]).toEqual(['false', 'true']);
      expect(panel().id).toBe('sf-panel-npcs');
      nothingWrittenIn(String(container.textContent), 'Simulated');
      expect([history.length, location.href, useStore.getState().showNarrative, JSON.stringify(useStore.getState().userPrefs)]).toEqual([entries, address, mode, prefs]);
      await press('Enhanced');
      expect(text()).toContain('Nothing else will do.');
      cleanup();
      history.replaceState(null, '');
    }
  }, 60_000);

  it('is chosen anew at each opening', async () => {
    await savedPage();
    await press('Simulated');
    cleanup();
    await savedPage();
    expect(within(/** @type {HTMLElement} */ (pair())).getByRole('button', { name: 'Enhanced' }).getAttribute('aria-pressed')).toBe('true');
  }, 30_000);

  it('brings no act of narration with it, and takes none away', async () => {
    const acts = () => screen.queryAllByRole('button', { hidden: true }).map((b) => String(b.textContent)).filter((w) => /narrat/i.test(w) && w !== 'Enhanced');
    held.words = null;
    await savedPage();
    const without = acts();
    cleanup();
    held.words = WORDS;
    await savedPage();
    expect(acts()).toEqual(without);
  }, 30_000);

  it.each([
    ['the file is empty', () => { held.words = null; }, () => TOWN],
    ['the settlement is no sample', () => {}, () => ({ ...TOWN, _seed: 'another', _config: {} })],
    ['an older settlement grew from a sample\'s seed', () => {}, () => ({ ...TOWN, _seed: 'cnocby-033a-older', _config: { ...TOWN._config, _forkedFromSample: 'sample-cnocby' } })],
    ['the maker narrated it themselves', () => { useStore.setState({ aiSettlement: { ...TOWN, thesis: 'Mine.' }, showNarrative: false }); }, () => TOWN],
    ['every word of it speaks of what is gone', () => { held.words = withNeeds(TOWN, { ...emptyFile(), thesis: WORDS.thesis }); }, () => ({ ...TOWN, name: 'Newtown' })],
  ])('does not stand where %s', async (_, set, town) => {
    set();
    const { container } = await savedPage({ town: town() });
    expect(container.querySelector('[data-sample-text]')).toBeNull();
    nothingWrittenIn(String(container.textContent), 'the page');
  }, 30_000);
});

describe('3. every part where a narrated settlement shows it', () => {
  it('the thesis, the notes, the hours and Guidance, and none of them on "Simulated"', async () => {
    const { container } = await savedPage();
    for (const passage of WORDS.thesis.split('\n\n')) expect(container.textContent).toContain(passage);
    await tab('dm_compass');
    await drawn('dm_compass');
    const { hooks, redFlags, twist } = WORDS.dmCompass;
    for (const line of [...hooks, ...redFlags, twist, ...WORDS.identityMarkers, WORDS.frictionPoints[0].what, WORDS.connectionsMap[0].nature]) expect(text()).toContain(line);
    await press('Simulated');
    await drawn('overview');
    expect(document.getElementById('sf-tab-dm_compass')).toBeNull();
    nothingWrittenIn(String(container.textContent), 'the Overview');
    await press('Enhanced');
    await drawn('dm_compass');
    await group('Systems');
    await tab('economics');
    await drawn('economics');
    expect(container.textContent).toContain(WORDS.notes.economics);
    await group('World');
    await drawn('npcs');
    expect(container.textContent).toContain(WORDS.notes.npcs);
    await tab('daily_life');
    await drawn('daily_life');
    for (const hour of Object.values(WORDS.dailyLife)) expect(text()).toContain(hour);
    await press('Simulated');
    nothingWrittenIn(String(container.textContent), 'Daily life');
  }, 60_000);
});

describe('4. "Available at launch"', () => {
  const label = (/** @type {HTMLElement} */ container) => /** @type {HTMLElement} */ (container.querySelector('blockquote.lk-quote')?.previousElementSibling);
  it('stands once, beside the passage\'s "Enhanced", while purchases are closed, and goes the day they open', async () => {
    const { container } = await savedPage();
    expect(label(container).textContent).toBe('EnhancedAvailable at launch');
    await press('Simulated');
    expect(screen.queryByText('Available at launch')).toBeNull();
    cleanup();
    held.open = true;
    expect(label((await savedPage()).container).textContent).toBe('Enhanced');
  }, 30_000);

  it('does not stand over a passage the reader had narrated themselves', async () => {
    useStore.setState({ aiSettlement: { ...TOWN, thesis: 'Mine.' }, showNarrative: true });
    const { container } = await savedPage();
    expect(label(container).textContent).toBe('Enhanced');
    expect(container.textContent).toContain('Mine.');
  }, 30_000);
});

describe('5. the maker\'s own words', () => {
  it('stand over both texts, even where they are what the forge wrote', async () => {
    for (const mine of ['My own arrival.', TOWN.arrivalScene]) {
      const edits = [{ part: ARRIVAL, field: ['arrivalScene'], html: mine, font: 'lora', size: 'body', ink: 'ink' }];
      const { container } = await savedPage({ kit: keptKitOf(TOWN, edits) });
      const arrival = () => String(container.querySelector('[data-testid="overview-place-arrival"]')?.textContent);
      expect(arrival()).toContain(mine.slice(0, 40));
      expect(arrival()).not.toContain('Smoke comes first');
      await press('Simulated');
      expect(arrival()).toContain(mine.slice(0, 40));
      cleanup();
    }
  }, 30_000);
});

describe('6. what reads the page, and what reads the record', () => {
  const told = () => withWritten(TOWN, standingWords(TOWN, WORDS)?.places ?? []);
  /** The arrival as the page prints it, and Edit mode opens with (2026-12-25, a slip about the place: a village of roundhouses has no "newer halls"). */
  const ARRIVAL_PRINTED = "There is nothing much to look at as you come into Cnocby: a mended fence, a painted door, a bench beside a house. Old earth banks still show between the houses. Cnocby has one smithy, and its front is dark with soot. People call greetings across the lane and ask after each other's families. An old woman points out where the fire stopped.";

  it('Edit mode opens with the words that stand on the page', async () => {
    const kit = /** @type {any} */ ({ ...keptKitOf(TOWN, []), owner: true, record: TOWN, openAddress: ARRIVAL });
    const page = (/** @type {(r: any) => any} */ tell) => render(<EditKitContext.Provider value={kit}><TellingContext.Provider value={tell}><EditingPage address={ARRIVAL} saveId="x" /></TellingContext.Provider></EditKitContext.Provider>);
    page(() => told());
    expect(document.querySelector('.ek-field__words')?.textContent).toMatch(/^Smoke comes first/);
    cleanup();
    page((r) => r);
    expect(document.querySelector('.ek-field__words')?.textContent).toBe(ARRIVAL_PRINTED);
  }, 30_000);

  it('and the dossier hands it them: narrated while "Enhanced" is chosen, the forge\'s own while "Simulated" is', async () => {
    const kit = (/** @type {string | null} */ open) => /** @type {any} */ ({ ...keptKitOf(TOWN, []), owner: true, record: TOWN, openAddress: open });
    const page = (/** @type {string | null} */ open) => <EditKitContext.Provider value={kit(open)}><OutputContainer settlement={TOWN} readOnly saveId="x" suppressNarrativeCta /></EditKitContext.Provider>;
    useStore.setState({ savedSettlements: [savedRow()], activeSaveId: 'x' });
    const { rerender } = render(page(null));
    await drawn('overview');
    const field = () => waitFor(() => { const f = document.querySelector('.ek-field__words'); if (!f?.textContent) throw new Error('the editing page'); return String(f.textContent); }, { timeout: 10_000 });
    rerender(page(ARRIVAL));
    expect(await field()).toMatch(/^Smoke comes first/);
    rerender(page(null));
    await drawn('overview');
    await press('Simulated');
    rerender(page(ARRIVAL));
    expect(await field()).toBe(ARRIVAL_PRINTED);
  }, 30_000);

  it('the search finds the words that stand, and not those they stand in the place of', () => {
    const found = (/** @type {any} */ town, /** @type {string} */ q) => searchDossier(town, q, {}, {}).groups.flatMap((g) => g.objects.map((o) => o.type));
    expect(found(told(), 'nothing else will do')).toEqual(['npc']);
    expect(found(TOWN, 'nothing else will do')).toEqual([]);
    const marked = withWritten(TOWN, [{ path: 'institutions.2.desc', text: 'Grinds.' }]);
    const was = TOWN.institutions[2].desc.slice(0, 30);
    expect(found(TOWN, was)).toContain('institution');
    expect(found(marked, was)).not.toContain('institution');
  });

  it('the table view opens with them', () => {
    const sheet = composeTonightSheet(printRecordOf(withWritten(TOWN, [{ path: 'pressureSentence', text: 'It is late.' }]), { audience: 'owner' }));
    expect(sheet.crisis ? 'It is late.' : sheet.opening).toBe('It is late.');
  });

  it('no field of the record a page is handed is another, so no rule can answer otherwise', () => {
    const every = (/** @type {any} */ a, /** @type {any} */ b, /** @type {string} */ at) => {
      if (!a || typeof a !== 'object') { expect(b, at).toBe(a); return; }
      expect(Object.keys(b), at).toEqual(Object.keys(a));
      for (const k of Object.keys(a)) every(a[k], b[k], `${at}.${k}`);
    };
    every(TOWN, told(), 'record');
    expect(told().npcs[0]).not.toBe(TOWN.npcs[0]);
    expect(clone(told())).toEqual(TOWN);
  });
});

describe('7. no text jumps into the other', () => {
  const shows = () => String(document.body.textContent);

  it('the page waits for the words, and opens narrated', async () => {
    /** @type {(w: any) => void} */ let come = () => {};
    Object.assign(held, { here: false, ask: () => new Promise((r) => { come = r; }) });
    useStore.setState({ savedSettlements: [savedRow()], activeSaveId: 'x' });
    render(<OutputContainer settlement={TOWN} readOnly saveId="x" suppressNarrativeCta />);
    await waitFor(() => expect(screen.getByRole('tabpanel').querySelector('[aria-busy=true]')).toBeTruthy());
    expect(shows()).not.toContain(TOWN.arrivalScene.slice(0, 40));
    await act(async () => { come(WORDS); });
    await drawn('overview');
    expect(text()).toContain('Smoke comes first');
  }, 30_000);

  it('words that come late, and a fetch that fails, leave the forge\'s own text standing for that opening', async () => {
    /** @type {(w: any) => void} */ let come = () => {};
    for (const [ask, after] of /** @type {[() => Promise<any>, () => void][]} */ ([
      [() => new Promise((r) => { come = r; }), () => come(WORDS)],
      [() => Promise.resolve(null), () => {}],
    ])) {
      Object.assign(held, { here: false, ask });
      useStore.setState({ savedSettlements: [savedRow()], activeSaveId: 'x' });
      render(<OutputContainer settlement={TOWN} readOnly saveId="x" suppressNarrativeCta />);
      await act(async () => { await new Promise((r) => setTimeout(r, WORDS_WAIT_MS + 60)); });
      await drawn('overview');
      expect(text()).toContain(TOWN.arrivalScene.slice(0, 40));
      expect(pair()).toBeNull();
      await act(async () => { after(); held.here = true; await new Promise((r) => setTimeout(r, 30)); });
      expect(text()).toContain(TOWN.arrivalScene.slice(0, 40));
      expect(pair()).toBeNull();
      cleanup();
    }
  }, 30_000);
});
