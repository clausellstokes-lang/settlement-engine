/**
 * @vitest-environment jsdom
 *
 * tests/store/chronicleReads.test.jsx: THE CHRONICLE AS ITS READER READS IT (CHRONICLE 3). Settlements of three sizes, in quiet times and in a crisis, each
 * changed in several ways; every entry is printed by its own page with "Show" pressed, and what holds for all of them is held here: names whole, a change
 * told before and now, nothing told twice, no line that explains a page, and nothing that differs on the pages missing.
 *
 * With CHRONICLE_ENTRIES set to a folder, each entry is written there as it is printed.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterAll, beforeEach, describe, expect, it, vi } from 'vitest';

vi.unmock('../../src/domain/display/townPrinted.js');
const server = vi.hoisted(() => ({ row: /** @type {any} */ (null) }));
const copy = (/** @type {any} */ v) => JSON.parse(JSON.stringify(v));
vi.mock('../../src/lib/saves.js', () => ({
  saves: {
    isConfigured: false,
    update: vi.fn(async (_id, partial) => { server.row = { ...server.row, ...copy(partial) }; return 'save-1'; }),
    read: vi.fn(async (id) => (String(id) === 'save-1' && server.row ? copy(server.row) : null)),
  },
}));
vi.mock('../../src/lib/dossierEdits.js', () => ({ saveDossierPart: vi.fn(), setDossierEye: vi.fn(async () => null), writeSwitchToRow: vi.fn() }));
/** Each state is drawn once: its blocks for the writer, its letters for the eye of this file. */
const drawn = vi.hoisted(() => new Map());
vi.mock('../../src/components/changeLog/readPages.jsx', async (original) => {
  const real = /** @type {any} */ (await original());
  const { blocksRead } = await import('../../src/components/changeLog/pageRead.js');
  return { ...real, readDossier: async (/** @type {any} */ state) => {
    const key = JSON.stringify([state.settlement, state.dossierEdits, state.name, state.tier]);
    if (!drawn.has(key)) drawn.set(key, await real.readDossier(state, { take: (/** @type {Element} */ place) => ({ blocks: blocksRead(place, { spots: true }), letters: lettersOf(place) }) }));
    const { pages } = drawn.get(key);
    drawn.set('last', pages);
    return { pages: pages.map((/** @type {any} */ p) => (p.failed ? p : { id: p.id, blocks: structuredClone(p.blocks.blocks) })) };
  } };
});

import ChangeLogTab from '../../src/components/changeLog/ChangeLogTab.jsx';
import { forgetWaiting, logSettled } from '../../src/components/changeLog/changeLogWriter.js';
import { readDossier } from '../../src/components/changeLog/readPages.jsx';
import { isSentence, sidesOf } from '../../src/domain/changeLog/compareReadings.js';
import { tidied } from '../../src/domain/changeLog/tidyThings.js';
import { alsoAsTyped } from '../../src/domain/display/townPrinted.js';
import { forgetHeld } from '../../src/lib/changesWaiting.js';
import { listChanges, readChange } from '../../src/lib/settlementChanges.js';
import { activateOutboxOwner, resetOutbox, setOutboxClock, setOutboxScheduler } from '../../src/store/outbox.js';
import { stateOfRow } from '../../src/store/stoodBefore.js';
import { oneStepOfEach } from '../domain/townEdit/oneStepOfEach.js';
import { lettersOf, pressSave, restore, rowOf, storeOf, versionCopy } from '../helpers/everyDoor.jsx';
import { forged } from '../helpers/forgedTown.js';
import { linesUntold } from '../helpers/linesUntold.js';
import { bare, missingFrom, withLabels } from '../helpers/textsBeyond.js';

const OUT = process.env.CHRONICLE_ENTRIES || '';
/** The lines that explain a page. */
const SAYS_THE_PAGE = /The clerk’s own inference, kept out of the record|What the .{1,40} touches is marked|This reading includes the current|The land gives too little of it$|Custom content/;

beforeEach(() => { localStorage.clear(); setOutboxClock(() => 1_000_000); setOutboxScheduler(null); resetOutbox(); activateOutboxOwner('test-owner'); forgetWaiting(); forgetHeld(); });

