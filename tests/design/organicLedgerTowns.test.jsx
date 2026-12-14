/**
 * @vitest-environment jsdom
 *
 * organicLedgerTowns.test.jsx — THE F2 SAMPLE PAGES' TOWNS (the fixture extension for the proving Economics tab, 2026-12-06).
 * The F2 sample pages (docs/samples/organic-craft/look-f2-economics[-players]-{city,thorp}.html) render the PROVING LEDGER
 * itself (src/components/organic/proving/EconomicsLedger.jsx), not a typeset copy of its words, so they need the town's
 * RECORD, frozen: the two fixture towns (seeds look-city and look-thorp, born as organicSampleTowns.test.jsx births them)
 * in the two page states the guards read (the owner's page; the players' page stamped at rest).
 *
 * THE TOOL (on purpose only; it writes the frozen records from the tree as it stands):
 *   LOOK_LEDGER_TOWNS=1 npx vitest run tests/design/organicLedgerTowns.test.jsx
 * A whole record is too heavy to keep (the city's owner record is about 334 kB), so each is TRIMMED: its top-level fields are
 * tried in order of size, and a field is dropped only when the live Economics tab AND the ledger, rendered from the record
 * without it, print exactly what they print from the whole record (every character and reader attribute, on first paint
 * and with every fold open). The tool refuses to write a record whose trimmed renders differ from the whole one.
 *
 * THE GUARD (every run): each record exists, names its town, seed and state, stays under its size bound, and the live tab
 * and the ledger rendered from it still print a full page (the record was not trimmed to nothing). The records are frozen:
 * a generator change does not move them, and nothing here compares them with a fresh birth.
 */
import React from 'react';
import { existsSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { act } from 'react';
import { beforeAll, describe, expect, test } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/react';
import { renderToStaticMarkup } from 'react-dom/server';
import { LOOK_SAMPLES } from '../../src/components/organic/samples/look/registry.jsx';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { toPublicSafe } from '../../src/domain/display/publicSafe.js';
import { withPublicProse } from '../../src/domain/display/publicProse.js';
import { composePublicProse } from '../../src/components/new/publicProseCompose.js';
import { projectShareVeil, writeShareVeil } from '../../src/domain/display/galleryVeil.js';
import { VoicesAudience, loadVoices } from '../../src/components/primitives/CardVoice.jsx';
import EconomicsTab from '../../src/components/new/tabs/EconomicsTab.jsx';
import EconomicsLedger from '../../src/components/organic/proving/EconomicsLedger.jsx';

const RECORD = process.env.LOOK_LEDGER_TOWNS === '1';
const DIR = resolve(process.cwd(), 'src', 'components', 'organic', 'samples', 'towns');
const MAX_BYTES = 250_000;
const TOWNS = [{ id: 'city', settType: 'city', seed: 'look-city' }, { id: 'thorp', settType: 'thorp', seed: 'look-thorp' }];
const READER_ATTRS = ['title', 'aria-label', 'aria-description', 'alt', 'placeholder'];
const playersAtRest = (s) => projectShareVeil(toPublicSafe(withPublicProse(s, composePublicProse(s))), writeShareVeil({}, []));
const LEDGER_STATES = Object.freeze({
  owner: { project: (s) => s, props: { publicDossier: false, playerView: false }, voices: 'owner' },
  players: { project: playersAtRest, props: { publicDossier: true, playerView: true }, voices: 'reader' },
});
const fileOf = (id) => resolve(DIR, `${id}.ledger.json`);

const shim = () => {
  if (typeof window !== 'undefined' && !window.matchMedia) {
    window.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
  }
};

async function openEverything(container) {
  const opened = new Set();
  for (let round = 0; round < 12; round++) {
    const closed = [...container.querySelectorAll('[aria-expanded="false"]')].filter((el) => !opened.has(el));
    if (closed.length === 0) break;
    for (const el of closed) { opened.add(el); await act(async () => { fireEvent.click(el); }); }
  }
  for (const d of container.querySelectorAll('details')) d.open = true;
}

/** Every text node and reader attribute, in document order (a signature, not a multiset: order counts here). */
function printedOf(container) {
  const out = [];
  for (const el of container.querySelectorAll('*')) for (const a of READER_ATTRS) { const v = el.getAttribute(a); if (v) out.push(`@${a}=${v}`); }
  const w = container.ownerDocument.createTreeWalker(container, 4);
  for (let n = w.nextNode(); n; n = w.nextNode()) out.push(n.nodeValue);
  return out.join('\u0001');
}

/** The whole text and the reader attributes in document order (for a server render beside a document render). */
const joinedOf = (container) => `${[...container.querySelectorAll('*')].flatMap((el) => READER_ATTRS.map((a) => el.getAttribute(a)).filter(Boolean)).join('\u0001')}\u0002${container.textContent}`;

/** What the live tab and the ledger print from one record, on first paint and with every fold open. */
async function signatureOf(rec, state) {
  const { props, voices } = LEDGER_STATES[state];
  const sig = [];
  for (const El of [EconomicsTab, EconomicsLedger]) {
    let view;
    await act(async () => { view = render(<VoicesAudience value={{ audience: voices, settlement: rec, customTraditions: [] }}><El settlement={rec} narrativeNote={null} saveId={null} {...props} /></VoicesAudience>); });
    sig.push(printedOf(view.container));
    await openEverything(view.container);
    sig.push(printedOf(view.container));
    cleanup();
  }
  return sig;
}

/** The record with every top-level field dropped that neither page reads (tried largest first). */
async function trimmedOf(whole, state) {
  const want = JSON.stringify(await signatureOf(whole, state));
  let rec = structuredClone(whole);
  const keys = Object.keys(rec).sort((a, b) => (JSON.stringify(whole[b])?.length || 0) - (JSON.stringify(whole[a])?.length || 0));
  for (const k of keys) {
    const without = { ...rec }; delete without[k];
    if (JSON.stringify(await signatureOf(without, state)) === want) rec = without;
  }
  expect(JSON.stringify(await signatureOf(rec, state)), 'the trimmed record prints what the whole one prints').toBe(want);
  return rec;
}

if (RECORD) {
  describe('THE TOOL: write the frozen ledger towns', () => {
    test('each town, each state, trimmed and proven', async () => {
      shim(); await loadGenerationLawPayloads(); await loadVoices();
      for (const t of TOWNS) {
        const whole = generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, settType: t.settType }), null, { seed: t.seed, customContent: {} });
        const out = {
          _doc: 'FROZEN: the record the F2 sample pages render the proving ledger from, trimmed to the fields the live Economics tab and the ledger read (tests/design/organicLedgerTowns.test.jsx). Not a golden of the generator.',
          id: t.id, seed: t.seed, settType: t.settType, states: {},
        };
        for (const state of Object.keys(LEDGER_STATES)) out.states[state] = await trimmedOf(JSON.parse(JSON.stringify(LEDGER_STATES[state].project(whole))), state);
        writeFileSync(fileOf(t.id), `${JSON.stringify(out)}\n`);
      }
    }, 1800000);
  });
}

