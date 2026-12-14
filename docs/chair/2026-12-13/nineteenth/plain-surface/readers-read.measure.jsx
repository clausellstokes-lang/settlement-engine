/** @vitest-environment jsdom */
/**
 * THE READER'S FACES, READ AS PRINTED (PLAIN MEASURE 3, unit 3). A MEASURE, NOT A TEST: it asserts nothing of the
 * product and is run only by `readers-read.mjs` through `readers-read.config.mjs`.
 *
 * THE TOWNS: the twelve of `exports-read.measure.jsx` (two of each size), born as the app births a town.
 * THE FACES, each the whole settlement's page as the product mounts it, every tab of the strip pressed in turn, every
 * collapsed toggle opened once, each block's text a line and every `title` a line:
 *   - OWNER: `OutputContainer` for its maker, a premium account, an unsaved settlement (the page after a forge). The
 *     baseline: a face's own words are the lines it prints that this face does not.
 *   - FREE: the same page for its maker on a free account.
 *   - VISITOR: the same page with no account signed in.
 *   - PLAYERS: `OutputContainer` as the owner's preview of the players' page (`readOnly`, `playerView`, a saved id).
 *   - SHARED: `PublicDossierView` with its header, as a visitor with no account meets a shared page: the record is the
 *     gallery's projection (`toPublicSafe`, the players' allowlist; the server's twin is pinned to it), the players'
 *     view (`shareDm` false).
 * WHAT IT WRITES: one JSON line per town and face to `$EX_OUT/faces.jsonl`: { key, face, lines: [[where, text], ...] }.
 * Environment: EX_ROOT, EX_OUT, EX_LIMIT (towns), EX_FACES (a comma list, default all).
 */
import { beforeAll, describe, it } from 'vitest';
import { act, cleanup, fireEvent, render } from '@testing-library/react';
import React from 'react';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.env.EX_ROOT;
const OUT = process.env.EX_OUT;
const LIMIT = Number(process.env.EX_LIMIT || 0);
const FACES = (process.env.EX_FACES || 'owner,free,visitor,players,shared').split(',');

// The browser's parts jsdom lacks, as inert stand-ins.
window.matchMedia = window.matchMedia || ((q) => ({ matches: false, media: q, onchange: null, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {}, dispatchEvent() { return false; } }));
globalThis.ResizeObserver = globalThis.ResizeObserver || class { observe() {} unobserve() {} disconnect() {} };
globalThis.IntersectionObserver = globalThis.IntersectionObserver || class { observe() {} unobserve() {} disconnect() {} takeRecords() { return []; } };
window.scrollTo = () => {};
Element.prototype.scrollIntoView = Element.prototype.scrollIntoView || (() => {});

const INLINE = new Set(['SPAN', 'STRONG', 'EM', 'B', 'I', 'A', 'CODE', 'SMALL', 'ABBR', 'SUP', 'SUB', 'MARK', 'LABEL',
  'TIME', 'Q', 'CITE', 'U', 'S', 'BDI', 'WBR', 'KBD', 'VAR', 'DFN', 'INS', 'DEL']);
const hidden = (el) => el.hidden || el.style?.display === 'none' || el.style?.visibility === 'hidden'
  || /(^|\s)(sr-only|visually-hidden)(\s|$)/.test(el.getAttribute('class') || '');
/** PLAIN MEASURE 2's sense of a line (`town-words.measure.jsx`). */
function linesOf(root) {
  const out = []; let cur = '';
  const flush = () => { const t = cur.replace(/([\p{L}\p{N}])⁣+(?=[\p{L}\p{N}])/gu, '$1 ').replace(/⁣/g, '').replace(/\s+/g, ' ').trim(); if (t) out.push(t); cur = ''; };
  const walk = (n) => {
    if (n.nodeType === 3) { cur += n.nodeValue; return; }
    if (n.nodeType !== 1) return;
    const tag = n.tagName.toUpperCase();
    if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'SVG' || tag === 'TEMPLATE') return;
    if (hidden(n)) return;
    if (tag === 'BR') { flush(); return; }
    const inline = INLINE.has(tag);
    if (inline) cur += '⁣'; else flush();
    for (const c of n.childNodes) walk(c);
    if (inline) cur += '⁣'; else flush();
  };
  walk(root); flush();
  return out;
}
const settle = async (ms = 40) => { await act(async () => { await new Promise((r) => setTimeout(r, ms)); }); };

let mods;
beforeAll(async () => {
  const imp = (p) => import(path.join(ROOT, p));
  const [pipe, dens, corpus, voicesMod, store, oc, pdv, pub] = await Promise.all([
    imp('src/generators/generateSettlementPipeline.js'),
    imp('src/domain/density/densityCreateBoundary.js'),
    imp('tests/helpers/goldenMasterCorpus.js'),
    imp('src/components/primitives/CardVoice.jsx'),
    imp('src/store/index.js'),
    imp('src/components/OutputContainer.jsx'),
    imp('src/components/PublicDossierView.jsx'),
    imp('src/domain/display/publicSafe.js'),
  ]);
  await dens.loadGenerationLawPayloads();
  await voicesMod.loadVoices();
  const bridge = await imp('src/store/campaignRuntimeBridge.js');
  mods = { pipe, dens, corpus, store, OC: oc.default, PDV: pdv.default, pub, bridge };
}, 600_000);

function twelve(corpus) {
  const rows = corpus.goldenCorpus();
  const cultures = [...new Set(rows.map((r) => r.culture))];
  const out = [];
  for (const size of ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis']) {
    for (const [terrain, ci] of [['riverside', 0], ['desert', 3]]) {
      const r = rows.find((c) => c.settType === size && c.terrainOverride === terrain && c.culture === cultures[ci]);
      if (r) out.push(r);
    }
  }
  return out;
}

