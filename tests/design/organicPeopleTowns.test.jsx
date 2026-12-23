/**
 * @vitest-environment jsdom
 *
 * organicPeopleTowns.test.jsx: THE PEOPLE'S SAMPLE PAGES' TOWNS (LOOK PEOPLE 3, 2026-12-12; organicHousesTowns.test.jsx's
 * pattern, for the proving People tab). The pages docs/samples/organic-craft/look-people-roll[-players]-{city,thorp}.html
 * render the PROVING ROLL itself (src/components/organic/proving/PeopleRoll.jsx), so they need the town's RECORD, frozen:
 * the two fixture towns (seeds look-city and look-thorp) in two page states, the owner's page and the players' page at rest.
 * The houses' towns are the houses' chain's to re-take, so the people's are files of their own beside them
 * (samples/towns/{city,thorp}.people.json), and THEY HOLD THE TIES (the record's `relationships`, which a card's ties read).
 *
 * THE PLAYERS' TOWN IS THE RECORD A PLAYERS' HOST HANDS ITS PAGE: the saved town (its public prose composed) through the
 * players' link road at rest, then the host's own step (OutputContainer: the cards' role titles followed on a players'
 * face), as the pattern's table of states builds its state "players at rest, stamped" (tests/ui/lookPatternGuard.js ::
 * pagesOf), and never the owner's record with fields left out. A CARD READS THE RECORD ITS PAGE IS HANDED AND NOTHING ELSE;
 * on a players' page a card prints no ties.
 *
 * THE TOOL (on purpose only; it writes the frozen records from the tree as it stands):
 *   LOOK_PEOPLE_TOWNS=1 npx vitest run tests/design/organicPeopleTowns.test.jsx
 * Each record is TRIMMED as the houses' are: its top-level fields tried in order of size, a field dropped only when the live
 * People tab and its twin, each rendered from the record without it as its host mounts it, print exactly what they print
 * from the whole record (every character and reader attribute, in order; the twin's cards print their opened lines in the
 * page, shut, so a card's ties are in what is compared). The tool refuses to write a record whose renders differ.
 *
 * THE GUARD (every run): each record exists, names its town, seed and state, stays under its size bound and still prints a
 * page; the owner's state keeps the ties (the tool never trims `relationships` or `name`) and the owner's page prints them; a players' page prints no tie; each tab and twin
 * prints from the frozen state what it prints from a fresh birth of the same seed in the same state; each sample page prints
 * what the roll prints from the same record; and each town's stored players' state equals, field by field for the fields it
 * keeps, what a players' host hands its page today. These towns are the lane's fixtures and not goldens: a town that has
 * moved for ANY reason reds this test, and the cure is to take the towns again through the tool, never to edit by hand.
 */
