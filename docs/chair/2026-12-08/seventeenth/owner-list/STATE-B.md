# OWNER-LIST B: STATE

The two commits: base 1aeee92d6a (lane B's merge base with the join), tip 7e8993ff8f (lane B, BUILT). This branch: lane/owner-list-b-2026-12-08, cut from that tip.

## The script's whole command (from the repository root, after `npm ci`)

    O=docs/chair/2026-12-08/seventeenth/owner-list
    node $O/tools/ownerlist-b.mjs extract 1aeee92d6a 7e8993ff8f $O/diff-b.tsv
    node $O/tools/ownerlist-b.mjs render $O/diff-b.tsv $O/places-b.tsv /tmp/P.md /tmp/C.md
    # PART-B.md = /tmp/P.md up to the first page not yet done, then places-b.tail.md; PART-B-CUTS.md = the done pages' cuts

extract reads each changed src/ file with `git show <sha>:<file>`, joins each block's text as JSX prints it, diffs the
two commits sentence by sentence and labels each changed sentence with the builder's row id (parts/*.md, STATE-B.md of
words-build). diff-b.tsv is committed: places-b.tsv names its rows by key (k###), so DO NOT re-extract without
re-checking every k### in places-b.tsv. places-b.tsv is the hand table: page, place in a visitor's words, id, group,
mark, wave, note, order; SUBST rows resolve variables to what they print (Cnocby, 158: read by importing the data).

## Pages

DONE: About (56 rows: 31 changed, 20 cut, 5 new), pushed.
LEFT, in this order: the Guide (HowToUse, HandbookVoiced, LivingWorldTab, AccountFAQ; the en.js VL/LW/SY/FQ rows and
the aboutMapping rows k559 to k564 print here; its tab title G1 and search description G2); the Roadmap; the Founders'
Hall (HC rows; seo k572/k573); the sign-in family (auth/*, en.js S*/AQ*, T-29's new line); Terms and Privacy, only
lane B's headings and labels marked "legal" (k567 "Privacy Policy" title and the like), not the ruled sentences;
/covenant and /bounty (retired: say where each address now goes; every row CUT; seo k576 to k579, routes k568/k569).

KNOWN GAPS OF THE EXTRACTOR: a one-word string outside JSX is not collected (the new tab titles "About", "Guide":
place them by hand from the product's line, as T5 is); attributes named in NOT_PRINTED_ATTR are not read; mail
subjects are read from supportMailto('...') only.

## For the chair (product against the builder's table)

- About AI-0: the table's new line says "fixes what it can do"; the product prints "limits what it can do".
- About's headings in src/lib/aboutMapping.js (k551 to k558) print on no page for About (only the Guide's list of
  sections reads that file): left out of the document as unseen.

## Close

OWNER-LIST B STOP the Guide
