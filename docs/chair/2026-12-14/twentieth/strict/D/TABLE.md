# STRICT D: THE TABLE (the Gallery: `/gallery`, signed out and signed in, its collection pages, its filters and
# their applied line, a card in every state, a search that finds nothing, the maps' side)

Seat STRICT D 1, lane `lane/strict-d-2026-12-16`, on the sixth merge (`a22f00d4`) with `lane/gallery-visitor-2026-12-15`
at `50c57f88` merged in (`d59c7dbe`). Rules: START-STRICT-PASS.txt sections A to H; T-48 points 2 and 3; T-49 points 3
to 5; the seating's overrides (xiii) over the unit file's RULED ALREADY: "Import", not "Copy"; no "Forge your own"; a
like is "Like"; a press that shares is "Share"; no line names the living-world score.

HOW EVERY LINE WAS FOUND. Measured on the running page (the configured dev server, every backend call answered by a
stand-in of six listings; the e2e build's own port), at 1,440 and at 390, in these states: the list as it opens; every
fold opened; values applied (the applied line, at the desk and at the phone); the empty Gallery; a search that finds
nothing; the list's failed read; a list with more to load; a like pressed signed out; the Maps and Campaigns tabs; a
collection page (a size, a terrain, at war), empty, failed, with more to load, a like pressed; an address that names
no collection. Each text, spoken name, hover note, placeholder and alt was read with its size and ink. THE STAND-IN
COULD NOT SIGN IN on this port, so the signed-in lines (the "Yours" fold, the line under a search turned off) and the
lines a state the stand-in cannot reach prints (a like that fails on the server, "Readers say" on a card) are read from
the source, each row naming its file. The maps' side and the Campaigns tab stand behind closed doors
(`src/lib/underDevelopment.js`): their lines are read from the source and marked UNREACHED.

## Counts

- ROWS: 109. KEPT 48, REWRITTEN 50, GONE 3, HELD 0, ANOTHER'S 6 (after the chair's rulings of 08:59 UTC, Part 4b; at the table's push: KEPT 47, REWRITTEN 39, HELD 8, ANOTHER'S 10) (printed on this surface by a file or key another
  surface owns: listed, not changed), UNREACHED 2 (D108, D109: the maps' side behind its closed door, and two files no
  page mounts; untested, left as they stand).
- THE APP'S OWN WORDS on the surface as a reader reaches it (the list signed out with six listings, its states, and the
  collection page's own lines, the filters' values counted once; the settlement's own names and prose not counted):
  about 410 before, about 385 after the build (the held drafts not counted as built).

## Part 1: the lines

Kinds: L a label, A an action, S a state, E an error with its remedy, P a promise, R one reason beside a request.
Verdicts: K kept, RW rewritten, G gone, H held (drafted, never built; the chair rules each by name), X another's, U
unreached and untested (left as it stands, its reason in the row).

### The page's head and its switch (`src/components/GalleryPage.jsx`, `src/lib/routes.js`, `src/lib/seo.js`)

