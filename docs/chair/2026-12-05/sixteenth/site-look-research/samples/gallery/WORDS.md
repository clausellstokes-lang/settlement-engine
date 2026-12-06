# WORDS: sample 5, the Gallery, the public frame, the players' link, the footer's line, the notice

Counts are the study's machine count (anatomy regex over `document.body.innerText`, whole page with header and footer; a closed fold's contents are not counted). Kind: (a) printed today on this page; (b) printed today by another page, named; (c) NEW. Struck = cut. Source paths are in `/home/user/wt/third-join/src`.

## Totals (whole page, machine count)

Second pass (2026-12-06): old / first cut / second pass. Counts are the same on the wash and on the sheet.

| Page | 1440 old | 1440 first cut | 1440 second | 390 old | 390 first cut | 390 second | Brief target |
|---|---|---|---|---|---|---|---|
| Gallery, listed (filter Town on) | 224 | 125 | 127 | 169 | 112 | 112 | ~208 |
| Gallery, empty | 146 | 203 | 203 | 91 | 196 | 194 | none |
| Public frame (Dunham) | 499 | 504 | 500 | 498 | 503 | 497 | ~472 |
| Public frame, maker with no public name | 499 | 502 | 496 | 498 | 501 | 493 | ~472 |
| Players' link (picked, with header) | 467 | 471 | 473 | 466 | 470 | 470 | ~456 |
| Players' link, plain (alt/) | 467 | 467 | 469 | 466 | 467 | 467 | ~456 |
| Notice, product's sentence cut by four words (picked) | 207 | 246 | 242 | 206 | 245 | 239 | second notice ≤30 |
| Notice, road sentence (alt/) | 207 | 234 | 234 | 206 | 233 | 231 | second notice ≤30 |

The listed Gallery is not like for like: today's capture has six stub cards and the filter values open; the sample shows the state after choosing Town (two cards) with five of six folds closed. The footer line adds 6 words to every new page at 1440 (Search, Ctrl, K, The, Portability, Covenant) and 4 on a phone, where the shortcut is not printed (order 4). The maker's name now counts 3 words (Keeper of Maps) where the handle counted 1. The dossier is untouched; most of the frame and players' words are its own.

## The footer line (every page)

| Today | Sample | Kind |
|---|---|---|
| | Search (Ctrl+K) at 1440; Search alone at 390 (order 4) | (c) NEW, ruled on. The palette is opened by Ctrl/Cmd+K today (CommandPaletteHost.jsx:22), nothing prints the shortcut |
| Pricing · Feedback & support · Terms · Privacy | Pricing · Feedback & support · Terms · Privacy | (a) copy/footer.js:29-44 |
| | The Portability Covenant | (b) printed by /covenant, CovenantPage.jsx:25 |
| Guide · Roadmap | Guide · Roadmap | (a) |
| © 2026 SettlementForge · Simulated, not AI-generated. | © 2026 SettlementForge · Simulated from constraints. | changed by THE OWNER'S ORDER of 2026-12-06 (nothing says "not AI"), which re-opens the mark he had protected. The pick is (b): "simulated from constraints" is printed today by Pricing and by the Terms. Alternative: the mark cut, the line "© 2026 SettlementForge" alone. His veto. The sample's pictures are not retaken |

## Gallery, listed

| Today | Sample | Kind |
|---|---|---|
| ~~FROM THE COMMUNITY~~ | | cut |
| Gallery | Gallery | (a) |
| Settlements other DMs have shared. Browse for inspiration; click a tile to read the full dossier. | same | (a) en.js:1057 |
| Forge your own | Forge your own | (a) en.js:1059 |
| Settlements · Maps · Campaigns | same | (a) |
| (search field, placeholder) | Search settlements · Sort settlements (field labels, read by the count) | (a) in source as placeholder and aria-label, GalleryTopbar.jsx:41,45,66 |
| ~~Filters~~ (heading of the filter column) | | cut; on a phone "Filters" stays as the button |
| TIER | SIZE | the chair's one name for the size (order 1); Create today labels the same control "Population" (ConfigurationPanel.jsx:308) |
| Thorpe … Metropolis | same | (a) |
| TERRAIN: Plains, Hills, Forest, Riverside, Coastal, Mountain, Desert (7 words) | TERRAIN: Plains / Farmland, Forest / Woodland, Rolling Hills, River Valley, Coastal, Mountain, Desert / Arid (12) | (b) Create's options as printed, ConfigurationPanel.jsx:366-372 (order 8; unchanged from the first cut) |
| CULTURE: Germanic … Greek (13) | CULTURAL TRADITION: Germanic-inspired … Greek-inspired (11) | (b) Create, ConfigurationPanel.jsx:378, 382-384; data/cultureProfiles.js:60-503 (order 8; unchanged) |
| MAGIC, PROSPERITY, SURFACE and values | same (folded) | (a) |
| | Filters: Town · Clear all | (c) NEW line form. "Clear all" is in source only as an aria-label (GalleryFilterShell.jsx:90); today's printed word is "Clear" |
| 6 public settlements | 2 public settlements | (a) form |
| ~~0 votes~~ (card corner, before the name) | | cut: the figure is printed twice today |
| Dunham | Dunham | (a) |
| Town / 2.4k Pop / River | Town · River Valley | (a)/(b) the terrain in Create's name |
| Merchant Council · Low Magic · River Fish | Merchant Council, Low Magic, River Fish | (a) |
| | by Keeper of Maps | (b) "by {author_name}", GalleryCampaigns.jsx:272. The name stands for a public name the maker has chosen (order 6); it is the name the product's own tests give a gallery author (tests/components/gallery/galleryCampaignsTab.test.jsx:97) |
| ~~0~~ · 12 views · 0 comments | 0 votes, 12 views, 0 comments | (a) "N votes" GalleryCard.jsx:101; the bare figure gains its noun |
| Share | Share | (a) |
| ~~Nov 1, 2026~~ | | cut from the card (the date stays on the frame) |

