/** @vitest-environment jsdom */
/**
 * tests/security/tieClassSwitch.pglite.test.jsx : THE ONE SWITCH FOR THE TIES OF DEBT AND OF LEVERAGE (PLAYERS GAIN BUILD 2,
 * unit 1b; N-145 point 3; T-1 point 3 (b)).
 *
 * WHAT IS GUARANTEED, by label:
 *   S1  ONE CONTROL OF THE MAKER'S LIFTS EVERY TIE OF DEBT OR OF LEVERAGE AT ONCE AND HIDES THEM ALL AGAIN, on every road and
 *       in every form, on the chain and on its client twin alike; THE DEFAULT STAYS HIDDEN.
 *   S2  ROW T OUTRANKS IT: a tie with a withheld end stays withheld whole.
 *   S3  THE MAKER'S EYE STILL WORKS TIE BY TIE AFTER IT.
 *   S4  IT WRITES ONLY EACH SUCH TIE'S OWN ADDRESS, the card form the stored share already holds: no new stored setting and
 *       no new stored shape; every other delta is kept. The maker reads it as "Debts and leverage".
 */
import { describe, it, expect, beforeAll, vi } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { chainDb } from './migrationChainPglite.js';
import { servedRoads } from './servedRecordPglite.js';
import { galleryPayloadFor, projectShareVeil, toggleVeilDelta, defaultVeilFor, writeShareVeil } from '../../src/domain/display/galleryVeil.js';
import { toPublicSafe } from '../../src/domain/display/publicSafe.js';
import { veilFieldsOf } from '../../src/domain/display/unseenCaptureIds.js';
import { TIE_CLASS_SWITCH, tieClassSwitchOf, toggleTieClass } from '../../src/domain/display/tieClassSwitch.js';
import CurateMode from '../../src/components/gallery/CurateMode.jsx';

const PGLITE_BOOT_TIMEOUT_MS = 180_000; // deadlock guard, not a perf budget : never tune to a measured boot (see pgliteHookTimeoutRatchet.test.js)

const H = vi.hoisted(() => ({ rpc: null }));
vi.mock('../../src/lib/supabase.js', () => ({
  isConfigured: true,
  supabase: { from: () => { throw new Error('rpc only'); }, rpc: (fn, args) => H.rpc(fn, args) },
}));
import { fetchPublicDossier, fetchPartyLinkDossier } from '../../src/lib/gallery.js';

const clone = (x) => JSON.parse(JSON.stringify(x));
const AT = '2026-01-01T00:00:00.000Z';
const tie = (id, from, to, type, typeName) => ({ id, from, to, type, typeName, strength: 2,
  npc1Name: from === 'npc_1' ? 'Mara Quell' : from === 'npc_2' ? 'Tob Lark' : 'Vel Cray', npc2Name: to === 'npc_1' ? 'Mara Quell' : 'Tob Lark',
  description: `${id} is what passes between them at the market` });
/** a town with a tie of debt, of leverage, of rivalry and of mentoring, and one of debt with a withheld end */
const STOWN = () => ({
  name: 'Saltford', tier: 'town', thesis: 'Saltford trades in salt and rope.',
  powerStructure: { factions: [{ faction: 'Town Council', category: 'civic', power: 60, isGoverning: true, desc: 'The council meets weekly.' }] },
  conflicts: [], institutions: [{ name: 'Salt Exchange', category: 'economic', description: 'Where salt is weighed.' }],
  npcs: [{ id: 'npc_1', name: 'Mara Quell', role: 'Reeve' }, { id: 'npc_2', name: 'Tob Lark', role: 'Miller' },
    { id: 'npc_3', name: 'Vel Cray', role: 'agent', institution: { kind: 'house', key: 'Black market', veiled: true } }],
  relationships: [tie('u1', 'npc_1', 'npc_2', 'debtor_creditor', 'Outstanding Debt'), tie('u2', 'npc_2', 'npc_1', 'political', 'Mutual Leverage'),
    tie('u3', 'npc_1', 'npc_2', 'rival', 'Professional Rivalry'), tie('u4', 'npc_2', 'npc_1', 'mentor_student', 'Mentor and Successor'),
    tie('u5', 'npc_3', 'npc_1', 'debtor_creditor', 'Outstanding Debt')],
});

