/** @vitest-environment jsdom */
/**
 * sharedCopyFollowsThePage.pglite.test.jsx: THE SHARED COPY KEEPS A CRISIS'S PARTS BACK WITH THE PLOT HOOKS (migration 233 and
 * its twin, `galleryVeil.js` 'tab:plot_hooks'), on the hosted chain (hostedDefaultHarness.js), at both homes of a crisis
 * (`stress`, `stressors`; one entry or a list), with the maker's own line of them and its mark.
 *
 *   1. Hide all secrets at Yes: every read (listed, the page's preview each way, the private link, its live refresh, a shared
 *      map's member, the import), a copy taken before the rule and a page frozen before it included; and the readers' page,
 *      listed and by the private link, draws no Plot hooks.
 *   2. Hide all secrets at No: the listed read serves them as the town holds them, and the page draws its Plot hooks.
 *   3. The page beside the server, over a town for every crisis the catalog holds: the crisis's entries are equal key for key,
 *      and nothing but those parts has left them.
 *   4. A tab or a box the maker closed is closed for every reader, whatever the switch over secrets says.
 */
import React from 'react';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { render } from '@testing-library/react';
import { bootHostedChain } from './hostedDefaultHarness.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { STRESS_TYPE_MAP } from '../../src/data/stressTypes.js';
import { toPublicSafe } from '../../src/domain/display/publicSafe.js';
import { GROUPING_REMOVERS, projectShareVeil, writeShareVeil } from '../../src/domain/display/galleryVeil.js';
import { collectPlotHooks } from '../../src/domain/dossier/plotHooks.js';
import PublicDossierView from '../../src/components/PublicDossierView.jsx';

vi.mock('../../src/lib/supabase.js', () => ({ isConfigured: true, supabase: { from: () => { throw new Error('rpc only'); }, rpc: () => { throw new Error('no read here'); } } }));
import { fetchPublicDossier, fetchPartyLinkDossier } from '../../src/lib/gallery.js';
import { withPrintedFigures } from '../../src/domain/display/printedFigures.js';
import { collectSeedFailures, expectNoSeedFailures } from '../helpers/seedFailures.js';

const PGLITE_BOOT_TIMEOUT_MS = 180_000; // deadlock guard, not a perf budget
const OWNER = '23300000-0000-4000-8000-000000000001';
const READER = '23300000-0000-4000-8000-000000000002';
const KINDS = Object.keys(STRESS_TYPE_MAP);
const TIERS = ['hamlet', 'village', 'town', 'city', 'metropolis'];
const HOMES = ['stress', 'stressors'];
const PARTS = ['cast', 'castRoles'];

const plain = (v) => JSON.parse(JSON.stringify(v));
const entriesOf = (record, home) => [record?.[home]].flat().filter((e) => e && typeof e === 'object');
/** Every part of a crisis a record still holds: `home.key`. */
const partsOf = (record) => HOMES.flatMap((home) => entriesOf(record, home).flatMap((e) => [
  ...PARTS.filter((k) => k in e).map((k) => `${home}.${k}`),
  ...(e._userEdits && 'castRoles' in e._userEdits ? [`${home}._userEdits.castRoles`] : []),
]));
const town = (kind, i) => plain(generateSettlementPipeline({ settType: TIERS[i % TIERS.length], stressTypes: [kind] }, null, { seed: `shared-copy-${kind}`, customContent: {} }));