/** @typedef {{ kind: string, text: string }} Printed */
/** The newest entry as its page prints it, line by line. @param {any} save @returns {Promise<Printed[]>} */
async function printed(save) {
  await act(async () => { render(<ChangeLogTab save={save} />); });
  await act(async () => {});
  const show = screen.queryAllByRole('button', { name: 'Show' })[0];
  if (show) await act(async () => { fireEvent.click(show); });
  await act(async () => {});
  const line = /** @type {Element} */ (document.querySelector('.lk-changes-line'));
  const out = [...line.querySelectorAll('h4, p')].filter((p) => !p.classList.contains('lk-changes-turn'))
    .map((p) => ({ kind: p.tagName === 'H4' ? 'page' : p.classList.contains('lk-changes-name') ? 'name' : 'line', text: String(p.textContent) }));
  cleanup();
  return out;
}
/** What the pages hold of a row. @param {any} row @returns {Promise<Array<{ id: string, blocks: { blocks: any[], letters: string[] } }>>} */
async function pagesOf(row) {
  const state = stateOfRow(row);
  const letGo = alsoAsTyped([state.settlement]);
  await readDossier(state).finally(letGo);
  return drawn.get('last');
}

const SIDED = /^(?:Removed|Added): /;
/** The lines about a line that stand on either side of the change: where it stands. @param {any[]} blocks @param {any[]} others @param {string} words */
function placeOf(blocks, others, words) {
  const stays = new Set(others.flatMap((b) => b.lines.map((/** @type {any} */ l) => l.words)));
  const block = blocks.find((b) => b.lines.some((/** @type {any} */ l) => l.words === words));
  const at = block ? block.lines.findIndex((/** @type {any} */ l) => l.words === words) : -1;
  const near = (/** @type {any[]} */ run) => run.find((l) => stays.has(l.words))?.words;
  return block ? JSON.stringify([block.name, block.head, near(block.lines.slice(0, at).reverse()), near(block.lines.slice(at + 1))]) : words;
}

