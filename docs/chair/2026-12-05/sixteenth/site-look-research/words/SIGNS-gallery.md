# RULE A on the Gallery sample: the lines that carry a sign

SITE-WORDS 1, 2026-12-06T15:48Z. The sample's new column (`samples/gallery/WORDS.md`: the Gallery, the public frame, the players' link, the footer's line, the notice) read against the rules' list. Today's words from the join, 209acefc40. A line with no sign is not listed.

| # | Today (file:line) | Sample | New | Sign | Why |
|---|---|---|---|---|---|
| 1 | "Settlements other DMs have shared. Browse for inspiration; click a tile to read the full dossier." (`src/copy/en.js:1057`) | the same | Settlements other DMs have shared. Click a tile to read its dossier. | W3 | "Browse for inspiration" is stock sales wording and tells the reader nothing the page does not show |
| 2 | Reaction names: "A world worth walking", "Finely wrought", "Steeped in history", "I'd run a campaign here", "The map speaks", "True to life" (`src/data/galleryReactionVocab.js:22-27`) | the same | Worth exploring / Well made / Rich history / I'd run a campaign here / Good map / Believable | W3 | stock praise words (the chair marked them). "I'd run a campaign here" is particular to our subject and kept. Five labels NEW (c). The stored keys (`worth_walking` and the rest) do not change: only `label` does, so no saved reaction moves (CONFIRMED: keys and labels are separate fields at `:22-27`) |
| 3 | Card meta "Town / 2.4k Pop / River" | "Town · River Valley" | Town, River Valley | A8 | a mid dot between meta items |
| 4 | Empty state (sample): "Start somewhere already alive. Fork one of these curated settlements into your own draft: no two the same, all deterministic from their seed." (`src/components/generate/FoundingWorlds.jsx:133`) | the same, kind (b) | Fork one of these curated settlements into your own draft, all deterministic from their seed. | A13, W5 | as the Create sample cut it: "no two the same" is a claim with no source behind a colon, and the first sentence carries no point |
| 5 | Footer: "© 2026 SettlementForge · Simulated, not AI-generated." (`LegalRibbonRow.jsx:171-173`) | "© 2026 SettlementForge · Simulated from constraints." | © 2026 SettlementForge. Simulated from constraints. | A8 | the mid dot joins two meta items. The words are rule B's pick (NOT-AI.md row 1); only the joint changes. The link row's separators ("Pricing · Feedback & support · ...") are navigation and stay |
| 6 | Filter line (sample): "Filters: Town · Clear all" | the same | Filters: Town, with "Clear all" as its own button | A8 | a mid dot between a state and an action |

Lines read and found clean: "No public dossiers yet."; "Shared Nov 1, 2026 by Keeper of Maps"; "0 votes, 12 views, 0 comments"; "Sign in to comment. Anyone can read the discussion."; "No comments yet."; "Shared with the players by Keeper of Maps. This link is private; the town is not listed in the gallery through it."; the notice "There is no page at /no-such-page, so this is the Create page instead. The address may be mistyped, or the link may have gone stale."; "Search (Ctrl+K)".

## Devices, before and after (Table E)

| Page | Ours today | After | Peers: class 1; weighted; all alike |
|---|---|---|---|
| Gallery listed (browse, house/51) | 1 | 0 (row 1's stock phrase; PLAUSIBLE) | 1; 2; 2 |
| Public frame (share, house/52) | 7 | about 2 (five stock reaction names go; "I'd run a campaign here" and one more stay; by hand, PLAUSIBLE) | none; 0; 0.5 |

The frame stays above its peers by about two; both kept devices are about our subject. The frame's other words are the dossier's own, outside this pass.

NEW words: the five reaction names of row 2.
