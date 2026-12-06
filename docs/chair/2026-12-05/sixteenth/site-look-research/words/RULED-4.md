# The words pass, fourth tables: the promises, and the Account page's data section. The chair's ruling, for the owner's veto

The chair's, 2026-12-06. The owner's order: "Then remove all promises. Let's not promise anything." The chair
read it as RULE C (`WORDS-RULES.md`, section 7), his to amend. SITE-WORDS 4 wrote `PLEDGES.md` (the census of
every pledge on the site, 104 rows by its count) and `PAGE-account-2.md` (the Account page's head, its own
errors, "Data and privacy", the delete dialog, four mails and two traces; built at b2ada0abfb, filed here
unchanged). The chair read both whole, checked each finding below in the code on the release's join
(209acefc40), and ruled.

Nothing here is applied to the product. Every line is the owner's to veto first: name its row. A row with no
word from the chair is accepted as the seat wrote it. CONFIRMED means the chair read it in the code at the
named file and line.

## 1. For the owner first

### 1.1 Lines that say more than the product does

These are wrong today whatever becomes of rule C. The Portability Covenant page and the founder's transfer
panel are on master as well (813e14228b), with the same lines.

| Row | The line today | What the code does (CONFIRMED) | Ruled |
|---|---|---|---|
| PC1 | The Covenant page: "You can generate and save settlements without ever making an account." (`src/components/legal/CovenantPage.jsx:31`) | A visitor with no account has no saves (`src/store/authSlice.js:83`, `:802-811`). The Save button opens sign-in (`src/components/generate/SaveToLibraryButton.jsx:76-82`). The page's own test checks the page's text and nothing else | the page is retired (1.2). Forging with no account stays said on the landing and Pricing |
| PC3 | "Import that file back into this browser, another machine, or a fresh account." (`CovenantPage.jsx:41`) | Import needs an account with a free save. It stops at the account's saves, and it skips campaigns on a free account (`src/store/accountImportBody.js:16-19`; `src/components/account/AccountDataPrivacySection.jsx:431-434`, `:456-465`) | as PC1 |
| PC4 | "Bind any settlement into a PDF dossier" (`CovenantPage.jsx:42`) | A free account has no PDF export. A PDF comes with Cartographer or for $2.99 a settlement (`src/config/pricing.js:257`, `:315-321`) | as PC1 |
| PC5 | "What you remove is removed. We do not keep a shadow copy to win you back." (`CovenantPage.jsx:48-49`) | A deleted save is a deleted row. A deleted account is anonymised after a grace window and keeps a hashed shell (`supabase/functions/_shared/accountDeletionCleanup.ts:8-10`), and the Privacy page says some records are kept (`src/components/legal/PrivacyPage.jsx:111-115`) | as PC1 |
| T-1 | THE CHAIR'S FINDING. A founder's Account page, under "Founder seat transfer": "Founder seats can change hands through the official transfer process. Transfers are coming under the published terms." (`src/components/account/AccountSeatTransferPanel.jsx:281-284`, mounted at `src/components/AccountPage.jsx:445`) | The Founders' Hall says a chair "cannot be bought, traded, inherited, or transferred" (`src/components/founders/HallCovenant.jsx:49-52`). The Terms say "A chair does not change hands" (`src/components/legal/TermsPage.jsx:139-141`). When their switches are on, the same panel offers a seat for $99, pays the seller $49.50, and buys a seat back (`:166-169`, `:293-294`, `:322`, `:389-391`), while the Terms say a chair "has no price and no checkout path" (`:134-135`) | the two lines are cut: the panel prints nothing while its switch is off. THE FLOW IS RETIRED BY HIS OWN ORDER: 1.3, row G9 |
| HC4 | THE CHAIR'S FINDING. The Hall: "No chair has been taken yet." (`src/components/founders/FoundersHallPage.jsx:176-178`) | It prints whenever the page's list is empty, and the list is empty whenever the Hall's server part is absent (`src/lib/foundersHall.js:29-34`). The page then says more than it can know | the line prints only when the server answers with an empty list. With no answer, the page prints no count and no such line. A builder's condition |
| PR2 | THE CHAIR'S FINDING. Pricing: "Monthly Cartographer credits arrive with each cycle." (`src/copy/pricingPage.js:174`) | They also end with it: each monthly grant expires at the end of its billing period (`supabase/functions/stripe-webhook/index.ts:503-516`; the balance leaves out an expired grant, `supabase/migrations/110_restrict_get_credit_balance_to_owner.sql:79`) | the term is said whole: 1.4, row PR2 |
| C3-c, C3-m | About: "No change can happen without leaving a receipt." and "Each operation carries a receipt reference" | 115 of the 158 registered operations list no receipt (RULED-2, 1.1; counted again by the chair on the join: 43 leave one) | cut. The question RULED-2 left for the owner needs no answer now |
| GL1 | The Gallery, when empty: "Every shared dossier becomes a permanent page anyone can find." (`src/copy/en.js:1062`) | The owner of a listing can remove it (`src/components/gallery/GalleryDetail.jsx:189`; the Terms, `TermsPage.jsx:97`) | A shared dossier gets its own page that anyone can find. |
| SH1 | The share panel and the Guide: "It stays the same for as long as this settlement exists, and it always shows your latest changes." (`src/components/ShareToGallery.jsx:704`; `src/components/HowToUse.jsx:435`) | The link changes when it is rotated. It serves the town as last saved, and an open page re-reads only when "Update open pages live" is on (`supabase/migrations/215_party_link_live_stamp.sql:4-9`, `:19-20`) | An unlisted link is for your players. It opens the town as last saved, and it stays the same until you rotate it. (The panel's next sentence, "Rotate it to get a new link.", folds into this one.) |
| LN1 | The landing: "The Narrative Layer never invents facts." (`src/copy/landing.js:146`) | The product checks AI prose against canon and reports "Hard violations. Canon was directly compromised." (`src/components/primitives/AiOverlayViolations.jsx:152`) | cut. The disclosure stays: "The Narrative Layer is powered by AI. Every AI feature here reads and proposes; only the deterministic engine writes canon." (`landing.js:153`) |
| RN1 | The Surveyor's notes on a realm: "it will not pause its year to wait for you"; "it keeps its own counsel between your visits"; "the country keeps its own calendar whether you watch or not"; "a place you neglect will change on its own" (`en.js:1004`, `:1003`, `:981`, `:980`). THE CHAIR'S: the seat found the first; the other three say the same | Nothing runs while a realm is closed. A Living or Autonomous realm runs the weeks you were away when you reopen it, 26 at most, and the default realm moves only when the DM advances it (RULED-1, P2) | for the Realm's seat: the four notes are rewritten to what the realm does. Whether they print: PLAUSIBLE (`src/components/guidance/SurveyorNote.jsx`) |
| D15 | Account: "This requests permanent deletion of your account and all associated data." (`AccountDataPrivacySection.jsx:620-621`) | as PC5 | section 5, row D15 |
| CL1 | The low-credit mail: "settlements themselves never use credits" (`src/lib/emailTemplates.js:112-113`) | The Surveyor's tasks spend credits, among them "Construct a settlement from intent" (`pricingPage.js:91-106`). No code sends this mail | the mail is cut whole (section 5) |

### 1.2 The four surfaces whose subject is a pledge

| Surface | Ruled | What it needs from the owner |
|---|---|---|
| About's band "The covenant" | THE BAND GOES. Three facts join the band "One tick, in dependency order" (section 2 gives the text whole). The export and the price leave About: each is said once, where a reader uses it (the Account page, Pricing). THE CHAIR'S: the seat folded the export and the $2.99 into the tick's band; a price typed into About is a second copy of a term, and "import it again" said more than a free account can do | his veto on the three sentences |
| The Portability Covenant, `/covenant` | RETIRED, the seat's pick, accepted. Each thing it says that the code keeps is already printed where a person uses it: export, import and both deletions on the Account page, the no-account forge on the landing and Pricing, the PDF on Pricing. The address stays as a redirect, so an old link lands. THE CHAIR'S: the redirect goes to the Privacy page, which states export and deletion for a reader with or without an account (`PrivacyPage.jsx:104-117`) | THE TERMS CITE THIS PAGE BY NAME (`TermsPage.jsx:99-104`: "Every promise on that page is bound to the capability that keeps it"). The page cannot go until that paragraph of the Terms changes. He deferred the legal pages' review to the chair on 2026-12-06, and that paragraph is the first row of the legal read (section 6, row L1). If he keeps a page instead, its form is in `PLEDGES.md`, section 3 (a), with the import line as PC3 corrects it |
| The Contradiction Bounty, `/bounty` | RETIRED. The page names no reward. One line moves to About's close, row X-1b (section 2). The address stays as a redirect to About | his veto |
| The Founders' Hall's covenant | THE WORDS OF FQ9 (RULED-3), present tense, no price. Rows HC0 to HC15 in `PLEDGES.md`, section 5, accepted, with HC4 as 1.1 rules it. The Hall's design law stands: a chair is given by invitation and is not sold, and no line speaks of a price | 1.3 |

### 1.3 What was given (rule C.7)

New words are for new readers. Whoever was told the old line keeps what they were told. The words pass
removes nothing a person holds.

| Row | The line | Who was told it | What the code holds (CONFIRMED) | The form for a new reader |
|---|---|---|---|---|
| G1 | "there will never be more [chairs]"; "held by one founder, permanently"; "everything Cartographer runs, for as long as SettlementForge runs. No renewal" (`HallCovenant.jsx:39-47`; the Terms, `TermsPage.jsx:132-149`) | a founder seated while it was printed | 30 chairs; the paid tier's features; no Stripe price (`pricing.js:284-310`) | The Hall has {30} chairs. They are given by invitation and are not for sale. Each is held by one founder. A founder has the paid Cartographer tier's features, with no renewal. |
| G2 | the Founder's mail (RULED-3, 1.1) | whoever received it | no code sends it | cut whole; its text stays on the record |
| G3 | "Purchased credits never expire." | a buyer of a credit pack | a pack's grant carries no expiry (`stripe-webhook/index.ts:164`; `supabase/migrations/007_credit_ledger.sql:43`, `:78`) | PR2 |
| G4 | "The artifact is yours: it downloads, it prints, and it survives cancellation. No account required." | a buyer of a settlement's bundle | no account needed (`pricing.js:316-322`); the right is tied to the saved settlement and the retention purge spares it (`supabase/migrations/165_purge_spares_paid_entitlements.sql:15-20`; the Terms, `TermsPage.jsx:169-174`) | PR1 |
| G5 | "settlements beyond that stay retrievable for {3} months after downgrade ... then they are removed" | a Cartographer subscriber | 3 active saves; the three months; the daily purge (`pricing.js:248`; `src/config/entitlementLadder.js:243`; `supabase/migrations/024_billing_retention_and_atomic_mutations.sql:410`, `:444-452`) | PR5 |
| G6 | "You are never charged for a failed task." | anyone who ran a credit task | each credited function refunds the spend when the task fails (ten functions, among them `construct-settlement/index.ts:362`, `ai-analyst/index.ts:395`); a refund that itself fails is shown with a support note (`src/lib/ai.js:266-275`) | PR3 |
| G7 | "Any size, free forever."; the Free tier's price line "forever" (`en.js:1565`, `:586`) | anyone who made a free account | a label (`pricing.js:246`) | "Free", and "Any size, free." |
| G8 | a dossier's PDF bought with a free account | the buyer | as G4 | PR1 |
| G9 | THE CHAIR'S. "Founder seats can change hands through the official transfer process. Transfers are coming under the published terms." (1.1, T-1) | a founder who opened their Account page | a transfer flow and a buy-back flow, each behind its own switch, both off unless the owner turns them on (`src/lib/founderTransferClient.js:8-11`; `AccountSeatTransferPanel.jsx:109-113`) | none: the line is cut |

ON G9, CORRECTED BY THE CHAIR BEFORE THIS FILE WAS FILED. The chair first wrote this row as a question for the
owner. It is none: his order of 2026-08-02, recorded in the Hall's design, already rules it. "TRANSFERS ARE
ABOLISHED (owner order): no post-acceptance transfer path exists", and the transfer machinery "is RETIRED
ENTIRELY" (`docs/DESIGN_FOUNDERS_HALL.md:164-173`; its section 8, `:263-264`, closes the legal gate as resolved
by removal). The retirement was never carried out: the panel, its client, its server function and its two
switches are still in the tree. It is a builder's work in the Hall's lane after this release, by the checklist
that design names. Nothing in the Terms or the Hall moves.

