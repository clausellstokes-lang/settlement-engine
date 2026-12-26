/**
 * @vitest-environment jsdom
 *
 * tests/security/changeLogMakerAlone.test.jsx: THE CHRONICLE REACHES NOBODY BUT THE MAKER (CHRONICLE 1, F 5, and CHRONICLE 2; the owner's words of
 * 2026-12-23, "Chronicles does not show in shared"), on this side of the database (the server's half: changeLogMakerAlone.pglite.test.js).
 *
 * A settlement whose Chronicle holds a marked word in every place an entry has one. The maker's own Notes ask the table and print it; the Gallery's page and
 * the private link (even where an answer carried it), a shared map's member, the player view, what a narration is sent and what a usage event says do not, and
 * none of them asks the table for anything. A shared page and the player view have no "Chronicle" at all.
 */
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({ storeState: /** @type {any} */ ({ settlement: null, savedSettlements: [], userPrefs: {} }), asked: /** @type {string[]} */ ([]), rows: /** @type {any[]} */ ([]) }));
vi.mock('../../src/store/index.js', () => {
  const useStore = (/** @type {any} */ selector) => selector(mocks.storeState);
  useStore.getState = () => mocks.storeState;
  return { useStore };
});
vi.mock('../../src/lib/supabase.js', () => {
  /** A read of any table: the Chronicle's rows stand in its own, every other is empty. @param {string} name */
  const chain = (name) => new Proxy({}, { get: (_t, key) => (key === 'then' ? (/** @type {any} */ ok) => ok({ data: name === 'settlement_changes' ? mocks.rows : [], error: null }) : () => chain(name)) });
  return { supabase: { from: (/** @type {string} */ name) => { mocks.asked.push(name); return chain(name); }, rpc: vi.fn(async (/** @type {string} */ name) => { mocks.asked.push(name); return { data: [], error: null }; }) }, isConfigured: true };
});
vi.mock('../../src/generators/aiLayer', () => ({ runTemplateNarrative: vi.fn() }));
vi.mock('../../src/components/new/tabs/OverviewTab', () => ({ default: () => <div data-testid="overview-stub" /> }));

import OutputContainer from '../../src/components/OutputContainer.jsx';
import PublicDossierView from '../../src/components/PublicDossierView.jsx';
import { atRestDossier, fetchPartyLinkDossier, fetchPublicDossier } from '../../src/lib/gallery.js';
import { buildChronicleContextFromSave } from '../../src/store/aiChronicleContext.js';
import { extractSettlementFingerprint } from '../../src/lib/structuralFingerprint.js';

const WORD = 'Quernmarrow';
const ACTS = [{ act: 'remove', of: 'person', id: `npc.${WORD}`, name: WORD }];
const THINGS = [{ op: 'remove', page: 'npcs', name: WORD, lines: [{ label: 'Wants', was: `${WORD} at rest.` }] }];
const HEAD = { acts: ACTS, own: [{ label: 'Wants', was: `${WORD} at rest.`, op: 'remove' }], more: { added: [WORD] } };
/** The table's own row, as the maker's read has it. */
const ROW = { entry_id: 'e1', at: '2026-12-23T10:00:00.000Z', kinds: ['people'], head: HEAD, things: THINGS };
/** The same as an answer that carried it anywhere would. */
const CARRIED = [{ id: 'e1', at: ROW.at, kinds: ROW.kinds, ...HEAD, things: THINGS }];
const TOWN = () => ({ name: 'Ashford Weir', tier: 'village', population: 90, npcs: [], institutions: [] });
const SAVE = () => ({ id: 'save-1', name: 'Ashford Weir', tier: 'village', createdAt: '2026-12-01T10:00:00.000Z', settlement: TOWN(), aiData: {}, versionHistory: [],
  campaignState: { phase: 'canon', eventLog: [], changeLog: CARRIED } });
/** An answer that carries the log in every place an answer could. */
const ANSWER = () => ({ id: '1', public_slug: 's1', slug: 's1', name: 'Ashford Weir', tier: 'village', data: { ...TOWN(), changeLog: CARRIED, changes: CARRIED, settlement_changes: [ROW], campaignState: SAVE().campaignState },
  dossier: { ...TOWN(), changeLog: CARRIED, changes: CARRIED, settlement_changes: [ROW], campaignState: SAVE().campaignState }, campaign_state: SAVE().campaignState, changeLog: CARRIED, changes: CARRIED, settlement_changes: [ROW], chronicle: [{ id: 'x', narrativeSummary: WORD }],
  published_at: '2026-01-01', view_count: 1 });

/** The Chronicle's table, or its one function, was asked for something. */
const asked = () => mocks.asked.filter((name) => /settlement_change/.test(name));
beforeEach(() => { mocks.asked = []; mocks.rows = [ROW]; mocks.storeState = { settlement: null, savedSettlements: [SAVE()], userPrefs: {}, campaigns: [], auth: { user: null, tier: 'free' } }; });
afterEach(cleanup);