/** Mount a face, press every tab of its strips in turn, and read each. */
async function readFace(el, add) {
  let view;
  try {
    view = render(el);
    await settle(80);
    const pressed = new Set();
    const read = (where) => {
      for (const l of linesOf(view.container)) add(where, l);
      for (const e of view.container.querySelectorAll('[title]')) { const t = e.getAttribute('title').trim(); if (t) add(`${where}#title`, t); }
      for (const e of view.container.querySelectorAll('input[placeholder],textarea[placeholder]')) { const t = e.getAttribute('placeholder').trim(); if (t) add(`${where}#placeholder`, t); }
    };
    const openToggles = async () => {
      for (let round = 0; round < 2; round++) {
        const shut = [...view.container.querySelectorAll('[aria-expanded="false"]')].filter((b) => !b.closest('[role="tablist"]'));
        if (!shut.length) break;
        for (const b of shut) { try { fireEvent.click(b); } catch { /* read as it stands */ } }
        await settle();
      }
    };
    await openToggles();
    read('opening');
    // Each group of the group strip (the first tab list), then each tab of the tab strip (the last), waiting for a
    // lazy tab's chunk to load: the panel is read when its text stops growing.
    const lists = () => [...view.container.querySelectorAll('[role="tablist"]')];
    const labelOf = (t) => (t.textContent || t.getAttribute('aria-label') || '').trim();
    const steady = async () => { let last = -1; let same = 0; for (let i = 0; i < 40 && same < 3; i++) { await settle(80); const n = view.container.textContent.length; same = n === last ? same + 1 : 0; last = n; } };
    const groupLabels = lists().length > 1 ? [...lists()[0].querySelectorAll('[role="tab"]')].map(labelOf) : [''];
    for (const g of groupLabels) {
      if (g) { const gt = [...lists()[0].querySelectorAll('[role="tab"]')].find((t) => labelOf(t) === g); if (!gt) continue; fireEvent.click(gt); await steady(); }
      const strip = () => lists()[lists().length - 1];
      const subs = strip() ? [...strip().querySelectorAll('[role="tab"]')].map(labelOf) : [];
      for (const sub of subs) {
        if (pressed.has(`${g}/${sub}`)) continue;
        pressed.add(`${g}/${sub}`);
        const st = [...strip().querySelectorAll('[role="tab"]')].find((t) => labelOf(t) === sub);
        if (!st) continue;
        try { fireEvent.click(st); } catch { /* read as it stands */ }
        await steady();
        await openToggles();
        await steady();
        read(`tab:${g ? `${g}/` : ''}${sub}`);
      }
    }
  } catch (e) {
    add('face', `!ERROR ${String(e?.message || e).split('\n')[0].slice(0, 200)}`);
  } finally {
    try { view?.unmount(); } catch { /* gone */ }
    cleanup();
  }
}

describe('the reader\'s faces', () => {
  it('reads every face of every town', async () => {
    const { corpus, dens, pipe, store, OC, PDV, pub } = mods;
    const rows = twelve(corpus);
    const take = LIMIT ? rows.slice(0, LIMIT) : rows;
    fs.mkdirSync(OUT, { recursive: true });
    const file = path.join(OUT, 'faces.jsonl');
    fs.writeFileSync(file, '');
    const base = store.useStore.getState();
    const AUTH = {
      owner: { ...base.auth, tier: 'premium', role: 'user', user: { id: 'measure-owner' } },
      free: { ...base.auth, tier: 'free', role: 'user', user: { id: 'measure-free' } },
      visitor: { ...base.auth, tier: 'free', role: null, user: null },
      players: { ...base.auth, tier: 'premium', role: 'user', user: { id: 'measure-owner' } },
      shared: { ...base.auth, tier: 'free', role: null, user: null },
    };
    // A warm-up: the first town's owner page is mounted once and not written, so every lazy tab's chunk is loaded
    // before any face is read.
    {
      const { _seed, ...config } = take[0];
      const s0 = pipe.generateSettlementPipeline(dens.birthConfig(config), null, { seed: _seed, customContent: {} });
      store.useStore.setState({ ...base, settlement: s0, auth: AUTH.owner });
      await readFace(<OC settlement={s0} />, () => {});
    }
    for (const cfg of take) {
      const key = corpus.keyOf(cfg);
      const { _seed, ...config } = cfg;
      const s = pipe.generateSettlementPipeline(dens.birthConfig(config), null, { seed: _seed, customContent: {} });
      for (const face of FACES) {
        const seen = new Set(); const lines = [];
        const add = (where, text) => { const k = `${where}\u0001${text}`; if (!seen.has(k)) { seen.add(k); lines.push([where, text]); } };
        store.useStore.setState({ ...base, settlement: s, auth: AUTH[face] });
        let el;
        if (face === 'players') { await mods.bridge.preloadCampaignRuntimeForStore(store.useStore); el = <OC settlement={s} readOnly playerView saveId="measure-save" />; }
        else if (face === 'shared') el = <PDV dossier={{ settlement: pub.toPublicSafe(s), tier: s.tier, name: s.name, publishedAt: '2026-12-14T00:00:00Z' }} onForge={() => {}} />;
        else el = <OC settlement={s} />;
        const t0 = Date.now();
        await readFace(el, add);
        fs.appendFileSync(file, JSON.stringify({ key, face, ms: Date.now() - t0, lines }) + '\n');
      }
    }
  });
});