### 1.4 The terms of a sale, each said once (rule C.4)

| Row | The term | One sentence | Printed on | Proof |
|---|---|---|---|---|
| PR1 | what a bundle gives | {price} buys one settlement's export bundle. No account is needed. With an account, you can download it again for as long as the settlement stays in your Library, on any plan. THE CHAIR'S: the seat's form, "tied to the saved settlement ... and needs no account", left a buyer with no account asking what a saved settlement is | Pricing, the bundle. It replaces RULED-1's P4, "It is yours to keep." | G4; `en.js:1651` |
| PR2 | credits | Credits bought in a pack do not expire. Monthly Cartographer credits last until the end of the billing period they came with. THE CHAIR'S: the second sentence, from 1.1 | Pricing (the packs and its question); the purchase modal | G3; 1.1 |
| PR3 | a failed task | A task that fails refunds its credits automatically. | Pricing (the task menu and its question) | G6. The second sentence of the question's answer, "If the core generation succeeds but an optional polish step fails, you keep the result you paid for.", is UNPROVEN: a trace owed by Pricing's builder, or it is cut |
| PR4 | tax | The price on this page is the price at checkout, before tax. | Pricing (RULED-1, P1) | the owner's word of 2026-12-06 |
| PR5 | saved work when a subscription ends | When a subscription ends, the free tier's {3} saves stay active. The rest can be exported or deleted for {3} months and are then removed. A settlement whose export bundle you bought is kept. THE CHAIR'S: the seat wrote "read-only", which the code was not read for; the Privacy page's own words are "export or delete" (`PrivacyPage.jsx:119-123`). The last sentence is new and CONFIRMED (migration 165) | Pricing (its question). Cut there: "Downloaded artifacts survive anything we do." and "Canceling stops the living simulation service, never your ownership of what you exported." | G5 |
| PR6 | the engine and the tiers | "Every tier runs the same simulation." (RULED-1, P6) | Pricing | stands |

