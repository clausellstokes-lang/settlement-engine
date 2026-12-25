/**
 * publicPayloadVeilTotality.test.js — THE VEIL COVERS THE WHOLE PAYLOAD, NOT ONE FIELD
 * (DESIGN_PROFILE_IMAGE.md §9, VEIL mode; the one-resolver law).
 *
 * WHY THIS PIN EXISTS — the defect it was written from, stated plainly so nobody
 * re-derives it. `toPublicSafe` veiled the settlement it projected, and a comment in
 * that module claimed the gallery dossier read and the world export "both already flow
 * through this one function, so veiling here covers both by construction". They did
 * not. Each of those payload builders HOISTED a raw display name beside the projected
 * settlement — `row.name` in lib/gallery.js, the member/realm names in lib/worldExport.js
 * — and the raw sibling is the one the page actually renders (GalleryDetail's
 * `{dossier.name || dossier.settlement?.name}`: the veiled copy was only the FALLBACK).
 * One export payload therefore carried the SAME string veiled in one field and plain in
 * its sibling. The veil was not missing; its SEAM was in the wrong place.
 *
 * WHY THE PIN IS SHAPED LIKE THIS. A pin that checked the three known fields would be
 * satisfied by the fix and silent about the fourth field somebody adds next month —
 * which is the entire failure mode, since the bug was never "we forgot to veil", it was
 * "we veiled at a seam a new field can be added outside of". So the fixture stamps a
 * flagged vector term into EVERY string-bearing input of every public payload builder
 * and asserts the SERIALIZED payload carries ZERO plain occurrences. A newly hoisted raw
 * field inherits the term from the fixture and reds this file on arrival.
 *
 * NON-VACUITY. An absence assertion over a payload is worthless if the payload is empty
 * or the fixture never carried the term (this repo has bitten itself on exactly that —
 * the vacuous-absence-pin class). Every case therefore asserts THREE things: the raw
 * input really does carry the term (the fixture is live), the output carries the veil
 * MARK (text genuinely flowed through and was masked, not dropped), and only then that
 * the output carries zero plain occurrences.
 *
 * IDENTIFIERS ARE VEILED TOO, deliberately — see `veilPublicPayload`'s contract in
 * src/domain/display/publicSafe.js. The two identifiers that round-trip to the server
 * (`public_slug`, the row `id`) cannot carry a flaggable token by construction, and
 * masking the rest keeps both sides of an in-payload join matching, because the mask is
 * deterministic.
 *
 * @enforced-by src/domain/display/publicSafe.js (veilPublicPayload)
 */
import { describe, expect, test, vi, afterEach } from 'vitest';

vi.mock('../../src/lib/supabase.js', () => ({
  supabase: { from: vi.fn(), rpc: vi.fn(() => Promise.resolve({ data: [], error: null })) },
  isConfigured: true,
}));

import { supabase } from '../../src/lib/supabase.js';
import {
  fetchPublicDossier, atRestDossier, fetchDossierForImport, fetchMyGallery, fetchGalleryReports,
} from '../../src/lib/gallery.js';
import { buildWorldExport } from '../../src/lib/worldExport.js';
import { toPublicSafe, veilPublicPayload } from '../../src/domain/display/publicSafe.js';
import { PLAIN_COUNCIL } from '../../src/domain/seat/readerFace.js';
import { VEIL_MARK } from '../../src/lib/civility.js';
import { TERMS } from '../../src/data/civilityLists.js';

afterEach(() => vi.clearAllMocks());

/**
 * The flagged token every fixture carries. Read from the SHARED list rather than
 * spelled inline, so retiring a term from the guard cannot leave a dead pin behind
 * that passes because its literal no longer means anything.
 */
const TERM = TERMS[0];

/** How many plain (unveiled) occurrences of the term a serialized value carries. */
function plainOccurrences(value) {
  const json = JSON.stringify(value) || '';
  return json.split(TERM).length - 1;
}

/**
 * The three-part assertion every builder gets. `raw` is the builder's INPUT, so the
 * fixture's own liveness is proved rather than assumed.
 */
function expectFullyVeiled(label, raw, payload) {
  expect(plainOccurrences(raw), `${label}: the FIXTURE must carry the term, or this pin proves nothing`).toBeGreaterThan(0);
  expect(JSON.stringify(payload), `${label}: text must have flowed through the veil, not been dropped`).toContain(VEIL_MARK);
  expect(plainOccurrences(payload), `${label}: public payload carries a PLAIN flagged term`).toBe(0);
}