| # | where | kind | as it stands | verdict | as it will stand | reason |
|---|---|---|---|---|---|---|
| D1 | head, h1 | L | Gallery | K | Gallery | The place's name (C 10, the theme). Strike it and the page has no name. |
| D2 | switch, spoken name of the group | L | Gallery view | K | Gallery view | Names what the three buttons choose; "view" alone would not say whose. |
| D3 | switch, first button | L | Settlements | K | Settlements | The thing's word (T-49 4 (b)). |
| D4 | switch, second button | L | Maps | K | Maps | The owner's: its name stands (seating (iii)). |
| D5 | switch, third button | L | Campaigns | K | Campaigns | Names the closed tab's content; the door's own words are below it. |
| D6 | Maps and Campaigns tabs, body | S | Under development | X | (unchanged) | `UnderDevelopment.jsx`, the doors' one component; the owner's words (2026-12-06). |
| D7 | browser tab | L | Gallery · SettlementForge | K | Gallery · SettlementForge | `routes.js` title; the name and the site. |
| D8 | page description (meta) | L | Browse settlements shared by the SettlementForge community. | K | Browse settlements shared by the SettlementForge community. | Read by a search page, never on the page: "Browse" says the act, the rest what is there; each word tested, none earns less. |
| D9 | page description, doors open (UNREACHED) | L | Browse settlements and realms shared by the SettlementForge community. | K | (unchanged) | Printed only when the maps' and campaigns' doors open (`seo.js` 91). |
| D10 | the list's fallback when it throws | E | The gallery could not be shown. | RW | The Gallery could not be shown. | The place's name keeps its capital, as "Library" does (T-49 4; C 10). `errors.galleryView`, printed by this page alone. |
| D11 | a collection page's fallback when it throws | E | This gallery collection could not be shown. | RW | This collection could not be shown. | "gallery" earns nothing on a page under the Gallery (C 7). `errors.galleryCollection`, this page alone. |

### Search and sort (`src/components/gallery/GalleryTopbar.jsx` :: `GalleryFindFields`, `src/lib/gallery.js`)

| # | where | kind | as it stands | verdict | as it will stand | reason |
|---|---|---|---|---|---|---|
| D12 | search field, printed label | L | (none: the placeholder alone) | RW | Search | T-49 3 (g): a field's label stays when it is typed in; the reader's R3. A visible `<label>` for `gallery-search`. |
| D13 | search field, placeholder | L | Search settlements | G | (none) | Says the new label again (C 7, the second saying); a placeholder vanishes as one types. |
| D14 | search field, spoken name | L | Search settlements | K | Search settlements | Names the field with its object; begins with the printed word. |
| D15 | sort, printed label | L | (none) | RW | Sort by | T-49 3 (g); the reader's R3. "Sort by" reads with each option ("Sort by Newest"). |
| D16 | sort, spoken name | L | Sort settlements | RW | Sort settlements by | The spoken name begins with the printed word (D15), as D14's does (C 8; the second pen). |
| D17 | sort option | L | Most relevant | K | Most relevant | The server's default order (`list_gallery_dossiers`); no plainer word is provable from the code. |
| D18 | sort option | L | Most liked | K | Most liked | The owner's word (X-12 (44)). |
| D19 | sort option | L | Most viewed | K | Most viewed | Matches the card's "views". |
| D20 | sort option | L | Most discussed | RW | Most commented | One word for one thing: the card counts "comments" (T-49 4; C 8, the same word everywhere). |
| D21 | sort option | L | Newest | K | Newest | Short, exact. |
| D22 | sort option | L | Recently updated | K | Recently updated | Exact; "Recently" tells it from "Newest". |
| D23 | sort option | L | Population: high to low | K | Population: high to low | Exact. |
| D24 | sort option | L | Population: low to high | K | Population: low to high | Exact. |
| D25 | sort option | L | A-Z | RW | Name: A to Z | Says what is ordered, in the form of D23; a reader's device says "A to Z", not "A dash Z". |
| D26 | under the search, signed in, "Only yours" ticked (source: `searchOffWords`) | S | Search is off in your settlements | RW | Search is off while "Only yours" is ticked | Names the tick by the word it prints (D30; C 8; the second pen). |

### The filters (`src/components/gallery/GallerySidebar.jsx`, `galleryUtils.js`)

