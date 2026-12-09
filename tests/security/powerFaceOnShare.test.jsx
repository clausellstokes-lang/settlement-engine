/** @vitest-environment jsdom */
/**
 * tests/security/powerFaceOnShare.test.jsx — THE FACE OF A POWER ON A SHARE (FIGURES unit 7a).
 *
 * (F) ON THE SHARE AN OWNER OPTS INTO IN FULL, a power's row prints the face the owner gave it, on a record the owner has
 *     edited as on any other: the rule that keeps numbers off a players' row is about figures of income and of power, and
 *     it does not reach into the list of a face's positions (`printedFigures.js`). The full share is read as its page
 *     renders it: `PublicDossierView` passes `playerView={!shareDm}`, the DM's view of a public dossier.
 * (V) ON THE VEILED PROJECTION (`publicSafe.js :: publicVeiledRecordOf`), a power's row prints the face the page at rest
 *     prints, for a renamed power as for any other; no owner-only key of that face is served on that road, so no list of
 *     positions, emptied or whole, is read there as a face.
 * (V), WIDENED TO ITS CLASS (FIGURES 10, the chair's ruling 2): the veiled record is what the player view's prose is drawn from,
 *     so it carries no owner-only key at any depth (`OWNER_ONLY_KEY_RE`, the owner-only alternative of `PRIVATE_KEY_RE`, one
 *     source), and the player view's prose drawn from it (the readers that take it: the power desk, the governance account,
 *     the defense desk's lenses) is the prose drawn from it with every such key gone.
 * (V), THE VOICES (FIGURES 11): in the owner's dossier with the player view on, the voices are handed the record the page reads
 *     (`OutputContainer :: voicesAudience`, a reader's audience); the player view's pages and said lines are the same with every
 *     owner-only key stripped from the record the voices read, and the player view says no line.
 * (V), THE PAGE (FIGURES 12): in the owner's dossier with the player view on, every tab the player view mounts prints the same page
 *     with every owner-only key stripped from the record the page reads (the voices handed that record, as the dossier hands
 *     them); so what a tab prints for a record is what it prints for that record veiled.
 * The records: births of the six sizes under each stress of the faces table, as their owner edits them
 * (`tests/helpers/dmEditedRecords.js`).
 */