/** A settlement whose every string-bearing field carries the term. */
const flaggedSettlement = () => ({
  id: `stl.port_of_${TERM}`,
  name: `Port of ${TERM}`,
  tier: 'town',
  thesis: `A ${TERM} of a town.`,
  dailyLife: `Nobody says ${TERM} in the square.`,
  settlementReason: `Founded by ${TERM}-cutters.`,
  coherenceNotes: `The ${TERM} note that is nonetheless public.`,
  history: { founding: `Settled by ${TERM}-cutters.`, currentTensions: [`The ${TERM} tithe.`] },
  npcs: [{
    id: `npc.borin_${TERM}_ab12`,
    name: `Borin the ${TERM}`,
    role: `${TERM}-reeve`,
    personality: `Gruff as ${TERM}`,
    goal: `To ruin that ${TERM} of a magistrate`,
    secret: `He is the ${TERM} in the old war`,
    plotHooks: [`The reeve wants that ${TERM} gone`],
  }],
  factions: [{ name: `The ${TERM} Guild`, members: [{ id: 'npc.borin', name: `Borin the ${TERM}`, role: 'reeve' }] }],
});

/** A gallery row whose every string column carries the term. */
const flaggedRow = () => ({
  id: '11111111-1111-1111-1111-111111111111',
  public_slug: 'a1b2c3d4e5f6',
  name: `Port of ${TERM}`,
  tier: 'town',
  data: flaggedSettlement(),
  gallery_description: `<p>A ${TERM} of a town.</p>`,
  gallery_image_alt: `A ${TERM} on the quay`,
  gallery_tags: ['coastal'],
  gallery_realm_arc_summary: `The realm turned ${TERM} in the third age.`,
  published_at: '2026-01-01',
  updated_at: '2026-01-02',
  view_count: 3,
  culture: `${TERM}-folk`,
  government_type: `A ${TERM} of a council`,
  primary_resource: `${TERM}-weed`,
  chronicle: [{
    id: 'evt-1',
    appliedAt: '2026-02-03T00:00:00Z',
    narrativeSummary: `A ${TERM} of a tremor damaged the granary.`,
    event: { id: 'evt-1', type: 'natural_disaster', cause: 'world_event' },
  }],
});

/** Queue the four RPC responses fetchPublicDossier makes for one dossier row. */
function queueDossierRow(row, moreByCreator = []) {
  supabase.rpc
    .mockResolvedValueOnce({ data: [row], error: null })                              // get_gallery_dossier
    .mockResolvedValueOnce({ data: null, error: null })                               // bump_public_view
    .mockResolvedValueOnce({ data: [{ net_votes: 0, voted: false }], error: null })    // vote state
    .mockResolvedValueOnce({ data: [], error: null })                                 // reaction state
    .mockResolvedValueOnce({ data: moreByCreator, error: null });                     // more by creator
}