## 2. About after the fold: 2,869 words today, 1,996 by RULED-2, 1,589 now

The band "The covenant" and its heading go (519 words today). The band "One tick, in dependency order" opens
with its diagram, then:

| Row | New | Words | Proof (CONFIRMED) |
|---|---|---|---|
| M-d, the diagram's labels | inputs; seed; constraints; prior state; one tick; the ledger | 9 | the label "every change, its receipt" is cut with C3-c |
| M-a, the diagram's alt text | One deterministic tick: your constraints feed a single kernel, and the same seed gives the same result. | 17 | as C1 |
| M-c, the caption | Your seed, your constraints and the prior state feed one deterministic tick. | 12 | "Every change it makes lands in the ledger with its receipt. Nothing else touches the world." is cut |
| C1 | The same seed and the same history give the same world. The landing's town, {Cnocby}, is forged from a fixed seed, and a test fails the build if it comes out different. You can forge it yourself at the bottom of this page. | 43 | `tests/build/landingFixtureFreshness.test.js:24-27` runs the derivation again at the committed seed and compares the bytes. THE CHAIR'S: the seat's opening clause, "Every change flows through one deterministic tick, so", said the caption again |
| C2 | The operation registry lists all {158} operations the engine can perform, each with its class and whether it can be undone. | 21 | `src/components/compendium/RegistryHubs.jsx:118-130`. THE CHAIR'S, two changes. The seat's first sentence, "Canon changes are made only by the deterministic engine", is said by the next band ("only the deterministic engine writes to canon", AI-1), once. And the page prints an operation's scope and its receipt only when the reader turns "Show keys" on (`:123-127`), so About names the two things every reader sees |
| C5 | The simulation moves world-level state: economies, institutions, the powers and who holds them. It kills no named character: that story is yours to tell. | 24 | the rule is recorded as law 1 (`src/domain/certification/subsystemRowsPeople.js:562`), and the one record of a death is the DM's own verb (`src/domain/worldPulse/npcDmVerbRecords.js:242-243`). THE CHAIR'S: the seat's "It stops at a named person's story" said more than was read; the engine does move a named person's seat and standing |
| C6 | Every map is drawn from the same simulated state as the dossier. | 12 | HELD. Not read in the map's code by the seat or the chair. A trace owed by the next seat: kept if proven, cut if not. The test About cites for the landing's map plates was not found by name, so that sentence is cut either way |
| C-1 | "Built and run by one person." | | goes with the band: the close says it (X-1a). Both stay LISTED for the owner with the other line that says who made the site (RULED-2, 1.2) |
| AB-s, the header's line | A deterministic world simulator, and how it works. | 8 | today: "... and the architecture that makes its promises structural." (`src/components/about/AboutWhatThisIs.jsx:43`) |
| X-1b, the close | Open the Compendium and read the catalogs the engine renders from its own registries. If a fact in a town has no cause you can follow, tell us what you were looking at: use Feedback & support in the footer, or write to our support inbox. The terms of a purchase are on the pricing page. | 56 | the footer's link "Feedback & support" opens the feedback form (`src/copy/footer.js:42`; `src/components/footer/LegalRibbonRow.jsx:150-156`); the inbox is the mail link the Bounty page prints today (`src/components/legal/BountyPage.jsx:51-52`). THE CHAIR'S: the seat sent a reader to "Customer Support", which is on the Account page and needs an account; and the line keeps the owner's decided sentence from the Bounty page, which asks for no seed. A signed-out reader's feedback is refused by the server today: a row already on the defects list |

