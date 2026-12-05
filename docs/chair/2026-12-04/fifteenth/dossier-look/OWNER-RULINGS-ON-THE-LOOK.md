# Owner rulings on the dossier's look (DOSSIER-LOOK, 2026-12-05)

Every recorded owner removal, veto or ruling about how the dossier page looks, gathered so the register
redesign proposes none of the removed things again and keeps every ruled thing. Read from the decision
queue on the ledger branch (`git show origin/review-fixes-2026-07-08:docs/OWNER_DECISION_QUEUE.md`, "ODQ-L"),
`docs/UX_CONSOLIDATION_2026-10-30.md` ("UXC"), the design documents, `docs/chair/*`, the memory-estate
files on the ledger branch (`docs/archive/memory-estate/<file>`, "MEM") and code comments on this base
(e32398b0).

**Words** says whose sentence the row rests on: **OWNER** = the owner's own words, quoted; **BUILD** = a
builder's or the chair's sentence recording an order whose words are not quoted where it is recorded;
**INFERRED** = the attribution is read from context, not found stated.

## Removed: do not bring back

| Ruling | Date | What | Words | The words, where quoted | Where recorded |
|---|---|---|---|---|---|
| colophon | 2026-07-21 | The house colophon (seal, counterseal, motto) off the dossier foot; kept only on About and the PDF cover | BUILD | — | `src/components/OutputContainer.jsx` (the foot's comment); ledger `docs/DESIGN_W_ARMS.md` §9 |
| narrative band | 2026-07-21 | The narrative-layer pitch band only in the library, never on the draft dossier | BUILD | — | `src/components/OutputContainer.jsx` (the action band's comment) |
| overview cut | 2026-07-22 | Enforcement Ratio replaced by the Food Security band; the separate Food Deficit callout removed | BUILD | — | `src/components/new/tabs/OverviewTab.jsx` |
| seal text | 2026-07-18 | No text inside the house seal: no rim legend, motto, "SF" or field pellets | OWNER | "too many elements" | MEM `house-seal-identity-mark.md` |
| icon sweep | 2026-08-03 | Every icon that is not a logo removed (the Surveyor prompt excepted; legend-backed data marks ✦ kept) | OWNER | "remove ALL icons… that are not logos" | MEM `icon-sweep-lane-ic.md`; `src/components/primitives/IconsContext.js` |
| STRIP-1 | 2026-08-29 | The Map group and tab, and the living backdrop map wash | OWNER | "Leave no tab or trace of it" | ODQ-L §725.1; `OutputContainer.jsx` (TAB_GROUPS); `settlementDetail/SettlementDossierHero.jsx` |
| padlocks | 2026-09-17 | All padlocks (rows, history, NPCs); no sentence list under the Overview bars | OWNER | "remove the other padlocks" | ODQ-L §933; `NPCsTab.jsx`; `OverviewTab.jsx` |
| arrow veto | 2026-09-19 | No parchment slips behind the arrow's nav labels; the active-route plaque removed | OWNER | "revert it back to the way before with no parchment"; "remove that as well" | ODQ-L §934.11, §934.12 |
| X-5 / X-6 | 2026-10-30 | The DM Summary web tab; the Neighbours route | BUILD | — | UXC X-5, X-6 |
| X-37 | 2026-11-01 | Spatial Layout off the Overview | OWNER | "Remove the spatial layouts from the summary page" | UXC X-37 |
| X-38 | 2026-11-01 | Meta and routing sentences about the page | OWNER | "…remove them. We're going to do something better" | UXC X-38 |
| machinery | 2026-11-13 | The Power tab's point breakdown | OWNER | "show the ratings, never the machinery" | `src/components/new/tabs/PowerTab.jsx` |
| daily life button | 2026-11-22 | Daily Life's generate button; the page generates itself | OWNER | "remove the button prompt for Daily life" | `src/components/new/tabs/DailyLifeTab.jsx` |
| place, second paragraph | 2026-11-09 | The redundant second paragraph of "The place" | OWNER | "the second paragraph seems redundant" | `docs/chair/2026-11-09/OWNER-WORDS-DOSSIER-2026-11-09.md` |

## Ruled: keep

| Ruling | Date | What | Words | The words, where quoted | Where recorded |
|---|---|---|---|---|---|
| organic craft | 2026-07-17 | Manuscript grammar instead of boxes; no drop shadows; ornament rationed and seeded; taste veto on samples before any sweep | OWNER | "make it look like a $10,000 website" | `docs/DESIGN_ORGANIC_CRAFT.md` §3, §5, §9 |
| deep craft | 2026-07-18 | Page-by-page design; the kill-list ratchets (radius, shadow, rgba, tinted callouts) | OWNER (commission) / BUILD (ratchets) | "page by page, design it" | `docs/DESIGN_DEEP_CRAFT_PAGES.md`; `tests/design/deepCraftKillList.test.js` |
| C13 | 2026-07-18 | The AI register is slate, not violet | OWNER | "slate replaces violet, never removes the distinction" | `src/design/tokens.js` (the slate conversion note); MEM `c13-one-door-shipped.md` |
| Surveyor door | 2026-07-18 | One left-edge slate tab; its label only on hover or focus | INFERRED | "no text until hover" | `src/index.css` (`.sf-door-tab`) |
| header verbs | 2026-07-22 | Session, Export, Share and the rest in the Actions rail; the header keeps nav, identity and chips | BUILD | — | `settlementDetail/SettlementDossierHero.jsx`; `SettlementDetailActions.jsx` |
| power strata | 2026-07-22 | The Power tab in three strata | BUILD | — | `src/components/new/tabs/PowerTab.jsx` |
| protected delights | 2026-08-02 | The gold letter-circle avatar, the flags pill, "Simulated, not AI-generated.", the italic serif taglines, the painted art, the muted-gold register; the deckle edge parked until a sample | BUILD (recorded under an owner order) | "architect exhaustively…" | `docs/DESIGN_BOUND_BOOK.md` §6, §9 |
| arrow header | 2026-09-16 | The header is the owner's arrow painting | BUILD | — | `src/components/theme.js` (the CHROME note) |
| pinned footer | 2026-09-16 | Only the links row floats at the bottom; phones: bottom nav plus an in-flow footer | OWNER | "the footer should be the same way on every page" | `src/index.css`; `src/components/theme.js`; UXC X-34(c) |
| brand | 2026-09-19 | The painted plaque with the wax seal is the logo; Lora wherever the painting is not; Nunito for labels | OWNER (delegation) | "i leave it to your best judgement" | ODQ-L §934.17 |
| §934.21 | 2026-09-19 | A reason shared by a whole group said once; short-name lists in 3 / 2 / 1 columns by width | OWNER | "be in two or three columns to conserve space" | ODQ-L §934.21 |
| §934.23 | 2026-09-19 | Authored text never clamped on the dossier or the PDF | OWNER | "i approve" | ODQ-L §934.23 |
| §934.24 | 2026-09-19 | Type floors: phone prose ≥ 14 px, chrome ≥ 12 px; no gate refuses silently | OWNER | "i approve all of this" | ODQ-L §934.24 |
| §934.25 | 2026-09-19 | Three design laws: the dossier is a tome or scrolls ("rubrics not pills, rules not borders, never a dashboard"); the header is deliberately different and its idiom never extends downward; the arrow's nav order is fixed and never collapses into a menu | BUILD (recorded) | — | ODQ-L §934.25 |
| §934.26 | 2026-09-19 | Phone header: the arrow, logo and sign-in only; the bottom bar Create > Library, Compendium, Gallery, About; no Realm on phones | OWNER | "the arrow at the top for the phone should just contain the arrow with logo and sign in" | ODQ-L §934.26 and addenda |
| editor | 2026-09-19 | Edit pop-ups: the forge's brown ground with gold lettering and a still halo; the halo for the pop-up only, never a card | OWNER | "brown background and gold lettering"; "a slight glow… like a halo" | ODQ-L §934.36 addendum, §934.51 |
| X-15 | 2026-10-30 | The tab groups stay by data | OWNER | "my by data group is trying to keep the floor the same level" | UXC X-15 |
| X-16, X-17, X-19b, X-20 | 2026-10-30 | The block order within each page; tabs general to specific; search above the group strip; every name a link | OWNER (X-20) | "this is to be a one stop shop" | UXC X-16, X-17, X-19b, X-20 |
| X-12 | 2026-10-30 | Foundations second in Summary | BUILD | — | UXC X-12; `OutputContainer.jsx` (TAB_GROUPS) |
| X-7a/b | 2026-10-30 | War and Rumors always shown, with an "Available at launch" teaser | BUILD | — | UXC X-7a, X-7b |
| X-30 | 2026-11-01 | Institutions first, then Services | OWNER | "Put institutions first then services" | UXC X-30; `OutputContainer.jsx` (TAB_GROUPS) |
| X-32 / X-36 / X-39 | 2026-11-01 | Launch skin: a glossed purple ground (a sheen, never a shadow) with shimmering gold letters, also on purchase buttons and the AI pass button | OWNER | "purpleish hue just for distinction"; "Purple hue with gold lettering"; "a regal purple dark with a gloss and shimmering gold lettering" | UXC X-32, X-36, X-39; `src/design/tokens.js` (launchSkin) |
| X-41 | 2026-11-02 | One status tag per house, beside its name, none on its service links | OWNER | "just apply that vulnerable tag next to the name" | UXC X-41 |
| X-42 | 2026-11-02 | Circled "?" pills on section headers, plain words, the circle painted | OWNER | "don't make it meta" | UXC X-42; `src/components/primitives/InfoPill.jsx` |
| X-44 | 2026-11-02 | The flush rule: no gap between blocks, one hairline end to end, no page padding, nothing rounded or floating. "The coloured left accents stay" is the build's own sentence beside the owner's words | OWNER (space and line) / BUILD (accents) | "There's that space that now I think it's unnecessary" | UXC X-44 (line 239); `src/design/flush.js` |
| X-53 | 2026-11-03 | Exports outside the gallery purple and gold, with an "Available at launch" hover pill or a dark-overlay dialog | OWNER | "Every purple gold button should say what it is" | UXC X-53; `src/components/primitives/exportLaunchGate.js` |
| Crisis tab | 2026-11-03 | The Crisis tab only during a crisis, black with bold red, like the criminal tabs | OWNER | "black background with red bold coloring" | `docs/DESIGN_CRISIS_TAB.md`; `src/components/new/tabs/tabPalette.js` |
| frame law | 2026-11-07 | Never cut a section or heading because it is empty; nineteen sections at every size | OWNER | "I disagree with cutting anything because things are missing. Precisely because users can add or edit things later. The layout is what it is for a reason." | `docs/chair/2026-11-07/ODQ-934.105-DRAFT.md` |
| Connection row | 2026-11-07 / 09 | The institution card's contact row (title and name) links to the NPC card and opens on "Connection:" | OWNER | "Actually rather than contact… 'Connection:'" | `docs/chair/2026-11-09/OWNER-WORDS-DOSSIER-2026-11-09.md` |
| arrow sections | 2026-11-08 / 09 | The arrow's six sections evenly spaced between their red bindings; the plate centred by composition, the painting untouched | OWNER | "not equally spaced… can you do that" | `docs/chair/2026-11-08/` and `docs/chair/2026-11-09/` arrow records |
| criminal ruler card | 2026-11-20 | A criminal second ruler card in the black-and-red style, hidden with the other criminal material (build status not checked) | OWNER | "in the black and red font that we have" | `docs/chair/2026-11-20/content/seat/briefs/CAPTURE-MEASURE.md` |

## Superseded

| Ruling | Date | What | Superseded by |
|---|---|---|---|
| living backdrop | 2026-07-18 | The last-viewed town map as a 0.10 ink wash under the dossier | STRIP-1 (2026-08-29) |
| Map group | 2026-07-21 | Map as a fifth dossier tab group (W2 order c) | STRIP-1 (2026-08-29) |
| first flush sweep | 2026-07-22 | `marginBottom 0`, no parchment gap between cards | hardened by X-44 (2026-11-02) |
| X-7 | 2026-10-30 | War and Rumors hidden when empty | X-7a/b (always shown, with a teaser) |

## Not found

- The custom-content gold shimmer (`GOLD_TINT`, `sf-goldShimmer`, "§14"): no owner words or date found; it reads as a spec item.
- "The flags pill" is named only in `docs/DESIGN_BOUND_BOOK.md` §6; no component was found that it names.
- The 2026-07-21 and 07-22 walk ledgers and the 2026-10-03 "UI + PROSE RELEASE" words are in the off-repo kit and were not read.
