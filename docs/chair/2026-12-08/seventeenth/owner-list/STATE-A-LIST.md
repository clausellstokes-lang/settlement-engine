# OWNER-LIST A: STATE

## OWNER-LIST A2

`git rev-parse HEAD` at seating (2026-12-08): 81f7d5e4c1005fce2f5ebc2d36f21c0580a38c96, as the prompt named. The successor of OWNER-LIST A; the same two commits, tools and command (below, after `npm ci`). The cut line of the command moves to the first page not done.

Changed in the tools (A2): `ownerlist-a.mjs` render keys a HAND row by page, id AND order (it keyed by page and id, so HAND rows sharing one id, as A27's four lines, collapsed into one). The landing renders the same, byte for byte.

Rulings carried (the chair's seating prompt, 4): A18, HC12 with HC8 go in the closing section "Changed, and printed nowhere today" (in `places-a.tail.md`); T-10a's mark stays in its row's note.

PAGES DONE BY A2 (each pushed alone):
- Create: 46 rows (43 changed, 3 cut). All HAND rows read at their lines (extractor's k3 to k32, k40 to k43, k69 to k105, k112 to k118, k133 to k138, k258, k259 are SKIP). Found: the first screen's header in `WizardEmptyState` (title, eyebrow, "Pick a mode.") prints nowhere at either commit (the empty state mounts only when the hero shows); A4, A5 print on the form's header (`GenerateWizard`, `generate.introTitle`/`introEyebrow`) and A4 as the first screen's read-aloud name. B3 (`hero.antiAi`) was read by no page at the base. Both in the closing section. HomeHero's A1, A3 print only signed in (the builder's table says "Landing, the signed-in hero"; signed-in visitors at "/" are sent to /create).

- Create's words: pushed e67cf55060 with the head reading 214 before, 171 after, counted before the order fix; the true words of its 46 rows are 363 before, 326 after (in the head since the next push).
- The buying dialog: 3 rows (2 changed, 1 new): PU1, PR2 and the new third sentence of its foot line (k35 to k39 SKIP). The dialog opens while purchases are closed (its pack buttons are disabled); its foot line prints either way. PAGES renames "After a purchase" to "The buying dialog" (tool, marked A2). A15 (the success page's "Forge another", k48, k49 SKIP) is in "Behind a closed door" (tail): the page opens only after a purchase, and purchases are closed unless `VITE_PURCHASES_OPEN` is "true" (`src/lib/launchGate.js`; the deployed value is not in the repository: inferred closed, as the dialog's launch pills say).
- The tail's closed-door section is now one section for every page ("Behind a closed door"), the landing's L8 first.

- The Gallery: 14 rows (13 changed, 1 cut): G1, S5, GL1, the five reaction labels (G2; "Believable" is a one-word string the extractor missed), GD1, N2 in three places (the Share panel twice, the Guide's "Share to Gallery"), N3, N4 (`UnlistedShareBar` prints inside the Share panel). k33, k34, k44 to k47, k62 to k68, k139 to k144, k249 to k257 SKIP. B4 (`gallery.antiAi`) was read by no page at the base: closing section.

- The Compendium: 7 rows (7 changed): K1, A23, CP2, B18, CP1, CP3, B19 (the registry page's search description). k1, k2, k50 to k61, k268 SKIP. No entry changed.
- Create gained A24 (its search description, order 11.5; k262, k263 SKIP) in the Compendium's push: Create is 47 rows (44 changed, 3 cut), words 380 before, 341 after.

- Pricing: 21 rows (20 changed, 1 cut), read from `keys-a.tsv` (k121 to k132, k145 to k152, k108 to k111, k199 to k248, k264 to k267 SKIP; `{retentionMonths}` SUBST 3). The FAQ's first answer: at the base its last sentence ("Canceling stops ...") was withheld while the Realm is closed (`CLOSED_FAQ_SENTENCES`), so the OLD omits it and the row's note says so. The Founder card (taglines, first feature, the two pitch lines) is left out of Pricing's plans and the signed-out teaser (`invitationOnly`): closing section. `FounderTile` (the Account page, a flag) and A25's Realm-open form: closed door.
- N8: its own section in the tail, "The whole site: the default search description" (k260, k261 SKIP); A18's k153, k154 SKIP.
- "Ruled and not yet built" is one section now (the landing; Pricing P2 and `purchase.subtitle`; the Gallery G3, G6), from the builder's "NOT BUILT, LISTED".

The command now writes PART-A.md WHOLE: `node $O/tools/ownerlist-a.mjs render $O/diff-a.tsv $O/places-a.tsv $O/PART-A.md $O/PART-A-CUTS.md` (no awk cut).

CLOSE: OWNER-LIST A WRITTEN (the commit that carries this line; its sha is in the report to the chair).

## OWNER-LIST A (the predecessor)

Seated 2026-12-08. `git rev-parse HEAD` at seating: ddcfaff3d5dce7e8c1c5bf28dccce7b5f352f3d1, the tip of lane/words-build-a-2026-12-08 (no fast-forward needed). This branch, lane/owner-list-a-2026-12-08, is cut from it. Not `STATE-A.md`: that is the builder's, under `words-build/`.

The two commits: base e5ce0621e7 (the commit lane A was cut from), tip ddcfaff3d5 (lane A, BUILT).

## The filter: lane A's own rows

The lane's own commits only: `git log --first-parent --no-merges e5ce0621e7..ddcfaff3d5` (38 commits from c369e7248). Its two merges (31cc01212, 29aff29f3) are read as `merge^1..merge` and every sentence they changed is removed. Removed: 2 files the merges alone touched (`src/components/UnderDevelopment.jsx`, a comment; `src/styles/underDevelopment.css`) and 0 printed sentences. The merges brought no printed change to any file of the lane's.

## The script's whole command (from the repository root, after `npm ci`)

    O=docs/chair/2026-12-08/seventeenth/owner-list; SP=<a scratch folder outside the repository>
    node $O/tools/ownerlist-a.mjs extract e5ce0621e7 ddcfaff3d5 $O/diff-a.tsv
    node $O/tools/keydiff-a.mjs e5ce0621e7 ddcfaff3d5 src/copy/en.js src/copy/landing.js src/copy/pricingPage.js > $O/keys-a.tsv
    node $O/tools/ownerlist-a.mjs render $O/diff-a.tsv $O/places-a.tsv $SP/P.md $SP/C.md
    awk '/^## <first page not done>/{skip=1} /^## Ruled and not yet built \(the landing\)/{skip=0} !skip' $SP/P.md > $O/PART-A.md
    # PART-A-CUTS.md = $SP/C.md

diff-a.tsv is committed: places-a.tsv names its rows by key (k###), so DO NOT re-extract without re-checking every k### there.

## What changed from part B's tool (`tools/ownerlist-b.mjs` on lane/owner-list-b-2026-12-08, copied as `tools/ownerlist-a.mjs`; each change marked `A:`)

1. The builder's rows are read from `words-build/STATE-A.md` (its tables) and `words-build/tools/rows-A.tsv`, not B's parts.
2. extract reads only files the lane's own commits touched, and removes each sentence a merge changed (the filter above).
3. PAGES: lane A's pages (the landing; Create, with the hero Create's first screen shows; after a purchase; the Gallery; the Compendium; Pricing).
4. render: a HAND row's old/new may be `key:<file>:<path>`, read from `keys-a.tsv`, which `tools/keydiff-a.mjs` (new) makes by importing the copy file at each commit and comparing every key (strings in arrays and one-word strings included: two of B's known gaps closed for the copy files). SUBST applies to HAND rows too. `{WORDS:<page>}` in the head prints the words of a page's rows, before and after.

Known gaps kept from B: a one-word string in a component (not a copy file) is not collected; a sentence set by a variable is placed by hand.

## Pages

DONE: the landing (20 rows: 17 changed, 3 cut). Every row is a HAND row quoting the copy key whole at both commits (keys-a.tsv); the extractor's sentences k106, k107, k119, k120, k155 to k198 are SKIP, each naming the row that carries it. The phone prints only the hero (`HomeLanding.jsx`: the rest mounts under `!isMobile`), said in the page's note and the first two rows.
STOPPED at my own context line (about 110,000 by my estimate) before Create. Pushed: 601264785 (the landing).
LEFT, in this order: Create (HomeHero's rows k30 to k32 are Create's first screen) and the buying dialog, and what follows a made town; the Gallery and its public frames; the Compendium (front, a section, an entry, the search descriptions); Pricing; then the site-wide default description (N8) and the closed-door section.

## For the chair (product against the builder's table)

- A18 ("Yours generates in eight seconds." to "Yours is forged in about eight seconds."): the table places it on the landing's sample footer; `HomeSampleDossier.jsx` is imported by no file at either commit, so the line prints nowhere. Out of the document.
- HC12 with HC8 (the Founder card of the landing's closing strip): the strip leaves out every tier marked `invitationOnly` (`LandingBelowFold.jsx` TierStrip), and the Founder tier is so marked at both commits, so the changed body prints nowhere on the landing. Out of the document.
- T-10a's mark (`CLOSED_TIER_SENTENCE`, "gallery import." to "custom content."): no row of its own in the table's owner's list; the mark "Under development" moves with the reordered sentence. Carried in T-10a's note.

## For the successor: Create, measured before the stop (UNVERIFIED as rows; each read once in the raw diff)

The extractor's sentences for Create and buying: k3 to k32, k35 to k43, k48, k49, k69 to k105, k114 to k118, k133 to k138, k258, k259 (and k93 to k97 the first screen). Two traps: `LayeredConfigurationPanel` k78 to k81 join a label to its line ("1 · Foundationssize, route, culture: the essentials"): give old/new by hand as two rows or with " / "; HomeHero (k30 to k32, A3) is Create's first screen (WizardEmptyState mounts it), not the landing.

Changed lines the extractor did NOT collect (a JSX ternary or a one-word string; set each as a HAND row from the file's line):
- A8, the form's button: "Generate Draft" / while working "Generating draft…" to "Forge a draft" / "Forging…" (the wait).
- A13, the draft toolbar's button: "Regenerate draft" / "Regenerating draft…" to "Forge again" / "Forging…" (its hover title and read-aloud name are k98 to k101).
- A7, the two mode names (`ModeSelector.jsx`): "Basic Generate", "Advanced Generate" to "Basic", "Advanced".
- X1, the Random button when pressed (`ConfigurationPanel.jsx`, two places): "Random ON" to "Random".
- The line under it when Random is on: "A random compatible subset is selected each Generate." to "... each time you forge." (no row id found in the builder's table yet: check X1/X2/X5 and A27 before marking "no row").
- A27 at :87 (`ConfigurationPanel.jsx`): "A generation may have none; ..." to "A settlement may have none; ..." (a ternary).
- A1, the hero's button (`HomeHero.jsx:489`): `Generate a ${size}` to `Forge a ${size}` (the size in lower case, e.g. "Forge a town").
- A5, the first screen's eyebrow "Forge a settlement" CUT (`WizardEmptyState`, and `generate.introEyebrow` in en.js); A4 the title "Create a settlement" to "Forge a settlement"; the line under it "Choose a generation mode to get started." to "Pick a mode." (k94, k97: the extractor has no id for k94); A6 the tab's title (`routes.js:45`, k258/k259: read `titleForView` for any suffix).
- C1 (en.js hero.v2, k114 to k117): the first screen's hero heading "Most generators roll on a table. / This one simulates." with its italic deck "First settlement or hundredth: the pieces explain each other." to one line "The town is simulated, so each piece explains the others." (the deck's paragraph is cut from `HomeHero.jsx`).
- Not yet checked: `generate.introTitle` in en.js (k118) is read by which component; the size note (en.js `guidance.compendium.tier`, k133 to k138) prints in the "?" beside Size; `ControlsStrip` (k17/k18, S7) mounts only in the institutions grid (the builder's note).
After a purchase: `SingleDossierSuccessPage` k48/k49 (A15/A14); the buying dialog `PurchaseModal` k35 to k39 (PU1, PR2: two sentences to three, one NEW).

## Close (the predecessor)

OWNER-LIST A STOP Create