THE MOTTO. "State, never fate" (`src/design/organic/logo.js:101`, printed once on About) is kept: it states a
rule of the simulation in three words, the rule C5 proves. LISTED for the owner, since "never" is on rule C's
list.

## 3. Rows ruled before that kept a pledge, ruled again

| Where | Before | Now |
|---|---|---|
| About C-h, C-0, C1-c to C6-c, C4-m, C4-r, C5-r, C6-r, C-1 (RULED-2) | kept or shortened | section 2 |
| About X-1b (RULED-2) | "... and you are never charged for a task that produced nothing." | section 2 |
| Pricing P4 (RULED-1) | "It is yours to keep. No account required." | PR1 |
| Pricing P1, P6 (RULED-1) | | stand |
| Pricing's packs, task menu and three answers (not ruled before) | | PR2, PR3, PR5, and FQ9 for the Founder's answer |
| The Guide RF21 (held by RULED-3) | | SH1 |
| The landing, the Surveyor's card (`landing.js:289`) | "It never writes canon." | cut: the same card says the Surveyor proposes edits for you to approve, and the landing's AI note says only the engine writes canon |
| The landing's Founder card (`landing.js:305`) | "given and never sold ... for as long as SettlementForge runs" | {seats} chairs in the Founders' Hall, given by invitation. The paid Cartographer tier's features, with no renewal. |
| The landing L6 (RULED-1) | "The same seed makes the same town every time." | stands: a rule of the engine, proven as C1 |

