/**
 * tests/security/ledgerLeakChronicle.test.js — 6n (LL-15): THE PUBLIC CHRONICLE on the gallery page.
 *
 * `get_gallery_dossier` answers every public row with `chronicle`, the newest 50 lines of the LIVE
 * event log (migration 032; 204 does not touch it); the veil never read it. Through the real
 * client road (`src/lib/gallery.js :: fetchPublicDossier`, the database answer stood in for):
 *   (a) a line naming a house the page hides whole is withheld (LL-7's own matcher over the
 *       projection's own hidden houses: `galleryVeil.js :: veilChronicle`);
 *   (b) a frozen page prints no line applied AFTER its copy was taken (the share's own time);
 *   the anchors: a share made before the veil is shown as the same share marked with the default set
 *   (UNMARKED, SERVER-VEIL 18), and a share with nothing hidden and no freeze prints the chronicle exactly
 *   as before; a house the DM opened keeps its lines.
 * The campaign member page's case is in `ledgerLeakChronicleRoads.test.jsx` (6h's road).
 */
import { describe, it, expect, vi } from 'vitest';

const H = vi.hoisted(() => ({ answer: {} }));
vi.mock('../../src/lib/supabase.js', () => ({
  isConfigured: true,
  supabase: {
    from: () => { throw new Error('rpc only'); },
    rpc: async (fn) => ({ data: H.answer[fn] ?? null, error: null }),
  },
}));

import { fetchPublicDossier } from '../../src/lib/gallery.js';
import { toPublicSafe } from '../../src/domain/display/publicSafe.js';
import { CARD_KINDS, defaultVeilFor, galleryPayloadFor, veilChronicle, writeShareVeil } from '../../src/domain/display/galleryVeil.js';
import { applyEvent } from '../../src/domain/events/applyEvent.js';
import { institutionTargets } from '../../src/domain/events/targetRosters.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';

const json = (v) => JSON.parse(JSON.stringify(v));
const FREEZE = '2026-01-15T00:00:00.000Z';

const town = () => ({
  name: 'Quayside', tier: 'town',
  institutions: [
    { name: 'Smuggling network', category: 'criminal', catalogId: 'inst.smuggling_network' },
    { name: 'Harbour mill', category: 'economy' },
  ],
});
const LOG = [
  { id: 'e1', appliedAt: '2026-01-01T00:00:00.000Z', narrativeSummary: 'The Smuggling network was damaged.', event: { id: 'e1', type: 'DAMAGE_INSTITUTION' } },
  { id: 'e2', appliedAt: '2026-01-02T00:00:00.000Z', narrativeSummary: 'The Harbour mill was damaged.', event: { id: 'e2', type: 'DAMAGE_INSTITUTION' } },
  { id: 'e3', appliedAt: FREEZE, narrativeSummary: 'A storm passed at the hour of the freeze.' },
  { id: 'e4', appliedAt: '2026-02-01T00:00:00.000Z', narrativeSummary: 'A riot broke out.', event: { id: 'e4', type: 'STARTED_RIOT' } },
  { id: 'e5', narrativeSummary: 'An undated rumour spread.' },
];

/** The gallery page of one stored row, by the real client road. */
async function page(data, overrides, chronicle = LOG) {
  H.answer = { get_gallery_dossier: [{ id: 'g1', name: data.name, tier: data.tier, public_slug: 'g', data: toPublicSafe(json(data)), gallery_share_dm: false, gallery_member_overrides: overrides, chronicle: json(chronicle) }] };
  const drawn = await fetchPublicDossier('g');
  // RE-AIMED (CHRONICLE 1, D; the owner's word of 2026-12-23): no shared page serves a chronicle, whatever its answer holds. What a line withholds is asked of the same veil,
  // over the settlement the page draws: the shared map's member reads its lines through it (ledgerLeakChronicleRoads.test.jsx)
  expect(drawn.chronicle).toEqual([]);
  return { ...drawn, chronicle: veilChronicle(drawn.settlement, json(chronicle), drawn.snapshotAt) };
}
const lines = (d) => d.chronicle.map(e => e.narrativeSummary);
const houseAddress = (data, name) => {
  const pub = galleryPayloadFor(data, {});
  const h = pub.institutions.find(x => x.name === name);
  return `card:institution:${CARD_KINDS.institution.idOf(h)}`;
};

