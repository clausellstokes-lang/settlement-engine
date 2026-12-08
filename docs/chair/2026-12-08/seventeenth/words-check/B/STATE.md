# WORDS CHECK B: STATE

Tip read: `7e8993ff8ff23e2961f7016700ed789afa3624e2` (`git rev-parse HEAD` at seating; lane `lane/words-build-b-2026-12-08`,
closed BUILT). Base: `1aeee92d6a89164e7519ff5687c34e28f90cf152` = `git merge-base HEAD origin/lane/fourth-join-2026-12-06`
= the join's tip itself. Branch: `lane/words-check-b-2026-12-08`. No pull request. Times from `date -u`.

THE BASE, CONFIRMED (executed): the merge base of the tip and the join is the join's tip 1aeee92d6a, which the lane merged
(merge commit 6af30a086, "no conflict" per its STATE). Every commit the merge brought in is an ancestor of the base, so
`git diff 1aeee92d6a..HEAD` is the lane's own change. Shown on one merged file: the join changed
`tests/components/customContentDrawComposer.test.jsx` by 11 lines between the builder's seating base e5ce0621e7 and
1aeee92d6a; `git diff e5ce0621e7 HEAD` holds those 11 lines, `git diff 1aeee92d6a HEAD` holds 0. (The join changed no
file under `src`, `public` or `index.html` in that span.)

Set up: `npm ci` (exit 0), `git fetch --unshallow origin` (exit 0), the ledger branch fetched, the chair's record at
`../chair` (7a12fa092). Frame tables: `git show 4b75e67c13:docs/chair/2026-12-05/sixteenth/site-look-research/words/PAGE-frame.md`
and `PAGE-early-access.md` into a scratch folder `<frame-dir>`.

## The script (parts 1 and 2): `tools/check12.mjs`

    node docs/chair/2026-12-08/seventeenth/words-check/B/tools/check12.mjs 1aeee92d6a <tip> \
      ../chair/docs/chair/2026-12-05/sixteenth/site-look-research/words <frame-dir> \
      ../chair/docs/chair/2026-12-08/seventeenth/CHAIR-HANDOFF-SEVENTEENTH.md <out-dir>

Its head says how it tells words from code (AST by @babel/parser: JSXText, literals, template parts; place first,
content second; the rest UNSURE) and how it leaves the join out. A string equal at base and tip on a line that changed
for another reason is dropped as unchanged (132 such). RUN TWICE (run1, run2): the three tables are byte-equal (`cmp`).
Its tables, beside this file: `P1-strings.tsv`, `P1-lines-without-strings.tsv`, `P2-rows-built.tsv`.

## Counts

27 product files changed (304 lines in, 569 out). Changed strings: 485 (464 words, 21 unsure). Mapped by the script: 458.
Read by hand: the 27 it could not map (below). Rows the script reached as built: 118. Long dashes in added strings: 0.
Changed lines carrying no string: 183 (`P1-lines-without-strings.tsv`), NOT YET READ.

## PART 1: every changed string is a row. Word: ONE FIND so far (the 183 string-less lines unread)

The 27 unmapped, read at their lines (CONFIRMED by reading):

| String (file:side line) | Row |
|---|---|
| BountyPage.jsx -27, -39, -40, -41, -48, -51; CovenantPage.jsx -37, -38; seo.js -108, -109 | the retirement, RULED-4 1.2 (pages deleted; PC0-PC7, BY0-BY5 rule their words) |
| RoadmapPage.jsx +74, seo.js -110, +108 | RM1 (PLEDGES.md:284), cut |
| RoadmapPage.jsx +85 | RM2 |
| RoadmapPage.jsx -102 ("... to build one.") | A22 (RULED-10.md:45); the tip prints "... to forge one." at :102 |
| seo.js +94 | HC13 |
| TermsPage.jsx +57, +187 | RULED-5 T4, L5 |
| en.js +742, +747 | VL8 (PAGE-guide-2.md:33), VL11 (RULED-3.md:92) |
| LivingWorldTab.jsx -146/-147, +141/+142 (tags "warlike · evil" to "warlike and evil", "neutral · neutral" to "neutral and neutral") | PT4/PT5 (PAGE-guide-2.md:23-24); the script mapped the first tag of the three |
| HowToUse.jsx +301 "Link a Neighbouring Settlement" | P2s1 (PAGE-guide.md:57: "the builder finds the control's printed name"); `SettlementDetail.jsx:698` prints it, base and tip |
| aboutSchematics.jsx -117 "623" | code (an SVG `x`) |
| AboutManifesto.jsx +304 'A fact with no cause' | NONE: FIND F1 |

