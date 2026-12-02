/** @vitest-environment jsdom */
/**
 * 6n's MEASURE (LL-15, the chair): THE PUBLIC CHRONICLE through the real roads, before and after.
 *
 * NOT a suite test. To run it on a tree, copy it into that tree as `tests/zz-measure-6n.test.jsx`:
 *   M6N_OUT=<out.json> M6N_RD=60 M6N_R2=60 npx vitest run tests/zz-measure-6n.test.jsx
 * Births: `rd-<3+37k>`, `r2-<11+53k>` and r2-8279 (as measure-6h).
 *
 * THE EVENTS ARE THE PRODUCT's: `domain/events/applyEvent.js` damages EVERY house the default veil
 * hides whole (DAMAGE_INSTITUTION, target from `targetRosters.js :: institutionTargets`, at
 * 2026-01-01), then a riot (STARTED_RIOT, at 2026-02-01). THE SERVER IS REAL (the tree's whole
 * migration chain under PGlite; the log in `campaign_state.eventLog`, as the product stores it):
 * each birth stored as a PUBLIC LIVE row marked with the resting veil, a PUBLIC SNAPSHOT row frozen
 * at 2026-01-15 (between the two events), a PUBLIC row UNMARKED (exported before the veil), and the
 * one member of a public map_with_campaign share. THE CLIENT IS REAL: `fetchPublicDossier` for the
 * gallery rows; `fetchGalleryMap` then `CampaignWorldView` RENDERED, the member opened, and the
 * `dossier` it hands `PublicDossierView` recorded (its `chronicle` is what the member page prints).
 */
import { describe, it, expect, vi } from 'vitest';
import { render, fireEvent, cleanup } from '@testing-library/react';
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';

const H = vi.hoisted(() => ({ db: null, captured: null }));
vi.mock('../src/lib/supabase.js', () => ({
  isConfigured: true,
  supabase: {
    from: () => { throw new Error('the measure answers rpc only'); },
    rpc: async (fn, args) => {
      const db = H.db;
      try {
        if (fn === 'get_gallery_dossier') return { data: (await db.query('select * from public.get_gallery_dossier($1)', [args.dossier_slug])).rows, error: null };
        if (fn === 'get_unlisted_dossier' || fn === 'get_gallery_map') return { data: (await db.query(`select public.${fn}($1) as r`, [args.p_slug])).rows[0]?.r ?? null, error: null };
        return { data: null, error: null };
      } catch (e) { return { data: null, error: { message: e.message } }; }
    },
  },
}));
vi.mock('../src/components/PublicDossierView.jsx', () => ({ default: (props) => { H.captured = props.dossier; return null; } }));

const { chainDb } = await import('./security/migrationChainPglite.js');
const G = await import('../src/lib/gallery.js');
const V = await import('../src/domain/display/galleryVeil.js');
const { applyEvent } = await import('../src/domain/events/applyEvent.js');
const { institutionTargets } = await import('../src/domain/events/targetRosters.js');
const { generateSettlementPipeline } = await import('../src/generators/generateSettlementPipeline.js');
const { default: CampaignWorldView } = await import('../src/components/gallery/CampaignWorldView.jsx');

const RD = Number(process.env.M6N_RD ?? 60);
const R2 = Number(process.env.M6N_R2 ?? 60);
const OUT = process.env.M6N_OUT || 'measure-6n.json';
const sweepSrc = readFileSync('scripts/deep-profile-generations.mjs', 'utf8');
const configForIndex = new Function(`${sweepSrc.slice(sweepSrc.indexOf('const TIERS'), sweepSrc.indexOf('// ── numeric accumulator'))}; return configForIndex;`)();
const json = (v) => JSON.parse(JSON.stringify(v));
const sha = (v) => createHash('sha256').update(JSON.stringify(v ?? null)).digest('hex').slice(0, 16);
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const words = (n) => new RegExp(`(?:^|[^A-Za-z0-9])${esc(n)}(?:$|[^A-Za-z0-9])`, 'i');
const FREEZE = '2026-01-15T00:00:00.000Z';

const plan = [];
for (let k = 0; k < RD; k += 1) plan.push([3 + 37 * k, `rd-${3 + 37 * k}`]);
for (let k = 0; k < R2; k += 1) plan.push([11 + 53 * k, `r2-${11 + 53 * k}`]);
if (!plan.some(([, s]) => s === 'r2-8279')) plan.push([8279, 'r2-8279']);

