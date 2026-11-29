/**
 * READER VOICES 2 scratch: the page harness (plain node under a jsdom global; bundled by build.mjs against ONE exported tree).
 * Per plan row: born as the page battery births it (birthConfig(row.config), { seed, customContent: {} }), stamped with its
 * public prose, then the tree's real OutputContainer walked (every group, every sub-tab, every disclosure) as
 *   OWNER          { settlement: town }
 *   PLAYER SHARE   projectShareVeil(toPublicSafe(town, { full: false })), readOnly + playerView (as PublicDossierView mounts it)
 *   DM SHARE       projectShareVeil(toPublicSafe(town, { full: true })), readOnly
 *   PLAYER VIEW    the owner's own record with playerView on (the in-app player view)
 * Each view: its lines with every card-voice element removed, and every card-voice element with its words, signature, DM
 * note and the text of the card it sits in. Beside them the tree's own plan (compact) and the PDF's printed map.
 */
import { cleanup, fireEvent, render, waitFor } from '@testing-library/react';
import { createElement } from 'react';
import { createHash } from 'node:crypto';
import { appendFileSync } from 'node:fs';
import OutputContainer from '@@TREE@@/src/components/OutputContainer.jsx';
import { loadVoices } from '@@TREE@@/src/components/primitives/CardVoice.jsx';
import { generateSettlementPipeline } from '@@TREE@@/src/generators/generateSettlementPipeline.js';
import { withPublicProse } from '@@TREE@@/src/domain/display/publicProse.js';
import { composePublicProse } from '@@TREE@@/src/components/new/publicProseCompose.js';
import { birthConfig, loadGenerationLawPayloads } from '@@TREE@@/src/domain/density/densityCreateBoundary.js';
import { toPublicSafe } from '@@TREE@@/src/domain/display/publicSafe.js';
import { projectShareVeil, VEIL_OVERRIDE_KEY } from '@@TREE@@/src/domain/display/galleryVeil.js';
import { storeFor, linesOf } from '@@TREE@@/tests/components/pageCensusWalk.shared.mjs';
import { cardHouseOf } from '@@TREE@@/src/domain/people/cardPowers.js';
import { applyFactionRenameToSettlement } from '@@TREE@@/src/domain/factionRename.js';
import { mocks } from 'mock:state';
import { compactPlan } from './plans.lib.jsx';

const fn = () => { const f = (..._a) => undefined; return f; };
const expect = (v) => ({
  toBeGreaterThan: (n) => { if (!(v > n)) throw new Error(`expected ${v} > ${n}`); },
  toBeTruthy: () => { if (!v) throw new Error('expected truthy'); },
});
const sha = (v) => createHash('sha256').update(typeof v === 'string' ? v : JSON.stringify(v)).digest('hex');
const norm = (t) => String(t || '').replace(/\s+/g, ' ').trim();
const VOICE = '[data-testid="card-voice"]';

function sansVoices(el) {
  const c = el.cloneNode(true);
  for (const v of [...c.querySelectorAll(VOICE)]) v.remove();
  return c;
}
function voicesIn(panel) {
  return [...panel.querySelectorAll(VOICE)].map((el) => {
    const q = norm(el.querySelector('span')?.textContent);
    const by = norm(el.querySelector('[data-testid="card-voice-by"]')?.textContent);
    const dm = norm(el.querySelector('[data-testid="card-voice-dm"]')?.textContent);
    let a = el.parentElement; let ctx = ''; let depth = 0;
    for (; a && depth < 10 && a !== panel; depth++, a = a.parentElement) { const t = norm(sansVoices(a).textContent); if (t.length >= 12) { ctx = t.slice(0, 300); break; } }
    // how many voice elements the card's own box holds (one slot a card)
    const inBox = a && a !== panel ? a.querySelectorAll(VOICE).length : 1;
    return { kind: el.getAttribute('data-voice-kind'), line: el.getAttribute('data-voice-line'), q, by, dm, ctx, depth, inBox, all: norm(el.textContent) };
  });
}