import React, { act } from 'react';
import { beforeAll, describe, expect, test } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/react';
import { loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { atRestDossier } from '../../src/lib/gallery.js';
import { OWNER_ONLY_KEY_RE, PRIVATE_KEY_RE, publicVeiledRecordOf } from '../../src/domain/display/publicSafe.js';
import { governanceAccountRead, powerDeskRead } from '../../src/components/new/powerDeskRead.js';
import { DEFENSE_LENSES, defenseDeskRead } from '../../src/components/new/defenseDeskRead.js';
import { criminalStructureOf } from '../../src/components/new/deskHostArgs.js';
import { leaderlessLineOf, stressPowerRowOf } from '../../src/domain/people/stressPowerFaces.js';
import { dmFaceOf } from '../../src/domain/facts/powerKind.js';
import { VoicesAudience, loadVoices } from '../../src/components/primitives/CardVoice.jsx';
import PowerTab from '../../src/components/new/tabs/PowerTab.jsx';
import InstitutionsTab from '../../src/components/new/tabs/InstitutionsTab.jsx';
import NPCsTab from '../../src/components/new/tabs/NPCsTab.jsx';
import RelationshipsTab from '../../src/components/new/tabs/RelationshipsTab.jsx';
import HistoryTab from '../../src/components/new/tabs/HistoryTab.jsx';
import TraditionsTab from '../../src/components/new/tabs/TraditionsTab.jsx';
import OverviewTab from '../../src/components/new/tabs/OverviewTab.jsx';
import SubstrateTab from '../../src/components/new/tabs/SubstrateTab.jsx';
import PlotHooksTab from '../../src/components/new/tabs/PlotHooksTab.jsx';
import ServicesTab from '../../src/components/new/tabs/ServicesTab.jsx';
import EconomicsTab from '../../src/components/new/tabs/EconomicsTab.jsx';
import ResourcesTab from '../../src/components/new/tabs/ResourcesTab.jsx';
import DefenseTab from '../../src/components/new/tabs/DefenseTab.jsx';
import MagicTab from '../../src/components/new/tabs/MagicTab.jsx';
import ViabilityTab from '../../src/components/new/tabs/ViabilityTab.jsx';
import DailyLifeTab from '../../src/components/new/tabs/DailyLifeTab.jsx';
import RumorsTab from '../../src/components/new/tabs/RumorsTab.jsx';
import WarTab from '../../src/components/new/tabs/WarTab.jsx';
import FaithTab from '../../src/components/new/tabs/FaithTab.jsx';
import { dmEditedRecords } from '../helpers/dmEditedRecords.js';

const powersOf = (rec) => (Array.isArray(rec?.powerStructure?.factions) ? rec.powerStructure.factions : []);
const rowOf = (seed, data, dm) => ({ id: seed, public_slug: seed, name: data.name, tier: data.tier, data, gallery_share_dm: dm });
/** The face a power answers to on a record: the faces-table row and the line the Power tab prints in place of its people. */
const faceOf = (rec, f) => { const row = stressPowerRowOf(rec, f); return `${row ? `${row.stress}/${row.power ?? row.archetype}` : 'none'} | ${leaderlessLineOf(rec, f?.faction)}`; };

/** @type {Array<{ seed: string, s: any, edited: any }>} */
let RECORDS = [];
beforeAll(async () => {
  if (typeof window !== 'undefined' && !window.matchMedia) {
    window.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
  }
  await loadGenerationLawPayloads();
  await loadVoices();
  RECORDS = dmEditedRecords({ prefix: 'figures-face' });
}, 600000);

describe('the face of a power on a share', () => {
  test('(F) the owner\'s opted-in full share: every power answers to the face the owner\'s own page reads, on records the owner has edited', () => {
    const bad = [];
    let faces = 0; let ownerFaces = 0;
    for (const { seed, edited } of RECORDS) {
      const full = atRestDossier(rowOf(seed, edited, true)).settlement;
      for (const f of powersOf(full)) {
        const own = powersOf(edited).find((o) => o?.faction === f?.faction);
        if (!own) continue;
        faces += 1;
        if (dmFaceOf(own) && stressPowerRowOf(edited, own)) ownerFaces += 1;
        if (faceOf(full, f) !== faceOf(edited, own)) bad.push(`${seed} "${f.faction}": ${faceOf(full, f)} (the owner's: ${faceOf(edited, own)})`);
      }
    }
    expect(faces).toBeGreaterThan(300);
    expect(ownerFaces, 'powers the owner renamed that answer to a row of the faces table').toBeGreaterThan(10);
    expect({ count: bad.length, first: bad.slice(0, 20) }).toEqual({ count: 0, first: [] });
  }, 1800000);

  test('(V) the veiled projection: every power answers to the face the page at rest reads, and no owner-only key of that face is served', () => {
    const bad = [];
    let faces = 0; let renamed = 0;
    for (const { seed, s, edited } of RECORDS) for (const rec of [s, edited]) {
      const veiled = publicVeiledRecordOf(rec);
      const rest = atRestDossier(rowOf(seed, rec, false)).settlement;
      for (const f of powersOf(veiled)) {
        if (f?.kind && Object.hasOwn(f.kind, 'dmFace')) bad.push(`${seed} "${f.faction}": the face's owner-only key is served`);
        if (f?.kind) renamed += 1;
        const atRest = powersOf(rest).find((r) => r?.faction === f?.faction);
        if (!atRest) continue;
        faces += 1;
        if (faceOf(veiled, f) !== faceOf(rest, atRest)) bad.push(`${seed} "${f.faction}": ${faceOf(veiled, f)} (at rest: ${faceOf(rest, atRest)})`);
      }
    }
    expect(faces).toBeGreaterThan(500);
    expect(renamed, 'powers the owner renamed, on the veiled road').toBeGreaterThan(300);
    expect({ count: bad.length, first: bad.slice(0, 20) }).toEqual({ count: 0, first: [] });
  }, 1800000);

  test('(F) the owner\'s opted-in full share prints the owner\'s line under a power that has no one on its page', async () => {
    const bad = [];
    let witnesses = 0;
    for (const { seed, edited } of RECORDS) {
      for (const f of powersOf(edited)) {
        if (!dmFaceOf(f) || !stressPowerRowOf(edited, f)) continue;
        // the power's people taken off the record, so the page prints the line that stands in their place
        const rec = structuredClone(edited);
        for (const card of Array.isArray(rec.npcs) ? rec.npcs : []) {
          if (Array.isArray(card?.memberships)) card.memberships = card.memberships.filter((m) => m?.power !== f.faction);
        }
        const line = leaderlessLineOf(rec, f.faction);
        if (!line) continue;
        witnesses += 1;
        const page = atRestDossier(rowOf(seed, rec, true)).settlement;
        let view;
        await act(async () => {
          view = render(<VoicesAudience value={{ audience: 'reader', settlement: page, customTraditions: [] }}>
            <PowerTab powerStructure={page.powerStructure} settlement={page} narrativeNote={null} publicDossier playerView={false} />
          </VoicesAudience>);
        });
        const opened = new Set();
        for (let round = 0; round < 12; round++) {
          const closed = [...view.container.querySelectorAll('[aria-expanded="false"]')].filter((el) => !opened.has(el));
          if (!closed.length) break;
          for (const el of closed) { opened.add(el); await act(async () => { fireEvent.click(el); }); }
        }
        for (const d of view.container.querySelectorAll('details')) d.open = true;
        const text = (view.container.textContent || '').replace(/\s+/g, ' ');
        cleanup();
        if (!text.includes(line.replace(/\s+/g, ' '))) bad.push(`${seed} "${f.faction}": the owner's line is not printed`);
      }
    }
    expect(witnesses, 'powers the owner renamed whose line stands in place of their people').toBeGreaterThan(5);
    expect({ count: bad.length, first: bad.slice(0, 20) }).toEqual({ count: 0, first: [] });
  }, 1800000);
});

/** Every key path of a value whose key the test knows. @param {unknown} v @param {(k: string) => boolean} t */
const keysOf = (v, t, path = '', acc = []) => {
  if (Array.isArray(v)) { v.forEach((x) => keysOf(x, t, `${path}[]`, acc)); return acc; }
  if (!v || typeof v !== 'object') return acc;
  for (const [k, x] of Object.entries(v)) { if (t(k)) acc.push(`${path}.${k}`); keysOf(x, t, `${path}.${k}`, acc); }
  return acc;
};
/** A copy with every key the test knows gone, at any depth. */
const without = (v, t) => (Array.isArray(v) ? v.map((x) => without(x, t)) : !v || typeof v !== 'object' ? v
  : Object.fromEntries(Object.entries(v).filter(([k]) => !t(k)).map(([k, x]) => [k, without(x, t)])));

describe('(V) widened: in the player view nothing is drawn from an owner-only key', () => {
  test('the owner-only key test is the owner-only alternative of the one private-key expression', () => {
    expect(PRIVATE_KEY_RE.source.replace(/^\(|\)$/g, '').split('|')).toContain(OWNER_ONLY_KEY_RE.source);
    expect(OWNER_ONLY_KEY_RE.flags).toBe(PRIVATE_KEY_RE.flags);
    for (const k of ['dmNote', 'dmNotes', 'dmFace', 'dmCreditor', 'dmGuild', 'dmThievesGuild', 'dmArchetype']) expect(OWNER_ONLY_KEY_RE.test(k), k).toBe(true);
    for (const k of ['_seed', '_config', 'config', 'admin', 'landmarks', 'kind', 'secret', 'plotHooks']) expect(OWNER_ONLY_KEY_RE.test(k), k).toBe(false);
  });

  test('the veiled record carries no owner-only key, at any depth, on births and on records the owner has edited', () => {
    const bad = [];
    for (const { seed, s, edited } of RECORDS) for (const [rec, r] of [['birth', s], ['edited', edited]]) {
      const found = keysOf(publicVeiledRecordOf(r), (k) => OWNER_ONLY_KEY_RE.test(k));
      if (found.length) bad.push(`${seed}:${rec} ${[...new Set(found)].join(' ')}`);
    }
    expect({ count: bad.length, first: bad.slice(0, 10) }).toEqual({ count: 0, first: [] });
  }, 1800000);

  test('the player view\'s prose drawn from the veiled record is the prose drawn from it with every owner-only key gone', () => {
    /** The prose each reader of the veiled record draws from the record it is handed, as the player view draws it. */
    const prose = (r, v) => {
      const csd = criminalStructureOf(v);
      return JSON.stringify([powerDeskRead(r, { playerView: true, veiledRecord: v }), governanceAccountRead(r, { playerView: true, veiledRecord: v }), csd,
        ...DEFENSE_LENSES.map((lens) => defenseDeskRead(r, { playerView: true, tier: r?.tier, crimStructure: csd?.key ?? null, veiledRecord: v })[lens])]);
    };
    const bad = [];
    for (const { seed, s, edited } of RECORDS) for (const [rec, r] of [['birth', s], ['edited', edited]]) {
      const v = publicVeiledRecordOf(r);
      if (prose(r, v) !== prose(r, without(v, (k) => OWNER_ONLY_KEY_RE.test(k)))) bad.push(`${seed}:${rec}`);
    }
    expect({ count: bad.length, first: bad.slice(0, 10) }).toEqual({ count: 0, first: [] });
  }, 1800000);
});

/** The tabs of the player view that mount a voice slot (`CardVoice`). */
const VOICE_TABS = Object.freeze({
  power: (s) => <PowerTab powerStructure={s.powerStructure} settlement={s} narrativeNote={null} publicDossier={false} playerView />,
  institutions: (s) => <InstitutionsTab settlement={s} canAuthor={false} publicDossier={false} playerView />,
  npcs: (s) => <NPCsTab npcs={s.npcs} settlement={s} narrativeNote={null} saveId={null} publicDossier={false} playerView />,
  relationships: (s) => <RelationshipsTab settlement={s} narrativeNote={null} saveId={null} publicDossier={false} playerView />,
  history: (s) => <HistoryTab settlement={s} narrativeNote={null} recentEvents={[]} onReroll={null} publicDossier={false} playerView />,
  traditions: (s) => <TraditionsTab settlement={s} saveId={null} publicDossier={false} playerView />,
});
/** A tab of the owner's dossier with the player view on, its voices handed a record as the dossier hands them (a reader's
 * audience), every fold opened: its text and its said lines. */
async function playerPageOf(rec, tab, voices) {
  let view;
  await act(async () => { view = render(<VoicesAudience value={{ audience: 'reader', settlement: voices, customTraditions: [] }}>{VOICE_TABS[tab](rec)}</VoicesAudience>); });
  const opened = new Set();
  for (let round = 0; round < 12; round++) {
    const closed = [...view.container.querySelectorAll('[aria-expanded="false"]')].filter((el) => !opened.has(el));
    if (!closed.length) break;
    for (const el of closed) { opened.add(el); await act(async () => { fireEvent.click(el); }); }
  }
  for (const d of view.container.querySelectorAll('details')) d.open = true;
  const said = [...view.container.querySelectorAll('[data-testid="card-voice"]')].map((el) => el.textContent);
  const text = (view.container.textContent || '').replace(/\s+/g, ' ');
  cleanup();
  return { page: JSON.stringify({ text, said }), said: said.length };
}

describe('(V) widened: the player view\'s voices', () => {
  test('the player view\'s pages and said lines are the same with every owner-only key stripped from the record the voices read, and the player view says no line', async () => {
    const bad = [];
    let said = 0; let pages = 0;
    for (const { seed, edited } of RECORDS) {
      const bare = without(edited, (k) => OWNER_ONLY_KEY_RE.test(k));
      for (const tab of Object.keys(VOICE_TABS)) {
        const a = await playerPageOf(edited, tab, edited); const b = await playerPageOf(edited, tab, bare);
        pages += 1; said += a.said + b.said;
        if (a.page !== b.page) bad.push(`${seed} ${tab}`);
      }
    }
    expect(pages).toBe(RECORDS.length * Object.keys(VOICE_TABS).length);
    expect({ said, count: bad.length, first: bad.slice(0, 10) }).toEqual({ said: 0, count: 0, first: [] });
  }, 1800000);
});

/** Every tab the owner's dossier mounts with the player view on (`OutputContainer :: renderTab`), as it mounts them there. */
const PLAYER_VIEW_TABS = Object.freeze({
  overview: (s) => <OverviewTab settlement={s} narrativeNote={null} publicDossier={false} playerView />,
  substrate: (s) => <SubstrateTab settlement={s} reader />,
  plot_hooks: (s) => <PlotHooksTab settlement={s} publicDossier={false} playerView />,
  institutions: (s) => <InstitutionsTab settlement={s} canAuthor={false} publicDossier={false} playerView />,
  services: (s) => <ServicesTab services={s.availableServices} settlement={s} narrativeNote={null} publicDossier={false} playerView />,
  economics: (s) => <EconomicsTab settlement={s} narrativeNote={null} saveId={null} publicDossier={false} playerView />,
  resources: (s) => <ResourcesTab settlement={s} narrativeNote={null} publicDossier={false} playerView />,
  power: (s) => <PowerTab powerStructure={s.powerStructure} settlement={s} narrativeNote={null} publicDossier={false} playerView />,
  defense: (s) => <DefenseTab settlement={s} narrativeNote={null} publicDossier={false} playerView />,
  magic: (s) => <MagicTab settlement={s} publicDossier={false} playerView />,
  viability: (s) => <ViabilityTab settlement={s} narrativeNote={null} publicDossier={false} playerView />,
  npcs: (s) => <NPCsTab npcs={s.npcs} settlement={s} narrativeNote={null} saveId={null} publicDossier={false} playerView />,
  relationships: (s) => <RelationshipsTab settlement={s} narrativeNote={null} saveId={null} publicDossier={false} playerView />,
  daily_life: (s) => <DailyLifeTab settlement={s} aiSettlement={null} publicDossier={false} playerView />,
  traditions: (s) => <TraditionsTab settlement={s} saveId={null} publicDossier={false} playerView />,
  history: (s) => <HistoryTab settlement={s} narrativeNote={null} recentEvents={[]} onReroll={null} publicDossier={false} playerView />,
  rumors: (s) => <RumorsTab settlement={s} saveId={null} publicDossier={false} playerView />,
  war: (s) => <WarTab settlement={s} saveId={null} publicDossier={false} playerView />,
  faith: (s) => <FaithTab settlement={s} saveId={null} publicDossier={false} playerView />,
});
/** A tab of the owner's dossier with the player view on, reading `rec` (its voices handed `rec`), every fold opened: its text. */
async function playerViewPageOf(rec, tab) {
  let view;
  await act(async () => { view = render(<VoicesAudience value={{ audience: 'reader', settlement: rec, customTraditions: [] }}>{PLAYER_VIEW_TABS[tab](rec)}</VoicesAudience>); });
  const opened = new Set();
  for (let round = 0; round < 12; round++) {
    const closed = [...view.container.querySelectorAll('[aria-expanded="false"]')].filter((el) => !opened.has(el));
    if (!closed.length) break;
    for (const el of closed) { opened.add(el); await act(async () => { fireEvent.click(el); }); }
  }
  for (const d of view.container.querySelectorAll('details')) d.open = true;
  const text = (view.container.textContent || '').replace(/\s+/g, ' ');
  cleanup();
  return text;
}

describe('(V) widened: the player view\'s pages', () => {
  test('every tab the player view mounts prints the same page with every owner-only key stripped from the record the page reads', async () => {
    const bad = [];
    let pages = 0;
    for (const { seed, s, edited } of RECORDS) for (const [rec, r] of [['birth', s], ['edited', edited]]) {
      for (const tab of Object.keys(PLAYER_VIEW_TABS)) {
        // both sides fresh copies, so that a page's reading of the record handed in cannot move one side alone
        const a = await playerViewPageOf(structuredClone(r), tab);
        const b = await playerViewPageOf(without(structuredClone(r), (k) => OWNER_ONLY_KEY_RE.test(k)), tab);
        pages += 1;
        if (a !== b) bad.push(`${seed}:${rec} ${tab}`);
      }
    }
    expect(pages).toBe(RECORDS.length * 2 * Object.keys(PLAYER_VIEW_TABS).length);
    expect({ count: bad.length, first: bad.slice(0, 20) }).toEqual({ count: 0, first: [] });
  }, 3600000);
});
