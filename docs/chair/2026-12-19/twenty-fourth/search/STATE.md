# SEARCH 1's STATE (lane `lane/search-words-2026-12-19`)

The dossier's own search finds a thing also by the common words a person at the table types for it, and stands what
it finds in order of relevance. Ordered by the owner on 2026-12-19 (AA-2 point 8 (i)); the start file is
`docs/chair/2026-12-19/twenty-fourth/prompts/START-SEARCH-1.txt` on the chair's record; the chair's six rulings of
00:16 UTC on 2026-12-20 are AA-3 point 3 there. SECURITY CLASS by its guarantee. The base is the combined copy at
`e0eddeb6f8271b5b2ffc0749d9232a018b2526d4` (merge 20, with its STATE above it). Nothing is merged into this lane.

## SEARCH 2: WHERE IT STANDS (written 03:50 UTC on 2026-12-20)

SEARCH 2 succeeds SEARCH 1 on this lane, seated by the twenty-fourth chair's word of 02:20 UTC on 2026-12-20 (SECURITY
CLASS by its guarantee; look work, on the fast track). Its seating message is the brief: (M21), then (SF), then (SB) in two
parts. The lane's tip at seating was `ba2faefb76ac71fef9d89ffe3931c704ea05ce0e`.

- (M21) PUSHED ALONE at `a5c2d6c9e7615c9870a6e068f48e23f8734a8249`: one plain merge of the combined copy at
  `c8a56b8eba371f1ec128360069815f864297a644` (merge 21, with its STATE above it); `git merge-base --all` printed
  `e0eddeb6f8271b5b2ffc0749d9232a018b2526d4` alone; no file met.
- (SF) COMMITTED at `efc743596`, (SB1) committed above it with this STATE, ONE PUSH for both (its sha is the lane's tip).
- (SB2), houses and people: NOT BUILT; it waits for the town merge's sha from the chair (one plain merge of it first,
  pushed alone, after the ancestor check the chair names).
- THE POWERS' ROW: NOT BUILT, A STOP SENT TO THE CHAIR (below, (SB) point (h)).
- (SO), THE ONE SEARCH FIELD (the owner's word of about 02:22 UTC, AA-6 point 6 of the chair's file, read on the record
  at 03:55 UTC; the chair's message of about 02:23 UTC had not reached this seat, a message arriving only at a turn's
  end): NOT BUILT. This seat's context passed two thirds of its line, so it pushed (SF) and (SB1) as built and handed
  (SO) on, first in the RESUME PLAN. NOTE FOR (SO): (SB1) draws a found service as the Services page draws a row its own
  search finds (its category word beside it), and `tests/security/searchResultsAsPage.test.jsx` reads that page's own
  field for its reference; when the field goes, both are re-aimed to the page's rows in their folds, not weakened.

### (SF) THE TABS FADE WHILE RESULTS SHOW, BUILT (the owner's word of about 01:53 UTC; the chair's ten points, point 6 as corrected at 02:00 UTC)

ONE RULE OF THE SHEET, in the search's own part of `src/styles/organicChrome.css` (after `.lk-chrome-search`'s rules,
before the results' head): `.lk-page.lk-chrome-index:has(~ * .lk-chrome-results)`, the index of tabs (one root, the
Surface `DossierTabStrip` draws, read on the built page at 390 and 1440) where a later sibling holds the results' region.
It sets the index unseen (`visibility: hidden`, so out of the focus order and out of reading), its room closed
(`height: 0; overflow: hidden`), faded (`opacity: 0`), over 0.2 s (`interpolate-size: allow-keywords` lets the height go
with it where the browser can), at once under reduced motion. Back at once when the results leave (no transition on the way
back): every road that ends a search empties the field (the clear control, Escape, a group's heading, Enter, a card's link,
by `setActiveTab`), and a query too short draws no results' region. NO SCRIPT OF THE PRODUCT IS TOUCHED. WHAT A SCREEN
READER HEARS while results show: the search field, its clear control, then the results' region ("Search results for ..."),
its group headings and the found things; the two rows of tabs are not read; the tab panel keeps its name from its tab (a
name read through `aria-labelledby` reads a hidden element too).