async function walk(container) {
  const groupTabs = () => [...container.querySelectorAll('[aria-label="Dossier sections"] [role="tab"]')];
  const subTabs = () => [...container.querySelectorAll('[aria-label="Dossier tabs"] [role="tab"]')];
  await waitFor(() => expect(groupTabs().length).toBeGreaterThan(0));
  const views = {}; const voices = [];
  for (let g = 0; g < groupTabs().length; g++) {
    const groupName = (groupTabs()[g].textContent || '').trim();
    fireEvent.click(groupTabs()[g]);
    await waitFor(() => expect(subTabs().length).toBeGreaterThan(0));
    for (let i = 0; i < subTabs().length; i++) {
      const tab = subTabs()[i]; const tabName = (tab.textContent || '').trim(); const id = (tab.id || '').replace(/^sf-tab-/, '');
      fireEvent.click(tab);
      try {
        await waitFor(() => { const p = container.querySelector(`#sf-panel-${id}`); expect(p).toBeTruthy(); expect((p?.textContent || '').length).toBeGreaterThan(15); }, { timeout: 10000 });
      } catch { /* an empty panel is read as it is */ }
      const panel = container.querySelector(`#sf-panel-${id}`);
      const name = `${groupName}/${tabName}`;
      if (!panel) { views[name] = ['[NO PANEL]']; continue; }
      const seen = new Set(); const acc = []; const vseen = new Map();
      const snap = () => {
        for (const l of linesOf(sansVoices(panel))) if (!seen.has(l)) { seen.add(l); acc.push(l); }
        const cnt = new Map();
        for (const v of voicesIn(panel)) {
          const key = `${v.kind}|${v.line}|${v.q}|${v.by}|${v.dm}`;
          cnt.set(key, (cnt.get(key) || 0) + 1);
          if (!vseen.has(key)) vseen.set(key, { ...v, view: name, tabId: id, max: 1 });
        }
        for (const [key, c] of cnt) { const v = vseen.get(key); if (c > v.max) v.max = c; }
      };
      const disclosures = () => [...panel.querySelectorAll('[aria-expanded]')].filter((e) => !e.hasAttribute('aria-haspopup'));
      for (let pass = 0; pass < 4; pass++) {
        const closed = disclosures().filter((e) => e.getAttribute('aria-expanded') === 'false');
        if (!closed.length) break;
        for (const e of closed) fireEvent.click(e);
      }
      snap();
      const n = disclosures().length;
      for (let k = 0; k < n; k++) {
        const e = disclosures()[k];
        if (!e || e.getAttribute('aria-expanded') !== 'false') continue;
        fireEvent.click(e);
        if (e.getAttribute('aria-expanded') === 'true') snap();
      }
      views[name] = acc;
      voices.push(...vseen.values());
    }
  }
  // anything voice-like OUTSIDE the tab panels (a header, a search row)
  const stray = [...container.querySelectorAll(VOICE)].filter((el) => !el.closest('[id^="sf-panel-"]')).map((el) => norm(el.textContent));
  return { views, voices, stray };
}

async function page(props, storeTown) {
  mocks.store = storeFor(storeTown, fn);
  const r = render(createElement(OutputContainer, props));
  try { return await walk(r.container); } finally { cleanup(); }
}

