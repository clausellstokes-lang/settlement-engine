# "Early access": every place the product says it, read against the hero's new label

SITE-WORDS 10, 2026-12-08. The product read on the fourth join, commit c0a157a5ce (`git show c0a157a5ce:<path>`).
Nothing was built or run. Every changed line is the owner's to veto: name its row. CONFIRMED means read in the code at
the file and line named; the rest is PLAUSIBLE and says so. The form is `PAGE-library-2.md`'s. Marks: kept, changed,
cut, listed. A changed line carries its kind: (a) printed by this page today; (b) printed by another page today, named;
(c) new words. Word counts are this seat's hand count.

The owner's word (the record, W-167, 2026-12-07): the landing's hero gains the label "Early access" with, under it,
"Back us on Kickstarter." linked to a page he has yet to name ("Follow us on Kickstarter." while that page is not yet
live). With that label the phrase names THE WHOLE RELEASE. W-166 stands beside it: "Available at launch" names the
later launch and stays.

The search: `git grep -n -i "early access" c0a157a5ce -- src public` finds seven lines in six files; three of them are
comments and print nothing. A search for the same idea in other words ("beta", "pre-launch", "early release", "first
phase") in printed strings of `src/copy` and `src/components` finds none.

## 0. For the owner first

| What | Row | Wrong today whatever he decides, or his word |
|---|---|---|
| The Surveyor's badge on the landing and on Pricing ("AI · early access"). Once the hero says "Early access" for the whole release, the badge reads as "the Surveyor is open in this release". It is not open to a visitor: it runs only with Cartographer (`src/config/entitlementLadder.js:130`, `free: false`), and Cartographer cannot be bought before launch (the landing's own "See Cartographer" wears "Available at launch", `src/components/home/LandingBelowFold.jsx:639-641`). Proposed: "AI" | EA1, EA2 | his word. It supersedes RULED-1's L11 and P3 ("AI, early access"), which were ruled before W-167 |
| The workshop's badge "Early access" means something else: that the AI's write stages are new and their results are still being measured (`src/components/surveyor/surveyorPanelKit.jsx:45-46`). With the hero's label the two meanings share one phrase. Proposed: "In testing"; the alternative is to keep it | EA3 | his word |
| The founder's perk "Early access to new simulators". It prints nowhere in this release (CONFIRMED, row EA4). Whether a founder was shown it when given a chair is his fact: what a founder was told stays given (WORDS-RULES 7.7) | EA4, EA5 | his fact |
| A dead design sample still holds a price for a founder's chair, "forever", and the same perk (`src/components/organic/samples/fixtures.js:71-73`). It prints nowhere (row EA6) | EA6 | a builder may delete it; no words needed |

## 1. The hero's two lines (the owner's and the chair's, listed as given)

| Row | File and line | Line | Words | Mark | Why |
|---|---|---|---|---|---|
| H1 | `src/components/HomeLanding.jsx`, between the reassurance line (`:163-165`, `hero.reassure`) and the scroll cue (`:176-190`, `hero.scrollCue`) | Early access | 2 | listed | the owner's (W-167). No sign |
| H2 | the same place, under H1, a link to the page he names | Back us on Kickstarter. / while that page is not yet live: Follow us on Kickstarter. | 4 | listed | the owner's, refined by the chair (W-167). No sign. The switch between the two forms, and the line's end when the campaign ends, are a builder's conditions: named, not done |

A NOTE FOR THE BUILDER, read at c0a157a5ce: on a phone the scroll cue is not mounted (`HomeLanding.jsx:176`,
`!isMobile`), so there the label sits under the reassurance line with nothing below it in the hero.

## 2. The places that say "early access" today

