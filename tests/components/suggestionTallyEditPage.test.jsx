/** @vitest-environment jsdom */
/**
 * THE EDITING PAGE TELLS WHICH SUGGESTED LINES WERE SHOWN, TRIED AND KEPT (USAGE 2): one event for each field visited, at Save, at Cancel and
 * when the page is left, once; codes alone; nothing on a page that is not the maker's; and
 * an event that cannot be sent holds back no Save. The suggestions are a stand-in, as in editKitPageReady.test.jsx.
 */
import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';

const sent = vi.hoisted(() => ({ events: [], fails: false }));
vi.mock('../../src/lib/analytics.js', async (importOriginal) => ({ ...(await importOriginal()), track: (name, props) => { if (name !== 'suggestions_seen') return; if (sent.fails) throw new Error('no way out'); sent.events.push(props); } }));
vi.mock('../../src/domain/editKit/ready/index.js', () => ({ readyTexts: async ({ turn, field }) => ({ more: turn === 0,
  texts: field[0] === 'reason' ? [`A salt road ${turn ? 'past' : 'to'} Mira Vale.`, `A ford ${turn ? 'kept' : 'held'} by Bo Ash.`].map((words) => ({ words, lay: [{ field: ['reason'], words }] })) : [] }) }));

import { EditKitContext } from '../../src/components/editKit/EditKitContext.jsx';
import { useEditKitState } from '../../src/components/editKit/editKitState.js';
import EditingPage from '../../src/components/editKit/EditingPage.jsx';
import PartMarks from '../../src/components/editKit/PartMarks.jsx';
import { namesOf, suggestionCode } from '../../src/lib/suggestionTally.js';
import { editKitTown } from '../fixtures/editKitTown.js';
import { InRail, pressOf } from '../security/editTabsInRail.jsx';

const FOUNDING = 'part:history.founding';
const town = () => ({ ...editKitTown(), npcs: [{ id: 'npc_1', name: 'Mira Vale', role: 'the ferryman' }, { id: 'npc_2', name: 'Bo Ash', role: 'the smith' }] });
const code = (words) => suggestionCode(words, namesOf(town()));
beforeEach(() => { sent.events.length = 0; sent.fails = false; });
afterEach(() => { cleanup(); window.history.replaceState(null, '', '/'); });

function Page({ saveEdits, owner = true }) {
  const record = React.useMemo(() => town(), []);
  const kit = useEditKitState({ owner, saveId: 's1', overrides: null, edits: [], record, saveEdits, updateSavedSettlement: vi.fn() });
  const opened = React.useRef(false);
  React.useEffect(() => { if (!opened.current) { opened.current = true; kit.openPart(FOUNDING); } });
  return <EditKitContext.Provider value={kit}><InRail name="History" settlement={record}>{kit.openAddress ? <EditingPage address={kit.openAddress} /> : <p>closed</p>}<PartMarks address={FOUNDING} label="Founding" quill /></InRail></EditKitContext.Provider>;
}
async function open({ owner } = {}) {
  const saveEdits = vi.fn(async (_id, part, entries) => entries.map((e) => ({ part, ...e })));
  const utils = render(<Page saveEdits={saveEdits} owner={owner} />);
  await act(async () => {});
  if (owner !== false) await waitFor(() => expect(document.getElementById('ek-ready')?.textContent).toContain('A salt road'));
  return { ...utils, saveEdits };
}
const pressLine = (words) => act(async () => { fireEvent.click(within(document.getElementById('ek-ready')).getByRole('button', { name: words })); });
const act_ = (name) => act(async () => { fireEvent.click(pressOf(name)); });
const write = (words) => act(async () => { const area = screen.getByRole('textbox', { name: 'Origin' }); area.textContent = words; fireEvent.input(area); });

describe('the editing page\'s suggestions', () => {
  it('at Save: what was shown, tried and kept, the die\'s presses with them; nothing after it when the page leaves', async () => {
    const { unmount, saveEdits } = await open();
    await act(async () => { fireEvent.click(screen.getByRole('button', { name: 'Show other suggestions' })); });
    await waitFor(() => expect(document.getElementById('ek-ready').textContent).toContain('A ford kept'));
    await pressLine('A salt road past Mira Vale.');
    await pressLine('A ford kept by Bo Ash.');
    await act_('Save');
    expect(saveEdits).toHaveBeenCalledTimes(1);
    unmount();
    expect(sent.events).toHaveLength(1);
    const [e] = sent.events;
    expect(e).toMatchObject({ field: 'founding_reason', page: 'founding', end: 'kept', again: 1, tried: [code('A salt road past Mira Vale.'), code('A ford kept by Bo Ash.')], kept: [code('A ford kept by Bo Ash.')] });
    expect([...e.shown].sort()).toEqual(['A salt road to Mira Vale.', 'A ford held by Bo Ash.', 'A salt road past Mira Vale.', 'A ford kept by Bo Ash.'].map(code).sort());
  });
  it('own words saved are told as own and are in no event, nor is a name', async () => {
    await open();
    await write('Queen Ysolde hid her silver here.');
    await act_('Save');
    expect(sent.events.map((e) => [e.end, e.kept])).toEqual([['own', []]]);
    expect(JSON.stringify(sent.events)).not.toMatch(/ysolde|silver|mira|vale|salt|ford/i); // anchored: the one event is read on the line above
  });
  it('at Cancel, after a change and without one; and when the page is left; once each', async () => {
    let page = await open();
    await pressLine('A ford held by Bo Ash.');
    await act_('Cancel');
    page.unmount();
    expect(sent.events.map((e) => [e.end, e.tried, e.kept])).toEqual([['cancelled', [code('A ford held by Bo Ash.')], []]]);
    sent.events.length = 0;
    page = await open();
    page.unmount();
    expect(sent.events.map((e) => [e.end, e.tried])).toEqual([['unchanged', []]]);
  });
  it('an event that cannot be sent holds back no Save', async () => {
    sent.fails = true;
    const { saveEdits } = await open();
    await pressLine('A ford held by Bo Ash.');
    await act_('Save');
    expect(saveEdits).toHaveBeenCalledTimes(1);
    expect(screen.getByText('closed')).toBeTruthy();
  });
  it('a Save that is refused counts nothing yet: the page stands, and is counted when it ends', async () => {
    const page = await open();
    page.saveEdits.mockImplementationOnce(async () => { throw new Error('refused'); });
    await pressLine('A ford held by Bo Ash.');
    await act_('Save');
    expect(sent.events).toEqual([]);
    await act_('Save');
    expect(sent.events.map((e) => e.end)).toEqual(['kept']);
  });
  it('nothing on a page that is not the maker\'s: no page opens there', async () => {
    const page = await open({ owner: false });
    expect(screen.getByText('closed')).toBeTruthy();
    page.unmount();
    expect(sent.events).toEqual([]);
  });
});
