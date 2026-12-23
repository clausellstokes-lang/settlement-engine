/** @vitest-environment jsdom */
/**
 * tests/security/ledgerLeakPartyAndCampaign.test.jsx — 6h (LL-14 as amended, the thirteenth chair):
 * THE TWO ROADS WHOSE SERVER ANSWERS NO VEIL MARK, through their real client functions.
 *
 *   THE PARTY LINK: `src/lib/gallery.js :: fetchPublicDossier`, whose public lookup misses and whose
 *   unlisted fallback reads `get_unlisted_dossier` (the server's sanitizer only: no overrides).
 *   THE SHARED CAMPAIGN MAP: `src/components/gallery/CampaignWorldView.jsx` RENDERED on a
 *   `get_gallery_map` answer, the member opened by its rail button; the `dossier` it hands
 *   `PublicDossierView` is recorded (the page component is stood in for), so the record is exactly
 *   what the member page is given to print.
 *
 * Both roads project the DEFAULT veil at rest (the marked-empty veil, `writeShareVeil({}, [])`)
 * through the gallery page's own door: each equals the gallery page at rest on the same record. A
 * gallery row with NO mark (a share exported before the veil) is shown as the same row marked with
 * the default set (UNMARKED, SERVER-VEIL 18).
 * The server's answer is stood in for by the client twin of its sanitizer (`toPublicSafe`; the
 * cure's measure runs the real chain under PGlite: tools/measure-6h.measure.jsx).
 */
import { describe, it, expect, vi, beforeAll, afterEach } from 'vitest';
import { render, fireEvent, cleanup } from '@testing-library/react';

const H = vi.hoisted(() => ({ answer: {}, captured: null }));

vi.mock('../../src/lib/supabase.js', () => ({
  isConfigured: true,
  supabase: {
    from: () => { throw new Error('rpc only'); },
    rpc: async (fn) => ({ data: H.answer[fn] ?? null, error: null }),
  },
}));
vi.mock('../../src/components/PublicDossierView.jsx', () => ({
  default: (props) => { H.captured = props.dossier; return null; },
}));

import { fetchPublicDossier } from '../../src/lib/gallery.js';
import CampaignWorldView from '../../src/components/gallery/CampaignWorldView.jsx';
import { toPublicSafe } from '../../src/domain/display/publicSafe.js';
import { writeShareVeil } from '../../src/domain/display/galleryVeil.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';

afterEach(cleanup);

const json = (v) => JSON.parse(JSON.stringify(v));
/** The served record (the server's sanitizer, by its client twin). */
const served = (town) => toPublicSafe(json(town));

async function partyLink(town, raw = false) {
  H.answer = {
    get_gallery_dossier: [],
    get_unlisted_dossier: { id: 'u1', name: town.name, tier: town.tier, slug: 'party', unlisted: true, dossier: raw ? json(town) : served(town) },
  };
  const d = await fetchPublicDossier('party');
  expect(d.unlisted).toBe(true);
  return d.settlement;
}

async function campaignMember(town, raw = false) {
  cleanup();
  H.captured = null;
  const detail = { slug: 'realm', name: 'Realm', kind: 'map_with_campaign', mapState: {},
    members: [{ old_id: 'm1', name: town.name, tier: town.tier, public_slug: null, settlement: raw ? json(town) : served(town), chronicle: [] }] };
  const view = render(<CampaignWorldView detail={detail} />);
  fireEvent.click(view.getByRole('button', { name: /^Open the dossier for / }));
  await vi.waitFor(() => { if (!H.captured) throw new Error('the member page has not opened'); });
  expect(H.captured.shareDm).toBe(false);
  return H.captured.settlement;
}

/** The gallery page on a public row: marked with the resting veil, or unmarked (exported before it). */
async function galleryPage(town, overrides) {
  H.answer = { get_gallery_dossier: [{ id: 'g1', name: town.name, tier: town.tier, public_slug: 'g', data: served(town), gallery_share_dm: false, gallery_member_overrides: overrides }] };
  return (await fetchPublicDossier('g')).settlement;
}

const ROADS = [['the party link', partyLink], ['the campaign map\'s member page', campaignMember]];