let db;
const q = async (sql, args = []) => (await db.query(sql, args)).rows;
const as = async (role, uid, sql, args) => {
  await db.exec(`set test.uid = '${uid}'; set request.jwt.claim.role = '${role}'; set role ${role};`);
  try { return await q(sql, args); } finally { await db.exec('reset role; reset request.jwt.claim.role; reset test.uid;'); }
};
const owner = (sql, args) => as('authenticated', OWNER, sql, args);
const reader = (sql, args) => as('authenticated', READER, sql, args);
const anon = (sql, args) => as('anon', '', sql, args);
let n = 0;
/** A town listed and pressed, Hide all secrets as said; its id. */
async function share(record, { hideAll = true } = {}) {
  n += 1;
  const id = `23300000-0000-4000-8000-${String(n).padStart(12, '0')}`;
  await q('insert into public.settlements (id, user_id, name, tier, data, gallery_importable, gallery_share_dm) values ($1, $2, $3, $4, $5::jsonb, true, $6)', [id, OWNER, record.name, record.tier, JSON.stringify(record), !hideAll]);
  await owner('select public.publish_settlement($1)', [id]);
  await owner('select public.update_shared_page($1)', [id]);
  return id;
}
const slugsOf = async (id) => (await q('select public_slug, unlisted_slug from public.settlements where id = $1', [id]))[0];
const listed = async (id) => (await anon('select to_jsonb(d) as d from public.get_gallery_dossier($1) d', [(await slugsOf(id)).public_slug]))[0].d;
/** The players' read of a town, shared by its private link for `fn` and then listed again. */
async function onLink(id, fn) {
  await owner('select public.share_settlement_unlisted($1)', [id]);
  try { return await fn((await slugsOf(id)).unlisted_slug); } finally { await owner('select public.publish_settlement($1)', [id]); }
}
const linkRead = (slug) => anon('select public.get_unlisted_dossier($1) as d', [slug]).then((r) => r[0].d);
/** Every read of a town but the listed one, each as the record it sends. */
async function otherReads(id) {
  const map = `${id.slice(0, 24)}f${id.slice(25)}`;
  await q(`insert into public.saved_maps (id, user_id, name, share_kind, gallery_share_campaign, map_data, is_public, public_slug)
    values ($1, $2, 'Realm', 'map_with_campaign', true, $3::jsonb, true, $4)`, [map, OWNER, JSON.stringify({ campaign: { settlementIds: [id] } }), `realm-${n}`]);
  return {
    import: (await reader('select to_jsonb(d) as d from public.import_gallery_dossier($1) d', [(await slugsOf(id)).public_slug]))[0].d.data,
    previewGallery: (await owner('select public.preview_shared_page($1, $2) as v', [id, 'gallery']))[0].v.data,
    previewLink: (await owner('select public.preview_shared_page($1, $2) as v', [id, 'link']))[0].v.dossier,
    link: await onLink(id, async (slug) => (await linkRead(slug)).dossier),
    member: (await anon('select public.get_gallery_map($1) as m', [`realm-${n}`]))[0].m.members[0].settlement,
  };
}
/** The names of the page's tabs, as a reader's page draws them. */
const pageText = (dossier) => {
  const { container, unmount } = render(<PublicDossierView dossier={dossier} showHeader={false} />);
  const text = container.textContent;
  unmount();
  return text;
};

/** The same town, its crisis held as a list of two at both homes, with the maker's own line of the parts and its mark. */
function asLists(record, other) {
  const out = plain(record);
  const line = 'instigator=npc:nobody';
  for (const home of HOMES) {
    out[home] = [...entriesOf(record, home), ...entriesOf(other, home)].map((e) => ({ ...plain(e), castRoles: line, _userEdits: { castRoles: { value: line, originalValue: '', editedAt: 't' } } }));
  }
  return out;
}

beforeAll(async () => {
  ({ db } = await bootHostedChain());
  for (const id of [OWNER, READER]) await q('insert into auth.users (id, email) values ($1, $2)', [id, `${id.slice(-1)}@example.test`]);
  await q("update public.profiles set tier = 'premium' where id = any($1)", [[OWNER, READER]]);
}, PGLITE_BOOT_TIMEOUT_MS);
afterAll(async () => { await db?.close(); });

