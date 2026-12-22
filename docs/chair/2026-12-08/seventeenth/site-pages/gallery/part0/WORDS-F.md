# The Gallery's words: the fragment beside the product (part 0)

> HISTORICAL (a closed seat's record of its day): its file and line addresses are of the tree it read, not of today's.

Written by `node docs/chair/2026-12-08/seventeenth/site-pages/gallery/tools/wordsTable.mjs` (run from the repository's root; no build, no browser). Do not edit by hand: change the
script's map and run it again.

Inputs: the fragments `/home/user/chair/docs/chair/2026-12-05/sixteenth/site-look-research/samples/gallery/gallery-new.html` ([L], listed, filter Town on) and `gallery-empty-new.html` ([E], empty); the
product's printed text `docs/chair/2026-12-08/seventeenth/site-pages/gallery/part0/text-{L,E,F}-{1440,390}.txt`; `src/copy/en.js` gallery keys; `src/data/sampleSettlements.js`;
`src/components/generate/FoundingWorlds.jsx`. Sources and line numbers otherwise from `part0/SOURCE.md` (tables g, h and the card
table). Rulings: `words/RULED-1.md` to `RULED-10.md` (rows that name the Gallery: RULED-1 G1, G3, G4 (as L10), G6, G2 for
the reactions; RULED-4 GL1; RULED-10 S1-S6 for "Size"). G5 (the footer) is in neither the fragments nor the capture.

How it pairs: the script reads every visible string of each fragment top to bottom (text, option, summary, button,
placeholder, alt, aria-label); each filter group is one row (its head and its values; each fragment draws the groups
twice, phone fold and side column); card strings are stand-in data and pair as KINDS (alt, name, meta, facts, maker,
figures, Share), not by value. The pairing is a small HAND-WRITTEN MAP in the script (`PAIR`: fragment kind -> product
string, source, ruling row). The mark is computed from it: a ruling row governs -> RULED (the ruled words hold, whatever
either side prints); no product string -> SAMPLE-NEW; identical (for a card kind: the same kind of line) -> SAME; else
THE PRODUCT'S. GONE = a product line in the capture that no paired fragment string accounts for (F, the filtered page
with nothing found, is read against the listed drawing, which is the filtered page with results), plus four card lines
from SOURCE's card table that the capture's stubs do not show. The product's strings are the source's (base) words;
the capture prints the group heads and the eyebrow in capitals by CSS.

Two notes the table carries: the product's CARD prints terrain differently from its FILTER ("Riverside" / "River" on
the card, "River Valley" on the filter; SOURCE g4), and it prints the VOTE COUNT TWICE (badge over the picture, and
the vote button). Two rows are marked THE PRODUCT'S though the product's line is not newer, only different and unruled
(the head "Cultural tradition" against "Culture"; the tabs' spoken name): they are flagged UNRULED DIFFERENCE.

Marks: SAME 21, RULED 7, THE PRODUCT'S 2, SAMPLE-NEW 7, GONE 13.

| Fragment string | Product string (base) | Mark | Row/source |
|---|---|---|---|
| [L E] Gallery | Gallery | SAME | en.js:1047 gallery.pageTitle; printed L1440, L390, E1440, E390, F1440, F390 |
| [L E] Settlements other DMs have shared. Browse for inspiration; click a tile to read the full dossier. | Settlements other DMs have shared. Click a tile to read its dossier. | RULED | RULED-1 G1; en.js:1048 gallery.pageSubtitle; printed L1440, L390, E1440, E390, F1440, F390; the ruled words are the product's line; the fragment still prints the old one ("Browse for inspiration; … the full dossier") |
| [L E] Forge your own | Forge your own | SAME | en.js:1049 gallery.forgeYourOwn; printed L1440, L390, E1440, E390, F1440, F390; GalleryPage.jsx:42-48 |
| [L E] Gallery _(aria-label)_ | Gallery view | THE PRODUCT'S | role=group aria-label, GalleryPage.jsx:175-184; Segmented.jsx:36-37; not in the capture (spoken name, placeholder or alt); UNRULED DIFFERENCE, not newer: fragment `nav aria-label="Gallery"`, product `role=group aria-label="Gallery view"` (e2e pageProof.js:304-305 selects by it) |
| [L E] Settlements | Settlements | SAME | GalleryPage.jsx:175-205; printed L1440, L390, E1440, E390, F1440, F390 |
| [L E] Maps | Maps | SAME | GalleryPage.jsx:175-205; printed L1440, L390, E1440, E390, F1440, F390 |
| [L E] Campaigns | Campaigns | SAME | GalleryPage.jsx:175-205; printed L1440, L390, E1440, E390, F1440, F390 |
| [L E] Search settlements _(visually hidden label)_ | Search settlements | SAME | aria-label, GalleryTopbar.jsx:38-61 (its `<label>` has no text); not in the capture (spoken name, placeholder or alt) |
| [L E] Search settlements _(placeholder)_ | Search settlements | SAME | placeholder, GalleryTopbar.jsx:38-61; not in the capture (spoken name, placeholder or alt) |
| [L E] Sort settlements _(visually hidden label)_ | Sort settlements | SAME | aria-label, GalleryTopbar.jsx:63-79; not in the capture (spoken name, placeholder or alt) |
| [L E] Most relevant; Most alive; Top voted; Most viewed; Most discussed; Newest; Recently updated; Population: high to low; Population: low to high; A-Z | Most relevant; Most alive; Top voted; Most viewed; Most discussed; Newest; Recently updated; Population: high to low; Population: low to high; A-Z | SAME | lib/gallery.js:30-42 (read from the capture); printed L1440, L390, E1440, E390, F1440, F390 |
| [L E] Filters | Filters | SAME | BottomSheet trigger + count badge, GalleryFilterShell.jsx:79-100; printed L1440, L390, E1440, E390, F1440, F390; phone only in both |
| [L E] Size: Thorpe, Hamlet, Village, Town, City, Metropolis | Size: Thorpe, Hamlet, Village, Town, City, Metropolis | RULED | RULED-10 §2 "The size", S1-S6 ("Size" on … the Gallery's filter); GallerySidebar.jsx:21-42,80-95; labels SOURCE g4; head uppercase by CSS; printed L1440, E1440, F1440; ticked in the drawing: Town (L); drawn twice in each fragment (phone fold, side column): one row |
| [L E] Terrain: Plains / Farmland, Forest / Woodland, Rolling Hills, River Valley, Coastal, Mountain, Desert / Arid | Terrain: Plains / Farmland, Rolling Hills, Forest / Woodland, River Valley, Coastal, Mountain, Desert / Arid | SAME | GallerySidebar.jsx:21-42,80-95; labels SOURCE g4; head uppercase by CSS; printed L1440, E1440, F1440; same words, ORDER DIFFERS (the fragment takes Create's order); drawn twice in each fragment (phone fold, side column): one row |
| [L E] Cultural tradition: Germanic-inspired, Latin-inspired, Celtic-inspired, Arabic-inspired, Norse-inspired, Slavic-inspired, East-Asian-inspired, Mesoamerican-inspired, South-Asian-inspired, Steppe-inspired, Greek-inspired | Culture: Germanic-inspired, Latin-inspired, Celtic-inspired, Arabic-inspired, Norse-inspired, Slavic-inspired, East-Asian-inspired, Mesoamerican-inspired, South-Asian-inspired, Steppe-inspired, Greek-inspired | THE PRODUCT'S | GallerySidebar.jsx:21-42,80-95; labels SOURCE g4; head uppercase by CSS; printed L1440, E1440, F1440; UNRULED DIFFERENCE in the head, not newer: the fragment takes Create's label ("Cultural tradition", samples/gallery/WORDS.md kind b), the product prints "Culture"; group position: fragment 3, product 4; drawn twice in each fragment (phone fold, side column): one row |
| [L E] Magic: None, Low, Medium, High | Magic: None, Low, Medium, High | SAME | GallerySidebar.jsx:21-42,80-95; labels SOURCE g4; head uppercase by CSS; printed L1440, E1440, F1440; group position: fragment 4, product 3; the product's DOM text is lowercase ("none", "low"), capitalised by CSS (SOURCE g4); drawn twice in each fragment (phone fold, side column): one row |
| [L E] Prosperity: Struggling, Poor, Moderate, Comfortable, Prosperous, Wealthy | Prosperity: Struggling, Poor, Moderate, Comfortable, Prosperous, Wealthy | SAME | GallerySidebar.jsx:21-42,80-95; labels SOURCE g4; head uppercase by CSS; printed L1440, E1440, F1440; drawn twice in each fragment (phone fold, side column): one row |
| [L E] Surface: Importable, Has patron deity, Has image, Has comments, Curated only, Featured only | Surface: Importable, Has patron deity, Has image, Has comments, Curated only, Featured only | SAME | literals GallerySidebar.jsx:98-103; head uppercase by CSS; printed L1440, E1440, F1440; drawn twice in each fragment (phone fold, side column): one row |
| [L E] Filters _(aria-label)_ | Filters | SAME | desk h2, GalleryFilterShell.jsx:113-115; printed L1440, L390, E1440, E390, F1440, F390; the product's visible desk heading becomes the column's landmark name (`aside aria-label`) in the fragment |
| [L] Filters: Town | (nothing) | RULED | RULED-1 G6; ruled: "Filters: Town, with \"Clear all\" as its own button"; the fragment prints that form. The product prints no such line |
| [L] Clear all | Clear | RULED | RULED-1 G6; ghost Button, shown only when a filter is on, GalleryFilterShell.jsx:86-95,116-125; phone aria-label "Clear all N active filters"; not in the capture; the ruled words "Clear all" hold; the product prints "Clear" |
| [L] 2 public settlements | N public settlements / 1 public settlement | SAME | GalleryTopbar.jsx:98; printed L1440, L390, E1440, E390, F1440, F390 |
| [L] ALT: A painting of a typical town, not of Dunham itself. / A painting of a typical town, not of Mossgate itself. | A painting of a typical {tier}, not of {name} itself. | SAME | en.js:1045 gallery.stockImageAlt; not in the capture (spoken name, placeholder or alt); GalleryImage.jsx:19-50; the product's picture is a `<button>` "Open <name>"; stand-in data: paired as a kind, not by value |
| [L] NAME: Dunham / Mossgate | <name> (h3 in a ghost Button) | SAME | GalleryCard.jsx:141-166; printed L1440, L390; fragment: a link `<a href>`; product: a button (no card control is an `<a>`); stand-in data: paired as a kind, not by value |
| [L] META: Town · River Valley / Town · Coastal | Town / 2,392 pop. / Riverside (capture: "Town / 141 pop. / River") | RULED | RULED-1 G3; GalleryCard.jsx:43-47,167-173; printed L1440, L390; ruled "Town, River Valley"; the fragment still prints the mid dot. TERRAIN PRINTS TWO WAYS in the product: the card prints human(item.terrain) ("Riverside", "Plains", "Hills"; GalleryCard.jsx:46,167), the filter prints "River Valley", "Plains / Farmland", "Rolling Hills" (SOURCE g4). The fragment uses the filter's word on the card. The population figure is GONE (below); stand-in data: paired as a kind, not by value |
| [L] FACTS: Merchant Council, Low Magic, River Fish / Coastal trade, Merchant guilds, Religious authority | tags, each its own chip: e.g. "Elder Council" "High Magic" "Camel Herds" | SAME | governmentType, "<magic> magic", stability, primaryResource, tags[] (≤5), GalleryCard.jsx:48-54,191-207; printed L1440, L390; same items; the fragment joins them with commas on one line; stand-in data: paired as a kind, not by value |
| [L] MAKER: by Keeper of Maps | (nothing) | SAMPLE-NEW | (b) printed by another tab: "by {author_name}", GalleryCampaigns.jsx:272. The product's list card names no maker; 2 cards drawn, 1 with a maker line (the other stands for a maker with no public name); stand-in data: paired as a kind, not by value |
| [L] FIGURES: 0 votes, 12 views, 0 comments / 2 votes, 36 views, 0 comments | "N votes" (vote button) · "N views" · "N comments" | SAME | VoteButton.jsx:29; GalleryCard.jsx:211-230; galleryUtils.js:129-132; printed L1440, L390; VOTES PRINT TWICE in the product: the gold badge over the picture (GalleryCard.jsx:101) and the vote button's text; the fragment prints them once, as text in one comma line, with no vote control. Views/comments have no singular ("1 views"); stand-in data: paired as a kind, not by value |
| [L] SHARE: Share | Share | SAME | ghost Button, title "Share this dossier"; "Copied" after, GalleryCard.jsx:39-42,219-226; printed L1440, L390; stand-in data: paired as a kind, not by value |
| [E] No public dossiers yet. | (nothing) | SAMPLE-NEW | the key exists, never printed: en.js:1051 gallery.emptyTitle "No public dossiers yet." (SOURCE h) |
| [E] H2: Founding Worlds | (nothing) | SAMPLE-NEW | (b) printed by Create: FoundingWorlds.jsx:130 |
| [E] PROSE: Start somewhere already alive. Fork one of these curated settlements into your own draft: no two the same, all deterministic from their seed. | (nothing) | RULED | RULED-1 G4 (as L10); ruled "Fork one of these curated settlements into your own draft, all deterministic from their seed."; the fragment prints the old line. Create already prints the ruled words (FoundingWorlds.jsx:133) |
| [E] ALT: A village of the kind Cnocby is / A town of the kind Mossgate is / A city of the kind Black Crag is | (nothing) | SAMPLE-NEW | (b) Create: SampleCard.jsx:37 "A {tier} of the kind {name} is"; stand-in data: paired as a kind, not by value |
| [E] NAME: Cnocby / Mossgate / Black Crag | (nothing) | SAMPLE-NEW | (b) Create: data/sampleSettlements.js; stand-in data: paired as a kind, not by value |
| [E] META: Village · Mountain / Town · Coastal / City · Mountain | (nothing) | RULED | RULED-1 G3 (by its form); the same "Tier · Terrain" form G3 rules to "Village, Mountain" |
| [E] TEASER: A mountain village on a through road, where the good timber has been cut faster than it can grow back, and the farms, the common grazing and the mill keep the place. / A harbour town with docks and a harbour master, where the merchant guilds and the religious authorities both hold power. / A mountain city built on iron, where the merchant guilds hold power and the mines now give up too little ore. | (nothing) | SAMPLE-NEW | (b) Create: data/sampleSettlements.js teasers; each the same as Create's teaser |
| [E] VISIT: Visit Cnocby / Visit Mossgate / Visit Black Crag | (nothing) | SAMPLE-NEW | (b) Create: SampleCard.jsx:91 "Visit {name}" ("Visiting…" while it forks) |
| _(not in the fragment)_ | From the community [FROM THE COMMUNITY] | GONE | en.js:1046 gallery.eyebrow; uppercase by CSS; printed L1440, L390, E1440, E390, F1440, F390; the eyebrow; no ruling row |
| _(not in the fragment)_ | "N votes" [N votes (gold badge over the picture)] | GONE | GalleryCard.jsx:101; printed L1440, L390; the first of the vote count's two printings |
| _(not in the fragment)_ | updatedAt \|\| publishedAt, e.g. "Dec 8, 2026" [Nov 1, 2026 (card date)] | GONE | GalleryCard.jsx:211-230; printed L1440, L390 |
| _(not in the fragment)_ | N public settlements [0 public settlements (empty page)] | GONE | GalleryTopbar.jsx:98; printed E1440, E390; the empty drawing cuts the count |
| _(not in the fragment)_ | Be the first to publish one. A shared dossier gets its own page that anyone can find. | GONE | en.js:1052 gallery.emptyBody; printed E1440, E390; RULED-4 GL1 ruled these very words; the drawing drops the line |
| _(not in the fragment)_ | × (aria-label "Dismiss the gallery invitation") [×] | GONE | GalleryList.jsx:178-182; printed E1440, E390 |
| _(not in the fragment)_ | No settlements match your filters. | GONE | en.js:1053 gallery.emptyFilteredBody; printed F1440, F390; state not drawn (filtered, nothing found) |
| _(not in the fragment)_ | Clear filters | GONE | en.js:1054 gallery.clearFilters; GalleryList.jsx:186-193; printed F1440, F390; state not drawn (filtered, nothing found) |
| _(not in the fragment)_ | Forge your own [Forge your own (second printing, in the invitation box)] | GONE | primary Button, GalleryList.jsx:195-201; printed E1440, E390; the drawing keeps one gold action, in the head |
| _(not in the fragment)_ | Town / 2,392 pop. / Riverside [141 pop. (population in the card meta)] | GONE | GalleryCard.jsx:43-47; printed L1440, L390; printed by the capture; the drawing's meta has no population |
| _(not in the fragment)_ | item.description [(description, 2-line clamp)] | GONE | GalleryCard.jsx:174-190; not in the capture; when the listing has one; the capture's stubs have none |
| _(not in the fragment)_ | e.g. "Worth exploring" 3 [(reactions, top 3 with a count)] | GONE | GalleryReactionChips.jsx:63-92; data/galleryReactionVocab.js:22-27; not in the capture; when a listing has reactions; RULED-1 G2 rules the names |
| _(not in the fragment)_ | "Living world 72" [(Living world N)] | GONE | AlivenessBadge.jsx at the base, lines 66 to 92; not in the capture; only when stamped |

## SAMPLE-NEW rows

- [L] card:maker: by Keeper of Maps
- [E] No public dossiers yet.
- [E] fw:h2: Founding Worlds
- [E] fw:alt: A village of the kind Cnocby is / A town of the kind Mossgate is / A city of the kind Black Crag is
- [E] fw:name: Cnocby / Mossgate / Black Crag
- [E] fw:teaser: A mountain village on a through road, where the good timber has been cut faster than it can grow back, and the farms, the common grazing and the mill keep the place. / A harbour town with docks and a harbour master, where the merchant guilds and the religious authorities both hold power. / A mountain city built on iron, where the merchant guilds hold power and the mines now give up too little ore.
- [E] fw:visit: Visit Cnocby / Visit Mossgate / Visit Black Crag

## GONE rows

- FROM THE COMMUNITY (L1440, L390, E1440, E390, F1440, F390)
- N votes (gold badge over the picture) (L1440, L390)
- Nov 1, 2026 (card date) (L1440, L390)
- 0 public settlements (empty page) (E1440, E390)
- Be the first to publish one. A shared dossier gets its own page that anyone can find. (E1440, E390)
- × (E1440, E390)
- No settlements match your filters. (F1440, F390)
- Clear filters (F1440, F390)
- Forge your own (second printing, in the invitation box) (E1440, E390)
- 141 pop. (population in the card meta) (L1440, L390)
- (description, 2-line clamp) (conditional; not in the capture)
- (reactions, top 3 with a count) (conditional; not in the capture)
- (Living world N) (conditional; not in the capture)
