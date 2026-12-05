/**
 * tests/security/closeBareOrderEquivalence.pglite.test.js — CLOSE 2, the chair's unit CL-4 (2026-12-05), on the FINAL 214.
 *
 * THE GUARANTEE (an equivalence, pinned): 214's sanitizer bares every edit ledger LAST, after the root pass. A body that
 * ALSO bares them BEFORE the root pass (right after 204's carries) serves byte for byte the same record. So no ledger entry,
 * and no word of one, outlives a field the root pass removes, whichever side of the pass the ledgers are bared on.
 *
 * Held on real births (the whole chain through 214, on PGlite) carrying DM edits on the rows the root pass removes or
 * rewrites: a hidden power's description, a veiled face's tie role and tie words, a hall-capture relation. Each edit is recorded twice,
 * on its row and in the root ledger by path. A birth carries no hidden power (hiding one is the DM's act: 0 of these 48
 * births at defaults, measured), so the DM's hide is made here, on the last power that does not rule. The CL-2 shapes ride along: a prominent tie's tension carried from a replaced
 * original, and a hidden name in a carried leaf.
 */
import { describe, it, expect, beforeAll } from 'vitest';
import { chainDb } from './migrationChainPglite.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { expectPresentThenAbsent } from '../helpers/anchoredNegatives.js';

const PGLITE_BOOT_TIMEOUT_MS = 600_000; // deadlock guard, not a perf budget — never tune to a measured boot (see pgliteHookTimeoutRatchet.test.js)

const EDITED_AT = '2026-12-05T00:00:00.000Z';
const CARRY_LINE = 'out := public._gallery_carry_canonical_words(out, value);';
const sorted = (v) => JSON.stringify(v, (_k, x) => (x && typeof x === 'object' && !Array.isArray(x)
  ? Object.fromEntries(Object.keys(x).sort().map((k) => [k, x[k]])) : x));
const ledgerOf = (value) => ({ value, originalValue: `ORIGWORDS ${String(value).slice(0, 40)}`, editedAt: EDITED_AT });

/** One edit on `row[field]`, recorded on the row and in the root ledger at `path`. */
function edit(town, row, field, path) {
  if (typeof row[field] !== 'string') return false;
  row._userEdits = { ...(row._userEdits || {}), [field]: ledgerOf(row[field]) };
  town._userEdits = { ...(town._userEdits || {}), [path]: ledgerOf(row[field]) };
  return true;
}

/** @type {Array<{ seed: string, town: any, kinds: string[], served?: { line: any, bareFirst: any } }>} */
const towns = [];
let db;
let shared;

