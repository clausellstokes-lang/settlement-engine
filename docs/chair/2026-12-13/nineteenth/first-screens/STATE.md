# FIRST SCREENS READ 1: STATE

Seat: FIRST SCREENS READ 1, a reader by execution of the nineteenth chair. Branch `lane/first-screens-read-2026-12-14`,
made at `efa3ccd37ad7007459cbb81c8206b34dd8088e33` (the joined tree after the last plain lane's merge). Start file
`docs/chair/2026-12-13/nineteenth/prompts/START-FIRST-SCREENS-READ-1.txt` on the record at `8d16cbe78093`, sha256
matched. This seat writes only under `docs/chair/2026-12-13/nineteenth/first-screens/` and changes no product file and
no test. Every finding below was seen twice unless its row says otherwise.

## HOW THE WALK WAS MADE

- The built app (`npm run build` at the base) served by `vite preview` on 127.0.0.1:4173, walked by the container's
  own Playwright chromium. Every request that leaves 127.0.0.1 is aborted and logged: none was made in steps 1 and 2.
- Two windows: DESK 1440x900 and PHONE 390x844 (touch, mobile).
- NO ACCOUNT for the person's walk. Where the walk needs a signed-in size (thorpe, city, metropolis, the Basic and
  Advanced panels), it uses the e2e suite's own local session double (`settlement_mock_auth` in the browser's storage,
  as `e2e/flow-c-save-journey.spec.js` seeds it; a free tier). It is not a real account and calls nothing hosted. Rows
  reached that way say "SIGNED-IN DOUBLE". The build carries no hosted key, so the sign-in page prints the local-mode
  line, which a served release does not.
- Console errors and page errors were kept per step. In steps 1 and 2 NONE printed in either window. The only failed
  requests are the browser's own aborts of background video range requests (`net::ERR_ABORTED` on `.mp4` files that
  exist in `dist/`), which are not a find.

## UNIT 1: THE BUILD SERVED AND THE SMOKE CASE (09:43 UTC on 2026-12-14)

- `npm ci`: exit 0.
- `npm run build` (prebuild sitemap, vite build, postbuild prerender): exit 0; vite built in 58.29s; prerender wrote
  311 static route documents. Only the chunk size advisory prints; no error.