## Gallery, empty

| Today | Sample | Kind |
|---|---|---|
| ~~0 public settlements~~ | | cut |
| | No public dossiers yet. | (a) in source, en.js:1061, not printed in today's build |
| ~~Be the first to publish one. Every shared dossier becomes a permanent page anyone can find.~~ ~~×~~ | | cut (16 words) |
| ~~Forge your own~~ (second printing) | | cut; one gold action stays in the head |
| | Founding Worlds | (b) Create page, FoundingWorlds.jsx:130 |
| | Start somewhere already alive. Fork one of these curated settlements into your own draft: no two the same, all deterministic from their seed. | (b) Create page, FoundingWorlds.jsx:133 |
| | Cnocby · Village · Mountain · teaser · Visit Cnocby (and Mossgate, Black Crag) | (b) Create page, sampleSettlements.js:65-163, FoundingWorlds.jsx:169; the three tag lines Create prints under each teaser are left out |

## Public frame

| Today | Sample | Kind |
|---|---|---|
| Back to gallery | same | (a) |
| Dunham | same | (a) |
| ~~Town / 2.4k Population / Riverside /~~ Shared Nov 1, 2026 | Shared Nov 1, 2026 by Keeper of Maps | size, population and terrain cut (order 2: the dossier's bar prints them just below); "Shared" and the date (a); "by name" (b) as above. First cut's rows SETTLEMENT / POPULATION / TERRAIN are gone |
| ~~No public creator description was added.~~ | | cut (6) |
| Forge your own | same | (a) |
| ~~0~~ (vote button, unlabeled) | Upvote | (a) in source as the button's spoken name, "Upvote (N votes)", VoteButton.jsx:9,18; not printed |
| 12 views · ~~0 comments~~ | 0 votes, 12 views | (a) forms; the comment count is said once, in Comments |
| Share · Report | same | (a) |
| six reactions | same | (a) |
| Comments ~~0~~ | Comments | (a) GalleryComments.jsx:255 |
| Sign in to comment. Anyone can read the discussion. · No comments yet. | same | (a) GalleryComments.jsx:282 |

No-name form (frame-noname, for a maker who has chosen none): the line reads "Shared Nov 1, 2026" alone (publicIdentity.js prints a name only with opt-in).

## Players' link

| Today | Sample | Kind |
|---|---|---|
| Dunham | same | (a) |
| Shared with the players by A game master. This link is private; the town is not listed in the gallery through it. (22) | Shared with the players by Keeper of Maps. This link is private; the town is not listed in the gallery through it. (22) | (a) PartyLinkView.jsx:42-43; "A game master" is the study's stub name, the sample shows a chosen public name |
| | Report | (b) the public frame |

Plain form (alt/): header hidden; adds kicker "SettlementForge" (a, the shell's brand) and "Forge your own" (b, frame) at the end; the footer stays.

## Notice for a dead address

| Today | Sample (picked) | Kind |
|---|---|---|
| (nothing: the Create page shows with no notice) | NO SUCH PAGE | (a) in source, en.js:550 rubric, not printed in the built site |
| | There is no page at /no-such-page, so this is the Create page instead. The address may be mistyped, or the link ~~that sent you here~~ may have gone stale. (25) | (a) in source, en.js:551-553, cut by four words (order 5); NotFoundNotice.jsx:41-50 |
| | Close | (a) en.js:47 |

Notice total 29 words (was 33), inside the ≤30 budget.

Second notice (alt/), wholly NEW, 21 words:

| Sample (alt) | Kind |
|---|---|
| NO SUCH PAGE | (a) as above |
| No road leads to /no-such-page. The address may be mistyped, or the link may have gone stale. (17) | (c) NEW |
| Close | (a) |

## Every NEW word (kind c)

- Footer: "Search", "(Ctrl+K)" (the shortcut at desk width only). Both ruled on (accepted, order 4).
- Second pass adds no new word. "Size" is the chair's ruled name (order 1).
- Gallery: the line form "Filters: Town" with "Clear all" (both words exist in source, not in that form, not printed).
- Notice, alt only: "No road leads to /no-such-page. The address may be mistyped, or the link may have gone stale."
