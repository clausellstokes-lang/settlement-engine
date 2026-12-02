/** @vitest-environment jsdom */
/**
 * READER 128 DELTA (2026-12-02): rdb.measure.jsx, the BIRTHS ONLY form of rd.measure.jsx (below its header, verbatim): the
 * same mocks, the same module graph and the same birth (`birth.shared.mjs :: bornAsSameness`), no page rendered. A town a
 * line: the born and stamped hashes (rd.measure's `born` and `town`, the same formula) and each card's "How they deal" line
 * and title, so the births of two commits can be compared town by town and a birth's titled rows counted.
 * Run by rdb-run.sh only (RD_OUT, RD_SHARD, RD_PLAN).
 *
 * (rd.measure.jsx's header:) READER 128 (2026-12-01): the reader's own corpus measure. A READER: it changes nothing in the tree it runs in.
 * Built on PAGE-TRUTH 2's pt.measure.jsx (its mocks, its birth, its walk) with three changes, so a moved LEAF can be named:
 *   1. every printed line is KEPT (per view, in order, with multiplicity; accordion-only lines appended once), with the
 *      chrome outside the panels, for the owner's page, the session screen and the players' page;
 *   2. the stamped town and the players' record are stored whole, per town, gzipped (`t/<corpus>-<seed>.json.gz`);
 *   3. the builder's own hashes are ALSO computed (born, town, and pageOf over walkCensus's de-duplicated lines), so this
 *      run can be checked against the builder's stored runs town by town.
 * Run by rd-run.sh only (RD_OUT, RD_SHARD, RD_PLAN).
 */
import { afterEach, test, vi } from 'vitest';
import { cleanup, render, fireEvent, waitFor } from '@testing-library/react';
import { appendFileSync, existsSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { createHash } from 'node:crypto';
import { storeFor } from '../../../../../../tests/components/pageCensusWalk.shared.mjs';
import { linesWithHeading } from './walk.shared.mjs';

const mocks = vi.hoisted(() => ({ store: {}, unlisted: null }));
vi.mock('../../../../../../src/store/index.js', () => {
  const useStore = (selector) => selector(mocks.store);
  useStore.subscribe = () => () => {}; useStore.getState = () => mocks.store;
  return { useStore };
});
vi.mock('../../../../../../src/lib/supabase.js', () => {
  const builder = () => {
    const b = {};
    for (const m of ['select', 'eq', 'in', 'order', 'range', 'limit', 'maybeSingle', 'single', 'update']) b[m] = () => b;
    b.then = (resolve) => resolve({ data: [], error: null, count: 0 });
    return b;
  };
  return {
    supabase: {
      from: () => builder(),
      rpc: (name) => Promise.resolve(
        name === 'get_gallery_dossier' ? { data: [], error: null }
          : name === 'get_unlisted_dossier' ? { data: mocks.unlisted, error: null }
            : { data: null, error: null }),
      auth: { getSession: () => Promise.resolve({ data: { session: null } }), onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }) },
    },
    isConfigured: true,
  };
});
vi.mock('../../../../../../src/generators/aiLayer', () => ({ runTemplateNarrative: vi.fn() }));
vi.mock('../../../../../../src/lib/analytics.js', () => ({ track: vi.fn(), Funnel: { track: vi.fn() }, EVENTS: new Proxy({}, { get: (_t, k) => String(k) }) }));

import OutputContainer from '../../../../../../src/components/OutputContainer.jsx';
import SessionMode from '../../../../../../src/components/session/SessionMode.jsx';
import PartyLinkView from '../../../../../../src/components/PartyLinkView.jsx';
import { fetchPublicDossier } from '../../../../../../src/lib/gallery.js';
import { deriveCausalState } from '../../../../../../src/domain/causalState.js';
import { deriveSystemState } from '../../../../../../src/domain/state/deriveSystemState.js';
import { bornAsSameness } from './birth.shared.mjs';

const OUT = String(process.env.RD_OUT); const SHARD = String(process.env.RD_SHARD);
const FILE = `${OUT}/rdb.${SHARD}.jsonl`;
const PLAN = JSON.parse(readFileSync(String(process.env.RD_PLAN), 'utf8'));
const sha = (v) => createHash('sha256').update(typeof v === 'string' ? v : JSON.stringify(v)).digest('hex').slice(0, 16);
const done = new Set(existsSync(FILE) ? readFileSync(FILE, 'utf8').split('\n').filter(Boolean).map((l) => { const j = JSON.parse(l); return `${j.corpus}:${j.seed}`; }) : []);
for (const row of PLAN) {
  test(`${row.corpus}:${row.seed}`, async () => {
    if (done.has(`${row.corpus}:${row.seed}`)) return;
    const t0 = Date.now();
    const { born, town } = await bornAsSameness(row);
    const cards = (Array.isArray(born.npcs) ? born.npcs : []).map((n) => ({ name: n?.name ?? null, title: n?.title ?? null, role: n?.role ?? null, line: typeof n?.presentation?.behaviour === 'string' ? n.presentation.behaviour : null }));
    appendFileSync(FILE, `${JSON.stringify({ corpus: row.corpus, seed: row.seed, size: row.size, born: sha(born), town: sha(town), cards, ms: Date.now() - t0 })}\n`);
  }, 900000);
}
