# JOIN MEASURE 1: REPORT

A measure seat of the nineteenth chair. It joins nothing, rules nothing and changes no source. Every figure below is
read by a tool in `tools/` (each runnable from a fresh clone, its first lines say how) into a table in `data/`. Every
time is UTC, on 2026-12-13, from `date -u`. THE BASE is the fourth join's tip,
`cdd43784ba505aab9a3b9dbe4c02002aa6e83abd` (`lane/fourth-join-2026-12-06`).

## How to read it

- JOINED: the head's tip is an ancestor of the base. UNJOINED: it is not.
- For an unjoined head, its FILES are those changed between its merge base with the base and its tip (what a merge
  into the base would bring), counted by top folder: src / tests / e2e / scripts / supabase / docs / other.
- PRODUCT: it changes at least one file outside `docs`. DOCUMENTS ALONE: every file it changes is under `docs`.
- CONTAINED: its tip is an ancestor of another unjoined head with a different tip (named in `data/inventory.tsv`,
  column `contained_by`). OUTERMOST: no other unjoined head contains it.
- OWN PRODUCT (a column added by this seat, to make the list readable): the count of files outside `docs` touched by
  the head's own non-merge commits, those that no other OUTERMOST unjoined head holds. A reader's lane cut from a
  builder's lane carries the builder's product commits and has OWN PRODUCT 0; `product_carried_by` names the heads
  that hold its newest product commit.
- PRODUCT RESIDUE: of the product files a head changes, how many differ between its tip and the base (0 would mean
  every one already stands in the base as on the lane).

## Step 1: the base (read 15:27 to 15:48)

Master `813e14228b`, the release line `f4d5d3e1f3` and the fourth join `cdd43784ba` read by name at 15:27; the
release line and master are ancestors of the fourth join (read after unshallowing the clone). The lane made at
`cdd43784ba`, its worktree clean; `npm ci` exit 0.

