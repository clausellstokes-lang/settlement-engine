/**
 * powerDmKindNeverServed.pglite.test.js — A POWER's OWNER-ONLY VERDICTS NEVER LEAVE THE OWNER's RECORD (POINT 124b, the chair's
 * ruling K3-2 (5), 02:16 UTC on 2026-11-29).
 *
 * THE RULE. A verdict the DM's rename stores that NO reader-surface code reads does not travel: a DM who renames the Thieves'
 * Guild to disguise it must not have a served record say "guild". Such verdicts are stored as `dmKind: { … }` on the power,
 * so the EXISTING private-key token `\bdm` strips them on every road out. No new deny token and no migration.
 *
 * THE RULE AS AMENDED (the chair's ruling (a), 03:00 UTC, on this file's first run): NO `dmKind` ON THE PUBLIC ROADS:
 *   - `_gallery_sanitize_public_json` (the gallery and the party link) and `toPublicSafe` default strip it;
 *   - ON THE DM-SHARE ROADS (`_gallery_dm_full_json`, `toPublicSafe` `full: true`) IT IS KEPT: full mode is the owner's own
 *     choice to publish the DM layer (plot hooks and the rest), and a verdict that a power is a guild is less than that
 *     reader is already shown.
 * By execution, in pglite, on the sanitizer's own text, net-current across the migrations, beside the client's
 * `toPublicSafe`. THE CONTROL, which shows the case can fail: the same verdict stored under `kind` (which travels)
 * survives the public roads. A DM share cannot hide a power whole: `card:faction:<id>` removes no power (whole-card hiding
 * is a house's alone, X-21e), so a power on a DM share stands there with its `dmKind`.
 */