describe('6n measure', () => {
  it('measures the chronicle on each road', async () => {
    const { db } = await chainDb();
    H.db = db;
    const R = { births: plan.length, perTown: [], totals: {} };
    let users = 0;
    const owner = async () => {
      users += 1;
      const id = `00000000-0000-0000-0000-${String(users).padStart(12, '0')}`;
      await db.query('insert into auth.users(id) values ($1)', [id]);
      await db.query('insert into public.profiles(id) values ($1) on conflict do nothing', [id]);
      return id;
    };
    let n = 0;
    for (const [i, seed] of plan) {
      n += 1;
      const born = json(generateSettlementPipeline({ ...configForIndex(i) }, null, { seed, customContent: {} }));
      const pub = V.galleryPayloadFor(born, {});
      const goneIds = new Set(V.defaultVeilFor(pub).filter(d => d.address.startsWith('card:institution:')).map(d => d.address.slice('card:institution:'.length)));
      const hidden = (pub.institutions || []).filter(h => goneIds.has(String(V.CARD_KINDS.institution.idOf(h))));
      let live = json(born); const eventLog = []; let vetoed = 0;
      const apply = (event, at) => {
        const r = applyEvent({ settlement: live, systemState: null, event, now: at });
        if (r.veto) { vetoed += 1; return; }
        live = json(r.nextSettlement); eventLog.push(json(r.logEntry));
      };
      for (const [j, h] of hidden.entries()) {
        const t = institutionTargets(born).find(o => o.name === h.name) || { id: h.name };
        apply({ id: `ev-d${j}`, type: 'DAMAGE_INSTITUTION', targetId: t.id, payload: {}, cause: 'world_event' }, '2026-01-01T00:00:00.000Z');
      }
      const frozenAt = json(live);
      apply({ id: 'ev-riot', type: 'STARTED_RIOT', targetId: '', payload: {}, cause: 'world_event' }, '2026-02-01T00:00:00.000Z');
      const cs = JSON.stringify({ phase: 'canon', eventLog });
      let uid = null;
      const ins = async (isPublic, slug, overrides) => (uid = await owner(), (await db.query(
        `insert into public.settlements(user_id, name, tier, data, campaign_state, is_public, public_slug, gallery_member_overrides)
         values ($1,$2,$3,$4::jsonb,$5::jsonb,$6,$7,$8::jsonb) returning id`,
        [uid, live.name || seed, live.tier || 'town', JSON.stringify(live), cs, isPublic, isPublic ? slug : null, overrides == null ? '{}' : JSON.stringify(overrides)])).rows[0].id);
      await ins(true, `rest-${n}`, V.writeShareVeil({}, []));
      await ins(true, `snap-${n}`, V.writeShareVeil({}, [], { mode: 'snapshot', at: FREEZE, snapshot: V.galleryPayloadFor(frozenAt, {}) }));
      await ins(true, `legacy-${n}`, null);
      const memberId = await ins(false, `member-${n}`, null);
      await db.query(`insert into public.saved_maps(user_id, name, map_data, share_kind, is_public, public_slug, gallery_share_campaign)
         values ($1,$2,$3::jsonb,'map_with_campaign',true,$4,true)`,
        [uid, `Realm ${n}`, JSON.stringify({ campaign: { settlementIds: [memberId], mapState: {} } }), `map-${n}`]);

      const rest = await G.fetchPublicDossier(`rest-${n}`);
      const snap = await G.fetchPublicDossier(`snap-${n}`);
      const legacy = await G.fetchPublicDossier(`legacy-${n}`);
      const detail = await G.fetchGalleryMap(`map-${n}`);
      H.captured = null;
      const view = render(<CampaignWorldView detail={detail} />);
      fireEvent.click(view.getByRole('button', { name: /^Open the dossier for / }));
      await vi.waitFor(() => { if (!H.captured) throw new Error('the member page has not opened'); });
      const member = H.captured;
      cleanup();
      const lines = (d) => (d?.chronicle || []).map(e => e.narrativeSummary || '');
      const naming = (d) => lines(d).filter(l => hidden.some(h => h.name && words(h.name).test(l))).length;
      const onPage = (d) => hidden.filter(h => JSON.stringify(d?.settlement?.institutions || []).includes(JSON.stringify(h.name))).length;
      const afterFreeze = (d) => (d?.chronicle || []).filter(e => typeof e.appliedAt === 'string' && e.appliedAt > FREEZE).length;
      R.perTown.push({
        seed, hidden: hidden.length, events: eventLog.length, vetoed,
        // LL-18 (REBUILD 7): lines with neither appliedAt nor timestamp, which a frozen page now drops
        undatedInLog: eventLog.filter(e => typeof e.appliedAt !== 'string' && typeof e.timestamp !== 'string').length,
        rest: { lines: lines(rest).length, naming: naming(rest), housesOnPage: onPage(rest) },
        member: { lines: lines(member).length, naming: naming(member), housesOnPage: onPage(member) },
        legacy: { lines: lines(legacy).length, naming: naming(legacy), sha: sha(legacy?.chronicle) },
        snap: { lines: lines(snap).length, naming: naming(snap), afterFreeze: afterFreeze(snap), snapshotAt: snap?.snapshotAt ?? null },
        sha: { rest: sha(rest?.chronicle), member: sha(member?.chronicle), snap: sha(snap?.chronicle), legacy: sha(legacy?.chronicle) },
      });
    }
    const sum = (road, key) => R.perTown.reduce((a, t) => a + (t[road][key] || 0), 0);
    for (const road of ['rest', 'member', 'legacy', 'snap']) {
      R.totals[road] = { lines: sum(road, 'lines'), naming: sum(road, 'naming'), townsNaming: R.perTown.filter(t => t[road].naming > 0).length, afterFreeze: sum(road, 'afterFreeze'), housesOnPage: sum(road, 'housesOnPage') };
    }
    R.totals.townsHidingAHouse = R.perTown.filter(t => t.hidden > 0).length;
    R.totals.housesDamaged = R.perTown.reduce((a, t) => a + t.events - 1, 0);
    R.totals.vetoed = R.perTown.reduce((a, t) => a + t.vetoed, 0);
    R.totals.undatedInLog = R.perTown.reduce((a, t) => a + t.undatedInLog, 0);
    writeFileSync(OUT, JSON.stringify(R, null, 1));
    console.log(JSON.stringify({ births: R.births, totals: R.totals }, null, 1));
    expect(R.perTown.length).toBe(plan.length);
  }, 3_600_000);
});