| # | where | kind | as it stands | verdict | as it will stand | reason |
|---|---|---|---|---|---|---|
| D27 | desk column, spoken name | L | Filters | K | Filters | Names the column. |
| D28 | phone, the fold's button | A | Filters | K | Filters | Names what it opens. |
| D29 | fold head, signed in (source) | L | Yours | K | Yours | The reader is "you" (T-48 3 (a)). |
| D30 | tick, signed in (source) | L | My settlements only | RW | Only yours | The reader's W10: under "Yours" the reader is "you", not "my"; "settlements" is said by the page. |
| D31 | tick, signed in (source) | L | My unlisted only | RW | Only unlisted | RULED by the chair at 08:59 UTC on 2026-12-16 and BUILT (the draft). |
| D32 | fold head | L | Size | K | Size | The one list's word (T-49 4 (b)). |
| D33 | ticks under Size | L | Thorpe, Hamlet, Village, Town, City, Metropolis | X | (unchanged) | `TIER_LABELS` in `src/components/new/design.js`, Create's and the site's; already the one list's words. |
| D34 | fold head | L | Terrain | K | Terrain | Exact. |
| D35 | tick (and Create's terrain option) | L | Plains / Farmland | RW | Plains / farmland | RULED by the chair (08:59 and 09:25 UTC on 2026-12-16) and BUILT with Create's option in one commit, the census (`tests/design/galleryFilterNames.census.test.jsx`) holding them equal: sentence case (T-49 3 (c)); only printed words move, no stored value. |
| D36 | tick (and Create's terrain option) | L | Rolling Hills | RW | Rolling hills | RULED by the chair (08:59 and 09:25 UTC on 2026-12-16) and BUILT with Create's option in one commit, the census (`tests/design/galleryFilterNames.census.test.jsx`) holding them equal: sentence case (T-49 3 (c)); only printed words move, no stored value. |
| D37 | tick (and Create's terrain option) | L | Forest / Woodland | RW | Forest / woodland | RULED by the chair (08:59 and 09:25 UTC on 2026-12-16) and BUILT with Create's option in one commit, the census (`tests/design/galleryFilterNames.census.test.jsx`) holding them equal: sentence case (T-49 3 (c)); only printed words move, no stored value. |
| D38 | tick (and Create's terrain option) | L | River Valley | RW | River valley | RULED by the chair (08:59 and 09:25 UTC on 2026-12-16) and BUILT with Create's option in one commit, the census (`tests/design/galleryFilterNames.census.test.jsx`) holding them equal: sentence case (T-49 3 (c)); only printed words move, no stored value. |
| D39 | tick | L | Coastal | K | Coastal | |
| D40 | tick | L | Mountain | K | Mountain | |
| D41 | tick (and Create's terrain option) | L | Desert / Arid | RW | Desert / arid | RULED by the chair (08:59 and 09:25 UTC on 2026-12-16) and BUILT with Create's option in one commit, the census (`tests/design/galleryFilterNames.census.test.jsx`) holding them equal: sentence case (T-49 3 (c)); only printed words move, no stored value. |
| D42 | fold head | L | Magic | K | Magic | |
| D43 | ticks under Magic: printed / spoken | L | None, Low, Medium, High printed (by a style) / none, low, medium, high spoken | RW | None, Low, Medium, High, printed and spoken | A control's spoken name is written as its printed word (T-48 2 (a)); the words become labels, not a style's capitals. |
| D44 | fold head | L | Culture | K | Culture | |
| D45 | ticks under Culture | L | Germanic-inspired ... Greek-inspired | X | (unchanged) | `src/domain/cultureProfiles.js`, Create's and the settlement page's names. |
| D46 | fold head | L | Prosperity | K | Prosperity | |
| D47 | ticks under Prosperity | L | Struggling, Poor, Moderate, Comfortable, Prosperous, Wealthy | K | (unchanged) | The settlement's own scale's words. |
| D48 | fold head | L | Surface | RW | Show only | The reader's O5: "Surface" does not say what it filters; each tick below narrows the list, and "Show only" reads with each. |
| D49 | tick | L | Importable | K | Importable | "Show only importable": the owner's word is Import (seating (xiii)); the share's flag is the maker's allowing it. |
| D50 | tick | L | Has image | RW | With an image | Reads with D48 ("Show only with an image"). |
| D51 | tick | L | Has comments | RW | With comments | As D50. |
| D52 | tick | L | Curated only | RW | Curated | "only" is said by D48 (C 7). |
| D53 | tick | L | Featured only | RW | Featured | As D52. |
| D54 | tick, withheld while the Realm and custom content are closed (UNREACHED) | L | Has patron deity | RW | With a patron deity | As D50; drawn again when a door opens (`galleryFilterWithheld`). |

### The applied line, the count, the notices (`src/components/gallery/GalleryList.jsx`, `GalleryTopbar.jsx`)

| # | where | kind | as it stands | verdict | as it will stand | reason |
|---|---|---|---|---|---|---|
| D55 | applied line, head | L | Filters: | K | Filters: | Names the values after it. |
| D56 | applied line, its button | A | Clear all | RW | Clear filters | It clears the filters and not the search or the sort (its comment; `clearFilters`): "all" claimed more than it does (C 9). The key `gallery.clearFilters`, today's word for this act. |
| D57 | applied line's button, spoken name at a phone | A | Clear all 1 active filters | G | (the printed word: Clear filters) | Said a second time, and wrong for one ("1 active filters"); the spoken name is the printed word. |
| D58 | count line | S | 6 public settlements | RW | 6 settlements (1 settlement) | RULED by the chair at 08:59 UTC on 2026-12-16 and BUILT (the draft). |
| D59 | count line, while the list loads | S | Loading settlements... | RW | Loading settlements… | Names what is fetched (T-48 2 (c)); one form of the ellipsis, the collection page's (D97, D102; the second pen). |
| D60 | count line, failed read | S | (empty) | K | (empty) | A failed read has no count (the file's own guard). |
| D61 | the list's failed read | E | The gallery could not be loaded. Try again. | RW | The Gallery could not be loaded. | "Try again" is the button beside it (C 7, said twice); the place's capital as D10. |
| D62 | its button | A | Try again | K | Try again | The one list's word (T-49 4 (g)). |
| D63 | empty Gallery | S | No public dossiers yet. | RW | No settlements yet. | RULED by the chair at 08:59 UTC on 2026-12-16 and BUILT: not the draft, which is false while an unlisted share exists and none is listed. |
| D64 | its dismiss | A | Dismiss | K | Dismiss | Ruled for this page (T-45 point 2 (d)). |
| D65 | its dismiss, spoken name and hover note | A | Dismiss the gallery invitation | K | Dismiss the gallery invitation | Ruled "unchanged by one letter" (T-45 point 2 (d)); its matter ("invitation" names the store, not the line) goes to the chair (Part 4). |
| D66 | a search or filters that find nothing | S | No settlements match your filters. | RW | No settlements match. | Untrue when a search alone finds nothing (`isFiltered` is filters OR search); the shorter line is exactly true (T-48 3 (j); unit file (d)). |
| D67 | its button | A | Clear filters | RW | Show all settlements | It clears the search too (`clearFilters(); setSearch('')`): the act named by its result (unit file (d): one act). New key `gallery.showAll`; `gallery.clearFilters` stays for D56 and the maps' side. |
| D68 | while more listings load | S | Loading more settlements... | G | (none) | Said three times at once: the count line (D59) and the button (D70) say it (C 7). The live region is the count line. |
| D69 | at the foot | A | Load more | K | Load more | Names its act. |
| D70 | the same button, while it loads | S | Loading... | RW | Loading… | Tells the reader the press took, on the control pressed; the ellipsis as D59. |
| D71 | a like pressed signed out (`useGalleryPageState.js` 442) | R | Sign in to like public settlements. | RW | Sign in to like. | RULED by the chair at 08:59 UTC on 2026-12-16 and BUILT: one ruling over both pages; the hook's literal kept equal to the key. |
| D72 | a like the server refuses (source, 457) | E | Your like could not be saved. | X | (unchanged) | As D71. |

### A card (`src/components/gallery/GalleryListCard.jsx`, `galleryUtils.js`, `GalleryImage.jsx`)

| # | where | kind | as it stands | verdict | as it will stand | reason |
|---|---|---|---|---|---|---|
| D73 | picture, spoken name | A | Open Dunham | K | Open {name} | "Open" (T-49 4 (f)); names its settlement (unit file (e)). |
| D74 | picture, alt (the size's painting) | L | A painting of a typical town, not of Dunham itself. | RW | A painting of a typical town, not of Dunham. | RULED by the chair at 08:59 UTC on 2026-12-16 and BUILT (`gallery.stockImageAlt`, wherever it prints). |
| D75 | picture, alt (the maker's own) | L | {the maker's alt}, else {name}, else Settlement image | K | (unchanged) | The maker's words, else the name. |
| D76 | name, a button | A | {name} (no name: Untitled settlement) | K | (unchanged) | The settlement's own; `gallery.untitled` is the site's one word for a nameless one, printed on the visitor's page too. |
| D77 | quiet line | L | Town · River Valley · 900 pop. | RW | Town · River valley · 900 pop. | The terrain as its tick prints it (D38, built); "pop." is the settlement page's own one form (`tests/design/galleryCountWords.test.jsx`). |
| D78 | marks | L | Curated | K | Curated | |
| D79 | marks | L | Unlisted | K | Unlisted | RULED by the chair at 08:59 UTC on 2026-12-16: kept. |
| D80 | tags line | L | {government} · {magic} magic · {stability} · {resource} · {tags} | K | (unchanged) | The settlement's own facts and the maker's tags. |
| D81 | Readers say | L | Readers say "{phrase}" | X | (unchanged) | GALLERY VISITOR 1's (seating (xiii)). |
| D82 | like, spoken name | A | Like (3 likes) / Remove like (3 likes) | RW | Like Dunham (3 likes) / Remove like from Dunham (3 likes) | A control on a card names its settlement (unit file (e)); six read alike today. The word "Like" is the owner's and stands. |
| D83 | like, hover note | A | Like / Remove like | K | Like / Remove like | The word for a control that prints a mark and a figure. |
| D84 | like, its figure | S | 3 | K | 3 | The net (seating (xiii)). |
| D85 | views | S | 12 views (1 view) | K | (unchanged) | |
| D86 | comments | S | 0 comments (1 comment) | K | (unchanged) | |
| D87 | the share button | A | Copy link | RW | Share | The owner's word: a press that shares is "Share" (seating (xiii)); it opens the device's share sheet where there is one, else copies the link (`shareGalleryDossier`). Its spoken name: "Share Dunham" (unit file (e)). |
| D88 | the share button, after it worked | S | Copied | RW | Link copied (copied) / Shared (shared by the device) | "Copied" is untrue when the device's sheet shared it (`r.method`); each state says what happened. |

### A collection page (`src/components/gallery/GalleryHubPage.jsx`, `src/lib/galleryHubs.js`, `src/copy/en.js`)

| # | where | kind | as it stands | verdict | as it will stand | reason |
|---|---|---|---|---|---|---|
| D89 | link above the title | A | Back to gallery | RW | Back to the Gallery | RULED by the chair at 08:59 UTC on 2026-12-16 and BUILT (`gallery.backToList`, wherever it prints, the visitor's page included). |
| D90 | h1 and browser tab: a size | L | Town Settlements (each size) | RW | Towns; Thorpes, Hamlets, Villages, Cities, Metropolises | "Settlements" is held by the size's word (C 7, an adjective the noun holds); sentence case (W7). The tab: "Towns · SettlementForge". |
| D91 | h1 and browser tab: a terrain | L | Riverside Settlements (each terrain: Plains, Hills, Forest, Riverside, Coastal, Mountain, Desert) | RW | River valley settlements; Plains, Rolling hills, Forest, Coastal, Mountain, Desert settlements | One word for one thing: the terrain as its tick prints it (D35 to D41, the part before " / "); sentence case. |
| D92 | h1 and browser tab: at war | L | Settlements at War | RW | Settlements at war | Sentence case (unit file (a)). |
| D93 | the size line under the title, each size | L | Every public town in the gallery: settlements of town scale, shared by their DMs. | RW | D&D settlements of town size, shared by their DMs. | RULED by the chair at 08:59 UTC on 2026-12-16 and BUILT: the line stays, since a search page reads it as the description (`setGalleryHubMeta`); "public" and the second saying go. |
| D94 | the line under the title, each terrain | L | Public D&D settlements raised on riverside terrain: browse, react, and import them into your own campaign. | RW | D&D settlements on river valley terrain, shared by their DMs. | RULED by the chair at 08:59 UTC on 2026-12-16 and BUILT: the terrain as its tick prints it, in lower case; "public" and the list of acts go. |
| D95 | the line under the title, at war | L | Public settlements published from campaigns whose realms are at war: sieges underway, trade wars flipped. | RW | D&D settlements whose campaign was at war when they were shared. | RULED by the chair at 08:59 UTC on 2026-12-16 and BUILT. |
| D96 | count | S | 6 settlements (1 settlement) | K | (unchanged) | |
| D97 | while it loads | S | Opening the settlement archive… | K | Opening the settlement archive… | Names the step in the site's voice (T-48 2 (c); the witnessed-wait ratchet's own example). |
| D98 | failed read | E | The gallery could not be loaded. | RW | The Gallery could not be loaded. | As D61. `errors.galleryLoadFail`, this page alone. It offers no act: Part 4 (a word pass adds no control). |
| D99 | empty | S | No public settlements here yet. Share one to found this collection. | RW | No settlements here yet. | RULED by the chair at 08:59 UTC on 2026-12-16 and BUILT (the draft). |
| D100 | a like pressed signed out | R | Sign in to like public settlements. | RW | Sign in to like. | RULED by the chair at 08:59 UTC on 2026-12-16 and BUILT (`errors.signInToVote`, wherever it prints). |
| D101 | a like refused | E | Your like could not be saved. | X | (unchanged) | `errors.voteSaveFail`, equal to D72. |
| D102 | Load more / Loading… | A, S | Load more / Loading… | K | (unchanged) | As D69, D70. |
| D103 | the links' spoken group name | L | More gallery collections | RW | More collections | The spoken name as the printed head (D104); "gallery" earns nothing here. |
| D104 | the links' head | L | More collections | K | More collections | |
| D105 | the links | A | Plains, Hills, Forest, Riverside, Coastal, Mountain, Desert, Thorpe ... Metropolis, Settlements at War | RW | Plains, Rolling hills, Forest, River valley, Coastal, Mountain, Desert, Thorpe ... Metropolis, Settlements at war | The value alone (ruled P2, SITE-PAGE GALLERY 9), now the tick's word (D91) and sentence case (D92). |
| D106 | an address naming no collection | E | That gallery collection does not exist. | RW | This collection does not exist. | "gallery" earns nothing (C 7); "This" for the page in hand. |
| D107 | its button | A | Browse the full gallery | RW | Go to the Gallery | "GO TO" with the name (T-49 4 (g)); "full" presses (C 7). |

### UNREACHED: the maps' side and the files no page mounts

| # | where | kind | as it stands | verdict | as it will stand | reason |
|---|---|---|---|---|---|---|
| D108 | the maps' side (`GalleryMaps.jsx`, `GalleryMapsSidebar.jsx`, `galleryMapsFilters.js`, `GalleryFilterShell.jsx`, `GalleryTopbar` default): "Unfurling the shared maps…", "This map is no longer available.", "← Back to maps", "View", "Loading preview…", "Generated terrain (renders on import)", "Preview this map (and its settlements) before importing", "Cartographer DMs can publish a world map from the toolbar, and it lands here for anyone to browse and import.", "Loosen a facet, or clear them all to see every shared map.", "Importing maps is a premium feature.", "N shared maps", "Search maps", "Sort maps", "Filters", "Clear", "Clear all N active filters", the folds "Contents", "Backdrop", "Tags", the ticks "Has settlements", "Importable only", "Generated terrain", "Image backdrop", the sorts "Newest", "Most viewed", "Most imported" | mixed | as listed | U | (unchanged) | UNREACHED behind the closed door (`DOOR.SHARE_MAPS`), and of the map, which the owner has tabled (COMMON 10). Several break the rules ("premium", "Cartographer DMs", a sentence about the toolbar, "a facet"); listed for the pass that opens the door. |
| D109 | `GalleryCard.jsx` and `VoteButton.jsx`: "Share", "Copied", "Share this dossier", "Sign in to like", the older card's lines | mixed | as listed | U | (unchanged) | Mounted by no page (no import outside the tests): no reader reads them. Their removal is not a word's, and is named for the chair as an optional follow-up. |

## Part 2: the letters (START-STRICT-PASS F 14; the floor of CURES LOOK 1's unit (12))

Measured on the running page at 1,440 and at 390, every text with its size, its ink and the ground it stands on (the
sheet's paper). Every state of Part 1's list was read. NOTHING ON THE SURFACE IS UNDER THE FLOOR, with one place AT it:

| size | contrast | what | under the floor? |
|---|---|---|---|
| 32 px (28 at 390) | 16.12 | h1 | no |
| 18 px | 16.12 | a card's name | no |
| 18 px | 9.56 | a collection's line under its title | no |
| 16 px | 9.56 to 16.12 | the switch, the sort's options, the notices, a card's description, the collections' links | no |
| 14 px | 13.80 | the folds' heads (small capitals) | no |
| 14 px | 9.56 | the ticks, the count, the applied line, "Copy link", "Back to gallery" | no |
| 14 px | 6.31 | a card's quiet line, its marks, its tags, its foot | no |
| 14 px at 1,440; 12 px at 390 | 7.33 | "More collections", a small capitals label (`.sg-roll-group`) | AT the floor at 390 (a small capitals label at 12 or larger: met). The shared grammar's rule, not this surface's own style. |
| 16 px | 7.61 | "Under development" | no |

No size and no ink is changed by this seat (seating (vii)).

## Part 3: the reader's rows (T-49 point 2), answered by letter

- GALLERY W5 ("publish"/"share"/"dossier"/"tile"): "dossier" goes from the empty line in the held draft D63; "Be the
  first to publish one" is no longer printed (`src/lib/gallery.js` 284 names it in a comment only); "Click a tile to
  read its dossier" is no longer printed (`gallery.pageSubtitle`, no reader). Cured where not held.
- GALLERY W7 (terrain in title case, "none" lower): the magic levels cured (D43); the terrain's words kept by their guard
  with Create (D35 to D41), one ruling for the chair (Part 4).
- GALLERY W9 ("Click a tile..."): no longer printed. Met.
- GALLERY C4 (two "Forge your own"): both gone by the owner's word (X-12 (45)). Met; the reader's cure is struck by
  him (seating (xiii)).
- GALLERY C5 (a button with no word): every control on the list now carries a word or a spoken name (the like: D82).
  Met.
- GALLERY C6 ("shared" and "publish"): as W5.
- GALLERY O5 ("Surface"): D48. Cured.
- GALLERY R1 (small text): Part 2; nothing under the floor today (the "Forge your own" at 12 px is gone). Met.
- GALLERY R3 (no field label): D12, D15. Cured.
- COLLECTION W5 ("published"/"Share"; "The Most Alive Worlds"): the living-world collection is gone (seating (xiii));
  the empty line is held (D99). Held.
- COLLECTION W7: D90 to D92, D105. Cured.
- COLLECTION C4, S1 (no control under the empty line): held with D99; the draft drops the request it cannot serve.
- COLLECTION C6: as W5.
- COLLECTION R1 (12 px; 3.25 to 1): measured today at 14 and 16 px, 7.33 and 9.56 to 1; one label at 12 px at 390, at
  the floor (Part 2). Met.
- COLLECTION R2 ("Back to gallery" not looking pressable): a look, not a word: no ink changed by this seat; to the
  chair.
- SIGNED IN W5 ("unlisted" beside "public"): held (D31, D58, D79).
- SIGNED IN W10 ("Yours" over "My"): D30; D31 held.

## Part 4: rows for the chair (another's, or a ruling owed)

- D6, D33, D45: another file's words, already the one list's.
- D71, D72, D100, D101: the like's request and its error, GALLERY VISITOR 1's; "public" in them is a held word.
- D74, D76, D89: keys the visitor's page prints too; D89's capital ("Back to the Gallery") is for one ruling over both.
- D81: GALLERY VISITOR 1's "Readers say".
- D35 to D41: the terrain's words stand in title case on Create's form (`ConfigurationPanel.jsx`, STRICT C's) and in
  the Gallery's ticks, held equal by a guard; sentence case (and the pairs' second halves, the second pen's mark) is
  one ruling over both. The collections' titles and links already print them in sentence case (D91, D105).
- D65: "invitation" in the dismiss's spoken name is the store's word, ruled unchanged at T-45 2 (d); a draft for the
  chair: "Dismiss".
- D98: the collection page's failed read offers no act; a "Try again" is a control, not a word.
- D109: two files no page mounts.
- D74: "itself" earns nothing (the second pen); a key the visitor's page prints too.
- D93, D94: with them struck, a collection page's description for a search page (`setGalleryHubMeta`, which reads
  the line) would be empty; held with them.

## Part 4b: the chair's rulings of 08:59 UTC on 2026-12-16

Built: D31, D58, D63 (the chair's own line), D71, D74, D89, D93, D94, D95, D99, D100. Kept: D79, and D6, D33, D45,
D76, D81, D65 as they stand. D98, D109: named to the owner after release. D108: not the pass's. D35 to D41 with D91 and
D105: one ruling over Create and the Gallery, sentence case, built AFTER the seventh merge is taken in (its sha comes
from the chair), Create's options and the Gallery's `TERRAIN_LABELS` in one commit, the census holding them equal.

## Part 5: the second pen

One helper that wrote none of it read this table against sections C and E (the pass's file and the table alone,
read-only). It marked 18 rows. Each answered:

- D9 ("realms" over "campaigns"): KEPT as it stands. Unreached; what the doors open is the door's pass to prove.
- D16: TAKEN ("Sort settlements by").
- D26: TAKEN.
- D31 (held draft): TAKEN ("Only unlisted").
- D35, D37, D41 (strike the pair's second half): KEPT. The same words stand on Create's form (STRICT C's); cutting
  them here alone makes two names for one terrain. One ruling over both: Part 4.
- D48 ("Show only" is not a noun): KEPT, by C 9: the reader's need at the fold is to know the ticks narrow the list; a
  noun ("Features", the reader's offer) names nothing the six ticks share.
- D59, D70 (the ellipsis): TAKEN.
- D63 (held draft): TAKEN.
- D65 ("gallery invitation"): already in Part 4; the row stays KEPT by the ruling it names.
- D74 ("itself"): another's key; added to Part 4.
- D93, D94 (held drafts say the heading again): TAKEN (the drafts strike the lines).
- D95 (held draft): TAKEN in its shorter form; the pen's "says the campaign twice" kept as a reason to shorten.
- D108, D109 (kept but untested): TAKEN: marked U, unreached, and out of the kept count.
- Less true than as it stands: none, by the pen's read.