describe('Hide all secrets at Yes: every read, and the readers\' page', () => {
  const shapes = {
    'one entry': () => town('insurgency', 2),
    'a list of two, with the maker\'s own line': () => asLists(town('insurgency', 2), town('famine', 2)),
  };
  for (const [shape, make] of Object.entries(shapes)) {
    it(`${shape}: no read sends a part, and neither page draws Plot hooks`, async () => {
      const record = make();
      expect(partsOf(record).length, 'they stand in the town').toBeGreaterThan(1);
      const id = await share(record);
      expect(partsOf((await q('select shared_copy -> \'data\' as d from public.settlements where id = $1', [id]))[0].d), 'and so does its stored copy').toEqual(partsOf(record));
      const read = await listed(id);
      expect(partsOf(read.data), 'listed').toEqual([]);
      expect(entriesOf(read.data, 'stress').map((e) => e.type), 'the crisis itself is served').toEqual(entriesOf(record, 'stress').map((e) => e.type));
      for (const [road, data] of Object.entries(await otherReads(id))) {
        expect(partsOf(data), road).toEqual([]);
        expect(entriesOf(data, 'stress').length, road).toBe(entriesOf(record, 'stress').length);
      }
      const page = await fetchPublicDossier(null, { answer: read });
      expect(collectPlotHooks(page.settlement)).toEqual([]);
      expect(pageText(page)).toMatch(/Overview/);
      expect(pageText(page)).not.toMatch(/Plot hooks/i); // anchored: the page drew, on the line above
      const link = await onLink(id, async (slug) => fetchPartyLinkDossier(null, { answer: await linkRead(slug) }));
      expect(collectPlotHooks(link.settlement)).toEqual([]);
      expect(pageText(link)).toMatch(/Overview/);
      expect(pageText(link)).not.toMatch(/Plot hooks/i); // anchored: likewise
    });
  }
  it('a page frozen before the rule is served without them', async () => {
    const record = town('occupied', 2);
    const id = await share(record);
    const frozen = { mode: 'snapshot', at: '2026-12-01T00:00:00.000Z', snapshot: record };
    await q(`update public.settlements set gallery_member_overrides = jsonb_build_object('$veil', $2::jsonb),
      shared_copy = jsonb_set(shared_copy, '{gallery_member_overrides}', jsonb_build_object('$veil', $2::jsonb)) where id = $1`, [id, JSON.stringify(frozen)]);
    const snapshot = (await listed(id)).gallery_member_overrides.$veil.snapshot;
    expect(entriesOf(snapshot, 'stress').map((e) => e.type)).toEqual(['occupied']);
    expect(partsOf(snapshot)).toEqual([]);
  });
  it('an open page\'s live refresh: a change to those parts alone sends nothing new; a change readers are sent does', async () => {
    const record = town('wartime', 2);
    const id = await share(record);
    await owner('select public.share_settlement_unlisted($1)', [id]);
    await owner('update public.settlements set party_live = true where id = $1', [id]);
    const slug = (await slugsOf(id)).unlisted_slug;
    const version = async () => JSON.stringify((await anon('select public.get_unlisted_dossier_version($1) as v', [slug]))[0].v);
    const first = await version();
    const moved = plain(record);
    for (const home of HOMES) for (const e of entriesOf(moved, home)) e.cast.roles = [];
    await q('update public.settlements set data = $2::jsonb where id = $1', [id, JSON.stringify(moved)]);
    await owner('select public.update_shared_page($1)', [id]);
    expect(await version()).toBe(first);
    expect(partsOf((await linkRead(slug)).dossier)).toEqual([]);
    await q("update public.settlements set data = jsonb_set(data, '{thesis}', '\"Another word.\"') where id = $1", [id]);
    await owner('select public.update_shared_page($1)', [id]);
    expect(await version()).not.toBe(first);
  });
});

describe('Hide all secrets at No: the maker has let the hooks out', () => {
  it('the listed read serves the parts as the town holds them, and the page draws its Plot hooks', async () => {
    const record = town('insurgency', 2);
    const read = await listed(await share(record, { hideAll: false }));
    expect(entriesOf(read.data, 'stress')[0].cast).toEqual(entriesOf(record, 'stress')[0].cast);
    const page = await fetchPublicDossier(null, { answer: read });
    expect(collectPlotHooks(page.settlement).some((h) => h.crisis === 'insurgency')).toBe(true);
    expect(pageText(page)).toMatch(/Plot hooks/i);
  });
});

