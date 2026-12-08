# ENGINE CHECK 4 — state (a reader seat of the seventeenth chair; branch `lane/engine-check-4-2026-12-08`)

Seat: ENGINE CHECK 4 (E4), a reader. Its whole work is guarantee 2 of the start file, "THE SERVICE AT ITS LIMITS (the
real handler)", clause by clause; guarantee 1, the measure and guarantee 3 are other seats'. It reads by execution and
changes no source and no test. Start file: `docs/chair/2026-12-08/seventeenth/prompts/START-ENGINE-CHECK-2.txt` on
`lane/chair-2026-11-08` (record tip read: 445ee4203c), read with "ENGINE CHECK 4" for "ENGINE CHECK 2", with its seating
prompt (newer; it wins where they differ). CONFIRMED = executed in this seat; READ = read in the code, not run.
Hours from `date -u`. Times and sizes are of this container, never of the live site. A way past a limit, and what the
service keeps beyond its header, go to the chair BY MESSAGE ONLY (rule 13): this file says the word, the counts and the
method.

## STATE 1 (written 2026-12-08 19:22 UTC): the tree, the stand-in, clause (i)

### The tree read (CONFIRMED)
- This branch was made at cc86fe3d01 (ENGINE CHECK 2's tip; the join 1aeee92d6a and its two STATE commits) and carries
  only files under this folder.
- THE SCRATCH MERGE, outside this checkout and never pushed: `git worktree add --detach ../merged
  1aeee92d6a89164e7519ff5687c34e28f90cf152`, then `git merge --no-ff 37afa816946c2acf5f6a978b56c0424a21269a08` (the
  engine cure). It CONFLICTED IN THE TWO PLACES THE SEATING PROMPT RULES, AND ONLY THERE; both resolved exactly so:
  (a) `src/copy/en.js`, above `staffOnly`: the cure's `rerollTooLarge` and `rerollFailed` with their comments first,
  then the join's comment over `staffOnly` (ending "(the chair's ruling on P27, 2026-12-06)"); the cure's older comment
  over `staffOnly` dropped. (b) `src/store/settlementRegenAction.js`, the imports: the cure's `sectionRerollRefusalOf,
  SECTION_REROLL_REFUSAL_REASONS` from `../lib/engineRefusal.js`, then the join's `DOOR, doorClosed` from
  `../lib/underDevelopment.js`; the join's `engineRefusalOf, ENGINE_REFUSAL_REASONS` import dropped.
  The resolved blobs are 329fcda366 and 938c28fc4e, and the local merge commit's tree is 735d87ec35: ALL THREE EQUAL
  ENGINE CHECK 2's (its STATE 1). The commit hook (lint-staged) changed nothing. `npm ci` in `../merged` (its own install).
- Edge bundles rebuilt in `../merged`'s WORKING TREE ONLY, three runs byte-equal (`sh tools/rebuild-edge.sh ../merged
  <scratch>/edge`): engine sourceHash 8eb470a185dfdc2e, engineVersion 397547f2d0b01f6e, 498 inputs, none outside the
  tree; five bundles move from the committed ones (aiCharter, aiGrounding, aiOutputSchema, engine, intentAtlas): the same
  as ENGINE CHECK 2's. Never committed; restored by `sh tools/rebuild-edge.sh --restore ../merged` at the close.
- The client as served: in `../merged`, `VITE_ENGINE_REMOTE=true VITE_SUPABASE_URL=http://localhost:54321
  VITE_SUPABASE_ANON_KEY=standin-anon-key npx vite build --outDir <scratch>/dist-flagged --emptyOutDir` (37 s).

### The product files this read rests on (blob at the scratch merge 26138e3b21)
| Blob | File |
|---|---|
| fa7ea2cd49 | `supabase/functions/engine-generate/index.ts` (the handler and THE HEADER this read holds it to) |
| 42bed22d03 / 01e4c17ff8 | `supabase/functions/_shared/requestMeta.ts` / `rateLimit.ts` |
| 1194cd43bd / 58baa70767 / cf3d87f1bd | `supabase/functions/_shared/sessionGate.ts` / `logError.ts` / `cors.ts` |
| eacee2e42f | `supabase/config.toml` |
| b249de491f / 3650c06593 / 7930c4154d | `src/lib/engineRemote.js` / `engineRefusal.js` / `refusalReasons.js` |
| 329fcda366 / 938c28fc4e / d4522a6597 | `src/copy/en.js` / `src/store/settlementRegenAction.js` / `settlementGenerateAction.js` |
| 4037656de2 | `e2e/support/engineFunction.js` (the repository's loader of the real handler) |

### The stand-in and the tools (all under `tools/` beside this file; nothing of a by-message finding is in them)
- `standin.mjs` (ENGINE CHECK 2's, copied, then extended): one local server where the project's API would be;
  `/functions/v1/engine-generate` is the tree's REAL `handleEngineGenerate` through the repository's loader, called with a
  recording double of the service-role client; auth and the database are a recording in-memory double; the limiter rpc
  `ingest_check_rate` is a fixed-window counter by the migration's rule (count <= max after the increment). Added here:
  `inactive` ids in the seed (`account_is_active` answers false), `/__standin/limiter-fault?times=n`, `/__standin/counts`.
  WHAT STANDS IN FOR THE PLATFORM: the server SETS `cf-connecting-ip` from the socket's remote address on every function
  call, replacing whatever the caller sent; a distinct caller is a distinct loopback source (127.0.x.y). It proves
  nothing of the platform's own header handling, of real sign-in or of the hosted database.
- `make-seed.mjs` (copied, extended): seven accounts (free, premium, staff, cc, free2; nosess with no current-session
  row; inactive). `node tools/make-seed.mjs <scratch>/seed.json`.
- `limits.mjs` (new): guarantee 2 over HTTP against the stand-in, by scenario. `direct.mjs` (new): the real handler
  called in-process through the loader, with a recording double; here nothing stands in for the platform: each request
  carries exactly the headers the script gives it. `g1.mjs`, `browser.mjs` (ENGINE CHECK 2's, copied; `g1.mjs` adds the
  step `EXHAUST:<who>`, which spends a caller's day from Node and then keeps the limiter for the flows after it).
- Up: from `../merged`, `node <this folder>/tools/standin.mjs --root ../merged --dist <scratch>/dist-flagged --seed
  <scratch>/seed.json --record <scratch>/record.jsonl` (about five seconds; api :54321, client :4173).

### The header, read (READ; `index.ts` lines 1-164, the spine at 55-62, the dials at 109-115)
Dials: 6 a minute and 200 a day (`ENGINE_GENERATE_RATE_LIMITS`, fixed windows on `ingest_check_rate`), per account when
signed in, otherwise per edge-set address (`edgeClientIp`: `cf-connecting-ip` alone, IPv4/IPv6 shaped, else the one
shared `ip:0.0.0.0`); staff unlimited; a limiter error is a 429. Caps: 1 MiB whole body (held before and while it is
read), 256 KiB for a `generate` (and `stepMeta`) body, 32 KiB for a metered body's rest without its record bags
(`derive`: pins; `regenSection`: settlement, locks) and its config's four toggle bags. The cost log: one
`engine_generate` row per metered call from the identity step on; none for `stepMeta` or a shape refusal; at most one
per limiter key per limiter window for a rate refusal.

### CLAUSE (i): STANDS (CONFIRMED; the flagged client against the real handler through the stand-in)
"A visitor and an account are served within the limits the function's header names and refused beyond them, and the
client says the refusal's own sentence."
| Run (command: `node tools/limits.mjs <seed> <scenario>` unless said) | Figures |
|---|---|
| `minute:visitor:127.0.0.2`, `minute:free:127.0.0.3`, `minute:premium:127.0.0.3` | each: 6 served (200), the 7th 429 `rate_limited` carrying the dials {6/60 s, 200/86400 s}; the limiter's clock +60 s: served |
| `day:visitor:127.0.0.11`, `day:free:127.0.0.12` | each: 200 served across 34 minute windows, the 201st 429 `rate_limited` |
| `staff` | 30 in one minute: 30 served; 250 more across minutes: 250 served |
| `account-two-addrs` | `free` from two addresses alternately: 6 served, the 7th 429 (one bucket per account) |
| `two-accounts-one-addr` | `free` then `free2` from one address: 6 + 429 each (two buckets) |
| `mixed-ops` | generate, derive and regenSection share one bucket (the 7th metered call 429); `stepMeta` after it 200 (not metered) |
| The client, at the limit (`node tools/g1.mjs <seed> <who> ...` from `../merged`) | visitor `EXHAUST:visitor F1`: generate 429, the page says "Forge limit reached / The forge has made as many settlements from here as it allows for now. Nothing went wrong; wait a while, then forge again."; free `EXHAUST:free F1`: the same; premium `F1 SAVE EXHAUST:premium R_NPCS R_HIST`: each re-roll regenSection 429, the same sentence, the section unchanged, nothing written |
Counts: 13 limit scenarios over HTTP (about 1,000 calls), 4 browser flows at the limit. Not run here: the
derive-path surfaces (the Surveyor's preview and the re-derivation are not reached on an open page: ENGINE CHECK 2's
F14, F15); a 429 says one sentence whichever window refused (the reply carries no window; READ, `engineRemote.js` 228).

## STATE 2 (written 2026-12-08 19:26 UTC): clause (ii)

### CLAUSE (ii): AMEND, the particulars by message (CONFIRMED)
"A caller with no account is limited by one bucket per address, read only from the platform's own header, and a header
the caller sends does not move it." WHAT STANDS IN FOR THE PLATFORM: over HTTP, the stand-in sets `cf-connecting-ip`
from the socket and drops the caller's own; in the direct runs, nothing: each request carries exactly the headers given,
so the handler's own reading is what is measured. As worded, the clause holds in every run below. The AMEND is one
particular, sent to the chair by message (rule 13): the guarantee needs one more line, as a guarantee, before it holds
for a caller with no account as the owner's order means it (W-133: "serves a visitor within its limits").
| Run | Figures |
|---|---|
| HTTP `two-addrs` | a visitor from two addresses: 6 + 429 at each (two buckets) |
| HTTP `caller-headers` | one source, 7 calls, each sending its own `cf-connecting-ip`, `x-forwarded-for`, `x-real-ip`, `true-client-ip`, `forwarded`, `x-client-ip`, `x-envoy-external-address`, `fly-client-ip`, a junk Bearer and a junk `apikey`, all varied per call: 6 served, the 7th 429; ONE identity in the minute, day and refusal-gate keys (`ip:<16 hex>`) |
| direct, no edge header, `x-forwarded-for` varied (7 calls) | 6 + 429; one bucket, the literal shared `ip:0.0.0.0` |
| direct, no edge header, `x-real-ip` varied | the same |
| direct, a malformed edge header varied over 7 shapes | the same shared bucket |
| direct, one edge address, eight other headers varied (a junk Bearer and the user agent among them) | 6 + 429; one keyed bucket |
| direct, one IPv6 edge address | 6 + 429; one keyed bucket |
| every limiter key and every cost-log row of the read | no address in any (2,649 cost-log rows; keys `ip:<16 hex>` or `ip:0.0.0.0`) |
Commands: `node tools/limits.mjs <seed> two-addrs caller-headers`; `node tools/direct.mjs ../merged address`.
One run stays in scratch, by rule 13; its figures went by message.

## STATE 3 (written 2026-12-08 19:29 UTC): clause (iii)

### CLAUSE (iii): STANDS (CONFIRMED)
"Every metered operation refuses a body over its cap, and each cap is what the header says." Each body was padded to
the exact byte (UTF-8) at the cap and one byte past it, measured as the handler measures (the whole body; or the rest:
the body serialised without its record bags and its config's four toggle bags). Over HTTP (`node tools/limits.mjs
<seed> caps`), each case from a fresh address:
| Op, what fills the body | At the cap | One byte past |
|---|---|---|
| generate, a toggle bag (whole body) | 262,144 B: 200 | 413 `payload_too_large`, maxBytes 262144 |
| generate, a config key / a top-level key / 2-byte characters (rest) | 32,768 B: 200 (each) | 413, maxBytes 32768 (each) |
| derive, `pins` / a toggle bag (whole body) | 1,048,576 B: 200 (each) | 413, maxBytes 1048576 (each) |
| derive, a config key / a top-level key (rest) | 32,768 B: 200 | 413, maxBytes 32768 |
| regenSection, `settlement` / `locks` (whole body) | 1,048,576 B: 200 (each) | 413, maxBytes 1048576 (each) |
| regenSection, a config key / a top-level key (rest; whole body 99,887 B) | 32,768 B: 200 | 413, maxBytes 32768 |
| stepMeta (not metered), whole body | 262,144 B: 200 | 413, maxBytes 262144 |
THE BODY HELD BEFORE AND WHILE IT IS READ (direct, a streamed body counted at the reader, `node tools/direct.mjs ../merged
bodyread`): a declared length one byte past 1 MiB: 413 with 0 bytes read; no declared length, 2 MiB sent: 413 after
1,114,112 bytes (the cap and the one 64 KB chunk that crosses it); a declared length of 100 with 2 MiB sent: the same;
an honest generate streamed in 7-byte pieces with no declared length: 200.
Counts: 26 cap calls over HTTP, 4 streamed reads direct; every figure is the header's (index.ts 55-62, 124-164).
Over HTTP the stand-in reads the whole body before it builds the request, so the before-the-read half is proven only
direct. Not mine (the seating prompt's item 4): the size of the caps themselves.

## STATE 4 (written 2026-12-08 19:34 UTC): clause (iv)

### CLAUSE (iv): STANDS (CONFIRMED); one observation by message
"A refused call costs the caller what the header says it costs." What the header says (READ, index.ts): generation
"spends no credits and touches no account row, so the rate guard is its only ceiling"; the spine puts every refusal but
the guard's own before the limiter (bot 403, 405, 413, 400, 409, then the identity step's 401 and 403); the cost log
writes one row per metered call from the identity step on, none for `stepMeta` or a shape refusal, and at most one per
limiter key per limiter window for a rate refusal; a limiter error is a 429. Measured per refusal (`node tools/limits.mjs
<seed> refusals`; each from a fresh address, the limiter counters and the cost-log table read before and after):
| Refusal | Status | Limiter counted | Cost-log rows | Other writes |
|---|---|---|---|---|
| bot (a tool's user agent) | 403 | none | 0 | none |
| GET | 405 | none | 0 | none |
| whole body / generate cap / rest past 32 KB | 413 (each) | none | 0 | none |
| invalid_json, invalid_op, invalid_seed, invalid_config, invalid_section | 400 (each) | none | 0 | none |
| a pinned version not served | 409 `engine_version_retired` | none | 0 | none |
| no service-role environment (direct) | 503 `engine_unavailable` | none | 0 | none |
| a superseded session | 401 `session_superseded` | none | 1 (`refused`) | none |
| an inactive account | 403 | none | 1 (`refused`) | none |
| 20 calls past the minute (a visitor; an account) | 429 (each) | the refusing minute's own key and its refusal gate, 20 each; the DAY NOT AT ALL | 1 for the 20 | none |
| the next minute, 8 calls | 6 × 200, 2 × 429 | minute 8, day 6, gate 2 | 7 (6 `ok`, 1 for the 2 refusals) | none |
| past the day, 5 more in one minute | 429 (each) | minute 5, day 3, the day's gate 3, the minute's gate 2 (a call the day refuses has passed the minute's question, which counts it, in that minute only) | 1 (the minute gate's; the day gate's row was written at the first day refusal) | none |
| a limiter error on the dial (the gate answers) / on both | 429 / 429 | the gate 1 / none | 1 / 0 | none |
| for comparison, a generator throw (not a refusal) | 422 `generation_failed` | minute 1, day 1 (it passed the guard, as the spine orders) | 1 (`failed`) | none |
THE DAY'S ALLOWANCE: a visitor served 6 and refused 20 in its first minute was served 200 in all that day before the
day's 429 (`day 429 after 20 minute refusals`): no refusal spent any of the 200. No refusal touched a credit or an account row.
Counts: 17 refusal kinds and one failure, about 630 calls in two runs of the scenario (the same figures; the table is
the second's). One observation on the refusals at the identity step went to the chair by
message; it does not move this clause's word, because the header names that row.

## STATE 5 (written 2026-12-08 19:37 UTC): clause (v), and the close

### CLAUSE (v): AMEND, the particulars by message (CONFIRMED where run; READ where said)
"The function keeps of a call only what its header names (read the code, and record what your double is asked to
write)." The code read: `index.ts` whole, and the shared helpers it calls (`requestMeta.ts :: botGuard, edgeClientIp`,
`rateLimit.ts :: checkUserIpRate`, `sessionGate.ts`, `logError.ts`). The double's record: every write and rpc the
function asked of it, over every call of this read (2,813 POSTs over HTTP, whose only function-side writes were
2,649 cost-log inserts; 55 calls direct), and the writes, rpcs and console lines of one direct run of each of eleven
kinds of call (the metered ops as a visitor, an account and staff; the refusals and failures). That run's tool stays in
scratch by rule 13: it shows the steps of this clause's particulars (`tools/direct.mjs` keeps its other three parts).
WHAT THE HEADER NAMES, AND THE DOUBLE WAS ASKED FOR EXACTLY THAT:
| Kept | As named | Seen |
|---|---|---|
| one `analytics_events` row per metered call from the identity step on | event `engine_generate`; actor_id, session_id, subject_id null; consent_tier `product`; events_rev; props {op, outcome, duration_ms, engine_version, caller, caller_hash, staff}; batch_id; seq | 2,649 rows in the stand-in, every one with those fields and no other; none holding an address; none for `stepMeta`, a shape refusal, a version refusal or a bot |
| the limiter's rows (`ingest_check_rate`) | per account `u:<id>`; otherwise `ip:` and the keyed hash, or the literal `ip:0.0.0.0`; the refusal gate's own key (`<prefix>r`) | exactly those keys; none holding an address |
| a failed cost-log insert | "logged to logError and never changes the reply" | one error line, the reply 200 |
BEYOND WHAT THE HEADER NAMES: three things kept of a call (one database write on one path, and two kinds of line in the
function's logs), with a third kind of log line read in the code and not run. Their particulars went to the chair by
message (rule 13). AMEND, as a guarantee: the header names everything the function keeps of a call, or the function
keeps no more than its header names; which of the two is the owner's.

### THE CLOSE: `ENGINE CHECK 4 AMEND`
| Clause | Word | In one line |
|---|---|---|
| (i) served within the dials, refused beyond, the client's own sentence | STANDS | 6 a minute and 200 a day for a visitor and an account, staff unlimited; at the limit a forge and both re-rolls say the limit's sentence, nothing written |
| (ii) one bucket per address, the platform's header only | AMEND | holds as worded in every run; one particular by message |
| (iii) every metered op's caps | STANDS | each cap the header's, to the byte; the body held before and while it is read |
| (iv) what a refused call costs | STANDS | nothing of the allowance, no credit, no account row; the rows the header names |
| (v) keeps only what the header names | AMEND | the cost log and the limiter as named; three things beyond, by message |
What this read proves nothing of (the stand-in's limits): the platform's own setting of `cf-connecting-ip` (which header
carries a caller's address on the live platform is the owner's check at his deploy: not this seat's), real sign-in, the
hosted database's limiter and tables, the function's real logs. Not read here by the seating prompt: guarantee 1, the
measure, guarantee 3. At the close the scratch tree's bundles were restored (`git status --short` empty) and the
stand-in stopped; nothing of `../merged` is pushed.

### What a successor runs to repeat it
1. The scratch merge and its install as STATE 1 says; then, in `../merged`, `sh <this folder>/tools/rebuild-edge.sh
   ../merged <scratch>/edge` and the flagged build (STATE 1).
2. `node <this folder>/tools/make-seed.mjs <scratch>/seed.json`; the stand-in up (STATE 1).
3. `node tools/limits.mjs <seed> minute:visitor:127.0.0.2 minute:free:127.0.0.3 minute:premium:127.0.0.3
   account-two-addrs two-accounts-one-addr two-addrs caller-headers mixed-ops`, then one heavy scenario at a time:
   `day:visitor:127.0.0.11`, `day:free:127.0.0.12`, `staff`, `caps`, `refusals` (each under a minute here). The
   `refusals` scenario supersedes the premium session: restore it with `curl
   'localhost:54321/__standin/supersede?user=22222222-2222-4222-8222-222222222222&sid=sess-premium'` before a browser run.
4. `node tools/direct.mjs ../merged address bodyread unavailable` (no stand-in needed; clause (v)'s run is in scratch).
5. From `../merged`: `node <this folder>/tools/g1.mjs <seed> visitor EXHAUST:visitor F1`; the same with `free`;
   `node <this folder>/tools/g1.mjs <seed> premium F1 SAVE EXHAUST:premium R_NPCS R_HIST`.
6. Restore: `sh <this folder>/tools/rebuild-edge.sh --restore ../merged`.

## Log
- 19:03 UTC seat started; 19:10 the scratch merge (two ruled conflicts, tree 735d87ec35); 19:12 stand-in up;
  19:13-19:14 the HTTP runs; 19:15-19:20 the browser runs; 19:22 STATE 1 (clause (i)), pushed (1fbf4d7bca, 19:26; the hook's three lane gates green).
- 19:15-19:25 the direct runs and the refusal costs (clauses (ii) to (v)); 19:26 STATE 2 (clause (ii)).
- 19:29 STATE 2 pushed (7eb1eee6bd; the three lane gates green); 19:29 STATE 3 (clause (iii)).
- 19:31 STATE 3 pushed (c6d9c7a0e2); 19:34 STATE 4 (clause (iv)).
- 19:36 STATE 4 pushed (b9c6fa2787); 19:37 the scratch tree's bundles restored, the stand-in stopped; 19:37 STATE 5
  (clause (v) and the close: ENGINE CHECK 4 AMEND); the clause (v) run taken out of `tools/direct.mjs` into scratch
  (rule 13; the rest of the tool re-run, the same figures); the report to the chair by message after this push.
