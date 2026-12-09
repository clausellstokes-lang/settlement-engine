# PAPER TONE 1: STATE (cut at `git rev-parse HEAD` = 230f85e5298e9dcf9ba9b1b77673e3636ea67d28)

## WITHDRAWN BY THE OWNER ON 2026-12-09: THIS LANE IS KEPT AS THE RECORD OF WHAT HE SAW AND IS NOT JOINED

The owner's words, typed after he saw the pictures of unit 3 on the real pages, relayed by the chair at about
02:10 UTC: "I take it back. I like the lighter color for the paper you had originally as long as the margins are
corrected". The paper keeps its original colour (#FBF5E6, `--sem-page-bg`). Nothing here is built into the site;
nothing is reverted or deleted: the branch stands as it is.

WHAT IS ON THE LANE: afe0b3d59 unit 1, the measure; 27d8f9fbe the build (the tone parchment-150 #EADDBA in tokens.js,
the paper in siteWash.css, the three re-sets under `.page-wash .sg`, HelpPopover's `--help-mark-ink`, the ten guards,
offPaper.mjs reading the paper as painted); f34a9fa16 Roadmap's "Exploring" chip alone; 2d82ff24f the pictures for the
owner, pushed alone; 3210b31e5 this STATE's units 2 to 4; and the close with this section.

WHAT WAS PROVEN, AND WHAT WAS NOT: the ten guards red on the base and green on the tip; the tests that read the
changed files, the two colour lints, the kill list and `prerenderRoutes`, `metaShell`, `sitemap`, `firstPaintNonJs`
green by name; the three push gates passed on every push (figures in unit 2 below). Of THE PROOFS (a) TO (g) NONE
FINISHED: they were handed to a sub-agent of this seat, which was stopped on the chair's word; it recorded no figure.
It left one tool, `proofs/veilBoxes.cjs` (proofs (a) and (c), base beside tip; written by the sub-agent, read by
this seat at its head, never run to a recorded result), kept as found. Not run: (a) the veil, (b) off the paper,
(c) no box moves, (d) contrast on the built tip, (e) no text off the paper with its plant, (f) print, (g) the scroll
sitting. Unit 1's measure (on the base with the paper injected) is the only contrast figure on record.

Close: `PAPER TONE 1 STOP: WITHDRAWN BY THE OWNER`.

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

## THE CHAIR'S RULING ON UNIT 1 (received 2026-12-09 01:49 UTC), in substance

Row 2 (Roadmap's "Exploring" chip): the manifest is widened by that one thing; its words take `--oc-ink-secondary`
(5.30 on the new paper), its edge the hairline's token, as its own commit. Row 3 (the gold button's edge): a listed
exception, not built (below). Row 4 (the pale boxes): they stay as they are. Row 5: nothing to do.

## UNIT 2: THE BUILD (27d8f9fbe, the chip f34a9fa16)

1. ONE NEW TONE: `src/design/tokens.js` `lightColors['parchment-150'] = '#EADDBA'`, between parchment-100 and
   parchment-200 as its neighbours are named; `emitCssTokens` emits it as `--color-parchment-150` with the rest of the
   palette. The literal stands in tokens.js alone. The two colour lints are green by name (no lint refused it).
2. THE PAPER: `siteWash.css`, `.page-wash main#main-content::before { background: var(--color-parchment-150) }`, that
   one declaration. THE VEIL keeps `--sem-page-bg` (its rule is not touched).
