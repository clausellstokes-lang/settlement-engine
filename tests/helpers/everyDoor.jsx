/**
 * tests/helpers/everyDoor.jsx: EVERY DOOR PRESSED OVER ONE SETTLEMENT, AND NOTHING OF WHAT IT CHANGED MISSING (CHRONICLE 2, the order's proof). The real
 * dossier is drawn before and after each press and read by an eye of this file's own: every letter that stands on a page, piece by piece as the browser
 * holds it, whatever device prints it. What stands there on one side alone must stand in the press's entry: what went as it was, what came as it is.
 *
 * MAY BE MISSING, and nothing else: a bare count, and a line that explains the page to its reader and says nothing of the settlement.
 */
import { expect, vi } from 'vitest';
import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import { createSettlementSlice } from '../../src/store/settlementSlice.js';
import { rememberChange } from '../../src/store/lastChange.js';
import { layWholeState } from '../../src/store/wholeStateWrite.js';
import { layVersion } from '../../src/domain/versions/layVersion.js';
import { saves } from '../../src/lib/saves.js';
import { applyTownEditChange, beginTownEdit, saveTownEdit } from '../../src/store/townEditSession.js';
import '../../src/components/changeLog/ChronicleKeeper.jsx'; // the site's frame, which hands the writer the reader of the pages
import { logSettled } from '../../src/components/changeLog/changeLogWriter.js';
import { listChanges, readChange } from '../../src/lib/settlementChanges.js';
import { readDossier } from '../../src/components/changeLog/readPages.jsx';
import { plainWords } from '../../src/domain/changeLog/compareReadings.js';
import { bare, EXPLAINS, missingFrom } from './textsBeyond.js';
import { stateOfRow } from '../../src/store/stoodBefore.js';
import { alsoAsTyped } from '../../src/domain/display/townPrinted.js';

export const copy = (/** @type {any} */ v) => JSON.parse(JSON.stringify(v));
/** @param {any} settlement */
export const rowFor = (settlement) => ({ id: 'save-1', name: settlement.name, tier: settlement.tier, createdAt: '2026-12-01T10:00:00.000Z', settlement: copy(settlement), campaignState: { phase: 'draft', eventLog: [] },
  dossier_edits: [], gallery_member_overrides: null, aiData: { aiSettlement: null, dossierNotes: { dmNotes: '', aiGuidance: '' } }, versionHistory: [] });
/** @param {any} settlement @param {any} server the test's own mocked row */
export function storeOf(settlement, server) {
  server.row = rowFor(settlement);
  const store = create(/** @type {any} */ (immer((/** @type {any} */ set, /** @type {any} */ get) => ({ ...createSettlementSlice(set, get), savedSettlements: [rowFor(settlement)], activeSaveId: 'save-1', settlement: copy(settlement), campaigns: [], campaignsLoaded: true }))));
  return { get: /** @type {() => any} */ (store.getState), set: /** @type {any} */ (store.setState) };
}
export const rowOf = (/** @type {() => any} */ get) => get().savedSettlements[0];
/** A press of Save on a change page. @param {() => any} get @param {any} set @param {any[]} changes */
export async function pressSave(get, set, changes) {
  expect(beginTownEdit(get, set, 'save-1')).toEqual({ ok: true });
  for (const change of changes) expect(await applyTownEditChange(get, set, change), JSON.stringify(change)).toMatchObject({ ok: true });
  expect(await saveTownEdit(get, set)).toMatchObject({ ok: true });
}
/** A version's copy, as the server keeps it. @param {any} row */
export const versionCopy = (row) => copy({ name: row.name, tier: row.settlement.tier, data: row.settlement, dossier_edits: row.dossier_edits });
/** "Restore" on the preview of a version (components/settlement/VersionPreview.jsx), the server's laying of the state answered by the test's own row.
 * @param {() => any} get @param {any} set @param {any} server @param {{ kept: any, at: string, name: string | null, kind: string }} version */
export async function restore(get, set, server, { kept, ...version }) {
  /** @type {any} */ (saves).restoreState = async (/** @type {any} */ _id, /** @type {any} */ _seen, /** @type {any} */ state) => {
    server.row = { ...server.row, ...copy({ name: state.name, tier: state.tier, settlement: state.settlement, dossier_edits: state.dossierEdits, aiData: { ...server.row.aiData, ...state.aiData } }) };
    return { row: copy(server.row) };
  };
  set((/** @type {any} */ s) => { s.auth = { user: { id: 'maker' }, tier: 'premium', role: 'user' }; });
  const done = await layWholeState(get, set, 'save-1', (row) => layVersion(kept, row));
  expect(done).toMatchObject({ told: 'done' });
  rememberChange(get, set, 'save-1', /** @type {any} */ ({ road: 'version', before: done.before, after: done.after, version }));
}

