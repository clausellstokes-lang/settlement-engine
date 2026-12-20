# SEARCH 1's STATE (lane `lane/search-words-2026-12-19`)

The dossier's own search finds a thing also by the common words a person at the table types for it, and stands what
it finds in order of relevance. Ordered by the owner on 2026-12-19 (AA-2 point 8 (i)); the start file is
`docs/chair/2026-12-19/twenty-fourth/prompts/START-SEARCH-1.txt` on the chair's record; the chair's six rulings of
00:16 UTC on 2026-12-20 are AA-3 point 3 there. SECURITY CLASS by its guarantee. The base is the combined copy at
`e0eddeb6f8271b5b2ffc0749d9232a018b2526d4` (merge 20, with its STATE above it). Nothing is merged into this lane.

## WHERE IT STANDS (push 4, written 01:27 UTC on 2026-12-20)

PUSH 1 (`ccba81ccc9a83cc6728e9bcf991e9fe5a149a515`): (W2) the match, (W3) the order, (W4) either spelling, and the
first ten rows. PUSH 2: (W1) THE TABLE WHOLE, 113 rows and 314 common words, with its counting case; the first paint
measured after, unchanged (`fbd563a0e3a226ba4030c544d63a51fb7285d23b`). PUSH 3: the chair's ruling of about 00:56 UTC
(its own text reads 00:58), which reached this seat after push 2 was pushed and so follows it: a query names a group
only as a whole common word, never by a beginning; a query's mixes of twins are at most sixteen
(`22798c2166830348aaa7167a1f6b9dddef2675fe`). PUSH 4 (this one): the chair's correction of 01:14 UTC: THE PLURAL'S S
GOES ONE WAY ONLY (a query names a group when it is a common word, or one with an "s" added at its end; never a common
word with its last "s" taken off, so "new" and "pres" name nothing), and the table lists the singular a person types
(113 rows, 300 common words). THE ORDER IS BUILT WHOLE. What is left is the chair's reading and what it
rules.

### The files (all of them this lane's own)

- `src/domain/dossier/dossierSearch.js`: `rankDossierObjects` reads the query's twins and the named groups' own words;
  new below the enumeration (nothing added above line 479, which a walker keys by line): `searchOwnWordsFor`,
  `searchQueryTwins`, `wholeWordsTier`, `personRolesOf`, `ownWordScore`. `enumerateDossierObjects` is unchanged.
- `src/domain/dossier/dossierSearchWords.js` (new): THE TABLE, 113 rows of `{ common, own }`, 314 common words. Data only.
- `docs/chair/2026-12-19/twenty-fourth/search/TABLE-COVERAGE.md`: the kinds of house and the services no row reaches.
- `src/domain/dossier/dossierSearchSpellings.js` (new): THE SPELLING PAIRS, 175, `[British, American]`. Data only.
- `tests/domain/dossier/dossierSearchWords.test.js` (new): 19 cases.
- `tests/security/dossierSearchWords.test.js` (new): 7 cases.
- `docs/chair/2026-12-19/twenty-fourth/search/pictures/`: the owner's example, old beside new, 1440 and 390.

### How it reads now

1. TYPED: the folded query, and each mix of its words with their spelling twins (`searchQueryTwins`), each matched by
   the one matcher `matchScore`, the best taken. Its score is today's (5 the whole name, 4 its beginning, 3 a word of
   it, 2 anywhere in it, 1 the text).
2. NAMED GROUPS: every row of which the query (or a twin) is a common word, whole, or one with an "s" added at its
   end ("forgers" names the row of "forger"; "new" names no row of "news"). A query that is only part of a common word names no group ("forge"
   brings up no scribe). A query's twins: its first four words that have a twin, every mix, sixteen at most.
3. A thing the typed word does not find is tried with the named groups' own words: through `matchScore` first (the
   guarantee stands on it), then kept only where the own word stands as whole words (`wholeWordsTier`, a plural's s
   allowed). In a NAME, or a person's role, title or office as the person's text already holds them: 1.5 the whole,
   1.4 its beginning, 1.3 a word. Else in the text: 0.5. Never 5, so nothing found this way opens by itself.
4. A thing the typed word finds keeps the typed word's score: today's finds keep their order among themselves.

### The cases, by name (`sh scripts/gate-tail.sh npx vitest run --maxWorkers=3 <file>`)