beforeAll(async () => {
  if (loadGenerationLawPayloads) await loadGenerationLawPayloads();
  // births, searched for the three rows the root pass removes or rewrites; each kind is edited where it is born
  for (const tier of ['town', 'city', 'village', 'metropolis']) {
    for (let i = 0; i < 12; i += 1) {
      const seed = `cl4-${tier}-${i}`;
      const town = JSON.parse(JSON.stringify(generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, settType: tier }), null, { seed, customContent: {} })));
      const kinds = [];
      const factions = town.powerStructure?.factions || [];
      // the DM's hide (the share veil's `hidden` stamp) on the last power that is not the first, then its words edited
      if (factions.length > 1) factions[factions.length - 1].hidden = true;
      factions.forEach((f, k) => { if (f?.hidden === true && edit(town, f, 'desc', `powerStructure.factions.${k}.desc`)) kinds.push('hidden-power-desc'); });
      const veiled = new Set((town.npcs || []).filter((n) => n?.institution && n.institution.veiled !== false).map((n) => n.id));
      (town.relationships || []).forEach((t, k) => {
        if (veiled.has(t?.from) && edit(town, t, 'npc1Role', `relationships.${k}.npc1Role`)) kinds.push('veiled-tie-role');
        // the root pass withholds a veiled end's tie words (CL-5) from a tie it still serves: the one leaf here a ledger can
        // outlive if the ledgers are bared before the pass only (the carry has already taken the veiled end's role)
        if (veiled.has(t?.from) && edit(town, t, 'description', `relationships.${k}.description`)) kinds.push('veiled-tie-words');
      });
      (town.powerStructure?.factionRelationships || []).forEach((r, k) => {
        const field = ['narrative', 'description', 'desc'].find((x) => typeof r?.[x] === 'string');
        if ((r?.captureState || r?.type === 'corrupted') && field && edit(town, r, field, `powerStructure.factionRelationships.${k}.${field}`)) kinds.push('capture-relation');
      });
      // the CL-2 shape: the prominent tie's tension replaced at the root ledger (a carry compares it)
      if (town.prominentRelationship && typeof town.prominentRelationship.phrasing === 'string') {
        const original = town.prominentRelationship.phrasing;
        town.prominentRelationship.phrasing = `The DM wrote this tie of ${town.name}.`;
        town.prominentRelationship.tension = original;
        town._userEdits = { ...(town._userEdits || {}), 'prominentRelationship.phrasing': { value: town.prominentRelationship.phrasing, originalValue: original, editedAt: EDITED_AT } };
        kinds.push('carried-tension');
      }
      if (kinds.some((k) => k !== 'carried-tension')) towns.push({ seed, town, kinds: [...new Set(kinds)] });
    }
  }
  ({ db } = await chainDb());
  const q = async (sql, args = []) => (await db.query(sql, args)).rows;
  // THE VARIANT: 214's own body, its name changed, the ledgers bared ALSO right after the carries (before the root pass).
  // Its recursion still calls 214's own function, which differs from it only at the root.
  const [{ def }] = await q("select pg_get_functiondef('public._gallery_sanitize_public_json(jsonb, text[])'::regprocedure) as def");
  expect(def.split(CARRY_LINE).length - 1, "214's root carries once, at the line the variant extends").toBe(1);
  const variant = def
    .replace(/FUNCTION public\._gallery_sanitize_public_json\(/, 'FUNCTION public._cl4_bare_first(')
    .replace(CARRY_LINE, `${CARRY_LINE}\n      out := public._gallery_bare_user_edits(out, true);`);
  expect(variant).not.toBe(def);
  await db.exec(variant);
  shared = async (fn, data) => (await q(`select public.${fn}($1::jsonb) as out`, [JSON.stringify(data)]))[0].out;
  for (const t of towns) t.served = { line: await shared('_gallery_sanitize_public_json', t.town), bareFirst: await shared('_cl4_bare_first', t.town) };
}, PGLITE_BOOT_TIMEOUT_MS);

describe('CL-4: baring the edit ledgers before the root pass as well as after it serves the same record (214, final)', () => {
  it('the births carry every kind of edit the root pass removes or rewrites (non-vacuity)', () => {
    const kinds = new Set(towns.flatMap((t) => t.kinds));
    for (const k of ['hidden-power-desc', 'veiled-tie-role', 'veiled-tie-words', 'capture-relation', 'carried-tension']) expect(kinds.has(k), k).toBe(true);
    expect(towns.length).toBeGreaterThan(3);
  });

  it('214 and the bare-first body agree byte for byte on every birth', async () => {
    const differ = [];
    for (const { seed, served } of towns) if (sorted(served.line) !== sorted(served.bareFirst)) differ.push(seed);
    expect(differ).toEqual([]);
  });

  it('no replaced word and no edit time is served, by either body', async () => {
    for (const { seed, town, served } of towns) {
      for (const [fn, out] of Object.entries(served)) {
        for (const m of ['ORIGWORDS', EDITED_AT]) expectPresentThenAbsent(JSON.stringify(town), JSON.stringify(out), m, `${seed} ${fn}: ${m}`);
      }
    }
  });

  it('the variant is not inert: on a ledger read alone it bares, exactly as 214 does last', async () => {
    const probe = { name: 'Probe', tier: 'town', institutions: [{ name: 'Mill', desc: 'Now.', _userEdits: { desc: ledgerOf('Now.') } }] };
    const a = await shared('_gallery_sanitize_public_json', probe);
    const b = await shared('_cl4_bare_first', probe);
    expect(a.institutions[0]._userEdits).toEqual({ desc: {} });
    expect(sorted(b)).toBe(sorted(a));
  });
});