3. THE THREE RE-SETS, in `siteWash.css`: `.page-wash .sg { --oc-ink-hairline: var(--color-muted-500);
   --oc-btn-border: var(--color-gold-700); --help-mark-ink: var(--color-gold-800); }`. THE SCOPE AND WHY: `.sg` is the
   page's content root inside `<main>` on a washed page, the very thing that stands on the paper. It is never the root
   (where the two organic inks draw Button, IconButton, Card and organic.css on every unwashed page); the header, the
   footer and every layer portalled to `<body>` lie outside it. WHAT INSIDE IT STANDS ON A PLATE OF ITS OWN: on the
   seven pages no fixed or sticky layer stands inside `<main>` (unit 1's scan: none); the pale boxes (plate rings, the
   About button's fill) take the darker border and rule too, as the owner was shown. A lane that mounts a dialog INSIDE
   `.sg` on a washed page inherits the re-sets; it gives the dialog's root the three properties back if it wants
   today's inks there (none does today). THE "?" MARK: `HelpPopover.jsx` now writes its letter's colour as
   `var(--help-mark-ink, ${GOLD_DEEP})`: unset (every unwashed page) it is GOLD_DEEP, gold-700, today's to the pixel;
   on a washed page it is gold-800. No `!important`.
4. THE CHIP (f34a9fa16, alone): `RoadmapPage.jsx`, `STATUS_STYLE.exploring.color` from `MUTED` to
   `'var(--oc-ink-secondary)'`, its edge from `` `1px solid ${BORDER}` `` to `'1px solid var(--oc-ink-hairline)'`
   (the two imports it alone used, MUTED and BORDER, dropped). No test reads STATUS_STYLE (search); the tests that read
   the file (`tests/design/roadmapGrammar.test.jsx`, `tests/data/roadmapLedger.test.js`, the presumed-things walker
   and its two readers) are green by name.
5. THE WASH'S PIXEL TOOL: `site-ground/tools/offPaper.mjs` reads the paper as `main::before` paints it on a washed
   page (`--color-parchment-150`), the page tone elsewhere, as before.

NAMED FOR THE OWNER, NOT BUILT: THE GOLD BUTTON'S OUTLINE against the paper (Roadmap's "Forge a settlement", First
hundred's "Forge your first settlement"): 2.20 to 1 today, 1.78 on the new paper. Its label (ink-900 on the button's
own gold, which does not change) names it. The smallest form, if he wants it: the edge one step darker, gold-700
#8C6F32, 3.51 on the new paper.