| file | cure | base |
|---|---|---|
| `tests/domain/dossier/dossierSearchWords.test.js` | 19 of 19 | 11 red, 5 green (the walks of the table) at push 1 |
| `tests/security/dossierSearchWords.test.js` | 7 of 7 (99 s for both files) | 5 red, 2 green (the held rows' (a) and (b)) |

AT PUSH 2 THE CASES CAUGHT THE TABLE ITSELF, before it was pushed: the walk of common words held by their own words
(six words dropped); held row (a), an own word that held a held service's name (dropped); held row (c), an own word
that found the held rows' text as whole words (dropped); and a fault of the guarantee's case itself, a query's
beginning with a trailing space compared unfolded (the case now folds its queries as the search does).

THE PLANTS, each in `dossierSearch.js` or the table, each reverted, the file's sha256 equal after
(`dossierSearch.js` `a725c22df6c0...`, the table `c75ea60b7edf...`):

| plant | red |
|---|---|
| whole words dropped (the own word matched anywhere) | 3 cases, the domain file |
| the order: an own word lifts a thing the typed word finds | 1 case, the order step for step |
| the guarantee: an own word read from the whole record | 1 case, the guarantee over four towns and three readers |
| the twins dropped | 1 case, W4 |
| a held service's name put in a row's own words | 2 cases, held rows (a) and (c) |
| push 3: a beginning of three letters names a group again | 2 cases, the whole word and "forge" |
| push 3: the twins unbounded | 1 case, the bound |

PUSH 3 RED FIRST: the four cases of the ruling of about 00:56 (the whole word, "forge", the bound, and the security
case's named groups) red on push 2's tree, 22 of 26 green; 26 of 26 on the cure. PUSH 4 RED FIRST: two cases (the
one-way s, and the security case's named groups) red on push 3's tree, 24 of 26; 26 of 26 on the cure. Plant: the s
taken off again (1 red), reverted, sha256 equal (`52ccd79e205c...`).

PUSH 4's TABLE: each plural whose singular a person types and the row's own words do not hold became the singular,
the plural dropped as needless (the table plainer): monk, nun, historian, scholar, builder, farmer, crop, sellsword,
portal, smuggler, miner, actor, wedding, sewer, well, lodging, orphan, shoe, song, shop, stall, home, cottage,
residence, trader, artisan (craftsman added beside craftsmen), election, brigand, thug, cow, pig, goat, log, sword,
spear, soldier, troop, steed, mount, quest, secret, ration, foodstuff, magic item. KEPT AS PLURALS, the singular held
by the row's own words (found directly): bees, windows, stables, passengers, coins, drains, baths, weapons, druids.
Kept, an irregular plural: taxes, craftsmen, fishermen, groceries. THE COUNT re-pinned from the run: rows 113, kinds of
house 251 of 282, services 219 of 854: old and new equal (the own words did not change).

THE SEARCH'S OLDER CASES, run by name on the cure: `dossier.smoke`, `dossierSearchTraditions`, `entityIndex`,
`houseNamesDossierBatch`, `officeOneWord127`, `playersCardCategoryWithheld`, `personRenameGuardWide`,
`safetyReaderBytes`, `goalPrintSites.walker`, `ruinFilterRoster.walker`: 154 of 157. The 3 red are THE BASE'S, each
red the same on the base (run there with the search's three files put back as the base has them):
`safetyReaderBytes` 1 (the known held red, for the one signing) and `ruinFilterRoster.walker` 2 (five files under
`src/domain/townEdit/` read the raw roster unexempted; this red is not in the combined copy's STATE; sent to the chair).

### THE GUARANTEE (for the chair's reading)

ON EVERY PAGE AND FOR EVERY READER, A COMMON WORD FINDS NOTHING THAT ITS GROUP'S OWN WORDS, TYPED IN FULL, WOULD NOT
FIND THERE; A TWIN FINDS ONLY WHAT THE TWIN, TYPED, FINDS THERE. No new field is read; nothing is listed that is not
listed today; nothing under `supabase/`, `publicSafe.js` or anything served changes. The case: every common word and
with an "s" added, its beginnings of two, three and four letters (which name no group), the maker, a shared page (the party link's served document) and the
player view, four born towns. THE HELD ROWS (the three slavery rows by catalogue id and two more rows of the criminal
class) take no common word: (a) no own word holds or finds a held name; (b) no common word is, as whole words, a word
of any; (c) on a town that holds them, for every common word and every reader, what a row adds holds none of them.

### The measure (sent 00:09 UTC)

- One matcher; a query of several words matched whole. The catalogue: 180 families of house, 282 house names, 854
  distinct services in 299 menus, 191 titles, 214 goods, 39 resources.
- SPELLING, today: the search finds only the spelling typed; "armour" 2 and "armor" 0 on a latin city; "defence" and
  "defense" two disjoint sets. Cured by W4 for the 175 pairs.
- FIRST PAINT (the entry's static closure of the production build, by `closure.mjs` in the builder's scratch): BEFORE
  1,325,724 bytes in 8 files; AFTER (push 2's tree) 1,325,724 bytes in 8 files: UNCHANGED. The search's own lazy chunk
  `dossierSearch-*.js`: 9,153 bytes before, 27,025 after (the table and the pairs ride in it, as ordered).
- THE COUNT (W1): 251 of 282 kinds of house and 219 of 854 services hold at least one common word; the rest are listed
  in `TABLE-COVERAGE.md` (27 kinds of house, 622 services, the held rows left out by design).

### FOR STRIKING (the owner's; each the smallest thing)

- A person is found by role, title or office at the name's step (the chair's ruling (b)).
- A thing found by both the typed word and an own word keeps the typed word's place (the invariant).
- The groups under their tabs stay and run by their best thing, so a tab whose best is found by a common word can stand
  above a tab whose best holds the typed word only in its text.
- The common word "forgery" left out of the owner's example's row: a service that only the held houses give carries it.
  "forger" stays: its letters find that service today by the typed word alone, and the row adds nothing there.
- The case of the held rows plants the held houses, in the generator's own shape, into a born metropolis: no sweep of
  36 born cities and metropolises held one.
- The spelling pairs leave out twins that are other words in common use (story and storey, tire and tyre, check and
  cheque, draft and draught) and twins short enough to sit inside other words (ax, ton).
- The -ise and -ize forms stand as pairs too, since the data holds both.
- W1's choices: a row only where a plain word exists that the things' own names do not hold, so 622 services hold none
  (most are named already by the words a person types: "Grain storage", "Horseshoeing"); no row for the fantastic
  houses (the dragon, the golems, the planar houses); no row for the brothel's own word, which is already plain; the
  courtesan's row is the one common word there. "Paper" left out of the parchment row and "Information brokerage" out
  of the gossip row (the held rows' rule).

### FOR THE OWNER'S SIGNING

Nothing. The first paint does not move. The search's lazy chunk grows by 17,872 bytes; no ceiling holds it.

### SIGNED BY THE SEAT (N-96)

Nothing.

### The pictures (under `pictures/`; device scale 1)

`search-forger-old-1440.png`, `search-forger-old-390.png`: the combined copy at seating (the search file as the base
has it), "forger" on the saved village Langturm (seed `search-forger-12` on the e2e support's own road,
`makeSettlement`'s, saved by `saveRecord`), which holds the Village scribe and its face: "Nothing in this dossier
matches". `search-forger-new-1440.png`, `search-forger-new-390.png`: this lane: the Village scribe first, its two
services, the scribe and the ties. WHAT IN THEM IS NOT YET ON THE COMBINED COPY: the results alone. Everything else is
the combined copy at merge 20, as stale as that merge is (the dark bar of AA-2 point 8 (c) is not in it).

## THE NEXT UNIT, NOT BUILT: (SF) THE TABS FADE WHILE RESULTS SHOW (written 01:58 UTC on 2026-12-20)

Ruled by the chair at 01:55 UTC on 2026-12-20 on the owner's word of about 01:53 ("...it remains for the entire
dossier and while search is in order for the entire dossier, the tabs and subtab need to fade away"), FOR STRIKING:
the search stays the whole dossier's; while results show, the two rows of tabs fade away. NOT BUILT BY THIS SEAT: its
context passed two thirds of its line, and the unit is handed on whole. The chair's message is the brief; in short:

1. WHEN: exactly while `isSearchActive(query)` (the results take the tab body's place); a query too short leaves the
   rows as they are.
2. WHAT GOES: both rows `DossierTabStrip` draws, at every width and for the three readers; they fade and their room
   closes, so the results stand under the search field. The dark bar, the search field, the bookmark and its "Jump to"
   row stay.
3. BACK at once when the search ends by any road (the clear control, Escape, a group's heading, Enter, a card's link),
   with the tab then open chosen; the tab state is never touched by the fade.
4. WHILE AWAY: no focus, not read out, not pressable (`inert`); STATE says what a screen reader hears of the panel.
5. MOTION: about 0.2 s; at once under reduced motion.
6. WHERE, AS CORRECTED BY THE CHAIR AT 02:00 UTC (it governs over the 01:55 text): DO NOT EDIT
   `src/components/OutputContainer.jsx` AT ALL, nor any other JavaScript file of the product (the town merge rewrites
   the strip's mount lines), nor `DossierTabStrip.jsx` or its stylesheet. THE FADE IS A RULE OF THE SHEET ALONE, in the
   search's own part of `src/styles/organicChrome.css` (its head, `.lk-chrome-search`), keyed to the results' presence:
   the strip's own root (`.lk-chrome-index`, the Surface `DossierTabStrip` draws) where a later sibling holds the
   results' region (`.lk-chrome-results`), by `:has()` (the kit's sheets already use it). Unseen, out of the focus
   order and out of reading by `visibility`; its room closed; the fade and reduced motion as points 4 and 5. Read the
   built page first for the real shape (one root or two) and write the rule to it. The unit case reads the sheet's rule
   (as the kit's sheet cases do) and renders the page to prove the results' region stands where the rule looks; the
   browser case proves the rest at 390 and 1440 (unseen, no room, not focusable by Tab, back on clear). IF A RULE ALONE
   CANNOT GIVE ONE OF THE POINTS: STOP, say which, and build nothing in JavaScript; the chair names the lines after the
   town merge. With no JavaScript changed, the first paint cannot move by the lazy import (the old trap is void).
7. No new word; no switch between "this tab" and "the whole dossier".
8. CASES, red first, a plant each, sha256 equal after: a unit case (rows present with no query and a short one; away,
   inert and unseen with results, three readers; back with the same tab on clear and on Escape; back with the pressed
   tab chosen on a group's heading); a browser case at 390 and 1440 (the results' top under the search field, no row
   between; the rows' box takes no room; clearing brings them back). `tests/ui/dossier.smoke.test.jsx` renders
   `OutputContainer` with a query (lines about 282 and 315): a case there that asserts the rows drawn while searching
   is re-aimed with a note naming the owner's word, not weakened. The two search case files stay green and untouched.
9. PICTURES, old beside new, "forger" typed, 390 and 1440, on the lane's tree, under `pictures/`: the pictures'
   script of this seat is lost with its scratch; rebuild it from this STATE's "The pictures" (the saved village
   Langturm, seed `search-forger-12` on `makeSettlement`'s road, `saveRecord`, mock auth `AUTH.free`, `stillInit`;
   `npx vite build --mode e2e --outDir <dir>` then `npx vite preview --mode e2e --outDir <dir> --port <p>`;
   chromium launched with `executablePath: '/opt/pw-browsers/chromium'`; the field is the searchbox named "Search this
   dossier").
10. One commit, one push; its full sha to the chair in one line with the choices FOR STRIKING; then "SEARCH 1: DONE".

## RESUME PLAN (for a builder on another account, cold)

0. Read COMMON (the twentieth's file and its four companions on the chair's record), the start file, AA-2 point 8 (i)
   and AA-3 of the chair's file whole, every later entry naming SEARCH, and this STATE. The two held criminal-class
   house names stand in the held rows' case (`tests/security/dossierSearchWords.test.js`, `HELD_HOUSE_NAMES`); do not
   repeat them elsewhere.
1. `git fetch origin lane/search-words-2026-12-19` and stand at its tip; `npm ci`. Run the two case files by name:
   19 of 19 and 7 of 7 (about 100 s together).
2. THE ORDER IS BUILT: pushes 1 to 4. THE NEXT UNIT IS (SF), above: build it first. What remains is what the chair rules on reading the match and the table:
   a word struck or added is a change to `dossierSearchWords.js`, then the two case files (the counting case's pin
   moves by the rows changed: a mechanical move, listed under SIGNED BY THE SEAT), then `TABLE-COVERAGE.md` again
   (the builder's script read `count.mjs`: the catalogue's names against the rows' own words by `wholeWordsTier`).
3. A merge into this lane only at a sha the chair names: one plain merge, pushed alone; a file that meets is a STOP.
4. Push by `git push origin HEAD:refs/heads/lane/search-words-2026-12-19` (hook: the three lane gates), the sha sent to
   the chair at once.
