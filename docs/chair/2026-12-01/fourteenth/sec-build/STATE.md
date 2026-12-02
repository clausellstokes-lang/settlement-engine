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

- U6, `supabase/functions/generate-narrative` (source only; nothing built or deployed):
  RULE 1: the claim carries a fingerprint of the request (`requestFingerprint.ts`: SHA-256 of type,
  settlement and guidance); a repeat of a claimed key is refused before any charge, the same request
  and a different one alike (400; nothing spent, claimed, attached, refunded or generated; the
  reservation released). RULE 2: a standalone daily-life run refunds only when no paragraph was
  streamed (`refundPolicy.ts :: shouldRefundDailyLifeRun`); its failure line says `refunded` truly.
  Tests: `index.test.ts` (the repeat test now asserts the refusal, keeping every money assertion it
  had; +2), `emptyOutput.test.ts` (+2), `refundPolicy.test.ts` (+2).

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

- U6, EXECUTED UNDER A NODE SHIM, NOT DENO (Deno is not available here): the real test files bundled
  by esbuild, std assert from `vendor/`, `serve`, `createClient` and Stripe stubbed, a minimal `Deno`
  global. Base (handler and policy at HEAD): the 4 new handler tests red, the policy suite does not
  load. Cure: 31/31 (index, emptyOutput, refundPolicy); all 7 test files of the function 65/65.
  Mutants, each restored byte-identical: repeat proceeds (2 red), same-request ignored (1), no
  fingerprint sent (1), daily-life always refunds (1), policy ignores the stream (2). `tsc --strict`
  on the two pure modules: exit 0. NOT RUN: `deno check` / `deno test` / `deno lint` (CI's deno
  job is their gate).

- Gates: `tests/security` whole 2,136 passed (1 file skipped: it needs a real Postgres); `tests/lint` whole: the
  line's own four (red on the base too) after RULING 130-S1 entered three citation rows by the baseline's door; type ratchet 167/167, strict domain 1113/1113, ESLint 0 errors.
- Registers by their own doors: search-path baseline (-1), mutation manifest (+1), lighting census LAST
  (files 3897 -> 3898, titles 32513 -> 32536); its plain run 34/34.
- U7: the owner's read-only check and one step file for the four doors, executed in PGlite on the chain to 203
  and to 211 (doors open before, closed after, safe twice, 204..212 then apply with no failure). Sent to the
  chair by message only.

- RULING 130-S2 (2026-12-02): the stream's close is guarded; a refund needs nothing delivered; at most one refund
  per run. Eight tests in `emptyOutput.test.ts`: 6 red on 60536f570, 73/73 after (Node shim of Deno); four
  mutants red. 130-S1's three citation rows cleared (file 2,052 lines) and were deleted by the door. Gates again:
  security 2,136 passed; lint the line's own four; census unmoved. UNVERIFIED: the edge runtime's own cancel.

- RULINGS 130-S3 and 130-S4 (b) (2026-12-02): 212 removes the comment table's direct insert rule and holds a new
  ticket's staff-owned columns (a rule for four, the trigger for the number). 212 test 29/29, register test 26/26,
  mutants red; the owner's lines rehearsed three ways on 001..203; security 2,145 passed; lint the line's own four;
  census LAST (titles 32545). Siblings sent to the chair by message only; 130-S4 (a) named for the owner, not built.

- RULINGS 130-S5 to 130-S9 (2026-12-02): 212 PART 2 drops end-user write rules on the seven function-fronted
  tables by property; the bucket part warns instead of failing; the ticket trigger checks before it takes a number;
  the ticket owner's update rule is removed; the standing check sees every door by any name (FOR ALL included);
  generate-narrative refunds a successful run that delivered nothing. 212 test 44/44, register 42/42, edge 82/82
  (Node shim); mutants red; security 2,176 passed; lint the line's own four; census LAST (titles 32576).

- **RULING 130-S10 (2026-12-02):** TIP-130 names the residual that is not built only as named for the owner by
  message; the ticket tests insert as the pages send them (no RETURNING); the standing check holds the ticket
  rule's owner test (FOR ALL and OR included) and the number trigger's form; TIP-130 says in plain words which
  inserts take a number. 212 test 47/47, register 48/48; mutants red; security 2,185 passed. The owner's ONE step
  (everything since his 21:52 bytes, the bucket lines separate and last) went by message.

- **RULING 130-S11 (2026-12-02):** three tests kill the reader's surviving mutants (the bucket catch, the visitor in
  the trigger's checked branch, the loop's keep test) and one its twin in the check; TIP-130 names two properties
  in plain words. 212 test 50/50, register 49/49. The owner's ONE step went by message as bytes: three pastes, a
  pre-check, a CHECK read by values.

- **RULING 130-S12 (2026-12-02), the last for this point:** the loop's and the check's keep test anchored to a bare
  staff call (`has_role` out); red first by plants; anchor mutants red; 212 test 51/51, register 51/51; PASTE 1
  re-sent as bytes and rehearsed three ways. Point 130 is closed to new scope.

- **The reader's final (2026-12-02), two check fixes in the same last delta:** a bucket read rule counts as closed
  only with the own-folder test and no OR; the tickets' staff rule is read by its expression, not its name. Plants and
  mutants each; register 53/53; the owner's new CHECK sent as bytes.

## Done
All of U1 to U7. TIP-130.md is the hand-in.

## Next step
The reader's read of 212 and the edge change, on the chair's seat.
