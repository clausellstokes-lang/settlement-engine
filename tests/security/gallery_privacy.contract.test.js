/**
 * tests/security/gallery_privacy.contract.test.js - public gallery privacy.
 *
 * These assertions guard the contract without requiring a live Supabase
 * database in every CI lane. The database migration still needs to be
 * applied and exercised against Postgres before deploy.
 *
 * ── THE CHRONICLE ARMS ARE DEMOTED TO THE SECONDARY GUARD (A+ enforcement.6; LT36 car 5) ──
 * The chronicle field allowlist is NOW EXECUTED:
 * tests/security/galleryChronicleProjection.pglite.test.js loads the NET-CURRENT
 * `_gallery_chronicle_entry` / `_gallery_chronicle_json` plus migrations 146 and 147
 * wholesale into in-process Postgres, seeds a campaign eventLog carrying every private field
 * migration 032's header names, switches to the `anon` role, selects the dossier, and
 * asserts on the RETURNED JSON: the key set at any depth equals the allowlist exactly, the
 * nested event object likewise, the newest-50 cap keeps the NEWEST, a malformed entry is
 * dropped rather than passed through, and a mutation arm proves that re-adding `payload` to
 * the projection makes the leak visible.
 *
 * ⛔ THE GREPS BELOW ARE KEPT, DELIBERATELY. They guard migration 032's SOURCE — that the
 * allowlist is still spelled there, that the helper bodies still name no private field, that
 * the sanitizer denylists were not weakened — which is a claim about the file a reviewer
 * reads, not about what the function returns. The executed suite is the primary; deleting
 * these would hollow the cheap guard and nobody would notice, which is what
 * tests/security/moneySecurityExecutionFloor.test.js exists to refuse. Superseded arms carry
 * an inline pointer instead.
 */

import { describe, it, expect } from 'vitest';
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { functionBody, sqlFunctionBody } from '../helpers/sourceContract.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, '..', '..');
const MIGRATION = join(ROOT, 'supabase', 'migrations', '020_gallery_public_privacy.sql');
const REPORTS_MIGRATION = join(ROOT, 'supabase', 'migrations', '021_gallery_reports.sql');
const REPORT_MODERATION_MIGRATION = join(ROOT, 'supabase', 'migrations', '022_gallery_report_moderation.sql');
const CHRONICLE_MIGRATION = join(ROOT, 'supabase', 'migrations', '032_gallery_public_chronicle.sql');
const GALLERY_JS = join(ROOT, 'src', 'lib', 'gallery.js');
const OUTPUT_CONTAINER_JSX = join(ROOT, 'src', 'components', 'OutputContainer.jsx');
// RE-AIMED BY PATH ALONE (EDIT PAGE 1, U2c; the chair's ruling of 17:38 UTC): the share flow's words are the live form's,
// src/copy/sharing.js (was src/components/ShareToGallery.jsx, the old panel, no longer mounted). The pattern is unchanged.
const SHARING_WORDS = join(ROOT, 'src', 'copy', 'sharing.js');

// functionBody / sqlFunctionBody now come from tests/helpers/sourceContract.js — they
// THROW when the target function is absent instead of returning '' (the M7 fix). The old
// local versions returned '' on a rename/removal, after which the `.not.toMatch(...)`
// privacy assertions below passed vacuously (an empty string trivially "does not match").