describe('the public-payload veil seam — totality', () => {
  test('buildWorldExport (player variant) carries ZERO plain occurrences', () => {
    const world = {
      name: `Realm of ${TERM}`,
      settlements: [{ id: `save.port_of_${TERM}`, name: `Port of ${TERM}`, settlement: flaggedSettlement() }],
    };
    expectFullyVeiled('world export / player', world, buildWorldExport(world, { variant: 'player' }));
  });

  test('buildWorldExport (dm variant) carries ZERO plain occurrences', () => {
    const world = {
      name: `Realm of ${TERM}`,
      seed: 'seed-1',
      settlements: [{ id: `save.port_of_${TERM}`, name: `Port of ${TERM}`, settlement: flaggedSettlement() }],
    };
    expectFullyVeiled('world export / dm', world, buildWorldExport(world, { variant: 'dm' }));
  });

  test('the export veils the HOISTED names, not only the projected dossier', () => {
    // The precise regression: before the seam moved, `settlements[].name` and
    // `realm.name` were plain while `settlements[].dossier.name` beside them was
    // veiled. Assert the hoisted fields directly, so a re-regression names itself.
    const world = {
      name: `Realm of ${TERM}`,
      settlements: [{ id: 'save.a', name: `Port of ${TERM}`, settlement: flaggedSettlement() }],
    };
    const out = buildWorldExport(world, { variant: 'player' });
    expect(out.realm.name).toBe(`Realm of ${VEIL_MARK}`);
    expect(out.settlements[0].name).toBe(`Port of ${VEIL_MARK}`);
    expect(out.settlements[0].name).toBe(out.settlements[0].dossier.name);
  });

  test('an in-payload join still matches after veiling (ids masked identically)', () => {
    // Veiling identifiers is safe ONLY because the mask is deterministic: the same raw
    // id must veil to the same string wherever it appears, or a consumer joining the
    // export's sections would silently find nothing.
    const settlement = flaggedSettlement();
    const world = { name: 'Realm', settlements: [{ id: settlement.id, name: 'Port', settlement }] };
    const out = buildWorldExport(world, { variant: 'player' });
    expect(out.settlements[0].id).toBe(out.settlements[0].dossier.id);
    expect(out.settlements[0].id).toContain(VEIL_MARK);
  });

  test('fetchPublicDossier carries ZERO plain occurrences (incl. the chronicle column)', async () => {
    const row = flaggedRow();
    queueDossierRow(row, [flaggedRow()]);
    const { beside, ...page } = await fetchPublicDossier('a1b2c3d4e5f6');
    // The side facts come after the page and on their own (a failed one keeps no settlement from opening): the page is held to the veil, and what follows with it.
    const dossier = Object.assign({}, page, ...await Promise.all(beside));
    expectFullyVeiled('public dossier', row, dossier);
    // The chronicle rides a SEPARATE server-projected column that deliberately does not
    // route through toPublicSafe — before the seam moved it was unveiled prose sitting
    // beside a veiled settlement body. The payload boundary covers it without the
    // chronicle needing its own rule.
    // RE-AIMED (CHRONICLE 1, D; the owner's word of 2026-12-23): no shared page serves a chronicle; the shared map's member, which keeps it, is veiled there
    expect(dossier.chronicle).toEqual([]);
    expect(atRestDossier(row).chronicle[0].narrativeSummary).toContain(VEIL_MARK);
    // The nested more-by-creator tiles are veiled too (a tile is its own builder; the
    // outer seam re-walking them must be a no-op, never a double mask).
    expect(dossier.moreByCreator[0].name).toBe(`Port of ${VEIL_MARK}`);
  });

  test('the routing identifiers survive the veil verbatim', async () => {
    // The slug and row id must reach the server byte-intact or the page cannot be
    // fetched. They are safe by construction (12 hex chars from _make_public_slug,
    // and a uuid), and this pin holds that assumption honest.
    const row = flaggedRow();
    queueDossierRow(row);
    const dossier = await fetchPublicDossier('a1b2c3d4e5f6');
    expect(dossier.slug).toBe(row.public_slug);
    expect(dossier.id).toBe(row.id);
  });

  test('fetchDossierForImport carries ZERO plain occurrences (§9 IMPORT PAYLOAD)', async () => {
    const row = { id: 'row-1', name: `Port of ${TERM}`, tier: 'town', data: flaggedSettlement() };
    supabase.rpc.mockResolvedValueOnce({ data: [row], error: null });
    expectFullyVeiled('import payload', row, await fetchDossierForImport('a1b2c3d4e5f6'));
  });

  test('gallery listing tiles carry ZERO plain occurrences', async () => {
    const rows = [flaggedRow(), flaggedRow()];
    supabase.rpc.mockResolvedValueOnce({ data: rows, error: null });
    expectFullyVeiled('my-gallery tiles', rows, await fetchMyGallery());
  });

  test('toPublicSafe carries ZERO plain occurrences in BOTH modes', () => {
    const settlement = flaggedSettlement();
    expectFullyVeiled('toPublicSafe default', settlement, toPublicSafe(settlement));
    expectFullyVeiled('toPublicSafe full', settlement, toPublicSafe(settlement, { full: true }));
  });

  test('the ADMIN report queue is exempt — moderators read the report verbatim', async () => {
    // The deliberate exemption, pinned so it cannot be "fixed" into a leak of the
    // opposite kind: masking a report would blind the backstop lane the civility
    // guard's own header names as its second layer.
    supabase.rpc.mockResolvedValueOnce({
      data: [{ report_id: 'r1', settlement_id: 's1', settlement_name: `Port of ${TERM}`, report_body: `they named it ${TERM}` }],
      error: null,
    });
    const reports = await fetchGalleryReports();
    expect(reports[0].name).toBe(`Port of ${TERM}`);
    expect(reports[0].body).toBe(`they named it ${TERM}`);
  });
});