// ── the eye ─────────────────────────────────────────────────────────────────
/** A press and its help, a mark, a picture and what is said to a screen reader alone are no words of the page. */
const NO_WORDS = `svg, style, script, template, .ek-marks, .ek-room, .sr-only, .lk-visually-hidden, .lk-verbline, .lk-verb, .lk-verb__hint, .lk-ledger-filters, .lk-ledger-filter, .lk-timeline, [hidden], ${EXPLAINS}`;
/** The head over a list, or the choice of one of its kinds, whose number in brackets is a bare count, and so is its rows counted by their state, "1 scarce, 2 stopped"
 * (supplyShown.js :: supplyCountWords): each row's own word is a text of its row, and must stand. */
const HEADS = 'h1, h2, h3, h4, h5, summary, button';
const COUNTED = /\s*\(\d[^()]*\)$|^\d+ (?:active|trade dependent|short|curtailed|scarce|stopped)(?:, \d+ (?:active|trade dependent|short|curtailed|scarce|stopped))*$/;
/** @param {Element} place @returns {string[]} */
export function lettersOf(place) {
  const out = [];
  const walk = document.createTreeWalker(place, 4);
  while (walk.nextNode()) {
    const over = walk.currentNode.parentElement;
    const all = plainWords(walk.currentNode.textContent);
    const words = over?.closest(HEADS) ? plainWords(all.replace(COUNTED, '')) : all;
    if (words && !over?.closest(NO_WORDS)) out.push(words);
  }
  return out;
}
/** @type {{ state: any, pages: Map<string, string[]> } | null} */
let last = null;
/** What the whole dossier prints of a row, piece by piece. @param {any} row */
async function printedOf(row) {
  const state = stateOfRow(row);
  if (last && last.state.settlement === state.settlement && last.state.dossierEdits === state.dossierEdits && last.state.aiData === state.aiData) return last.pages;
  const letGo = alsoAsTyped([state.settlement]);
  const { pages } = await readDossier(state, { take: lettersOf }).finally(letGo);
  expect(pages.filter((p) => p.failed).map((p) => p.id), 'every page is drawn').toEqual([]);
  last = { state, pages: new Map(pages.map((p) => [p.id, /** @type {any} */ (p.blocks)])) };
  return last.pages;
}
/** Every text the page prints of an entry on one side. @param {any} entry @param {'was' | 'now'} side */
function toldOf(entry, side) {
  const own = entry.own.flatMap((/** @type {any} */ l) => [l.name, l.label, l[side]]);
  const things = entry.things.flatMap((/** @type {any} */ t) => [t.over, t.name || t.head, ...t.lines.flatMap((/** @type {any} */ l) => [l.label, l.said, l[side], l.label && l[side] ? `${l.label} ${l[side]}` : ''])]);
  const acts = entry.acts.flatMap((/** @type {any} */ a) => [a.name, a.was, a.other]);
  return [...own, ...things, ...acts].filter(Boolean).map(bare).join(' \u0001 ');
}
/**
 * One door pressed, and its entry held against the pages. @param {() => any} get @param {string} door @param {() => unknown} press
 * @returns {Promise<{ entry: any, ms: number }>} the entry with everything it opens to
 */
export async function pressed(get, door, press) {
  const was = await printedOf(rowOf(get));
  const stood = new Set((await listChanges('save-1')).entries.map((e) => e.id));
  await new Promise((r) => { setTimeout(r, 3); });
  await press();
  const began = performance.now();
  /** @type {any[]} */
  let fresh = [];
  await vi.waitFor(async () => {
    await logSettled();
    fresh = (await listChanges('save-1')).entries.filter((e) => !stood.has(e.id));
    expect(fresh.length, `${door}: its entry`).toBeGreaterThan(0);
    expect(fresh.some((e) => e.open), `${door}: read whole`).toBe(false);
  }, { timeout: 60_000, interval: 20 });
  const ms = performance.now() - began;
  expect(fresh.map((e) => e.acts), `${door}: one press is one entry`).toHaveLength(1);
  const entry = /** @type {any} */ (await readChange('save-1', fresh[0].id));
  const now = await printedOf(rowOf(get));
  expect(entry.missed || [], `${door}: every page is read`).toEqual([]);
  expect(missingFrom(was, now, (side) => toldOf(entry, side)), `${door}: what differs on the pages and does not stand in its entry`).toEqual([]);
  return { entry, ms };
}
