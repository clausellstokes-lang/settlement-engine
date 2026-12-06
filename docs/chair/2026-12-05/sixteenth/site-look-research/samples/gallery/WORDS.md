# WORDS: sample 5, the Gallery, the public frame, the players' link, the footer's line, the notice

Counts are the study's machine count (anatomy regex over `document.body.innerText`, whole page with header and footer; a closed fold's contents are not counted). Kind: (a) printed today on this page; (b) printed today by another page, named; (c) NEW. Struck = cut. Source paths are in `/home/user/wt/third-join/src`.

## Totals (whole page, machine count)

| Page | 1440 old | 1440 new | 390 old | 390 new | Brief target |
|---|---|---|---|---|---|
| Gallery, listed (filter Town on) | 224 | 125 | 169 | 112 | ~208 |
| Gallery, empty | 146 | 203 | 91 | 196 | none |
| Public frame (Dunham) | 499 | 504 | 498 | 503 | ~472 |
| Public frame, maker with no public name | 499 | 502 | 498 | 501 | ~472 |
| Players' link (picked, with header) | 467 | 471 | 466 | 470 | ~456 |
| Players' link, plain (alt/) | 467 | 467 | 466 | 467 | ~456 |
| Notice, product's sentence (picked) | 207 | 246 | 206 | 245 | second notice ≤30 |
| Notice, road sentence (alt/) | 207 | 234 | 206 | 233 | second notice ≤30 |

The listed Gallery is not like for like: today's capture has six stub cards and the filter values open; the sample shows the state after choosing Town (two cards) with five of six folds closed. The footer line adds 6 words to every new page (Search, Ctrl, K, The, Portability, Covenant). The dossier is untouched; most of the frame and players' words are its own.

## The footer line (every page)

| Today | Sample | Kind |
|---|---|---|
| | Search (Ctrl+K) | (c) NEW. The palette is opened by Ctrl/Cmd+K today (CommandPaletteHost.jsx:22), nothing prints the shortcut |
| Pricing · Feedback & support · Terms · Privacy | Pricing · Feedback & support · Terms · Privacy | (a) copy/footer.js:29-44 |
| | The Portability Covenant | (b) printed by /covenant, CovenantPage.jsx:25 |
| Guide · Roadmap | Guide · Roadmap | (a) |
| © 2026 SettlementForge · Simulated, not AI-generated. | same | (a), protected, untouched |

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
| TIER | SETTLEMENT | (b) the size heading of sample 4; Create calls the same control "Population" (ConfigurationPanel.jsx:308) |
| Thorpe … Metropolis | same | (a) |
| TERRAIN: Plains, Hills, Forest, Riverside, Coastal, Mountain, Desert (7 words) | TERRAIN: Plains / Farmland, Forest / Woodland, Rolling Hills, River Valley, Coastal, Mountain, Desert / Arid (12) | (b) Create's names, ConfigurationPanel.jsx:363-373 |
| CULTURE: Germanic … Greek (13) | CULTURAL TRADITION: Germanic-inspired … Greek-inspired (11) | (b) Create, ConfigurationPanel.jsx:378; cultureProfiles.js:60-503 |
| MAGIC, PROSPERITY, SURFACE and values | same (folded) | (a) |
| | Filters: Town · Clear all | (c) NEW line form. "Clear all" is in source only as an aria-label (GalleryFilterShell.jsx:90); today's printed word is "Clear" |
| 6 public settlements | 2 public settlements | (a) form |
| ~~0 votes~~ (card corner, before the name) | | cut: the figure is printed twice today |
| Dunham | Dunham | (a) |
| Town / 2.4k Pop / River | Town · River Valley | (a)/(b) the terrain in Create's name |
| Merchant Council · Low Magic · River Fish | Merchant Council, Low Magic, River Fish | (a) |
| | by QuietCartographer418 | (b) "by {author_name}", GalleryCampaigns.jsx:272; the name is the form in migration 075 line 110 |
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
| Town / 2.4k Population / Riverside / Shared Nov 1, 2026 | SETTLEMENT Town · POPULATION 2,392 · TERRAIN River Valley · SHARED Nov 1, 2026 by QuietCartographer418 | labels: "Settlement" (b) sample 4's heading; "Population" (b) ConfigurationPanel.jsx:308; "Terrain" (b) ConfigurationPanel.jsx:363; "Shared" (a). "2,392" (a) printed in the dossier; "by name" (b) as above |
| ~~No public creator description was added.~~ | | cut (6) |
| Forge your own | same | (a) |
| ~~0~~ (vote button, unlabeled) | Upvote | (a) in source as the button's spoken name, "Upvote (N votes)", VoteButton.jsx:9,18; not printed |
| 12 views · ~~0 comments~~ | 0 votes, 12 views | (a) forms; the comment count is said once, in Comments |
| Share · Report | same | (a) |
| six reactions | same | (a) |
| Comments ~~0~~ | Comments | (a) GalleryComments.jsx:255 |
| Sign in to comment. Anyone can read the discussion. · No comments yet. | same | (a) GalleryComments.jsx:282 |

No-name form (alt): the Shared line reads "Nov 1, 2026" alone (publicIdentity.js prints a name only with opt-in).

## Players' link

| Today | Sample | Kind |
|---|---|---|
| Dunham | same | (a) |
| Shared with the players by A game master. This link is private; the town is not listed in the gallery through it. (22) | Shared with the players by QuietCartographer418. This link is private; the town is not listed in the gallery through it. (20) | (a) PartyLinkView.jsx:42-43; "A game master" is the study's stub name, the sample shows a public name |
| | Report | (b) the public frame |

Plain form (alt/): header hidden; adds kicker "SettlementForge" (a, the shell's brand) and "Forge your own" (b, frame) at the end; the footer stays.

## Notice for a dead address

| Today | Sample (picked) | Kind |
|---|---|---|
| (nothing: the Create page shows with no notice) | NO SUCH PAGE | (a) in source, en.js:550 rubric, not printed in the built site |
| | There is no page at /no-such-page, so this is the Create page instead. The address may be mistyped, or the link that sent you here may have gone stale. (29) | (a) in source, en.js:551-553; NotFoundNotice.jsx:41-50 |
| | Close | (a) en.js:47 |

Notice total 33 words, over the ≤30 budget.

Second notice (alt/), wholly NEW, 21 words:

| Sample (alt) | Kind |
|---|---|
| NO SUCH PAGE | (a) as above |
| No road leads to /no-such-page. The address may be mistyped, or the link may have gone stale. (17) | (c) NEW |
| Close | (a) |

## Every NEW word (kind c)

- Footer: "Search", "(Ctrl+K)".
- Gallery: the line form "Filters: Town" with "Clear all" (both words exist in source, not in that form, not printed).
- Notice, alt only: "No road leads to /no-such-page. The address may be mistyped, or the link may have gone stale."
