# DOORS CHECK 1: STATE (closed 2026-12-08, 18:10 UTC)

STATE: `git rev-parse HEAD` = 1aeee92d6a89164e7519ff5687c34e28f90cf152 (the join), read as is. A reader: no source and no
test changed. The whole read: **DC1 AMEND**.

| guarantee | word |
|---|---|
| 1. A closed door shows the two words and nothing of its feature | **DC1 AMEND** |
| 2. "It should not work": no open page works a closed feature | **DC1 AMEND** |
| 3. The census holds, and it is whole | **DC1 AMEND** |
| 4. Reopening is clean | **DC1 STANDS** |

Four findings went to the chair by message (rule 13 and the start file): two under guarantee 1, two under guarantee 2.
This file names none of them. One ruling of the sixteenth chair is judged wrong in that message, because the judgment
names a place.

## Method

- THE SITE AS SERVED: `VITE_SUPABASE_URL=https://mock.supabase.co VITE_SUPABASE_ANON_KEY=mock-anon-key-for-e2e npm run build`
  (the e2e configured server's own dummy values, so the client takes the hosted path), exit 0, 313 prerendered documents;
  served by `npx vite preview --port 4173`. A second build of the same tree with `--manifest` into scratch gave the same
  638 asset names; from its manifest the closed features' OWN chunks were computed (`tools/chunks.cjs`: everything the
  Realm's lazy body and the Surveyor's custom content stage reach, less everything an open page reaches without passing
  them): 51 chunks. The Gallery's Maps and Campaigns are static imports of the Gallery's chunk, so they have no chunk of
  their own (what of a closed page's code is in the build is DOORS CHECK 2's).
- DOUBLED: every request to the backend host is answered by a route double of this seat's and RECORDED (the session and
  the profile's tier and role, a credit balance of 0, every RPC null, every table empty, every function 503); every
  other off-origin request is refused and recorded (none was made). Identities: a visitor; free; Cartographer
  (`premium`); an elevated account (`premium`, role admin), the only kind the doubles admit to the Surveyor.
- OPENED DOORS: two dev servers in local-data mode (`npx vite --mode e2e`), the join on 5181 and the doors' base
  d7cff3c6d4 on 5182 (a detached worktree outside the tree, `node_modules` linked to the join's install; the two lock
  files are byte-equal). Doors opened only by the doors lane's own spec-side double (`e2e/support/openDoors.js`,
  `openDoorsInSource`), routed in the browser. Nothing under `src/` changed. Sign-in by the app's own mock seam; one town
  made once on the base by the real Create flow and Save, and the SAME stored save served to every side.
- THE COMPARISON (`tools/reader.cjs`): per page, the `main` region's text lines and its visible controls
  (`role:name`, links with their address), the marks with the text of the line each stands in, the doors, the title and
  description; compared as multisets of lines and of controls.

## What ran (counts)