/** Every word of a page, each of its tabs opened in turn. */
async function everyTab() {
  const read = [document.body.innerHTML];
  const names = () => [...document.querySelectorAll('[role="tab"]')].map((t) => t.textContent || '');
  for (const group of names()) {
    const tab = [...document.querySelectorAll('[role="tab"]')].find((t) => t.textContent === group);
    if (!tab) continue;
    await act(async () => { fireEvent.click(tab); });
    read.push(document.body.innerHTML);
    for (const name of names()) {
      const inner = [...document.querySelectorAll('[role="tab"]')].find((t) => t.textContent === name);
      if (inner) await act(async () => { fireEvent.click(inner); });
      read.push(document.body.innerHTML);
    }
  }
  return read.join('\n');
}

describe('the maker reads it, and only the maker', () => {
  it('on the maker\'s own saved settlement the Notes have a "Chronicle", and it says the word', async () => {
    render(<OutputContainer settlement={TOWN()} readOnly saveId="save-1" />);
    await act(async () => { fireEvent.click(await screen.findByText('GM’s Tab')); });
    await act(async () => { fireEvent.click(await screen.findByText('Chronicle')); });
    // the page of the Chronicle is a late part of its own: 15 s for its first load, as at every such boundary (npcAuthoringScope :: openMara)
    expect(await screen.findByText('Every change to this settlement, newest first. Off the record.', {}, { timeout: 15_000 })).toBeTruthy();
    await screen.findByText(`Wants:`, { exact: false }).catch(() => null);
    expect(document.body.textContent).toContain(`Removed ${WORD}.`);
    expect(document.body.textContent).toContain(`${WORD} at rest.`);
    expect(asked()).toEqual(['settlement_changes']);
  }, 60_000);
  it('the player view of the same saved settlement: no "Chronicle", no "Versions", and the word on no tab', async () => {
    render(<OutputContainer settlement={TOWN()} readOnly saveId="save-1" playerView />);
    await screen.findByText('Summary');
    const page = await everyTab();
    expect(page).toContain('Summary');
    expect(page).not.toContain(WORD); // anchored: the settlement's own words are found in the same reading
    for (const label of ['Chronicle', 'Versions', 'GM notes']) expect(page, label).not.toContain(`>${label}<`); // anchored: the settlement's own words are found in the same reading
    expect(asked()).toEqual([]);
  });
  it('a settlement that is not saved has no "Chronicle"', async () => {
    render(<OutputContainer settlement={TOWN()} />);
    await act(async () => { fireEvent.click(await screen.findByText('GM’s Tab')); });
    expect(await screen.findByRole('tab', { name: 'GM notes' })).toBeTruthy();
    expect(screen.queryByText('Chronicle')).toBeNull(); // anchored: the Notes are open, above
  });
  for (const shareDm of [false, true]) {
    it(`the Gallery's page and the private link, an answer that carried it (everything shown: ${shareDm})`, async () => {
      const page = await fetchPublicDossier(null, { answer: { ...ANSWER(), ...(shareDm ? { data: TOWN() } : {}), gallery_share_dm: shareDm } }); // the Chronicle never stands on the settlement's own record
      const link = await fetchPartyLinkDossier(null, { answer: ANSWER() });
      for (const dossier of [page, link]) {
        expect(dossier?.name).toBe('Ashford Weir');
        expect(dossier?.chronicle).toEqual([]);
        expect(JSON.stringify(dossier)).not.toContain(WORD); // anchored: the settlement's own words are found in the same reading
        render(<PublicDossierView dossier={dossier} showHeader={false} />);
        await screen.findByText('Summary');
        const drawn = await everyTab();
        expect(drawn).not.toContain(WORD); // anchored: the settlement's own words are found in the same reading
        expect(drawn).not.toContain('>Chronicle<'); // anchored: the settlement's own words are found in the same reading
        cleanup();
      }
      expect(asked()).toEqual([]);
    });
  }
  it('a shared map\'s member', () => {
    const member = atRestDossier({ ...ANSWER(), chronicle: [] });
    expect(member.name).toBe('Ashford Weir');
    expect(JSON.stringify(member)).not.toContain(WORD); // anchored: the settlement's own words are found in the same reading
  });
  it('what a narration is sent, and what a usage event says of a save', () => {
    const save = { ...SAVE(), campaignState: { ...SAVE().campaignState, canonizedAt: '2026-12-02T10:00:00.000Z', eventLog: [{ id: 'p', timestamp: '2026-12-03T10:00:00.000Z', narrativeSummary: 'The bridge fell.', event: { id: 'p', type: 'x' } }] } };
    const sent = JSON.stringify(buildChronicleContextFromSave(save, save.settlement));
    expect(sent).toContain('The bridge fell.');
    expect(sent).not.toContain(WORD); // anchored: the settlement's own words are found in the same reading
    const said = JSON.stringify(extractSettlementFingerprint(save.settlement, save));
    expect(said).toContain('"phase":"canon"');
    expect(said).not.toContain(WORD); // anchored: the settlement's own words are found in the same reading
  });
});
