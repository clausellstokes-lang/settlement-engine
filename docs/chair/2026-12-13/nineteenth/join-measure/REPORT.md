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

## Unit 2: what the records say of each lane of the list (tool `tools/records.mjs`; pointers `data/records.tsv`)

The four files searched, at the record `bd6e1bb872` (seating) and read again at `438b20126f` (16:10, entries N-46
to N-49): P19 and H19, the nineteenth chair's `PICK-UP-HERE.md` and `CHAIR-HANDOFF-NINETEENTH.md`; P18 and H18, the
eighteenth chair's. A pointer is `file:line` (lines of H19 at or below 6086 are at `bd6e1bb872`; N-46 to N-49 are
cited by entry and point). FJ n is item n of P18's "For the joiner" (items 1 to 57, P18:1396 to 1738). A lane's own
STATE is cited as `<its STATE path>:<line>` at the tip in its unit 1 row. Of the 739, the records name 53; 686 are
named by none (`data/records.tsv`, total 0), all of them but 12 with no product commit of their own or dated before
December. The classes are the record's words, cited; this seat judges none. OF THE VEIL'S LANES only the label and
the word are given.

### The product lanes named by the records (28 rows: the 26 with product commits of their own, and two whose product their own readers' lanes also hold, `lane/paper-cost-2026-12-09` and `lane/site-defects-e-2026-12-08`)