describe('6n (a): a chronicle line naming a house the page hides whole is withheld', () => {
  it('a live share at rest: the hidden house is off the page AND out of the chronicle; a shown house keeps its line', async () => {
    const d = await page(town(), writeShareVeil({}, []));
    expect(d.settlement.institutions.map(h => h.name)).toEqual(['Harbour mill']);
    expect(lines(d)).toEqual(LOG.map(e => e.narrativeSummary).filter(l => l !== 'The Smuggling network was damaged.'));
    expect(d.chronicle).toHaveLength(LOG.length - 1);
  });

  it('the DM opened the house: its line is served again (the projection\'s own hidden set, not the criminal class)', async () => {
    const d = await page(town(), writeShareVeil({}, [{ address: houseAddress(town(), 'Smuggling network'), hidden: false }]));
    expect(d.settlement.institutions.map(h => h.name)).toContain('Smuggling network');
    expect(lines(d)).toEqual(LOG.map(e => e.narrativeSummary));
  });

  it('LL-7\'s matcher: whole words, any case', async () => {
    const d = await page(town(), writeShareVeil({}, []), [
      { id: 'c1', narrativeSummary: 'Boats of the SMUGGLING NETWORK sank.' },
      { id: 'c2', narrativeSummary: 'smuggling network: three boats taken.' },
      { id: 'c3', narrativeSummary: 'Nothing of note.' },
    ]);
    expect(lines(d)).toEqual(['Nothing of note.']);
  });

  it('an object the veil never projected withholds nothing by name (the hidden set rides the projection)', () => {
    expect(veilChronicle({ institutions: [] }, json(LOG))).toEqual(LOG);
  });

  it('a real birth, the product\'s own events: each hidden house damaged; no line names one; the rest served', async () => {
    // scripts/deep-profile-generations.mjs :: configForIndex(40), seed rd-40 (the rebuild's plan i = 3 + 37k, k = 1).
    const born = json(generateSettlementPipeline(
      { settType: 'city', culture: 'germanic', monsterThreat: 'plagued', _randomizePriorities: true, tradeRouteAccess: 'random_trade', terrainOverride: 'auto' },
      null, { seed: 'rd-40', customContent: {} },
    ));
    const pub = galleryPayloadFor(born, {});
    const goneIds = new Set(defaultVeilFor(pub).filter(x => x.address.startsWith('card:institution:')).map(x => x.address.slice('card:institution:'.length)));
    const hidden = pub.institutions.filter(h => goneIds.has(String(CARD_KINDS.institution.idOf(h))));
    expect(hidden.length, 'the birth hides a house whole at rest').toBeGreaterThan(0);
    let live = born; const log = [];
    for (const h of hidden) {
      const t = institutionTargets(born).find(o => o.name === h.name) || { id: h.name };
      const r = applyEvent({ settlement: live, systemState: null, event: { id: `d-${log.length}`, type: 'DAMAGE_INSTITUTION', targetId: t.id, payload: {}, cause: 'world_event' }, now: '2026-01-01T00:00:00.000Z' });
      live = json(r.nextSettlement); log.push(json(r.logEntry));
    }
    const r = applyEvent({ settlement: live, systemState: null, event: { id: 'riot', type: 'STARTED_RIOT', targetId: '', payload: {}, cause: 'world_event' }, now: '2026-02-01T00:00:00.000Z' });
    live = json(r.nextSettlement); log.push(json(r.logEntry));
    const named = (l) => hidden.some(h => l.toLowerCase().includes(h.name.toLowerCase()));
    expect(log.map(e => e.narrativeSummary).filter(named).length, 'the product names each house it damaged').toBe(hidden.length);
    const d = await page(live, writeShareVeil({}, []), log);
    expect(lines(d).filter(named)).toEqual([]);
    expect(lines(d)).toEqual([r.logEntry.narrativeSummary]);
  }, 60_000);
});

describe('6n (b): a frozen page prints no line applied after its copy was taken', () => {
  // LL-18 (the chair's ruling E): a line's time is `appliedAt`, else `timestamp`; on a FROZEN page a
  // line with neither is dropped (nothing says it is not later); a LIVE page keeps it.
  it('lines after the freeze leave; at the freeze and before it stay; an undated line leaves', async () => {
    const d = await page(town(), writeShareVeil({}, [], { mode: 'snapshot', at: FREEZE, snapshot: galleryPayloadFor(town(), {}) }));
    expect(d.snapshotAt).toBe(FREEZE);
    expect(lines(d)).toEqual(['The Harbour mill was damaged.', 'A storm passed at the hour of the freeze.']);
  });

  it('a replayed line (appliedAt null) is timed by its timestamp: before the freeze it stays, after it leaves', async () => {
    const log = [
      { id: 'r1', appliedAt: null, timestamp: '2026-01-10T00:00:00.000Z', narrativeSummary: 'A fair was held.' },
      { id: 'r2', appliedAt: null, timestamp: '2026-01-20T00:00:00.000Z', narrativeSummary: 'A fire spread.' },
      { id: 'r3', appliedAt: null, narrativeSummary: 'A replayed line with no time.' },
    ];
    const frozen = await page(town(), writeShareVeil({}, [], { mode: 'snapshot', at: FREEZE, snapshot: galleryPayloadFor(town(), {}) }), log);
    expect(lines(frozen)).toEqual(['A fair was held.']);
    const live = await page(town(), writeShareVeil({}, []), log);
    expect(lines(live)).toEqual(['A fair was held.', 'A fire spread.', 'A replayed line with no time.']);
  });
});

