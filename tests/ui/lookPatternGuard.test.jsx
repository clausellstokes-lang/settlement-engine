/**
 * @vitest-environment jsdom
 *
 * lookPatternGuard.test.jsx: THE PROOF OF THE PATTERN'S GUARD (tests/ui/lookPatternGuard.js; LOOK LEDGER 2, E-34 point 4).
 * Each arm of the module is proven on small pages built here, and each has a plant that reds it:
 * (a) the table of states builds every state the reader names, through the product's own roads, and a page decided by the
 *     wrong prop prints more on exactly the face where the two props differ (the reader's E3 and I3, in a probe);
 * (b) the figures' order and a list of rows' order; a named line re-sets the live list and nothing else;
 * (c) every attribute of a twin's markup, against what the live page carries, less the twin's constants;
 * (d) the tracked reads: a field the twin reads that the live tab does not.
 * No twin and no live tab is imported: the pages are probes, built to carry each plant.
 */
import React, { act } from 'react';
import { beforeAll, describe, expect, test, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';
vi.mock('../../src/lib/supabase.js', async () => (await import('./lookPatternGuard.js')).supabaseStub());
/** The host's own step, watched: every record it is handed, and what it answered. */
const HOST = vi.hoisted(() => ({ calls: [] }));
vi.mock('../../src/domain/display/publicSafe.js', async (importOriginal) => {
  const real = await importOriginal();
  return { ...real, recordWithRoleTitlesFollowed: (r) => { const out = real.recordWithRoleTitlesFollowed(r); HOST.calls.push([r, out]); return out; } };
});
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import {
  FACE_STATES, HAND_BUILT_STATE, pagesOf, pageWithSecretsGiven, inputOf, figuresOf, figureOrderFaults, rowOrderFaults,
  carriedBy, attributeFaults, trackReads, readFaults,
} from './lookPatternGuard.js';

const born = (settType, seed) => generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, settType }), null, { seed, customContent: {} });
const page = (html) => { const c = document.createElement('div'); c.innerHTML = html; document.body.appendChild(c); return c; };

/** The reader's table (LOOK FACE CHECK 1's READ.md, "The table of states"), by its own names. */
const READER_STATES = ['the owner\'s page', 'players at rest, stamped', 'players at rest, unstamped',
  'the veil reveals a hidden house (its card; its card and fields)', 'the veil reveals a class (secrets, corruption, hooks)',
  'the veil hides a house\'s description', 'a share with no veil mark', 'every person revealed to one member',
  'Reveal DM content, marked and unmarked', 'the narrated copy in the record\'s place'];

/** A probe tab: it prints each house's name and each person's secret it is handed, the owner's matter by an audience. */
const audienceOf = ({ publicDossier, playerView }) => (!publicDossier && !playerView ? 'owner' : 'reader');
function Probe({ settlement, publicDossier, playerView, plant = false }) {
  const owner = plant ? !playerView : audienceOf({ publicDossier, playerView }) === 'owner'; // the plant: playerView alone (E3)
  return (
    <div>
      {(settlement.institutions || []).map((i) => <p key={i.name}>{i.name}</p>)}
      {owner && (settlement.npcs || []).filter((n) => n.secret).map((n) => <p key={n.name}>{String(n.secret)}</p>)}
    </div>
  );
}
const textOf = async (El, p, extra = {}) => {
  let view;
  await act(async () => { view = render(<El settlement={p.record} {...p.props} {...extra} />); });
  const t = view.container.textContent; cleanup(); return t;
};