describe('the seam itself — negative controls', () => {
  test('the pin FIRES on an unveiled payload (the shape the defect had)', () => {
    // The control that makes every assertion above meaningful: reconstruct the OLD
    // shape — a veiled sub-object with a raw name hoisted beside it — and prove
    // plainOccurrences catches it. Without this, a bug in the detector would make the
    // whole file pass vacuously.
    const settlement = flaggedSettlement();
    const asShippedBroken = { name: settlement.name, dossier: toPublicSafe(settlement) };
    expect(plainOccurrences(asShippedBroken)).toBeGreaterThan(0);
    expect(plainOccurrences(veilPublicPayload(asShippedBroken))).toBe(0);
  });

  test('veilPublicPayload is idempotent — a second pass masks nothing further', () => {
    // Payload builders nest (tiles inside a dossier), so the seam runs over already
    // veiled values. If the mark itself were flaggable, nesting would corrupt text.
    const once = veilPublicPayload(toPublicSafe(flaggedSettlement()));
    expect(veilPublicPayload(once)).toBe(once);
  });

  test('clean text is returned by IDENTITY, so the seam costs nothing on the common path', () => {
    const clean = { name: 'Ashfen', npcs: [{ id: 'npc.borin', name: 'Borin', role: 'Reeve' }] };
    expect(veilPublicPayload(clean)).toBe(clean);
  });
});

// ── THE PUBLIC PROSE PROJECTION'S LEAK ARM (STYLE-RULINGS-2 B10(a); SW-B7b item 8, PUBLIC-VEIL's law) ──
// The save ships the owner's player-view desk draws as TEXT (`data.publicProse`). On the twelve fixture towns,
// stamped as the save stamps them and projected as the shared page projects them: no NPC secret or goal, no
// `_seed` (key or value), and no HIDDEN power's name survives in the projected text. The hidden power is planted on
// the power whose name the shipped text speaks, so the masking arm is anchored, never vacuous.
describe('the public prose projection carries no private text (SW-B7b)', async () => {
  const { birth, ensureLaws } = await import('../../scripts/audit/soak-review/corpus.mjs');
  const { composePublicProse } = await import('../../src/components/new/publicProseCompose.js');
  const { withPublicProse } = await import('../../src/domain/display/publicProse.js');
  await ensureLaws();
  const { generateSettlementPipeline } = await import('../../src/generators/generateSettlementPipeline.js');
  // the older law, for whose saved settlements the rule was written; the settlements of today are read in the last case
  const towns = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((i) => { const b = birth(i); return { i, today: b.settlement, owner: generateSettlementPipeline({ ...b.config, _seatLawVersion: 2 }, null, { seed: b.seed }) }; });

  /** The plain council's own names: a page prints one of them for every hidden holder of the seat, so it hides nothing by itself. */
  const PLAIN = new Set([...Object.values(PLAIN_COUNCIL), 'Elders', 'Officials']);
  const hiding = (owner, row) => ({ ...owner, powerStructure: { ...owner.powerStructure, factions: owner.powerStructure.factions.map((f) => (f === row ? { ...f, hidden: true } : f)) } });
  const pageProse = (rec) => JSON.stringify(toPublicSafe(withPublicProse(rec, composePublicProse(rec))).publicProse);

  test.each(towns.map(({ i }) => [i]))('soak1k-%i: no secret, goal, seed or hidden power name in the shipped text', (i) => {
    const owner = towns.find((t) => t.i === i).owner;
    const shippedText = JSON.stringify(composePublicProse(owner));
    const spoken = (owner.powerStructure?.factions || []).find((f) => f?.faction && !PLAIN.has(f.faction) && shippedText.includes(f.faction));
    const planted = spoken ? hiding(owner, spoken) : owner;
    const projected = JSON.stringify(toPublicSafe(withPublicProse(planted, composePublicProse(planted))).publicProse);
    expect(projected.length).toBeGreaterThan(100);
    expect(projected.includes('"_seed"')).toBe(false); // anchored: the projection is non-empty (above)
    if (owner._seed) expect(projected.includes(String(owner._seed))).toBe(false); // anchored: same non-empty projection
    for (const npc of owner.npcs || []) {
      for (const field of ['secret', 'goal']) {
        const text = typeof npc?.[field] === 'string' ? npc[field] : '';
        if (text.length >= 12) expect(projected.includes(text), `npcs[].${field}`).toBe(false); // anchored: non-empty projection
      }
    }
    // anchored: the unplanted shipped text speaks this name (the `spoken` find above)
    if (spoken) expect(projected.includes(spoken.faction)).toBe(false);
    else {
      // the plain council alone is spoken of: a hidden holder of another kind is told by that same name
      const plain = owner.powerStructure.factions.find((f) => f.isGoverning);
      const other = JSON.parse(JSON.stringify(owner).split(plain.faction).join('Night Court'));
      const page = pageProse(hiding(other, other.powerStructure.factions.find((f) => f.isGoverning)));
      const council = plain.faction;
      expect([page, projected].map((x) => [x.includes(council), x.includes('Night Court')])).toEqual([[true, false], [true, false]]);
    }
  });

  test('a shipped sentence naming a HIDDEN power is masked on the way out (the whole-projection mask covers publicProse)', () => {
    const ofAnother = (o) => (o.powerStructure?.factions || []).find((f) => f?.faction && !PLAIN.has(f.faction));
    const { owner } = towns.find((t) => ofAnother(t.owner));
    const power = ofAnother(owner);
    expect(power).toBeTruthy();
    const line = `The town answers to ${power.faction} in all but name.`;
    const planted = {
      ...owner,
      powerStructure: {
        ...owner.powerStructure,
        factions: owner.powerStructure.factions.map((f) => (f === power ? { ...f, hidden: true } : f)),
      },
      publicProse: { v: 'pp-1', blocks: { 'general:overview': { situationLine: line } } },
    };
    const shown = JSON.stringify(toPublicSafe({ ...planted, powerStructure: owner.powerStructure }).publicProse);
    expect(shown).toContain(power.faction); // the control: unhidden, the name prints
    const projected = JSON.stringify(toPublicSafe(planted).publicProse);
    expectAbsentWithAnchorText(projected, power.faction, 'in all but name');
    // a settlement of today: every power but the plain council's own, whose name is what the page prints for a hidden holder
    const told = towns.flatMap(({ today }) => today.powerStructure.factions.filter((f) => !PLAIN.has(f.faction)).map((f) => {
      const ps = { ...today.powerStructure, factions: today.powerStructure.factions.map((x) => (x === f ? { ...x, hidden: true } : x)) };
      const prose = { v: 'pp-1', blocks: { 'general:overview': { situationLine: `The town answers to ${f.faction} in all but name.` } } };
      const text = JSON.stringify(toPublicSafe({ ...today, powerStructure: ps, publicProse: prose }).publicProse);
      return [text.includes('in all but name'), text.includes(f.faction)].join(' ');
    }));
    expect([...new Set(told)]).toEqual(['true false']);
  });
});

