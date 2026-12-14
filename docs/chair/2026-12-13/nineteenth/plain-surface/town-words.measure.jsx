/** @vitest-environment jsdom */
/**
 * THE TOWN'S WORDS, READ AS PRINTED (PLAIN MEASURE 2, unit 2). A MEASURE, NOT A TEST: it asserts nothing of the
 * product and is run only by `town-words.mjs` through `town-words.config.mjs` (its name is one the suite's own include
 * does not match).
 *
 * THE TOWNS: the golden master's 525 configurations (`tests/helpers/goldenMasterCorpus.js`, each with its own seed),
 * each BORN as the app births a town (`birthConfig` after `loadGenerationLawPayloads`, the create boundary).
 * WHAT IS READ, per town: every content tab of the dossier's Summary, Systems and World groups, rendered as
 * `OutputContainer`'s `renderTab` renders it (the owner's page, a premium account, inside the dossier's one voices
 * audience), every collapsed toggle opened once (two rounds), each block's text split into lines, and every `title`;
 * then the Foundry export's journal pages (premium, faith unlocked), line by line. The Notes group is not read: it
 * holds only what a person writes.
 * WHAT IT WRITES: one JSON line per town to `$TW_OUT/lines-<shard>.jsonl`: { key, lines: [[where, text], ...] },
 * each (where, text) once per town, and a tab that failed as [where, '!ERROR ' + message].
 * Environment: TW_OUT (a directory), TW_SHARD ("i/n", default "0/1"), TW_LIMIT (towns per shard, default all),
 * TW_MATCH (a pattern a town's key must meet, for a probe).
 */
import { beforeAll, describe, it } from 'vitest';
import { act, cleanup, fireEvent, render } from '@testing-library/react';
import React from 'react';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = '../../../../../';
const OUT = process.env.TW_OUT;
const [SHARD, SHARDS] = (process.env.TW_SHARD || '0/1').split('/').map(Number);
const LIMIT = Number(process.env.TW_LIMIT || 0);
const MATCH = process.env.TW_MATCH ? new RegExp(process.env.TW_MATCH) : null;

const INLINE = new Set(['SPAN', 'STRONG', 'EM', 'B', 'I', 'A', 'CODE', 'SMALL', 'ABBR', 'SUP', 'SUB', 'MARK', 'LABEL',
  'TIME', 'Q', 'CITE', 'U', 'S', 'BDI', 'WBR', 'KBD', 'VAR', 'DFN', 'INS', 'DEL']);
const hidden = (el) => el.hidden || el.style?.display === 'none' || el.style?.visibility === 'hidden'
  || /(^|\s)(sr-only|visually-hidden)(\s|$)/.test(el.getAttribute('class') || '');

/** The visible lines of a subtree: a block element starts and ends a line; inline elements run on. */
function linesOf(root) {
  const out = [];
  let cur = '';
  // An inline element's edge is a mark: between two letters or digits it reads as one space (two badges side by
  // side), elsewhere as nothing.
  const flush = () => { const t = cur.replace(/([\p{L}\p{N}])\u2063+(?=[\p{L}\p{N}])/gu, '$1 ').replace(/\u2063/g, '').replace(/\s+/g, ' ').trim(); if (t) out.push(t); cur = ''; };
  const walk = (n) => {
    if (n.nodeType === 3) { cur += n.nodeValue; return; }
    if (n.nodeType !== 1) return;
    const tag = n.tagName.toUpperCase();
    if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'SVG' || tag === 'TEMPLATE') return;
    if (hidden(n)) return;
    if (tag === 'BR') { flush(); return; }
    const inline = INLINE.has(tag);
    if (inline) cur += '\u2063'; else flush();
    for (const c of n.childNodes) walk(c);
    if (inline) cur += '\u2063'; else flush();
  };
  walk(root);
  flush();
  return out;
}

const settle = async (ms = 30) => { await act(async () => { await new Promise((r) => setTimeout(r, ms)); }); };