export async function run(plan, out, { modes = 'owner,pshare,dshare,pview', mutate = null } = {}) {
  await loadGenerationLawPayloads();
  const mod = await loadVoices();
  const want = new Set(modes.split(','));
  let n = 0;
  for (const row of plan) {
    const t0 = Date.now();
    let line;
    try {
      let town = generateSettlementPipeline(birthConfig(row.config), null, { seed: row.seed, customContent: {} });
      const recordHash = sha(town);
      town = withPublicProse(town, composePublicProse(town));
      if (mutate) town = mutate(town, row);
      let mutation = null;
      // READER's PLANTS (env RV2_MUT): the ruling power renamed by the product's own writer; or the first quoted house ruined
      if (process.env.RV2_MUT === 'rename') {
        const seat = mod.voicePlanOf(town, { audience: 'owner' }).cards.context.seatName;
        town = structuredClone(town);
        const r = applyFactionRenameToSettlement(town, seat, 'The Copper Table');
        mutation = { kind: 'rename', from: seat, to: 'The Copper Table', changed: r.changed, touched: r.touched };
      }
      if (process.env.RV2_MUT === 'ruin' || process.env.RV2_MUT === 'ruin-status') {
        const p0 = mod.voicePlanOf(town, { audience: 'owner' });
        const first = p0.cards.find((c) => c.kind === 'institution' && p0.quotes.has(`institution:${c.id}`));
        town = structuredClone(town);
        if (first) town.institutions = town.institutions.map((i) => (i.name === first.house ? (process.env.RV2_MUT === 'ruin' ? { ...i, _worldPulseInactive: true, status: 'ruined' } : { ...i, status: 'removed' }) : i));
        mutation = { kind: process.env.RV2_MUT, house: first ? first.house : null, was: first ? p0.quotes.get(`institution:${first.id}`).text : null, keeper: first ? p0.quotes.get(`institution:${first.id}`).speaker.name : null };
      }
      const stampHash = sha(town);
      const res = { seed: row.seed, size: row.size, recordHash, stampHash, name: town.name, tier: town.tier, mutation };
      if (want.has('owner')) res.owner = await page({ settlement: town }, town);
      const p = mod.voicePlanOf(town, { audience: 'owner' });
      res.plan = compactPlan(p);
      res.printed = mod.printedQuotesOf(town);
      // what a reader of the quotes needs beside each: the card, the speaker's house and powers, the seat
      const ctx = p.cards.context || {};
      const npcs = new Map((town.npcs || []).map((x) => [String(x.id), x]));
      res.read = [...p.quotes.entries()].map(([k, q]) => {
        const c = p.cards.find((y) => `${y.kind}:${y.id}` === k); const who = npcs.get(q.speaker.id) || {};
        return { k, label: c?.label, state: c?.state, pools: c?.pools, weight: c?.weight, cardHouse: c?.house, cardPower: c?.power,
          tierOfSpeaker: c ? c.tiers.findIndex((people) => people.some((x) => String(x.id) === q.speaker.id)) : -1,
          house: cardHouseOf(who) || null, memberships: (who.memberships || []).map((m) => (typeof m === 'string' ? m : m?.faction || m?.name || JSON.stringify(m))),
          ofSeat: !!ctx.seatMembers?.has?.(q.speaker.id), occupier: !!ctx.occupierPeople?.has?.(q.speaker.id), status: who.status || null, ousted: !!who.ousted };
      });
      res.seat = ctx.seatName || null;
      res.crises = (Array.isArray(town.stress) ? town.stress : [town.stress]).filter(Boolean).map((s) => ({ type: s.type, label: s.label }));
      res.planNotOwner = ['reader', 'player', 'public', undefined, ''].map((a) => mod.voicePlanOf(town, { audience: a }).quotes.size);
      if (want.has('pshare')) {
        const pub = projectShareVeil(toPublicSafe(town, { full: false, memberOverrides: null }), null);
        res.pubHash = sha(pub);
        res.pubJsonHasSeed = Object.prototype.hasOwnProperty.call(pub, '_seed');
        res.pshare = await page({ settlement: pub, readOnly: true, playerView: true }, pub);
        res.pubPlanOwnerSize = mod.voicePlanOf(pub, { audience: 'owner' }).quotes.size; // what the share WOULD draw if asked as an owner (never asked)
      }
      if (want.has('dshare')) {
        const pubDm = projectShareVeil(toPublicSafe(town, { full: true, memberOverrides: null }), null);
        res.pubDmHash = sha(pubDm);
        res.dshare = await page({ settlement: pubDm, readOnly: true }, pubDm);
      }
      // THE MARKED SHARES (a share published since the veil: the default veil applied; my first renders were unmarked ones)
      if (want.has('vshare')) {
        const marked = { [VEIL_OVERRIDE_KEY]: { deltas: [] } };
        const pubV = projectShareVeil(toPublicSafe(town, { full: false, memberOverrides: marked }), marked);
        res.pubVHash = sha(pubV);
        res.vshare = await page({ settlement: pubV, readOnly: true, playerView: true }, pubV);
      }
      if (want.has('vdshare')) {
        const marked = { [VEIL_OVERRIDE_KEY]: { deltas: [] } };
        const pubVD = projectShareVeil(toPublicSafe(town, { full: true, memberOverrides: marked }), marked);
        res.pubVDHash = sha(pubVD);
        res.vdshare = await page({ settlement: pubVD, readOnly: true }, pubVD);
      }
      if (want.has('pview')) res.pview = await page({ settlement: town, playerView: true }, town);
      res.after = sha(town);
      res.ms = Date.now() - t0;
      line = res;
    } catch (e) {
      try { cleanup(); } catch { /* */ }
      line = { seed: row.seed, size: row.size, error: String(e?.stack || e).slice(0, 3000) };
    }
    appendFileSync(out, `${JSON.stringify(line)}\n`);
    n += 1;
    if (n % 5 === 0) console.log(`${new Date().toISOString()} ${n}/${plan.length} last ${row.seed} ${line.ms ?? 'ERR'}ms`);
  }
}
