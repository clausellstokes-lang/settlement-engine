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

6. tools/check-c.mjs (new): a page's rows set against the builder's table, for the successor's measure (below).

Known gaps kept from A and B: a one-word string or a JSX ternary in a component is not collected (a HAND row); a sentence set by a variable is placed by hand; a merge that changes a sentence's COUNT and not its set is not seen (k377).

## Pages

DONE: the frame of every page (20 rows: 18 changed, 1 new, 1 cut), pushed db9652f64. T5 (About's tab title) was built and returned to the base by the lane (12ae478e0): no change, no row.
STOPPED at my own context line (past 90,000 by my estimate) before the Account page: its measure is below, unwritten as rows.
LEFT, in this order: the Account page with its privacy settings; the Library; the DM Screen; RULED-10 (N5, N6, A19, A20, A21) where a page above has not carried it; the closing sections (the tail's three sections hold the frame's lines; add each page's).

## For the chair (product against the builder's table)

- The frame: no row where the product and the builder's table differ.

## For the successor: the Account page, measured before the stop (UNVERIFIED as rows)

Run `node $O/tools/check-c.mjs $O/diff-c.tsv 'Account|account/|PrivacySettings|emailPreferences|FounderChair|accountImport' $O/keys-c.tsv`: 65 row ids; 33 SAME as the builder's table, 19 PART (the product's changed sentences inside the table's longer line: quote the whole line with the group's old/new columns), 13 DIFF, 36 unlabeled sentences (k3 to k5 are the account menu's, already SKIP; the rest: k6 k7 k17 k18 k74 k75 k88 k89 k92 k93 k110 k111 k114 k115 k133 k134 k142 k169 k170 k173 k181 k184 k185 k195 k196 k214 k215 k228 k229 k230 k231 k372 k374: give each a row id from STATE-C.md or mark it "no row" for the chair).
- SKIP every extracted sentence of `src/copy/en.js` and give its 20 keys (keys-c.tsv) as HAND rows `key:en.js:<key>`, as part A did. Leads by new words: auth.security.prose SQ2; auth.security.account.prose SQ7; account.cardCurrentTier, cardCredits, cardSaves, fullAccess SB2 (Title Case to sentence case); purchaseCreditsLabel SB9; referralLabel RF1; referralBody RF2; redeemLabel RD1; redeemHint RD2; redeemValid RD4; redeemInvalid RD6; errors.importTooLarge DA1; errors.civilityName PS5; auth.security.account.statusLoadFailed (NEW, matched RT3 wrongly: RQ2, the recovery questions' load failure). errors.reactivateNeedsSlot S4, reactivateSlotsFull S5, reactivateFail S6 and errors.persistFail (matched N1 wrongly) print in the Library: place them there.
- A sentence twice in the extract (AK1, E2, DA3, EP3, MS2, MS3, and CS2 on the frame) is one line in two places of a file, or two files: set the group's old/new to the one sentence and say where it prints in the place.
- DIFF to read at the product's line: AR2 (the table's "Off by default." is unchanged, so not in the extract; quote the whole line); DA3 (the old "Import failed. Please try again." is not extracted: find where it was set); N5 (the old "Turn this town's data into table-ready prose." is not extracted: find it); ID3 and ID7 (the image's line, the public switch and its sentence cut, one line NEW; split them as the table does); SE11 (the two-factor block CUT whole: heading, the label "Coming soon", the line, the disabled "Set up"); SU2 (PART: the table's first sentence is unchanged).
- D15: check-c.mjs reads the RULED-6 table's D15, which C2-1 (STATE-C.md line 16) replaced by message; the product's new agrees with C2-1's sentences 2 to 4; find where "This asks for your account to be closed." prints (unlabeled, or under D16) before you mark a difference.

## Close

OWNER-LIST C STOP the Account page

## OWNER-LIST C2

`git rev-parse HEAD` at seating: 571909e456f0c4fe278ca3f55160513de6b84e82 (the predecessor's tip, as the prompt names it). Seated 2026-12-08. The two commits, the filter and the script's whole command stand as above; the awk's first page not done is now `## The Library`. Before `render`, `npm ci` (the tool imports @babel/parser even to render).

How the Account page was written: its rows are generated by a script of mine (kept out of the tree) and appended to places-c.tsv after the frame's rows: 143 lines, every one with page "The Account page". Three kinds: a row whose match is a row id or a label carries the place, order, note and (where the extract is unclean or a sentence is part of a longer line) the OLD and NEW read at the product's line; a `k###` row with a `group` puts an extracted sentence under a label; a row with match = an extracted id and `id` = a label maps that id to the label (SB4 and N5 to "SB4 and N5"; D17 to "D17 and X7"). The en.js keys are HAND rows `key:en.js:<key>`. Strings in a JSX ternary, read by hand at both commits (the merge touched no file of this page but AccountFAQ, which is lane B's): PH2, MS8, AK4, AK11, AK13 (paused), RQ2's old, X2, and the withheld Product Preferences block (PP1-PP6, its mount cut from AccountPage, its file unchanged).

DONE: the Account page, 96 rows: 86 changed, 2 new, 8 cut; words of the rows 1103 before, 1035 after.
LEFT, in this order: the Library; the DM Screen; RULED-10 (N6, A19, A20, A21; N5 is carried on the Account page with SB4); the closing sections.

For the chair, the Account page (product against the builder's table):
- D15: the RULED-6 table's row (new "This asks for your account and its saved work to be deleted...") is stale; C2-1 replaced it by message and the product follows C2-1; the row is written from the product.
- D17: the RULED-6 table's new ("...Your account is scheduled for removal, and you are being signed out...") is stale; X7 replaced it and the product follows X7; one row, "D17 and X7".
- SB4: the table's new keeps "Turn this town's data"; N5 (RULED-10) changed it to "a settlement's data" and the product follows N5; one row, "SB4 and N5".
- P13: the table's old leaves out the line's last sentence, "Off by default.", which the product prints at both commits; the row quotes the whole line.
- No row without a table row on this page. Two script matches set by hand: statusLoadFailed is RQ2 (not RT3); persistFail prints in the Library. The extractor labeled the founder bio's refusal PS5: it is FB4 (PS5 is the display name's refusal, a key).

C2, the Library: DONE, 31 rows: 29 changed, 2 cut; words of the rows 312 before, 259 after. Its rows are appended to places-c.tsv after the Account page's (generated the same way). Every extracted sentence of src/copy/en.js (k320 to k362) is now a SKIP row: the lane's keys are HAND rows, and two of those sentences (k326, the $2.99 line; k362, "Yes.") came by the merge. JSX ternaries read by hand: T5, T11, C7, C17 (both). The extractor's k278/k279 (labeled N1) are N8's "stays in your Library"; the Session Ledger's rows (k310 to k319) are set to the DM Screen and the Surveyor's (k306 to k309) to a new last page, "The Surveyor's workshop" (C2: added to the tool's PAGES). The awk's first page not done is now `## The DM Screen`.

For the chair, the Library: the id N6 names two rows in two rulings (RULED-7: the list's heading "Settlements (n)" cut with no campaign; RULED-10: "Group towns into one world." under New campaign); the document shows them as "N6 (RULED-7)" and "N6 (RULED-10)". (Likewise D11 and D12 are Account rows in RULED-4 and DM Screen rows in RULED-7's door list.) No row where the product and the table differ; no row without a table row.

C2, the DM Screen: DONE, 11 rows: 5 changed, 6 cut; words of the rows 101 before, 42 after. The Session Ledger prints on it (the extractor's k310 to k319 placed there by k rows). L11 (the clerk withheld) is a HAND row: the builder wrote "no new wording", but the fold-out a visitor saw is gone, so it is a CUT row.
C2, RULED-10: N5 is on the Account page (with SB4), N6 on the Library; A19, A20 and A21, with the workshop's tag EA3, are on the last page, "The Surveyor's workshop": 4 rows, 4 changed; words 15 before, 15 after.
The whole part: 162 rows (frame 20, Account 96, Library 31, DM Screen 11, Surveyor 4); words of the rows 1701 before, 1498 after. Every page is written; the awk is no longer needed (render, then copy the whole of P.md).

For the chair, the DM Screen: L1, L2, L9 and L10 and DS4's ledger half have no row in the builder's tables (its prose names them, built by message at b7c48cf1a7): rows written from the product. L11: no table row and "no new wording" in the builder's words; the cut fold-out is written as a row.

## Close

OWNER-LIST C2 WRITTEN (the sha of this commit: see the branch's tip)