CASES, red first, a plant each, sha256 equal after:
- `tests/ui/searchTabsFade.test.jsx` (new, 10 cases): the sheet's rule (keyed, unseen, room closed, the fade, reduced
  motion, its place in the sheet); on the three faces of `lookChromeSearch.test.jsx`, the rows present with no query and a
  short one, away with results with the tab untouched, back with the same tab on the clear control and on Escape, back with
  the pressed tab on a group's heading (the sheet injected; jsdom reads `:has()`). RED on the base 10 of 10; cure 10 of 10.
- `e2e/search-tabs-fade.spec.js` (new, 4 cases): at 1440 and 390, each with and without reduced motion, on the proof save:
  the index unseen and of no height, nothing of the tabs between the field's foot and the results' top, six presses of Tab
  from the field never inside the index, back with its room and the same tab on clear; at once under reduced motion. RED on
  the base 4 of 4; cure 4 of 4.
- THE PLANT: the rule's `visibility: hidden; ... overflow: hidden;` taken out: unit 10 of 10 red, browser 4 of 4 red;
  reverted, `organicChrome.css` sha256 equal (`1e48e0951d42...`).
- `tests/ui/dossier.smoke.test.jsx` and `tests/ui/lookChromeSearch.test.jsx` green and untouched (25 of 25): no case there
  asserts the rows drawn while searching by their look (jsdom applies no sheet), so none was re-aimed.

### (SB) THE RESULTS WITHOUT BOXES (the owner's word of about 02:08 UTC: "Also it's showing boxed cards for search results which is against the brand of the dossier")

(a) THE MEASURE, the twelve kinds of `RENDERERS` (`src/components/dossier/DossierSearchResults.jsx`) against the tree:

| kind | the search mounted | its page mounts | differ | what the page hands that the search did not hold |
|---|---|---|---|---|
| person | `NPCInlineCard` (old card) | `Person`, `NPCsTab.jsx` (not exported) | yes | `town`, `placeNames`, the page's record (SB2) |
| house | `InstitutionCard` (old card) | `House`, `InstitutionsTab.jsx` (not exported) | yes | the page's `entry`, `ctx`, `kind`, `runAddress` (SB2) |
| service | `ServiceItem` (old card) | `Service`, `ServicesTab.jsx` (not exported) | yes | the rows for the audience and the bill (`shown`, the sets), built in the page's body |
| power | `FactionRow` (old card, `power/PowerStrata.jsx`) | NO FUNCTION: the row is written inline in `TheFactions`'s map, `PowerTab.jsx` | yes | the shown roster row, members, the jump verb, the eye: a STOP (point (h)) |
| neighbour | `NeighbourLinkCard` (old card) | `NeighbourEntry`, `RelationshipsTab.jsx` (not exported) | yes | the desk list's own row |
| tie | `NPCRelCard2` (old card) | `TieEntry` (not exported) | yes | the page's own row and `reader` |
| conflict | `ConflictCard` (old card) | `ConflictEntry` (not exported) | yes (the same words, in a box) | the page's own row |
| resource chain | `ResourceChainCard` (old card) | `LedgerCard`, `ResourcesTab.jsx` (not exported) | yes | the page's stage groups, `settlement` and `moved` by stage |
| event | `HistoryEventCard` | the same | no | the page hands its record's history, the search the print record's |
| tension | `TensionRow` | the same | no | the page hands its record, the search the print record |
| tradition | `TraditionRow` | the same | no | none |
| hook | `PlotHookCard` | the same | no | none |

The chair's list stands against the tree but for the powers: their page has no entry function to import.

(b) BUILT FOR (SB1), imported, never copied. EXPORTED, one word each: `Service` (`ServicesTab.jsx`); `NeighbourEntry`,
`TieEntry`, `ConflictEntry` (`RelationshipsTab.jsx`); `LedgerCard` (`ResourcesTab.jsx`). LIFTED, one exported function
each, called by the page and by the search: `serviceEntriesOf(settlement, audience, storedServices =
settlement.availableServices)` (the rows for the audience, `billOf`, the sets; the page now calls it in its memo, so the
bill is read once per record); `relationshipsEntriesOf(r)` (the desk's lists and `relationshipsPageOf` over them);
`ledgerEntriesOf(r)` (each stage's cards with the props the page hands them, its key and its filing; the page keeps its
four lists by name). In the search: `pageContext` calls the three with the record the pages are handed (the search's own
`settlement`, the container's `activeSettlement`) and the reader's flags as the pages read them; each renderer finds the
page's own row of the found thing (a service by its category, name and house; a neighbour by its index id, else its name;
a tie by its two people and kind, its words breaking a tie; a conflict by its parties and issue; a chain by its filing and
resource) and hands it what the page hands; a thing with no row on its page is left out (as before). A service is drawn as
the Services page draws a row its own search finds: its category word beside its name, no impact sentence. Each result's
holder carries its page's class (`lk-services-page`, `lk-relationships-page`, `lk-ledger-page`), whose sheets scope the
entries' look. ONE RULE in the results' part of `organicChrome.css`: the page's own hairline between found things (each
stands in a holder of its own, so the page's rule that leaves a list's first entry unruled would leave every result
unruled); a first result under its group's heading carries none, as the page's first entry under a heading.
`renderContext` still computes `chainDepth`, now read by no renderer: left (optional follow-up, not built).