import React from 'react';
import { existsSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { act } from 'react';
import { beforeAll, describe, expect, test, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { renderToStaticMarkup } from 'react-dom/server';
import { LOOK_SAMPLES, HousesAsTheApp, PEOPLE_HOSTS } from '../../src/components/organic/samples/look/registry.jsx';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { useStore } from '../../src/store/index.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { VoicesAudience, loadVoices } from '../../src/components/primitives/CardVoice.jsx';
import NPCsTab from '../../src/components/new/tabs/NPCsTab.jsx';
import PeopleRoll from '../../src/components/new/tabs/NPCsTab.jsx';
import { pagesOf } from '../ui/lookPatternGuard.js';

vi.mock('../../src/lib/supabase.js', async () => (await import('../ui/lookPatternGuard.js')).supabaseStub());

const RECORD = process.env.LOOK_PEOPLE_TOWNS === '1';
const DIR = resolve(process.cwd(), 'src', 'components', 'organic', 'samples', 'towns');
const MAX_BYTES = 400_000;
const TOWNS = [{ id: 'city', settType: 'city', seed: 'look-city' }, { id: 'thorp', settType: 'thorp', seed: 'look-thorp' }];
const READER_ATTRS = ['title', 'aria-label', 'aria-description', 'alt', 'placeholder'];
/** The pattern's table of states, by name, for each page state frozen here. */
const STATE_OF = Object.freeze({ owner: 'the owner\'s page', players: 'players at rest, stamped' });
const STATES = Object.keys(STATE_OF);
const fileOf = (id) => resolve(DIR, `${id}.people.json`);
const TIE = '[data-tie-direction]';

const shim = () => {
  if (typeof window !== 'undefined' && !window.matchMedia) {
    window.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
  }
  if (typeof Element !== 'undefined' && !Element.prototype.scrollIntoView) Element.prototype.scrollIntoView = function scrollIntoView() {};
};
const ready = async () => { shim(); await loadGenerationLawPayloads(); await loadVoices(); };

/** Every text node and reader attribute, in document order. */
function printedOf(container) {
  const out = [];
  for (const el of container.querySelectorAll('*')) for (const a of READER_ATTRS) { const v = el.getAttribute(a); if (v) out.push(`@${a}=${v}`); }
  const w = container.ownerDocument.createTreeWalker(container, 4);
  for (let n = w.nextNode(); n; n = w.nextNode()) out.push(n.nodeValue);
  return out.join('\u0001');
}
const joinedOf = (container) => `${[...container.querySelectorAll('*')].flatMap((el) => READER_ATTRS.map((a) => el.getAttribute(a)).filter(Boolean)).join('\u0001')}\u0002${container.textContent}`;

/** The live tab and its twin, each mounted as the host mounts it (the samples' own host props, PEOPLE_HOSTS). */
const MINTED = Object.freeze([
  ['the live People tab', NPCsTab],
  ['the People roll', PeopleRoll],
]);
/**
 * One page of one record, with the app's providers. The store holds what the app's store holds for that page: the owner's
 * own record on the owner's page, nothing on a players' page.
 */
async function mounted(El, rec, state) {
  const { voices, ...host } = PEOPLE_HOSTS[state];
  useStore.setState({ settlement: state === 'owner' ? rec : null, editMode: false });
  let view;
  await act(async () => {
    view = render(<VoicesAudience value={{ audience: voices, settlement: rec, customTraditions: [] }}>
      <HousesAsTheApp settlement={rec} viewer={{ playerView: host.playerView, publicDossier: host.publicDossier }}>
        <El npcs={rec.npcs} settlement={rec} narrativeNote={null} {...host} />
      </HousesAsTheApp>
    </VoicesAudience>);
  });
  return view;
}
const unmount = () => { cleanup(); useStore.setState({ settlement: null, editMode: false }); };
/** What the tab and the twin print from one record, and the twin's tie lines. */
async function signatureOf(rec, state) {
  const sig = [];
  let ties = 0;
  for (const [name, El] of MINTED) {
    const view = await mounted(El, rec, state);
    sig.push(printedOf(view.container));
    if (name === 'the People roll') ties = view.container.querySelectorAll(TIE).length;
    unmount();
  }
  return { sig, ties };
}
const bornOf = (t) => generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, settType: t.settType }), null, { seed: t.seed, customContent: {} });
/** The record the page of a state is handed, for a born town: the pattern's table of states, by name. */
async function handedOf(whole, state) {
  const p = (await pagesOf(whole, { vi, states: [STATE_OF[state]] }))[0];
  return JSON.parse(JSON.stringify(p.record));
}

/** Fields never trimmed: the town's name (the page's note names it) and the ties (a card's ties read them), held even where empty. */
const KEEP = Object.freeze(['name', 'relationships']);
async function trimmedOf(whole, state) {
  const want = JSON.stringify((await signatureOf(whole, state)).sig);
  let rec = structuredClone(whole);
  const keys = Object.keys(rec).filter((k) => !KEEP.includes(k)).sort((a, b) => (JSON.stringify(whole[b])?.length || 0) - (JSON.stringify(whole[a])?.length || 0));
  for (const k of keys) {
    const without = { ...rec }; delete without[k];
    if (JSON.stringify((await signatureOf(without, state)).sig) === want) rec = without;
  }
  expect(JSON.stringify((await signatureOf(rec, state)).sig), 'the trimmed record prints what the whole one prints').toBe(want);
  return rec;
}

if (RECORD) {
  describe('THE TOOL: write the frozen people towns', () => {
    test('each town, each state, trimmed and proven', async () => {
      await ready();
      for (const t of TOWNS) {
        const whole = bornOf(t);
        const out = {
          _doc: 'FROZEN: the record the people sample pages render the proving People roll from, the owner\'s page and the players\' page at rest (the record a players\' host hands its page), trimmed to the fields the live tab and its twin read, the ties held (tests/design/organicPeopleTowns.test.jsx). Not a golden of the generator.',
          id: t.id, seed: t.seed, settType: t.settType, states: {},
        };
        for (const state of STATES) out.states[state] = await trimmedOf(await handedOf(whole, state), state);
        writeFileSync(fileOf(t.id), `${JSON.stringify(out)}\n`);
      }
    }, 1800000);
  });
}

