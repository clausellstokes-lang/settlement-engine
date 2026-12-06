# The census of pledges, under rule C

SITE-WORDS 4, 2026-12-06T16:58Z. The product's words were read on the release's join, 209acefc40. Rule C is
`WORDS-RULES.md`, section 7. Nothing here is applied to the product. Every row is the owner's to veto first:
name its row. CONFIRMED means read in the code at the named file and line. The rest is PLAUSIBLE and says so.

## 0. Ten things the code does not keep, first

| Row | The line today | What the code does |
|---|---|---|
| PC1 | "You can generate and save settlements without ever making an account. Your worlds live in your browser" (`src/components/legal/CovenantPage.jsx:31-33`) | A visitor with no account cannot save. The Save button opens sign-in instead (`src/components/generate/SaveToLibraryButton.jsx:4-7`, `:76-81`). The landing says the same: "Sign in free to keep your towns in your Library." (`src/copy/landing.js:111`). The covenant's own test checks only the page's text (`tests/components/covenantClaimsParity.test.js`, "the no-account claim matches…") |
| PC3 | "Import that file back into this browser, another machine, or a fresh account." (`CovenantPage.jsx:41`) | Import is on the Account page, so it needs an account, and it adds records "under this account" up to the free saves left (`src/components/account/AccountDataPrivacySection.jsx:409`, the preview's "the first {remainingSlots} will be imported and the rest skipped") |
| PC4 | "Bind any settlement into a PDF dossier to keep, print, or hand across the table." (`CovenantPage.jsx:42`) | A free account has no PDF export (`src/config/pricing.js:256`, `pdfExport: false`). A PDF comes with Cartographer (`:276`) or for $2.99 a settlement (`:318-319`). The test checks only that the PDF file exists |
| PC5 | "What you remove is removed. We do not keep a shadow copy to win you back." (`CovenantPage.jsx:48-49`) | A deleted save is a deleted row (`src/lib/saves.js:858-865`). A deleted account is a soft deletion with "a hashed identity shell" after a grace window (`supabase/functions/_shared/accountDeletionCleanup.ts:9-10`; `account-deletion-worker/index.ts:45`, 7 days unless set). The Privacy page itself says some records are kept (`src/components/legal/PrivacyPage.jsx:113`). The test checks only that a delete function exists |
| C3-c, C3-m | "No change can happen without leaving a receipt." and "Each operation carries a receipt reference" (`src/components/howto/AboutManifesto.jsx:245-246`) | 115 of the 158 registered operations list no receipt (RULED-2, 1.1) |
| GL1 | "Every shared dossier becomes a permanent page anyone can find." (the Gallery's empty state, `src/copy/en.js:1062`) | The owner of a listing can remove it from the gallery (`src/components/gallery/GalleryDetail.jsx:189`) |
| RN1 | "Your country lives on its own clock now, and it will not pause its year to wait for you." (`src/copy/en.js:1004`, printed by `src/components/guidance/SurveyorNote.jsx`, PLAUSIBLE) | Nothing runs while a realm is closed. On reopening, the weeks since the last advance are run, 26 at most (RULED-1, P2, `src/store/campaignAdvanceSession.js:1399-1471`) |
| CL1 | "Reminder: settlements themselves never use credits, only the optional narrative refinement layer does." (the `credit_low` mail, `src/lib/emailTemplates.js:112-113`; `supabase/functions/send-email/index.ts:120`) | The Surveyor's tasks spend credits too, among them "Construct a settlement from intent" (`src/copy/pricingPage.js`, `taskMenu.tasks`). Tabled in `PAGE-account-2.md` |
| SH1 | "It stays the same for as long as this settlement exists, and it always shows your latest changes." (the share panel, `src/components/ShareToGallery.jsx:704`; the Guide's RF21, `src/components/HowToUse.jsx:435`) | The link changes when it is rotated (the same panel). It shows the town as last saved each time it is opened (`supabase/migrations/215_party_link_live_stamp.sql:17-18`, `:120-139`). An open page updates only when "Update open pages live" is on (`:4-9`) |
| LN1 | "The Narrative Layer never invents facts." (`src/copy/landing.js:146`) | The product checks AI output for changes to canon and reports "Hard violations. Canon was directly compromised." (`src/components/primitives/AiOverlayViolations.jsx:152`). An AI pass can propose a fact the engine does not hold |

## 1. The scan and its counts

The pattern (case ignored): promise, covenant, guarantee, pledge, bounty, never, always, forever, permanent,
cannot, can never, will not, will never, won't, ever, for as long as, for life, lifetime, yours to keep, no
matter. Over `src/copy`, `src/components`, `src/lib/seo.js`, `src/lib/emailTemplates.js`,
`supabase/functions/send-email/index.ts`, `index.html` and `public`.

| Step | Lines |
|---|---|
| Hits | 2,760 |
| Binary files (pictures, film) | 62 |
| Vendor code and the embedded map app (`public/map/`), `.d.ts`, the third-party notices | 303 |
| Code comments | 1,812 |
| Left: code identifiers (`Promise.all`, `covenantProseStyle`) | 116 |
| Left: lines shaped like prose | 467 |
| Of those, printed lines (read by hand; comment bodies and code dropped) | about 200, PLAUSIBLE by hand |
| Of those, pledges (they speak of us or the product, and assure) | 102 rows below, some printed on several pages |

READ WHOLE, beside the pattern: `CovenantPage.jsx`, `BountyPage.jsx`, `HallCovenant.jsx`, the printed part of
`FoundersHallPage.jsx`, `src/copy/pricingPage.js`, `src/copy/landing.js`, `src/copy/support.js`, About's band 3
and band 6 (`AboutManifesto.jsx:226-267`, `:376-393`). The reading found two pledges the pattern misses:
the Covenant's heading "Your world is yours" and the Hall's "Every letter is read." (`RequestChairLetter.jsx:101`).

MY READING OF "A PLEDGE", HIS TO VETO. A printed line is a pledge when it assures the reader about our conduct
or the product's conduct over time: privacy, money, data, ownership, permanence, trust. A line that states a
rule of the simulation ("a Core entry always generates", `src/components/compendium/CatalogTabs.jsx:337`), what
one press of a control does ("This cannot be undone.", "Never mind"), or an error, is not a pledge. About 85
printed hits are of that kind (class R, counted, not tabled). Lines on the operator's own screens (`src/components/admin/`,
"The user can never read this note.") are 6, counted apart. The simulated world's words (heralds, daily life,
a town's own text) are not ours.

### Pledges by class and by page

| Page | P | X | T | D | L | G | Rows |
|---|---|---|---|---|---|---|---|
| About (band 3, band 6's X-1b, the header, the tick diagram) | 10 | 14 | 1 | 1 | | | 26 |
| The Portability Covenant | 5 | 3 | | | | | 8 |
| The Contradiction Bounty | 1 | 5 | | | | | 6 |
| The Founders' Hall and the founders' lines on other pages | 6 | 5 | | | | 5 | 16 |
| Pricing and the purchase modal (section 6, PU1) | | | 7 | 1 | | | 8 |
| The landing | 1 | 2 | | 1 | | | 4 |
| The Guide and the share panel | 1 | | | | | | 1 |
| Gallery, Realm, dossier, Compendium, Roadmap, search descriptions | 9 | 9 | | | | | 18 |
| The legal pages (listed only) | | | | | 9 | | 9 |
| Account (tabled in `PAGE-account-2.md`) | 6 | | | | | | 6 |
| **All** | **39** | **38** | **8** | **3** | **9** | **5** | **102** |

Table G (section 5.1) adds 8 rows for the owner. Each repeats a line counted above. The D rows: C2-c, the
landing's AI note (`landing.js:153`) and Pricing's "Every optional AI feature reads and proposes; only the
deterministic engine writes canon." (`src/copy/en.js:580`, RULED-1, B2). All three stay.

The counts are by row and by hand. A line printed on several pages is one row.

## 2. Surface 1: About's covenant band, folded into "How it works"

Today: band 3 is 519 words (RULED-2 left 462). After the fold, band 3 is gone and band 4 grows by 112 words.
The page loses 407 words against RULED-2's form. The heading pin `tests/ui/aboutManifesto.test.jsx:45` holds
"The covenant"; `src/lib/aboutMapping.js` keeps copies of the band headings.

### 2.1 Each line

| Row | Today (as RULED-2 left it) | Class | New | Proof | What band 4 already says |
|---|---|---|---|---|---|
| C-e | Structural promises (eyebrow) | X | cut (RULED-2) | | |
| C-h | The covenant | X | cut; the band folds | | band 4's heading stays |
| C-0 | Each promise below names a thing the architecture cannot do, the mechanism that forbids it, and a receipt you can open. | X | cut | | |
| C1-c | The same seed can never yield a different world. | X | cut | | said by C1-m |
| C1-m | Every change flows through one deterministic tick, with no hidden re-roll, so the same seed and the same history give the same world. | P | Every change flows through one deterministic tick, so the same seed and the same history give the same world. | the replay of C1-r | M-c says the tick; this sentence is the fact once |
| C1-r | The landing page forges the exact same town ({Cnocby}) every time, and a drift-gated replay test fails the build if that town ever changes. You can run it yourself at the bottom of this page. | P | The landing's town, {Cnocby}, is forged from a fixed seed, and a test fails the build if it comes out different. You can forge it yourself at the bottom of this page. | CONFIRMED: `tests/build/landingFixtureFreshness.test.js` re-runs the derivation at the committed seed and compares the bytes; the demo is `ForgeExactDemo` (`AboutManifesto.jsx:390`) | |
| C2-c | The AI can never write to your world's canon. | D, as a fact | cut here | the fact is band 5's "only the deterministic engine writes to canon" (AI-1 as RULED-2 keeps it) | |
| C2-m | Canon changes are made only by the deterministic engine, through a registry of named operations. The AI reads that state and proposes prose; it has no operation that commits to canon. | P | Canon changes are made only by the deterministic engine, through {158} named operations. | count: `compendiumData.generated.js:89`; the AI's part is band 5 | |
| C2-r, C3-r | Every one of the {158} registered operations is published with its class and scope in the operation registry. / The same registry shows, for each operation, whether it leaves a receipt and whether it can be undone. | P | The operation registry lists each one with its class and scope, whether it leaves a receipt, and whether it can be undone. | `src/components/compendium/RegistryHubs.jsx:126` prints "no receipt" beside each that has none | two lines made one |
| C3-c | No change can happen without leaving a receipt. | X | cut | the registry does not keep it (section 0) | |
| C3-m | Each operation carries a receipt reference and, where it is reversible, an undo token. The chronicle that writes itself is derived from those receipts, so it can only ever say what the simulation actually did. | X | cut | as C3-c | M9 says what each tick writes |
| C4-c | Your world can never be locked inside this tool. | X | cut | | |
| C4-m | Worlds export as print-ready PDFs, virtual-tabletop maps, and structured data. Exports you download are yours permanently. If you cancel, your saved settlements are not deleted out from under you. | P | Any account can download its saved settlements and campaigns as one JSON file from the Account page, and import it again. A settlement's PDF, map images and tabletop tokens come with Cartographer, or for $2.99 a settlement. | export with no tier check: `AccountDataPrivacySection.jsx:220-247`; import: `:256-330`; the bundle: `src/copy/en.js:1651`, `pricing.js:318-319`; Cartographer: `pricing.js:276-277` | |
| C4-r | Downgrade retention is pinned to the database itself: saved settlements stay retrievable for {3} months after a downgrade (source: migration 023). The whole promise is published as the Portability Covenant, and every line of it is bound to the capability that keeps it. | T | cut from About. The term is Pricing's (row PR5) | | |
| C5-c | The engine can never resolve a named character's fate. | X | cut | | said by C5-m |
| C5-m | The simulation moves world-level state: economies, institutions, the powers and who holds them. It deliberately stops at the threshold of a named person's story, which is yours to tell. | P | The simulation moves world-level state: economies, institutions, the powers and who holds them. It stops at a named person's story, which is yours to tell. | the rule is recorded as law 1, "NEVER-KILL / DM-SOVEREIGN" (`src/domain/certification/subsystemRowsPeople.js:562`); a battle moves counts (`src/domain/spatial/armyTransit.js:26`). The kernel's enforcement: PLAUSIBLE, not read | |
| C5-r | Even when a settlement dies, the engine records that its last residents disperse with their fates unresolved. It kills no named character, a rule the lifecycle kernel enforces. | X | cut | the record of dispersal was not found in `src/domain` (searched "disperse", "fates unresolved"); the rest is C5-m | |
| C6-c | The maps can never show a world the engine doesn't hold. | X | cut | | |
| C6-m | Every map renders from the same simulated state as the dossier. The engraved plates are drawn from the town's real geometry: no invented distances, no decorative places that don't exist in the data. | P | Every map renders from the same simulated state as the dossier, and the engraved plates are drawn from the town's own geometry. | PLAUSIBLE: the renderer was not read. The chair or a builder proves it, or it is cut | |
| C6-r | The landing's frozen map plates are drift-gated replays …; the plate test fails the build if a plate stops matching the town it claims to show. Browse the live data in the Compendium. | X | cut | the plate test was not found by name | the Compendium link is in band 6 |
| C-1 | Built and run by one person. The economics that keep that promise keepable are laid out plainly on the Founders page and in pricing. | LISTED | the first sentence LISTED for the owner, unchanged. The second is a pledge: cut | | |
| M-d | the label "every change, its receipt" | X | cut the label; "the ledger" stays | as C3-c | |
| M-a | One deterministic tick: your constraints feed a single kernel; every change lands in the ledger with its receipt; the same seed always yields the same result. | P | One deterministic tick: your constraints feed a single kernel, and the same seed gives the same result. | as C1-r | |
| M-c | Your seed, your constraints, and the prior state feed one deterministic tick. Every change it makes lands in the ledger with its receipt. Nothing else touches the world. | P | Your seed, your constraints and the prior state feed one deterministic tick. | the cut sentences: C3-c; "Nothing else touches the world" is a pledge | |
| AB-s | the header's line: "A deterministic world simulator, and the architecture that makes its promises structural." (`src/components/about/AboutWhatThisIs.jsx:43`) | X | A deterministic world simulator, and how it works. (c) | | |

### 2.2 The folded band, whole

Heading kept: "One tick, in dependency order" (M-h). The diagram and its caption first, as today.

| Today (band 3 as RULED-2 left it, then band 4's opening) | Words | New (band 4's opening) | Words |
|---|---|---|---|
| The covenant. Each promise below names a thing the architecture cannot do, the mechanism that forbids it, and a receipt you can open. The same seed can never yield a different world. Every change flows through one deterministic tick, with no hidden re-roll, so the same seed and the same history give the same world. The landing page forges the exact same town ({Cnocby}) every time, and a drift-gated replay test fails the build if that town ever changes. You can run it yourself at the bottom of this page. The AI can never write to your world's canon. Canon changes are made only by the deterministic engine … It kills no named character, a rule the lifecycle kernel enforces. The maps can never show a world the engine doesn't hold. … Browse the live data in the Compendium. Built and run by one person. The economics … in pricing. | 462 | (caption) Your seed, your constraints and the prior state feed one deterministic tick. / Every change flows through one deterministic tick, so the same seed and the same history give the same world. The landing's town, {Cnocby}, is forged from a fixed seed, and a test fails the build if it comes out different. You can forge it yourself at the bottom of this page. / Canon changes are made only by the deterministic engine, through {158} named operations. The operation registry lists each one with its class and scope, whether it leaves a receipt, and whether it can be undone. / Any account can download its saved settlements and campaigns as one JSON file from the Account page, and import it again. A settlement's PDF, map images and tabletop tokens come with Cartographer, or for $2.99 a settlement. / The simulation moves world-level state: economies, institutions, the powers and who holds them. It stops at a named person's story, which is yours to tell. / Every map renders from the same simulated state as the dossier, and the engraved plates are drawn from the town's own geometry. / Built and run by one person. (LISTED) | 168 after the caption, so 112 more than band 4 had |

The band's mechanism paragraphs (M1 to M9) follow as RULED-2 gives them. Signs in the new lines: none
(read against the list: no W1, no stock word, no "never", no long dash).

## 3. Surface 2: the Portability Covenant (`/covenant`), 414 words in the file, about 300 printed

| Row | Today | Class | Fact kept, and where it is already said |
|---|---|---|---|
| PC0 | eyebrow "Your world is yours"; title "The Portability Covenant"; subtitle "A world you build here is yours to keep, to carry, and to leave with." | X | none |
| PC1 | It begins on your device: "You can generate and save settlements without ever making an account. … Nothing here holds your worlds hostage to a login." | P | Forging needs no account, up to a Town: the landing (`landing.js:46`, `:74`) and Pricing's question (`pricingPage.js:186`). SAVING without an account is false (section 0) and is cut |
| PC2 | "Export every settlement and campaign you own as a single JSON file, any time, from your account." | P | Account page, "Export my data" (`AccountDataPrivacySection.jsx`, the export block). Proof: `covenantClaimsParity.test.js`, the executed round-trip |
| PC3 | "Import that file back into this browser, another machine, or a fresh account. A world that leaves can return." | P | Account page, "Import my data", which says "Imported records are added under this account" (`:409`). Proof: the same test's import arm. "into this browser" is cut (section 0) |
| PC4 | "Bind any settlement into a PDF dossier to keep, print, or hand across the table." | P | Pricing's bundle and the dossier's buy (`pricingPage.js:76-77`). "any settlement" is cut (section 0) |
| PC5 | Delete means gone: "You can delete your settlements and campaigns, or ask to close your account entirely. What you remove is removed. We do not keep a shadow copy to win you back." | P, and X | the first sentence is the Account page's "Delete content" and "Delete my account", with its grace window (`AccountDataPrivacySection.jsx:620-621`). The rest is cut: the code keeps an identity shell and some records (section 0) |
| PC6 | No lock-in: "The simulation is deterministic: a saved world rebuilds the same way, every time. Your data is not a hostage and your history is not a trade secret. If a receipt ever fails to trace, that is a bug we want to hear about. See the Contradiction Bounty." | X | the determinism is About's (2.2) |
| PC7 | "Build a world worth keeping. It will always be yours to keep." | X | none |

THE TWO FORMS.

(a) KEPT, as "Your data" at `/your-data`, a list: "Forge a settlement with no account, up to a Town. / With an
account, download your saved settlements and campaigns as one JSON file, and import that file into any account.
/ Buy a settlement's PDF and export bundle for $2.99, or have it with Cartographer. / Delete your saved
settlements and campaigns, or ask to delete your account. An account is deleted after a short grace window,
during which Customer Support can stop it." About 75 words.

(b) RETIRED. Each fact is already printed where a person uses it: the Account page's "Data and privacy" section
holds export, import and both deletions; the landing and Pricing hold the no-account forge; Pricing holds the PDF.
About's fold (2.2) gives the export in one sentence.

THE PICK: (b). The page's only content beyond those facts is the pledge, and two of its five capability lines
say more than the code does. A sixth page that repeats the Account page has to be kept in step with it; the
covenant drifted from the code exactly that way. The test that binds the claims stays as the proof (rule C.9):
its executed arms (the export round-trip, the import validator) stay, and its page-text arms move to the Account
section's words. A builder's work, named, not done.

THE DOORS, today and after:

| Door | Today | After (b) |
|---|---|---|
| About, C4-r (`AboutManifesto.jsx:252`) | "published as the Portability Covenant" | cut (2.1) |
| The Terms, "Your content" (`src/components/legal/TermsPage.jsx:101-103`) | a link, with "Every promise on that page is bound to…" | LISTED for his legal review (row L1); the redirect keeps the link working until then |
| The route (`src/lib/routes.js:130`) | `/covenant`, "Portability Covenant" | a redirect to `/account` for a signed-in reader, else `/pricing` (the builder's choice of target; the redirect pattern of `/compare/chatgpt`, `routes.js:149-152`) |
| The search description (`src/lib/seo.js:103`) | "… and delete means gone." | removed with the route |
| The sitemap (`public/sitemap.xml:131`), the prerender list (`tests/build/prerenderRoutes.test.js`) | listed | removed |

## 4. Surface 3: the Contradiction Bounty (`/bounty`), 384 words in the file

| Row | Today | Class |
|---|---|---|
| BY0 | eyebrow "A standing invitation"; title "The Contradiction Bounty"; subtitle "Find a receipt that doesn't trace. Tell us." | X |
| BY1 | "This world is built on one promise: nothing it states is left unexplained. Every event has a cause, every figure a source, every consequence a receipt …" | X: the receipts are not all there (section 0) |
| BY2 | "So we invite you to try to break that promise." and the list of three things to send | X |
| BY3 | "Tell us what you were looking at, and send it from the feedback button inside that town." | P: kept, moved |
| BY4 | "Write to our support inbox with the details above. We read every one. Finding the world in a contradiction is not a failure of the tool. It is exactly the thing we most want to know." | X: "We read every one" is a pledge no code proves |
| BY5 | "A world that can be checked is a world you can trust at the table." | X |

THE FORM: retired. The page names no reward. ONE LINE KEPT, in About's closing band, where the page already
asks a reader to inspect the engine (row X-1b):

| Row | Today (as RULED-2 left it) | New | Proof |
|---|---|---|---|
| X-1b | Open the Compendium and read the catalogs the engine renders from its own registries. If you find a fact this world states that does not trace back to a cause, send it through the contradiction bounty. The ownership terms are on the pricing page, and you are never charged for a task that produced nothing. | Open the Compendium and read the catalogs the engine renders from its own registries. If a fact in a town has no cause you can follow, tell us with Send feedback while the town is open, or write to Customer Support. The terms of a purchase are on the pricing page. | the button: `src/components/FeedbackWidget.jsx:132` ("Send feedback"); the footer opens it (`src/components/footer/LegalRibbonRow.jsx:155`); the address: `SUPPORT_EMAIL`, `src/copy/support.js:14-16`. The failed-task term is Pricing's (PR3). PLAUSIBLE: that the widget shows on a town's page; the code shows it is opened from the footer of every page |

Words: About's close goes from 55 (RULED-2) to 47. The bounty page's printed words, about 270, go.

THE DOORS: About's close (`AboutManifesto.jsx:384-387`, rewritten above); the Covenant's last section (retired
with it); the route `src/lib/routes.js:131` (a redirect to `/about#` the close band's anchor); `src/lib/seo.js:104`;
`public/sitemap.xml:136`; the prerender list. The pin `tests/components/bountyPageWords.test.jsx` holds BY3's
sentence on this page: it moves with the line.

## 5. Surface 4: the Founders' Hall's covenant

The design's law stands: a chair is given by invitation and is not sold, and no line speaks of a price
(`tests/components/foundersHallPage.test.jsx`). The words below follow FQ9 as `RULED-3.md` gives it, so the same
fact reads the same way on every page.

| Row | File and line | Today | Class | New |
|---|---|---|---|---|
| HC0 | `HallCovenant.jsx:36` (h2) | The covenant | X | The chairs (c) |
| HC1 | `HallCovenant.jsx:39-42` | There are {30} chairs in this Hall, and there will never be more. Every one of them is given, never sold. A chair is held by one founder, permanently: the line that reads "Seat IX" beside a name is a sentence that will not change. | P, G | The Hall has {30} chairs. They are given by invitation and are not for sale. Each is held by one founder. |
| HC2 | `HallCovenant.jsx:45-47` | A founder holds everything Cartographer runs, for as long as SettlementForge runs. No renewal, no tier to climb back up, nothing to keep paying for. | P, G | A founder has the paid Cartographer tier's features, with no renewal. |
| HC3 | `HallCovenant.jsx:49-52` | Chairs are offered by invitation. They cannot be bought, traded, inherited, or transferred, and a founder is shown by the name they chose to be shown by, never by their account. | P | A founder is shown only by the display name they chose. |
| HC4 | `FoundersHallPage.jsx:177-178` | No chair has been taken yet. The Hall opens with its covenant, and the first name will be written into it by invitation. | X | No chair has been taken yet. |
| HC5 | `ChairDrawer.jsx:121-122` | A chair is held by one founder, permanently. Nothing on this plate is shown without its holder's consent. | P | Nothing on this plate is shown without its holder's consent. (the first sentence is HC1's) |
| HC6 | `RequestChairLetter.jsx:100-101` | Chairs are few and invitations are rare. A letter may not be answered with a chair. Every letter is read. | X | A letter may not be answered with a chair. |
| HC7 | `RequestChairLetter.jsx:106-108` | Your letter is in. There is nothing to track and nothing more to do. If a chair is ever offered, it will come to you. | X | Your letter is in. There is nothing to track. |
| HC8 | Pricing's founders block, `pricingPage.js:60` | Everything Cartographer runs, for as long as SettlementForge runs. {seats} chairs, all by invitation. | G | The paid Cartographer tier's features, with no renewal. {seats} chairs, given by invitation. |
| HC9 | `pricingPage.js:62`; `src/components/pricing/FounderTile.jsx:162` | A chair is given, never sold. / Thirty chairs, given by invitation and never sold. | P | The chairs are not for sale. / {seats} chairs, given by invitation. |
| HC10 | `FounderTile.jsx:160`; `src/copy/en.js:645`, `:705`, `:1576` | A chair is a place in the credits, for as long as SettlementForge runs. (and its three variants) | X | A chair is a place in the credits. (en.js:645 and :705 PLAUSIBLY print nowhere: the public tier lists drop an invitation-only tier, `pricing.js:284-290`) |
| HC11 | `pricingPage.js:178` (FQ's Pricing twin) and `en.js:1845` (FQ9) | … have never been for sale. A chair is a place in the credits for as long as SettlementForge runs … | G | FQ9 as RULED-3 gives it, on both pages |
| HC12 | `src/copy/landing.js:305` | {seats} chairs in the Founders' Hall, given and never sold. Everything Cartographer runs, for as long as SettlementForge runs. | G | {seats} chairs in the Founders' Hall, given by invitation. The paid Cartographer tier's features, with no renewal. |
| HC13 | `en.js:1553`, `:1575`; `src/lib/seo.js:89` | … given by invitation and never sold … | P | … given by invitation … |
| HC14 | `en.js:649`, `:707` (PLAUSIBLY unprinted) | Everything in Cartographer, forever | G | Everything in Cartographer, with no renewal |
| HC15 | `src/components/primitives/FounderBadge.jsx:45` (hover text) | Founder Lifetime supporter | G | Founder (his: "Lifetime" is a product name some holders may know) |

Proof for every New line: `src/config/pricing.js:284-310` (no Stripe price; `billing: 'lifetime'`; the
Cartographer features; 30 chairs), `src/lib/founderSeats.js:31` (`FOUNDER_SEAT_CAP = 30`), `src/lib/foundersHall.js:147`,
`:170` (the display name). Pins that hold today's words: `tests/components/foundersHallPage.test.jsx`, the test
"THE ABOLISHED SENTENCES ARE GONE…" asserts "given, never sold" and "transferred"; the test "EXPECTATION
HONESTY…" asserts "every letter is read". The builder changes them with the words, on his word.

### 5.1 TABLE G, FOR THE OWNER: what was given

New words do not take back what a person was told. The old line still binds for whoever has it. These forms are
for new readers.

| Row | The line | Who was told it | What the code or config holds | The form for a new reader |
|---|---|---|---|---|
| G1 | "There will never be more [chairs]"; "held by one founder, permanently"; "everything Cartographer runs, for as long as SettlementForge runs. No renewal" (`HallCovenant.jsx:39-47`; the Terms, `TermsPage.jsx:133-147`) | a founder seated while it was printed | 30 chairs; Cartographer's features; `billing: 'lifetime'`; 30 credits once (`pricing.js:284-310`) | HC1, HC2 |
| G2 | The Founder's mail: "one of the first 30 supporters"; "Your Founder Lifetime seat is permanent: Cartographer-tier access, unlimited saves, all current and future expansion packs"; "the Founder badge on every dossier"; "A direct line to the dev lives in Discord" (`emailTemplates.js:122-135`; `send-email/index.ts:128-141`) | anyone who received it. No code sends it (RULED-3, 1.1); whether it was ever sent is his fact | no expansion pack in the config; the badge is a tier feature (`founderBadge: true`) | cut whole (RULED-3) |
| G3 | "Purchased credits never expire." (`pricingPage.js:83`, `:174`; `PurchaseModal.jsx:354`; `en.js:664`) | a buyer of a credit pack | a pack grant carries no expiry (`supabase/functions/stripe-webhook/index.ts:164`, `grantCredits` with `expiresAt` null; null means never, `supabase/migrations/007_credit_ledger.sql:43`) | Credits you buy in a pack do not expire. (T, PR2) |
| G4 | "The artifact is yours: it downloads, it prints, and it survives cancellation. No account required." (`pricingPage.js:77`); "yours to keep even while frozen" (`src/components/settlements/SettlementCard.jsx:513`) | a buyer of a settlement's bundle | no account needed (`pricing.js:328`); the right is not tier state, and the retention purge spares a settlement that holds it (`supabase/migrations/165_purge_spares_paid_entitlements.sql:7-20`); the Terms tie it to the saved settlement (`TermsPage.jsx:173`) | The bundle is tied to the saved settlement, not to a plan. No account is needed to buy it. (T, PR1) |
| G5 | "Your Library keeps the free tier's {3} saves active; settlements beyond that stay retrievable for {3} months after downgrade … then they are removed. Canceling stops the living simulation service, never your ownership of what you exported." (`pricingPage.js:170`) | a Cartographer subscriber | 3 active saves (`pricing.js:248`); `RETENTION_MONTHS` (`src/config/entitlementLadder.js:243`); the daily purge (`supabase/migrations/024_billing_retention_and_atomic_mutations.sql:410`, `:449-452`) | T, PR5 |
| G6 | "You are never charged for a failed task. A run that produces nothing refunds its credits automatically." (`pricingPage.js:112`, `:182`) | anyone who ran a credit task | a failed task calls `refund_credits` (`supabase/functions/construct-settlement/index.ts:362`, `ai-analyst/index.ts:395`, and the others); a refund that itself fails is reported with a note to contact support (`src/lib/ai.js:266-275`) | T, PR3 |
| G7 | "Any size, free forever." (`en.js:1565`); the Free tier's price line "forever" (`en.js:586`, `src/components/pricing/PricingTierCards.jsx`) | anyone who made a free account | `billing: 'forever'` is a label (`pricing.js:246`) | Free (the price), and "Any size, free." |
| G8 | the dossier PDF bought with a free account: "keeps a saved settlement's PDF" (the Guide, Q8, RULED-2) | a buyer | as G4 | as G4 |

## 6. The terms of a sale (class T): one sentence each, the same words on every page

| Row | The term | One sentence | Kept on | Lost from | Proof |
|---|---|---|---|---|---|
| PR1 | what a bundle gives | $2.99 buys one settlement's export bundle. It is tied to the saved settlement, not to a plan, and needs no account. | Pricing (bundle) | Pricing's Q&A "Exports you bought are yours" | G4 |
| PR2 | credits | Credits you buy in a pack do not expire. Monthly Cartographer credits arrive with each cycle. | Pricing (packs and its question); the purchase modal | `en.js:1128` (PLAUSIBLY unprinted) | G3. Whether monthly credits expire: PLAUSIBLE, not read (`stripe-webhook/index.ts:510`) |
| PR3 | a failed run | A task that fails refunds its credits automatically. | Pricing (task menu and its question) | About (X-1b) | G6 |
| PR4 | tax | The price on this page is the price at checkout, before tax. | Pricing (RULED-1, P1) | | his word of 2026-12-06 |
| PR5 | saved work when a subscription ends | When a subscription ends, {3} saves stay active and the rest stay read-only for {3} months, then they are removed. | Pricing (its question); the retention mail with its date | About (C4-m, C4-r) | G5 |
| PR6 | what an advance costs | (unchanged; not a pledge) | | | |
| PR7 | the engine and the tiers | "The engine itself is never tier-gated." (`pricingPage.js:125`) | | cut (RULED-1, P6) | |

## 7. The rows already ruled that kept a pledge, ruled again here

| Row | Ruled form | Under rule C |
|---|---|---|
| About C-h, C-0, C1-c to C6-c, C4-m, C4-r, C5-r, C-1 | RULED-2 | section 2.1 |
| About X-1b | RULED-2 | section 4 |
| Pricing P1 (`pricingPage.js` band1) | "… before tax." | kept (PR4) |
| Pricing P4 (`:77`) | "It is yours to keep. No account required." | "yours to keep" is on the list: PR1 instead |
| Pricing `:83`, `:174` | not ruled | PR2 |
| Pricing `:112`, `:182` | not ruled | PR3; `:182`'s second sentence stays: "If the core generation succeeds but an optional polish step fails, you keep the result you paid for." PLAUSIBLE, not traced |
| Pricing P6 (`:125`) | second sentence cut | stands |
| Pricing `:170` | not ruled | PR5. Cut: "Downloaded artifacts survive anything we do." and "Canceling stops the living simulation service, never your ownership of what you exported." |
| Pricing `:178` | not ruled | HC11 |
| The Guide RF21 (`HowToUse.jsx:435`) and the share panel (`ShareToGallery.jsx:704`; `UnlistedShareBar.jsx:65-66`) | held for this census (RULED-3) | An unlisted link is for your players. It opens the town as last saved, and it stays the same until you rotate it. (the panel's own line keeps "Only people with this exact link can open it.") Proof: SH1 in section 0 |
| The Guide RF2 | "can never drift" cut (RULED-3) | stands |
| The landing's L6 (`landing.js:126`) | The same seed makes the same town every time. | P, kept: `landingFixtureFreshness.test.js` |
| The landing `:146` | not ruled | LN1: "The Narrative Layer never invents facts." cut; the disclosure is `:153` |
| The landing `:289` | not ruled | "It never writes canon." cut; the same card says the Surveyor proposes edits for you to approve, and `:153` says only the engine writes canon |

## 8. The rest of the site's pledges (pages a later seat words; the form is given, the proof named or UNPROVEN)

| Row | File and line | Today | Class | New |
|---|---|---|---|---|
| GL1 | `en.js:1062` (Gallery, empty) | Every shared dossier becomes a permanent page anyone can find. | P | A shared dossier gets its own page that anyone can find. |
| GL2 | `src/components/gallery/WorldSectionToggles.jsx:57` | Private DM detail is never included. | P | Private DM detail is left out. UNPROVEN |
| RN1 | `en.js:1004` | Your country lives on its own clock now, and it will not pause its year to wait for you. | P | When you reopen it, your country runs the weeks you were away, up to half a year. (RULED-1, P2) |
| RN2 | `src/components/map/SimulationRulesAxes.jsx:398`, `:293` | Turning one off never deletes anything. … Turning a domain off never … | P | Turning one off deletes nothing. UNPROVEN |
| RN3 | `src/components/map/SimulationRulesDialog.jsx:79` | An authored world that reacts and proposes, but never takes over. | X | An authored world that reacts and proposes. |
| RN4 | `src/components/auspice/AuspicePanel.jsx:151` | An omen, not a promise. This is the season as it stands today … | X | This is the season as it stands today … (rule C.3: no line says we promise nothing) |
| RN5 | `src/components/map/RealmForecast.jsx:213` | … so treat it as guidance, not a promise. | X | cut. PLAUSIBLE that it prints |
| DS1 | `src/components/new/npcComponents.jsx:430`; `src/components/new/tabs/NPCsTab.jsx:83` | Pinned. The AI will not rewrite this NPC. / Pinned NPCs are protected from AI rewrites. Their goal and secret won't be rewritten. | P | Pinned. AI passes leave this NPC as it is. UNPROVEN |
| DS2 | `src/components/dossier/SettlementWorkbench.jsx:104` | SettlementForge will not infer one from correlation. | P | SettlementForge does not infer one from correlation. |
| DS3 | `src/components/dossier/WorkbenchProseEditor.jsx:219` | … the generated version is always kept for restore. | P | … the generated version is kept for restore. UNPROVEN |
| DS4 | `src/components/settlements/CampaignImportPanel.jsx:92`; `src/components/tableLedger/TableLedgerPanel.jsx:225` | … never changes the mechanics / Never fed to the engine. Flavor only. | P | … does not change the mechanics / Flavor only: the engine does not read it. UNPROVEN |
| DS5 | `en.js:537` | The Narrative Layer reads a town that already exists; it never invents one. | X | The Narrative Layer reads a town that already exists. |
| DS6 | `src/copy/deityAuthoring.js:106` | … Tier never touches generation. | P | … Tier does not change generation. UNPROVEN |
| CP1 | `src/components/compendium/RegistryHubs.jsx:72` | Read, propose, write: the model narrates, it never decides. | X | Read, propose, write. (the note says only the engine writes) |
| RM1 | `src/components/howto/RoadmapPage.jsx:74`; `src/lib/seo.js:105` | Honest status, no promised dates. / No promised dates. | X | cut (rule C.3) |
| RM2 | `RoadmapPage.jsx:86` | A new direction never disturbs an old world. Everything here arrives dormant, so a … | X, P | the first sentence cut; the second UNPROVEN, for the Roadmap's seat |
| PU1 | `src/components/PurchaseModal.jsx:354` | Payments processed securely by Stripe. Credits never expire. | T | Payments are processed by Stripe. Credits you buy in a pack do not expire. ("securely" is a claim the code here cannot prove) |
| LB1 | `en.js:1496` | Your dossier is yours to keep. Free tier holds 3 saves, plenty for a campaign's first arc. | X | The free tier holds 3 saves. |
| SD1 | `src/lib/seo.js:103`, `:104` | the covenant's and the bounty's descriptions | X | removed with the routes |
| AC | the Account page's lines (deletion, the API key, the camera, the mails' settings, the recovery questions, research) | | P | tabled once, in `PAGE-account-2.md`, rows marked "census" |

## 9. The legal pages (class L): listed only

No wording is proposed. Listed where a line repeats a pledge another page made, or says what the code does not do.

| Row | Line | Why listed |
|---|---|---|
| L1 | `TermsPage.jsx:101-103`: the link to the Portability Covenant, "… and deletion that deletes. Every promise on that page is bound to …" | repeats the covenant, whose save and import lines the code does not keep (section 0) |
| L2 | `TermsPage.jsx:133-147`: "there will never be more"; "it cannot be purchased at any price"; "cannot be bought, traded, inherited, or transferred"; "for as long as …" | repeats the Hall's covenant (G1) |
| L3 | `TermsPage.jsx:151`: "If we ever need …" | a pledge of conduct |
| L4 | `TermsPage.jsx:173-175`: the PDF right "for as long as that settlement is saved"; "we will make it right" | the PDF term (PR1); a pledge of conduct |
| L5 | `TermsPage.jsx:186-187`: "a Founder chair is given, never sold, and it has never been for …" | the config keeps a retired product and its old price (`pricing.js:290-298`; RULED-3, FQ9) |
| L6 | `PrivacyPage.jsx:30-38`: "What we never collect" | a privacy pledge; not checked against the analytics code here |
| L7 | `PrivacyPage.jsx:113`, `:122`: deletion ("can never be signed into or written to again"); retention ("permanently removed") | the deletion worker and the purge (section 0; G5) |
| L8 | `PrivacyPage.jsx:57`, `:76`; `TermsPage.jsx:72`: "never nagged"; "Announcements always appear" | pledges of conduct |
| L9 | the refunds section, `TermsPage.jsx:197`: "Charges for something you never received … are corrected." | a pledge of conduct (PR3) |

## 10. The measure

| Surface | Words today | After |
|---|---|---|
| About's covenant band (RULED-2 form) | 519 (462) | 0; band 4 grows by 112 |
| About's close (X-1b, RULED-2 form) | 98 (55) | 47 |
| The Portability Covenant page | about 300 printed | 0 (retired) |
| The Contradiction Bounty page | about 270 printed | 0 (retired) |
| The Hall's covenant and its lines (HC0 to HC7) | 196 | 72 |
| The site, the rows of this census outside those four | about 1,050 | about 760 |

Signs after (every New line read against the list): none of W1 to W13, A8, A10, A12, A13. Pledge words in the
New column: none, but the RN rows' "half a year" (a figure, proven) and the Hall's display name rule.

## 11. The pins, by name (listed, none changed)

- `tests/components/covenantClaimsParity.test.js`: its page-text arms read `CovenantPage.jsx` (a retired page);
  the export and import arms stay as the proof of PC2 and PC3.
- `tests/components/bountyPageWords.test.jsx`: holds BY3 on the bounty page.
- `tests/ui/aboutManifesto.test.jsx:45`: the heading "The covenant"; `:47` (RULED-2).
- `tests/components/foundersHallPage.test.jsx`: "given, never sold", "transferred", "every letter is read".
- `tests/copy/landingClaimsParity.test.js`: the landing's claims (`:146`, `:289`, `:305` move); not opened here.
- `tests/components/handbookClaimsParity.test.js`: the Guide's claims (RF21 moves); not opened here.
- `tests/build/prerenderRoutes.test.js` and the prerender list; `public/sitemap.xml:131`, `:136`;
  `src/lib/seo.js:89`, `:103`, `:104`, `:105`; `src/lib/routes.js:130-131`.
- `src/lib/aboutMapping.js`: copies of About's band headings.
- `tests/copy/pricingP9.test.js` (RULED-3 named it for Pricing's lines; not opened here).
