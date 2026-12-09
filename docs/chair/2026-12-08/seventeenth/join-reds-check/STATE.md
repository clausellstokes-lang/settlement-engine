# JOIN-REDS CHECK: STATE

Reader seat of the seventeenth chair. Branch `lane/join-reds-check-2026-12-08`, cut at the join's tip
`git rev-parse HEAD` = **5d8f21c642590382221dc428b338929791104c3d** (`lane/fourth-join-2026-12-06`, "JOINER 14: the chair's
ruling on STOP (2) recorded"). Seated 2026-12-08 23:41Z (`date -u`). This seat changes no source and no test; it pushes only
this folder.

## WHAT WAS READ, AND WHERE IT STANDS ON THE JOIN

| seat | record | lane tip | on the join's tip 5d8f21c642 |
|---|---|---|---|
| JOIN-REDS 1 | `join-reds/STATE.md` | `lane/join-reds-2026-12-08` 6f7cbcb045 | merged at a639d50cb5 (parents c9d474ebd5, 6f7cbcb045) |
| JOIN-REDS 4 | `join-reds-build/STATE.md` | `lane/join-reds-build-2026-12-08` 2060482952 | merged at 8a11d9a605 (parents 1c63d4508c, 2060482952) |
| JOIN-REDS 3 and 5 | `join-reds-domain/STATE.md` + `SCAN-127-31-TABLE.md` | `lane/join-reds-domain-2026-12-08` 083a58869c | NOT merged (not an ancestor of 5d8f21c642; the joiner's STOP (2) holds every merge but the chair's named ones) |
| JOIN-REDS 2 | `join-reds-generators/STATE.md` | `lane/join-reds-generators-2026-12-08` 10506609bd | NOT merged; the lane carries that one file only |

The seating prompt names JOIN-REDS 2 as on the domain lane: it is not. Its record is on its own branch (above), read there.
Each merge adds exactly its lane's diff (`git diff --stat` of the merge against its first parent equals the lane's own diff
against its cut); the domain lane's tip differs from the join it last merged (89a900ebd9) in its own six files only.

## METHOD

Worktrees outside the checkout: `../jrc-place` (placements, the tip's build), `../jrc-plant` (plants), `../chair` (the record,
read-only); `node_modules` linked from this checkout's `npm ci` (exit 0). Every test run alone by name with vitest's JSON
reporter (`tools/run-at.sh`); probes are untracked copies dropped into a scratch tree and removed (`tools/probe-at.sh`,
`tools/probes/`); plants restored from a copy and checked by sha256 (`tools/plant.sh`); e2e by `tools/e2e-at.sh`
(Chromium, `--trace off`; the tree's Playwright 1.60.0 reaches this container's browser build through two links in
`/opt/pw-browsers`, as JOIN-REDS 4 did). The citations by `tools/citations.mjs`.

(Readings, findings and tables follow below as they are read.)

## READING 4, THE CITATIONS: `JRC STANDS`

`node tools/citations.mjs <repo> 5d8f21c642` reads every row of `words-build/parts/ABOUT.md` that differs between the join it
last merged (89a900ebd9) and the domain lane's tip (083a58869c): **32 rows**, each a citation token and nothing else. It tries
the row's old words and its new words as a run of tokens (tags kept only by their quoted values, entities and quotes folded):

| kind | rows | where read | stands by the script | stands by reading the lines | does not stand |
|---|---|---|---|---|---|
| RE-POINTED (`File.jsx:a-b`) | 8 (lines 99, 100, 102, 103, 108, 117, 118, 123) | the tip 5d8f21c642 (the three files equal at 89a900ebd9 and the tip) | 7, each by its OLD words | 1: line 123, `FoundersRoll.jsx:38-41` ("The founders" at 38, the sentence at 41; a style prop between them breaks the script's run) | 0 |
| UNLINED ("lines as read at bc60ea96bc") | 24 | the OLD citation's lines at bc60ea96bc | 21 | 3: line 107 M8 (the row prints `{16}`, `{9}` and the band list where the source holds `{CD.causal.variableCount}`, `{CD.pressures.count}`, `{CD.causal.bands.join(' / ')}`); lines 119 and 153 X-1b (the words run through `<A href>` links) | 0 |

The gate's own text and exclusions: `git diff 89a900ebd9 083a58869c -- tests/lint/` is empty. THE EYEBROW ROW (line 110, AI-e):
I AGREE with leaving it unlined. At bc60ea96bc line 347 is `<Band ... eyebrow="Where the AI fits" title="Caged by mechanism, not
by promise">`; at the tip line 263 is `<Band ... title="Where the AI fits">`: the four words are now the h2 (row AI-h's new
words), and the eyebrow the row cites was cut (its new words are struck through, BUILT). A line at 263 would record a cut
element as standing.
