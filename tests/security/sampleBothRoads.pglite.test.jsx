/** @vitest-environment jsdom */
/**
 * sampleBothRoads.pglite.test.jsx: A SAMPLE'S PAGE IS ONE PAGE, FROM THE SERVER'S ROW OR FROM ITS OWN RECORD (SAMPLE WORDS I, 2026-12-25; lib/sampleDossier.js).
 * From one record (src/data/samples/<name>.record.json) the page is made along both roads, the server's on the hosted chain
 * (hostedDefaultHarness.js): what the settlement's pages are handed is held together field for field, with the marks of what was withheld, and every
 * page is drawn from both and compared line for line; and the Gallery's page of the two differs only by what a row alone has.
 */
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, waitFor, within } from '@testing-library/react';
import { bootHostedChain } from './hostedDefaultHarness.js';

vi.mock('../../src/lib/supabase.js', () => ({ isConfigured: false, supabase: null }));
import { useStore } from '../../src/store/index.js';
import { preloadCampaignRuntimeForStore } from '../../src/store/campaignRuntimeBridge.js';
import { TAB_GROUPS } from '../../src/components/OutputContainer.jsx';
import PublicDossierView from '../../src/components/PublicDossierView.jsx';
import GalleryDetail from '../../src/components/gallery/GalleryDetail.jsx';
import { fetchPublicDossier } from '../../src/lib/gallery.js';
import { veilGroupingsOf, writeShareVeil } from '../../src/domain/display/galleryVeil.js';
import { EVERY_SAMPLE } from '../../src/data/sampleSettlements.js';
import { SAMPLE_LISTING } from '../../src/data/samples/listing.js';
import { readRecord, slugOf } from '../../scripts/sample-records.mjs';
import { loadVoices } from '../../src/components/primitives/CardVoice.jsx';
import { loadPowerSays } from '../../src/lib/powerSays.js';

/** Every sample has an owner of its own: a free account holds three settlements, and there are four samples. @param {number} i */
const ownerOf = (i) => `27000000-0000-4000-8000-${String(i + 1).padStart(12, '0')}`;
/** @type {any} */ let db;
const q = async (/** @type {string} */ sql, /** @type {any[]} */ args = []) => (await db.query(sql, args)).rows;
const as = async (/** @type {string} */ role, /** @type {string} */ uid, /** @type {string} */ sql, /** @type {any[]} */ args) => {
  await db.exec(`set test.uid = '${uid}'; set request.jwt.claim.role = '${role}'; set role ${role};`);
  try { return await q(sql, args); } finally { await db.exec('reset role; reset request.jwt.claim.role; reset test.uid;'); }
};
/** @type {Map<string, { served: any, own: any }>} */ const roads = new Map();

beforeAll(async () => {
  window.scrollTo = () => {};
  await preloadCampaignRuntimeForStore(useStore);
  await loadVoices(); // the lines of the people, and of the powers, are fetched by the first page drawn: here, so that both roads print them
  await loadPowerSays();
  ({ db } = await bootHostedChain());
  for (const [i, sample] of EVERY_SAMPLE.entries()) {
    const OWNER = ownerOf(i);
    await q('insert into auth.users (id, email) values ($1, $2)', [OWNER, `owner${i + 1}@example.test`]);
    const record = readRecord(sample);
    const { summary, description, tags } = SAMPLE_LISTING[slugOf(sample)];
    const id = `27000000-0000-4000-8000-${String(i + 10).padStart(12, '0')}`;
    await q(`insert into public.settlements (id, user_id, name, tier, data, gallery_importable, gallery_share_dm, gallery_member_overrides,
      gallery_summary, gallery_description, gallery_tags) values ($1, $2, $3, $4, $5::jsonb, true, true, $6::jsonb, $7, $8, $9)`,
      [id, OWNER, record.name, record.tier, JSON.stringify(record), JSON.stringify(writeShareVeil({}, [])), summary, description, tags]);
    await as('authenticated', OWNER, 'select public.publish_settlement($1)', [id]);
    await as('authenticated', OWNER, 'select public.update_shared_page($1)', [id]);
    const [{ public_slug: made }] = await q('select public_slug from public.settlements where id = $1', [id]);
    const [{ d }] = await as('anon', '', 'select to_jsonb(d) as d from public.get_gallery_dossier($1) d', [made]);
    roads.set(sample.id, { served: await fetchPublicDossier(null, { answer: d }), own: await fetchPublicDossier(slugOf(sample)) });
  }
}, 300_000);
afterAll(async () => { await db?.close(); });

const EACH = EVERY_SAMPLE.map((s) => /** @type {[string, string]} */ ([s.name, s.id]));
/**
 * WHERE THE TWO RECORDS DIFFER, and it is printed nowhere: where a house of crime is withheld (Black Crag), the server also sets the kinds of crime that
 * house alone gave to false (225 :: _closed_houses_cut) and leaves the bare shape of a withheld house on a person's card, which this side takes away whole.
 * A reader's page takes its composed sentences ready made from the record, so no page asks either.
 */