| lane | class, by the record | where | lines that bind its join |
|---|---|---|---|
| `lane/engine-step-2026-12-12` | IN FLIGHT: ENGINE STEP 13 writes it | P19:140; N-48 point 1 | H19:5494 (`computeActiveChains.js` changed here and on the staple's; neither merges the other before the chair orders the joining); H19:5784 (the grain's chain carried by a sawmill is for the join of the two); H19:5945 (its STATE names, for the join, seven live violations of the shrink-only inventory, five reds, the sawmill's site); `docs/chair/2026-12-11/eighteenth/engine-step/STATE.md`:71, 103, 107; FJ 29, 31, 32, 46, 47, 52, 56 |
| `lane/staple-build-2026-12-12` | IN FLIGHT: STAPLE BUILD 9 | P19:145; N-46 point 3 (b) | H19:5494; H19:5784; H19:5794 (the no-"Via" line in the tab's twin where the tabs' lane holds one); P19:114 (its third cut is not joinable until its goldens are taken once after units 2 to 5); FJ 31 |
| `lane/south-asian-build-2026-12-13` (the cultures' lane) | IN FLIGHT: SOUTH ASIAN BUILD 6 | P19:143 | H19:6047 (N-45 point 4: `src/data/faceHonorifics.js` is written here alone; the honorific cells and the names' rows' role words travel together at the join); H19:649 (the door's guarantee holds at every join, red first, the served veil's lists included; a security reader of the door is owed); H19:1250 (it and the tabs' lane change lines of the live card's file); `docs/chair/2026-12-11/eighteenth/south-asian-build/STATE.md`:1057 |
| `lane/names-build-2026-12-13` | IN FLIGHT: NAMES BUILD 5 | P19:144; N-46 point 3 (c) | H19:2516 (the joining of the names' two lanes is the names' builder's unit, every proof run again); H19:3279 (at that join no view prints a house's old name beside its new one); H19:4536; `docs/chair/2026-12-13/nineteenth/names-build/STATE.md`:95, 239, 752 |
| `lane/names-rows-2026-12-13` | IN FLIGHT: NAMES ROWS BUILD 5, seated 15:28 | P19:151; N-46 point 1; N-49 point 3 | H19:2516; H19:6047; `docs/chair/2026-12-13/nineteenth/names-rows-build/STATE.md`:222, 590 |
| `lane/name-forms-build-2026-12-13` | IN FLIGHT: NAME FORMS BUILD 5, seated 15:28 | P19:150; N-46 point 1 | H19:3245 (`src/data/npcData.js` touched, one import); `docs/chair/2026-12-13/nineteenth/name-forms-build/STATE.md`:76, 197, 232 |
| `lane/server-veil-2026-12-06` | IN FLIGHT (label): SERVER-VEIL 25; its reader SERVER-VEIL CHECK 6 briefed | P19:136; N-46 point 2 (a) | FJ 21, 29, 35, 45 (labels); H19:1250 (it takes the live card's cures at the join) |
| `lane/site-page-signin-2026-12-08` | BUILT, UNREAD: SIGNIN 17 closed `BUILT 0cc33a9a90f4`; SIGNIN CHECK 1 seated 15:57 | N-49 points 1 and 2 | N-49 point 1 (c) (one import and four lines of `src/AppViews.jsx`, a rule of `signinSheet.css`, two blocks of its browser spec); FJ 1, 3, 4, 5, 6, 8, 13, 15; `docs/chair/2026-12-08/seventeenth/site-pages/signin/STATE.md`:1247, 1941, 2043 |
| `lane/tabs-build-2026-12-13` | BUILT, UNREAD: TABS BUILD 2 `BUILT 32c80827f37c`; TABS CHECK 2 briefed; THE LANE DOES NOT JOIN UNTIL THAT READ IS CLOSED AND RULED | P19:121; N-46 point 2 (b) | H19:1250; H19:5794; `docs/chair/2026-12-13/nineteenth/tabs-build/STATE.md`:95, 192 |
| `lane/dossier-look-people-2026-12-12` | FINISHED AND READ: LOOK PEOPLE 5 `BUILT c1910a800d4e`, READ AND SIGNED; LOOK PEOPLE CHECK 1 READ; the switch of People is the owner's, its twin is not | P19:103, 101; H19:1253 | H19:1253 (before any switch of People: the pictures in the app and more, as its build file lists); FJ 10, 18, 22, 24, 25, 26, 28; `docs/chair/2026-12-11/eighteenth/look-houses/STATE.md`:233, 468, 677 (as on its tip) |
| `lane/dossier-look-houses-2026-12-11` | WAITING FOR THE JOIN: LOOK HOUSES 11 `BUILT 5ccbf2e902`, "the lane waits for the join" | P19:94; H19:570 | H19:172 (the houses' signing list stale at 202; the joiner takes the look's list); H19:525 (the look's twins that print a house's name take the door at the join); FJ 4, 11, 19, 25; `docs/chair/2026-12-11/eighteenth/look-houses/STATE.md`:91, 99, 111 |
| `lane/dossier-look-f2-2026-12-05` (the look's lane) | FINISHED: "with no writer. It owes nothing before the join"; read by LOOK CHECK 1 at an earlier tip | H18:11120; P18:73, 1380 | FJ 3, 4, 10, 18, 20, 23, 24, 29; `docs/chair/2026-12-04/fifteenth/dossier-look/STATE.md`:1050 |
| `lane/dossier-look-frame-2026-12-11` | NAMED, STATE NOT SAID IN THESE FOUR FILES since the eighteenth chair's seats (LOOK FRAME 1 to 5); last commit 2026-12-12 10:24 | P18:82, 91, 377, 391 | FJ 27, 43; `docs/chair/2026-12-11/eighteenth/look-frame/STATE.md`:346, 401, 409 |
| `lane/site-page-create-2026-12-08` | IN FLIGHT: (e) and (h) left, a successor's start file owed | P18:1368 | FJ 3, 7; `docs/chair/2026-12-08/seventeenth/site-pages/create/STATE.md`:677, 1399, 2385 |
| `lane/engine-cure-2026-12-06` | IN FLIGHT: ENGINE-CURE 17 seated 15:43; then one reader | N-47 point 2; P18:1372 | FJ 15 (`tests/ui/evictedSaveRenewalOrder.test.jsx` run by name at its meeting with the sign-in lane); `docs/chair/2026-12-05/sixteenth/engine-cure/STATE.md`:309, 1170, 1733 |
| `lane/doors-cures-2026-12-08` | IN FLIGHT: DOORS 26 seated 15:31 | N-46 point 1; N-48 point 3 | FJ 17 (the twins print what the live tab prints in both states of a door) |
| `lane/site-ground-2026-12-08` | LAST: the ground joins LAST, ONCE (it holds `lane/site-ground-guards-2026-12-09`) | P18:1370; H19 N-45 point 2 | `docs/chair/2026-12-08/seventeenth/site-ground/STATE.md`:2007, 2131 |
| `lane/site-page-gallery-2026-12-08` | WAITING for the ground's join (BUILT, "the joiner's") | P18:1383 | `.../site-pages/gallery/STATE.md`:351 |
| `lane/site-page-create-first-2026-12-08`, `lane/site-page-landing-2026-12-08`, `lane/site-page-pricing-2026-12-08` | WAITING for the ground's join; what they owe before it is not read by the eighteenth chair | P18:1383 | `.../create-first/STATE.md`:514; `.../landing/STATE.md`:797, 917, 939 |
| `lane/shared-controls-2026-12-08` | BUILT, UNREAD: a reader owed, then its second picture set to the owner; not seated | P18:1381 | |
| `lane/figures-2026-12-05` | IN FLIGHT, successor owed: FIGURES 16 not seated | P18:1373 | `docs/chair/2026-12-04/fifteenth/figures/STATE.md`:161 |
| `lane/site-ground-shapes-2026-12-09` | IN FLIGHT, successor owed: GROUND SHAPES 2 not seated; not merged until its STATE says BUILT | P18:1374 | |
| `lane/site-page-compendium-2026-12-08` | IN FLIGHT, successor owed: COMPENDIUM 11 not seated | P18:1376 | `.../compendium/STATE.md`:269, 323 |
| `lane/site-page-guide-2026-12-08` | IN FLIGHT, successor owed: GUIDE 8 not seated | P18:1377 | |
| `lane/paper-cost-2026-12-09` | IN FLIGHT, successor owed: unit 4, not seated; its change one is the ground's seat's to take | P18:1378 | |
| `lane/site-defects-e-2026-12-08` | IN FLIGHT, successor owed: SITE-DEFECTS J briefed, not seated | P18:1382 | FJ 16, 19 |

### The readers' lanes the records name (own product 0: their product commits are another lane's)

Each is a reader's or a measure's lane, cut from the lane named beside it, and adds documents alone; joining it
would join its carrier's product. By the record each is CLOSED and READ (P19 rows cited), unless said:
`lane/cultures-measure-3-2026-12-13` and `-4` (P19:107, 124); `lane/house-names-measure-2-2026-12-13` (P19:109),
`-4` and `-5` (P19:113); `lane/house-names-check-2026-12-13` (P19:120, 133, 141); `lane/name-forms-measure-2-2026-12-13`
and `-3` (P19:106); `lane/name-forms-check-2026-12-13` (P19:122, 123); `lane/lists-check-2026-12-13` (P19:134; LISTS
CHECK 2 writes it today, P19:146); `lane/words-check-2026-12-13` (P19:138); `lane/look-people-check-2026-12-13`
(P19:101); `lane/server-veil-check-2026-12-09`, `-2-2026-12-12`, `-3-2026-12-12`, `-4-2026-12-13`, `-5-2026-12-13`
(labels: READ, P19:100, 112; P18:111, 154, 1379); `lane/dossier-look-check-2026-12-11`, `lane/dossier-look-face-check-2026-12-11`,
`lane/dossier-look-houses-pictures-2026-12-11`, `lane/dossier-look-ledger-pictures-2026-12-11` (P18:73, 79, 81, 93);
`lane/site-page-create-check-2026-12-11`, `lane/site-page-create-check-2-2026-12-12` (P18:84, 138);
`lane/supply-check-2026-12-12` (P18:158); and `lane/chair-2026-11-08`, the record itself. Their carriers are in
`data/list-that-matters.tsv`, column `product_carried_by`.

### Product lanes of December that no record names (the table of its own, for the chair)

Each holds product commits of its own and is named by none of the four files (an earlier chair's folder may name it;
not searched, as the start file bounds the search). Its last commit's subject, cut at 150 characters (a long dash in a subject is written here as parentheses):

| lane | last commit | own product files | its last commit's subject |
|---|---|---|---|
| `lane/site-paper-tone-2026-12-09` | 2026-12-09 | 6 | PAPER TONE 1 STOP: WITHDRAWN BY THE OWNER (STATE whole; the lane kept as the record of what he saw, not joined) |
| `lane/type-floor-2026-12-08` | 2026-12-08 | 11 | TYPE-FLOOR 2 BUILT 9b2cf7d552: the chair's rulings on the sample recorded (for the census's next seat; the family; what would break) (STATE) |
| `lane/rebuild-guard-2026-12-08` | 2026-12-08 | 1 | rebuild-guard 3: part 2 run, green, red under a plant, timed at 223.9 s (over the line): parked for the chair's cut |
| `lane/share-2026-12-06` | 2026-12-06 | 2 | SHARE 4 STOP by the owner's order: the id check's cure and its tests, unfinished, not accepted; STATE |
| `lane/one-name-2026-12-06` | 2026-12-06 | 10 | docs(one name): STATE: units 1-3 measured, unit 2 built and proven, the whole directories against the join (none mine stands) |
| `lane/scrub-2026-12-05` | 2026-12-06 | 12 | scrub: STATE (the visitor table up to the tip 8fabcf34; the chair's ruling, the hand-over stands) |
| `lane/power-words-2026-12-05` | 2026-12-05 | 17 | power words: the one function's share read typed as the number its guard proved |
| `lane/toggles-2026-12-05` | 2026-12-05 | 7 | TOGGLES B2: the join debt of (b): its mutation-sweep plant, and economicState.js under its ceiling |
| `lane/forced-2026-12-05` | 2026-12-05 | 13 | FORCED-A DESC-DRAW: institutionDescDraw's admit-all arm re-keyed by its premise for the thorp burial ground (stale anchor) |
| `lane/guard-line-2026-12-05` | 2026-12-05 | 8 | guard-line: the limit's wording says the guarantee |
| `lane/headlines-2026-12-04` | 2026-12-05 | 15 | M1: the claim of record restated after unit CL (the floor and the tail), one word list on both sides |
| `lane/line-reds-ties-2026-12-05` | 2026-12-05 | 2 | test(line reds, BAR3): TAIL-TIES-2 (T6) reads the first tie's WRITTEN order (PDF-CURE AR-24 may write the first tie elder first) |

Also named by no record and of December, with no product commit of its own: `lane/feed-cure-2026-12-06` and
`lane/feed-cure-d-2026-12-08` (each holds the other's 13 `src` files; last subject: "STATE, units 7a to 7d are the
figures lane's (T-40); this lane's list done; close"), and the readers' lanes of the sixteenth and seventeenth chairs'
seats in unit 1's second December table. The 140 product lanes of July to November with commits of their own are
named by none of the four files; they are whole in `data/list-that-matters.tsv`.

## Unit 3: the overlaps (tool `tools/overlaps.mjs`; tables `data/overlaps.tsv`, `data/overlaps-files.txt`)

The list: the 28 product lanes the records name and the 12 December product lanes they do not (40 lanes, 780 pairs),
each at its tip fetched by explicit refspec at 16:10 (the tips are at the head of `data/overlaps-files.txt`; six had
moved since unit 1: the engine's, the staple's, the names', the names' rows', the sign-in's and the doors'). For a
pair: SHARED is the files both change against the fourth join (from each one's merge base with it); DIFFERING is
those of them whose content differs between the two tips. A file both carry from common history, untouched since, is
equal in both and cannot conflict; DIFFERING is the surface a merge of both onto the base can conflict on.

THE TRUNK (from unit 1, measured again here): the engine's, the staple's, the cultures', the names', the names' rows'
and the name forms' lanes stand on one commit, `c96026e7cf` (ENGINE STEP 5's, 226 commits past the base, 50 `src` and
45 `tests` files), which holds both supply lanes and the look's own lane `lane/dossier-look-2026-12-05` at
`38a5a6a413`. So SHARED is 300 to 400 files in every pair of the six, and DIFFERING is the measure. The look's four
lanes hold the look's own lane too, at later commits than the trunk's: that is the heaviest surface below.

245 pairs share a file; the heaviest by DIFFERING outside `docs`:

| lane | lane | shared | shared outside docs | differing | differing outside docs |
|---|---|---|---|---|---|
| `lane/names-build-2026-12-13` | `lane/dossier-look-f2-2026-12-05` | 136 | 75 | 72 | 32 |
| `lane/name-forms-build-2026-12-13` | `lane/dossier-look-f2-2026-12-05` | 134 | 73 | 70 | 30 |
| `lane/names-rows-2026-12-13` | `lane/dossier-look-f2-2026-12-05` | 134 | 73 | 70 | 30 |
| `lane/south-asian-build-2026-12-13` | `lane/dossier-look-f2-2026-12-05` | 134 | 73 | 70 | 30 |
| `lane/names-build-2026-12-13` | `lane/dossier-look-houses-2026-12-11` | 129 | 72 | 66 | 27 |
| `lane/staple-build-2026-12-12` | `lane/dossier-look-f2-2026-12-05` | 131 | 70 | 67 | 27 |
| `lane/engine-step-2026-12-12` | `lane/dossier-look-f2-2026-12-05` | 130 | 69 | 66 | 26 |
| `lane/name-forms-build-2026-12-13` | `lane/dossier-look-houses-2026-12-11` | 127 | 70 | 64 | 25 |
| `lane/names-rows-2026-12-13` | `lane/dossier-look-houses-2026-12-11` | 127 | 70 | 64 | 25 |
| `lane/south-asian-build-2026-12-13` | `lane/dossier-look-houses-2026-12-11` | 127 | 70 | 64 | 25 |
| `lane/staple-build-2026-12-12` | `lane/dossier-look-houses-2026-12-11` | 124 | 67 | 62 | 23 |
| `lane/dossier-look-f2-2026-12-05` | `lane/dossier-look-frame-2026-12-11` | 120 | 63 | 63 | 23 |
| `lane/engine-step-2026-12-12` | `lane/dossier-look-houses-2026-12-11` | 123 | 66 | 61 | 22 |
| `lane/south-asian-build-2026-12-13` | `lane/names-rows-2026-12-13` | 386 | 148 | 22 | 21 |
| `lane/south-asian-build-2026-12-13` | `lane/names-build-2026-12-13` | 386 | 148 | 21 | 20 |

The pairs the chair named (files by name in `data/overlaps-files.txt`):

| pair | shared (outside docs) | differing (outside docs) | the differing files outside docs |
|---|---|---|---|
| the engine's x the staple's | 316 (97) | 6 (4) | `src/components/organic/proving/EconomicsLedger.jsx`, `src/generators/cascadeGenerator.js`, `src/generators/computeActiveChains.js`, `src/generators/steps/assembleInstitutions.js` |
| the cultures' x the names' rows' | 386 (148) | 22 (21) | 21 files; `src/data/faceHonorifics.js` among them |
| the names' x the names' rows' | 412 (169) | 12 (11) | the three names' data files (`houseNameLinesByCulture.js`, `houseNamesByCulture.js`, `houseRoleWordsByCulture.js`), `dossierSearch.js`, `traditionDescription.js`, six test files |
| the name forms' x the cultures' | 386 (148) | 10 (9) | `src/data/faceHonorifics.js`, `churchLinesElsewhere.js`, `townOffers.js`, `traditionDescription.js`, five test files |
| the tabs' x the look's lane f2 | 1 (1) | 1 (1) | one file |
| the tabs' x the houses' | 1 (1) | 1 (1) | one file |
| the tabs' x the people's; x the frame's | 0; 0 | 0; 0 | none |
| the sign-in's x the Create page's | 2 (2) | 2 (2) | `src/config/pageBackgrounds.js`, `tests/design/siteGrammarSheet.test.js` |
| the sign-in's x the first Create page's | 4 (4) | 4 (4) | `src/components/HomeHero.jsx`, `src/config/pageBackgrounds.js`, `src/copy/en.js`, `tests/design/siteGrammarSheet.test.js` |
| the sign-in's x pricing; x compendium | 3 (3); 3 (3) | 3; 3 | `pageBackgrounds.js`, `tests/components/washWrapper.test.jsx`, `siteGrammarSheet.test.js` |
| the sign-in's x the gallery's | 2 (2) | 2 (2) | `pageBackgrounds.js`, `siteGrammarSheet.test.js` |
| the sign-in's x the ground's | 3 (3) | 3 (3) | `src/App.jsx`, `pageBackgrounds.js`, `washWrapper.test.jsx` |
| the sign-in's x the ground's shapes | 1 (1) | 1 (1) | `pageBackgrounds.js` |
| the sign-in's x landing, guide, shared controls, paper cost, site defects | 0 | 0 | none |

`src/config/pageBackgrounds.js` is changed by the sign-in lane and by every rebuilt page of the site that it meets: the
one file of the site's family that every join there will meet. `src/App.jsx` is changed by the sign-in's and the
ground's lanes (FJ 1: it stands at its ceiling of 600 lines on the sign-in lane).

## Unit 4: the trial merges (tools `tools/conflicts.mjs`, `tools/trial-merge.sh`, `tools/trial-run.sh`; tables `data/trial-alone-conflicts.tsv`, `data/trial-onto-fifth-join.tsv`, `data/trial-meetings.txt`, `data/trials-with-tests.txt`)

CUT DOWN BY THE CHAIR'S ORDER of 16:53 UTC (by message; N-54): after merge 1 of the fifth join (the trunk, on
`lane/fifth-join-2026-12-13` at `9344ec0633`), the batch of trials with tests was stopped after the trial then
running; unit 4 is THE MERGE ALONE, no test run, onto `9344ec0633`. Every merge is `git merge-tree --write-tree` (no
worktree, no ref) or, for a stack, `tools/trial-merge.sh` in a scratch worktree outside the repository whose commits
pass the repository's hook. PUSHED NOWHERE. No conflict is resolved.

### (a) Alone onto the fourth join `cdd43784ba` (16:15 UTC tips), before the order changed

26 of the 28 named product lanes CLEAN. CONFLICT: `lane/site-page-signin-2026-12-08` (4 files, 7 hunks) and
`lane/figures-2026-12-05` (4 files, 9 hunks), the same files as in (b).

Three finished trials with the gates and the named tests (each lane's changed test files, by name), in
`data/trials-with-tests.txt`. The base's run of the same files was not made (the batch was stopped by the order), so
a red here is NOT YET NAMED AS ADDED OR HELD:

| trial | merge | ratchet | strict | lint | named test files | red files |
|---|---|---|---|---|---|---|
| the look's lane f2 `9d2ea580ea` onto `cdd43784ba` | CLEAN | 167/167, exit 0 | 1,113/1,113, exit 0 | 0 errors, exit 0 | 42 | 5 (7 tests): `dossierDeviceCeilings`, `journalMarksCrisisRows`, `factLayers.walker`, `dossierWordsHold`, `supplyLineWordSurfaces` (3) |
| the people's `c1910a800d` onto `cdd43784ba` | CLEAN | 167/167, exit 0 | 1,113/1,113, exit 0 | 0 errors, exit 0 | 35 | 7 (27 tests): `dossierDeviceCeilings`, `economyReadModelCoverage.walker`, `factLayers.walker`, `houseDescReadCensus`, `dossierWordsHold`, `economicsLedgerProves` (7), `institutionsRollProves` (15) |
| THE TRUNK `c96026e7cf` onto `cdd43784ba` (a fast-forward) | CLEAN | 167/167, exit 0 | 1,113/1,113, exit 0 | 0 errors, exit 0 | 35 | 4 (4 tests): `dossierDeviceCeilings`, `organicSamples`, `factLayers.walker`, `dossierWordsHold` |

### (b) Alone onto the fifth join `9344ec0633` (17:00 UTC tips; the merge alone, as ordered)

| lane | tip | result |
|---|---|---|
| THE FOUR ORDERED (merges 2 to 5), read too since they meet the trunk | | |
| `lane/dossier-look-f2-2026-12-05` | `9d2ea580ea` | CONFLICT 2 files, 2 hunks: `tests/lint/presumptionClasses.shared.mjs`, `tests/lint/presumptionClasses.walker.test.js` |
| `lane/dossier-look-houses-2026-12-11` | `5ccbf2e902` | CONFLICT 41 files, 42 hunks: 37 minted pages `docs/samples/organic-craft/look-*.html` (1 each), `src/components/organic/Devices.jsx` (2), `src/styles/organicDevices.css` (1), the two lint files of f2 (1 each) |
| `lane/dossier-look-people-2026-12-12` | `c1910a800d` | CONFLICT 39 files, 65 hunks: the 37 minted pages (1 or 2 each), `Devices.jsx` (2), `organicDevices.css` (1) |
| `lane/site-page-create-2026-12-08` | `2e0f5f7049` | CLEAN |
| THE OTHERS OF THE LIST (not the four, not the six on the trunk) | | |
| `lane/server-veil-2026-12-06` | `f17c6feb06` | CLEAN |
| `lane/site-page-signin-2026-12-08` | `0cc33a9a90` | CONFLICT 4 files, 7 hunks: `src/App.jsx` (2), `src/components/howto/LivingWorldTab.jsx` (2), `src/config/pageBackgrounds.js` (2), `tests/design/siteGrammarSheet.test.js` (1) |
| `lane/tabs-build-2026-12-13` | `32c80827f3` | CLEAN |
| `lane/dossier-look-frame-2026-12-11` | `49691ff02d` | CLEAN |
| `lane/engine-cure-2026-12-06` | `2b0205b17a` | CLEAN |
| `lane/doors-cures-2026-12-08` | `fbda6d47a5` | CLEAN |
| `lane/site-ground-2026-12-08` | `6f8c55ce58` | CLEAN |
| `lane/site-page-gallery-2026-12-08`, `-create-first-`, `-landing-`, `-pricing-` | `ebcc1c7f68`, `f6b938f884`, `ce99304408`, `8e7e6dc1f4` | CLEAN, each |
| `lane/shared-controls-2026-12-08` | `73caa37fc9` | CLEAN |
| `lane/figures-2026-12-05` | `c547dc94a8` | CONFLICT 4 files, 9 hunks: `src/components/new/tabs/PowerTab.jsx` (1), `src/components/new/tabs/power/PowerStrata.jsx` (5), `src/domain/display/publicSafe.js` (2), `tests/components/silentFamilyRenders.test.jsx` (1) |
| `lane/site-ground-shapes-2026-12-09`, `lane/site-page-compendium-2026-12-08`, `lane/site-page-guide-2026-12-08`, `lane/paper-cost-2026-12-09`, `lane/site-defects-e-2026-12-08` | (in the data file) | CLEAN, each |
| the twelve no record names: `site-paper-tone`, `type-floor`, `rebuild-guard`, `share`, `forced`, `headlines`, `line-reds-ties` | (in the data file) | CLEAN, each |
| `lane/one-name-2026-12-06` | `e510c3b680` | CONFLICT 1 file, 2 hunks: `scripts/mutation-sweep.sh` |
| `lane/scrub-2026-12-05` | `ecfdcb8932` | CONFLICT 1 file, 1 hunk: `src/components/generate/PipelineReveal.jsx` |
| `lane/power-words-2026-12-05` | `66388e72d0` | CONFLICT 2 files, 2 hunks: `src/domain/display/printedFigures.js`, `src/domain/factions/powerBands.js` |
| `lane/toggles-2026-12-05` | `aa9edfc7a8` | CONFLICT 1 file, 3 hunks: `scripts/mutation-sweep.sh` |
| `lane/guard-line-2026-12-05` | `b248d276ac` | CONFLICT 2 files, 3 hunks: `docs/chair/2026-12-04/fifteenth/page-cure/STATE.md` (1), `scripts/mutation-coverage-manifest.json` (2) |

### (c) The three meetings onto `9344ec0633`, the merge alone (`data/trial-meetings.txt`)

| meeting | result |
|---|---|
| the engine's `18c2557a95` then the staple's `e4ae3ee05d` | BOTH CLEAN (the textual merge of `computeActiveChains.js` and the three other differing files is clean; what the records rule of their joining, H19:5494 and 5784, is not a textual question) |
| the Create page's `2e0f5f7049` then the sign-in's `0cc33a9a90` | the Create page CLEAN; the sign-in then CONFLICTS in the same 4 files and 7 hunks as alone |
| f2 `9d2ea580ea` then the frame's `49691ff02d` | f2 CONFLICTS first (its 2 files), so the stack stops; the two tips merged directly with each other conflict in the minted pages `docs/samples/organic-craft/look-*.html` and more (in the data file) |

THE CAUSE of (b)'s three conflicts of the look, from units 1 and 3: the trunk holds the look's own lane at
`38a5a6a413` with the kit's files and the minted sample pages as the supply and engine seats carried them; the
look's lanes changed the same files after that commit. Alone onto the fourth join all three were clean.

THE STACK the start file asks for (the clean, finished lanes one upon another) is not made: of the lanes the records
call finished, the Create page alone is clean onto the fifth join; f2, the houses' and the people's conflict there.

## Unit 5: the order proposed (for the chair, which rules it)

From what this seat holds at 17:05 UTC. Two facts the chair gave by message (16:53 UTC), which the records' search
could not give: THE CREATE LANE IS FINISHED (its six rows whole, the eighteenth chair's E-145 point 4; N-54 point 3);
the look's own lane stands at the commit the trunk holds. Merge 1, the trunk, is made (`9344ec0633`).

| lane | proposed | why, by pointer |
|---|---|---|
| THE TRUNK `c96026e7cf` | JOINED (merge 1) | N-50 point 9 (c); N-51 point 3 (a) |
| `lane/site-page-create-2026-12-08` | JOIN NOW | finished (N-54 point 3); CLEAN onto `9344ec0633`; its STATE's lines FJ 3 and 7 |
| `lane/dossier-look-f2-2026-12-05` | JOIN AFTER A NAMED CURE: its 2 conflicted lint files against the trunk's copy (`presumptionClasses.shared.mjs`, `.walker.test.js`); the joiner's to resolve where its brief's three kinds allow, else a builder's | finished (H18:11120); unit 4 (b) |
| `lane/dossier-look-houses-2026-12-11` | JOIN AFTER A NAMED CURE: the kit's two files and 37 minted pages against the trunk's copies; MEASURE AGAIN after f2 lands (f2 brings the look's own lane's later commits, which may close part of it) | waiting for the join (P19:94); unit 4 (b) |
| `lane/dossier-look-people-2026-12-12` | as the houses', after them; THE SWITCH OF PEOPLE WAITS FOR THE OWNER'S WORD, ITS TWIN DOES NOT | read and signed (P19:103); H19:1253 |
| `lane/engine-step-2026-12-12`, `lane/staple-build-2026-12-12` | WAIT FOR THEIR SEATS (ENGINE STEP 14, STAPLE BUILD 10); then the engine's, then the staple's, on the chair's word: they meet CLEAN onto `9344ec0633`, and the sawmill's site is a cure for that join | H19:5494, 5784, 5794; N-51 |
| `lane/south-asian-build-2026-12-13`, `lane/names-rows-2026-12-13` | WAIT FOR THEIR SEATS; travel together (the honorifics and the role words) | H19:6047 (N-45 point 4) |
| `lane/names-build-2026-12-13` | WAITS FOR ITS SEAT; the names' rows merged into it by the names' builder, every proof run again | H19:2516, 3279 |
| `lane/name-forms-build-2026-12-13` | WAITS FOR ITS SEAT | P19:150; H19:3245 |
| `lane/server-veil-2026-12-06` | WAITS FOR ITS READER (SERVER-VEIL CHECK 6); CLEAN onto `9344ec0633` | N-46 point 2 (a); FJ 21 (labels) |
| `lane/site-page-signin-2026-12-08` | WAITS FOR ITS READER (SIGNIN CHECK 1), THEN A NAMED CURE: 4 files, 7 hunks (`src/App.jsx`, `LivingWorldTab.jsx`, `pageBackgrounds.js`, `siteGrammarSheet.test.js`), alone and after the Create page alike; a builder's | N-49 points 1 and 2; FJ 1, 5, 6, 15 |
| `lane/tabs-build-2026-12-13` | WAITS FOR ITS READER (TABS CHECK 2); CLEAN | N-46 point 2 (b) |
| `lane/dossier-look-frame-2026-12-11` | WAITS FOR THE CHAIR'S WORD ON ITS STATE (not said in the four files); CLEAN alone; it meets f2 in the minted pages | unit 2; unit 4 (c) |
| `lane/engine-cure-2026-12-06` | WAITS FOR ITS SEAT (ENGINE-CURE 17), then its reader; CLEAN | N-47 point 2; FJ 15 |
| `lane/doors-cures-2026-12-08` | WAITS FOR ITS SEAT (DOORS 26); CLEAN | N-48 point 3; FJ 17 |
| `lane/shared-controls-2026-12-08` | WAITS FOR ITS READER; CLEAN | P18:1381 |
| `lane/figures-2026-12-05` | WAITS FOR ITS SEAT (FIGURES 16 not seated), THEN A NAMED CURE: 4 files, 9 hunks, one of them `src/domain/display/publicSafe.js`; a builder's | P18:1373; unit 4 (b) |
| `lane/site-ground-shapes-2026-12-09`, `lane/site-page-compendium-2026-12-08`, `lane/site-page-guide-2026-12-08`, `lane/paper-cost-2026-12-09`, `lane/site-defects-e-2026-12-08` | WAIT FOR THEIR SEATS (successors owed); CLEAN each | P18:1374 to 1382 |
| `lane/site-ground-2026-12-08` | LAST, ONCE; CLEAN | N-45 point 2 |
| `lane/site-page-gallery-2026-12-08`, `-create-first-`, `-landing-`, `-pricing-` | WAIT FOR THE GROUND (by the record), then with it; CLEAN each | P18:1383 |
| `lane/site-paper-tone-2026-12-09` | NOT FOR THIS RELEASE: its last commit says "WITHDRAWN BY THE OWNER ... not joined" | unit 2 |
| `lane/share-2026-12-06` | NOT FOR THIS RELEASE unless the owner says: its last commit says "STOP by the owner's order ... not accepted" | unit 2 |
| the other ten no record names (`type-floor`, `rebuild-guard`, `one-name`, `scrub`, `power-words`, `toggles`, `forced`, `guard-line`, `headlines`, `line-reds-ties`) | THE CHAIR'S TO CLASS: named by no record; five conflict onto `9344ec0633` (`one-name`, `scrub`, `power-words`, `toggles`, `guard-line`), five merge clean | units 2 and 4 (b) |

THE ORDER OF THE JOIN NOW LANES AND WHY: (1) the Create page now, clean, nothing carried; (2) f2, once its two lint
files are resolved, since the houses' and the people's hold the look's own lane and f2's newer commits of it; (3)
the houses', measured again on the tree after f2; (4) the people's, after the houses' (they meet the same 37 pages
and two kit files, and the people's has more hunks). The fewest conflicts carried forward: each look lane met on a
tree that already holds the one before it.

THE SIZE: about 25 joins in all (the trunk made; the Create page; three of the look; the frame; the tabs'; the veil's;
the sign-in's; the engine cure's; the doors'; the shared controls'; the figures'; five site lanes whose seats are
owed; the engine's and the staple's; the cultures' with the names' rows'; the names'; the name forms'; the ground with
its four pages last), not counting the ten no record names. A BUILDER'S SITTING OF ITS OWN is expected for: the
look's three conflicts against the trunk's copy (the kit and the minted pages); the sign-in's four files; the
figures' four files (one in `publicSafe.js`); the engine's and the staple's joining (clean as text, a ruled cure at
the join); the names' two lanes (the names' builder's unit by H19:2516); and the ground, last.
