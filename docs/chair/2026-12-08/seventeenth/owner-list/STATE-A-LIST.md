# OWNER-LIST A: STATE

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
LEFT, in this order: Create (HomeHero's rows k30 to k32 are Create's first screen) and the buying dialog, and what follows a made town; the Gallery and its public frames; the Compendium (front, a section, an entry, the search descriptions); Pricing; then the site-wide default description (N8) and the closed-door section.

## For the chair (product against the builder's table)

- A18 ("Yours generates in eight seconds." to "Yours is forged in about eight seconds."): the table places it on the landing's sample footer; `HomeSampleDossier.jsx` is imported by no file at either commit, so the line prints nowhere. Out of the document.
- HC12 with HC8 (the Founder card of the landing's closing strip): the strip leaves out every tier marked `invitationOnly` (`LandingBelowFold.jsx` TierStrip), and the Founder tier is so marked at both commits, so the changed body prints nowhere on the landing. Out of the document.
- T-10a's mark (`CLOSED_TIER_SENTENCE`, "gallery import." to "custom content."): no row of its own in the table's owner's list; the mark "Under development" moves with the reordered sentence. Carried in T-10a's note.
