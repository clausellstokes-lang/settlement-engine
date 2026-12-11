/**
 * @vitest-environment jsdom
 *
 * organicHousesTowns.test.jsx: THE HOUSES' SAMPLE PAGES' TOWNS (LOOK HOUSES 1, 2026-12-11; organicLedgerTowns.test.jsx's
 * pattern, for the proving Institutions tab). The pages docs/samples/organic-craft/look-houses-institutions[-players]-
 * {city,thorp}.html render the PROVING ROLL itself (src/components/organic/proving/InstitutionsRoll.jsx), so they need the
 * town's RECORD, frozen: the two fixture towns (seeds look-city and look-thorp, born as organicSampleTowns.test.jsx births
 * them) in the two page states the guards read (the owner's page; the players' page stamped at rest).
 *
 * THE TOOL (on purpose only; it writes the frozen records from the tree as it stands):
 *   LOOK_HOUSES_TOWNS=1 npx vitest run tests/design/organicHousesTowns.test.jsx
 * Each record is TRIMMED as the ledger's are: its top-level fields tried in order of size, a field dropped only when the
 * live Institutions tab AND the roll, rendered from the record without it, print exactly what they print from the whole
 * record (every character and reader attribute, in order). The tool refuses to write a record whose renders differ.
 *
 * THE GUARD (every run): each record exists, names its town, seed and state, stays under its size bound, the live tab and
 * the roll rendered from it still print a page, and each sample page prints what the roll prints from the same record.
 */
import React from 'react';
import { existsSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { act } from 'react';
import { beforeAll, describe, expect, test } from 'vitest';
import { cleanup, render } from '@testing-library/react';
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
import InstitutionsTab from '../../src/components/new/tabs/InstitutionsTab.jsx';
import InstitutionsRoll from '../../src/components/organic/proving/InstitutionsRoll.jsx';

const RECORD = process.env.LOOK_HOUSES_TOWNS === '1';
const DIR = resolve(process.cwd(), 'src', 'components', 'organic', 'samples', 'towns');
// The city's record keeps its people (the houses' faces and the quote read them): about 342 kB over both states, so the
// bound is the ledger's 250 kB raised for that one field; the thorp's is about 11 kB.
const MAX_BYTES = 400_000;
const TOWNS = [{ id: 'city', settType: 'city', seed: 'look-city' }, { id: 'thorp', settType: 'thorp', seed: 'look-thorp' }];
const READER_ATTRS = ['title', 'aria-label', 'aria-description', 'alt', 'placeholder'];
const playersAtRest = (s) => projectShareVeil(toPublicSafe(withPublicProse(s, composePublicProse(s))), writeShareVeil({}, []));
const HOUSES_STATES = Object.freeze({
  owner: { project: (s) => s, props: { publicDossier: false, playerView: false }, voices: 'owner' },
  players: { project: playersAtRest, props: { publicDossier: true, playerView: true }, voices: 'reader' },
});
const fileOf = (id) => resolve(DIR, `${id}.houses.json`);

const shim = () => {
  if (typeof window !== 'undefined' && !window.matchMedia) {
    window.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
  }
};

/** Every text node and reader attribute, in document order. */
function printedOf(container) {
  const out = [];
  for (const el of container.querySelectorAll('*')) for (const a of READER_ATTRS) { const v = el.getAttribute(a); if (v) out.push(`@${a}=${v}`); }
  const w = container.ownerDocument.createTreeWalker(container, 4);
  for (let n = w.nextNode(); n; n = w.nextNode()) out.push(n.nodeValue);
  return out.join('\u0001');
}
const joinedOf = (container) => `${[...container.querySelectorAll('*')].flatMap((el) => READER_ATTRS.map((a) => el.getAttribute(a)).filter(Boolean)).join('\u0001')}\u0002${container.textContent}`;

/** What the live tab and the roll print from one record (the tab has no fold; the roll none either). */
async function signatureOf(rec, state) {
  const { props, voices } = HOUSES_STATES[state];
  const sig = [];
  for (const El of [InstitutionsTab, InstitutionsRoll]) {
    let view;
    await act(async () => { view = render(<VoicesAudience value={{ audience: voices, settlement: rec, customTraditions: [] }}><El settlement={rec} {...props} /></VoicesAudience>); });
    sig.push(printedOf(view.container));
    cleanup();
  }
  return sig;
}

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
  describe('THE TOOL: write the frozen houses towns', () => {
    test('each town, each state, trimmed and proven', async () => {
      shim(); await loadGenerationLawPayloads(); await loadVoices();
      for (const t of TOWNS) {
        const whole = generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, settType: t.settType }), null, { seed: t.seed, customContent: {} });
        const out = {
          _doc: 'FROZEN: the record the houses sample pages render the proving Institutions roll from, trimmed to the fields the live Institutions tab and the roll read (tests/design/organicHousesTowns.test.jsx). Not a golden of the generator.',
          id: t.id, seed: t.seed, settType: t.settType, states: {},
        };
        for (const state of Object.keys(HOUSES_STATES)) out.states[state] = await trimmedOf(JSON.parse(JSON.stringify(HOUSES_STATES[state].project(whole))), state);
        writeFileSync(fileOf(t.id), `${JSON.stringify(out)}\n`);
      }
    }, 1800000);
  });
}

