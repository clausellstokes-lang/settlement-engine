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
 * Each record is TRIMMED as the ledger's are: its top-level fields tried in order of size, a field dropped only when EVERY
 * TAB THE FAMILY MINTS FROM THESE TOWNS, the live tab and its twin each, rendered from the record without it, prints
 * exactly what it prints from the whole record (every character and reader attribute, in order): today Institutions (the
 * live tab, the roll), Services (the live tab, the bill; LOOK HOUSES 4, unit 2 (a), E-29 point 3) and Power (the live tab,
 * the register; LOOK HOUSES 7, unit P2). The tool refuses to write a record whose renders differ.
 *
 * THE GUARD (every run): each record exists, names its town, seed and state, stays under its size bound, each tab and its
 * twin rendered from it still print a page, each twin prints from the frozen state what it prints from a fresh birth of
 * the same seed in the same state, and each sample page prints what the roll prints from the same record.
 * CONDITION 7 (E-34; LOOK HOUSES 4, unit 2 (b)): each town's stored players' state equals, field by field for the fields it
 * keeps, what the faces' projection hands a players' page today for a fresh birth of the same seed. THE NEW TRUTH: these
 * towns are the lane's fixtures and not goldens, so a town that has moved for ANY reason (the generator, the projection,
 * the trim) reds this test, and the cure is to take the towns again through the tool, never to edit a record by hand.
 */
import React from 'react';
import { existsSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { act } from 'react';
import { beforeAll, describe, expect, test } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { renderToStaticMarkup } from 'react-dom/server';
import { LOOK_SAMPLES, HousesAsTheApp } from '../../src/components/organic/samples/look/registry.jsx';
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
import ServicesTab from '../../src/components/new/tabs/ServicesTab.jsx';
import ServicesBill from '../../src/components/organic/proving/ServicesBill.jsx';
import PowerTab from '../../src/components/new/tabs/PowerTab.jsx';
import PowerRegister from '../../src/components/new/tabs/PowerTab.jsx'; // the register is the Power tab since TABS SWITCH F 1

const RECORD = process.env.LOOK_HOUSES_TOWNS === '1';
const DIR = resolve(process.cwd(), 'src', 'components', 'organic', 'samples', 'towns');
// The city's record keeps its people (the houses' faces and the quote read them): about 342 kB over both states, so the
// bound is the ledger's 250 kB raised for that one field; the thorp's is about 11 kB. RAISED TO 450 kB BY THE CHAIR'S RULING
// for the fields Power reads (LOOK HOUSES 7, unit P2): the owner's state keeps name, tier, relationships and stress, the
// players' state publicProse; the city 341,647 B to 401,400 B, the thorp 11,197 B to 30,927 B.
const MAX_BYTES = 450_000;
/** What the live Power tab and the register each print at the least from a town's record, in characters (unit P2). */
const POWER_FLOOR = Object.freeze({ city: 4000, thorp: 1000 });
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

/**
 * THE TABS THE FAMILY MINTS FROM THESE TOWNS, each live tab and its twin, mounted as the host mounts them (OutputContainer:
 * Services is handed the record's stored rows; Power its power structure, no narrative note and no world, a sample town
 * belonging to none): [name, element of a record and the state's props]. A category of Services
 * opens on first paint on both sides, so what they print at rest is every row. Each is drawn with the town's names resolved
 * as the app resolves them (the samples' HousesAsTheApp, LOOK HOUSES 5 unit 2 (c)), so the trim keeps every field a link
 * reads and the pages draw a link wherever the app draws one.
 */
const MINTED = Object.freeze([
  ['the live Institutions tab', (rec, props) => <InstitutionsTab settlement={rec} {...props} />],
  ['the Institutions roll', (rec, props) => <InstitutionsRoll settlement={rec} {...props} />],
  ['the live Services tab', (rec, props) => <ServicesTab services={rec.availableServices} settlement={rec} narrativeNote={null} {...props} />],
  ['the Services bill', (rec, props) => <ServicesBill services={rec.availableServices} settlement={rec} narrativeNote={null} {...props} />],
  ['the live Power tab', (rec, props) => <PowerTab powerStructure={rec.powerStructure} settlement={rec} narrativeNote={null} {...props} />],
  ['the Power register', (rec, props) => <PowerRegister powerStructure={rec.powerStructure} settlement={rec} narrativeNote={null} {...props} />],
]);
/** What every minted tab and twin print from one record. */
async function signatureOf(rec, state) {
  const { props, voices } = HOUSES_STATES[state];
  const sig = [];
  for (const [, make] of MINTED) {
    let view;
    await act(async () => { view = render(<VoicesAudience value={{ audience: voices, settlement: rec, customTraditions: [] }}><HousesAsTheApp settlement={rec} viewer={{ playerView: props.playerView, publicDossier: props.publicDossier }}>{make(rec, props)}</HousesAsTheApp></VoicesAudience>); });
    sig.push(printedOf(view.container));
    cleanup();
  }
  return sig;
}
const bornOf = (t) => generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, settType: t.settType }), null, { seed: t.seed, customContent: {} });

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
        const whole = bornOf(t);
        const out = {
          _doc: 'FROZEN: the record the houses sample pages render the proving Institutions roll, the proving Services bill and the proving Power register from, trimmed to the fields the live tabs and their twins read (tests/design/organicHousesTowns.test.jsx). Not a golden of the generator.',
          id: t.id, seed: t.seed, settType: t.settType, states: {},
        };
        for (const state of Object.keys(HOUSES_STATES)) out.states[state] = await trimmedOf(JSON.parse(JSON.stringify(HOUSES_STATES[state].project(whole))), state);
        writeFileSync(fileOf(t.id), `${JSON.stringify(out)}\n`);
      }
    }, 1800000);
  });
}

