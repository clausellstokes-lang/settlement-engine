/**
 * @vitest-environment jsdom
 *
 * tests/store/chronicleSharing.test.jsx: THE EYES AND THE SHARING PAGE IN THE CHRONICLE (CHRONICLE 2). The quick presses of a minute are one entry; what a
 * press carried along stands beneath its sentence; what ended as it began leaves none; no address of a page or of a picture is stored, not even in this
 * browser while the minute runs; the minute outlives the site.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import * as readerActs from '../../src/components/changeLog/readerActs.js';
import { carriedAfter, gatherAfter, resumeLines, shareAfter } from '../../src/store/lineAfter.js';
import { forgetWaiting, gatheredNow, logSettled } from '../../src/components/changeLog/changeLogWriter.js';
import { sentenceText } from '../../src/components/changeLog/changeLogWords.js';
import { listChanges } from '../../src/lib/settlementChanges.js';
import { changeWaiting, forgetHeld, waitingIn } from '../../src/lib/changesWaiting.js';
import { secretWritten, overridesAfterEye, overridesAfterSwitch } from '../../src/components/editKit/editKitState.js';
import { overridesAfterLift, RUMOR_ADDRESS_PREFIX } from '../../src/domain/display/rumorLift.js';
import { CARD_KINDS } from '../../src/domain/display/cardKinds.js';
import { TEXT_EYES } from '../../src/domain/editKit/textEyes.js';
import { townRumorWordsOf } from '../../src/domain/rumors/rumorWords.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';

await loadGenerationLawPayloads();
const besieged = (/** @type {string} */ seed) => JSON.parse(JSON.stringify(generateSettlementPipeline({ ...birthConfig({ settType: 'town', selectedStressesRandom: false, selectedStresses: ['under_siege'] }), _seatLawVersion: 3 }, null, { seed, customContent: {} })));
/** The first besieged town of the series that holds a card of every kind: a forge that deals anew changes the town, never what is asked of it. */
const town = (() => {
  for (let i = 2; i < 40; i += 1) {
    const t = besieged(`chronicle-${i}`);
    if (t.powerStructure.conflicts.length && t.history.currentTensions.length && t.history.historicalEvents.length && t.relationships.length) return t;
  }
  throw new Error('no besieged town of the series holds a card of every kind');
})();
const state = { savedSettlements: [{ id: 'save-1', settlement: town }], auth: { user: { id: 'maker-1' } } };
const get = () => state;

const turns = async () => { for (let i = 0; i < 12; i += 1) await new Promise((r) => { setTimeout(r, 0); }); await logSettled(); };
/** The minute ended, and what was written. */
async function said() { await turns(); gatheredNow(get, 'save-1'); await turns(); return (await listChanges('save-1')).entries.reverse(); }
const lines = (/** @type {any} */ e) => e.own.map((/** @type {any} */ l) => l.now || l.was);

const secretive = town.npcs.filter((/** @type {any} */ n) => n.secret);
const [first, second] = secretive;
const secretEye = (/** @type {any} */ n) => `field:npc:${CARD_KINDS.npc.idOf(n)}:secret`;
/** An eye pressed as the kit presses it. */
function press(/** @type {string} */ address, /** @type {boolean} */ hide, /** @type {any} */ share, way = 'public') {
  const overrides = address.startsWith('field:') ? secretWritten(share.overrides, address, hide) : overridesAfterEye(share.overrides, address);
  const after = { ...share, overrides };
  gatherAfter(get, 'save-1', (m) => m.eyePressed(town, address, hide, share, after, way));
  return after;
}
const at = (/** @type {number} */ n) => new Promise((r) => { setTimeout(r, n); });

beforeEach(() => { localStorage.clear(); forgetWaiting(); forgetHeld(); });
afterEach(() => { vi.useRealTimers(); });

