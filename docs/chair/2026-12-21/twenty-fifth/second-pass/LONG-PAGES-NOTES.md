THE FIVE LONG PAGES, THE BUILDER'S NOTES (the twenty-fifth chair; 2026-12-22). The text of each page stands in LONG-PAGES.json beside this file, line by line, letter for letter, and it RULES: where a note below names a control, a count or a sentence that the text does not hold, the note is older and falls. The notes were read against an older copy: a line number may have moved. The marks here are plain; the text has the site's own curly ones.

HOW A LINE OF THE TEXT READS. `H1:`, `H2:`, `H3:` a heading; `P:` a paragraph; `LI:` a line of a list (numbered where the page's steps are numbered); `SPAN:` the words of a small line beside or under a name; a line in braces alone (`{anchor: x}`) is an instruction and is never printed. `[words](/address)` is a link. `{NAME=value}` is a constant read in the code, never typed. `{SUPPORT_EMAIL}` is the address in `src/copy/support.js`. `{goes in when it opens: X}` marks what waits: it goes into the source behind the switch of X, or, where the notes say so, stays out with one line in STATE.

# ABOUT
Paths are under the reading copy (the combined copy of 2026-12-21; your base is newer); "src/" is left out where the folder makes it plain. AM is src/components/howto/AboutManifesto.jsx.

**Order and anchors.** Units in lib/aboutMapping.js: hero, premise, mechanism, ai, table, time, compare, close. Every old anchor stands. One is new: unit `time`, source
`'added'`, anchor `when-time-passes`, heading "When time passes", no `door` (the section stays when the door opens; its mark alone goes). The heading of unit `table` changes with the page (lib/aboutMapping.js:72): "Yours to keep and to change". `compare` renders between
`time` and `close`, so AboutWhatThisIs.jsx can no longer set CompareSection after AboutManifesto: let the manifesto render it, or hand it in as its child. In CompareSection
"Campaign wikis" stands before "Map-first tools".

**The one mark.** `<UnderDevelopmentMark doors={[DOOR.REALM, DOOR.CUSTOM_CONTENT]} block />` under the heading "When time passes". The four marks inside sentences go.

**The drawing** (components/howto/aboutSchematics.jsx). `LOOP` = Conditions, Institutions, Economy, Powers, People. The words on the arc, typed twice (phone and desk), are "ask why, and
follow it back": two letters shorter than today's, and "Institutions" has 145 units between two stations. The caption is the FIGCAPTION. Its spoken name can be "The loop: from
conditions to people, and back", so that the browser test still finds it. The second drawing, `TickDiagram`, leaves the page with its caption. No new kind of drawing.

**Constants.** `CD.causal.variableCount` (16); `FREE_SAVE_LIMIT` (3, config/tierFacts.js:238); the village's name from the fixture, as ForgeExactDemo.jsx has it. The day's town and its
24 hours stand on the home page and in the Guide, and no longer here. `CD.pressures.count` is no longer read here. `shownOperations(CD.operations.entries).length` stays, in its new place.

**The button.** "Forge this exact village" is the home page's own line, `brief.forgeExact` with the fixture's size word (copy/landing.js:128, `tl('brief.forgeExact', { size })`):
ForgeExactDemo.jsx:79 reads it from there and types no words of its own. "a mountain village on a road" is the fixture's own `town.eyebrow` ("road village - mountain").

**What waits for a door.** Each line is in the text, marked {goes in when it opens}.

| Door | What happens on the page |
|---|---|
| Purchases (lib/launchGate.js:31-34) | "Narration opens at launch, when purchases do." goes. The wiki's second paragraph takes the place of its first. |
| "Remove narration" (row U07-c021, an addition) | Built: "You can remove it." goes in after "told for the table." Struck: it never goes in, and the home page's "You can remove it." (copy/landing.js:156) goes too. |
| The Surveyor's tab (lib/launchGate.js:73-76) | It has a switch of its own, which the mark does not read. When it opens, its two sentences go into "Where the AI fits" and ", and the Surveyor, the AI you ask about a settlement" leaves "When time passes". |
| The Compendium's Operations (its own switch) | The line goes in under "Check every cause". Today it stands at the head of "How a settlement is forged", and says "all 79" without saying of what; the page it opens calls them changes "that can be made to your settlements, campaigns, and account" (components/compendium/RegistryHubs.jsx:85). |
| The Realm and custom content | The mark goes when both are open, and no word has to change. If the Realm opens first, the mark moves to the sentence "So do gods, guilds and goods of your own ...". |
| The founders' roll | Stays where it is, at the foot of "Check every cause". |

**Guards worth having.** (1) The three quotations against their sources, so that a word changed there is changed here . THE COUNCIL'S MUST BE
READ AGAIN when the government and the powers are built anew (the owner's orders of 2026-12-22, 01:27 to 02:08 UTC): if "Power" then names the ruler in other words, the quotation takes them. (2) "the village", "too small
to keep a granary" against the fixture's size and houses. (3) "the granary reeve" and "the tavern keeper" against the catalogue's faces.

**Tests that hold a changed line** (read, not run):
- tests/ui/aboutManifesto.test.jsx: 52 the title; 58 "the dossier draws the maps"; 74 the narration; 75 the Surveyor (waits); 92 the nine pressures; 105 "send what you were looking at
  through Support, or email support"; 131 the button. Lines 91, 93 and 106 (no seed is asked for) hold.
- tests/ui/homeLanding.test.jsx:918 the button's words, now the same as the landing's; tests/lint/presumedThings.widened.register.json:670 the same.
- tests/design/aboutGrammar.test.jsx: 38 the anchors, one more; 63 the title; 94 two plates, now one. It also asks each section to stand under the rule with its own h2; the new one does.
- tests/components/aboutSplit.test.jsx: 117 `ADDED_UNITS`, with `time`; 125 `WHAT_THIS_IS_ORDER`; 147 the anchors; 679-688 `OWNER`, with `when-time-passes`.
- tests/components/lookSiteFiveSteps.test.jsx: 33 and 34 the captions; 55 the words of the drawing. tests/ui/aboutSchematicsFloor.test.jsx: 21 and 22, the words of both.
- e2e/about-schematics-phone.spec.js: it counts two drawings and eighteen words; there is one now, with eleven.
- tests/ui/compendiumOperationsHidden.test.jsx: 118 and 150 render the manifesto alone and look for the Operations' line, so the line stays in AM, behind its switch, and keeps its last words, "each with its class and whether it can be undone."
- tests/ui/howToUseLivingWorld.test.jsx: 126 "are all conditions" and 130 "priorities and supply chains" go; 128 "measures" holds.
- tests/copy/wordsBuildC.pins.test.js, the rows 3553, 3560, 3561, 3564, 3565, 3574, 3595, 3650, 1010; and 1011 only if its waiting line is kept out of the source. Rows 3552, 3570, 3596, 3601 and 3603 hold.
- tests/components/doorsCuresAboutCausal.test.jsx and tests/components/doorsGuideAboutManifesto.test.jsx: four marks in sentences become one under a heading. With them the rows for
  AboutManifesto.jsx in tests/helpers/doorSites/works.js and tests/helpers/doorSites/guide.js.
- tests/lint/presumedThings.widened.register.json:568 and on, and :28755: to be recorded again. tests/domain/guidanceRegistry.walker.test.js counts `title=`; six of these go.

**In step elsewhere.**
- lib/seo.js:88 and :90 end "where every fact has a cause." In step: "What SettlementForge is: settlements forged from the conditions you set, in a dossier that says what they rest on."
- components/compendium/CatalogTabs.jsx:308 says that two crises make a third: they do not.
- "the mill" can read otherwise in a reader's own town until a sawmill is no longer taken for a grain mill.

# GUIDE
Paths are under src/ of the reading copy unless they begin with tests/ or supabase/. Nothing was run in the checkout; the control names were matched against the source by the guard's own rule, in a script outside it.

## The page

- The page is components/HowToUse.jsx. The line under the title stands twice and changes in both: there (:538) and in components/howto/HandbookVoiced.jsx:16-20 (VOICED_HEADER). The new line has no link in it, so `subtitleTail` and the link between the two go.
- Under it stands one more paragraph, then the list "In this Guide".
- "Narrating a settlement and exporting its dossier as a PDF open at launch, when purchases do." (under "Take a settlement to the table") GOES OUT the day purchases open, when the two parts below it come in.
- A heading marked {goes in when it opens: ...} takes all that stands under it. A row whose name is marked takes its words with it.
- "Forge a town" is HomeHero.jsx's own template with the size chosen (:539); the Guide shows it with one size.
- The marks (eye, quill, die, round arrow, copy, bookmark) print no word and stand without quotation marks. "pub" is a word to type and no control: quotation marks alone, without `<Q>`.
- For the parts of "Advanced" the text says "go to" and not "open": it holds whether they fold or stand open.
- NAV_DESCRIPTIONS goes with "Find each page", SHARE_ENTRY_SENTENCES with the row "Share". DOSSIER_TAB_GROUPS stays with new lines. "Community" has two rows now, "Sharing" and "Comments", as the maker's own page has them.
- The search line of the page (lib/seo.js:89, "How to forge, keep and share settlements in SettlementForge.") is still true and stands.

## Anchors, in the order of the page (lib/aboutMapping.js:77-95)

| Unit | Anchor | Heading | |
|---|---|---|---|
| (the list) | guide-index-head | In this Guide | stands |
| quick | quick-start | Forge your first settlement | stands |
| new, `source: 'added'` | read-a-dossier | Read a dossier | new |
| new, `source: 'added'` | change-a-settlement | Change a saved settlement | new |
| power | power-user | Design your next settlement | stands, new heading |
| new, `source: 'added'` | keep-your-settlements | Keep your settlements in order | new |
| new, `source: 'added'` | share-a-settlement | Share a settlement | new |
| new, `source: 'added'` | at-the-table | Take a settlement to the table | new |
| living | the-living-world | The living world | not drawn until the Realm opens; then here |
| ref | reference | Look something up | stands, new heading |
| faq | faq | Look after your account | stands, new heading |

Every old `?tab=` link still lands where it did. The unit id `table` is taken by About.

## Constants

| In the text | Constant | Where |
|---|---|---|
| {DEFAULT_DAILY_FULL_CAP=1} | the same, with its noun as today (hero.v2.townOne, townMany) | lib/anonGenCounter.js:39 |
| {ANON_DRAFT_TTL_MS=24} | milliseconds, printed as hours | store/persistMerge.js:39. Privacy says the same 24 hours: both should read one source |
| {FREE_SAVE_LIMIT=3}, twice | the same | config/tierFacts.js:238 |
| {RETENTION_MONTHS=3} | the same | config/entitlementLadder.js:243, as the Pricing page reads it |
| {SINGLE_DOSSIER_PRICE=$2.99}, behind purchases | the same | config/tierFacts.js:255, imported there already (HowToUse.jsx:39) |

## GUIDE_CONTROLS (components/HowToUse.jsx:169-216)

34 keys stay, 8 go, 78 come (counted by script from the text as it stands: 66 on the page now, 12 behind purchases). Five that stay take one file more, or another: Institutions (components/OutputContainer.jsx, a settlement's page), Save (copy/townPages.js, the bookmark while something is being changed), Import (components/account/AccountDataPrivacySection.jsx beside the Gallery's), Report (components/gallery/GalleryComments.jsx beside the Gallery's), and Export PDF, which now is the button in components/settlement/ExportSheet.jsx ("Export Draft Brief" until row U11-r028 is built), behind purchases.

- **Go:** Canonize, Custom, Filters, Has neighbours, Import notes, In crisis, Pending edits, Stress.
- **Come, on the page now:**
  - components/OutputContainer.jsx: Crisis, Economics, Plot hooks, Notes, DM notes, Versions.
  - components/ConfigurationPanel.jsx: Cultural tradition, Regional threat, None, Abundant, Depleted, Magic in the world, No.
  - components/generate/: Sample settlements (FoundingWorlds.jsx); Balanced (characterPresets.js); Search this section, Services, Foundations (LayeredConfigurationPanel.jsx); Clear all (ResetConstraintsButton.jsx).
  - components/InstitutionalGrid.jsx: Forced, Excluded.
  - components/dossier/DossierSearchBar.jsx: Search this dossier. components/organic/SectionList.jsx: Jump to.
  - components/HomeHero.jsx: Forge a town (the template above). copy/en.js: Email me a sign-in link.
  - components/settlement/VersionsTab.jsx: Take a snapshot; Restore ("Revert" until row U11-r010 is built). components/new/tabs/NotesTab.jsx: Save notes.
  - copy/townPages.js: Add, Remove, What changes. components/townPages/TownBacksPage.jsx: Backs.
  - components/library/LibraryToolbar.jsx: Search this Library. components/SettlementsPanel.jsx: New campaign, Create. components/settlements/SettlementCard.jsx: Delete, Reactivate.
  - copy/sharing.js: Private, Public, Cover image, Preview as reader, Exit preview, Hide all secrets, Off, Stop sharing. copy/shareSettings.js: Summary, Description, Make new link ("Copy link" does not come: the copy mark prints no word). components/gallery/ReadersSay.jsx: Readers say. data/galleryReactionVocab.js: Good history.
  - components/AccountMenu.jsx: Account. components/account/AccountNav.jsx: Security, Data and privacy. components/account/AccountDataPrivacySection.jsx: Download JSON, Choose export file. components/account/AccountSubscriptionSection.jsx: Manage subscription. lib/routes.js: Reset password. lib/emailPreferences.js: Product updates.
- **Come, behind purchases:** Apply (components/account/ReferralRedeemBlocks.jsx, `account.redeemApply`); Narrate with AI, Narrate again, Export dossier (components/organic/DossierRail.jsx); Narrated (components/organic/DossierBar.jsx); Simulated (copy/en.js); Share the AI-narrated dossier (copy/sharing.js); Tonight (domain/summary/tonightSheet.js); World book, Player book, Campaign PDF (components/settlements/CampaignFolder.jsx).
- **Come, and not printed yet: each rests on a row.** Build the row first; if a row is struck, the Guide takes the old word.

| The Guide says | Today | Row | File |
|---|---|---|---|
| Restore this snapshot; Restore | Revert to this snapshot; Revert | U11-r010 | components/settlement/VersionsTab.jsx |
| Export PDF, behind purchases | Export Draft Brief | U11-r028 | components/settlement/ExportSheet.jsx |
| Resources and crises; Crises | Resources and stress; Stress | U04-c004 | components/ConfigurationPanel.jsx |
| Allowed | Allow, and nothing under "Institutions" | U04-r036, U04-c008 | components/InstitutionalGrid.jsx |
| Exports | Exports and imports | U04-r033 | components/generate/LayeredConfigurationPanel.jsx |
| Arrival scene | The settlement | U07-r015 | components/new/tabs/OverviewTab.jsx |
| Delete account | Request account deletion | U22-r009 | components/account/AccountDataPrivacySection.jsx |
| Remove narration, behind its own door | no such control | U07-c021 | components/organic/DossierRail.jsx |

Names in the rows of the page rest on rows too: "Campaign context" (U11-r022, today "AI notes"), "Rumours" (R25, today "Rumours & news"), "Crises and safety" (U18-r002, today "Stress and stability"). "Crime" among the five priorities is R25's name for "Criminal".

## What waits for a door

| Line | Door |
|---|---|
| The row "Guidance"; "Import" in the Gallery; "Narrate a settlement"; "Export a dossier as a PDF"; the row "Redeem code" | purchases. On that day "Narrating a settlement and exporting ..." goes |
| "Remove narration" | its control, once row U07-c021 is built |
| "To rename the powers ..." | the powers' renaming page |
| The row "Chronicle" | the Realm (row U11-r021 takes the empty tab away until then; if that row is struck, the row stands now with {under development}) |
| The row "AI provider and keys" | Ask the Surveyor |
| "Living world" and "Neighbours" in the Compendium's list | stand now, with {under development} |

The line on phones needs no change when purchases open: the part on exporting names the width itself, since a phone has no "Export dossier".

Left in the source with their words as they are, since OLD-guide.md does not show them: the unit "The living world" (components/howto/LivingWorldTab.jsx; its first lines still ask for canon, which R9 ends), the step "World Map" (HowToUse.jsx:287-288), the rows of "The Realm's map" and the paragraph on custom content (HowToUse.jsx:496-504), which belongs at the end of "Design your next settlement".

## Tests that hold a line changed here (none was run, and the text was bent to none)

| Test | What it holds |
|---|---|
| tests/lint/guideControls.guard.test.js | every quoted control and its file: the lists above. The first step and the custom content link keep their form |
| tests/components/guideGrammar.test.jsx | arm 3: the exact list of anchors, five today. Arm 4 still holds: #faq has no h3, folds nothing, links "Pricing" and says "answers the common questions" |
| tests/components/aboutSplit.test.jsx:117, 140-152, 195 | ADDED_UNITS, PUBLISHED_ANCHORS and the Guide's order of units |
| tests/components/aboutCurrent.test.jsx | "Find each page" and its rows; "In the Library" and "Export PDF" as anchors; the sharing row word for word. The names of the dossier's pages, both ways, still hold |
| tests/components/doorsGuideHowToUse.test.jsx | "Look it up in the Compendium", "Export a campaign as one PDF from its folder", "Manage your account", "Shape a settlement", the canon sentence, one mark while the Realm is shut (there are two now) |
| tests/components/doorsCuresGuide.test.jsx:51 | "Send the team a message from the footer." |
| tests/components/forcedHouseHelp.test.jsx:19 | the paragraph on a forced institution, word for word: two paragraphs now |
| tests/ui/howToUseLivingWorld.test.jsx:84 | "Read a dossier": still a heading |
| tests/components/handbookClaimsParity.test.js:62, 74, 79, 86, 89 | "Forced institutions stay, ..." as an anchor; the sentences on heresy and on crime |
| tests/ui/howToUseLivingWorld.test.jsx:60, 84, 112, 114-115 | "Shape a settlement"; "make institutions of that kind more likely"; "forced institutions stay ..." |
| tests/components/handbookVoice.test.jsx, howToInversion.test.jsx | the line under the title through VOICED_HEADER. "Forge your first settlement", "Compendium" and "and press" are still there |
| tests/copy/defencePrinted.test.jsx | "Defence" as a row: still so |
| tests/helpers/doorSites/guide.js | the closed doors' lines: the row on the map in the reference goes with "Find each page" |
| tests/lint/oneList.register.json, oneSpelling.register.json, presumedThings.widened.register.json | their entries for HowToUse.jsx |

# ROADMAP
Paths are under the reading copy (the combined copy of 2026-12-21; your base is newer).

- **src/data/roadmapLedger.js**, in this order: `the-dossier`, `at-launch` (new), `world-map` (new), `living-world`, `own-content` (new), `shareable-worlds`, `the-interpreter`,
  `campaign-import`, `deep-map`. The old ids stay. The page prints the ledger and nothing else, so no entry goes into RoadmapPage.jsx. The page has no anchors.
- **The two lines outside the entries** belong to the page, not to the ledger: the one under the title in its head (RoadmapPage.jsx:88-90, as About and the Guide have theirs), the other over the button (:101-106),
  with its link to Pricing. When a door opens, the last one is read again: what is no longer under development leaves it.
- **The fourth state.** In `ROADMAP_STATUSES` between `'building'` and `'available'`, for instance `'launch'`; its label in `ROADMAP_STATUS_LABELS` is "Available at launch", the words Pricing prints; its
  name in the `RoadmapEntry` type. `STATUS_STYLE` in src/components/howto/RoadmapPage.jsx:36-40 needs a row: the look of "Under development" serves.
- **The chip "Available"** is drawn in green (RoadmapPage.jsx:37) and follows the owner's order that no word is printed in green.
- **src/lib/seo.js:108**, in step: "The SettlementForge roadmap: what is available, what comes at launch, what is under development and what is being explored." It still holds beside the new line under the title.
- **Constants**: none on this page.
- **When a door opens** no word changes. The entry's state becomes "Available" and it moves up by itself (`orderedRoadmap`). An entry with two doors keeps the later state: the gods' (custom
  content, then the Realm) and the Surveyor's (the tab, then the Realm for a drafted realm).
- **Tests that hold a line** (read, not run): tests/copy/wordsBuildC.pins.test.js, rows 32329 ("and the rest is forged to fit them.") and 32330 ("A settlement that wears its history"), both still hold.
  tests/data/roadmapLedger.test.js and tests/design/roadmapGrammar.test.jsx read the ledger and follow it: no date, no doubled id, one section to a state, a chip beside each
  title, one button. tests/lint/partyPlacingLines.walker.test.js:152 keeps, word for word, a line the ledger no longer has; it wants a row for each of the two lines that now say "your
  players", as lines spoken to the DM. tests/lint/presumedThings.register.json:589, presumedThings.widened.register.json and presumptionClasses.register.json:703-705 keep old sentences and are to be recorded again.

# TERMS
Paths are under the reading copy (the combined copy of 2026-12-21; your base is newer). The page is src/components/legal/TermsPage.jsx; its parts are in src/components/legal/LegalPage.jsx.

**Anchors and order.** All eleven old anchors stand, and `terms-sharing` is new. The order: service, account, communications, content, sharing, use, billing, refunds, founder, availability, liability, contact. /refunds still opens at `terms-refunds` (src/AppViews.jsx:215).

**Kinds.** The three H3 are the first on a legal page. LegalPage.jsx has no part for one; `.sg h3` draws it already (src/styles/siteGrammar.css:125). They stay inside the section of `terms-refunds`, where a test looks for the mail link. No bold is left on the page.

**Constants.** `FOUNDER_SEATS` (src/config/tierFacts.js), `POLICY_EFFECTIVE_LABEL`, `POLICY_VERSION`. By the page's own rule a change of substance raises the version, and T-42 is one: on the day it goes live the date and the number move with it (src/lib/policyVersion.js:22,31). The owner says when.

**Links.** /account (twice), /pricing, /founders (new), /about/guide#share-a-settlement (new) and the Privacy policy three times, each to its own part: #privacy-messages, #privacy-lapse and, in the last section, #privacy-deletion. Both mail links keep their address and subject (src/copy/support.js).


**Tests that hold a changed line** (read, not run):
- tests/components/termsRefundsSection.test.jsx: 23-27 the five bold labels; 54 "the download right for it is forfeited"; 65 "Refunds and cancellation section"; 84-86 the link to Privacy, now in the section of `terms-contact` and called "Privacy policy". Lines 38-41, 53 ("its credit is returned automatically"), 55, 58, 66, 81-83 and 87 hold.
- tests/components/founderPurchasePathAbsent.test.jsx: 192, one comma. Lines 186, 189-191, 193, 196-206 and 211 hold: read again beside the section as the last hand left it.
- tests/copy/legalTextPin.test.jsx with tests/copy/pins/legal-terms.txt, and the hash at tests/design/legalLinkInk.test.jsx:30: the whole text, recorded anew in the same commit.
- tests/copy/legalNoteWords.test.jsx holds.

# PRIVACY
Paths are under the reading copy (the combined copy of 2026-12-21; your base is newer). The page is src/components/legal/PrivacyPage.jsx; its parts are in src/components/legal/LegalPage.jsx.

**Anchors and order.** All ten old anchors stand. Four are new: `privacy-usage`, `privacy-ai`, `privacy-export`, `privacy-lapse`. `privacy-deletion` goes to "Deleting your account", which holds seven of its twelve old clauses and is where the Guide's link means to land; the other five stand in the sections before and after it. The order: collect, usage, consent, never, ai, services, messages, payments, cookies, export, deletion, lapse, changes, contact.

**Links to an anchor.** The Guide and the Terms open this page at five of its anchors now (named under FOR THE CHAIR TO WEIGH). Nothing brings a reader to an anchor here today, so each of them would land at the head. `useAboutHashScroll()` (src/components/about/useAboutHashScroll.js) does it for About and the Guide: called in LegalPage.jsx, it serves both legal pages. /refunds keeps its own way (src/components/legal/TermsPage.jsx).

**Kinds.** The names of the four switches stand in quotation marks, as every control does on these pages. No bold is left on the page.

**Constants.** `ANON_DRAFT_TTL_MS` (src/store/persistMerge.js:39), printed in hours; if the store is too heavy an import for this page, the number moves to a small file that both read. `FREE_SAVE_LIMIT` as today. `RETENTION_MONTHS` (src/config/entitlementLadder.js:243), which Pricing prints already. `POLICY_EFFECTIVE_LABEL` and `POLICY_VERSION`: the date and the number move on the day it goes live, when the owner says (src/lib/policyVersion.js:22,31).


**Tests that hold a changed line** (read, not run):
- tests/components/privacyPolicyParity.test.js: 41 and 44 "four plain-language settings", now "Four switches", with the count still taken from the screen; 52 "market-research"; 53 "shared or licensed"; 54 "off by default"; 55 "We do not sell your personal data" (holds); 62 "the profile is locked", a capital now; 70 "three-month retention window", now `RETENTION_MONTHS`, to be held to migration 024; 74 "Operator communications"; 75 "consent-history record"; 76 "do not place tracking pixels"; 77 "Message bodies never enter analytics"; 78 "Deletion removes your direct notices". Line 64 holds.
- tests/copy/legalTextPin.test.jsx with tests/copy/pins/legal-privacy.txt, and the hash at tests/design/legalLinkInk.test.jsx:38: the whole text, recorded anew in the same commit.
- tests/lint/presumedThings.widened.register.json:710-723: two entries on the word "market", each with its sentence.
- tests/copy/legalNoteWords.test.jsx holds.