- `node --max-old-space-size=6144 scripts/boot-smoke.mjs --dist dist`, through `scripts/gate-tail.sh`: exit 0. 620
  chunks, 9555 static chunk edges, stage 2 620/620 chunks initialised, stage 3 shell mounted (18552 B under #root).
  "PASS: the built bundle boots."
- Served by `vite preview` on 127.0.0.1:4173: `/` answers 200; an unknown address answers 200 (the app's own notice).

## THE TABLE (steps 1 to 7 of the walk)

Worst first. Kind: FALSE, BROKEN, NOISE. Where: the screen. Acts: how to see it again. Win: the window(s) it was seen in.

| # | Kind | Where | What | Acts | Win | Picture | What the code says |
|---|------|-------|------|------|-----|---------|--------------------|
| 1 | FALSE | Landing (first screen), the sample dossier "Cnocby" | "Forge this exact settlement" under the sample "ROAD VILLAGE · MOUNTAIN, Cnocby, Population 82" forges, for a visitor with no account, "Cnocby, TOWN · POP. 348", with none of the sample's people. With the SIGNED-IN DOUBLE it forges the exact sample (VILLAGE · POP. 82). Sent to the chair at once. | /home, scroll to the sample, press "Forge this exact settlement" in a fresh window | desk (twice, fresh windows; the phone does not mount this section) | `08-find-exact-sample-desk.jpg`, `09-find-exact-result-anon-desk.jpg` | `src/components/home/LandingArtifacts.jsx:160-190` replays the fixture's config and says the output "can never disagree with the frozen artifact"; the no-account size rule (`src/config/tierFacts.js:46`, ANON_MAX_TIER town) forces Town |
| 2 | BROKEN | Tonight's sheet ("Open Tonight" on a dossier) | The sheet is not pinned to the screen. Its fixed layer is captured by an ancestor `.oc-arrival` with `will-change: transform`, so it rides with the page: on desk its panel spans y 366 to 1126 of a 900 window (bottom 226 px off-screen); on phone the page jumps to scrollY 393 and the panel spans 386 to 1146 of 844, its lower part under the pinned bottom nav and the page's "↑" button over its text; scrolling carries the whole sheet away with the page. Content is reachable by scrolling. Sent to the chair at once. | forge any town, press "Open Tonight" | desk (2 towns), phone (3 towns) | `04-tonight-anon-desk.jpg`, `04-tonight-anon-phone.jpg` | `src/components/OutputContainer.jsx:1047` says the overlay "takes over the full viewport" |
| 3 | FALSE | Page that makes a settlement, Advanced, the "?" of "Regional Threat" | Help reads "Heartland = monsters are rumor. Frontier = active patrols. Plagued = the militia ...". The select offers "Safe Heartland / Active Frontier / Embattled Region": no "Plagued". Sent at once. | SIGNED-IN DOUBLE, /create, Advanced, "?" beside Regional Threat | desk, phone | `06-find-help-threat-desk.jpg` | `src/copy/en.js:857`; options at `src/components/ConfigurationPanel.jsx:461-463` |
| 4 | FALSE | Same page, the "?" of "Magic in the World?" | Help titled "Magic Level" describes "None / Low / Medium / High"; the control offers only "Yes. Magic exists / No. Historical mode". Sent at once. | as row 3, "?" beside Magic in the World? | desk, phone | `07-find-help-magic-desk.jpg` | `src/copy/en.js:861`; options at `ConfigurationPanel.jsx:476-478` |
| 24 | FALSE | The Guide (/about/guide): Quick start step 6, Power user step 4, and the paragraph on the Narrative AI Prompt | "copy the Narrative AI Prompt for any AI assistant"; "The Narrative AI Prompt is for deeper work. The export packs the full brief ... as a structured prompt"; "Narrative AI Prompt ... exports are also available in the detail view." A saved settlement's page offers Session Mode, Edit (Cartographer), Polish with AI, Export Dossier (shut until launch) and Share to Gallery: no such export. No component outside the Guide's own pages builds one. | /about/guide; then a saved settlement's page (SIGNED-IN DOUBLE) | desk, phone | none | `src/components/HowToUse.jsx:237`, `:255`, `:332`; `src/components/howto/HandbookVoiced.jsx:62` |
| 5 | FALSE | Same page, Basic, archetype "Theocracy" | The preset (its own words "Church controls civic life"; the summary reads "Religion-led") gives a ruler of the church in 4 of 10 forges: Town 3 of 3 (Temple Council), City 1 of 2, Village 0 of 2 (Elected Reeve, Elder Council), Hamlet 0 of 1, Thorp 0 of 1, Metropolis 0 of 1 (Grand Merchant Oligarchy). With size left Random, a person who picks Theocracy most often gets no theocracy. | SIGNED-IN DOUBLE, /create, Basic, Theocracy, Forge a draft; read "Governed by" | desk (10 forges) | none | `src/components/generate/characterPresets.js:23` sets military 52; the Compendium's own condition for a theocracy is "Religion ≥72, Military ≤45" (`src/domain/compendium/catalogData.js:42`) |
| 16 | FALSE | A fresh dossier, the coach "X is ready. WHAT'S NEXT" | For a visitor with no account, step 2 of 3 reads "Export PDF". The dossier's only PDF road, "Buy this dossier", prints "Available at launch" and is disabled; the coach's line is a label with no action. | forge a town with no account, press Next on the coach | desk (3 towns; the phone shows no coach) | `14-find-coach-export-step-desk.jpg` | `src/components/generate/nextSteps.js:68` offers the export step to every reader |
| 17 | BROKEN | A fresh dossier, the same coach | The coach card lies over the dossier until closed: the fifth Systems Health card ("Reliance on magic") and the end of the market line under it; over the "How it was made" drawer's steps when that is open. | forge any town; open "How it was made" | desk (every forge, more than five) | `10-find-coach-over-drawer-desk.jpg` | `src/components/PostGenCoach.jsx` |
| 6 | FALSE | Pricing page (Wanderer), the at-cap panel on /create | "Forge any size, from hamlet to metropolis" (twice on Pricing, once on the at-cap panel's Wanderer card). The smallest size is Thorpe; the panel's own line above says "unlock thorpe, hamlet, village, city, and metropolis". | /pricing; or forge three towns with no account, press New Draft | desk, phone (pricing); desk (panel) | none | the size list in `src/components/new/design.js:27` starts at thorp |
| 25 | FALSE | Compendium index (/compendium) | The card "My Custom Content" prints "Available at launch"; the page it opens prints "Under Development", and Pricing marks custom content "Under development". Two marks for one shut door, one of them a promise. | /compendium | desk, phone | `17-door-custom-content-desk.jpg` | `src/lib/underDevelopment.js` (DOOR.CUSTOM_CONTENT closed) |
| 26 | FALSE | Gallery, an address that names no published settlement (/gallery/<name>) | "This link is not available. Shared maps and campaigns are under development." said of any settlement link that is gone. Deliberate in the code: while both share doors are shut the page cannot tell a map's link from a campaign's. | /gallery/no-such-slug | desk, phone | none | `src/hooks/useGalleryPageState.js:226-231` |
| 27 | BROKEN | Account, Data and privacy (SIGNED-IN DOUBLE) | "AI-prose research. This switch is off and controls nothing." A control that does nothing, by its own words. | /account, Data | desk, phone | none | |
| 7 | FALSE | Landing, "THE VOICE" sample, the "Narrate" button | Beside a sample town the page has just shown, "Narrate" answers "NOTHING TO NARRATE YET. The Narrative Layer reads a town that already exists. Forge a settlement first, and the voice is waiting on its dossier." The control does nothing for the sample it sits under. | /home, scroll to THE VOICE, press Narrate | desk, twice (the phone does not mount this section) | none | `src/copy/en.js:516` |
| 8 | NOISE (one word for one thing) | Dossier header and tonight's sheet of a thorp | The size reads "Thorp" ("Aberwick Thorp · population 14"; the sheet's "THORP · 14 pop") while Create, the sizes' "?" and the Basic select say "Thorpe". The Size "?" itself says "Thorpe through Metropolis ... a thorp can carry". | SIGNED-IN DOUBLE, forge a Thorpe | desk (2 thorps) | none | `src/components/new/design.js:19`: "thorp READS AS Thorpe ON EVERY READER-FACING SURFACE" |
| 9 | NOISE | Landing, "THE VOICE", the Raw column | "route: road · Picked from coherence-safe pool: road, road, road, isolated, isolated."; "institution: blacksmith · selected (Base chance 4% lifted by ×2.50 from nearby resources + terrain.)" Raw keys and the machinery's reasons, on the selling page. | /home, THE VOICE | desk | none | `src/components/home/landingFixture.js:103`, from `src/generators/steps/resolveConfig.js:283` |
| 10 | NOISE | Landing, THE REALM paragraph | "Every one of those is a record the engine wrote" (the machinery's name). | /home | desk | none | `src/copy/landing.js:202` |
| 11 | NOISE | Page that makes a settlement, the "?" helps | "Cultural tradition": 'A "germanic" town and a "south-asian" town' (raw keys) and "Drives the prose of the place more than the math"; "Age": "More about settlement-age in the Compendium" (a raw key); "Size": "institution count, NPC count, district count, and what kinds of stressors"; "Terrain": "Frontier terrains bias toward militarized institutions" (no terrain is called frontier). | SIGNED-IN DOUBLE, Advanced, each "?" | desk, phone | none | `src/copy/en.js` near 850 to 861 |
| 12 | NOISE | /create headline, both the no-account and signed-in cards | "The town is simulated, so each piece explains the others." (the machinery, on a working surface) | /create | desk, phone | `02-create-anon-desk.jpg` | `src/copy/en.js:79` |
| 13 | NOISE | /create, no-account card | "Without an account, settlements are capped at town size. Sign in to push further. Sign in ." The line says "Sign in" twice, and the link stands apart from its full stop. | /create with no account | desk, phone | `02-create-anon-phone.jpg` | |
| 18 | NOISE | The DM Screen (/screen, from the Guide's "Open the DM Screen"), the Session Ledger | "Kept verbatim on the receipt. Flavor only: the engine does not read it." (the machinery's name); "Canonize this settlement to write a chronicle line." shown to a visitor who can neither save nor canonize ("Record it" stays disabled; canonizing lives in the Library's More actions). | forge a town with no account, Guide, "Open the DM Screen" | desk, phone | `11-dm-screen-desk.jpg`, `12-dm-screen-phone.jpg` | `src/components/tableLedger/TableLedgerPanel.jsx:227` and `:233` |
| 19 | NOISE | Dossier, Systems, Outlook | "Judged at the first survey; not re-run since." ("re-run": the machinery) | any dossier, Systems, Outlook | desk, phone | none | |
| 20 | NOISE | Dossier, Systems, Magic | A heading "ENVELOPE" over Availability, Legality, Institutional control: the machinery's word. | any dossier, Systems, Magic | desk, phone | none | |
| 21 | NOISE | Dossier, Notes, AI Notes | "Woven into AI narration as established campaign flavor. Settlement facts still win where they conflict. It may therefore appear in generated prose ... You confirm it before each AI run, and DM Notes are never included." An instruction of four sentences on a working surface. | any dossier, Notes, AI Notes | desk, phone | none | |
| 22 | NOISE | Dossier, Systems, Power; the NPCs' group headings | A power named "Military/Guard" (a slash-joined category as a name): "Ruler Military/Guard", "MILITARY/GUARD (2)". | any dossier with a guard power, Systems, Power | desk, phone (two towns) | none | |
| 23 | NOISE | Tonight's sheet, PEOPLE TO VOICE | A cleric's role prints twice: "the senior priest · Senior cleric". | forge towns until a cleric is voiced | desk (Kilfield, Steinfurt) | none | |
| 28 | NOISE | Library with no account | "A NOTE FROM THE SURVEYOR. Your shelves stand empty, and that is only the first morning of your survey. Every realm here began exactly where yours does now." (a reassurance and ornament on a working surface) | /settlements with no account | desk, phone | `20-library-anon-phone.jpg` | |
| 29 | NOISE | A saved settlement's page, the rail (SIGNED-IN DOUBLE) | "Polish with AI. 5 credits · streams section by section · partial failures keep your raw draft intact" (the machinery's working and a reassurance under a label). | Library, Open a saved settlement | desk (three views) | none | |
| 30 | NOISE | Compendium head; the Guide; About, What this is | "How the simulator builds and runs a settlement."; the Guide's "the simulated state", "the economic engine"; About's "The simulator derives the dossier". The machinery's names on reference pages. | /compendium, /about/guide, /about/what-this-is | desk, phone | none | |
| 14 | NOISE | /create, the button that saves on a fresh dossier (signed-in) | A button reads "Save this settlement first" beside "Save to Library": an instruction as a label. | SIGNED-IN DOUBLE, forge, read the dossier's foot and tonight's sheet | desk (2 towns) | none | `src/copy/en.js:1595` |
| 15 | NOISE | Sign-in dialog | "Running in local mode. No backend configured." Prints only because this build has no hosted key; a served release does not print it. Listed for completeness, not a release find. | /signin | desk, phone | none | `src/copy/en.js:345` |

ORDER: the rows stand worst first; each keeps the number it was pushed under, which the chair's rulings cite.

RULED BY THE CHAIR ON ROWS 1 TO 15 (N-134 point 2, read at 10:34 UTC), noted so the table reads true: row 7 is NOT
FALSE (a refusal with its remedy; this reader agrees); rows 9, 12 and 14 STAND; row 15 is not a release find; the
others are ruled for cure (row 1 by its point 1, JOIN CURES 9; rows 2, 5 and the sheet's part of row 8 to FIRST SCREENS CURES 1;
the header's part of row 8 to the cures' builder; rows 3, 4, 11, 13 and 6 to the plain seats; row 10 becomes "the
simulator"). Rows 16 to 30 are not yet ruled.

## THE FIRST TEN MINUTES (THIS READER'S JUDGEMENT, NOT A FIND)

1. Yes: a person who runs a game and has never seen the app forges a town and reaches tonight's sheet from the screens
   alone, with no account, in three acts and about twelve seconds, in either window.
2. The landing's first button leads straight to the one choice a visitor has and the forge button; nothing stalls there.
3. The stall is after the forge: "Open Tonight" is a small text button under the epigraph, and the coach beside the
   dossier speaks of saving, exporting and refining, never of tonight.
4. When the sheet opens it does not hold the screen (row 2); on a phone its foot is under the bar and it scrolls away
   with the page, which reads as broken.
5. The sheet itself serves the table: what is urgent, two people to voice with what they want, what the players test
   first, three hooks.
6. A visitor who tries the landing's sample first gets another town (row 1): the first promise the page makes fails.
7. The DM Screen is reached only from the Guide; neither the dossier nor the sheet leads to it.
8. A careful person on the Advanced panel meets helps that name options the controls lack (rows 3 and 4).

## WHAT EACH STEP FOUND CLEAN, AND WHAT WAS NOT REACHED

ROW 8 GROWS: the Gallery's collections print "Thorp Settlements" beside "Thorpe" in the Gallery's own size filter
(/gallery/at-war, MORE COLLECTIONS; desk, phone).

STEP 5, THE PLAYERS' PAGE AS THE MAKER REACHES IT: the page a player opens (a gallery listing or an unlisted link) is
NOT REACHED: publishing needs the hosted side ("Export to gallery" is disabled in this build). The maker's own player
face is the DM Screen's "Player view" (desk, phone): it prints "Player-safe", the town's name, size, people and counts,
and "Secrets, DM notes, and covert marks are hidden on this face. Show it to your table." Nothing false or broken was
seen on it. The curation in the share sheet ("Per-member visibility: All follow the settlement") prints; it was not
worked further. No picture of it, by the brief. One sentence met in passing went to the chair by message alone.

STEP 6, THE EXPORTS' DOORS: RUN: the Account's "Download JSON" (SIGNED-IN DOUBLE): the file downloads (248,409 bytes),
opens as JSON with version, exportedAt, profile, settlements (the one saved, whole: name, tier, settlement, config,
campaignState, id, savedAt), campaigns, customContentArchive, serviceRecords, preflight. SHUT UNTIL LAUNCH, read for
what they print: the printed dossier, the module's files and the share card sit behind "Export Dossier. Available at
launch" (disabled) on a saved settlement's page, and "Buy this dossier. Available at launch. One-time, no account
needed." (disabled) on a no-account dossier. The Library's "Upgrade. Available at launch" (disabled). No export a
person can start without paying makes an empty or unreadable file.

STEP 7, WHAT STANDS CLEAN (desk and phone, no console error, no sideways scroll): the Library (no account, and signed-in
with one saved settlement, its card, Open, More actions, Delete), the Gallery (it prints "0 public settlements" without
the hosted side, its filters and sorts), the Gallery's collections (/gallery/terrain/mountain, /gallery/at-war), the
Guide, the Compendium and an entry (/compendium/theocracy), About (/about and /how-to and /compare go to "What this is"),
the Roadmap, the Founders' Hall, the First Hundred, the DM Screen with nothing open ("Open a settlement from the
Library."), /workshop (goes to /create), /map (goes to /realm). THE FOUR SHUT DOORS, CONFIRMED as the owner ordered:
the Realm (/realm, and /map to it), the Compendium's custom content (/compendium/custom), the Gallery's Maps tab and its
Campaigns tab each print "Under Development" in gold lettering and nothing behind it works (`16`, `17`, `18`, `19`).

STEPS 3 AND 4, WHAT STANDS CLEAN (both windows unless named): every top tab and sub-tab of a dossier opened (Summary:
Overview, Foundations, Plot Hooks; Systems: Institutions, Services, Economics, Resources, Power, Defense, Magic, Outlook;
World: NPCs, Relationships, Daily Life, Traditions, History, Rumors & News, War, Faith; Notes: DM Notes, AI Notes,
Chronicle), each with no console error and no sideways scroll; every "?" pill opens and closes; a person's card opens
(flaw, ties, wants, secret); the search finds ("guild") and says when nothing matches ('Nothing in this dossier matches
"zzqx".'); "Full relationship web" goes to Relationships; "How it was made" opens its drawer (desk). The DM Screen's
counts agree with the dossier ("30 named folk" against "30 Key NPCs"; "40" against "40"). The War tab prints "Under
development", as the release's marks do.

THE ROAD TO TONIGHT'S SHEET, timed from a cold load of `/` with no account: 3 acts. Desk: landing painted 1.1 s; act 1
"Forge your first settlement" to the create card 1.5 s; act 2 "Forge a town" to the dossier 9.8 s; act 3 "Open
Tonight" to the sheet 11.6 s. Phone: 1.1 s, 1.4 s, 10.4 s, 12.2 s. Where a person stalls: "Open Tonight" is a small
text button (11 px on desk, 85 x 30) under the epigraph, never named by the coach, whose three steps are save, export
and refine.

SEEN ONCE, NOT A FIND (for the second half's sample or a later eye): in one Mesoamerican-inspired town a person named
"Rain Goddess Xib" and a "Veloz Xib"; in the same town the Power tab's "Military/Guard holds the governing seat" while
"Its seat is held by Xiuhcoatl May", who is first of the Military Council and not of Military/Guard; a person's card
printing "Temperament: candid" and "Disposition candid"; a metropolis's sheet "Defence Massive walls and fortifications,
Multiple garrisons, Professional city watch, Multiple adventurers' guilds." (a raw list); the "How it was made" drawer's
step names ("Resolve configuration", "Subsume duplicates", "Cascade institutional effects").

STEPS 1 AND 2, WHAT STANDS CLEAN (seen in both windows): the landing's first screen; /home and / (which goes to /home);
the sign-in dialog's states reachable without the hosted side (/signin, /register, /reset-password); /set-new-password;
/verify-email and /confirm-email (each prints its expired-link line and a way back); /pricing; /terms, /privacy,
/refunds; an unknown address (prints "NO SUCH PAGE. There is no page at /no-such-place-here ..." over /create);
/checkout/success with no session (prints that the purchase could not be verified, with a way to support); /account
(goes to sign-in); /admin (prints that it is for the team). No page scrolls sideways at phone width (measured per
page). The no-account allowance counts true: "1 free settlement today, plus 2 rerolls", then "Rerolls left today: 1",
then the at-cap panel after the third forge. Thorpe, Town, Village (Theocracy) and Metropolis forge in 5 to 11 seconds
on the desk with every step of the progress list ticked and no error.

NOT REACHED IN STEPS 1 AND 2: the hosted side of sign-in, register and reset (no key, by rule); a paid checkout.

## SIGNED BY THE SEAT (N-96)

- (b) Two honest readings of "with no account" against "forge one at the smallest size ... and the largest": the walk
  is made with no account, and the sizes and panels a no-account visitor cannot reach are reached through the e2e
  suite's own local session double, each such row so marked. No real account, nothing hosted.

## RESUME PLAN

A successor on another account starts alone: fetch this branch; `npm ci`; `npm run build`; `npx vite preview --port
4173 --strictPort --host 127.0.0.1`; walk with Playwright's chromium (require('playwright'), launch with no options),
every request off 127.0.0.1 aborted. The signed-in double: `localStorage.setItem('settlement_mock_auth', ...)` with the
shape in `e2e/flow-c-save-journey.spec.js` lines 28 to 37, set by an init script before the first load. Units done: 1 (the build and smoke), 2 (steps 1 and 2), 3 (steps 3 and 4: rows 16 to 23), 4 (steps 5 to 7: rows 24
to 30), 5 (the close: one table worst first, the first ten minutes, the chair's rulings noted). THE READ IS CLOSED.
What a successor could add, none of it owed by this brief: a house's card as its own dialog and a rumor's "DM truth"
(not opened: the harness's clicks did not land, no find); the share sheet's curation worked further (it prints; the
players' page itself needs the hosted side); the rows "SEEN ONCE, NOT A FIND" seen a second time or let go.