import { describe, it, expect, beforeAll } from 'vitest';
import { PGlite } from '@electric-sql/pglite';
import { readFileSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { toPublicSafe } from '../../src/domain/display/publicSafe.js';
import { projectShareVeil, writeShareVeil, CARD_KINDS } from '../../src/domain/display/galleryVeil.js';
import { expectPresentThenAbsent } from '../helpers/anchoredNegatives.js';
import { netCurrentFunctionsSql } from './migrationChainPglite.js';

const PGLITE_BOOT_TIMEOUT_MS = 180_000; // deadlock guard, not a perf budget — never tune to a measured boot (see pgliteHookTimeoutRatchet.test.js)
const MIGRATIONS_DIR = resolve(process.cwd(), 'supabase', 'migrations');

/** Latest-wins extraction of a `create or replace function` body across all migrations (file order), as gallerySeedLeak does. */
function netCurrentFn(name) {
  const files = readdirSync(MIGRATIONS_DIR).filter((f) => /^\d.*\.sql$/.test(f)).sort();
  const re = new RegExp(`^create\\s+or\\s+replace\\s+function\\s+public\\.${name}\\b[\\s\\S]*?\\$\\$;`, 'igm');
  let last = null;
  for (const f of files) {
    const matches = readFileSync(resolve(MIGRATIONS_DIR, f), 'utf-8').match(re);
    if (matches && matches.length) last = matches[matches.length - 1];
  }
  return last;
}

/** A town whose renamed power holds an owner-only verdict under `key` ('dmKind', the rule; 'kind', the control). @param {string} key */
const townWith = (key) => ({
  name: 'Riverbend',
  powerStructure: {
    government: 'Town Council',
    governingName: 'Town Council',
    factions: [
      { faction: 'Town Council', category: 'government', isGoverning: true, power: 40 },
      { faction: 'The Lantern Society', category: 'criminal', power: 22, kind: key === 'kind'
        ? { ruler: null, body: null, families: false, face: [6, 8, 22], archetype: 'criminal', guild: true, thievesGuild: true }
        : { ruler: null, body: null, families: false, dmFace: [6, 8, 22], dmArchetype: 'criminal', dmCreditor: true, dmGuild: true, dmThievesGuild: true } },
    ],
  },
});
const SECRET = /"(?:dmGuild|guild)":true/;
/** K3-2 (7) (the chair's rulings of 04:18 and 05:34 UTC): the face's positions and a criminal archetype are owner-only too */
const DM_KEYS = ['"dmGuild":', '"dmThievesGuild":', '"dmFace":', '"dmArchetype":', '"dmCreditor":'];
/** @param {unknown} served */
const holdsVerdict = (served) => SECRET.test(JSON.stringify(served));

describe('a power\'s owner-only verdicts (dmKind) never leave the owner\'s record', () => {
  let db;
  beforeAll(async () => {
    db = new PGlite();
    await db.exec('create schema if not exists public;');
    await db.exec(netCurrentFunctionsSql()); // THE CLOSE (2026-12-02): 204's helpers, which the net-current sanitizer's root call (214) ends in
    await db.exec(netCurrentFn('_gallery_sanitize_public_json'));
    await db.exec(netCurrentFn('_gallery_dm_full_json'));
  }, PGLITE_BOOT_TIMEOUT_MS);
  const run = async (fn, obj) => (await db.query(`select public.${fn}($1::jsonb) as out`, [JSON.stringify(obj)])).rows[0].out;

  it('SQL _gallery_sanitize_public_json: no dmKind at any depth; the power and its traveling kind stay', async () => {
    const out = await run('_gallery_sanitize_public_json', townWith('dmKind'));
    // the fixture's own record holds each dm key and value: it is the anchor of each absence
    for (const key of DM_KEYS) expectPresentThenAbsent(JSON.stringify(townWith('dmKind')), JSON.stringify(out), key);
    for (const value of ['criminal', '[6,8,22]']) expectPresentThenAbsent(JSON.stringify(townWith('dmKind').powerStructure.factions[1].kind), JSON.stringify(out.powerStructure.factions[1].kind), value);
    expect(out.powerStructure.factions[1].kind.families, 'the travelling kind stays').toBe(false);
    expect(holdsVerdict(out)).toBe(false);
    expect(out.powerStructure.factions[1].faction).toBe('The Lantern Society');
    expect(out.powerStructure.factions[1].kind).toBeTruthy();
  });

  it('toPublicSafe default (the public road): no dmKind at any depth', () => {
    const out = toPublicSafe(townWith('dmKind'), { full: false, memberOverrides: null });
    // the fixture's own record holds each dm key and value: it is the anchor of each absence
    for (const key of DM_KEYS) expectPresentThenAbsent(JSON.stringify(townWith('dmKind')), JSON.stringify(out), key);
    for (const value of ['criminal', '[6,8,22]']) expectPresentThenAbsent(JSON.stringify(townWith('dmKind').powerStructure.factions[1].kind), JSON.stringify(out.powerStructure.factions[1].kind), value);
    expect(out.powerStructure.factions[1].kind.families, 'the travelling kind stays').toBe(false);
    expect(holdsVerdict(out)).toBe(false);
    expect(out.powerStructure.factions[1].faction).toBe('The Lantern Society');
  });

  it('THE DM-SHARE ROADS KEEP it, by the ruling: the owner-opted DM share publishes the DM layer (SQL _gallery_dm_full_json; toPublicSafe full)', async () => {
    expect(holdsVerdict(await run('_gallery_dm_full_json', townWith('dmKind')))).toBe(true);
    expect(holdsVerdict(toPublicSafe(townWith('dmKind'), { full: true, memberOverrides: null }))).toBe(true);
  });

  it('a DM share cannot hide a power whole: the curate eye card:faction:<id> leaves the power, and its dmKind, in place', () => {
    const full = toPublicSafe(townWith('dmKind'), { full: true, memberOverrides: null });
    const id = CARD_KINDS.faction.idOf(full.powerStructure.factions[1]);
    const out = projectShareVeil(full, writeShareVeil(null, [{ address: `card:faction:${id}`, hidden: true }]));
    expect(out.powerStructure.factions.map((/** @type {any} */ f) => f.faction)).toEqual(['Town Council', 'The Lantern Society']);
    expect(holdsVerdict(out)).toBe(true);
  });

  it('CONTROL: the same verdict stored under `kind` survives the public roads (so the rule is the key, and the case can fail)', async () => {
    expect(holdsVerdict(await run('_gallery_sanitize_public_json', townWith('kind')))).toBe(true);
    expect(holdsVerdict(toPublicSafe(townWith('kind'), { full: false, memberOverrides: null }))).toBe(true);
  });
});