- Guarantee 1: 272 door visits (17 addresses, 4 identities, 1440, 1024, 768 and 390 wide); 82 opener probes (every flag
  of the flag registry on and off by address, on by store; the app's own stored keys with a stored campaign, stored
  custom content and a remembered campaign; deep links; back and forward twice; a reload in mid navigation; the
  browser's service workers and caches); the request log of every visit kept.
- Guarantee 2: the Surveyor as the elevated account: every stage, and five routed prompts; a town canonized by its own
  control, read with the Realm closed and opened; the advance's callers read in the code.
- Guarantees 3 and 4: 371 page reads (22 addresses for a visitor, 31 with the town's eight tabs for Cartographer, in 7
  conditions: base, every door open, every door closed, each door alone); the pricing FAQ expanded on the built site.

## 1. A closed door: DC1 AMEND

HOLDS, by execution: at every width and for every identity the Realm (`/realm`, `/map`, `/realm/`, `/?view=realm`,
`/?view=map`, every query parameter the router reads, a hash), My Custom Content (`/compendium/custom`,
`/compendium?mode=custom`, `/compendium?cat=deities`), the Gallery's Maps tab and Campaigns tab, and a campaign's party
link (`/gallery/<slug>` and `/gallery?slug=`) show exactly the two words (the drawing's title and the panel's text are
"Under development" and nothing else), no mark, no iframe, the header and the footer, no sideways scroll. The lettering is
520 px wide at 1440, 1024 and 768 and 300 px at 390, inside a panel of 1168, 944, 688 and 334 px. No chunk of a closed
feature was fetched on any visit or probe. No probe opened a door (82 of 82). No service worker, no cache. Unknown
addresses under a door (`/realm/x`, `/map/x/y`, `/compendium/custom/x`) land on Create with the site's not-found note.
`?view=map` on any address sends it to the Realm's door (16 visits): a closed door either way.

A PLAIN MAP'S PARTY LINK shows "Back to gallery" and "This settlement is not available." and no door: by the code, the
same as the base (only a campaign's party link has a page).

WHAT MUST CHANGE (public): for every signed-in account the app's sign-in load asks the backend, on EVERY page and so on
each door's page, for the account's saved maps with their map data (free and above), and for its custom content
definitions and content environments (Cartographer and above). The door pages make no request of their own, but the
guarantee as written ("no request for the feature's data ... from load") does not hold. The chair rules whether the
load may keep these reads (then the guarantee is narrowed to the page's own requests) or must stop them while the doors
are closed. Two further findings went by message.

## 2. No open page works a closed feature: DC1 AMEND

HOLDS, by execution: the workshop's Content stage shows the custom content door; Run shows the Realm's door; Build is
the settlement scope only, with no scope switch; prompts that ask for a realm, an advance or a run land on the Realm's
door; a custom content prompt lands on its door; Apply and Corpus are open (W-145). A canonized town's rail offers "Apply
your first event" with the Realm closed and "Send it to the Realm" when the Realm alone is opened (rows 2 and 3).
READ IN THE CODE, NOT REACHABLE AS A PERSON: "no stage asked for, or an unknown one" (every routed prompt names a known
stage; `openingStage` returns the first open stage, Build). A REALM'S STORED TIME (W-142's callers), read: the controls
that advance are mounted by the Realm and the Run stage only; the catch-up that advances a living campaign fires when a
campaign becomes active, and nothing on an open page makes a campaign active (its callers are the Realm, the Gallery's
two closed tabs, Instant World and the advance itself), so on the DM Screen the Auspice and the temper picker cannot
run and nothing is written or kept. W-142's LEFT for the Auspice stands. MAP SHARE AND CAMPAIGN SHARE: no open page
starts, changes or advances either, beyond the take-down the chair accepted (W-150).
WHAT MUST CHANGE: two places sent by message.
NOT READ AS A PERSON: the "Charter a road" tab (the seat's town never reached the neighbour card; the code withholds the
tab while the Realm is closed, `SettlementDetailLinkNeighbourCard.jsx:24`).

## 3. The census: DC1 AMEND

(a) READ AS A PERSON, closed and opened, as ruled: rows 2, 3, 5, 6, 20, 31 to 41 as they print on the landing and
Pricing (13 marks on Pricing, 3 on the landing, the third stop's control and caption withheld), 42 to 48 (8 marks on
the Guide, 1 on About, the Guide's two buttons and its link withheld), 49 and 52 (left, as they print), the four closed
pages, row 38's two tasks marked on Pricing (and see guarantee 2), and the FAQ's cancelling sentence not rendered
(T-4 (d) as built). A mark naming two doors stays while either is closed (the landing's three). NOT READ AS A PERSON
(the seat's pages and data did not reach them; each asks the registry in the code and the lanes' tests hold them):
rows 1, 4, 7 to 19, 23, 28, 30, 50, 51.

(b) THE SEAT'S OWN SEARCH. Lines on open pages that name a closed feature and are in no row:

| page | words | class (census rules) |
|---|---|---|
| Terms | "... generates tabletop-RPG settlements from a constraint-based simulation and, optionally, runs them forward ..." | B by the rules (says a closed feature runs); legal text, the owner's |
| DM Screen (nothing open) | "Open a settlement from your library to set the table: its dossier, its ledger, and its auspices will gather here." | B (the auspices cannot gather while the Realm is closed) |
| Account, subscription | SB3, below | B |
| the Guide's search description | "... the living world, and the reference spine." | L (names the guide's own section, which is marked) |
| Gallery hubs' search descriptions (`/gallery/at-war`, `/gallery/most-alive`) | "... campaigns whose realms are at war: sieges underway ..."; "... the most deeply simulated campaigns ..." | L (published, stored data) |
| Gallery terrain hubs | "... import them into your own campaign." | L (a settlement imports from the Gallery; campaigns are Library folders) |
| What this Is | "The simulation never just changes a number. Each tick produces a before-and-after diff ..."; "... The chronicle that writes itself is derived from those receipts" | L (the engine's mechanism, as row 49) |
| Compendium | the section "Living World"; the entry "My Custom Content" | L (a reference section; the door's own entry) |
| Roadmap | "Advance time and the region keeps going ..." | L (listed under BUILDING; true) |
| a town's page | "Canonize for Campaign"; "Marks this town as part of your campaign world. Future changes become events on a timeline." | L (the town's own lifecycle, open) |

(c) THE LINES THE WORDS RULINGS SENT:

| row | where | class | why |
|---|---|---|---|
| H4 | the save meter's Cartographer clause | W, as built | not rendered while the Realm is closed (`SaveQuotaMeter.jsx:61`, `:90`): CONFIRMED |
| B7 (paused) | `libraryDeleteHandlers.js:126` | B, and a dead end | prints for a campaign that holds a paused advance from before; resuming or undoing it is only on the Realm, so that town cannot be deleted while the Realm is closed (whether the refusal relaxes is the owner's, as row 20 was) |
| B7 (in flight) | `:129` | L | cannot print: no advance can start on an open page |
| D10 | DM Screen, "Session prep" over the Chronicler's Letter | W | the frame fills only from an active campaign, which no open page can set; with the Realm closed it is always empty (the defect the words seat named becomes permanent) |
| D11 | the Auspice | W | cannot run while the Realm is closed (same reason); "Open a canonized realm ..." leads into the closed page |
| D12 | the temper picker | W | the same |
| section 5 | `LivingWorldSignalRow.jsx` on every Library row | L | prints only for a town that carries a stored live world ("Under siege by ...", "At war, besieging ...", "Patron faith: ...", "Disposition: ..."): stored data, it claims nothing works |
| SB3 | `AccountSubscriptionSection.jsx:91` | B | sells custom content, unmarked |
| DA8 | `AccountDataPrivacySection.jsx:442-443` | L | says what the export holds; true |
| DA9 | `:446-451` | L | the same |
| DA12 | `accountImportBody.js:209`, `:229` | W | pitches the paid tier on a closed feature (W-127 ruling 3) |
| DA14 | `:486-488` | L | a true report of what was imported |
| DA15 | `:490` | L | the same |

(d) T-10, THE CLOSER: gallery import IS open (a settlement imports into the Library from the Gallery's open settlement
side, `GalleryPage.jsx`; the tier cards print "Import settlements from the Gallery" with no mark). The closer's line
("Unlimited saves and unlimited exports. The living simulation: the Realm, wars that end themselves, custom content, and
gallery import." and the mark) reads as if gallery import were closed. THE LEAST CHANGE, as a guarantee: the mark ends a
clause that names only closed things; gallery import stands outside that clause, named as the open thing it is.

## 4. Reopening: DC1 STANDS

With every door open, every page read as the base reads it, but for these differences, each named with its maker:

| page | difference | made by | the record |
|---|---|---|---|
| landing | the closer's Cartographer line, "Unlimited saves and unlimited exports." first | the doors | accepted, W-157 |
| Pricing | each split bullet is two bullets with capitals ("Campaigns" / "A chronicle that writes itself"; "Custom content" / "Import settlements from the Gallery"), so two more check marks | the doors | accepted, W-157 |
| Guide | "Mark Canon before sharing the dossier publicly." | the doors | accepted, W-149 |
| Pricing | the service line "Set a realm to living, and when you come back ..." | 7479022403 (site defects C, P10) | not a door's |
| landing | the realm paragraph's week-twelve sentence | 194de33b7c (site defects C, P40) | not a door's |
| landing (signed in) | a "Library" control | 1c70e65056 (site defects B, P29) | not a door's |
| What this Is, Founders | "The Portability Covenant", "The Founders' Covenant" | bc60ea96bc (site defects C, P36) | not a door's |
| Gallery | the terrain and culture chips' names | 21de59497e (site defects C, P12) | not a door's |
| Create, sign-in, Account | page titles | 689a80e337, 42c3d84572 (site defects A, P30) | not a door's |
| sign-in | the fields carry no placeholder | e083f16187 (site defects A) | not a door's |
| Library | a row's date and "Delete" | c43bf23bea (site defects B) | not a door's |
| DM Screen | the empty screen links to the Library | b441bde829 (site defects B, P28) | not a door's |
| a dead address | the not-found note | 4b35bf4f24 (site defects B, P26) | not a door's |

No mark and no door shows with every door open. Not seen, so not compared: row 10's sentence and the refusal's two
words (a local engine never refuses); row 39's description is the base's with the door open. W-150's section "Shared
maps and campaigns": it asks no door (neither its file nor its mount reads the registry), so with every door open it
shows exactly when the person has a listed or linked share, as with the doors closed; the base has no such section;
accepted by W-150. ONE DOOR AT A TIME: each of the four, opened alone, returned only its own controls (the Realm's 8 on
its page, the custom page's 8, the Maps tab's 5, the Campaigns tab's 6, the Guide's 2 and 1, the landing's 1), removed
only its own marks (Pricing: 10 with the Realm, 3 with custom content; the Guide: 7 and 1; About: 1 with custom
content), and no control returned that every door open does not return. The two-door marks stayed.

## Tools

Committed under `tools/` (run from that folder; Playwright from the container): `chunks.cjs <manifest.json>`,
`lib.cjs` (the recording double), `g1.cjs [base]` (the doors at four widths), `g1b.cjs [base]` (the opener probes),
`g4.cjs` (needs the two dev servers above), `g4sum.cjs base-open|closed-open|one`, `g3scan.cjs [n]`, `reader.cjs`. Kept in
scratch, not committed, because each shows a step of a finding sent by message: the party link rows of the door sweep,
the Surveyor runs, the map address probe.

RESUME: nothing is left of this seat's line but the chair's rulings.
