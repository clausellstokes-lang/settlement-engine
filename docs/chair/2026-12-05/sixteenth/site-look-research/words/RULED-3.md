# The words pass, third tables: the Guide's rest, the sign-in pages and four mails, the chair's ruling, for the owner's veto

The chair's, 2026-12-06. SITE-WORDS 3 wrote `PAGE-guide-2.md` (74 rows: the Living World, the Reference, the
questions) and `PAGE-account.md` (45 rows: the sign-in pages, their errors and four mails). Both were built at
c342fc91bf and are filed here unchanged. The seat stopped before the Account page itself. The chair read both
whole, checked the findings in the release's code (209acefc40) and ruled.

Nothing here is applied to the product. Every line is the owner's to veto first: name its row. A row with no
word from the chair is accepted as the seat wrote it.

This is the first ruling written under RULE C, the owner's order of 2026-12-06: "Then remove all promises.
Let's not promise anything." (`WORDS-RULES.md`, section 7). The seat wrote before that order. It held five
promises for the owner and did not reword them. The chair gives each its form under the rule here.

## 1. Five things for the owner first

### 1.1 Two mails that nothing sends, and that say what the price list does not

| Row | The mail | What it says | What the config says |
|---|---|---|---|
| M9 | written for a visitor with no account who reaches the daily limit | a free account unlocks "Up to Town size (Capital with a Cartographer subscription)" and "PDF export of any saved dossier" | a free account forges every size, and a dossier's PDF is $2.99 (`src/config/pricing.js:249-257`, `:318-319`) |
| M8 | the Founder's mail | "one of the first 30 supporters"; "Your Founder Lifetime seat is permanent"; "all current and future expansion packs" | a chair is given by invitation and has no price; the config holds no expansion pack (`pricing.js:284-310`) |

CONFIRMED by the chair's search on the join: no code calls the helper that sends either mail
(`notifyCapWarning`, `notifyFounderThankYou`, `src/lib/emailLifecycle.js:175-190`), and no server function
names the Founder's mail except the one that holds its text. PLAUSIBLE only that no other path sends them.

THE RULING: both mails are cut whole, in both copies (`src/lib/emailTemplates.js` and
`supabase/functions/send-email/index.ts`), with their helpers. This is a builder's work, and the server's copy
changes at a deploy, which is the owner's. If he keeps the first mail, its true form is in `PAGE-account.md`,
section 3.1. If the Founder's mail was ever sent, what it said stays owed to whoever received it (rule C.7).
The owner answered this on 2026-12-06 and rule C.7 governs: the mail's text stays on the record
(`PAGE-account.md`, row M8) as what a receiver was told, and the census lists it among the lines given.

### 1.2 Three answers in the questions, in the form rule C gives

| Row | Today | New | Why |
|---|---|---|---|
| FQ11 | Yes by default. Only you can see saved settlements. Sharing to the public Gallery is an explicit opt-in per settlement. Use Share to Gallery in a saved settlement's header, or Export to gallery in a live dossier's action band. | Yes. A saved settlement is private until you share it. To share one, use Share to Gallery in its header, or Export to gallery in a live dossier's action band. | "Only you can see" is not kept as worded: the same page says "An unlisted link is for your players." The saves table's rule lets an account read its own rows (`supabase/migrations/001_initial_schema.sql:69`); the hosted database is the owner's to vouch for |
| FQ9 | A place in the credits, and everything the paid Cartographer tier runs, for as long as SettlementForge runs. The Founders' Hall holds {seats} chairs. They are given by invitation and have never been for sale; you can ask for one by letter in the Hall. | A place in the credits and the paid Cartographer tier's features, with no renewal. The Founders' Hall holds {seats} chairs. They are given by invitation and are not for sale. You can ask for one by letter in the Hall. | "for as long as SettlementForge runs" is a pledge (rule C.1). "have never been for sale": the config keeps a retired product and its old price (`pricing.js:290-298`), and whether a chair was ever offered is the owner's fact. HIS: a founder already seated keeps what they were told (rule C.7). A Founder has 30 credits once and Cartographer 30 a month (`pricing.js:269`, `:300`): his whether the answer says so |
| FQ7 | ... contact Customer Support below with your Stripe receipt. ... | ... contact Customer Support on your Account page with your Stripe receipt. ... | on the Guide nothing is below the list (`src/components/account/AccountFAQ.jsx:87`) |

A FACT ONLY HE HAS (FQ5): "Cancellation takes effect at the end of your current billing period; you keep access
until then." This is set in his payment account's portal and not in the code. ANSWERED BY THE OWNER on
2026-12-06: his portal is set that way. The line stays as worded.

### 1.3 A failed sign-in prints the sign-in service's own message (S34)

CONFIRMED: three places print the service's message first (`src/components/auth/AuthPanel.jsx:116`, `:132`,
`:173`). The site's own lines for a wrong password, too many attempts and no network are written
(`src/copy/en.js:385-402`) and no component reads them. A builder wires them in. No new words are needed.