describe('the eyes', () => {
  it('several things hidden within a minute are one entry, each by its name', async () => {
    const [house] = town.institutions;
    let share = press(`card:institution:${CARD_KINDS.institution.idOf(house)}`, true, { overrides: null, hideAll: true });
    share = press(`card:npc:${CARD_KINDS.npc.idOf(first)}`, true, share);
    press('block:history.founding', true, share);
    const entries = await said();
    expect(entries.map(sentenceText)).toEqual([`Hid ${house.name}, ${first.name} and the founding from readers.`]);
    expect(entries[0]).toMatchObject({ kinds: ['sharing'], own: [] });
  });

  it('hidden and shown again within the minute leaves none; shown, hidden, shown is shown', async () => {
    const card = `card:npc:${CARD_KINDS.npc.idOf(first)}`;
    let share = press(card, true, { overrides: null, hideAll: true });
    share = press(card, false, share);
    expect(await said()).toEqual([]);
    share = press(card, true, share);
    expect((await said()).map(sentenceText)).toEqual([`Hid ${first.name} from readers.`]);
    share = press(card, false, share); share = press(card, true, share); press(card, false, share);
    expect((await said()).map(sentenceText)).toEqual([`Hid ${first.name} from readers.`, `Showed ${first.name} to readers.`]);
  });

  it('a secret shown turns off "Hide all secrets", which stands beneath; hidden again it is the other way round', async () => {
    const share = press(secretEye(first), false, { overrides: null, hideAll: true });
    let entries = await said();
    expect(sentenceText(entries[0])).toBe(`Showed ${first.name}\u2019s secret to readers.`);
    expect(lines(entries[0])).toEqual(['Turned off \u201cHide all secrets\u201d.']);
    await at(3);
    press(secretEye(first), true, share);
    entries = await said();
    expect(sentenceText(entries[1])).toBe(`Hid ${first.name}\u2019s secret from readers.`);
    expect(lines(entries[1])).toEqual(['Turned on \u201cHide all secrets\u201d.']);
  });

  it('every text that is no card, the government, and every card of every kind has a name in the sentence', () => {
    for (const address of [...Object.keys(TEXT_EYES), 'card:government:seat']) expect(readerActs.eyeOf(town, address).name, address).toMatch(/^the /);
    const cards = { npc: town.npcs, institution: town.institutions, faction: town.powerStructure.factions, event: town.history.historicalEvents, tension: town.history.currentTensions, relationship: town.relationships, conflict: town.powerStructure.conflicts || town.conflicts };
    for (const [kind, list] of Object.entries(cards)) {
      expect(list.length, kind).toBeGreaterThan(0);
      for (const card of list) {
        const eye = readerActs.eyeOf(town, `card:${kind}:${CARD_KINDS[kind].idOf(card)}`);
        expect(eye.name, kind).toBeTruthy();
        expect(eye.name, kind).not.toBe('a card');
        if (kind === 'relationship' || kind === 'conflict') expect(eye.other, kind).toBeTruthy();
      }
    }
  });

  it('a rumour shown is told with what people say; two of them are counted', async () => {
    const [a, b] = townRumorWordsOf(town);
    const lift = (/** @type {any} */ row, /** @type {any} */ r) => {
      const address = `${RUMOR_ADDRESS_PREFIX}${r.id}`;
      const { overrides, closing } = overridesAfterLift(row, address);
      gatherAfter(get, 'save-1', (m) => m.eyePressed(town, address, closing, { overrides: row.gallery_member_overrides, hideAll: false }, { overrides, hideAll: false }, 'public'));
      return { ...row, gallery_member_overrides: overrides };
    };
    let row = lift({ gallery_share_dm: true, gallery_member_overrides: null }, a);
    let entries = await said();
    expect(sentenceText(entries[0])).toBe('Showed a rumour to readers.');
    expect(lines(entries[0])).toEqual([a.telling]);
    await at(3);
    row = lift(row, b); lift(row, a);
    entries = await said();
    expect(sentenceText(entries[1])).toBe('Hid a rumour from readers, showed a rumour to readers.');
    expect(lines(entries[1]).sort()).toEqual([a.telling, b.telling].sort());
  });
});

describe('"Hide all secrets"', () => {
  it('pressed, it is told with every secret and rumour whose own eye it took along', async () => {
    const [r] = townRumorWordsOf(town);
    let overrides = secretWritten(null, secretEye(first), false);
    overrides = secretWritten(overrides, secretEye(second), true);
    overrides = overridesAfterLift({ gallery_share_dm: false, gallery_member_overrides: overrides }, `${RUMOR_ADDRESS_PREFIX}${r.id}`).overrides;
    const next = overridesAfterSwitch(overrides, true);
    gatherAfter(get, 'save-1', (m) => m.hideAllPressed(town, false, true, { overrides, hideAll: true }, { overrides: next, hideAll: true }, 'public'));
    let [entry] = await said();
    expect(sentenceText(entry)).toBe('Turned on \u201cHide all secrets\u201d.');
    expect(lines(entry)).toEqual([`Hid ${first.name}\u2019s secret from readers.`, 'Hid a rumour from readers.', r.telling]);
    await at(3);
    // turned off, a secret hidden by its own eye is shown with the others, and is told
    const off = overridesAfterSwitch(next, false);
    gatherAfter(get, 'save-1', (m) => m.hideAllPressed(town, true, false, { overrides: next, hideAll: true }, { overrides: off, hideAll: false }, 'public'));
    entry = (await said())[1];
    expect(sentenceText(entry)).toBe('Turned off \u201cHide all secrets\u201d.');
    expect(lines(entry)).toEqual([`Showed ${second.name}\u2019s secret to readers.`]);
  });
});