(c) THE READERS' GUARANTEE: `tests/security/searchResultsAsPage.test.jsx` (new, 15 cases: five kinds by three readers,
the maker, a gallery visitor through `galleryPayloadFor`, the maker's player view through
`recordWithRoleTitlesFollowed`), on three born towns each linked to a second born town by the app's own back-link (so a
neighbour stands), and the first with its seat empty and a tie on the keeper (as `liveCardReadsItsPage.test.jsx` makes
one): every result prints, letter for letter, what one of its page's own entries prints for that reader (a service against
the row the Services page's own search draws for the found service's own name); where a page draws a kind for a reader the
search finds it, and where it draws none none is found; the maker's page draws every kind. RED FIRST on the base: 12 of 15
(the conflicts green there: the old card printed the same words; the look case reds them). CURE 15 of 15. THE PLANT (a
reader's result handed the maker's audience: `pageContext(settlement, { publicDossier: false, playerView: false })`): 2
red (the tie, for a gallery visitor and for the player view, on the empty seat), reverted, sha256 equal. `dossierSearch.js`,
`dossierSearchWords.js` and the two search case files are not touched.

(d) EDIT MODE'S MARKS: a tie's eye and quill and a conflict's eye are carried by the result as the page's entry carries
them (the kit's context is the dossier's, so they work unchanged there). No control was left out in (SB1). The powers'
"Holds power" jump (a scroll to the power's card on its own page) would not work in a result: named in the STOP.

(e) THE LOOK: `e2e/search-results-as-page.spec.js` (new, 2 cases, 1440 and 390, a town born on the landing road's seed
`search-look-8` and linked to the proof village): for a service, a neighbour, a tie, a conflict and a resource chain, the
found thing and the same thing on its own page (opened by the group's heading) carry the same ground (and the holder's),
the same right, bottom and left borders, the same name and body size and face; the top border (the hairline between
entries) where a result follows another, against an entry of the page that follows another; read so for two kinds at
least. No figure of its own. RED on the base (the old cards hold no entry). CURE 2 of 2. THE PLANT (the old `ConflictCard`
mounted for conflicts again): 2 of 2 red; reverted, `DossierSearchResults.jsx` sha256 equal.

(f) THE FIRST PAINT, by the build's own guards (`VERIFY_DIST=1`, `tests/build/vendorPdfLazy.test.js` and
`tests/build/firstPaintNonJs.test.js`, after `npm run build`): BEFORE (SB) the closure 1,325,720 raw, 416,675 gzip,
348,936 Brotli; render-blocking CSS 22,963. AFTER (SB) 1,325,720 raw, 416,650 gzip, 348,843 Brotli; CSS 22,963. IT DOES
NOT RISE. The results' lazy part: 15,371 bytes before, 11,102 after. (Six of those guards are red on both trees, the
base's: the closure's three budgets, the CSS budget, the engine chunk and the goods roster; no ceiling was touched.)

(g) THE OLD CARDS ARE NOT DELETED. After (SB1) five are mounted by nothing: `ServiceItem`, `NeighbourLinkCard`,
`NPCRelCard2`, `ConflictCard`, `ResourceChainCard`. Still mounted by the search: `NPCInlineCard`, `InstitutionCard` (SB2)
and `FactionRow` (the STOP); `InstitutionCard` and `FactionRow` are mounted elsewhere too.