describe('the houses sample pages\' towns: frozen records the roll renders from', () => {
  const sizes = {}; const drift = [];
  beforeAll(async () => {
    shim(); await loadGenerationLawPayloads(); await loadVoices();
    for (const t of TOWNS) {
      if (!existsSync(fileOf(t.id))) continue;
      const f = JSON.parse(readFileSync(fileOf(t.id), 'utf8'));
      const whole = bornOf(t);
      for (const state of Object.keys(HOUSES_STATES)) {
        const frozen = await signatureOf(f.states[state], state);
        sizes[`${t.id} / ${state}`] = frozen.map((x) => x.length);
        // each tab and twin prints from the frozen state what it prints from a fresh birth of the same seed and state
        const fresh = await signatureOf(JSON.parse(JSON.stringify(HOUSES_STATES[state].project(whole))), state);
        MINTED.forEach(([name], i) => { if (frozen[i] !== fresh[i]) drift.push(`${t.id} / ${state}: ${name}`); });
      }
    }
  }, 600000);
  test('each tab and twin prints from each frozen state what it prints from a fresh birth of the same seed', () => {
    expect(Object.keys(sizes)).toHaveLength(TOWNS.length * Object.keys(HOUSES_STATES).length);
    expect(drift).toEqual([]);
  });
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
        const [live, roll, liveServices, bill, livePower, register] = sizes[`${t.id} / ${state}`];
        expect(live, `${t.id} / ${state}: the live tab prints a page`).toBeGreaterThan(t.id === 'city' ? 10000 : 800);
        expect(roll, `${t.id} / ${state}: the roll prints a page`).toBeGreaterThan(t.id === 'city' ? 10000 : 800);
        expect(liveServices, `${t.id} / ${state}: the live Services tab prints a page`).toBeGreaterThan(t.id === 'city' ? 8000 : 400);
        expect(bill, `${t.id} / ${state}: the bill prints a page`).toBeGreaterThan(t.id === 'city' ? 8000 : 400);
        expect(livePower, `${t.id} / ${state}: the live Power tab prints a page`).toBeGreaterThan(POWER_FLOOR[t.id]);
        expect(register, `${t.id} / ${state}: the register prints a page`).toBeGreaterThan(POWER_FLOOR[t.id]);
      }
    });
  }
});