describe('(a) THE TABLE OF STATES, through the product\'s own roads', () => {
  let T; let pages; let given;
  beforeAll(async () => {
    await loadGenerationLawPayloads();
    T = structuredClone(born('city', 'look-city'));
    T.npcs[0].secret = 'PROBE SECRET';
    pages = await pagesOf(T, { vi });
    given = await pageWithSecretsGiven(T);
  }, 600000);
  test('every state the reader names is in the table, built, and handed the host\'s props and voices', () => {
    expect(FACE_STATES.map((s) => s.name)).toEqual(READER_STATES);
    expect(HAND_BUILT_STATE).toMatch(/hand-built/);
    for (const name of READER_STATES) expect(pages.filter((p) => p.state === name).length, name).toBeGreaterThan(0);
    for (const p of pages) {
      expect(p.voices, p.state).toBe(audienceOf(p.props) === 'owner' ? 'owner' : 'reader');
      expect(p.players, p.state).toBe(p.state !== 'the owner\'s page');
      if (p.players) expect(p.props.publicDossier, p.state).toBe(true);
    }
    const dm = pages.filter((p) => /Reveal DM|narrated/.test(p.state));
    expect(dm.length).toBe(3);
    for (const p of dm) expect(p.props.playerView).toBe(false);
  });
  test('the roads project as the product rules: a hidden house is gone at rest and back under a reveal; a secret only on the owner\'s page and where the maker gives the class (the default veil hides it, marked or unmarked)', () => {
    const names = (p) => (p.record.institutions || []).map((i) => i.name);
    const atRest = pages.find((p) => p.state === 'players at rest, stamped' && p.face === 'link');
    const revealed = pages.find((p) => p.face === 'link, its card');
    expect(names(atRest).length).toBeLessThan(names(revealed).length); // the city hides a house at rest
    const secretOn = (p) => (p.record.npcs || []).some((n) => n.secret === 'PROBE SECRET');
    // RE-AIMED 2026-12-22 (RUN 2, SERVER-VEIL 18, the chair's E-69 point 2 (d)): a share that carries no veil mark is shown as one marked
    // with the default set, so "Reveal DM content" unmarked prints no secret; the class given by its maker still does
    for (const p of pages) expect(secretOn(p), `${p.state} / ${p.face}`).toBe(!p.players);
    expect(secretOn(given), given.face).toBe(true);
  });
  test('the host\'s own step is taken on every face where playerView is true, on what the road answered, and on no other', () => {
    const stepped = pages.filter((p) => p.props.playerView);
    expect(stepped.length).toBeGreaterThan(0);
    for (const p of pages) {
      const call = HOST.calls.find(([arg]) => arg === p.projected);
      if (p.props.playerView) { expect(call, `${p.state} / ${p.face}`).toBeTruthy(); expect(p.record).toBe(call[1]); }
      else expect(call, `${p.state} / ${p.face}`).toBeUndefined();
    }
  });
  test('the narrated copy stands in the record\'s place', () => {
    const n = pages.find((p) => p.state === 'the narrated copy in the record\'s place');
    const dm = pages.find((p) => p.face === 'gallery, marked');
    expect(typeof n.record.thesis).toBe('string');
    expect(n.record.thesis).not.toEqual(dm.record.thesis);
  });
  test('a page decided by playerView alone prints more on the Reveal DM content face only, where the record carries the owner\'s matter (PLANT: red there)', async () => {
    // RE-AIMED 2026-12-22 (RUN 2, SERVER-VEIL 18): that face is the one whose maker gives the secrets; no other face's record carries any
    const more = [];
    for (const p of [...pages, given]) if (await textOf(Probe, p) !== await textOf(Probe, p, { plant: true })) more.push(p.face);
    expect(more).toEqual(['gallery, its secrets given']);
  });
  test('the same input answers the same fingerprint, and a changed record, prop or undefined key answers another', () => {
    const [a] = pages;
    expect(inputOf(a)).toBe(inputOf({ ...a }));
    expect(inputOf({ ...a, props: { ...a.props, playerView: !a.props.playerView } })).not.toBe(inputOf(a));
    expect(inputOf({ ...a, record: { ...a.record, probe: undefined } })).not.toBe(inputOf(a));
  });
});

