/** @vitest-environment jsdom */
/**
 * 6h's MEASURE (LL-14 as amended, the chair): what THE PARTY LINK's page and A SHARED CAMPAIGN MAP's
 * member page print of the default-hidden classes, through THE REAL FUNCTIONS OF EACH ROAD, beside
 * the gallery page at rest and a legacy (unmarked, pre-veil) gallery share.
 *
 * NOT a suite test (the name ends `.measure.jsx`, outside vitest's include). To run it on a tree,
 * copy it into that tree as `tests/zz-measure-6h.test.jsx` and, from the tree's root:
 *   M6H_OUT=<out.json> M6H_RD=50 M6H_R2=50 npx vitest run tests/zz-measure-6h.test.jsx
 * Births: the rebuild's plan (`scripts/deep-profile-generations.mjs :: configForIndex`, i = 3 + 37k,
 * seed `rd-<i>`) and the reader's (i = 11 + 53k, seed `r2-<i>`), and r2-8279 (the reader's town).
 *
 * THE SERVER IS REAL: the tree's whole migration chain under PGlite
 * (`tests/security/migrationChainPglite.js :: chainDb`); each birth is stored three times (an
 * UNLISTED row, a PUBLIC row marked with the resting veil `writeShareVeil({}, [])`, a PUBLIC row
 * UNMARKED as a share exported before the veil) and once as the one member of a public
 * map_with_campaign share. `supabase.rpc` is answered by the chain's own functions.
 * THE CLIENT IS REAL: the party link is `src/lib/gallery.js :: fetchPublicDossier` (its unlisted
 * fallback) and its `.settlement`; the campaign map is `fetchGalleryMap` and then
 * `CampaignWorldView` RENDERED, the member opened by its rail button, and the `dossier` it hands
 * `PublicDossierView` captured (the page component is stood in for by a recorder, so the record
 * is exactly what the member page is given to print).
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
        if (fn === 'get_gallery_dossier') {
          const r = await db.query('select * from public.get_gallery_dossier($1)', [args.dossier_slug]);
          return { data: r.rows, error: null };
        }
        if (fn === 'get_unlisted_dossier' || fn === 'get_gallery_map') {
          const r = await db.query(`select public.${fn}($1) as r`, [args.p_slug]);
          return { data: r.rows[0]?.r ?? null, error: null };
        }
        // view bumps, votes, reactions, more-by-creator: enrichments the page swallows
        return { data: null, error: null };
      } catch (e) { return { data: null, error: { message: e.message } }; }
    },
  },
}));
vi.mock('../src/components/PublicDossierView.jsx', () => ({
  default: (props) => { H.captured = props.dossier; return null; },
}));

const { chainDb } = await import('./security/migrationChainPglite.js');
const G = await import('../src/lib/gallery.js');
const V = await import('../src/domain/display/galleryVeil.js');
const P = await import('../src/domain/display/publicSafe.js');
const { generateSettlementPipeline } = await import('../src/generators/generateSettlementPipeline.js');
const { default: CampaignWorldView } = await import('../src/components/gallery/CampaignWorldView.jsx');

const RD = Number(process.env.M6H_RD ?? 50);
const R2 = Number(process.env.M6H_R2 ?? 50);
const OUT = process.env.M6H_OUT || 'measure-6h.json';
const sweepSrc = readFileSync('scripts/deep-profile-generations.mjs', 'utf8');
const configForIndex = new Function(`${sweepSrc.slice(sweepSrc.indexOf('const TIERS'), sweepSrc.indexOf('// ── numeric accumulator'))}; return configForIndex;`)();

const json = (v) => JSON.parse(JSON.stringify(v));
const canon = (v) => JSON.stringify(v, (k, x) => (x && typeof x === 'object' && !Array.isArray(x)) ? Object.fromEntries(Object.keys(x).sort().map(key => [key, x[key]])) : x);
const sha = (v) => createHash('sha256').update(canon(v)).digest('hex').slice(0, 16);
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const words = (n) => new RegExp(`(?:^|[^A-Za-z0-9])${esc(n)}(?:$|[^A-Za-z0-9])`, 'i');
function strings(v, o = []) { if (typeof v === 'string') o.push(v); else if (Array.isArray(v)) v.forEach(x => strings(x, o)); else if (v && typeof v === 'object') Object.values(v).forEach(x => strings(x, o)); return o; }

const plan = [];
for (let k = 0; k < RD; k += 1) plan.push([3 + 37 * k, `rd-${3 + 37 * k}`]);
for (let k = 0; k < R2; k += 1) plan.push([11 + 53 * k, `r2-${11 + 53 * k}`]);
if (!plan.some(([, s]) => s === 'r2-8279')) plan.push([8279, 'r2-8279']);

/**
 * What a page prints of the default-hidden classes, judged against the gallery page at rest:
 * HOUSES hidden whole at rest (their name, whole words, any case; their description, `description` or `desc`), and every
 * string of 12 characters or more that the unveiled public projection carries and the gallery page
 * at rest withholds (hooks, secrets, a criminal faction's depth, the criminal blocks, ...).
 */
function judge(page, ctx) {
  const all = strings(page);
  const text = all.join('\n');
  const set = new Set(all);
  return {
    housesNamed: ctx.houses.filter(h => h.name && words(h.name).test(text)).length,
    housesDescribed: ctx.houses.filter(h => h.description && text.includes(h.description)).length,
    withheldPrinted: ctx.withheld.filter(s => set.has(s)).length,
  };
}