(h) THE STOP (sent to the chair with the push's sha): the powers' row on the Power page is not a function; it is JSX
written inside `TheFactions`'s map (`PowerTab.jsx`), with the roster's one-row-open ref, the jump to the power's card, the
edit eye and the share's rule. To import it the row must be lifted into an exported component of the page's file, which
the order does not allow ("export it (one word) and change nothing else"). Nothing of it was built; the old `FactionRow`
stands.

(i) PICTURES, under `pictures/`, device scale 1, on the lane's tree served by `npx vite --mode e2e`, Langturm (seed
`search-forger-12`, as SEARCH 1's): `sf-forger-old-*` (merge 21 on this lane, before (SF)) beside `sf-forger-new-*`
(after); `sb-forger-old-*` (after (SF), before (SB)) beside `sb-forger-new-*`; `sb-elder-council-old-*` beside
`sb-elder-council-new-*` ("Elder Council" finds a power, a conflict and five people; the powers and the people keep their
old cards until the STOP and (SB2)). WHAT IN THEM IS NOT YET ON THE COMBINED COPY: SEARCH 1's common words, the fade and
the results drawn as their pages draw them.

### THE REDS SEEN, NONE THIS LANE'S

The 90 case files that name the three pages or the results, run by name on the cure: 76 green, 14 red; the 12 red files
other than this lane's own two (fixed before the push: the name-list census keyed the Resources page's four lists, kept;
the economy census counted the results file as a reader of `availableServices`, which it now reaches through the Services
page's own function, as it reached it through the domain before) are red the same, case for case (23 cases), on the
lane's tree without (SB): `bar2ServicesRows`, `crisisStoppedRows`, `phoneChromeFloor.census`, `silentFamilyRenders`,
`organicHousesTowns`, `supplyStoryLaw`, `upkeepVocation`, `finalLinesPrintGate.walker`, `proseWiringCensus.walker`
(9), `styleShorthandLonghand.walker`, `dossierWordsHold`, `neighbourMirrorLine`. They are merge 21's.

### SEARCH 2's CHOICES, FOR STRIKING

- (SF) The room closes with the fade (the height goes over 0.2 s where the browser can, else at once); the rows come back at
  once, with no fade.
- (SB) A found service is drawn as the Services page draws a row its own search finds: its category word beside its name.
- (SB) The gap between found things stays as it was (0.4 rem); the page's hairline is drawn between them; the first under
  its group's heading carries none.
- (SB) A found service carries no freshness note, as before (the page prints one at its foot).
- (SB) The three pages now read their lifted function once per record (in a memo), where they read it at each drawing.

### FOR THE OWNER'S SIGNING (SEARCH 2)

Nothing. The first paint does not rise; no ceiling, golden or picture baseline is touched.

### SIGNED BY THE SEAT (N-96), SEARCH 2

Nothing.

## SEARCH 1: WHERE IT STANDS (push 4, written 01:27 UTC on 2026-12-20)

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

## (SF) AS SEARCH 1 HANDED IT ON (written 01:58 UTC on 2026-12-20; BUILT BY SEARCH 2, above)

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

## (SO) THE ONE SEARCH: THE CHAIR'S MESSAGE OF 02:24 UTC ON 2026-12-20, AS IT READS (it reached this seat at 03:58 UTC, after the push of (SF) and (SB1))

THE OWNER'S WORD of about 02:22 UTC, letter for letter: "Also the search bar at the top should now be the only search bar
in the entire dossier". MEASURED by the chair on merge 21: inside the dossier's pages two other fields stand, the Services
page's field (`src/components/new/tabs/ServicesTab.jsx`, "Search services") and the People page's filter
(`src/components/new/tabs/NPCsTab.jsx`, "Filter by name, role, or power"). THE RULING, FOR STRIKING: BOTH GO. The page
then shows what it shows today with its field empty. Nothing else of the page moves.

1. Check the list against the tree first: any other field a person types into to find or to narrow things inside the
   dossier's pages, for any of the three readers: name it and take it too. Edit mode's own fields and the town editor's
   adding pages are not search fields.
2. THE OWNER LOSES NOTHING: before a field goes, one case proves that what it found, the top search finds. For the
   Services field: each word its own hint names, and the words its narrowing reads (name, description, category, house:
   read its code), typed into the top search on the same born towns, finds at least the services the page's field found.
   A word that finds fewer: STOP and send it with the count; the chair rules before the field goes.
3. WHAT GOES with a field: the field, its state, its narrowing, its clear control, and a line that speaks only of the
   field's result (say which). No other word of the page is touched.
4. WHEN: the Services field with (SB1), in its own commit. The People filter with (SB2), after the town merge's sha (the
   town merge and FIXES 6 both change `NPCsTab.jsx`).