describe('the people sample pages\' towns: frozen records the roll renders from, the ties held', () => {
  const sizes = {}; const ties = {}; const drift = [];
  beforeAll(async () => {
    await ready();
    for (const t of TOWNS) {
      if (!existsSync(fileOf(t.id))) continue;
      const f = JSON.parse(readFileSync(fileOf(t.id), 'utf8'));
      const whole = bornOf(t);
      for (const state of STATES) {
        const frozen = await signatureOf(f.states[state], state);
        sizes[`${t.id} / ${state}`] = frozen.sig.map((x) => x.length);
        ties[`${t.id} / ${state}`] = frozen.ties;
        // each tab and twin prints from the frozen state what it prints from a fresh birth of the same seed and state
        const fresh = await signatureOf(await handedOf(whole, state), state);
        MINTED.forEach(([name], i) => { if (frozen.sig[i] !== fresh.sig[i]) drift.push(`${t.id} / ${state}: ${name}`); });
      }
    }
  }, 900000);
  test('each tab and twin prints from each frozen state what it prints from a fresh birth of the same seed', () => {
    expect(Object.keys(sizes)).toHaveLength(TOWNS.length * STATES.length);
    expect(drift).toEqual([]);
  });
  for (const t of TOWNS) {
    test(`the ${t.id} record exists, names its town and states, stays under its size bound, and still prints a page`, () => {
      const file = fileOf(t.id);
      expect(existsSync(file), `${t.id}.people.json missing: run LOOK_PEOPLE_TOWNS=1 npx vitest run tests/design/organicPeopleTowns.test.jsx`).toBe(true);
      expect(statSync(file).size).toBeLessThan(MAX_BYTES);
      const f = JSON.parse(readFileSync(file, 'utf8'));
      expect([f.id, f.seed, f.settType]).toEqual([t.id, t.seed, t.settType]);
      expect(Object.keys(f.states)).toEqual(STATES);
      for (const state of STATES) {
        expect(f.states[state].npcs?.length, `${t.id} / ${state}: the people are kept`).toBeGreaterThan(0);
        const [live, roll] = sizes[`${t.id} / ${state}`];
        expect(live, `${t.id} / ${state}: the live tab prints a page`).toBeGreaterThan(t.id === 'city' ? 5000 : 200);
        expect(roll, `${t.id} / ${state}: the roll prints a page`).toBeGreaterThan(t.id === 'city' ? 5000 : 200);
      }
    });
    test(`the ${t.id} owner's record holds the ties and the owner's page prints them; on a players' page a card prints no ties`, () => {
      const f = JSON.parse(readFileSync(fileOf(t.id), 'utf8'));
      expect(Array.isArray(f.states.owner.relationships), `${t.id}: the owner's record keeps the ties`).toBe(true);
      if (f.states.owner.relationships.length > 0) expect(ties[`${t.id} / owner`], `${t.id}: the owner's page prints the ties`).toBeGreaterThan(0);
      expect(ties[`${t.id} / players`], `${t.id}: a players' page prints no tie`).toBe(0);
    });
  }
  test('NON-VACUITY: the city\'s owner\'s page prints ties', () => {
    expect(ties['city / owner']).toBeGreaterThan(0);
  });
});

describe('the people sample pages print what their twin prints from the same frozen record', () => {
  const pages = LOOK_SAMPLES.filter((s) => s.id.startsWith('look-people-roll-'));
  test('four pages, each its town and state', () => {
    expect(pages.map((s) => s.id)).toEqual(['look-people-roll-city', 'look-people-roll-thorp', 'look-people-roll-players-city', 'look-people-roll-players-thorp']);
  });
  test('each page\'s twin, server-rendered as the sample file is, equals the twin rendered in the document as the app mounts it', async () => {
    await ready();
    const misses = [];
    for (const s of pages) {
      const m = /^look-people-roll(-players)?-(\w+)$/.exec(s.id);
      const state = m[1] ? 'players' : 'owner';
      const rec = JSON.parse(readFileSync(fileOf(m[2]), 'utf8')).states[state];
      const host = document.createElement('div');
      host.innerHTML = renderToStaticMarkup(s.render());
      const page = document.createElement('div'); page.appendChild(host.querySelector('.lk-people-page'));
      const view = await mounted(PeopleRoll, rec, state);
      if (joinedOf(page) !== joinedOf(view.container)) misses.push(s.id);
      // RE-AIMED 2026-12-22 (DIAL 1): was a length over 300, and the thorp's players' page has one person and 248 letters now; the page is not
      // empty where it prints every person its record holds
      const people = (rec.settlement?.npcs ?? rec.npcs ?? []).map((n) => n.name);
      expect(people.length, `${s.id}: the record holds people`).toBeGreaterThan(0);
      expect(people.filter((n) => !page.textContent.includes(n)), `${s.id}: the page prints its twin`).toEqual([]);
      if (state === 'players') expect(page.querySelectorAll(TIE).length, `${s.id}: on a players' page a card prints no ties`).toBe(0);
      else if (m[2] === 'city') expect(page.querySelectorAll(TIE).length, `${s.id}: the owner's page prints the ties`).toBeGreaterThan(0);
      unmount();
    }
    expect(misses).toEqual([]);
  }, 300000);
});

describe('each town\'s stored players\' state is what a players\' host hands its page today', () => {
  test('field by field, for every field the stored players\' state keeps', async () => {
    await ready();
    const off = []; let fields = 0;
    for (const t of TOWNS) {
      const stored = JSON.parse(readFileSync(fileOf(t.id), 'utf8')).states.players;
      const today = await handedOf(bornOf(t), 'players');
      for (const [k, v] of Object.entries(stored)) {
        fields++;
        if (JSON.stringify(v) !== JSON.stringify(today[k])) off.push(`${t.id}: the stored players' ${k} is not what a players' host hands today`);
      }
    }
    expect(fields, 'NON-VACUITY: the stored players\' states keep their fields').toBeGreaterThan(4);
    expect(off).toEqual([]);
  }, 300000);
});