describe('6n (a), the line as the registry PRINTS it (the chair\'s ruling D)', () => {
  it('a hidden house whose name holds a full stop: the product\'s own line about it is withheld', async () => {
    // The registry prints `labelOf(targetId)`: everything after the LAST full stop, first letter
    // raised, underscores to spaces; so "St. Ives smugglers" prints as "Ives smugglers".
    const dotted = { name: 'Quayside', tier: 'town', institutions: [
      { name: 'St. Ives smugglers', category: 'criminal', catalogId: 'inst.smuggling_network' },
      { name: 'Harbour mill', category: 'economy' },
    ] };
    const t = institutionTargets(dotted).find(o => o.name === 'St. Ives smugglers');
    const r = applyEvent({ settlement: json(dotted), systemState: null, event: { id: 'd1', type: 'DAMAGE_INSTITUTION', targetId: t.id, payload: {}, cause: 'world_event' }, now: '2026-01-01T00:00:00.000Z' });
    const printed = r.logEntry.narrativeSummary;
    expect(printed).toBe('The  Ives smugglers was damaged.');
    // anchored: the exact line is pinned just above; this names why the roster matcher alone misses it
    expect(printed, 'the registry does not print the roster name').not.toMatch(/St\. Ives smugglers/);
    const log = [json(r.logEntry), { id: 'e2', appliedAt: '2026-01-02T00:00:00.000Z', narrativeSummary: 'The Harbour mill was damaged.' }];
    const d = await page(json(r.nextSettlement), writeShareVeil({}, []), log);
    expect(d.settlement.institutions.map(h => h.name)).toEqual(['Harbour mill']);
    expect(lines(d)).toEqual(['The Harbour mill was damaged.']);
  });

  it('a hidden house that carries an id: the registry prints the id\'s label, and that line is withheld too', async () => {
    const keyed = { name: 'Quayside', tier: 'town', institutions: [
      { id: 'inst.thieves_guild', name: 'The Quiet Hand', category: 'criminal', catalogId: 'thieves_guild_chapter' },
      { name: 'Harbour mill', category: 'economy' },
    ] };
    const t = institutionTargets(keyed).find(o => o.name === 'The Quiet Hand');
    expect(t.id).toBe('inst.thieves_guild');
    const r = applyEvent({ settlement: json(keyed), systemState: null, event: { id: 'd1', type: 'DAMAGE_INSTITUTION', targetId: t.id, payload: {}, cause: 'world_event' }, now: '2026-01-01T00:00:00.000Z' });
    expect(r.logEntry.narrativeSummary).toMatch(/Thieves guild/);
    const d = await page(json(r.nextSettlement), writeShareVeil({}, []), [json(r.logEntry)]);
    expect(d.settlement.institutions.map(h => h.name)).toEqual(['Harbour mill']);
    expect(lines(d)).toEqual([]);
  });
});

describe('6n (c): the party link', () => {
  it('answers no chronicle at all (get_unlisted_dossier returns none): nothing to withhold there', async () => {
    H.answer = { get_gallery_dossier: [], get_unlisted_dossier: { id: 'u1', name: 'Quayside', tier: 'town', slug: 'party', unlisted: true, dossier: toPublicSafe(json(town())) } };
    const d = await fetchPublicDossier('party');
    expect(d.unlisted).toBe(true);
    expect(d.chronicle).toEqual([]);
  });
});

describe('6n: the anchors (nothing to withhold, nothing changes)', () => {
  it('a share made before the veil (no mark) is shown, its chronicle with it, as the same share marked with the default set', async () => {
    const d = await page(town(), {});
    expect(d).toEqual(await page(town(), writeShareVeil({}, [])));
  });
  it('a live share with nothing hidden and no freeze prints the chronicle exactly as before', async () => {
    const plain = { name: 'Mill', tier: 'town', institutions: [{ name: 'Harbour mill', category: 'economy' }] };
    const d = await page(plain, writeShareVeil({}, []));
    expect(d.chronicle).toEqual(LOG);
  });
});
