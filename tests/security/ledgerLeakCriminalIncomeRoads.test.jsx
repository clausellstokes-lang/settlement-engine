/** @vitest-environment jsdom */
/**
 * tests/security/ledgerLeakCriminalIncomeRoads.test.jsx — 6i (LL-12 completed) ON 6h's TWO ROADS.
 *
 * DELETE THIS FILE IF 6h IS REVERTED. It holds 6i's cases on the two roads 6h gave the default
 * veil (the party link, `src/lib/gallery.js :: fetchPublicDossier`'s unlisted fallback; the shared
 * campaign map's member page, `src/components/gallery/CampaignWorldView.jsx` rendered). Without
 * 6h those roads project no veil at all, so these cases cannot hold there; 6i's own rule is held
 * without them by `ledgerLeakCriminalIncome.test.js` (the gallery page's projection). Kept apart
 * from 6h's own file so 6h stays separable (the thirteenth chair, 2026-11-30).
 *
 * 6i (b): every criminal income row quotes the black-market capture share the default capture
 * reading (`block:power.criminalUnderside`) hides, so it leaves with that block: on each road a
 * shared page at rest shows no criminal income row, the generic one too. The server's answer is
 * stood in for by the client twin of its sanitizer (`toPublicSafe`), as in 6h's file.
 */
import { describe, it, expect, vi, afterEach } from 'vitest';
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
import { writeShareVeil } from '../../src/domain/display/galleryVeil.js'; // SERVER-VEIL 18 (UNMARKED)

afterEach(cleanup);

const json = (v) => JSON.parse(JSON.stringify(v));
const served = (town) => toPublicSafe(json(town));

async function partyLink(town) {
  H.answer = {
    get_gallery_dossier: [],
    get_unlisted_dossier: { id: 'u1', name: town.name, tier: town.tier, slug: 'party', unlisted: true, dossier: served(town) },
  };
  const d = await fetchPublicDossier('party');
  expect(d.unlisted).toBe(true);
  return d.settlement;
}

async function campaignMember(town) {
  cleanup();
  H.captured = null;
  const detail = { slug: 'realm', name: 'Realm', kind: 'map_with_campaign', mapState: {},
    members: [{ old_id: 'm1', name: town.name, tier: town.tier, public_slug: null, settlement: served(town), chronicle: [] }] };
  const view = render(<CampaignWorldView detail={detail} />);
  fireEvent.click(view.getByRole('button', { name: /^Open the dossier for / }));
  await vi.waitFor(() => { if (!H.captured) throw new Error('the member page has not opened'); });
  return H.captured.settlement;
}

/** A gallery row with NO veil mark (exported before the veil), or with the overrides given. */
async function unmarkedGalleryPage(town, overrides = {}) {
  H.answer = { get_gallery_dossier: [{ id: 'g1', name: town.name, tier: town.tier, public_slug: 'g', data: served(town), gallery_share_dm: false, gallery_member_overrides: overrides }] };
  return (await fetchPublicDossier('g')).settlement;
}

const SENTENCE = 'of economic activity flows through unofficial channels';
const shadowTown = () => ({
  name: 'Shadow', tier: 'city',
  institutions: [{ name: "Fisher's landing", category: 'economy' }],
  // a VISIBLE power of the guild's name (LL-11 (2)): the row still goes, since it quotes the hidden share
  powerStructure: { factions: [{ faction: "Thieves' Guild", category: 'criminal' }] },
  economicState: {
    incomeSources: [
      { source: 'Fishing', percentage: 85, desc: 'Boats at the landing.' },
      { source: 'Black Market Revenue', percentage: 15, desc: `An estimated 15% ${SENTENCE}: untaxed trade, fencing, and criminal margins.`, isCriminal: true },
    ],
    safetyProfile: { blackMarketCapture: 15, criminalInstitutions: ['Gambling Den'] },
  },
});

describe('6i (b) on 6h\'s two roads: no criminal income row at rest', () => {
  it('anchored: the served record holds the generic criminal row and the capture share, and an UNMARKED gallery share is shown as the same share marked with the default set', async () => {
    const r = served(shadowTown());
    expect(r.economicState.incomeSources.map(x => x.source)).toEqual(['Fishing', 'Black Market Revenue']);
    expect(r.economicState.safetyProfile.blackMarketCapture).toBe(15);
    expect(await unmarkedGalleryPage(shadowTown())).toEqual(await unmarkedGalleryPage(shadowTown(), writeShareVeil({}, [])));
  });

  /** @param {Record<string, any>} e */
  const atRestWithoutTheRow = (e) => {
    // the one row left prints the whole of the rows the page prints (FIGURES, the fifteenth chair's ARM P)
    expect(e.economicState.incomeSources).toEqual([{ source: 'Fishing', percentage: 100, desc: 'Boats at the landing.' }]);
    expect(e.economicState.safetyProfile.blackMarketCapture).toBeUndefined();
    // anchored: the unmarked arm above serves this sentence on the same record
    expect(JSON.stringify(e)).not.toContain(SENTENCE);
  };

  it('the party link: the generic row goes with the capture share, and no sentence quotes the hidden share', async () => {
    atRestWithoutTheRow(await partyLink(shadowTown()));
  });

  it('the campaign map\'s member page: the generic row goes with the capture share, and no sentence quotes the hidden share', async () => {
    atRestWithoutTheRow(await campaignMember(shadowTown()));
  });
});
