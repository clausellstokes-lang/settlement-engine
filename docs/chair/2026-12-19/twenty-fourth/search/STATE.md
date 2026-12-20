# SEARCH 1's STATE (lane `lane/search-words-2026-12-19`)

The dossier's own search finds a thing also by the common words a person at the table types for it, and stands what
it finds in order of relevance. Ordered by the owner on 2026-12-19 (AA-2 point 8 (i)); the start file is
`docs/chair/2026-12-19/twenty-fourth/prompts/START-SEARCH-1.txt` on the chair's record; the chair's six rulings of
00:16 UTC on 2026-12-20 are AA-3 point 3 there. SECURITY CLASS by its guarantee. The base is the combined copy at
`e0eddeb6f8271b5b2ffc0749d9232a018b2526d4` (merge 20, with its STATE above it). Nothing is merged into this lane.

## WHERE IT STANDS (push 1, written 00:40 UTC on 2026-12-20)

PUSH 1: (W2) the match, (W3) the order, (W4) either spelling, and the table's first ten rows. NOT YET: (W1) the table
whole (every service and every kind of house, then offices and roles, goods, resources) with its counting case and the
first paint measured after.

### The files (all of them this lane's own)

- `src/domain/dossier/dossierSearch.js`: `rankDossierObjects` reads the query's twins and the named groups' own words;
  new below the enumeration (nothing added above line 479, which a walker keys by line): `searchOwnWordsFor`,
  `searchQueryTwins`, `wholeWordsTier`, `personRolesOf`, `ownWordScore`. `enumerateDossierObjects` is unchanged.
- `src/domain/dossier/dossierSearchWords.js` (new): THE TABLE, rows of `{ common, own }`. Data only.
- `src/domain/dossier/dossierSearchSpellings.js` (new): THE SPELLING PAIRS, 175, `[British, American]`. Data only.
- `tests/domain/dossier/dossierSearchWords.test.js` (new): 16 cases.
- `tests/security/dossierSearchWords.test.js` (new): 7 cases.
- `docs/chair/2026-12-19/twenty-fourth/search/pictures/`: the owner's example, old beside new, 1440 and 390.

### How it reads now

1. TYPED: the folded query, and each mix of its words with their spelling twins (`searchQueryTwins`), each matched by
   the one matcher `matchScore`, the best taken. Its score is today's (5 the whole name, 4 its beginning, 3 a word of
   it, 2 anywhere in it, 1 the text).
2. NAMED GROUPS: every row whose common word the query (or a twin) equals, or begins once three letters are typed.
3. A thing the typed word does not find is tried with the named groups' own words: through `matchScore` first (the
   guarantee stands on it), then kept only where the own word stands as whole words (`wholeWordsTier`, a plural's s
   allowed). In a NAME, or a person's role, title or office as the person's text already holds them: 1.5 the whole,
   1.4 its beginning, 1.3 a word. Else in the text: 0.5. Never 5, so nothing found this way opens by itself.
4. A thing the typed word finds keeps the typed word's score: today's finds keep their order among themselves.

### The cases, by name (`sh scripts/gate-tail.sh npx vitest run --maxWorkers=3 <file>`)

| file | cure | base |
|---|---|---|
| `tests/domain/dossier/dossierSearchWords.test.js` | 16 of 16 | 11 red, 5 green (the walks of the table) |
| `tests/security/dossierSearchWords.test.js` | 7 of 7 | 5 red, 2 green (the held rows' (a) and (b)) |

THE PLANTS, each in `dossierSearch.js` or the table, each reverted, the file's sha256 equal after
(`dossierSearch.js` `a725c22df6c0...`, the table `c75ea60b7edf...`):

| plant | red |
|---|---|
| whole words dropped (the own word matched anywhere) | 3 cases, the domain file |
| the order: an own word lifts a thing the typed word finds | 1 case, the order step for step |
| the guarantee: an own word read from the whole record | 1 case, the guarantee over four towns and three readers |
| the twins dropped | 1 case, W4 |
| a held service's name put in a row's own words | 2 cases, held rows (a) and (c) |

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
its beginnings of two, three and four letters, the maker, a shared page (the party link's served document) and the
player view, four born towns. THE HELD ROWS (the three slavery rows by catalogue id and two more rows of the criminal
class) take no common word: (a) no own word holds or finds a held name; (b) no common word is, as whole words, a word
of any; (c) on a town that holds them, for every common word and every reader, what a row adds holds none of them.

### The measure (sent 00:09 UTC)

- One matcher; a query of several words matched whole. The catalogue: 180 families of house, 282 house names, 854
  distinct services in 299 menus, 191 titles, 214 goods, 39 resources.
- SPELLING, today: the search finds only the spelling typed; "armour" 2 and "armor" 0 on a latin city; "defence" and
  "defense" two disjoint sets. Cured by W4 for the 175 pairs.
- FIRST PAINT (the entry's static closure of the production build, by `closure.mjs` in the builder's scratch): BEFORE
  1,325,724 bytes in 8 files; the search's chunk 9,153. AFTER: to measure at (W1).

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

### FOR THE OWNER'S SIGNING

Nothing yet. The first paint is measured at (W1).

### SIGNED BY THE SEAT (N-96)

Nothing.

### The pictures (under `pictures/`; device scale 1)

`search-forger-old-1440.png`, `search-forger-old-390.png`: the combined copy at seating (the search file as the base
has it), "forger" on the saved village Langturm (seed `search-forger-12` on the e2e support's own road,
`makeSettlement`'s, saved by `saveRecord`), which holds the Village scribe and its face: "Nothing in this dossier
matches". `search-forger-new-1440.png`, `search-forger-new-390.png`: this lane: the Village scribe first, its two
services, the scribe and the ties. WHAT IN THEM IS NOT YET ON THE COMBINED COPY: the results alone. Everything else is
the combined copy at merge 20, as stale as that merge is (the dark bar of AA-2 point 8 (c) is not in it).

## RESUME PLAN (for a builder on another account, cold)

0. Read COMMON (the twentieth's file and its four companions on the chair's record), the start file, AA-2 point 8 (i)
   and AA-3 of the chair's file whole, and this STATE. The chair's two held criminal-class house names stand in the
   held rows' case (`tests/security/dossierSearchWords.test.js`, `HELD_HOUSE_NAMES`); do not repeat them elsewhere.
1. `git fetch origin lane/search-words-2026-12-19` and stand at its tip; `npm ci`. Run the two case files by name:
   16 of 16 and 7 of 7.
2. (W1) THE TABLE WHOLE, in `src/domain/dossier/dossierSearchWords.js`: every service and every kind of house first,
   then offices and roles, then goods and resources; a row only where a common word exists that the things' own names
   do not already hold; own words taken letter for letter from the catalogue, chosen as whole words that mean the
   thing (an own word counts only as whole words); no row touches the held rows; the walking cases already red on a
   word no page can print or a held name.
3. A COUNTING CASE in the domain file: how many services and how many kinds of house hold at least one common word
   (by whole-word match of a row's own words against each catalogue name); the counts and the list of those that hold
   none go to the chair with the push.
4. THE FIRST PAINT AFTER: `npm run build` (the production build), then `node closure.mjs` (the entry's static import
   closure summed from `dist/index.html`; it must equal 1,325,724 bytes in 8 files, the table riding the search's
   lazy chunk). If it moves: STOP with the measure.
5. Push by `git push origin HEAD:refs/heads/lane/search-words-2026-12-19` (hook: the three lane gates), send the chair
   the sha, the cases, the choices for striking, the counts and the whole table; then the one line "DONE" with the
   tip, which ends the turn.