const BOOKKEEPING = [/^economicState\.(?:safetyProfile\.)?compound\.inst\.has(?:CriminalInst|ThievesGuild|BlackMarket|Smuggling|GangInfra)$/, /^npcs\.\d+\.institution$/];
/** The places where two records differ. @param {any} a @param {any} b @param {string} [at] @returns {string[]} */
const differ = (a, b, at = '') => (a && b && typeof a === 'object' && typeof b === 'object'
  ? [...new Set([...Object.keys(a), ...Object.keys(b)])].flatMap((k) => differ(a[k], b[k], at ? `${at}.${k}` : k))
  : JSON.stringify(a) === JSON.stringify(b) ? [] : [at]);
const TABS = [...TAB_GROUPS.summary.tabs, ...TAB_GROUPS.systems.tabs, ...TAB_GROUPS.world.tabs];
/** One page of a dossier: every element that holds a word of its own; null where the dossier has no such page. @param {any} dossier @param {string} tab */
async function linesOf(dossier, tab) {
  history.replaceState(null, '');
  const { container } = render(<PublicDossierView dossier={dossier} showHeader={false} rail={{ arrive: tab, visit: { acts: [] } }} />);
  const panel = () => /** @type {HTMLElement} */ (container.querySelector('[role="tabpanel"]'));
  await waitFor(() => { if (!panel()?.textContent || container.querySelector('[aria-busy=true]')) throw new Error(`waiting for ${tab}`); }, { timeout: 20_000 });
  await act(async () => { await new Promise((r) => setTimeout(r, 10)); });
  const there = panel().id === `sf-panel-${tab}`;
  const lines = [...panel().querySelectorAll('*')].filter((e) => [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent?.trim())).map((e) => String(e.textContent));
  cleanup();
  return there ? lines : null;
}

describe('the two roads to a sample\'s page', () => {
  it.each(EACH)('%s: the settlement its pages are drawn from is the same, field for field, and so is what was withheld', (_, id) => {
    const { served, own } = /** @type {any} */ (roads.get(id));
    expect(Object.keys(served.settlement).length, 'positive control').toBeGreaterThan(20);
    expect(own.settlement.id, 'the id that a line may be picked by').toBe(served.settlement.id);
    expect(differ(own.settlement, served.settlement).filter((at) => !BOOKKEEPING.some((known) => known.test(at)))).toEqual([]);
    expect([...(veilGroupingsOf(own.settlement) ?? [])].sort()).toEqual([...(veilGroupingsOf(served.settlement) ?? [])].sort());
    for (const part of ['name', 'tier', 'ownWords', 'shareDm', 'chronicle', 'description', 'tags', 'imageUrl', 'imageAlt']) expect(own[part], part).toEqual(served[part]);
  });

  it.each(EACH)('%s: every page of it says the same, line for line', async (_, id) => {
    const { served, own } = /** @type {any} */ (roads.get(id));
    let pages = 0;
    for (const tab of TABS) {
      const [fromServer, fromRecord] = [await linesOf(served, tab), await linesOf(own, tab)];
      expect(fromRecord, tab).toEqual(fromServer);
      if (fromServer) pages += 1;
    }
    expect(pages, 'positive control: the pages were drawn').toBeGreaterThan(12);
  }, 300_000);

  it.each(EACH)('%s: the Gallery\'s page of it says the same, less what only a row has', async (_, id) => {
    const { served, own } = /** @type {any} */ (roads.get(id));
    /** @param {any} dossier */
    const page = async (dossier) => {
      history.replaceState(null, '');
      const { container } = render(<GalleryDetail {.../** @type {any} */ ({ dossier, loading: false, error: null, onBack: () => {}, auth: { user: null } })} />);
      await waitFor(() => { if (!document.getElementById('sf-panel-overview')?.textContent || document.querySelector('[aria-busy=true]')) throw new Error('waiting'); }, { timeout: 15_000 });
      const said = { bar: String(container.querySelector('.lk-db')?.textContent), overview: String(document.getElementById('sf-panel-overview')?.textContent), all: String(container.textContent), described: '' };
      // the last tab: what the Gallery lists it with
      await act(async () => { fireEvent.click(within(container).getAllByRole('tab', { name: 'Community' })[0]); });
      await act(async () => { fireEvent.click(/** @type {HTMLElement} */ (document.getElementById('sf-tab-community_description'))); });
      said.described = String(document.getElementById('sf-panel-community_description')?.textContent);
      cleanup();
      return said;
    };
    const [fromServer, fromRecord] = [await page(served), await page(own)];
    expect(fromRecord.overview).toBe(fromServer.overview);
    expect(fromServer.bar.startsWith(fromRecord.bar), 'the bar less its end').toBe(true);
    expect(fromServer.all).toMatch(/0 views/);
    expect(fromServer.all).toMatch(/Report/);
    expect(fromRecord.described).toBe(fromServer.described);
    expect(fromRecord.described).toContain(own.description.replace(/<[^>]*>/g, ''));
    expect(fromRecord.all).not.toMatch(/views|comments?\b|Shared \d|Report|Import|\bLike\b/);
  }, 60_000);
});