const READER = '00000000-0000-0000-0000-0000000219c3';
let served;
let chain;
beforeAll(async () => {
  const { db } = await chainDb();
  chain = db;
  served = await servedRoads(db);
  await served.q('insert into auth.users(id) values ($1) on conflict do nothing', [READER]);
  await served.q('insert into public.profiles(id) values ($1) on conflict do nothing', [READER]);
  await served.q("update public.profiles set tier = 'premium' where id = $1", [READER]);
  H.rpc = async (fn, args) => {
    if (fn === 'get_gallery_dossier') return { data: await served.anon(() => served.q('select * from public.get_gallery_dossier($1)', [args.dossier_slug])), error: null };
    if (fn === 'get_unlisted_dossier') return { data: (await served.anon(() => served.q('select public.get_unlisted_dossier($1) as d', [args.p_slug])))[0]?.d ?? null, error: null };
    return { data: null, error: null };
  };
}, PGLITE_BOOT_TIMEOUT_MS);

async function serve(rec, overrides, { narrated, dm } = {}) {
  const r = await served.roads(rec, [], narrated === undefined ? {} : { narrated });
  const slug = r.gallery.public_slug;
  if (dm) await served.q('update public.settlements set gallery_share_dm = true where public_slug = $1', [slug]);
  await served.q('update public.settlements set gallery_importable = true, gallery_member_overrides = $2::jsonb where public_slug = $1', [slug, JSON.stringify(overrides)]);
  const gallery = await served.anon(async () => (await served.q('select * from public.get_gallery_dossier($1)', [slug]))[0]);
  const link = await served.anon(async () => (await served.q('select public.get_unlisted_dossier($1) as d', [`${slug}-link`]))[0].d);
  const pages = [await fetchPublicDossier(slug), await fetchPartyLinkDossier(`${slug}-link`)];
  await chain.exec('set role authenticated'); await chain.exec(`set test.uid = '${READER}'`);
  let imported;
  try { imported = (await served.q('select * from public.import_gallery_dossier($1)', [slug]))[0]; } finally { await chain.exec('reset role'); await chain.exec("set test.uid = ''"); }
  const map = await served.anon(async () => (await served.q('select public.get_gallery_map($1) as out', [`${slug}-map`]))[0].out);
  const member = (map?.members || []).find((m) => m.public_slug === slug) || r.member;
  return [['the gallery read', gallery.data], ['the link', link.dossier], ['the map\'s member', member?.settlement], ['the import', imported?.data],
    ['the gallery page', pages[0]], ['the link page', pages[1]]];
}
const recOf = (v) => (v && !Array.isArray(v.relationships) && v.settlement ? v.settlement : v);
const tiesOf = (v) => (recOf(v)?.relationships || []).map((r) => r.id);
const FORMS = (rec, deltas) => [
  ['a marked share', writeShareVeil({}, deltas)],
  ['a share\'s frozen copy', writeShareVeil({}, deltas, { mode: 'snapshot', at: AT, snapshot: galleryPayloadFor(rec, { shareDm: false }) })],
  ['a narrated copy', writeShareVeil({}, deltas), { narrated: rec }],
  ['a person revealed', writeShareVeil({ npc_1: { revealDm: true } }, deltas)],
];
const expectServed = async (deltas, want, opts = {}) => {
  const found = [];
  const rec = STOWN();
  for (const [label, ov, o] of FORMS(rec, deltas)) {
    for (const [road, v] of await serve(rec, ov, { ...o, ...opts })) if (JSON.stringify(tiesOf(v)) !== JSON.stringify(want)) found.push(`${label}: ${road}: ${JSON.stringify(tiesOf(v))}`);
  }
  return found;
};
const PAYLOAD = () => galleryPayloadFor(STOWN(), { shareDm: false });
const ON = () => toggleTieClass([], PAYLOAD());
/** pressed on the copy a share with Reveal DM curates, which carries the tie with a withheld end */
const ON_DM = () => toggleTieClass([], galleryPayloadFor(STOWN(), { shareDm: true }));
const OFF = () => toggleTieClass(ON(), PAYLOAD());
const EYE_AFTER = () => toggleVeilDelta(ON(), 'card:relationship:u2', defaultVeilFor(PAYLOAD()));
// (EYE_AFTER leaves u1 lifted and u2 hidden: the control's third state)

