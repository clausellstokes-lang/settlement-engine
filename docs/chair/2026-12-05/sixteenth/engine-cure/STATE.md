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