describe('the veil drops a shipped rung whose block address is hidden (SW-B7b item 2)', async () => {
  const { birth, ensureLaws } = await import('../../scripts/audit/soak-review/corpus.mjs');
  const { composePublicProse } = await import('../../src/components/new/publicProseCompose.js');
  const { withPublicProse, publicProseOf } = await import('../../src/domain/display/publicProse.js');
  const { applyVeil } = await import('../../src/domain/display/galleryVeil.js');
  await ensureLaws();
  const sentences = (v) => {
    const out = [];
    const walk = (x) => { if (typeof x === 'string') { if (x.split(' ').length >= 6) out.push(x); } else if (x && typeof x === 'object') Object.values(x).forEach(walk); };
    walk(v);
    return out;
  };
  /** @type {Array<[string, string, (p: any) => unknown]>} the block address and the shipped text it covers */
  const COVERED = [
    ['block:defense.criminalStructure', 'defense:criminal', (p) => publicProseOf(p, 'defense:criminal')],
    ['block:power.criminalUnderside', 'power:desk', (p) => {
      const d = /** @type {any} */ (publicProseOf(p, 'power:desk')) || {};
      return [d.legitimacyReading, d.captureReading, d.operationReading, d.gmAdvisory];
    }],
  ];
  for (const [address, site, covered] of COVERED) {
    test(`${address} hides ${site}'s rungs on the twelve, and nothing else`, () => {
      let hits = 0;
      for (const i of [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]) {
        const owner = birth(i).settlement;
        const projected = toPublicSafe(withPublicProse(owner, composePublicProse(owner)));
        const lines = sentences(covered(applyVeil(projected, [])));
        if (!lines.length) continue;
        hits += 1;
        const veiled = applyVeil(projected, [address]);
        const text = JSON.stringify(veiled.publicProse);
        // anchored: the unveiled projection of this same town ships these lines (above), and the
        // veiled one still carries the other sites (the general desk's overview group)
        expect(text).toContain('general:overview');
        for (const line of lines) expect(text.includes(line), `${address}: ${line.slice(0, 40)}`).toBe(false);
      }
      expect(hits, `${site} ships on none of the twelve, so this arm would be vacuous`).toBeGreaterThan(0);
    });
  }
});

/** The member is absent from a text whose anchor is present. */
function expectAbsentWithAnchorText(text, member, anchor) {
  expect(text).toContain(anchor);
  expect(text.includes(member)).toBe(false); // anchored: the anchor above is in the same text
}