### 1.4 The recovery path (S25): no change

The seat held this path's first lines for the owner as a question of privacy. The code's own note above those
lines (`src/copy/en.js:266-270`) records how the path answers as a choice already made. The chair does not open
it again.

### 1.5 What the Living World tab said about time

Two lines said more than the code does, and one thing was never said.

| Row | Today | New | Why |
|---|---|---|---|
| SY0 | These are the systems the simulation runs once you advance time. Each one is premium, opt-in, and off until you turn it on. A peacetime, non-campaign save renders exactly as it does today. | These systems run only when time advances, and only with Cartographer. An advance can be undone. | only the war layer and the spread of faith have a switch, off by default (`src/domain/worldPulse/simulationRules.js:83`, `:101`). THE CHAIR'S: "when time advances" for the seat's "when you advance time", because a Living realm advances when it is reopened. Cartographer only: `src/config/entitlementLadder.js:108`. Undo: the toolbar's "Undo Advance" (`src/components/UndoHistoryPanel.jsx:5`) |
| SY4 | Push the world forward a month at a time and the whole region responds at once. ... | The realm moves a week, a month, a season or a year at a step, and the whole region responds at once. ... | the control offers Week, Month, Season and Year (`src/components/map/WorldMapToolbar.jsx:455-471`) |
| SY4n | (nothing) | NEW: Set a realm to Living or Autonomous, and when you reopen it the weeks you were away have passed, up to half a year. | the Guide never said it. The words are Pricing's line as ruled (RULED-1, P2) with the second setting named |

## 2. The Guide's rest

The whole Guide, with the rows of `PAGE-guide.md` counted in: 2,702 words today, 2,138 after. Words to a
point: about 23 today, about 19 after. The peers' figure (7.5 to 9.4) is for a help centre's front page, so no
word budget is taken from it. Devices: about 21 today, 4 after; the peers have 1.

| Part | Words today | After |
|---|---|---|
| The Living World | 470 | 386 |
| The Reference | 694 | 581 |
| The questions | 311 | 286 |

### The rows that change most

| Row | Today | New | The chair |
|---|---|---|---|
| LW1 | It generates a town in seconds, then it runs the region for years. | Forge a town, then run its region for years. | "in seconds" prints once on the site, in the owner's line on Pricing |
| LW2 | The static dossier is the start. Advance time and the whole region becomes a living, self-consistent simulation: wars that end themselves, faiths that rise, a chronicle that writes itself. | The dossier is the start. Advance time and the whole region moves with it. | the three are the cards under it |
| PT3 | ... Here a dark cult is overtaking the old church. | the sentence cut | the sample marks its rising creed "established"; the one marked "cult" holds 17% (`src/components/howto/LivingWorldTab.jsx:138-140`) |
| VL1, a heading | Three rungs, one engine | Accounts and tiers | |
| VL2 | the line under it, and its three variants by reader | cut | each says LW1 again; "a campaign that runs itself" is not what a realm left on its default does |
| VL3 | Try it. Save it. Run it. | cut | labels over headings |
| VL5 | Generate a coherent town, no signup. See the moat before you commit. | Forge a settlement with no account, up to a {town}. | THE CHAIR'S order of words; the size prints from the config. The column never said the limit |
| VL11 | Advance time and the region runs for years: wars ignite and end, faiths rise, trade routes flip, and a chronicle writes itself. Off by default, opt-in, reversible. | Advance time across a realm of your canon settlements, and save as many settlements as you like. $5.99 a month. | the column never gave the price (`pricing.js:267-271`); a builder prints it from the config |
| SY2, SY3 | "How it stays coherent:" and "Off by default · opt-in · reversible", four times each | cut | what holds is said once, in SY0 and SY5 |
| SY5 | ... yet wars burn themselves out. ... The homeostasis is the engine, not a script. | ... The war layer is off until you turn it on. | the title "The self-ending war" is the owner's own and stays |
| SY6 | Deities contest converts, win seats, and rise from cult to major across the region. ... | In each settlement, deities contest converts and the patron seat. Faith spreads between settlements only when you turn on Faith spread. ... | the spread is a switch, off by default (`simulationRules.js:90-101`) |
| SY7 | Every advance writes itself into a scrubbable history ... The chronicle is derived from the pulse record, not authored separately. ... | Every advance is written into a history of what happened and to whom, which you can scroll back through on the Realm. It is read from the record of each advance, so it can only say what the simulation did. | |
| RF2 | Every catalog (...) is rendered live from the engine in the Compendium, so the reference can never drift from what the simulator actually does. Jump straight to a section: | Every catalog the engine uses is in the Compendium. Go straight to a section: | "can never drift" is a pledge too (rule C.1) |
| RF9 | The reference spine: every catalog rendered live from the engine. See the deep-links below. | How the simulator builds and runs a settlement. | the links are above this list, not below |
| RF13, a heading | Settlement Detail Tabs | Dossier tabs | |
| RF16, a heading | Settlement Workflow | In the Library | THE CHAIR'S, for the seat's "Library work": a heading that says where |
| RF18, RF19, RF20 | Link Neighbour; Set as Neighbour; Edit Names (66 words) | cut | each is said by the Power user steps. FOUND: the control prints as "Link a neighbour" in the "Make Changes" panel (`src/components/settlement/EventComposer.jsx:442`, `:478`) |
| RF26, RF27 | Toggle "Relations" ...; Toggle "Chains" ... | In Layers, turn on Relationships ...; In Layers, turn on Supply chains ... Cartographer only. | the switches print as "Relationships" and "Supply chains" (`src/components/map/LayersPanel.jsx:145`, `:164`, `:167`) |
| FQ1 | Credits, billing, gallery privacy, and how the simulator relates to AI. Account-specific controls (...) live on your Account page. | Your plan, credit balance and billing portal are on your Account page. | the first sentence lists the six questions under it |
| FQ14 | Still stuck? Reach Customer Support from your Account page. | Customer Support is on your Account page. | for the builder: off the Account page this line should be a link, and the Guide prints it as plain text |

