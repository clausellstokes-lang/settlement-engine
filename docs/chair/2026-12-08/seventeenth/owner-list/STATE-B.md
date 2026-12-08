# OWNER-LIST B: STATE

B2 (the successor seat) started at 4898a8dac33e610f374a713b13fe6208ef41f7c3, the branch's tip.

The two commits: base 1aeee92d6a (lane B's merge base with the join), tip 7e8993ff8f (lane B, BUILT). This branch: lane/owner-list-b-2026-12-08, cut from that tip.

## The script's whole command (from the repository root, after `npm ci`)

    O=docs/chair/2026-12-08/seventeenth/owner-list
    node $O/tools/ownerlist-b.mjs extract 1aeee92d6a 7e8993ff8f $O/diff-b.tsv
    node $O/tools/ownerlist-b.mjs render $O/diff-b.tsv $O/places-b.tsv /tmp/P.md /tmp/C.md
    # PART-B.md = /tmp/P.md up to the first page not yet done, then places-b.tail.md; PART-B-CUTS.md = the done pages' cuts
    # B2's form of the same cut: awk '/^## The Founders’ Hall/{skip=1} /^## Ruled and not yet built \(About\)/{skip=0} !skip' /tmp/P.md > PART-B.md
    # (move the first pattern to the next page not done). PART-B-CUTS.md is kept by hand: no Guide cut passes sixty words.

extract reads each changed src/ file with `git show <sha>:<file>`, joins each block's text as JSX prints it, diffs the
two commits sentence by sentence and labels each changed sentence with the builder's row id (parts/*.md, STATE-B.md of
words-build). diff-b.tsv is committed: places-b.tsv names its rows by key (k###), so DO NOT re-extract without
re-checking every k### in places-b.tsv. places-b.tsv is the hand table: page, place in a visitor's words, id, group,
mark, wave, note, order; SUBST rows resolve variables to what they print (Cnocby, 158: read by importing the data).
B2 added two things to the render: an `old` and a `new` column (they replace the joined sentences of a group: a label
beside its line, a sentence split by a link, a price variable printed as the config gives it), and HAND rows (match
`HAND`: a string the extractor cannot collect, read at the product's line, e.g. the FAQ's closing line in a JSX
ternary). The head takes {COUNTS:<page>}.

## Pages

DONE: About (56 rows: 31 changed, 20 cut, 5 new), pushed.
DONE: the Guide (80 rows: 66 changed, 13 cut, 1 new), pushed by B2.
  - The flag `handbookVoice` is ON at both commits (flagRegistry.js:117), so the Guide prints HandbookVoiced's header
    and essay; HowToUse's flag-off essay and header (k1 to k35, k130 to k134) print to no visitor: SKIP.
  - Unchanged as printed, SKIP: Q8 (k48/k49, $2.99 both) and SY1 (k379/k380/k391, the tooltip's $5.99 both); k376 to
    k378 are not printed (a test anchor, a price's definition).
  - aboutMapping k551 to k558 (About's headings): the Guide's boxes list only the Guide's five units
    (unitsForView(ABOUT_GUIDE_VIEW)), so they print nowhere at either commit: out, as ruled.
DONE: the Roadmap (4 rows: 2 changed, 2 cut), pushed by B2; its tab title ("Roadmap") is the same at both commits,
  said in the page's note.
LEFT, in this order: the Founders'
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

- Guide LW1: the table's new line says "Forge a town, then run its region for years."; the product prints "Forge a
  settlement, then run its region for years."
- Guide, linking step 3's second sentence ("before generation" to "before the settlement is forged"): changed in the
  product, no row in the builder's table (its P2s3 row is NOT BUILT for the step's control name).

## OWNER-LIST B3

B3 (the second successor) started at 910840e84cb3163ac98aeb96669bb15649380a97, the branch's tip. Same two commits, same
script. The cut of /tmp/P.md now runs to the first page not done: `awk '/^## <next page>/{skip=1}
/^## Ruled and not yet built \(About\)/{skip=0} !skip' /tmp/P.md > PART-B.md`. Each page done adds: its rows in
places-b.tsv (a PAGE line, k-rows naming the group, one row per group with place and order), its counts line in
places-b.head.md (and the head's first two lines), its not-built lines in places-b.tail.md.

DONE: the Founders’ Hall (8 rows: 7 changed, 1 cut), pushed by B3. SUBST {HALL_CHAIR_COUNT} = 30 (FOUNDER_SEAT_CAP,
src/lib/founderSeats.js:31, both commits). k178 is labelled FQ9 by the extractor; it is HC1's second sentence and is
grouped there. HC6 and HC7 carry whole old/new paragraphs. HC13 (seo k572/k573) is placed on the Hall. HC0 is in the
tail as MOVED to another lane.
DONE: the sign-in family (11 rows: 9 changed, 1 new, 1 cut), pushed by B3. The render now prints an OLD that starts
with "(" unquoted: what printed there was the sign-in service's own message, not a sentence of the site (S34's cases,
HAND rows). S34 is split by the error line's cases (AuthPanel.jsx signInErrorLine at the tip); T-29 is NEW with the
service's "Email not confirmed" in its note. S15's new "or" is set by hand (one word, an extractor gap). Register and
recovery change no words of lane B; S23/S24/S27 (MOVED) and S9/S21/S28/S29/S30 (standing) are in the tail.
DONE: Terms and Privacy, the labels only (Terms 1 changed: the links of L1, "Portability Covenant" to "Account page"
and "Privacy page"; Privacy 1 changed: S2, the search description), pushed by B3. Their ruled sentences (k449 to k466,
k470, k471: T2, T4, L1, L5, P12, L7h) are SKIP here, carried by the legal list; P6 is not in diff-b (a string in an
array; the extractor's gap) and is the legal list's too. The "Last updated 2026-08-02" notice is unchanged (the
owner's signing), listed in the tail.
DONE: /covenant (8 rows, all cut) and /bounty (8 rows, all cut), pushed by B3. One group per ruled id (PC0 to PC7,
BY0 to BY5, SD1, the tab's title); the old text whole with " / " between printed lines; the list items (an array
attribute, the extractor's gap) by hand; each of the 33 pieces checked verbatim against the base files by script.
k567 (the retired route's new title, "Privacy Policy") is SKIP: said in /covenant's note. The page notes say where
each address now leads (routes.js redirectForView at the tip: /covenant to the Privacy page, /bounty to About).
PART-B.md is now the whole render (no cut); PART-B-CUTS.md is the render's cuts file (About's four, PC2 to PC4, BY1).
No row is UNPLACED.

## Close

OWNER-LIST B WRITTEN (the sha of the commit that carries this line; see git log of this file)
