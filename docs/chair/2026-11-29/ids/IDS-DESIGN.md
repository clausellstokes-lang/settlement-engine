# IDS-DESIGN: AN ID AT BIRTH FOR EVERY HOUSE AND EVERY POWER (W-10 as amended; the design seat, 2026-11-29, 04:03 to 05:04 UTC)

> **Built: NOTHING under `src` or `tests`.** Every measure ran on scratch worktrees cut from this branch's tip
> `c05a7a6bc` (the power-kind lane, 124b): `wt-base` (the tip as it is), `wt-ids` (the tip + the candidate writer, 2 lines in
> `generateSettlementPipeline.js` and one 20-line scratch module), `wt-osr` (the observed-shape gate's variants) and
> `wt-voices` (READER VOICES 2's tip `f3d2c0009`, which holds `domain/voices/cardIds.js`, + the same writer). The probes
> and their raw results are filed beside this file (`probes/`, `results/`). Every claim is **CONFIRMED** (executed; the
> probe or command is named) or **PLAUSIBLE** (read, not executed).

## 0. THE ANSWER IN SHORT

- **THE ID.** A new key **`eid`** on every row of `institutions[]` and `powerStructure.factions[]`:
  `h_` (a house) or `p_` (a power) + the first 16 hex of `sha256("<K>|eid|<house|power>|<n>")`, `n` the row's
  place in its roster at the birth's close; MEASURED with `K = _seed`, BUILT with `K` = the seed's stretched key (8 (b)). It is the tree's own primitive twice over: the DM newcomer's
  `mintDmId(seed, kind, n)` (`domain/edit/dmLayer.js:353`, `dm:<kind>:` + 16 hex of `sha256("<seed>|<kind>|<n>")`) and
  the veiled face's `veiledCardIdFor(seed, slug)` (`people/cardVeil.js`). It reads no name and consumes no draw. It is
  stored and served as it is, so the owner's page and the reader's key their picks on one value.
- **NOT `id`.** The key `id` on a house or a power already has **51 dormant readers in 28 files** (the frozen
  observed-shape inventory: `id on factions` 28 reads, `id on institutions` 23) and **an existing, name-derived writer**
  (`events/mutateEntities.js :: addInstitution` / `addFaction`: `institution.<slug of the name>`, `faction.<slug>`). A birth
  writer of `id` would wake 51 reads at once (world pulse, explanation, counterfactual, the PDF, the event composer) and
  mix an opaque id with a name slug under one key. `eid` has 0 uses anywhere in `src` (CONFIRMED, `git grep`).
- **(1)(a) OPAQUE: CONFIRMED** on C and V (1,800 births, 74,184 ids, every hideable house hidden by the default veil: 765
  towns hide 2,919 houses; 8 towns hide a power) — 0 collisions, one length, the ids' order against the
  born order 0.506 | 0.505 concordant, 0 hits in 636,486 catalogue tries and 612,048 wrong-key tries, two shares of one
  town give the shown rows the same value 64,587 of 64,587.
- **THE BUILD's KEY IS THE SEED STRETCHED, NOT THE SEED** (section 8 (b)): with the town id closed, a seed-salted `eid`
  would itself become a fast oracle (one SHA-256 a guess).
- **(1)(b) THE CEILING IS THE SEED, AND THE SEED ALREADY HAS A SERVED ORACLE.** The town's served `id` is FNV-1a of
  `_seed` (`normalizeSettlement.js :: idFromSeed`). A guessable seed falls from it (1,800 of 1,800 corpus seeds from a
  2,400-word dictionary, CONFIRMED), and with the seed the whole born town is regenerated, hidden houses and all, ids or
  no ids. The ids add no oracle faster than that one. Sent to the chair at once (04:19 UTC).
- **(2) NOTHING ELSE MOVES: 1,800 of 1,800** born records equal today's byte for byte with every `eid` stripped
  (CONFIRMED). The strip must be DEEP: the Defense copies `defenseProfile.institutions.*[]` ARE the roster's rows at birth
  (by reference), so they carry the id for free: 3,031 copies on 547 C towns, 2,975 on 633 V towns. That is LL-5's
  second-home match, solved at birth.
- **(4) THE FIRST USES RE-DEAL ONCE:** the honorific (A30) on 11,538 of 27,360 cards in 785 of 900 C towns (V: 10,670 of 26,178, 779 towns); the conflict hook (A15) on 5 | 5 towns; the voices'
  power card on 723 of 900 C towns. After the switch a rename re-deals none of their picks (CONFIRMED, every power
  renamed; what still moves is a name's spelling, and in the voices K3's kind-from-name class: section 4).
- **(5) THE OBSERVED-SHAPE GATE NEEDS NO GOVERNED STEP for `eid`:** a reader with no writer reds ("NEW eid on factions —
  1 read(s) … ceiling 0"); the same reader beside the birth writer exits 0 (the gate runs the live producers).
  **WRITER-REACH DOES:** the writer, with or without a reader, reds it on eight DARK rows (`eid` on institutions, factions
  and the six Defense buckets): an id is never printed, so it is registered DARK through writer-reach's own door, in the
  writer's commit. Beyond it the writer moves the fork census's control row, the espionage fence's 360-town golden and
  the COMMITTED ENGINE BUNDLE's replay (a rebuild of the edge bundle: the owner's hand); no golden master sees it.

- **PEOPLE's IDS (measured, not assumed in):** no served person's id spells a hidden house or power (0 | 0), but after
  a power's rename 302 people on 243 C towns (232 on 180 V) still carry its BORN name in their id, and each served veiled
  face (1,560 | 1,370) shows that a hidden faced house exists: both to the share veil lane now (4.5).
- **THE READER's VERDICT: STANDS IF AMENDED; THE RULINGS R1 to R6 ARE MET IN SECTION 9:** K the stretched key; the
  content oracle's floor about 10 µs a guess (so the entropy is the wall, the stretch's rounds a performance choice); a
  coup keeps the seat row's `eid` (stated); THE CARRY IN THIS RELEASE (by index the honorific re-deals 2,265 | 2,995 cards
  across roster-changing re-derivations against 40 | 252 by name; carried: 40 | 252, and 0 ids on another entity); IDS-8
  for new towns only (old towns' owner pages: 0 of 1,260 views moved).
- **(8) THE SEED's ORACLE, RECOMMENDED:** raise the minted seed's entropy now (no record moves); in this release a new
  town's id from WebCrypto and every served seed-made value from the stretched key (about 2,560 rounds, paid once at birth, never at
  a first paint; a margin against a CPU, not a wall: the wall is the entropy); a typed seed cannot be made secret by any
  transform (the owner's sentence); a town already public with a guessable seed has no cure short of telling its owner.
  ALSO FOUND (8 (h)): the reader's town map v1 equals the owner's on 0 of 360 towns (view draws seeded from `_seed` on one
  page, the id on the other: IDS-8), and served veiled faces count the hidden houses (1,556 of 1,558 C, 1,361 of 1,361 V).

## 1. THE ID's MAKING

### 1.1 The rule
| | |
|---|---|
| key | `eid` on the row itself (a house: `institutions[i].eid`; a power: `powerStructure.factions[i].eid`) |
| value at birth | `${kind === 'house' ? 'h' : 'p'}_${sha256Hex(`${K}|eid|${kind}|${n}`).slice(0, 16)}`, where the MEASURED candidate had `K = _seed` and THE BUILD takes `K` = the seed's stretched key (8 (h) (2): about 2,560 rounds over `"<seed>|ids"`, computed once a town): every property measured below holds for any key the reader lacks; the stretch only makes a guessed seed as dear to check through an id as through the page's content |
| `n` | the row's index in its own roster when the birth closes (houses and powers counted apart) |
| uniqueness | a walk past a taken value: `…|<n>|2`, `|3` (never met: 0 collisions in 74,184 ids, CONFIRMED) |
| domain | `sha256Hex` (`content/contentFingerprint.js`, already in first paint through `cardVeil.js`); the `eid` segment keeps it apart from `mintDmId` (`<seed>|minted|<n>`, `<seed>|phantom|<n>`) and from `veiledCardIdFor` (`<seed>|<slug>`; a slug holds no `|`) |
| reads | `_seed` and the two rosters' lengths. No name, no catalogue id, no draw, no clock |

THE SCRATCH WRITER (`probes/entityIds.js.txt`, CONFIRMED to run): `stampBirthIds(settlement, seed)`, called in
`generateSettlementPipeline` after `withConflictRelations` and before `onComplete` / `return`: the last write of the birth,
after every draw and every roster change (`keepOneDominant`, `settleClergyToFinalRoster`, `settleArcaneToPractitioners`,
`settleSeatHolderToRecord`, `withConflictRelations` all rebuild or read the final rosters first).

### 1.2 (a) The attacks, on the served records (CONFIRMED: `probes/zz_ids_births.test.js.txt` with `SHARES=1`, then `probes/attack.mjs`; `results/attack.json`)
THE SERVED RECORD is the product's own projection: `applyVeil(toPublicSafe(record), resolveVeil(defaultVeilFor(record), deltas))`.
Share A = the default veil (every hideable house hidden whole, X-21e; a `hidden` power dropped by `toPublicSafe`); share B
= A with ONE hideable house shown (`{ address: card:institution:<id>, hidden: false }`). `eid` survives `toPublicSafe` on
900 of 900 towns of each corpus.

| attack | C (900) | V (900) |
|---|---|---|
| ids made / distinct lengths | 37,877 / 1 (18 characters) | 36,307 / 1 |
| collisions in a town / across the corpus | 0 / 0 | 0 / 0 |
| towns hiding houses on share A (houses hidden) | 402 (1,558) | 363 (1,361) |
| towns hiding a power (powers hidden) | 2 (2) | 6 (6) |
| SORT ORDER: pairs of served houses whose ids' lexical order agrees with the born order | 508,961 of 1,005,903 = 0.506 | 474,926 of 939,729 = 0.505 |
| first hex digit by birth-index bucket (ten buckets, chi-square, 15 d.f.; 25.0 is the 5% line) | 9.6 to 26.5 (one bucket over the line) | 8.9 to 20.5 |
| THE CATALOGUE TRIED: every born house name, its slug, its catalogue id, every power name and slug, through `sha256(x)`, `sha256("\|"+x)`, `idFromSeed(x)`, against every served id | 0 hits of 325,524 | 0 of 310,962 |
| THE KEYS A READER HAS: the served town id, `''`, `'undefined'`, `'null'` as the salt, every counter 0..roster+4 | 0 hits of 311,256 | 0 of 300,792 |
| TWO SHARES: shown rows with the same id in A and in B | 32,849 of 32,849 | 31,738 of 31,738 |
| towns where B still hides others (what B adds: one house, by its content; the rest stay uncountable) | 308 | 286 |

THE CONTRAST, the same probe: **WITH THE SEED KNOWN** every served id maps to its counter (32,849 of 32,849; 31,738 of
31,738) and the gaps count the hidden houses exactly on 338 of 402 | 283 of 363 towns (a lower bound on the rest: the
hidden house is the roster's last). That is exactly what W-10's first rule (a served plain counter) would have given every
reader. **So the id carries the counter only through the seed.**

WHAT THE ID DOES NOT CHANGE (named, not a fault of the id): the served ARRAYS keep the born order of what they show, as
today; the id neither adds to nor removes that. What a reader must not learn, the hidden rows' count and places, the id
does not give.

### 1.3 (b) The seed's own secrecy
THE FUNCTION. A 64-bit truncation of SHA-256 over `seed | domain | kind | n`, the construction the tree already uses twice
(`mintDmId`, `veiledCardIdFor`). Why serving values made from the seed does not weaken it:
1. **No inversion.** Recovering `seed` from `sha256(seed‖m)` is a preimage search; nothing better than guessing the seed
   is known.
2. **No length extension.** A secret-prefix SHA-256 can be extended only from its full 256-bit state; 64 of 256 bits are
   served, so no extension can be formed (and an extension would not be a value of the scheme's own shape anyway).
3. **No new oracle.** Testing a guessed seed against a served `eid` costs one SHA-256; testing it against the served town
   id costs one FNV-1a, which is far cheaper and is ALREADY served on every road (`idFromSeed`; the town id is on the
   public allowlist and in every share). The ids leave the attacker's best attack where it is today.

THE CEILING, CONFIRMED (`probes/attack.mjs`, `probes/fnvrate.mjs`):
- **A GUESSABLE SEED FALLS.** The served town id equals `idFromSeed(_seed)` on 1,800 of 1,800 births; a dictionary of
  `dp-<size>-<0..399>` (2,400 words) recovers 1,800 of 1,800 seeds from the served id alone, in milliseconds. A DM who types
  a seed (`SeedField`, the Advanced exact-seed input) gives the town such a seed. With the seed, a reader regenerates the
  born town (`generateSettlementPipeline(config, null, { seed })`; `config` is on the public allowlist) and sees every
  hidden house, and computes every veiled face's `veiledCardIdFor` too. THE VEIL ALREADY FALLS THERE, ids or no ids.
- **A MINTED SEED** (`kernel/prng.js :: generateSeed`) is the mint time in base36 (8 characters), a 3-character sequence
  (`000` but for two mints in one millisecond) and 6 base36 characters from WebCrypto (36^6 ≈ 2^31). FNV-1a runs at
  7.5 million a second on one node core (CONFIRMED). With the mint minute known: about 2^48 tries (one core: about a year;
  a GPU: hours, PLAUSIBLE); with the day known: about 2^57. Whether a served record or the gallery row tells a reader the
  mint time is not measured here (Q2).
- **A LINEAGE MEMBER** (`worldPulse/lineageMemberBirth.js`) is born with `_seed: "lineage:<campaignId>:<satellite.id>"`:
  if a reader can know both, its seed is public (PLAUSIBLE; Q3).

**SO RULE 1 AS AMENDED IS MET AS FAR AS THE SEED IS SECRET, AND NO FURTHER.** That is the veil's ceiling today, not the
id's: on a town whose seed falls, every hidden born thing is already readable by regeneration.

### 1.4 (c) Where it is written
| entity | where | the id | |
|---|---|---|---|
| every born house and power | `generateSettlementPipeline`, after `withConflictRelations` (1.1). Every birth road passes it: the worker (`workers/generationRequest.js`), the remote engine, the instant world (`lib/instantWorld/composeInstantWorld.js`), the re-derivation (`edit/dmLayer.js :: rederive` → `engine.run`), `settlementRederiveAction.js` | counter, seed-salted | CONFIRMED (written at the pipeline; 1,800 births) / roads PLAUSIBLE |
| a house a custom-content definition places at birth | the same pipeline (custom rows are in `institutions[]` when it closes) | as above | PLAUSIBLE |
| a DM's added house or power (the newcomer) | `store/editSlice.js :: mintNewcomerId` (which mints the row's layer id `dm:minted:<16 hex>` from `(seed, 'minted', claimed.size)`, refused with no seed: `no_seed`); the row the layer projects takes its own `eid` | `h_`/`p_` + 16 hex from WebCrypto, stored with the row (no counter, no draw: 8 (d)); NOT the layer id, which is a seed-salted counter | PLAUSIBLE |
| a power the world pulse or an event founds; a house an event adds | `events/mutateEntities.js :: addFaction`, `addInstitution` (they write `id: faction.<slug>` today, kept as it is) | `sha256("<seed>\|eid\|<kind>\|event\|<event.id>")` (the event's own unique id: deterministic for the pulse's replay, never a name, never a reused number) | PLAUSIBLE |
| a house a tier change adds | `worldPulse/tierOutcomeApply.js :: newInstitution` (the `fresh` rows) | `sha256("<seed>\|eid\|house\|tier\|<outcome.id>\|<k>")`, `k` its place in `additions` | PLAUSIBLE |
| a coup | `rulingPower.js :: transferRulingPower`: the seat row is spread (`...seat`), so it KEEPS its `eid`; K3's `kind` is dropped (A3) because the kind says WHAT; the id says WHICH row | unchanged | PLAUSIBLE (Q4) |
| an import (JSON, account, gallery) | `lib/accountImport.js`, `store/galleryImportSettlement.js` drop `_seed`. The copy KEEPS the ids it came with (the shared values: its picks stay the share's); a row without one stays without, and its picks keep today's key (`pickKeyOf`'s rule). A seedless record mints nothing (the tree's own rule for the newcomer: "inventing one is the defect §22.4's identity table refuses") | carried | PLAUSIBLE |
| a lineage member | born with empty rosters; its rows arrive by the pulse's writers above | per writer | PLAUSIBLE |

No later writer uses a counter: a removed row's number can then never be dealt again (`mintClaimedId`'s
`claimed.size` start CAN re-deal a removed newcomer's id: a pre-existing note, Q5), and no high-water mark has to be
stored (a new top-level key would travel on the DM-full share, which skips the allowlist: `toPublicSafe` `full: true`).

## 2. NOTHING ELSE MOVES (CONFIRMED: `probes/zz_ids_births.test.js.txt` on `wt-base` and `wt-ids`; `probes/analyze-births.mjs`; `results/births.txt`)
THE HARNESS: the record's plans `rmeasure/tools/plan-C.json`, `plan-V.json` (900 births each, every size; on
`lane/chair-2026-11-08`), born by `generateSettlementPipeline(birthConfig(row.config), null, { seed, customContent: {} })`
after `loadGenerationLawPayloads()` (the K3c8 pattern). Each record's `JSON.stringify` hashed by SHA-256.

| | C | V |
|---|---|---|
| births | 900 | 900 |
| equal to today's, every `eid` stripped at ANY depth | **900 of 900** | **900 of 900** |
| houses / powers given an id | 34,407 / 3,470 | 33,099 / 3,208 |
| records holding the id BEYOND the two rosters (stripping only the rosters leaves them unequal) | 547 | 633 |
| the copies, by path | `defenseProfile.institutions.` magicDef 870, walls 707, watch 454, charter 378, garrison 335, mercenary 262, militia 25 (3,031) | walls 754, magicDef 745, watch 458, garrison 352, charter 344, mercenary 205, militia 117 (2,975) |

THE FINDING INSIDE (2): at birth the Defense buckets hold the roster's own row objects, so the id written on the row is
in the copy too, and a save keeps it in both homes. A served Defense copy is then matched to its house by `eid`, exactly,
with no name: LL-5's "a copy that cannot be matched to exactly one entity drops those fields" becomes "matched by id".

## 3. OLD RECORDS (a town saved before the ids)
THE RULE (amended rule 3; CONFIRMED where marked):
1. **WHERE.** The mint runs where a record is loaded AND holds `_seed`: `normalizeSettlement` (every load road), for each
   roster row with no `eid`. A served record never holds `_seed` (fail-closed allowlist `PUBLIC_TOPLEVEL_KEYS`; the
   DM-full share deletes `_seed`, `_regenSeed`, `_config`: `publicSafe.js:538`; SQL 121/129; CONFIRMED by the probe:
   `seedServed` false on 1,800 of 1,800 shares), so a reader's load can NEVER number a veiled roster. That is the amended
   rule's "on the OWNER's stored record only", by the record's own content rather than by a flag.
2. **ORDER.** The stored roster's order: `n` = the row's index in `institutions[]` / `powerStructure.factions[]` as stored.
   The same function as a birth's, so a town re-born from its seed today and an old town loaded today agree where their
   rosters agree.
3. **STORED** at the owner's next save, by the save's own write (cloud `settlement` JSON, local row): no migration (a key
   inside the record's JSON).
4. **AN UNSAVED RENAME DOES NOT CHANGE THEM:** the value reads `(seed, kind, index)`, never the name; a reload before the
   save re-mints the same values from the same stored roster. (An unsaved delete re-mints the stored roster's values on a
   reload too: the stored record is the truth until a save.)
5. **A SERVED RECORD WITHOUT IDS** keys every pick by today's key: the first uses read `eid` through `pickKeyOf`'s own
   rule (the holder's id where it holds one, else the old key), so an id-less served page prints what it prints today.

EACH HOME, NAMED:
| home | before the owner's next save | after |
|---|---|---|
| the cloud row (`settlement` JSON) | id-less; a live share served from it prints today's keys | holds the ids; the live share re-deals once to the owner's page |
| the local row (`lib/saves.js`) | the same | the same |
| the anon draft (`mergePersistedState`, which now normalizes: K6 (a)) | ids in memory at load | stored at the draft's next persist |
| a campaign's stored references (news, proposals, pulse history: names, K2-12) | unchanged: they hold names, not ids | unchanged (moving them to ids is after the release) |
| a shared FROZEN snapshot (`$veil.snapshot` in `gallery_member_overrides`) | frozen without ids: today's keys | still without ids until the owner's next share refreezes it |
| an imported copy of an old share | id-less forever (no seed): today's keys | the same |

**WHAT A READER SEES BETWEEN THE OWNER's LOAD AND HIS NEXT SHARE (or save, for a live share):** today's page, keyed on
names; the owner meanwhile sees the id-keyed page. They differ by exactly the first uses' re-deal (section 4's counts):
the honorific on most towns, the conflict hook on few, the voices' card. The window closes at the owner's next save
(live share) or next share (frozen). Whether to close it sooner is the chair's (Q1).

## 4. FIRST USES (measured; in this order)
EACH SWITCH re-deals once on a born town (the key changes); after it, a rename moves nothing of that pick. The counts:
"born name→id" = the pick under the name key against the same pick under the id key, on the born town; "rename" = born
against every power renamed by the DM's writer (`applyFactionRenameToSettlement(r, old, new, { storeKind: true })`).

### 4.1 A30, the honorific (`people/cardDoor.js :: cardHonorificOf`, key `${card id}::${inst.name}`)
CONFIRMED (`probes/zz_ids_picks.test.js.txt`; `results/picks.txt`): the probe calls `cardHonorificOf` on the card with its
`institution.key` replaced by the row's `eid` (the one change the build makes, for a house's face and a power's alike).
| | C | V |
|---|---|---|
| cards with a house or power | 27,360 | 26,178 |
| cards whose honorific the switch re-deals (towns) | 11,538 (785) | 10,670 (779) |
| towns a rename moves, by the name key (of them small) | 10 (8) | 10 (7) |
| towns a rename moves, by the id key | 0 | 1 (dp-city-32: not a pick: its title "the head of <the power>" prints the name, `results/honorific-diag-dp-city-32.json`) |
FILES: `people/cardDoor.js` (the key), `people/cardPowers.js :: cardInstitutionOf` (carries the row's `eid` beside `key`,
or the reader finds the row; a card holds only `{kind, key}` today). RED FIRST: a power-seat card's honorific before and
after its power's rename (K8's five V towns, dp-thorp-2 the first) — equal under the id key, red today.

### 4.2 A15, the conflict hook (`dossier/hookLines.js :: createConflictHookDraw`, key the parties' names)
CONFIRMED, the same probe through the page's own `collectPlotHooks` (the draw key mapped name → `eid`): the Plot Hooks list
re-dealt on **5 of 468** C towns with conflicts and **5 of 441** V. The rename comparison is NOT clean (my normalizer maps
a name, not its spoken forms: "The Guard" for "Military/Guard"; `probes/zz_ids_diag.test.js.txt` on dp-hamlet-43): by name
40 | 41 towns differ, by id 40 | 36, so the hook's own cure is 0 | 5 towns (K8's 0 | 2 on the small births). The probe was run twice, the second time on a fresh clone per call: the same counts (`results/picks.txt`). FILES:
`hookLines.js` (the key) and the conflict's party → row lookup. RED FIRST: K8's dp-hamlet-83 and dp-village-30.

### 4.3 The voices' power card (`domain/voices/cardIds.js :: powerCardId`, READER VOICES 2's tip; not on this branch)
CONFIRMED on `wt-voices` (`probes/zz_ids_voices.test.js.txt`; `results/voices.txt`): `printedQuotesOf` with the power card's
id the row's `eid` (`cardsOf.js:287`), each call on a fresh clone (the plan is memoised per record), the names mapped
case-blind with their article on both sides.
| C (900; V not run: the voices lane's own corpus is C) | |
|---|---|
| towns with a power card in the plan | 651 |
| towns whose printed quotes the switch re-deals (of them, with a NON-power card moved too: the plan's ranking is shared) | **723** (285) |
| the ruling power renamed: towns that move, by the name key (another card too) (of them small) | 419 (112) (227) |
| the same, by the id key (another card too) | **13** (3), every one a city or a metropolis. NOT the key: the voices read the power's KIND from its name, so a renamed "Royal Authority" admits other lines on its own and its rivals' cards (dp-city-45, dp-city-87: `results/voices-diag-*.json`). K3's class inside the voices code (its `cardWords` / archetype reads); the stored kind cures it, not the id. (The first run's residual, before the names were mapped case-blind, was spellings: dp-village-20) |
(The chair's brief cites 433 of 900 at its tip and the voices' own head 639; this tip gives 419: the trees differ.)
FILES: `voices/cardIds.js`, `voices/cardsOf.js`, and the three screen callers that spell the id from a name
(`PowerStrata.jsx:364`, `pdf/sections/PowerStructure.jsx:274`, `pdf/primitives/CardVoice.jsx`). It lands with the voices
lane or after it, whichever is second. ALSO NAMED: `institutionCardId` = `catalogId || name`, so two houses of one catalogue
kind share one card id today; `eid` would part them (not measured; after the release unless the voices lane asks).

### 4.4 The second homes (LL-5, LL-10)
- THE DEFENSE COPIES: matched by `eid` with no reader change of the birth: 3,031 | 2,975 copies hold their house's id at
  birth (section 2). The ledger-leak cure's `carryCanonicalWords` (patch 4; not on this branch) matches a copy to one
  entity; with the id it matches by `eid` first, by name only where the copy holds none (an old record). Pages: none move
  on a born town nobody edited (a copy's words equal its house's at birth); on an edited town the served Defense line
  becomes the DM's words, which LL-5 already does by name (199 lines, the leak lane's render). RED FIRST: a house renamed
  (by the ledger, the only road that can) and rewritten: its Defense copy still matched by id, unmatched by name.
- THE FACTION MEMBERS (`factions[].members[]`, LL-10): those are PEOPLE (`npcs[]` rows), so a house's or power's id does
  not reach them; their match is a person's `id`, which exists. Named out of this point.

### 4.5 Measured, NOT assumed in
- **THE VEIL's ADDRESSES** (`galleryVeil.js :: CARD_KINDS`: `institution.idOf = entityIdFor('institution', card)`,
  `faction.idOf = factionIdFromName(name)`). `entityIdFor` takes `entity.id` first: with `eid` (not `id`) it stays on the
  name and NOTHING moves. Moving the addresses to `eid` would cure K4 by construction (a rename no longer re-keys a hide)
  but every stored delta in `gallery_member_overrides` and every frozen snapshot is keyed by today's slug: a carry of the
  stored rows (a write of the owner's cloud rows) or a dual read. On a born town with no stored deltas the defaults are
  derived, so 0 pages move (PLAUSIBLE). The stored deltas cannot be counted from here (no hosted database): Q7.
- **THE DOOR ID** (`lib/entities.js :: factionIdFromName`, `entityLinks.js :: entityIdFor`): links and focus targets; the
  only stored use is `simulationTrace[].targetId` (owner-only). Not moved (PLAUSIBLE).
- **PEOPLE's IDS** (CONFIRMED, `probes/zz_ids_people.test.js.txt`; `results/voices-and-people.txt`; share A as in 1.2):
  | served people | C (900) | V (900) |
  |---|---|---|
  | all | 27,391 | 26,218 |
  | the veiled form `npc_veiled_` + sha256(seed\|slug) | 1,560 | 1,370 |
  | spelling a HOUSE's name (`npc_<slug>`) | 22,003 | 21,269 |
  | spelling a POWER's name (`npc_power_<slug>`) | 302 | 232 |
  | the seat (`npc_seat`) / neither (`npc_temp_*`, the crisis cast) | 6 / 3,520 | 26 / 3,321 |
  | spelling a HIDDEN house or power | **0** | **0** |
  | after EVERY power's rename, still spelling its BORN name | **302 people on 243 towns** | **232 on 180** |
  WHAT IT GIVES AWAY: (i) A RENAMED POWER's BORN NAME, today, on a quarter of C's towns (`npc_power_occupation_authority`
  after "Occupation Authority" is renamed): K3-2 A1's own leak, by the person's id. (ii) A renamed house's born name on
  21,000+ people the day the house-rename door opens (K7's guard keeps it shut). (iii) NOT a hidden house's name (the
  veiled form covers each one), BUT A HIDDEN THING's EXISTENCE: every served veiled face stands for a hidden faced house
  or a veiled power, so a reader COUNTS them (68 hidden-house faces and 7 hidden-power faces in ten C towns: section 8 (c)).
  THE CURE IS NOT ASSUMED IN: a person's id is the key of every person pick (`pickKeyOf(npc)`) and is referenced by
  `relationships[].from/.to/.id`, the crisis cast's `holderId`/`roles[].id` (1,178 references in ten towns), so re-making
  it re-deals every person pick once and moves those references. RECOMMENDED: (i) and (iii) to the share veil lane now
  (a renamed power's face id is a leak the share serves; the veiled faces' count is a veil hole), people's ids after the
  release or as a unit of their own measured first (Q8).

## 5. THE INSTRUMENTS
### 5.1 The observed-shape register (shrink-only) — CONFIRMED on `wt-osr` (`results/osr-*.txt`)
| tree | `node scripts/check-observed-shape-readers.mjs` |
|---|---|
| the tip as it is | exit 0: "observed-shape readers: 2206 finding(s), exactly matching the frozen inventory." |
| + ONE reader of `eid` (in `cardHonorificOf`), no writer | **exit 1**: `src/domain/people/cardDoor.js: read(s) of a key no writer produces, outside the frozen inventory: NEW eid on factions — 1 read(s); this file has no frozen row for it (ceiling 0) · NEW eid on institutions — 1 read(s); this file has no frozen row for it (ceiling 0)` |
| + the same reader + the birth writer | **exit 0**: "2206 finding(s), exactly matching the frozen inventory." |
(A first try that read `f?.name` beside `f?.faction` was refused for `NEW name on factions`: the old faction-key class,
not the id's. The build reads a power's name through `nameOf`.)

SO THE ID NEEDS NO GOVERNED STEP AT THIS GATE: the gate executes the producers (`scripts/lib/observed-shape-corpus.mjs`),
the birth writer makes `eid` a written key, and a reader of a written key is no finding. THE ORDER THAT FOLLOWS: the
writer lands before or with its first reader, never after.

**THE GOVERNED STEP IS AT WRITER-REACH INSTEAD** (CONFIRMED, `node scripts/check-writer-reach.mjs` through
`scripts/gate-tail.sh`; `results/writer-reach-*.txt`):
| tree | exit | the refusal |
|---|---|---|
| the tip | 0 | `WRWALKER HOLD — judged 12726 · LIT 705 · LIT-NAME 10615 · DARK 1406 (reviewable 396)` |
| + the birth writer | **1** | judged 12734 · DARK 1414: eight rows `✗ DARK and unregistered: eid on institutions — the engine writes it on every world and no counting surface reads it. Ceiling 0: light it, add a row naming its door, or bank it through the governed door.` — the same for `eid on factions`, `charter`, `garrison`, `magicDef`, `mercenary`, `walls`, `watch` (the Defense copies) |
| + the writer + the honorific's reader of `eid` | **1** | the same eight: a pick KEY is not a counting surface, and an id is never printed, so it can never be LIT |
THE STEP: eight DARK rows added through writer-reach's own governed door, each naming the reason (an identity key, by
design never printed; its readers are pick keys and joins). That is a register raised by its door in the writer's own
commit, with the owner's sign as every DARK row (5.3). Nothing else: no ceiling is raised by hand, and the
observed-shape register moves not at all. A reader of `eid` on a row born OUTSIDE the corpus's producers
(an event's row, a DM newcomer) is still grounded on the same shape and passes. K9 ("the instrument lives"): producer 2
never lives its records, so the corpus sees born rows only; `eid` is written at birth, so K9's cure changes nothing for
it (its lived rows keep their ids); and the 51 dormant `id` reads stay exactly as frozen (the key is not touched).

### 5.2 Every other register, walker and golden the writer moves — CONFIRMED by running them (`results/tests-*.txt`)
THE RUN: every test file that names a golden (`git grep -l` for `golden(-master)?.json`, the freeze register, `GOLDEN`:
124 files) and the nine shape and draw instruments (observed-shape walker, corpus graph, migration; the two news
contracts; the prose-family contract; flavor fields; the wiring census; writer-reach's walker): 133 files, 530 suites,
2,056 cases, once on `wt-base` (the tip) and once on `wt-osr` (the tip + the writer alone), 04:20 to 04:59 UTC.
| | the tip | + the writer |
|---|---|---|
| cases passed / failed | 2,019 / 29 | 1,997 / 37 |
| RED ONLY WITH THE WRITER | — | **8, all `tests/lint/writerReach.walker.test.js`** (the frozen `shapesDigest` against the in-process corpus; the population 12,734 against 12,726; the eight DARK `eid` identities unregistered; the banked cohort 1,414 against 1,406; the two mutant arms and the lit-dial arm on the same digest) |
| red on both, the FAILURE CHANGED by the writer | — | `tests/build/engineBundleReplay.test.js` (the engine-generate birth: the COMMITTED engine bundle no longer equals the in-process birth); `tests/generators/generationForkCensus.test.js` (A1's control row hash `992a6d…` becomes `d18b5e…`); `tests/property/espionageDormancyFence.test.js` (FENCE 1, the 360-town driven golden's hash); writer-reach's surfaceReach grammar (`eid on charter is missing from the frozen surfaceReach`) |
| red on both, the failure IDENTICAL (the line's own reds, untouched) | 24 cases in 15 files: `generatorGoldenMaster`, `generatorGoldenMasterLit`, `dossierProseManifest`, `heraldKnowledgeDeskGolden`, `dmLayerGoldenIsolation`, `pipelinePinnedMode`/`Choosers`, `nameHeldThroughAssembly`, `powerEconomyFreshness`, `rosterFinalUnderHeldRoster`, `editWorldFactResources`, `townCartographyCalibration`, `worldFactRederive`, `sovereigntyLightingContract.walker`, `engineBundleReplay` (2 of its 3) | |
| re-run alone (a worker was killed for memory during the batch): `observedShapeReaders.walker` + `newsHeadlineContract.walker` | 55 of 55 | **55 of 55** |
EACH ONE's DOOR (IDS-1's commit): writer-reach's register (its governed write: the eight DARK rows, the digest, the
population, the cohort); the fork census's control row (its own re-record); the espionage fence's constant (its stated
known-stale rule, re-recorded with the cause); and **THE ENGINE BUNDLE: the committed edge bundle must be rebuilt for the
edge birth to carry `eid`. A seat never rebuilds an edge bundle: THAT IS THE OWNER's HAND**, and until it is rebuilt an
engine-generated birth carries no ids (then minted at the owner's load by IDS-2, from the same seed: the same values). The
golden masters' own comparisons do not see `eid` (their failure is identical, byte for byte): they move by nothing here.

### 5.3 What the OWNER signs
- **THE GOLDENS AND REFERENCE RECORDS** the writer moves (5.2's list), re-recorded in IDS-1's commit with ONE cause stated
  ("every born house, power and Defense copy holds `eid`; nothing else moved: 1,800 of 1,800 stripped-equal").
- **WRITER-REACH's EIGHT DARK ROWS** (5.1), each naming its door: added by the governed write, signed as a register change.
- **THE SIZES**: `domain/entityIds.js` and the stretched key join the generation worker and the first paint
  (`sha256Hex` is already in first paint through `people/cardVeil.js`). NOT MEASURED HERE: `tools/sizes.mjs` on a fresh
  `rm -rf dist; npm run build`, in IDS-1, for the owner's size signing.
- **THE SECURITY POSTURE OF SECTION 8**: the seed's entropy, a new town's random id, the stretched key, and any sentence
  at `SeedField` are the owner's (security posture and a changed promise); a config cut on the SQL side is a migration.

## 6. THE BUILD's ORDER (each unit its own commit, its red-first test and its proof; after 124b, before the share veil)
| unit | what | red first | proof |
|---|---|---|---|
| **IDS-0** (test only) | the guard: every born row of `institutions[]` and `powerStructure.factions[]` holds an `eid` of the shape `^[hp]_[0-9a-f]{16}$`, unique in its town; a born record with every `eid` stripped (deep) equals the record born with the writer switched off | red at the tip (no `eid`) | — |
| **IDS-1** | `domain/entityIds.js` (`eidFor`, `stampBirthIds`; a leaf importing `content/contentFingerprint.js :: sha256Hex` alone) and its one call at the pipeline's close | IDS-0 green | 1,800 of 1,800 stripped-equal (this design's probe, re-run on the unit's tree); the observed-shape gate exit 0; writer-reach's eight DARK rows added by its governed door (5.1) and the script exit 0; the fork census's control row and the espionage fence's constant re-recorded by their doors; the engine bundle's replay named for the owner's rebuild (5.2); the goldens of 5.2 re-recorded with ONE cause stated (owner signs); sizes measured (5.3) |
| **IDS-2** | the old record: `normalizeSettlement` mints where `_seed` is held and a row has no `eid` | a born record with its ids stripped loads with ids EQUAL to a fresh birth's (the same function); a served record (no `_seed`) loads with none; load → rename → reload gives the same ids | the same 1,800 through `normalizeSettlement`: ids equal to birth's, 1,800 of 1,800 |
| **IDS-3** | the later writers (1.4): the event's rows (`addFaction`, `addInstitution`: the event-id salt), the tier's rows, the DM newcomer's row (`eid` = its `dm:minted:` id), the coup (kept), the imports (carried) | one case per writer: the row holds an `eid`, no counter, a removed row's id never dealt again | the pulse's soak goldens: named and re-recorded by their door if they move |
| **IDS-4** | A30: `cardHonorificOf` keys on the row's `eid` (`pickKeyOf`'s rule: the id where the row holds one, else the name) | K8's five V towns: the power-seat face's honorific through its power's rename, equal under the id key | the pages: 11,538 / 10,670 cards re-deal once (4.1), a rename then moves 0 / 0 picks (the one V town that differs prints the power's name in its title: a spelling) |
| **IDS-5** | A15: the conflict hook's draw key = the parties' rows' `eid` | K8's dp-hamlet-83, dp-village-30 | 4.2's counts |
| **IDS-6** | the second homes: the ledger-leak's `carryCanonicalWords` matches a copy by `eid` first, by name where the copy holds none | a house rewritten and (by the ledger) renamed: its Defense copy matched by id, unmatched by name today | lands AFTER the leak's cure (it edits that cure's function) |
| **IDS-8** (AS RULED, R5, section 9) | the six view-time seeders read `viewSeedOf(s)`: a NEW town's stored random id on both pages; an OLD town's `_seed ?? id` as today | a new town's owner v1 map equals its reader's | old towns: 0 of 1,260 owner views moved (C and V); new towns: owner = reader except what the veil hides |
| **IDS-2b** (THE CARRY, R4 and A4, section 9) | `carryIds` after `rederive`: a surviving row (kind, BORN name from the previous birth by position, occurrence) keeps its `eid`; a new row a fresh one | a governing power renamed, then a re-derivation that keeps it: carried (0 of 524 / 480 by the record's name); and dp-thorp-5's terrain change: 8 ids on other houses by index | 540 + 540 runs: 0 ids on another entity, 0 duplicates, 0 removed ids reused; the renamed power carried 524 / 480 of 524 / 480; the honorific equal to the name key |
| **IDS-7** | the voices' power card (`powerCardId` from the row) | the ruling power's rename on C: 419 towns move by name, 13 by id (spellings) | lands with or after the voices lane, whichever is second |
LANDS AFTER 124b (it reads K3's leaf for nothing; it shares `cardDoor.js` with K3-4's withdrawn row only) AND BEFORE THE
SHARE VEIL. WHAT THE SHARE VEIL's ALLOW-LIST WANTS FROM THE IDS: `eid` allowed on `institutions[]`,
`powerStructure.factions[]` and `defenseProfile.institutions.*[]` (opaque by (1)(a); today's four roads already pass it,
CONFIRMED); its own addresses MAY move to `eid` (K4 cured by construction) if it carries the stored deltas (Q7); and the
seed's oracle (section 8) is the veil's, not the ids'. AFTER THE RELEASE: people's ids (4.5); the 51 dormant `id` reads,
each audited and either pointed at `eid` or deleted (the observed-shape door: a lowered row); a campaign's stored references
by id; `institutionCardId` by id; a house's KIND by its catalogue id (K7, standing).

## 7. WHAT I COULD NOT SETTLE (for the chair; each with the measure that settles it)
1. **THE WINDOW** (section 3): between the owner's load of an old town and his next save, his page is id-keyed and a
   reader's is name-keyed (they differ by section 4's re-deal). Accept it, or write the ids to the local row at load (a
   write the owner did not make)? A ruling, not a measure.
2. **IS THE MINT TIME READABLE BY A READER?** Settles a minted seed's cost (1.3). Measure: every served field and gallery
   row column holding a time (`timestamp`, `savedAt`, `created_at`, a history date), against the seed's base36 prefix on
   local saves.
3. **LINEAGE SEEDS** (`lineage:<campaignId>:<satellite.id>`): are both served (a campaign share, the member's history)?
   Measure: one lineage member's served record and its campaign's shared payload, searched for both.
4. **A COUP KEEPS THE ROW's `eid`** (1.4). Measure: K3's 40 coups, each first use's pick before and after.
5. **`mintClaimedId` STARTS AT `claimed.size`**: a removed newcomer's id can be dealt again (pre-existing, by reading).
   Measure: add, add, remove the first, add: the third id against the first.
6. **A RE-DERIVATION WITH A CHANGED ROSTER** re-births with ids by index: index `n` may then name another house.
   Measure: `rederive` with each world-fact pin on C and V, the rows whose (catalogue id, name) at an index changes; the
   proposed rule: the re-derivation carries the record's ids onto the rows it matches, and births ids for new rows only.
7. **THE STORED VEIL DELTAS** keyed by today's slugs (`gallery_member_overrides`, frozen snapshots): how many rows the
   addresses' move to `eid` would have to carry. Measure: the owner's database (no hosted database from a seat).
8. **PEOPLE's IDS**: a unit of their own, measured first (the person picks re-deal), or after the release.
9. **THE RESIDUALS UNDER THE ID KEY**: A15's 40 | 36 rename towns are spoken forms of a name (dp-hamlet-43 CONFIRMED by
   its diagnostic: "The Guard" for "Military/Guard"), not picks; measure: the same probe with the page's own spelling
   functions (`powerNameWithArticle`, `powerSentenceName`) mapped on both sides. The voices' 13 are a kind read from the
   name in the voices code (two CONFIRMED): the voices lane's, under K3's stored kind; measure: the 13 with the K3 leaf's
   `kind` read in `cardsOf.js`.
10. **THE COMMITTED ENGINE BUNDLE** (5.2): until the owner rebuilds it, an engine-generated birth carries no `eid` and
   IDS-2 mints them at the owner's first load (the same function, so the same values: PLAUSIBLE; measure: the bundle's
   birth through `normalizeSettlement` against the in-process birth, every `eid` equal).

## 8. THE SEED's ORACLE (the chair's addition, 04:20 UTC; pre-existing; the share veil lane's to cure)
### 8 (a) END TO END: CONFIRMED (`probes/zz_seed_oracle.test.js.txt`, 04:30:44 to 04:30:51 UTC; `results/seed-oracle-dp-city-149*.json`)
V dp-city-149 (a typed-style seed), served by the product's own projection: `applyVeil(toPublicSafe(record))` with the
default veil. **FROM THE SERVED RECORD ALONE, TWO FIELDS:** `id` (`s_890bdc821c6b138b`) and `config` (50 keys; `config` is
on the public allowlist). The dictionary `dp-<size>-<0..399>` hit the seed after 1,750 FNV tries, in 3 ms. Then
`generateSettlementPipeline(served.config, null, { seed, customContent: {} })` (and through `birthConfig`: the same):
**houses, powers and people EQUAL the born record's.** The whole record differs only in `stress`, `stressors`, `config`,
`_config`, `simulationTrace`, `generationCoherenceReceipt` (the served config lacks `_routeIntent` and
`intendedStressTypes`, so the stress draw differs; the stress is served anyway). Nothing else was needed: no tier, no
toggles, no custom content. **RECOVERED, WHAT THE VEIL HID:** 7 hidden houses with their descriptions (Smuggling network,
Multiple criminal factions, Front businesses, Whisper market, Black market, Contract killer, Underground network); 1 hidden
power (The Independent Bloc); for 74 of 74 people the fields the projection strips (`secret`, `goal`, `plotHooks`, `power`,
`gender`, `importance`, `structuralRank`; for 8 also `title`, `role`, `institution`, `memberships`); keys named
secret/dm/hook/private/truth: 7 served, 175 regenerated; 1,169 strings the served record lacks. **THE BOUND:** a born,
unedited town. A DM's edits, ledger entries and added rows are not in the seed and are not recovered.

### 8 (b) THE RECOMMENDATION (the chair asked for one, not a menu)
1. **NOW, SMALL, NO RECORD MOVES: raise the minted seed's entropy** (`kernel/prng.js :: SEED_ENTROPY_LEN` 6 → 13: 36^13 ≈
   2^67 random bits, more than the served id's 64). Every new minted town's served id then names no seed, and its content
   cannot be searched (2^67 births). Old towns: nothing moves. One constant and the kernel test that reads it by name.
2. **IN THIS RELEASE, WITH W-10: no served value is a FAST function of the seed.** (i) A NEW town's `id` is minted from
   WebCrypto at its first normalize and stored (K6: the id follows the record); an old town keeps its id. (ii) Every
   served value made from the seed (the entities' `eid`, and in the share veil's cure the veiled faces' ids) is made from a
   STRETCHED KEY of the seed, `K = sha256` iterated about 2,560 times over `"<seed>|ids"` (CORRECTED in 8 (h) (2): my first
   "160 rounds, 2 ms" was the client's cost, not the attacker's), never from the seed straight: deterministic (the same typed seed gives the same ids), nothing new stored, no
   migration, and a guess checked through it costs what checking it through the page's own content already costs (one
   aborted birth, 2 ms on a thorp: (c)). Without (ii), closing the id would only move the fast oracle to `eid` (one
   SHA-256 a guess, 13 µs) and to the veiled faces' ids (today's `sha256(seed|slug)`, per catalogue slug).
3. **A TYPED SEED CANNOT BE MADE SECRET BY ANY TRANSFORM**: the page's content is the seed's function, so a guess is checked
   by a birth (c). The feature promises the same town for the same seed; with a dictionary a reader recovers a guessable
   one in minutes to hours. THAT IS THE OWNER's: a sentence at `SeedField` and on the share screen, or a typed-seed
   town's hidden born content is called not secret.
4. **A TOWN ALREADY BORN FROM A GUESSABLE SEED AND ALREADY PUBLIC HAS NO CURE SHORT OF TELLING ITS OWNER.** Its id and
   config are served and cached, its frozen snapshots hold them, and its content checks a guess anyway; changing the id
   now re-deals its owner's page once (55 to 72 lines a town, (e)) and closes nothing. Plainly: no cure.

### 8 (c) THE CONTENT ORACLE: a guessed seed checked against what the page shows (CONFIRMED, `probes/zz_cfg_regen.test.js.txt`; `results/regen-from-served.txt`)
| | C (180 sampled, every 5th) | V (144 sampled) |
|---|---|---|
| born houses, powers and people regenerated EXACTLY from the served `config` and the seed | **180** | **142** (dp-city-25, -75 not: their stress roll) |
| ... from the served `tier` ALONE (the wizard's defaults) | **180** (C's towns were made with the size alone) | 0 |
| ONE CHECK = one birth, median ms by size (one core, under load) | thorp 32, hamlet 35, village 55, town 144, city 295, metropolis 417 | thorp 32, hamlet 39, village 55, town 118, city 276 |
| ONE CHECK ABORTED at the first step where every shown house is drawn (NOT THE FLOOR: the first step's draws against the served population cost about 10 µs, section 9 R2) | a thorp: 2.1 ms at `assembleInstitutions`; the probe's abort did not fire on larger towns (the shown houses are added by later steps), so their check is the full birth | |
FNV checks a guess in 0.13 µs (7.5 million a second, CONFIRMED). A birth is 2 ms to 0.4 s: 15,000 to 3 million times
dearer. WHAT IT LEAVES: a TYPED seed from the corpus-style dictionary (2,400 words): 5 seconds (a thorp's aborted check)
to 16 minutes (a metropolis's full birth) on one core; from a million-word dictionary: about half an hour to about 116
core-hours (minutes on a rented machine of many cores). A MINTED seed
(`Date.now().toString(36)` + a 3-character sequence + 6 base36 from WebCrypto, about 31 random bits): even with the mint
known to the millisecond, 2^31 checks ≈ 50 core-days at a thorp's 2 ms; with the hour known, out of reach. WHAT NARROWS
THE MINT: no served record field holds a time (the 28 served top-level keys, CONFIRMED on dp-city-149); the gallery's
list functions serve `published_at` and `updated_at` (PLAUSIBLE, `supabase/migrations/147_*.sql`, the `returns table`),
which bound the mint from above.

### 8 (d) THE CONFIG (CONFIRMED by the page harness, `probes/cfg-harness.jsx.txt`; `results/config-reads-shared-page.jsonl`)
Each of the 50 served `config` keys stripped from the stamped record, the SHARED page rendered (`rename-harness.jsx ::
sharePage`, jsdom), the lines diffed (the same page rendered twice: 0 lines of noise):
| town | lines | keys the shared page reads (lines that move without it) | all 50 stripped |
|---|---|---|---|
| V dp-village-12 | 429 | tradeRouteAccess 4, culture 6, monsterThreat 6, nearbyResources 2, magicLevel 13 | 34 |
| V dp-town-3 | 851 | tradeRouteAccess 4, culture 2, nearbyResources 2, nearbyResourcesDepleted 4, _seatLawVersion 33, magicLevel 11 | 59 |
| V dp-city-149 | 2,059 | tradeRouteAccess 13, culture 2, nearbyResources 5, nearbyResourcesDepleted 4, magicLevel 9 | 39 |
SEVEN KEYS ARE READ; WITH ONLY THOSE SEVEN SERVED, THE SHARED PAGE MOVES 0 LINES on 3 of 3 (`results/id-replaced-and-config-kept.jsonl`).
WHAT THE BIRTH NEEDS (each key stripped, the town re-born, 15 + 12 towns): `settType`, the law versions
(`_densityLawVersion`, `_seatLawVersion`, `_fortuneLawVersion`: product constants), and on V also `culture`,
`monsterThreat`, `tradeRouteAccess` (read by the page anyway), `terrainOverride` and `_randomizePriorities` (a boolean).
SO A CONFIG CUT IS HYGIENE, NOT A CURE: the unread keys the birth needs are constants, a boolean and a terrain the page
describes; and a town made with the wizard's defaults needs nothing but its tier.

### 8 (e) WHAT CAN GO INTO PRODUCTION SOON AND SMALL (measured for what a reader's page then shows differently from the owner's)
| change | where | the reader's page against the owner's | it closes |
|---|---|---|---|
| (1) the minted seed's entropy raised | `kernel/prng.js` | identical (nothing served changes) | the FNV oracle and the content search for every NEW minted town |
| (2) the served config cut to the 7 read keys | `publicSafe.js` + its SQL twin (a migration: the owner's) | identical: 0 of 429 / 851 / 2,059 lines move | nothing material (8 (d)) |
| (3) the served `id` replaced on the public roads only | the projection | the reader's Daily Life re-deals: 6 of 429, 7 of 851, 6 of 2,059 lines differ from the owner's page (TOO NARROW: lines only; maps and interiors and the builder's Traditions count, 8 (h) (6)) | the fast oracle, for every town incl. old ones; the content oracle stays |
| (4) the record's `id` re-minted (old towns) | the record | the OWNER's page re-deals once: 55 of 714, 59 of 1,315, 72 of 3,177 lines (Traditions, the PDF's prose, Daily Life, Defense, Economics) | as (3), with owner and reader equal again |
(3) is the smallest that closes the fast oracle on towns already shared, at the price of a reader's page that differs
from the owner's on a handful of Daily Life lines; it does nothing against (c) and nothing for the veiled faces' ids. MY
ORDER: (1) now; (3) only if the chair accepts that difference, else nothing for old towns but the owner's word (b 4);
(2) is not worth a migration.

### 8 (f) Every served value that is a function of the seed or of a hidden thing (CONFIRMED over ten C towns' served records, `probes/zz_served_hashes.test.js.txt`, `results/served-hashes-10-towns.json`)
| served value (where) | what it hashes | a dictionary reaches it? | count in the ten towns |
|---|---|---|---|
| `id` | FNV-1a 64 of `_seed` | YES for a typed seed (8 (a)); a minted one per (c) | 10 |
| `npcs[].id`, `relationships[].from/.to`, `relationships[].id` (`tie_npc_veiled_…`) of a veiled face | `npc_veiled_` + sha256(`<seed>\|<slug>`) of a HIDDEN house (68) or power (7) | a FAST check of a seed guess (one SHA-256 per catalogue slug); with the seed, the slug names the hidden house. AND ITS PRESENCE COUNTS: each served veiled face is a hidden faced house or a veiled power (1,560 C, 1,370 V served on the corpora) | 75 |
| `npcs[].id`, `relationships`, `stress(ors).cast.*` (`npc_<slug>`) | the house's NAME, plain | needs none (no hidden house spelled: 0) | 1,103 |
| the same (`npc_power_<slug>`) | the power's NAME, plain; after a rename the BORN name | needs none | 7 |
| `powerStructure.economyInputFingerprint` (`power-economy-v1:<8 hex>`) | FNV-1a 32 of [tier, prosperity, safety label, food label] | YES at once (four small label sets); it leaks only where a DM hides one of those labels | 10 |
| `activeConditions[].id` (`condition.war_pressure.gb9cma`) | a 6-character suffix whose source is not traced here | unknown | 4 |
| `eid` (the scratch writer) | sha256(`<seed>\|eid\|<kind>\|<n>`) | a FAST check of a seed guess: hence 8 (b) 2 (ii) | 540 |
| every born text (`publicProse`, names, descriptions) | the seed through the generator | by a birth per guess (c) | — |

### 8 (g) What the ids should be salted with (the chair's (d))
- **THE STRETCHED KEY OF THE SEED (8 (b) 2 (ii)), NOT A STORED SECRET.** A born row: whoever has the seed regenerates the
  born town whole (8 (a)), so no salt can hide a born row from him; what the salt must do is not make the seed EASIER to
  find than the page does, and the stretched key does exactly that. A per-town secret minted at birth and never served
  would cost a new key the DM-full roads must strip (the client's `full: true` deletes named keys only;
  `_gallery_dm_full_json` strips `_seed`, `_regenSeed`, `_config`: a migration), ids no longer reproducible from the seed
  (a re-derivation and a second forge of one typed seed would deal other picks) and a goldens' churn, to hide only what
  regeneration shows.
- **A ROW NOT BORN** (a DM's newcomer, an event's row, a tier's row): its existence is not in the seed, so a seed-salted
  COUNTER would let a seed-knowing reader count the hidden ones by the gaps. TODAY's newcomer layer id
  (`mintDmId(seed, 'minted', claimed.size)`) is exactly that (PLAUSIBLE: not executed with a hidden newcomer). So: a
  person's act mints a random `eid` (WebCrypto, stored, no draw); a pulse's or an event's row takes the stretched key and
  the EVENT's own id (deterministic for the pulse's replay; replaying it also needs the campaign's private inputs).
- **DOES THE READER NEED THE VALUE?** For the picks, yes: a pick hashes the key's material, so both pages hold the same
  value. For the second-home match, only equality. Nothing a reader does needs the counter.

### 8 (h) THE CHAIR's RULINGS ON 8 (04:51 UTC) AND THE LEAK BUILDER's THREE FACTS (05:01 UTC), each met by my own measure
**(1) THE ENTROPY RAISE (`SEED_ENTROPY_LEN` 6 → 13), its red-first case and its proof** (CONFIRMED on a scratch tree at
`c05a7a6bc`; `probes/zz_seedEntropyBits.test.js.txt`, `results/entropy-*.txt`):
- RED FIRST, at 6: `a minted seed outweighs the served id > the host entropy of a minted seed is more than 64 bits` —
  `AssertionError: expected 31.019550008653873 to be greater than 64`; its second case (200 mints, each tail
  `SEED_ENTROPY_LEN` base36 characters, all distinct) green.
- GREEN, at 13: that file and the kernel's own `tests/kernel/prngSeedEntropy.test.js` together, 9 of 9.
- NO FIXED-SEED BIRTH MOVES: the 1,800 births of C and V on the raised tree against the tip's hashes: **1,800 of 1,800
  byte-equal** (a birth with a seed never calls `generateSeed`).
- THE LANDING STEP, NAMED: three committed edge bundles carry the constant (CONFIRMED by grep: `_shared/engineBundle.js`,
  `_shared/aiOutputSchemaBundle.js`, `_shared/aiCharterBundle.js`), so their replay pins go stale: their rebuild is the
  OWNER's hand (a seat never rebuilds an edge bundle). Old towns: nothing (their seeds are stored).

**(2) RULE 1 IN ITS FINAL FORM, WITH THE STRETCH's ARITHMETIC FROM THE ATTACKER's SIDE** (CONFIRMED rates,
`probes/nativesha.mjs.txt`, `probes/shabench.mjs.txt`):
- THE RULE: an entity's `eid` (and, in the share veil's cure, a veiled face's id) is made from `K`, the seed's stretched
  key, never from the seed straight; a NEW town's `id` is minted from WebCrypto and stored; WHATEVER SEEDS A VIEW-TIME DRAW
  IS THE SAME VALUE ON BOTH PAGES AND IS NOT THE SEED (below, (6)).
- THE ROUNDS: native SHA-256 here runs at 1.06 µs a hash (node's crypto, under load; the builder measured faster): to make
  one guess cost what the cheapest content check costs (a thorp's aborted birth, 2.1 ms) the key needs about 1,900 to
  2,560 rounds, NOT 160 (160 rounds cost the attacker 0.13 to 0.17 ms: MY FIRST FIGURE WAS THE CLIENT's COST, the builder is
  right). The client pays 2,560 × 12.7 µs ≈ 33 ms with the sync `sha256Hex` (the builder: 35 ms), or about the attacker's
  own 2 to 3 ms through WebCrypto's PBKDF2 if the key is derived before the sync pipeline runs and handed in (the birth
  already passes an async door, the worker; PLAUSIBLE).
- WHAT THE SLOWEST PAGE PAYS: NOTHING. No page derives a stretched value: the ids are STORED at birth and read back, a
  reader never holds the seed, and the owner's page reads the stored ids. The key is paid once per birth (in the
  generation worker) and once per old town at the owner's first load (IDS-2), memoised per seed.
- THE PROOF THAT A GUESS IS THEN NO CHEAPER THAN THE CONTENT CHECK, AND ITS LIMIT: 2,560 native rounds ≈ 2.7 ms ≥ the
  thorp's 2.1 ms aborted check, on a CPU (CONFIRMED by the two rates). ON A GPU an iterated SHA-256 is thousands of times
  cheaper, and no stretch the client can afford matches it, while the content check runs the JS generator on a CPU. SO
  THE STRETCH IS A MARGIN, NOT A WALL: the wall is the entropy (2^67 checks at any price), and a typed seed is lost to the
  content check anyway.

**(3) THE TWO SENTENCES, FOR THE OWNER's VETO:**
- AT THE SEED FIELD: "A seed you type rebuilds this exact town for anyone who guesses it, with everything you hide when
  you share it. Leave it empty and the seed is one no one can guess."
- IN THE SHARE DIALOG (a town whose seed was typed): "You typed this town's seed. Anyone who guesses it can rebuild the
  town and see what this share hides."

**(4) COUNTING THE TOWNS ALREADY PUBLIC WITH A GUESSABLE SEED, WITHOUT READING THEIR CONTENT** (PLAUSIBLE until the owner
runs it: the table `public.settlements` with the record in `data`, `visibility` and `unlisted_slug` as migrations 147 and
the 2xx visibility rule read; a minted seed is 17 base36 characters since `2af4a03db` on 2026-08-30 and 14 before it):
```sql
select count(*)                                                                  as shared,
       count(*) filter (where data->>'_seed' is null)                            as seedless,
       count(*) filter (where data->>'_seed' like 'lineage:%')                   as lineage,
       count(*) filter (where data->>'_seed' !~ '^[0-9a-z]{14}$'
                          and data->>'_seed' !~ '^[0-9a-z]{17}$'
                          and data->>'_seed' not like 'lineage:%')               as typed_shape
from public.settlements
where is_public or visibility in ('public', 'unlisted');
```
It reads the seed's SHAPE only (never its value out of the database, never the town).

**(5) THE VEILED FACES, A FINDING OF ITS OWN IN TODAY's LINE** (CONFIRMED on all 1,800, `probes/zz_veiled_faces.test.js.txt`,
`results/veiled-faces-C-V.jsonl`; NOT ON MASTER: the veiled id was introduced by `48bcc1f3e` on 2026-11-08,
FIX-PUBLIC-VEIL's second seat, which is not an ancestor of master `db832c892`, CONFIRMED by `git merge-base`):
| share A (the default veil), served people whose id is `npc_veiled_…` | C (900) | V (900) |
|---|---|---|
| served veiled faces | 1,560 | 1,370 |
| ... of a HIDDEN house / a HIDDEN power | **1,556 / 2** | **1,361 / 6** |
| ... of a served power / unmatched | 0 / 2 | 3 / 0 |
| hidden houses that have a served veiled face | **1,556 of 1,558** | **1,361 of 1,361** |
| towns where a served face stands for a hidden thing | 403 | 365 |
THE ROAD: `toPublicSafe` default keeps every person and its `id` (a veiled face loses its title, role and house, not its
id; CONFIRMED on the payload); the SQL sanitizer's person allow-list (033, 206) keeps `id` too (PLAUSIBLE, by reading);
`relationships[].from/.to/.id` (`tie_npc_veiled_…`) repeat it (75 references in ten C towns, 8 (f)). THE READER: the people
list and the relationships (PLAUSIBLE, which tab prints them not rendered here). SO A READER COUNTS THE HIDDEN HOUSES BY
COUNTING `npc_veiled_` IDS, EXACTLY on 99.9 | 100% of them. The cure is the share veil's (a hidden house's people leave
the served record with it, as its row does), not the ids'.

**(6) THE VIEW-TIME DRAWS SEEDED FROM THE SEED: THE PLAYERS SEE ANOTHER MAP THAN THE DM** (CONFIRMED on the line's tree,
`probes/zz_view_seeds.test.js.txt`, `results/entropy-and-view-seeds.txt`; 180 C and 180 V towns, every fifth):
six view-time seeders read `_seed ?? id` RAW, not through `pickKeyOf` (`townMap/townMapModel.js:361` v1,
`townMap/townLayoutV2.js:251` v2, `interior/interiorModel.js:200`, `lib/spatialSubstrateDerive.js:52`,
`traditions/politics.js:90`, `traditions/genesis.js:387`'s pre-0.10.0 arm; the desks read `pickKeyOf(s, s._seed ?? s.id)`,
which is the id on both pages). The owner's page holds `_seed`, the reader's does not, so:
| the owner's view EQUALS the reader's | C (180) | V (180) |
|---|---|---|
| town map v1 | **0** | **0** |
| town map v2 | 46 | 10 |
| spatial substrate | 0 | 0 |
| interiors (4 houses a town) | **0 of 720** | **0 of 720** |
| the reader's EQUALS the owner's record seeded from its id (the rest: what the veil hides changes the map) | v1 99, v2 99, interiors 678 of 720 | v1 112, v2 112, interiors 693 of 720 |
THE LEAK BUILDER's render (24 towns, 18 tabs, the served id replaced: Traditions 253 of 324 lines, Defense 18 of 967, maps
v1 12 of 12, v2 8 of 12, interiors 12 of 12) stands beside mine: MY 8 (e) TABLE's "6 of 429, 7 of 851, 6 of 2,059" WAS TOO
NARROW (my harness's walk counts lines, not maps or interiors, and saw Traditions move only on the owner's page).
THE REQUIREMENT, IN THE DESIGN: every view-time draw is seeded by ONE value, the same on both pages and not the seed: the
town's stored `id` through `pickKeyOf`'s rule. A STORED, OPAQUE, RANDOM PER-TOWN id FITS ALL THREE NEEDS AT ONCE (both
pages hold it; it is no function of the seed; it shows no order or count) — for a NEW town. AN OLD TOWN keeps its FNV id:
the same on both pages (so the six seeders moved onto it make the owner's maps equal the reader's: the OWNER's v1 map,
interiors, substrate and politics re-deal once, on every town; the reader's stay as they are), but still a function of
the seed (the oracle of 8 (a)); re-minting it would re-deal the owner's whole id-keyed page once more and close the oracle
only for a town whose seed is not already guessed. A UNIT IN THE BUILD (IDS-8, below), before the share veil.

### 8 (i) IS A STRETCHED FUNCTION OF THE SEED THE RIGHT K, OR A PER-TOWN SECRET MINTED AT BIRTH? (the chair's question, 05:08 UTC; my answer before the reader's)
**WHAT A SEED-KNOWING READER ALREADY HAS.** Whoever knows the seed regenerates every BORN row (8 (a): houses, powers,
people, their stripped fields). So for a born row, no K can hide anything from him: a minted K would make his ids
unreadable while the regeneration hands him the rows they name. What a minted K REMOVES is one oracle: the `eid` as a
cheap check of a guessed TYPED seed. The content check stays (2.1 ms to 0.4 s a guess on a CPU, 8 (c)), and a typed seed
falls to it in minutes to hours. A MINTED seed at 13 characters falls to neither (2^67). So the stretch's gap to a minted
K is real in ONE case only: a typed seed, guessed on a GPU, whose town a CPU would also find, more slowly.

**WHAT A MINTED K COSTS (every item measured above or by reading; the reader's page needs the ids' values only, never K):**
1. **A STORED SECRET NO ROAD MAY SERVE.** The public allowlist drops a new top-level key, but the DM-full share does not
   (`toPublicSafe` `full: true` deletes named keys; `_gallery_dm_full_json` strips `_seed`, `_regenSeed`, `_config`): a
   client delete and a SQL migration, the owner's hand. (A per-ROW random `eid` instead of a per-town K needs no secret at
   all, and is the better form of the same idea.)
2. **THE DETERMINISM LAW.** A birth is a pure function of its seed; entropy enters at `kernel/prng.js` alone
   (`determinismBanCoverage` pins the sanction). The mint must sit OUTSIDE the pipeline, beside the random town id ruled in
   (2), in the one sanctioned file (a `mintOpaqueId()` next to `generateSeed`), at every birth road: the store's generate
   action and its worker, the instant world, a lineage member, the edge's `engine-generate` (a bundle rebuild: the
   owner's), an import without ids.
3. **THE SECOND HOMES.** Written inside the pipeline, the id lands on the Defense copies by reference (3,031 | 2,975,
   section 2). Minted after the birth, it reaches them only where the record arrived by structured clone (the worker keeps
   shared references, PLAUSIBLE); the edge road returns JSON, where the copies are separate objects and could be matched
   to their rows only by name: LL-5's free match is lost on that road.
4. **THE INSTRUMENTS.** The observed-shape corpus runs the pipeline; a key minted after it is unseen, so its first reader
   reds the gate (5.1's "NEW eid … ceiling 0") until the explained-writer bank (M8/M9, a governed step) names the door;
   writer-reach the same. Tests that read ids need an injected mint.
5. **OLD TOWNS.** Minted at the owner's load, the values differ on every reload until the next save (the owner's
   id-keyed picks re-deal per reload in that window) unless the load itself writes the row; the stretched K gives the same
   values on every load from the stored roster.
6. **TWO BIRTHS OF ONE TYPED SEED** get other ids. NOTHING IN THE PRODUCT REQUIRES THEM EQUAL that ruling (2) has not
   already given up: a new town's random `id` already makes two forges of one seed deal other id-keyed picks. The record's
   content stays equal (the promise is the town, not its ids). The goldens and the corpus need the mint injected.

**WHICH I WOULD BUILD: THE STRETCHED K** for born rows and for old towns (deterministic; written once, inside the pipeline,
before any road can part the copies; no secret, no migration, no new door, the corpus sees it), with person-made rows
minted at random and event rows salted by the event's id (1.4), and the minted seed's entropy as the wall. The minted
per-row id buys safety only against a GPU on a typed seed whose town is already lost to a CPU, and pays for it with a new
door on every birth road, the edge bundle, a governed step at two instruments and LL-5's match on the JSON road. IF THE
OWNER RULES that a typed seed must be no easier to guess through an id than through the page on any hardware, build the
per-ROW random id at the random town id's door (not a stored per-town K), with the five costs above.

## 9. THE CHAIR's RULINGS ON THE READER's VERDICT, MET (R1 to R6; the reader: "THE DESIGN STANDS IF AMENDED", `lane/reader-ids-design-2026-11-29` at 8da4d46c6)
**R1. K IS THE STRETCHED KEY OF THE SEED; no per-town secret.** As 8 (i) recommended; the reader agrees for the same reasons.

**R2. THE CONTENT ORACLE's FLOOR IS ABOUT 10 µs A GUESS, NOT 2 ms; THE ENTROPY IS THE WALL** (CONFIRMED by my own run,
`probes/zz_first_step.test.js.txt`, `results/first-step-check.json`; 60 C + 60 V towns, 20,000 wrong seeds each, under load):
an attacker replays only the FIRST step's draws (`createPRNG(seed).fork('resolveConfig')`, the five priority rolls where
`_randomizePriorities` holds, then the population) and compares the SERVED `population`. It reproduces the served
population on **120 of 120** towns, costs **9.5 to 10.6 µs a guess** (median by size; the reader measured 6 µs), and lets
through 3.9% of wrong seeds on a thorp, 0.3% on a village, 0.04% on a town, none on a metropolis (each survivor is then
settled by a second step). So 8 (c)'s "2.1 ms, a thorp's aborted birth" was NOT the floor, and 8 (h) (2)'s round count
does not protect anyone: any stretch costs the attacker no more than this check already does, and the stretch's rounds
are a PERFORMANCE choice (160 rounds ≈ 0.3 ms at the owner's birth is enough to keep the `eid` from being an oracle
cheaper than the page; 2,560 is not needed). THE WALL IS THE ENTROPY RAISE (13 characters: 2^67 guesses at any price).

**THE SENTENCE FOR THE OWNER, an existing minted seed** (the mint time in base36, a 3-character sequence that is `000`
unless two towns were minted in one millisecond, and 6 base36 characters from the browser's random source: about 31
bits), checked by ONE computer core: against the SERVED TOWN ID (FNV-1a, 0.13 µs a guess, still served on every existing
town) and against the PAGE (the first-step check, 10 µs), 2^31 guesses for each millisecond of uncertainty:
| what the attacker knows of the mint | by the served id | by the page alone |
|---|---|---|
| the millisecond | about 5 minutes | about 6 hours |
| the minute | about 6 months | about 41 years |
| the hour | about 32 years | about 2,500 years |
| the day | about 770 years | about 59,000 years |
In plain words: **"A town made with a generated seed is safe unless someone knows, to within about a minute, when it was
made and rents many computers: a thousand cores bring 'six months' down to about four hours. A town made after the seed
change is out of reach whatever they know. A typed seed is not safe at all."** (Divide each figure by the cores an
attacker rents; a graphics card divides the served-id column by far more, ESTIMATE. No served record field holds the mint
time; the gallery's `published_at` bounds it from above: PLAUSIBLE.)

**R3. A COUP KEEPS THE SEAT ROW's `eid` — A BEHAVIOUR CHANGE, STATED.** `transferRulingPower` spreads the seat row
(`...seat`), so the re-formed government keeps its `eid`. The reader measured 266 C | 351 V rows relabelled under a kept
id, 0 rows losing an `eid`, 0 duplicates (coups on 647 | 630 towns). Today a coup that renames the government re-keys the
name-keyed picks; after IDS-4/5/7 the `eid`-keyed half of each such pick holds through the coup (the other halves, the
holder's person id and the voices' kind words, still move). **"A coup that keeps the seat row keeps that row's
`eid`-keyed picks."** The goldens that show it are re-recorded with that cause; their signing is the owner's.

**R4. THE CARRY IS IN THIS RELEASE, AS A UNIT BEFORE THE FIRST USES** (CONFIRMED, `probes/zz_rederive_uses.test.js.txt`,
`probes/zz_rederive_voices.test.js.txt`, `results/rederive-*.txt`, `results/raw/rr-*.jsonl`, `rv-C.jsonl`; the reader's
540 field-runs per corpus: every fifth town, its terrain, monster threat and culture each changed by the product's own
`rederive`, same seed, the stretched key):
| across a re-derivation that CHANGES the roster (C 329 of 540 runs, V 359 of 540) | by NAME (today) | by the `eid` BY INDEX | by the `eid` CARRIED |
|---|---|---|---|
| an id now naming ANOTHER house or power | — | C 7,951 (310 runs), V 9,909 (334 runs) | **0 / 0** |
| the honorific, cards whose house or power survives (C 12,667 cards, V 12,158) | C 40 (25 runs), V 252 (158 runs) | **C 2,265 (236 runs), V 2,995 (291 runs)** | **C 40, V 252: equal to the name key, in every run** |
| the honorific on runs whose roster did NOT change | C 48, V 61 | C 48, V 61 | C 48, V 61 |
| the conflict hooks (lines of the Plot Hooks list) | C 2,174, V 3,883 | the same (worse in 0 runs) | the same (worse in 0 runs) |
| the voices' printed quotes, C (2,024 cards compared on surviving rows; the voices tree) | 886 (251 runs) | 975 (266 runs; worse in 96) | 920 (256 runs): worse in 72 runs, better in 60, equal in 197 |
| the Defense copies holding their row's id after the carry | — | — | C 1,722 of 1,722, V 1,719 of 1,719 |
THE EID BY INDEX IS WORSE (the honorific fifty times worse on C), SO THE CARRY LANDS IN THIS RELEASE. On the voices the
carried key is neither better nor worse than the name in a systematic way: its plan ranks every card's key together, so
a NEW row's key (a new name today, a new `eid` after) re-rolls the shared ranking either way (72 runs worse, 60 better);
the surviving rows' keys are equal under both. THE RULE IS SUBJECT TO THE READER's NARROW READ (the chair, 06:11 UTC: a renamed
row re-derived; two rows of one name and kind when one is removed; a row removed and born again; a coup; an import).
**THE CARRY's RULE** (`domain/entityIds.js :: carryIds(before, after, seed, tag)`, called by `edit/dmLayer.js :: rederive`
on the record it returns, BEFORE the record is stored): a row of the re-derived roster that matches a row of the record
before it, BY KIND, NAME AND THE OCCURRENCE OF THAT NAME in roster order, takes that row's `eid`; every other new row takes
a fresh `eid` minted in the re-derivation's own domain (`sha256(K|eid|<kind>|rederive|<tag>|<n>)`, walking past every id
the record ever held at that moment and every id already given); the write is ON THE ROW OBJECT, so the Defense copies,
which are the same objects, follow. PROVED on 540 + 540 runs: **0 ids left on a different entity, 0 duplicates, 0
removed rows' ids reused**, 21,829 | 20,186 rows carried, 518 | 1,532 fresh. (A first rule that matched houses by their
catalogue id put 22 ids on a differently named house: REFUSED; the name match is a join on the owner's own record, never
an id's value.) A row whose name the re-derivation changes is a new row (it takes a new `eid`; its picks re-deal exactly
as under today's name key). RED FIRST: dp-thorp-5's terrain change (C), where the index puts 8 ids on other houses.
**Q7 RULED: THE VEIL's ADDRESSES AND THE DOOR ID STAY ON NAMES THIS RELEASE** (no stored reference to an `eid` exists in
this release outside the record itself).

**R5. IDS-8 AS RULED: NEW TOWNS AND OLD TOWNS APART** (CONFIRMED, `probes/zz_ids8.test.js.txt` with `probes/viewSeed.js.txt`,
`results/ids8-old-and-new.jsonl`; 180 C + 180 V towns): ONE rule for the six view seeders,
`viewSeedOf(s) = isNewTownId(s.id) ? s.id : (s._seed ?? s.id)`, where a NEW town's stored id is minted at random with a
shape of its own (`t_` + 16 hex; an old town's is `s_` + 16 hex of FNV):
- AN OLD TOWN's OWNER PAGE IS NOT RE-DEALT: with the rule on, the owner's town map v1, v2, spatial substrate and the
  first four interiors equal today's on **1,260 of 1,260 views (180 of 180 towns) on C and 1,260 of 1,260 on V: 0 moved.**
  Its reader's page stays as today. THE MISMATCH ON OLD TOWNS (the reader's v1 map equal to the owner's on 0 of 360) IS A
  NAMED LIMIT OF THE RELEASE, told to the owner; an opt-in "match my players' map" (the owner's page re-seeded from the
  id, once, by his choice) is named for after the release.
- A NEW TOWN's maps, interiors and view-time draws are seeded from its stored random id on BOTH pages: owner = reader on
  v1 on 99 of 180 C and 112 of 180 V towns, and on 1,056 | 1,098 of 1,260 views; every other view differs ONLY by what the
  veil hides (a hidden house is not on the reader's map), the same 99 | 112 as the reader against the owner re-seeded from
  the id (8 (h) (6)). And the seed is not the seed of any view.
The traditions' two raw seeders (`politics.js:90`, `genesis.js:387`'s pre-0.10.0 arm) take the same rule (a new town is
born at 0.10.0 or later, where genesis already keys on the id).

**R6. AS RULED BEFORE:** the entropy raise; the random stored id for new towns (`t_` + 16 hex, minted beside
`generateSeed` in `kernel/prng.js`); the two sentences for the owner's veto; the count query.

**THE BUILD's ORDER, FINAL** (after 124b lands): IDS-0 (the guard) → IDS-1 (the writer, the stretched key: about 160
rounds) → IDS-2 (old towns at the owner's load) → **IDS-2b (THE CARRY, R4)** → IDS-3 (the later writers) → IDS-4 (the
honorific) → IDS-5 (the conflict hook) → IDS-8 (the view seeders, R5: new towns only; old towns 0 moved) → IDS-6 (the
second homes, after the leak's cure) → IDS-7 (the voices, after the voices lane). The entropy raise and the random new
town id land first, on the leak's lane or the line, as ruled.

### 9 (A4) THE CARRY MATCHES BY THE BORN NAME ON BOTH SIDES (the reader's second read, the chair's ruling of 06:18 UTC)
**THE HOLE (the reader's, re-run by me, CONFIRMED):** `rederive` returns BORN names and does not re-apply a DM's rename,
so a carry that matched the record's CURRENT names lost every renamed row. My run (`probes/zz_carry_a4.test.js.txt`,
`results/carry-a4-born-name.txt`, `results/raw/a4-*.jsonl`; 180 C + 180 V towns × 3 world facts): the governing power
renamed, then a re-derivation that keeps its born name (524 C runs on 180 towns, 480 V runs on 178): carried BY THE
RECORD's NAME **0 of 524 | 0 of 480**; BY THE BORN NAME **524 of 524 | 480 of 480** (the reader: 85 of 85, 67 of 67).
**WHERE THE BORN NAME COMES FROM.** The record does NOT hold a renamed row's born name: a name is not a ledger-editable
field (`userEdits.js :: EDITABLE_FIELDS` holds `desc` for a power, `desc` and `backs` for a house, no name), a power's
rename (`renameFactionImpl` → `applyFactionRenameToSettlement`) writes no ledger entry (it re-keys existing ledgers only),
and K3-2 A1 rules that the old name is never stored. So "the ledger's original where the name was edited" exists for NO
row today (CONFIRMED by reading). THE SOURCE IS THE PREVIOUS BIRTH: `rederive(record, config, THE LAYER BEFORE THE EDIT)`,
read BY POSITION (a rename changes a row's name, never its place): row `i` of the record has the born name of row `i` of
that birth. It costs one more birth per re-derivation (32 to 417 ms median by size), on the owner's device.
**THE RULE, FINAL:** `carryIds(before, after, bornNames)`: a row of `after` takes the `eid` of the row of `before` with the
same KIND, the same BORN NAME (`bornNames` of `before`; `after`'s names are born by construction) and the same
OCCURRENCE of that name; every other row takes a fresh `eid` in the re-derivation's own domain, walking past every id
`before` held and every id given; the write is on the row object (the Defense copies follow).
**WHEN THE BORN NAME CANNOT BE HAD, AND WHAT THE CARRY DOES THEN:** (1) THE PRECONDITION FAILS: the record's roster and the
previous birth differ in length or in a kind's place (a row the DM added or removed outside the layer: PLAUSIBLE, not met
on the corpora: 540 of 540 and, at the chain's second step, 540 of 540 held, both corpora): the carry matches by the
record's own names, so a renamed row takes a FRESH `eid` (its `eid`-keyed picks re-deal once, as today's name key would)
and NEVER another row's. (2) A SERVED RECORD: never; the carry runs inside `rederive`, on the OWNER's record (a served
record has no `_seed` and is never re-derived). (3) A RECORD WITH NO `_seed` (an import): it is never re-derived either
(`rederive` reads the seed), so nothing is carried and nothing is lost.
**PROVED:** 0 ids on another entity (by born name) and 0 duplicates, 540 + 540 runs. THE CHAIN (a second power renamed,
then a second world fact changed): the governing power still carried on 509 of 511 C runs and 431 of 436 V; EVERY MISS (2
| 5) is a power the first re-derivation removed and the second bore again, which takes a new `eid` by the rule (a removed
row's id is never reused); the second renamed power carried on 370 of 370 | 351 of 351; 0 ids on another entity, 0
duplicates.
**THE OCCURRENCE IS A SAFETY BELT:** on the 1,800 births no town holds two houses of one name, nor two powers of one name
(CONFIRMED by counting the births probe's rows, names included: `probes/zz_ids_births.test.js.txt`): the disambiguator never fires on the corpora and rests on
unique names; it is kept for a DM's or a custom content's duplicate.
**IDS-2b's RED-FIRST CASE:** a governing power renamed, then a re-derivation that keeps it (C dp-thorp-0's terrain change
first): its `eid` carried (red under the record's-name match, 0 of 524 | 0 of 480).