Also read: HowToUse.jsx -231 maps to NOT-AI row 9 (the script named row 1); PrivacyPage.jsx +52 is P12 (the script named
I2); routes.js +130 "Privacy Policy" and +131 "About" are the retired views' titles (RULED-4 1.2, RULED-9 T10).

**F1 (part 1).** `src/components/howto/AboutManifesto.jsx:304`: the mail subject `supportMailto('A fact with no cause')`
is new words with no row. RULED-4.md:99 (X-1b) rules the paragraph's printed words, not the subject; the base's subject
was the retired Bounty's 'Contradiction bounty: a receipt that does not trace' (`BountyPage.jsx:51`).

## PART 2: every row built is built as ruled. Word: OPEN (27 rows to read by hand); four finds so far

`P2-rows-built.tsv`: 78 EXACT, 8 EXACT SPLIT OVER ELEMENTS (a heading and its body; a heading's closing stop is the
table's notation), 4 differ in the kind of apostrophe, 27 NOT FOUND, 2 rows give no new words (mis-maps: I2 is P12,
R10 is X-1b).

**F2 to F5 (part 2), the apostrophe kind.** Ruled straight, printed curly:
- F2 HC2 `src/components/founders/HallCovenant.jsx:42` prints "tier’s"; PLEDGES.md:198, accepted by RULED-4.md:45, has "tier's".
- F3 HC5 `src/components/founders/ChairDrawer.jsx:120` prints "holder’s"; PLEDGES.md:201 has "holder's" (the base printed "holder’s").
- F4 C1 `src/components/howto/AboutManifesto.jsx:198` prints "The landing’s town"; RULED-4.md:93 has "The landing's town" (a new sentence).
- F5 FQ9 (HC8's place) `src/copy/en.js:1820` prints "tier’s" and "Founders’ Hall"; RULED-3.md:40 has "tier's", "Founders' Hall" (base en.js prints "Founders’ Hall" three times, straight never).
The builder's STATE gives its reason for the Hall (the page's own curly apostrophe). The start file counts the kind; the chair rules.

**THE 27 NOT FOUND, for the successor** (read each at its line against its ruling; the ruling holds over the table):
14 (NOT-AI.md:28, the /bounty title: the retirement), X-1b (PAGE-about.md:106, PLEDGES.md:179; a sentence split by links),
C1-m, D18 (a retired view's title), FQ7, LW3 (T-31), PT4, PT5, SY0, SY1, SY4 (split; differs in quotes, dashes, spaces
or case), SY7 (T-31 amended), RF13, RF25, G1 (the tab prints "Guide · SettlementForge" by `titleForView`: confirm),
G5 and F3 (a sentence split by a link), Q2 and Q5 (RULED-10), V4a (RULED-1 B7: the tip keeps "is powered by AI"),
P1s1, L1, L7h (RULED-5), PC5 and SD1 (the retirement), HC8 (= FQ9, F5).
Command for each: `awk -F'\t' '$3=="<id>"' P2-rows-built.tsv`, then `grep -n '<id>' ../chair/.../words/RULED-*.md`
and the handoff for T-31's rows.

## WORDS CHECK B2 (the successor), from here on

Seated on `d9e57a12a8307753cf622a58bdcaad77f77116fe` (`git rev-parse HEAD` at seating); the lane's tip read is still
7e8993ff8f (d9e57a12a8 adds only this folder: `git diff --stat 7e8993ff8f d9e57a12a8` touches nothing outside it). Base
1aeee92d6a, confirmed again: `git merge-base HEAD origin/lane/fourth-join-2026-12-06` = 1aeee92d6a (the join has since
moved to 1de0197595; its later commits are not in this lane). Chair's record at `../chair` = 445ee4203 (T-38). Set up:
`npm ci` exit 0; `--unshallow`, the ledger branch and the join fetched. CONFIRMED = executed or read at the line.

THE SCRIPT AGAIN (executed, twice, on the record at 445ee4203, `<frame-dir>` rebuilt from 4b75e67c13): run1 and run2
byte-equal; `P2-rows-built.tsv` and `P1-lines-without-strings.tsv` equal to the committed ones; `P1-strings.tsv` differs
in ONE line, 277: AboutManifesto.jsx +304 'A fact with no cause' now maps to `HANDOFF T-38:1238` (X-1b-s), as T-38
ruled. That table is replaced by this run's. Counts now: 459 mapped, 26 unmapped (all read: the predecessor's 27 less F1).