describe('6h measure', () => {
  it('measures the party link and the campaign member page beside the gallery page', async () => {
    const { db } = await chainDb();
    H.db = db;
    const R = { births: plan.length, perTown: [], totals: {} };
    // one owner a row (the free plan's save limit), the campaign member owned by its map's owner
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
      let uid = null;
      const ins = async (isPublic, slug, overrides, unlisted) => (uid = await owner(), await db.query(
        `insert into public.settlements(user_id, name, tier, data, is_public, public_slug, gallery_member_overrides, visibility, unlisted_slug)
         values ($1,$2,$3,$4::jsonb,$5,$6,$7::jsonb,$8,$9) returning id`,
        [uid, born.name || seed, born.tier || 'town', JSON.stringify(born), isPublic, isPublic ? slug : null,
          overrides == null ? '{}' : JSON.stringify(overrides), unlisted ? 'unlisted' : 'public', unlisted ? slug : null])).rows[0].id;
      await ins(false, `party-${n}`, null, true);
      await ins(true, `rest-${n}`, V.writeShareVeil({}, []), false);
      await ins(true, `legacy-${n}`, null, false);
      const memberId = await ins(false, `member-${n}`, null, false);
      await db.query(
        `insert into public.saved_maps(user_id, name, map_data, share_kind, is_public, public_slug, gallery_share_campaign)
         values ($1,$2,$3::jsonb,'map_with_campaign',true,$4,true)`,
        [uid, `Realm ${n}`, JSON.stringify({ campaign: { settlementIds: [memberId], mapState: {} } }), `map-${n}`]);

      const party = (await G.fetchPublicDossier(`party-${n}`))?.settlement ?? null;
      const rest = (await G.fetchPublicDossier(`rest-${n}`))?.settlement ?? null;
      const legacy = (await G.fetchPublicDossier(`legacy-${n}`))?.settlement ?? null;
      const detail = await G.fetchGalleryMap(`map-${n}`);
      H.captured = null;
      const view = render(<CampaignWorldView detail={detail} />);
      fireEvent.click(view.getByRole('button', { name: /^Open the dossier for / }));
      await vi.waitFor(() => { if (!H.captured) throw new Error('the member page has not opened'); });
      const member = H.captured.settlement;
      cleanup();

      // the reference: the gallery page's own door at rest on the same stored record, before its veil
      const unveiled = legacy;
      const restPub = rest;
      const goneIds = new Set(V.defaultVeilFor(unveiled).filter(d => d.address.startsWith('card:institution:'))
        .map(d => d.address.slice('card:institution:'.length)));
      const houses = (Array.isArray(unveiled.institutions) ? unveiled.institutions : [])
        .filter(x => goneIds.has(V.CARD_KINDS.institution.idOf(x)))
        .map(h => { const d = [h.description, h.desc].find(x => typeof x === 'string' && x.length >= 12); return { name: h.name, description: d || null }; });
      const restSet = new Set(strings(restPub));
      const withheld = [...new Set(strings(unveiled).filter(s => s.length >= 12 && !restSet.has(s)))];
      const ctx = { houses, withheld };
      const t = {
        seed, houses: houses.length, withheld: withheld.length,
        party: judge(party, ctx), member: judge(member, ctx), rest: judge(restPub, ctx), legacy: judge(legacy, ctx),
        partyEqualsRest: sha(party) === sha(restPub), memberEqualsRest: sha(member) === sha(restPub),
        partyEqualsLegacy: sha(party) === sha(legacy), memberEqualsLegacy: sha(member) === sha(legacy),
        sha: { party: sha(party), member: sha(member), rest: sha(restPub), legacy: sha(legacy), born: sha(born) },
      };
      if (seed === 'r2-8279') {
        const guild = /Thieves' guild \(powerful\)/;
        t.r2_8279 = Object.fromEntries(Object.entries({ party, member, rest, legacy }).map(([k, v]) => [k, {
          guildNamed: guild.test(JSON.stringify(v)), whisperMarket: /Whisper market/.test(JSON.stringify(v)),
        }]));
      }
      R.perTown.push(t);
    }
    const sum = (road, key) => R.perTown.reduce((a, t) => a + t[road][key], 0);
    for (const road of ['party', 'member', 'rest', 'legacy']) {
      R.totals[road] = {
        housesNamed: sum(road, 'housesNamed'), housesDescribed: sum(road, 'housesDescribed'), withheldPrinted: sum(road, 'withheldPrinted'),
        townsPrintingAny: R.perTown.filter(t => t[road].housesNamed + t[road].housesDescribed + t[road].withheldPrinted > 0).length,
      };
    }
    R.totals.housesHiddenAtRest = R.perTown.reduce((a, t) => a + t.houses, 0);
    R.totals.townsHidingAHouse = R.perTown.filter(t => t.houses > 0).length;
    R.totals.withheldStrings = R.perTown.reduce((a, t) => a + t.withheld, 0);
    for (const k of ['partyEqualsRest', 'memberEqualsRest', 'partyEqualsLegacy', 'memberEqualsLegacy']) R.totals[k] = R.perTown.filter(t => t[k]).length;
    R.r2_8279 = R.perTown.find(t => t.seed === 'r2-8279')?.r2_8279 ?? null;
    writeFileSync(OUT, JSON.stringify(R, null, 1));
    console.log(JSON.stringify({ births: R.births, totals: R.totals, r2_8279: R.r2_8279 }, null, 1));
    expect(R.perTown.length).toBe(plan.length);
  }, 3_600_000);
});
