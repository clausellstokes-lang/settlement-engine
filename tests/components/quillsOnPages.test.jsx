/** @vitest-environment jsdom */
/** QUILLS 1: THE MAKER'S WORDS ON THE PAGES, through the kit's own state: printed as written, in every home of a line, and what says a reworded text again leaves with it. */
import React from 'react';
import { describe, it, expect, afterEach, beforeAll, vi } from 'vitest';
import { render, cleanup, screen, within } from '@testing-library/react';

vi.mock('../../src/lib/saves.js', () => ({ saves: { update: vi.fn(() => Promise.resolve()), isConfigured: false } }));
import { EditKitContext } from '../../src/components/editKit/EditKitContext.jsx';
import { useEditKitState } from '../../src/components/editKit/editKitState.js';
import { OwnWordsContext } from '../../src/components/editKit/OwnWordsContext.jsx';
import PlotHooksTab from '../../src/components/new/tabs/PlotHooksTab.jsx';
import { PowerTab } from '../../src/components/new/tabs/PowerTab.jsx';
import { OverviewTab } from '../../src/components/new/tabs/OverviewTab.jsx';
import { itemPartAddress, listedPartAddress } from '../../src/domain/editKit/partFields.js';
import { openOwnWords } from '../../src/domain/editKit/ownWords.js';

beforeAll(() => { window.matchMedia = window.matchMedia || (() => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} })); });
afterEach(cleanup);

const LINE = 'A ledger names the man who paid for it.';
const TIE = { id: 'relationship.a-b', from: 'a', to: 'b', npc1Name: 'Ana Ford', npc2Name: 'Bo Ash', type: 'rival', tension: 'They have not spoken since the flood year.' };
const town = () => ({ id: 's1', name: 'Quillmere', tier: 'town', population: 900, arrivalScene: 'The ford road drops to the water.', config: {},
  npcs: [{ id: 'a', name: 'Ana Ford', role: 'the miller' }, { id: 'b', name: 'Bo Ash', role: 'the smith' }], institutions: [], relationships: [TIE],
  prominentRelationship: { npc1: 'Ana Ford', npc2: 'Bo Ash', phrasing: 'Ask at the inn. They have not spoken since the flood year.' }, pressureSentence: 'The ford toll doubles at midsummer.',
  history: { age: 90, currentTensions: [{ id: 'tension.t', type: 'crime_wave', description: 'Thefts at the ford.', plotHooks: [LINE] }], historicalEvents: [{ id: 'event.e', name: 'The Flood', type: 'disaster', yearsAgo: 9, description: 'Water.', plotHooks: [LINE] }] },
  powerStructure: { governingName: 'Merchants', recentConflict: 'The hall split over the toll.', factions: [{ faction: 'Merchants', category: 'economy', power: 60, isGoverning: true, desc: 'They buy.' }, { faction: 'Military', category: 'military', power: 40, desc: 'They guard.' }],
    factionRelationships: [{ pair: ['Merchants', 'Military'], type: 'symbiotic', direction: 'stable', narrative: 'The two dine apart.' }] },
  economicState: { safetyProfile: {} }, economicViability: { plotHooks: [{ category: 'Trade', severity: 'medium', hook: 'The timber carts stopped a month ago.' }] } });
const edit = (part, field, html) => ({ part, field, html, font: 'lora', size: 'body', ink: 'ink' });
function Mine({ edits, children }) {
  const record = React.useMemo(() => town(), []);
  const kit = useEditKitState({ owner: true, saveId: 's1', overrides: null, edits, record });
  return <EditKitContext.Provider value={kit}>{children(record)}</EditKitContext.Provider>;
}
const hooks = (edits) => render(<Mine edits={edits}>{(r) => <PlotHooksTab settlement={r} />}</Mine>).container;
const cards = (c) => [...c.querySelectorAll('.lk-plothooks-card')].map((x) => x.textContent);

describe('Plot Hooks', () => {
  it('a line in two homes is rewritten in both, is printed once, and no gate refuses it; its quill opens its thing', () => {
    const own = 'The settlement is starving, says the <b>letter</b>.';
    const c = hooks([edit('card:event:event.e', ['plotHooks', 0], own)]);
    expect(c.textContent).not.toContain(LINE);
    expect(c.textContent.split('The settlement is starving, says the letter.')).toHaveLength(2);
    expect(c.querySelector('.ek-words b').textContent).toBe('letter');
    expect(hooks([]).textContent).toContain(LINE);
  });

  it('taken out it leaves every home; a hook that belongs to no card keeps its name and its quill, so that it can come back', () => {
    const outlook = itemPartAddress('outlookHook', town().economicViability.plotHooks[0]);
    const c = hooks([edit('card:tension:tension.t', ['plotHooks', 0], ''), edit(outlook, ['hook'], '<p> </p>')]);
    expect(c.textContent).not.toContain(LINE);
    expect(cards(c)).toEqual(['Trade']);
    expect(within(c).getByRole('button', { name: 'Edit the hook of Trade' })).toBeTruthy();
  });

  it('a readers\' page prints the words it was served, and draws no quill', () => {
    const served = town();
    served.economicViability.plotHooks[0].hook = '\ue004WRITTEN <i>hook</i>';
    const { settlement, ownWords } = openOwnWords(served);
    const { container } = render(<OwnWordsContext.Provider value={ownWords}><PlotHooksTab settlement={settlement} publicDossier /></OwnWordsContext.Provider>);
    expect(container.querySelector('.ek-words i').textContent).toBe('hook');
    expect(container.querySelector('[data-mark]')).toBeNull();
  });
});

describe('Power and the Overview', () => {
  it('a power\'s words, the recent conflict and a tie between two powers: written, and taken out with a name left beside the marks', () => {
    const tie = itemPartAddress('powerTie', town().powerStructure.factionRelationships[0]);
    const edits = [edit(listedPartAddress('power', { faction: 'Merchants' }), ['desc'], 'They sell to <b>Bo Ash</b>.'), edit('part:power.conflict', ['recentConflict'], ''), edit(tie, ['narrative'], 'They share a wall.')];
    const draw = (e) => render(<Mine edits={e}>{(r) => <PowerTab powerStructure={r.powerStructure} settlement={r} narrativeNote={null} />}</Mine>).container;
    expect(draw([]).textContent, 'the control').toContain('The hall split over the toll.');
    cleanup();
    const container = draw(edits);
    for (const w of ['They sell to Bo Ash.', 'They guard.', 'They share a wall.']) expect(container.textContent).toContain(w);
    for (const w of ['They buy.', 'The two dine apart.', 'The hall split over the toll.']) expect(container.textContent).not.toContain(w);
    const left = container.querySelector('.ek-taken');
    expect([left.textContent, left.querySelectorAll('[data-mark]').length]).toEqual(['Recent conflict', 2]);
  });

  it('the notable connection wears the tie\'s own marks, and leaves once the tie\'s words are the maker\'s', () => {
    const draw = (edits) => render(<Mine edits={edits}>{(r) => <OverviewTab settlement={r} narrativeNote={null} />}</Mine>).container;
    const before = draw([]);
    expect(before.querySelector('#overview-connection [data-edit-kit-part]').getAttribute('data-edit-kit-part')).toBe('card:relationship:relationship.a-b');
    expect(screen.getByRole('button', { name: 'Hide the pressure line' })).toBeTruthy();
    cleanup();
    const after = draw([edit('card:relationship:relationship.a-b', ['tension'], 'They made it up.')]);
    expect(after.querySelector('#overview-connection')).toBeNull();
    expect(after.textContent).toContain('The ford toll doubles at midsummer.');
  });
});