describe('the houses sample pages\' towns: frozen records the roll renders from', () => {
  const sizes = {};
  beforeAll(async () => {
    shim(); await loadGenerationLawPayloads(); await loadVoices();
    for (const t of TOWNS) {
      if (!existsSync(fileOf(t.id))) continue;
      const f = JSON.parse(readFileSync(fileOf(t.id), 'utf8'));
      for (const state of Object.keys(HOUSES_STATES)) {
        const [live, roll] = await signatureOf(f.states[state], state);
        sizes[`${t.id} / ${state}`] = [live.length, roll.length];
      }
    }
  }, 600000);
  for (const t of TOWNS) {
    test(`the ${t.id} record exists, names its town and states, stays under its size bound, and still prints a page`, () => {
      const file = fileOf(t.id);
      expect(existsSync(file), `${t.id}.houses.json missing: run LOOK_HOUSES_TOWNS=1 npx vitest run tests/design/organicHousesTowns.test.jsx`).toBe(true);
      expect(statSync(file).size).toBeLessThan(MAX_BYTES);
      const f = JSON.parse(readFileSync(file, 'utf8'));
      expect([f.id, f.seed, f.settType]).toEqual([t.id, t.seed, t.settType]);
      expect(Object.keys(f.states)).toEqual(Object.keys(HOUSES_STATES));
      for (const state of Object.keys(HOUSES_STATES)) {
        expect(f.states[state].institutions?.length, `${t.id} / ${state}: the houses are kept`).toBeGreaterThan(0);
        const [live, roll] = sizes[`${t.id} / ${state}`];
        expect(live, `${t.id} / ${state}: the live tab prints a page`).toBeGreaterThan(t.id === 'city' ? 10000 : 800);
        expect(roll, `${t.id} / ${state}: the roll prints a page`).toBeGreaterThan(t.id === 'city' ? 10000 : 800);
      }
    });
  }
});

describe('the houses sample pages print what the roll prints from the same frozen record', () => {
  const pages = LOOK_SAMPLES.filter((s) => s.id.startsWith('look-houses-'));
  test('four pages, each its town and state', () => {
    expect(pages.map((s) => s.id)).toEqual(['look-houses-institutions-city', 'look-houses-institutions-thorp', 'look-houses-institutions-players-city', 'look-houses-institutions-players-thorp']);
  });
  test('each page\'s roll, server-rendered as the sample file is, equals the roll rendered in the document', async () => {
    shim(); await loadGenerationLawPayloads(); await loadVoices();
    const misses = [];
    for (const s of pages) {
      const m = /^look-houses-institutions(-players)?-(\w+)$/.exec(s.id);
      const state = m[1] ? 'players' : 'owner';
      const rec = JSON.parse(readFileSync(fileOf(m[2]), 'utf8')).states[state];
      const host = document.createElement('div');
      host.innerHTML = renderToStaticMarkup(s.render());
      const page = document.createElement('div'); page.appendChild(host.querySelector('.lk-houses-page'));
      const { props, voices } = HOUSES_STATES[state];
      let view;
      await act(async () => { view = render(<VoicesAudience value={{ audience: voices, settlement: rec, customTraditions: [] }}><InstitutionsRoll settlement={rec} {...props} /></VoicesAudience>); });
      if (joinedOf(page) !== joinedOf(view.container)) misses.push(s.id);
      expect(page.textContent.length, `${s.id}: the page prints a roll`).toBeGreaterThan(500);
      cleanup();
    }
    expect(misses).toEqual([]);
  }, 300000);
});
