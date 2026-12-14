# ENGINE-CURE 1 — STATE

## ENGINE-CURE 1 — seat started

- Seat: ENGINE-CURE 1, a builder of the sixteenth chair.
- Branch: `lane/engine-cure-2026-12-06` (pushes only this branch; no pull request).
- Base HEAD: d96fd003fa46d16c06aa585afa1b63d082eb532a (the engine check's lane at d96fd003fa; checked).
- Hour: 2026-12-06T22:19Z (date -u).
- Plants: numbered E-1, E-2, ...

## ENGINE-CURE 1 — the two cures (written 2026-12-06 23:04 UTC; code commit 08c52c152)

CONFIRMED = executed in this seat (Node, vitest, the REAL handler bundled by `e2e/support/engineFunction.js`);
PLAUSIBLE otherwise. The Deno arms in `supabase/functions/engine-generate/index.test.ts` are UNEXECUTED here
(no Deno on this machine); they run in CI's `deno-tests` job. They were read twice and pass an esbuild TS parse.

### What is guaranteed now
- CURE 1. For the rate guard and the cost log, a caller with no account is counted by `cf-connecting-ip` alone,
  and only when the value has the shape of an IPv4 or IPv6 address (`_shared/requestMeta.ts :: edgeClientIp`, a
  NEW export beside `readRequestMeta`, which is unchanged; `UNKNOWN_CLIENT_IP` = `0.0.0.0`). Absent or malformed:
  the one shared bucket `ip:0.0.0.0`. The limiter's identity is `ip:` and `callerHash('ip:' + address)`, the
  same 16 hex the cost log writes as `caller_hash` (same key, no new secret, no new variable). A signed-in key
  is unchanged (`engm:u:u:<id>`). No other function changed; the bot guard and its log line are untouched.
- CURE 2. For every metered op the body outside its record bags (`derive`: `pins`; `regenSection`: `settlement`,
  `locks`; `generate`: none) and its config's four toggle bags is held to 32 KB with `generate`'s reply
  (413 `payload_too_large`, `maxBytes` 32768). The record bags keep the 1 MiB whole-body cap.

### Proofs (CONFIRMED)
| Arm | File :: title (abridged) | Base | Cure | Plant that reds it |
|---|---|---|---|---|
| same cf address, other two varied every call → 6 served, 7th 429, one key | CallerBucket :: the same cf-connecting-ip… | red | green | E-3, E-4 |
| no cf address, other two varied → ONE bucket `engm:u:ip:0.0.0.0`, 7th 429 | CallerBucket :: no cf-connecting-ip… | red | green | E-1, E-12 |
| malformed cf address (7 shapes) → shared bucket; cost log counts the sentinel | CallerBucket :: a malformed cf-connecting-ip… | red | green | E-2, E-6, E-7, E-12 |
| no limiter key (`p_key`) holds the address or a fragment; keyed, not a plain digest (IPv4, IPv6) | CallerBucket :: no key the limiter… | red | green | E-3, E-4, E-11 |
| two addresses → two keys; one address → one key | CallerBucket :: two addresses… | green | green | E-4 |
| signed-in key `engm:u:u:user-1`, `engd:u:u:user-1` | CallerBucket :: the signed-in key… | green | green | E-5 |
| cost log `caller_hash` for 203.0.113.7 = `75a92710625508ca` before AND after; limiter key carries it | CallerBucket :: the cost log's caller_hash… | red (key half) | green | E-3, E-4, E-7 |
| helper: sentinel literal; well-formed IPv4/IPv6 answered; other two headers never read; 20 malformed shapes; `readRequestMeta` order kept | edgeClientIp (5 arms) | not run (no export at base) | green | E-1, E-2, E-11, E-12, E-13 |
| derive / regenSection: config or a top-level key past 32 KB outside the bags → 413 `{payload_too_large, 32768}`, no client made (4 arms) | RecordOpsRest | red (200) | green | E-8 |
| the record bags keep the 1 MiB cap (pins, settlement, locks at 300 KB admitted; 1 MiB+ refused) | RecordOpsRest | green | green | E-9, E-10 |
| the client's own largest derive / regenSection bodies: rest ≤ 32 KB, served 200 by the handler | RecordOpsRest | green | green | E-9, E-10 |

Plants E-1…E-13: each applied to the cured file, the named files run, every plant reds exactly the arms
above, and each file was restored byte for byte (sha256 before = after, checked by the plant script, 13 of 13).
"Base": d96fd003fa, the two handler files run against the uncured function before the cure was written (CONFIRMED: 5 + 4 red).

### Cure 2's measure (CONFIRMED; the real store pressed to every bulk control, the worst name and seed)
| Op | World | Caller | Whole body (B) | Rest outside bags (B) |
|---|---|---|---|---|
| regenSection npcs / history | metropolis, exclude-all | `runRemoteRegenSection` as `settlementRegenAction.js` calls it | 871,012 / 870,993 | 3,537 / 3,540 |
| derive | metropolis, exclude-all | `regenerateWithLayerRemote` (stored config / record.config) | 264,851 / 265,800 | 2,565 / 3,514 |
| regenSection npcs / history | metropolis, force-all | as above | 1,685,098 / 1,685,079 | 3,537 / 3,540 |
| derive | metropolis, force-all | as above | 780,579 / 781,528 | 2,565 / 3,514 |
| regenSection / derive | city, exclude-all | as above | 863,218 / 265,220 | 3,432 / 3,406 |
Largest honest rest: 3,540 B against 32,768: no stop on cure 2. The surveyor preview's derive sends a config
walled by `validateSettlementConfig` (not driven here; PLAUSIBLE smaller than the store's config).
NAMED FOR THE CHAIR (not mine, nothing changed): a force-all metropolis's `regenSection` body measures
1,685,098 B, over the 1 MiB whole-body cap, so that honest call is refused 413 today and after this cure alike.

### Gates (each whole, each to its own log)
| Gate | Result | Note |
|---|---|---|
| my three files | green 18/18 | CONFIRMED |
| tests/build/engineGenerateBodyCap.test.js | green | CONFIRMED |
| tests/lib/engineRemote*.test.js (5 files) | green | CONFIRMED |
| npm run validate:edge | green | CONFIRMED |
| tests/edgeFunctions | 5 files red, 36 green (946 tests pass) | every red file is on the reader's committed-bundle list (aiCharter, aiGrounding, aiOutputSchema, intentAtlas freshness; edgeSharedBundleReproducibility); edgeClientIp green. Not mine. |
| tests/lint | 10 files red at first run | MINE, cured in 08c52c152, RE-RUN GREEN (19/19): mutationCoverageManifest (a manifest row for edgeClientIp.test.js, citing plants E-1, E-2, E-11, E-12, E-13), negativeAssertionAnchor (two one-line `anchored:` markers in CallerBucket). Not mine (no file of this lane named): proseWiringCensus, proseComposed, proseCorpusBytes, siteCoherenceRatchet, tuningRegister (src/domain/display), writerReach; ledgerCitationIntegrity (the ledger ref was not fetched; fetched after, not re-run). |
| sovereigntyLightingContract walker | red | STORED FIGURE NAMED, NOT RE-RECORDED: the test-file count, recorded 3,996, measured 4,099 with this lane's 3 new test files (4,096 without them, by arithmetic: PLAUSIBLE). The signing is the owner's. |
| tests/security | NOT FINISHED | the gate script reached its 30-minute background limit inside this directory (1 file read: playerFilesAtRest red on its feed census, which names no file of this lane). Left for the next seat. |
| typecheck:ratchet, typecheck:domain:strict, eslint | run by the lane pre-push hook on the push of this commit | see the push's outcome in the final message |

### Log
- 2026-12-06 22:19 UTC: seat started; first STATE pushed (224fa365).
- 2026-12-06 23:04 UTC: both cures built and proven; code committed 08c52c152; this section written.
- LEFT: tests/security whole; ledgerCitationIntegrity re-run with the ledger fetched; the Deno suite (CI).

## ENGINE-CURE 2 — seat started

- Seat: ENGINE-CURE 2, a builder of the sixteenth chair.
- Branch: `lane/engine-cure-2026-12-06` (pushes only this branch; no pull request).
- Base HEAD: ca1a8a913bbb318e19a17b4861ff4b77541c0898 (ENGINE-CURE 1's last commit; checked).
- Hour: 2026-12-06T23:10Z (date -u).
- Plants: numbered on from E-13 (E-14, E-15, ...).
- Parts, in order: A (measure the big town, build nothing), B (a refused call and the cost log), C (the body's size before it is read), D (measure only), E (gates).

## ENGINE-CURE 2 — parts A, B, C, D (written 2026-12-06 23:20 UTC; code commit 11af87b30)

CONFIRMED = executed in this seat (Node, vitest; the REAL handler bundled by `e2e/support/engineFunction.js`;
the client's own callers driven with a capturing fetch). The Deno arms in `index.test.ts` are UNEXECUTED here
(no Deno); they pass an esbuild TS parse and run in CI's `deno-tests` job.

### PART A — the big town: MEASURED, NOTHING BUILT (stopped here for the chair's ruling)
Method (CONFIRMED): the real store, every size, 10 seeds each (`measure-seed-0..9`), toggles in three states:
none (`resetAllToggles`), exclude-all and force-all (every bulk control of the institution, service and goods
grids pressed). `generate`: the body `runRemoteGeneration` posts for the store's own request. `regenSection`:
`runRemoteRegenSection` as `settlementRegenAction.js :: remoteRegenParts` calls it, both sections (20 bodies a
cell). `derive`: `settlementRederiveAction.js :: regenerateWithLayerRemote` with the stored config. "Edited": the
record carries a DM layer setting every npc's name, status and note, every institution's name and note and every
faction's name (notes at the 280-character limit), and a full legacy `locks` bag (every npc id); the derive is
handed that layer. Cell: largest KB / 95th percentile KB / bodies over 1 MiB (1,048,576 B).

| Op | Toggles | Town | thorp | hamlet | village | town | city | metropolis |
|---|---|---|---|---|---|---|---|---|
| generate | none | as made | 0.9 / 0.9 / 0 of 10 | 0.9 / 0.9 / 0 of 10 | 0.9 / 0.9 / 0 of 10 | 0.9 / 0.9 / 0 of 10 | 0.9 / 0.9 / 0 of 10 | 1.0 / 1.0 / 0 of 10 |
| generate | exclude | as made | 231.5 / 231.5 / 0 of 10 | 231.5 / 231.5 / 0 of 10 | 231.5 / 231.5 / 0 of 10 | 231.5 / 231.5 / 0 of 10 | 231.5 / 231.5 / 0 of 10 | 231.5 / 231.5 / 0 of 10 |
| generate | force | as made | 227.0 / 227.0 / 0 of 10 | 227.0 / 227.0 / 0 of 10 | 227.0 / 227.0 / 0 of 10 | 227.0 / 227.0 / 0 of 10 | 227.0 / 227.0 / 0 of 10 | 227.0 / 227.0 / 0 of 10 |
| derive | none | as made | 6.1 / 6.1 / 0 of 10 | 11.0 / 11.0 / 0 of 10 | 34.5 / 34.5 / 0 of 10 | 77.0 / 77.0 / 0 of 10 | 174.9 / 174.9 / 0 of 10 | 230.2 / 230.2 / 0 of 10 |
| derive | none | edited | 6.2 / 6.2 / 0 of 10 | 11.2 / 11.2 / 0 of 10 | 35.1 / 35.1 / 0 of 10 | 78.3 / 78.3 / 0 of 10 | 178.2 / 178.2 / 0 of 10 | 234.4 / 234.4 / 0 of 10 |
| derive | exclude | as made | 233.8 / 233.8 / 0 of 10 | 233.8 / 233.8 / 0 of 10 | 236.9 / 236.9 / 0 of 10 | 251.1 / 251.1 / 0 of 10 | 261.2 / 261.2 / 0 of 10 | 258.7 / 258.7 / 0 of 10 |
| derive | exclude | edited | 233.9 / 233.9 / 0 of 10 | 233.9 / 233.9 / 0 of 10 | 237.1 / 237.1 / 0 of 10 | 251.5 / 251.5 / 0 of 10 | 261.7 / 261.7 / 0 of 10 | 259.3 / 259.3 / 0 of 10 |
| derive | force | as made | 749.5 / 749.5 / 0 of 10 | 750.9 / 750.9 / 0 of 10 | 759.6 / 759.6 / 0 of 10 | 772.3 / 772.3 / 0 of 10 | 779.4 / 779.4 / 0 of 10 | 781.4 / 781.4 / 0 of 10 |
| derive | force | edited | 758.3 / 758.3 / 0 of 10 | 759.6 / 759.6 / 0 of 10 | 768.6 / 768.6 / 0 of 10 | 781.4 / 781.4 / 0 of 10 | 788.7 / 788.7 / 0 of 10 | 791.4 / 791.4 / 0 of 10 |
| regenSection | none | as made | 57.5 / 57.5 / 0 of 20 | 64.6 / 64.6 / 0 of 20 | 103.3 / 103.3 / 0 of 20 | 183.9 / 183.9 / 0 of 20 | 376.7 / 376.7 / 0 of 20 | 483.4 / 483.4 / 0 of 20 |
| regenSection | none | edited | 58.5 / 58.4 / 0 of 20 | 66.0 / 65.9 / 0 of 20 | 109.3 / 109.0 / 0 of 20 | 197.3 / 196.6 / 0 of 20 | 407.5 / 405.8 / 0 of 20 | 523.8 / 521.6 / 0 of 20 |
| regenSection | exclude | as made | 808.1 / 808.1 / 0 of 20 | 807.0 / 807.0 / 0 of 20 | 812.1 / 812.1 / 0 of 20 | 840.5 / 840.5 / 0 of 20 | 864.3 / 864.3 / 0 of 20 | 868.2 / 868.1 / 0 of 20 |
| regenSection | exclude | edited | 809.0 / 809.0 / 0 of 20 | 807.9 / 807.9 / 0 of 20 | 813.4 / 813.3 / 0 of 20 | 843.6 / 843.4 / 0 of 20 | 869.6 / 869.3 / 0 of 20 | 872.3 / 872.0 / 0 of 20 |
| regenSection | force | as made | 1736.8 / 1736.8 / 20 of 20 | 1722.3 / 1722.3 / 20 of 20 | 1727.7 / 1727.7 / 20 of 20 | 1715.0 / 1715.0 / 20 of 20 | 1726.4 / 1726.4 / 20 of 20 | 1737.3 / 1737.3 / 20 of 20 |
| regenSection | force | edited | 1830.2 / 1825.2 / 20 of 20 | 1815.7 / 1814.7 / 20 of 20 | 1821.9 / 1817.0 / 20 of 20 | 1811.3 / 1806.2 / 20 of 20 | 1823.7 / 1818.5 / 20 of 20 | 1835.6 / 1830.3 / 20 of 20 |

- Over the whole-body cap: EVERY force-all `regenSection` body, at every size from thorp to metropolis
  (1,715–1,836 KB; 240 of 240). No other body crosses it: force-all `derive` peaks at 791 KB, exclude-all
  `regenSection` at 872 KB, every `generate` at 231 KB (its own 256 KB cap).
- What carries the weight (a force-all regenSection body, thorp and metropolis alike): the record bag
  `settlement` 1,487–1,602 KB, of which the record's own `config` and `_config` each carry the four toggle
  bags again (~227 KB each), so the toggle bags ride a regenSection body THREE times (~680 KB: the top-level
  `config` ~227 KB and the two copies inside the record); the forced roster carries the rest (thorp:
  237 institutions, 217 npcs; `npcs` 380 KB, `generationCoherenceReceipt` 176 KB, `relationships` 143 KB,
  `institutions` 88 KB, `structuralViolations` 86 KB, `availableServices` 77 KB). `locks` ≤ 5.2 KB; the DM layer
  ≤ 93 KB. A force-all derive's weight is `pins` (522–564 KB) and the config's toggle bags (226 KB).
- What the client does on a 413 (read, file :: symbol): `src/lib/engineRemote.js :: postEngine` turns any 4xx
  but 409/429 into `engine_refused` (status 413, serverError `payload_too_large`);
  `src/store/settlementRegenAction.js :: remoteRegenPartsSaid` records a refusal only through
  `src/lib/engineRefusal.js :: engineRefusalOf`, whose map (`ENGINE_CODE_REASONS`) has no `engine_refused`, so
  NO notice is set and the rejection is rethrown; the reroll buttons (`NPCsTab.jsx`, `HistoryTab.jsx`, `onClick`)
  do not catch it, so it reaches `src/lib/errorReporter.js :: installGlobalErrorHandlers` as an unhandled
  rejection. The user sees nothing happen. Nothing is lost: the throw comes before any write to the settlement
  or the save; `sessionRegenCount` has been incremented and `regeneration_triggered` tracked.
- Not done, by the brief: no cap raised, nothing compressed, no client change. The cure is the chair's ruling.

### PART B — a refused call and the cost log: BUILT
- The limiter (`_shared/rateLimit.ts :: checkUserIpRate`, RPC `ingest_check_rate`, migration 036): its reply is
  ONE boolean (`count <= p_max` after the increment). It does NOT say which refusal of its window a call is.
- Readers of the cost log (`analytics_events` where `event = 'engine_generate'`), each named:
  `report_engine_generations` (migration 205; grants re-stated in 212) counts ROWS by op and outcome, so its
  `rate_limited` line counted refused CALLS and will now count refused keys per window; it feeds
  `admin-actions :: get_analytics_dashboard` (`engine_generations`) and
  `src/components/admin/AdminAnalyticsPanel.jsx` (the engine line sums every outcome's rows into "today").
  `rollup_analytics_daily` (migration 038) counts rows per event per day (`event_count`), so its
  `engine_generate` figure moves the same way. The retention prune (198) deletes by age only.
  `scripts/ops/migrationRehearsalCore.mjs` names the function only (no count).
- Guaranteed now: a call the rate guard refuses writes at most one cost-log row per limiter key per limiter
  window; a second key writes its own; an allowed call is logged as before; when the limiter errors, the call is
  still refused 429 and writes no row. How: a second question to the same limiter under its own key (the
  refusing window's prefix and `r`, the same identity, max 1, the same window length). No migration, no new
  table, no new call besides that limiter's; one more limiter row per refused key per window (pruned at 2 days
  by 039/198 like every limiter row). JUDGMENT (vetoable): that row is read as state "of the function's own
  existing calls" (the limiter it already calls).
- An existing Deno arm moved, not loosened: `rate: an anonymous IP gets 6 a minute` checked EVERY limiter key
  against `^eng[md]:u:ip:<16 hex>$`; the refusal now also asks the gate key, so the arm holds the limiter keys
  to that pattern and the gate key to exactly one call `engmr:u:ip:<the same 16 hex>`, max 1, window 60.

### PART C — the body's size before it is read: BUILT
Guaranteed now: a request whose `content-length` exceeds the whole-body cap (1 MiB) is answered 413
`{payload_too_large, maxBytes 1048576}` (today's reply) before any byte of its body is read; with no
`content-length`, or one its body does not match, the body is read with a byte limit and answered the same 413
once the cap is passed (read ≤ cap + one 64 KB chunk in the arms); an honest body is served as today; the
decoded body is still held to the cap as before (`index.ts :: readBodyWithin`).

### Proofs (CONFIRMED)
| Arm (file :: title, abridged) | Base ca1a8a913b | Cure | Plant that reds it |
|---|---|---|---|
| RefusalLog :: twenty refused from one key → one rate_limited row; six allowed logged | red | green | E-14, E-16 |
| RefusalLog :: a second key writes its own one row | red | green | E-14, E-15, E-16 |
| RefusalLog :: refusals by the day window → one row | red | green | E-14, E-16 |
| RefusalLog :: a limiter that errors → 429, no row | red | green | E-14 |
| BodyRead :: declared content-length past the cap → 413, 0 bytes read, no client | red | green | E-17 |
| BodyRead :: no content-length → read ≤ cap + chunk, 413 | red | green | E-18 |
| BodyRead :: a content-length the body does not match → same | red | green | E-18 |
| BodyRead :: an honest body served (declared; streamed under the cap) | green | green | E-19 |
Plants E-14 (the gate dropped), E-15 (the gate key not per identity), E-16 (the gate's max 2), E-17 (the declared
length ignored), E-18 (the read limit dropped), E-19 (any declared length refused): each applied to the cured
`index.ts`, the named file run, each red exactly as the table says (E-14 4 of 4, E-15 1, E-16 3, E-17 1, E-18 2,
E-19 1), and the file restored byte for byte (sha256 2824f83d…2665 before = after, 6 of 6).

### PART D — measured; the proposal is in the final message only (nothing built).

### Log
- 2026-12-06 23:10 UTC: seat started at ca1a8a913b; first STATE pushed (c47a7785).
- 2026-12-06 23:20 UTC: parts A–D done; B and C committed 11af87b30; this section written. NEXT: part E (the gates).
- 2026-12-06 23:35 UTC: PAUSED by the owner's order (relayed by the chair: weekly usage at 95%). The `tests/security` run
  (started 23:26 UTC) was stopped before its summary; no figure from it is claimed. Nothing uncommitted is held.

### ENGINE-CURE 2 — PAUSED: done, proven, left
- DONE AND PROVEN (CONFIRMED): part A measured and stopped for the ruling (table above); parts B and C built,
  red first on the base, plants E-14..E-19, restored byte for byte (11af87b30); part D measured (its proposal
  goes to the chair by the final message only). Pushed: the lane's tip carries all of it. The pre-push hook on
  bf0aa105: typecheck ratchet 167/167, strict domain 1113/1113, lint 0 errors (warnings only).
- Gates green here: `tests/build/engineGenerate*` + `tests/lib/engineRemote*` (10 files, 66 tests).
- LEFT (part E), each with its command, one heavy run at a time:
  1. `sh scripts/gate-tail.sh npx vitest run tests/security` (alone, in the background, no time limit
     under about 2 hours; read the "Test Files" / "Tests" summary lines by name).
  2. `git fetch origin review-fixes-2026-07-08:review-fixes-2026-07-08` (fetched in this seat) then
     `sh scripts/gate-tail.sh npx vitest run tests/lint/ledgerCitationIntegrity.test.js`.
  3. `sh scripts/gate-tail.sh npx vitest run tests/edgeFunctions` (a red on the reader's committed-bundle list
     is not this lane's: name it and go on).
  4. `sh scripts/gate-tail.sh npm run validate:edge`.
  5. `sh scripts/gate-tail.sh npx vitest run tests/lint` (the lighting walker's test-file count: ENGINE-CURE 1
     named 3,996 recorded, 4,099 measured; this seat adds 2 test files, so expect 4,101 by arithmetic,
     PLAUSIBLE until run; name it, do not re-record).
  6. The Deno suite `supabase/functions/engine-generate/index.test.ts` (CI's `deno-tests`): its new arms
     (COST LOG x2, BODY x3) and the amended `rate: an anonymous IP gets 6 a minute` arm are unexecuted here.

## ENGINE-CURE 3 — seat started

- Seat: ENGINE-CURE 3, a builder of the seventeenth chair (session_019yED1SKqbHW8cJMgVvEVp3).
- Start file: `docs/chair/2026-12-08/seventeenth/prompts/START-ENGINE-CURE-3.txt` on `lane/chair-2026-11-08` at
  a55d814327277db294748953dc61e95c355c5aa0, plus the chair's PART 3 (the cost of one call) by its seating message.
- Branch: `lane/engine-cure-2026-12-06`; `git rev-parse HEAD` at the start: 88d7ad9af469c079d24c0a29ff67a3d429290670.
- Hour: 2026-12-08T15:55Z (date -u). Plants numbered on from E-19 (E-20, E-21, ...).
- Tools: committed under `tools/` beside this file; each names its command in its header.

## ENGINE-CURE 3 — PART 1: THE RE-ROLL SAYS EVERY FAILURE (the chair's T-3)

CONFIRMED = executed in this seat; READ = read in the code, not run.

### The measure, before any change (CONFIRMED, `tools/rerollFailures.measure.mjs`)
The path the two buttons take: `store.getState().regenSection(section)` (what `OutputContainer.jsx :: onRegenerate`
hands `NPCsTab` and `HistoryTab`), the real settlement slice, the switch read from the build env, the network a
fetch the tool controls, the town hydrated as a save (`activeSaveId`) with the in-memory save's writer and the
durable `persistSaveUpdate` spied. Both sections gave the same row in every case.

| Failure (both sections) | Typed as | Said (`lastRefusal`) | The store's promise | Town / in-memory save / durable save |
|---|---|---|---|---|
| 413 `payload_too_large` | `engine_refused` 413 | nothing | rejects | unwritten |
| 400, 401 | `engine_refused` | nothing | rejects | unwritten |
| 503; 500 with no JSON | `engine_unavailable` | engineUnavailable | rejects | unwritten |
| 200 not JSON; 200 without `parts` | `engine_reply_invalid` | nothing | rejects | unwritten |
| a thrown fetch | `engine_unavailable` | engineUnavailable | rejects | unwritten |
| 429; 409 retired | `engine_rate_limited`; `engine_version_retired` | their own | rejects | unwritten |
| LOCAL (switch off), the pass throws | uncoded | nothing | rejects | unwritten |
| LOCAL success (control) | | | resolves | all three written |

- READ: the buttons' `onClick` calls the store's promise without a catch, so every rejection above goes on to
  `src/lib/errorReporter.js :: installGlobalErrorHandlers` as an unhandled rejection.
- A FAILED LOCAL RE-ROLL SAYS NO SENTENCE TODAY, so the general failure's sentence is new (allowed: none existed).
  The local lane is not changed by this unit (the ruling is the re-roll through the service); it stays as it was.
- FINDING, NAMED, NOT BUILT (outside the ruling's list; the chair's): a 200 whose `parts` is an object that lacks
  the section (`{ parts: {}, engineVersion }`) passes the transport's check. `history`: the town's history is
  written as `undefined` and the save is written. `npcs`: the town is unchanged but both saves are written. The
  service's own code never answers that shape; only a contract break would.

### Where the cure belongs, and what it is (BUILT)
`src/store/settlementRegenAction.js :: remoteRegenPartsSaid`, the one place every failure of the re-roll through
the service passes, for both sections (the transport's typed rejections, a thrown fetch, a reply that cannot be
read, the transport's lazy import, a failure with no code). It now says EVERY failure and ends it there:
`src/lib/engineRefusal.js :: sectionRerollRefusalOf` picks the sentence (a code with its own: as before, by the one
map `engineRefusalOf`; `engine_refused` with HTTP 413, whatever its body: REROLL_TOO_LARGE; anything else:
REROLL_FAILED); the record is put on the store unkeyed (the notice above the dossier, `GenerateWizard.jsx`, says
it); and the lane answers a refusal envelope (`makeActionResult('regenSection', { ok: false, before: { reason,
section, code } })`, the same envelope the section-lock refusal already returns) and writes nothing. The store's
promise settles; nothing goes on to the global handler. A success clears the two new reasons as it clears the four
(`SECTION_REROLL_REFUSAL_REASONS`). The generation lane and the hero read `engineRefusalOf` unchanged.
- CONSEQUENCE, NAMED: a failed re-roll through the service no longer reaches the page's error reporter (it is said
  to the reader instead; the service's own cost log keeps its refusals).
- NOT DONE, by the ruling: no cap moved, nothing compressed, no body reshaped, the function not changed.

### The words (the owner's to veto; old beside new)
| Reason | Today | New rubric | New body |
|---|---|---|---|
| `rerollTooLarge` (a refusal for size) | nothing was said | Too large to reroll | This settlement is too large for the forge to reroll, so it is unchanged. A second reroll meets the same limit. |
| `rerollFailed` (any other failure) | nothing was said (a failed local re-roll also says nothing) | Reroll failed | The forge could not reroll that section, so the settlement is unchanged. Try once more. |
Read against WORDS-RULES: no figure, no status code, no "error"; no pledge word ("will not" avoided: "meets the
same limit" is a present-tense fact); no negative parallel, no long dash, no date, no "soon". "Reroll" is the
buttons' own word; "the forge" is the engine lines' own (`refusals.engineRateLimited`, `engineUnavailable`).

### Proofs (CONFIRMED) — `tests/lib/engineRemoteRegenSectionSaid.test.js`, through the store's own `regenSection`
| Arm | Tip 88d7ad9af4 | Cure | Plants that red it |
|---|---|---|---|
| (a) 429, 409, 503, 500 no JSON, thrown fetch say their own sentence, and the promise settles with a refusal envelope; both sections | red (the promise rejects) | green | E-21, E-22 |
| (b) 413 with JSON and 413 with no JSON say the size sentence, never the general one nor `errors.forgeStart`; settles; both | red | green | E-20, E-21, E-22 |
| (c) 400, 401, 403, 200 not JSON, 200 no parts, 200 no engineVersion say the general sentence, never the size one; settles; an uncoded failure too; both | red | green | E-21, E-22, E-25 |
| (d) every case of (a)-(c): the town, the in-memory save, the durable save unwritten, no delta; the served control writes all three | green (not at fault today) | green | E-23 |
| the two new reasons are cleared by the next served re-roll (FU-2's rule) | red | green | E-20, E-21, E-22, E-24 |
Plants (`tools/plants-ec3.mjs`, each restored, sha256 equal, 6 of 6): E-20 the 413 branch dropped (the size refusal
says the general sentence); E-21 said then thrown on; E-22 settled unsaid; E-23 a failure writes the town and the
save; E-24 a success clears only the old four; E-25 a failure with no code thrown on unsaid.

AN EXISTING ARM MOVED, NOT LOOSENED: `tests/lib/engineRemoteRegenSection.test.js`, "a remote failure rejects typed
and leaves the world untouched (no local run)" asserted the very rejection the ruling ends. It is now "a remote
failure is refused typed (said, and settled) and leaves the world untouched (no local run)": `.rejects.toMatchObject(
{ code })` became `.resolves.toMatchObject({ ok: false, before: { code } })`, the same three codes held, the world
check unchanged. The old arm run against the cure reds ("promise resolved … instead of rejecting"): CONFIRMED.

### The readers of the changed files (CONFIRMED, each run by name; tip beside base where red)
Changed: `src/store/settlementRegenAction.js`, `src/lib/engineRefusal.js`, `src/lib/refusalReasons.js`,
`src/copy/en.js`, `tests/lib/engineRemoteRegenSection.test.js`; new `tests/lib/engineRemoteRegenSectionSaid.test.js`.
Run: every test file that names one of the four source files (48 by search), with `tests/copy` whole,
`tests/lint/copyKeyResolution.walker.test.js` and `tests/lint/samenessCensus.walker.test.js`: 61 files, 637 passed,
4 failed in 3 files, the SAME 4 red on the base worktree at 88d7ad9af4 (not this lane's):
`tests/copy/voiceMechanics.test.js` (the JSX ratchet's two arms; no .jsx is changed here),
`tests/copy/landingProseGrounding.test.js` (the realm body's advance timeline), `tests/docs/docCounts.test.js`
(ARCHITECTURE.md's migration count). Green among them: `tests/lint/refusalNoticeCoverage.walker.test.js` and the
three `tests/components/refusal*` files (the new reasons are entered in the register, the copy and a raiser;
their own loops cover every registered reason), `tests/lint/errorCopyBaseline.test.js`,
`tests/lint/styleLaw.walker.test.js`, `tests/copy/localeParity.test.js`, `tests/lib/engineRefusal.test.js`,
`tests/components/dossierRegenerateRefusal.test.jsx`. `npm run typecheck:ratchet`: 167 of 167 ceiling. eslint on
the changed files: clean.
- NAMED FOR THE JOINER (not run here, `tests/lint` whole is the joiner's): this lane adds one test file
  (`tests/lib/engineRemoteRegenSectionSaid.test.js`); the lighting walker's test-file count moves by one more.
  The moved arm's title changed (above).

## ENGINE-CURE 3 — PART 2: THE LANE'S OWN GATES (ENGINE-CURE 2's part E, as T-2 cuts it)

Each through `sh scripts/gate-tail.sh`, each to its own log, at 4988fdcd62 (part 1's commit). CONFIRMED.
| # | Gate | Result |
|---|---|---|
| 1 | `git fetch origin review-fixes-2026-07-08:review-fixes-2026-07-08`, then `tests/lint/ledgerCitationIntegrity.test.js` | green, 10 of 10 |
| 2 | `tests/edgeFunctions` whole | 36 files green, 5 red (11 tests of 957): `aiCharterBundle.freshness`, `aiGroundingBundle.freshness`, `aiOutputSchemaBundle.freshness`, `intentAtlasBundle.freshness`, `edgeSharedBundleReproducibility`. Every one is on the reader's committed-bundle list (the same five ENGINE-CURE 1 named); not this lane's. No bundle rebuilt (W-138). |
| 3 | `npm run validate:edge` | green (82 files; 45 test suites env-scope clean) |
| 4 | `tests/build/engineGenerate*` (5), `tests/lib/engineRemote*` (6, this seat's file among them), `tests/lib/engineRefusal.test.js` | green, 12 files, 74 tests |
| 5 | THE DENO ARMS: `supabase/functions/engine-generate/index.test.ts` with CI's own permissions (`deno task test:edge` = `deno test --allow-env --allow-net --no-check --frozen`), by a `deno` from the npm package `deno` installed in scratch OUTSIDE the repository (deno 2.9.6; CI's job asks `v2.x`); the committed `vendor/` served every import (`--frozen`, nothing fetched); no file of the repository changed | green, 35 passed, 0 failed. EXECUTED for the first time: ENGINE-CURE 2's five new arms (COST LOG: "a refused call writes at most one row per limiter key per limiter window…", "a limiter that errors answers 429…"; BODY: the three content-length arms) and its amended "rate: an anonymous IP gets 6 a minute, the 7th is 429 rate_limited"; ENGINE-CURE 1's four `rate:` arms and its DERIVE/REGEN rest arm too. |
NOT run here (the joiner's, by T-2): `tests/security` whole and `tests/lint` whole.

## ENGINE-CURE 3 — PART 3: THE COST OF ONE `regenSection` CALL (the chair's addition; a measure, nothing built)

FIGURES OF THIS CONTAINER (4 cores, 16 GB; Node 22 running the function's own code bundled by esbuild as
`e2e/support/engineFunction.js` bundles it; NOT the platform's Deno edge runtime; NEVER the live site). CONFIRMED.
No advice on the cap is given here: the cap is the owner's.

### How (the tools, committed under `tools/`)
- `regenCallCost.bodies.mjs` (vitest, through `tools/vitest.tools.config.mjs`): the real store pressed on every
  bulk control to EXCLUDE or to FORCE, a metropolis under the longest name, seed `measure-seed-0`, the town born
  by the pipeline from the config the store posts, then the body `runRemoteRegenSection` posts for it as the
  re-roll's lane calls it (no seed, no pin). `force-edited`: the forced town carrying a DM layer over every npc
  (name, status, a 280-character note), every institution (name, note) and every faction (name): ENGINE-CURE 2's
  "edited" shape rebuilt (its scratch was lost), so its size differs from part A's by a few per cent.
- `regenCallCost.run.mjs`: two bundles of `supabase/functions/engine-generate/index.ts` in scratch, AS IS and CAP
  LIFTED (the bundler rewrites `const MAX_DERIVE_BODY_BYTES = 1024 * 1024;` to 64 MiB IN THE BUNDLE ONLY; the
  file's sha256 2824f83d2f3c2d80… is checked unchanged after the run). Each run is one fresh Node process: load
  the bundle, read the body, collect garbage, reset the kernel's peak counter (`/proc/self/clear_refs`), then one
  call (wall time from the Request's making to the reply's last byte) and the peak resident memory DURING it
  (`VmHWM`) with its rise over the resident memory just before. The bundle's own load peaks at 112 MB.

### The table (ten runs each; median / worst)
| Body (section) | Bytes posted | Cap | Status | Wall ms | Peak RSS MB in the call | Rise MB | Reply bytes (min to max) |
|---|---|---|---|---|---|---|---|
| (a) exclude-all (npcs) | 851,430 | as is | 200 | 79 / 108 | 107.3 / 108.6 | 9.1 / 11.6 | 24,781 to 26,333 |
| (a) exclude-all (history) | 851,422 | as is | 200 | 74 / 94 | 103.0 / 104.8 | 5.5 / 6.0 | 6,197 to 9,841 |
| (b) force-all (npcs) | 1,679,342 | as is | 413 | 30 / 37 | 101.7 / 103.0 | 1.9 / 3.4 | 48 |
| (b) force-all (npcs) | 1,679,342 | LIFTED | 200 | 469 / 545 | 152.1 / 156.4 | 55.0 / 60.4 | 609,640 to 625,782 |
| (b) force-all (history) | 1,679,334 | LIFTED | 200 | 90 / 107 | 108.9 / 129.7 | 9.0 / 12.2 | 5,377 to 9,093 |
| (b) force-all, edited (npcs) | 1,873,144 | as is | 413 | 39 / 50 | 101.0 / 102.4 | 1.8 / 3.6 | 48 |
| (b) force-all, edited (npcs) | 1,873,144 | LIFTED | 200 | 518 / 744 | 154.3 / 155.5 | 54.0 / 62.7 | 609,937 to 624,625 |
| (b) force-all, edited (history) | 1,873,136 | LIFTED | 200 | 96 / 132 | 110.8 / 112.6 | 11.0 / 13.3 | 6,073 to 9,051 |
Also run, the same within noise: (a) with the cap lifted (npcs 81 / 104 ms, history 69 / 81 ms); (b) history as
is (413, 30 / 41 ms). The re-roll mints its own seed on every call, so the reply's size varies run to run. The
`npcs` re-roll of a force-all town is the heavy one: about six times the time and five times the memory rise of
the excluded town's, and a reply of about 0.6 MB (the whole new roster); `history` stays near the excluded cost.

### What the platform allows one call (request body, time, memory)
- THE REPOSITORY: `docs/DESIGN_ENGINE_SERVICE.md` line 37 says "the edge runtime's 2 s of CPU per request" (no
  source given there). `supabase/config.toml` sets no limit; nothing in the repository names a platform limit on
  request body, wall time or memory. (The 32 KB and 1 MiB in the code are the function's own caps.)
- THE PLATFORM'S DOCUMENTATION: the pages could NOT be read from this container: `https://supabase.com/docs/guides/
  functions/limits` was refused (the host is not on this environment's network allowlist; DNS refused), read on
  2026-12-08. What a web search's index returned for that page on 2026-12-08 (an extract by the search tool, NOT the
  page read; to be confirmed on the page): maximum memory 256 MB; wall clock 150 s on the Free plan, 400 s on Pro
  and above; CPU time 2 s per request, async I/O not counted; request idle timeout 150 s (504). The index's extract
  of `https://supabase.com/docs/guides/troubleshooting/edge-function-546-error-response` gives memory as 250 MB.
- A LIMIT ON THE REQUEST BODY'S SIZE: NOT FOUND (neither in the repository nor in the search's extracts).

### Log
- 2026-12-08 15:55 UTC: seat started at 88d7ad9af4.
- 2026-12-08 16:08 UTC: part 1 measured, built, proven; committed (4988fdcd62) and pushed (the hook green).
- 2026-12-08 16:12 UTC: part 2's five gates run (table above); committed 5e1d9455d8.
- 2026-12-08 16:14 UTC: part 3 measured (table above); nothing in the function, its bundle or its cap changed.
- 2026-12-08 16:24 UTC: the chair's PART 4 received; built and proven (section PART 4).

ENGINE-CURE 3 BUILT (parts 1 to 3) at 1d0cc6ea0a; reported to the chair; ACCEPTED as T-19. The chair ruled the
error reporter's loss accepted for this release (named for the owner's list; nothing built) and sent PART 4.

## ENGINE-CURE 3 — PART 4: THE REPLY THAT LACKS WHAT WAS ASKED (the chair's ruling on part 1's finding)

THE GUARANTEE (BUILT, CONFIRMED): a 200 whose `parts` does not carry the section the call asked for, in that
section's own shape (`npcs`: the roster, an array; `history`: an object, not null, not an array), is a reply that
cannot be read: the general sentence (`rerollFailed`), the refusal envelope with the existing invalid-reply code
(`engine_reply_invalid`), the town, the in-memory save and the durable save unwritten, no delta. Both sections.
No new sentence, reason or code. The function, its bundle and its cap are untouched.

WHERE, AND WHY: in the transport, `src/lib/engineRemote.js :: runRemoteRegenSection`, beside its own check that
`parts` is an object. The transport already owns the reply's contract for this op and already answers a reply
without `parts` as `engine_reply_invalid`; every rejection it throws passes `remoteRegenPartsSaid`, so that stays
the one place every failure of the lane passes, and the lane gains no second reading of the reply. Placed in the
lane instead, the reply's validity would be judged in two files. The presence and the type are ONE check (one
`if` over the section's own key), so the wrong-type case is built, not left.

MEASURED BEFORE (part 1's measure, CONFIRMED): `{ parts: {}, engineVersion }` wrote the town's history as
`undefined` and both saves; for `npcs` both saves were written with the town unchanged.

| Arm (`tests/lib/engineRemoteRegenSectionSaid.test.js`) | Tip 1d0cc6ea0a | Cure | Plants that red it |
|---|---|---|---|
| (part 4) npcs: `parts` empty; carrying only `history`; `npcs` an object, said as `rerollFailed`, envelope code `engine_reply_invalid`, all three unwritten, no delta | red (no envelope: it was written) | green | E-26, E-27, E-21, E-22 |
| (part 4) history: `parts` empty; carrying only `npcs`; `history` an array; `history` null; the same | red | green | E-26, E-27, E-21, E-22, E-23 |
| (d) the served control still writes the town and both saves, each section | green | green | (unchanged) |
Plants (`tools/plants-ec3.mjs`, all eight re-run on the cure, each restored, sha256 equal): E-26 the section check
dropped (both part 4 arms red: the write returns); E-27 only presence checked, the type ignored (both red, on the
wrong-type rows). E-20 to E-25 red as before; E-21 and E-22 now also red both part 4 arms, E-23 (in the history branch) the history arm.

GATES (CONFIRMED, by name, T-2): my file 7 of 7; the files that name `engineRemote` (12:
`tests/build/engineAbsentWhenRemote`, `engineGenerateBodyCap`, `engineGenerateRecordOpsRest`,
`tests/components/refusalNotice`, `sectionRerollBoundary`, `tests/lib/engineRefusal`, `engineRemoteRederive`,
`engineRemoteRegenSection`, `engineRemoteRegenSectionSaid`, `engineRemoteStorePreflight`,
`engineRemoteSurveyorPreview`, `engineRemoteTransport`) with `tests/lib/localEngineCallers`: 13 files, 99 passed,
4 skipped. `tests/build/engineServiceStoreParity.test.js` (it compares the local engine with the COMMITTED engine
bundle): 4 of 4 red here AND 4 of 4 red on the base worktree at 88d7ad9af4, before any change of this seat: the
stale committed bundle W-138 records (G2), not this lane's; no bundle rebuilt. eslint on the changed files clean.

ENGINE-CURE 3 BUILT (parts 1 to 4; the closing sha is this commit's, named in the message to the chair).

## ENGINE-CURE 4 — seat started

- Seat: ENGINE-CURE 4, a builder of the seventeenth chair (session_019yED1SKqbHW8cJMgVvEVp3). Units A to D by its
  seating message; the lane's rules, reading list and part 2 (the gates) from `START-ENGINE-CURE-3.txt` on
  `lane/chair-2026-11-08` (its part 1 is built and is not built again).
- `git rev-parse HEAD` at the start: 37afa816946c2acf5f6a978b56c0424a21269a08. Hour: 2026-12-08T19:50Z (date -u).
- Plants number on from E-27: E-28 onward, in `tools/plants-ec4.mjs` (command in its header).

## ENGINE-CURE 4 — UNIT A: A SERVER FAILURE AND A THROWN FETCH SAY THE RE-ROLL'S GENERAL FAILURE

The defect (ENGINE CHECK 2, against T-3's clause (c)): on a section re-roll through the service, a server failure
and a thrown fetch said the GENERATION's sentence (`engineUnavailable`: "no settlement was made"), not the
re-roll's general failure. Nothing was written and nothing was silent; the sentence was the wrong one.
THE GUARANTEE (BUILT): every failure of a re-roll that has no sentence of its own says `rerollFailed`, the
sentence ENGINE-CURE 3's part 1 uses. NO NEW WORD.

### The measure (CONFIRMED, `tools/rerollFailures.measure.mjs`, the real store, a fetch the tool controls)
| Failure | Base 37afa81694: said | Tip: said | Both sections; town / in-memory save / durable save |
|---|---|---|---|
| 413 (with and without JSON) | rerollTooLarge | rerollTooLarge | settles; unwritten |
| 400, 401 | rerollFailed | rerollFailed | settles; unwritten |
| 503; 500 with no JSON | **engineUnavailable** | rerollFailed | settles; unwritten |
| a thrown fetch | **engineUnavailable** | rerollFailed | settles; unwritten |
| 200 not JSON; 200 no parts; 200 parts empty | rerollFailed | rerollFailed | settles; unwritten |
| 429; 409 retired | engineRateLimited; engineVersionRetired | the same | settles; unwritten |
| LOCAL, the pass throws (switch off) | nothing; rejects | the same (not this lane) | unwritten |
| LOCAL success (control) | | | all three written |

### Where, and what (BUILT)
`src/lib/engineRefusal.js :: sectionRerollRefusalOf`, which the lane's one catch
(`settlementRegenAction.js :: remoteRegenPartsSaid`) calls for every failure, and which nothing else calls. A
reason of the one map that is the generation's account (`GENERATION_ONLY_REASONS`: `engineUnavailable`) is no
longer the re-roll's own; the failure falls to `rerollFailed`. The envelope keeps the transport's code
(`engine_unavailable`). The generation lane, the hero and `engineRefusalOf` are unchanged. The list the lane
clears on a served re-roll keeps `engineUnavailable` (a stale one is cleared as before).

### Proofs (CONFIRMED) — `tests/lib/engineRemoteRegenSectionSaid.test.js`
| Arm | Base 37afa81694 | Tip | Plant |
|---|---|---|---|
| (c) npcs: a server failure (503; 500 not JSON) says the re-roll's general failure, never the generation's sentence | red (said engineUnavailable) | green | E-28 |
| (c) npcs: a thrown fetch, the same | red | green | E-28 |
| (c) history: a server failure, the same | red | green | E-28 |
| (c) history: a thrown fetch, the same | red | green | E-28 |
| (d) nothing written: the three cases added to its list | green | green | |
E-28 (`tools/plants-ec4.mjs`): the generation-only check dropped; reds the four arms above; restored, sha256 equal.
ARMS MOVED, NOT LOOSENED: arm (a)'s list lost 503, 500-not-JSON and the thrown fetch (they asserted the defect;
each is now in the arms above with the opposite expectation, anchored against the generation's body);
`tests/lib/engineRemoteRegenSection.test.js`, "a remote failure is refused typed…": the 503 row expected
`engineUnavailable`, now `rerollFailed` (red at the base, green at the tip; the 429 row unchanged).

### Gates (CONFIRMED, by name)
My two test files 17 of 17. The files naming `engineRefusal` (`tests/lib/engineRefusal.test.js`,
`tests/components/refusalNotice.test.jsx`) with `tests/lint/refusalNoticeCoverage.walker.test.js` and the three
`tests/components/refusal*` files: 6 files, 59 passed. Every `tests/lib/engineRemote*` file and every test naming
`settlementRegenAction` or `regenSection(`: 23 files, 228 passed, 14 skipped. eslint on the changed files clean.
No test file added (the anchor and sovereignty walkers are not moved by this unit).

### The words (no new word): what a person reads differently
A re-roll that fails because the server faltered or the connection dropped now reads "Reroll failed / The forge
could not reroll that section, so the settlement is unchanged. Try once more." It read "Forge unreachable / The
forge could not be reached, so no settlement was made. Check your connection, then forge again."

## ENGINE-CURE 4 — UNIT B: THE REFUSALS BEFORE THE CALLER IS IDENTIFIED — `ENGINE-CURE 4 STOP B` (nothing built)

### The measure (CONFIRMED)
Client: `tools/refusalsBeforeIdentity.measure.mjs` (the transport's own typed rejection from the function's own
status and body; the real generation lane; the store's own `regenSection`, the switch on). Server: the real
handler through the repository's loader with a recording double (ENGINE CHECK 4's tool, run from scratch, not
committed).
| Refusal (server: status, body) | Forge says (notice; the hero's line) | Each re-roll says | Written | Counted |
|---|---|---|---|---|
| a session that is no longer the account's (401 `session_superseded`) | "Generation failed / The forge stalled before your settlement took shape. Try once more." (both) | "Reroll failed / … Try once more." (npcs and history) | nothing to the town or either save; the function writes one cost-log row (outcome refused) | no: the limiter is not reached |
| an account that is not active (403) | the same | the same | the same | no |
The advice to try again is false in both: a retry meets the same refusal.

### What the product already says (by search of `src/copy/en.js` and the sign-in family)
- A superseded session: ONE sentence, not in the copy file but in `src/components/SessionEvictedBanner.jsx`
  (raised by `authSlice.js :: evictSession`): "Signed out because your account signed in on another device. Your
  work is saved. Sign in again to continue."
- An account that is not active: NO sentence for it. Nearest: `account.referralInactive` ("Referrals need an
  active account, so this one was not recorded."); `auth` confirmation `expired` ("… If your account is not
  active yet, request a fresh link.", which is of an unconfirmed address, not a closed account); the rubric "Not
  this account" (`refusals.staffOnly`, of the admin panel).
STOPPED by the seating message's rule (no new word): the candidates went to the chair by message, old beside new.

### THE CHAIR'S RULING ON B (by message, received 20:09 UTC): BOTH HALVES TO BE BUILT, EACH A COMMIT OF ITS OWN
- B1, a session that is no longer the account's: by the existing `authSlice.js :: evictSession`, no new word. THE
  GUARANTEE: when the server refuses because another device holds the account's session, the device is signed out
  and the banner says why; no sentence tells the person to try again. Taken ONLY on the refusal's own marker in its
  body (`session_superseded`), never on the status alone: a 401 without it prints what it prints today (an arm holds
  that). Red first, by execution, on each road that calls the function (generate, regenSection both sections,
  derive). ONE MEASURE MORE, by execution: with an UNSAVED draft on the page when `evictSession` runs, what is on the
  page after the person signs in again. If the draft does not survive, change no word and nothing of the eviction:
  list it for the owner as an existing sentence ("Your work is saved.") untrue in that case.
- B2, an inactive account: rubric "Account not active"; the forge: "The forge needs an active account, so no
  settlement was made."; the re-roll: "The forge needs an active account, so the settlement is unchanged." Only on
  the refusal's own marker for an inactive account (the body `Account is not active`), never on 403 alone. If a
  third road (derive) fits neither sentence, say so in one line before building; write no third. The keys in a block
  of their own in `src/copy/en.js`, away from the forge's existing keys; named in STATE; checked against
  WORDS-RULES.md; every census or pin that counts the strings file, by name, before and after (a figure that must
  rise listed for the owner's signing). FOR THE OWNER'S VETO, wave 0: OLD "Generation failed / The forge stalled
  before your settlement took shape. Try once more." and the re-roll's "Reroll failed / … Try once more."; NEW the
  three above.
- The chair asked for the sha after B1 and after B2.
NOT BUILT BY THIS SEAT (its context line; see the close). Unit C follows.

## ENGINE-CURE 4 — UNIT C: A CALLER WITH NO ACCOUNT IS COUNTED ONCE (ENGINE CHECK 4, clause (ii)) — ITS OWN COMMIT

THIS UNIT CHANGES WHO SHARES A LIMIT; the owner is told by the chair and may strike it whole (this commit alone).
The particulars of the reader's finding went by message (rule 13); this section says the forms and the guarantee.

### The measure, before any change (CONFIRMED; the real handler through the repository's loader, a recording double)
THE ONE PLACE THE KEY IS MADE: `index.ts :: addressIdentity` (`ip:` and the keyed hash of the address; the shared
sentinel stays the literal `ip:0.0.0.0`), fed `callerIp = edgeClientIp(req)` (`_shared/requestMeta.ts`: the edge
header `cf-connecting-ip` only, held to an IPv4 or IPv6 shape, else the sentinel).
| The edge header holds | Today |
|---|---|
| an IPv4 address | its own key |
| an IPv6 address, compressed | its own key |
| the same IPv6 address expanded with leading zeros; the same in upper case | each its OWN key (one address, three keys) |
| an IPv4 address written inside an IPv6 one (`::ffff:` dotted, or in hex) | its own key, apart from the IPv4 form's |
| `::` and a dotted IPv4 tail (the deprecated compatible form) | its own key |
| a zone suffix; brackets; an IPv4 address with a port; brackets with a port; empty; absent | the shared bucket |
THE OTHER READERS OF THE CALLER'S ADDRESS in the function: (1) the cost log (`logGeneration`: `caller_hash` is the
keyed hash of `ip:` and the same `callerIp`, so it equals the limiter key's 16 hex); (2) the bot guard
(`requestMeta.ts :: readRequestMeta`, its own read of the edge header, then the first `x-forwarded-for` entry, then
`x-real-ip`), whose 403 prints the address masked (`log.ts :: maskIp`: IPv4 to the /24, IPv6 to three groups):
UNCHANGED by this unit. Nothing else in the function reads it.

### The guarantee and the cure (BUILT)
`index.ts :: countedAddress` (exported), applied once where the address is read: `callerIp =
countedAddress(edgeClientIp(req))`, so the limiter key AND the cost log's `caller_hash` follow it and stay the same
16 hex (the header's own claim). An IPv4 address is itself (its key and caller_hash unchanged: pinned by the arm
that holds the base's value). An IPv6 address is its network, the first 64 bits, written one way
(`<g0>:<g1>:<g2>:<g3>::/64`, lower-case hex, no leading zeros), whatever form the edge wrote it in. An address in
`::ffff:0:0/96` is its IPv4 address. The sentinel is itself. `edgeClientIp` is UNCHANGED: what was malformed
stays malformed (the shared bucket). NOT taken as IPv4: the deprecated compatible form (`::a.b.c.d`) and the
translation prefix `64:ff9b::/96` are counted by their /64 like any IPv6 address (the guarantee names one form;
naming the others is the chair's). Nothing kept holds a raw address, as before. The header (lines 63-69 and the
cost-log paragraph) now says so.

### Proofs (CONFIRMED) — `tests/build/engineGenerateCallerBucket.test.js` (extended; no new file)
| Arm | Base 1050feee45 | Tip | E-29 |
|---|---|---|---|
| seven addresses of one IPv6 network, in mixed written forms, share one bucket: 6 served, the 7th 429; the cost log one caller_hash, the key's own | red (7 served) | green | red |
| two IPv6 networks hold two buckets | red (seven keys) | green | red |
| an IPv4 caller is counted as before: by its own address, the base's pinned hash | green (a guard) | green | green |
| an IPv4 address written inside an IPv6 one (dotted, hex, upper case, uncompressed) is counted with its IPv4 form | red (7 served) | green | red |
| an absent or malformed value answers as before (a zone, brackets, a port, a prefix length, empty, absent): the shared bucket | green (a guard) | green | green |
| MOVED, NOT LOOSENED: "no key the limiter is called with holds the address…", its IPv6 line expected the hash of the whole address; it now expects the hash of the address as counted (`COUNTED`), every other line unchanged | red | green | red |
THE DENO ARMS beside them (`supabase/functions/engine-generate/index.test.ts`, five, the same titles under `rate:`),
EXECUTED as ENGINE-CURE 3 executed its own (deno 2.9.6 from the npm package in scratch, OUTSIDE the repository;
`deno test --allow-env --allow-net --no-check --frozen`, CI's own): at the tip 40 passed, 0 failed (35 before + 5);
the same test file against the base's `index.ts` (a scratch worktree at 1050feee45, outside the tree): 37 passed, 3
failed (the seven-addresses, two-networks and IPv4-inside arms; the two guards green).
E-29 (`tools/plants-ec4.mjs`): the cure undone (the whole address again); reds the four arms marked; restored,
sha256 equal.
NO EDGE BUNDLE REBUILT (W-138): the committed engine bundle differs from `index.ts` until the joiner rebuilds it.

## ENGINE-CURE 4 — UNIT D: THE FUNCTION'S HEADER NAMES EVERYTHING THE FUNCTION KEEPS (ENGINE CHECK 4, clause (v))

RULED: the function goes on doing these; the header names them, each line true to the code. The particulars of the
reader's finding went by message (rule 13).

### The measure (CONFIRMED: the real handler through the repository's loader, a recording double of the
service-role client, every write and every console line captured; the tool stays in scratch, ENGINE CHECK 4's)
| What | Run | Kept or printed |
|---|---|---|
| (a) a signed-in caller with no current-session row | CONFIRMED | one `current_account_session` upsert { user_id, session_id, device_label ("Chrome / Linux"), signed_in_at, updated_at } |
| (b) a generator throw on generate (422) | CONFIRMED | one error line { level, fn, user (the account id), error (redacted message), ts, stage 'generate', engineVersion }; derive and regenSection the same by the code (stages 'derive', 'regenSection'; READ) |
| (c) the bot guard's 403 | CONFIRMED (IPv4 and IPv6) | one warn line { level, fn, ts, event 'bot_rejected', ip masked (IPv4 /24; IPv6 three groups), ua_class, ua_len } |
| (d) an error of the account-is-active check (the reader READ it, did not run it) | CONFIRMED here | one error line { level, fn, user (the account id), error 'account_is_active errored', ts, stage 'account' }; the reply 403 and one cost-log row |
| FOUND BY SEARCH, beyond the four: no service-role environment | CONFIRMED | one error line, user null, stage 'config'; the reply 503; nothing written |
| FOUND BY SEARCH: the single-session gate's read failing | CONFIRMED | one warn line with the database's error message, no account id; the call allowed (200) |
| the same gate's adopt throwing | READ | one warn line with the error's message |
| a failed cost-log insert (the header already names it) | CONFIRMED | one error line, stage 'log' |
The bot guard's address is its own read (the edge header, else the first `x-forwarded-for` entry, else `x-real-ip`):
the header says so. `logError`'s own fallback line (when its JSON cannot be made) is not named (READ; it prints the
function and the account id).

### The header (BUILT): `index.ts`, a paragraph after the staff paragraph, as written
"WHAT ELSE THE FUNCTION KEEPS OR PRINTS (ENGINE-CURE 4, unit D). Beyond the cost log and the limiter's rows, a call
may keep or print exactly these, and nothing more:" then six bullets (the session row adopted; a generator throw's
line; the account check's error line; the bot guard's line with the masking; no service-role environment; the
session gate's read or adopt failing) and "A failed cost-log insert is the `logError` line named above".

### The test: NONE ADDED. No arm reads the header against the code. The arms that read the cost-log fields (Deno
"COST LOG: one engine_generate row per metered call…" and "COST LOG: rate_limited, refused…";
`tests/build/engineGenerateRefusalLog.test.js`) read the rows a run writes, not the header's text; the only Node
file that reads `index.ts` as text (`tests/build/engineGenerateBodyCap.test.js`) reads its constants.

### The Privacy page (REPORT ONLY; nothing changed; the legal text is the owner's)
`src/components/legal/PrivacyPage.jsx`, "What we collect", names account data, operator communications, consent
history, essential product telemetry ("cookieless usage signals that keep the app working and let us find and fix
problems", on by default, off under Do Not Track or an opt-out) and research structure. NO SENTENCE covers the
service's own logs: neither an account id in an error's log line nor a masked address in a refusal's line, nor
the session row's device label. The telemetry sentence is the nearest and does not cover them: those lines do not
turn off under Do Not Track or an opt-out.

### Gates (CONFIRMED, by name): `tests/build/engineGenerateBodyCap.test.js` and `tests/edgeFunctions/verifyJwtPins.test.js`
(the two that read `index.ts` as text) with `engineGenerateCallerBucket` and `engineGenerateRefusalLog`: 4 files, 24
passed. A comment-only change: the Deno file is unaffected (40 of 40 at unit C).

## ENGINE-CURE 4 — CLOSE: `ENGINE-CURE 4 STOP B` (A, C, D built; B1, B2 and part 2 left at the seat's context line)

| Unit | State | Commit |
|---|---|---|
| A, a server failure and a thrown fetch say the re-roll's general failure | BUILT, CONFIRMED | 1050feee45 |
| B, the refusals before the caller is identified | MEASURED; STOPPED (no sentence for an inactive account); RULED by the chair (above); NOT BUILT | |
| C, a caller with no account is counted once (its own commit, strikable whole) | BUILT, CONFIRMED | 640430d22f |
| D, the header names everything the function keeps or prints | BUILT, CONFIRMED; no test (none reads the header) | a13fed4da9 |
| Part 2 (the lane's own gates, START-ENGINE-CURE-3) | NOT RUN at this tip | |

C's READERS (by name; T-2): the 9 test files that load or read `engine-generate/index.ts`: 6 green; 3 red, 8 arms,
`tests/build/engineServiceStoreParity.test.js` (4), `engineServiceCore.test.js` (1), `engineBundleReplay.test.js` (3):
each compares the COMMITTED engine bundle with the in-process pipeline (the stale bundle W-138 records; the first
was red 4 of 4 at 88d7ad9af4 by ENGINE-CURE 3). AT THIS SEAT'S BASE FOR C (1050feee45, a scratch worktree outside
the tree): the same three files, the same 8 arms red, 4 passed (CONFIRMED). Not this unit's; no bundle rebuilt.

WHAT A SUCCESSOR DOES NEXT (each a commit of its own, a push with STATE after each, the sha to the chair after B1
and after B2):
1. B1, by the ruling above. The roads that call the function: generate (`src/lib/generationClient.js ::
   runRemoteGeneration` → `src/store/settlementGenerateAction.js`, the record at `engineRefusalOf(genErr)`, and
   `src/components/HomeHero.jsx`'s catch, which prints `errors.forgeStart` unless `engineRefusalOf` names the
   failure); regenSection (`settlementRegenAction.js :: remoteRegenPartsSaid` → `engineRefusal.js ::
   sectionRerollRefusalOf`); derive (`src/store/settlementRederiveAction.js` and
   `src/components/surveyor/ConstructionPanel.jsx`). Every road passes `src/lib/engineRemote.js :: postEngine`,
   which already carries the body's marker as `serverError` on an `engine_refused` rejection. The eviction:
   `src/store/authSlice.js :: evictSession` (dedupes; local sign-out; the banner `SessionEvictedBanner.jsx`).
   The measure the chair added (an unsaved draft across `evictSession` and a new sign-in) comes first.
   `tools/refusalsBeforeIdentity.measure.mjs` gives the base's table (command in its header).
2. B2, by the ruling above, its three strings in a block of their own in `src/copy/en.js`.
3. Part 2 of START-ENGINE-CURE-3 at the tip (the Deno file is at 40 of 40 at 640430d22f; part 2 re-runs it).

## ENGINE-CURE 5 — seat started

- Seat: ENGINE-CURE 5, a builder of the seventeenth chair (session_019yED1SKqbHW8cJMgVvEVp3), the lane's one writer.
  Unit B as the chair ruled it (B1 and B2, each its own commit), then part 2 of `START-ENGINE-CURE-3.txt`.
- `git rev-parse HEAD` at the start: 01888b56d50a1a3c455f5414b8008206696b5b0f (the container's clone stood at
  37afa816; fast-forwarded to the remote lane tip, nothing local lost). Plants number on from E-29: E-30 onward,
  in `tools/plants-ec5.mjs` (command in its header).

## ENGINE-CURE 5 — UNIT B1: A SESSION THAT IS NO LONGER THE ACCOUNT'S (its own commit)

THE GUARANTEE: a refusal of the engine service that says the session was superseded does what the product
already does when a session is superseded (the store's `evictSession`; its banner prints its own sentence), and
nothing on the forge or either re-roll advises trying again. Taken ONLY on the body's marker; a 401 without it is
said as before.

### Where, and what (BUILT)
- `src/lib/engineRefusal.js :: engineSessionSuperseded` (new, at the file's end): the transport's typed
  `engine_refused` whose `serverError` is the session gate's marker. Nothing else.
- The forge: `src/store/settlementGenerateAction.js`, the failure branch: on the marker, `get().evictSession()`,
  no refusal recorded, the throw propagates as before. `src/components/HomeHero.jsx`'s catch prints nothing of
  its own on the marker (as it already does for a failure the lane names).
- Both re-rolls: `src/store/settlementRegenAction.js :: remoteRegenPartsSaid` (now given `get`): on the marker,
  `get().evictSession()`, no refusal recorded, nothing written, the refusal envelope returned as for every other
  failure of the lane.
- NO NEW WORD. The derive road (the Surveyor's construction panel, behind its door) is not touched by this unit.

### Proofs (CONFIRMED) — `tests/lib/engineSessionSuperseded.test.js` (new) and `tests/ui/homeHeroEngineRefusal.test.jsx` (two arms added)
RED FIRST at 01888b56d5: 4 of 11 red (the forge, the npcs re-roll, the history re-roll, the hero); the controls
green. After the cure: 11 of 11. PLANTS (each restored, sha256 equal): E-30 (the forge's branch off) reds the forge
arm; E-31 (the re-roll's branch off) reds both re-roll arms; E-32 (the hero's check off) reds the hero arm; E-33
(taken on the status alone) reds all four controls.

### Gates (CONFIRMED, by name)
- The 56 test files that read a changed file (`engineRefusal`, `settlementGenerateAction`, `settlementRegenAction`,
  `HomeHero`; list by search): 55 green; 1 red, `tests/components/phoneChromeFloor.census.test.js` (5 routes'
  `floored` count one over its row), RED THE SAME AT THE BASE 01888b56d5 by the same five figures: not this unit's.
- `tests/lint/refusalNoticeCoverage.walker.test.js`, the three `tests/components/refusal*` files,
  `tests/store/sessionEvictionLifecycle.pin.test.js`: 53 of 53 green.
- The walkers, base beside tip: `negativeAssertionAnchor` red at both by the same one file
  (`engineRemoteRegenSectionSaid.test.js`, lines 179, 208, 209; a predecessor's), the new file adds none;
  `sovereigntyLightingContract` file count 4,102 at base, 4,103 at tip (recorded 3,996): NAMED, NOT RE-RECORDED,
  the signing is the owner's. `mutationCoverageManifest` green at both.

### The added measure: an unsaved draft across the eviction (CONFIRMED, `tools/evictionDraft.measure.mjs`)
The real store and its persist middleware; the store's own auth listener driven through SIGNED_OUT and SIGNED_IN.
| Draft | After the eviction | Signed in again in the same tab | Signed in by a road that loads the page again |
|---|---|---|---|
| a form filled and not forged | kept | kept | kept (the persisted config carries it) |
| a settlement made and not saved | kept on screen | kept | LOST: the persisted blob carries no account's unsaved world |
So the banner's "Your work is saved." is untrue for a made, unsaved settlement when the person signs in again by a
mailed link or a provider's redirect, or closes the tab. NO WORD AND NO BEHAVIOUR CHANGED: listed for the owner.
- B1 PUSHED at 6135766f3a (the sha sent to the chair).

## ENGINE-CURE 5 — UNIT B2: THE ACCOUNT THAT IS NOT ACTIVE (its own commit)

THE GUARANTEE: a refusal of the engine service that says the account is not active says so, on the forge and on
each re-roll, and never advises trying again. ONLY on that refusal's own marker in the body; a 403 without it is
said as before.

### Where, and what (BUILT)
- `src/lib/engineRefusal.js`: `engineAccountInactive` (the typed `engine_refused` whose `serverError` is the
  function's marker for it); `engineRefusalOf` says `ACCOUNT_INACTIVE_FORGE` on it (the generation lane records it;
  the hero leaves it to the lane's notice, as for every failure the map names); `sectionRerollRefusalOf` says
  `ACCOUNT_INACTIVE_REROLL` on it. Both reasons join the lists the lanes clear on a success.
- `src/lib/refusalReasons.js`: the two reasons, at the register's end.
- `src/copy/en.js`: THE THREE STRINGS, in a block of their own at the end of `refusals` (keys
  `refusals.accountInactiveForge` and `refusals.accountInactiveReroll`, each `{rubric, body}`; the rubric is one
  string under both keys), between the markers `THE ACCOUNT THAT IS NOT ACTIVE` and `end of the block`.
- Not touched: the derive road; the function.

### The words (the owner's to veto, wave 0), checked against WORDS-RULES
| Case | Old (rubric / body) | New (rubric / body) |
|---|---|---|
| forge | Generation failed / The forge stalled before your settlement took shape. Try once more. | Account not active / The forge needs an active account, so no settlement was made. |
| re-roll (either section) | Reroll failed / The forge could not reroll that section, so the settlement is unchanged. Try once more. | Account not active / The forge needs an active account, so the settlement is unchanged. |
WORDS-RULES: no negative parallel, no long dash, no promise, no date, no "soon", no stock word, sentence case; the
shape is the product's own ("Referrals need an active account, so this one was not recorded."). No rule broken.

### Proofs (CONFIRMED) — `tests/lib/engineAccountInactive.test.js` (new)
RED FIRST at 6135766f3a: 3 of 6 red (the forge, the npcs re-roll, the history re-roll); the three controls (a 403
without the marker) green. After the cure: 6 of 6. PLANTS (`tools/plants-ec5-b2.mjs`, each restored, sha256
equal): E-34 (the marker not recognised) reds the three case arms; E-35 (the re-roll's own reason dropped) reds
both re-roll arms; E-36 (taken on the status alone) reds the three controls.

### Gates (CONFIRMED, by name)
- The 81 test files that name `copy/en`, `refusalReasons` or `engineRefusal` (list by search, with the refusal
  walker and the three `tests/components/refusal*` files): 78 green; 3 red, 4 arms
  (`tests/copy/voiceMechanics.test.js` 2, the JSX ratchet, `CampaignStatePanel.jsx`; `tests/copy/
  landingProseGrounding.test.js` 1; `tests/docs/docCounts.test.js` 1, the migration count), RED THE SAME AT THE
  BASE 6135766f3a: not this unit's. The files that read the strings file as text (localeParity, voiceMechanics'
  copy arms, styleLaw, guidanceRegistry, dialogExit and the rest) are green: no census figure moved, none
  re-recorded.
- The walkers: `negativeAssertionAnchor` red as at the base by the same predecessor file, the new file adds none;
  `sovereigntyLightingContract` file count 4,103 at the base, 4,104 at the tip (recorded 3,996): NAMED, NOT
  RE-RECORDED. `mutationCoverageManifest` green.
- B2 PUSHED at d412ecb23f (the sha sent to the chair). STRIKING EITHER ALONE (checked in a scratch worktree at
  d412ecb23f): `git revert` of B2 alone applies clean; of B1 alone, every source and test file reverts clean and
  only this STATE file conflicts (an append-only record, kept in any case).

## ENGINE-CURE 5 — PART 2: THE LANE'S OWN GATES (START-ENGINE-CURE-3, part 2), at d412ecb23f. CONFIRMED.
| # | Gate | Result |
|---|---|---|
| 1 | the ledger branch fetched, then `tests/lint/ledgerCitationIntegrity.test.js` | green, 10 of 10 |
| 2 | `tests/edgeFunctions` whole | 36 files green, 5 red (11 tests of 957): the same five stale-bundle files ENGINE-CURE 1 and 3 named (`aiCharterBundle`, `aiGroundingBundle`, `aiOutputSchemaBundle`, `intentAtlasBundle` freshness; `edgeSharedBundleReproducibility`). Not this lane's; no bundle rebuilt (W-138). |
| 3 | `npm run validate:edge` | green (82 files; 45 test suites env-scope clean) |
| 4 | `tests/build/engineGenerate*`, `tests/lib/engineRemote*`, `tests/lib/engineRefusal.test.js`, and this seat's files (`engineSessionSuperseded`, `engineAccountInactive`, `homeHeroEngineRefusal`) | green, 15 files, 102 tests |
| 5 | THE DENO ARMS, `supabase/functions/engine-generate/index.test.ts`, CI's permissions (`deno test --allow-env --allow-net --no-check --frozen`), deno 2.9.6 from the npm package in scratch OUTSIDE the repository | 40 passed, 0 failed; no file of the repository changed |
NAMED ONCE AND LEFT (W-138, the joiner's at the final tree): the eight arms in three files that compare against the
committed engine bundle (`engineServiceStoreParity` 4, `engineServiceCore` 1, `engineBundleReplay` 3), red at the
lane's base and tip for that reason. NOT run here (the joiner's, by T-2): `tests/security` and `tests/lint` whole.

## ENGINE-CURE 5 — CLOSE: `ENGINE-CURE 5 BUILT`
| Unit | State | Commit |
|---|---|---|
| B1, a superseded session hands the page to the eviction banner | BUILT, CONFIRMED (red first 4 of 11; plants E-30 to E-33) | 6135766f3a |
| B2, an account that is not active says so (three new strings, the owner's veto) | BUILT, CONFIRMED (red first 3 of 6; plants E-34 to E-36) | d412ecb23f |
| Part 2, the lane's own gates | RUN, as above | this commit |
FOR THE OWNER (listed, nothing changed): the eviction banner's "Your work is saved." is untrue for a settlement made
and not saved when the person signs in again by a road that loads the page (a mailed link, a provider's redirect)
or closes the tab; the form survives every road.
NAMED, NOT BUILT (the chair's list): the rubric a refused re-roll shows on a conflict; a Privacy-page sentence on the
service's own logs (the owner's legal text); a bound on the log rows the two early refusals write; the two rarer
address forms unit C counts by their network; and (this seat's) the derive road, not touched by B1 or B2.
NEXT: nothing left on this lane's list; the join's runs are the joiner's.

## ENGINE-CURE 6: seat started

- Seat: ENGINE-CURE 6, a builder of the seventeenth chair (session_019yED1SKqbHW8cJMgVvEVp3), the lane's one writer.
  One unit: B3 (the eviction banner says nothing untrue of what is on screen).
- `git rev-parse HEAD` at the start: 3ebc938877e779c4ca2732d8d54b933d68cd8419 (the container's clone stood at
  37afa816; fast-forwarded to the remote lane tip, nothing local lost). Written 2026-12-08 21:17 UTC.

## ENGINE-CURE 6: UNIT B3, THE BANNER'S SECOND FORM. `ENGINE-CURE 6 STOP B3` (a clause is untrue as measured; nothing built)

THE RULING asked, before any word is printed, that each clause of the second form be confirmed by running: a password
sign-in in the same tab keeps the settlement; each other way in (each provider, the mailed link) loses it. ONE IS NOT.

### The measure (CONFIRMED by execution, 2026-12-08 21:17 UTC)
Two halves. THE STORE (`tools/evictionDraft.measure.mjs`, ENGINE-CURE 5's, re-run at 3ebc938877): after
`evictSession` and SIGNED_OUT the made, unsaved settlement stays in the editor; a SIGNED_IN heard by that tab keeps it
(the same world); the persisted blob does not carry it, so a new document does not have it. THE TABS
(`tools/signInRoads.measure.mjs`, new: the app's own auth client with the app's options and default flow, a stub of
the auth service on 127.0.0.1, two tabs of one Chromium; the evicted tab holds a marker for the unsaved settlement):
| Way of signing in again | The evicted tab reloaded? | It hears SIGNED_IN? | Its settlement |
|---|---|---|---|
| password, in that tab | no | yes | KEPT |
| a provider (the redirect) | yes | yes, as a new document | LOST |
| the mailed link, opened in that same tab | yes | yes, as a new document | LOST |
| the mailed link, opened in ANOTHER tab of the same browser (that tab open) | no | YES: the auth client tells every tab of the origin | KEPT (the new tab has none) |
So "any other way of signing in reloads the page and loses it" is UNTRUE for the mailed link in the common case: a
mail client or a webmail tab opens the link in another tab, and the evicted tab, if left open, signs in again with
the settlement on screen. The clause holds for each provider and for the link opened in the same tab; closing the
tab loses it on every road.
ALSO FOR THE CHAIR: the New control's test as written (`GenerateWizard.jsx`, `requestExit`) is
`settlement && !activeSaveId && authTier !== 'anon'`; after the eviction's SIGNED_OUT the tier IS 'anon', so that
test whole reads "no unsaved draft" for the whole time the banner shows. Only its first two clauses name the draft
(the third is whether the visitor has a save path). Building B3 by "the New control's own test" would mean lifting
those two clauses into one shared predicate both read; the ruling should say so. (The confirm's title is "Leave this
settlement?", not "Leave this draft?".)

### Nothing built
No source file, no test, no word changed. The banner is today's to the character. The red-first arms and the plants
were not written: the form they would pin is the one the measure refutes.

### A sentence for the chair's ruling (PROPOSED, not built, not yet checked against WORDS-RULES)
| | Banner, with a made, unsaved settlement on screen |
|---|---|
| today | Signed out because your account signed in on another device. Your work is saved. Sign in again to continue. |
| ruled (refuted in one clause) | Signed out because your account signed in on another device. This settlement is not saved yet. Sign in again with your password to keep it; any other way of signing in reloads the page and loses it. |
| proposed (the measured facts) | Signed out because your account signed in on another device. This settlement is not saved yet, so keep this tab open. Signing in again with your password, or by an emailed link opened in another tab, keeps it; signing in with a provider reloads this page and loses it. |
For a visitor: the second form shows only when the banner is up and a settlement made in this tab has never been saved.

### The derive road (the Surveyor, behind its closed door)
THAT DOOR'S DEBT: the derive road (`settlementRederiveAction.js`, `ConstructionPanel.jsx`) takes neither B1 (a
superseded session hands the page to the eviction banner) nor B2 (an inactive account is said), and stays so while
the door is closed; opening it owes both.

### The lane's gates
No file the gates read changed (this seat adds one measure script under `tools/` and this STATE). The code tree at
this seat's tip is ENGINE-CURE 5's at 3ebc938877; its part 2 (at d412ecb23f, the same code) stands, not re-run.

### For the reader seat: the lane's units
| Unit | Commit | Guarantee |
|---|---|---|
| A | 1050feee45 | a server failure and a thrown fetch on a section re-roll say the re-roll's general failure, and nothing is written |
| B1 | 6135766f3a | a refusal marked as a superseded session hands the page to the eviction banner; nothing advises trying again |
| B2 | d412ecb23f | a refusal marked as an inactive account says so on the forge and each re-roll (three strings, the owner's veto) |
| B3 | not built (this seat's STOP) | the eviction banner says nothing untrue of what is on screen: waiting on the chair's ruling of the measure above |
| C | 640430d22f | a caller with no account is counted once, an IPv6 caller by its network |
| D | a13fed4da9 | the function's header names everything the function keeps or prints |

## ENGINE-CURE 6: CLOSE. `ENGINE-CURE 6 STOP B3`
B3 measured and stopped: the mailed-link clause is untrue when the link opens in another tab. Nothing built. NEXT: the
chair rules the sentence (and the shared draft test); a successor builds B3 by that ruling with its two arms and
plants.

## ENGINE-CURE 7: seat started

- `git rev-parse HEAD` at the start: cbe08fd1fab4ff504e90801bcfb5e2e64daf20b8 (the container's clone stood at
  37afa816; fast-forwarded to the remote lane tip, nothing local lost). Written 2026-12-08 21:43 UTC.
- Seat: ENGINE-CURE 7, a builder of the seventeenth chair (session_019yED1SKqbHW8cJMgVvEVp3), the lane's one writer.
  Unit A (the release candidate merged into the lane), then unit B (B3 as the chair re-ruled it).

## ENGINE-CURE 7: UNIT A, THE RELEASE CANDIDATE MERGED. CONFIRMED.

- Merged `lane/fourth-join-2026-12-06` at be48e037e3faa304a1d468331358c342d1ddeec4 (346 commits the lane lacked) in
  454a365ce1. After the merge the tree differs from the join's only in the lane's own 34 files.
- TWO CONFLICTS, NEITHER A JUDGEMENT ON A WORD. `src/copy/en.js`: the lane's `rerollTooLarge` and `rerollFailed`
  stand as built, beside the join's new comment over `staffOnly`; B2's block auto-merged; every string the lane did
  not rule is the join's (among them `pageNotFound`'s body and the eviction banner, "Your work on this page is
  kept."). `src/store/settlementRegenAction.js`: the lane's re-roll imports beside the join's door import.
- THE ARMS, BY NAME, on 454a365ce1: `tests/lib/engineRemoteRegenSectionSaid.test.js`,
  `tests/lib/engineRemoteRegenSection.test.js` (ENGINE-CURE 3 part 1 and 4, ENGINE-CURE 4 unit A),
  `tests/lib/engineSessionSuperseded.test.js`, `tests/ui/homeHeroEngineRefusal.test.jsx` (B1),
  `tests/lib/engineAccountInactive.test.js` (B2), `tests/build/engineGenerateCallerBucket.test.js` (C),
  `tests/lib/engineRefusal.test.js`, `tests/lint/refusalNoticeCoverage.walker.test.js`, the three
  `tests/components/refusal*` files, `tests/store/sessionEvictionLifecycle.pin.test.js`: 12 files, 102 of 102.
  Unit D has no arm (STATE, ENGINE-CURE 4 unit D). THE DENO ARMS (C's five among them), deno 2.9.6 from the npm
  package in scratch outside the repository, CI's permissions: 40 passed, 0 failed.
- THE COPY: `tests/lint/errorCopyBaseline.test.js` and the copy tests that read the strings file
  (`localeParity`, `voiceMechanics`, `copy`, `wordsBuildC.pins`, `proseLeak`, `composedProseSeams`,
  `spellBreakCensus`, the `guidanceRegistry`, `dialogExit` and `styleLaw` walkers, `tests/ui/dialogExit.test.jsx`,
  `tests/store/sessionEvictionWorkKept.test.js`): 14 files, 343 of 343.
- THE PLANTS, each run once (`tools/plants-ec3.mjs`, `plants-ec4.mjs`, `plants-ec5.mjs`, `plants-ec5-b2.mjs`): E-20
  to E-36, every one reds the arms its STATE names and is restored byte for byte; the tree clean at 454a365ce1.

## ENGINE-CURE 7: UNIT B, B3 AS RE-RULED. `ENGINE-CURE 7 STOP B3` (the draft test is untrue while the banner shows; nothing built)

### The sentence's clauses, re-run on the merged tree (CONFIRMED, 2026-12-08)
`tools/evictionDraft.measure.mjs` and `tools/signInRoads.measure.mjs` (the pre-installed Chromium) at 454a365ce1: the
password in this tab keeps the made, unsaved settlement; a provider's redirect and the mailed link opened in this tab
reload the page and lose it; the mailed link opened in another tab does not reload this page and the tab keeps it; the
persisted blob does not carry it, so a page loaded fresh does not have it. EVERY CLAUSE OF THE RULED SENTENCE HOLDS.

### The test that names the draft does not hold while the banner shows (CONFIRMED, `tools/b3Draft.measure.mjs`, new)
The real store and its persist middleware, the store's own auth listener driven through the eviction's SIGNED_OUT.
| On screen | Before the eviction: a settlement, its save id, the draft test | After SIGNED_OUT: the same three |
|---|---|---|
| a settlement made and not saved | yes; none; DRAFT | yes; none; DRAFT |
| a settlement with a save | yes; its id; not a draft | yes; NONE (the sign-out clears the library and the save id, `clearAuth` through `clearSavedSettlementsCache`); DRAFT |
So the New control's first two clauses, read while the banner is up (it shows only after the sign-out), read a SAVED
settlement as a draft: the banner's second form, built as ruled, would say "This settlement is not saved yet" over a
saved one. NOTHING BUILT: no source, no test, no word changed; the banner is the join's to the character. The arms and
plants were not written: the test they would pin is the one the measure refutes. Which state names the draft while the
banner shows is the chair's to rule.

### Clause (d), measured, not built
A settlement WITH a save can hold a change not yet saved when the eviction's sign-out runs: an edit staged and not yet
committed (a rename, `queueEdit`) stays in the store's queue of staged edits after SIGNED_OUT, and the store can tell
(that queue is non-empty). The persisted blob does not carry that queue, so a page loaded again does not have it. The
measure covers a staged edit only; a committed write still in the durable outbox was not measured.

### Not built, named for the owner (the ruling's (f))
- Keeping a made, unsaved settlement across a sign-in that reloads the page would be a new stored shape: the owner's
  to order.
- THE SURVEYOR'S DOOR'S DEBT: the derive road (`settlementRederiveAction.js`, `ConstructionPanel.jsx`) takes neither B1
  nor B2 while its door is closed; opening it owes both.

## ENGINE-CURE 7: THE LANE'S GATES, at 454a365ce1 (the merged tree; B3 changed no file the gates read). CONFIRMED.
| # | Gate | Result |
|---|---|---|
| 1 | the ledger branch fetched, then `tests/lint/ledgerCitationIntegrity.test.js` | green, 10 of 10 |
| 2 | `tests/edgeFunctions` whole | 36 files green, 5 red (11 tests of 957): the same five stale-bundle files every seat of this lane named (`aiCharterBundle`, `aiGroundingBundle`, `aiOutputSchemaBundle`, `intentAtlasBundle` freshness; `edgeSharedBundleReproducibility`). Not this lane's; no bundle rebuilt (W-138). |
| 3 | `npm run validate:edge` | green (82 files; 45 test suites env-scope clean) |
| 4 | `tests/build/engineGenerate*`, `tests/lib/engineRemote*`, `tests/lib/engineRefusal.test.js`, `engineSessionSuperseded`, `engineAccountInactive`, `homeHeroEngineRefusal` | green, 15 files, 102 tests |
| 5 | THE DENO ARMS, `supabase/functions/engine-generate/index.test.ts`, CI's permissions, deno 2.9.6 from the npm package in scratch outside the repository | 40 passed, 0 failed; no file of the repository changed |
NOT run here (the joiner's): `tests/security` and `tests/lint` whole.

## ENGINE-CURE 7: CLOSE. `ENGINE-CURE 7 STOP B3`
Unit A built and pushed (fbe6a0f0e8). B3 stopped by its measure: the test the ruling names reads a saved settlement as
a draft once the eviction's sign-out has run. Nothing of B3 built. NEXT: the chair rules which state names the draft
while the banner shows; a successor builds B3 by that ruling with its two arms and plants.

### For the reader seat: the lane's units
| Unit | Commit | Guarantee | Arms, by file |
|---|---|---|---|
| A | 1050feee45 (ENGINE-CURE 3 part 1 and 4 before it: 4988fdcd6, 37afa8169) | every failure of a section re-roll through the service is said, and nothing is written; a server failure and a thrown fetch say the re-roll's general failure | `tests/lib/engineRemoteRegenSectionSaid.test.js`, `tests/lib/engineRemoteRegenSection.test.js` |
| B1 | 6135766f3a | a refusal marked as a superseded session hands the page to the eviction banner; nothing advises trying again | `tests/lib/engineSessionSuperseded.test.js`, `tests/ui/homeHeroEngineRefusal.test.jsx` |
| B2 | d412ecb23f | a refusal marked as an inactive account says so on the forge and each re-roll | `tests/lib/engineAccountInactive.test.js` |
| B3 | not built (ENGINE-CURE 6 and 7 STOP) | the eviction banner says nothing untrue of what is on screen | none yet |
| C | 640430d22f | a caller with no account is counted once, an IPv6 caller by its network | `tests/build/engineGenerateCallerBucket.test.js`; the `rate:` arms of `supabase/functions/engine-generate/index.test.ts` |
| D | a13fed4da9 | the function's header names everything the function keeps or prints | none (STATE, ENGINE-CURE 4 unit D) |
| merge | 454a365ce1 | the release candidate be48e037e3 merged; every arm above and plants E-20 to E-36 re-run on it | as above |

### For the owner: every sentence the lane changes or adds (old beside new; each the owner's to veto)
| Where | Old (rubric / body) | New (rubric / body) |
|---|---|---|
| a re-roll refused for its size | nothing said | Too large to reroll / This settlement is too large for the forge to reroll, so it is unchanged. A second reroll meets the same limit. |
| any other failed re-roll through the service | nothing said; for a server failure or a dropped connection: Forge unreachable / The forge could not be reached, so no settlement was made. Check your connection, then forge again. | Reroll failed / The forge could not reroll that section, so the settlement is unchanged. Try once more. |
| the forge, an account not active | Generation failed / The forge stalled before your settlement took shape. Try once more. | Account not active / The forge needs an active account, so no settlement was made. |
| a re-roll, an account not active | Reroll failed / The forge could not reroll that section, so the settlement is unchanged. Try once more. | Account not active / The forge needs an active account, so the settlement is unchanged. |
| a superseded session, forge or re-roll | that road's own failure sentence (advising a retry) | the eviction banner, SE1, the join's words unchanged |
| the eviction banner, SE1 (no unsaved settlement on screen) | Signed out because your account signed in on another device. Your work on this page is kept. Sign in again to continue. | unchanged |
| the eviction banner, a NEW row beside SE1 (an unsaved settlement on screen): NOT BUILT, waiting on the ruling | (SE1) | Signed out because your account signed in on another device. This settlement is not saved yet and is kept only while this page stays open. Sign in again here with your password to keep it; a sign-in that reloads this page loses it. |
Checked against the words rules by the copy tests at 454a365ce1 (`errorCopyBaseline`, `voiceMechanics`,
`localeParity`, `proseLeak`, `composedProseSeams`, `wordsBuildC.pins`, `styleLaw`): green. The new banner row is not in
the tree, so no copy test has read it.

## ENGINE-CURE 8: seat started

- `git rev-parse HEAD` at the start: 2179aceaf458b8205c2411aeb46ce06258e1d36c (the container's clone stood at
  37afa816; fast-forwarded to the remote lane tip, nothing local lost). Written 2026-12-08 22:06 UTC.
- Seat: ENGINE-CURE 8, a builder of the seventeenth chair (session_019yED1SKqbHW8cJMgVvEVp3), the lane's one writer.
  Unit B3-1 (the banner: one sentence, no test of state), then unit B3-2 (does a saved town come loose from its save).

## ENGINE-CURE 8: UNIT B3-1, THE BANNER. BUILT.

### Every clause re-run on this tree first (CONFIRMED by execution, 2026-12-08 22:00 UTC, at 2179aceaf4)
`evictionDraft.measure.mjs`, `b3Draft.measure.mjs` (vitest, the tools config) and `signInRoads.measure.mjs` (the
pre-installed Chromium, `PW_CHROMIUM=/opt/pw-browsers/chromium`):
| Clause | Measure | Holds? |
|---|---|---|
| Signed out because your account signed in on another device. | the banner shows only on `evictSession` | yes |
| Anything on this page that is not saved yet is kept only while this page stays open. | after SIGNED_OUT the made, unsaved settlement stays in the editor; a staged edit on a saved one stays in memory; the persisted blob carries neither (`anonDraft` null, no settlement key), so a page loaded again has neither | yes (see the note) |
| To keep it, sign in again here with your password, | password in the same tab: no reload, SIGNED_IN heard, the settlement kept | yes |
| or open an emailed sign-in link in another tab. | the link in another tab: this tab not reloaded, hears SIGNED_IN, keeps it | yes |
| Any other way of signing in reloads this page and loses it. | a provider's redirect (1 reload) and the link in this tab (2 reloads): the in-memory marker lost | yes |
NOTE, for the chair: the settings of the form (filled, not forged) ARE carried by the persisted blob and survive a
reload. They are saved to this browser, so I read them as saved and the clause as true; if the chair reads a filled
form as "not saved yet", the clause overstates the loss for it (the safe direction: nothing is lost that it says is
kept). A staged edit KEPT across the password sign-in is on screen but does not reach its save: unit B3-2.

### What changed
- `src/components/SessionEvictedBanner.jsx`: the sentence, to the character as ruled; a header paragraph naming
  why it reads nothing but the eviction flag. The New control is not touched.
- `tests/ui/sessionEvictedBannerOneSentence.test.jsx` (new): RED FIRST at 2179aceaf4 (4 of 5 red: each sentence arm;
  the source arm green, today's banner already reads only the flag). Arms: the sentence whole over a draft, a
  saved town with nothing staged, a saved town with a staged edit, no settlement; and the source's one store read
  is `s.sessionEvicted` (no `getState`, no settlement field named).
- Re-pointed (found by search for "on this page is kept"): `tests/copy/wordsBuildC.pins.test.js` row SE1 and
  `tests/store/sessionEvictionWorkKept.test.js` (its header and describe text only; its assertions unchanged).

### Plants (`tools/plants-ec8.mjs`, each restored byte for byte; CONFIRMED)
| Plant | Fault | Reds |
|---|---|---|
| E-37 | the banner chooses its words by a draft test (settlement, no save id) | the draft arm; the source arm |
| E-38 | the sentence loses its last clause | all four sentence arms |
| E-39 | the banner reads the save id with no visible effect | the source arm |

### Gates (CONFIRMED, by name)
`sessionEvictedBannerOneSentence`, `wordsBuildC.pins`, `sessionEvictionWorkKept`, `lucideTotality`: 187 of 187.
The copy tests: `composedProseSeams`, `copy`, `localeParity`, `proseLeak`, `spellBreakCensus`, `voiceMechanics`,
`guidanceRegistry.walker`, `dialogExit.walker`, `errorCopyBaseline`, `styleLaw.walker`, `ui/dialogExit`,
`sessionEvictionLifecycle.pin`: 173 of 173 (which of them read a literal in a component was not established).

## ENGINE-CURE 8: UNIT B3-2, DOES A SAVED TOWN COME LOOSE FROM ITS SAVE? MEASURED: IT DOES (a defect). NOT BUILT: `STOP B3-2` (the seat's context line)

### The measure (CONFIRMED by execution, `tools/b3Resign.measure.mjs`, new, 2026-12-08 22:03 UTC)
The real store and its own auth listener; the auth service stood in for; the save service's write methods wrapped
to record each write and its row (they still run, local mode). A saved town opened by `hydrateFromSave`, a
`rename-npc` staged, then `evictSession`, SIGNED_OUT, SIGNED_IN by the SAME account; then the Library's list
(`setSavedSettlements`) as its hydration would; then a commit; then a fresh edit staged and committed.
| | Control (no eviction) | Eviction, same account by password, same tab |
|---|---|---|
| (i) `activeSaveId` after SIGNED_IN | the save's id | NULL (and still null after the Library lists the save) |
| (iii) the rename staged before | commit applied; two writes to the save | commit answers `empty`; not on screen; stays in memory under owner `save:<id>`, unselectable; nothing said |
| (ii) an edit made after | staged under `save:<id>`; two writes to the save | staged under `draft:<settlement id>`; applied on screen; NO write to the save |
The one save left on that page is "Save to Library": `SaveToLibraryButton.jsx` calls `savesService.save`
unconditionally, an insert (`supabaseSave`): a second row. That step is read from the code, not executed.

### The cure, as ruled, for a successor (NOT BUILT)
- Where: `src/store/authSlice.js`. In the SIGNED_OUT branch of the listener, when `sessionEvicted` is up and BEFORE
  `clearAuth`, remember in a module variable (memory only) `{ userId: auth.user.id, saveId: activeSaveId }` if both
  are set. In the SIGNED_IN branch, if `user.id === remembered.userId` and the editor still holds a settlement with
  `activeSaveId == null`, set `activeSaveId = remembered.saveId` DIRECTLY (not by `setActiveSaveId`:
  `bindActiveSaveId` would treat it as a draft becoming a save and move a draft timeline onto the row), then drop
  the memory. The staged edits' owner key `save:<id>` then matches again, so they go on.
- Drops the memory: a SIGNED_IN by any other account (before anything else in that branch); `authSignOut` (the
  person asked); leaving the town (`setSettlement`, `clearSettlement`, `hydrateFromSave`, a new generation): one
  exported `forgetEvictedSave()` called from each, or the SIGNED_IN check that the settlement on screen is the
  same object the memory was taken with.
- Arms owed (each with a plant): same account gets its save back and the staged rename commits to it; another
  account: `activeSaveId` stays null and NO write names the first account's save (the cross-account arm: the
  write recorder above, every call's row and owner); a sign-out asked for drops it; leaving the town drops it.
- The three stops, as I read the design: nothing written to storage (a module variable); nothing on the server;
  the other account's sign-in drops the memory before `activeSaveId` could be set, which the cross-account arm
  must show.
- Open for the successor: whether the Library's own hydration after the sign-in, or the detail view
  (`SettlementDetail.jsx`, which binds the live settlement only when `activeSaveId` equals its `saveId`), needs
  anything more once the id is back; measure with the tool above after the cure.

### Not built, named for the owner (as ENGINE-CURE 7 named them)
- Keeping a made, unsaved settlement across a sign-in that reloads the page: a new stored shape, the owner's.
- A committed write still in the durable outbox at the eviction: not measured.
- THE SURVEYOR'S DOOR'S DEBT (ENGINE-CURE 6): the derive road takes neither B1 nor B2 while its door is closed.

## ENGINE-CURE 8: CLOSE. `ENGINE-CURE 8 STOP B3-2`
B3-1 built (the commit that carries this line). B3-2 measured, a defect, not built: the cure needs a seat with room
for its five arms and plants. NEXT: a successor builds B3-2 from the design above, red first.

### For the reader seat: the lane's units, whole
| Unit | Commit | Guarantee | Arms, by file | Plants |
|---|---|---|---|---|
| A | 1050feee45 (ENGINE-CURE 3 parts 1 and 4: 4988fdcd6, 37afa8169) | every failure of a section re-roll through the service is said, and nothing is written | `tests/lib/engineRemoteRegenSectionSaid.test.js`, `tests/lib/engineRemoteRegenSection.test.js` | E-20 to E-29 (`plants-ec3.mjs`, `plants-ec4.mjs`) |
| B1 | 6135766f3a | a refusal marked as a superseded session hands the page to the eviction banner | `tests/lib/engineSessionSuperseded.test.js`, `tests/ui/homeHeroEngineRefusal.test.jsx` | `plants-ec5.mjs` |
| B2 | d412ecb23f | a refusal marked as an inactive account says so on the forge and each re-roll | `tests/lib/engineAccountInactive.test.js` | E-34 to E-36 (`plants-ec5-b2.mjs`) |
| B3-1 | this close's commit | the eviction banner says one sentence in every state and reads nothing but the eviction flag | `tests/ui/sessionEvictedBannerOneSentence.test.jsx` | E-37 to E-39 (`plants-ec8.mjs`) |
| B3-2 | not built (this seat's STOP) | a saved town gets its save back when the same account signs in again in the tab | none yet | none yet |
| C | 640430d22f | a caller with no account is counted once, an IPv6 caller by its network | `tests/build/engineGenerateCallerBucket.test.js`; the `rate:` arms of `supabase/functions/engine-generate/index.test.ts` | `plants-ec4.mjs` |
| D | a13fed4da9 | the function's header names everything the function keeps or prints | none (ENGINE-CURE 4 unit D) | none |
| merge | 454a365ce1 | the release candidate be48e037e3 merged; every arm and plant re-run | as above | E-20 to E-36 |
TESTS WHOSE TEXT THIS SEAT EDITED (each guarantee before and after, word for word):
- `tests/copy/wordsBuildC.pins.test.js`, row SE1. Before: the banner holds "another device. Your work on this page
  is kept." and not "another device. Your work is saved.". After: the banner holds "Anything on this page that is
  not saved yet is kept only while this page stays open." and not "another device. Your work is saved.".
- `tests/store/sessionEvictionWorkKept.test.js`. Before: "SE1: the work on the page is kept through eviction and a
  new sign-in". After: "SE1 (B3-1): the work on the page is kept through eviction and a sign-in in the same tab".
  Its assertions are unchanged; its header now quotes the new sentence's keeping clauses.

### For the owner: every sentence the lane changes or adds (old beside new; each the owner's to veto)
| Where | Old (rubric / body) | New (rubric / body) |
|---|---|---|
| a re-roll refused for its size | nothing said | Too large to reroll / This settlement is too large for the forge to reroll, so it is unchanged. A second reroll meets the same limit. |
| any other failed re-roll through the service | nothing said; for a server failure or a dropped connection: Forge unreachable / The forge could not be reached, so no settlement was made. Check your connection, then forge again. | Reroll failed / The forge could not reroll that section, so the settlement is unchanged. Try once more. |
| the forge, an account not active | Generation failed / The forge stalled before your settlement took shape. Try once more. | Account not active / The forge needs an active account, so no settlement was made. |
| a re-roll, an account not active | Reroll failed / The forge could not reroll that section, so the settlement is unchanged. Try once more. | Account not active / The forge needs an active account, so the settlement is unchanged. |
| a superseded session, forge or re-roll | that road's own failure sentence (advising a retry) | the eviction banner |
| the eviction banner: SE1 (the words lane's row) and its NEW row (B3-1, ruled by the chair), every state | SE1: Signed out because your account signed in on another device. Your work on this page is kept. Sign in again to continue. | Signed out because your account signed in on another device. Anything on this page that is not saved yet is kept only while this page stays open. To keep it, sign in again here with your password, or open an emailed sign-in link in another tab. Any other way of signing in reloads this page and loses it. |

## ENGINE-CURE 9: UNIT B3-2 BUILT FOR CASES 1 TO 3 (the saved town gets its save back); `STOP case 4`
`git rev-parse HEAD` at the start: a038129a851f275fe73b3392f2aff017502bd345 (the local checkout was at 37afa8169, an
ancestor; fast-forwarded to the lane's tip, nothing local lost). Times UTC, 2026-12-08 22:21 to the close.

THE GUARANTEE, as the chair ruled it: when the same account signs in again in the same tab after the eviction, the
saved town still on screen is its save's again, and every edit on screen reaches that save at its commit or the
person is told it did not. Nothing is dropped without a word; no second row is written for the same town.

### Ruling 4(c), MEASURED FIRST (tool `tools/b3Between.measure.mjs`, new; each case its own process, because a
commit's applied receipt outlives a queue reset inside one process; the give-back simulated by hand, `GIVEBACK=sim`)
| Case | With the give-back alone (no re-own) | After the cure (`GIVEBACK=cure`) |
|---|---|---|
| 1. an edit staged between the eviction and the sign-in | commit `empty`; not on screen; no write; left in memory under `draft:<town id>`, unselectable: LOST WITHOUT A WORD | commit `applied` 1; on screen; one update, the save's own row; nothing left |
| 2. a rename staged before, and an edit staged between | the before rename commits (one update, own row); the between edit lost as in 1 | both applied; two updates, own row; nothing left |
| 3. as 2, the save carrying a timestamp and the Library listing it after the sign-in | as 2 | both applied; the save's stored town holds the between edit |
| 3b. as 3 with NO Library listing before the commit | the before rename `failed` (its review revision is the save's timestamp, which the page no longer holds): said by the existing review path | both `failed` and kept under the save's key: said, as any stale edit; they commit once the Library lists the save |
| 4. an edit staged AND committed between (on screen, banner up, no write), then a fresh edit committed after | the fresh commit writes the whole town to the save's own row and carries it | same |
| 4b. as 4, nothing committed after | on screen, not written until a later commit | same: NOT CURED, `STOP case 4` (below) |
THE CURE CHOSEN: RE-OWNED AT THE GIVE-BACK. Only the active intents owned by exactly `draft:<the remembered town
id>` move to `save:<id>`; one still current against the live town is re-stamped against the save's context with the
save's review revision AS REMEMBERED AT THE EVICTION, so it is current exactly when the edits staged before are; one
not current keeps its old stamp and reads stale under the save, so its commit says so. WHY IT CANNOT CLOBBER THE EDITS
STAGED BEFORE: they are not touched (they already carry the save's key), and the queue keeps its order, so the commit
applies in staging order and a later edit on one target ends as it would have with no eviction (arm 6; plant E-47).

### The cure (no stored shape, nothing on the server)
- `src/store/evictedSaveMemory.js` (new): a module variable `{ userId, saveId, townId, revision }`, memory only.
  `rememberEvictedSave` (fails closed on anything missing), `forgetEvictedSave`, `takeEvictedSaveFor` (ALWAYS spends
  the memory; returns it only for the same account AND the same town id AND no save id held), `holdsEvictedSave`.
- `src/store/authSlice.js`: the SIGNED_OUT branch, while `sessionEvicted` is up and an account is still held,
  remembers BEFORE `clearAuth` (a repeated SIGNED_OUT keeps the first memory; a SIGNED_OUT without the eviction
  forgets). The SIGNED_IN branch spends the memory at its top, before anything else runs; after the sign-in's own
  owner boundary (which empties the save id) `giveBackEvictedSave` re-checks the town and the empty id, re-owns the
  edits staged while signed out, then sets `activeSaveId` DIRECTLY (not `setActiveSaveId`, whose bind would move a
  draft timeline onto the row). `authSignOut` forgets before and after the service's sign-out.
- `src/store/settlementLifecycleHelpers.js`: `resetSettlementIdentity`, the one chokepoint every road that swaps the
  town passes (set, clear, open a save, a generation), forgets.
- `src/store/settlementPendingEditActions.js`: `pendingEditRevisionOf` (THE ONE SOURCE of the review revision, now
  read by `pendingEditContext` too: behaviour identical) and `reownEvictedDraftEdits` (the synchronous bridge to the
  lazy module; the queue fills only through that module, so a page holding a staged edit has it loaded).
- `src/store/settlementPendingEdits.js`: `reownDraftEditsToSave` (above); `pendingEditContext` reads the revision from
  the one source.

### Arms (`tests/store/evictedSaveGiveBack.test.js`, new, 10 arms) and plants (`tools/plants-ec9.mjs`, E-40 to E-48)
Red first on a038129a8 with the memory module present and nothing wired: arms 1 and 9 red on the defect itself
(save id null; the between edit not owned by the save), arm 3 red (no memory taken); the rest green on the tip
(nothing is given back there at all), each shown to bite by its plant. Every plant reds its arm and the files are
restored byte for byte (sha checked).
| # | Arm | Plant (what it breaks) |
|---|---|---|
| 1 | the same account: the save comes back; the rename staged before commits; every write an update of the save's own row, no insert | E-48 (never given back: the measured defect) |
| 2 | ANOTHER account: save id null, memory spent; the staged rename and a new edit committed, the other account signs out, the first signs in again: NO WRITE'S ROW OR ARGUMENTS NAME THE FIRST SAVE (every call recorded with its row, arguments and the account the page held) | E-40 (the account not asked) |
| 3 | a sign-out the person asked for drops the memory | E-44 (`authSignOut` does not forget) |
| 4-7 | leaving the town drops it, one arm a road: a new town set; the town cleared; another save opened; a new generation | E-43 (the chokepoint does not forget): all four red |
| 8 | the same account, a DIFFERENT town on screen by no road at all: nothing given back | E-41 (the town not asked, at the take and at the give-back; either wall alone holds it) |
| 8b | the same account and town, a save id already held at the sign-in: not replaced | E-42 (the held id not asked) |
| 9 | 4(c): edits made between commit to the save after the rename staged before, the later edit wins its target, the stored town holds them, no insert | E-45 (no re-own), E-46 (re-owned, not re-stamped), E-47 (staging order lost) |

### After the cure: the measure tool again (`tools/b3Resign.measure.mjs`, the eviction row in its own process)
| | Before (ENGINE-CURE 8) | After |
|---|---|---|
| (i) `activeSaveId` after SIGNED_IN | NULL, and null after the Library lists the save | the save's id, and after the listing |
| (iii) the rename staged before | commit `empty`; not on screen; nothing said | `applied`; on screen; two updates, the save's own row |
| (ii) an edit made after | staged under `draft:<settlement id>`; no write | staged under `save:<id>`; applied; two updates, own row |
The control row (no eviction) is unchanged. The after row equals it.

### The predecessor's open point: the Library and the detail view (`tools/b3Library.measure.mjs`, new)
The Library's list hook `useOwnerScopedSaves` (mounted by `SettlementsPanel` only) clears the save cache at every
owner change AND ON MOUNT, and that clear empties `activeSaveId` (`savedSettlementsHydration.clearSavedSettlementsCache`).
| Case | Control (no eviction) | Eviction, after the cure |
|---|---|---|
| the Library mounted after the sign-in | id emptied by the mount | id emptied by the mount: THE SAME |
| the Library mounted ACROSS the sign-in (a save opened in it) | id kept | GIVEN BACK, THEN EMPTIED by the hook's owner-boundary clear |
The detail view binds the live town only when `activeSaveId` equals its own save id: with the id back it binds as in
the control. THE ACROSS CASE IS A REMAINING HOLE, NOT CURED: the cure would touch the Library hook's owner boundary
(a cross-account wall), outside this unit's design; put to the chair. Read from the code, not executed: reopening
that save from the Library (`hydrateFromSave` keeps save-owned staged edits) brings the staged edits back, the
re-owned ones included, over the save's stored row.

### Not built, named for the owner
- Keeping a made, unsaved settlement across a sign-in that reloads the page: a new stored shape, the owner's.
- A committed write still in the durable outbox at the eviction: not measured.
- THE SURVEYOR'S DOOR'S DEBT (ENGINE-CURE 6): the derive road takes neither B1 nor B2 while its door is closed.
- The Library mounted across the sign-in: measured, put to the chair.

### Gates (each through `sh scripts/gate-tail.sh`)
- 32 named files: the new arms; `sessionEvictionLifecycle.pin`, `sessionEvictionWorkKept`, the B3-1 banner test,
  `lifecycleRoundTrip`, `pendingEditTransaction`, `pendingEditsQueueReset`, `commitPendingEditsTotality.walker`,
  `savedSettlementsHydration`, `outboxOwnerScope`; the lazy-chunk pins `pendingEditProseLazy`, `factionRenameDoorLazy`,
  `previewPersonaAbsent`; THE ENTITLEMENT, GATE AND SAVE-LIMIT PINS `entitlementLadder.enforcement`,
  `tierFacts.contract`, `premiumGateSingleSource`, `staffUnlockEntitlements`, `isTierAllowedFailClosed`, `quotaGates`,
  `phantomQuota`, `settlementEditorGate`; `wizardSaveBinding`, `anonRandomForgeIsNeverDiscarded`,
  `townRenameReachesCampaign`, `undoFlatRowGuard`, `settlementsPanelLibraryLoad`, `libraryLivingSurface`,
  `campaignReportingIsolation`, `participationWriteBase.contract`, `allowlistRebuilderRegistry.walker`,
  `deepCloneHotPath`, `moduleScopeCwdRatchet`. All green but one: `moduleScopeCwdRatchet` A4 reds
  "tests/build: 30 module-scope working-directory roots, banked at 29"; this seat touched nothing under tests/build or
  tests/lint (`git diff a038129a8 -- tests/build tests/lint` is empty): NOT THIS LANE'S CHANGE, named for the joiner.
  `deepCloneHotPath` first red on this seat's own bare JSON round-trip, cured (the store's `cloneJson`).
- No stop met: nothing stored, nothing on the server, no entitlement, gate or save-limit pin red, and the
  cross-account arm shows no write names the first account's save.

### THE CHAIR'S RULINGS ON 4(c) (2026-12-08 22:31 UTC), as they stand at this close
- Cases 1 to 3: the re-own at the give-back ACCEPTED as built above. Case 3b's `failed` before the Library lists the
  save is the existing review path speaking: left as it is.
- CASE 4, RULED: at the give-back, if a commit made while signed out was applied and not written, ONE commit goes
  through the EXISTING commit path to the save's own row, with the revision remembered at the eviction, so the screen
  and the save agree or the existing review path says they do not; never a write that skips that path. An arm with a
  plant; the cross-account arm must cover this write (another account: no write at all). If it needs anything but the
  existing commit path (a new write call, a stored shape, a server change): not built, and the owner's line is
  "An edit made and committed while signed out is written to its save only at the next edit after signing in again."

## `STOP case 4` (this seat's context line; a right close by the chair's word)
THE MEASURE: case 4 and 4b above. THE DESIGN FOR A SUCCESSOR, as far as this seat read it (read from the code, NOT
executed): the commit path (`commitPendingEditsAction` to `settlementPendingEdits` commit) writes only for STAGED
intents; with none staged it answers `empty` and writes nothing, and its review check (the source fingerprint and the
revision) exists only on an intent. The whole-town writer it calls after applying (`persistActiveSaveEdit`) has no
review check of its own. So "one commit through the existing path" needs a staged intent to carry it. The candidate a
successor must MEASURE FIRST: the intents committed while signed out are removed from the queue at their commit (the
measure shows nothing left), so nothing is there to re-own; keeping a marker of "applied, not written" at that commit
(memory only, in `evictedSaveMemory.js`, set when a commit applies while the page holds no save id and the memory
is held) and, at the give-back, re-checking the remembered revision against the save's revision once the Library
lists it, then calling `persistActiveSaveEdit` only if they agree, and saying the review sentence if not. Whether that
is "the existing commit path" or a new write call is the chair's to rule before it is built: IF A NEW CALL, the
owner's line above goes into the owner's table instead. Arms owed: the write reaches the save's own row with no
insert; a changed save (other revision) writes nothing and is said; another account: no write at all (extend arm 2).

## ENGINE-CURE 9: CLOSE. `ENGINE-CURE 9 STOP case 4` (the commit that carries this line; its sha in the report)
B3-2's cases 1 to 3 built; case 4 measured, designed, not built. A reader seat reads the lane before it joins.

### For the reader seat: the lane's units, whole
| Unit | Commit | Guarantee | Arms, by file | Plants |
|---|---|---|---|---|
| A | 1050feee45 (ENGINE-CURE 3 parts 1 and 4: 4988fdcd6, 37afa8169) | every failure of a section re-roll through the service is said, and nothing is written | `tests/lib/engineRemoteRegenSectionSaid.test.js`, `tests/lib/engineRemoteRegenSection.test.js` | E-20 to E-29 (`plants-ec3.mjs`, `plants-ec4.mjs`) |
| B1 | 6135766f3a | a refusal marked as a superseded session hands the page to the eviction banner | `tests/lib/engineSessionSuperseded.test.js`, `tests/ui/homeHeroEngineRefusal.test.jsx` | `plants-ec5.mjs` |
| B2 | d412ecb23f | a refusal marked as an inactive account says so on the forge and each re-roll | `tests/lib/engineAccountInactive.test.js` | E-34 to E-36 (`plants-ec5-b2.mjs`) |
| B3-1 | a038129a85 | the eviction banner says one sentence in every state and reads nothing but the eviction flag | `tests/ui/sessionEvictedBannerOneSentence.test.jsx` | E-37 to E-39 (`plants-ec8.mjs`) |
| B3-2 | this close's commit (case 4 not built: `STOP case 4`) | the same account signing in again in the tab gets the saved town's save back, and every staged edit reaches it or is said | `tests/store/evictedSaveGiveBack.test.js` | E-40 to E-48 (`plants-ec9.mjs`) |
| C | 640430d22f | a caller with no account is counted once, an IPv6 caller by its network | `tests/build/engineGenerateCallerBucket.test.js`; the `rate:` arms of `supabase/functions/engine-generate/index.test.ts` | `plants-ec4.mjs` |
| D | a13fed4da9 | the function's header names everything the function keeps or prints | none (ENGINE-CURE 4 unit D) | none |
| merge | 454a365ce1 | the release candidate be48e037e3 merged; every arm and plant re-run | as above | E-20 to E-36 |
TESTS WHOSE TEXT WAS EDITED, the lane whole (each before and after, word for word):
- ENGINE-CURE 8, `tests/copy/wordsBuildC.pins.test.js`, row SE1. Before: the banner holds "another device. Your work
  on this page is kept." and not "another device. Your work is saved.". After: the banner holds "Anything on this
  page that is not saved yet is kept only while this page stays open." and not "another device. Your work is saved.".
- ENGINE-CURE 8, `tests/store/sessionEvictionWorkKept.test.js`. Before: "SE1: the work on the page is kept through
  eviction and a new sign-in". After: "SE1 (B3-1): the work on the page is kept through eviction and a sign-in in the
  same tab". Its assertions unchanged.
- The earlier units' edits are listed word for word in their own sections above (ENGINE-CURE 3 to 7).
- ENGINE-CURE 9 edited no existing test's text (one new file).

### For the owner: every sentence the lane changes or adds (old beside new; each the owner's to veto)
| Where | Old (rubric / body) | New (rubric / body) |
|---|---|---|
| a re-roll refused for its size | nothing said | Too large to reroll / This settlement is too large for the forge to reroll, so it is unchanged. A second reroll meets the same limit. |
| any other failed re-roll through the service | nothing said; for a server failure or a dropped connection: Forge unreachable / The forge could not be reached, so no settlement was made. Check your connection, then forge again. | Reroll failed / The forge could not reroll that section, so the settlement is unchanged. Try once more. |
| the forge, an account not active | Generation failed / The forge stalled before your settlement took shape. Try once more. | Account not active / The forge needs an active account, so no settlement was made. |
| a re-roll, an account not active | Reroll failed / The forge could not reroll that section, so the settlement is unchanged. Try once more. | Account not active / The forge needs an active account, so the settlement is unchanged. |
| a superseded session, forge or re-roll | that road's own failure sentence (advising a retry) | the eviction banner |
| the eviction banner: SE1 (the words lane's row) and its NEW row (B3-1, ruled by the chair), every state | SE1: Signed out because your account signed in on another device. Your work on this page is kept. Sign in again to continue. | Signed out because your account signed in on another device. Anything on this page that is not saved yet is kept only while this page stays open. To keep it, sign in again here with your password, or open an emailed sign-in link in another tab. Any other way of signing in reloads this page and loses it. |
| (under the banner's row, ruled by the chair 2026-12-08) | A filled, unforged form's settings survive a reload because the browser keeps them; the clause "kept only while this page stays open" overstates the loss for them: accepted as it stands (nothing it says is kept is lost). | (the banner's sentence not touched) |
B3-2 adds no sentence and changes none.

## ENGINE-CURE 10: UNIT 1, THE LIBRARY ACROSS THE SIGN-IN (built)
`git rev-parse HEAD` at the start: adcec558ecdd00585893d2411487e2b19cd01bb4 (the local checkout was at 37afa8169, an
ancestor; fast-forwarded, nothing local lost). Times UTC, 2026-12-08 22:53 to the close.

THE GUARANTEE (the chair's, with the clause added 2026-12-08 23:10): when the same account signs in again in the same
tab after the eviction, the saved town still on screen is its save's again, and every edit on screen reaches that save
at its commit or the person is told it did not; nothing written to that save by another device while this page was
evicted is overwritten without a word. Another account gets nothing of the first's and writes nothing to it.

### The measure (tool `tools/b3LibraryE2E.measure.mjs`, new: the real SettlementsPanel and SettlementDetail routed by
the real `useRoute`, the real store, the auth stand-in; the stand-in save store is this build's local store; each row
its own process). Steps: sign in, open the save in the Library, stage a rename BEFORE, evict, stage an edit BETWEEN,
sign in, stage an edit AFTER, commit.
| Row | after the sign-in | save id | before / between | the AFTER edit | writes |
|---|---|---|---|---|---|
| control (no eviction) | detail open, route on the save, live town bound | held | the save's | applied, the save's | updates of the save's own row only |
| SAME, Library across (tip) | detail CLOSED, route back on the list (closed at the SIGNED_OUT by the panel's own owner boundary) | given back, then EMPTIED by the list hook's sign-in clear | the save's, unselectable | applied to the live town, WRITTEN NOWHERE, NOT SAID | none |
| OTHER account, across | detail closed, nothing of the first in the Library | null | the before under the first save's key, unselectable; the between a draft's | applied to the live town only | none names the first save |
| SAME, Library mounted AFTER | the route reopens the save: `hydrateFromSave` of the stored row | held | the save's | the save's | own row only |
THE CHAIR'S ADDED ROW (stored row changed by another device between the eviction and the sign-in: the person this page
renamed, and in a second run a person this page never touched; each its own process):
| Design | stored row after the commit | said |
|---|---|---|
| reopen WITHOUT re-reading the stored row (the live town kept; this seat's first build) | the other device's change OVERWRITTEN, both runs | the before and between edits "2 changes need attention"; the overwrite NOT said |
| the product's own reopen (Library mounted after; hydrate from the stored row) | the other device's change KEPT, both runs; the AFTER edit stored | the same notice for the before and between edits (their review revision is the old one): said |
| the give-back with NO Library mounted (ENGINE-CURE 9's road) | OVERWRITTEN, both runs | not said |
RULED BY THE MEASURE, branch (1): the skip is NOT built (it was built, measured, and removed; plant E-52 plants it back
and reds two arms). The Library's reopen is its own open. What the person then sees of the edits staged before and
between: the detail opens on the stored row (the other device's change in it), the staged edits listed under it; at
their commit, if the save changed while evicted, they fail with the product's own notice "2 changes need attention"
(review again or discard), and if it did not, they commit to the save's own row.
THE NO-LIBRARY ROW, NOT BUILT, named for the chair and the owner: the page's commit writes its whole town over the
stored row with no revision check of its own; the same happens with no eviction at all when another device of the
same account writes the row while this page is open. The base's own, on a road it already has.

### The cure (memory only; nothing stored; nothing on the server; the wall between accounts not moved)
- `src/store/evictedSaveMemory.js`: THE GIVE-BACK'S MARK `{ userId, saveId, townId }`, set by `markGivenBack` at the
  end of the give-back; `takeGivenBackFor` ALWAYS spends it and returns the save id only for that account, that save id
  held, that town; dropped by `forgetEvictedSave`, `rememberEvictedSave` and `takeEvictedSaveFor` (every road that
  drops the memory, and the next sign-out or sign-in).
- `src/store/authSlice.js`: `giveBackEvictedSave` marks after putting the id back.
- `src/store/savedSettlementsHydration.js` `clearSavedSettlementsCache(set, nextOwnerId, { keepActiveSaveId })` and its
  action `clearSavedSettlements(nextOwnerId, options)`: the id is kept only while it is that very id; every call
  without the option is as before, to the character.
- `src/hooks/useOwnerScopedSaves.js`: at each owner boundary the mark is spent; ONLY a boundary after the hook's
  first (an owner change while mounted, never the mount) may keep, and then passes `{ keptSaveId }` to
  `onOwnerBoundary`. Every other boundary calls exactly what it called before.
- `src/components/SettlementsPanel.jsx`: `resetOwnerView` takes the kept id; once THIS boundary's list is loaded, the
  save is reopened through the Library's own open (`setDetail({ ...match, saveData: match })`), only while the page
  still holds that save's id; spent once.
- `src/components/SettlementDetail.jsx`: NOT changed (the skip removed before commit).

### Arms (`tests/ui/evictedSaveLibraryAcross.test.jsx`, new, 6) and plants (`tools/plants-ec10.mjs`, E-49 to E-59)
Red first on the tip: arm 1 red on the measured defect (id null, detail closed, the rename never written); arm 2
(added row) red with the cure absent (E-50) and with the rejected skip (E-52). The others green on the tip and shown to
bite by their plants. Every plant restores its file byte for byte (sha checked).
| # | Arm | Plants that red it |
|---|---|---|
| 1 | the same account, Library across: equals the control (id, route, detail open, staged edits the save's, the rename committed to the save's own row, no insert), the one ruled difference that the town is re-read from the stored row | E-50 (never kept), E-51 (kept, not reopened), E-52 (the skip) |
| 2 | the stored row changed by another device while evicted: both its changes kept after the commit, the AFTER edit stored, the two staged edits failed and said ("2 changes need attention"), no insert | E-50, E-51, E-52 |
| 3 | ANOTHER account, Library across: no id, detail closed, nothing of the first on screen, no write's row or arguments name the first save | (held by ENGINE-CURE 9's take: E-40) |
| 4 | a sign-out asked for after the eviction, Library mounted: nothing given back | E-58 |
| 5 | the Library mounted only after the sign-in, on the bare list: the mount empties the id as today | E-49 |
| 6 | the mark: only that account, that save, that town; spent once; dropped by forget, remember and the next take; the clear keeps only that very id | E-53, E-54, E-55, E-56, E-57, E-59 |

### Gates (each through `sh scripts/gate-tail.sh`)
73 named files (ENGINE-CURE 9's 32, this unit's file, and every test that names the hook, the cache clear, the memory
module or the detail view): all green but `moduleScopeCwdRatchet` A4 ("tests/build: 30 ... banked at 29"), untouched
by this lane, the joiner's. `typecheck:ratchet` green (one new error in the hook cured by its JSDoc);
`typecheck:domain:strict` green; eslint on the changed files clean. No stop met.

## `ENGINE-CURE 10 STOP unit 2` (this seat's context line; a right close by the chair's word)
Unit 1 built and pushed (434be8e4a). Units 2 and 3 NOT started: nothing measured, nothing built. A successor builds
from this STATE and the prompt's units 2 and 3 as written.

### For the successor, where to start (read from the code, NOT executed)
- UNIT 2 (case 4, a commit while evicted): the commit action is `commitPendingEditsAction`
  (`src/store/settlementSlice.js` `commitPendingEdits`), into `src/store/settlementPendingEdits.js`; the whole-town
  writer after it is `persistActiveSaveEdit`. "The eviction's memory held for the town on screen" is
  `evictedSaveMemory.holdsEvictedSave()` plus the town id (the module holds `townId`; a reader returning only whether
  it matches the town on screen would be the smallest addition, memory only). ENGINE-CURE 9's rows 4 and 4b
  (`tools/b3Between.measure.mjs`, `CASE=5` and `CASE=6`) are the measure's starting point. Measure the commit's
  outcome codes and the product's sentence for each (`src/copy/en.js`, the pending-edits notice that printed
  "2 changes need attention" above) before deciding whether one is true of "kept staged until you sign in again".
- UNIT 3 (a write queued at the eviction): the durable outbox and its owner scope are `activateOutboxOwner` (called
  twice in the SIGNED_IN branch of `src/store/authSlice.js`) and `tests/store/outboxOwnerScope.test.js`. Measure with
  the write recorder of `tests/ui/evictedSaveLibraryAcross.test.jsx`. Rule 13 holds for any find.

### For the reader seat: the lane's units, whole (ENGINE-CURE 9's table, with this seat's row)
| Unit | Commit | Guarantee | Arms, by file | Plants |
|---|---|---|---|---|
| A | 1050feee45 (ENGINE-CURE 3 parts 1 and 4: 4988fdcd6, 37afa8169) | every failure of a section re-roll through the service is said, and nothing is written | `tests/lib/engineRemoteRegenSectionSaid.test.js`, `tests/lib/engineRemoteRegenSection.test.js` | E-20 to E-29 |
| B1 | 6135766f3a | a refusal marked as a superseded session hands the page to the eviction banner | `tests/lib/engineSessionSuperseded.test.js`, `tests/ui/homeHeroEngineRefusal.test.jsx` | `plants-ec5.mjs` |
| B2 | d412ecb23f | a refusal marked as an inactive account says so on the forge and each re-roll | `tests/lib/engineAccountInactive.test.js` | E-34 to E-36 |
| B3-1 | a038129a85 | the eviction banner says one sentence in every state and reads nothing but the eviction flag | `tests/ui/sessionEvictedBannerOneSentence.test.jsx` | E-37 to E-39 |
| B3-2 cases 1 to 3 | 67ab82713, adcec558e | the same account signing in again in the tab gets the saved town's save back, and every staged edit reaches it or is said | `tests/store/evictedSaveGiveBack.test.js` | E-40 to E-48 (`plants-ec9.mjs`) |
| B3-2 unit 1 | 434be8e4a | the same, with the Library mounted across the sign-in; a row another device changed while evicted is re-read, never overwritten | `tests/ui/evictedSaveLibraryAcross.test.jsx` | E-49 to E-59 (`plants-ec10.mjs`) |
| B3-2 case 4, unit 3 | not built (`STOP unit 2`) | | | |
| C | 640430d22f | a caller with no account is counted once, an IPv6 caller by its network | `tests/build/engineGenerateCallerBucket.test.js`; the `rate:` arms of `supabase/functions/engine-generate/index.test.ts` | `plants-ec4.mjs` |
| D | a13fed4da9 | the function's header names everything the function keeps or prints | none | none |
| merge | 454a365ce1 | the release candidate be48e037e3 merged; every arm and plant re-run | as above | E-20 to E-36 |
TESTS WHOSE TEXT WAS EDITED: ENGINE-CURE 10 edited none (one new file). The lane's earlier edits stand word for word in
ENGINE-CURE 9's close above (ENGINE-CURE 8's two) and in the sections of ENGINE-CURE 3 to 7.

### For the owner: old beside new
Unit 1 adds no sentence and changes none. The owner's table in ENGINE-CURE 9's close stands whole. Case 4's line stays
as already recorded: "An edit made and committed while signed out is written to its save only at the next edit after
signing in again." TWO FACTS FOR THE OWNER, named by this seat: (a) the page's commit writes its whole town with no
revision check, so a row another device of the same account changed while this page was open or evicted is overwritten
unsaid on every road but the Library's own open (measured above); (b) the Library road now re-reads such a row.

### The lane's gates, by name
The 73 named files above (green but `moduleScopeCwdRatchet` A4, the joiner's: "tests/build: 30 ... banked at 29", not
touched by this lane); `npm run typecheck:ratchet`; `npm run typecheck:domain:strict`; eslint (the push hook's three).

`ENGINE-CURE 10 STOP unit 2` (the commit that carries this line; its sha in the report). A reader seat reads the lane
before it joins.

## THE CHAIR'S RULING ON 434be8e4a (2026-12-08 23:33 UTC), recorded at this seat's close
- UNIT 1 ACCEPTED as built: branch (1), the skip removed, the Library reopening the given-back save through its own
  open, plant E-52.
- THE GUARANTEE'S CLAUSE, CORRECTED (it replaces the clause of 23:10): "WHERE THE CURE REOPENS A SAVE AFTER AN
  EVICTION, IT REOPENS FROM THE STORED ROW, SO WHAT ANOTHER DEVICE WROTE MEANWHILE IS KEPT AND THIS PAGE'S STAGED EDITS
  ARE SAID. THE CURE ADDS NO ROAD ON WHICH ANOTHER DEVICE'S WRITE IS OVERWRITTEN UNSAID." UNTIL UNIT 1b IS RULED, THE
  SECOND SENTENCE IS NOT HELD on the road with no Library mounted: there the give-back (ENGINE-CURE 9) keeps the
  page's older town, and the next commit overwrites another device's write unsaid (measured above, both runs).
- UNIT 1b (the give-back with NO Library mounted), NOT STARTED, for a successor, AFTER units 2 and 3 only if context
  carries it. MEASURE FIRST, in STATE: can the given-back save be reopened through the product's own open WITHOUT the
  Library, by an action that already exists (the one the Library calls to open a save: `hydrateFromSave` with the
  listed row, `SettlementDetail.jsx`'s mount effect), with no new fetch and no new path written? And what would that
  open do to anything this page holds that is neither stored nor staged? (1) IF IT CAN and drops nothing unsaid: the
  give-back reopens through it on that road too; red first by the changed-row measure on that road (the other
  device's change kept, the AFTER edit stored, the staged edits said; `tools/b3LibraryE2E.measure.mjs` `CASE=5`
  with `CHANGE=same` and `CHANGE=untouched` is that measure); one plant, numbered on from E-60. (2) IF IT CANNOT
  without a new fetch or path, or it would drop something unsaid: BUILD NOTHING; send the chair the row with what each
  of two choices costs a person: (i) the road as ENGINE-CURE 9 built it; (ii) the give-back withheld on that road,
  with the sentence the page already says. The chair rules then.
- FOR THE OWNER, THE BASE'S OWN (not this lane's; not built; a revision check on a commit is a new capability, the
  owner's to order):
  1. With no eviction at all, when another device of the same account writes a save while this page has it open,
     this page's next commit writes its whole town over that row, and nothing is said.
  2. The commit carries no revision check: the staged edits' review check catches only edits staged before the row
     changed; an edit staged after, and the whole-town write it triggers, pass.
  3. Measured row (the same mechanism, reached through the eviction with no Library mounted): the other device's
     rename of a person this page renamed, and of one it never touched, are both gone from the stored row after the
     commit; the page said only that its two older staged edits need attention.

## ENGINE-CURE 11: seat started
`git rev-parse HEAD` at the start: b5226c84910e8c030e3d13fa875dbefb36129699 (the local checkout was at 37afa8169, an
ancestor; fast-forwarded, nothing local lost). Times UTC, 2026-12-08 23:47 onward. Units in the chair's order: 1b, 3,
then 2 only if context carries it.

## ENGINE-CURE 11: UNIT 1b, THE GIVE-BACK WITH NO LIBRARY MOUNTED. MEASURED; BRANCH (2): NOTHING BUILT
Read from the code at b5226c849 (CONFIRMED by reading; the changed-row cost below is ENGINE-CURE 10's executed row).
(a) WHERE A SAVED TOWN IS ON SCREEN WITH THE LIBRARY NOT MOUNTED (`src/AppViews.jsx`): the generate page
(`GenerateWizard.jsx` renders the live `settlement` through `OutputContainer`, with `SaveToLibraryButton` under it) and
the DM screen (`screen/DmScreen.jsx` reads `s.settlement`). The Library (`SettlementsPanel`, which mounts
`useOwnerScopedSaves`) is mounted only on the `settlements` view.
(b) CAN THE GIVEN-BACK SAVE BE REOPENED THERE THROUGH THE PRODUCT'S OWN OPEN? NO, not without a read I would write.
`hydrateFromSave(save)` (`settlementSlice.js`) does not read the stored row: it takes a row its caller already holds.
The save service has no read by id (`saves` in `src/lib/saves.js`: `list`, `listMeta`, `save`, `upsert`, `update`,
`delete`, `count`, ...). Every read of the stored rows is a `savesService.list()` called by a mounted surface: the
Library's hook (`useOwnerScopedSaves`), `useEnsureSavedSettlementsLoaded` (mounted only by `WorldMap.jsx` and
`useGalleryPageState.js`), `CommandPalette.jsx`, the account privacy section. On the generate page and the DM screen
none is mounted, and the sign-in's owner boundary (`alignSavedSettlementsOwner`) has just emptied the cached list. So
the reopen needs either a `savesService.list()` call written into the give-back (a fetch at a new call site) or the
loader hook mounted on those two pages, or a navigation to the Library written into the give-back (new paths). Each is
the line the chair drew.
(c) WHAT THAT OPEN WOULD DO to what the page holds that is neither stored nor staged (`hydrateFromSave`): the town on
screen is replaced by the stored row's; the AI block (narrative, daily life, mode) by the row's; phase, event log,
locks and the lifecycle times by the row's `campaignState`; the identity residue (draft timeline, successor, pipeline
residue) cleared by `resetSettlementIdentity` (staged edits kept). So an edit COMMITTED while signed out (case 4: on
screen, written nowhere, not staged) and anything made on the page and not yet written would be dropped, and nothing
says so. The same is true TODAY on the Library road unit 1 built (it reopens through the same open): named for unit 2,
whose ruled form (a commit while the memory is held applies nothing; the edits stay staged) would close it there too.
THE TWO CHOICES, in a person's terms (the chair's to rule; sent by message 2026-12-08):
(i) THE ROAD AS ENGINE-CURE 9 BUILT IT (today): signed in again on the generate page or the DM screen, the person's
town is its save's again and every edit staged before, between and after commits to the save's own row; no second
row. BUT if they changed that save on the other device meanwhile, this page's next commit writes its older town over
that change, and nothing says so (measured, both runs: ENGINE-CURE 10's added row).
(ii) THE GIVE-BACK WITHHELD ON THAT ROAD: the banner's sentence was the last thing said ("Signed out because your
account signed in on another device. Anything on this page that is not saved yet is kept only while this page stays
open. To keep it, sign in again here ..."); the sign-in takes the banner down and says nothing more. The town on screen
is then a draft (ENGINE-CURE 8's executed measure): the edits staged before the eviction commit as `empty`, stay in
memory under the save's key, unselectable, NOT SAID; an edit made after is staged as the draft's and applied on screen,
written to no save. The only save on the generate page is "Save to Library", which inserts: A SECOND ROW for the same
town (read from the code, not executed). The other device's write is kept. If
the person instead opens the save from the Library, they get the stored row and their before edits (said at commit if
stale); what they did on the draft stays with the draft, unsaid.
THE CROSSING (my recommendation, vetoable): (i). The crux: (i) loses the other device's change (the chair names that
write the likely case on this road), which the person can still see and redo there; (ii) loses this page's edits with
no word and leaves a road to a duplicate row. If the other device's write is weighed the work more worth keeping, (ii)
is the choice. Neither meets the corrected clause whole; its second sentence is held only by a reopen that reads the
stored row, and that read is a new call site, the owner's.

## ENGINE-CURE 11: UNIT 3, A WRITE QUEUED AT THE EVICTION. MEASURED: IT CANNOT LEAVE UNDER ANOTHER ACCOUNT. An arm holds it
### The measure (CONFIRMED by execution, tool `tools/b3Outbox.measure.mjs`, new; each case its own process)
The real store and its auth listener; the save service marked configured, so the commit's whole-town write rides the
durable outbox (`persistSaveUpdate`; in the unconfigured build it bypasses the outbox and writes directly), its
writers replaced by a recorder. A rename committed on a saved town; its write (fail) failed its first attempt and
queued on the backoff ladder with a retry timer, or (inflight) still in flight. Then the eviction's sign-out and the
app's own `initOutbox(null)`. After each sign-in: `initOutbox(<account>)` (App.jsx), every captured retry timer fired,
the chip's Retry (`retryOutboxPersist`) pressed, the in-flight request answered.
| Case | fail | inflight |
|---|---|---|
| ANOTHER account signs in | ZERO calls; its queue empty | ZERO calls; its queue empty |
| the SAME account signs in again | both queued writes sent to the save's own row, once each, under that account; queue empty | the request in flight at the eviction sent AGAIN (same payload, same row, in order), then the queued write once; queue empty |
| another account, then the first again | nothing under the other; the first's writes sent once each under it on its return | the same |
WHY IT CANNOT: the sign-out's `activateOutboxOwner(null)` detaches the account's ops to its own memory and its own
mirror; the next account's activation loads only its own; a stale retry timer's op is not in that account's queue and
`attemptOps` refuses it (`ownerCanRun`: the op's owner must be the active one), and a result that settles under an old
owner epoch is discarded. THE SAME ACCOUNT AGAIN: the queued write is sent to the save's row, once (a request in flight
at the eviction is sent once more, harmlessly, before it); nothing is dropped, so there is nothing to say. This holds
even when the give-back's memory was spent by another account's sign-in in between (the save id is then not given
back, but the committed write still lands on its row, under its own account).
### Arms (`tests/store/evictedSaveOutboxOwner.test.js`, new, 5) and plant (`tools/plants-ec11.mjs`)
| # | Arm | Plant that reds it |
|---|---|---|
| 1, 2 | another account signing in (fail; inflight): no call at all, none naming the first save or carrying its content, nothing of it queued | E-60 |
| 3, 4 | the same account again (fail; inflight): the queued content reaches the save's own row once, under that account; every call an update of that row under that account; queue empty | (green on E-60: the account's own queue) |
| 5 | another account in between, then the first: nothing under the other; the first's write sent once under it | E-60 |
E-60: the next account to sign in adopts the queue a previous account left detached: reds arms 1, 2, 5; restored
byte for byte (sha). E-61 (the attempt's owner check removed) was tried and reds nothing: the stale op is not in the
signed-in account's queue, and `attemptOps` then treats it as covered and sends nothing (a second wall). Not kept.

## `ENGINE-CURE 11 STOP unit 2` (this seat's context line; a right close by the chair's word)
Unit 2 NOT built; its measure only begun (read from the code, NOT executed). For the successor, where it stands:
- THE COMMIT'S OUTCOMES (`commitPendingEditsAction`, `src/store/settlementPendingEditActions.js`; scope in
  `settlementPendingEdits.js`): `applied`, `partial`, `failed`, `empty`, `owner-changed`. Two surfaces call it:
  `src/components/dossier/PendingChangesBar.jsx` `onCommit` and `src/components/tableLedger/TableLedgerPanel.jsx`
  (its handling of the outcomes NOT read). The bar's sentences are written in the bar, NOT in `src/copy/en.js`: `partial` says "N applied; M still need attention."; `failed` says "Nothing was applied. The
  changes remain here for review."; every other outcome says nothing.
- THE CANDIDATE (to be measured, not decided): while the eviction's memory is held for the town on screen
  (`holdsEvictedSave()` plus the remembered `townId` equal to the town's id: a reader returning only that boolean is
  the smallest addition to `evictedSaveMemory.js`, memory only), the commit answers `failed` with nothing applied and
  the intents left exactly as staged (status untouched, so the give-back's re-own treats them as cases 1 to 3); the
  bar then prints the existing sentence "Nothing was applied. The changes remain here for review.", which reads TRUE
  of that state (nothing applied; kept here). It does not say "until you sign in again"; the banner above says that.
  Whether returning `failed` while the intents stay `staged` misleads any other reader of the result is the open
  question to measure (the bar's count of items needing attention reads intent status, not the result).
- ALSO NAMED, NOT IN THE RULED FORM: writes outside the commit (`settlementPendingEditWriters.js` 197, 254;
  `settlementSlice.js` 760, 775 call `persistActiveSaveEdit` directly) apply on screen while evicted and write nothing
  (no save id held); and on unit 1's Library road the reopen (`hydrateFromSave` of the stored row) drops an edit
  committed while evicted, unsaid (unit 1b (c) above; read from the code, not executed). The ruled form closes the
  commit's share of both.
- Starting measure: ENGINE-CURE 9's `tools/b3Between.measure.mjs` `CASE=5` and `CASE=6` (rows 4 and 4b); for the
  Library road, `tools/b3LibraryE2E.measure.mjs` with a commit added between the eviction and the sign-in.

### For the reader seat: the lane's units, whole
| Unit | Commit | Guarantee | Arms, by file | Plants |
|---|---|---|---|---|
| A | 1050feee45 (ENGINE-CURE 3 parts 1 and 4: 4988fdcd6, 37afa8169) | every failure of a section re-roll through the service is said, and nothing is written | `tests/lib/engineRemoteRegenSectionSaid.test.js`, `tests/lib/engineRemoteRegenSection.test.js` | E-20 to E-29 |
| B1 | 6135766f3a | a refusal marked as a superseded session hands the page to the eviction banner | `tests/lib/engineSessionSuperseded.test.js`, `tests/ui/homeHeroEngineRefusal.test.jsx` | `plants-ec5.mjs` |
| B2 | d412ecb23f | a refusal marked as an inactive account says so on the forge and each re-roll | `tests/lib/engineAccountInactive.test.js` | E-34 to E-36 |
| B3-1 | a038129a85 | the eviction banner says one sentence in every state and reads nothing but the eviction flag | `tests/ui/sessionEvictedBannerOneSentence.test.jsx` | E-37 to E-39 |
| B3-2 cases 1 to 3 | 67ab82713, adcec558e | the same account signing in again in the tab gets the saved town's save back, and every staged edit reaches it or is said | `tests/store/evictedSaveGiveBack.test.js` | E-40 to E-48 (`plants-ec9.mjs`) |
| B3-2 unit 1 | 434be8e4a | the same, with the Library mounted across the sign-in; the save is reopened from its stored row | `tests/ui/evictedSaveLibraryAcross.test.jsx` | E-49 to E-59 (`plants-ec10.mjs`) |
| B3-2 unit 1b | ce0d008ed (measure only) | not built: off the Library no existing action reads the stored row; two choices with the chair | none | none |
| B3-2 unit 3 | ce0d008ed | a write queued in the outbox at the eviction never leaves under another account; the same account's return sends it to the save's row once | `tests/store/evictedSaveOutboxOwner.test.js` | E-60 (`plants-ec11.mjs`) |
| B3-2 case 4 (unit 2) | not built (`STOP unit 2`) | | | |
| C | 640430d22f | a caller with no account is counted once, an IPv6 caller by its network | `tests/build/engineGenerateCallerBucket.test.js`; the `rate:` arms of `supabase/functions/engine-generate/index.test.ts` | `plants-ec4.mjs` |
| D | a13fed4da9 | the function's header names everything the function keeps or prints | none | none |
| merge | 454a365ce1 | the release candidate be48e037e3 merged; every arm and plant re-run | as above | E-20 to E-36 |
TESTS WHOSE TEXT WAS EDITED: ENGINE-CURE 11 edited none (one new file, `tests/store/evictedSaveOutboxOwner.test.js`).
The lane's earlier edits stand word for word in their seats' sections.

### For the owner: old beside new
ENGINE-CURE 11 adds no sentence and changes none; no person meets a sentence on a road where they met none. The owner's
table in ENGINE-CURE 9's close stands whole. Case 4's line stays as recorded: "An edit made and committed while signed
out is written to its save only at the next edit after signing in again." It is true on the road with no Library
mounted; ON THE LIBRARY ROAD (unit 1), read from the code and not executed, such an edit is not written at all: the
reopen from the stored row drops it, unsaid.
THE FACTS FOR THE OWNER, corrected by this seat: (a) the page's commit writes its whole town with no revision check, so
a row another device of the same account changed while this page was open or evicted is overwritten unsaid on every
road but the Library's own reopen (unchanged; unit 1b's choice (i) keeps it so on the generate page and the DM
screen); (b) the Library road re-reads such a row; (c) NEW: a write still queued in the durable outbox when the
eviction comes stays with its account: another account signing in sends none of it, and the same account's return
sends it to its row once.

### The lane's gates, by name
This seat changed no file under `src/`. Run at its push: `tests/store/evictedSaveOutboxOwner.test.js`,
`tests/store/outboxOwnerScope.test.js`, `tests/store/evictedSaveGiveBack.test.js`,
`tests/ui/evictedSaveLibraryAcross.test.jsx` (30 of 30 green); eslint on the three new files clean; the push hook's
three gates green (ce0d008ed pushed). ENGINE-CURE 10's 73 named files were not re-run by this seat (no source file
changed since they were green); `moduleScopeCwdRatchet` A4 is the joiner's. A reader seat reads the lane before it
joins.

`ENGINE-CURE 11 STOP unit 2` (the commit that carries this line; its sha in the report).

## THE CHAIR'S RULINGS OF 2026-12-08 23:54 UTC (on the 1b measure), recorded at this seat's close
1. UNIT 1b IS RULED (i): on the generate page and the DM screen the road stays as ENGINE-CURE 9 built it; nothing is
built there. The measure it rests on is this seat's section "UNIT 1b" above ((a), (b), (c) and the two choices as sent).
THE GUARANTEE'S CLAUSE, AMENDED (it replaces the clause of 23:33), word for word: "WHERE THE LIBRARY IS MOUNTED, THE
CURE REOPENS THE SAVE FROM THE STORED ROW, SO WHAT ANOTHER DEVICE WROTE MEANWHILE IS KEPT AND THIS PAGE'S STAGED EDITS
ARE SAID. WHERE IT IS NOT (THE GENERATE PAGE, THE DM SCREEN), THE SAVE IS GIVEN BACK WITH THE TOWN ON SCREEN, AS THE
BANNER PROMISES, AND THE PAGE'S NEXT COMMIT WRITES THAT TOWN WHOLE: THE LAST DEVICE TO SAVE WINS, AS ON EVERY ROAD OF
THE PRODUCT."
No new arm. ENGINE-CURE 9's arms in `tests/store/evictedSaveGiveBack.test.js` hold that road (the store with no
Library mounted): "the same account: the save comes back, and the rename staged before the eviction commits to its own
row (no insert)"; "an edit made between the eviction and the sign-in reaches the save at the commit, after the rename
staged before, and the later edit wins its target"; "ANOTHER account signs in: the page holds no save id, and no write
names the first account's save"; "a sign-out the person asked for drops the memory"; the four roads that leave the
town ("a new town set", "the town cleared", "another save opened", "a new generation"); "the same account with a
DIFFERENT town on screen, by no road at all: nothing is given back"; "the same account and town, but the page already
holds a save id: it is not replaced".
OWNER'S TABLE, the row for those two pages, in a person's words: "Signed out because you signed in on another device,
then signed in again here on the generate page or the DM screen: your town and every change you made on this page are
kept and saved to the same save. If you changed that save on the other device in the meantime, those changes are
replaced by this page's town the next time you save here, and nothing tells you." (No new sentence on the page; this
row describes behaviour, for the owner.)
2. UNIT 2 IS NO LONGER OPTIONAL and is next after unit 3, amended: (a) the measure adds EVERY WAY THE TOWN ON SCREEN
CAN CHANGE while the eviction's memory is held, on the Library's detail page and on the two pages of 1b: for each,
stored, staged or neither; does it survive the Library's reopen; is the person told. A way other than a commit that
the reopen drops unsaid is a STOP with the row (the chair rules; the unit is not widened). (b) If no existing outcome
and sentence of the commit is true of "not committed, kept staged until you sign in again", ONE new sentence may be
written, in the interface's own words, after the notices beside it in `src/copy/en.js` (what happened, that the edits
are kept on this page, that signing in again here commits them; no figure, no code, no "error"), to the owner old
beside new under his veto; STATE says which surface prints it and when it leaves. The form otherwise stands (see the
chair's prompt). ADD ONE ARM for the hole, red first at the tip: on the Library road, an edit the person commits while
evicted is in the save's row after the same account signs in again and commits, or is said.
THIS SEAT closes `STOP unit 2` at its context line (the chair's word allows it). THE HOLE IS THE FIRST THING THE
SUCCESSOR BUILDS.

### Unit 2's measure (a), as far as this seat took it (read from the code, NOT executed)
The reopen is `hydrateFromSave(row)` (`settlementSlice.js`). It replaces from the stored row: the town (`settlement`),
the AI block (narrative, daily life, mode), and from `campaignState`: phase, event log, locks, the generated, edited,
canonized and exported times, system state; `resetSettlementIdentity(state, { preservePendingEdits: true })` clears the
identity residue (draft timeline, successor, pipeline residue) and KEEPS the staged edits. So, on the Library road:
| Way the town changes while evicted | stored | staged | survives the reopen | told |
|---|---|---|---|---|
| a commit of staged edits (case 4) | no (no save id held) | no (applied) | NO | no: THE HOLE (unit 2's own) |
| an edit staged and not committed (cases 1 to 3) | no | yes | yes (owner-scoped queue kept) | yes, at its commit |
| the direct writers that call `persistActiveSaveEdit` (`settlementPendingEditWriters.js` 197, 254; `settlementSlice.js` 760, 775: which edits they serve NOT read) | no (no save id) | no | read: NO | read: no |
| a lock, a phase, the event log (each in `campaignState`) | no | to be measured (whether a signed-out page may change them at all) | read: NO (replaced from the row) | read: no |
| a re-roll without the service, the AI narrative | no | to be measured | read: NO | read: no |
NOT YET TAKEN: which of these a signed-out page can actually reach (each by execution, on the Library's detail page
and on the generate page and the DM screen), and whether any is staged by its own road. Each row read NO above that a
signed-out page can reach is, by the chair's word, a STOP with the row for the chair (not built by unit 2). The tools
to start from: `tools/b3LibraryE2E.measure.mjs` (the Library road; add a commit and each other change between the
eviction and the sign-in) and `tools/b3Between.measure.mjs` `CASE=5` and `CASE=6`.

## ENGINE-CURE 12: seat started
`git rev-parse HEAD` at the start: 2eb6d4fe2a7eab56c27a2da4f8b7007646ad4ed7 (the local checkout was at 37afa8169, an
ancestor; fast-forwarded, nothing local lost). Times UTC, 2026-12-09 from 00:25.

## ENGINE-CURE 12: UNIT 2a, THE MEASURE, BY EXECUTION
Tool `tools/b3Hole.measure.mjs` (new): the real Library (SettlementsPanel), the real generate page (GenerateWizard)
and the real DM Screen (DmScreen) routed by the real `useRoute` over the real store; the same stand-ins as
`b3LibraryE2E.measure.mjs`. Steps: sign in, open the save in the Library, evict; signed out, go to the page that holds
the control and use it; come back to the Library; the same account signs in (the Library mounted across the sign-in,
so the save is reopened from its stored row). Each row its own process:
`MEASURE=b3Hole.measure.mjs ROW=<row> OUT=<file> npx vitest run --config .../tools/vitest.tools.config.mjs`.
What the page shows while signed out (executed): on the Library, the detail is CLOSED and the list shows only "New
settlement", "Sign in" and the gallery's visit buttons; the town is NOT on screen there. On the generate page the town
IS on screen (the store still holds it); across every tab (ROW=scan) the only control matching edit, rename, reroll,
narrative, lock, phase, canon or save is "Save this village. Free account →". The authoring gate
(`viewerCanAuthor`: premium, founder or staff) is closed for a signed-out page, so the re-roll buttons, the person
editors and the lifecycle controls are not drawn. The DM Screen draws its Table Ledger ("Record it").
| # | Way the town changes (control) | drawn and acts signed out | the reopen does | told |
|---|---|---|---|---|
| 1 | a staged edit COMMITTED (the bar's "Commit", generate page) | YES, executed: the button drawn and clicked; the edit applied to the live town; nothing written (no save id) | DROPS it: after the reopen neither the live town nor the stored row has it | NO: the bar's note is empty on "applied"; after the reopen nothing (THE HOLE) |
| 1s | how a signed-out person stages one: the town's name, click to edit (`DossierHeaderRow`, `nameEditable = !readOnly && queueEdit`, no tier gate) | READ from the code; my selector did not find the trigger by its text, so the row staged through the store (`queueEdit`) and is marked NOT EXECUTED for the staging control | as row 1 once committed | as row 1 |
| 2 | a staged edit DISCARDED (the bar's "Discard") | YES, executed | nothing to drop (the edit was the page's own, never the save's) | the bar leaves; nothing else |
| 3 | a table event recorded and committed (DM Screen, Table Ledger "Record it", then its commit) | the panel DRAWN (executed); recording and its commit NOT executed by this seat | read: as row 1 (the same commit action) | read: as row 1 |
| 4 | a prose or person edit (`applyUserEditAction`; its controls in the person cards, the Institutions and Crisis tabs, the workbench editor) | NOT DRAWN (the authoring gate; executed scan); the store action, called directly, applies to the live town | dropped (executed through the store) | no |
| 5 | a section re-roll (NPCs, History: "↺ Reroll") | NOT DRAWN (`onRerollNPCs` needs the authoring gate; executed scan); `regenSection` called directly re-rolls the live town | dropped (executed through the store) | no |
| 6 | the town renamed by the store's direct writer (`renameSettlement`) | the direct form needs a save; called with none it answers false and changes nothing (executed) | nothing to drop | none |
| 7 | the narrative, a lock, a phase, canonize, the event log | NOT DRAWN signed out (no such control in the scan; the padlocks were removed from the product, `NPCsTab.jsx` note of 2026-09-17; phase and canonize live in the Library's detail and toolbar, closed while signed out) | n/a | n/a |
| 8 | the direct writers inside a commit (`settlementPendingEditWriters.js` 197, 254; `settlementRenameHelpers.js` 453, 540) | reached ONLY through a commit (row 1 or 3); they call `persistActiveSaveEdit`, which writes nothing with no save id | as row 1 | as row 1 |
| 9 | "↻ Forge again", "New Draft" | drawn; they make a new town (a road that leaves the town; ENGINE-CURE 9's arms "a new generation" and "a new town set" drop the memory) | not a change to this town | n/a |
SO: the only change a signed-out person can make to the saved town on the Library road and lose unsaid is THE COMMIT
(rows 1 and 3, the commit action's two callers). Rows 4 and 5 are reachable only through the store, not through a
drawn control; no row of 2c is reachable and not a commit. The commit is unit 2b's own.

### Unit 2b's measure (i) and (ii), read from the code (NOT yet executed; the successor executes them)
(i) The bar (`PendingChangesBar.jsx` `onCommit`) prints on `failed`: "Nothing was applied. The changes remain here for
review." (ii) The Table Ledger (`TableLedgerPanel.jsx` `commitTableEvents`) prints on `failed`: "Those entries could not
be applied. They remain here for review." Both read true of "applied nothing, kept staged". Neither says that signing
in again saves them (the eviction banner above says that). The bar's heading counts "needs attention" from the INTENT
status, not the result: if the cure answers `failed` with the intents left `staged`, the heading stays "1 unsaved
change", which is true. To execute before the build: both sentences as printed in that state, and (iii) the direct
writers write nothing while evicted (row 8 above, by execution with a commit attempted).

## `ENGINE-CURE 12 STOP unit 2b` (this seat's context line; a right close by the chair's word)
Unit 2a measured and sent; units 2b and 2c NOT started (2c needs nothing: no reachable non-commit row). The successor
builds 2b from this section: (a) execute (i), (ii), (iii); (b) the ruled form in `commitPendingEditsAction`: while
`holdsEvictedSave()` and the memory's `townId` equals the town on screen, answer `failed` with nothing applied and the
intents untouched (a reader returning only that boolean is the smallest addition to `evictedSaveMemory.js`); (c) the
five arms of the chair's prompt, the hole's arm red first on 2eb6d4fe (the tool's ROW=commit is its shape: the live
town has the edit before the sign-in, the stored row and the live town lack it after, nothing said); plants from E-61
on (E-60 is ENGINE-CURE 11's last; the chair's prompt says "on from E-62": the successor asks or takes E-61).
The reader's table and the owner's table stand as ENGINE-CURE 11 closed them; this seat edited no test and no file
under `src/`, and adds no sentence. The lane's gates: no source changed; the push hook's three gates.

## ENGINE-CURE 13: seat started
`git rev-parse HEAD` at the start: cdd10722a8b2c16d71c67745433361d785d8b0fb (the local checkout was at 37afa8169, an
ancestor; fast-forwarded, nothing local lost). Times UTC, 2026-12-09 from 01:07. Plants from E-62 (E-61 is taken:
`plants-ec11.mjs` records it as tried, red nothing).

## ENGINE-CURE 13: UNIT 2a-REST, THE TWO CELLS NOT EXECUTED. MEASURED BY EXECUTION; ONE ROW DIFFERS (sent to the chair before the build)
Tool `tools/b3Hole.measure.mjs`, extended by this seat (the name control found by its aria-label; every click-to-edit
control listed; the Ledger's "Record it" and "Apply them" clicked; ROW=ledger-bar; ROW=failed for unit 2b's measure).
| # | Cell | Executed |
|---|---|---|
| 1s | the staging control signed out (the town's name, click to edit) | NOT DRAWN. On the generate page the dossier header is suppressed (`OutputContainer` `hideHeader` in the embedded generate view), so `DossierHeaderRow`'s name control is not on that page; the signed-out generate page draws NO click-to-edit control at all (no `role="button"` element), and the DM Screen draws none either. The one staging control a signed-out person has is the Table Ledger's "Record it" (DM Screen). |
| 3 | a Table Ledger entry recorded and committed signed out | AS THE TABLE SAYS. "Record it" is enabled (kind "A burden taken on", the first target offered); the entry is staged under the town's draft key; "Apply them" applies it to the live town (the town changes); nothing is written; no note. After the same account signs in and the Library reopens the save, neither the live town nor the stored row holds it; nothing is said. |
| 1 | the bar's "Commit" (generate page) | REACHABLE signed out by one road: an entry recorded on the DM Screen's Ledger shows in the generate page's bar ("1 unsaved change ... recorded a table event"); its Commit applies it, nothing is written, the reopen drops it, nothing is said. |
SO the hole stands as ruled (the commit, through both callers), entered only by a Ledger entry. The ruled form of 2b
covers it unchanged.

## ENGINE-CURE 13: UNIT 2b, THE COMMIT WHILE THE EVICTION'S MEMORY IS HELD. BUILT.
THE MEASURE, BY EXECUTION, BEFORE THE BUILD (`b3Hole.measure.mjs` ROW=failed: the commit answered as the ruled form
answers it, nothing applied and the entry left staged, by a stand-in for the store's action; the eviction banner
rendered beside each page; sent to the chair):
(i) the generate page's bar prints "Nothing was applied. The changes remain here for review." under the heading "1
unsaved change", the banner above. TRUE of the state. (ii) The DM Screen's Table Ledger prints "Those entries could not
be applied. They remain here for review." beside the banner; the entry stays listed. TRUE. (iii) The whole-town
writer's direct callers while evicted (`applyUserEditAction`, `revertUserEditAction`, `persistActiveSaveEdit`): no
write; the stored row unchanged byte for byte (no save id held). Also seen: after the same account signs in and the
Library reopens, the still-staged entry is re-owned to the save's key.
(i) and (ii) hold: NO NEW SENTENCE IS WRITTEN.
THE BUILD (two files under `src/`): `src/store/evictedSaveMemory.js` gains `evictedSaveHeldFor(townId)`, a boolean
only (memory only, nothing stored). `src/store/settlementPendingEditActions.js` `commitPendingEditsAction`: after its
owner check and its empty check (an empty commit stays a no-op as today), while the memory is held for the town on
screen it answers `failed` (reason `signed_out`, nothing applied, every selected intent listed as failed, no receipt)
and changes nothing: the intents stay staged exactly as they were, so the give-back re-owns them to the save and they go
through the existing commit path with its review check. No new write call; no change on the server; nothing stored.
THE GUARANTEE THIS UNIT ADDS: while the eviction's memory is held for the town on screen, a commit applies nothing and
writes nothing; the edits stay staged and the caller says so in its existing sentence; after the same account signs in
again they commit to the save's own row, once; another account's sign-in gets none of them into the first account's
save and writes nothing, not one call; a town the memory does not name commits as today.
ARMS, `tests/ui/evictedSaveCommitHeld.test.jsx` (new; the real Library, generate page and DM Screen routed over the
real store; red first on cdd10722, the first four red, the last two green there and held by plants):
1. "THE HOLE: an edit committed while signed out is, after the same account signs in again and the Library reopens the
save, in the save or said" (red on the tip: in neither).
2. "the bar's Commit while signed out applies nothing and writes nothing: the edit stays staged, the town on screen is
unchanged by it, and the bar says so".
3. "the Table Ledger's entry recorded and applied while signed out: applied to nothing, written nowhere, kept listed,
and the Ledger says so" (staged by the Ledger's own controls).
4. "after the give-back on the Library road the same edit commits to the save's own row, once" (one row, no insert,
the first account's; a second commit applies and writes nothing).
5. "ANOTHER account signs in instead: none of the edit reaches the first account's save, and nothing is written, not
one call". One clause of the chair's wording of this arm is with the chair by message.
6. "a town the memory does not name commits as today: an unsaved town with no memory, and an unsaved town while the
memory names another".
Each arm renames to its own name: the commit's journal is in memory for the page's life and keyed by the command's
content, so one name in two arms would be answered from the journal in the second (found while writing the arms).
PLANTS, `tools/plants-ec13.mjs` (each restored to the byte, checked by hash):
| Plant | Fault | Arms red |
|---|---|---|
| E-62 | the guard removed | 1, 2, 3, 4 |
| E-63 | the guard reads any held memory, whatever town is on screen | 6 |
| E-64 | the guard applies nothing but drops the staged edits | 1, 2, 3, 4 |
| E-65 | the guard answers `applied` (the callers say nothing) | 2, 3 |
| E-66 | the give-back ignores the account | 5 |

## ENGINE-CURE 13: CLOSE
### For the reader seat: the lane's units, whole
| Unit | Commit | Guarantee | Arms, by file | Plants |
|---|---|---|---|---|
| A | 1050feee45 (ENGINE-CURE 3 parts 1 and 4: 4988fdcd6, 37afa8169) | every failure of a section re-roll through the service is said, and nothing is written | `tests/lib/engineRemoteRegenSectionSaid.test.js`, `tests/lib/engineRemoteRegenSection.test.js` | E-20 to E-29 |
| B1 | 6135766f3a | a refusal marked as a superseded session hands the page to the eviction banner | `tests/lib/engineSessionSuperseded.test.js`, `tests/ui/homeHeroEngineRefusal.test.jsx` | `plants-ec5.mjs` |
| B2 | d412ecb23f | a refusal marked as an inactive account says so on the forge and each re-roll | `tests/lib/engineAccountInactive.test.js` | E-34 to E-36 |
| B3-1 | a038129a85 | the eviction banner says one sentence in every state and reads nothing but the eviction flag | `tests/ui/sessionEvictedBannerOneSentence.test.jsx` | E-37 to E-39 |
| B3-2 cases 1 to 3 | 67ab82713, adcec558e | the same account signing in again in the tab gets the saved town's save back, and every staged edit reaches it or is said | `tests/store/evictedSaveGiveBack.test.js` | E-40 to E-48 (`plants-ec9.mjs`) |
| B3-2 unit 1 | 434be8e4a | the same, with the Library mounted across the sign-in; the save is reopened from its stored row | `tests/ui/evictedSaveLibraryAcross.test.jsx` | E-49 to E-59 (`plants-ec10.mjs`) |
| B3-2 unit 1b | ce0d008ed (measure only) | ruled (i) at 23:54 UTC 2026-12-08: off the Library the road stays as cases 1 to 3 built it | ENGINE-CURE 9's arms | none |
| B3-2 unit 3 | ce0d008ed | a write queued in the outbox at the eviction never leaves under another account; the same account's return sends it to the save's row once | `tests/store/evictedSaveOutboxOwner.test.js` | E-60 (`plants-ec11.mjs`; E-61 tried, red nothing) |
| B3-2 unit 2a | cdd10722a (ENGINE-CURE 12), d04624612 (this seat) | measure only: the commit is the one change a signed-out person can reach that the reopen dropped unsaid; it is entered only by a Table Ledger entry | none (`tools/b3Hole.measure.mjs`) | none |
| B3-2 unit 2b (case 4) | the commit carrying this line | a commit while the eviction's memory is held for the town on screen applies and writes nothing; the edits stay staged and are said; the same account's return commits them to the save's row once | `tests/ui/evictedSaveCommitHeld.test.jsx` | E-62 to E-66 (`plants-ec13.mjs`) |
| B3-2 unit 2c | none | closed by the table (no reachable non-commit row) | none | none |
| C | 640430d22f | a caller with no account is counted once, an IPv6 caller by its network | `tests/build/engineGenerateCallerBucket.test.js`; the `rate:` arms of `supabase/functions/engine-generate/index.test.ts` | `plants-ec4.mjs` |
| D | a13fed4da9 | the function's header names everything the function keeps or prints | none | none |
| merge | 454a365ce1 | the release candidate be48e037e3 merged; every arm and plant re-run | as above | E-20 to E-36 |
TESTS WHOSE TEXT WAS EDITED: ENGINE-CURE 13 edited none (one new file, `tests/ui/evictedSaveCommitHeld.test.jsx`). The
lane's earlier edits stand word for word in their seats' sections.

### For the owner: old beside new
| What | Old | New |
|---|---|---|
| An edit committed while signed out (after another device signed in), then the same account signs in again here | "An edit made and committed while signed out is written to its save only at the next edit after signing in again." On the Library road it was not written at all: the reopen dropped it, and nothing said so. | The edit is not applied while signed out; it stays on the page as an unsaved change; after signing in again here with the same account it is saved to the same save at the next commit, on every road (the Library reopens the save from its stored row and the edit is still listed there). |
| A sentence a person now meets where they met none: the generate page, the bar's "Commit" pressed while signed out | nothing was said (the edit was applied on screen and later lost) | "Nothing was applied. The changes remain here for review." (the bar's existing sentence), under "1 unsaved change", with the sign-out banner above |
| The same: the DM Screen, the Table Ledger's "Apply them" pressed while signed out | nothing was said | "Those entries could not be applied. They remain here for review." (the Ledger's existing sentence), beside the sign-out banner |
THE FACTS FOR THE OWNER (standing, from ENGINE-CURE 9 to 12): (a) the last device to save wins: the page's commit
writes its whole town with no revision check, so a change another device of the same account made to that save while
this page was open or signed out is replaced, unsaid, the next time this page saves, on every road but the Library's own
reopen (which re-reads the stored row); (b) the two pages where the give-back keeps the town on screen are the generate
page and the DM Screen ("Signed out because you signed in on another device, then signed in again here on the generate
page or the DM screen: your town and every change you made on this page are kept and saved to the same save. If you
changed that save on the other device in the meantime, those changes are replaced by this page's town the next time you
save here, and nothing tells you."). No new sentence is written by this seat.

### The lane's gates, by name
Run at this push: the 30 test files that touch the commit action, the eviction's memory or the pending-edit facade,
`tests/architecture/surveyorCommandBoundary.test.js`, `tests/build/pendingEditProseLazy.test.js`, `tests/components/dossierMobileGate.test.jsx`, `tests/components/pendingChangesBarRefusal.test.jsx`, `tests/components/pendingChangesBarScope.test.jsx`, `tests/components/pendingEditSingleRevert.test.jsx`, `tests/components/settlementWorkbenchMount.test.jsx`, `tests/components/tableLedgerClerkUnloaded.test.jsx`, `tests/components/tableLedgerClerkWithheld.test.jsx`, `tests/components/tableLedgerPanel.test.jsx`, `tests/components/versionsTabPitchHonesty.test.js`, `tests/domain/pendingEdits.test.js`, `tests/store/advertisedUndoArming.walker.test.js`, `tests/store/aiCopyRenamesInOrder.test.js`, `tests/store/commitPendingEditsTotality.walker.test.js`, `tests/store/editActionPersist.test.js`, `tests/store/editProseQueueSpine.test.js`, `tests/store/evictedSaveGiveBack.test.js`, `tests/store/evictedSaveOutboxOwner.test.js`, `tests/store/factionRenameConvergence.test.js`, `tests/store/npcOpsCovenant.test.js`, `tests/store/pendingEditTransaction.test.js`, `tests/store/pendingEditsQueueReset.test.js`, `tests/store/personRenameGuardWide.test.js`, `tests/store/powerRenameQueueSentence.test.jsx`, `tests/store/tableEventCommit.test.js`, `tests/store/townRenameCascade.test.js`, `tests/store/versionHistory.test.js`, `tests/ui/evictedSaveCommitHeld.test.jsx`, `tests/ui/evictedSaveLibraryAcross.test.jsx`, and `tests/store/outboxOwnerScope.test.js` (31 files: 30 passed, 1 skipped; 288 tests passed, 4 skipped);
eslint on the two changed source files, the new arm file and the two tools (clean); `npm run typecheck:ratchet` (167,
ceiling 167); `tools/plants-ec13.mjs` (E-62 to E-66, each red, each restored); the push hook's three gates.
`moduleScopeCwdRatchet` A4 is the joiner's, named for the joiner. A reader seat reads the lane before it joins.

`ENGINE-CURE 13 BUILT` (the commit that carries this line; its sha in the report).

## ENGINE-CURE 13: THE CHAIR'S MESSAGE OF 01:35 UTC (2026-12-09), carried out after 6eacc52fd
The chair accepted unit 2a-rest's table and unit 2b's measure (no new sentence; the guard after the owner and empty
checks; a boolean reader; plants from E-62) and ruled three points.
1. THE ARMS STAGE THROUGH THE LEDGER'S OWN KIND (table-event), the one staging control a signed-out person has (row
1s). DONE: in `tests/ui/evictedSaveCommitHeld.test.jsx` every signed-out arm now records its entry with the Ledger's
own controls ("Record it"), and BOTH callers get a hole arm. The arm "a town the memory does not name commits as
today" keeps the store's `queueEdit`: it is the control for a town with no memory, not a stand-in for a caller; no
caller of the commit is reachable signed out other than through a Ledger entry.
THE ARM TITLES, before (6eacc52fd) and after, word for word:
- before "THE HOLE: an edit committed while signed out is, after the same account signs in again and the Library reopens the save, in the save or said"; after, two arms: "THE HOLE, the Table Ledger's \"Apply them\": an entry committed while signed out is, after the same account signs in again and the Library reopens the save, in the save or said" and "THE HOLE, the generate page's bar \"Commit\": an entry committed while signed out is, after the same account signs in again and the Library reopens the save, in the save or said".
- before "the bar's Commit while signed out applies nothing and writes nothing: the edit stays staged, the town on screen is unchanged by it, and the bar says so"; after "the bar's Commit while signed out applies nothing and writes nothing: the Ledger's entry stays staged, the town on screen is unchanged by it, and the bar says so".
- before "the Table Ledger's entry recorded and applied while signed out: applied to nothing, written nowhere, kept listed, and the Ledger says so"; after "the Table Ledger's \"Apply them\" while signed out applies nothing and writes nothing: the entry stays listed, the town on screen is unchanged by it, and the Ledger says so".
- before "after the give-back on the Library road the same edit commits to the save's own row, once"; after "after the give-back on the Library road the same entry commits to the save's own row, once".
- before "ANOTHER account signs in instead: none of the edit reaches the first account's save, and nothing is written, not one call"; after "ANOTHER account signs in instead: none of the entry reaches the first account's save, and nothing is written, not one call".
- unchanged: "a town the memory does not name commits as today: an unsaved town with no memory, and an unsaved town while the memory names another".
RED FIRST ON cdd10722 (the two source files put back to that tip for one run, then restored and checked byte for
byte): the two hole arms, the bar's, the Ledger's and the give-back's red; the other account's and the unsaved town's
green there (held by E-66 and E-63). PLANTS RE-RUN on the new arms: E-62 reds the five cure arms; E-63 the unsaved
town's; E-64 the five cure arms; E-65 the bar's and the Ledger's; E-66 the other account's; each restored.
2. ROW 1s's CORRECTION is in this seat's unit 2a-rest section above, as measured.
3. THE CHAIR'S MEASURE 3 (a different account signs in on that page: what becomes of the staged entry): EXECUTED. Its
result is with the chair by message only, as ruled; nothing of it is in a pushed file and nothing is built for it.
THE READER'S TABLE, the row for unit 2b, now reads: arms `tests/ui/evictedSaveCommitHeld.test.jsx` (seven); plants
E-62 to E-66. The owner's table above stands.
THE LANE'S GATES at this push: the same 31 files (30 passed, 1 skipped; 289 tests passed, 4 skipped); eslint on the
arm file clean; `tools/plants-ec13.mjs`; the push hook's three gates.

`ENGINE-CURE 13 BUILT` (unit 2b, the commit that carries this line; measure 3 with the chair by message).

## ENGINE-CURE 13: THE CHAIR'S RULING ON THE OTHER ACCOUNT (message queued 01:38 UTC, 2026-12-09)
NO DROP IS BUILT: a drop would lose a staged edit without a word, the class this lane closes. THE CLAUSE AS IT NOW
STANDS, word for word: "WITH ANOTHER ACCOUNT SIGNING IN, THE STAGED EDITS STAY STAGED ON THE DRAFT TOWN AND SHOWN;
NOTHING IS APPLIED TO OR WRITTEN INTO THE FIRST ACCOUNT'S SAVE, AND NO CALL NAMES IT."
The earlier wording ("with another account signing in instead they are dropped with the memory") was the chair's, and
is corrected by measure.
This seat's remark, as said: the cure exposes nothing the tip did not; before this unit the same edit was APPLIED into
that same town. The town itself staying on the page for the other account is ENGINE-CURE 9's ruled road, not reopened.
THE ARM, retitled to the clause and made to pin it (the entry staged on the draft town after the other account's
sign-in, and shown by the Ledger, before the rest), word for word:
- before "ANOTHER account signs in instead: none of the entry reaches the first account's save, and nothing is written, not one call"
- after "WITH ANOTHER ACCOUNT SIGNING IN, THE STAGED EDITS STAY STAGED ON THE DRAFT TOWN AND SHOWN; NOTHING IS APPLIED TO OR WRITTEN INTO THE FIRST ACCOUNT'S SAVE, AND NO CALL NAMES IT"
NEW PLANT E-67 (a sign-in that gives nothing back drops the staged edits without a word, in `src/store/authSlice.js`)
reds it.

## ENGINE-CURE 13: THE CLOSE, WHOLE
### For the reader seat: the lane's units, whole
| Unit | Commit | Guarantee | Arms, by file | Plants |
|---|---|---|---|---|
| A | 1050feee45 (ENGINE-CURE 3 parts 1 and 4: 4988fdcd6, 37afa8169) | every failure of a section re-roll through the service is said, and nothing is written | `tests/lib/engineRemoteRegenSectionSaid.test.js`, `tests/lib/engineRemoteRegenSection.test.js` | E-20 to E-29 |
| B1 | 6135766f3a | a refusal marked as a superseded session hands the page to the eviction banner | `tests/lib/engineSessionSuperseded.test.js`, `tests/ui/homeHeroEngineRefusal.test.jsx` | `plants-ec5.mjs` |
| B2 | d412ecb23f | a refusal marked as an inactive account says so on the forge and each re-roll | `tests/lib/engineAccountInactive.test.js` | E-34 to E-36 |
| B3-1 | a038129a85 | the eviction banner says one sentence in every state and reads nothing but the eviction flag | `tests/ui/sessionEvictedBannerOneSentence.test.jsx` | E-37 to E-39 |
| B3-2 cases 1 to 3 | 67ab82713, adcec558e | the same account signing in again in the tab gets the saved town's save back, and every staged edit reaches it or is said | `tests/store/evictedSaveGiveBack.test.js` | E-40 to E-48 (`plants-ec9.mjs`) |
| B3-2 unit 1 | 434be8e4a | the same, with the Library mounted across the sign-in; the save is reopened from its stored row | `tests/ui/evictedSaveLibraryAcross.test.jsx` | E-49 to E-59 (`plants-ec10.mjs`) |
| B3-2 unit 1b | ce0d008ed (measure only) | ruled (i): off the Library the road stays as cases 1 to 3 built it | ENGINE-CURE 9's arms | none |
| B3-2 unit 3 | ce0d008ed | a write queued in the outbox at the eviction never leaves under another account; the same account's return sends it to the save's row once | `tests/store/evictedSaveOutboxOwner.test.js` | E-60 (`plants-ec11.mjs`; E-61 tried, red nothing) |
| B3-2 unit 2a | cdd10722a, d04624612 (measure only) | the commit is the one change a signed-out person can reach that the reopen dropped unsaid; it is entered only by a Table Ledger entry | none (`tools/b3Hole.measure.mjs`) | none |
| B3-2 unit 2b (case 4) | 6eacc52fd, ad9d08fd3, ad7ae5ccc | while the eviction's memory is held for the town on screen a commit applies and writes nothing, the edits stay staged and are said; the same account's return commits them to the save's row once; with another account signing in, the staged edits stay staged on the draft town and shown, nothing is applied to or written into the first account's save, and no call names it; a town the memory does not name commits as today | `tests/ui/evictedSaveCommitHeld.test.jsx` (seven arms) | E-62 to E-67 (`plants-ec13.mjs`) |
| B3-2 unit 2c | none | closed by the table (no reachable non-commit row) | none | none |
| C | 640430d22f | a caller with no account is counted once, an IPv6 caller by its network | `tests/build/engineGenerateCallerBucket.test.js`; the `rate:` arms of `supabase/functions/engine-generate/index.test.ts` | `plants-ec4.mjs` |
| D | a13fed4da9 | the function's header names everything the function keeps or prints | none | none |
| merge | 454a365ce1 | the release candidate be48e037e3 merged; every arm and plant re-run | as above | E-20 to E-36 |

### This seat's plants, each with its red (run at ad7ae5ccc; each restored to the byte, checked by hash)
| Plant | Fault | Arms red |
|---|---|---|
| E-62 | the guard removed | both hole arms; the bar's; the Ledger's; the give-back's; the other account's |
| E-63 | the guard reads any held memory, whatever town is on screen | the unsaved town's |
| E-64 | the guard applies nothing but drops the staged edits | both hole arms; the bar's; the Ledger's; the give-back's; the other account's |
| E-65 | the guard answers `applied` (the callers say nothing) | the bar's; the Ledger's |
| E-66 | the give-back ignores the account | the other account's |
| E-67 | a sign-in that gives nothing back drops the staged edits without a word | the other account's |

TESTS WHOSE TEXT THIS SEAT EDITED: only its own new file, `tests/ui/evictedSaveCommitHeld.test.jsx`; every title
before and after is in the two sections above, word for word. No other test edited; no golden re-recorded.
THE OWNER'S TABLE stands as written in "ENGINE-CURE 13: CLOSE" above (no new sentence; two existing sentences now met
where none was; the two standing facts). THE LANE'S GATES: as named above, at ad9d08fd3 (31 files, 289 passed, 4
skipped); at ad7ae5ccc the arm file and every plant re-run (seven arms green, E-62 to E-67 each red and restored),
eslint on the arm file and the plants file clean; the push hook's three gates. `moduleScopeCwdRatchet` A4 is the
joiner's. A reader seat reads the lane before it joins.

`ENGINE-CURE 13 BUILT ad7ae5ccc`

CORRECTION, by the chair's word: the chair's points labelled "01:35 UTC" in this seat's section "THE CHAIR'S MESSAGE OF 01:35 UTC" and in the commit message of ad9d08fd3 were sent at 01:22 UTC on 2026-12-09; the label was the chair's, written without reading the clock. The commit message stands as pushed; this line corrects it.

## ENGINE-CURE 14: seat started (2026-12-09 02:35 UTC)
HEAD at seating: a3d74682b64f7d1d4214fb7aff126224730dd6d8. Read: the start file's rules, this file from "ENGINE-CURE
13: UNIT 2b" to the end, and ENGINE CHECK 6's STATE. The reader's probes reached this seat by message and stay
unpushed (an untracked directory, moved out of the tree before every push). THE MANIFEST'S LINE FOR B3-2, AMENDED BY
THE CHAIR'S RULING: `src/store/evictedSaveMemory.js`, `src/store/authSlice.js`, `src/store/settlementPendingEditActions.js`,
`src/store/settlementPendingEdits.js`, `src/store/settlementLifecycleHelpers.js`, `src/store/savedSettlementsHydration.js`,
and, inside the unit's reach because the Library's reopen lives there, `src/components/SettlementsPanel.jsx` and
`src/hooks/useOwnerScopedSaves.js`; no other file outside it.

## ENGINE-CURE 14: UNIT 1, F1 (a commit made before the eviction, its write waiting in the outbox). BUILT.
THE MEASURE, BY EXECUTION on a3d74682b (the reader's road run again in the doubles: the real store, Library and DM
Screen routed over the real router, the configured build's outbox, the retry timers fired by hand): REPRODUCED. At
the same account's return on the Library the town on screen is the stored row from before the waiting write; the
retries then land that write; the next commit writes the screen's town over it, and the save ends holding one of the
page's two commits; nothing is said. The base keeps the town on screen and the save keeps both. REACHED: the doubles'
ordering (CONFIRMED). The real ordering is PLAUSIBLE, as the reader said: the reopen fires when the Library's list
loads, the retries run on backoff, so the waiting write is normally still waiting when the list answers.
THE GUARANTEE (the reader's words, taken by the chair): THE TOWN THE GIVE-BACK REOPENS HOLDS EVERY COMMIT THIS PAGE
MADE BEFORE THE EVICTION, WHETHER ITS WRITE HAS LANDED OR NOT; NO COMMIT OF THIS PAGE IS OVERWRITTEN IN THE SAVE BY ITS
OWN LATER COMMIT. The lane's other clauses stand (the other-device arm of `tests/ui/evictedSaveLibraryAcross.test.jsx`
green; no insert; the other account's arms green).
THE FORM (the second of the chair's two candidates, the smaller): while a write of the given-back save waits in the
outbox at the give-back's owner boundary, the Library is not asked to reopen the save from its stored row; the town on
screen, which holds that commit, is kept (as the base keeps it), and the save's id is kept as before. The waiting
write and the next commit carry the town to the row. The outbox's order and retry are unchanged. The decision is taken
at the boundary, before any retry can land. Two files: `src/store/evictedSaveMemory.js` gains
`writeOfSaveWaiting(saveId)` (a boolean read of the active account's outbox queue; nothing stored);
`src/hooks/useOwnerScopedSaves.js` passes the kept id to the Library's reopen only when no write of it waits.
ON THIS ROAD THE STORED ROW IS NOT RE-READ: what another device wrote to the save meanwhile is replaced by the waiting
write and the next commit (the base does the same; it is fact (a) of the owner's table).
ARM, `tests/ui/evictedSaveOutboxReopen.test.jsx` (new), red on a3d74682b ("keptAtReturn" false, the save holding one
commit of two), green after: "THE COMMIT MADE BEFORE THE EVICTION, ITS WRITE WAITING: after the return, the retries and
the next commit, the save holds that commit AND the next commit's edit, and nothing of the page is overwritten by its
own later commit". The witness is the stored row's own count of applied entries, beside stored equal to live.
PLANT, `tools/plants-ec14.mjs`: E-68 (a waiting write of the save is not seen) reds it; restored to the byte.
GATES AT THIS PUSH: the arm file; `tests/store/evictedSaveGiveBack.test.js`, `tests/ui/evictedSaveLibraryAcross.test.jsx`,
`tests/store/evictedSaveOutboxOwner.test.js`, `tests/ui/evictedSaveCommitHeld.test.jsx`, `tests/store/outboxOwnerScope.test.js`
(5 files, 37 passed); eslint on the two source files, the arm file and the plants file (clean); the push hook's gates.
PUSHED: ba08efebf.

## ENGINE-CURE 14: UNIT 2, F2, F3 AND F4 (what the commit's review compares against after the return). BUILT.
THE MEASURE, BY EXECUTION (the reader's roads run again on a3d74682b, on the base 454a365ce1 and on cdd10722a8,
before unit 2b), each road: (a) the base; (b) this lane before unit 2b; (c) whether a visible act then saves the
refused entry.
| Road | (a) base | (b) cdd10722a8 | (c) a visible act |
|---|---|---|---|
| F2: the same account returns on the DM Screen or the generate page (the Library not mounted) | no give-back; the entry applies to a town with no save and is written nowhere, unsaid | the save given back; the entry refused as changed ("could not be applied"), nothing written, as on the tip | YES on both pages: the generate page's bar "Review again", then "Commit", writes it to the save once. The Ledger alone: no (after a Library visit it offers no "Apply them") |
| F3: the sign-in and a second eviction in one turn, before the Library's list reloads | neither entry reaches the row | as the tip: the first entry reaches the row once, the second is refused ("1 entries reached the world; 1 remain for review.") | YES, the same act |
| F4: a write waiting at the eviction, an entry recorded while signed out, the return on the Library | the waiting write lands; the entry applies to a town with no save, written nowhere | as the tip: the waiting write lands once, the entry refused | YES, the same act |
No refused entry is beyond every visible act: no STOP. THE CAUSE, one family: the review's revision for a save is read
from the Library's list entry. F2: the sign-in's owner boundary empties the list, so the revision falls back to the
town's own stamp, which the entries do not carry. F3: the second eviction's memory records that fallback. F4: the
memory records the page's own stamp after its commit; the list then answers the stored row from before the waiting
write.
THE GUARANTEE (the chair's ruling): AFTER THE SAME ACCOUNT'S RETURN, EVERY EDIT STAGED BEFORE OR DURING THE SIGNED-OUT
TIME COMMITS TO THE SAVE'S ROW ONCE AT THE NEXT COMMIT, ON EVERY PAGE, IN EVERY ORDER OF SIGN-INS AND EVICTIONS, WITH OR
WITHOUT A WRITE WAITING IN THE OUTBOX, WHATEVER THE LIBRARY'S LIST HOLDS. AN ENTRY IS REFUSED AS CHANGED UNDERNEATH ONLY
WHEN THE SAVE'S STORED ROW TRULY CHANGED UNDER IT, AND THEN THE PERSON IS TOLD AND THE ENTRY REMAINS.
THE BUILD (no new check; nothing stored; no new call; no read added): the give-back holds, in memory only, the save's
revision as the eviction's memory recorded it (`src/store/evictedSaveMemory.js`: `markGivenBack` takes it,
`givenBackReviewBasisFor` reads it for that save with that town on screen; spent at the next eviction's sign-out and at
the next sign-in; dropped by every road that drops the memory). The existing review's revision
(`src/store/settlementPendingEditActions.js` `pendingEditRevisionOf`) reads it for that save in place of the list
entry. `src/store/authSlice.js` passes the memory's revision to the mark. The entries staged before and during the
signed-out time carry that same revision, so they are current exactly when nothing else changed the town on screen.
WHERE A TRUE CHANGE IS REFUSED: where the Library reopens the save from its stored row, the town's content is part of
the review's fingerprint, so an entry over a row another device changed is refused, said, and kept (the arm "the stored
row changed by another device while this page was evicted" in `tests/ui/evictedSaveLibraryAcross.test.jsx`, unedited,
green). Off the Library, and on the Library while a write waits (unit 1), the stored row is not re-read: a change by
another device meanwhile is replaced at the next commit (as ruled for cases 1 to 3; fact (a) and (b) of the owner's
table), and nothing is refused for it.
ARMS, each red on ba08efebf (the tip with unit 1) and green after, none loading the list by hand:
`tests/ui/evictedSaveReviewBasis.test.jsx` (new): "THE SAME ACCOUNT RETURNS ON THE DM SCREEN (the Library not
mounted): the entry recorded while signed out, and the one recorded before, commit to the save's own row once at the
next commit"; "THE SAME ACCOUNT RETURNS ON THE GENERATE PAGE (the Library not mounted): the entry recorded while signed
out, and the one recorded before, commit to the save's own row once at the next commit"; "A SECOND EVICTION IN THE
SAME TURN AS THE RETURN, before the Library's list reloads: the entry recorded after it commits at the next return,
beside the first, once". `tests/ui/evictedSaveOutboxReopen.test.jsx` (this seat's file; one arm ADDED, no title
changed): "AN ENTRY RECORDED WHILE SIGNED OUT, A WRITE WAITING: after the return on the Library it commits to the
save's own row once at the next commit, beside the commit made before".
PLANTS (`tools/plants-ec14.mjs`, each restored to the byte): E-69 (unit 1 over-broad: a write is seen waiting for every
save, so the Library never reopens from the stored row) reds the two reopen arms of `evictedSaveLibraryAcross`
(the re-read, and the other device's change); E-70 (the give-back holds no review basis) reds the four unit 2 arms.
E-68 re-run: reds both arms of the outbox file.
THE READER'S ROADS RE-RUN ON THIS TREE (unpushed probes): F1 to F4 all reach the save's row once, nothing said, the
second commit empty; "A, then B, then A" and the four E4 rows as on the tip.
GATES AT THIS PUSH: the 31 files of ENGINE-CURE 13's list and the two arm files of this seat (33 files: 32 passed, 1
skipped; 294 tests passed, 4 skipped); eslint on the three source files, the two arm files and the plants file
(clean); `npm run typecheck:ratchet` (167, ceiling 167); E-68 to E-70; the push hook's gates.
PUSHED: b9b951df7.

## ENGINE-CURE 14: UNIT 3, THE TWO UNEXECUTED ROWS. (iv) BUILT; (ii) MEASURED, A FACT.
(iv) A TOKEN REFRESH AFTER THE EVICTION. MEASURED BY EXECUTION (the reader's probe, on a3d74682b and on this tree before
the build): REACHED in the doubles. After the eviction a token refresh for the same account sets the person signed in
and clears the banner, but the eviction's memory stays held; the Ledger's "Apply them" is then held ("Those entries
could not be applied. They remain here for review."), nothing written, while the page shows the person signed in. On
cdd10722a8 (before unit 2b) the same road applied the entry to a town with no save and never wrote it. THE REAL CLIENT,
read from the source (PLAUSIBLE, not executed in a browser): the app's auth wrapper hands an event that carries a
session to the store only after a profile read, while a sign-out is handed on at once; the auth library delivers a
token refresh made in another tab of the same browser to this tab. A refresh from another tab that lands while the
eviction's sign-out runs can so reach the store after the sign-out. Within one tab the library orders refresh and
sign-out and waits for the app's handler, so not there.
THE GUARANTEE (the chair's): A COMMIT IS HELD FOR THE EVICTION ONLY WHILE THE PAGE SHOWS THE PERSON AS SIGNED OUT.
THE BUILD (`src/store/authSlice.js`; `src/store/evictedSaveMemory.js` only re-words a comment): a token refresh that
arrives while the eviction's memory is held spends it exactly as a sign-in does: the same account with the same town
is given the save back (its staged entries then commit to the save's row); another account gets nothing and no call
names the save. A routine refresh, with no memory held, changes nothing. No second wall in the commit's guard: the
listener has no other branch that sets the account, and the auth library waits for the app's sign-in handler before
the sign-in form's own step, so the memory is never held while the page shows the person signed in.
ARMS, `tests/ui/evictedSaveReviewBasis.test.jsx` (this seat's file; three arms ADDED, no title changed):
"A COMMIT IS HELD FOR THE EVICTION ONLY WHILE THE PAGE SHOWS THE PERSON AS SIGNED OUT: a token refresh for the same
account after the eviction shows the person signed in, and the entry recorded while signed out commits to the save's
own row once at the next commit" (red on b9b951df7: no save given back); "a token refresh for ANOTHER account after
the eviction: nothing of the first account's save is given back, and no write names it" (green there; held by E-73);
"a ROUTINE token refresh after the return (no eviction pending) changes nothing: the entries recorded before and while
signed out still commit to the save's own row once at the next commit, off the Library" (green there; red on the first,
over-broad form of this build, which spent the give-back's marks at every refresh; held by E-72).
PLANTS: E-71 (a refresh spends nothing) reds the first; E-72 (every refresh spends, a routine one too) reds the routine
one; E-73 (the give-back ignores the account) reds the other account's. Each restored to the byte.
(ii) ENTRIES STAGED BEFORE THE EVICTION, WHILE SIGNED OUT. MEASURED BY EXECUTION on this tree: such an entry stays
staged under the save, but while the page is signed out the Table Ledger does not list it and the bar does not count
it; after the same account's return it is listed again and commits once (unit 2's arms). Nothing is lost on that road:
NO BUILD. The fact is in the owner's table at the close.
GATES AT THIS PUSH: the 33 files of unit 2's list (32 passed, 1 skipped; 297 tests passed, 4 skipped); the 13 other test
files that touch the auth listener or the eviction (170 passed); eslint on the two source files, the arm file and the
plants file (clean); E-71 to E-73; the push hook's gates.
PUSHED: d28835a6e.

## ENGINE-CURE 14: UNIT 4, THE OTHER ACCOUNT'S CLAUSE (WORDS ONLY, NO CODE)
The clause pinned by E-67, as it stood, word for word: "WITH ANOTHER ACCOUNT SIGNING IN, THE STAGED EDITS STAY STAGED ON
THE DRAFT TOWN AND SHOWN; NOTHING IS APPLIED TO OR WRITTEN INTO THE FIRST ACCOUNT'S SAVE, AND NO CALL NAMES IT."
ENGINE CHECK 6 read its second half as standing on every road it ran, and its first half as true only of edits staged
AFTER the eviction. THE CLAUSE AS AMENDED, word for word: "WITH ANOTHER ACCOUNT SIGNING IN, THE EDITS STAGED AFTER THE
EVICTION STAY STAGED ON THE DRAFT TOWN AND SHOWN; AN EDIT STAGED BEFORE THE EVICTION IS KEPT UNSHOWN UNDER THE FIRST
SAVE AND APPLIED TO NOTHING WHILE ANOTHER ACCOUNT HOLDS THE PAGE (THE SAME ON THE BASE); NOTHING IS APPLIED TO OR
WRITTEN INTO THE FIRST ACCOUNT'S SAVE, AND NO CALL NAMES IT." Whether an edit staged before the eviction should be
kept at all is the owner's question, already with him: nothing is built on it.
E-67 RE-POINTED: the arm it reds now carries the half of the clause it pins (its body unchanged). The arm's title in
`tests/ui/evictedSaveCommitHeld.test.jsx`, word for word:
- before "WITH ANOTHER ACCOUNT SIGNING IN, THE STAGED EDITS STAY STAGED ON THE DRAFT TOWN AND SHOWN; NOTHING IS APPLIED TO OR WRITTEN INTO THE FIRST ACCOUNT'S SAVE, AND NO CALL NAMES IT"
- after "WITH ANOTHER ACCOUNT SIGNING IN, THE EDITS STAGED AFTER THE EVICTION STAY STAGED ON THE DRAFT TOWN AND SHOWN; NOTHING IS APPLIED TO OR WRITTEN INTO THE FIRST ACCOUNT'S SAVE, AND NO CALL NAMES IT"
`tools/plants-ec13.mjs` E-67 re-run on this tree: it reds the retitled arm; restored to the byte.

## ENGINE-CURE 14: THE CLOSE
### For the reader seat: every row this seat touched
| Row | Guarantee | Arms (file: title, abridged) | Plant, with its red |
|---|---|---|---|
| F1 (unit 1) | the town the give-back reopens holds every commit this page made before the eviction, landed or not; no commit of this page is overwritten in the save by its own later commit | `tests/ui/evictedSaveOutboxReopen.test.jsx`: "THE COMMIT MADE BEFORE THE EVICTION, ITS WRITE WAITING..." (red on a3d74682b) | E-68 (a waiting write not seen): both arms of that file. E-69 (a write seen waiting for every save): the re-read and the other-device arms of `evictedSaveLibraryAcross` |
| F2, F3, F4 (unit 2) | after the same account's return every edit staged before or during the signed-out time commits to the save's row once at the next commit, on every page, in every order, with or without a waiting write, whatever the list holds; refused as changed only where the stored row truly changed under it, said and kept | `tests/ui/evictedSaveReviewBasis.test.jsx`: "THE SAME ACCOUNT RETURNS ON THE DM SCREEN...", "...ON THE GENERATE PAGE...", "A SECOND EVICTION IN THE SAME TURN AS THE RETURN..."; `tests/ui/evictedSaveOutboxReopen.test.jsx`: "AN ENTRY RECORDED WHILE SIGNED OUT, A WRITE WAITING..." (each red on ba08efebf; none loads the list by hand). The "truly changed" half: `evictedSaveLibraryAcross` "the stored row changed by another device...", unedited | E-70 (no review basis held): the four arms, and at the close also the same account's two refresh arms of unit 3 (they ride the same basis) |
| (iv) (unit 3) | a commit is held for the eviction only while the page shows the person signed out | `tests/ui/evictedSaveReviewBasis.test.jsx`: "A COMMIT IS HELD FOR THE EVICTION ONLY WHILE THE PAGE SHOWS THE PERSON AS SIGNED OUT..." (red on b9b951df7), "a token refresh for ANOTHER account...", "a ROUTINE token refresh after the return..." | E-71: the first; E-72: the routine one; E-73: the other account's |
| (ii) (unit 3) | measured: kept, unshown while signed out, listed and committed once after the same account's return | unit 2's arms | none (no build) |
| other-account clause (unit 4) | as amended above | `tests/ui/evictedSaveCommitHeld.test.jsx`, retitled | E-67: that arm |
TESTS WHOSE TEXT THIS SEAT EDITED: `tests/ui/evictedSaveCommitHeld.test.jsx`, one title, before and after word for word
in unit 4 above, nothing else in it. This seat's own new files (`tests/ui/evictedSaveOutboxReopen.test.jsx`,
`tests/ui/evictedSaveReviewBasis.test.jsx`) gained arms between its pushes; no title in them was changed. No golden
re-recorded. Source files changed by this seat: `src/store/evictedSaveMemory.js`, `src/hooks/useOwnerScopedSaves.js`,
`src/store/settlementPendingEditActions.js`, `src/store/authSlice.js` (all inside the amended manifest).

### For the owner: old beside new
| What | Old | New |
|---|---|---|
| The line "saved to the same save at the next commit, on every road" (signed out because the account signed in on another device; the same account signs in again on this page) | "after signing in again here with the same account it is saved to the same save at the next commit, on every road" | TRUE AS BUILT on these roads, by the arms: the return on the Library, on the DM Screen or on the generate page; a second sign-out during the return; a save of this page still waiting to be sent when the sign-out came; a sign-in that the browser renews on its own from another tab. NOT on the road where another account signs in on this page in between (below). Where the Library reopens the save and another device changed it meanwhile, the entry is not saved over that change: the page says "Those entries could not be applied. They remain here for review." (DM Screen) or "Nothing was applied. The changes remain here for review." (generate page) and keeps it; "Review again" then "Commit" on the generate page saves it. |
| A save of this page still waiting to be sent when the sign-out came, then the same account signs in again on the Library | the town on screen was replaced by the older saved copy; the next save overwrote the waiting change, without a word | the town on screen is kept; the waiting change and the next save both reach the save |
| An edit made while signed out, then the same account signs in again on the DM Screen or the generate page | "Those entries could not be applied. They remain here for review." / "Nothing was applied. The changes remain here for review." under "1 change needs attention", nothing saved | saved to the same save at the next commit; nothing said |
| Entries recorded before the sign-out, while signed out | (not stated) | kept, but not shown in the Table Ledger or counted in the bar until the same account signs in again; then shown and saved at the next commit |
NO NEW SENTENCE IS WRITTEN by this seat. Facts (a) and (b) of the owner's table stand, now also on the road with a
save still waiting to be sent: there too, a change another device made to that save meanwhile is replaced, without a
word, by this page's town.

### Not guaranteed (a person's words)
1. If someone else signs in on this page between your sign-out and your return, signing back in with your own account
does not reconnect the town on screen to its save, and an entry you recorded in between is saved nowhere. (The same
before this lane.)
2. While you are signed out, entries you recorded before the sign-out are not shown; they come back when you sign in
again with the same account.
3. The order in which a sign-in renewed from another tab of the same browser reaches this page was read from the
code, not tried in a real browser.
4. A reload while signed out loses the link between the town on screen and its save (the memory is never stored).

### The lane's gates, by name (at the commit carrying this close)
The 31 files of ENGINE-CURE 13's list, this seat's two arm files, and the 13 other test files that touch the auth
listener or the eviction (44 files: 43 passed, 1 skipped; 467 tests passed, 4 skipped); `tools/plants-ec14.mjs` (E-68 to E-73, each red, each restored) and `tools/plants-ec13.mjs`
E-67; eslint on every changed file (clean); `npm run typecheck:ratchet` (167, ceiling 167, at unit 2; unit 3 and 4
changed no type surface); the push hook's three gates. `moduleScopeCwdRatchet` A4 is the joiner's. A second reader
reads these cures and the rows the first did not reach before the lane joins.

`ENGINE-CURE 14 BUILT` (the commit that carries this line; its sha in the report).

## ENGINE-CURE 15: seat started (2026-12-09 04:20 UTC)
HEAD at seating: 6d92f453c223761f3182b2dce43e0682fea713f5 (the local branch was fast-forwarded to it from a stale
37afa8169). Read: the start file's rules, ENGINE-CURE 14 whole, ENGINE CHECK 7's and ENGINE CHECK 8's STATE whole. The
readers' particulars and probes reached this seat by message and stay unpushed: this seat's measure tool for units 1
and 2 (`b3OtherDevice.measure.mjs`) is built on them and is NOT pushed (a successor rebuilds it from the readers'
messages, which the chair holds). Three trees, each read by the same tool unchanged: the base 454a365ce1, the cures' base
a3d74682b, the tip 6d92f453c. One case per process. No storage key added or removed on any run (5 keys, equal by name).

## ENGINE-CURE 15: UNIT 1 (ENGINE CHECK 7, finding 2). MEASURED; STOP: NOTHING BUILT. THE CHAIR RULED (C), AS BUILT.
THE GUARANTEE ASKED: after the return, on every page where a commit can be sent, a commit never writes the town on
screen over a change another device stored while this page was signed out without the person being told first.
THE MEASURE, by execution (od: another device changed the save while this page was signed out; nc: the control, nothing
changed; an entry recorded before the sign-out and one while signed out):
| Road | base 454a365ce1 | cures' base a3d74682b | tip 6d92f453c |
|---|---|---|---|
| od, the DM Screen | no give-back; the entries written nowhere; the change kept | refused, said ("Those entries could not be applied. They remain here for review."); "Review again" then "Commit": saved once, the change REPLACED | both applied once; the change REPLACED; nothing said |
| nc, the DM Screen | written nowhere | REFUSED and said, though nothing changed | both applied once; nothing said |
| od, the generate page | as the DM Screen | refused, said ("Nothing was applied. The changes remain here for review."); after "Review again": REPLACED | REPLACED; nothing said |
| nc, the generate page | written nowhere | REFUSED, though nothing changed | applied once |
| od, the Library | refused, said; after "Review again": the change KEPT | the same, KEPT | the same, KEPT |
WHY THE STOP: the cures' base's refusal off the Library does not see the other device's change; it refuses with or
without it. Off the Library no step of the page reads the stored row again after the return (the list is loaded only by
the Library, the World Map and the gallery; the commit's whole-town write carries no compare), so nothing on those pages
knows whether the row changed. Holding unit 1 beside ENGINE-CURE 14 unit 2's ruled guarantee ("refused as changed only
when the stored row truly changed") needs a read of the save's row before a commit off the Library: a new check.
THE CHAIR'S RULING (2026-12-09, by message): the blind refusal is refused (it says a false thing and protects nothing:
after "Review again" the change is replaced all the same); ENGINE-CURE 14's F2 cure stands; a read at the return off the
Library is the owner's (a new check), asked of him with the chair's recommendation that it be built; BUILD NOTHING OF
IT. Until his word the lane stands AS BUILT. PER PAGE, after "Review again": the Library KEEPS the other device's change;
the DM Screen and the generate page REPLACE it (rows for the chair).
OWED, NOT DONE AT THIS CLOSE (the chair's order): (1) the tool on the BASE only, both pages off the Library: (a) after
the return the person makes the same entry again by hand and commits: is the other device's change replaced, unsaid?
(b) if cheap, the ordinary case with no sign-out: a stale page's commit after another tab of the same account stored a
change. Two rows for the table above, executed. (2) The owner's question and the not-guaranteed line, written below.

## ENGINE-CURE 15: UNIT 2 (ENGINE CHECK 7, finding 1). BUILT.
THE GUARANTEE: AFTER THE SAME ACCOUNT'S RETURN, A LATER SIGN-IN EVENT OR TOKEN RENEWAL OF THAT SAME ACCOUNT CHANGES
NOTHING OF WHAT WAS GIVEN BACK: THE NEXT COMMIT APPLIES THE STAGED ENTRIES ONCE, EXACTLY AS IT DOES WHEN NO SUCH EVENT
COMES. AND (R4) NOTHING IS EVER GIVEN TO ANOTHER ACCOUNT, WITH OR WITHOUT A SESSION, WITH OR WITHOUT WAITING WRITES.
THE MEASURE (return on the DM Screen, the Ledger's "Apply them"):
| Road | base | cures' base | tip before | tip after |
|---|---|---|---|---|
| a later sign-in event of the same account after the return | written nowhere | refused as changed, said, 2 kept | refused as changed, said, 2 kept | 2 applied once, nothing said |
| a renewal while signed out, then a later sign-in event | written nowhere | refused, said | refused, said | 2 applied once |
| a later token renewal after the return | written nowhere | refused, said | 2 applied once | 2 applied once |
| control: no later event | written nowhere | refused, said | 2 applied once | 2 applied once |
THE CAUSE: a sign-in event that gives nothing back (no eviction memory held) still dropped the give-back's mark and
review basis, so the review fell back to the town's own stamp. THE BUILD (`src/store/evictedSaveMemory.js` only; memory
only, nothing stored, no new call): the review basis records the account it was given back to; with no memory held, a
sign-in event of that same account keeps the mark and the basis; any other account, or none, drops them as before.
ARMS, `tests/ui/evictedSaveReviewBasis.test.jsx` (four ADDED, no title changed, no assertion of an older arm changed):
"AFTER THE SAME ACCOUNT'S RETURN, A LATER SIGN-IN EVENT OF THAT SAME ACCOUNT CHANGES NOTHING OF WHAT WAS GIVEN BACK: the
entries recorded before and while signed out commit to the save's own row once at the next commit, off the Library"
(red at 6d92f453c); "A TOKEN RENEWAL WHILE SIGNED OUT, THEN A LATER SIGN-IN EVENT OF THE SAME ACCOUNT: the entries
recorded before and while signed out commit to the save's own row once at the next commit" (red at 6d92f453c); "AFTER
THE RETURN, ANOTHER ACCOUNT'S SIGN-IN: nothing of the first account's save is given to it, and no write names the save"
and "AFTER THE RETURN, ANOTHER ACCOUNT'S TOKEN RENEWAL: ..." (green at 6d92f453c and after; R4).
PLANTS (`tools/plants-ec15.mjs`, each restored to the byte; the planted file's sha256 before and after both
9c708af87a85aa0653b937f3addb6c4f0de7202760895638a48a76d521f26cf5): E-74 (a sign-in that gives nothing back drops the
marks whatever the account) reds the two same-account arms. E-75 (the marks stay at a sign-in of ANY account) reds
nothing: the R4 arms are held first by the sign-in's own owner boundary, which empties the page's save id when another
account signs in, and by the give-back's own account check (ENGINE-CURE 14's E-73); this unit's account check is a second
wall. Said as found.
GATES: the eviction family's eight arm files by name (54 passed); eslint on the source file, the arm file, the plants
tool (clean); the push hook's three gates.

## ENGINE-CURE 15: UNIT 4, MEASURED (THE BUILD IS THE NEXT SEAT'S, BY THE CHAIR'S ORDER: LAST)
THE QUESTION: can a same-account token renewal or sign-in event reach the page BETWEEN an eviction and its sign-out?
MEASURED BY EXECUTION with the installed auth client (auth-js 2.103.0, a stub fetch, a subscriber of the app wrapper's
shape: an event carrying a session handed on after an awaited profile read, one without at once): YES. When the
eviction's local sign-out is called while a renewal of the same account is still being handed on (a refresh, or the
client's own sign-in event at a tab's return), the client holds the sign-out until the renewal's handler returns, so the
store receives the renewal BEFORE the sign-out, in both forms. ENGINE CHECK 8 measured what follows on tip and base
(equal): no banner, and the eviction's memory is never recorded, so there is no give-back at the return.
THE GUARANTEE (the chair's, from the second reader): WHAT AN EVICTED PAGE SHOWS AND SAYS HOLDS WHATEVER ORDER A
SAME-ACCOUNT RENEWAL OR SIGN-IN EVENT AND THE EVICTION'S SIGN-OUT REACH THE STORE IN; NOTHING IS GIVEN BACK TO ANYONE BY
THAT RENEWAL; no new stored key; not `src/lib/auth.js`.

## ENGINE-CURE 15: UNIT 3 (ENGINE CHECK 8, row S1). NOT STARTED (this seat's context line). FOR THE NEXT SEAT:
Checked: no other lane changed the two callers' files since the join (`git diff --stat` of fourth-join against
shared-controls and site-page-create, for `src/store/settlementRederiveAction.js`, `src/store/editSlice.js`,
`src/components/surveyor/ConstructionPanel.jsx`: empty). The two callers of the service's derive operation: the DM
layer's re-derive (`editSlice.js` applyRosterDecreesAtTick, the lane's `regenerateWithLayer(...).then(null, () => null)`,
which answers nothing minted and writes nothing) and the Surveyor workshop's Build tab (`ConstructionPanel.jsx`, whose
catch prints "Generation failed. The config could not be built." for every failure). A NOTE FOR THE BUILD: `editSlice.js`'s
static named-import list is pinned exact by the edit-path walker, so its rejection handler can reach the refusal reading
only through the lane module it already loads (`settlementRederiveAction.js`). The words: the existing sentences only
(`refusals.accountInactiveReroll`: "The forge needs an active account, so the settlement is unchanged." fits the re-derive,
which changes nothing; `refusals.accountInactiveForge`: "The forge needs an active account, so no settlement was made."
fits the Build tab); a superseded session hands the page to the banner (`evictSession`), as the forge and re-roll do.

## ENGINE-CURE 15: UNIT 5, WORDS (THE NOT-GUARANTEED LIST AS IT NOW READS, AND ONE SENTENCE CORRECTED)
### Not guaranteed (a person's words)
1. If someone else signs in on this page between your sign-out and your return, signing back in with your own account
does not reconnect the town on screen to its save, and an entry you recorded in between is saved nowhere. (The same
before this lane.)
2. While you are signed out, entries you recorded before the sign-out are not shown; they come back when you sign in
again with the same account.
3. The order in which a sign-in renewed from another tab of the same browser reaches this page was read from the code
and measured with the sign-in library alone, not tried in a real browser.
4. A reload while signed out loses the link between the town on screen and its save (the memory is never stored).
5. Off the Library, a commit made after signing back in is not checked against a change another device stored to that
town meanwhile: it replaces that change and nothing is said. On the Library it is refused, said, and the change kept.
(The question is the owner's, below.)
6. If you dismiss the sign-out notice and are then signed out from another device a second time on the same page, the
notice is not shown again. (The same before this lane.)
7. If the sign-in renews itself at the moment this page is signed out from another device, the page can show you signed
out with no notice, and signing back in does not reconnect the town on screen to its save. (The same before this lane;
measured reachable; the next seat builds it, unit 4.)
8. The sign-out notice can show for a moment while the page still holds your account. (The same before this lane.)
9. The Surveyor's Build preview and the DM layer's re-derive do not yet say that you were signed out from another
device, or that your account is not active. (The same before this lane; unit 3, the next seat's.)
10. A commit that is under way at the moment you are signed out may be refused without a word; its entries are kept
and shown again when you sign in with the same account.
11. If you sign back in on another page and then open the Library's list without choosing the town, the town on screen
is no longer tied to its save; the entries stay kept but are not shown until you open that save again. (The same when
there was no sign-out.)
12. A sign-in event that carries no account, or a malformed one, while you are signed out spends the link to your save,
so the return does not reconnect it. (The same before this lane; not reachable from the installed sign-in library.)
### One sentence of ENGINE-CURE 14's STATE corrected (its unit 1 measure), old beside new
- old: "The base keeps the town on screen and the save keeps both."
- new: "The base keeps the town on screen and the waiting write lands; the next commit applies to a town with no save
and is written nowhere: the save holds the first commit only, and the stored town is not the one on screen."
(ENGINE CHECK 7's measure on the base; this seat did not re-run that road.)

### For the owner: the question as he would read it
"When you sign back in on a page other than the Library, shall the page first check whether another device changed this
town while you were away, and refuse with words instead of saving over it?" Yes: one read of the save at the return off
the Library, the Library's own refusal and its existing words reused, no new sentence. No: as built (line 5 above).

## ENGINE-CURE 15: CLOSE. `ENGINE-CURE 15 STOP unit 3` (this seat's context line; a right close by the chair's word)
### For the reader seat: every row this seat touched
| Row | Guarantee | Arms | Plant, with its red |
|---|---|---|---|
| unit 1 | (not built; the owner's) | none | none |
| unit 2 | a later same-account sign-in event or renewal after the return changes nothing given back; nothing to another account | `tests/ui/evictedSaveReviewBasis.test.jsx`, the four arms of unit 2 above (two red at 6d92f453c) | E-74: the two same-account arms. E-75: none (said above) |
TESTS WHOSE TEXT THIS SEAT EDITED: none of an older arm; four arms ADDED to `tests/ui/evictedSaveReviewBasis.test.jsx`.
Source changed: `src/store/evictedSaveMemory.js` only. No golden moved; no file under `supabase/`; no storage key added.
### Resume plan, in the chair's order
1. Unit 3 (above). 2. The measure owed on the base, unit 1 (1). 3. Unit 4's build (the guarantee above; red first with
the order measured: in the store's listener, a renewal of the same account arriving while the eviction flag is up and
the account still held, then the sign-out). 4. A reader reads: the readers' own plants (both readers' R5/S5 second halves,
their forms by message), and the meeting with the sign-in lane's change to `src/lib/auth.js` (merge both tips in a
scratch worktree; run this lane's eviction arms and that lane's wrapper arms by name).

## ENGINE-CURE 16: seat started (2026-12-11 18:43 UTC)
HEAD at seating: d647ad6b2b146a55cca3336a46141fad6ec620f7 (the remote tip, read by name; equal to the seating
message's). Read: COMMON-EIGHTEENTH whole, the start file, this file from "ENGINE-CURE 14: seat started" to its end,
earlier sections by search. The readers' particulars and probes, and ENGINE-CURE 15's tool for its units 1 and 2,
are with no one here: this seat's measures are built from the pushed tools, the arms' own harnesses and this file's
description of each road.

## ENGINE-CURE 16: UNIT A, THE MEASURE OWED ON THE BASE (ENGINE-CURE 15's unit 1, item (1)). MEASURED BY EXECUTION.
NOTHING IS BUILT ON IT: the question is the owner's. THE TOOL (new, pushed): `tools/b3StaleCommit.measure.mjs`, built
from the harness of `tests/ui/evictedSaveReviewBasis.test.jsx`; it imports nothing this lane added, so it runs
unchanged on the base. The base tree: 454a365ce1 (a scratch worktree outside the repository, this file's "base"). One
case per process; each road with its control (nc: nothing stored elsewhere). "Another device" (or another tab) is
stood in for by writing the save's stored row in the build's local mode, the row the page reads and writes; the page
listens for no storage event. The entries are recorded by the Table Ledger's "Record it"; the commit is the DM
Screen's "Apply them" or the generate page's bar "Commit".
| Row (base 454a365ce1) | DM Screen | generate page | control (nc), both pages |
|---|---|---|---|
| (a) after the eviction, another device changes the save; the same account signs in again on the page; the person records the same entries again by hand and commits | the town is no longer tied to its save at the commit; NOTHING IS WRITTEN; the other device's change is KEPT; the entries reach no save; NOTHING IS SAID | the same | the same: nothing written, nothing said |
| (b) no sign-out: another tab of the same account stores a change to the save; this page, opened before it, records an entry and commits | the commit writes the save's row (one update, this account, no insert); the other tab's change is REPLACED; NOTHING IS SAID | the same | the same write |
FOR CONTEXT, the same tool on this lane's tip d647ad6b2 (not asked; one run each): (b) is the same as the base on both
pages (REPLACED, unsaid); (a) on the tip the return gives the save back, the commit writes it, and the other device's
change is REPLACED, unsaid (as ENGINE-CURE 15's unit 1 table said for the given-back entries).
WHAT THE ROWS SAY: a page off the Library that commits over a change stored elsewhere meanwhile replaces it without a
word in the ordinary case with no sign-out, before this lane and after it. On the base the return road did not replace
the change only because it saved nothing at all: the entries reached no save, unsaid. What the owner is asked to cure
was not brought by this lane; this lane made the return road behave as the ordinary road does.

### For the owner, unit A in a person's words
- Before this lane, if you were signed out from another device, signed back in on the DM Screen or the generate page
  and made your entries again, they were saved nowhere and nothing told you; a change made to that town on another
  device stayed. Now they are saved to your town, and a change made on another device meanwhile is overwritten,
  without a word.
- With no sign-out at all, if this page has been open a while and another tab or device changes the same town, your
  next commit here overwrites that change without a word. That was so before this lane and is so now, on both pages.
- So the question still open with you ("When you sign back in on a page other than the Library, shall the page first
  check whether another device changed this town while you were away?") covers a case that was always there in a
  plainer form: any page left open while the town changes elsewhere.

## ENGINE-CURE 16: UNIT B (the lane's unit 3; the second reader's row S1), THE TWO CALLERS THAT DID NOT SAY A REFUSAL. BUILT.
THE GUARANTEE: AT THE DM LAYER'S RE-DERIVE AND AT THE SURVEYOR WORKSHOP'S BUILD TAB, A REFUSAL BECAUSE THE ACCOUNT IS NOT
ACTIVE IS SAID, IN THE SENTENCE THE PRODUCT ALREADY HAS FOR IT AND IN NO NEW WORD; A REFUSAL BECAUSE THE SESSION WAS
SUPERSEDED HANDS THE PAGE TO THE SIGN-OUT NOTICE, AS THE FORGE AND THE RE-ROLL DO; EVERY OTHER FAILURE PRINTS WHAT IT
PRINTED BEFORE.
### The measure (read 18:50 to 19:26 UTC on 2026-12-11)
| Question | Found |
|---|---|
| ENGINE-CURE 15's note | holds: the re-derive is `editSlice.js :: applyRosterDecreesAtTick` (its `regenerateWithLayer(...).then(null, () => null)`: nothing minted, nothing written, nothing said); the Build tab is `ConstructionPanel.jsx`'s preview, whose catch printed "Generation failed. The config could not be built." for every failure; `editSlice.js`'s static import list is pinned exact (`tests/lint/editMutationPath.walker.test.js`), so its handler reaches the reading only through the lane module it already loads, `settlementRederiveAction.js`. The sentences: `refusals.accountInactiveReroll` ("The forge needs an active account, so the settlement is unchanged.") for the re-derive, which changes nothing; `refusals.accountInactiveForge` ("The forge needs an active account, so no settlement was made.") for the Build preview, which makes none |
| Another lane changed the two callers' files? | NO. The three files compared by blob at each tip, read by name: doors-cures 32e27953b2, dossier-look 38a5a6a413, dossier-look-f2 f36124d90f, dossier-look-frame 1703c15cca, dossier-look-houses 4e5a5edd0e, figures c547dc94a8, fourth-join cdd43784ba, paper-cost 1293fb17c7, server-veil 5d7fe53dc2, shared-controls 73caa37fc9, site-defects-e 202d9709b9, site-ground 6f8c55ce58, site-ground-guards e86fa533b3, site-ground-shapes ddef5776d3, site-page-about 460a7560f8, site-page-compendium ba595b3e2b, site-page-create f9894f8f90, site-page-create-advanced 07522b034b, site-page-create-first f6b938f884, site-page-founders 84055aa23a, site-page-gallery ebcc1c7f68, site-page-guide 6992d475b0, site-page-landing ce99304408, site-page-pricing 8e7e6dc1f4, site-page-signin d237a01441. Equal to this lane's at every tip but five, for `ConstructionPanel.jsx` only: dossier-look, figures and server-veil hold its version from before the doors (2026-12-06); site-page-about and site-page-signin hold its version from before the words lane's commit 6b4883b91e (the file's own history on each tip, read through the service): older bases, not changes |
| Behind a shut door? | The re-derive: YES. Its only caller is the campaign advance, reached from the Realm page (`WorldMap.jsx`, `useAdvanceSession`) and the Surveyor's autonomy stage, both behind the Realm door: ARMED AT THE STORE ACTION ONLY; no door opened. The Build tab's settlement preview: NO (only its realm scope is behind the Realm door): armed on the panel rendered whole |
### The build
- THE RE-DERIVE (`src/store/settlementRederiveAction.js`, `src/store/editSlice.js`): the lane module gains
  `sayRederiveRefusal(error, get, set)`: a superseded session calls the store's `evictSession` and records nothing; an
  inactive account records the re-roll's refusal (`accountInactiveReroll`, unkeyed, as the re-roll records it);
  anything else records nothing. The slice's rejection handler hands the rejection to it and still answers null:
  nothing minted, nothing written, on every road. No import added to `editSlice.js`.
- THE BUILD TAB (`src/components/surveyor/ConstructionPanel.jsx`): a superseded session calls `evictSession` and
  prints nothing; an inactive account prints the forge's sentence, read from the copy through `refusalCopy`, in the
  place the failure was printed; anything else prints "Generation failed. The config could not be built." as before.
- WHERE THE RE-DERIVE'S SENTENCE SHOWS: the record is unkeyed, as the re-roll's is, so the page's refusal notice says it
  where one is mounted; the Realm page mounts none. That is the Realm door's debt when it opens, named, not built.
### Arms (red at the base of each commit, green at its tip)
| File | Arm | Red at base |
|---|---|---|
| `tests/store/rederiveRefusalSaid.test.js` (new) | "THE DM LAYER'S RE-DERIVE, REFUSED BECAUSE THE ACCOUNT IS NOT ACTIVE, IS SAID in the re-roll's own sentence; nothing is written" | red at 233ccd23e |
| same | "THE DM LAYER'S RE-DERIVE, REFUSED BECAUSE THE SESSION WAS SUPERSEDED, HANDS THE PAGE TO THE SIGN-OUT NOTICE and records no refusal of its own; nothing is written" | red at 233ccd23e |
| same | "the DM layer's re-derive, failing otherwise (the service unavailable / another refusal / a failure with no code), ends as before: nothing minted, nothing written, nothing said" (three) | green at 233ccd23e (the control) |
| `tests/components/surveyorBuildRefusalSaid.test.jsx` (new) | "THE BUILD TAB'S PREVIEW, REFUSED BECAUSE THE ACCOUNT IS NOT ACTIVE, IS SAID in the forge's own sentence" | red at 233ccd23e |
| same | "THE BUILD TAB'S PREVIEW, REFUSED BECAUSE THE SESSION WAS SUPERSEDED, HANDS THE PAGE TO THE SIGN-OUT NOTICE and prints nothing of its own" | red at 233ccd23e |
| same | "the Build tab's preview, failing otherwise (...), prints what it printed before" (three) | green at 233ccd23e (the control) |
Each re-derive arm also asserts the lane was reached once, so no arm is green by a tick that never ran it.
### Plants (`tools/plants-ec16.mjs`, each restored; the planted files' sha256 equal after:
`settlementRederiveAction.js` e96dcba29de8b3b3b6b638a6c8012bf322b747dde2a0eda3cd5e06a443ce24d5, `editSlice.js`
d1ed1b00c46ba1378aae0a52b516cd0c538380057df91677f70c1f44ca24198f, `ConstructionPanel.jsx`
7f482bc4739b6a5dda13bbe875a6f09053fce351c71d7e4618f7bfd28353b0f6)
| Plant | Fault | Reds |
|---|---|---|
| E-76 | the re-derive: an inactive account not said | the re-derive's inactive arm |
| E-77 | the re-derive: a superseded session not handed to the notice | the re-derive's superseded arm |
| E-78 | the re-derive over-broad: every failure said as the inactive account | the re-derive's three controls |
| E-79 | the caller swallows the rejection again (the base) | the re-derive's inactive and superseded arms |
| E-80 | the Build tab: an inactive account printed as any failure (the base) | the Build tab's inactive arm |
| E-81 | the Build tab: a superseded session not handed to the notice | the Build tab's superseded arm |
| E-82 | the Build tab over-broad: every engine refusal with a sentence of its own said by it | the Build tab's "service unavailable" control |
### Reds that stand at the base, found by this unit's gates (cured by none, added by none)
- `tests/property/editCorpusRatchet.test.js` A3, A4, A7 and `tests/property/dmLayerGoldenIsolation.test.js` A7: red at
  233ccd23e in a clean worktree, before any change of this seat (the golden corpus, not this lane's), equal after.
- `tests/build/engineServiceStoreParity.test.js`, four arms: W-138's, as this file has named since ENGINE-CURE 3.
- `tests/components/surveyorConstructionPanel.test.jsx` "lists comparator deviations..." and "a revise pass is
  DELTA-ONLY...": red at 233ccd23e in a clean worktree in this container (its default one-second wait is shorter than
  the preview's payload load here), equal after; run beside a heavier file, its "commits a settlement..." arm also
  times out on either tree. The new Build arms wait for the run itself.
- `tests/components/phoneChromeFloor.census.test.js` "each surface matches its registry row...": fourteen rows off
  (`/create`, `/settlements`, `/realm`, `/map`, `/account`, `/gallery`, `/terms`, `/privacy`, `/refunds`), red at
  233ccd23e in a clean worktree, the same fourteen rows after.

## ENGINE-CURE 16: UNIT C (the lane's unit 4), WHAT AN EVICTED PAGE SHOWS, WHATEVER ORDER THE EVENTS ARRIVE IN. BUILT.
THE GUARANTEE (the chair's, from the second reader): WHAT AN EVICTED PAGE SHOWS AND SAYS HOLDS WHATEVER ORDER A
SAME-ACCOUNT RENEWAL OR SIGN-IN EVENT AND THE EVICTION'S SIGN-OUT REACH THE STORE IN; NOTHING IS GIVEN BACK TO ANYONE BY
THAT RENEWAL. Bounds kept: no stored key and no stored shape (memory only: nothing new is held at all); `src/lib/auth.js`
not edited; every arm of "nothing is ever given to another account" the lane carries stays green (the gates below).
THE MEASURE, by execution in the store's own listener at bdc2d3bff (ENGINE-CURE 15 measured the order itself with the
installed sign-in library): with a same-account token renewal, or the library's own sign-in event, reaching the store
after the eviction raised its flag and before its sign-out, the renewal cleared the flag while the account was still
held; the sign-out then read no flag, recorded no memory and cleared the account: the page showed the person signed out
with NO notice, and the return did not give the save back. The other order (no renewal first) showed the notice and the
return gave the save back.
THE BUILD (`src/store/authSlice.js`, the listener only): a SIGNED_IN or TOKEN_REFRESHED event whose account is the one
the page still holds, arriving while the eviction's flag is up, changes nothing and returns at once: the flag stays up,
no session is claimed, no memory is spent, nothing is given back. The sign-out that follows records the eviction's
memory as it does when no renewal comes. After that sign-out the account is no longer held, so a sign-in is the return,
as before; another account's event is handled as before. `src/store/authSlice.js` was read whole except its recovery
and gate pass-throughs past the listener, which were searched for the flag and the listener (no reference).
ARMS, `tests/ui/evictedSaveRenewalOrder.test.jsx` (new; the review-basis harness whole, with the product's own
`SessionEvictedBanner` mounted beside the routed view, as App mounts it, so what the page says is read):
| Arm | bdc2d3bff | tip |
|---|---|---|
| "A SAME-ACCOUNT TOKEN RENEWAL REACHING THE STORE BETWEEN THE EVICTION AND ITS SIGN-OUT: the page shows the person signed out WITH the notice, and the return on the DM Screen gives the save back; the entries commit to the save's own row once" | red (no notice) | green |
| the same for "A SAME-ACCOUNT SIGN-IN EVENT" | red (no notice) | green |
| "the control, the other order (no renewal before the sign-out): the notice shows, and the return gives the save back; ..." | green | green |
| "NOTHING IS GIVEN BACK TO ANYONE BY THAT TOKEN RENEWAL: after it and the sign-out, ANOTHER account signing in gets nothing of the first account's save, and no write names the save" | red (on its first check, the notice) | green |
| the same for "THAT SIGN-IN EVENT" | red (the same) | green |
PLANTS (`tools/plants-ec16.mjs`; `authSlice.js` sha256 1aad9121d40bbf468a4469a23ca3e9b3189555ed0db8520569ee51b4a2436d29
before and after): E-83 (the renewal taken as a return: the base) reds the four renewal arms; E-84 (over-broad: every
sign-in held back while the flag is up, the return too) reds the two renewal arms and the control. E-75 RE-RUN
(`tools/plants-ec15.mjs`, `evictedSaveMemory.js` sha256 9c708af87a85aa0653b937f3addb6c4f0de7202760895638a48a76d521f26cf5
before and after): reds nothing, as ENGINE-CURE 15 found (the sign-in's own owner boundary and the give-back's account
check hold the other-account arms first; its account check is a second wall).
GATES AT THIS PUSH: the arm file; every test file that reads the auth listener or the eviction (48 files by search:
`authSlice`, `evictSession`, `SIGNED_OUT`, `TOKEN_REFRESHED`, `evictedSave`, `sessionEvicted`, `onAuthChange`; the
lane's eviction family among them): 47 passed, 463 tests passed, 2 skipped; the one red, `tests/docs/docCounts.test.js`
"ARCHITECTURE.md states the real migration count", stands at 233ccd23e in a clean worktree (not this lane's). eslint on
the source file, the arm file and the plants tool (clean); E-83, E-84, E-75; the push hook's three gates (the type
ratchet among them).

## ENGINE-CURE 16: THE WORDS (the lane's unit 5). Not guaranteed (a person's words), old beside new
No sentence a visitor reads was changed or added by this seat.
- LEAVES the list, line 7 (unit C): "If the sign-in renews itself at the moment this page is signed out from another
  device, the page can show you signed out with no notice, and signing back in does not reconnect the town on screen to
  its save." Now the notice shows and signing back in reconnects it, whichever arrives first.
- LEAVES the list, line 9 (unit B): "The Surveyor's Build preview and the DM layer's re-derive do not yet say that you
  were signed out from another device, or that your account is not active." Now both do, in the product's own words.
- JOINS the list (unit A's row (b)): "13. With no sign-out at all, a page left open while another tab or device changes
  the same town overwrites that change at its next commit, without a word. (The same before this lane.)"
- JOINS the list (unit C's bound, read from the code, not executed): "14. If, after the sign-out notice shows, this
  page's own sign-out never completes, the page keeps the notice and a renewal of your account does not take it away;
  signing out or reloading the page ends it."
Lines 1 to 6, 8 and 10 to 12 stand as ENGINE-CURE 15 wrote them; line 3 still holds for the order measured in unit C
(the store's listener and the sign-in library, not a real browser).

## ENGINE-CURE 16: FOR THE OWNER
UNIT A, in a person's words: in its section above ("For the owner, unit A in a person's words"). The question still open
with him is unchanged and nothing is built on it.
WHAT A PERSON MEETS DIFFERENTLY AFTER UNITS B AND C, old beside new:
| Where | Old | New |
|---|---|---|
| The Surveyor's Build tab, "Forge and compare", in a build that forges through the service, the account not active | "Generation failed. The config could not be built." | "The forge needs an active account, so no settlement was made." (the forge's existing sentence) |
| The same, signed in on another device meanwhile | "Generation failed. The config could not be built." | the sign-out notice ("Signed out because your account signed in on another device. ...") and nothing printed under the button |
| A campaign week's newcomer re-derived through the service (reached only behind the Realm's closed door) | nothing said; nobody added | the account not active: the re-roll's sentence is recorded ("The forge needs an active account, so the settlement is unchanged."); another device's sign-in: the sign-out notice; nobody added either way |
| Signed out from another device at the moment the sign-in renews itself | signed out, no notice; signing back in did not reconnect the town to its save | the notice shows; signing back in reconnects it, as when no renewal comes |

## ENGINE-CURE 16: FOR THE READER SEAT (every row this seat touched)
| Row | Guarantee | Arms | Plant, with its red |
|---|---|---|---|
| unit A | (measured, nothing built; the owner's) | `tools/b3StaleCommit.measure.mjs` (a measure, not a test) | none |
| unit B, re-derive | an inactive account said in the re-roll's sentence; a superseded session handed to the notice; any other failure as before; nothing written | `tests/store/rederiveRefusalSaid.test.js`, five arms (two red at 233ccd23e) | E-76, E-77, E-78, E-79 |
| unit B, Build tab | an inactive account said in the forge's sentence; a superseded session handed to the notice; any other failure printed as before | `tests/components/surveyorBuildRefusalSaid.test.jsx`, five arms (two red at 233ccd23e) | E-80, E-81, E-82 |
| unit C | what an evicted page shows and says holds whatever order a same-account renewal and the eviction's sign-out arrive in; nothing given back to anyone by it | `tests/ui/evictedSaveRenewalOrder.test.jsx`, five arms (four red at bdc2d3bff) | E-83, E-84; E-75 re-run reds nothing |
TESTS WHOSE TEXT THIS SEAT EDITED: none that existed before it; three test files ADDED. Source changed:
`src/store/settlementRederiveAction.js`, `src/store/editSlice.js`, `src/components/surveyor/ConstructionPanel.jsx`,
`src/store/authSlice.js`. No golden moved; no file under `supabase/`; `src/lib/auth.js` untouched; no stored key added.

## ENGINE-CURE 16: CLOSE. `ENGINE-CURE 16 BUILT` (units A, B and C; the commit that carries this line)
### Resume plan, for a successor starting alone
1. A reader reads this lane: units B and C's arms and plants above; the readers' own plants (both earlier readers'
   R5/S5 second halves, their forms by message); and the meeting with the sign-in lane's change to `src/lib/auth.js`
   (merge both tips in a scratch worktree; run this lane's eviction arms, `evictedSaveRenewalOrder` among them, and
   that lane's wrapper arms by name). Unit C rests on the order the sign-in library delivers events in; a change to
   the wrapper's hand-off (the profile read before an event with a session) is exactly what that meeting reads.
2. The owner's question of unit 1 stays open; unit A's rows are his to read. Nothing is built on it until his word.
3. Named, not built: the Realm page mounts no refusal notice, so when the Realm door opens the re-derive's recorded
   sentence shows only where a notice is mounted (that door's debt).

## ENGINE-CURE 17: seat started (2026-12-13 15:43 UTC)
HEAD at seating: b8b69232d11f0a8dee733c837c4125dd91f5fe67 (the remote tip, read by name; equal to the seating
message's). Read: COMMON-NINETEENTH whole, the start file (sha256 matched), this file's sections the start file names,
`src/store/evictedSaveMemory.js`, `src/store/settlementPendingEditActions.js` and `src/store/authSlice.js` whole, the
Library's reopen (`src/components/SettlementsPanel.jsx`, `src/hooks/useOwnerScopedSaves.js`) and the open it uses
(`SettlementDetail.jsx` into `settlementSlice.hydrateFromSave`). THE UNIT: the owner's YES (E-48 point 8 (b), the
sixth): one read of the save's row at the return off the Library.

## ENGINE-CURE 17: THE MEASURE (nothing built)
| Question | Found |
|---|---|
| Where the return happens, on each page | One place for every page: the auth listener's SIGNED_IN branch (`authSlice.js`), its give-back (`giveBackEvictedSave`): the edits staged while signed out move to the save, the save's id is put back, and the give-back's mark and review basis are held (`evictedSaveMemory.markGivenBack`). What it holds of the save: its id, the town's id, and the save's review revision as it stood at the eviction. Not the stored row: nothing off the Library reads it again |
| Pages off the Library where a commit can be sent | Two: the DM Screen (the Table Ledger's "Apply them") and the generate page (the bar's "Commit"). No third: the commit's two callers (`PendingChangesBar`, `TableLedgerPanel`) are mounted on those two pages and in the Library's own detail; the gallery's world view is a public read with no commit |
| What the Library does and where it reads the row | Its list hook, at the sign-in's owner boundary, keeps the given-back id (unless a write of the save waits in the outbox, ENGINE-CURE 14 unit 1), loads the account's list (`saves.list`), and reopens the save through its own open: `SettlementDetail` calls `hydrateFromSave(stored row)`, so the town on screen IS the stored row. The commit's existing review then compares each entry's stamp, which includes the town's content, with the town on screen: an entry over a row another device changed is refused, said, and kept; after "Review again" it is re-stamped on the stored town, so the other device's change is KEPT |
| The read to add, and its cost | At the give-back, on a page that is not the Library: ONE `saves.list()` (the save service has no single-row read; the Library loads exactly this list at the same moment), once per return, never at a commit and never without a return. When it answers: if the page still holds that save and that town, the account is the same, the row is listed and active, and no write of it waits, the stored row is put on screen by the Library's own open (`hydrateFromSave`); the commit's existing review does the rest, in the page's existing words. Nothing is written by the read; nothing stored is added |
| What a failed read does, chosen | Today there is no read, so the commit REPLACES the other device's change unsaid. Chosen form: while the read is owed for that town, a commit first waits for it (and makes it again once if it failed); if it still cannot be made, the commit applies nothing and writes nothing, the entries stay staged, and each page says its existing refusal ("Those entries could not be applied. They remain here for review." on the DM Screen; "Nothing was applied. The changes remain here for review." on the generate page). No new word |
| The tool on the tip b8b69232d (the remake road, one case per process) | od, the DM Screen: both entries applied, the other device's change REPLACED, nothing said. nc, the DM Screen: applied once, nothing said. od, the generate page: REPLACED, nothing said. nc, the generate page: see the cure's rows |
The measure was sent to the chair at 15:47 UTC (asks nothing). One fact found while building, not in the message: the
Library's open (`hydrateFromSave`) passes the identity chokepoint, which drops the give-back's review basis; on the
Library the list then answers the row's revision; off the Library no list is loaded. So the cure opens the stored row
ONLY when its revision is not the one the eviction recorded, and then holds the review basis at the row's revision,
as the Library's list would (below).

## ENGINE-CURE 17: THE UNIT, THE READ AT THE RETURN OFF THE LIBRARY. BUILT.
THE GUARANTEE (the start file's, in the lane's first reader's words): AFTER THE RETURN, ON EVERY PAGE WHERE A COMMIT CAN
BE SENT, A COMMIT NEVER WRITES THE TOWN ON SCREEN OVER A CHANGE ANOTHER DEVICE STORED WHILE THIS PAGE WAS SIGNED OUT
WITHOUT THE PERSON BEING TOLD FIRST. Bounded by ENGINE-CURE 14 unit 2's: A COMMIT IS REFUSED AS CHANGED ONLY WHEN THE
STORED ROW TRULY CHANGED.
THE BUILD (no new word; nothing stored; `src/lib/auth.js` and `supabase/` untouched):
- `src/store/evictedSaveReturnRead.js` (new): `readSaveAtReturn(get, back)`, called by the give-back
  (`authSlice.giveBackEvictedSave`, one line after `markGivenBack`). On the Library (the route's view is `settlements`)
  it owes nothing: the Library makes its own read and reopen. Elsewhere it owes ONE read, `saves.list()`, made at once.
  When it answers: if the page still holds that save and that town for that account, no write of the save waits in the
  outbox, the row is listed and active, and the row's revision (its `timestamp`, else its `campaignState.editedAt`, as
  the Library's list entry is read) is not the review basis the eviction recorded, the row is put on screen by the
  Library's own open (`hydrateAiFromSave`, then `hydrateFromSave`, as `SettlementDetail` does) and the review basis is
  held at the row's revision (`evictedSaveMemory.holdReviewBasisAt`, new; the give-back's mark untouched). Otherwise
  the page is left as it is. The owed read is spent when it answers; a page that no longer holds that save, town or
  account owes nothing.
- `src/store/settlementPendingEditActions.js` `commitPendingEditsAction`: before it reads the commit's scope it awaits
  `returnReadSettledFor(get)`: with no read owed, true at once and no read; with the read in flight, it waits; with the
  read failed, it makes it once more. Still unread: nothing applied, nothing written, the entries stay, and the result
  is `failed` (reason `save_unread`), which each caller says in its existing sentence.
WHAT A PERSON MEETS (the arms' rows): another device changed the save while this page was signed out, the return on the
DM Screen or the generate page: the town on screen becomes the stored town (the other device's change shows), the commit
is refused and said ("Those entries could not be applied. They remain here for review." / "Nothing was applied. The
changes remain here for review."), nothing is written; the generate page's bar "Review again", then "Commit": both
entries are applied on the stored town, the other device's change KEPT, one row written, as this account. Nothing
changed: the entries apply once, nothing said (as at the base).
ARMS, `tests/ui/evictedSaveReturnRead.test.jsx` (new; the review-basis harness, `saves.list` counted and able to fail),
red at b8b69232d (the base, in a scratch worktree, the file as committed at its second commit) and green at the cure:
| Arm | b8b69232d | cure |
|---|---|---|
| "ANOTHER DEVICE CHANGED THE SAVE WHILE THIS PAGE WAS SIGNED OUT, THE RETURN ON THE DM SCREEN: ... refused and said ...; after "Review again" the change is KEPT ..." | red (REPLACED, nothing said) | green |
| the same, THE GENERATE PAGE | red (REPLACED, nothing said) | green |
| "the control, NOTHING CHANGED ELSEWHERE, the return on the DM Screen: the entries are applied once and nothing is said" | green | green |
| the same, the generate page | green | green |
| "THE READ WRITES NOTHING, and it is ONE read at the return: ..." (changed and unchanged) | red (no read: 0) | green |
| "NO READ IS MADE WITH NO RETURN: ..." | green | green |
| "AN ACCOUNT OTHER THAN THE ONE THAT LEFT IS GIVEN NOTHING: ... no save id, no read is made for it, and no write names the first account's save" | green | green |
| "THE READ THAT FAILS: the read at the return and the one made again at the commit both fail; ... nothing applied, nothing written, the page says its own refusal, the entries remain" | red (REPLACED) | green |
| "the read that fails at the return only: the commit makes it again, and the change is refused and said ..." | red (REPLACED) | green |
THE ARMS' FILE, EDITED ONCE AFTER ITS FIRST COMMIT (79f79f91f), by this seat, before any push: the helper `staged`
counted only entries whose status is `staged`; an entry refused as changed is kept with another status, so the helper
read 0 for entries that remain. Before: `.filter((e) => !e?.reverted && !e?.committed && e?.status === 'staged')`;
after: `.filter((e) => !e?.reverted && !e?.committed && e?.status !== 'applied')`. Re-run on the base after the edit:
the same five red, the same four green.
PLANTS (`tools/plants-ec17.mjs`, each restored; the planted files' sha256 equal before and after: `authSlice.js`
9753180665022e5a7205a9a3a5555df00a573a76a52f344a356bd23e4edef520, `evictedSaveReturnRead.js`
f9806091868a99c454611959f4da50ce5478e8415bd4a6de582b94ee0db2ee2c):
| Plant | Fault | Reds |
|---|---|---|
| E-85 | the read taken out (the give-back makes none: the base) | both od arms, the read's count, both failed-read arms (5) |
| E-86 | the refusal made blind (every answered read counts as unread) | both od arms, both controls, no read with no return (5) |
| E-87 | the read made at a commit with no return before it | no read with no return; the other account's arm (2) |
| E-88 | the read answers but the stored row is never put on screen | both od arms; the read that fails at the return only (3) |
GATES AT THE CURE (`sh scripts/gate-tail.sh`, by name): 93 files, by search over `tests/` for every file that reads the
auth listener or the eviction (`authSlice`, `evictSession`, `SIGNED_OUT`, `TOKEN_REFRESHED`, `evictedSave`,
`sessionEvicted`, `onAuthChange`: 49 with this seat's arm file and `evictedSaveRenewalOrder`), every file that reaches
the commit (`commitPendingEdits`, `PendingChangesBar`, `TableLedgerPanel`, `settlementPendingEditActions`) and every
file that walks a route's import closure (`routeClosure`): 90 passed, 1 skipped, 2 red; 1017 tests passed, 13 skipped.
The two reds stand at the base b8b69232d in a clean worktree, equal after: `tests/docs/docCounts.test.js` "ARCHITECTURE.md
states the real migration count", and `tests/components/phoneChromeFloor.census.test.js` "each surface matches its
registry row..." (its row diff equal at both, line for line). eslint on the four source files, the arm file and the
plants tool: clean. `npm run typecheck:ratchet`: 167, ceiling 167.

## ENGINE-CURE 17: THE WORDS. Not guaranteed (a person's words), old beside new
No sentence a visitor reads was changed or added by this seat.
- LEAVES the list, line 5: "Off the Library, a commit made after signing back in is not checked against a change
  another device stored to that town meanwhile: it replaces that change and nothing is said. On the Library it is
  refused, said, and the change kept." Now on the DM Screen and the generate page as on the Library: the page reads the
  save once when you sign back in; where another device changed it, the town shown becomes the stored one, your
  commit is refused and said, and after "Review again" your entries are applied on it and the change is kept.
- JOINS the list (read from the code; the Library's own bound, which this unit takes the same): "15. If a commit you
  made before the sign-out was still on its way to the save when you were signed out, a change another device stored
  meanwhile is replaced at your next commit, without a word, on every page. (The same before this unit, on the
  Library too.)"
- JOINS the list (read from the code, not executed): "16. If, when you were signed out, the town on screen was a save
  this page had not yet seen in the Library's list, signing back in on another page may show the stored town and ask
  you to review your entries again, though no other device changed it."
- JOINS the list (the read's own bound, executed by the failed-read arms): "17. If the save cannot be read when you sign
  back in, and again when you commit, the commit applies nothing and says so; your entries stay, and the next commit
  tries the read again."
- JOINS the list (read from the code): "18. A change another device stores after you have signed back in is not
  checked (it is line 13's case)."
Lines 1 to 4, 6, 8 and 10 to 14 stand as ENGINE-CURE 15 and 16 wrote them; line 13 stays; lines 3 and 14 stand
(this unit did not touch the order of events or the notice).

## ENGINE-CURE 17: FOR THE OWNER (what a person meets on each page after signing back in), old beside new
| Where | Old (b8b69232d) | New |
|---|---|---|
| The DM Screen, another device changed the town while you were signed out | your entries are saved over it; the other device's change is gone; nothing is said | the town shown becomes the one stored; "Those entries could not be applied. They remain here for review."; after "Review again" and "Commit" (the generate page's bar) your entries are saved and the other device's change stays |
| The generate page, the same | the same: replaced, nothing said | the same as the DM Screen, the page's own sentence: "Nothing was applied. The changes remain here for review." |
| Either page, nothing changed elsewhere | your entries are saved once; nothing said | the same |
| Either page, the save cannot be read at the sign-in nor at the commit | (no read: replaced, nothing said) | nothing is saved; the page's own sentence above; your entries stay |
| The Library | refused, said, the change kept | the same (this unit makes no read there) |
The cost: one read of your saves list at the moment you sign back in after being signed out from another device, on a
page that is not the Library. Nothing else reads, and nothing is read at an ordinary commit.

## ENGINE-CURE 17: THE MEASURE'S TOOL AGAIN, ON THE CURE (`tools/b3StaleCommit.measure.mjs`, the remake road, unedited)
| Row | b8b69232d (the tip before this unit) | the cure |
|---|---|---|
| od, the DM Screen | both entries applied; the other device's change REPLACED; nothing said | refused and said ("Those entries could not be applied. They remain here for review."); nothing written; the change KEPT. The DM Screen offers no "Review again" of its own (the tool looks for it on the page it commits from); the arms take the person to the generate page's bar, where it is offered |
| nc, the DM Screen | applied once; nothing said | the same |
| od, the generate page | REPLACED; nothing said | refused and said ("Nothing was applied. The changes remain here for review."); "Review again", then "Commit": both entries applied on the stored town, the change KEPT, nothing said after |
| nc, the generate page | applied once; nothing said | the same |
(The tool's own `leftStaged` counts only entries whose status is `staged`, so it reads 0 for entries refused and kept;
the arms count those.)

## ENGINE-CURE 17: FOR THE READER SEAT (every row this seat touched)
| Row | Guarantee | Arms | Plants, with their reds |
|---|---|---|---|
| the read at the return off the Library | after the return, on every page where a commit can be sent, a commit never writes over a change another device stored while the page was signed out without the person being told first; refused as changed only when the stored row truly changed (by its revision) | `tests/ui/evictedSaveReturnRead.test.jsx`, nine arms (five red at b8b69232d) | E-85, E-86, E-87, E-88 |
TESTS WHOSE TEXT THIS SEAT EDITED: none that existed before it; one file ADDED (its one edit after its first commit is
named above). Source changed: `src/store/authSlice.js` (one import, one call), `src/store/settlementPendingEditActions.js`
(the commit waits for an owed read), `src/store/evictedSaveMemory.js` (`holdReviewBasisAt`, new);
`src/store/evictedSaveReturnRead.js` (new). No golden moved; nothing under `supabase/`; `src/lib/auth.js` untouched; no
stored key or shape added. OPTIONAL FOLLOW-UPS, named and not built: a single-row read in the save service (the read
loads the whole list, as the Library does); a "Review again" on the DM Screen's own Ledger (the generate page's bar
holds it today, as before this unit); line 16 of the not-guaranteed list, executed.

## ENGINE-CURE 17: UNIT 2, THE STRENGTH WORD ON POWER. MEASURED BY EXECUTION; NOTHING BUILT (its cure moves the stored capture: the chair orders it by name)
THE CLASS (E-106 point 5): A STORED WORD THAT IS THE BAND OF A FIGURE IS THE BAND OF THE FIGURE AS STORED.
THE TOOL (new, pushed): `tools/powerWord.measure.mjs`, over the lane's reference towns (the golden master's 525
configurations with their seeds, `tests/helpers/goldenMasterCorpus.js`), in two modes: as the golden master runs them,
and through the product's create boundary (`birthConfig`, the laws a newly made town is minted with; `BIRTH=1`), the
same seeds. Per town: every stored pair of a number and a word that is its band (a scan of the whole town for `x`
beside `xLabel` / `xBand` / `xWord`), each checked against the engine's own band; for a power, the word beside the
band of its stored share, and what the dossier's Power page prints (`derivePowerStrata`, the page's own model). THE
TRACE, executed: the pipeline's own `onStep` hook snapshots every power's share and word after each step, and the two
passes of the assembly step that write the roster after the power step (`resizePoliticalRoster`, `conserveSeatPower`)
are wrapped to record each power's share and word before and after them (the real functions, their answers unchanged).
The one-Dominant rule (`domain/factions/powerBands.js`: "Strong" at a Dominant share where another power holds
"Dominant") is counted apart, as that rule's word.
| Stored pair (the class) | Mode | Rows | Agree | One-Dominant rule | DISAGREE | Towns |
|---|---|---|---|---|---|---|
| `powerStructure.factions[].power` / `powerLabel` | as the golden master runs | 3,066 | 2,970 | 96 | 0 | 0 of 525 |
| the same | through `birthConfig` (a town as a person makes it) | 1,844 | 937 | 60 | 847 | 296 of 525 |
| `activeConditions[].severity` / `severityBand` | both | 516 | 516 | | 0 | |
THE 847, by word beside the band of the stored share: "Significant" at a Strong share 349; "Minor" at a Significant
share 284; "Suppressed" at a Minor share 173; "Strong" at a Dominant share with no other Dominant 29; "Significant" at
a Dominant share 12. Every one is ONE BAND OR MORE BELOW: the share rose after the word was written. By tier, in
powers: thorp 0, hamlet 12, village 12, town 354, city 302, metropolis 167 (the corpus: 84 configurations of each tier,
105 of towns).
WHAT THE POWER PAGE PRINTS (the same births, `derivePowerStrata`): the roster 847 of 1,844 rows; the ruler's card 209
of 525; the contenders' cards 335 of 827: in every one the page prints the stored share and the stored word (the
printed share equals the stored share in every row), so the page prints what it is handed, as E-106 point 5 found.
THE PASS THAT LEAVES THE EARLIER WORD, TRACED: for all 847, the word was last written by the step `generatePower`
(`factionDynamics.applyLegitimacyMultipliers`, which labels the final renormalised share of its own time), and the
share was then moved by ONE pass and no other: `steps/assembleSettlement.js` :: `conserveSeatPower`
(`generators/density/applyDensityLaw.js`), the density law's seat-power conservation, which renormalises the roster to
100 after the law's roster resize (`resizePoliticalRoster`: 1,844 powers through the boundary against 3,066 without;
the trace finds none of the 847 shares moved by it) and writes `power` through `renormalizeFactionPower`, which sets no
word. Only a town made under the density
law (Register VII, which `birthConfig` mints) passes it, so the golden master's own rows show none.
THE CURE, NAMED AND NOT BUILT: where `conserveSeatPower` moves a share, the word is set again from the share as
stored, by the engine's one band table (as `economyReconciliation` and `neighbourFactions` do after their own
renormalisations), the one-Dominant rule applied after. It moves the stored capture of every town made through the
create boundary that has such a power: 296 of the 525 reference births. Built by no seat until the chair orders it.

## ENGINE-CURE 17: FOR THE READER SEAT, UNIT 2
| Row | Guarantee | Arms | Plants |
|---|---|---|---|
| unit 2, the strength word on power | (measured, nothing built; the cure is the chair's to order) | `tools/powerWord.measure.mjs` (a measure, not a test) | none |
NAMED FOR A READER: the measure's two modes differ only by `birthConfig`; the golden master's own corpus never passes
the density law, so no stored capture of the release holds a town of the class's 847 rows today.

## ENGINE-CURE 17: CLOSE. `ENGINE-CURE 17 BUILT` (the unit; UNIT 2 measured; the commit that carries this line)
The record read at the close (`c2c18ce72`): N-46 point 2 (c); N-47 point 2 (the seating, with unit 2); N-48 point 4
(the measure not vetoed; the chair reads at the cure's push that the sentence a failed read prints is true of a failed
read: it is, on both pages, since nothing is applied and the entries remain); N-51 point 6 (the chair reads the cure's
diff and its sentences before it is accepted). No entry asks this seat for more.
### Resume plan, for a successor starting alone
1. The chair's reading of the cure (`eabf5668c`): its diff and its sentences. If the chair rules a change, the arms
   are `tests/ui/evictedSaveReturnRead.test.jsx` (nine) and the plants `tools/plants-ec17.mjs` (E-85 to E-88); the
   source is `src/store/evictedSaveReturnRead.js` with one call in `authSlice.giveBackEvictedSave`, one wait in
   `settlementPendingEditActions.commitPendingEditsAction`, and `evictedSaveMemory.holdReviewBasisAt`.
2. A reader reads this lane from ENGINE-CURE 16's close on: this seat's unit (the arms red at b8b69232d and green
   after; the four plants; the not-guaranteed lines 15 to 18, line 16 read from the code and not executed) and the
   meeting with the sign-in lane (`src/AppViews.jsx` on that lane; this lane changed none of its files).
3. UNIT 2's cure (the word set again where `conserveSeatPower` moves a share) is built by no seat until the chair
   orders it by name; it moves the stored capture (296 of the 525 reference births through the create boundary).
   Re-run the tool (`BIRTH=1` and without) before and after any build of it: the table above is its red.
4. Named, not built: a single-row read in the save service; a "Review again" on the DM Screen's own Ledger.
### The chair's message of 16:27 UTC (read after the close's push, recorded here)
THE CURE IS READ AND ACCEPTED (`eabf5668c`, with its arms `79f79f91f` and `3936921a1`); N-48's condition holds (each
page's sentence for a failed read is true of it). RULED: the DM Screen's want of its own "Review again" is the base's
own gap, now reached by one more road; NOT BUILT; it is a row for the lane's one reader, who grades it. So item 1
above is done, and item 4's second half is that reader's row.

## ENGINE-CURE 18: seat started (2026-12-13 16:50 UTC)
Seated by the nineteenth chair (session_01FbPLbd8Yzbwhf42pzargjB) for N-53 point 3, by name. The lane read by name at
`2b0205b17a35e2b9ed73845c617828b8c358967b`, equal to HEAD; unshallowed; `npm ci` exit 0. The start file's sha256
matched. The record read at `8aaa2bea1`.

## ENGINE-CURE 18: THE UNIT, THE STRENGTH WORD ON POWER. BUILT IN THE TREE AND HELD, NOT PUSHED (A STOP: CONDITION (5) FAILED)
The arm and the cure are kept whole as a document, `patches/ec18-unit-held.patch` (apply with `git apply`); the
lane's source is unchanged. Every figure below was executed on the cure in the tree.
THE CLASS (E-106 point 5): A STORED WORD THAT IS THE BAND OF A FIGURE IS THE BAND OF THE FIGURE AS STORED.
THE GUARANTEE (N-53 point 3 (b)): IN EVERY TOWN, HOWEVER IT IS MADE, EVERY POWER'S STORED STRENGTH WORD
(`powerStructure.factions[].powerLabel`) IS THE BAND OF ITS STORED SHARE (`power`) BY THE ENGINE'S ONE BAND TABLE
(`domain/factions/powerBands.js :: powerLabelOf`), THE ONE-DOMINANT RULE (`keepOneDominant`) APPLIED AFTER.
THE CURE (`src/generators/density/applyDensityLaw.js :: conservePower`, the one place in the file a share is
renormalised, under `conserveSeatPower` and the dispersal's two calls): after `renormalizeFactionPower` moves the
shares, each seat that carries a word has it set again from the share as stored by `powerLabelOf`, then
`keepOneDominant` on the roster. No second spelling of the bands (the one table is imported); no share moves; a seat
with no word gets none; a roster already at 100 returns before it, untouched. The pipeline's own final
`keepOneDominant` (`generateSettlementPipeline.js`) still runs after; the call here makes the readings between the
pass and the end (below) read the final word.
### The arm (CONFIRMED, executed here)
| Arm | Guarantee | Base `2b0205b17` | Cure | Plant |
|---|---|---|---|---|
| `tests/generators/powerWordBandOfStoredShare.test.js` :: every fifth configuration of the golden master's corpus (105 towns, all six tiers) made through the create boundary (`birthConfig`), its own seed: every power's stored word equals the one table's band of its stored share, the one-Dominant rule after | the guarantee | RED: 168 powers in 59 of the 105 towns (exit 1, run in a base worktree outside the tree) | GREEN (exit 0) | E-89 (the reset taken out, `tools/plants-ec18.mjs`): NOT RUN, the unit held before it; the reset taken out is the base, where the arm is red |
The plant tool: `docs/chair/2026-12-05/sixteenth/engine-cure/tools/plants-ec18.mjs` (E-89), for the tree with the patch applied.
NOT ARMED APART: the `keepOneDominant` call in the reset. Taking it out leaves the arm green, since the pipeline's final
pass applies the rule to the stored roster; it is kept so that the two readings after the pass (below) read the word
the town stores.
### The tool again (`tools/powerWord.measure.mjs`, unedited), both modes, before and after (CONFIRMED)
| Mode | Rows before | Rows after | DISAGREE before | DISAGREE after | One-Dominant rule before | after | Towns off |
|---|---|---|---|---|---|---|---|
| through `birthConfig` (BIRTH=1) | 1,844 | 1,844 | 847 | 0 | 60 | 60 | 296 to 0 of 525 |
| as the golden master runs | 3,066 | 3,066 | 0 | 0 | 96 | 96 | 0 to 0; the tool's output file byte-identical before and after |
The Power page's own model (`derivePowerStrata`) through the boundary, after: the roster 1,844 rows, 1,784 agree, 60 the
one-Dominant rule, 0 off (847 before); the ruler's card 0 off of 525 (209 before); the contenders' cards 0 off of 827
(335 before). Severity beside its band: 516 rows, 0 off, before and after.
### Only the word moves: the field proof (CONFIRMED; `tools/powerWordFields.measure.mjs` and `powerWordFields.diff.mjs`)
Every town of the 525 written whole, base and cure, compared leaf by leaf.
- As the golden master runs: NOTHING MOVES in any of the 525 towns (which also shows the dump deterministic).
- Through the boundary: 296 of 525 towns move, and only these paths:
| Path | Leaves moved | Cause |
|---|---|---|
| `$.powerStructure.factions[].powerLabel` | 847 | the cure: the word, by pair below |
| `$.powerStructure.factions[].desc` | 17 | a reading of the word after the pass: `power/claimStanding.js :: settleClergyToFinalRoster` gives a non-governing clergy power whose word is Significant or above the line of weight; all 17 are clergy whose word rose from Minor or Suppressed to Significant or above, share unchanged |
| `$.institutions[].desc` | 24 | a reading of the word after the pass: the fact `rival power` (`domain/facts/rivalPower.js :: rivalPowerOf`, a non-governing power at Significant, Strong or Dominant) excludes the line "Civic power belongs solely ..." and its twin is drawn; all 24 are towns where that fact went from false to true |
Every share, name and order of the powers equal to the digit before and after (checked row by row). No other path.
### The words a person reads, old beside new (each is the owner's to veto)
| Old | New | Count |
|---|---|---|
| "Significant" beside a Strong share | "Strong" | 349 |
| "Minor" beside a Significant share | "Significant" | 284 |
| "Suppressed" beside a Minor share | "Minor" | 173 |
| "Strong" beside a Dominant share, no other Dominant | "Dominant" | 29 |
| "Significant" beside a Dominant share | "Dominant" | 12 |
| "Clergy are present but operate at the margins of civic life; their moral authority is real but their political leverage is limited." | "The faith holds no office in the hall, but its moral authority is real and its word carries political weight here." | 17 |
| "Civic power belongs solely to the wealthy merchant families, and office is bought in all but name." | "Civic power rests with the wealthy merchant families, and office is bought in all but name." | 24 |
No new line: every new line is one the engine already writes for a power or a town of that standing.
### FOR THE OWNER (as the Power page prints them: the stored share and the stored word)
| Town (corpus key, through the create boundary) | Power | Share | Old word | New word |
|---|---|---|---|---|
| hamlet, germanic, forest, isolated (golden-master-v3) | Feudal Stewardship (the ruler) | 100 | Strong | Dominant |
| town, germanic, plains, road (golden-master-v3) | Town Council (the ruler) | 33 | Significant | Strong |
| metropolis, germanic, plains, road (golden-master-v3) | Grand Merchant Oligarchy (the ruler) | 27 | Significant | Strong |
### FOR THE OWNER'S SIGNING
No golden, pin or ceiling taken again. The golden master (`tests/property/generatorGoldenMaster.test.js`) is green
untouched. ITS LIT TWIN (`generatorGoldenMasterLit.test.js`) has no manifest on this lane (red by name before and after,
by design): when the owner records it, it records the cured words.
### Named, not built (optional follow-ups)
- `economyReconciliation.powerLabelFor` and `neighbourFactions.powerLabelFor` are second spellings of the one table
  (same bands); not touched.
- `rulingStructure.js :: settleClaimsToLabel` settles a description to the word of the power step's time; where this
  cure raises the word, such a description was settled against the lower word. Not measured here.
### THE STOP: the named tests, base beside cure (CONFIRMED, executed here)
The named tests of the touched file and of every test that pins a born town's power word: 38 files, one run on the cure
(7 files red), and the 7 run again on the base worktree at `2b0205b17` (3 red).
| File :: case | Base | Cure | Reading |
|---|---|---|---|
| `tests/property/generatorGoldenMaster.test.js` :: byte-identical | RED (525) | RED (525) | the lane's own; the field proof shows not one byte moves as it runs |
| `tests/generators/x46NpcBand.test.js` :: sixty dark seeds | RED (60) | RED | the lane's own |
| `tests/lint/writerReach.walker.test.js` :: the surfaceReach grammar (`stressTypes on _config`) | RED | RED | the lane's own |
| `tests/components/defenseUnderworldLine.test.jsx` :: the premise, a criminal power whose stored label is off its own figure (`rr2s-city-famine-rand-...`: 18, "Minor") | green | RED ("Significant") | a pin of the stale word: re-aimable to the band of the share it stores, for signing |
| `tests/domain/facts/seatOutranked.test.js` :: control `r2s-under_siege-city-1`, the seat under a power the page rates higher | green | RED | the control's premise was the stale word: the seat's word rose, so it is no longer rated under; the control needs another town (a choice, not a re-aim) |
| `tests/generators/powerDescClaimLabel.test.js` :: no covered claim beside a Minor or Suppressed label | green | RED (2 of 7: `p8-city-calm-1`, `p8-city-calm-2`) | NOT a pin: a description settled against the power step's word now stands beside a lower word; the conservation can LOWER a share too (a roster over 100), so the cure lowers a word under a commanding claim |
| `tests/domain/bar5PowersStanding.test.js` :: 1c and 1d zero | green | RED (3 of 80: `r2r-city-36`, `r2r-metropolis-3`, `bar0-metropolis-calm-rand-101`) | NOT a pin: a printed claim of standing the final word now denies |
THE FINDING: the guarantee's cure makes the word true of the share, and the descriptions and cards the power step and
the claim settlers wrote against the earlier word are then out of step with it in some towns outside the 525 (the field
proof over the 525 found only rises and only two readings, both after the pass). The chair rules what the unit is.

## ENGINE-CURE 18: CLOSE. HELD (no code pushed; the documents and the measures pushed)
### Resume plan, for a successor starting alone
1. Read the chair's ruling on this STOP (the record, its entries naming ENGINE-CURE 18 or this lane).
2. `git apply docs/chair/2026-12-05/sixteenth/engine-cure/patches/ec18-unit-held.patch` gives the arm and the cure as
   built and measured here. Rerun, one at a time: the arm (`sh scripts/gate-tail.sh npx vitest run
   tests/generators/powerWordBandOfStoredShare.test.js`); the tool in both modes; the field proof
   (`tools/powerWordFields.measure.mjs`, BIRTH=1 and without, base and cure, then `powerWordFields.diff.mjs`); the plant
   (`node docs/chair/2026-12-05/sixteenth/engine-cure/tools/plants-ec18.mjs`).
3. The four files red at the cure only (table above) are what the ruling must settle: the two pins (re-aim or a new
   control, for signing) and the two coherence laws (the descriptions settled against the earlier word), which a
   wider cure would have to carry (the claim settlers read again after the conservation) if the chair orders it.
4. The base reds (golden master, x46, writerReach) are the lane's own and are not this unit's.

## ENGINE-CURE 19: seat started (2026-12-13 23:09 UTC)
Seated by the nineteenth chair (session_01FbPLbd8Yzbwhf42pzargjB) for N-58 point 1 (the unit widened), N-97 point 1. The
lane read by name at `00ede09b525ff1acd6708cbc48998df1507df991`, equal to HEAD; unshallowed; `npm ci` exit 0; the start
file's sha256 matched (`fea59e02...a5ed1`); the record read at `9421196dc0`, again at `80ca196b48` before this close.
ENGINE-CURE 18's base figures taken as this seat's (COMMON point 16 (d); N-98 point 3).

## ENGINE-CURE 19: THE UNIT, THE WORD AND THE CLAIMS SETTLED TO IT. BUILT IN THE TREE AND HELD, NOT PUSHED AS CODE (A STOP: BOUND (7) FAILED ON TWO MORE STALE-WORD CONTROLS)
The whole unit (ENGINE-CURE 18's arm and reset, the second reading, its arm, the two pins of bound (5)) is kept as
`patches/ec19-unit-held.patch` (sha256 `462e2f48...ddbc708`; `git apply` clean on `00ede09b5`). The lane's source is
unchanged. Every figure below was executed on the cure in the tree.
THE GUARANTEE (N-58 point 1 (a)): in every town, however it is made, every power's stored strength word is the band of its
stored share by the one band table, the one-Dominant rule after, and every stored sentence settled to a power's word is
settled to the word the town stores.
THE CURE. (1) ENGINE-CURE 18's reset, as held (`applyDensityLaw.js :: conservePower`). (2) THE SECOND READING:
`applyDensityLaw.js :: conserveSeatPower`, where the conservation moved the roster, hands each seat whose word moved
(matched by position: the renormaliser keeps the roster's order) to `claimStanding.js :: settleClaimsToFinalLabel`, which
runs the power step's own two label rules from the word as stored: the rungs (`settleRungsToLabel`, the loop
`settleClaimsToLabel` ran, factored out unchanged and called by it as before) on each moved seat, and the underworld's claim
under a stronger seat (`settleUnderworldToSeat`, likewise factored out) on each moved seat, or on every seat where the seat
of government's own word moved. The house names are the power step's (`nativeSemanticNames` over the native houses). The
assembly step hands `tier` and `institutions` to the call it already makes (`assembleSettlement.js`, one line, no line
moves). No new sentence, no draw (claimStanding takes no stream), nothing read where no word moved.
### The settlers, found by measure (`tools/powerWordReaders.measure.mjs`, the 525 through the boundary, base and cure)
Every reader of a power's word that runs BEFORE the conservation, its predicate read on the roster just before and just
after it, and what stands stale on the cured town:
| Reader (writes) | Runs | Towns whose answer moves across the conservation | Stale on the cured town | Ruling here |
|---|---|---|---|---|
| `power/claimStanding.js :: settleClaimsToLabel` (a power's description) | power step | 235 | the two laws' rows | READ AGAIN (the cure) |
| the same file's underworld rule (a power's description) | power step | (inside the above) | 0 in the corpora; arm only | READ AGAIN (the cure) |
| `safetyLineTruth.js :: settleTheocraticFlag` (the theocratic-economy flag) | assembly, line 330 | 37 | 0 (stored flag against the final roster, base 0, cure 0) | none needed, by measure |
| `facts/criminalStructureKey.js` (the crime lines) | assembly, line 330 | 0 | 0 | none needed |
| `facts/seatOutranked.js` (declared lines) | settled record only | 0 | 0 | none needed |
| `facts/rivalPower.js`: the declared lines written before the conservation (`npcStructureVariants` constraint, `tensionCauses`; 14 lines) | coherence seam | 92 | 0 refused by the final facts (1 line matched in the 525, admitted; base 0, cure 0) | none needed, by measure |
| `people/castPowers.js :: nobleFacesAtStanding` (a person's influence band and figure, via `raiseToBand`) | coherence seam | 269 | 109 cards whose band is below the band of the risen word (base 0) | NOT A SENTENCE: named, not built (below) |
The settlers after the conservation already read the stored word: `settleClergyToFinalRoster` (the tail), the late
re-reads (stress, houses), `storeTrueHooksOnly`, the label close, the standing and narrative settles.
### Red first, the plants (CONFIRMED; `tools/plants-ec19.mjs`)
| Arm | Base `00ede09b5` | Held patch alone | Cure | Plant red | Planted file's sha256 after |
|---|---|---|---|---|---|
| `tests/generators/powerWordBandOfStoredShare.test.js` (ENGINE-CURE 18's arm, as held) | RED (168 powers, 59 of 105 towns: ENGINE-CURE 18's figure) | green | green | E-89, the reset taken out | `applyDensityLaw.js` `836d4253...` equal |
| `tests/generators/powerDescClaimLabel.test.js` (unchanged) | green | RED (2 of 7: `p8-city-calm-1`, `p8-city-calm-2`) | green | P-1 (reading not called), P-2 (rungs not read) | equal |
| `tests/domain/bar5PowersStanding.test.js` (unchanged) | green | RED (3 of 80: `r2r-city-36`, `r2r-metropolis-3`, `bar0-metropolis-calm-rand-101`) | green | P-1, P-2 | equal |
| `tests/generators/claimsReadAfterConserve.test.js` (new: a constructed roster) | red (no such function) | red | green | P-2 (rungs), P-3 (underworld), P-4 (an unmoved row read) | `claimStanding.js` `6801c894...` equal |
Every law red at the held patch is a word the conservation LOWERED (often on a power the resize had just minted at a higher
word), beside a claim settled at the earlier word; all five are the claim rungs.
### The tool again (`tools/powerWord.measure.mjs`, unedited), both modes, base and cure (CONFIRMED)
| Mode | Rows | DISAGREE base | cure | One-Dominant rule base, cure | Towns off | Output |
|---|---|---|---|---|---|---|
| through `birthConfig` | 1,844 | 847 | 0 | 60, 60 | 296 to 0 | the Power page's model: roster 847 to 0, ruler's card 209 to 0 |
| as the golden master runs | 3,066 | 0 | 0 | 96, 96 | 0 to 0 | the tool's output file byte-identical base and cure |
Every stored share, name and order equal to the digit base and cure: 1,844 + 3,066 rows of the 525, 563 rows of the laws'
corpora.
### The field proof, leaf by leaf (CONFIRMED; `powerWordFields.measure.mjs`, `lawCorpora.measure.mjs`, `powerWordFields.diff.mjs`)
- As the golden master runs: the 525 towns' dump byte-identical base and cure (sha256 `f8a32fcc...` both).
- Through the boundary, the 525: 296 towns move; `powerLabel` 847, `factions[].desc` 17 (the tail's clergy settler on a
  risen word), `institutions[].desc` 24 (the late re-read: `rival power` became true): ENGINE-CURE 18's figures exactly.
  No word falls in the 525, so the second reading moves nothing there.
- The two laws' own corpora (99 towns, made as the tests make them, seeds read from the test files): 75 towns move;
  `powerLabel` 127 (45 Minor to Suppressed, 19 Significant to Minor, 16 Minor to Significant, 14 Significant to Strong,
  13 Strong to Dominant, 8 Suppressed to Minor, 5 Strong to Minor, 3 Strong to Significant, and 1 each Significant to
  Suppressed, Dominant to Strong, Significant to Dominant, Minor to Strong); `factions[].desc` 27: 25 the second reading's
  rungs on fallen words (held patch beside cure: exactly these 25, in 21 towns), 2 the tail's clergy settler on risen
  words. One of the 25 is the militarised nobles' rung on the seat-holder's own card, which the tail's existing
  `withholdAdvisoryFromHolder` then takes off, leaving that card's seat-holder line. No other path.
- The second reading's placement was moved once (from the assembly step to `conserveSeatPower`, to keep the assembly
  step's held-key roster and the name-reads register as they stand); the births of all three corpora are byte-identical
  across the move.
### THE STOP: bound (7), the named tests, base beside cure (CONFIRMED)
ENGINE-CURE 18's 38 files are not listed by name in its STATE; this seat rebuilt the set by its rule: every test naming a
touched file or `settleClaimsToLabel` / `conserveSeatPower`, and every test made through `birthConfig` that reads
`powerLabel`: 129 files, one run on the cure; its 17 red files and every source guard of the set run again on the final
placement and on the base worktree, case by case, failure text compared.
| File :: case | Base | Cure | Reading |
|---|---|---|---|
| `tests/generators/houseDescLateReRead.test.js` :: KEEP, `r2r-city-29` (Merchant oligarchy, "hold exclusive civic power") | green | RED (red with the held patch alone) | a CONTROL WHOSE PREMISE WAS THE STALE WORD: "no rival of standing" held only while a power's word stood a band below its share; with the true word a rival of standing stands and the late re-read rightly refuses the original. Not named in bound (5). |
| `tests/generators/stressLateReRead.test.js` :: NEVER, `r2s-insurgency-metropolis-1` | green | RED (held patch alone too) | the same: "never held a rival of standing" was the stale word; the town now prints the strong line, rightly |
| the other 13 red files (golden master, x46, writerReach, generationForkCensus, nameHeldThroughAssembly, pipelinePinnedChoosers, editCorpusRatchet, espionageDormancyFence, proseNumerics, proseWiringCensus, governmentNameClassifiers127, mergeLadderHeldKeys, worldFactRederive) | RED | RED, the same failure text | the lane's own, not cured |
THE RE-PICK, READY FOR SIGNING (each the power-words lane's own, `81446f65f` on `lane/power-words-2026-12-05`, checked on
this cure through scratch copies of the two tests, both files 12 of 12 green, the copies deleted): `houseDescLateReRead`
KEEP `r2r-city-29` to `r2r-city-139`; `stressLateReRead` NEVER `r2s-insurgency-metropolis-1` to
`r2s-insurgency-metropolis-3`.
### FOR THE OWNER'S SIGNING (bound (5), in the patch, old beside new)
| File | Old | New |
|---|---|---|
| `tests/components/defenseUnderworldLine.test.jsx` :: the premise | `powerLabel` "Minor" (the stale word, share 18) | "Significant", the band of the share it stores; the case's title "a criminal faction whose stored label is off its own figure" to "a criminal faction with a stored figure and the band of that figure" |
| `tests/domain/facts/seatOutranked.test.js` :: the control | `r2s-under_siege-city-1` (its seat's word stale; true word Dominant, outranked by none) | `r2s-under_siege-city-4`, the nearest town of the same stress and tier holding the test's own predicate: its Merchant Guild Council (Minor) under a Military/Guard rated Strong |
No golden, pin or ceiling taken again in the patch beyond these two.
### FOR THE OWNER (old beside new; each his to strike)
ENGINE-CURE 18's rows stand as they were (the words by pair: 349, 284, 173, 29, 12; the clergy line 17; the merchants'
civic line 24). THE WIDENING ADDS, all lines the engine already writes for a power of that word, over the laws' corpora
(none in the 525, where no word falls): 25 descriptions, among them "Dominant commercial class; ..." becoming "Merchants
with local reach; ..." (6), "Church holds substantial temporal power; ..." becoming "Clergy are present but operate at the
margins of civic life; ..." (4 under Minor, 1 under Suppressed), and the rest one to three each, every one a rung for
Minor or Suppressed.
| Town | Power | Share | Old word | New word | Description before | after |
|---|---|---|---|---|---|---|
| hamlet, germanic, forest, isolated (golden-master-v3, through the boundary) | Feudal Stewardship (the ruler) | 100 | Strong | Dominant | "A lord's steward administers the settlement; ..." | the same |
| city, germanic, plains, road (golden-master-v3, through the boundary) | Religious Authorities | 18 | Minor | Significant | "Clergy are present but operate at the margins of civic life; their moral authority is real but their political leverage is limited." | "The faith holds no office in the hall, but its moral authority is real and its word carries political weight here." |
| metropolis, `r2r-metropolis-3` (the bar5 law's corpus): A WORD FALLS | Religious Authorities | 17 | Significant | Minor | "Church holds substantial temporal power; tithes fund civic works and the clergy's opinion on appointments carries decisive weight." | "Clergy are present but operate at the margins of civic life; their moral authority is real but their political leverage is limited." |
### THE POWER-WORDS LANE (`lane/power-words-2026-12-05` at `66388e72d0`, read first, nothing merged, N-60 point 5 (c))
| Of that lane | Taken | Left, and why |
|---|---|---|
| the claims settled again after the words move (`powerWordsAtBirth.js` calls `settleClaimsToLabel`) | the idea, and the house names as it derives them (`nativeSemanticNames` over the native houses) | its call re-runs the whole settler, whose seat, warehouse and holder rules read no word and would move descriptions no word moved; here only the two label rules, only on moved seats |
| the conserve moved ahead of the readers (`conserveAheadOfReaders`) | nothing | it moves where every reader before the conservation reads, beyond the seven bounds; the measure above shows none of those readers stands stale but the noble faces |
| `powerWordsOfShares` / `withPowerWordsOfShares` (a second home for the relabel; loads, events, the players' page) | nothing | the one-table reset as held is the unit; loads, events and the printed figures are outside it |
| the two control re-picks of `81446f65f` | the seeds, offered for signing (above) | a re-pick is not this seat's to sign under bound (7) |
| the old save shape, the figures lane's guard, the held-key census row | nothing | outside the unit |
### SIGNED BY THE SEAT (N-96)
- (b) the second reading's home: `conserveSeatPower`, not the assembly step (two equal cures; this one adds no import to the
  assembly step and no name read). `assembleSettlement.js` changes one line, line count unchanged.
- (b) a rung written at a lower word stays beside a word that ROSE: the settler's own rule refuses only a claim a low word
  denies and never raises a rung; the original claim is not stored, so a raise is not the settler's to make. In the 525 the
  tail's clergy settler already lifts the one line it governs (17).
- (b) `seatOutranked`'s new control: the nearest seed of the same corpus, stress and tier.
### Named, not built (optional follow-ups)
- `castPowers.js :: nobleFacesAtStanding` raises a noble body's face to the band of the power's word at the coherence seam,
  before the conservation: 109 cards of the 525 now stand a band below their power's risen word. It moves a person's stored
  influence and figure, not a sentence: outside N-58 point 1 (a) as worded; a second reading there moves people's figures.
- A rung written at a lower word beside a word that rose (above).
- `economyReconciliation.powerLabelFor`, `neighbourFactions.powerLabelFor`: second spellings of the one table (ENGINE-CURE 18).

## ENGINE-CURE 19: CLOSE. HELD (no code pushed; the documents, the measures and the unit as a patch pushed)
### Resume plan, for a successor starting alone
1. Read the chair's ruling on this STOP (the record, entries naming ENGINE-CURE 19 or this lane).
2. `git apply docs/chair/2026-12-05/sixteenth/engine-cure/patches/ec19-unit-held.patch` on the lane's tip gives the whole
   unit. If the ruling signs the two re-picks, edit only `tests/generators/houseDescLateReRead.test.js` (KEEP
   `r2r-city-29` to `r2r-city-139`) and `tests/generators/stressLateReRead.test.js` (NEVER
   `r2s-insurgency-metropolis-1` to `r2s-insurgency-metropolis-3`), each with a line naming the ruling, and run both.
3. Run, one at a time: the four arms (table above); `node docs/chair/2026-12-05/sixteenth/engine-cure/tools/plants-ec19.mjs`
   (five plants, each red, files equal after); the tool both modes; the field proofs (both modes of
   `powerWordFields.measure.mjs`, and `lawCorpora.measure.mjs`, base and cure, then `powerWordFields.diff.mjs`); the
   readers' census `powerWordReaders.measure.mjs` (BIRTH=1). Expected: the figures above.
4. Commit by explicit paths (the three source files, the four test files, the two re-picked tests, STATE) and push by the
   refspec; the arms and the cure in one push.

## ENGINE-CURE 19: THE RULING ON THE STOP (the chair, by message, 00:52 UTC on 2026-12-14) AND THE UNIT PUSHED WHOLE
RULED: the two re-picks SIGNED as bound (5) signed its two; push the unit whole in one push. Built within the ruling's
bounds:
- (a) only each control's id moves; the predicate, the assertion and every other case stand letter for letter.
- (b) HOW EACH WAS CHOSEN (`tools/controlRepick.measure.mjs`, each test's own predicate, each corpus in its own order, made
  as the test makes it): `houseDescLateReRead` KEEP: `r2r-city-139` is the FIRST (and the only one) of `r2r-city-0` to
  `r2r-city-199` whose Merchant oligarchy prints "hold exclusive civic power" with no rival of standing.
  `stressLateReRead` NEVER: `r2s-insurgency-metropolis-3` is the FIRST of `r2s-insurgency-metropolis-0` upward whose
  insurgency summary is the plain line with no rival of standing (then 5, 15). Both are the power-words lane's own re-picks.
- (c) ONE PLANT EACH (`tools/plants-ec19.mjs` R-1, R-2), the new control in place: R-1 (the rival fact faulted, every power
  a rival) reds the KEEP case; R-2 (the strong line printed without a rival) reds the NEVER case (and LOST_IN_RESIZE);
  `rivalPower.js` and `stressNarrative.js` sha256 equal after.
- (d) one comment line at each re-pick says why the old control fell.
- The unit's named tests on the final tree: 12 files, 61 cases, green (the four arms, the four re-aimed or re-picked files,
  the held-key census, the name-reads register, the F31 ceiling, the conservation's own test).
`patches/ec19-unit-held.patch` is now history: the unit is on the lane as code.

## ENGINE-CURE 19: CLOSE. `ENGINE-CURE 19 BUILT` (the commit that carries this line)
### FOR THE OWNER'S SIGNING (all four, old beside new; the chair signed (5)'s two in the brief and the two re-picks at 00:52 UTC)
| File :: case | Old | New |
|---|---|---|
| `tests/components/defenseUnderworldLine.test.jsx` :: the premise | "Minor" (stale; share 18) | "Significant", the band of the share it stores |
| `tests/domain/facts/seatOutranked.test.js` :: the control | `r2s-under_siege-city-1` | `r2s-under_siege-city-4` |
| `tests/generators/houseDescLateReRead.test.js` :: KEEP | `r2r-city-29` | `r2r-city-139` |
| `tests/generators/stressLateReRead.test.js` :: NEVER | `r2s-insurgency-metropolis-1` | `r2s-insurgency-metropolis-3` |
The owner's table of bound (6) stands above (FOR THE OWNER). The 13 files red alike at base and cure stand as the lane's
own, named. Named, not built: the 109 noble faces under a risen word (ruled so, point 4).
### Resume plan
Nothing of the unit is left. The lane is read once by a reader before it is named to the joiner (not this seat's).

# ENGINE-CURE 20

## ENGINE-CURE 20: seat started (2026-12-14 02:32 UTC)
Seated by the nineteenth chair (session_01FbPLbd8Yzbwhf42pzargjB) for N-107 point 7 and N-108 point 6 (a): the reader's two
finds (ENGINE-CURE CHECK 1, `READ e8f0942f446e`), each a unit, red first; one measure beside them. The lane read by name at
`43fdbb56194d62747fe8f0836352e47b4cf7b3c5`, equal to HEAD; unshallowed; `npm ci` exit 0; the start file's sha256 matched
(`87c1511c...a667e`); the three push gates at the base 0, 0, 0. ENGINE-CURE 19's base figures taken as this seat's (COMMON
point 16 (d)); the record read again at `3a69e784d0` before this close (nothing newer names this seat beyond its seating).

## ENGINE-CURE 20: UNIT 1, THE SECOND READING MEETS A CLAIM IN EVERY FORM THE POWER STEP LEAVES IT IN. BUILT
THE GUARANTEE: where the conservation lowers a word, no stored claim the table refuses at the final word stands beside it, in
the council's form or in the form the seat's word has since given it.
THE MEASURE FIRST (the reader's probe, copied as `tools/fellAfterConserve.measure.mjs`, N=50, the 300 of the census's shape,
at the base): the reader's three exactly: `r2r-metropolis-35` The Commercial Circle 10 Minor ("... fund the hall."),
`r2r-metropolis-22` The Landed Bloc 12 Minor ("... the hall works alongside them ..."), `r2r-metropolis-43` The Guild Alliance
6 Suppressed ("... expect access to the hall in return."). Beside them one claim in its hall form under a word that fell and
does not deny it: `r2r-metropolis-31` Military/Guard 24, Strong to Significant ("Standing army ... the hall knows it."), the
arm's control.
THE CURE (`power/claimStanding.js`): `settleRungsToLabel` takes the forms a claim spelled whole is met in (the claim alone at
the power step, unchanged there); the second reading (`settleClaimsToFinalLabel`) hands it `formsAsLeft`: the claim, its seat
words' "hall" form (`SEAT_WORDS`), each with the warehouse cut, each with the holder's access clause cut
(`withoutSeatAccess`): the three later lines of `settleClaimsToLabel`, by their own text. No new sentence; no draw; nothing
read where no word moved.
### Red first, the plant (CONFIRMED)
| Arm | Base `43fdbb561` | Cure | Plant U1 (`tools/plants-ec20.mjs`: the forms not handed) |
|---|---|---|---|
| `tests/generators/claimsReadInHallForm.test.js` (new: powerDescClaimLabel's CLAIMS sliced from its own file, bar5's law1c and law1d, over the reader's three and the control, census shape) | RED: the CLAIMS law (2 rows) and the three rows; bar5's law and the control green | green | RED (the same cases) |
| `tests/generators/claimsReadAfterConserve.test.js` (5 cases added: hall form, warehouse cut, landed, access clause cut, a form beside a word that does not deny it) | RED (4 of 5; the fifth, a guard, green) | green | RED (the 4) |
`claimStanding.js` sha256 equal after the plant (`51aad28e89792f6b...`, the final tree).
### The field proof (CONFIRMED; `tools/census300.measure.mjs` new, `powerWordFields.measure.mjs`, `powerWordFields.diff.mjs`)
- The 300 of the census's shape: 3 towns move, 3 leaves, all `powerStructure.factions[].desc`, the reader's three:
  "Dominant commercial class at a trade nexus; they set prices, control warehousing, and fund the hall." to "Merchants with
  local reach; a consistent civic presence without yet being the dominant commercial voice." (r2r-metropolis-35);
  "Hereditary landowners whose land rights and military obligations are structurally embedded in governance here; the hall
  works alongside them, not over them." to "Hereditary landowners with genuine but not dominant feudal claims; they shape
  decisions at the margins more than they command them." (r2r-metropolis-22); "Established merchant community; fund civic
  works and expect access to the hall in return." to "Merchants with local reach; they trade here, but have little say in
  how the place is run." (r2r-metropolis-43). No word, no share, no other path.
- The 525: through the boundary byte-identical base and cure (`ab6062c0...`); as the golden master runs byte-identical
  (`f8a32fcc...`, ENGINE-CURE 19's figure).

## ENGINE-CURE 20: UNIT 2, AFTER A CHANGE OF RULING POWER THE WORD IS THE BAND OF THE SHARE. BUILT
THE GUARANTEE: after a change of ruling power, every power's stored word is the band of its stored share, the one-Dominant
rule after, and every stored sentence settled to a power's word is settled to the word then stored.
THE MEASURE FIRST (`tools/rulingEvent.measure.mjs`, new: the reader's towns made by the store's generate action, the event by
the store's own `applyEvent`, every target the composer offers, coup and election; the reader's sentence kinds after): at the
base, 8 of 13 targets leave the winner under its old word, under both causes (16 walks of 26), the reader's rows exactly; no
sentence kind fires (the words never move, so nothing reads them).
THE CURE (`domain/rulingPower.js :: transferRulingPower`, the one function both entrances call): after the transfer's own
rows, every power's word is set again from its share as stored by the one band table (`factions/powerBands.js ::
powerLabelOf`), the one-Dominant rule after (`keepOneDominant`), as the birth's conservation does; a row with no figure and
the old save shape keep what they have; a row whose word holds is not copied. WHERE A WORD MOVED, the clergy's two lines are
read as the births end: the births' tail settler (`settleClergyToFinalRoster`), then neither clergy line on the card of the
power that holds the seat (the births' `withholdAdvisoryFromHolder` takes both off it); the transfer names that power itself,
its winner (`factions/clergyLines.js :: settleClergyAfterTransfer`, new). The settler, its two lines and `LABEL_RANK` MOVED
VERBATIM from `generators/power/claimStanding.js` to the pure leaf `domain/factions/clergyLines.js` (imported back and
re-exported there), so the eager transfer reads them without the generator's tables. The event's own figures stand: +6 to
the winner, the rows the transfer keeps. No draw. No birth moves.
WHY ONLY THE CLERGY'S SETTLER, OF THE SECOND READING: the rungs act only at Minor or Suppressed and the underworld rule only
under a seat ranked above; this transfer only raises a word (the winner) or lowers a second Dominant to Strong, so by their own
rule neither can act after it (none fired in the 26 walks, base or cure).
### Red first, the plants (CONFIRMED)
| Arm `tests/domain/events/rulingPowerWordFollowsShare.test.js` (new, jsdom, the store's own actions) | Base | Cure | Plant |
|---|---|---|---|
| the 26 walks (13 targets, both causes) | green | green | |
| every word the band of its share, one-Dominant after | RED (16: the reader's 8 targets, both causes) | green | U2 (no word set): RED |
| the event's figures: winner +6, every other kept row's share unchanged | green | green | |
| the two laws (CLAIMS sliced from powerDescClaimLabel's file; law1c, law1d) | green | green | |
| the clergy's lines by their settler's predicate; none on the seat's holder whose word moved | green | green | U2c (words set, clergy not read): RED |
| undo, in canon, restores the roster whole (13) | green | green | |
`rulingPower.js` sha256 equal after both plants (`41ff9e0a860a1943...`, the final tree).
### The tool again, base beside cure (CONFIRMED)
| Over the 26 walks | Base | Cure |
|---|---|---|
| a word off its share's band (K1) | 16 | 0 |
| a commanding claim beside Minor or Suppressed (K2), a little-say line beside Significant or above (K4), the underworld's line against the seat (K5), the clergy's two lines against their predicate (K6), law1c and law1d | 0 each | 0 each |
| undo, in canon, roster whole | 13 of 13 | 13 of 13 |
| shares | 100 to 106 (coup; election with the form kept); 100 to 139, 134, 133 (election, form reshaped: the deposed house added) | the same, to the digit |
Moved on the cure, beside the base: the 16 words, and ONE SENTENCE IN TWO WALKS (the metropolis, Religious Authorities take
the seat, by coup and by election: their word Minor to Significant; the margins line, which would stand beside Significant
on the power that now holds the seat, comes off their card).
### The field proof (CONFIRMED): no birth moves by unit 2
On the final tree (both units, the leaf moved): the 525 through the boundary `ab6062c0...` and as the golden master runs
`f8a32fcc...`, both equal to the base; the 300 equal to unit 1's alone (`9c9b2bc7...`).

## ENGINE-CURE 20: THE NAMED TESTS, BASE BESIDE CURE (CONFIRMED)
The set by ENGINE-CURE 19's rule: every test file naming a touched module or function (`claimStanding`, `rulingPower.js`,
`transferRulingPower`, `CHANGE_RULING_POWER`, `settleClergyToFinalRoster`, `factions/powerBands`, `clergyLines`,
`settleClaimsToFinalLabel`, `conserveSeatPower`: 94 files), the source-scanning guards (`factionNamePrecedenceScan`,
`observedShapeReaders`, `observedShapeBaseline`, `presumedThings`, `presumptionClasses`, `writerReach`, `namesInSentences`,
`proseWiringCensus`, `couplingInclusion`, `powerKindNameReads`, `factHomesLazy`, `engineCoreLazyEdge`, `engineWorkerDomFree`)
and ENGINE-CURE 19's re-aimed five: 108 files, 2,145 cases, one run on the cure; every red file run again on the base worktree.
| File | Base | Cure | Reading |
|---|---|---|---|
| `tests/architecture/powerKindNameReads.test.js` | green | red at first (the leaf's `f.faction !== holder`, a new name read) | CURED IN THE UNIT: the winner's row is handed by identity, no name is read; green |
| `tests/lint/presumedThings.walker.test.js` | green | red at first (the margins line moved file) | the register's row re-keyed to the leaf (SIGNED BY THE SEAT); green |
| `tests/lint/observedShapeReaders.walker.test.js` | RED, 3 cases | RED, the same 3, failure text identical line for line | the lane's own |
| `tests/lint/proseWiringCensus.walker.test.js` | RED, 9 | RED, the same 9 | the lane's own (ENGINE-CURE 19's list) |
| `tests/lint/writerReach.walker.test.js` | RED, 1 | RED, the same 1 | the lane's own (ENGINE-CURE 19's list) |
| every other file of the set | green | green | |

## ENGINE-CURE 20: SIGNED BY THE SEAT (N-96)
- (a) `tests/lint/presumedThings.widened.register.json`: the margins line's row ("clergy", "after-base: close-true", hash
  `0b709a73d26a9ccb`) re-keyed from `src/generators/power/claimStanding.js` to `src/domain/factions/clergyLines.js`, the
  leaf it moved to verbatim. Old: under claimStanding.js. New: under clergyLines.js. Nothing else of the register moves.
- (b) THE FORMS UNIT 1 READS: the brief's "every form the seat's word gives it" read as "as the power step leaves it": the
  seat's "hall" words, and with them the warehouse cut and the holder's access clause, the two other lines that rewrite a
  claim after the rungs in `settleClaimsToLabel`. The cheaper reading (the hall alone) leaves "they set prices and fund the
  hall." and the access clause's cut form unread beside a lowered word.
- (b) UNIT 2's HOME: `transferRulingPower`, the one function the event (`events/mutateWorld.js :: changeRulingPower`) and
  the world pulse's coup both call, so a change of ruling power sets its words however it is made; the pulse is behind the
  Realm's closed door and was not walked.
- (b) UNIT 2's SENTENCE HALF: of the births' second reading, only the clergy's settler runs after the transfer, on moved rows,
  then the births' holder rule for the two clergy lines on the winner's row (the measure's one moved sentence). The rungs and
  the underworld rule cannot act on a word this transfer moves (above). The other two choices weighed: the settler alone
  writes "The faith holds no office in the hall" on the power that has just taken the seat; nothing leaves "at the margins of
  civic life ... leverage is limited" beside Significant on that power.
- (b) THE CLERGY'S SETTLER MOVED TO A LEAF (`domain/factions/clergyLines.js`), verbatim, with its two lines and `LABEL_RANK`;
  `claimStanding.js` imports them back and re-exports the settler, so every caller and test reads it where it read it. Why: the
  transfer is on the first paint, and `claimStanding.js` brings the generator's tables.

## ENGINE-CURE 20: FOR THE JOINER (the second, small merge after merge 16 at `43fdbb56194d`)
Every file this seat changed after its predecessor's close, all on this lane's commits after `43fdbb56194d`:
- source: `src/generators/power/claimStanding.js` (unit 1; the clergy lines moved out), `src/domain/rulingPower.js` (unit 2),
  `src/domain/factions/clergyLines.js` (NEW, unit 2's leaf)
- tests: `tests/generators/claimsReadInHallForm.test.js` (NEW), `tests/generators/claimsReadAfterConserve.test.js` (5 cases
  added), `tests/domain/events/rulingPowerWordFollowsShare.test.js` (NEW), `tests/lint/presumedThings.widened.register.json`
  (one row re-keyed)
- documents and tools under `docs/chair/2026-12-05/sixteenth/engine-cure/`: `STATE.md`; `tools/plants-ec20.mjs`,
  `tools/rulingEvent.measure.mjs`, `tools/census300.measure.mjs`, `tools/fellAfterConserve.measure.mjs` (all NEW)
No golden, snapshot, manifest, lock file or stored figure is touched.

## ENGINE-CURE 20: FOR THE OWNER (each the owner's to strike), old beside new
| Town, road | Power | Share | Word before | after | Sentence before | after |
|---|---|---|---|---|---|---|
| `r2r-metropolis-35`, Create (census shape) | The Commercial Circle | 10 | Minor | Minor | "Dominant commercial class at a trade nexus; they set prices, control warehousing, and fund the hall." | "Merchants with local reach; a consistent civic presence without yet being the dominant commercial voice." |
| `r2r-metropolis-22`, Create | The Landed Bloc | 12 | Minor | Minor | "Hereditary landowners whose land rights and military obligations are structurally embedded in governance here; the hall works alongside them, not over them." | "Hereditary landowners with genuine but not dominant feudal claims; they shape decisions at the margins more than they command them." |
| `r2r-metropolis-43`, Create | The Guild Alliance | 6 | Suppressed | Suppressed | "Established merchant community; fund civic works and expect access to the hall in return." | "Merchants with local reach; they trade here, but have little say in how the place is run." |
| Town, Make Changes, the seat to Religious Authorities (coup, election) | Religious Authorities | 29 | Significant | Strong | unchanged | unchanged |
| City, the seat to Military/Guard (both) | Military/Guard | 26 | Significant | Strong | unchanged | unchanged |
| City, the seat to Merchant Guilds (both) | Merchant Guilds | 25 | Significant | Strong | unchanged | unchanged |
| City, the seat to Noble Families (both) | Noble Families | 21 | Minor | Significant | unchanged | unchanged |
| Metropolis, the seat to Merchant Guilds (both) | Merchant Guilds | 22 | Minor | Significant | unchanged | unchanged |
| Metropolis, the seat to Military/Guard (both) | Military/Guard | 22 | Minor | Significant | unchanged | unchanged |
| Metropolis, the seat to Religious Authorities (both) | Religious Authorities | 21 | Minor | Significant | "Clergy are present but operate at the margins of civic life; their moral authority is real but their political leverage is limited. The arcane orders are present but operate in the clergy's shadow. Questions of what is sanctioned magic and what is heresy remain deliberately unresolved." | "The arcane orders are present but operate in the clergy's shadow. Questions of what is sanctioned magic and what is heresy remain deliberately unresolved." |
| Metropolis, the seat to The Mages' Compact (both) | The Mages' Compact | 11 | Suppressed | Minor | unchanged | unchanged |
(The first three rows' words were set by ENGINE-CURE 19's conservation and stand; the later rows' shares are after the event's +6.)
No new sentence: every line above is one the engine already writes, or a line taken off as the births take it off.

## ENGINE-CURE 20: FOR THE OWNER'S SIGNING (COMMON point 8: a size that rises; no ceiling changed; every test below is red alike at the base)
| Figure | Test that holds it | Base `43fdbb561` | Cure | Ceiling (unchanged, already exceeded at the base) |
|---|---|---|---|---|
| first-paint static closure, raw | `tests/build/vendorPdfLazy.test.js` (`VERIFY_DIST=1`) | 1,225,691 B | 1,226,847 B (+1,156) | 1,175,492 |
| the same, gzip | the same | 392,279 B | 392,690 B (+411) | 373,999 |
| the same, Brotli | the same | 328,822 B | 329,117 B (+295) | 313,994 |
| the generation worker bundle | `tests/build/generationWorkerLazy.test.js` | 2,766,831 B | 2,767,073 B (+242) | 2,579,708 |
The first-paint bytes are unit 2's: the transfer is on the first paint, and it now carries the one band table
(`factions/powerBands.js`) and the clergy's leaf. Both builds by `npm run build` in this container, the base in a worktree at
the base. The other three red cases of those files ("the engine chunk still exists ... and remains large" among them) are red
alike at the base and the cure.

## ENGINE-CURE 20: NAMED, NOT BUILT (optional follow-ups)
- The births' holder rule withholds every "little say" line (and the arcane advisory) from the seat-holder's card; after a
  change of ruling power only the clergy's two lines are taken off the winner, where its word moved. A winner whose card
  carries another such line keeps it, as at the base (none printed beside Significant or above in the 26 walks). Settled to the
  seat, not to a word: outside N-107 point 7 (b) as worded.
- The shares' total after an election that keeps the deposed house (133 to 139): measured, sent, the chair's to rule apart.
- The world pulse's coup and treaty successions call the same `transferRulingPower`, so they set words too; behind the
  Realm's closed door, not walked.
- A rung written for a lower word beside a word the event raised: the named kind of ENGINE-CURE 19, as at birth.

## ENGINE-CURE 20: CLOSE. `ENGINE-CURE 20 BUILT` (the commit that carries this line)
Both units built, red first, each with its plant; the measure sent. The lane's own reds stand as named. The chair's ruling of
02:58 UTC orders a THIRD UNIT; it is left whole as a resume plan (the section below).
### Resume plan, for a successor starting alone
First the third unit (the section below). Nothing of the two built units is left. To check them: run, one at a time, the eight files of the final arms (`claimsReadInHallForm`,
`claimsReadAfterConserve`, `rulingPowerWordFollowsShare`, `powerDescClaimLabel`, `bar5PowersStanding`,
`powerWordBandOfStoredShare`, `powerKindNameReads`, `presumedThings.walker`: 80 cases green); `node
docs/chair/2026-12-05/sixteenth/engine-cure/tools/plants-ec20.mjs` (U1, U2, U2c each red, files equal after);
`tools/rulingEvent.measure.mjs` (26 walks: every kind 0, undo 13 of 13); `tools/census300.measure.mjs` and both modes of
`powerWordFields.measure.mjs` against a base worktree, then `powerWordFields.diff.mjs` (the 3 rows; the 525 byte-identical).
If the chair overrules the clergy reading, the one call is `rulingPower.js :: settleClergyAfterTransfer(...)` (plant U2c's
anchor). The sizes above wait on the owner's signing.

## ENGINE-CURE 20: THE CHAIR'S RULING OF 02:58 UTC (N-110 point 7), READ AT THE CLOSE: A THIRD UNIT, LEFT AT THIS SEAT'S LINE
THE ONE LINE: A MAKER REACHES IT AT LAUNCH. A change of ruling power is the event composer's ("Make Changes") on a saved
settlement's page in edit mode; the composer is behind none of the four doors (`src/lib/underDevelopment.js :: DOOR`: realm,
custom content, share maps, share campaign), and the reader walked it as a person reaches it (ENGINE-CURE CHECK 1's road
table). So the ruling's THIRD UNIT is owed: the shares after the event cured at the source by the rule the players' relabel
uses, red first, no print file touched. NOT BUILT HERE: this seat is at its line (COMMON point 11).
### Resume plan for the third unit, for a successor starting alone
1. The rule: `src/domain/display/printedFigures.js` (the players' relabel: each share by the largest remainder over the rows,
   floor(w*100/S), the remainder w*100 mod S, a tie to the earlier row; whole numbers summing to 100; a row with no finite
   figure keeps none). Read it whole; find whether its share function is exported alone, and whether importing it into
   `src/domain/rulingPower.js` (on the first paint) pulls more than that leaf (`printedFigures.js` imports `powerBands.js`).
2. The source: `rulingPower.js :: transferRulingPower`, in the block ENGINE-CURE 20 added (`const rosterFactions = ...`): take
   the shares of `transferred` to 100 by that rule BEFORE the words are set again (the words then follow the new shares by
   unit 2's own lines, unchanged). The winner's +6 and the rows the transfer keeps stay the transfer's; only the
   renormalisation is added.
3. Red first: extend `tests/domain/events/rulingPowerWordFollowsShare.test.js` with "the shares total 100 after the event"
   (red at the lane's tip: 106; 139, 134, 133 after an election that reshapes the form), and re-aim its case "the event's own
   figures stand" by the test's own predicate (the winner's share is the largest-remainder share of before+6, every other
   kept row's the largest-remainder share of its own): list it under SIGNED BY THE SEAT. One plant (the renormalisation taken
   out), the file's sha256 equal after (`tools/plants-ec20.mjs` is the runner to copy).
4. Measure: `tools/rulingEvent.measure.mjs` base beside cure (every share, word and sentence of the 26 walks, old beside new,
   for the owner); the 525 and the 300 byte-identical (no birth moves: the transfer is not on the birth road); the
   first-paint figures again with `VERIFY_DIST=1` after `npm run build` (unit 2's are listed for signing above).
5. Watch: a test of the world pulse or of an election that pins a share after a transfer (`grep -rl transferRulingPower
   tests`: 30 files; run all by name, base beside cure).
6. THE CHAIR'S MESSAGE OF 02:58 UTC (received at this close) adds, binding: the arm's red-first predicate over the 13 targets,
   both causes: before the cure the totals measured here; after it each total is a hundred, THE ORDER OF THE POWERS IS
   UNCHANGED, NONE IS ADDED OR DROPPED beyond what the event itself adds, and NO SHARE IS NOUGHT THAT WAS NOT. A STOP, one
   line: if any reader of the stored shares depends on the total as the event leaves it today, or if the cure would move a
   golden of births (it should move none). A stored figure of an event's own test that moves is the successor's to move and to
   list under SIGNED BY THE SEAT, old beside new. No print file is touched (other lanes write those tabs). The page this
   cures above all: the Summary's bar, legend and copy text, which print "N%" against the sum.

# ENGINE-CURE 21

## ENGINE-CURE 21: seat started (2026-12-14, seated after 03:41 UTC)
Seated by the nineteenth chair (session_01FbPLbd8Yzbwhf42pzargjB) for N-110 point 7 and N-112 point 4 (b): ONE UNIT, AFTER A
CHANGE OF RULING POWER THE POWERS' STORED SHARES TOTAL A HUNDRED. The lane read by name at
`efc5503d96ca59ad6bda3b518873f3f5e7d88d61`, equal to HEAD; unshallowed; `npm ci` exit 0; the start file's sha256 matched
(`06b0e74c...bf0`); the three push gates at the base 0, 0, 0. The start file and ENGINE-CURE 20's resume plan for the third unit
agree; the start file adds the first paint measured both ways (not yet run: see the STOP).

## ENGINE-CURE 21: THE MEASURE FIRST (CONFIRMED, executed here)
- STOP (1), a reader that depends on the total as the event leaves it: NONE. The readers that sum the stored shares divide by
  the sum (`pdf/lib/viewModel.js`, `worldPulse/settlementPolitics.js`, `factionPowerShare.js`, `SummaryTab.jsx`'s note) or
  expect a hundred (`generators/generationReceiptJudgments.js`); `powerStateProse.js :: governingSharePoolKey` compares the
  seat with the rest, a ratio.
- The 26 walks at the base (`tools/rulingEvent.measure.mjs`): the totals ENGINE-CURE 20 measured, to the digit: 106 after a
  coup and after an election that keeps the form; 139 (town), 134 (city), 133 (metropolis) after an election that reshapes it.
- First paint at the base, built here (`npm run build`, `VERIFY_DIST=1 tests/build/vendorPdfLazy.test.js`): 1,226,858 raw,
  392,723 gzip, 329,094 Brotli (ENGINE-CURE 20 measured 1,226,847 raw in its container; this seat's figures are read against
  its own build).

## ENGINE-CURE 21: THE UNIT, BUILT IN THE TREE AND HELD (A STOP), NOT PUSHED AS CODE
THE CURE (`src/domain/rulingPower.js :: transferRulingPower`): before the words are set again, the roster the transfer writes is
taken to a hundred by `display/printedFigures.js :: sharesOfPrinted(transferred, 'power')` (imported: option A of the first
paint's two); a roster the rule cannot read is left as written; a row whose share holds is not copied. THE ARM
(`tests/domain/events/rulingPowerWordFollowsShare.test.js`): a new case (the total a hundred; the order; no row added or dropped
beyond the event's own; no share nought that was not) and the case "the event's own figures stand" re-aimed by its own predicate
(each row's share is the largest-remainder share of the figure the transfer writes). Both held as
`ENGINE-CURE-21-unit.patch` beside this file.
| Case | Base `efc5503d9` | Cure (option A) |
|---|---|---|
| the total a hundred, the order, the rows, no nought (new) | RED (26: every walk's total) | RED (18 rows: ties, below) |
| the event's own figures, taken to a hundred (re-aimed) | RED (149 rows) | green |
| the clergy's two lines by their settler's predicate (ENGINE-CURE 20's) | green | RED (6 walks) |
| every other case of the file | green | green |

THE STOP (sent to the chair): TAKING THE SHARES TO A HUNDRED LOWERS WORDS, 37 OF THEM over the 26 walks (every row but the
winner shrinks: Significant to Minor, Strong to Significant, Minor to Suppressed). ENGINE-CURE 20 read only the clergy's settler
after the transfer BECAUSE "this transfer only raises a word"; that premise no longer holds. Measured on the cure: K1, K2, K4,
K5, law1c, law1d all 0; K6 fires 6 times, the city's Religious Authorities (18 Significant to 17 Minor, or 14 after the
election that reshapes the form) keep "The faith holds no office in the hall, but its moral authority is real and its word
carries political weight here." beside Minor, below the seat: the settler turns the margins line to the weight line, never back.
THE ORDER, a reading for the chair: whole shares summing to a hundred merge near figures (19 and 18 of 134 both 14; 11 and 10
of 106 both 10) and split equal ones by the rule's own tie (27 and 27 of 133: the seat 21, the deposed house 20). No power
falls below one it stood above. The strict reading cannot hold under the rule the brief names.

## ENGINE-CURE 21: RESUME PLAN (for this seat after the chair's word, or a successor starting alone)
1. `git apply docs/chair/2026-12-05/sixteenth/engine-cure/ENGINE-CURE-21-unit.patch` on the lane's tip (the unit as held).
2. Build what the chair rules on the STOP (the clergy's line after a lowered word; the order's predicate), red first, one plant
   (the renormalisation out: anchor `const shares = sharesOfPrinted(transferred, 'power');`), the file's sha256 equal after.
3. The first paint both ways (option A, the import; option B, the rule's lines in a leaf both files read), take the smaller;
   the 525 and the 300 byte-identical; the named tests of every touched file base beside cure (`grep -rl transferRulingPower
   tests`); then the close as the start file orders it.

## ENGINE-CURE 21: THE CHAIR'S RULING OF 04:19 UTC ON THE STOP, AND THE UNIT BUILT
THE RULING: (1) the cheapest cure as worded: a moved card that carries the weight line and is no longer weighty by the settler's
own predicate takes the margins line again; the rungs and the underworld rule on a lowered word NAMED, NOT BUILT; ENGINE-CURE
20's clergy case re-aimed to hold the truth both ways, signed by the seat. (2) THE ORDER IS "NONE FALLS BELOW ONE IT STOOD
ABOVE": equal shares may split by the rule's tie, the seat first; near shares may merge; the reading written into the guard.
THE CURE, WHOLE: (a) `src/domain/rulingPower.js :: transferRulingPower`: before the words are set, the roster the transfer writes
is taken to a hundred by the largest remainder (`sharesOfPrinted(transferred, 'power')`); a roster the rule cannot read is left
as written. (b) `src/domain/factions/clergyLines.js :: settleClergyAfterTransfer`: the settler's way back, on moved cards only.
(c) THE RULE'S LEAF (option B of the first paint): `sharesOfPrinted` and its `WHOLE` moved VERBATIM from
`src/domain/display/printedFigures.js` to the new pure leaf `src/domain/display/wholeShares.js` (no imports), imported back and
re-exported there, so every reader reads it where it read it. No new sentence; no draw; no birth moves.
### Red first, the plants (CONFIRMED; `tools/plants-ec21.mjs`, new)
| Arm `tests/domain/events/rulingPowerWordFollowsShare.test.js` | Base `efc5503d9` | The held patch | Cure | Plant S1 (shares not taken) | Plant S1c (no way back) |
|---|---|---|---|---|---|
| the total a hundred; none falls below one it stood above; the rows; no nought (new) | RED (26 totals) | green under the ruled order | green | RED | green |
| the event's own figures, taken to a hundred (re-aimed) | RED (149 rows) | green | green | RED | green |
| the clergy's two lines, both ways (re-aimed) | RED (the way back never walked) | RED (K6, 6 walks) | green | RED | RED |
| the other four cases | green | green | green | green | green |
Both files' sha256 equal after the plants: `rulingPower.js` `567f3d0a57d9626e...`, `clergyLines.js` `24dc59202c35e018...`.
### The tool again, the 26 walks, base beside cure (CONFIRMED; `tools/rulingEvent.measure.mjs`)
| Over the 26 walks | Base | Cure |
|---|---|---|
| the total | 106 (18 walks); 139, 134, 134, 133 x5 (elections that reshape the form) | 100 in all 26 |
| K1, K2, K4, K5, law1c, law1d | 0 | 0 |
| K6 (the clergy's two lines against their predicate) | 0 | 0 (6 at the held patch) |
| undo, in canon, roster whole | 13 of 13 | 13 of 13 |
| words that fall | 0 | 37 (the table for the owner) |
### The field proof (CONFIRMED): no birth moves
The 525 through the boundary `ab6062c04598718d...`, as the golden master runs `f8a32fcc793f1a48...`, the 300 `9c9b2bc703d828c5...`:
each equal to ENGINE-CURE 20's figure (COMMON point 16 (d)).
### The named tests, base beside cure (CONFIRMED)
Every test file naming `transferRulingPower`, `CHANGE_RULING_POWER`, `clergyLines`, `settleClergyAfterTransfer`,
`printedFigures`, `sharesOfPrinted` or `wholeShares`, and the guards (ENGINE-CURE 20's list, every architecture, lint and build
file naming `rulingPower` or `domain/display/`): 116 files, 2,584 cases, on the base worktree and on the final tree. The same 21
cases red at both, failure text identical line for line (the lane's own: `layerBoundaries` 1, `silentFamilyRenders` 1,
`factLayers` 1, `negativeAssertionAnchor` 1, `observedShapeReaders` 3, `proseComposed` 1, `proseWiringCensus` 9,
`sovereigntyLightingContract` 1, `tuningRegister` 2, `writerReach` 1). Red on the cure at first and re-aimed (below): 8 cases
in 6 files; green after.

## ENGINE-CURE 21: SIGNED BY THE SEAT (N-96)
- (a) `tests/domain/seat/seatTransfer.test.js`, (7) and (12): 37 recorded digests re-recorded by each arm's own `digest` on the
  cure (15 in (7), 22 in (12)), each block noted. Why: the transfer takes its shares to a hundred. MEASURED FIRST: every result the
  file digests, base beside cure, leaf by leaf (99 results): the only leaves that move are the rows' `power`, and 4 rows of the
  pulse's causal log (its `ruling_authority` shift, which read the seat's inflated figure: 45 to 54 at the base, no shift on the cure).
- (a) `tests/domain/rulingPower.test.js`: the winner 36 to 25 (36 of 144, taken to a hundred); the clamp's case 100 to 48 (100 of
  208; an unclamped 103 reads 49, so the clamp still shows).
- (a) `tests/domain/warMachineObeysPolitics.test.js`: `45 + 6` to 46 (51 of 111). The pulse's road, behind the Realm's door.
- (a) `tests/generators/densityLaw.test.js`: the deposed house's figure 40 to 28 (the seat's figure, taken to a hundred with
  the roster it now stands in); its category, modifiers and id assertions unchanged.
- (a) `tests/domain/occupationLiberationUninstall.test.js`: the disarmed Guard 8 to 5, the lift's restore 27 to `Math.round(5 /
  0.3)` (17). The lift inverts the factor on the figure it finds; beside the merchants it stands as before (27 beside 16 at the
  base, 17 beside 10 on the cure). The pulse's conquest, behind the Realm's door.
- (a) `tests/domain/powerKindKeepsOnRename.test.js`: a row is known by its category and its born figure (`rawPower`), not its
  word (the word follows the share; its premise was the stale word).
- (b) the arm's two re-aims as ruled (the event's figures; the clergy's lines both ways, with a floor that the way back is walked);
  the order's guard worded as ruled.
- (b) THE FIRST PAINT, both ways measured (the start file's stop (3)), the smaller taken: option B, the leaf.
- (b) The five test files above were read at the cases moved, not whole (each runs to hundreds or thousands of lines; the line).

## ENGINE-CURE 21: FOR THE JOINER (the one merge after merge 16 at `43fdbb56194d`)
Every file changed on this lane after `43fdbb56194d` (ENGINE-CURE 20's two units and this unit):
- source: `src/generators/power/claimStanding.js` (EC20), `src/domain/rulingPower.js` (EC20, EC21),
  `src/domain/factions/clergyLines.js` (EC20 NEW, EC21), `src/domain/display/printedFigures.js` (EC21: the rule moved out),
  `src/domain/display/wholeShares.js` (EC21 NEW)
- tests: `tests/generators/claimsReadInHallForm.test.js` (EC20 NEW), `tests/generators/claimsReadAfterConserve.test.js` (EC20),
  `tests/domain/events/rulingPowerWordFollowsShare.test.js` (EC20 NEW, EC21), `tests/lint/presumedThings.widened.register.json`
  (EC20), `tests/domain/rulingPower.test.js`, `tests/domain/seat/seatTransfer.test.js`, `tests/domain/warMachineObeysPolitics.test.js`,
  `tests/generators/densityLaw.test.js`, `tests/domain/occupationLiberationUninstall.test.js`,
  `tests/domain/powerKindKeepsOnRename.test.js` (EC21)
- documents and tools under `docs/chair/2026-12-05/sixteenth/engine-cure/`: `STATE.md`, `ENGINE-CURE-21-unit.patch` (the held
  state, superseded by the commit), `tools/plants-ec20.mjs`, `tools/rulingEvent.measure.mjs`, `tools/census300.measure.mjs`,
  `tools/fellAfterConserve.measure.mjs`, `tools/plants-ec21.mjs` (all NEW)
No golden, snapshot, manifest, lock file or stored figure of births is touched.

## ENGINE-CURE 21: FOR THE OWNER (each the owner's to strike), the words that fall, old beside new
Every walk's shares now total a hundred, so every power but the winner gives a little of its share back, and 37 words fall to the
band their share reads. The share is before the event (the event's +6 to the winner left aside) and after; beside ENGINE-CURE
20's table, whose raised words stand (their shares now read after the taking to a hundred).
| Walk (the reader's towns) | Power | Share | Word before | Word after |
|---|---|---|---|---|
| town, coup, the seat to Merchant Guilds | Craft Guilds | 18 -> 17 | Significant | Minor |
| town, coup, the seat to Religious Authorities | Craft Guilds | 18 -> 17 | Significant | Minor |
| town, coup, the seat to Craft Guilds | Merchant Guilds | 26 -> 24 | Strong | Significant |
| town, election, the seat to Merchant Guilds | Craft Guilds | 18 -> 17 | Significant | Minor |
| town, election, the seat to Religious Authorities | Town Council | 33 -> 24 | Strong | Significant |
| town, election, the seat to Religious Authorities | Merchant Guilds | 26 -> 18 | Strong | Significant |
| town, election, the seat to Religious Authorities | Craft Guilds | 18 -> 13 | Significant | Minor |
| town, election, the seat to Craft Guilds | Merchant Guilds | 26 -> 24 | Strong | Significant |
| city, coup, the seat to Military/Guard | Religious Authorities | 18 -> 17 | Significant | Minor | (the clergy line, below)
| city, coup, the seat to Merchant Guilds | Religious Authorities | 18 -> 17 | Significant | Minor | (the clergy line, below)
| city, coup, the seat to Noble Families | Religious Authorities | 18 -> 17 | Significant | Minor | (the clergy line, below)
| city, election, the seat to Military/Guard | City Council | 28 -> 21 | Strong | Significant |
| city, election, the seat to Military/Guard | Merchant Guilds | 19 -> 14 | Significant | Minor |
| city, election, the seat to Military/Guard | Religious Authorities | 18 -> 14 | Significant | Minor | (the clergy line, below)
| city, election, the seat to Merchant Guilds | Religious Authorities | 18 -> 17 | Significant | Minor | (the clergy line, below)
| city, election, the seat to Religious Authorities | City Council | 28 -> 21 | Strong | Significant |
| city, election, the seat to Religious Authorities | Military/Guard | 20 -> 15 | Significant | Minor |
| city, election, the seat to Religious Authorities | Merchant Guilds | 19 -> 14 | Significant | Minor |
| city, election, the seat to Noble Families | Religious Authorities | 18 -> 17 | Significant | Minor | (the clergy line, below)
| metropolis, coup, the seat to Merchant Guilds | Arcane Orders | 10 -> 9 | Minor | Suppressed |
| metropolis, coup, the seat to Military/Guard | Arcane Orders | 10 -> 9 | Minor | Suppressed |
| metropolis, coup, the seat to Religious Authorities | Arcane Orders | 10 -> 9 | Minor | Suppressed |
| metropolis, coup, the seat to Noble Houses | Arcane Orders | 10 -> 9 | Minor | Suppressed |
| metropolis, election, the seat to Merchant Guilds | Arcane Orders | 10 -> 9 | Minor | Suppressed |
| metropolis, election, the seat to Military/Guard | Grand Merchant Oligarchy | 27 -> 20 | Strong | Significant |
| metropolis, election, the seat to Military/Guard | Noble Houses | 11 -> 8 | Minor | Suppressed |
| metropolis, election, the seat to Military/Guard | Arcane Orders | 10 -> 8 | Minor | Suppressed |
| metropolis, election, the seat to Religious Authorities | Grand Merchant Oligarchy | 27 -> 20 | Strong | Significant |
| metropolis, election, the seat to Religious Authorities | Noble Houses | 11 -> 8 | Minor | Suppressed |
| metropolis, election, the seat to Religious Authorities | Arcane Orders | 10 -> 8 | Minor | Suppressed |
| metropolis, election, the seat to Noble Houses | Grand Merchant Oligarchy | 27 -> 20 | Strong | Significant |
| metropolis, election, the seat to Noble Houses | Arcane Orders | 10 -> 8 | Minor | Suppressed |
| metropolis, election, the seat to Arcane Orders | Grand Merchant Oligarchy | 27 -> 20 | Strong | Significant |
| metropolis, election, the seat to Arcane Orders | Noble Houses | 11 -> 8 | Minor | Suppressed |
| metropolis, election, the seat to The Mages' Compact | Grand Merchant Oligarchy | 27 -> 20 | Strong | Significant |
| metropolis, election, the seat to The Mages' Compact | Noble Houses | 11 -> 8 | Minor | Suppressed |
| metropolis, election, the seat to The Mages' Compact | Arcane Orders | 10 -> 8 | Minor | Suppressed |
THE ONE SENTENCE THAT MOVES (the six rows marked): the city's Religious Authorities, "The faith holds no office in the hall, but
its moral authority is real and its word carries political weight here." to "Clergy are present but operate at the margins of
civic life; their moral authority is real but their political leverage is limited." (both lines the engine already writes).

## ENGINE-CURE 21: FOR THE OWNER'S SIGNING (COMMON point 8: a size that rises; no ceiling changed; red alike at the base)
| Figure | Test that holds it | Base `efc5503d9` (built here) | Cure (option B, taken) | Option A (the import, not taken) | Ceiling |
|---|---|---|---|---|---|
| first-paint static closure, raw | `tests/build/vendorPdfLazy.test.js` (`VERIFY_DIST=1`) | 1,226,858 B | 1,227,645 B (+787) | 1,228,346 (+1,488) | 1,175,492 |
| the same, gzip | the same | 392,723 B | 392,956 B (+233) | 393,163 (+440) | 373,999 |
| the same, Brotli | the same | 329,094 B | 329,401 B (+307) | 329,529 (+435) | 313,994 |
| the generation worker bundle | `tests/build/generationWorkerLazy.test.js` | 2,767,073 B | 2,767,073 B (unchanged) | the same | 2,579,708 |

## ENGINE-CURE 21: NAMED, NOT BUILT (optional follow-ups)
- The rungs (a commanding claim at Minor or Suppressed) and the underworld rule after a word the transfer lowers (the chair's
  ruling): neither fired in the 26 walks.
- The pulse's causal `ruling_authority` shift reads the seat's figure; on the cure a transfer no longer inflates it (above).
  Behind the Realm's door.
- A card whose word holds but whose share falls below the seat's keeps its clergy line as the births left it (the way back reads
  moved cards only, as ruled).

## ENGINE-CURE 21: CLOSE. `ENGINE-CURE 21 BUILT` (the commit that carries this line)
### Resume plan, for a successor starting alone
Nothing of the unit is left. To check it: run the seven files of the arm and the re-aims (`rulingPowerWordFollowsShare`,
`rulingPower`, `seatTransfer`, `warMachineObeysPolitics`, `densityLaw`, `occupationLiberationUninstall`,
`powerKindKeepsOnRename`: 314 cases green); `node docs/chair/2026-12-05/sixteenth/engine-cure/tools/plants-ec21.mjs` (S1, S1c
each red, files equal after); `tools/rulingEvent.measure.mjs` (26 totals 100, every kind 0, undo 13 of 13). The sizes above and
ENGINE-CURE 20's wait on the owner's one signing. The named follow-ups are the chair's to order.