describe('THE ONE SWITCH: every tie of debt or of leverage lifted at once and hidden again, on the chain and on its client twin alike', () => {
  it('S1, S2: by default none; pressed, every one but the tie with a withheld end; pressed again, none; on every road and in every form; with Reveal DM, every one the curated copy carries', async () => {
    const found = [
      ...await expectServed([], ['u3', 'u4']),
      ...await expectServed(ON(), ['u1', 'u2', 'u3', 'u4']),
      ...await expectServed(OFF(), ['u3', 'u4']),
      ...await expectServed(ON(), ['u1', 'u2', 'u3', 'u4'], { dm: true }),
    ];
    expect(found, 'by press, form and road').toEqual([]);
    // Reveal DM reaches the gallery read and its page alone (as unit 2's arm reads it): there, every tie the curated copy carries
    const dm = new Map(await serve(STOWN(), writeShareVeil({}, ON_DM()), { dm: true }));
    for (const road of ['the gallery read', 'the gallery page']) expect(tiesOf(dm.get(road)), `Reveal DM: ${road}`).toEqual(['u1', 'u2', 'u3', 'u4', 'u5']);
  }, 600_000);

  it('S3: the maker\'s eye still works tie by tie after it', async () => {
    expect(await expectServed(EYE_AFTER(), ['u1', 'u3', 'u4'])).toEqual([]);
  }, 600_000);

  it('S4 and the twin: it writes each such tie\'s own address alone and keeps every other delta; the client module and the page answer as the chain', async () => {
    const other = { address: 'field:npc:npc_1:personality', hidden: true };
    const sql = async (text, args) => (await served.q(text, args))[0].r;
    expect(toggleTieClass([other], PAYLOAD()), 'pressed').toEqual([other, ...['u1', 'u2'].map((id) => ({ address: `card:relationship:${id}`, hidden: false }))]);
    expect(toggleTieClass(toggleTieClass([other], PAYLOAD()), PAYLOAD()), 'pressed again').toEqual([other]);
    expect(tieClassSwitchOf(PAYLOAD(), []), 'the control by default').toEqual({ address: TIE_CLASS_SWITCH, label: 'Debts and leverage', hidden: true, mixed: false, defaultHidden: true });
    expect(tieClassSwitchOf(PAYLOAD(), ON()), 'the control pressed').toMatchObject({ hidden: false, mixed: false });
    // T-2 point 4 (b): THE CONTROL NEVER SAYS MORE THAN IS TRUE: a third state where some are lifted and some not; a press there
    // hides them all again (the chair's ruling of 17:56 UTC, unit 1c: every address of the class cleared, every other delta kept)
    expect(tieClassSwitchOf(PAYLOAD(), EYE_AFTER()), 'some lifted, some not').toMatchObject({ hidden: false, mixed: true });
    expect(toggleTieClass([other, ...EYE_AFTER()], PAYLOAD()), 'pressed from the third state').toEqual([other]);
    // a tie born after the press stays hidden on the page and on the served copy, and the control does not read as on
    const later = { ...STOWN(), relationships: [...STOWN().relationships, tie('u6', 'npc_1', 'npc_2', 'debtor_creditor', 'Outstanding Debt')] };
    const lov = writeShareVeil({}, ON());
    const lchain = await sql('select public._gallery_veil_fields(public._gallery_sanitize_public_json($1::jsonb), $1::jsonb, $2::jsonb, false) as r', [JSON.stringify(later), JSON.stringify(lov)]);
    expect([tiesOf(lchain), tiesOf(projectShareVeil(toPublicSafe(clone(later)), lov))], 'born later: chain, page').toEqual([['u1', 'u2', 'u3', 'u4'], ['u1', 'u2', 'u3', 'u4']]);
    expect(tieClassSwitchOf(galleryPayloadFor(later, { shareDm: false }), ON()), 'born later: the control').toMatchObject({ hidden: false, mixed: true });
    for (const [deltas, want] of [[[], ['u3', 'u4']], [ON(), ['u1', 'u2', 'u3', 'u4']], [OFF(), ['u3', 'u4']], [EYE_AFTER(), ['u1', 'u3', 'u4']]]) {
      const rec = STOWN(); const ov = writeShareVeil({}, deltas);
      const chainOut = await sql('select public._gallery_veil_fields(public._gallery_sanitize_public_json($1::jsonb), $1::jsonb, $2::jsonb, false) as r', [JSON.stringify(rec), JSON.stringify(ov)]);
      expect(tiesOf(chainOut), `${JSON.stringify(deltas)}: the chain`).toEqual(want);
      expect(tiesOf(veilFieldsOf(toPublicSafe(clone(rec)), clone(rec), ov)), `${JSON.stringify(deltas)}: the twin`).toEqual(want);
      expect(tiesOf(projectShareVeil(toPublicSafe(clone(rec)), ov)), `${JSON.stringify(deltas)}: the page`).toEqual(want);
    }
  }, 600_000);

  it('the curate screen: the maker reads "Debts and leverage" among the Relationships switches; Done hands back each tie\'s own address', () => {
    let done = null;
    render(<CurateMode payload={PAYLOAD()} deltas={[]} onDone={(d) => { done = d; }} onCancel={() => {}} />);
    expect(screen.getByText('Debts and leverage, for everyone')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Show Debts and leverage, for everyone' }).textContent).toBe('Hidden');
    expect(screen.getAllByText('Hidden from visitors, by default').length, 'hidden: its note').toBeGreaterThan(0);
    fireEvent.click(screen.getByRole('button', { name: 'Show Debts and leverage, for everyone' }));
    fireEvent.click(screen.getByRole('button', { name: 'Done' }));
    expect(done).toEqual(['u1', 'u2'].map((id) => ({ address: `card:relationship:${id}`, hidden: false })));
    cleanup();
    render(<CurateMode payload={PAYLOAD()} deltas={ON()} onDone={(d) => { done = d; }} onCancel={() => {}} />);
    const on = screen.getByRole('button', { name: 'Hide Debts and leverage, for everyone' });
    expect([on.textContent, on.getAttribute('aria-pressed')], 'every one shown').toEqual(['Shown', 'false']);
    expect(screen.getAllByText('Shown, by you').length, 'shown: its note').toBeGreaterThan(0);
    fireEvent.click(on); fireEvent.click(screen.getByRole('button', { name: 'Done' }));
    expect(done, 'pressed when every one is shown').toEqual([]);
    cleanup();
    render(<CurateMode payload={PAYLOAD()} deltas={EYE_AFTER()} onDone={(d) => { done = d; }} onCancel={() => {}} />);
    const third = screen.getByRole('button', { name: 'Hide Debts and leverage, for everyone' });
    expect([third.textContent, third.getAttribute('aria-pressed')], 'the third state').toEqual(['Some shown', 'mixed']);
    expect(screen.getByText('Some shown, by you')).toBeTruthy();
    fireEvent.click(third); fireEvent.click(screen.getByRole('button', { name: 'Done' }));
    expect(done, 'pressed from the third state').toEqual([]);
    cleanup();
  });
});
