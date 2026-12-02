/** @vitest-environment jsdom */
/**
 * tests/security/ledgerLeakChronicleRoads.test.jsx — 6n (LL-15) ON 6h's CAMPAIGN ROAD.
 *
 * DELETE THIS FILE IF 6h IS REVERTED (it goes with 6n's member-page commit, which is reverted
 * first). A shared campaign map's member page (`src/components/gallery/CampaignWorldView.jsx`,
 * rendered) is the gallery page at rest by 6h (`src/lib/gallery.js :: atRestDossier`); 6n hands
 * its chronicle through the same door, so a line naming a house the page hides whole is withheld
 * there too (the reader's F8: "The Thieves' guild (powerful) was damaged." was the only view of 18
 * that named it). 6n's own rule is held without this file by `ledgerLeakChronicle.test.js`.
 */
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, fireEvent, cleanup } from '@testing-library/react';

const H = vi.hoisted(() => ({ captured: null }));
vi.mock('../../src/lib/supabase.js', () => ({
  isConfigured: true,
  supabase: { from: () => { throw new Error('rpc only'); }, rpc: async () => ({ data: null, error: null }) },
}));
vi.mock('../../src/components/PublicDossierView.jsx', () => ({
  default: (props) => { H.captured = props.dossier; return null; },
}));

import CampaignWorldView from '../../src/components/gallery/CampaignWorldView.jsx';
import { toPublicSafe } from '../../src/domain/display/publicSafe.js';

afterEach(cleanup);
const json = (v) => JSON.parse(JSON.stringify(v));

async function memberPage(town, chronicle) {
  H.captured = null;
  const detail = { slug: 'realm', name: 'Realm', kind: 'map_with_campaign', mapState: {},
    members: [{ old_id: 'm1', name: town.name, tier: town.tier, public_slug: null, settlement: toPublicSafe(json(town)), chronicle: json(chronicle) }] };
  const view = render(<CampaignWorldView detail={detail} />);
  fireEvent.click(view.getByRole('button', { name: /^Open the dossier for / }));
  await vi.waitFor(() => { if (!H.captured) throw new Error('the member page has not opened'); });
  return H.captured;
}

describe('6n on the campaign member page (6h\'s road)', () => {
  it('a line naming a house the member page hides whole is withheld; the others are served', async () => {
    const town = { name: 'Eldfoss', tier: 'city', institutions: [
      { name: "Thieves' guild (powerful)", category: 'criminal', catalogId: 'thieves_guild_chapter' },
      { name: 'Harbour mill', category: 'economy' },
    ] };
    const d = await memberPage(town, [
      { id: 'e1', appliedAt: '2026-01-01T00:00:00.000Z', narrativeSummary: "The Thieves' guild (powerful) was damaged." },
      { id: 'e2', appliedAt: '2026-01-02T00:00:00.000Z', narrativeSummary: 'The Harbour mill was damaged.' },
      { id: 'e3', appliedAt: '2026-02-01T00:00:00.000Z', narrativeSummary: 'A riot broke out.' },
    ]);
    expect(d.settlement.institutions.map(h => h.name)).toEqual(['Harbour mill']);
    expect(d.chronicle.map(e => e.narrativeSummary)).toEqual(['The Harbour mill was damaged.', 'A riot broke out.']);
  });

  it('a member with nothing hidden prints its chronicle exactly as served', async () => {
    const log = [{ id: 'e1', appliedAt: '2026-01-01T00:00:00.000Z', narrativeSummary: 'The Harbour mill was damaged.', event: { id: 'e1', type: 'DAMAGE_INSTITUTION' } }];
    const d = await memberPage({ name: 'Mill', tier: 'town', institutions: [{ name: 'Harbour mill', category: 'economy' }] }, log);
    expect(d.chronicle).toEqual(log);
  });
});