One name is still UNPROVEN: "Settlement Editor" (RF4) prints nowhere. The builder finds the printed name.

### The four devices kept

"The self-ending war" (the owner's words of 2026-09-19); "a player-safe face you can turn around"; and the two
`PAGE-guide.md` kept ("keeps a world", "waits under a single button"). Each is about our own subject. If the
owner wants the peers' count of 1, the seat gives the plain forms in `PAGE-guide-2.md`, section 4.

### Left for the census under rule C

RF21 keeps "it always shows your latest changes". The sentence is pinned to the share panel's own words, so the
two change together when that panel is tabled.

## 3. The sign-in pages and the mails

The sign-in pages were already the plainest on the site: 443 words today, 430 after. The mails: 184 to 173.

| Row | Today | New | The chair |
|---|---|---|---|
| S1 to S5, the tab titles | Sign In; Create Your Account; Reset Password; Verify Your Email; Email Confirmed | Sign in; Create your account; Reset your password; Verify your email; Email confirmed | each matches its page's heading |
| S7 | Sign in to keep your work: saves and every settlement size. | Sign in to save your work and forge every settlement size. | |
| S9 | the placeholder in each field | cut | it says the label again |
| S13, S23 | "Forgot your password?" and "Remembered it? Back to Sign In" in the footers | cut | each is a second link beside the panel's own |
| S15 | or continue with | or | the buttons under it begin "Continue with" |
| S24, S27, S28, S30 | a secure link; a fresh one; a fresh link | a link; a new one; a new link | the pages gave one link five names |
| S21, S29 | Back to Sign In; Go to Sign In | Back to sign in; Go to sign in | |
| M2 | Your SettlementForge account is live. A few orientation notes: | Your SettlementForge account is live. | |
| M4 | Each town is the only coherent settlement that satisfies the constraints you set: sliders, terrain, trade, stress. | Each town satisfies the constraints you set: sliders, terrain, trade and stress. | as About's lead (RULED-2, B1-1) |
| M10 | the long dash before the sign-off | none | |

KEPT, WITH A TRACE OWED BY THE NEXT SEAT: M5 "Your first three saves are free." (three holds, `pricing.js:248`;
whether a deleted save frees its place is not traced) and M11, the retention notice (the code that removes
the settlements was not read). Each is a term a reader needs, so each stays as a fact once it is proven.

FOUND, FOR THE BUILDER: 23 copy keys print nowhere, among them "Coming soon. We're finishing the OAuth review."
and "By continuing you agree to the Terms and Privacy Policy." (`PAGE-account.md`, section 1). The mails are
kept in two copies that have drifted once.

## 4. For the builder, when the owner has passed the lines

- Pins that hold a changed line, changed in the same commit as the words:
  `tests/ui/howToUseLivingWorld.test.jsx:80, 92, 96`; `tests/copy/pricingP9.test.js:97, 111, 133-134`;
  `tests/copy/copy.test.js` (S15); `tests/lib/emailTemplates.test.js:118-122`; the allow-list entries at
  `scripts/lib/style-law-scan.mjs:246-251`.
- The sign-in errors' wiring (1.3) may move `tests/lint/errorCopyBaseline.test.js`: PLAUSIBLE, not opened.
- A mail's words change in both copies.

## 5. Not tabled yet

The Account page (`src/components/AccountPage.jsx` and its sections), signing out, deleting an account, and the
mails `save_confirmation`, `export_confirmation`, `credit_low` and `ops_error_alert`. The next seat takes them
after the census of pledges.