describe('the page beside the server, a town for every crisis of the catalog', () => {
  it('the catalog holds at least twelve', () => { expect(KINDS.length).toBeGreaterThanOrEqual(12); });
  it.each(KINDS.map((kind, i) => [kind, i]))('%s', async (kind, i) => {
    const record = town(kind, i);
    expect(entriesOf(record, 'stress').map((e) => e.type)).toEqual([kind]);
    expect(partsOf(record)).toContain('stress.cast');
    const server = (await listed(await share(record))).data;
    const publicRecord = toPublicSafe(record);
    const page = plain(projectShareVeil(publicRecord, writeShareVeil({}, [])));
    expect(partsOf(server)).toEqual([]);
    for (const home of HOMES) {
      expect(server[home], home).toEqual(page[home]);
      // and nothing but those parts has left them
      expect(entriesOf(server, home)).toEqual(entriesOf(plain(publicRecord), home).map((e) => { const rest = { ...e }; for (const k of PARTS) delete rest[k]; return rest; }));
    }
    expect(collectPlotHooks(server)).toEqual([]);
  });
});

describe('a tab or a box the maker closed is closed for every reader, whatever the switch over secrets says', () => {
  const HOOK = /hook/i;
  const FLOOR = ['id', 'name', 'tier', 'population', 'config'];
  /** Every key, at any depth, that carries hook text (the floor of the record apart). */
  const hookKeysOf = (v, path = []) => (Array.isArray(v) ? v.flatMap((x) => hookKeysOf(x, path))
    : v && typeof v === 'object' ? Object.entries(v).flatMap(([k, x]) => (path.length === 0 && FLOOR.includes(k) ? [] : [...(HOOK.test(k) ? [[...path, k].join('.')] : []), ...hookKeysOf(x, [...path, k])])) : []);
  /** The maker's own write of one address, as the row keeps it; no press after it. */
  const close = async (id, address, hidden = true) => {
    await owner(`update public.settlements set gallery_member_overrides = jsonb_build_object('$veil', jsonb_build_object('v', 1, 'deltas', $2::jsonb)) where id = $1`, [id, JSON.stringify([{ address, hidden }])]);
  };

  it('the Plot hooks tab, secrets let out: no read sends a hook or a part of a crisis, at once and with no press; opened, they are sent again', async () => {
    const record = asLists(town('insurgency', 2), town('famine', 2));
    record.config.hookDensity = 'many'; // a setting of the town, of the record's floor: it stands whatever its key holds
    const id = await share(record, { hideAll: false });
    const open = plain((await listed(id)).data);
    expect(hookKeysOf(open).length, 'let out').toBeGreaterThan(20);
    await close(id, 'tab:plot_hooks');
    const read = await listed(id);
    const others = await otherReads(id);
    for (const [road, data] of Object.entries({ listed: read.data, ...others })) {
      expect(hookKeysOf(data), road).toEqual([]);
      expect(partsOf(data), road).toEqual([]);
      for (const key of FLOOR.filter((k) => k in record)) if (key !== 'config') expect(data[key], `${road}: ${key}`).toEqual(record[key]);
    }
    GROUPING_REMOVERS['tab:plot_hooks'](open);
    for (const e of HOMES.flatMap((home) => entriesOf(open, home))) if (e._userEdits && !Object.keys(e._userEdits).length) delete e._userEdits; // no empty list of marks is served
    expect(read.data, 'the record let out, less what the page takes for the tab').toEqual(open);
    expect(read.data.config.hookDensity, 'a setting of the town').toBe('many');
    expect(read.data.npcs.some((n) => n.secret), 'the people\'s secrets stay let out').toBe(true);
    const told = pageText(await fetchPublicDossier(null, { answer: read }));
    expect(told).toContain(record.name);
    expect(told).not.toMatch(/Plot hooks/i); // anchored: the same text is found to name the town on the line above
    await close(id, 'tab:plot_hooks', false);
    expect(hookKeysOf((await listed(id)).data).length, 'opened again').toBeGreaterThan(20);
  });
  it('a box, on a copy from before 225, either way of the switch: what the page drops for it, the server does not send', async () => {
    const BOXES = ['services.criminal', 'defense.criminalStructure', 'defense.vulnerabilities', 'power.criminalUnderside', 'housekeeping.structuralIssues', 'housekeeping.coherenceNotes', 'housekeeping.receipt'].map((k) => `block:${k}`);
    const leavesOf = (v, p = '', out = new Set()) => { if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) leavesOf(x, `${p}.${Array.isArray(v) ? '' : k}`, out); else out.add(`${p}=${JSON.stringify(v)}`); return out; };
    for (const hideAll of [true, false]) {
      const record = plain(generateSettlementPipeline({ settType: 'city', stressTypes: ['wartime'], priorityCriminal: 80 }, null, { seed: 'closed-boxes', customContent: {} }));
      record.coherenceNotes = ['A note of the engine.'];
      const [WEAK, OTHER] = [{ reason: 'The North WALL stands half built.', severity: 'warning' }, { reason: 'The mill has no miller.', severity: 'warning' }];
      record.structuralViolations = [WEAK, OTHER]; // one that the page counts among the defence's vulnerabilities, and one that it does not
      record.structuralSuggestions = [{ type: 'missing_link', message: 'A suggestion of the engine.' }];
      const id = await share(record, { hideAll });
      await db.exec('alter table public.settlements disable trigger user');
      await q("update public.settlements set gallery_share_dm = false, shared_copy = (shared_copy - 'pressed') || jsonb_build_object('before_225', true) where id = $1", [id]);
      await db.exec('alter table public.settlements enable trigger user');
      const whole = plain(toPublicSafe(record, { full: !hideAll })); // the record as the switch lets it out, no box closed
      for (const address of BOXES) {
        await close(id, address);
        const dropped = plain(whole);
        GROUPING_REMOVERS[address](dropped);
        const [was, page, is] = [leavesOf(whole), leavesOf(dropped), leavesOf((await listed(id)).data)];
        const gone = [...was].filter((x) => !page.has(x));
        if (address !== 'block:housekeeping.receipt' || !hideAll) expect(gone.length, `${address}: the box holds something`).toBeGreaterThan(0);
        expect(gone.filter((x) => is.has(x)), `${address}, Hide all secrets at ${hideAll ? 'Yes' : 'No'}`).toEqual([]);
      }
      const [{ rows }] = await q("select public._closed_cards_cut($1::jsonb, array['block:defense.vulnerabilities'], true) -> 'structuralViolations' as rows", [JSON.stringify(record)]);
      expect(rows, 'that box alone: the other row stays').toEqual([OTHER]);
    }
  }, PGLITE_BOOT_TIMEOUT_MS);
  it('on a copy from before 225, what the share holds back to start with is held back as on a pressed one: Yes sends nothing of it, No sends what the maker let out', async () => {
    const DEFAULT = ['services.criminal', 'defense.criminalStructure', 'power.criminalUnderside', 'housekeeping.structuralIssues', 'housekeeping.coherenceNotes'].map((k) => `block:${k}`);
    const leavesOf = (v, p = '', out = new Set()) => { if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) leavesOf(x, `${p}.${Array.isArray(v) ? '' : k}`, out); else out.add(`${p}=${JSON.stringify(v)}`); return out; };
    const cases = [];
    for (const [size, seed] of [['town', 'default-set-town'], ['city', 'default-set-city']]) {
      const record = plain(generateSettlementPipeline({ settType: size, stressTypes: ['infiltrated'], priorityCriminal: 95 }, null, { seed, customContent: {} }));
      record.coherenceNotes = ['A note of the engine.'];
      record.goneInstitutions = [{ id: 'institution.rookery_of_ash_lane', name: 'Rookery of Ash Lane', category: 'criminal' }]; // a house removed from the town
      record.thesis = 'The Rookery of Ash Lane once ran the docks.';
      for (const hideAll of [true, false]) {
        const id = await share(record, { hideAll });
        const pressed = leavesOf((await listed(id)).data);
        await db.exec('alter table public.settlements disable trigger user');
        await q("update public.settlements set shared_copy = (shared_copy - 'pressed') || jsonb_build_object('before_225', true) where id = $1", [id]);
        await db.exec('alter table public.settlements enable trigger user');
        cases.push({ size, hideAll, record, pressed, read: leavesOf((await listed(id)).data) });
      }
    }
    const failures = collectSeedFailures(cases, ({ size, hideAll, record, pressed, read }) => {
      if (hideAll) expect([...read].filter((x) => /Ash Lane/.test(x)), `${size}, Yes: the removed house`).toEqual([]);
      const whole = plain(toPublicSafe(record));
      for (const address of DEFAULT) GROUPING_REMOVERS[address](whole);
      const kept = leavesOf(withPrintedFigures(whole), '', leavesOf(whole)); // 250: with the shares the page deals over the rows it prints
      const held = [...leavesOf(plain(toPublicSafe(record)))].filter((x) => !kept.has(x));
      expect(held.length, `${size}: the default set holds something`).toBeGreaterThan(5);
      const sent = held.filter((x) => read.has(x));
      if (hideAll) {
        expect(sent, `${size}, Yes`).toEqual([]);
        expect([...read].filter((x) => !pressed.has(x)), `${size}, Yes: nothing more than a pressed copy sends`).toEqual([]);
      } else expect([...pressed].filter((x) => /secret/.test(x)).every((x) => read.has(x)), `${size}, No: the secrets the maker let out are still sent`).toBe(true);
    });
    expectNoSeedFailures(failures, 'on a copy from before 225 what is held back to start with is held back as on a pressed one');
  }, PGLITE_BOOT_TIMEOUT_MS);
  it('a kind of house is asked of a house held back once a read, not once for every line of that kind', async () => {
    const record = plain(generateSettlementPipeline({ settType: 'city', stressTypes: ['infiltrated'], priorityCriminal: 95 }, null, { seed: 'default-set-city', customContent: {} }));
    record.publicProse = { ...record.publicProse, blocks: { ...record.publicProse?.blocks, 'defense:criminal': { text: 'A line of the town.' } } };
    const id = await share(record);
    const slug = (await slugsOf(id)).public_slug;
    // every such question is written down: the function is set aside under another name, and one that writes stands in its place
    await db.exec(`begin; create table public.asked (kind text, house text);
      alter function public._house_runs(jsonb, text, boolean) rename to _house_runs_itself;
      create function public._house_runs(h jsonb, pattern text, closed boolean) returns boolean language plpgsql as $f$
        begin if closed then insert into public.asked values (pattern, coalesce(h ->> 'name', '')); end if; return public._house_runs_itself(h, pattern, closed); end $f$;`);
    let asked;
    let read;
    try {
      [{ d: read }] = await q('select to_jsonb(d) as d from public.get_gallery_dossier($1) d', [slug]);
      asked = await q("select kind, house, count(*)::int as times from public.asked where kind in ('black market', 'thieves'' guild chapter', 'smuggling network', 'multiple criminal', 'street gang') group by 1, 2 order by 3 desc, 1, 2");
    } finally { await db.exec('rollback'); }
    expect(read, 'the same read').toEqual(await listed(id));
    expect(asked.length, 'houses are held back, and each kind is asked of them').toBeGreaterThan(5);
    expect(asked.filter((a) => a.times > 1), 'asked again for the next line of its kind').toEqual([]);
  }, PGLITE_BOOT_TIMEOUT_MS);
});
