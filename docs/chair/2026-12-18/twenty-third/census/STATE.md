# CENSUS 1: STATE

The census of the site's look and words that the consistency pass of Z-11 point 4 starts from (the twenty-third
chair; start file `docs/chair/2026-12-18/twenty-third/prompts/START-CENSUS-1.txt` on `lane/chair-2026-11-08` at
`754500859e6c13be42d1603cc10113b6de5ee6f8`, sha256 `6fa9684a...8332`, matched at seating). Lane
`lane/census-2026-12-19`, made at the sixteenth merge `f3ae7b029160aeb61be317c4ff56032ce4948952`. A MEASURE: no file of
the product changes on this lane (nothing under `src/`, `supabase/`, `tests/`, `e2e/`, `public/`; no gate, config,
stored copy, golden, picture or ceiling).

## WHAT STANDS

- `census.mjs`: the script. `build` (two production builds of a tree in mode e2e, into a work folder outside the
  tree), `take` (the states of `pages.mjs` at 1440 and 390, read by `collect.js` in the container's browser),
  `--part P1|P2|P3`, `--only id,id`, `--widths`.
- `collect.js`: the read of one page (every kind the start file names, with its look and its ground).
- `pages.mjs`: the states, their parts, their kind by the rule of narrow and wide, and the builders whose orders move
  them after the sixteenth merge.
- `report.mjs`: writes `CENSUS.md` (R1 to R6) and `data/<page>.json` (the whole output, one file a page).
- `CENSUS.md` and `data/`: see the push log below for which parts they hold.

## PUSH LOG

(each push's full sha is sent to the chair the moment it is pushed)

- P1 (the script and the census of the site's own pages): 65 pages, 152 states at 1440 and 390, every state reached; `CENSUS.md` and `data/` hold P1 alone. The sha is the commit that adds this line.

## FINDINGS SENT BY MESSAGE

None yet.

## CHOICES MADE, FOR STRIKING

- The script reads the PRODUCTION build in mode e2e (as the rebuild guard's proof tool does), not the dev server: the
  closed doors stay closed, as a visitor meets them; `window.__store` is not there, so Edit mode is entered by its own
  control (the bookmark's "Edit").
- The project pins a Playwright whose browser is not installed; the script launches the container's
  `/opt/pw-browsers/chromium` when it stands there (set `CENSUS_PINNED_BROWSER=1` to use the pinned one).
- A row that repeats on several states of one page at one width counts once in R1 to R5 (the header on every tab);
  R6 counts every state whole.
- On a settlement's page and the landing, an unsure string of the prose, or longer than six words, is held (counted,
  never written); any string holding a name of the settlement's record is held even inside the app's own frame.

## FOR THE OWNER'S SIGNING

Nothing: the census signs nothing and moves nothing.

## RESUME PLAN

For a successor on another account, holding none of this account's messages.

1. Read COMMON (`docs/chair/2026-12-14/twentieth/COMMON-TWENTIETH.md` with the twenty-first, twenty-second and
   twenty-third changes beside it) and the start file on the chair's record, then the twenty-third chair's file
   (`CHAIR-HANDOFF-TWENTY-THIRD.md`) from Z-21 on, for entries that name CENSUS.
2. `git fetch origin lane/census-2026-12-19` and stand at its tip; `npm ci`.
3. Build: `node docs/chair/2026-12-18/twenty-third/census/census.mjs build --tree . --work <scratch>/work` (about 4
   minutes; writes only the tree's own gitignored `dist/` and the work folder).
4. Take each part not yet pushed (see the push log), one heavy run at a time, in the background with its log:
   `node docs/chair/2026-12-18/twenty-third/census/census.mjs take --tree . --work <scratch>/work --out <scratch>/run --part P2`
   (a part's run merges into an earlier run's `index.json` in the same `--out`).
5. Report: `node docs/chair/2026-12-18/twenty-third/census/report.mjs --run <scratch>/run --out docs/chair/2026-12-18/twenty-third/census`
   (all parts the run holds). Read `CENSUS.md` whole for any word of a town or of a secret before committing: none may
   stand there (the start file); a finding about what a reader's page could give away goes to the chair by message
   alone.
6. Commit by explicit paths under `docs/chair/2026-12-18/twenty-third/census/`; push by
   `git push origin HEAD:refs/heads/lane/census-2026-12-19` (never forced, never --no-verify); send the chair the
   full sha with the counts.
7. When R1 to R6 stand whole for P1 to P3: one message with the path and the counts; that message ends the turn.
