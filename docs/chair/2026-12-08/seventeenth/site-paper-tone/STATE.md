# PAPER TONE 1: STATE (cut at `git rev-parse HEAD` = 230f85e5298e9dcf9ba9b1b77673e3636ea67d28)

A builder seat of the seventeenth chair, on `lane/site-paper-tone-2026-12-09`, its only writer. The owner's word
(2026-12-09): the paper one step lighter, #EADDBA; the veil untouched; three inks re-set where they stand on the paper.
No product file is changed by this push.

## UNIT 1: THE MEASURE (2026-12-09 01:34 UTC; nothing built)

HOW: the base (this tip, 230f85e52) built by `npm run build -- --mode e2e --outDir <scratch>/base-dist` (the
postbuild prerender looks for `./dist` and fails, the vite build is whole) and served by `npx vite preview --outDir
<scratch>/base-dist --port 4181 --strictPort`; then `node tools/measure.mjs --base http://localhost:4181 --out
tools/out/unit1.json > tools/out/unit1.txt`. The tool is the board's scan (`tools/lib.mjs` scanInPage, copied with
`tools/table.mjs`, `tools/pictures.mjs` and the board's two pane sheets `tools/panes/paper-lighter.css` and
`inks-reset.css` from `lane/paper-board-2026-12-09` at 9bffa8c55), run over the WHOLE page (not only the first screen)
of the seven washed pages at 1440 x 900 and 390 x 844, in three panes: today; the paper at #EADDBA (injected); the
paper at #EADDBA with the three re-sets (injected). Every feature that stands on the paper (its ground up to `<main>`
transparent) is paired element by element across the panes; each ratio is WCAG 2 contrast on the paper as painted,
read from `main::before`'s computed background (today #FBF5E6, new #EADDBA on all seven pages at both widths).
Both widths give the same rows on every page (the counts are equal; the inks are the same).

THE TABLE (lowest ratio of each group; today | new paper, inks untouched | new paper, re-set):

| page | feature | ink | n | today | new | re-set |
|---|---|---|---|---|---|---|
| all seven | body text | ink-600 #4A3B22 | 8 to 160 | 9.95 | 8.02 | 8.02 |
| all seven | headings | ink-900 #1B1408 | 1 to 31 | 16.78 | 13.52 | 13.52 |
| Guide | strong text | ink-800 #2C2210 | 45 | 14.37 | 11.58 | 11.58 |
| Guide | rubric, red, gold-800, gold-900 text | #8B2E2E, #A23434, #6A511F, #5C461B | 23 | 6.27 | 5.05 | 5.05 |
| About | the quiet ink (the motto) | --oc-ink-secondary #6B5340 | 1 | 6.57 | 5.30 | 5.30 |
| Terms, Refunds, Privacy | the notice's rule | hairline #C8B89A to muted-500 | 1 | 1.79 | 1.44 | 2.73 |
| Roadmap, About, Guide, First hundred | rules, plate rings, list hairlines | hairline #C8B89A to muted-500 | 4, 8, 66, 2 | 1.79 | 1.44 | 2.73 |
| About | the button's border | #A6863C to gold-700 | 1 | 3.17 | 2.55 | 3.51 |
| **Roadmap** | **"Exploring" chip, TEXT** | **muted-500 #9C8068 (RoadmapPage.jsx, MUTED)** | 2 | **3.39** | **2.73** | **2.73** |
| **Roadmap** | "Exploring" chip, edge (not a control) | #C8B89A drawn in JS (BORDER), the re-set does not reach it | 2 | 1.79 | 1.44 | 1.44 |
| **Roadmap, First hundred** | **the gold button's edge (CONTROL)** | gold-500 #C9A24C, its fill's own colour | 1, 1 | **2.20** | **1.78** | **1.78** |
| About, Guide | pale boxes: plate rings, the button's fill | parchment-100 #F4EAD0 | 2+1, 1 | 1.10 | 1.13 | 1.13 |
| Roadmap | pale box: the "Available now" chip | success-bg #F0FAF2 | 2 | 1.02 | 1.26 | 1.26 |
| Roadmap | the "Building" chip (gold at 12 percent, composited) | #F5EBD4 today, #E6D6AD on the new paper | 3 | 1.09 | 1.07 | 1.07 |

THE ROWS THAT ARE QUESTIONS (two; each a STOP by the prompt's rules, nothing built):

1. A TEXT UNDER 4.5 AFTER THE RE-SETS: Roadmap's "Exploring" status chip, muted-500 #9C8068 at its size, reads 3.39 on
   TODAY'S paper already and 2.73 on the new one. It is drawn by `src/components/howto/RoadmapPage.jsx`
   (`STATUS_STYLE.exploring.color: MUTED`, its edge `1px solid ${BORDER}`), outside this lane's files; no re-set of the
   three reaches it. Smallest house token that cures it: `--color-gold-800` #6A511F (5.53 on the new paper; nearest
   by colour distance); the house's quiet ink `--oc-ink-secondary` #6B5340 reads 5.30 (an organic ink, not a
   tokens.js tone). Its edge, at source, to `--color-muted-500` (2.73) as the other rules.
2. A CONTROL BOUNDARY UNDER 3.0: the gold button (the one main action) on Roadmap and First hundred, gold-500 #C9A24C
   fill with its own colour as edge: 2.20 TODAY, 1.78 on the new paper. Its label (ink-900 on gold-500) identifies it;
   the board reported it and did not re-set it, and the owner saw it unchanged. Smallest house token that cures the
   edge: `--color-gold-700` #8C6F32 (3.51), the button's own pressed tone, as a 1 px border on the shared Button
   (`primitives/Button.jsx`, outside this lane) or a washed-page rule on its border colour.

NOT QUESTIONS: no "?" help mark stands on any of the seven pages (HelpPopover is not rendered on them: the scan finds
none); nothing on the paper is drawn in parchment-200 #E8D9B0 (0 features on all seven pages); no fixed or sticky
layer stands inside `<main>` on any of the seven (so nothing inside the re-sets' scope stands on a plate of its own
there). The surfaces of the board's section 3 point 6: Privacy's notice rule (the hairline, re-set, 2.73); First
hundred's hairline devices (2: the rule and the notice, re-set, 2.73) and its Button (row 2); Roadmap (4 rules re-set;
the chip, row 1; the Button, row 2); the Guide's devices (66 hairlines re-set, 2.73; one plate ring a pale box).

## WHERE THE LANE STANDS

Unit 1 pushed; the two rows above are sent to the chair. Unit 2 is not begun: the guarantee (every text on the paper
at 4.5, every control's boundary at 3) cannot be kept on Roadmap and First hundred inside this lane's files, so the
lane waits for the chair's ruling on rows 1 and 2.