let mods;
beforeAll(async () => {
  const [pipe, dens, corpus, voicesMod, store, viewModel, journal, normalize] = await Promise.all([
    import(`${ROOT}src/generators/generateSettlementPipeline.js`),
    import(`${ROOT}src/domain/density/densityCreateBoundary.js`),
    import(`${ROOT}tests/helpers/goldenMasterCorpus.js`),
    import(`${ROOT}src/components/primitives/CardVoice.jsx`),
    import(`${ROOT}src/store/index.js`),
    import(`${ROOT}src/pdf/lib/viewModel.js`),
    import(`${ROOT}src/foundry/journalPages.js`),
    import(`${ROOT}src/domain/normalizeSettlement.js`),
  ]);
  await dens.loadGenerationLawPayloads();
  await voicesMod.loadVoices();
  const T = {};
  for (const name of ['OverviewTab', 'CrisisTab', 'SubstrateTab', 'PlotHooksTab', 'DMCompassTab', 'InstitutionsTab',
    'ServicesTab', 'EconomicsTab', 'ResourcesTab', 'PowerTab', 'DefenseTab', 'MagicTab', 'ViabilityTab', 'NPCsTab',
    'RelationshipsTab', 'DailyLifeTab', 'TraditionsTab', 'HistoryTab', 'RumorsTab', 'WarTab', 'FaithTab']) {
    T[name] = (await import(`${ROOT}src/components/new/tabs/${name}.jsx`)).default;
  }
  mods = { pipe, dens, corpus, voicesMod, store, viewModel, journal, normalize, T };
}, 600_000);

/** Each tab as `renderTab` hands it its props, for the owner's own page (no public dossier, no player view). */
const TABS = [
  ['overview', (T, s) => <T.OverviewTab settlement={s} narrativeNote={null} onNavigateTab={() => {}} publicDossier={null} playerView={false} worldState={null} />],
  ['crisis', (T, s) => <T.CrisisTab settlement={s} canAuthor={false} />],
  ['substrate', (T, s) => <T.SubstrateTab settlement={s} reader={false} />],
  ['plot_hooks', (T, s) => <T.PlotHooksTab settlement={s} publicDossier={null} playerView={false} />],
  ['dm_compass', (T, s) => <T.DMCompassTab settlement={s} />],
  ['institutions', (T, s) => <T.InstitutionsTab settlement={s} canAuthor={false} publicDossier={null} playerView={false} />],
  ['services', (T, s) => <T.ServicesTab services={s.availableServices} settlement={s} narrativeNote={null} publicDossier={null} playerView={false} />],
  ['economics', (T, s) => <T.EconomicsTab settlement={s} narrativeNote={null} saveId={null} publicDossier={null} playerView={false} />],
  ['resources', (T, s) => <T.ResourcesTab settlement={s} narrativeNote={null} publicDossier={null} playerView={false} />],
  ['power', (T, s) => <T.PowerTab powerStructure={s.powerStructure} settlement={s} narrativeNote={null} publicDossier={null} playerView={false} worldState={null} />],
  ['defense', (T, s) => <T.DefenseTab settlement={s} narrativeNote={null} publicDossier={null} playerView={false} />],
  ['magic', (T, s) => <T.MagicTab settlement={s} publicDossier={null} playerView={false} />],
  ['viability', (T, s) => <T.ViabilityTab settlement={s} narrativeNote={null} publicDossier={null} playerView={false} />],
  ['npcs', (T, s) => <T.NPCsTab npcs={s.npcs} settlement={s} narrativeNote={null} onRerollNPCs={null} pinnedIds={[]} onTogglePin={() => {}} canAuthorNpc={false} saveId={null} playerView={false} publicDossier={null} />],
  ['relationships', (T, s) => <T.RelationshipsTab settlement={s} narrativeNote={null} saveId={null} playerView={false} publicDossier={null} />],
  ['daily_life', (T, s) => <T.DailyLifeTab settlement={s} aiSettlement={null} publicDossier={null} playerView={false} />],
  ['traditions', (T, s) => <T.TraditionsTab settlement={s} saveId={null} publicDossier={null} playerView={false} />],
  ['history', (T, s) => <T.HistoryTab settlement={s} narrativeNote={null} recentEvents={[]} onReroll={null} publicDossier={null} playerView={false} />],
  ['rumors', (T, s) => <T.RumorsTab settlement={s} saveId={null} playerView={false} publicDossier={null} />],
  ['war', (T, s) => <T.WarTab settlement={s} saveId={null} playerView={false} publicDossier={null} />],
  ['faith', (T, s) => <T.FaithTab settlement={s} saveId={null} playerView={false} publicDossier={null} />],
];