let n = 0;
/** One change, its entry printed, and all that holds for every entry. @param {() => any} get @param {string} said @param {() => Promise<unknown>} press */
async function told(get, said, press) {
  const was = await pagesOf(rowOf(get));
  await press();
  /** @type {any} */
  let entry = null;
  await vi.waitFor(async () => { await logSettled(); const [head] = (await listChanges('save-1')).entries; expect(head && !head.open).toBe(true); entry = await readChange('save-1', head.id); }, { timeout: 30_000, interval: 20 });
  const now = await pagesOf(rowOf(get));
  const lines = await printed(rowOf(get));
  n += 1;
  if (OUT) { mkdirSync(OUT, { recursive: true }); writeFileSync(`${OUT}/${n}.txt`, `${said}\n\n${lines.map((l) => (l.kind === 'page' ? `\n${l.text.toUpperCase()}` : l.kind === 'name' ? `* ${l.text}` : `    ${l.text}`)).join('\n')}\n`); }
  const all = lines.map((l) => l.text);
  const about = `${n}, ${said}`;

  expect(all.filter((l) => /\.,|, ,|;,|undefined|\[object/.test(l)), `${about}: a sentence joined with a comma`).toEqual([]);
  expect(all.filter((l) => SAYS_THE_PAGE.test(l)), `${about}: a line that explains a page`).toEqual([]);

  // a name of a list is told whole: no part of one that holds a comma stands by itself
  const items = new Set([...was, ...now].flatMap((p) => p.blocks.blocks.flatMap((b) => b.lines.flatMap((/** @type {any} */ l) => l.items || []))));
  const parts = new Set([...items].filter((i) => i.includes(',')).flatMap((i) => i.split(/,\s*(?:and\s+)?/)).filter((p) => !items.has(p)));
  const words = (/** @type {string} */ l) => l.replace(/^[^:]{1,60}: /, '').split(/; |, now /);
  expect(all.flatMap(words).filter((w) => parts.has(w)), `${about}: a name parted at its comma`).toEqual([]);

  // one name, one block; a card is never both removed and added; a price always says before and now
  for (const page of new Set(entry.things.map((/** @type {any} */ t) => t.page))) {
    const names = tidied(entry.things).filter((t) => t.page === page && t.name && !t.own).map((t) => sidesOf(t.name));
    expect(names.filter((x, i) => names.indexOf(x) !== i), `${about}: ${page}: a name told twice`).toEqual([]);
  }
  expect(all.filter((l) => /^Price, (?:removed|added)/.test(l)), `${about}: a price is changed, not removed and added`).toEqual([]);
  // of one place what went and what came is one line: as many left on either side, of one kind, are pairs
  const [before, after] = [was, now].map((side) => side.flatMap((p) => p.blocks.blocks));
  for (let i = 0; i < all.length; i += 1) {
    if (!SIDED.test(all[i]) || (i && SIDED.test(all[i - 1]))) continue;
    const run = all.slice(i, all.findIndex((l, k) => k > i && !SIDED.test(l)) >>> 0);
    const [gone, came] = ['Removed: ', 'Added: '].map((w) => run.filter((l) => l.startsWith(w)).map((l) => l.slice(w.length)));
    const places = new Set([...gone.map((w) => placeOf(before, after, w)), ...came.map((w) => placeOf(after, before, w))]);
    for (const kind of [true, false]) {
      const [x, y] = [gone, came].map((side) => side.filter((w) => isSentence(w) === kind));
      expect(places.size === 1 && x.length > 0 && x.length === y.length, `${about}: "${x[0]}" and "${y[0]}" stand in one place`).toBe(false);
    }
  }

  // nothing lost: what stands on the pages of one side alone stands in the entry
  const [a, b] = [was, now].map((side) => new Map(side.map((p) => [p.id, p.blocks.letters])));
  const whole = [...withLabels(all), ...entry.acts.flatMap((/** @type {any} */ x) => [x.name, x.was, x.other])].filter(Boolean).map(bare).join(' \u0001 ');
  expect(missingFrom(a, b, () => whole), `${about}: what differs and is not told`).toEqual([]);
  // and where it stands: under its own page, its own card and its own label, a share or a rank as a sentence
  const [had, has] = [was, now].map((side) => side.map((p) => ({ id: p.id, blocks: p.blocks.blocks })));
  expect(linesUntold(had, has, entry.things), `${about}: a line that is not told where it stands`).toEqual([]);
}

/** @type {Array<{ size: string, crises: string[], kinds: string[], back?: string }>} `back`: the change after which the settlement is restored */
const PLACES = [
  { size: 'hamlet', crises: [], kinds: ['add-crisis', 'remove-institution', 'remove-import', 'edit-rumours', 'rename-powers', 'change-place'], back: 'add-crisis' },
  { size: 'village', crises: ['famine'], kinds: ['remove-crisis', 'add-institution', 'set-goal', 'set-person-attribute', 'add-export'] },
  { size: 'town', crises: [], kinds: ['change-resource'] },
  { size: 'town', crises: ['under_siege'], kinds: ['remove-crisis', 'rename-powers'] },
];
it('a conflict is one name to the eye of these cases, whichever side stands first and wherever a link parts it; one that ends or changes a side is seen', () => {
  const page = (/** @type {string[]} */ ...pieces) => new Map([['overview', pieces]]);
  const missing = (/** @type {any} */ a, /** @type {any} */ b) => missingFrom(a, b, () => '');
  expect(missing(page('Merchants against', 'Military'), page('Military against', 'Merchants'))).toEqual([]);
  expect(missing(page('Merchants', 'against Military'), page('Military against Merchants'))).toEqual([]);
  expect(missing(page('Merchants against', 'Military', 'Origin'), page('Origin'))).toEqual(['overview was: merchants against military']);
  expect(missing(page('Merchants against', 'Military'), page('Merchants against', 'Religion'))).toEqual(['overview was: merchants against military', 'overview now: merchants against religion']);
});

describe.each(PLACES)('$size, in $crises.length crises', ({ size, crises, kinds, back }) => {
  it('each change is told in full, as a reader would tell it', async () => {
    const settlement = await forged(size, `chronicle-reads-${size}${crises.includes('under_siege') ? '-siege' : ''}`, crises);
    const steps = [...oneStepOfEach(settlement).map((s) => (s.kind === 'change-place' ? { ...s, size: 'village', population: 200 } : s)), { kind: 'set-person-attribute', goal: true, id: settlement.npcs[0].id, attribute: 'goal', ask: 0 }];
    for (const kind of kinds) {
      const { goal: _goal, ...change } = steps.find((s) => (kind === 'set-goal' ? s.goal : s.kind === kind && !s.goal)) || {};
      expect(change.kind, `${size}: ${kind}`).toBeTruthy();
      localStorage.clear();
      forgetWaiting();
      const { get, set } = storeOf(settlement, server);
      const kept = versionCopy(server.row);
      await told(get, `${size}${crises.length ? ` (${crises})` : ''}: ${kind}`, () => pressSave(get, set, [change]));
      if (kind !== back) continue;
      const first = (await listChanges('save-1')).entries.length;
      await new Promise((r) => { setTimeout(r, 3); });
      await told(get, `${size}: restore after ${kind}`, async () => { await restore(get, set, server, { kept, at: '2026-12-01T10:00:00.000Z', name: 'Before', kind: 'hand' }); await vi.waitFor(async () => { await logSettled(); expect((await listChanges('save-1')).entries.length).toBeGreaterThan(first); }); });
    }
  }, 120_000);
});
afterAll(() => { expect(n, 'changes told').toBeGreaterThanOrEqual(14); });