5. CASES: a case that proved a field is re-aimed to prove the field is absent and the whole list stands, with a note naming
   the owner's word: re-aimed, not weakened. A browser case at 390 and at 1440: on every page of the dossier, for each of
   the three readers, exactly one searchbox stands, the top one.
6. The look's sample pages under `src/components/organic/samples/look/` show such fields too: not changed unless a case
   binds a page to its sample; then the sample follows, and say so.
7. PICTURES, old beside new, of the Services page at 390 and at 1440.
8. One push and one message; then end the turn.

## RESUME PLAN (for a builder on another account, cold; written 03:50 UTC on 2026-12-20 by SEARCH 2)

0. Read COMMON (the twentieth's file and its four companions on the chair's record `lane/chair-2026-11-08`), the start
   files (`docs/chair/2026-12-14/twentieth/prompts/START-SUCCESSOR.txt`,
   `docs/chair/2026-12-19/twenty-fourth/prompts/START-SEARCH-1.txt`), the chair's file
   `docs/chair/2026-12-19/twenty-fourth/CHAIR-HANDOFF-TWENTY-FOURTH.md` whole (every entry naming SEARCH), SEARCH 2's
   seating message (filed by the chair under `docs/chair/2026-12-19/twenty-fourth/seats/`) and this STATE. THE GUARANTEE
   of SEARCH 1 binds every change.
1. `git fetch origin lane/search-words-2026-12-19` and stand at its tip; `npm ci`. Before work, fetch the record and read
   the chair's entries newer than this STATE.
2. WHAT IS BUILT: SEARCH 1's pushes 1 to 4; (M21); (SF); (SB1) for services, neighbours, ties, conflicts and resource
   chains. Their cases, by name, with `--maxWorkers=3`: `tests/ui/searchTabsFade.test.jsx` (10),
   `tests/security/searchResultsAsPage.test.jsx` (15, about 60 s), the two search files (19 and 7); browser,
   one at a time, traces off, through a scratch config never committed (the repository's config with `webServer`
   undefined, `launchOptions.executablePath: '/opt/pw-browsers/chromium'`, a dev server already up by `npm run dev --
   --mode e2e`): `e2e/search-tabs-fade.spec.js` (4), `e2e/search-results-as-page.spec.js` (2).
3. NEXT, IN ORDER. FIRST (SO), the one search field, as AA-6 point 6 of the chair's file and the chair's message of
   about 02:23 UTC give it (its text stands above, under "(SO) THE ONE SEARCH"): the list of fields
   checked again first; a case that the search at the top finds what each field found (fewer is a STOP with the count);
   the Services page's field "Search services" out in its own commit, with what goes with it named (its clear control,
   its "Not available" and count lines, the `kind` word of `Service`, which then reads the page's folds), the found
   service then drawn as the page's folds draw it, and `searchResultsAsPage.test.jsx`'s service reference re-aimed to the
   folds' rows; cases re-aimed, not weakened (one searchbox on each page for each reader, at 390 and 1440). The People
   filter goes with (SB2). THEN, each only on the chair's word: (i) THE POWERS' ROW, as the chair rules the STOP of (SB)
   point (h); (ii) (SB2), houses and people: ONLY AFTER the chair sends the town merge's sha: one plain merge of it, pushed alone,
   after the ancestor check the chair names; then `House` (`InstitutionsTab.jsx`) and `Person` (`NPCsTab.jsx`) exported by
   one word each, nothing else moved inside those functions (FIXES 6 changed lines inside `Person`), what the pages build in
   their bodies for their entries lifted into one exported function each, the renderers of `institution` and `npc`
   re-aimed as (SB1)'s were; extend `searchResultsAsPage.test.jsx` and `search-results-as-page.spec.js` by the two kinds,
   red first, a plant each; measure the first paint before and after (`npm run build`, then `VERIFY_DIST=1` on the two
   guards by name); pictures old beside new.
4. A merge into this lane only at a sha the chair names: one plain merge, pushed alone; a file that meets is a STOP.
5. Push by `git push origin HEAD:refs/heads/lane/search-words-2026-12-19` (the hook runs the lane gates, about four minutes;
   write no file in the tree while it runs), the sha sent to the chair. NO PULL REQUEST, EVER.