describe('gallery public privacy migration', () => {
  it('commits the privacy boundary migration', () => {
    expect(existsSync(MIGRATION)).toBe(true);
  });

  it('removes direct anonymous public settlement row reads', () => {
    const sql = readFileSync(MIGRATION, 'utf8');
    expect(sql).toMatch(/drop policy if exists "Public dossiers are world-readable"/);
    // DELIBERATELY UNANCHORED (negative-presence): must catch a future re-creation at
    // ANY indentation — this corpus legally mints indented policies/triggers (005:69
    // DO-block EXECUTE; 003:65/004:49 DO-block DDL). Pinned in
    // netCurrentExtractorAnchor.walker FROZEN_UNANCHORED — do not "fix".
    expect(sql).not.toMatch(/create policy "Public dossiers are world-readable"/);
  });

  it('exposes a sanitized public dossier RPC to anonymous readers', () => {
    const sql = readFileSync(MIGRATION, 'utf8');
    expect(sql).toMatch(/^create or replace function public\._gallery_sanitize_public_json/m);
    expect(sql).toMatch(/^create or replace function public\.get_gallery_dossier/m);
    expect(sql).toMatch(/public\._gallery_sanitize_public_json\(s\.data\) as data/);
    expect(sql).toMatch(/grant execute on function public\.get_gallery_dossier\(text\) to authenticated, anon/);
  });

  it('keeps vote counts scoped to public settlements', () => {
    const sql = readFileSync(MIGRATION, 'utf8');
    const voteState = functionBody(sql, 'public.get_gallery_vote_state');
    expect(voteState).toMatch(/from public\.settlements s/);
    expect(voteState).toMatch(/s\.is_public = true/);
  });
});