describe('the fields and the picture of the shared page', () => {
  it('typed twice in a minute is one entry, the first old words over the last new ones', async () => {
    gatherAfter(get, 'save-1', (m) => m.fieldPieces({ title: 'Old', summary: '' }, { title: 'Mid', summary: '' }));
    gatherAfter(get, 'save-1', (m) => m.fieldPieces({ title: 'Mid', summary: '' }, { title: 'New', summary: 'Short.' }));
    gatherAfter(get, 'save-1', (m) => m.fieldPieces({ description: null }, { description: '<p>One &amp; two.</p><p>Three<br>four.</p>' }));
    const [entry, ...more] = await said();
    expect(more).toEqual([]);
    expect(sentenceText(entry)).toBe('Changed the title, the summary and the description on the shared page.');
    expect(entry.own).toEqual([{ label: 'Title', was: 'Old', now: 'New' }, { label: 'Summary', now: 'Short.' }, { label: 'Description', now: 'One & two.\nThree\nfour.' }]);
  });

  it('the picture: added, replaced, removed, and its address nowhere', async () => {
    const [one, two] = ['https://pictures.example/one.png', 'https://pictures.example/two.png'];
    const set = (/** @type {string} */ was, /** @type {string} */ now) => gatherAfter(get, 'save-1', (m) => m.fieldPieces({ imageUrl: was }, { imageUrl: now }));
    set('', one); set(one, two); await turns();
    expect(JSON.stringify(waitingIn('gathering', 'maker-1'))).toContain('cover');
    expect(JSON.stringify(Object.values({ ...localStorage }))).not.toContain('pictures.example');
    await said(); await at(3); set(two, one); await said(); await at(3); set(one, '');
    const entries = await said();
    expect(entries.map(sentenceText)).toEqual(['Added a cover image.', 'Replaced the cover image.', 'Removed the cover image.']);
    expect(JSON.stringify(entries)).not.toContain('pictures.example');
  });

  it('a press of the page itself speaks after what was typed before it', async () => {
    gatherAfter(get, 'save-1', (m) => ({ ...m.fieldPieces({ title: '' }, { title: 'Named' }), ...m.switchPiece('narration', false, true) }));
    await at(3);
    shareAfter(get, 'save-1', { act: 'add', of: 'share', how: 'public' });
    await at(3);
    shareAfter(get, 'save-1', { act: 'change', of: 'way', was: 'Public', name: 'Private' });
    await at(3);
    shareAfter(get, 'save-1', { act: 'again', of: 'share' });
    await turns();
    expect((await listChanges('save-1')).entries.reverse().map(sentenceText)).toEqual([
      'Shared the enhancement with readers, changed the title on the shared page.', 'Shared the settlement in the Gallery.',
      'Changed who can see it from Public to Private.', 'Made a new link. The old one no longer works.']);
  });
});

describe('the minute', () => {
  it('ends by itself, and one left by a closed site is taken up at the next opening', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    gatherAfter(get, 'save-1', (m) => m.switchPiece('import', false, true));
    await vi.waitFor(() => expect(waitingIn('gathering', 'maker-1')).toHaveLength(1));
    await vi.advanceTimersByTimeAsync(59_000);
    expect(waitingIn('gathering', 'maker-1')).toHaveLength(1);
    await vi.advanceTimersByTimeAsync(2_000);
    vi.useRealTimers();
    await turns();
    expect((await listChanges('save-1')).entries.map(sentenceText)).toEqual(['Turned on \u201cLet others import a copy\u201d.']);

    gatherAfter(get, 'save-1', (m) => m.switchPiece('import', true, false));
    await turns();
    forgetWaiting(); forgetHeld(); // the site is closed
    resumeLines(get);
    await turns();
    expect((await listChanges('save-1')).entries.map(sentenceText)).toContain('Turned off \u201cLet others import a copy\u201d.');
  });

  it('another account in the same browser neither sees nor sends it', async () => {
    gatherAfter(get, 'save-1', (m) => m.switchPiece('import', false, true));
    await turns();
    const other = () => ({ ...state, auth: { user: { id: 'maker-2' } } });
    forgetWaiting();
    resumeLines(other);
    await turns();
    expect(waitingIn('gathering', 'maker-2')).toEqual([]);
    expect(waitingIn('gathering', 'maker-1')).toHaveLength(1);
    expect((await listChanges('save-1')).entries).toEqual([]);
  });
});

describe('a removed rumour taken back from the shared page', () => {
  it('stands in the entry of the Save that removed it while that is being read, else in one of its own', async () => {
    const entry = { id: 'press-1', at: '2026-12-24T10:00:00.000Z', kinds: ['texts'], acts: [{ act: 'remove', of: 'rumour', n: 1 }], own: [{ was: 'Said.', op: 'remove' }], open: true, things: null };
    changeWaiting('reading', 'maker-1', () => [{ saveId: 'save-1', entry, sides: { before: {}, after: {} } }]);
    carriedAfter(get, 'save-1', { act: 'hide', of: 'eye', how: 'rumour', n: 1 });
    await turns();
    expect(waitingIn('reading', 'maker-1')[0].entry.own.map((/** @type {any} */ l) => l.now || l.was)).toEqual(['Said.', 'Hid a rumour from readers.']);
    changeWaiting('reading', 'maker-1', () => []);
    carriedAfter(get, 'save-1', { act: 'hide', of: 'eye', how: 'rumour', n: 2 });
    await turns();
    expect((await listChanges('save-1')).entries.map(sentenceText)).toContain('Hid two rumours from readers.');
  });
});