| gate at the base | figure | exit |
|---|---|---|
| type ratchet (`npm run typecheck:ratchet`) | 167 errors, ceiling 167 | 0 |
| strict domain (`npm run typecheck:domain:strict`) | 1,113 errors, ceiling 1,113 | 0 |
| lint (`npm run lint`) | 0 errors, 40 warnings | 0 |
| whole suite (`npx vitest run`, by `scripts/gate-tail.sh`) | DOES NOT END IN HALF AN HOUR: started 15:32:34, stopped by this seat at 15:58:30 with 261 of about 4,188 test files ended (240 green, 21 red, listed in `data/base-suite-partial.txt`), a pace of about seven hours for the whole. IN ITS PLACE (unit 4): at the base and at each trial, the three gates and, by name, one fixed set of test files (every test file the trial's lanes change, and every file red at the base among them), so that each red a merge adds is named against the base's own run of the same set | stopped |

## Unit 1: the inventory (tool `tools/inventory.mjs`; tables `data/inventory.tsv`, `data/inventory.json`, `data/list-that-matters.tsv`)

How it was fetched: EVERY HEAD, by one explicit refspec (`+refs/heads/*:refs/jm/heads/*`) after `git ls-remote`, and
each fetched tip checked against the `ls-remote` tip (none moved between the two reads). The compare door of the
hosting service was not used: the ancestry, merge bases and containment of 1,939 heads are a few minutes of local git
on a full clone, while the compare door is one request a head and does not give containment among heads. `ls-remote`
with a pattern matches by suffix: it also returned `refs/preserve/refs/heads/claude/composite-r4`, which is no head and
is dropped. Tips move while this is read: each row holds the tip it was read at. The refs were fetched at 15:34:37;
the data files were written again at about 16:00 from those same refs (--no-fetch), to cap the long name lists.

THE LIST THAT MATTERS is every OUTERMOST, UNJOINED, PRODUCT head: 739 rows, whole in `data/list-that-matters.tsv`
(newest first). Below: the counts, then the December rows in full. The 638 rows of July to November are in the data
file; 140 of them hold product commits of their own and none of those 638 is named by the two chairs' records (unit 2).

Rows read at the tips of `refs/jm/heads/*` as fetched (a run with --no-fetch reuses the last fetch); checked against ls-remote at 2026-12-13T15:48:59.935Z: heads moved since the fetch: `lane/chair-2026-11-08`, `lane/doors-cures-2026-12-08`, `lane/engine-step-2026-12-12`, `lane/lists-check-2026-12-13`, `lane/names-build-2026-12-13`, `lane/site-page-signin-2026-12-08`. Base `cdd43784ba505aab9a3b9dbe4c02002aa6e83abd`.

| class | heads (of them `lane/*`) |
|---|---|
| every head | 1939 (1777) |
| JOINED (tip an ancestor of the fourth join) | 765 (676) |
| UNJOINED, PRODUCT, OUTERMOST | 739 (680) |
| UNJOINED, PRODUCT, CONTAINED | 170 (162) |
| UNJOINED, DOCUMENTS ALONE, OUTERMOST | 235 (233) |
| UNJOINED, DOCUMENTS ALONE, CONTAINED | 26 (26) |
| UNJOINED, NO FILE, OUTERMOST | 1 (0) |
| UNJOINED, NO FILE, CONTAINED | 0 (0) |
| UNJOINED, UNRELATED, OUTERMOST | 2 (0) |
| UNJOINED, UNRELATED, CONTAINED | 1 (0) |

| of the OUTERMOST UNJOINED PRODUCT heads | heads |
|---|---|
| all | 739 |
| own product 0 (every product commit also held by another outermost head) | 561 |
| own product > 0 | 178 |
| product residue 0 (every product file it changed stands in the base as on the lane) | 3 |
| named by the two chairs' records | 53 |

| month of the last commit | outermost unjoined product heads | of them with own product |
|---|---|---|
| 2026-07 | 3 | 3 |
| 2026-09 | 48 | 48 |
| 2026-10 | 6 | 6 |
| 2026-11 | 581 | 83 |
| 2026-12 | 101 | 38 |

### Every outermost unjoined product head of December with product commits of its own

Files by folder: src / tests / e2e / scripts / supabase / docs / other, against its merge base with the fourth join.
"own" is the count of product files its own commits touch; "named" is the count of lines of the two chairs' records
that name it (unit 2).

| lane | tip | last commit | commits ahead | files | by folder | own | named |
|---|---|---|---|---|---|---|---|
| `lane/site-page-signin-2026-12-08` | `fe05145a3d` | 2026-12-13T15:28 | 81 | 229 | 28 / 12 / 2 / 0 / 0 / 187 / 0 | 42 | 13 |
| `lane/staple-build-2026-12-12` | `f3d46d56e8` | 2026-12-13T15:23 | 273 | 408 | 71 / 66 / 0 / 2 / 0 / 269 / 0 | 45 | 15 |
| `lane/engine-step-2026-12-12` | `39fbddf57c` | 2026-12-13T15:11 | 262 | 411 | 68 / 50 / 0 / 3 / 0 / 290 / 0 | 25 | 21 |
| `lane/names-build-2026-12-13` | `1c221ddec4` | 2026-12-13T15:09 | 275 | 429 | 108 / 76 / 0 / 2 / 0 / 243 / 0 | 23 | 10 |
| `lane/server-veil-2026-12-06` | `a1b9d847f6` | 2026-12-13T15:02 | 79 | 49 | 7 / 27 / 0 / 1 / 1 / 13 / 0 | 5 | 24 |
| `lane/names-rows-2026-12-13` | `5c7cf51cda` | 2026-12-13T14:57 | 299 | 417 | 100 / 71 / 0 / 2 / 0 / 244 / 0 | 12 | 9 |
| `lane/south-asian-build-2026-12-13` | `a250660b73` | 2026-12-13T14:53 | 254 | 424 | 93 / 69 / 0 / 2 / 0 / 260 / 0 | 15 | 12 |
| `lane/name-forms-build-2026-12-13` | `7ff0ab3ef6` | 2026-12-13T14:42 | 261 | 409 | 103 / 65 / 0 / 2 / 0 / 239 / 0 | 23 | 11 |
| `lane/tabs-build-2026-12-13` | `32c80827f3` | 2026-12-13T08:40 | 5 | 16 | 6 / 9 / 0 / 0 / 0 / 1 / 0 | 15 | 4 |
| `lane/dossier-look-people-2026-12-12` | `c1910a800d` | 2026-12-13T07:25 | 135 | 179 | 46 / 42 / 0 / 2 / 0 / 89 / 0 | 3 | 10 |
| `lane/dossier-look-houses-2026-12-11` | `5ccbf2e902` | 2026-12-13T04:26 | 140 | 220 | 76 / 56 / 0 / 2 / 0 / 86 / 0 | 87 | 23 |
| `lane/dossier-look-f2-2026-12-05` | `9d2ea580ea` | 2026-12-13T01:08 | 153 | 196 | 67 / 52 / 0 / 2 / 0 / 75 / 0 | 78 | 38 |
| `lane/site-page-create-2026-12-08` | `2e0f5f7049` | 2026-12-12T23:05 | 91 | 100 | 22 / 21 / 3 / 0 / 0 / 52 / 2 | 10 | 18 |
| `lane/dossier-look-frame-2026-12-11` | `49691ff02d` | 2026-12-12T10:24 | 134 | 194 | 44 / 34 / 0 / 3 / 0 / 111 / 2 | 33 | 16 |
| `lane/engine-cure-2026-12-06` | `b8b69232d1` | 2026-12-11T19:39 | 49 | 75 | 20 / 22 / 0 / 1 / 3 / 29 / 0 | 9 | 5 |
| `lane/site-ground-2026-12-08` | `6f8c55ce58` | 2026-12-11T16:02 | 46 | 97 | 3 / 2 / 1 / 0 / 0 / 91 / 0 | 4 | 7 |
| `lane/site-page-guide-2026-12-08` | `6992d475b0` | 2026-12-09T05:03 | 8 | 10 | 2 / 1 / 1 / 0 / 0 / 6 / 0 | 4 | 1 |
| `lane/site-page-compendium-2026-12-08` | `ba595b3e2b` | 2026-12-09T04:59 | 39 | 27 | 8 / 12 / 1 / 0 / 0 / 6 / 0 | 5 | 1 |
| `lane/site-page-gallery-2026-12-08` | `ebcc1c7f68` | 2026-12-09T04:55 | 35 | 44 | 8 / 12 / 0 / 2 / 0 / 22 / 0 | 4 | 1 |
| `lane/shared-controls-2026-12-08` | `73caa37fc9` | 2026-12-09T04:44 | 30 | 97 | 9 / 7 / 0 / 0 / 0 / 81 / 0 | 16 | 1 |
| `lane/site-ground-shapes-2026-12-09` | `ddef5776d3` | 2026-12-09T04:41 | 31 | 88 | 6 / 4 / 1 / 1 / 0 / 76 / 0 | 8 | 1 |
| `lane/figures-2026-12-05` | `c547dc94a8` | 2026-12-09T04:36 | 45 | 18 | 5 / 10 / 0 / 0 / 0 / 3 / 0 | 2 | 1 |
| `lane/doors-cures-2026-12-08` | `32e27953b2` | 2026-12-09T03:54 | 8 | 5 | 1 / 3 / 0 / 0 / 0 / 1 / 0 | 4 | 3 |
| `lane/site-page-create-first-2026-12-08` | `f6b938f884` | 2026-12-09T03:51 | 41 | 50 | 13 / 16 / 1 / 0 / 0 / 20 / 0 | 18 | 1 |
| `lane/site-page-landing-2026-12-08` | `ce99304408` | 2026-12-09T03:38 | 40 | 34 | 7 / 8 / 0 / 0 / 0 / 19 / 0 | 16 | 1 |
| `lane/site-paper-tone-2026-12-09` | `3c3a9cf22b` | 2026-12-09T02:21 | 20 | 51 | 4 / 2 / 1 / 0 / 0 / 44 / 0 | 6 | 0 |
| `lane/site-page-pricing-2026-12-08` | `8e7e6dc1f4` | 2026-12-09T02:06 | 41 | 52 | 8 / 15 / 0 / 1 / 0 / 28 / 0 | 24 | 1 |
| `lane/type-floor-2026-12-08` | `a955a87ccf` | 2026-12-08T20:53 | 12 | 15 | 9 / 2 / 0 / 0 / 0 / 4 / 0 | 11 | 0 |
| `lane/rebuild-guard-2026-12-08` | `46dc6f4701` | 2026-12-08T19:06 | 3 | 3 | 0 / 0 / 1 / 0 / 0 / 2 / 0 | 1 | 0 |
| `lane/share-2026-12-06` | `52cb3a959d` | 2026-12-06T20:47 | 2 | 3 | 1 / 1 / 0 / 0 / 0 / 1 / 0 | 2 | 0 |
| `lane/one-name-2026-12-06` | `e510c3b680` | 2026-12-06T10:26 | 3 | 11 | 3 / 5 / 0 / 2 / 0 / 1 / 0 | 10 | 0 |
| `lane/scrub-2026-12-05` | `ecfdcb8932` | 2026-12-06T05:27 | 18 | 24 | 7 / 4 / 0 / 0 / 0 / 13 / 0 | 12 | 0 |
| `lane/power-words-2026-12-05` | `66388e72d0` | 2026-12-05T21:19 | 8 | 25 | 9 / 8 / 0 / 0 / 0 / 8 / 0 | 17 | 0 |
| `lane/toggles-2026-12-05` | `aa9edfc7a8` | 2026-12-05T18:52 | 10 | 15 | 7 / 6 / 0 / 2 / 0 / 0 / 0 | 7 | 0 |
| `lane/forced-2026-12-05` | `5cf3a7e8cd` | 2026-12-05T17:48 | 17 | 18 | 7 / 10 / 0 / 1 / 0 / 0 / 0 | 13 | 0 |
| `lane/guard-line-2026-12-05` | `b248d276ac` | 2026-12-05T16:55 | 2 | 9 | 6 / 1 / 0 / 1 / 0 / 1 / 0 | 8 | 0 |
| `lane/headlines-2026-12-04` | `25c595fed2` | 2026-12-05T12:42 | 33 | 57 | 14 / 18 / 0 / 3 / 1 / 21 / 0 | 15 | 0 |
| `lane/line-reds-ties-2026-12-05` | `1b662c5083` | 2026-12-05T12:41 | 2 | 2 | 0 / 2 / 0 / 0 / 0 / 0 / 0 | 2 | 0 |

### Outermost unjoined product heads of December whose product commits another head holds

| lane | tip | last commit | commits ahead | files | by folder | product carried by |
|---|---|---|---|---|---|---|
| `lane/chair-2026-11-08` | `bd6e1bb872` | 2026-12-13T15:23 | 2914 | 3074 | 0 / 2 / 0 / 0 / 0 / 3072 / 0 | `lane/ci-read-124-2026-11-29`, `lane/range-lines-2026-11-28`, `lane/range-measure-2026-11-28`, and 8 more |
| `lane/words-check-2026-12-13` | `d68686eab3` | 2026-12-13T14:34 | 255 | 415 | 93 / 66 / 0 / 2 / 0 / 254 / 0 | `lane/south-asian-build-2026-12-13` |
| `lane/lists-check-2026-12-13` | `dc6f277866` | 2026-12-13T14:13 | 257 | 414 | 93 / 65 / 0 / 2 / 0 / 254 / 0 | `lane/south-asian-build-2026-12-13`, `lane/words-check-2026-12-13` |
| `lane/house-names-check-2026-12-13` | `d5541dcc89` | 2026-12-13T14:09 | 255 | 392 | 72 / 49 / 0 / 2 / 0 / 269 / 0 | `lane/cultures-measure-3-2026-12-13`, `lane/cultures-measure-4-2026-12-13`, `lane/house-names-measure-2-2026-12-13`, and 8 more |
| `lane/server-veil-check-5-2026-12-13` | `21c7cc37ec` | 2026-12-13T13:39 | 77 | 50 | 7 / 27 / 0 / 1 / 1 / 14 / 0 | `lane/server-veil-2026-12-06` |
| `lane/name-forms-check-2026-12-13` | `3363b64867` | 2026-12-13T11:43 | 260 | 390 | 72 / 49 / 0 / 2 / 0 / 267 / 0 | `lane/cultures-measure-3-2026-12-13`, `lane/cultures-measure-4-2026-12-13`, `lane/house-names-check-2026-12-13`, and 8 more |
| `lane/house-names-measure-5-2026-12-13` | `59659c9146` | 2026-12-13T09:17 | 243 | 393 | 72 / 49 / 0 / 2 / 0 / 270 / 0 | `lane/cultures-measure-3-2026-12-13`, `lane/cultures-measure-4-2026-12-13`, `lane/house-names-check-2026-12-13`, and 8 more |
| `lane/house-names-measure-4-2026-12-13` | `189d737e49` | 2026-12-13T09:01 | 240 | 393 | 72 / 49 / 0 / 2 / 0 / 270 / 0 | `lane/cultures-measure-3-2026-12-13`, `lane/cultures-measure-4-2026-12-13`, `lane/house-names-check-2026-12-13`, and 8 more |
| `lane/cultures-measure-3-2026-12-13` | `fefe4e0fef` | 2026-12-13T08:51 | 245 | 394 | 72 / 49 / 0 / 2 / 0 / 271 / 0 | `lane/cultures-measure-4-2026-12-13`, `lane/house-names-check-2026-12-13`, `lane/house-names-measure-2-2026-12-13`, and 8 more |
| `lane/cultures-measure-4-2026-12-13` | `62116daa7b` | 2026-12-13T08:45 | 242 | 387 | 72 / 49 / 0 / 2 / 0 / 264 / 0 | `lane/cultures-measure-3-2026-12-13`, `lane/house-names-check-2026-12-13`, `lane/house-names-measure-2-2026-12-13`, and 8 more |
| `lane/server-veil-check-4-2026-12-13` | `fbe4aa31d7` | 2026-12-13T08:22 | 73 | 50 | 7 / 27 / 0 / 1 / 1 / 14 / 0 | `lane/server-veil-2026-12-06`, `lane/server-veil-check-5-2026-12-13` |
| `lane/house-names-measure-2-2026-12-13` | `45b2f2966c` | 2026-12-13T08:13 | 238 | 390 | 72 / 49 / 0 / 2 / 0 / 267 / 0 | `lane/cultures-measure-3-2026-12-13`, `lane/cultures-measure-4-2026-12-13`, `lane/house-names-check-2026-12-13`, and 8 more |
| `lane/name-forms-measure-2-2026-12-13` | `f42d32e1c9` | 2026-12-13T07:36 | 247 | 394 | 72 / 49 / 0 / 2 / 0 / 271 / 0 | `lane/cultures-measure-3-2026-12-13`, `lane/cultures-measure-4-2026-12-13`, `lane/house-names-check-2026-12-13`, and 8 more |
| `lane/name-forms-measure-3-2026-12-13` | `81a063a3f9` | 2026-12-13T07:21 | 246 | 394 | 72 / 49 / 0 / 2 / 0 / 271 / 0 | `lane/cultures-measure-3-2026-12-13`, `lane/cultures-measure-4-2026-12-13`, `lane/house-names-check-2026-12-13`, and 8 more |
| `lane/look-people-check-2026-12-13` | `6f06537fad` | 2026-12-13T06:02 | 135 | 180 | 46 / 42 / 0 / 2 / 0 / 90 / 0 | `lane/dossier-look-people-2026-12-12` |
| `lane/server-veil-check-3-2026-12-12` | `0ca1c3b42c` | 2026-12-12T20:53 | 65 | 48 | 7 / 25 / 0 / 1 / 1 / 14 / 0 | `lane/server-veil-2026-12-06`, `lane/server-veil-check-4-2026-12-13`, `lane/server-veil-check-5-2026-12-13` |
| `lane/site-page-create-check-2-2026-12-12` | `5544207a49` | 2026-12-12T19:15 | 83 | 153 | 19 / 22 / 3 / 0 / 0 / 107 / 2 | `lane/site-page-create-2026-12-08` |
| `lane/server-veil-check-2-2026-12-12` | `9a23fbaf3d` | 2026-12-12T12:13 | 54 | 46 | 7 / 23 / 0 / 1 / 1 / 14 / 0 | `lane/server-veil-2026-12-06`, `lane/server-veil-check-3-2026-12-12`, `lane/server-veil-check-4-2026-12-13`, and 1 more |
| `lane/supply-check-2026-12-12` | `b4493c4e1b` | 2026-12-12T11:11 | 152 | 204 | 38 / 35 / 0 / 2 / 0 / 129 / 0 | `lane/cultures-measure-3-2026-12-13`, `lane/cultures-measure-4-2026-12-13`, `lane/engine-step-2026-12-12`, and 8 more |
| `lane/dossier-look-ledger-pictures-2026-12-11` | `3bfdd3ad71` | 2026-12-12T00:38 | 102 | 158 | 32 / 29 / 0 / 2 / 0 / 95 / 0 | `lane/cultures-measure-3-2026-12-13`, `lane/cultures-measure-4-2026-12-13`, `lane/dossier-look-f2-2026-12-05`, and 8 more |
| `lane/site-page-create-check-2026-12-11` | `f294fc8a69` | 2026-12-11T18:31 | 62 | 133 | 17 / 22 / 3 / 0 / 0 / 89 / 2 | `lane/site-page-create-2026-12-08`, `lane/site-page-create-check-2-2026-12-12` |
| `lane/dossier-look-houses-pictures-2026-12-11` | `1d4d2982a7` | 2026-12-11T18:23 | 86 | 152 | 36 / 26 / 0 / 2 / 0 / 88 / 0 | `lane/dossier-look-houses-2026-12-11`, `lane/dossier-look-people-2026-12-12`, `lane/look-people-check-2026-12-13` |
| `lane/dossier-look-face-check-2026-12-11` | `cd78d676a7` | 2026-12-11T17:27 | 74 | 120 | 33 / 25 / 0 / 2 / 0 / 60 / 0 | `lane/dossier-look-houses-2026-12-11`, `lane/dossier-look-houses-pictures-2026-12-11`, `lane/dossier-look-people-2026-12-12`, and 1 more |
| `lane/dossier-look-check-2026-12-11` | `88aee5eca3` | 2026-12-11T14:13 | 67 | 149 | 30 / 23 / 0 / 2 / 0 / 94 / 0 | `lane/cultures-measure-3-2026-12-13`, `lane/cultures-measure-4-2026-12-13`, `lane/dossier-look-f2-2026-12-05`, and 8 more |
| `lane/server-veil-check-2026-12-09` | `fdc4fba0f7` | 2026-12-09T06:33 | 34 | 32 | 4 / 12 / 0 / 1 / 1 / 14 / 0 | `lane/player-view-measure-2026-12-09`, `lane/server-veil-2026-12-06`, `lane/server-veil-check-2-2026-12-12`, and 3 more |
| `lane/paper-cost-2026-12-09` | `1293fb17c7` | 2026-12-09T05:01 | 29 | 94 | 1 / 0 / 1 / 0 / 0 / 92 / 0 | `lane/page-check-ground-2026-12-09`, `lane/paper-board-2026-12-09`, `lane/site-ground-2026-12-08`, and 2 more |
| `lane/page-check-compendium-2026-12-09` | `0278cd3f27` | 2026-12-09T04:24 | 40 | 31 | 8 / 11 / 0 / 0 / 0 / 12 / 0 | `lane/site-page-compendium-2026-12-08` |
| `lane/engine-check-7-2026-12-09` | `907e1430ac` | 2026-12-09T04:16 | 46 | 67 | 17 / 19 / 0 / 1 / 3 / 27 / 0 | `lane/engine-check-8-2026-12-09`, `lane/engine-cure-2026-12-06` |
| `lane/engine-check-8-2026-12-09` | `113542661c` | 2026-12-09T04:01 | 46 | 67 | 17 / 19 / 0 / 1 / 3 / 27 / 0 | `lane/engine-check-7-2026-12-09`, `lane/engine-cure-2026-12-06` |
| `lane/figures-check-14-2026-12-09` | `643990e1fc` | 2026-12-09T03:56 | 44 | 19 | 5 / 10 / 0 / 0 / 0 / 4 / 0 | `lane/figures-2026-12-05` |
| `lane/site-defects-e-2026-12-08` | `202d9709b9` | 2026-12-09T03:55 | 19 | 27 | 4 / 2 / 1 / 0 / 0 / 20 / 0 | `lane/defects-check-2026-12-09` |
| `lane/player-view-measure-2026-12-09` | `9c31bc7259` | 2026-12-09T03:48 | 32 | 32 | 4 / 12 / 0 / 1 / 1 / 14 / 0 | `lane/server-veil-2026-12-06`, `lane/server-veil-check-2-2026-12-12`, `lane/server-veil-check-2026-12-09`, and 3 more |
| `lane/figures-check-13-2026-12-09` | `a773d4ad6a` | 2026-12-09T03:38 | 42 | 19 | 5 / 10 / 0 / 0 / 0 / 4 / 0 | `lane/figures-2026-12-05`, `lane/figures-check-14-2026-12-09` |
| `lane/defects-check-2026-12-09` | `aa5d33f8b3` | 2026-12-09T02:49 | 19 | 41 | 4 / 2 / 1 / 0 / 0 / 34 / 0 | `lane/site-defects-e-2026-12-08` |
| `lane/engine-check-6-2026-12-09` | `ab83673fb5` | 2026-12-09T02:37 | 42 | 64 | 17 / 17 / 0 / 1 / 3 / 26 / 0 | `lane/engine-check-7-2026-12-09`, `lane/engine-check-8-2026-12-09`, `lane/engine-cure-2026-12-06` |
| `lane/page-check-ground-2026-12-09` | `e7e60552c2` | 2026-12-09T02:10 | 13 | 30 | 1 / 0 / 1 / 0 / 0 / 28 / 0 | `lane/paper-board-2026-12-09`, `lane/paper-cost-2026-12-09`, `lane/site-ground-2026-12-08`, and 2 more |
| `lane/paper-board-2026-12-09` | `9bffa8c55f` | 2026-12-09T01:03 | 15 | 36 | 1 / 0 / 1 / 0 / 0 / 34 / 0 | `lane/page-check-ground-2026-12-09`, `lane/paper-cost-2026-12-09`, `lane/site-ground-2026-12-08`, and 2 more |
| `lane/page-check-create-first-2026-12-08` | `50b4fc3ad9` | 2026-12-09T00:54 | 25 | 56 | 9 / 10 / 0 / 0 / 0 / 37 / 0 | `lane/site-page-create-first-2026-12-08` |
| `lane/page-check-gallery-2026-12-08` | `0cb79f792e` | 2026-12-09T00:17 | 27 | 50 | 8 / 12 / 0 / 2 / 0 / 28 / 0 | `lane/site-page-gallery-2026-12-08` |
| `lane/server-veil-h-2026-12-08` | `fce3689ecc` | 2026-12-08T19:39 | 20 | 21 | 0 / 5 / 0 / 1 / 1 / 14 / 0 | `lane/player-view-measure-2026-12-09`, `lane/server-veil-2026-12-06`, `lane/server-veil-check-2-2026-12-12`, and 5 more |
| `lane/feed-cure-d-2026-12-08` | `524816971d` | 2026-12-08T19:21 | 47 | 47 | 13 / 15 / 0 / 4 / 0 / 15 / 0 | `lane/feed-cure-2026-12-06` |
| `lane/feed-cure-2026-12-06` | `7539ecb30e` | 2026-12-08T19:21 | 47 | 47 | 13 / 15 / 0 / 4 / 0 / 15 / 0 | `lane/feed-cure-d-2026-12-08` |
| `lane/veil-find-2026-12-08` | `2c8800629b` | 2026-12-08T18:48 | 16 | 20 | 0 / 5 / 0 / 1 / 1 / 13 / 0 | `lane/player-view-measure-2026-12-09`, `lane/server-veil-2026-12-06`, `lane/server-veil-check-2-2026-12-12`, and 5 more |
| `lane/site-words-9-2026-12-06` | `4b75e67c13` | 2026-12-08T16:08 | 2657 | 2859 | 0 / 2 / 0 / 0 / 0 / 2857 / 0 | `lane/chair-2026-11-08`, `lane/ci-read-124-2026-11-29`, `lane/range-lines-2026-11-28`, and 8 more |
| `lane/site-words-8-2026-12-06` | `9b872b40c9` | 2026-12-06T23:05 | 2650 | 2853 | 0 / 2 / 0 / 0 / 0 / 2851 / 0 | `lane/chair-2026-11-08`, `lane/ci-read-124-2026-11-29`, `lane/range-lines-2026-11-28`, and 8 more |
| `lane/site-words-7-2026-12-06` | `c22ac5533b` | 2026-12-06T22:46 | 2647 | 2851 | 0 / 2 / 0 / 0 / 0 / 2849 / 0 | `lane/chair-2026-11-08`, `lane/ci-read-124-2026-11-29`, `lane/range-lines-2026-11-28`, and 8 more |
| `lane/site-words-5-2026-12-06` | `ecb8c17c7f` | 2026-12-06T18:27 | 2632 | 2846 | 0 / 2 / 0 / 0 / 0 / 2844 / 0 | `lane/chair-2026-11-08`, `lane/ci-read-124-2026-11-29`, `lane/range-lines-2026-11-28`, and 8 more |
| `lane/site-words-4-2026-12-06` | `b2ada0abfb` | 2026-12-06T17:03 | 2631 | 2843 | 0 / 2 / 0 / 0 / 0 / 2841 / 0 | `lane/chair-2026-11-08`, `lane/ci-read-124-2026-11-29`, `lane/range-lines-2026-11-28`, and 8 more |
| `lane/site-words-3-2026-12-06` | `c342fc91bf` | 2026-12-06T16:39 | 2629 | 2839 | 0 / 2 / 0 / 0 / 0 / 2837 / 0 | `lane/chair-2026-11-08`, `lane/ci-read-124-2026-11-29`, `lane/range-lines-2026-11-28`, and 8 more |
| `lane/site-words-2-2026-12-06` | `b2aec2e5a0` | 2026-12-06T16:20 | 2626 | 2835 | 0 / 2 / 0 / 0 / 0 / 2833 / 0 | `lane/chair-2026-11-08`, `lane/ci-read-124-2026-11-29`, `lane/range-lines-2026-11-28`, and 8 more |
| `lane/site-words-2026-12-06` | `474252ed9c` | 2026-12-06T15:48 | 2624 | 2831 | 0 / 2 / 0 / 0 / 0 / 2829 / 0 | `lane/chair-2026-11-08`, `lane/ci-read-124-2026-11-29`, `lane/range-lines-2026-11-28`, and 8 more |
| `lane/reader-124d-5-2026-12-01` | `2f57dcec7d` | 2026-12-02T17:45 | 2140 | 2545 | 0 / 2 / 0 / 0 / 0 / 2543 / 0 | `lane/chair-2026-11-08`, `lane/ci-read-124-2026-11-29`, `lane/range-lines-2026-11-28`, and 8 more |
| `lane/reader-128-delta-2026-12-02` | `bc4fcbcf16` | 2026-12-02T15:31 | 2145 | 2354 | 0 / 2 / 0 / 0 / 0 / 2352 / 0 | `lane/chair-2026-11-08`, `lane/ci-read-124-2026-11-29`, `lane/range-lines-2026-11-28`, and 8 more |
| `lane/reader-127-5-2026-12-02` | `51ba1f9114` | 2026-12-02T13:10 | 2175 | 2397 | 0 / 2 / 0 / 0 / 0 / 2395 / 0 | `lane/chair-2026-11-08`, `lane/ci-read-124-2026-11-29`, `lane/range-lines-2026-11-28`, and 8 more |
| `lane/reader-124e-2-2026-12-02` | `1465a06d3c` | 2026-12-02T10:09 | 2175 | 2351 | 0 / 2 / 0 / 0 / 0 / 2349 / 0 | `lane/chair-2026-11-08`, `lane/ci-read-124-2026-11-29`, `lane/range-lines-2026-11-28`, and 8 more |
| `lane/reader-129-2026-12-02` | `635c011b8d` | 2026-12-02T07:02 | 2123 | 2218 | 0 / 2 / 0 / 0 / 0 / 2216 / 0 | `lane/chair-2026-11-08`, `lane/ci-read-124-2026-11-29`, `lane/range-lines-2026-11-28`, and 8 more |
| `lane/reader-130-2026-12-01` | `03a762fbb6` | 2026-12-02T04:07 | 2113 | 2197 | 0 / 2 / 0 / 0 / 0 / 2195 / 0 | `lane/chair-2026-11-08`, `lane/ci-read-124-2026-11-29`, `lane/range-lines-2026-11-28`, and 8 more |
| `lane/reader-127-4-2026-12-01` | `7d90d36588` | 2026-12-01T23:56 | 2099 | 2247 | 0 / 2 / 0 / 0 / 0 / 2245 / 0 | `lane/chair-2026-11-08`, `lane/ci-read-124-2026-11-29`, `lane/range-lines-2026-11-28`, and 8 more |
| `lane/security-read-2026-12-01` | `6b9498ab9a` | 2026-12-01T21:53 | 2092 | 2180 | 0 / 2 / 0 / 0 / 0 / 2178 / 0 | `lane/chair-2026-11-08`, `lane/ci-read-124-2026-11-29`, `lane/range-lines-2026-11-28`, and 8 more |
| `lane/reader-127-3-2026-12-01` | `797cf2e32f` | 2026-12-01T20:59 | 2038 | 2262 | 0 / 2 / 0 / 0 / 0 / 2260 / 0 | `lane/chair-2026-11-08`, `lane/ci-read-124-2026-11-29`, `lane/range-lines-2026-11-28`, and 8 more |
| `lane/reader-128-2026-12-01` | `c584bf0d46` | 2026-12-01T19:01 | 2060 | 2199 | 0 / 2 / 0 / 0 / 0 / 2197 / 0 | `lane/chair-2026-11-08`, `lane/ci-read-124-2026-11-29`, `lane/range-lines-2026-11-28`, and 8 more |
| `lane/seed-measure-2026-12-01` | `d034aeb57a` | 2026-12-01T18:14 | 2072 | 2179 | 0 / 2 / 0 / 0 / 0 / 2177 / 0 | `lane/chair-2026-11-08`, `lane/ci-read-124-2026-11-29`, `lane/range-lines-2026-11-28`, and 8 more |
| `lane/reader-127-2026-11-30` | `5883a96691` | 2026-12-01T17:31 | 2037 | 2240 | 0 / 2 / 0 / 0 / 0 / 2238 / 0 | `lane/chair-2026-11-08`, `lane/ci-read-124-2026-11-29`, `lane/range-lines-2026-11-28`, and 8 more |