// RE-KEYED 2026-12-23 from r2-8279, which holds neither house now (3d53e4737e, what stands where), to r2-5099: the lowest of the reader's plan
// (i = 11 + 53k) that holds both, its criminal row labelled by the guild (tests/security/ledgerLeakCriminalIncome.test.js, the same town)
describe('6h: r2-5099 (a town of the reader\'s plan): the hidden guild and market on both roads', () => {
  let born;
  beforeAll(() => {
    born = json(generateSettlementPipeline({ settType: 'metropolis', culture: 'latin', monsterThreat: 'frontier', _randomizePriorities: true,
      tradeRouteAccess: 'random_trade', terrainOverride: 'auto', stressTypes: ['mass_migration'] }, null, { seed: 'r2-5099', customContent: {} }));
    expect(born.institutions.map(i => i.name), 'premise: the town holds the guild and the market').toEqual(expect.arrayContaining(["Thieves' guild (powerful)", 'Whisper market']));
  }, 120_000);
  const GUILD = "Thieves' guild (powerful)";

  it('the record holds the two houses, and an UNMARKED gallery share (exported before the veil) is shown as the same share marked with the default set', async () => {
    const pub = served(born);
    const guild = pub.institutions.find(i => i.name === GUILD);
    expect(guild.desc.length).toBeGreaterThan(12);
    const text = JSON.stringify(pub);
    expect(text).toContain(GUILD);
    expect(text).toContain('Whisper market');
    expect(pub.economicState.incomeSources.map(r => r.source)).toContain("Thieves' Guild Revenue");
    expect(await galleryPage(born, {})).toEqual(await galleryPage(born, writeShareVeil({}, [])));
  });

  for (const [road, open] of ROADS) {
    it(`${road}: the houses hidden by default are gone (name and description), and the page equals the gallery page at rest`, async () => {
      const guildDesc = served(born).institutions.find(i => i.name === GUILD).desc;
      const page = await open(born);
      const text = JSON.stringify(page);
      expect(text).toContain(born.name); // anchored: the page is the town's
      expect(text).not.toContain(GUILD); // anchored: the arm above finds it in the same record as served
      expect(text).not.toContain(guildDesc); // anchored: the arm above finds the house in the same record as served and measures this
      expect(text).not.toContain('Whisper market'); // anchored: the arm above finds it in the same record as served
      // 6d bites here: the criminal income row the hidden guild labels is withheld
      // anchored: the arm above finds this row in the same record as served
      expect(page.economicState.incomeSources.map(r => r.source)).not.toContain("Thieves' Guild Revenue");
      expect(page).toEqual(await galleryPage(born, writeShareVeil({}, [])));
    });
  }
});

describe('6h: LL-7, LL-8, LL-11 and 6c bite on both roads', () => {
  const econTown = () => ({
    name: 'Econ', tier: 'city',
    institutions: [
      { name: 'Smuggling network', category: 'criminal', catalogId: 'inst.smuggling_network' },
      { name: 'Black market', category: 'criminal' },
      { name: "Fisher's landing", category: 'economy' },
    ],
    npcs: [{ id: 'f', name: 'Fen', role: 'Black Market Fence' }, { id: 'g', name: 'Gil', role: 'Market warden' }],
    economicState: {
      incomeSources: [{ source: 'Fishing', percentage: 80, desc: 'Boats at the landing.' }],
      compound: { inst: { names: ['Smuggling network', "Fisher's landing"], count: 2 } },
      activeChains: [{ label: 'Fishing & Seafood', processingInstitutions: ["Fisher's landing"] }],
    },
  });
  const joinTown = () => ({
    name: 'Join', tier: 'metropolis',
    institutions: [{ name: "Thieves' guild chapter", category: 'criminal', catalogId: 'thieves_guild_chapter' }],
    economicState: { activeChains: [{ label: 'Organised Crime', processingInstitutions: ["Thieves' guild (powerful)"] }] },
  });
  const composedTown = () => ({
    name: 'Composed', tier: 'town',
    // FIGURES: a power prints with its share, so the roster carries one (a players' page prints no power it cannot give a share)
    powerStructure: { factions: [{ faction: 'Ring', power: 100, category: 'criminal', description: 'The Ring skims every cargo landed at the north quay.' }] },
    pressureSentence: 'Ring and Guard: the Ring skims every cargo landed at the north quay.',
  });

  it('anchored: the served record holds every one of these, and an UNMARKED gallery share is shown as the same share marked with the default set', async () => {
    const e = served(econTown());
    expect(e.economicState.compound.inst.names).toContain('Smuggling network');
    expect(e.npcs[0].role).toBe('Black Market Fence');
    expect(served(joinTown()).economicState.activeChains).toHaveLength(1);
    expect(served(composedTown()).pressureSentence).toMatch(/north quay/);
    for (const town of [econTown, joinTown, composedTown]) expect(await galleryPage(town(), {})).toEqual(await galleryPage(town(), writeShareVeil({}, [])));
  });

  for (const [road, open] of ROADS) {
    it(`${road}: LL-7 (a hidden house's name leaves the economy), LL-11 (a role naming it), 6c (a chain it works by the join), LL-8 (a composed sentence holding a criminal faction's closed description)`, async () => {
      const e = await open(econTown());
      expect(e.economicState.compound.inst.names).toEqual(["Fisher's landing"]);
      expect(e.npcs.map(n => n.role)).toEqual([undefined, 'Market warden']);
      expect((await open(joinTown())).economicState.activeChains).toEqual([]);
      const c = await open(composedTown());
      expect(c.powerStructure.factions[0].faction).toBe('Ring');
      expect(c.pressureSentence).toBeUndefined();
    });
  }

  for (const [road, open] of ROADS) {
    it(`${road}: defence in depth: a DM-only field in the server's answer is stripped (the player projection, never the DM door)`, async () => {
      const page = await open({ name: 'Raw', tier: 'town', npcs: [{ id: 'a', name: 'Ana', secret: { what: 'She forged the harbour seal.' }, goal: { short: 'Sail before the tithe-reckoning.' } }] }, true);
      expect(page.npcs[0].name).toBe('Ana');
      // anchored: the server's answer built one line above carries both, and the person is on the page
      expect(JSON.stringify(page)).not.toContain('harbour seal');
      expect(JSON.stringify(page)).not.toContain('tithe-reckoning'); // anchored: the answer above carries it
    });
  }
});