## PART 1, CLOSED. Word: NO FIND (F1 is ruled in as row X-1b-s by T-38)

The 183 changed lines that carry no string, read (`tools/p1lines.sh`, table `P1-lines-read.tsv`, run twice, equal):
89 comments, 36 closers, 17 JSX tags, 41 other code lines. NONE PRINTS A WORD. The code lines that change what prints
serve rows already mapped: HC4's condition (`FoundersHallPage.jsx` -104/-121/-161/-175, +106/+123/+124/+164/+178/+182;
`foundersHall.js` -204 to -216, +206 to +218: no answer gives null, no count and no line); the covenant band's card
component and its six uses (`AboutManifesto.jsx` -87 to -96, -238 to -263: RULED-4's band cut); VL2's lens line
(`LivingWorldTab.jsx` -36/-37/-52, `en.js` -731); SY1's gloss as a title (+117, +169) and the ladder's figures from the
config (+40/+41, VL8/VL11); SY2's cut label (+126 `{coherence}` alone); T-29's `signInErrorLine` (`AuthPanel.jsx`
+63/+71); S13's link element (`SignInPage.jsx` -101); the retirement (`sitemap.xml` -130/-135; the two deleted pages).

## PART 2, CLOSED. Word: ONE FIND (F6); F2 to F5 withdrawn by T-38

THE 27 NOT FOUND, with SY4 and X-1b-s and the four apostrophe rows, read each at its line against its ruling:
`P2-rest-read.tsv` (34 rows). 30 BUILT AS RULED (where a ruling amends its table the ruling held: SY0 RULED-3.md:65;
SY7 as T-31 amended it, HANDOFF:762-767; C1-m by RULED-4.md:93; Q2, Q5, P1s1, LW3 by RULED-10.md:103-109; V4a with
V4b, RULED-1.md:34 and RULED-2.md:110). Split sentences joined as printed: X-1b (three links), L1 (two links), G5 and F3
(the Compendium link), Q2, Q5, P1s1, V4a (`<strong>`, `<em>`), PT5, SY4 (title, claim, second line), RF25 (label, cell).
THREE MIS-MAPS, not this lane's: row 14 (NOT-AI.md:28, the /compare/chatgpt address: no wording, the lane changes no
compare route), D18 (the Account page's line; the string reached is the retired /covenant's title), HC8 (Pricing's
founders block, `pricingPage.js:60`, not in the diff; the string reached, `en.js:1820`, is FQ9, built as ruled).

THE MIXED-FILE CHECK (T-38, ruling (a)): `tools/mixed.mjs`, table `P2-mixed-files.tsv` (run twice, equal; printed
strings as check12 reads them; apostrophes, double and single quotation marks, base beside tip, and the kinds of the
ADDED strings). One file is one kind at base and two at tip: the FIND below. Mixed at the base already (listed, no
find; the added kind in brackets): HowToUse.jsx (13 straight, 1 curly), ChairDrawer.jsx (1 curly), PrivacyPage.jsx
(1 straight: L7h's "tier's"), en.js apostrophes (5 curly) and quotation marks (none added), LivingWorldTab.jsx and
seo.js (mixed at base, one kind at tip: straight). One kind at both: HallCovenant (curly, F2 was here), AboutManifesto
(curly, F4), FoundersHallPage, RequestChairLetter, HandbookVoiced (curly); foundersHall.js, routes.js (straight);
quotation marks: AboutManifesto (curly), aboutMapping.js (straight). So F2, F3, F4, F5 are NOT finds.

**F6 (part 2, the mixed file).** `src/components/legal/TermsPage.jsx:102` prints "within your plan's limits" with a
STRAIGHT apostrophe (L1, RULED-5.md:30's straight copied); TermsPage.jsx printed only CURLY ones at the base
("someone else’s", "service’s", "Founders’ Hall", "settlement’s": `:82`, `:83`, `:133`, `:171`), so the file prints two
kinds at the tip. (The builder's STATE kept "the ruled straight one" on the legal lines on purpose; T-38 rules the
table's kind notation. The Terms are pinned character for character: a cure re-pins them.)

## NEXT: PART 3, then PART 4, THE RETIREMENT, PART 5 (prompt point 3, in that order)

## CLOSE

WORDS CHECK B2 at part 2's close (parts 1 and 2 CLOSED; F6 the one find standing). Next: part 3.