describe('the F2 sample pages\' towns: frozen records the ledger renders from', () => {
  const sizes = {};
  beforeAll(async () => {
    shim(); await loadGenerationLawPayloads(); await loadVoices();
    for (const t of TOWNS) {
      if (!existsSync(fileOf(t.id))) continue;
      const f = JSON.parse(readFileSync(fileOf(t.id), 'utf8'));
      for (const state of Object.keys(LEDGER_STATES)) {
        const [, liveAll, , ledgerAll] = await signatureOf(f.states[state], state);
        sizes[`${t.id} / ${state}`] = [liveAll.length, ledgerAll.length];
      }
    }
  }, 600000);
  for (const t of TOWNS) {
    test(`the ${t.id} record exists, names its town and states, stays under its size bound, and still prints a page`, () => {
      const file = fileOf(t.id);
      expect(existsSync(file), `${t.id}.ledger.json missing: run LOOK_LEDGER_TOWNS=1 npx vitest run tests/design/organicLedgerTowns.test.jsx`).toBe(true);
      expect(statSync(file).size).toBeLessThan(MAX_BYTES);
      const f = JSON.parse(readFileSync(file, 'utf8'));
      expect([f.id, f.seed, f.settType]).toEqual([t.id, t.seed, t.settType]);
      expect(Object.keys(f.states)).toEqual(Object.keys(LEDGER_STATES));
      for (const state of Object.keys(LEDGER_STATES)) {
        expect(f.states[state].economicState, `${t.id} / ${state}: the economy is kept`).toBeTruthy();
        const [live, ledger] = sizes[`${t.id} / ${state}`];
        expect(live, `${t.id} / ${state}: the live tab prints a page`).toBeGreaterThan(t.id === 'city' ? 4000 : 800);
        expect(ledger, `${t.id} / ${state}: the ledger prints a page`).toBeGreaterThan(t.id === 'city' ? 4000 : 800);
      }
    });
  }
});

describe('the F2 sample pages print what the ledger prints from the same frozen record (first paint)', () => {
  const pages = LOOK_SAMPLES.filter((s) => s.id.startsWith('look-f2-'));
  test('four pages, each its town and state', () => {
    expect(pages.map((s) => s.id)).toEqual(['look-f2-economics-city', 'look-f2-economics-thorp', 'look-f2-economics-players-city', 'look-f2-economics-players-thorp']);
  });
  test('each page\'s ledger, server-rendered as the sample file is, equals the ledger rendered in the document', async () => {
    shim(); await loadGenerationLawPayloads(); await loadVoices();
    const misses = [];
    for (const s of pages) {
      const m = /^look-f2-economics(-players)?-(\w+)$/.exec(s.id);
      const state = m[1] ? 'players' : 'owner';
      const rec = JSON.parse(readFileSync(fileOf(m[2]), 'utf8')).states[state];
      const host = document.createElement('div');
      host.innerHTML = renderToStaticMarkup(s.render());
      const page = document.createElement('div'); page.appendChild(host.querySelector('.lk-ledger-page'));
      const { props, voices } = LEDGER_STATES[state];
      let view;
      await act(async () => { view = render(<VoicesAudience value={{ audience: voices, settlement: rec, customTraditions: [] }}><EconomicsLedger settlement={rec} narrativeNote={null} saveId={null} {...props} /></VoicesAudience>); });
      // The server joins adjacent text runs into one node, so the two are compared as the page's whole text and its reader attributes.
      if (joinedOf(page) !== joinedOf(view.container)) misses.push(s.id);
      expect(page.textContent.length, `${s.id}: the page prints a ledger`).toBeGreaterThan(500);
      cleanup();
    }
    expect(misses).toEqual([]);
  }, 300000);
});