describe('(b) ORDER: the figures in the page\'s order, and a list of rows in the live order', () => {
  test('equal pages answer no fault; two figures trading places, or one gone, answer one (PLANT)', () => {
    const live = page('<p>Production 1,200</p><p>Need 30</p><details><summary>Shadow 12%</summary><p>Off-book 12%</p></details>');
    const same = page('<p>Production 1,200</p><p>Need 30</p><details><summary>Shadow 12%</summary><p>Off-book 12%</p></details>');
    const swapped = page('<p>Need 30</p><p>Production 1,200</p><details><summary>Shadow 12%</summary><p>Off-book 12%</p></details>');
    const short = page('<p>Production 1,200</p><p>Need 30</p><details><summary>Shadow 12%</summary><p>Off-book</p></details>');
    expect(figuresOf(live, false)).toEqual(['1,200', '30', '12', '12']);
    expect(figuresOf(live, true)).toEqual(['1,200', '30', '12']); // a shut fold's body is not seen on first paint
    expect(figureOrderFaults(figuresOf(live, false), figuresOf(same, false))).toEqual([]);
    expect(figureOrderFaults(figuresOf(live, false), figuresOf(swapped, false))).toHaveLength(1);
    expect(figureOrderFaults(figuresOf(live, false), figuresOf(short, false))).toHaveLength(1);
    const once = { what: 'a level stated once', ruling: 'roadmap 6.4', apply: (f) => f.slice(0, -1) };
    expect(figureOrderFaults(figuresOf(live, false), figuresOf(short, false), [once])).toEqual([]);
    expect(figureOrderFaults(figuresOf(live, false), figuresOf(swapped, false), [once])).toHaveLength(1);
  });
  test('a list of rows: the same rows in the same order, and nothing else (PLANT: reversed, or one more)', () => {
    expect(rowOrderFaults('exports', ['Grain', 'Wool'], ['Grain', 'Wool'])).toEqual([]);
    expect(rowOrderFaults('exports', ['Grain', 'Wool'], ['Wool', 'Grain'])).toHaveLength(1);
    expect(rowOrderFaults('exports', ['Grain', 'Wool'], ['Grain', 'Wool', 'Salt'])).toHaveLength(1);
  });
});

describe('(c) EVERY ATTRIBUTE: the twin\'s markup carries nothing the live page does not, less its constants', () => {
  const constant = (name, value) => (name === 'class' && value.split(' ').every((c) => c.startsWith('lk-'))) || (name === 'id' && value === 'probe-income');
  const live = page('<div title="incl. Mill, Weir"><span style="color: rgb(1, 2, 3)">Mill</span> <span aria-label="What this shows">?</span></div>');
  const carried = carriedBy(live);
  test('the twin\'s constants, a value the live page carries as an attribute, and words it prints pass', () => {
    const twin = page('<section id="probe-income" class="lk-entry lk-entry--keyed"><span title="incl. Mill, Weir" data-k="Mill" aria-label="What this shows">Mill</span><i style="color: rgb(1, 2, 3)"></i></section>');
    expect(attributeFaults(carried, twin, constant)).toEqual([]);
  });
  test('PLANTS: a name the live page does not carry, in an attribute outside the five; an id that is no constant; a style it lacks', () => {
    const twin = page('<section id="probe-hidden-house" class="lk-entry"><span data-house="The Velvet Den">Mill</span><i style="color: rgb(9, 9, 9)"></i></section>');
    expect(attributeFaults(carried, twin, constant)).toEqual(['section id="probe-hidden-house"', 'span data-house="The Velvet Den"', 'i style "color: rgb(9, 9, 9)"']);
  });
});

describe('(d) THE TRACKED READS: the twin reads no field the live tab does not', () => {
  const record = () => Object.freeze({ name: 'Probe', economicState: { imports: ['Salt'], secretLedger: 'x' }, houses: [{ name: 'Mill', desc: 'd' }], sealed: Object.freeze({ k: 1 }) });
  const liveRead = (r) => [r.name, r.economicState.imports.map((x) => x.toUpperCase()), r.houses.map((h) => h.name), r.sealed.k];
  test('the record answers as before, and the same reads answer no fault (members of an array read as `[]`)', () => {
    const a = trackReads(record()); const b = trackReads(record());
    expect(liveRead(a.record)).toEqual(liveRead(record()));
    liveRead(b.record); b.record.houses.length; b.record.houses.filter(Boolean); // an array's length and methods are no fields
    expect(readFaults(a.fields, b.fields)).toEqual([]);
    expect([...a.fields]).toEqual(expect.arrayContaining(['.name', '.economicState.imports', '.economicState.imports[]', '.houses[].name', '.sealed']));
  });
  test('PLANTS: a field read and printed nowhere, a member\'s field, and a field read and found absent each red', () => {
    const a = trackReads(record()); const b = trackReads(record());
    liveRead(a.record); liveRead(b.record);
    void b.record.economicState.secretLedger; void b.record.houses[0].desc; void b.record.absentThing;
    expect(readFaults(a.fields, b.fields)).toEqual(['read .absentThing', 'read .economicState.secretLedger', 'read .houses[].desc']);
  });
});