THE PALE BOXES, which stay as they are (lighter than the new paper): About's two plate rings and its "Forge this
exact town" button's fill, the Guide's plate ring (parchment-100 #F4EAD0, 1.13); Roadmap's two "Available now" chips
(success-bg #F0FAF2, 1.26). Roadmap's three "Building" chips are gold at 12 percent over the paper, so they darken
with it (#E6D6AD, 1.07).

### THE READER'S TABLE (every test this lane added or edited; the plants are the base's own reds)

| test (file > arm) | before (230f85e52) | after |
|---|---|---|
| siteGrammarSheet > "the paper is painted in its own tone, var(--color-parchment-150), #EADDBA in tokens.js" | absent; on the base it reds (the paper is `var(--sem-page-bg)`) | green |
| siteGrammarSheet > "the paper and the veil do NOT share a token" | absent; reds on the base (both `--sem-page-bg`) | green |
| siteGrammarSheet > "the three inks are re-set on the washed page's content root alone, each to a house token" | absent; reds on the base (`[]`) | green |
| siteGrammarSheet > "the veil's strength is one named value, 0.62, declared once and read through the page tone's token" | green | unchanged, green |
| siteGrammarSheet > the Hall's "its paper is the page tone, flat (the Hall takes no wash)" | green | unchanged, green (the Hall's own paper, not the wash's: the arm the prompt named at line 188 is this one, and it is not the wash's paper, so it is left as it is and the wash's paper gets the new arm above) |
| contrast > "THE PAPER OF A WASHED PAGE (#EADDBA)": the paper is #EADDBA; body, strong and heading inks at 4.5; the quiet ink at 4.5; the re-set border (gold-700) at 3, today's #A6863C under 3; the re-set "?" letter (gold-800) at 4.5, gold-700 under; the re-set hairline reads at least as today's did on today's paper; HelpPopover's letter is `var(--help-mark-ink, ${GOLD_DEEP})` and GOLD_DEEP is gold-700 | absent; all seven red on the base (no parchment-150) | green |

The red run: the two test files of the tip, copied into a scratch worktree at the base, `npx vitest run
tests/design/siteGrammarSheet.test.js tests/design/contrast.test.js`: 10 failed (exactly the ten arms above), 94
passed. On the tip, by name, with every test that reads a changed file, the two colour lints and the kill list
(`rawColorLiteral`, `forkedColorBaseline`, `deepCraftKillList`, `swatchResolves`, `exportTokenCoverage`,
`mapPaletteSingleSource`, `compendiumWorldInputs`, `guidanceOrigin.walker` and the 19 files that read tokens.js,
siteWash.css or HelpPopover): 22 files, 308 passed, 2 skipped; `prerenderRoutes`, `metaShell`, `sitemap`,
`firstPaintNonJs`: green (7 files passed, 1 skipped, as on the base). The three push gates passed on each push.

GOLDENS AND STORED PICTURES: no e2e screenshot or snapshot test names any of the seven pages (search of e2e/ and
tests/ for toHaveScreenshot or toMatchSnapshot with their routes: none). Nothing re-recorded. No count moved.

## UNIT 3: THE PICTURES FOR THE OWNER (2d82ff24f, pushed alone)

`pictures/`: "Today" beside "New paper (#EADDBA)", first screen, the seven pages at 1440 x 900; /terms, /about/guide,
/first-hundred at 390 x 844; and `roadmap-chip-1440.jpg`, the Roadmap scrolled to its "Exploring" chips. Made by
`tools/pictures-owner.mjs` from the two builds, nothing injected. `pictures/README.md` says it to him.

FOR THE OWNER, in a person's words: the paper under the words is now the colour you picked, one step lighter than
your tan, so its edge melts into the painting. The thin lines on it are a step darker so they still show, and so are
the outlines of fields and buttons. On the Roadmap the "Exploring" label is now in the site's quiet brown ink, because
its old pale ink was too faint on the new paper (one line, yours to strike). What did not change: the painting and the
veil over it, every word, and where everything stands on the page; the header, the footer and every page without the
paper. Left for you: the gold "Forge" button keeps its gold, and its outline against the new paper is fainter than
before (1.78 to 1 against 2.20); a step darker outline would read 3.51.

## UNIT 4: HOW A PAGE TAKES THE NEW PAPER (for the lanes that follow)

1. A page that takes the wash takes the new paper with it: nothing to add. Inside its `.sg` root the hairline, the
   field and button border and the "?" letter are re-set already; a colour of its own written in JS (a literal, or
   `BORDER`, `MUTED`, `BORDER_STRONG` from theme.js) is NOT re-set: write it as the CSS variable instead
   (`var(--oc-ink-hairline)`, `var(--oc-btn-border)`), as Roadmap's chip now does.
2. SCAN THE PAGE'S OWN INKS on the new paper, from the repository's root, the page built and served (`npm run build --
   --mode e2e --outDir <dir>`, `npx vite preview --outDir <dir> --port 4182 --strictPort`):
   `node docs/chair/2026-12-08/seventeenth/site-paper-tone/tools/measure.mjs --base http://localhost:4182 --routes
   <route> --widths 1440,390 --panes built --out <file.json>`. Every row is a feature standing on the paper with its
   ratio on the paper as painted. For a page not yet washed, measure it as it would be: serve today's build and run with
   `--panes today,reset` (the reset pane lays the paper and the three re-sets by stylesheet).
3. A ROW UNDER A BAR (a text under 4.5, a control's boundary under 3, a rule reading less than 1.79): first see whether
   it is a JS colour the re-set does not reach (point 1); if so, write it as the variable. Otherwise the smallest house
   token that cures it (the measure's lib has `houseTokens`; take the nearest by colour that reads the bar), at its
   source, never `!important`, never at the root; a row that cannot be cured inside the lane's files is a STOP to the
   chair with its row.
4. A FIELD OR CHIP FILLED WITH THE PAGE TONE (#FBF5E6) or parchment-100 (#F4EAD0) reads as a pale box on the new
   paper (1.24 and 1.13): that is as the owner was shown; leave it, and list it.
5. THE SURFACES ON OTHER LANES that stand on the paper and use a re-set ink (the board's section 3 point 6 and this
   seat's search of `src/` for the two inks, `BORDER`, `BORDER_STRONG`, HelpPopover, InfoPill and `--sem-page-bg`):
   the five other views of the sign-in sheet (register, reset, set-new, verify, confirm); Create's Basic and Advanced
   forms with their chips and "?" marks (the "?" letter now re-sets to gold-800 on a washed page by itself); Pricing
   (3 files); the Compendium's pages (15 files); the Gallery (19 files); the Founders' Hall (3 files; it takes no wash
   today and keeps its own flat paper, `foundersHall.css`). This seat builds nothing on those lanes.

## UNIT 2's PROOFS (a) to (g)

Not finished: see the section at the top (withdrawn by the owner before any proof recorded a figure).