| Row | File and line | Today | Words | What a reader takes it to mean once the hero carries the label | New | Words | Mark | Why |
|---|---|---|---|---|---|---|---|---|
| EA1 | `src/copy/landing.js:289` (the Surveyor's card in the closer's tier strip, printed by `src/components/home/LandingBelowFold.jsx:467-474`, which splits the badge at " · " and colours each part) | AI · early access | 3 | today: the Surveyor is newer than the rest of the site. After the label: the Surveyor is part of the early-access release and can be used now | AI | 1 | changed (a) | THE BADGE NO LONGER DISTINGUISHES, AND WHAT IT SEEMS TO SAY IS NOT SO FOR A VISITOR. The whole release is early access, so the badge adds nothing to the hero; and read with the hero it offers the Surveyor now, when the Surveyor needs Cartographer (`src/config/entitlementLadder.js:130`), which is available at launch (`LandingBelowFold.jsx:639-641`). CONFIRMED. The card's own body already says "with Cartographer". "AI" keeps the disclosure that the tier is the AI workshop (WORDS-RULES 7.5). A8 goes with the dot. The other badges on the strip stay as RULED-1 ruled them ("Free account", "Premium", "By invitation") |
| EA2 | `src/copy/pricingPage.js:35` (Pricing, the Surveyor's band, printed by `src/components/pricing/PricingBands.jsx:68-73`) | AI · early access | 3 | as EA1. On Pricing the Cartographer card beside it carries the launch pill | AI | 1 | changed (a) | as EA1. The band's lead says "with Cartographer" (`pricingPage.js:36`) |
| EA3 | `src/components/surveyor/surveyorPanelKit.jsx:49` (printed once, beside "Surveyor's workshop", `src/components/surveyor/SurveyorWorkshop.jsx:257-259`; the badge takes no `show` there, so it always prints) | Early access | 2 | today: the code's meaning, an honest label on the AI's write stages "until its live metrics mature" (`surveyorPanelKit.jsx:45-46`; the server stamps it on each write, `src/lib/surveyorWrite.js:118`). After the label: the site's early-access release, the same words as the hero | In testing | 2 | changed (c); his to choose | ONE PHRASE, TWO MEANINGS. The hero's phrase ends when the release becomes the launch; this one ends when the AI's results are measured, and the two need not end together. The reader of the workshop is a founder or staff before launch, and may never see the hero (a signed-in member is sent to Create). The alternative is to keep "Early access": while the release is early access it is true in both senses. "Preview" was weighed and not proposed: the product already uses it for a plan shown before it is applied (`PAGE-library-2.md`, R12) |
| EA4 | `src/copy/en.js:652` (`pricing.tiers.founder.features`, the fourth item) | Early access to new simulators | 5 | after the label: early access to this release, which every visitor has. Before it: a perk of seeing later simulators first | cut, if it ever prints again | 0 | listed; FOR THE OWNER | PRINTS NOWHERE IN THIS RELEASE. CONFIRMED: the key is read only by the tier card (`src/components/pricing/PricingTierCards.jsx:74`), which Pricing draws only for tiers that are not by invitation (`src/components/PricingPage.jsx:361`, `:369-370`); the teaser on Create reads the public tiers only (`src/components/AnonTierTeaser.jsx:26`, `:75`); the Founder Charter band prints no perk list (`PricingBands.jsx:131-151`). For a new reader it is a pledge of what we will do (rule C.1) and names nothing the config holds. RULE C.7: if a founder was shown this line when given a chair, it stays given to that founder. Whether one was is HIS FACT |
| EA5 | `src/copy/en.js:710` (`pricing.variant.tiers.founder.features`, the fourth item) | Early access to new simulators | 5 | as EA4 | cut, if it ever prints again | 0 | listed; FOR THE OWNER | as EA4: the variant is read by the same tier card (`PricingTierCards.jsx:71`). The same list's first line, "Everything in Cartographer, forever", is `PLEDGES.md`'s HC14 and is not tabled again |
| EA6 | `src/components/organic/samples/fixtures.js:73` (a design sample's Founder card: "$99", "one-time", "Claim a founder seat", "Everything Cartographer runs, forever", and the perk) | Early access to new simulators | 5 | nothing: no reader sees it | none | 0 | listed | PRINTS NOWHERE. CONFIRMED by a search of `src`: no product module imports the samples' registry (`src/components/organic/samples/registry.jsx`); two files name the samples in comments only (`src/components/OutputContainer.jsx:1045`, `src/components/pricing/PricingTierCards.jsx:34`). It is a dead fixture that still prices a chair given by invitation. Deleting it is a builder's work, not a words change |

NOT PRINTED, NOT TABLED: the comments that use the phrase (`src/components/pricing/PricingBands.jsx:46`;
`surveyorPanelKit.jsx:45-46`; `src/config/pricingDisplay.js:67-77`, the flag `earlyAccess: true`, which no component
reads; the server functions' comments in `supabase/functions/`).

## 3. Lines that speak of launch, read with the label (kept)

| Row | Line | Where | Read with the label | Mark |
|---|---|---|---|---|
| LA1 | Available at launch (the pill, and the dialog's title) | `src/components/primitives/AvailableAtLaunchPill.jsx:17`; drawn in 42 places in 31 files (a count of `<AvailableAtLaunchPill` in `src`), and on every gated export | now early access, later the launch: the two words name two events, in order, as W-166 reads them | kept, listed (W-166) |
| LA2 | the launch dialog's sentence | `src/components/primitives/AvailableAtLaunchDialog.jsx:34` | tabled in `PAGE-frame.md`, row LD2: it says a settlement is saved where it is not | see the frame |

## 4. The measure

| Section | Rows | kept | changed | cut | listed | Words today | Words after |
|---|---|---|---|---|---|---|---|
| The hero's lines | 2 | 0 | 0 | 0 | 2 | 6 (new) | 6 |
| "Early access" today | 6 | 0 | 3 | 0 | 3 (EA4 to EA6; none prints) | 8 printed (EA1 to EA3) | 4 |
| Launch, read with the label | 2 | 0 | 0 | 0 | 2 | | |
| TOTAL | 10 | 0 | 3 | 0 | 7 | 8 printed | 4 |

SIGNS BEFORE AND AFTER (the printed rows): A8, the dot between two meta items, 2 before (EA1, EA2), 0 after. Rule C,
a pledge: 2 lines (EA4, EA5), neither printed today; after, none printed. One phrase with two meanings: 1 (EA3), 0
after if the owner takes "In testing". No new line carries a sign: each was read against WORDS-RULES section 3.

THE PINS. A search of `tests`, `e2e` and `scripts` at c0a157a5ce for "early access", "EarlyAccessBadge" and "new
simulators" finds nothing: no test holds any line of this file. Every other test that reads the badges was searched
for "AI · " and the Surveyor's badge key: none.

## 5. For the builder, when the owner has passed the lines

- EA1: `landing.js:289`. The landing's renderer splits a badge at " · " (`LandingBelowFold.jsx:467`). With "AI", and
  with RULED-1's "Free account", there is one part left in each badge: the split stays harmless, and its colour rule
  for a "Premium" part (`:470-472`) is untouched.
- EA2: `pricingPage.js:35`.
- EA3: `surveyorPanelKit.jsx:49`, on his pick.
- EA4, EA5: no change while they print nowhere. If the Founder's card ever prints again, the perk is cut for a new
  reader, with RULED-4's FQ9 and HC rows.
- EA6: the dead sample, on a builder's own ticket.
- H1, H2: the hero's builder, after the reset and his word (W-167). The label is set in the page's gold, not in the
  doors' lettering and not in the cue's spaced capitals (the chair's refinement, W-167).
