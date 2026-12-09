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

## 2. THE TABLE (next)
## 3. WHAT IT WOULD COST TO BUILD (next)
