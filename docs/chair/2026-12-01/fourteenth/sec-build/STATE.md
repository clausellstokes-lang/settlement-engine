# SEC-BUILD (point 130) — STATE

Seat of the fourteenth chair; branch `lane/sec-build-130-2026-12-01` (base `lane/join-2026-11-14` 08bbea4e7).
The particulars came by message from the chair (22:01 UTC 2026-12-01). This repository is public: this file
says what each statement does, never more. CONFIRMED = executed here; UNVERIFIED = not executed.

## Built
- `supabase/migrations/212_close_staff_comment_seat_bucket_paths.sql` (the line's next free number; it moves
  if production's 204 is applied first). Five parts, each guarded by existence or idempotent by form:
  1. `set_featured`, `set_featured_map`, `set_curated`: re-stated with a NULL-safe staff test; execute revoked
     from `public` and `anon`; `authenticated` keeps it.
  2. `gallery_comments`: the author's direct UPDATE rule is removed.
  3. `founder_seats`: the holder's direct UPDATE rule is removed.
  4. `storage.objects`: the read rules of `gallery-images`, `map-backdrops`, `avatars` are scoped to the
     bucket and the caller's own folder; the buckets stay public.
  5. `ai_request_claims.request_fingerprint`; `claim_ai_request` takes a fourth argument (the fingerprint),
     stores it, and reports `same_request` on a repeat; the three-argument form is replaced.
- `tests/security/migration212AccessClosures.pglite.test.js` (21 tests): parts 1 to 4, each shown before 212
  (chain to 211) and after (whole chain), with the legitimate road kept.
- `tests/security/aiRequestIdempotency.pglite.test.js`: part 5 (+7 tests).
- The register `tests/security/functionGrantClasses.js`: the three functions move ANYONE -> USER and are listed
  in a new `SIGNED_IN_ONLY`; `claim_ai_request` takes its four-argument signature.
- The standing check (`standingCheckSql`, tests/security/hostedDefaultHarness.js) also returns a row for a
  SIGNED_IN_ONLY function a visitor can execute; its twin test and a test that it returns the three rows on the
  chain to 211. The line's owner file `docs/chair/2026-11-24/tenth/grants/FOR-THE-OWNER-GRANTS/7-standing-check.sql`
  and its generator `measure/owner-files.mjs` follow; the corrected full-pack step 10 is
  `for-the-owner/step-10-the-check-that-matters.sql` beside this file.
- The rehearsal wave 212 (`scripts/ops/migrationRehearsalCore.mjs`) and its pins; ARCHITECTURE.md,
  docs/CURRENT_STATE.md, docs/DEPLOY.md counts.

## Proven (CONFIRMED, PGlite with the hosted-default harness, 2026-12-01)
- Before 212, on the line's chain 001..211: each of the four paths is open as the role the chair named.
- 212 test: 8 red on the base (212 absent), 21/21 green with 212. Mutants, each restored byte-identical:
  revoke removed (1 red), NULL-safe test removed (2), comment rule kept (1), seat rule kept (1), gallery read
  rule kept (2), avatar read rule kept (2).
- Register test `hostedDefaultGrants`: 3 red after 212 before the register moved; 25/25 after. Mutants: the
  check's new clause removed (1 red); 212's revoke removed (3 red); the old claim form kept (1 red).
- Part 5: 13/13; mutants fingerprint not stored (3 red), comparison forced true (2 red).
- The corrected step 10, executed as a file: chain to 211 -> the three rows; whole chain -> no row. The pack's
  current step 10 returns no row on both.
- Rehearsal 15/15; tests/docs 146/146 (with the rehearsal, 161/161).

## Not yet
- U6 (generate-narrative, two rules, Deno tests); the registers (search-path baseline, mutation manifest,
  lighting census LAST); tests/security and tests/lint whole; typechecks; TIP-130.md.

## Next step
U6: the edge function's two rules, red first in its own test files.