## 4. The rest of the site: for each page's own seat

`PLEDGES.md`, section 8, gives each row's form. Each is proven by its page's seat or cut. The chair adds:

| Row | Where | Today | Form |
|---|---|---|---|
| RN1a to RN1c | `en.js:980`, `:981`, `:1003` | 1.1, RN1 | the Realm's seat |
| GD1 | `GalleryDetail.jsx:189` | The public dossier always reflects your current saved settlement. | The public dossier shows your settlement as last saved. UNPROVEN: the Gallery's seat reads what the listing serves |
| CP2 | `RegistryHubs.jsx:62-64` | It is the proof behind the covenant: canon changes flow only through these named operations, each carrying the receipt it leaves and whether it can be undone. | Each shows its class and whether it can be undone. Show keys adds its scope and the receipt it leaves. (115 of 158 leave none; "the covenant" goes with About's band) |
| CP3 | `RegistryHubs.jsx:24` | writes to your world's canon (the receipt-bearing, undoable core) | writes to your world's canon. (The parenthesis is cut. CONFIRMED by a count of the registry on the join: six canon operations, of which four leave a receipt and two can be undone) |

## 5. The Account page, second part

Tabled: the head, the page's own errors, "Data and privacy", the delete dialog, four mails. The Data section
keeps its length and gains accuracy. Accepted as written but for these rows:

| Row | Today | New | The chair |
|---|---|---|---|
| D4 | Imported records are added under this account, never overwriting unrelated work. | Imported records are added to this account. Nothing you have is overwritten. | CONFIRMED: every imported record gets a fresh id (`accountImportBody.js:14-15`). The seat's "beside your other work" was marked PLAUSIBLE; this is the fact |
| D11 | Permanently remove all your saved content. This cannot be undone. | Remove all your saved settlements or all your campaigns. This cannot be undone. | accepted: the section has two buttons, not "all content" |
| D15 | This requests permanent deletion of your account and all associated data. There is a short grace window during which you can contact support to cancel. | This asks for your account and its saved work to be deleted. It is carried out after a short grace window, during which you can ask Customer Support to stop it. The Privacy page lists what is kept. | 1.1. "Privacy page" is a link |
| D16 | (the confirm button) Permanently delete | Delete my account | accepted: the press files a request; nothing is deleted at the press |
| D18 | Deleting your account erases your data per our privacy policy. | cut | D15 says it |
| D19 | (the delete dialog's button) Yes, delete permanently | the same | KEPT, against the seat. It warns the reader what the press does, and it is true of a saved settlement (`src/lib/saves.js:858-865`). By the seat's own reading, a line that says what one press does is no pledge |
| AC4 | Your key is stored encrypted, used only server-side, and never shown again after you save it. | Your key is stored encrypted and read only on the server. It is not shown again after you save it. | THE CHAIR'S: the seat cut the last clause as unproven. CONFIRMED: the function that returns the key is closed to every client (`supabase/migrations/212_close_visitor_reach.sql:65`), and the reader needs the fact to keep their own copy |
| E1, E2 | Profile update failed; Billing portal failed | Your profile was not saved. Try again.; The billing page did not open. Try again, or write to Customer Support. | accepted. Each prints only when the service sends no message of its own, the wiring RULED-3 names (S34) |

THE MAILS. No code sends three of the four: `notifySaved`, `notifyExported` and `notifyCreditLow` have no
caller (CONFIRMED by a search of `src` and `supabase`; only the welcome mail's helper is called,
`src/store/authSlice.js:537-538`). RULED as RULED-3 ruled the two before them: each is cut whole, in both copies,
with its helper. One of them states a thing that is false (1.1, CL1). If the owner keeps any, its form is in
`PAGE-account-2.md`, section 5. The operator's alert (ML4) takes the seat's form.

THE TWO TRACES, both CONFIRMED by the chair. A deleted save frees its place: the server counts the account's
active rows at each save (`supabase/migrations/033_security_review_hardening.sql:132-134`). The retention notice
says more than the code for one case, so it gains a sentence: "They will be removed after {retentionUntil}
unless you act. A settlement whose export bundle you bought is kept." Whether the hosted database runs the
daily job and the notice's sender is his fact: the sender ships switched off until configured
(`supabase/migrations/166_retention_warning_cron.sql:33-34`).

FOUND BY THE CHAIR in the Data section, not tabled, for the next seat: "Campaign import needs premium" prints
the tier's internal name where the product's name is Cartographer (`AccountDataPrivacySection.jsx:464`); the
import's preview and result lines; three fallback errors (`:327`, `:363`, `:386`).

NOT TABLED YET, the next seat's, in page order: Profile (with the founder's two blocks), Security (with the
recovery questions), Subscription (with purchase history, auto-reload and the transfer panel), Messages,
Support (with tickets), the rest of Data, Preferences (with the mail settings), "AI & keys" (with the usage
panel), the referral and redeem blocks, the sign-out label. Traces owed: AC5 (the camera file), AC6 (which
mails are sent whatever the settings), AC7 (what research capture collects), AC8 (the recovery question),
the campaign delete path, and C6 of section 2.

## 6. The legal pages

`PLEDGES.md`, section 9, rows L1 to L9, listed there with no wording proposed. THE OWNER DEFERRED THEIR REVIEW
TO THE CHAIR on 2026-12-06. Ruled: the next words seat reads every sentence of the Terms and of the Privacy
page against the code and against each other, and proposes wording only where a sentence says what the
product does not do, or cites a thing being retired. Liability, warranty, governing law and disputes are not
touched. The chair is no lawyer: the read makes the pages true to the product, and it does not say they are
sufficient in law. Two rows the retirements above depend on:

- L1, the Terms' paragraph that cites the Portability Covenant (`TermsPage.jsx:99-104`). It repeats the page's
  claims, among them "generating without an account" beside saving, and "deletion that deletes". The page cannot
  be retired, or corrected, without this paragraph moving with it.
- L2, the Terms' "Founder chairs" (`TermsPage.jsx:132-149`), against the transfer panel. The Terms stand; the
  panel is retired by the owner's order (1.3, G9).

## 7. For the builder, when the owner has passed the lines

- Routes: `/covenant` and `/bounty` become redirects (`src/lib/routes.js:131-132`, the pattern of
  `/compare/chatgpt` at `:149-152`); their search descriptions go (`src/lib/seo.js:103-104`); the sitemap and
  the prerender list lose both (`public/sitemap.xml`, `tests/build/prerenderRoutes.test.js`).
- Pins that hold a changed line, changed in the same commit as the words:
  `tests/components/covenantClaimsParity.test.js` (its export and import arms stay as the proof of the Account
  page's lines; its page-text arms go with the page); `tests/components/bountyPageWords.test.jsx` (its decided
  sentence moves to About's close with the line); `tests/ui/aboutManifesto.test.jsx:45` (line 47 is RULED-2's);
  `tests/components/foundersHallPage.test.jsx` (the sentences it asserts present change with HC1, HC3, HC6);
  `tests/copy/landingClaimsParity.test.js`; `tests/components/handbookClaimsParity.test.js`;
  `tests/copy/pricingP9.test.js`; `tests/lib/emailTemplates.test.js`. `src/lib/aboutMapping.js` is kept in step.
- The three unsent mails and their helpers go from both copies (`src/lib/emailTemplates.js`,
  `supabase/functions/send-email/index.ts`, `src/lib/emailLifecycle.js`), with RULED-3's two.
- A helper asks the server for a new-device sign-in mail that neither copy holds
  (`src/lib/emailLifecycle.js:159-169`, called at `src/lib/sessionClient.js:33`). The builder registers the mail
  or removes the call. If it is registered, its words are tabled first.
- The Hall's empty line prints only on the server's own answer (1.1, HC4).
- The transfer panel prints nothing while its switch is off (1.1, T-1). Its retirement is the owner's order of
  2026-08-02, a work item of the Hall's lane (1.3, G9).
- The Compendium's registry page: rows CP2 and CP3 with the Compendium's other rows.

## 8. The measure

| Surface | Words today | After |
|---|---|---|
| About | 2,869 | 1,589 (1,601 if C6 is proven) |
| The Portability Covenant page | about 300 printed | 0 |
| The Contradiction Bounty page | about 270 printed | 0 |
| The Hall's covenant and its lines (HC0 to HC7) | 196 | 72 |
| The four mails of this table | 186 | 33 (the operator's alert alone; the three unsent mails cut) |
| The census's other rows across the site | about 1,050 | about 760 |

Pledges by the seat's count: 104 rows. The chair adds eight: T-1, the three notes beside RN1, GD1, CP2, CP3 and
the motto. Signs in every new line of this file: read against the list, none.