describe('the houses sample pages print what their twin prints from the same frozen record', () => {
  const pages = LOOK_SAMPLES.filter((s) => s.id.startsWith('look-houses-'));
  test('twelve pages, each its twin, town and state', () => {
    expect(pages.map((s) => s.id)).toEqual(['look-houses-institutions-city', 'look-houses-institutions-thorp', 'look-houses-institutions-players-city', 'look-houses-institutions-players-thorp',
      'look-houses-services-city', 'look-houses-services-thorp', 'look-houses-services-players-city', 'look-houses-services-players-thorp',
      'look-houses-power-city', 'look-houses-power-thorp', 'look-houses-power-players-city', 'look-houses-power-players-thorp']);
  });
  test('each page\'s twin, server-rendered as the sample file is, equals the twin rendered in the document as the app mounts it', async () => {
    shim(); await loadGenerationLawPayloads(); await loadVoices();
    const misses = [];
    for (const s of pages) {
      const m = /^look-houses-(institutions|services|power)(-players)?-(\w+)$/.exec(s.id);
      const [tab, state] = [m[1], m[2] ? 'players' : 'owner'];
      const rec = JSON.parse(readFileSync(fileOf(m[3]), 'utf8')).states[state];
      const host = document.createElement('div');
      host.innerHTML = renderToStaticMarkup(s.render());
      const page = document.createElement('div'); page.appendChild(host.querySelector({ services: '.lk-services-page', power: '.lk-power-page' }[tab] || '.lk-houses-page'));
      const { props, voices } = HOUSES_STATES[state];
      // LOOK HOUSES 9 (unit P3): Power's register as the host mounts the live tab, no world (a sample town belongs to none)
      const twin = tab === 'services' ? <ServicesBill services={rec.availableServices} settlement={rec} narrativeNote={null} {...props} />
        : tab === 'power' ? <PowerRegister powerStructure={rec.powerStructure} settlement={rec} narrativeNote={null} worldState={null} {...props} />
          : <InstitutionsRoll settlement={rec} {...props} />;
      let view;
      await act(async () => { view = render(<VoicesAudience value={{ audience: voices, settlement: rec, customTraditions: [] }}><HousesAsTheApp settlement={rec} viewer={{ playerView: props.playerView, publicDossier: props.publicDossier }}>{twin}</HousesAsTheApp></VoicesAudience>); });
      if (joinedOf(page) !== joinedOf(view.container)) misses.push(s.id);
      expect(page.textContent.length, `${s.id}: the page prints its twin`).toBeGreaterThan(tab === 'services' && m[3] === 'thorp' ? 300 : 500);
      expect(page.querySelectorAll('button[data-entity-type], button[aria-haspopup="dialog"]').length, `${s.id}: NON-VACUITY, the page draws the app's links`).toBeGreaterThan(0);
      cleanup();
    }
    expect(misses).toEqual([]);
  }, 300000);
});

describe('CONDITION 7: each town\'s stored players\' state is what the faces\' projection hands a players\' page today', () => {
  test('field by field, for every field the stored players\' state keeps', async () => {
    shim(); await loadGenerationLawPayloads();
    const off = []; let fields = 0;
    for (const t of TOWNS) {
      const stored = JSON.parse(readFileSync(fileOf(t.id), 'utf8')).states.players;
      const today = JSON.parse(JSON.stringify(HOUSES_STATES.players.project(bornOf(t))));
      for (const [k, v] of Object.entries(stored)) {
        fields++;
        if (JSON.stringify(v) !== JSON.stringify(today[k])) off.push(`${t.id}: the stored players' ${k} is not what the projection hands today`);
      }
    }
    expect(fields, 'NON-VACUITY: the stored players\' states keep their fields').toBeGreaterThan(8);
    expect(off).toEqual([]);
  }, 300000);
});
