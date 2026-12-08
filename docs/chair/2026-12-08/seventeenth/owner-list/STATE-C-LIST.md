# OWNER-LIST C: STATE

Seated 2026-12-08. `git rev-parse HEAD` at seating: fcc5aa28ade69b79e7b9a559495bd4155eaab35a, the tip of lane/words-build-c-2026-12-08 (no fast-forward needed). This branch, lane/owner-list-c-2026-12-08, is cut from it. Not `STATE-C.md`: that is the builder's, under `words-build/`.

The two commits: base e5ce0621e7 (the commit lane C was cut from), tip fcc5aa28ad (lane C, BUILT).

## The filter: lane C's own rows

The lane's own commits only: `git log --first-parent --no-merges e5ce0621e7..fcc5aa28ad` (29 commits from bfbca7509). Its one merge (8d70fef35) is read as `merge^1..merge`, and every sentence it changed is removed. Removed: 32 product files under `src/` that the merge alone touched (none read); 81 printed sentences in the lane's own files (the extractor's count); 1 more by hand (k377, a retired page's tab title "Privacy Policy" that stood once at the base and twice at the tip: a set of sentences cannot see a count); 34 keys of `src/copy/en.js` (keydiff-c's count).

## The script's whole command (from the repository root, after `npm ci`)

    O=docs/chair/2026-12-08/seventeenth/owner-list; SP=<a scratch folder outside the repository>
    node $O/tools/ownerlist-c.mjs extract e5ce0621e7 fcc5aa28ad $O/diff-c.tsv
    node $O/tools/keydiff-c.mjs e5ce0621e7 fcc5aa28ad src/copy/en.js src/copy/footer.js > $O/keys-c.tsv
    node $O/tools/ownerlist-c.mjs render $O/diff-c.tsv $O/places-c.tsv $SP/P.md $SP/C.md
    awk '/^## <first page not done>/{skip=1} /^## Ruled and not yet built/{skip=0} !skip' $SP/P.md > $O/PART-C.md
    cp $SP/C.md $O/PART-C-CUTS.md

diff-c.tsv is committed: places-c.tsv names rows by key (k###), so DO NOT re-extract without re-checking every k### there.

## What changed from part A's tools (copied from lane/owner-list-a-2026-12-08; each change marked `C:`)

1. ownerlist-c.mjs reads the builder's old and new from `words-build/STATE-C.md`'s tables only (ROWS-C.tsv holds no wording); a table's ruling is the nearest heading above it that names a RULED-n.
2. extract writes a twelfth column, `where`: the builder's own place for the row, a start for the hand-kept place.
3. PAGES: lane C's (the frame of every page; the Account page; the Library; the DM Screen). The two store files that word the saving banner (`campaignEntryReporting`, `campaignLoadSession`) go to the frame, not the Library.
4. render reads `keys-c.tsv` beside `places-c.tsv`; the cuts file is headed for part C.
5. keydiff-c.mjs keeps a key only if one of the lane's own commits changed it (each own commit's parent against it); a key only the merge changed is left out and counted.

Known gaps kept from A and B: a one-word string or a JSX ternary in a component is not collected (a HAND row); a sentence set by a variable is placed by hand; a merge that changes a sentence's COUNT and not its set is not seen (k377).

## Pages

DONE: the frame of every page (20 rows: 18 changed, 1 new, 1 cut). T5 (About's tab title) was built and returned to the base by the lane (12ae478e0): no change, no row.
LEFT, in this order: the Account page with its privacy settings; the Library; the DM Screen; RULED-10 (N5, N6, A19, A20, A21) where a page above has not carried it; the closing sections.

## For the chair (product against the builder's table)

- CS3 (the saving banner's counts): the builder writes "(2 syncing · 1 failed)" to "(2 saving, 1 not saved)"; the product agrees (the brackets and the leading space are the banner's, around the joined counts).
- No other difference on the frame.

## Close

(open)