describe('gallery client privacy contract', () => {
  it('uses RPCs for public listing/detail reads', () => {
    const js = readFileSync(GALLERY_JS, 'utf8');
    expect(js).toMatch(/supabase\.rpc\('list_gallery_dossiers'/);
    expect(js).toMatch(/supabase\.rpc\('get_gallery_dossier'/);
    expect(js).not.toMatch(/fetchPublicGalleryFromTable/);
  });

  it('does not select settlement table data inside public detail fetches', () => {
    const js = readFileSync(GALLERY_JS, 'utf8');
    // functionBody throws if fetchPublicDossier is gone; assert non-empty too, so the
    // `.not.toMatch` guards below can never run against emptiness (the M7 vacuity).
    const detail = functionBody(js, 'fetchPublicDossier');
    expect(detail, 'fetchPublicDossier body located').toBeTruthy();
    expect(detail).not.toMatch(/\.from\('settlements'\)/);
    expect(detail).not.toMatch(/\.select\([^)]*data/);
  });
});

describe('gallery public chronicle contract (migration 032)', () => {
  const sql = () => readFileSync(CHRONICLE_MIGRATION, 'utf8');

  it('commits the chronicle column migration (separate column, anon-readable RPC)', () => {
    expect(existsSync(CHRONICLE_MIGRATION)).toBe(true);
    const s = sql();
    // The return type changes (new output column) → drop-before-recreate
    // (the migration 026 precedent).
    expect(s).toMatch(/drop function if exists public\.get_gallery_dossier\(text\)/);
    expect(s).toMatch(/chronicle jsonb/);
    expect(s).toMatch(/public\._gallery_chronicle_json\(s\.campaign_state -> 'eventLog'\) as chronicle/);
    expect(s).toMatch(/grant execute on function public\.get_gallery_dossier\(text\) to authenticated, anon/);
  });

  // SECONDARY GUARD (source) — EXECUTED in galleryChronicleProjection.pglite.test.js, which
  // compares the key set of the RETURNED chronicle, at any depth, against the allowlist.
  it('projects entries through an explicit allowlist — exactly these keys, nothing else', () => {
    const body = sqlFunctionBody(sql(), 'public._gallery_chronicle_entry');
    expect(body).toBeTruthy();
    // Every quoted identifier built into the projected entry. The set must be
    // EXACTLY the allowlist: id / appliedAt / timestamp / narrativeSummary /
    // cause / partyCaused (+ the nested event object and its type).
    const keys = new Set([...body.matchAll(/'([A-Za-z]+)'\s*,/g)].map(m => m[1]));
    expect([...keys].sort()).toEqual(
      ['appliedAt', 'cause', 'event', 'id', 'narrativeSummary', 'partyCaused', 'timestamp', 'type']
    );
  });

  // SECONDARY GUARD (source) — EXECUTED in galleryChronicleProjection.pglite.test.js as SET
  // EQUALITY rather than a roster of absences, so a private field nobody has invented yet
  // still reds. This arm keeps the source roster honest for a reviewer reading 032.
  it('never references the private EventLogEntry fields in the chronicle projection', () => {
    // Raw log entries carry full system-state snapshots, per-system diffs,
    // faction reactions with adventure seeds, type-specific event extras, the
    // DM's free-text context, and rollback snapshots. None may appear in the
    // projection helpers. (Scoped to the helper bodies: the RPC's other
    // columns legitimately include e.g. gallery_description.)
    const bodies = (
      sqlFunctionBody(sql(), 'public._gallery_chronicle_entry')
      + sqlFunctionBody(sql(), 'public._gallery_chronicle_json')
    ).toLowerCase();
    expect(bodies).toBeTruthy();
    for (const forbidden of [
      'beforestate', 'afterstate', 'delta', 'factionresponses', 'hookseed',
      'undo', 'payload', 'description', 'inworlddate',
    ]) {
      expect(bodies).not.toContain(forbidden);
    }
  });

  // SECONDARY GUARD (source) — EXECUTED in galleryChronicleProjection.pglite.test.js over 60
  // seeded entries, which also asserts the surviving 50 are the NEWEST and not the oldest.
  it('caps the public chronicle at the newest 50 entries', () => {
    const body = sqlFunctionBody(sql(), 'public._gallery_chronicle_json');
    expect(body).toMatch(/jsonb_array_length\(entries\) - 50/);
  });

  it('leaves the existing data sanitizers untouched (denylists only grow)', () => {
    const s = sql();
    // DELIBERATELY UNANCHORED (negative-presence): these catch a future
    // re-creation at ANY indentation; a `^` anchor would weaken them. Pinned
    // in netCurrentExtractorAnchor.walker FROZEN_UNANCHORED — do not "fix".
    expect(s).not.toMatch(/create or replace function public\._gallery_sanitize_public_json/);
    expect(s).not.toMatch(/create or replace function public\._gallery_dm_full_json/);
    // The data column still routes through them, unchanged from migration 030.
    expect(s).toMatch(/public\._gallery_dm_full_json\(base\.j\)/);
    expect(s).toMatch(/public\._gallery_sanitize_public_json\(base\.j\)/);
  });
});

describe('gallery client chronicle contract', () => {
  it('maps the chronicle column through the client allowlist, never toPublicSafe', () => {
    const js = readFileSync(GALLERY_JS, 'utf8');
    const dossier = functionBody(js, 'sanitizeDossier');
    // 6n (LL-15): the allowlisted entries then pass the page's veil (galleryVeil.js :: veilChronicle); 216's twin
    // (publicSafe.js :: maskChronicleHiddenNames) masks a held record's hidden names first, off the Reveal DM branch.
    // RE-AIMED (C1, the chair's named re-aim (1) of 2026-12-21): the same veilChronicle with the same arguments, now inside
    // withoutClosedEventNews with closedEventNewsIds(source, veilOverrides) (was: veilChronicle alone)
    // RE-AIMED (CHRONICLE 1, D): the same mapping, for a shared map's member alone; a shared page's is an empty list
    expect(dossier).toMatch(/chronicle:\s*!memberChronicle \? \[\] : withoutClosedEventNews\(veilChronicle\(settlement, \/\*\* @type \{any\} \*\/ \(dmFull \? sanitizeChronicle\(row\.chronicle\) : maskChronicleHiddenNames\(sanitizeChronicle\(row\.chronicle\), source\)\), snapshotAt\), closedEventNewsIds\(source, veilOverrides\)\)/);
    expect(js).not.toMatch(/toPublicSafe\(row\.chronicle/);
    // The mapper re-applies the server allowlist (defense in depth) — these
    // key lists mirror migration 032's _gallery_chronicle_entry exactly.
    expect(js).toMatch(/CHRONICLE_ENTRY_KEYS = Object\.freeze\(\['id', 'appliedAt', 'timestamp', 'narrativeSummary', 'cause', 'partyCaused'\]\)/);
    expect(js).toMatch(/CHRONICLE_EVENT_KEYS = Object\.freeze\(\['id', 'type', 'cause', 'partyCaused'\]\)/);
  });

  it('keeps DM/AI notes player-hidden while the chronicle ships publicly', () => {
    const src = readFileSync(OUTPUT_CONTAINER_JSX, 'utf8');
    // The playerView hide-list keeps the owner-private tabs and no longer
    // blocks the chronicle…
    // (The DM Summary tab left this list with the tab itself: X-5, ODQ §934.101.)
    expect(src).toMatch(/playerView && \['dm_notes', 'ai_notes'\]\.includes\(t\.id\)/);
    // …and the hard-block for public dossiers (readOnly, no owning saveId)
    // covers BOTH note surfaces. ai_notes used to fall through this gate, so an
    // owner who opted into "Reveal DM-private content" (shareDm ⇒ playerView
    // false) published the tab itself — an editable, unsavable Campaign Context
    // box for the visitor. Both ids must stay in the one predicate.
    expect(src).toMatch(/\['dm_notes', 'ai_notes'\]\.includes\(t\.id\) && readOnly && !saveId/);
  });

  // RE-AIMED (CHRONICLE 1, D; the owner's word of 2026-12-23, "Chronicles does not show in shared"): no chronicle is public, so the line that told of one is
  // gone; was: the line names the settlement's chronicle, each event's title and summary
  it('the share flow says what is public, and tells of no chronicle', () => {
    const share = readFileSync(SHARING_WORDS, 'utf8');
    expect(share).toMatch(/The Gallery page shows your public name and picture\./);
    expect(share).not.toMatch(/event\u2019s title and summary/); // anchored: the same source is found to hold the line above
  });
});

describe('gallery report moderation contract', () => {
  it('commits the report moderation migration', () => {
    expect(existsSync(REPORTS_MIGRATION)).toBe(true);
  });

  it('requires auth and a public settlement for report inserts', () => {
    const sql = readFileSync(REPORTS_MIGRATION, 'utf8');
    expect(sql).toMatch(/^create table if not exists public\.gallery_reports/m);
    expect(sql).toMatch(/auth\.uid\(\) = user_id/);
    expect(sql).toMatch(/where s\.id = settlement_id and s\.is_public = true/);
    expect(sql).toMatch(/auth\.uid\(\) is null[\s\S]{0,140}Sign in to report a dossier/);
  });

  it('exposes only the authenticated report RPC', () => {
    const sql = readFileSync(REPORTS_MIGRATION, 'utf8');
    expect(sql).toMatch(/^create or replace function public\.report_gallery_dossier/m);
    expect(sql).toMatch(/grant execute on function public\.report_gallery_dossier\(uuid, text, text\) to authenticated/);
    expect(sql).not.toMatch(/grant execute on function public\.report_gallery_dossier\(uuid, text, text\) to authenticated, anon/);
  });

  it('commits elevated-only moderation review RPCs', () => {
    expect(existsSync(REPORT_MODERATION_MIGRATION)).toBe(true);
    const sql = readFileSync(REPORT_MODERATION_MIGRATION, 'utf8');
    expect(sql).toMatch(/^create or replace function public\.list_gallery_reports/m);
    expect(sql).toMatch(/^create or replace function public\.resolve_gallery_report/m);
    expect(sql).toMatch(/public\.current_user_is_privileged\(\)/);
    expect(sql).toMatch(/Only admins can resolve gallery reports/);
    expect(sql).toMatch(/grant execute on function public\.list_gallery_reports\(text, integer\) to authenticated/);
    expect(sql).toMatch(/grant execute on function public\.resolve_gallery_report\(uuid, text, text\) to authenticated/);
    expect(sql).not.toMatch(/grant execute on function public\.list_gallery_reports\(text, integer\) to authenticated, anon/);
    expect(sql).not.toMatch(/grant execute on function public\.resolve_gallery_report\(uuid, text, text\) to authenticated, anon/);
  });
});
