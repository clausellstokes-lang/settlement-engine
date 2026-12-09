# PAPER BOARD 1: STATE (cut at `git rev-parse HEAD` = ebb3d3b3082f7dda55ca47ebfa69820e9a3c62f7)

A measure-and-pictures seat of the seventeenth chair. No product file is changed, in this tree or in a scratch tree.
The owner's question (2026-12-09): his paper, #E2D3B4, in place of today's #FBF5E6. The chair's condition: the paper
alone changes; the veil over the painting stays as it is.

## 1. THE PICTURES (2026-12-09 00:56 UTC)

Seven pictures in `pictures/`, first screen of each page, panes side by side, made by `tools/pictures.mjs` (run from
the repository's root with the three builds served, `tools/lib.mjs` PAGES). The panes' colours are laid by the
stylesheets in `tools/panes/` (`paper-his.css`, `paper-lighter.css`, `inks-reset.css`), injected into the built page after
it has loaded; `src/` is untouched everywhere.

- (a) `/terms` from this tree's build (served on 4191).
- (b) the Sign in page at rest from a scratch merge, never committed or pushed, of `lane/site-page-signin-2026-12-08`
  at 1e024e67a into this tree, in a worktree outside the checkout (4192). The merge met two conflicts: the shared lines
  `WASH_NAMES` and `VIEW_GROUNDS` in `src/config/pageBackgrounds.js` (both lanes' entries kept, the generator's
  `--check` OK for seven outlines), and `tests/design/siteGrammarSheet.test.js` (left unresolved: no test is run there).
- (c) Create's Basic form from a scratch merge of `lane/site-page-create-2026-12-08` at 31da96c51 (4193; merged
  clean). The Basic form is shown only to a member: the board reaches it as the house's page proof does
  (`e2e/support/pageProof.js`, AUTH.free): a local mock session in the browser's storage, read by a build with no
  backend configured. No account exists or is signed in anywhere. Basic is pressed; no town is made.

THE VEIL IS TODAY'S IN EVERY PANE (`pictures/pictures.log`): with the page's content and the paper taken away, the
screen of the veiled painting is byte for byte Today's in every pane of all six, and in the seventh's two.

`board-<page>-<width>.jpg`: Today | Paper in his colour, some inks darkened | One step lighter (#EADDBA), the same inks
darkened. `board-signin-1440-inks.jpg`: his colour with the inks untouched beside his colour with them re-set.

The re-set (`tools/panes/inks-reset.css`), proposed by `tools/table.mjs` from what the rendered pages show (section 2):
thin rules and hairlines #C8B89A to `--color-muted-500` #9C8068; field and button borders #A6863C to `--color-gold-700`
#8C6F32; Create's "?" help marks, gold-700 letters, to `--color-gold-800` #6A511F. THE PURPLE TEXT THE CHAIR NAMED IS
NOT ON THESE PAGES: no element in the body of any of the three rendered pages has a purple colour, border or fill;
no rule is written for it.

## 2. THE TABLE (2026-12-09 01:01 UTC; `tools/table.mjs`, written to `tools/out/table.md` and `table.json`)

Every number there is read from the rendered pages: the scan (`tools/lib.mjs` scanInPage) walks every visible element
in `<main>` and keeps each text, border, fill, checkbox and icon whose ground up to `<main>` is transparent (it stands
on the paper), pairs it element by element with the same element in each pane, and gives its WCAG contrast on that
pane's paper. What it shows, for the three pages at both widths:

- TEXT: body #4A3B22 9.95 today, 7.33 on his paper; headings #1B1408 16.78 to 12.36; strong #2C2210 14.37 to 10.58;
  the quiet ink #6B5340 (help lines, "or") 6.57 to 4.84, still over 4.5, not re-set. The one text under 4.5 is Create's
  "?" help mark, gold-700 at 11 px: 4.35 TODAY already, 3.20 on his paper; re-set to gold-800, 5.06 (lighter: 5.53).
- RULES: the hairline #C8B89A reads 1.79 on today's paper, 1.32 on his; muted-500 #9C8068 reads 2.49 (lighter: 2.73).
  The nearest token that reads at least 1.79 is visibly stronger than today's rule: the step between is not in the house.
- FIELD AND BUTTON BORDERS #A6863C: 3.17 today, 2.33 on his (under the 3 to 1 a boundary needs); gold-700 gives 3.20
  (lighter: 3.51). The pressed chip's dark edge (14.37) and the gold button's own edge are not re-set.
- THE GOLD BUTTON #C9A24C against the paper: 2.20 today, 1.62 on his, 1.78 one step lighter. It sinks into the paper.
- THE WHITE FIELDS #FBF5E6 (sign in's two inputs; Create's selects and inputs) against the paper: 1.00 today (they ARE
  the paper, told only by their border), 1.36 on his, 1.24 lighter: on the darker paper every field is a pale box, lighter
  than the page around it (seen in board-signin-*.jpg). Create's chips #F4EAD0 likewise: 1.10 today, 1.23 on his.
  The checkbox (gold-500, drawn by the browser): 2.20 to 1.62. Nothing more is proposed here.
- THE VEIL: with the content, the paper and the shell (header, footer, the phone's bar) taken away, the veiled
  painting's pixels differ from Today's in no pane, on every page at both widths (0 pixels). THE STEP from the paper to
  the painting around it (the painting's own pixels, 5th and 95th percentile of luminance): today 2.19 to 2.48 to its
  darker side and 1.17 to 1.48 to its lighter side (colour distance 12 to 17); his colour 1.61 to 1.82 and 1.02 to 1.16
  (distance 2.3 to 6.4); one step lighter 1.76 to 2.00 and 1.04 to 1.13 (distance 2.3 to 8.1). On the painting's light
  side his paper all but disappears into the painting: that is the blend he asked for.
- THE PURPLE: none on the three pages (section 1).

## 3. WHAT IT WOULD COST TO BUILD (next)