async function readTab(where, el, s, add) {
  const { VoicesAudience } = mods.voicesMod;
  let view;
  try {
    view = render(<VoicesAudience value={{ audience: 'owner', settlement: s }}>{el}</VoicesAudience>);
    await settle();
    for (let round = 0; round < 2; round++) {
      const shut = [...view.container.querySelectorAll('[aria-expanded="false"]')];
      if (!shut.length) break;
      for (const b of shut) { try { fireEvent.click(b); } catch { /* a toggle that throws is read as it stands */ } }
      await settle();
    }
    for (const l of linesOf(view.container)) add(where, l);
    for (const e of view.container.querySelectorAll('[title]')) { const t = e.getAttribute('title').trim(); if (t) add(`${where}#title`, t); }
  } catch (e) {
    add(where, `!ERROR ${String(e?.message || e).split('\n')[0].slice(0, 200)}`);
  } finally {
    try { view?.unmount(); } catch { /* already gone */ }
    cleanup();
  }
}

function readExport(s, add) {
  try {
    const { buildViewModel } = mods.viewModel;
    const vm = buildViewModel({ settlement: mods.normalize.normalizeSettlement(s), aiSettlement: null, aiDailyLife: null, narrativeMode: false, systemState: null, eventLog: [], phase: 'draft', campaign: null });
    const pages = mods.journal.buildJournalPages(vm, { variant: 'canon_dossier', faithUnlocked: true });
    for (const p of pages) {
      const where = `export:${String(p.name).startsWith('NPC ') ? 'NPC page' : p.name}`;
      for (const raw of String(p.markdown).split('\n')) {
        if (/^\s*\|?\s*:?-{3,}/.test(raw)) continue; // a table's rule
        const cells = raw.includes('|') && raw.trim().startsWith('|') ? raw.split('|').map((c) => c.trim()).filter(Boolean) : [raw];
        for (const c of cells) {
          const t = c.replace(/^\s*(#{1,6}\s+|[-*+]\s+|>\s*)/, '').replace(/\*\*|__/g, '').replace(/\s+/g, ' ').trim();
          if (t) add(where, t);
        }
      }
    }
  } catch (e) {
    add('export', `!ERROR ${String(e?.message || e).split('\n')[0].slice(0, 200)}`);
  }
}

describe('the town words, read as printed', () => {
  it('reads every town of the shard', async () => {
    const { corpus, dens, pipe, store, T } = mods;
    const rows = corpus.goldenCorpus().filter((c, i) => i % SHARDS === SHARD && (!MATCH || MATCH.test(corpus.keyOf(c))));
    const take = LIMIT ? rows.slice(0, LIMIT) : rows;
    fs.mkdirSync(OUT, { recursive: true });
    const file = path.join(OUT, `lines-${SHARD}.jsonl`);
    fs.writeFileSync(file, '');
    const base = store.useStore.getState();
    for (const cfg of take) {
      const key = corpus.keyOf(cfg);
      const { _seed, ...config } = cfg;
      const seen = new Set();
      const lines = [];
      const add = (where, text) => { const k = `${where}\u0001${text}`; if (!seen.has(k)) { seen.add(k); lines.push([where, text]); } };
      const t0 = Date.now();
      let s;
      try {
        s = pipe.generateSettlementPipeline(dens.birthConfig(config), null, { seed: _seed, customContent: {} });
      } catch (e) {
        fs.appendFileSync(file, JSON.stringify({ key, error: String(e?.message || e) }) + '\n');
        continue;
      }
      store.useStore.setState({ settlement: s, auth: { ...base.auth, tier: 'premium', role: 'user', user: { id: 'measure-owner' } } });
      for (const [where, el] of TABS) await readTab(where, el(T, s), s, add);
      readExport(s, add);
      fs.appendFileSync(file, JSON.stringify({ key, ms: Date.now() - t0, lines }) + '\n');
    }
  });
});
