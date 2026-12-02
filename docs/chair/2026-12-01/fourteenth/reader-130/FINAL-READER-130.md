# READER 130 — FINAL: STANDS WITH NAMED LIMITS on 60536f570 and on its deltas 805e068ea, 43789fc0d, d852428a8, 3da5eed3f and 6b7fd57b1

The independent reader of point 130 (the security read's cures in code), for the fourteenth chair
(session_019yED1NvWK6am5kNmc2radA). Tip judged: `lane/sec-build-130-2026-12-01` at
60536f570488db8e3695ff39f26590d1e34247ca, then its delta to 805e068ea5d4aa28e77853a12ff8629eb905c65b (RULING
130-S2, the section "THE DELTA" below), then the delta to 43789fc0d7e67edda52c95ff1d0e1f38a3ae4a17 (RULINGS 130-S3
and 130-S4 (b), the section "THE SECOND DELTA"), then the delta to d852428a8cf9ecf913d9bf8b5dc883476a0a0d01 (RULINGS
130-S5 to 130-S9, the section "THE LAST DELTA"), then the point's last tip 3da5eed3f290ff0cc04fa534112d0200fde3bd51 (RULINGS
130-S10 and 130-S11, and the owner's one step as bytes: the section "THE LAST TIP AND THE OWNER'S STEP"), and the point's last
sha 6b7fd57b1f4867740bb5bce3b84515d9bed23e39 (RULING 130-S12 and two fixes to the owner's CHECK: the section "THE LAST SHA"); base `lane/join-2026-11-14` 08bbea4e7; production's tree `master`
db832c892. **This repository is public (COMMON rule 13):** this file says what each statement does and whether it
holds, never how an open door could be used. Every new finding and every variation that shows a door's shape went
to the chair BY MESSAGE ONLY; here they are named by place and verdict. CONFIRMED = executed by me; PLAUSIBLE = read,
not executed; UNVERIFIED = not executed. Hours are UTC on 2026-12-02 from `date -u`.

**Method (no recipe).** (a) My own PGlite harness: the line's platform model only, taken from the BASE tree (the
builder did not touch it), explicit file lists so production's chain (master 001..203) and the line's (tip
001..212) stay separate, snapshots of each "before" chain, one probe script with my own fixture (8 accounts of
every role, a public and a private town and map, three comments, a held seat, 18 stored objects) run on 15 chain
variants. (b) My own Node harness for `generate-narrative`: the handler bundled by esbuild, remote imports stubbed,
a minimal `Deno` global, driven in the repository's mocked form (injected clients, stubbed provider). NOT Deno.

## FINDINGS (numbered; CONFIRMED only where executed)

| # | where (`path :: symbol`) | what | status |
|---|---|---|---|
| F1 | `supabase/functions/generate-narrative/index.ts :: handleGenerateNarrative` | RULE 2 holds in every case the builder's tests exercise; ONE further reachable case where it does not hold was found. It is pre-existing (the same on master and the base): the point neither opens nor closes it. Sent to the chair by message (rule 13), with a suggested cure. | CONFIRMED on Node (master, base, tip alike); real Deno UNVERIFIED |
| F2, F3, F4 | (by message only) | Three siblings of the classes in (4). Each sent to the chair by message at once (rule 13); RULED 130-S3, 130-S4. F2's reach is narrower than first sent: corrected by message. | CONFIRMED, both chains |
| F13 | (by message only) | A further finding, sent to the chair by message (rule 13). | CONFIRMED, the line's chain |
| F11 | my own "checked, not a sibling" list (the report tables) | My "report inserts refused directly" was right for another user's content (refused, both chains) and too broad as written: on the reporter's own public content one report per target lands. The builder's "all three accepted" differs from mine by fixture or by role; the exact statements went by message. | CONFIRMED (both chains) |
| F12 | the builder's U7 read-only check (its exact bytes) | 8 rows before, 6 after, on production's chain and the line's, the step run once or twice, before or after the deploy. It lists UPDATE and SELECT rules by any name, but a rule written FOR ALL (which grants both) does not appear: planted after the step on the seat table, or as a bucket-wide rule on `storage.objects`, the check still shows its clean 6 rows. | CONFIRMED |
| F5 | the corrected standing check (`for-the-owner/step-10-…sql`, `FOR-THE-OWNER-GRANTS/7-standing-check.sql`, `hostedDefaultHarness.js :: standingCheckSql`) | It returns a row when U1 is re-opened (to the visitor role: 1 row; through PUBLIC: 1 row) and when part 5's function is granted to signed-in users (1 row), and NONE when U2's, U3's or U4's rule is re-created on the whole chain. It is blind to three of the four doors. | CONFIRMED |
| F6 | 212 parts 2 to 4; the owner's earlier step; the builder's step | Each closes a rule BY ITS NAME. If the live project holds a rule under another name (028's and 044's own headers name the dashboard as the fallback way to make them), 212's `drop policy if exists` does nothing and a permissive rule stays; the earlier step's `alter policy` instead fails loudly. Needs the live catalogue. | PLAUSIBLE (read) |
| F7 | 212 as one file; the owner's one-paste steps | If the hosted role may not manage rules on `storage.objects`, part 4 raises and the whole file rolls back (parts 1 to 3 and 5 with it) and the deploy stops; a one-paste step rolls back whole the same way. For it: production's own chain made and dropped rules on that table in 028, 044 and 195. | UNVERIFIED (hosted only) |
| F8 | RULING 130-S1's stated cause | The edge file went from 2,057 to 2,036 lines (not "a line shorter"); the cited line 2037 is past the end only at the tip. The three rows can never clear by themselves (the citing files are frozen). MOOT at 805e068ea: the file is 2,052 lines, the rows were cleared by the baseline's door (the set is empty; the walker 18 of 18). | CONFIRMED (`wc -l`; the walker at 805e068ea) |
| F9 | `tests/lint/readerShapeResolver.test.js` ("versions a pulse-like mutable pipeline…") | Reds (260 > 256) whenever TMPDIR is a long path, on the base and the tip alike; green with the default TMPDIR. The line's, not the point's: an environment-sensitive bound. | CONFIRMED |
| F10 | `tests/security/migration212AccessClosures.pglite.test.js` | My mutant MM3 (the staff list widened to the support role) survives every one of the builder's tests (no test refuses a support-role caller); my harness kills it. | CONFIRMED |
| F14 | (by message only) | A further finding, pre-existing (the same at 805e068ea), sent to the chair by message (rule 13). | CONFIRMED, both tips |
| F15 | `migration212AccessClosures.pglite.test.js` part 5 at 43789fc0d | Three holes, each shown by a mutant of mine that every builder test survives: (a) the ticket insert rule's own owner test removed (D8): every insert in that test and in my probe returns columns, and the read rule then refuses a row that is not the caller's own, so neither can see the insert rule's own test; issued without returned columns, a ticket for another account and a visitor's ticket are refused at the tip and accepted under D8; (b) a missing number no longer minted for the service role and definer writers (D11; the account page's own ticket road goes through such a writer); (c) a second draw per insert, every number skipping one (D13). (b) and (c) are killed by my probe; (a) by neither until the probe drops the returned columns. | CONFIRMED |
| F16 | the standing check's two new arms (`hostedDefaultHarness.js :: standingCheckSql`; the owner's file 7 and step 10, byte-identical to it) | A row for a second ticket insert rule lacking a term, for any direct write rule on the comment table (FOR ALL included), and for a new user-executable function. NO row: for a ticket rule written FOR ALL with none of the four terms (the term arm reads INSERT rules only, as F12's check reads UPDATE and SELECT only); for the four terms present but inside an OR branch (the arm tests the text); for the insert rule without its owner test (the owner test is not one of the terms); and for the numbering trigger made SECURITY DEFINER or restored to its 055 body (trigger functions are left out), i.e. the number's cure has no row. | CONFIRMED (planted, one at a time, on the whole chain at 43789fc0d) |
| F17 | 212 PART 2's loop at d852428a8, and the standing check's staff exclusion (the same text test) | The keep test reads a rule's text: a rule is kept when each of its expressions CONTAINS a call to a staff test (an OR with another branch passes; `has_role` takes any role list). No such rule is on either chain, so on the chain the keep branch keeps nothing; on a live catalogue holding one, the loop would keep it and the check would not show it. My mutant L1 (one expression enough) survives every test, mine included. | CONFIRMED (chain); hosted UNVERIFIED. CLOSED at 6b7fd57b1 (130-S12, "THE LAST SHA") |
| F18 | 212 PART 4's catch at d852428a8 | It catches a refusal of privilege only (CONFIRMED: a misspelt function or column still fails the whole paste). No builder test pins that: widening it to every error (my B1) survives their tests; my typo probe kills it. | CONFIRMED |
| F19 | the function roads after the loop, on the live project | After 212 every write to the seven tables goes through a SECURITY DEFINER function, which must not be held by the tables' rules: on the chain the functions' owner owns the tables and no table forces row security. On the live project that needs the same ownership (or a role that bypasses row security): a read-only query for the owner went by message. | CONFIRMED (chain); hosted UNVERIFIED |
| F20 | 212 PART 4's statements themselves (with or without the catch) | A misspelt relation in a `drop policy if exists` only prints "does not exist, skipping" (the old rule stays; the standing check shows it); a misspelt bucket id or a missing bucket never fails (no statement reads the bucket list), and for a misspelt id the check shows no row. | CONFIRMED (planted typos) |
| F21 | the ticket trigger (212 PART 6) at d852428a8 | It takes no number for a refusal it checks itself; a refusal it does not check (an unknown category, a null message) still uses one. The pages' payloads meet neither. My T3 (the visitor role left out of the checked branch) survives the builder's tests; my probe kills it. | CONFIRMED |
| F22 | outside the point: `supabase/functions/admin-actions/index.ts :: list_ticket_pool` | The staff page's pool listing calls the function through the service-role client, and the function requires a signed-in staff caller: refused before 212 and after (unchanged; a signed-in support caller is served). | CONFIRMED (PGlite, reading); hosted UNVERIFIED |
| F23 | the owner's read-only CHECK for his step (its bytes, sent by the chair), and the standing check | Every one of the CHECK's ten row groups goes wrong when its own door is re-opened (one plant each; rows 8 and 10 two ways). It still reads every row as it must be in six planted re-openings or breakages, all of logic and none of formatting: a branch added inside a bucket's read rule; a read rule that covers the buckets without naming them; the staff status rule loosened (the check skips it by name); the number trigger keeping its words while its logic changes; a staff function's test words left in a comment; the ticket insert rule inverted (which breaks the pages' road). The standing check catches the second and the third only. At 6b7fd57b1 the CHECK also catches the first and the third ("THE LAST SHA"). Rows 5, 6 and 8 read printed rule text: a different printing would make them read wrong, loudly, never right by accident. | CONFIRMED (planted, on the step's end state and on the deployed chain) |

## (1) EACH DOOR, by my own harness
Fifteen chain variants: production before (P0 = master 001..203), the line before (L0 = tip 001..211), P0 + 212,
P0 + 212 twice, P0 + 212 pasted as one batch twice, L0 + 212, L0 + 212 twice, L0 + 212 pasted twice, the owner's
earlier step alone, it pasted twice, it then 204..212, it + the builder's step + 204..212, the builder's step alone
(twice), it then 204..212, and L0 + the earlier step + 212. P0 equals L0 on every probe but the two that 211
already closes on the line (the old claim function's execute for the visitor and signed-in roles, open at 203);
EVERY "after" variant equals the line's whole chain on every one of 189 probes (0 differing keys, 9 variants).
The steps ALONE (the earlier step; the builder's step, applied twice) close every visitor door; they differ from the
whole chain only where 212 adds the functions' own NULL-safe test (the service role and an account with no
profile are then refused by the function) and in the rules' names.

| door | probes | open before (P0, L0), as the role the chair named | closed after (every after-variant) | variations beyond the builder's test |
|---|---|---|---|---|
| U1 the three staff functions | 88 | OPEN | a visitor: `permission denied` on all three; PUBLIC holds nothing; no other form of the names | other roles (a no-profile account, support, the town's own non-staff owner, the service role); other call shapes; a NULL where a value is expected; another row |
| U2 the comment update rule | 27 | OPEN | 0 rows on every direct write; the rule is gone | other roles (another user, a visitor, an admin); several columns; the comment functions as the road |
| U3 the seat update rule | 47 | OPEN | 0 rows on every direct write; the rule is gone | other roles (another user, a visitor, support); several columns and statement shapes; another seat |
| U4 the three bucket read rules | 12 | OPEN | a visitor, another user, an admin, a no-profile account list nothing; the owner lists only their own folder | nested folders; a top-level file; an upper-case folder name; a private bucket; a rename into another's folder |
| part 5 the request claim | 15 | (new) | four-argument form only; service role only; a visitor and a signed-in caller refused; keys per user; a missing fingerprint never "same"; a lapsed key is fresh; an empty key a no-op | named-argument call; null fingerprints both sides; another account's same key |

## (2) THE LEGITIMATE ROADS (callers listed on master AND the tip; `src/` and `supabase/functions/`)
- U1: `src/lib/gallery.js :: setCurated, setFeatured`, `src/lib/galleryUnlisted.js :: setFeaturedMap` (signed-in RPC,
  named arguments). After 212 a signed-in admin and a developer feature, unfeature, curate (CONFIRMED). No edge
  function calls them; the service role is now refused by the function itself (no caller loses a road).
- U2: no direct table write anywhere; the pages use `add_gallery_comment`, `list_gallery_comments`,
  `delete_gallery_comment`, `report_gallery_comment`; staff hide through `admin-actions` (service role). All work after
  212 (CONFIRMED: add, list as a visitor, delete by the author, refused for another user).
- U3: no page writes the seat; `stripe-webhook` and `founder-transfer` write it with the service role (CONFIRMED
  still writes); `set_founder_display_optin` works for the holder and refuses a non-holder (CONFIRMED). No page calls it.
- U4: `src/lib/imageUpload.js`, `src/lib/avatarUpload.js`: upload (upsert), remove, public link only. The owner's
  insert, upsert and remove with a returning clause in their own folder work after 212 (CONFIRMED); writing into
  another's folder stays refused. The public-URL GET is the storage server's, outside PGlite (UNVERIFIED).
- Part 5: `generate-narrative` is the only caller. No page sends a request key (`src/` on both trees). The old
  handler's call shape still works after 212 (its own behaviour on a repeat stays until the new handler is
  deployed); the new handler before 212 gets an RPC error and fails open (charges once, as before 119). CONFIRMED.
  So the edge function should go out with 212 or after it.

## (3) THE MIGRATION AS A STATEMENT
- Whole-catalogue diff, line 211 against line 211 + 212: of 1,551 objects (functions with ACL, definer, search path,
  owner and body hash; every rule; every table and column ACL; triggers; default ACLs) exactly 14 differ, all inside
  the five parts; NO grant is added (the three functions keep `authenticated` and the service role, lose PUBLIC and
  the visitor; the claim keeps postgres and the service role). CONFIRMED.
- Guards and idempotence: 212 applied twice and pasted twice as one batch: 0 failures, identical end state.
  Part 1's `create or replace` keeps parameter names, defaults, return type, definer rights and
  `search_path = public, pg_temp`. CONFIRMED.
- Order against the owner's earlier pasted step: earlier step → 204..212, and earlier step → builder's step →
  204..212: 0 failures, the same end state as the line's chain, never an old and a new bucket rule at once.
  CONFIRMED. The earlier step pasted a second time ERRORS (its two drops are unguarded) and rolls back whole: harmless,
  but not "safe twice" in the no-error sense. CONFIRMED.
- The chair's open line, now MEASURED: after the earlier step ALONE a signed-in admin still runs all three
  functions, under the modelled hosted grants AND on a chain built without them (each function carries an explicit
  grant to signed-in users from its own migration). CONFIRMED.
- What I could not model: the hosted role's right to manage rules on `storage.objects` (F7); rules the live project
  may hold under other names (F6); roles PGlite lacks (only the three platform roles are modelled).

## (4) THE SAME CLASS, ELSEWHERE (the tip's whole chain)
113 functions a visitor may execute (39 write); every staff-gated one refuses a visitor and a no-profile account
(their helpers are EXISTS-based); 29 write rules for end users read with the columns each lets them write and the
triggers that guard them; every bucket rule read. THREE siblings found (F2, F3, F4), each sent by message at once
(rule 13: nothing more about them here).

## (5) THE STANDING CHECK
The corrected check returns the three U1 rows on the line at 211 and on production after the full pack's steps 3,
4, 6, 8; none after 212, after the earlier step, or after the deploy. The pack's CURRENT step 10 returns no row in
every one of those states: it permitted what U1 closes (SECURITY-READ's word, CONFIRMED). But see F5: blind to U2 to
U4. THE 59 tolerated USER functions, each called by me as a visitor with null arguments: (i) predicates the rules
and functions call as the caller (account_is_active, current_user_*, has_*_entitlement, is_current_session,
founder_*_enabled, surveyor_stage_enabled): a visitor running them is needed and gets false; `has_role` is the named
residual (G2); (ii) a signed-in user's own actions: each refuses a visitor inside; (iii) staff reads and actions:
each refuses a visitor; (iv) the caller's own lists: empty for a visitor; (v) gallery imports and pricing: no write for
a visitor (measured). None gives a visitor anything beyond the named residual.

## (6) THE EDGE FUNCTION'S TWO RULES (handler read whole, lines 949 to 2030)
- RULE 1 holds (CONFIRMED on Node): a repeat of a claimed key, the same request or another, is refused with 400
  before any charge; nothing is spent, claimed, attached or refunded; the reservation is released (2 of 2). The
  refusal reads only the caller's own key space (another account's same key proceeds). Two requests with one key at
  once: one proceeds, one is refused (in my in-memory claim; the database's guarantee is the claim table's primary key
  under INSERT … ON CONFLICT, which only a real concurrent transaction shows). A refund requested twice lands once
  (PGlite: one refund row, balance restored once). No key leaks; no refund twice.
- RULE 2 holds in every case the builder's tests exercise (4 streamed + 1 failed: no refund; none streamed: one
  refund, against the captured spend). It does NOT hold in the case of F1 (sent by message). Neither rule OPENS a
  door: every arm of my harness that differs between master and the tip moves toward refusing or not refunding.
- Only real Deno or the edge runtime can show: the runtime's own stream and abort behaviour (F1's premise rests on
  the streams specification, which Node follows); `deno check`, `deno test`, `deno lint` were not run.

## (7) THE TESTS
Every new or changed test read: the 212 test (21), the claim tests (+7), the register test (+2), and the three edge
files (31 on my Node shim, as the builder's count). MY OWN MUTANTS: see the table below.

TWENTY OWN MUTANTS (scratch worktree at the tip; each one exact replacement, the file restored byte-identical
after each, CONFIRMED by `git status` clean). "builder" = red tests among the builder's three PGlite files (212,
claim, register) or the three edge files on my Node shim; "mine" = differing probes of my own harness.

| id | where | mutation | builder | mine | verdict |
|---|---|---|---|---|---|
| MM1 | 212 part 1 | one function revoked from the visitor role only (PUBLIC keeps it) | 4 | 11 | killed |
| MM2 | 212 part 1 | the explicit grant to signed-in users removed | 0 | 0 | EQUIVALENT: the grant already exists from 011/168, in both grant models (measured) |
| MM3 | 212 part 1 | the staff list widened to the support role | 0 | 6 | killed by mine only: a HOLE in the builder's tests (F10) |
| MM4 | 212 part 1 | the NULL-safe test removed from one function | 2 | 5 | killed |
| MM5 | 212 part 4 | one bucket's read rule scoped to the bucket alone | 2 | 6 | killed |
| MM6 | 212 part 4 | one bucket's read rule also admits a file with no folder | 0 | 6 | killed by mine only: a HOLE (F10) |
| MM7 | 212 part 4 | the old read rule of one bucket not dropped | 2 | 6 | killed |
| MM8 | 212 part 2 | the comment rule dropped from the wrong table | 1 | 8 | killed |
| MM9 | 212 part 3 | the seat drop's existence guard misspelt (never runs) | 1 | 6 | killed |
| MM10 | 212 part 5 | `same_request` NULL-unsafe | 1 | 2 | killed |
| MM11 | 212 part 5 | the claim granted to signed-in users | 3 | 2 | killed |
| MM12 | 212 part 5 | the stale-row prune deletes fresh claims | 4 | 5 | killed |
| MM13 | 212 part 5 | a repeat overwrites the stored fingerprint | 4 | 4 | killed |
| HM1 | `index.ts` | a repeat of the SAME request proceeds | 1 | 2 | killed |
| HM2 | `requestFingerprint.ts` | the guidance left out of the fingerprint | 1 | 0 | killed (builder only) |
| HM3 | `requestFingerprint.ts` | the two refusal messages swapped | 2 | 0 | killed (builder only) |
| HM4 | `refundPolicy.ts` | daily life refunds unless all five streamed | 2 | 2 | killed |
| HM5 | `index.ts` | the failure line says refunded whenever charged | 1 | 1 | killed |
| HM6 | `index.ts` | an empty paragraph counts as streamed | 1 | 0 | killed (builder only) |
| HM7 | `index.ts` | a claim RPC error refuses instead of failing open | 0 | 0 | SURVIVES BOTH: a HOLE (no test pins the fail-open on a claim error; latent while no page sends a key). MEASURED at 60536f570 and 805e068ea: on a claim error the handler fails open; the same key twice runs twice and is charged twice, never free (an outage's cost falls on the user, not a door) |

Twenty: 16 killed by the builder's tests, 2 more by mine only (holes), 1 equivalent, 1 surviving both (a hole).
The builder's own mutants were not re-run (they are claims; mine are different by construction).

## (8) NOTHING ELSE MOVED
- `tests/security` whole on the tip: 168 files passed, 1 skipped; 2,136 tests passed (exit 0). CONFIRMED.
- `tests/lint` whole on the tip: 4 failed files / 5 failed tests of 3,462; four of them are the line's own
  (`proseComposed` 1, `proseCorpusBytes` 2, `siteCoherenceRatchet` 1: red on the base by the same names, CONFIRMED);
  the fifth is F9 (my TMPDIR; green with the default). CONFIRMED.
- Typechecks on the tip: `typecheck:ratchet` 167 of ceiling 167; `typecheck:domain:strict` 1,113 of 1,113; ESLint on
  every JS file the point touches: exit 0. CONFIRMED.
- The rehearsal's tests (`tests/ops/migrationRehearsal.test.js`): 15 of 15. CONFIRMED.
- The point changes NO file under `src/` (0 files, `git diff --name-only`). Births on corpus C, 100 towns (every
  ninth row of `plan-C.json`: 17 thorps, 17 hamlets, 16 villages, 17 towns, 17 cities, 16 metropolises), base
  against tip with the eleventh chair's `births.mjs`: 100 of 100 records byte-equal (100 distinct hashes). CONFIRMED.
- The urgent pack's 105 functions (the chair's "confirm"): 69 open at 210 and on production's 203, 0 at 211 and at
  212 (one absent at 212: the replaced three-argument claim). CONFIRMED.

## (9) FOR THE OWNER
- THE EARLIER STEP (21:52, as the owner holds it; its bytes came in the chair's message): CORRECT: every door
  closed on production's chain (001..203); it differs from the line's end state only in what 212 adds (the
  functions' own NULL-safe test, the rules' new names). The signed-in admin and developer keep their road, in both
  grant models. MINIMAL: six statements, each a narrowing, nothing granted. SAFE on production as it stands: one
  batch, 0 failures, all or nothing; pasted a second time it errors on its first unguarded drop and changes nothing.
  The deploy's 204..212 then applies with 0 failures and the line's end state. CONFIRMED.
- THE BUILDER'S STEP (its bytes came later by the chair's message: five guarded lines, then 212's part 4 verbatim):
  line for line the reconstruction I had already run (212's lines 194 to 196, 199, 202, and part 4). CORRECT,
  MINIMAL, SAFE: pasted once or twice on production's chain, 0 failures and no error; the same end state before or
  after the earlier step; the deploy after it applies with 0 failures. CONFIRMED.
- THE BUILDER'S READ-ONLY CHECK (its exact bytes): 8 rows before and 6 after on production's chain and the line's,
  the step once or twice, before or after the deploy (CONFIRMED). It lists the functions by name in every form, and
  UPDATE and SELECT rules by ANY name with the read rules' conditions: it shows a second bucket-wide read rule under
  another name (7 rows). It is blind to a rule written FOR ALL (F12): the filters should read `cmd in ('UPDATE',
  'ALL')` and `cmd in ('SELECT','ALL')`, and the owner's expected result should say that every read row must show
  the folder condition. It does not cover F5's general rules check, nor the next tip's insert rules.
- ADVICE (vetoable): paste the storage lines as a step of their own, LAST (F7), so that a refusal on that table
  leaves the other doors closed instead of rolling them back with it (the dashboard's storage policies page is the
  fallback); deploy the edge function WITH or AFTER 212, never before ((2) above).
- THE PLAIN WORDS: the builder's STATE and TIP words are true as executed for U1 to U5 and rule 1; rule 2's "a
  paragraph the user already received is kept and charged" is not true in F1's case. The owner's own plain-words
  text did not reach me: NOT judged.

## (10) THE WHOLE WORD, AND THE CHAIR'S RULINGS
**STANDS WITH NAMED LIMITS.** 212 closes the four doors on both chains, twice, pasted, and in every order with the
owner's steps; it changes nothing else (14 of 1,551 catalogue objects, all inside its five parts; no grant added);
every legitimate road works; rule 1 holds; the suites and the typechecks sit where the line's do; nothing else moved.
THE LIMITS, each to be cured before landing or named for the owner (the chair's call):
1. F1: rule 2 did not hold in one case at 60536f570: RULED 130-S2 and cured at 805e068ea (CONFIRMED). Its cure has
   ONE opposite case, D1 (charged with nothing received when the runtime keeps the request's signal): a one-line
   cure, red first, before landing; and D2 (honest stalls are paid and not kept) for the owner.
2. F5: the standing check cannot see U2 to U4. Add a read-only rules check (by any name) beside it.
3. F6 and F7: closing by name, and one file rolling back whole. The owner's check by any name; the storage lines
   pasted on their own.
4. F10, HM7 and DM2: four test holes (a support-role caller refused; a top-level object not listed; a claim error
   failing open; the stream's failure path after exactly one delivered line).
4b. F12: the owner's read-only check misses rules written FOR ALL; widen its two filters.
5. Rule 1's refusal gives up 119's lost-stream retry (a paid run whose stream was lost cannot be fetched again by
   its key): latent while no page sends a key; the builder named it (its call 1).
6. F2 to F4 (by message): outside this point's doors; each the chair's to route.

THE CHAIR'S RULINGS ON THIS POINT:
- **130-S1: RIGHT in effect** (a frozen archival record, one cause, signed and recorded), but its stated cause is
  imprecise and its rows are permanent (F8), and it overrides the baseline's own law ("To add one: you cannot"):
  it belongs on the owner's veto list as such.
- **"212 needs no change" (23:33): TOO NARROW.** True for every order rehearsed (CONFIRMED), blind to F6 and F7 (the
  live project's rule names; the storage table's ownership) and to F1 on the edge half.
- **CHAIR-READ-211 §6 accepted as wrong for unpinned UPDATE rules: RIGHT, and TOO NARROW** (the class reaches
  further: see the siblings sent by message).
- **The intake ("the standing check no longer permits what the migration closes"): BLIND to the rule doors.** A
  function-grant check cannot see rules (F5); the ruling should have asked for a rules check as well.
- The chair's 21:31 grep (no browser call among the 105): consistent with my reading; I re-executed only the 105's
  state (69 to 0).
- The particulars' "the public-URL GET does not go through these rules": the storage server's behaviour, not
  checkable here (UNVERIFIED).
- **130-S2 (my F1 cured in this point): RIGHT, and TOO NARROW by one case (D1):** "a refund needs nothing delivered"
  is built as "no refund once something was delivered"; a run that delivered nothing and then succeeds server-side
  still keeps the charge.
- **130-S3: RIGHT** (judged at 43789fc0d, "THE SECOND DELTA": the comment road is unchanged for every role; no
  caller loses a road). **130-S4 (b): RIGHT, with named limits** (the same section: F14, by message; F15's
  holes; F16's blind arms). **130-S5, 130-S7, 130-S8, 130-S9: RIGHT; 130-S6: RIGHT with named limits** (judged at d852428a8, "THE LAST
  DELTA": F17 to F21). **130-S10 and 130-S11: RIGHT** (judged at 3da5eed3f: every mutant of mine that had survived is now
  killed by the builder's tests). By my census
  of the 29 end-user write rules at 60536f570, the tables with a write rule open to an ORDINARY signed-in user, a
  fronting definer function, and no direct page or edge write on either tree are exactly the comment table, the
  three report tables, the vote table and the reaction table (CONFIRMED by grep over `src/` and
  `supabase/functions/`, a scan of every multi-line `.from(t)` chain that inserts, updates, upserts or deletes); the
  staff-only update rules and the tables pages write directly (towns, campaigns, the profile's four columns,
  tickets and deletion requests on insert) are outside that class; one more finding went by message (F13). Their direct rules reach only the actor's own content (F11's
  measure), which bounds what each closes.
- **130-S4 (a): RIGHT** (see the delta's last line).

## THE DELTA: 60536f570 → 805e068ea (RULING 130-S2, my F1's cure)
Two commits: c438f51cc (the stream's close guarded; a count of CONTENT lines, a field's value or the result, taken
only after the write succeeds; the daily-life rule and the stream's failure path refund only at count zero; at most
one refund a run; every generation type) and 4ab887470 (130-S1's rows cleared, see F8). Read whole; my own harness
(Node, the repository's mocked form), every case with the request's abort signal aborting on the cut AND kept (the
runtime's behaviour is not known here). Outcomes at 805e068ea (the same cases on master and 60536f570 went to the
chair by message, rule 13):

| case at 805e068ea | outcome |
|---|---|
| daily life: 4 paragraphs received, then the client goes | not refunded |
| daily life: all 5 received, the client goes before the result | not refunded |
| narrative: thesis received, then the client goes | not refunded |
| progression: thesis received, then the client goes | not refunded |
| a free narrative: thesis received, then the client goes | the free claim is not given back |
| daily life: all fail AND the client goes (refund calls) | 1 (the latch; 60536f570: 2) |
| narrative: the client goes BEFORE any content, signal ABORTS | refunded |
| narrative: the client goes BEFORE any content, signal KEPT | **NOT refunded, nothing received (D1); master and 60536f570: refunded** |
| thesis provider failure, nothing delivered | refunded |
| daily life 4 delivered + 1 failed, not cut | not refunded (as at 60536f570) |
| narrative, every pass fails after the thesis, not cut | its result line, not refunded (as on master) |

- THE CURE HOLDS for what F1 named: no refund after content was delivered, for every generation type; one refund at
  most. CONFIRMED. The builder's 6 new tests are red on 60536f570 (6 of 13 in the file) and its function's 7 test
  files pass 73 of 73 at 805e068ea on my Node shim (CONFIRMED; not Deno).
- **D1, THE OPPOSITE DOOR** (CONFIRMED in Node; the runtime UNVERIFIED): when the edge runtime does not abort the
  request's signal on a disconnect, a client gone BEFORE any content is now charged in full with nothing received.
  Every content line then fails to enqueue (correctly uncounted), the run completes, and the SUCCESS path refunds
  nothing. A real trigger: the browser's own 45 s idle watchdog firing before a slow thesis. Suggested cure, red
  first: at the end of every success path, refund when the count is zero (the same latch). Sent to the chair at once.
- D2 (read, both trees; PLAUSIBLE): the browser throws away a run that ends without its result line or with a
  terminal error line (`src/lib/ai.js`), and the store clears the partial prose (`aiSlice.js`, F20). So after the
  cure an honest user whose run stalls (45 s idle, 180 s overall) or drops after the thesis pays and keeps nothing.
  On production's client `requestDailyLife` is live: at the tip a daily life that fails after one or more paragraphs
  is not refunded, and the client clears its paragraphs. The owner's trade-off (the client keeping what arrived would
  make "delivered" mean "kept"); at the least, ship the edge function with the line's client (which retires
  `requestDailyLife`).
- MY FIVE MUTANTS OF THE CURE: status lines counted as content (builder 4 red, mine 3: killed); the failure path
  refunding up to one delivered line (0 and 0: SURVIVES BOTH, a hole: no test reaches the stream's failure path after
  exactly one content line); daily life counting generated paragraphs again (builder 1: killed); only the result line
  counted (2 and 2: killed); the narrative's success close unguarded (1 and 1: killed). Each restored, the tree clean.
- Siblings in the other charging edge functions: only `generate-narrative` streams; `generate-chronicle` (read) and
  the eight others (by their shape) return one body and refund only on a failure that returns no content; only
  `generate-narrative` calls the request claim. No sibling found. The others were not read whole.
- Nothing else moved by the delta: it touches one handler, its test file, two records and the citation baseline;
  the citation walker 18 of 18 and the lighting census 34 of 34 at 805e068ea (CONFIRMED). `tests/security` and the
  whole `tests/lint` were not re-run on it (no SQL or security test changed; the shards' job).
- Ruling 130-S4 (a) (the map counter, named, not in this point): RIGHT. The column feeds only the tile's printed
  count and the "most viewed" sort (every reader of it, by grep over the chain and `src/`): no money, gate, curated or
  featured slot.

## THE SECOND DELTA: 805e068ea → 43789fc0d (RULINGS 130-S3 and 130-S4 (b))
Read whole: 212 PART 2 gains one guarded drop (the comment table's direct INSERT rule); a new PART 6 re-creates the
ticket table's INSERT rule holding a new ticket's four staff-owned columns at their defaults (status 'new', priority
'normal', no assignee, no linked FAQ; the owner test kept) and re-states the numbering trigger's function so that a
direct insert by the visitor or signed-in role always gets a minted number (still SECURITY INVOKER; search_path
gains pg_temp); the standing check's two new arms; their tests; DEPLOY.md; the rehearsal's purpose text; the census
(+9 titles, +2 suites: the 8 new cases and the planted one, consistent). My own probe (eight comment cases by role,
both ticket pages' exact payloads as two accounts, a chosen number, each staff-owned column, a definer writer of my
own, the service role), run on the line's chain (001..212) at both tips, and on production's chain plus 204..212 at
43789fc0d: production's equals the line's on all 28 probe lines. Outcomes at 43789fc0d (rule 13: tip only):

| the chair's question | at 43789fc0d |
|---|---|
| does commenting through the function still work for every role that could before? | YES. All eight cases equal production's chain today and 805e068ea: a visitor refused by the function as before; a user on another's town and on their own, admin, support, developer: added; an inactive account and a private town: refused by the function; the visitor's list shows the same comments. The direct insert is refused. No caller of a direct comment insert exists on either tree (`src/lib/gallery.js` calls `add_gallery_comment` on master and the line; nothing in `supabase/functions/` or `scripts/`). |
| do the two pages' ticket inserts still get the next number, in order, no gap or reuse? | YES for order and reuse: as two accounts, SF-000001 then SF-000002, with a new ticket's defaults. A gap: the trigger draws the number before the rule's check, so any refused insert uses one up; that is the sequence's property since 055 and the same at 805e068ea; the pages' own payloads are not refused, so back-to-back page inserts are consecutive. No test of the builder's pins consecutiveness (F15 c). |
| can a direct insert naming an existing number break the next page insert? | NO: a named number (the next one, or a far one) is replaced by a minted one and the next page insert is accepted. The owner's update rule holds the number (refused, measured), so no user road writes it. Writers that keep a number they write: the service role and definer functions (by design); none supplies one today. |
| does the trigger's role test hold for a definer function inserting on a user's behalf? | The test reads `current_user`, which inside a SECURITY DEFINER function is the function's owner: such a writer keeps a number it supplies and gets a minted one when it supplies none (CONFIRMED with my own). It HOLDS for every writer that exists: by catalogue, exactly one function body inserts tickets (`create_ticket`: definer, not executable by the visitor or signed-in role, names no number), and nothing in `src/`, `supabase/functions/` or `scripts/` writes the number. A new user-executable function is a standing-check row (F16). |

- Gates at 43789fc0d: the builder's two files 55 of 55 (`migration212AccessClosures`, `hostedDefaultGrants`). The
  rest of `tests/security` and `tests/lint` were not re-run by me (the builder reports 2,145 and the line's four).
- MY SEVENTEEN MUTANTS OF THE DELTA (each restored, the tree clean; my harness's own probe beside the builder's two
  files): 14 killed by the builder's tests (the trigger's role test removed, read from `session_user`, the trigger
  made SECURITY DEFINER, the role list without the signed-in role; each of three pins dropped or widened; the comment
  drop removed or never run; PART 6's guard never true; each of four arms of the standing check broken), 2 killed by
  my probe only (D11, D13: F15 b and c), 1 survives both (D8, F15 a), killed by a third probe without returned
  columns. One of my first runs was void (my runner read `$$` in a replacement text as a pattern: the mutant broke
  the whole file); fixed and re-run, it is among the 14.
- F14 (by message only): pre-existing (the same at 805e068ea); the chair's to rule.
- NOT JUDGED: the owner's lines for 130-S3 and 130-S4 (b) (their bytes did not reach me); anything hosted; the
  draw under true concurrency.

## THE LAST DELTA: 43789fc0d → d852428a8 (RULINGS 130-S5 to 130-S9)
Read whole: 212 PART 2 becomes one loop that drops, by property, every INSERT, UPDATE, DELETE or ALL rule for
public, anon or authenticated on seven tables pages write only through SECURITY DEFINER functions (each drop named in
a NOTICE; a rule whose expressions call a staff test is kept); PART 4's three bucket blocks catch a refusal of
privilege and WARN; PART 6's trigger checks a user's direct insert before it takes a number, and the ticket owner's
update rule is dropped; the standing check reads every door by any name (FOR ALL as every command); the edge
function refunds a successful run that delivered nothing, through the same once-only refund. My own probes: the
loop on four chain states; 49 road and door lines as the real roles on ten chain states; the bucket catch under a
real refusal (a role that does not own the table) and a planted one; the trigger's order; every generation type in
both runtime behaviours; the owner's two pastes assembled by me from the migration's text at this sha and run as
the SQL editor runs them (one implicit transaction a paste). Outcomes at d852428a8 (rule 13: tip only):

| the chair's question | at d852428a8 |
|---|---|
| (i) the loop | On production's chain (203) and the line's (211) the seven tables carry 16 rules: it drops the 10 end-user write rules, each named, and keeps the 6 own-row read rules; after the owner's 21:52 bytes or the builder's U7 step it drops 8; a second run drops nothing. Every rule there has no TO clause (in scope); a rule TO the signed-in role is in scope too. No road writes these tables through a rule: the pages call 8 definer functions; the only direct write in code (`stripe-webhook`, the seat) uses the service-role client. Limits: F17 (the keep test), F19 (the live project's ownership). |
| (i) the class | WHOLE by my census: after 212, 18 end-user write rules remain, the same on both chains, every one on a table the pages write directly (towns, maps, profiles, deletion requests and ticket inserts) or on `storage.objects` (the owner's own folder). The seven are my six plus `founder_seats`. |
| (ii) every road | 38 roads, as the real roles (eight comment cases, a listing, deleting one's own; a vote and unvote; a reaction and un-reaction; a dossier, map and comment report by a non-owner through their functions; the seat holder's opt-in and the service role's seat write; the page's ticket insert; staff claim, status, FAQ and reply as the admin edge function calls them; the owner's reply; the owner reading the ticket directly, in the list and in the thread): IDENTICAL before (production and the line) and after, on all seven after-states and between the two pastes. The 11 direct writes 212 closes are refused or change nothing in every after-state. |
| (iii) the bucket catch | A real refusal: three WARNINGs, the rules unchanged, the paste commits, and the standing check then shows the three rules. The whole 212 with the refusal planted on those rules only: three WARNINGs, every other part applied, the check shows the three rules. A refusal after the block's own drop: the old rule is restored with the block. Loud: a misspelt function or column fails the paste. F18, F20. |
| (iv) the trigger's order | A refusal the trigger makes (a visitor, another user's ticket, a staff column) takes no number; a named existing number is stored as the next one and the page's next insert follows in order; my D13 is now red in the builder's tests. F21. |
| (v) the stream cure | Every type (narrative, progression, daily life) and a free narrative, the request's signal aborting on the cut AND kept: a client gone before any content is refunded once (the free claim released once); content received and then cut is never refunded; everything received: none; a failure with nothing delivered: one; all failing and cut: one call. No case refunds twice or after a content line was delivered. The function's seven test files 82/82 on my Node shim. Unchanged limit: a client that stops reading but stays connected is charged with nothing read (the stream counts what it accepted). The claim error still fails open and charges, as designed. |
| (vi) the owner's two pastes | PASTE 1 (the loop; the ticket rule, the trigger function, the owner-update drop) and PASTE 2 (the three bucket blocks) run alone, after the 21:52 bytes and after the U7 step, each twice: no error; printed: the loop's 10 (or 8) drop NOTICEs, then only "does not exist, skipping" NOTICEs; no WARNING. 204..212 then apply with 0 failures and the end equals the line's chain on all 1,536 catalogue entries (also with no pastes). The builder's new CHECK's bytes did not reach me: the doors it reads number 8 after the pastes on every path (3 functions, 3 own-folder read rules, the ticket insert and staff update rules); ALONE, the 3 function rows keep whatever grants they had (the pastes do not touch them; the 21:52 bytes or 212 do), so the count alone does not tell: their values must be read. The standing check (step 10, byte-identical to the generated text) is for after the deploy: 0 rows on every path. |

- Gates at d852428a8: the builder's four changed files 135 of 135 (`migration212AccessClosures`, `hostedDefaultGrants`,
  `tests/ops/migrationRehearsal`, the lighting census walker). The rest of `tests/security` and `tests/lint` not re-run
  by me (the builder reports 2,176 and the line's four).
- MY SIXTEEN MUTANTS OF THE DELTA (each restored, the tree clean): 13 killed by the builder's tests (the loop's role
  filter, its DELETE rules, a table left out; the warning lowered; a second draw; the trigger's own-author test, its
  priority test, the service role always minted; the owner-update rule kept; the edge's success refund for one
  delivered line, the progression path without it, the latch removed, the success refund never firing), 2 by mine only
  (B1 the catch widened, T3 the visitor role left out of the checked branch), 1 by neither (L1, F17).
- NOT JUDGED: the builder's new CHECK's bytes; whether the dashboard's SQL editor shows NOTICEs and WARNINGs;
  anything hosted (ownership, the editor's rights); the last small delta (130-S10) has not reached me.

## THE LAST TIP AND THE OWNER'S STEP: d852428a8 → 3da5eed3f (RULINGS 130-S10, 130-S11)
The delta touches tests, the standing check, the records and the census only: the migration, the edge function and
`src/` are byte-identical to d852428a8 (CONFIRMED by `git diff`). The pushed paragraph on the unbuilt residual no
longer states its effect. Gates: the builder's changed files 133 of 133 (`migration212AccessClosures` 47,
`hostedDefaultGrants` 48, the census walker). Every mutant of mine that had survived a builder test (the ticket insert
rule without its owner test; a missing number not minted for the server's writers; a second draw per insert; the
bucket catch widened to every error; the visitor role left out of the trigger's checked branch; the loop's keep test
satisfied by one expression) is now killed by the builder's tests (CONFIRMED, six re-runs, each restored).

**The owner's one step, three pastes, assembled by me from the migration's lines at this sha** (PASTE A = PART 1
whole; PASTE 1 = PART 2's loop and PART 6; PASTE 2 = PART 4, separate and last; PART 5 goes with the release), each
run as one transaction, alone on production's 001..203, after the owner's 21:52 bytes and after the builder's first
step, each twice: never an error. Printed: PASTE A nothing; PASTE 1 the loop's 10 drop NOTICEs (8 after either
earlier step), then on a second run one "does not exist, skipping"; PASTE 2 three such skips each time; no WARNING.
204..212 then apply with 0 failures and the end equals the line's chain on all 1,536 catalogue entries on every
path; every road (49 lines as the real roles) is identical to the line's after it. PASTE A changes only the staff
test line of the three functions' bodies (diffed against production's): for a signed-in admin nothing (allowed), for a
signed-in non-admin nothing (refused by the function), for a visitor nothing beyond the grants (refused), and for a
signed-in user with no profile row the refusal moves into the function: on production the function's own test lets
that caller through but the table's account trigger refuses the write. The builder's word on it is right, and on
production it was not an open door.

**The two read-only queries, as bytes.** The PRE-CHECK reads its 15 rows on production as expected (one owner,
no table forcing row security, eight definers). The CHECK (26 rows): alone, 22 rows are not as they must be before
the step; PASTE A turns the function rows right, PASTE 1 the write-rule and ticket rows, PASTE 2 the bucket rows; after
either earlier step, PASTE A and PASTE 1 finish it. After PASTE 2, and after 204..212, every row is as it must be on
every path, and the standing check reads 0. F23 names what it cannot see.

**For the owner, in one list (the limits of point 130 at 3da5eed3f):**
1. The CHECK and the standing check read text: the re-openings named in F23 pass one or both. Read them as a guard
   against drift, not as proof.
2. Not verified here, only on the live project: the PRE-CHECK's 15 rows (every road after the loop depends on one
   owner and no forced row security); whether the SQL editor shows the NOTICEs; whether the editor may change the
   bucket rules (if not, PASTE 2 prints three WARNINGs, the bucket rules stay as they were, and the CHECK's bucket rows
   read wrong).
3. One further finding is the owner's product question (F14, by message).
4. The stream cure's costs, named by the builder and measured here: a user whose connection drops after some text
   pays and keeps nothing on today's page; a client that stops reading but stays connected pays for nothing read; a
   retry during a database hiccup on the request claim can be charged twice (the claim fails open by design).
5. Deploy the edge function with the release's client (the live Daily Life case before it).
6. The residual 130-S4 (a), named for the owner by the chair, is not built.
7. Ticket numbers skip where an insert is refused by a table constraint (cosmetic).
8. Outside the point: the staff page's pool listing is refused on its own road (F22).

## THE LAST SHA: 3da5eed3f → 6b7fd57b1 (RULING 130-S12 and two fixes to the owner's CHECK)
The migration changes in one header comment line and the loop's three lines between 3da5eed3f and 7572f4050, and
is byte-identical from 7572f4050 to 6b7fd57b1; the edge function and `src/` are unchanged (CONFIRMED by `git diff`).
The loop keeps a rule only when each of its expressions IS a bare call of one of three staff tests (`has_role`
leaves the list): on production's chain and the line's it drops the same 10 rules (8 after either earlier step) and
nothing on a second run; planted, a rule mixing an owner test with a staff call and a `has_role` rule are dropped,
each with a NOTICE, and rowed by the standing check; a bare staff call, with or without the schema prefix, is kept;
a staff call joined to anything else is dropped (it fails closed: no road writes these tables through a rule). F17
is closed. The owner's three pastes at this sha (PASTE A and PASTE 2 as at 3da5eed3f, PASTE 1 changed in those three
lines), alone and after the 21:52 bytes, each twice: never an error; the CHECK (its final bytes, by message) reads all
26 rows as they must be after the step and after 204..212 (0 failures), and the standing check 0. The staff status
rule prints as a bare staff call on both chains and reads as set aside in row 9, also when it prints with the schema
prefix; a printing that wrapped the call or named another schema would make row 9 read wrong, loudly. Under F23's
plants the CHECK now reads wrong for the branch inside a bucket rule (rows 5 and 6) and for the loosened staff rule
(row 9, also when only its CHECK expression is loosened); a read rule covering the buckets without naming them still
passes the CHECK and is rowed by the standing check; the remaining three of F23 are limits of a text check (a run as
the role catches them).

**The whole word, at the point's last sha: STANDS WITH NAMED LIMITS.** The owner's list above stands, its first item
read with this section.

## WHAT I DID NOT CHECK
- Anything hosted: the live catalogue (rule names, owners, grants), the storage server and its public road, the SQL
  editor's rights on `storage.objects`, the API layer between a page and the tables, the edge runtime. No request
  was sent to anything hosted.
- Deno (`deno check`, `deno test`, `deno lint`) and the edge runtime's own stream and abort behaviour.
- True concurrency of the claim (PGlite is one connection).
- The owner's plain-words text. (The builder's U7 step and check bytes came later and were judged exactly.)
- At 805e068ea: `tests/security` and the whole `tests/lint` (only the two walkers its files touch). At 43789fc0d:
  the rest of `tests/security` and `tests/lint` (only the builder's two changed files), and the owner's lines for
  130-S3 and 130-S4 (b) (their bytes did not reach me). At d852428a8: the builder's new CHECK's bytes; the rest of
  `tests/security` and `tests/lint`. At 3da5eed3f: the rest of `tests/security` and `tests/lint` (the builder reports
  2,185 and the line's four; the chair's shards run the whole suite).
- The whole suite (the chair's four shards run it), the build, e2e, a browser.
- Other edge functions' money paths (only `generate-narrative`'s handler was read whole); the payment webhook.
