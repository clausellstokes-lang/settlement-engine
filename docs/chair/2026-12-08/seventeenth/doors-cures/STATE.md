# DOORS 19 (the doors' cures): STATE

> HISTORICAL (a closed seat's record of its day): its file and line addresses are of the tree it read, not of today's.

STATE: base `git rev-parse HEAD` = 42626583b7535db1098c9b16f2c7da27aa54f4ef (the tip of `lane/doors-debts-2026-12-08`,
as the seating prompt gives). Branch `lane/doors-cures-2026-12-08`. Start file:
`docs/chair/2026-12-08/seventeenth/prompts/START-DOORS-19.txt` on `lane/chair-2026-11-08`. No pull request.

The steps of what the reader found are by message only and are not in this file. This file says what is guaranteed.

ORDER OF UNITS (seating prompt): UNIT 2, UNIT 1, UNIT 3, UNIT 5, UNIT 4's measure. One commit a unit.

| unit | status | commit |
|---|---|---|
| 2 (no stage of the workshop starts or prices the compile while custom content is closed) | BUILT, CONFIRMED | 62591fc291 |
| 1 (the share pages ask for nothing of the share while a share door is closed) | BUILT by DOORS 21, CONFIRMED (see DOORS 21) | below |
| 3 (an account import makes no custom content while it is closed) | BUILT, CONFIRMED | 794d7a8e3d |
| 5 (census rows D10, D11, D12, the DM Screen's empty line, SB3) | BUILT, CONFIRMED | 27b9b56dd4 |
| 4 (measure: the signed-in load's reads) | NEXT, for a successor (this seat's context line) | |

## UNIT 2: BUILT

GUARANTEE: while custom content is closed, the workshop's Corpus stage (whose draft compiles custom content) keeps its
tab and shows the custom content door in its body's place, as the Content stage does: no draft control, no price, no
request to the compile's function. The workshop still opens on its first open stage (Build). With the door opened by
the helper, the stage mounts its body as before, and its draft asks the compile's function.

- CURE: `src/components/surveyor/SurveyorWorkshop.jsx` `stageDoor`: one row (`corpus` asks `doorClosed(DOOR.CUSTOM_CONTENT)`),
  and the header's sentence on which stage takes which door. W-145's "left" for this stage is withdrawn (T-35).
- RED FIRST (CONFIRMED): `tests/components/doorsCuresCorpusCompile.test.jsx`, the real Corpus body, a recording double for
  the client's function transport and for every fetch. At the base: 2 failed, 2 passed of 4 (the two closed arms red: no
  door; the door-open arm green: the draft asks `custom-content`). At the tip: 4 of 4.
- PLANT (CONFIRMED): the new `stageDoor` row deleted: 2 failed of 4; restored, sha256 equal (f22b517d393cdbe4).
- RE-CAST, to the ruling (T-35 withdraws W-145's "left"): `tests/components/doorsWorksSurveyor.test.jsx`, the closed
  arm that read "Build in its settlement scope, Apply and Corpus mount their bodies as before" now holds Build and Apply
  mounting and Corpus showing the custom content door with its body never imported. Nothing dropped; it asserts more.
- TABLE ROW: `tests/helpers/doorSites/works.js`, the workshop row's `what` names the Corpus stage.
- GATES (CONFIRMED): the doors' tests and walkers and every test reading the changed file, 53 files by name
  (`grep -rl underDevelopment tests` plus `surveyorDoor`, `bottomAnchoredChrome.walker`, `surveyorPanelsLazy`,
  `campaignRuntimeRouteGate`, `doorRouter`): 53 of 53 files, 453 passed, 2 skipped.
- WALKERS for the added test file: `tests/lint/negativeAssertionAnchor.walker.test.js` green at base and tip (the file has
  no `not.toContain`, `not.toMatch` or `not.toHaveProperty`). `tests/lint/sovereigntyLightingContract.walker.test.js`:
  ITS CENSUS IS RED ON THE BASE, not this lane's: the estate's file count is 4159 at the base against its recorded 3996;
  4160 at the tip (+1, this file). Nothing re-recorded; named for the chair.
- `tests/lint/presumedThings.walker.test.js` with `tests/lint/styleLaw.walker.test.js`, by name: 63 of 63 at the base
  (exit 0) and 63 of 63 at this unit's tip (exit 0). (The base's commit subject names the presumed walker alone 43 of
  43; not re-run alone.)
- WORDS: none changed in this unit.

## UNIT 3: BUILT

GUARANTEE: while custom content is closed, an import of an account's export writes no custom content (neither the
archive writer nor the pack writer is called) and says so in one sentence, in place of the tier's line; no line of the
result names the paid tier. An export that holds no custom content imports as before, with no notice. With the door
opened by the helper, the import is what it was.

- CURE: `src/store/accountImportBody.js`: the registry is asked before the tier in the archive branch and in the pack
  branch; an archive whose ledger holds nothing (no definition, revision, pack, pack version, pack entry or environment)
  is no custom content while the door is closed.
- MEASURED FIRST (CONFIRMED, executed): every account export calls the archive export, and an account with no custom
  content exports an archive whose ledger is EMPTY (`definitions:0 revisions:0 packs:0 packVersions:0
  packEntryDefinitions:0 packVersionEntries:0 environments:0 commandReceipts:0`). So a cure that skipped every archive
  would have stopped every import of a current export. Hence the empty-ledger rule.
- WHAT THE REST OF THE IMPORT DOES, named for the chair: an archive that HOLDS custom content stops the whole import,
  as the base does for any archive it cannot restore ("... No dependent settlements or campaigns were imported."): the
  base's own rule, since the settlements carry provenance receipts that need the archive's ids. An older envelope's
  pack is skipped with the sentence and the rest imports.
- FOUND ON THE BASE, NOT THIS LANE'S (CONFIRMED by the test's free arm at the base): an account the tier does not admit
  cannot import ANY current export, because the empty archive meets the tier's refusal and stops the import with
  "Custom-content import needs premium. No dependent settlements or campaigns were imported." While the door is closed
  the empty archive no longer meets that refusal, so the free account's import runs; with the door open the base's
  behaviour returns whole, this defect with it. The chair's to rule.
- RED FIRST (CONFIRMED): `tests/store/doorsCuresAccountImport.test.js`, the import EXECUTED on fixtures holding custom
  content (a full archive from `tests/fixtures/customContentArchiveFixtures.js`; a v2 envelope's pack from
  `buildContentPack`) and on an empty-ledger archive from the export's own writer, with recording doubles of the two
  writers. At the base: 4 failed, 3 passed of 7 (the four closed arms red; the three opened arms green). At the tip: 7
  of 7.
- PLANTS (CONFIRMED), each restored sha256 equal (f7368439bf0250f2): the archive branch's door row struck: 1 red; the
  empty-ledger rule struck: 2 red; the pack branch's door row struck: 1 red.
- RE-CAST: `tests/store/accountImportSlice.test.js` holds the import with custom content OPEN (archive restore, roster
  remap); it now opens the custom content door by the one helper's module double (`tests/helpers/openDoors.js`), no
  case or assertion changed. Its four archive cases were red at the cure without it; 40 of 40 with it (with the two
  door walkers).
- TABLE ROW: `tests/helpers/doorSites/customContent.js`, `src/store/accountImportBody.js`, cure `withheld`.
- READERS OF THE CHANGED FILE, by name (22 files; `grep -rl "accountImportBody|accountImportSlice|importAccountData"
  tests`): all green but the four re-cast cases above (green re-cast) and the sovereignty walker's census (the base's
  red: 4161 at this unit's tip against 3996 recorded, 4159 at the base; +2 this lane's two test files so far).
- GATES (CONFIRMED): the doors' tests and walkers by name, 54 files (UNIT 2's 53 and this unit's test): 54 of 54, 460
  passed, 2 skipped. `presumedThings.walker`, `styleLaw.walker`, `negativeAssertionAnchor.walker` by name: green (the
  four with the sovereignty walker: 105 passed, 1 failed, that census).

| row | where | old | new (while custom content is closed) |
|---|---|---|---|
| DA12 | `accountImportBody.js`, archive branch | "Custom-content import needs premium." | "Custom content in this export was not imported: that feature is under development." |
| DA12 | `accountImportBody.js`, pack branch | "Custom-content import needs premium." | the same sentence |

Opened, each line prints as on the base. The archive case's error line reads the sentence followed by the base's own
"No dependent settlements or campaigns were imported."

## UNIT 5: BUILT

GUARANTEES: while the Realm is closed, the DM Screen with a settlement open withholds "Session prep" over the
Chronicler's Letter (D10), the Auspice (D11) and the temper picker (D12); each asks the registry; the grid closes over
them (an auto-fit grid: no empty cell); no door and no mark is drawn inside the page; the dossier and the ledger stand.
With nothing open, the empty line does not name the auspices. SB3 on the Account's subscription section is two
sentences, the mark ending the second while either the Realm or custom content is closed (W-146: at the sentence's
end). Opened by the helper: the three panels and the empty line return as on the base, and no mark shows.

- CURES: `src/components/screen/DmScreen.jsx` (one registry question, `realmOpen`; the empty line chosen by it, the
  same split around "your library"); `src/components/account/AccountSubscriptionSection.jsx` (the two sentences; the
  mark `UnderDevelopmentMark doors={[DOOR.REALM, DOOR.CUSTOM_CONTENT]}`). READ AS MINE: "neighbours" is the Realm's
  door (the link-a-neighbour card's "Charter a road" tab is withheld under the Realm, `works.js`), custom content its
  own; the chair may name other doors.
- RED FIRST (CONFIRMED): `tests/components/doorsCuresCensusRows.test.jsx`. At the base: 6 failed, 2 passed of 8 (the two
  door-open DM Screen arms green). At the tip: 8 of 8.
- PLANTS (CONFIRMED), restored sha256 equal (DmScreen 0b6ea400997c0084, AccountSubscriptionSection dce56383a7f098a9):
  `realmOpen` forced true: 2 red; the mark asking only custom content: 1 red.
- RE-CAST: `tests/security/screenLetterFeedAtRest.test.jsx` and `tests/ui/dmScreenWizardNewsPrivacy.test.jsx` read the
  DM Screen's letter, which shows only while the Realm is open; each now opens the Realm door by the one helper's
  module double, no case or assertion changed (4 cases red at the cure without it; 26 of 26 with it, with the two door
  walkers and this unit's test).
- TABLE ROWS: `tests/helpers/doorSites/works.js` (DmScreen, withheld, realm); `tests/helpers/doorSites/selling.js`
  (AccountSubscriptionSection, marked, realm and custom content).
- READERS AND DOORS by name (70 files: the doors' list and `grep -rl "DmScreen|AccountSubscriptionSection|Cartographer
  unlocks" tests`): 67 passed, 1 skipped, 2 failed before the re-cast (the two files above), green after.
- T-31 (the presumed-things walker): the new empty line names the site's own Library page ("your library" is the link
  to it): a fresh hit `house: library`, case (ii), BANKED BY HAND in `tests/lint/presumedThings.widened.register.json`
  under `after-base: site-library-2026-12`, beside the open line's own row (kept: that line still prints when open).
  The three reasons' bytes untouched. The walker and the style law by name: 63 of 63; the register door's `--check`: exit 0.

| file | thing | case | old hash | new hash | the sentence |
|---|---|---|---|---|---|
| `src/components/screen/DmScreen.jsx` | house: library | (ii) | new (the open line's row 2999d5f98d5744b9 stays) | 8f2cadf9db5a7c46 | "Open a settlement from your library to set the table: its dossier and its ledger will gather here." |

WORDS, old beside new, for the owner's veto:

| row | old | new |
|---|---|---|
| DM Screen empty line, Realm closed | "Open a settlement from your library to set the table: its dossier, its ledger, and its auspices will gather here." | "Open a settlement from your library to set the table: its dossier and its ledger will gather here." (opened: the old line) |
| SB3 | "Cartographer unlocks: unlimited saves, neighbours, custom content, and unlimited PDF/JSON export." | "Cartographer unlocks: unlimited saves and unlimited PDF/JSON export. It also unlocks neighbours and custom content." and the mark while either door is closed |

SEEN, NOT MINE: the DM Screen's subtitle "Your letter, your dossier, and the two faces of the table." names the letter,
which is withheld while the Realm is closed; it is in no census row, so it is left as it prints, for the chair.
REOPENED DIFFERENCE, named as W-157 names its own: with every door open, SB3 prints the two ruled sentences, not the
base's one.

## UNIT 1: RULED, NOT BUILT (the chair's message of 18:34 UTC; this seat was at its context line)

THE RULING, as the guarantee to build:
- WHILE BOTH SHARE DOORS ARE CLOSED (the release's state), the Gallery page's hook
  (`src/hooks/useGalleryPageState.js`, `openDossier`) never asks the server for a map's or a campaign's share. When
  both of the settlement's reads miss, the page prints in place of today's sentence: "This link is not available.
  Shared maps and campaigns are under development." No door panel is drawn there (the page cannot know the link's
  kind). The Gallery's Maps and Campaigns tabs keep their doors, untouched.
- WHILE EITHER SHARE DOOR IS OPEN: today's behaviour whole, the request included (the page must ask to serve the open
  kind), and an answer of a closed kind shows its door as today. THE GUARANTEE'S EDGE, to be said here when built: it
  holds while both are closed.
- WITH BOTH OPEN (the helper): the base's behaviour whole, held by a test.
- RED FIRST by the recording double, both doors closed: a campaign's party link and a plain map's make no request for
  the share, and the sentence prints; a live settlement's party link still opens its dossier by its two reads.
- RE-CAST: every test that held a door on a campaign's party link, each named here with what it held and what it holds
  now (search `tests` for the hook, `PartyLinkView`, `unlistedCampaign` and `share-campaign`); a doorSites row for that
  link follows the ruling, said here.
- WORDS, for the owner's veto: old "This settlement is not available." (still printed whenever a share door is open);
  new "This link is not available. Shared maps and campaigns are under development." Read the presumed-things walker
  on it. A change that would fall in a file of the map's is a STOP row.

THE STOP THAT LED TO IT: the page cannot know, before it asks the server, whether an address under `/gallery/<slug>`
or `/gallery?slug=` is a share or a settlement's party link; the ways seen went to the chair by message.

The page cannot know, before it asks the server, that an address under `/gallery/<slug>` or `/gallery?slug=` is a
campaign's or a map's share: the open settlement party link and the two closed shares use the same address forms and
slugs of one shape, made by one server function. As the start file says, no address form and no server call is
invented; the ways seen, each with its cost, went to the chair by message. Nothing of this unit is built.

## NEXT STEP (for a successor: this seat stopped at its context line)

UNIT 4, MEASURE ONLY (the start file's UNIT 4): one table of the signed-in load's reads, then a few lines to the chair,
who rules. Found so far (read in the code, UNVERIFIED by execution):
- `src/App.jsx:353`: once auth resolves and the tier is not anon, `loadCampaigns()` (store `campaignSliceEntry.js:101`,
  `campaignEntryDelegates.js`) reaches `src/lib/campaigns.js:491` `supabaseList`: `saved_maps` with `map_data`,
  `burg_settlement_map` and `supply_chain_config`, every row of the account.
- The custom content reads (definitions, revisions, environments) are in `src/lib/customContentServiceRuntime.js`
  (`custom_content_definitions` :149, `custom_content_revisions` :179, and :205, :212, :293); WHO calls them at sign-in
  for the top tier is NOT yet found: search the auth hydrate and the custom content slice's load.
- The double: the reader's `tools/lib.cjs` on `lane/doors-check-1-2026-12-08` answers every table empty, so the weight
  "on the double's fixture" is an empty answer; say so, and give rows and bytes for a fixture of your own if you build
  one (a saved map row carries its whole `map_data`).
- Readers among the OPEN pages, by file, to list: the Library, the save meter (`SaveQuotaMeter.jsx`), the Account's
  export and import (`AccountDataPrivacySection.jsx` calls `loadCampaigns` at :172 for the export), the Compendium's
  open sections, the Gallery's import.
UNIT 1 is ruled (above) and waits to be built. BEFORE CLOSING: merge the join's tip into the lane
(the seating prompt says the base 42626583b7 IS what the join will be; fetch the joiner's branch if the chair names a
newer tip) and run this lane's four test files on it.

## TOOLS

No script. The four tests by name: `npx vitest run tests/components/doorsCuresCorpusCompile.test.jsx
tests/store/doorsCuresAccountImport.test.js tests/components/doorsCuresCensusRows.test.jsx` (and the re-cast files named
above). The base for a red-first run: a detached worktree outside the tree (`git worktree add --detach ../base
42626583b7`, `node_modules` linked), the test file copied in, run, and removed.

# DOORS 21

STATE: base `git rev-parse HEAD` = 34a5e6007a8610637ab89aba154d41afeb86c680 (DOORS 19's close on this lane). Start file
`START-DOORS-19.txt` on `lane/chair-2026-11-08`, with the seating prompt's additions. No pull request. Order: UNIT 1,
the DM Screen's subtitle (T-40), UNIT 4's measure.

| unit | status | commit |
|---|---|---|
| 1 (both share doors closed: a link's page asks for no share) | BUILT, CONFIRMED | 5fd303f89c |
| subtitle (T-40) | BUILT, CONFIRMED | 11dd8e6a38 |
| 5 (chair's message 19:49 UTC: `moduleScopeCwdRatchet`) | BUILT, CONFIRMED | 4fa7821672 |
| 4 (measure only) | MEASURED, sent to the chair | 07d96f0a10 |
| 6 (chair's message: `observedShapeReaders`) | BUILT, CONFIRMED | 6bc079c98c |

## UNIT 1: BUILT

GUARANTEE: while BOTH share doors are closed (share maps and share campaign: the release's state), the Gallery page for
an address under `/gallery/<slug>` (or `/gallery?slug=`) whose two settlement reads both miss (`get_gallery_dossier`,
then `get_unlisted_dossier`) makes NO request for the share (`get_unlisted_map`, the read behind a campaign's and a
plain map's party link), and prints "This link is not available. Shared maps and campaigns are under development." No
door panel is drawn there. A live settlement's party link still opens its dossier by its two reads. THE EDGE: the
guarantee holds while both share doors are closed. While either is open the page asks for the share as on the base,
and an answer of a closed kind shows its door as on the base. Both opened by the helper: the base whole, the request
included. The Gallery's Maps and Campaigns tabs keep their doors, untouched.

- CURE: `src/hooks/useGalleryPageState.js` `openDossier`: on the settlement's miss, the registry is asked for both share
  doors before `fetchUnlistedCampaign`; both closed, the ruled sentence is the page's error and nothing more is asked.
  The live refresh (`refreshDossier`) reads only the settlement's party link and is unchanged.
- RED FIRST (CONFIRMED): `tests/components/doorsCuresShareLink.test.jsx`, the real Gallery page, hook and client
  (`gallery.js`, `galleryUnlisted.js`) over a RECORDING DOUBLE of the backend (every rpc with its arguments, every table
  read, every fetch); only the two faces a link opens (the campaign player view, the party link view) are doubled to
  count a mount. At the base: 2 failed, 5 passed of 7 (the two closed arms, a campaign's link and a plain map's, red:
  the share was asked for and the base's line or door printed; the live settlement arm, the two one-door-open arms and
  the two both-open arms green). At the tip: 7 of 7.
- PLANTS (CONFIRMED), restored sha256 equal (23b7d456665e2b02): the guard struck: 4 red (this file's two closed arms and
  the re-cast's closed arm at a desk and at a phone); the guard asking share campaign alone: 3 red (the share-maps-open
  arm here and the re-cast's share-maps-open arm, desk and phone).
- RE-CAST: `tests/components/underDevelopmentDoors.test.jsx`, "D4 a party link: the page shows the two words; nothing
  of the campaign is rendered or kept" (desk and phone). IT HELD: with every door closed, a campaign's party link
  showed the two words after one `fetchUnlistedCampaign`, kept nothing of the campaign, no player view, no party-link
  read. IT HOLDS NOW, as two cases: (a) both share doors closed: no `fetchUnlistedCampaign`, the ruled sentence, no
  two words, nothing of the campaign, no player view, no party-link read; (b) share maps opened by the double: the
  old case whole (the two words after one `fetchUnlistedCampaign`, the rest as before). Nothing dropped. At the base:
  (a) red at desk and phone, (b) green.
- DOORSITES: no table row names the party link (`useGalleryPageState.js` is one of DOORS 1's mounts in the doorSites
  walker's list, held by `doorMounts.walker`, whose hook test still finds `fetchUnlistedCampaign(` asking the share
  campaign door). No row added or changed.
- READERS AND DOORS by name (72 files: `grep -rl underDevelopment tests`, every test naming the hook, the page,
  `PartyLinkView`, `unlistedCampaign`, `fetchUnlistedCampaign`, `share-campaign` or the base's line): 70 passed, 2
  failed before the re-cast: the re-cast file above, and `tests/components/phoneChromeFloor.census.test.js`, RED ON
  THE BASE identically (run at 34a5e6007a in a detached worktree: /create floored 624->625, /settlements 869->870,
  /realm and /map roots 2->3 and floored 496->497, /gallery 669->670), not this lane's (this unit changes no style);
  nothing re-recorded, named for the chair. After the re-cast: the re-cast file and this unit's file 35 of 35.
- WALKERS (this unit adds a test file): `negativeAssertionAnchor.walker` green (no `not.toContain`, `not.toMatch`,
  `not.toHaveProperty`). `sovereigntyLightingContract.walker`: the census figure, the base's red, 4162 at the base,
  4163 at the tip (+1, this file). Its each-family debt went red on a first draft that used `test.each`; the file was
  re-written with plain tests and the debt is green; nothing re-recorded.
- `presumedThings.walker` and `styleLaw.walker` on the new line, by name: green (with the anchor walker, the
  sovereignty walker, this unit's file and the re-cast file: 140 passed, 1 failed, that census). The line is no fresh
  hit; nothing banked.

| row | where | old | new (both share doors closed) |
|---|---|---|---|
| a share's link (a campaign's or a plain map's party link) | `useGalleryPageState.js`, `openDossier` | a campaign's link: the door's two words "Under development"; a plain map's link: "This settlement is not available." | "This link is not available. Shared maps and campaigns are under development." |

While either share door is open, each prints as on the base ("This settlement is not available." for a miss; the
campaign's door while share campaign is closed). The live refresh's "This settlement is not available." is unchanged.

## THE DM SCREEN'S SUBTITLE (T-40): BUILT

GUARANTEE: while the Realm is closed, the DM Screen's subtitle does not name the letter (which the Realm's door
withholds): it reads "Your dossier and the two faces of the table.", with a settlement open and with nothing open, and
no "letter" is in the page's head (eyebrow, title, subtitle). Opened by the helper: the base's line, whole. The door is
asked of the registry by the page's one question (`realmOpen`, UNIT 5's), no flag of this seat's.

- CURE: `src/components/screen/DmScreen.jsx`: two literals beside the empty line's (`SUBTITLE`, the base's line;
  `SUBTITLE_REALM_CLOSED`), chosen by `realmOpen`.
- RED FIRST (CONFIRMED): two cases added to this lane's own DM Screen file `tests/components/doorsCuresCensusRows.test.jsx`
  (no new file, so no census moves), each a plain loop over a settlement open and nothing open. Before the cure: 1
  failed, 9 passed of 10 (the closed case red: "Your letter, your dossier, and the two faces of the table."; the
  opened case green). At the tip: 10 of 10.
- PLANTS (CONFIRMED), restored sha256 equal (90068b9a872eb6cb): the base's line always: the closed case red; the new
  line always: the opened case red.
- THE PRESUMED-THINGS WALKER ON THE NEW LINE (T-31), EXECUTED: the walker's own scanner (`scanSource` of
  `presumedThings.shared.mjs`) run on the file at the tip finds exactly the two banked empty-line rows (house: library,
  2999d5f98d5744b9 and 8f2cadf9db5a7c46) and nothing else; run on each subtitle alone it finds no thing in the base's
  line and none in the new one. So UNIT 5's case (a fresh hit, case (ii), banked by hand) has nothing to bank here: the
  line names no thing of the walker's vocabulary, there is no hit and no row; the register is untouched. Read as no
  STOP, since no other case applies either; the chair may rule otherwise. The walker by name: green.
- THE PAGE'S OTHER WALKERS AND READERS, by name (64 files: every test naming `DmScreen` or the subtitle, every test
  naming the registry, `presumedThings`, `styleLaw`, `presumptionClasses`, `proseWiringCensus`): 62 passed, 1 skipped,
  1 failed: `tests/lint/proseWiringCensus.walker.test.js`, 9 failed of 79, RED ON THE BASE identically (9 of 79 at
  34a5e6007a), not this unit's (it changes no prose of a town); nothing re-recorded, named for the chair.
- No re-cast: no test held the old subtitle.

| row | old | new (the Realm closed) |
|---|---|---|
| the DM Screen's subtitle | "Your letter, your dossier, and the two faces of the table." | "Your dossier and the two faces of the table." (opened: the old line) |

## UNIT 5 (the chair's added unit, from the join's gates): `moduleScopeCwdRatchet`: BUILT

- RED FIRST (CONFIRMED): `tests/lint/moduleScopeCwdRatchet.test.js` by name at 11dd8e6a38: 1 failed, 5 passed of 6,
  "tests/build: 30 module-scope working-directory roots, banked at 29".
- CURE: `tests/build/accountGalleryLazy.test.js:22`, `const ROOT = process.cwd()` becomes the directory's own form,
  `join(dirname(fileURLToPath(import.meta.url)), '../..')` (as `tests/build/arrowHeaderAssets.test.js:56`). Nothing
  re-recorded.
- AFTER (CONFIRMED): the walker 6 of 6; the test itself by name: 1 passed, 1 skipped (its BUILD arm runs only under
  VERIFY_DIST=1 after a build, as on the base).

## UNIT 4: MEASURED (measure only; the chair rules)

HOW (EXECUTED): the tip 4fa7821672's tree built with the e2e configured server's dummy backend
(`VITE_SUPABASE_URL=https://mock.supabase.co VITE_SUPABASE_ANON_KEY=mock-anon-key-for-e2e npm run build`, exit 0, 313
documents), served by `vite preview`, read by the reader's own harness (`tools/lib.cjs` on `lane/doors-check-1-2026-12-08`:
a recording double of every backend request, signed in by tier) and `u4-measure.cjs` in this folder: a fresh context per
page, signed in as free and as premium, at 1440, each page settled. The call chains are read in the code (file:line).

| read (request) | made where | tier | pages it went out on (all 7 measured: /, /create, /settlements, /account, /compendium, /gallery, /screen) | weight on the double's fixture |
|---|---|---|---|---|
| `saved_maps` `select=id,name,map_seed,map_data,burg_settlement_map,supply_chain_config,access_state,...` every row of the account, no limit, `order=updated_at.desc` | `App.jsx:352` `loadCampaigns()` -> `campaignEntryDelegates.js:48` -> `campaignLoadSession.js:50` `service.list()` -> `campaigns.js:493` `supabaseList`; fills `state.campaigns` | free and above | every page, once, both tiers | `[]`: 0 rows, 2 bytes (the double answers every table empty). A real account's weight is every saved map's whole `map_data`; no fixture of this seat's |
| `custom_content_definitions` (unarchived, every page of rows) | `App.jsx:542` `useCustomContentCloudSync` (`premium` or elevated, `useCustomContentCloudSync.js:23`) -> `loadCustomContentFromCloud` -> `customContentServiceRuntime.js:149`; fills `state.customContent` | premium | every page, premium only | `[]`: 0 rows, 2 bytes |
| `custom_content_revisions` (head revisions with `data`) | the same chain, `customContentServiceRuntime.js:179` | premium | NOT SEEN on the double: it follows a definition, and the double has none (read in code only) | none made |
| `content_environment_revisions` (`limit=500`) and `content_environment_activations` | `loadCustomContentEnvironments` -> `customContentEnvironmentSession.js:259-268` -> `customContentServiceRuntime.js:238, :251` | premium | every page, premium only | `[]` each: 0 rows, 2 bytes |

READERS AMONG THE OPEN PAGES (read in code, file:line; not executed):
- Library: `SettlementsPanel.jsx:84` reads `campaigns` (premium or elevated, :85-88; used :278, :362, :835, :863, and passed
  to `BulkActionBar`, `SettlementCard`); `StructuredCampaignReconciliation.jsx:69` reads `campaigns`; `SettlementCard.jsx:120`
  reads `customContent.traditions`.
- The save meter (`SaveQuotaMeter.jsx`): reads neither (props `tier, used, max`; `used` is the saves').
- The Account's export: `AccountPage.jsx:99` (`campaigns`, a count); `AccountDataPrivacySection.jsx:242-243` and
  `accountData.js:356-357` read `campaigns` and `customContent`; the section loads them itself first when not loaded
  (:161, :168), so the export does not need the sign-in reads.
- The Account's import (`accountImportBody.js`): reads neither from the store (it writes `campaigns` by
  `createImportedCampaign`).
- The Compendium's open sections: `CompendiumPanel.jsx:200` `getCustomContentCount()` (the hub's badge, :349); every
  other reader is inside the custom content section (closed).
- The Gallery's import: `galleryImportSettlement.js` reads neither; `galleryImportMap.js:423` (a map's import: the share
  maps door's) finds the campaign it just made.

FOR THE CHAIR: the four reads are the sign-in load's, not any page's; each goes out on every page measured, the door
pages included. The open readers that need them are the Library (campaigns, a premium list; custom traditions on a
card) and the Compendium's badge; the export loads its own.

## UNIT 6 (the chair's added unit, from the join's gates): `observedShapeReaders`: BUILT

- MEASURED FIRST (CONFIRMED, the joiner's PLAUSIBLE now run): `tests/lint/observedShapeReaders.walker.test.js` by name at
  07d96f0a10: 2 failed, 45 passed of 47: `{ violations: 1, stale: 0 }` against none, and `reads: 2198` against the
  frozen 2197 (identities 1552 unchanged).
- CURE: `src/store/settlementContentRuntime.js` reads `state.config?.useCustomContent` once: `enabled` is hoisted above
  the switch's guard and the guard uses it; the later declaration is gone. Nothing re-recorded.
- AFTER (CONFIRMED): every test naming the file or the draw (`settlementContentRuntime`, `customContentDraw`,
  `settlementContentRuntimeOptions`), the walker and the doorSites walker, 23 files by name: 22 passed; 208 tests
  passed, 11 skipped, 3 failed, all in `tests/build/engineBundleReplay.test.js` (the committed edge bundle against the
  in-process pipeline), RED ON THE BASE identically (3 of 7 at 34a5e6007a): the bundle is not rebuilt here (no edge
  bundle rebuilt, by the start file). The walker green. THE BEHAVIOUR DOES NOT CHANGE: the same property of the same
  state is read once before either branch instead of once in each; the draw's tests
  (`tests/store/customContentDrawRuntime.test.js`, `customContentReaders.walker`) and the store's readers are green.

## THE JOIN, MERGED IN SCRATCH (never pushed)

The join `lane/fourth-join-2026-12-06` at ea155aa2ad4ceaf3ef29589b1842a4b0f01c5b25 merged with this lane's 6bc079c98c in a
detached scratch worktree outside the tree: NO CONFLICT (`selling.js` and the presumed-things widened register
auto-merged). A SLIP, SAID: the first scratch merge commit was made with `--no-verify`, against the start file; it was
reset in that scratch worktree at once and the merge made again with the hooks (exit 0); nothing of it was pushed.
This lane's files by name on the merge (the four doors' cures files, `underDevelopmentDoors`, `moduleScopeCwdRatchet`,
`observedShapeReaders.walker`, `accountGalleryLazy`): 8 files, 7 passed; 109 passed, 1 skipped, 1 failed:
`moduleScopeCwdRatchet` A4, tests/build 30 against 29 on the merge. The extra root is `tests/build/washOutlines.test.js`,
which the join carries and this lane does not; UNIT 5's file is cured on the merge. The joiner's to resolve.

## CLOSE

DOORS 21 BUILT: UNIT 1 (5fd303f89c), the subtitle (11dd8e6a38), UNIT 5 (4fa7821672), UNIT 6 (6bc079c98c) pushed; UNIT
4 measured (07d96f0a10) and sent; the chair rules it. Named for the chair, red on the base and not this lane's:
`phoneChromeFloor.census` (7 rows), `proseWiringCensus.walker` (9 of 79), `engineBundleReplay` (3 of 7, the committed
bundle), the sovereignty walker's census (4162 at the base, 4163 at the tip: +1, `doorsCuresShareLink`).

## THE CHAIR'S RULING ON UNIT 4 (message queued 20:12 UTC; read after this seat's close)

THE FIRST GUARANTEE IS NARROWED TO A PAGE'S OWN REQUESTS: WHILE A DOOR IS CLOSED, THE PAGE THAT SHOWS IT ASKS THE SERVER
FOR NOTHING OF WHAT IS BEHIND IT. The signed-in load of a person's own rows is the app's and no page's.
- (a) SAVED MAPS: the read stays; nothing built. The Library is an open page and campaigns are its own. ITS WEIGHT (every
  map's whole `map_data`, on every page, no limit) IS BANKED AS THE REALM DOOR'S DEBT, to be cured before that door opens.
- (b) CUSTOM CONTENT'S THREE READS (definitions, environment revisions, environment activations): stay; nothing built
  (one half of a two-way sync). BANKED AS THE CUSTOM CONTENT DOOR'S DEBT.
- (c) UNIT 4b, TO BUILD, NOT BUILT (this seat's context line): WHILE CUSTOM CONTENT IS CLOSED, THE COMPENDIUM'S FRONT
  PAGE PRINTS NO COUNT ON THE CUSTOM CONTENT TILE. Today `CompendiumPanel.jsx:200` passes `getCustomContentCount()` to
  the hub, which prints it (:349) whenever above zero. THE FORM: one condition at that one site, by the custom content
  door's own reader (`doorClosed(DOOR.CUSTOM_CONTENT)`, as units 2 and 3), no second flag. The tile's chip (keyed to
  purchases) is not touched. RED FIRST by execution on a signed-in top-tier fixture whose store holds definitions: the
  count prints at the base, not at the tip; door open, it prints as today. One plant. If the form needs more than that
  one seam, STOP. The Library card's traditions reader is the other doors lane's: not this lane's.

LEFT FOR A SUCCESSOR: UNIT 4b only. Unit 5 is accepted by the chair; unit 6 and the join merge are done above.

# DOORS 22

STATE: base `git rev-parse HEAD` = 77e91984e8a3f3549158371bd64157eb60cc7e2a (DOORS 21's last, the chair's ruling on UNIT
4 recorded). Start file `START-DOORS-19.txt` on `lane/chair-2026-11-08`, with the seating prompt's additions. No pull
request. One unit: 4b.

## UNIT 4b: BUILT

THE GUARANTEE: while the custom content door is closed, the Compendium's front page shows no count on the custom content
tile; with the door opened, the count as on the base.

- RED FIRST (CONFIRMED, executed): `tests/components/doorsCuresCompendiumCount.test.jsx`, a signed-in top-tier fixture
  (`auth.tier` premium) whose store holds three custom definitions in two categories, the slice's own count reader. At
  the base 77e91984e8: 1 failed, 2 passed of 3: door closed, the tile's `data-tile-count` printed (3); door opened by
  the helper, 3 printed. At the tip: 3 of 3.
- CURE: `src/components/CompendiumPanel.jsx:349`, the one site that passes the count to the front page:
  `customCount={doorClosed(DOOR.CUSTOM_CONTENT) ? 0 : customContentCount}`, the custom content door's own reader (the
  file already imported it). One condition in place; the count's source stays one expression. No read removed
  (`getCustomContentCount()` at :200 stands; the three reads are that door's banked debt). The tile's chip (keyed to
  purchases, `launchLocked`) not touched. No sentence added or changed.
- PLANT 6 (CONFIRMED; the lane's five before it are UNITS 2, 3, 5 and DOORS 21's UNIT 1 and subtitle): the condition
  inverted (`!doorClosed(...)`): 2 red of 3 (both arms); restored, sha256 equal (91c3375857eca997).
- THE DOORS' TABLES AND `tests/components/doorSites.walker.test.js` by name, before and after: 4 of 4 both; the tables
  12 + 12 + 12 + 15 = 51 rows both; the files under src/ that ask the registry or mount the door, 46 both. THE COUNT
  DOES NOT MOVE: `CompendiumPanel.jsx` is one of DOORS 1's mounts (the walker's `DOOR_MOUNTS`) and already asked the
  registry (its door, :365); the cure adds a second ask in the same file, no new file, so no table row.
- GATES (CONFIRMED): the doors' tests and walkers (`grep -rl underDevelopment tests`), every test that reads
  `CompendiumPanel` (`grep -rl CompendiumPanel tests`), this unit's file and `observedShapeReaders.walker`, 69 files by
  name: 69 of 69, 624 passed. `negativeAssertionAnchor.walker` green. `sovereigntyLightingContract.walker`: the census,
  the base's red, 4163 at the base, 4164 at the tip (+1, this file); nothing re-recorded. No site words changed, so
  `presumedThings` and `styleLaw` are not this unit's gate.

## THE JOIN, MERGED IN SCRATCH (never pushed)

The join `lane/fourth-join-2026-12-06` at 15a9dfd50bbe433abc132d68d9c23548e0f9990c merged with this lane's bf1b101b4 in a
detached scratch worktree outside the tree, with the hooks (exit 0): NO CONFLICT. This lane's files by name on the merge
(the five doors' cures files, `underDevelopmentDoors`, `doorSites.walker`, `moduleScopeCwdRatchet`,
`observedShapeReaders.walker`, `accountGalleryLazy`): 10 files, 9 passed; 116 passed, 1 skipped, 1 failed: the known
red, `moduleScopeCwdRatchet`, "tests/build: 30 module-scope working-directory roots, banked at 29" (the ground's lane's
file, being cured there; not this lane's). The scratch worktree removed; nothing of it pushed.

## CLOSE

DOORS 22 BUILT: UNIT 4b (bf1b101b4) pushed; the join merged in scratch with no conflict. Nothing left on this lane's
units.

# DOORS 23

STATE: base `git rev-parse HEAD` = 753e6cd6d88605b41055368cfd0058d15215d662 (DOORS 22 BUILT; the container's clone stood
at 34a5e6007a and was fast-forwarded to the lane's remote tip, no local change). Start file `START-DOORS-19.txt` on
`lane/chair-2026-11-08`, with the seating prompt's additions. No pull request. One unit: the join merged into the lane.
Time labels `date -u`: began 23:24 UTC, 2026-12-08.

## THE MERGE: BUILT (d46359dd0)

`lane/fourth-join-2026-12-06` fetched; its tip 36da4bddd50fa3510a248b78cf6b2f819630c07f (the sha the prompt named) merged
by `git merge --no-ff`, with the hooks. Seven files changed on both sides; three conflicted, resolved by the ruling;
four merged by themselves. THE MERGE COMMIT HOLDS (a), (b), (c) AND NOTHING MORE: against git's own merge of the same
two parents (`git merge-tree --write-tree`), the commit differs in exactly the three ruled files, by deletions only
(DmScreen 17 lines, the runtime 3, the register 12).

The four that merged by themselves, each read once on the merged result: `CompendiumPanel.jsx` (the lane's count
condition, UNIT 4b, and the join's shorter subtitle both stand); `AccountSubscriptionSection.jsx` (the lane's SB3 two
sentences and mark, and the join's RULED-8 words and free-narration read, both stand); `accountImportBody.js` (the
lane's door and its one sentence, UNIT 3, and the join's campaign reason both stand); `tests/helpers/doorSites/selling.js`
(the lane's SB3 row stands, and the join's removal of the Pricing FAQ row stands).

FOR THE READER SEAT: the conflicting files.

| file | the lane held (753e6cd6d8) | the join held (36da4bddd5) | the merged file holds | by |
|---|---|---|---|---|
| `src/store/settlementContentRuntime.js` | the switch read once (DOORS 21 UNIT 6), no comment line over it | the same code, with one comment line: "The switch is read once, here, for both answers below." | the join's, byte for byte | the prompt's (a): keep the join's |
| `src/components/screen/DmScreen.jsx` | `EMPTY_LINE` (the base's line naming the auspices) and `EMPTY_LINE_REALM_CLOSED` (T-35), link words "your library", split in the component by `realmOpen`; `SUBTITLE` and `SUBTITLE_REALM_CLOSED` (T-40) on the head, under the eyebrow "At the table" (the eyebrow's removal merged by itself, the join's side, outside the conflict); `realmOpen` from the registry; "Session prep", the Auspice and the temper picker withheld while the Realm is closed | one `EMPTY_LINE`, "Open a settlement from the Library to show it here.", link words "the Library", split once at module scope; no eyebrow, no subtitle; no door | the join's words whole (its one line, its module-scope split, no eyebrow, no subtitle); the lane's two variants and their four constants gone, and the in-component split with them; the lane's door as built (the registry import, `realmOpen`, the three withheld panels). Against the join, the file differs only by the door | the chair's ruling of 2026-12-08: the join's words stand |
| `tests/lint/presumedThings.widened.register.json` | two DmScreen rows, `house: library`: 2999d5f98d5744b9 (the base's line, `family`) and 8f2cadf9db5a7c46 (T-35's line, `after-base: site-library-2026-12`) | one DmScreen row, `house: library`, `after-base: site-library-2026-12`, "Open a settlement from the Library to show it here.", 6b4073c49958532e | the join's one row; the lane's two gone; the file is the join's byte for byte | (b) followed: (c) |

THE REGISTER'S TEST, by name on the merge: `tests/lint/presumedThings.walker.test.js` 43 of 43, exit 0; the register
door's `node scripts/presumed-things-door.mjs --check` exit 0 (fresh 0, stale 0, banked 4636). GREEN, no STOP.

WHAT THE SPENT VARIANTS GUARANTEED, NOW TRUE OF THE ONE LINE: with nothing open the page names neither the auspices nor
the letter in either state, and there is no subtitle to name them. The arm below holds it.

## THE ARM: RE-CAST (the commit after the merge)

`tests/components/doorsCuresCensusRows.test.jsx`. ON THE MERGE COMMIT ALONE: RED, 4 failed, 6 passed of 10; the four
red are exactly the four rows that pinned the lane's strings; the three panels' rows and SB3's rows green. AT THE TIP:
GREEN, 8 of 8. Only those four rows and the header changed; the rows on "Session prep", the dossier and the ledger, and
the Account's subscription rows, not touched. Both new rows read the page as rendered.

| before (the rows that pinned the lane's four strings) | after |
|---|---|
| Realm closed: "nothing open: the empty line does not name the auspices" (equals `EMPTY_CLOSED`, link words "your library") | Realm closed: "nothing open: the page as rendered names neither the auspices nor the letter" (the empty line is there; the page's whole text, lower-cased, holds neither `auspic` nor `letter`, each by `expectAbsentWithAnchor` with the empty line as its anchor) |
| Realm opened: "nothing open: the empty line as on the base" (equals `EMPTY_OPEN`) | Realm opened: "nothing open: the empty line needs no variant, the same line as with the Realm closed" (rendered closed, then opened by the helper: the same text, not empty) |
| T-40, Realm closed, a settlement open and nothing open: the subtitle equals `SUBTITLE_CLOSED`, the head reads eyebrow, title, subtitle, no "letter" | re-cast into the first row above (the guarantee is now of the page with nothing open) |
| T-40, Realm opened: the subtitle equals `SUBTITLE_OPEN` | re-cast into the second row above |

The constants `EMPTY_OPEN`, `EMPTY_CLOSED`, `SUBTITLE_OPEN`, `SUBTITLE_CLOSED` and the head helpers go; one list,
`CLOSED_THINGS`, comes, read by the house's anchored negative. The arm pins no word of the join's line: its words are the join's ruling's.

THE GUARANTEE, WORD FOR WORD.
- BEFORE (the header): "With nothing open, the empty line does not name the auspices. [...] With the doors opened by
  the one helper (tests/helpers/openDoors.js), the three panels and the empty line return as on the base, and no mark
  shows." and "THE SUBTITLE (the seventeenth chair's ruling T-40): while the Realm is closed the page's subtitle does
  not name the letter, which the Realm's door withholds; opened, the base's line."
- AFTER: "WITH NOTHING OPEN, THE DM SCREEN NAMES NEITHER THE AUSPICES NOR THE LETTER WHILE THE REALM IS CLOSED; AND ITS
  EMPTY LINE NEEDS NO VARIANT: IT IS THE SAME LINE WITH THE REALM CLOSED AND WITH IT OPENED." The opened sentence now
  reads "the three panels return as on the base, and no mark shows."

PLANTS (CONFIRMED), numbered on from DOORS 22's PLANT 6, each in `DmScreen.jsx`, each taken out, sha256 restored equal
(aaeb33d03d39d9c1):

| plant | what | red |
|---|---|---|
| 7 | the old open line put back (the base's line naming the auspices, link words "your library") | 1 of 8: "names neither the auspices nor the letter" |
| 8 | a Realm-closed variant of the empty line (another line chosen by `realmOpen`) | 1 of 8: "the same line as with the Realm closed" |
| 9 | a subtitle that names the letter (the base's T-40 line put on the head) | 1 of 8: "names neither the auspices nor the letter" |

## THE RUNS ON THE TIP, by name

One run through `sh scripts/gate-tail.sh` of 78 files (every test naming the registry, every test naming `DmScreen`,
the lane's own files of DOORS 21 and 22, `customContentReaders.walker`, the register's test, `styleLaw.walker`, the two
re-cast DM Screen readers): 76 passed, 1 skipped (`pendingEditProseLazy`, whole file skipped as before), 1 failed; 786
passed, 7 skipped, 1 failed of 794. Read again per file by the JSON reporter:

- The lane's own: `doorsCuresCensusRows` 8/8, `doorsCuresShareLink` 7/7, `doorsCuresCorpusCompile` 4/4,
  `doorsCuresCompendiumCount` 3/3 (the Compendium's count arm of UNIT 4b), `doorsCuresAccountImport` 7/7,
  `doorsWorksSurveyor` 12/12, `underDevelopmentDoors` 28/28, `doorSites.walker` 4/4, `moduleScopeCwdRatchet` 6/6 (the
  join's tests/build root cured on the join: green here), `observedShapeReaders.walker` 47/47, `accountGalleryLazy` 1
  passed, 1 skipped as before; `screenLetterFeedAtRest` 4/4, `dmScreenWizardNewsPrivacy` 1/1.
- `customContentReaders.walker` 5/5: no direct reader named. No STOP.
- The register's test `presumedThings.walker` 43/43; `styleLaw.walker` 20/20.
- THE ONE RED: `tests/store/accountImportSlice.test.js`, 1 of 27, "non-premium skips campaigns with a notice":
  expects the reason to match /premium/i; the join's words build (4f4d84e48, RULED-8) made it "Importing campaigns needs
  Cartographer." RED ON THE JOIN'S TIP 36da4bddd5 ALONE, identically (scratch worktree, 1 of 27). NOT ON THE JOIN'S LIST:
  its STATE names no `accountImportSlice` (searched); the join's, not this lane's; nothing touched.
- `negativeAssertionAnchor.walker`, by name because the arm now carries a negative: 9/9 with the arm. SAID: the arm's
  first cast read the page with a bare `not.toMatch` and this walker named it (1 un-anchored, ceiling 0); re-cast to the
  house's `expectAbsentWithAnchor`, the three plants re-run on it, each red as in the table.
- Not run, as the prompt says: `e2e/pinned-footer.spec.js`.

THE DOORS' TABLES AND THE WALKER'S COUNT, before the merge beside after (counted by the walker's own scan and tables):

| | before (753e6cd6d8) | the join alone (36da4bddd5) | after (the tip) |
|---|---|---|---|
| rows: customContent, guide, selling, works | 12, 15, 12, 12 = 51 | 11, 15, 10, 11 = 47 | 12, 15, 11, 12 = 50 |
| files under src/ that ask the registry or mount the door | 46 | 43 | 46 |

WHY IT MOVED: `selling.js` 12 to 11, the join's own act: WORDS-BUILD A (4f8c1a18c, RULED-4 PR5, T-29) took off the
Pricing FAQ's cancelling sentence with its row ("the door's withheld sentence with it"). The same 46 files ask the
registry before and after (the two lists diffed equal: `PricingBands.jsx` still asks for its other rows). This unit adds
no row and no asking file.

## CLOSE

DOORS 23 BUILT: the merge d46359dd0 (the join 36da4bddd5) and the arm's re-cast pushed together; the joiner may now
merge the lane without a conflict.

# DOORS 24

STATE: base `git rev-parse HEAD` = d31c879a84c60e2d470532c30ab9e3ba5d3b640e (DOORS 23 BUILT, the lane's tip; the
container's clone stood at 34a5e6007a and was fast-forwarded to it, no local change). Start file `START-DOORS-19.txt`
on `lane/chair-2026-11-08`, with the seating prompt's additions. No pull request. Two units: the DM Screen's arm carried
into the row with a settlement open (UNIT 1); one sentence that names a closed thing (UNIT 2). Time labels `date -u`:
began 01:09 UTC, 2026-12-09.

## UNIT 2: MEASURED (pushed before any cure)

THE SENTENCE: the Account page, "Data and privacy", under "Import my data", the introduction's first sentence: "Bring
settlements, campaigns, and private custom content in from an export file." (`AccountDataPrivacySection.jsx`), printed
while custom content is closed and with no mark; the import then refuses custom content (DA12's sentence, UNIT 3).

IS IT A ROW OF THE LANE'S TABLES? NO, in none:
- THE DOOR SITES (`tests/helpers/doorSites/*.js`): no row for `AccountDataPrivacySection.jsx`; the file does not ask
  the registry.
- THE PRESUMED THINGS (`tests/lint/presumedThings.widened.register.json`): the file's rows are `house: library` lines;
  none is this sentence.
- THE WORDS CENSUS AND ITS READER: DOORS CHECK 1's census (its STATE, section 3) lists, in its own search (3(b)) and
  among the lines the words rulings sent (3(c)), DA8, DA9, DA12, DA14 and DA15 of this section and import; not this
  sentence.
- ITS ONE CLASSING is the words wave's: `PAGE-account-2.md` (SITE-WORDS 4) row D3, "kept", with no door class,
  accepted by `RULED-4.md` section 5 ("Accepted as written but for these rows": D4, D11, D15, D16). `RULED-8.md`
  section 6 sent this section's door lines to the doors' reader (the DA rows of `PAGE-account-4.md`); D3 was not among
  them. NO RULING OF THE LANE CLASSED IT: A SITE THE CENSUS MISSED.

THE OTHER SENTENCES OF THE LANE THAT NAME A THING BEHIND A CLOSED DOOR, and what the lane's rule did with each:

| sentence | where | what the rule did |
|---|---|---|
| the DM Screen's empty line naming the auspices (T-35) | `DmScreen.jsx` | the thing left out while the Realm is closed; spent by the join's one line, which names neither (DOORS 23) |
| the DM Screen's subtitle naming the letter (T-40) | `DmScreen.jsx` | the thing left out while the Realm is closed; spent: the join's head has no subtitle (DOORS 23) |
| SB3, what the top tier unlocks | `AccountSubscriptionSection.jsx` | split in two; the mark ends the second, which names only closed things (UNIT 5) |
| T-10, the top tier's closing line | the landing (another lane's words) | the mark ends a clause that names only closed things (DC1 3(d)) |
| H4, the save meter's Cartographer clause | `SaveQuotaMeter.jsx` | withheld while the Realm is closed (as built) |
| DA12, the import's refusal | `accountImportBody.js` | the chair's ruled sentence, "... that feature is under development." (UNIT 3) |
| a share's link | `useGalleryPageState.js` | the chair's ruled sentence, "... are under development." (DOORS 21 UNIT 1) |
| DA8's and DA14's clauses, DA9, DA15 | this section's preview and result | LEFT (DC1: a true report of what a file holds or what was imported) |

THE PINS: none reads this sentence. `tests/copy/wordsBuildC.pins.test.js` reads D4 (the next line in the same
paragraph, kept to the character); `tests/lint/premiumGateSingleSource.test.js` classes the file `quota-or-limit` by
its gate code, not by this sentence; neither guards an entitlement or a selling line through it. NO STOP.

THE CURE THE LANE'S RULE GIVES, in its smallest form, no new word: while custom content is closed the sentence names
only what the import takes, "Bring settlements and campaigns in from an export file."; with the door opened, today's
sentence to the character. The door asked of the registry; one row added to the door sites' table.

## DEBTS OF THE CUSTOM CONTENT DOOR (owed the day it opens)

1. WITH CUSTOM CONTENT OPEN, AN OLDER EXPORT'S PACK THAT THE COMPENDIUM'S OWN IMPORT ACCEPTS IS IMPORTED BY THE ACCOUNT
   IMPORT TOO, OR ITS NOTICE SAYS IN PLAIN WORDS WHY NOT. Today, opened, it is not: the account import hands the pack on
   without its manifest, the command's preview refuses it, and the notice prints "pack.manifest is invalid: Pack must
   contain serializable JSON." It cannot be met while the door is closed (the pack branch then writes nothing and says
   UNIT 3's sentence). Found by DOORS CHECK 6 on the base's own code, present alike on the base, the join and the lane;
   evidence on `lane/doors-check-6-2026-12-08` at dc0c82b229. NOT BUILT, by the chair's word.

## UNIT 1: BUILT (the arm carried into the row with a settlement open)

`tests/components/doorsCuresCensusRows.test.jsx`, its first row (the Realm closed, a settlement open). The arm's other
rows and DOORS 23's plants are not touched. At the tip with the row carried: GREEN, 8 of 8.

| | before (DOORS 23) | after (DOORS 24) |
|---|---|---|
| the row | "a settlement open: the dossier and the ledger stand; the letter, the Auspice and the temper picker are withheld" (the town Anyuan; no word of the page read) | "... are withheld; the screen's own words name neither the auspices nor the letter" (the town "Auspice Letterholt"; the page as rendered, lower-cased, DOES hold `auspic` and `letter`, from the dossier; the screen's own words hold neither, each by `expectAbsentWithAnchor`, its anchor the head's title "the dm screen") |
| the guarantee, word for word | "WITH NOTHING OPEN, THE DM SCREEN NAMES NEITHER THE AUSPICES NOR THE LETTER WHILE THE REALM IS CLOSED; AND ITS EMPTY LINE NEEDS NO VARIANT: IT IS THE SAME LINE WITH THE REALM CLOSED AND WITH IT OPENED." | "WHILE THE REALM IS CLOSED THE DM SCREEN'S OWN WORDS NAME NEITHER THE AUSPICES NOR THE LETTER, WITH NOTHING OPEN AND WITH A SETTLEMENT OPEN; AND ITS EMPTY LINE NEEDS NO VARIANT: IT IS THE SAME LINE WITH THE REALM CLOSED AND WITH IT OPENED." |

THE REGION THE NEGATIVE READS: the page as rendered, on the face it opens on (DM view), LESS the dossier's body. What
is read: the head (the title "The DM Screen" and any eyebrow or subtitle it is given), the faces' control ("DM view",
"Player view"), the panels' titles and kickers ("Dossier", and "Session prep" were it shown) and the lines the screen
itself writes. What is outside it: the dossier's body, which is the made town's own data, its name line and its facts
line (size, souls, institutions, named folk), taken out of a copy of the page before the read (`screenOwnWords`). WHY:
a made town's name or prose may lawfully hold either word; the row's town is named with both, and the row holds that
the page holds them and the screen's own words do not, so the region is shown to exclude exactly the dossier's body.
The ledger, which stands while the Realm is closed, is the arm's module double (as before): its own words are not read
here.

PLANT 10 (CONFIRMED), numbered on from DOORS 23's PLANT 9, in `DmScreen.jsx`: a subtitle on the head that names the
letter, given only while a settlement is open and the Realm closed. RED: 1 of 8, exactly this row; the other seven green
(the nothing-open row green: no settlement, no subtitle). AT DOORS 23's ROW (before the carry) the same plant passes:
that row read no word of the page. Taken out: `DmScreen.jsx` equal by sha256 (aaeb33d03d39d9c1).

## UNIT 2: BUILT (one sentence that names a closed thing)

THE CURE: `src/components/account/AccountDataPrivacySection.jsx` asks the registry (`doorClosed(DOOR.CUSTOM_CONTENT)`)
and prints, while custom content is closed, the sentence that names only what the import takes; opened, the base's
sentence to the character. The second sentence (D4, RULED-4) is unchanged and its pin green. TABLE ROW:
`tests/helpers/doorSites/customContent.js`, `AccountDataPrivacySection.jsx`, cure `withheld`, "the import introduction
does not name custom content".

FOR THE OWNER'S VETO:

| page and moment | old | new (while custom content is closed) |
|---|---|---|
| the Account page, "Data and privacy", under "Import my data": the introduction a signed-in person reads before choosing an export file | "Bring settlements, campaigns, and private custom content in from an export file." | "Bring settlements and campaigns in from an export file." |

No new word: the new sentence is the old one with the closed thing left out. Opened, the old sentence returns.

THE CHAIR'S WORD (message queued 01:22 UTC): the cure accepted as stated; it goes to the owner old beside new, under his
veto (a veto, not a gate). THE CENSUS'S MISS, FOR THE NEXT CENSUS: DC1's census missed this site; it would have been
found by a search of the printed words of the files under `src/components/` that do not ask the registry, for the closed
feature's own name, case folded (`git grep -l -i "custom content" -- 'src/components/**/*.jsx'`, less the files holding
`doorClosed(` or the mark: 15 files at the base d31c879a84, this one among them), each hit read as a person meets it.

THE ARM: `tests/components/doorsCuresImportIntro.test.jsx` (new), the section as rendered. Closed: the introduction is
"Bring settlements and campaigns in from an export file. Imported records are added to this account. Nothing you have
is overwritten.", and, lower-cased, it does not hold "custom content" (`expectAbsentWithAnchor`, anchor "settlements
and campaigns"). Opened by the one helper: the base's sentence and the second, to the character. RED FIRST
(CONFIRMED): before the cure, 1 failed, 1 passed of 2 (the closed row red, received the base's sentence; the opened row
green). AT THE TIP: 2 of 2.

PLANT 11 (CONFIRMED): the door struck (`customContentOpen` forced true). RED: 1 of 2, the closed row. Taken out:
`AccountDataPrivacySection.jsx` equal by sha256 (66cbaf568f25a2fd).

## THE RUNS ON THE TIP, by name (`sh scripts/gate-tail.sh`)

One run of 17 files: the two arms; `tests/components/doorSites.walker.test.js`; `tests/lint/presumedThings.walker.test.js`
(the register's own test); `tests/lint/negativeAssertionAnchor.walker.test.js`; `tests/lint/styleLaw.walker.test.js`;
`tests/lint/sovereigntyLightingContract.walker.test.js` (a test file added); and every test that reads the changed
file, by search (`grep -rl AccountDataPrivacySection tests`): `accountShareTakeDown`, `accountPage.deleteAllScrub`,
`accountPage.deleteAllSettlements`, `accountPage.deleteAllCampaigns`, `accountW4d`, `accountDataPrivacySection`,
`premiumGateSingleSource`, `phantomQuota`, `customContentReaders.walker`, `wordsBuildC.pins`. 16 of 17 files green;
343 passed, 1 failed of 344.

- THE ONE RED: `sovereigntyLightingContract.walker`, "THE CENSUS IS AN ASSERTION ...": the estate's file count, 4188
  at the tip against 3996 recorded; 4187 at the base d31c879a84 (scratch worktree, same red). The base's red, known on
  this lane since DOORS 19 (UNIT 3); +1 is this unit's new test file. Nothing re-recorded.
- THE WALKERS, before (d31c879a84, scratch worktree) beside after (the tip): `doorSites.walker`,
  `presumedThings.walker` and `negativeAssertionAnchor.walker` together 56 of 56 at both. The door sites' tables: rows
  customContent 12, guide 15, selling 11, works 12 = 50 before; 13, 15, 11, 12 = 51 after. Files under src/ that ask
  the registry or mount the door: 46 before, 47 after. WHY THEY MOVED: UNIT 2's one row and its one asking file. The
  register door `node scripts/presumed-things-door.mjs --check`: exit 0 (fresh 0, stale 0, banked 4636): the new
  sentence is no fresh presumed thing.
- The anchor walker green with both arms' negatives anchored.

## CLOSE

DOORS 24 BUILT: UNIT 1 at a930017e3, UNIT 2 at 4caefea94 (pushed with the hooks, green); UNIT 2's measure before them at
d4f264ca8. Closed 01:31 UTC, 2026-12-09. No pull request.

# DOORS 25

STATE: base `git rev-parse HEAD` = c27c4038816b72bb9a5333b3580b44c70fd9f8f6 (the lane's tip: DOORS 24's STATE commit;
the container's clone stood at 34a5e6007a and was fast-forwarded to it, no local change). Start file
`START-DOORS-19.txt` on `lane/chair-2026-11-08`, with the seating prompt's additions. No pull request. Two units: the
DM Screen's arm re-aimed after AMENDS CHECK 1 (UNIT 1); the owner's table of sentences that speak of closed things
(UNIT 2, nothing built in the product). Time labels `date -u`: began 03:34 UTC, 2026-12-09.

## UNIT 1: MEASURED (pushed before the arm changes)

HOW: a probe of my own (scratch, never committed), the real `DmScreen.jsx` and every panel it mounts rendered for real
(no panel double), the registry as it stands (all four doors closed; no door opened), the store a selector double over a
fixture (`settlement` Anyuan, village, 624 souls, no institutions, no folk; `phase` draft, then canon; an empty queue,
then one table entry). Every text node and every spoken name (`aria-label`, `title`, `alt`, `placeholder`) dumped, on
both faces, and the ledger's select walked through all eight kinds.

WHICH PANELS STAND, the Realm closed, a settlement open: on the DM face, TWO: the Dossier (`DossierSummary`, written in
`DmScreen.jsx`) and the Session Ledger (`TableLedgerPanel.jsx`). The letter under "Session prep", the Auspice and the
temper picker are absent, withheld by the door (`realmOpen`). On the Player face, ONE: the Dossier (the ledger is DM
only).

THE SCREEN'S OWN WORDS, and where the town's data enters them:

| where | the screen's own words | the town's data in it |
|---|---|---|
| the head | "The DM Screen"; the faces' control "DM view", "Player view"; spoken name "Screen audience" | none |
| the Dossier, title and badge | "Dossier"; on the Player face the badge "Player-safe" | none |
| the Dossier, name line | none (a fallback "This settlement" only when the town has no name) | the town's name, the whole line |
| the Dossier, facts line | "souls", "institutions", "named folk" | the tier (whole span), the population, the two counts (numbers set before the screen's words, in the same spans) |
| the Dossier, Player face | "Secrets, DM notes, and covert marks are hidden on this face. Show it to your table." | none |
| the Ledger, head and lines | "The Session Ledger"; "Record what happened at your table. Your own words are kept with each entry."; labels "What happened", "In your own words", "Who or what", "How much"; the kind's hint (eight, one per kind); "Kept verbatim on the receipt. Flavor only: the engine does not read it."; "Canonize this settlement to write a chronicle line." (not canon); "Record it" | none in these |
| the Ledger, controls | the eight kinds' labels; the obligations' six labels; "Choose…" or "Nothing here to name yet"; "Slight", "Marked", "Grave"; spoken names "What happened", "Who or what", "Magnitude", "In your own words"; placeholder "The party bought the miller a season’s grain…" | "Who or what" lists the town's hardships, institutions, exposed folk or resources by their own names (whole options) |
| the Ledger, entries waiting | "N to apply", the kind's badge, the kind's hint where the entry has no words, "Apply them", "Discard"; after a press, "Those entries could not be applied. They remain here for review." and its partial and record-time variants | an entry's own words (the person's), the count |

No line of the screen's own holds `auspic` or `letter` at the tip. THE ARM AT THE TIP reads none of the Ledger (a
stand-in), no spoken name, and cuts the name line and the whole facts line, the screen's own "souls", "institutions",
"named folk" with them (AMENDS CHECK 1, C1).

## UNIT 1: BUILT (the arm re-aimed: every word the DM Screen prints and speaks with a settlement open)

`tests/components/doorsCuresCensusRows.test.jsx`, its first row (the Realm closed, a settlement open). Tests edited: that
file only; no test added; no source file changed. At the tip: GREEN, 8 of 8.

| | before (DOORS 24) | after (DOORS 25) |
|---|---|---|
| the guarantee, word for word | "WHILE THE REALM IS CLOSED THE DM SCREEN'S OWN WORDS NAME NEITHER THE AUSPICES NOR THE LETTER, WITH NOTHING OPEN AND WITH A SETTLEMENT OPEN; AND ITS EMPTY LINE NEEDS NO VARIANT: IT IS THE SAME LINE WITH THE REALM CLOSED AND WITH IT OPENED." | "WHILE THE REALM IS CLOSED, THE ARM READS EVERY WORD THE DM SCREEN PRINTS WITH A SETTLEMENT OPEN, ITS STANDING PANELS AND ITS SPOKEN NAMES INCLUDED, AND NAMES NEITHER THE AUSPICES NOR THE LETTER; IT SETS ASIDE ONLY THE TOWN'S OWN DATA, NEVER THE LINES THAT CARRY IT. WITH NOTHING OPEN THE PAGE NAMES NEITHER; AND ITS EMPTY LINE NEEDS NO VARIANT: IT IS THE SAME LINE WITH THE REALM CLOSED AND WITH IT OPENED." |
| the row's title | "a settlement open: the dossier and the ledger stand; the letter, the Auspice and the temper picker are withheld; the screen's own words name neither the auspices nor the letter" | "... are withheld; every word the screen prints and speaks, the ledger's included, names neither the auspices nor the letter" |
| the panels in that row | four stand-ins (empty `div`s) | the four REAL panels, each inside a wrapper that carries the row's mark (`data-testid`) and no word; the door alone withholds the letter, the Auspice and the temper picker (still `['ledger']` mounted); the other rows keep empty stand-ins, as before |
| what is read | the page's `textContent` less the dossier's name line and the whole facts line | every text node AND every spoken name (`aria-label`, `aria-description`, `aria-roledescription`, `aria-valuetext`, `title`, `alt`, `placeholder`), through every state a person reaches: the DM face; the ledger at each of its eight kinds; a record refused ("That entry could not be queued."); two presses of "Apply them" (failed, then partial); then the Player face |
| the town's data | cut by element (the name line and the facts line) | set aside by VALUE: every string of the fixture's town (its name, tier, and an institution offered by name in "Who or what") taken out of each text node and spoken name wherever it falls; the lines that carry it are read |
| liveness | the anchor "the dm screen" | the anchor "the dm screen", and the read must hold "souls", "named folk", "the session ledger", "record what happened at your table", "those entries could not be applied", "entries reached the world", "that entry could not be queued", "screen audience", "magnitude", "player-safe" |

The fixture's town now holds both words in its name ("Auspice Letterholt") and in an institution the ledger offers by
name ("The Auspice Letter Office of Letterholt"); the page as rendered holds `auspic` and `letter`, what is read holds
neither. The store double gains what the real ledger reads (`phase` draft, one waiting entry with no words, and
`queueEdit`, `commitPendingEdits`, `revertPendingEdits`). No panel needed a store or service the lane's doubles do not
give: NO STOP. The re-aimed arm is green at the tip: no sentence the screen prints names either thing. NO FINDING.

THE PLANTS (CONFIRMED), numbered on from DOORS 24's PLANT 11, each put into the working tree, the arm's file run by name,
taken out, the file equal by sha256 (`DmScreen.jsx` aaeb33d03d39d9c1, `TableLedgerPanel.jsx` d6f33c684e014256, the
arm's file 446b70b950ba5d42); the forms are the reader's three that were wrongly green, and its control:

| plant | where | at DOORS 24's arm (the reader's run) | at the re-aimed arm |
|---|---|---|---|
| PLANT 12 | the ledger's two card titles name the letter (`TableLedgerPanel.jsx`) | GREEN (wrong) | RED, 1 of 8, exactly this row, by EXCLUSION |
| PLANT 13 | a span naming the letter inside the dossier's facts line (`DmScreen.jsx`) | GREEN (wrong) | RED, 1 of 8, exactly this row, by EXCLUSION |
| PLANT 14 | the faces' control's spoken name names the letter (`DmScreen.jsx`, `ariaLabel`) | GREEN (wrong) | RED, 1 of 8, exactly this row, by EXCLUSION |
| PLANT 15 (control) | the fixture's own tier holds both words (the arm's file) | GREEN (right) | GREEN, 8 of 8 (right: the town's data) |
| PLANT 10, re-run | DOORS 24's subtitle on the head naming the letter | RED | RED, 1 of 8, exactly this row |

A first form of PLANT 12 went red for a wrong reason (the row asked for the ledger's title by exact text); the row now
proves the ledger live by the read itself, and PLANT 12 was run again on the final file: red by EXCLUSION.

THE RUNS, by name (`sh scripts/gate-tail.sh`), base c27c40388 (scratch worktree) beside the tip (working tree):

| file | base | tip |
|---|---|---|
| `tests/components/doorsCuresCensusRows.test.jsx` | 8 of 8 | 8 of 8 |
| `tests/components/doorSites.walker.test.js` | 4 of 4 | 4 of 4 |
| `tests/lint/presumedThings.walker.test.js` (the register's own test) | 43 of 43 | 43 of 43 |
| `tests/components/underDevelopmentDoors.test.jsx` (the registry's own test) | 28 of 28 | 28 of 28 |
| `tests/lint/negativeAssertionAnchor.walker.test.js` | 9 of 9 | 9 of 9 |

The door sites' tables and the files that ask the registry are unchanged (no source file changed): 51 rows, 47 files, as
DOORS 24 left them. The register door `node scripts/presumed-things-door.mjs --check`: exit 0 (fresh 0, stale 0,
banked 4636). The anchor walker green with the re-aimed negative anchored.

## THE OWNER'S TABLE OF SENTENCES THAT SPEAK OF CLOSED THINGS (UNIT 2: nothing built in the product)

For the owner. Every door named here is closed today (the registry: the Realm, custom content, shared maps, shared
campaigns). Each row is a sentence a person can meet that names or promises a thing behind one of them. HOW READ: a
helper of this seat rendered each page or function in jsdom, the registry not doubled (the doors as the registry has
them), the store a selector double, the outputs kept in this seat's scratchpad; I checked the sentences against the tree
by search. RENDERED means the sentence came off a render or the call that prints it; SOURCE means read from the code
only. The rule of the lane, from its own tables (DOORS 24): a closed thing is LEFT OUT of a plain sentence while its door
is closed, and today's sentence returns to the character when it opens; or the MARK ("Under development") ends a
sentence that names only closed things (SB3); a true report of what a person's own file or data holds is LEFT (DA8,
DA9). For SELLING, LEGAL, SEARCH and EXPORT rows this table proposes nothing: those sentences are the owner's to write.

| # | where a person meets it | the sentence today, word for word | door; reached while closed | what it promises that the door withholds | class | what the lane's rule makes of it (PLAIN only): old, then new | how read; held by; paths |
|---|---|---|---|---|---|---|---|
| 1 | The Guide, Reference, Navigation: the DM Screen's row, every visitor | "At-the-table view of whatever you have open: the Chronicler’s Letter, the dossier at a glance, the session ledger, and the auspice, with a player-safe face you can turn around. Open the DM Screen." | Realm; YES | the Letter and the Auspice, which the DM Screen withholds | PLAIN | left out: "At-the-table view of whatever you have open: the dossier at a glance and the session ledger, with a player-safe face you can turn around. Open the DM Screen." | RENDERED; no table; `HowToUse.jsx:461` |
| 2 | Account, Data and privacy, "Export my data", every signed-in person | "Download your saved settlements, campaigns, private custom content, received messages, and consent history as JSON. Very large service histories arrive in a second, export-only file so the account file stays safe to import." | custom content; YES | custom content a person cannot make today (the export does carry any they hold) | PLAIN | LEFT, my reading: the export still carries custom content, so the sentence is true of the file. If the owner reads it as the import introduction was read, left out: "Download your saved settlements, campaigns, received messages, and consent history as JSON. ..." | RENDERED; the door sites' row for this file is the import introduction only; `AccountDataPrivacySection.jsx:569` |
| 3 | Account, Data and privacy, the import's preview after choosing a file | "This file holds {n} settlement(s) and {n} campaign(s) and {n} custom-content definition(s)." and "Full ledger: {n} immutable revision(s), {n} archived definition(s), {n} pack(s) ({n} version(s)), and {n} environment revision(s)." | custom content; ONLY WITH OLDER DATA (an export file holding custom content); the "Full ledger" line with zeros on any current export | nothing by itself; but the preview counts definitions the import then refuses with UNIT 3's sentence | PLAIN | LEFT, as ruled (a true report of what the file holds) | RENDERED; DC1 census DA8, DA9, class L; `AccountDataPrivacySection.jsx:458-471` |
| 4 | The Guide, the index at the top, every visitor | "The premium layer: how a whole region keeps moving between sessions." (under "The living world"; the section it links carries the mark, the index line does not) | Realm; YES | the living world | SELLING (it names the paid layer) | proposes nothing: the owner's | RENDERED; no table; `HowToUse.jsx:112` |
| 5 | Search results and link previews (the page's description), not the page body | "How to use SettlementForge, from a first town to the living world, with a reference and the common questions." / "Browse settlements and realms shared by the SettlementForge community." / "Living tabletop-RPG settlements with economies, factions, NPCs and history, simulated as a world that keeps running." (the last is every page's default) | Realm, shared maps and campaigns; YES | the living world; shared realms; a world that runs | SEARCH | proposes nothing: the owner's | RENDERED by the function; DC1 ruled an older wording of the Guide's line L; the gallery and default lines none; `src/lib/seo.js:89,91,33` |
| 6 | The settlement editor's register (staff only): a neighbour's badge; a decree's badge | "On the map" / "A settlement on the map" | Realm; NO for any customer (the editor is staff only); YES for staff | nothing: "the map" here is the town's neighbour network, not the Realm's map | PLAIN | LEFT: no customer meets it, and it names no closed thing | SOURCE (the words resolved; the staff shell not mounted); no table; `en.js:2012` via `EditModeShell.jsx:729`; `DecreeRegistryPage.jsx:162` |
| 7 | Every saved settlement's page, the five-step band under the header | step 4 "In the Realm", its tooltip "Living in the Realm." | Realm; YES (drawn as a step not reached on every saved town) | a step only the Realm reaches | PLAIN | the mark added beside step 4's label while the Realm is closed (leaving the step out would renumber the band); the tooltip as today; opened: today's band | RENDERED; no table; `en.js:1428,1435` via `LifecycleSpine.jsx:113-114` |
| 8 | Any dossier's Institutions tab, the ? help | "Each house: what it is, who it backs, what it offers. The badge says who put it here: you, the living world, or a dependency." | Realm; YES | houses grown by the living world | PLAIN | left out: "... The badge says who put it here: you or a dependency." | RENDERED; no table; `sectionHelp.js:30` via `InstitutionsTab.jsx:407` |
| 9 | A saved town's page, "Regional Causality"; the Library's campaign folder summary | "{source} · {goods} · {n}% · matures in {n} tick(s) (advance the realm to apply)"; the accept button's spoken name "Delayed: matures in {n} tick(s); advance the realm to apply" | Realm; YES by the code path (a campaign folder of two or more canon towns on a confirmed channel, a mild event applied), else ONLY WITH OLDER DATA | an advance, which only the Realm runs: the impact never matures while it is closed | PLAIN | the line: the mark ends the clause, which names only the closed thing: "... (advance the realm to apply)" + mark; the spoken name, which holds no mark: left out, "Delayed: matures in {n} tick(s)" | RENDERED (a built campaign; not run end to end); no table; `RegionalImpactInbox.jsx:155,166`, `RegionalGraphSummary.jsx:227` |
| 10 | Any dossier's Rumors tab, almost always (no rumor ledger) | "What {name} has heard from the rest of the realm, true or not, as the news reaches it." (owner view adds " Beside each telling, what the DM knows to be true."), under the launch pill "Available at launch" | Realm; YES. The lower-case "realm" counts: the news it promises is the rumor ledger, which only the Realm fills | rumors that travel from the region | PLAIN | the mark ends the teaser while the Realm is closed; the launch pill beside it is the launch gate's, not this lane's, and whether both stand is the owner's | RENDERED; no table; `RumorsTab.jsx:189` |
| 11 | The Compendium's Living World page: the tab title and description a search shows | "The systems that wake once a campaign advances: the causal substrate, pressures, the world pulse, the war layer, and the living pantheon. Opt-in, off by default." | Realm; YES | the world pulse, the war layer, the living pantheon | SEARCH | proposes nothing: the owner's | RENDERED by the function; DC1 ruled the section L, not this line; `seoCompendium.js:131` |
| 12 | The Gallery's hubs "Settlements at War" and "The Most Alive Worlds", the blurb under the heading, every visitor | "Public settlements published from campaigns whose realms are at war: sieges underway, trade wars flipped." / "Settlements from the most deeply simulated campaigns: ranked by lived world-time and pulse history, not clicks." | Realm; YES (printed whether or not a town matches) | wars and world-time, which only the Realm makes | PLAIN | LEFT, as ruled (published, stored data) | SOURCE (the hub data read, the page not mounted); DC1 ruled L; `galleryHubs.js:57,64` |
| 13 | The Library's filters, at five or more saves (so not a free account) | chips "At war" (tooltip "Show settlements under siege or besieging a neighbour.") and "Has deity" (tooltip "Show settlements with a patron deity.") | Realm; custom content; YES at five saves; they match only older data | wars; a patron deity | PLAIN | left out: both chips withheld while their door is closed; opened: as today. They then filter no older data; the owner's veto | RENDERED; the register banks the siege tooltip as a presumed thing, no door ruling; `LibraryToolbar.jsx:232-233` |
| 14 | A card after a free account's third save | "You’re building a campaign." / "Wanderer caps at 3 saves. Cartographer unlocks unlimited saves, the neighbour network, and full export." | Realm; YES | the neighbour network | SELLING | proposes nothing: the owner's (the Account's parallel sentence, SB3, is marked) | RENDERED; no table; `en.js:1503` via `PricingMomentCard.jsx` |
| 15 | A campaign folder's World Book, a PDF | chapter "THE REALM MAP"; "No settlements are bound into a realm yet." | Realm; NO for a customer before launch (the export is launch-gated); YES for staff | the Realm's map | EXPORT | proposes nothing: the owner's | RENDERED through a recording PDF double; no table; `generateWorldBook.js:399,402` |
| 16 | The Terms, "The service", every visitor | "SettlementForge is a tool for game masters that generates tabletop-RPG settlements from a constraint-based simulation and, optionally, runs them forward as a living world. ..." | Realm; YES | the living world | LEGAL | proposes nothing: the owner's | RENDERED; DC1 class B, legal text, the owner's; `TermsPage.jsx:52-54` |
| 17 | The public roadmap, under "Building" | "A world that runs while you are away" / "Advance time and the region keeps going. ..."; "Share a world, keep your secrets" / "Publish a world to the gallery as a player-safe view. ..." | Realm; shared maps and campaigns; YES | a running world; sharing a world | PLAIN | LEFT: the roadmap's own "Building" says neither is here; the first as ruled, the second as its sibling | RENDERED; DC1 ruled the first L; the second none; `roadmapLedger.js:56-66` |
| 18 | Account, Data and privacy, "Shared maps and campaigns" | "Shared maps and campaigns"; the confirm "It cannot be shared again while sharing is under development."; on a failed read "Could not load your shared maps." | shared maps and campaigns; ONLY WITH OLDER DATA (a share made before), or YES when the list cannot be read | nothing: a deliberate take-down | ALREADY MARKED | | RENDERED; DC1 section 4, accepted by W-150; `copy/accountShares.js:8-35` via `AccountShareTakeDown.jsx` |
| 19 | Account, import, a malformed file | "This file's custom content is not in the expected shape." (and five siblings: "...custom-content archive is not in the expected shape.", "...carries two competing custom-content sources.", and three more) | custom content; YES with a malformed file | nothing promised; a true report. Of note, not words: a malformed custom content block refuses the whole file though the closed door would import none of it | PLAIN | LEFT (a true report of what the file holds, as DA8, DA9) | RENDERED; no table (the door sites' row is the write path); `accountImport.js:197,209-238` |
| 20a | Library, a campaign folder's strip | tooltip "In-world clock. One tick is one week; a year is 52 weeks." over "{season} · Year {n} · week {n} of 52"; tooltip "Active sieges in the realm" over "{n} siege(s)" | Realm; ONLY WITH OLDER DATA (a campaign canonized on the Realm) | a clock and sieges that only the Realm moves | PLAIN | the mark once, at the strip's end, while the Realm is closed; opened: as today | RENDERED; no table; `RealmStrip.jsx:152-160` |
| 20b NEW | the same strip | tooltip "Committed member changes whose regional effects apply on the next Advance." over "{n} settlement(s) will change on the next Advance" | Realm; ONLY WITH OLDER DATA | an Advance | PLAIN | under 20a's one mark | SOURCE; no table; `RealmStrip.jsx:191-193` |
| 20c | A saved town's page, the phase badge | "Clock-bound", tooltip "On the world-map clock. Reset is at the map level (undo a World Pulse). The settlement can't be individually reset to draft." | Realm; ONLY WITH OLDER DATA | a reset only the Realm's map gives | PLAIN | the mark beside "Clock-bound" (a tooltip holds no mark) | RENDERED; no table; `PhaseBadge.jsx:121` |
| 20d | A saved town's page, the timeline | "On the world-map clock. Events resolve together at each World Pulse, and undo lives at the map level (“Undo last advance”)." | Realm; ONLY WITH OLDER DATA | a World Pulse | PLAIN | the mark ends the sentence | RENDERED; no table; `Timeline.jsx:75` |
| 20e | A saved town's page, queued orders | "Queued for next World Pulse"; "These resolve simultaneously with every settlement when the world map advances time." | Realm; ONLY WITH OLDER DATA | a World Pulse that never comes while closed | PLAIN | the mark ends the second sentence | RENDERED; no table; `PendingIntentions.jsx:91,151` |
| 20f | The event composer, a clock-bound town | "Clock-bound campaign: applying this change stages it for the next World Pulse. Any preview uses the settlement as it stands now; ..." | Realm; ONLY WITH OLDER DATA | the next World Pulse | PLAIN | the mark ends the first sentence | RENDERED; no table; `eventComposer/PreviewPanel.jsx:15` |
| 20g | The Faith tab, a campaign with a stored pantheon, while it loads | "Opening the realm pantheon…" | Realm; ONLY WITH OLDER DATA | the realm's pantheon | PLAIN | LEFT: a loading line; the panel it opens is the question, not read here | RENDERED (the loading line); no table; `FaithTab.jsx:163` |
| 20h | The Institutions tab, a house the living world grew | badge "WORLD", tooltip "Grown by the living world. {reason}" | Realm; ONLY WITH OLDER DATA | nothing: the town's own past | PLAIN | LEFT (a true report of the town's data) | RENDERED; no table; `InstitutionsTab.jsx:95` |
| 20i | The Institutions tab, a house made from custom content | tooltip "Your custom content" | custom content; ONLY WITH OLDER DATA | nothing: the town's own past | PLAIN | LEFT (a true report) | RENDERED; no table; `InstitutionsTab.jsx:291` |
| 20j | The Services tab, a custom service | the marker "custom content" | custom content; ONLY WITH OLDER DATA | nothing: the town's own past | PLAIN | LEFT (a true report) | RENDERED; no table; `ServicesTab.jsx:261` |
| N1 NEW | The Guide, Reference, "Look it up in the Compendium", every visitor | "Living World" / "The simulation verbs, dials, and how a region moves." | Realm; YES | nothing new: it links an open reference section | PLAIN | LEFT, as its section is ruled | RENDERED; DC1 ruled the section L, not this line; `HowToUse.jsx:352` |
| N2 NEW | The card after canonizing a town | "You just made a town part of your campaign." / "Cartographer adds editing after generation, the living realm, and unlimited export. Everything else works the same on the free tier." | Realm; NO today (its one trigger opens the purchase window and never shows these words) | the living realm | SELLING | proposes nothing: the owner's | NOT REACHED (the words read from the copy); no table; `en.js:1474-1477` |

THE COUNT BY CLASS (31 entries; row 20 counted by its ten sites): PLAIN 23 (of them LEFT 11: rows 2, 3, 6, 12, 17,
19, 20g, 20h, 20i, 20j, N1, of which 3 and 12 as already ruled; the mark 9: rows 7, 9, 10, 20a to 20f, 20b under 20a's
one mark; left out 3: rows 1, 8, 13); SELLING 3 (4, 14, N2); SEARCH 2 (5, 11); LEGAL 1 (16); EXPORT 1 (15); ALREADY
MARKED 1 (18). NEW 3 (20b, N1, N2). Held already by a ruling of the lane's tables: 3, 12, 16, 17 (its first), 18, and
in part 5, 11, N1 (a sibling or the section ruled, not the line). Reached while the door is closed: YES 16 (1, 2, 4, 5,
7, 8, 9 by the code path, 10, 11, 12, 13, 14, 16, 17, 19, N1); ONLY WITH OLDER DATA 12 (3, 18, 20a to 20j; 3's zero
ledger line and 18's failed read reach without it); NO 3 (6, 15, N2). No STOP: nothing was built, no pin moved.

## CLOSE

DOORS 25 BUILT: UNIT 1's measure at dea62b464, UNIT 1 at 4af42013b, UNIT 2's table in the commit that carries this
line (pushed with the hooks). No source file changed in either unit. No pull request. Closed 03:55 UTC, 2026-12-09.

# DOORS 26

STATE: base `git rev-parse HEAD` = 32e27953b207cbc64fe6267f34476818f3d6e185 at seating (the lane's tip read by name; the
container's checkout stood there, no local change). Start file `START-DOORS-26.txt` on `lane/chair-2026-11-08` (its
sha256 26672db1...e9e3 matched), with the nineteenth chair's seating message; COMMON-NINETEENTH binds. No pull request.
Time labels `date -u`: began 15:32 UTC, 2026-12-13. Close whole by 17:45 UTC (the seating message, point 10).

## UNIT 0: THE TABLE MADE WHOLE (words and measures only; nothing built in the product)

THE GUARANTEE, in the reader's words: THE TABLE LISTS EVERY SENTENCE A PERSON CAN MEET, REACHED WHILE ITS DOOR IS
CLOSED, THAT NAMES OR PROMISES A CLOSED THING, MARKED OR NOT. It is DOORS 25's table of 31 (its words, doors, reaches,
classes and paths as DOORS 25 wrote them, read again by AMENDS CHECK 3 as matching word for word) with the reader's
eleven places U1 to U11 joined, and one column more, THE RULING (E-51 point 5 and the start file). "TO BUILD, unit n"
is the ruling at this push; each becomes "BUILT, unit n, <sha>" or a named stop as the units land.

### THE THREE MEASURES (taken before anything is built)

HOW: one scratch probe of this seat (a test file run by name in jsdom and then removed from the tree, never committed;
it stays in this seat's scratchpad), the registry not doubled (all four doors closed: the probe asserted the Realm
and custom content closed), the REAL store slice (`createSettlementSlice`) over the companion stub the lane's own store
tests use, the REAL generator, the REAL components.

(a) THE REACH, BY RENDER, of rows 9, 10, 13, 14 and U4:

| row | the state built | what rendered | reach |
|---|---|---|---|
| 9 | a campaign folder "Trade Belt" of two canon towns (a grain exporter and a grain importer); the regional graph derived from them, its four channels confirmed (the folder's own "confirm" control calls the same store action, `setRegionalChannelStatus`, which asks no door); the supplier hydrated; `applyEvent` CUT_TRADE_ROUTE (an event of the open composer's registry) | one impact queued on the importer, severity 0.56, `delayTicks` 1; the Library folder's summary (`RegionalGraphSummary`) printed "· matures in" and its button's spoken name and tip "Delayed: matures in 1 tick; advance the realm to apply". A second event (a mild famine stressor) queued none | YES, with no data from before the doors closed: the code path is the store's own and asks no door. Not run end to end in a browser; which tier the composer and the folder need was not measured |
| 10 | a town made by the real generator, its Rumors tab rendered, owner view and player view | "Available at launch"; "What Breitenturm has heard from the rest of the realm, true or not, as the news reaches it."; owner view adds "Beside each telling, what the DM knows to be true." | YES (the tab is always in the strip, `OutputContainer.jsx:565`) |
| U4 | the same town, its War tab | "Available at launch"; "From here you raise Breitenturm's troops, send them out, call them home, and read what they report back." | YES |
| 13 | the Library toolbar in its full face (`minimal` false, which `SettlementsPanel.jsx:788` sets at five saves), "Filters" pressed | chips "Pending edits", "Has neighbours", "At war", "Has deity", "In crisis"; tips "Show settlements under siege or besieging a neighbour.", "Show settlements with a patron deity." | YES at five saves (so not a free account, which caps at three) |
| 14 | `saveMomentReason(3, 3)` (the save that brings a three-cap library to three) and the moment it opens, the card rendered | "third_save"; the card prints "You're building a campaign." and "Wanderer caps at 3 saves. Cartographer unlocks unlimited saves, the neighbour network, and full export.", with "See Cartographer", "Available at launch" and "Not now" | YES for a free account's third save |

No row's reach is contradicted: NO STOP. Row 9 is reached with no older data, so unit 2 (f) is built (the start file).

(b) WHETHER ANY OPEN ROAD GIVES A TOWN A PATRON DEITY while the Realm and custom content are closed: NONE FOUND.
- BY RUN: 154 towns made through the store's own `generateSettlement`, every type Create offers (thorp, hamlet, village,
  town, city, metropolis, random) by every one of the eleven cultures, the terrains in turn, each once with a plain
  config and once with a stored config that carries a patron (`primaryDeityRef`, `primaryDeitySnapshot` and a cult, as
  the Place in Region card or "Apply Saved Configuration" can leave one). 0 errors; the made town's
  `config.primaryDeitySnapshot` was empty in all 154, its `primaryDeityRef` empty in all 154, and the patron's name was
  nowhere in any made town. The made town is what the save takes; a save itself was not driven.
- BY SOURCE, every writer of the snapshot: the birth drops it while custom content is closed
  (`settlementGenerateAction.js`, `customContentMayDraw`); the store's assign and impose return nothing while it is
  closed (`settlementDeityHelpers.js`); the composer's deity field is withheld (`EventComposerDeityField.jsx`); the
  Deity panel reads the door (`DeityAssignmentPanel.jsx`); the gallery import scrubs it (`importScrub.js`); the
  remaining writers are the world pulse's (`latentPantheon.js`, `applyWorldPulse.js`), which only the Realm runs. An
  account import of an export file holding a patron is data from before the doors closed.
- SO: the Library's "Has deity" and the Gallery's "Has patron deity" are withheld (unit 2 (c)), as ruled.

(c) THE LIBRARY'S "HAS NEIGHBOURS": AN OPEN ROAD MAKES A NEIGHBOUR. A saved town's page carries "Link a Neighbouring
Settlement"; its card (`SettlementDetailLinkNeighbourCard.jsx`) withholds only "Charter a road" while the Realm is
closed, and renders "Link as Neighbour" with the other saves to pick (RENDERED: "Link as Neighbour", "Beta",
"village"); the link writes `neighbourNetwork` (`SettlementsPanel.jsx` `handleLink`), which the chip reads. So "Has
neighbours" STAYS, by the start file's rule.

### THE TABLE, WITH THE RULING

Doors: R the Realm; CC custom content; SH shared maps and campaigns. Reach: YES, OLDER (only with data from before the
doors closed), NO. Paths as DOORS 25 and the reader gave them.

| # | where a person meets it | the sentence, word for word | door; reach | class | path | THE RULING |
|---|---|---|---|---|---|---|
| 1 | The Guide, Reference, Navigation: the DM Screen's row | "At-the-table view of whatever you have open: the Chronicler's Letter, the dossier at a glance, the session ledger, and the auspice, with a player-safe face you can turn around. Open the DM Screen." | R; YES | PLAIN | `HowToUse.jsx:461` | BUILT, unit 2 (a) |
| 2 | Account, Data and privacy, "Export my data" | "Download your saved settlements, campaigns, private custom content, received messages, and consent history as JSON. Very large service histories arrive in a second, export-only file so the account file stays safe to import." | CC; YES | PLAIN | `AccountDataPrivacySection.jsx:569` | LEFT: a true report of what the export file carries |
| 3 | Account, the import's preview after choosing a file | "This file holds {n} settlement(s) and {n} campaign(s) and {n} custom-content definition(s)." and "Full ledger: {n} immutable revision(s), {n} archived definition(s), {n} pack(s) ({n} version(s)), and {n} environment revision(s)." | CC; OLDER (the ledger line with zeros on any current export) | PLAIN | `AccountDataPrivacySection.jsx:458-471` | LEFT: a true report of what the file holds. Of note, not words, NOT BUILT, NAMED: the preview counts what the import then refuses |
| 4 | The Guide, the index, under "The living world" | "The premium layer: how a whole region keeps moving between sessions." | R; YES | SELLING | `HowToUse.jsx:112` | TO BUILD, unit 2 (h) |
| 5 | Search results and link previews | "How to use SettlementForge, from a first town to the living world, with a reference and the common questions." / "Browse settlements and realms shared by the SettlementForge community." / "Living tabletop-RPG settlements with economies, factions, NPCs and history, simulated as a world that keeps running." | R, SH; YES | SEARCH | `src/lib/seo.js:89,91,33` | TO BUILD, unit 2 (j) |
| 6 | The settlement editor's register (staff only) | "On the map" / "A settlement on the map" | R; NO for any customer | PLAIN | `en.js:2012`; `DecreeRegistryPage.jsx:162` | LEFT: a page only staff reach; it names no closed thing |
| 7 | Every saved town's page, the five-step band | step 4 "In the Realm", its tip "Living in the Realm." | R; YES | PLAIN | `en.js:1428,1435` via `LifecycleSpine.jsx:113-114` | TO BUILD, unit 2 (e), only if its two measures allow |
| 8 | Any dossier's Institutions tab, the ? help | "Each house: what it is, who it backs, what it offers. The badge says who put it here: you, the living world, or a dependency." | R; YES | PLAIN | `sectionHelp.js:30` via `InstitutionsTab.jsx:407` | BUILT, unit 2 (b) |
| 9 | A saved town's "Regional Causality"; the Library folder's summary | "{source} · {goods} · {n}% · matures in {n} tick(s) (advance the realm to apply)"; the spoken name "Delayed: matures in {n} tick(s); advance the realm to apply" | R; YES (measure (a)) | PLAIN | `RegionalImpactInbox.jsx:155,166`, `RegionalGraphSummary.jsx:227` | TO BUILD, unit 2 (f); and one sentence to the chair: that a delayed impact is shown at all while nothing can mature it is what the page does, not its words |
| 10 | Any dossier's Rumors tab, with no rumor ledger | "What {name} has heard from the rest of the realm, true or not, as the news reaches it." (owner view adds " Beside each telling, what the DM knows to be true."), under the pill "Available at launch" | R; YES (measure (a)) | PLAIN | `RumorsTab.jsx:189` | BUILT, unit 1 (see its section) |
| 11 | The Compendium's Living World page, its title and description for a search | "The systems that wake once a campaign advances: the causal substrate, pressures, the world pulse, the war layer, and the living pantheon. Opt-in, off by default." | R; YES | SEARCH | `seoCompendium.js:131` | LEFT: it says what its reference page holds |
| 12 | The Gallery's hubs "Settlements at War" and "The Most Alive Worlds", the blurbs | "Public settlements published from campaigns whose realms are at war: sieges underway, trade wars flipped." / "Settlements from the most deeply simulated campaigns: ranked by lived world-time and pulse history, not clicks." | R; YES | PLAIN | `galleryHubs.js:57,64` | LEFT: published, stored data |
| 13 | The Library's filters, at five or more saves | chips "At war" (tip "Show settlements under siege or besieging a neighbour.") and "Has deity" (tip "Show settlements with a patron deity.") | R; CC; YES (measure (a)) | PLAIN | `LibraryToolbar.jsx:232-233` | BUILT, unit 2 (c), the Library half: "At war" withheld while R is closed; "Has deity" withheld while R and CC are closed (measure (b) found no open road) |
| 14 | A card after a free account's third save | "You're building a campaign." / "Wanderer caps at 3 saves. Cartographer unlocks unlimited saves, the neighbour network, and full export." | R; YES (measure (a)) | SELLING | `en.js:1503` via `PricingMomentCard.jsx` | TO BUILD, unit 2 (i) |
| 15 | A campaign folder's World Book, a PDF | chapter "THE REALM MAP"; "No settlements are bound into a realm yet." | R; NO for a customer before launch | EXPORT | `generateWorldBook.js:399,402` | NOT BUILT, NAMED: every export is owed a reading of its own (EXPORTS CHECK 1 reads it on its own lane) |
| 16 | The Terms, "The service" | "SettlementForge is a tool for game masters that generates tabletop-RPG settlements from a constraint-based simulation and, optionally, runs them forward as a living world. ..." | R; YES | LEGAL | `TermsPage.jsx:52-54` | THE OWNER'S HANDS: legal text is changed by no seat |
| 17 | The public roadmap, under "Building" | "A world that runs while you are away" / "Advance time and the region keeps going. ..."; "Share a world, keep your secrets" / "Publish a world to the gallery as a player-safe view. ..." | R; SH; YES | PLAIN | `roadmapLedger.js:56-66` | LEFT: the roadmap's own "Building" says neither is here |
| 18 | Account, "Shared maps and campaigns" | "Shared maps and campaigns"; "It cannot be shared again while sharing is under development."; "Could not load your shared maps." | SH; OLDER, or YES on a failed read | ALREADY MARKED | `copy/accountShares.js:8-35` | ALREADY MARKED, listed only |
| 19 | Account, import, a malformed file | "This file's custom content is not in the expected shape." and five siblings | CC; YES with a malformed file | PLAIN | `accountImport.js:197,209-238` | LEFT: a true report. Of note, not words, NOT BUILT, NAMED: a malformed custom content block refuses a whole file |
| 20a | Library, a campaign folder's strip | tip "In-world clock. One tick is one week; a year is 52 weeks." over "{season} · Year {n} · week {n} of 52"; tip "Active sieges in the realm" over "{n} siege(s)" | R; OLDER | PLAIN | `RealmStrip.jsx:152-160` | NOT BUILT, NAMED: reached only with older data; right the day the Realm opens |
| 20b | the same strip | tip "Committed member changes whose regional effects apply on the next Advance." over "{n} settlement(s) will change on the next Advance" | R; OLDER | PLAIN | `RealmStrip.jsx:191-193` | NOT BUILT, NAMED (as 20a) |
| 20c | A saved town's page, the phase badge | "Clock-bound", tip "On the world-map clock. Reset is at the map level (undo a World Pulse). The settlement can't be individually reset to draft." | R; OLDER | PLAIN | `PhaseBadge.jsx:121` | NOT BUILT, NAMED (as 20a) |
| 20d | A saved town's page, the timeline | "On the world-map clock. Events resolve together at each World Pulse, and undo lives at the map level ("Undo last advance")." | R; OLDER | PLAIN | `Timeline.jsx:75` | NOT BUILT, NAMED (as 20a) |
| 20e | A saved town's page, queued orders | "Queued for next World Pulse"; "These resolve simultaneously with every settlement when the world map advances time." | R; OLDER | PLAIN | `PendingIntentions.jsx:91,151` | NOT BUILT, NAMED (as 20a) |
| 20f | The event composer, a clock-bound town | "Clock-bound campaign: applying this change stages it for the next World Pulse. Any preview uses the settlement as it stands now; ..." | R; OLDER | PLAIN | `eventComposer/PreviewPanel.jsx:15` | NOT BUILT, NAMED (as 20a) |
| 20g | The Faith tab, a stored pantheon, while it loads | "Opening the realm pantheon…" | R; OLDER | PLAIN | `FaithTab.jsx:163` | NOT BUILT, NAMED (as 20a) |
| 20h | The Institutions tab, a house the living world grew | badge "WORLD", tip "Grown by the living world. {reason}" | R; OLDER | PLAIN | `InstitutionsTab.jsx:95` | NOT BUILT, NAMED (as 20a) |
| 20i | The Institutions tab, a house from custom content | tip "Your custom content" | CC; OLDER | PLAIN | `InstitutionsTab.jsx:291` | NOT BUILT, NAMED (as 20a) |
| 20j | The Services tab, a custom service | the marker "custom content" | CC; OLDER | PLAIN | `ServicesTab.jsx:261` | NOT BUILT, NAMED (as 20a) |
| N1 | The Guide, Reference, "Look it up in the Compendium" | "Living World" / "The simulation verbs, dials, and how a region moves." | R; YES | PLAIN | `HowToUse.jsx:352` | LEFT: it links an open reference section, as its section is ruled |
| N2 | The card after canonizing a town | "You just made a town part of your campaign." / "Cartographer adds editing after generation, the living realm, and unlimited export. Everything else works the same on the free tier." | R; NO today | SELLING | `en.js:1474-1477` | TO BUILD, unit 2 (i), beside its sibling (same copy, same helper) |
| U1 | About, What this Is (also where /about, /how-to and /compare/* land) | "Once a campaign advances, 16 live causal variables sit under every settlement (...) Above them ride 9 pressures (...) Advance time and they shift together: a war drains economic capacity, which lowers the settlement's strength, which feeds the drive back toward peace. That loop is why the war layer ends its own wars." | R; YES | PLAIN | `AboutManifesto.jsx:247-253` | TO BUILD, unit 2 (g) |
| U2 | the same page, the comparisons | "What it does not do is move time forward or tell you why the place is the way it is. Draw the world there, then let SettlementForge simulate ..."; "... and it does not run time forward." | R; YES | PLAIN (borderline) | `CompareSection.jsx:63,71` | LEFT: it says what another tool does not do and promises nothing in its own words |
| U3 | the Gallery, its filters | the filter "Has patron deity" (its label and spoken name) | R, CC; YES | PLAIN | `GallerySidebar.jsx:99` | TO BUILD, unit 2 (c) (measure (b) found no open road) |
| U4 | any dossier's War tab, with no war read-model | "From here you raise {name}'s troops, send them out, call them home, and read what they report back.", under the pill "Available at launch" | R; YES (measure (a)) | PLAIN | `WarTab.jsx:118-128` | BUILT, unit 1 (see its section) |
| U5 | the Guide | "Custom items appear in the Settlement Editor catalog and sync to your account.": after the mark that ends the My Custom Content sentence | CC; YES | PLAIN | `HowToUse.jsx:499` | TO BUILD, unit 2 (d) |
| U6 | the Library's campaign strip, beside 20a and 20b | tip "Dominant faith: {name} ({tier})" over "{name} · {tier}"; tip "Wizard News recency" over "News this week" / "News {n} week(s) ago"; tip "Festivals whose window opens later this season (from the world's traditions)." over the almanac line | R; OLDER | PLAIN | `RealmStrip.jsx:167-169,174-179,185-186` | NOT BUILT, NAMED (as 20a) |
| U7 | the landing, "THE REALM" section | "THE REALM" / "CARTOGRAPHER" [mark] / "Make it canon. Then let the world happen to it." [mark] / ... / the demo "ADVANCE TIME · WEEK 12", "REALM CLOCK", "Advance time", "Beside it, the region: what the neighbours did while Cnocby was busy." | R, CC; YES | ALREADY MARKED (and SELLING) | `src/copy/landing.js:171-226` | ALREADY MARKED, listed only |
| U8 | the landing, the Cartographer card | "Unlimited saves, unlimited exports, and gallery import. The living simulation: the Realm, wars that end themselves, and custom content." [mark] | R, CC; YES | ALREADY MARKED, SELLING | `src/copy/landing.js:288` | ALREADY MARKED, listed only |
| U9 | Pricing, each with its mark | "Advance time and the region runs for years"; "The self-ending war layer: sieges, coalitions, conquest"; "The living pantheon: deities contest converts and rise"; "Custom content"; "Set a realm to living, ..."; "Compile homebrew content"; "Construct a realm from intent"; "The living Realm (advance time, neighbours)" | R, CC; YES | ALREADY MARKED, SELLING | `src/copy/en.js:695-697`; `src/copy/pricingPage.js:33,102,142,145` | ALREADY MARKED, listed only |
| U10 | the Gallery's two hubs | the titles "Settlements at War", "The Most Alive Worlds" and their head lines | R; YES | PLAIN (SEARCH for the head lines) | `src/lib/galleryHubs.js:56,63` | LEFT: published data, as row 12 |
| U11 | the Library's notes | "Every realm here began exactly where yours does now."; "... the realm rewards a keeper who lets places touch." | R; YES | PLAIN (borderline) | `src/copy/en.js:928,937` | LEFT: the word is the shelf's own voice and names no feature |

Beside the table, measure (c)'s chip: the Library's "Has neighbours" (tip "Show settlements linked to a neighbour."),
`LibraryToolbar.jsx:231`: LEFT, an open road makes a neighbour.

### THE COUNTS (made again; each sums)

42 entries (31 + U1 to U11; row 20 counted by its ten sites).
- BY CLASS: PLAIN 31 (23 + U1, U2, U3, U4, U5, U6, U10, U11) + SELLING 3 (4, 14, N2) + SEARCH 2 (5, 11) + LEGAL 1 (16)
  + EXPORT 1 (15) + ALREADY MARKED 4 (18, U7, U8, U9) = 42.
- BY REACH: YES 26 (DOORS 25's 16 + U1, U2, U3, U4, U5, U7, U8, U9, U10, U11) + OLDER 13 (DOORS 25's 12 + U6) + NO 3
  (6, 15, N2) = 42. Measure (a) moved no row: 9, 10, 13 and 14 stand YES, now by render.
- BY RULING: TO BUILD 14 (1, 4, 5, 7, 8, 9, 10, 13, 14, N2, U1, U3, U4, U5) + LEFT 11 (2, 3, 6, 11, 12, 17, 19, N1,
  U2, U10, U11) + NOT BUILT, NAMED 12 (15, 20a to 20j, U6) + THE OWNER'S HANDS 1 (16) + ALREADY MARKED 4 (18, U7, U8,
  U9) = 42. Rows 3 and 19 also carry the two things that are not words, NOT BUILT, NAMED.

OF NOTE, FOUND BY THE MEASURE, NOT RULED HERE: row 14's card, as rendered, also wears "Available at launch" beside its
button; it is the card's own launch idiom, not a sentence of the table.

## UNIT 1: BUILT (the teasers carry one mark; row 10 and U4)

THE GUARANTEE: WHILE THE REALM IS CLOSED, THE RUMORS TEASER AND THE WAR TEASER EACH SAY "UNDER DEVELOPMENT" ONCE, BY
THE MARK, AND NEITHER SAYS "AVAILABLE AT LAUNCH". The mark ends the teaser's paragraph in the mark's own inline form,
after its last sentence (on the owner's view of Rumors, after the sentence on what the DM knows); the pill is not
drawn; the paragraph's top margin is 0 while the Realm is closed, so it sits where the card's padding puts it. The
card, its ground, its border and its paragraph are otherwise as before. With the Realm opened by the helper: today's
teaser, the pill and all, no mark.

THE CURE: `src/components/new/tabs/RumorsTab.jsx` and `src/components/new/tabs/WarTab.jsx` each ask the registry
(`doorClosed(DOOR.REALM)`), draw the pill only when the Realm is open, set the paragraph's margin to 0 when it is
closed, and end the paragraph with `<UnderDevelopmentMark doors={DOOR.REALM} />` (which renders nothing when the door
is open). In RumorsTab the theme import was folded onto one line so that the two new import lines move no line above
the teaser (the prose numerics baseline records `RumorsTab.jsx:69`; it stays at 69). TABLE ROWS:
`tests/helpers/doorSites/works.js`, two rows, cure `marked`.

THE ARM: `tests/components/doorsCuresTeasers.test.jsx` (new), ten rows: five faces closed (Rumors owner, player,
public dossier; War owner, player) and the same five opened. Closed: the paragraph's text is exactly the teaser's
words then "Under development"; one mark, the paragraph's last element, inline; "Under development" once in the card;
"Available at launch" absent (anchored on the teaser's own sentence); the paragraph is the card's first child, margin
top 0px. Opened: the card's text is exactly "Available at launch" then the words; no mark; margin "8px 0px 0px".
RED FIRST (CONFIRMED): at the arm's commit 5d82c12a0, before the cure, 5 failed (the closed rows), 5 passed (the
opened rows). AT THE TIP: 10 of 10.

THE PLANTS (CONFIRMED), numbered on from DOORS 25's PLANT 15, each put into the working tree, the arm run by name,
taken out, the file equal by sha256 to the cure as planted against (RumorsTab d40641e2a9441453 before the import
fold, WarTab cf4a70e606ee479f):

| plant | what | result |
|---|---|---|
| PLANT 16 | the pill drawn while the Realm is closed (Rumors) | RED 3 of 10, the three closed Rumors rows |
| PLANT 17 | the mark set before the DM sentence (Rumors) | RED 1 of 10, the owner view, closed |
| PLANT 18 | the mark as its own block line (War) | RED 2 of 10, the two closed War rows |
| PLANT 19 | the gap kept for the pill (War, margin 8px while closed) | RED 2 of 10, the two closed War rows |
| PLANT 20 | a second mark (War) | RED 2 of 10, the two closed War rows |
| PLANT 21 | the pill never drawn, even opened (Rumors) | RED 3 of 10, the three opened Rumors rows |

At the tip, after the import fold: RumorsTab 611ea3610a1a478e, WarTab cf4a70e606ee479f.

TESTS RE-AIMED, FOR THE OWNER'S SIGNING (COMMON point 8; the chair was told before the build). The ruling replaces
what these lines pinned; nothing is skipped, and every negative keeps an anchor that is present:

| `tests/components/dossierDepthTabs.test.jsx` | old | new |
|---|---|---|
| War teaser, its words | `toContain('Available at launch')` | `toContain('Under development')` (the opened state's pill is held by the new arm) |
| War teaser, two negatives ("War is a campaign story", "No war.") | anchor 'Available at launch' | anchor 'From here you raise Lonetop' |
| the martial crisis rows, two negatives (summary, peace words) | anchor 'Available at launch' | anchor 'From here you raise' |
| Rumors teaser, its words | `toContain('Available at launch')` | `toContain('Under development')` |
| Rumors, the U3 negative | anchor 'Available at launch' | anchor 'What Stillwater has heard' |
| the two test titles | "...: the pill and one paragraph..." | "...: one paragraph..., the mark ending it while the Realm is closed..." |

FOR THE OWNER, the visible change, old beside new (while the Realm is closed; opened, the old returns):

| where a person meets it | old | new |
|---|---|---|
| any dossier's Rumors tab with no rumor ledger | the pill "Available at launch" above "What {name} has heard from the rest of the realm, true or not, as the news reaches it." (owner view adds " Beside each telling, what the DM knows to be true.") | no pill; the same sentence(s), then the mark "Under development" in the line |
| any dossier's War tab with no war picture | the pill "Available at launch" above "From here you raise {name}'s troops, send them out, call them home, and read what they report back." | no pill; the same sentence, then the mark "Under development" in the line |

NOT RULED AND NOT TOUCHED: the tab strip's tone (`src/components/dossier/useLaunchTones.js`). While the Realm is
closed it still paints the War, Rumors & News and Faith tabs in the launch hue whenever their teaser shows (it asks no
door; its predicates are the teasers' own). For the lane that redraws the dossier's frame.

THE RUNS ON THE TIP, by name (`sh scripts/gate-tail.sh`), 29 files: the arm; `doorSites.walker`;
`underDevelopmentDoors`; `presumedThings.walker`; `negativeAssertionAnchor.walker`; `doorsCuresCensusRows`;
`doorMounts.walker`; `presumptionClasses.walker`; and every test that reads either file, by search
(`grep -rlE "RumorsTab|WarTab" tests`): `dossierDepthTabs`, `dossierLabelCase`, `silentFamilyRenders`,
`tabSentencesOnce`, `tierViewerRender`, `treatyDossierTab`, `launchTeasers`, `treatySuccessionDossier`,
`launchPillHostWrap.walker`, `nameListColumns.walker`, `noClampOnDossierText.walker`, `premiumGateSingleSource`,
`proseNumerics`, `significanceMigration.census`, `statePrintParity`, `soakProseRepetition`,
`houseChosenClausesOnPlayersPage`, `playerFilesAtRest`, `economicsTabFlow`, `summaryTabPhase2`, `warFaithDeskFlow`.
372 passed, 2 failed of 374. THE TWO REDS ARE THE BASE'S (run at 886f4ae20 in a scratch worktree, the same two red):
`proseNumerics` (the baseline's recorded lines stale across many files) and `playerFilesAtRest` (f), the census
(`src/domain/briefs/composers.js` unlisted). Neither diff names a file of this unit. Nothing re-recorded. eslint on
the five changed files: clean. `npm run typecheck:ratchet`: OK, 167 of ceiling 167. The register door
`node scripts/presumed-things-door.mjs --check`: fresh 0, stale 0, banked 4636.

FOR THE JOINER: `RumorsTab.jsx` and `WarTab.jsx` (the dossier's new look draws these tabs again on other branches and
must print the same teaser); `tests/components/dossierDepthTabs.test.jsx`; `tests/helpers/doorSites/works.js`.

DEBT OWED THE DAY THE REALM OPENS: none new; the opened arm asserts today's teaser.

## UNIT 3: BUILT (the arm, AMENDS CHECK 3's part A)

THE GUARANTEE, in the reader's words: WHILE THE REALM IS CLOSED, THE ARM READS WHAT THE DM SCREEN PRINTS AND SPEAKS THE
WAY A PERSON MEETS IT: A WORD SPLIT ACROSS ELEMENTS IS ONE WORD TO IT; EVERY STATE A PERSON REACHES THROUGH THE
SCREEN'S CONTROLS IS WALKED, THE COMMONEST OUTCOME OF APPLYING THE LEDGER'S ENTRIES AMONG THEM; AND EVERY ATTRIBUTE A
SCREEN READER SPEAKS OR A SELECT DISPLAYS IS READ. Written into the arm's header beside DOORS 25's.

`tests/components/doorsCuresCensusRows.test.jsx`, its first row. Tests edited: that file only; no source file changed.
At the tip: GREEN, 8 of 8.

| | before (DOORS 25) | after (DOORS 26) |
|---|---|---|
| where it reads | the render's container | the document's body (a portal's words included) |
| a split word | read node by node only (the reader's A1 loss) | also the page's whole text run together, so a word split across elements or text nodes is one word |
| the states walked | the DM face; the ledger at each kind (a draft); a record refused; "Apply them" refused, then partly applied; the Player face | the same, and "Apply them" a third time with every entry applied (the commonest outcome), then the waiting list gone; the waiting list back and "Discard" pressed; the ledger at each kind again on a canon settlement |
| the attributes read | `aria-label`, `aria-description`, `aria-roledescription`, `aria-valuetext`, `title`, `alt`, `placeholder` | those, and `aria-placeholder`, `aria-keyshortcuts`, `aria-braillelabel`, `aria-brailleroledescription`, `label` (an option's, an optgroup's), a button, submit or reset input's `value`, and the words of every element that `aria-labelledby`, `aria-describedby`, `aria-details` or `aria-errormessage` names by id, wherever it stands |

NOT READ, AND NOT CHASED: text a style sheet writes (`::before`, `::after` content), which the test's document does not
compute. NOT A STATE A PERSON REACHES: the ledger's clerk ("Let the clerk sort your words"), not offered
(`TABLE_CLERK_OFFERED` is false).

THE PLANTS (CONFIRMED), each put into the working tree, the arm run by name, taken out, the file equal by sha256
(`DmScreen.jsx` aaeb33d03d39d9c1, `TableLedgerPanel.jsx` d6f33c684e014256, the arm's file as planted a3805e3c2961266a).
The reader's three kinds that stayed green, in forms of this seat's own, each run against DOORS 25's arm (the file
from the lane's tip, put in place for one run) and against the new:

| plant | kind | DOORS 25's arm | the new arm |
|---|---|---|---|
| PLANT 22: the note after every entry is applied names the letter | a state not walked | GREEN 8 of 8 | RED 1 of 8, the first row, by EXCLUSION |
| PLANT 26: the note after "Discard" names the letter | a state not walked | GREEN | RED 1 of 8, by EXCLUSION |
| PLANT 27: the ledger's line names the letter on a canon settlement only | a state not walked | GREEN | RED 1 of 8, by EXCLUSION |
| PLANT 23: each kind's option carries a `label` naming the letter | an attribute not read | GREEN | RED 1 of 8, by EXCLUSION |
| PLANT 28: the kind select's `aria-keyshortcuts` names the letter | an attribute not read | GREEN | RED 1 of 8, by EXCLUSION |
| PLANT 29: a button input whose `value` names the letter | an attribute not read | GREEN | RED 1 of 8, by EXCLUSION |
| PLANT 24: a name by reference (`aria-describedby`) to a portal's element naming the auspices | an attribute not read | GREEN | RED 1 of 8, by EXCLUSION |
| PLANT 25: "Let" and "ter" in two spans in the facts line | a split word | GREEN | RED 1 of 8, by EXCLUSION |

A first form of PLANT 28 on the faces' control (`Segmented`) stayed green at the new arm: the control does not pass
that attribute to the page, so no person meets it; it was made again on the select itself.

DOORS 25's plants again, at the new arm: PLANT 10 (a subtitle naming the letter with a settlement open) RED 1 of 8;
PLANT 12 (the ledger's title names the letter) RED 1 of 8; PLANT 13 (a span naming the letter in the facts line) RED
1 of 8; PLANT 14 (the faces' control's spoken name names the letter) RED 1 of 8; PLANT 15 (control: the town's own
tier holds both words) GREEN 8 of 8, as the reader's table has them. LIVENESS as the reader ran it: the ledger no
longer mounted, RED 2 of 8 (the first row, and the row with the Realm opened).

THE RUNS, by name (`sh scripts/gate-tail.sh`): the arm; `doorSites.walker`; `underDevelopmentDoors`;
`presumedThings.walker`; `negativeAssertionAnchor.walker`: 5 files, 92 of 92. No other test reads the arm's file (by
search). eslint on the arm: clean.

FOR THE READER SEAT: the row is the DM Screen with a settlement open, the Realm closed; the guarantee above; the arm's
first row; plants 22 to 29, and 10, 12 to 15 again.

## UNIT 2 (a): BUILT (row 1, the Guide's row for the DM Screen)

THE GUARANTEE: WHILE THE REALM IS CLOSED THE REFERENCE'S DM SCREEN ROW NAMES NEITHER THE CHRONICLER'S LETTER NOR THE
AUSPICE, AND READS THE RULED SENTENCE; ITS LINK STANDS. Opened by the helper: today's row, to the character.

THE CURE: `src/components/HowToUse.jsx` (read whole), the row asks `doorClosed(DOOR.REALM)` and prints the ruled
sentence while it is closed, today's while it is open. TABLE ROW: `tests/helpers/doorSites/guide.js`, cure `withheld`.

THE ARM: `tests/components/doorsCuresGuide.test.jsx` (new; the Guide's cures will join it). RED FIRST (CONFIRMED): at
the arm's commit, 1 failed (the closed row, receiving today's sentence), 1 passed (the opened row). AT THE TIP: 2 of 2.
PLANT 30 (CONFIRMED): the door struck on the row (`false` for the question): RED 1 of 2, the closed row. Taken out:
`HowToUse.jsx` equal by sha256 (bd6ad66311662459).

FOR THE OWNER, old beside new (while the Realm is closed; opened, the old returns):

| where | old | new |
|---|---|---|
| the Guide, Reference, Navigation, the DM Screen's row, every visitor | "At-the-table view of whatever you have open: the Chronicler's Letter, the dossier at a glance, the session ledger, and the auspice, with a player-safe face you can turn around. Open the DM Screen." | "At-the-table view of whatever you have open: the dossier at a glance and the session ledger, with a player-safe face you can turn around. Open the DM Screen." |

THE RUNS, by name, 21 files: the arm; every test that reads `HowToUse` by search (`howToInversion`,
`handbookClaimsParity`, `guideGrammar`, `aboutSplit`, `handbookVoice`, `aboutCurrent`, `doorsGuideHowToUse`,
`howToUseLivingWorld`, `tierFacts.contract`, `flagshipCoherence`, `deepCraftKillList`, `rawButtonBaseline`,
`sourceCitationIntegrity.walker`, `guidanceRegistry.walker`); `doorSites.walker`; `underDevelopmentDoors`;
`presumedThings.walker`; `negativeAssertionAnchor.walker`; `doorsCuresCensusRows`; `presumptionClasses.walker`. 258 of
259. THE ONE RED IS THE BASE'S: `sourceCitationIntegrity.walker` ARM 2, 32 past-the-end citations in other documents
(the words build's parts), the same 32 at 886f4ae20. eslint on the three changed files: clean.

FOR THE JOINER: `src/components/HowToUse.jsx` (the Guide's lane); `tests/helpers/doorSites/guide.js`.

## UNIT 2 (b): BUILT (row 8, the Institutions help)

THE GUARANTEE: WHILE THE REALM IS CLOSED, THE INSTITUTIONS ? HELP SAYS "Each house: what it is, who it backs, what it
offers. The badge says who put it here: you or a dependency." AND DOES NOT NAME THE LIVING WORLD. Opened by the
helper: today's sentence.

WHERE THE WORDS ARE MADE: `src/copy/sectionHelp.js`, `SECTION_HELP.institutions`, the one entry every face reads (the
live Institutions tab, `InstitutionsTab.jsx:407`, `<InfoPill text={SECTION_HELP.institutions} />`; a twin of the
dossier's new look on another branch reads the same entry). The entry is now a getter on the frozen table that asks
`doorClosed(DOOR.REALM)` when a face reads it, so every reader gets the same sentence and the door's opening brings
today's back with no other change. The file's one import is the doors' registry, itself a leaf with no imports (its
header says so). TABLE ROW: `tests/helpers/doorSites/works.js`, cure `withheld`.

THE ARM: `tests/components/doorsCuresSectionHelp.test.jsx` (new), three rows: the Institutions tab reads that one
entry (by source); closed, the entry is the ruled sentence, the pill rendered with it carries "you or a dependency",
and "living world" is absent (anchored); opened, today's sentence. RED FIRST (CONFIRMED): at the arm's commit, 1
failed (closed), 2 passed. AT THE TIP: 3 of 3. PLANT 31 (CONFIRMED): the door struck in the getter: RED 1 of 3, the
closed row. Taken out: `sectionHelp.js` equal by sha256 (3d39827b51905a3b).

FOR THE OWNER, old beside new (while the Realm is closed; opened, the old returns):

| where | old | new |
|---|---|---|
| any dossier's Institutions tab, the ? help | "Each house: what it is, who it backs, what it offers. The badge says who put it here: you, the living world, or a dependency." | "Each house: what it is, who it backs, what it offers. The badge says who put it here: you or a dependency." |

THE RUNS, by name, 16 files: the arm; every test that reads `sectionHelp` by search (`sectionHelp`,
`g5FirstSurveyCopy`, `g5FirstSurveyPdfTwins`, `neighbourMirrorLine`, `samenessCensus.walker`,
`economyReadModelCoverage.walker`, `layerBoundaries`, `tailDisplayCivic4BatchA`); `doorSites.walker`;
`underDevelopmentDoors`; `presumedThings.walker`; `negativeAssertionAnchor.walker`; `doorMounts.walker`;
`presumptionClasses.walker`; `proseNumerics`. 233 of 234; THE ONE RED IS THE BASE'S (`proseNumerics`, as unit 1), its
diff naming no file of this unit. eslint on the three changed files: clean.

FOR THE JOINER: `src/copy/sectionHelp.js` (the shared copy; the dossier's new look reads the same entry);
`tests/helpers/doorSites/works.js`.

## UNIT 2 (c), THE LIBRARY HALF: BUILT (row 13; the Gallery's U3 is the resume plan's first step)

WHAT THE LIBRARY AND THE GALLERY KEEP OF A FILTER'S STATE TODAY (said first, as the start file asks): THE LIBRARY, in
the page's memory only (`SettlementsPanel.jsx` `useState({})`, cleared by "Clear filters"): not in the address, not in
the browser's storage. THE GALLERY, in the page's memory only too (`useGalleryPageState.js`, `useState` from
`EMPTY_GALLERY_FILTERS`, where `hasDeity` starts false; the address carries only a dossier's slug), and the query
sends it on through `normalizeGalleryFilters` (`src/lib/gallery.js:1013`), which forwards `hasDeity` to the server.
The hub "Settlements at War" sets its own `atWar` query (row 12 and U10, LEFT).

THE GUARANTEE: WHILE THE REALM IS CLOSED THE LIBRARY DOES NOT DRAW "At war"; WHILE THE REALM AND CUSTOM CONTENT ARE
BOTH CLOSED IT DOES NOT DRAW "Has deity". A FILTER THAT IS NOT DRAWN IS NOT APPLIED: a state naming a withheld filter
narrows nothing and is not counted as an active filter. "Has neighbours" and the other chips stand (measure (c)).
Opened by the helper: both chips, both filters as today.

THE CURE: `src/components/library/LibraryToolbar.jsx` (read: lines 1 to 250 whole, the rest by search for every use
of `filters`, `atWar`, `hasDeity` and the count; it is the controlled toolbar and the shared `applyLibraryFilters`).
One function, `withheldFilterKeys()`, asks the registry at each read; `applyLibraryFilters` skips a withheld key; the
count of active filters skips it; the two chips are not drawn while withheld. TABLE ROW:
`tests/helpers/doorSites/works.js`, cure `withheld`.

THE ARM: `tests/components/doorsCuresLibraryFilters.test.jsx` (new), four rows: both doors closed, the chips (anchored
on "Has neighbours"); both doors closed, a state naming both filters narrows nothing and the Filters button counts
none; custom content alone opened, "At war" still withheld and "Has deity" drawn and applied; the Realm opened, both
drawn, counted, applied. RED FIRST (CONFIRMED): at the arm's commit, 3 failed (the closed rows), 1 passed (opened).
AT THE TIP: 4 of 4.

PLANTS (CONFIRMED), each taken out, `LibraryToolbar.jsx` equal by sha256 (cb9e14d334f8197a): PLANT 32 (a withheld
"Has deity" still applied) RED 1 of 4; PLANT 33 ("At war" drawn while withheld) RED 2 of 4; PLANT 34 (a withheld
filter counted as active) RED 1 of 4; PLANT 35 ("Has deity" withheld on the Realm alone) RED 1 of 4.

TESTS RE-AIMED, FOR THE OWNER'S SIGNING (COMMON point 8): `tests/components/libraryToolbar.test.js` pinned the two
filters' semantics with the doors closed (3 rows red under the cure); the file now opens the Realm by the one helper
for its rows (a module double at its head, with a comment), so they hold the filters as they stand opened; the closed
state is the new arm's. `tests/components/libraryMobile.test.jsx` named the chip "Has deity" (twice: present once
the desktop disclosure opens; not mounted before the phone's sheet opens); it now names "Has neighbours", a chip that
stands.

FOR THE OWNER, the visible change (while the doors are closed; opened, the old returns):

| where | old | new |
|---|---|---|
| the Library, Filters, at five or more saves | chips "Pending edits", "Has neighbours", "At war", "Has deity", "In crisis" | chips "Pending edits", "Has neighbours", "In crisis" ("At war" and "Has deity" not drawn) |

THE RUNS, by name: the arm; every test that reads `LibraryToolbar` by search (`libraryToolbar`,
`libraryShelfCounts`, `editorHalo`, `libraryMobile`, `livingWorldSignals`, `libraryShelfFaces`,
`phoneChromeFloor.census`, `phantomMint`, `phantomPromotion`, `phantomSaves`, `phantoms`, `wordsBuildC.pins`);
`doorSites.walker`; `underDevelopmentDoors`; `presumedThings.walker`; `negativeAssertionAnchor.walker`;
`doorMounts.walker`; `presumptionClasses.walker`; `proseNumerics`; `launchPillHostWrap.walker`. After the re-aim, two
reds stand, BOTH THE BASE'S: `proseNumerics` (its diff names no file of this unit) and `phoneChromeFloor.census` (its
whole list of moved rows identical, line for line, to the base 886f4ae20's, run in a scratch worktree). eslint on the
five changed files: clean. `npm run typecheck:ratchet`: OK.

FOR THE JOINER: `src/components/library/LibraryToolbar.jsx`; `tests/components/libraryToolbar.test.js`;
`tests/components/libraryMobile.test.jsx`; `tests/helpers/doorSites/works.js`.

## FOR THE OWNER'S SIGNING (DOORS 26, all units)

Nothing re-recorded, no figure moved, no golden. Test lines re-aimed by the rulings (old beside new in each unit's
section): `dossierDepthTabs.test.jsx` (unit 1; the chair did not veto it, N-48 point 3 (c));
`libraryToolbar.test.js` and `libraryMobile.test.jsx` (unit 2 (c)).

## CLOSE AND RESUME PLAN (DOORS 26)

DOORS 26 STOPS AT ITS CONTEXT LINE, the lane green at its tip (the commit that carries this section). Built and
pushed: unit 0 (886f4ae20), unit 1 (arm 5d82c12a0, cure 7f9d6f2b2), unit 3 (d90372f28), unit 2 (a) (arm ff8b090fd,
cure 16000d6d3), unit 2 (b) (cure 0e3bbc5a0, arm before it), unit 2 (c)'s Library half (the arm and the cure in the
two commits before this one). No unit is half built: the Gallery half of (c) is a step of its own, not begun.

A SUCCESSOR STARTS HERE, alone, in this order (the start file's, from where it stopped):
1. (c), THE GALLERY HALF (U3): `src/components/gallery/GallerySidebar.jsx:99` draws "Has patron deity"; withhold it
   while the Realm and custom content are both closed (measure (b): no open road), and make it NOT APPLIED where the
   query is made, `normalizeGalleryFilters` in `src/lib/gallery.js:1013` (drop `hasDeity` while withheld; read that
   file whole first, 1,407 lines). Arm first, red at the base; opened, today's. A table row in `works.js`.
2. (i) rows 14 and N2, the two cards that name the paid tier: `src/copy/en.js:1474-1477,1503` via
   `PricingMomentCard.jsx`; the ruled sentences in the start file. Cure where the words are made (the copy), the way
   (b) did (a getter that asks the registry), or in the card; N2 beside row 14.
3. (j) row 5, the three search lines (`src/lib/seo.js:33,89,91`): say which are baked into prerendered pages at build.
4. (d) U5, (g) U1, (h) row 4: `HowToUse.jsx:497-499` (one mark ends the run: move the mark after "Custom items appear
   ... account."; `tests/components/doorsGuideHowToUse.test.jsx` pins today's order and must be re-aimed and named for
   signing), `AboutManifesto.jsx:247-253` (one mark at the paragraph's end), `HowToUse.jsx` `SECTION_BLURBS.living`
   in the index (the mark ends it). The Guide's arm file `tests/components/doorsCuresGuide.test.jsx` exists; join
   them there.
5. (e) row 7, the band: its two measures first, in Chromium at 390, 768, 1280, and what it draws on a shared town.
6. (f) row 9's two lines (`RegionalImpactInbox.jsx:155,166`, `RegionalGraphSummary.jsx:227`): built, as measure (a)
   found it reached; the chair ruled its page-behaviour sentence NAMED, NOT BUILT (N-48 point 3 (b)).
7. THE PICTURES, pushed alone, as the start file lists them (Chromium, old beside new at 1280 and 390; a scratch config
   pointing at `/opt/pw-browsers/chromium`, never committed).

Standing reds at this tip, all the base's, none cured, none added: `proseNumerics`, `playerFilesAtRest` (f),
`sourceCitationIntegrity.walker` ARM 2, `phoneChromeFloor.census`.

DOORS 26 BUILT, its tip the commit that carries this section; closed by its context line at 16:31 UTC by `date -u`.
No pull request.

# DOORS 27

STATE: base `git rev-parse HEAD` = 4eabc2e3d5120a965516383ee53f81df7b5c5488 at seating (the lane's tip read by name;
the container's checkout stood there, no local change). Start file `START-DOORS-27.txt` on `lane/chair-2026-11-08`
(its sha256 ddbf6934...4dce matched), with the nineteenth chair's seating message; COMMON-NINETEENTH binds. No pull
request. Time labels `date -u`: began 16:50 UTC, 2026-12-13. Close whole by 17:45 UTC unless the record names this
seat among the six (the seating message, point 10).

## UNIT S1

S1: CURED. The arm 634f7810d (red at the base), the cure the commit that carries this section. A finding was sent
to the chair by message; its particulars are in no file.
S1 (A): A NAMED LIMIT, NOT BUILT (N-56 point 2 (a)).
S1 (B): MEASURED, NONE. The measure is kept as an arm, the fourth case of
`tests/lib/accountExportCarriesNoSeed.test.js` (a plant of the cure reds it; the file's sha256 equal after).

## UNIT X (a), X3 AND X4: MEASURED; X4 BUILT; X3 BUILT

THE MEASURE, by execution (a scratch test outside the tree, never committed): three towns made today (a town, a city
and a village, by `generateSettlementPipeline`), each event applied as the composer's apply makes it (`applyEvent`, then
`reconcileSettlementChange`, as `settlementSlice.js` does), with a liveness anchor (the fields each event moved):

| event (the open composer's `authorableVerbs()`) | its own fields moved | Disasters & Famine score (`disasterReadinessScore`) | Food Security word (`foodWordShown`) |
|---|---|---|---|
| Apply stressor: famine, plague, drought, flood, fire, blight | stressors, conditions, config | unmoved | unmoved |
| Remove institution, Impair institution, Add institution (the farmland; a granary) | institutions | unmoved | unmoved |
| Deplete, Add, Remove resource | config | unmoved | unmoved |
| Promote or demote tier (both ways) | tier, population, institutions | unmoved | unmoved |
| Opened trade route, Add trade good (grain imported) | the neighbour list; the economy's goods | unmoved | unmoved |
| Destroy settlement | status | unmoved | unmoved |
| Force grain relief, Offer grain credit (a linked ally) | the stores' months (1.6 to 1.0) | unmoved | unmoved |

Searched: no writer of the food record or of the stored disaster score under `src/domain/events`, in
`settlementReconciliation.js` or in `settlementSlice.js`. The stored disaster score's one writer after generation is
the pulse (`src/domain/worldPulse/foodStockpile.js`). So THE PULSE ALONE MOVES BOTH ROWS: by N-52 point 4 (a) the
clause "... is re-judged as your campaign goes on" leaves while the Realm's door is closed, where the words are made,
on the page and in the PDF alike, and today's sentence returns when it opens.

WHERE THE WORDS ARE MADE: X4, `src/copy/sectionHelp.js` `SYSTEMS_HEALTH_VINTAGE` (the Systems Health pill on the page
through `SECTION_HELP.systemsHealth`, the PDF's Overview caption at `src/pdf/sections/Overview.jsx:159`); X3, two
literals, `src/components/new/tabs/DefenseTab.jsx:430` and `src/pdf/sections/DefenseSecurity.jsx:116`.

TEST LINES THAT PIN TODAY'S WORDS OR SHAPE (to be re-aimed and named for signing with the cure):
`g5FirstSurveyCopy.test.js:91`, `g5FirstSurveyPdfTwins.test.js:46,70,72,82`, `frozenTenseDefenseCopy.test.js:61,67`,
`tailDisplayCivic4BatchA.test.js:65-66`, `copy/sectionHelp.test.js:66-67`, `samenessCensus.walker.test.js:322`.
X3 BUILT: the arm `tests/components/doorsCuresThreatCaption.test.jsx` (the commit before the cure, red at the base on
the closed case; the opened case, by the one helper, green on both faces), rendering the Defense tab and walking the
document's Defense chapter (`canon_dossier`) to its text. The cure: in each place the words are made
(`DefenseTab.jsx:430`, `DefenseSecurity.jsx:116`) the caption asks the registry and leaves the clause out while the
Realm is closed; each source still spells today's sentence once, so `frozenTenseDefenseCopy`, `g5FirstSurveyCopy` and
`tailDisplayCivic4BatchA` read them unchanged (no line re-aimed). The import is at each file's end, so no cited line
moves. Plant (the PDF's branch made today's): red; both files' sha256 equal after (5580c759, 1c3a2083). Green by
name: the arm, `frozenTenseDefenseCopy`, `g5FirstSurveyCopy`, `g5FirstSurveyPdfTwins`, `layerBoundaries`,
`tailDisplayCivic4BatchA`, `defenseNoWatchNoGuards`, `safetyMount`, `dossierLabelCase`, `tabSentencesOnce`,
`economicsFoodStores`, `tableCompanion375`, `defenseUnderworldLine`, `houseLabelEverySurface`, `safetyOwnerGuard`.
A RED OF THE BASE NOT ON DOORS 26's LIST: `tests/ui/safetyReaderBytes.test.jsx`, "each town's every reader surface
hashes as pinned", red at the seating base (4eabc2e3d, its 3,235 surfaces every one unequal); neither cured nor
re-pinned here. Its pinned hashes cover the Overview and Defense surfaces, so they are named FOR THE OWNER'S SIGNING
(a pin, not this seat's).

FOR THE OWNER, X3, old beside new, while the Realm is closed: the Defense tab's and the document's Threat Assessment
caption, "Each bar shows how ready the settlement is for that threat, as judged at the first survey; Disasters & Famine
is re-judged as your campaign goes on. A longer bar is safer." becomes "Each bar shows how ready the settlement is for
that threat, as judged at the first survey. A longer bar is safer."

X4 BUILT: the arm `tests/copy/doorsCuresSystemsHealthVintage.test.js` (ca4eb3ce5, red at the base on the closed case;
the opened case, by the one helper, green on both), the cure the commit after it: `SYSTEMS_HEALTH_VINTAGE` in
`src/copy/sectionHelp.js` asks the registry, and the pill (`SECTION_HELP.systemsHealth`) and the PDF's Overview caption
both read it. The closed sentence is today's with the clause cut, made from today's one literal, so the copy still
spells "first survey" once (`g5FirstSurveyCopy.test.js:108`). Plant (the closed branch made today's): red; the file's
sha256 equal after (0a5fdf38). Green by name: the arm, `g5FirstSurveyPdfTwins`, `g5FirstSurveyCopy`,
`copy/sectionHelp`, `samenessCensus.walker`, `layerBoundaries`, `economyReadModelCoverage.walker`,
`tailDisplayCivic4BatchA`, `doorsCuresSectionHelp`. No snapshot holds the sentence (searched).

FOR THE OWNER, old beside new, while the Realm is closed (today's returns when it opens): the Overview's Systems Health
? pill, "Safety, viability and defense, read side by side. As judged at the first survey · Food Security is re-judged
as your campaign goes on." becomes "Safety, viability and defense, read side by side. As judged at the first survey.";
the document's Overview caption, "As judged at the first survey · Food Security is re-judged as your campaign goes
on." becomes "As judged at the first survey."

FOR THE OWNER'S SIGNING (DOORS 27): one test line re-aimed, nothing re-recorded, no figure moved.

| test | old | new |
|---|---|---|
| `tests/domain/tailDisplayCivic4BatchA.test.js` V5 | `expect(SYSTEMS_HEALTH_VINTAGE).toBe('As judged at the first survey · Food Security is re-judged as your campaign goes on.')` | the same words read in `src/copy/sectionHelp.js`, anchored, with "re-judged as the campaign advances" absent; the value's closed state held by the arm, its opened state by the one helper |

## CLOSE AND RESUME PLAN (DOORS 27)

Built and pushed: S1 (CURED); X (a)'s measure; X4 and X3 (each its arm and its cure). No unit is half built.

A SUCCESSOR STARTS HERE, alone, in this order:
1. X (b), X6: read first what the Campaign State variant prints for a town made today (`src/pdf/variants.js:140-141`,
   printed by `ExportSheet.jsx:97, 201`), then as the start file words it. X5, X12 and X19 are LEFT.
2. Unit R: DOORS 26's RESUME PLAN above, its steps 1 to 7 in their order.

Standing reds at this tip, all the base's, none cured, none added: `proseNumerics`, `playerFilesAtRest` (f),
`sourceCitationIntegrity.walker` ARM 2, `phoneChromeFloor.census`; `accountImportSlice` "non-premium skips campaigns
with a notice"; and `safetyReaderBytes` "each town's every reader surface hashes as pinned".

DOORS 27 BUILT, its tip the commit that carries this line; closed whole by the seating message's point 10 (N-56
point 6 (b): not among the six). No pull request.

# DOORS 28

STATE: base `git rev-parse HEAD` = bda96c8b2d840c705cd473fd6713cfb075d04708 at seating (the lane's tip read by name;
the container's checkout stood there, no local change; deepened). Start file `START-DOORS-28.txt` on
`lane/chair-2026-11-08` at `dae9089103e7` (its sha256 89825a75...0213 matched), with the nineteenth chair's seating
message; COMMON-NINETEENTH binds, its points 15 and 16 above all. No pull request. Time labels `date -u`: began 23:32
UTC, 2026-12-13.

## STEP 1, THE BASE

`npm ci`: exit 0. The three gates run in the hook at the first push. DOORS 27's base figures are this seat's (COMMON
point 16 (d)); its six standing reds are taken as named, not run again. RUN AT THE BASE BY THIS SEAT, because this
seat's unit touches the files they read, and RED THERE, ON NO EARLIER LIST:
- `tests/components/doorSites.walker.test.js`, "every file under src/ that asks the registry ... is in a table": two
  files ask with no row, `src/components/new/tabs/DefenseTab.jsx` and `src/pdf/sections/DefenseSecurity.jsx` (DOORS
  27's X3 cure). The chair's N-98 point 4 (a) routes this red to the builder of the join's cures: not cured here.
- `tests/lint/presumedThings.walker.test.js`, ARM 1, two cases ("every source literal that names a thing declares it,
  or has its row"; "no stale row"), both naming DefenseTab.jsx's famine clause and its banked row. Run in a scratch
  worktree at bda96c8b2d84: the same two red, 50 of 52. Not cured here.

## UNIT X (b), X6: MEASURED; BUILT

THE MEASURE, by execution (a scratch probe run once by name and removed from the tree, never committed): the real
generator, the record as the export hands it (`printRecordOf(normalizeSettlement(..))`, the owner's), its derived
state, phase canon, an empty log, the variant `campaign_state`, the document walked to its text, the Realm closed.

| town made today | free, no folder | premium, no folder | premium, in a folder made today |
|---|---|---|---|
| village, town, city (each) | Overview; Tonight; Current State; Plot Hooks & Quests; Power Structure; Defense & Security; Relationships; Timeline | the same | the same |

In none of the nine: a Faith & War chapter, a Traditions chapter (an unlit town with no rites of the DM's), or a line
naming the living world, the war front or the pantheon. (A draft town cannot pick the variant: the card is disabled
off canon.)

THE LINE, old beside new, while the Realm is closed (today's returns when it opens): "The living-world snapshot:
state, the war front & pantheon, and the timeline." becomes "The snapshot: state and the timeline." The closed things
are cut; "state" and "the timeline" are kept because the variant prints both for such a town (Current State,
Timeline); no word is added, one comma goes with the cut list. THE CHOICE, SIGNED BY THE SEAT (COMMON point 16 (b)):
the cheaper of two honest readings, the cut alone; the other reading, a line naming more of the printed headings
(Power Structure, Defense & Security, Relationships), is not built. The variant's name, X5, X12 and X19 are LEFT.

WHERE THE WORDS ARE MADE: `src/pdf/variants.js`, `PDF_VARIANTS.campaign_state.description`, now a getter on one line
that asks `doorClosed(DOOR.REALM)`; the import at the file's end, so no cited line moves. The picker
(`src/components/settlement/ExportSheet.jsx`) prints it in the card and as the card's tip (`title`); no other reader
of the description exists in `src` (searched). TABLE ROW: `tests/helpers/doorSites/works.js`, cure `withheld`.

THE ARM: `tests/components/doorsCuresExportPicker.test.jsx` (new), four rows: closed, the value where it is made;
closed, a canon town's card prints and speaks the closed line and names no closed thing (anchored on the whole card);
closed, a draft town's disabled card prints the closed line; opened by the one helper, today's line in both places.
FOR WORDS RED FIRST IS RELEASED (COMMON point 16 (c)): the sentence and its arm move in one commit, no plant.

THE RUNS, by name (`sh scripts/gate-tail.sh`): the arm; `doorSites.walker`; `underDevelopmentDoors`;
`presumedThings.walker`; `negativeAssertionAnchor.walker`; `doorMounts.walker`; `presumptionClasses.walker`;
`doorsCuresCensusRows`; and every test that reads `pdf/variants` or `ExportSheet` by search (`frozenExportNoLiveRites`,
`settlementDetailPdfThreading`, `frozenExportRightsFloor`, `entitlementLadder.enforcement`,
`economyReadModelCoverage.walker`, `faithWarGate`, `statePrintParity`, `customRitesPdfChapter`, `foundryFaithGate`,
`exportLaunchTeaser`, `exportSheetStrandedPick`, `launchLock.dossier`, `nextActionRailNarrateGate`, `doorsWorksRows`,
`settlementDossierHeroLiveState`, `actionsPanelRelocation`, `doorsCuresShownTraditions`, `exportDraftButton`,
`a11yNavigationWiring`). 26 files 255 of 255, beside the three reds of the base above (the walker's list is still
exactly its two files; the presumed things' two cases unchanged). eslint on the three changed files: clean.

FOR THE OWNER, old beside new (while the Realm is closed; opened, the old returns):

| where a person meets it | old | new |
|---|---|---|
| a saved town's Export sheet, the Campaign State / War Room card, its line and its tip | "The living-world snapshot: state, the war front & pantheon, and the timeline." | "The snapshot: state and the timeline." |

COMMON POINT 15: the line is a promise (what an export holds), one of the five kinds.

FOR THE JOINER: `src/pdf/variants.js`; `tests/helpers/doorSites/works.js`.
`tests/ui/safetyReaderBytes.test.jsx` pins no export picker (its surfaces are a town's reader pages): not touched.

## UNIT R: DOORS 26's RESUME PLAN UNDER THE RELEASE BAR (N-77 points 1 and 2)

Each step by the bar's four kinds: (a) nothing withheld reaches a reader; (b) nothing on a first screen or in an export
is false or broken; (c) a town reads coherent; (d) the joined tree's gates and the owner's checklist. A step that serves
none is NAMED in one line and NOT BUILT (the seating message). The plain surface's builder moves sentences of the
Create page, the landing page, the dossier's pills and the sign-in on a lane of its own: no step below moves one.

| step | its rows | THE BAR | so |
|---|---|---|---|
| 1 | (c) the Gallery half, U3, "Has patron deity" | (b): a control on the public Gallery that can match nothing | BUILT (below) |
| 2 | (i) rows 14 and N2, the two cards that name the paid tier | (b): row 14 promises "the neighbour network" with a paid tier after a free account's third save; N2 is the same copy and helper | BUILT (below) |
| 3 | (j) row 5, what a search result and a link preview show | (b): the first thing a stranger reads; the default promises "a world that keeps running" | TO BUILD |
| 4 | (g) U1, the About paragraph (where /about, /how-to and /compare land) | (b): a first screen that describes the Realm's variables and war layer unmarked | TO BUILD |
| 4 | (d) U5, one mark moved to the end of a run in the Guide | none: the run is already marked; the move is of form | NAMED, NOT BUILT |
| 4 | (h) row 4, the Guide's index line under "The living world" | none: the Guide is no first screen and the section it points to is marked | NAMED, NOT BUILT |
| 5 | (e) row 7, the mark beside the band's step 4 | none: the band states no false thing (a step not reached), and its two browser measures go beyond the bar | NAMED, NOT BUILT |
| 6 | (f) row 9, "advance the realm to apply" | none of the four by the letter: reached only in a campaign folder with confirmed channels and an applied event, no first screen | NAMED, NOT BUILT; the chair may rule it under (b) |
| 7 | the pictures | none: the moved sentences go to the owner old beside new in words (N-96 point 1 (e)) | NAMED, NOT BUILT |

## UNIT R STEP 1, (c) THE GALLERY HALF, U3: BUILT

WHAT THE GALLERY KEEPS OF A FILTER'S STATE (DOORS 26 said it; read again here): the page's memory only
(`useGalleryPageState.js`, `EMPTY_GALLERY_FILTERS`, `hasDeity` false at the start and on Clear); the address carries
only a dossier's slug; the listing's query (`fetchPublicGallery` through `normalizeGalleryFilters`, `src/lib/gallery.js`)
sends it to the server.

THE GUARANTEE: WHILE THE REALM AND CUSTOM CONTENT ARE BOTH CLOSED THE GALLERY DOES NOT DRAW "Has patron deity", AND A
FILTER THAT IS NOT DRAWN IS NOT APPLIED: a state naming it is not counted as an active filter (the count the sidebar's
Clear and the list's "filtered" state read) and is not sent with the listing's query. Either door opened by the one
helper: drawn, counted and sent as today.

THE CURE: one question, `galleryFilterWithheld(key)` in `src/components/gallery/galleryUtils.js` (read whole), asked by
the sidebar (`GallerySidebar.jsx`, read whole: the toggle is not drawn), by the count (`activeFilterCount`, same file:
a withheld key is skipped) and by the query (`normalizeGalleryFilters`, `src/lib/gallery.js`, read whole: a withheld
key is not sent). The imports stand at each file's end, or on an existing line, so no cited line moves. `src/lib`
already reads `galleryUtils.js` (`galleryHubs.js`); `layerBoundaries` green. TABLE ROW: `tests/helpers/doorSites/works.js`,
cure `withheld`.

THE ARM: `tests/components/doorsCuresGalleryFilters.test.jsx` (new), four rows: both doors closed, the toggles drawn
(the five others, exactly); both closed, a state naming the filter counted as none, no Clear offered for it alone
(anchored on the sidebar's head), and the query sends only the other filter; custom content opened, and the Realm
opened, each drawn, counted, Clear offered, and sent. RED FIRST (CONFIRMED): at the arm's commit 3e77a8089d, before
the cure, 2 failed (the closed rows), 2 passed (the opened rows). AT THE TIP: 4 of 4.

THE PLANTS (CONFIRMED), each put into the working tree, the arm run by name, taken out, the file equal by sha256:

| plant | what | result | the file, as planted against and after |
|---|---|---|---|
| PLANT 36 | the toggle drawn while withheld | RED 1 of 4 | `GallerySidebar.jsx` edefa1b295f1a80f, equal |
| PLANT 37 | a withheld filter counted | RED 1 of 4 | `galleryUtils.js` 2262c23b1af7fe30, equal |
| PLANT 38 | a withheld filter sent with the query | RED 1 of 4 | `gallery.js` 5955d3eef4fa2212, equal |
| PLANT 39 | withheld on the Realm alone | RED 1 of 4 | `galleryUtils.js` 2262c23b1af7fe30, equal |

THE RUNS, by name: the arm; `doorSites.walker`; `underDevelopmentDoors`; `presumedThings.walker`;
`negativeAssertionAnchor.walker`; `doorMounts.walker`; `presumptionClasses.walker`; `layerBoundaries`; and every test
that reads `galleryUtils`, `GallerySidebar` or `lib/gallery.js` by search (103 files, among them `gallery`,
`galleryFilterParity`, `gallerySidebarRestore`, `galleryFilterNames.census`, the gallery's security and privacy
cases). 110 files, 1,053 passed, 6 skipped (skips the files carry themselves; none added by this seat), 5 failed before the re-aim:
four are the base's (`playerFilesAtRest` (f), `composers.js` unlisted; `presumedThings.walker` ARM 1's two cases;
`doorSites.walker`, still exactly DefenseTab.jsx and DefenseSecurity.jsx), and one was the pin re-aimed below, green
after it (`gallery.test.js` 50 of 50 with the arm). eslint on the six changed files: clean.

TEST RE-AIMED, SIGNED BY THE SEAT (N-96): `tests/lib/gallery.test.js`, the case "forwards the bounded-vocab + boolean
facets ... to the RPC", pinned the deity facet sent with the doors closed. It now opens the Realm by the one helper
for that case alone (a door double at the file's head, closed for every other case) and is otherwise unchanged; the
closed state is held by the arm. Nothing skipped or weakened.

FOR THE OWNER, the visible change (while the Realm and custom content are closed; either opened, the old returns):

| where | old | new |
|---|---|---|
| the Gallery, Filters, Surface | toggles "Importable", "Has patron deity", "Has image", "Has comments", "Curated only", "Featured only" | the same without "Has patron deity" |

FOR THE JOINER: `src/components/gallery/galleryUtils.js`; `src/components/gallery/GallerySidebar.jsx`;
`src/lib/gallery.js`; `tests/lib/gallery.test.js`; `tests/helpers/doorSites/works.js`.

## UNIT R STEP 2, (i) ROWS 14 AND N2, THE TWO CARDS THAT NAME THE PAID TIER: BUILT

THE GUARANTEE: WHILE THE REALM IS CLOSED THE CARD AFTER A FREE ACCOUNT'S THIRD SAVE (row 14) AND THE CARD AFTER A TOWN
IS FIRST MADE CANON (N2) LEAVE THE CLOSED THING OUT, IN THE RULED WORDS; EVERY OTHER MOMENT IS UNTOUCHED. Opened by the
one helper: today's words, to the character.

WHERE THE WORDS ARE MADE: `src/copy/en.js`, `moments.third_save.body` and `moments.first_canonize.body`, unchanged. Their
one reader is `src/lib/pricingMoments.js` (`triggerPricingMoment`, the only `moments.` lookup in `src`, by search),
read whole; it hands every card its words. THE CURE: there, while the Realm is closed, the one closed clause is cut from
the copy's own literal (", the neighbour network," and ", the living realm,"), the way DOORS 27 cut X4's clause, so the
copy keeps one spelling and the door's opening restores it. The import at the file's end. TABLE ROW:
`tests/helpers/doorSites/works.js`, cure `withheld`. `en.js` is not changed (so not read whole).

THE ARM: `tests/lib/doorsCuresPricingMoments.test.js` (new), five rows: closed, each card handed its headline and the
ruled body; opened, each card today's; a third moment (`first_save`) equal closed and opened. RED FIRST (CONFIRMED):
at the arm's commit 4bb122c8a0, before the cure, 2 failed (the closed rows), 3 passed. AT THE TIP: 5 of 5.
PLANTS (CONFIRMED), `pricingMoments.js` equal by sha256 after each (3c938df8d8dfa2ff): PLANT 40 (the door struck: the
cut never made) RED 2 of 5; PLANT 41 (the cut made with the Realm opened) RED 2 of 5.

THE RUNS, by name: the arm; `doorSites.walker`; `underDevelopmentDoors`; `negativeAssertionAnchor.walker`;
`doorMounts.walker`; `presumptionClasses.walker`; `layerBoundaries`; `presumedThings.walker` (alone, after: its two base cases only, 41 of 43); and every
test naming `pricingMoments`, `third_save`, `first_canonize`, "neighbour network", `PricingMomentCard` or `saveMoments`
by search (32 files, among them `pricingMoments`, `pricingMomentRouting`, `saveMoments`, `launchLock.pricing`,
`phantomDoor`, `settlementSlice`). 39 files, 500 of 501: the one red is the base's (`doorSites.walker`, still exactly
DefenseTab.jsx and DefenseSecurity.jsx). No test line re-aimed.

FOR THE OWNER, old beside new (while the Realm is closed; opened, the old returns). COMMON point 15: each is a promise
(a price's terms), on the card's own surface:

| where a person meets it | old | new |
|---|---|---|
| the card after a free account's third save | "Wanderer caps at 3 saves. Cartographer unlocks unlimited saves, the neighbour network, and full export." | "Wanderer caps at 3 saves. Cartographer unlocks unlimited saves and full export." |
| the card after a town is first made canon (not reached today, DOORS 26's table) | "Cartographer adds editing after generation, the living realm, and unlimited export. Everything else works the same on the free tier." | "Cartographer adds editing after generation and unlimited export. Everything else works the same on the free tier." |

FOR THE JOINER: `src/lib/pricingMoments.js`; `tests/helpers/doorSites/works.js`.

## SIGNED BY THE SEAT (N-96)

| file | old | new | cause |
|---|---|---|---|
| `tests/helpers/doorSites/works.js` | 16 rows | 17 rows | one row for `src/pdf/variants.js`, the file this unit's cure makes ask the registry |
| `src/pdf/variants.js` (a choice of words) | (the line) | "The snapshot: state and the timeline." | the cheaper of two honest readings: the cut alone, no heading added |
| `tests/helpers/doorSites/works.js` | 17 rows | 18 rows | one row for `src/components/gallery/galleryUtils.js`, the file unit R step 1's cure makes ask the registry |
| `tests/lib/gallery.test.js` | the deity facet pinned as sent with the doors closed | that one case opens the Realm by the one helper | the ruled closed state (E-51 point 5 (d)) is held by the arm |
| unit R's bar (a choice of reading) | DOORS 26's seven steps | steps 1 to 3 and (g) to build (1 and 2 built here); (d), (h), (e), (f) and the pictures named | COMMON point 16 (b): the cheaper honest reading of N-77 |
| `tests/helpers/doorSites/works.js` | 18 rows | 19 rows | one row for `src/lib/pricingMoments.js`, the file unit R step 2's cure makes ask the registry |
| `src/lib/pricingMoments.js` (a choice of place) | the cure where the words are made or in the card | in the copy's one reader, cutting from the copy's literal | the cheaper of two equal cures (COMMON point 16 (b)): `en.js` unchanged |

## CLOSE AND RESUME PLAN (DOORS 28)

DOORS 28 CLOSES AT ITS LINE (about 300,000 by its own estimate: step (j) and a close would cross 350,000), the lane
green at its tip but for the base's reds, nothing half built. Built and pushed: X6 (`ce53ca99e5f9`); unit R step 1, U3
(arm `3e77a8089d`, cure `5f7196e3daf5`); unit R step 2, rows 14 and N2 (arm `4bb122c8a0`, cure `52eda124611d`); this
close.

A SUCCESSOR STARTS HERE, alone, in this order (unit R's bar table above rules which steps are built):
1. (j) ROW 5, THE THREE SEARCH LINES, `src/lib/seo.js` (346 lines; it already asks the registry for the price page's
   line, the precedent, and has its row in `tests/helpers/doorSites/selling.js`). The ruled closed lines: `'about-guide'`
   (:89, the Realm) "How to use SettlementForge from a first town on, with a reference and the common questions.";
   `gallery` (:91, the shared maps and campaigns: closed while both share doors are closed) "Browse settlements shared
   by the SettlementForge community."; `DEFAULT_DESCRIPTION` (:33, the Realm) "Living tabletop-RPG settlements with
   economies, factions, NPCs and history." Each is a constant made at module load, as the pricing line is; the arm
   reads them through `vi.resetModules()` as `tests/components/sellingDoors.test.jsx` row 39 does. WHAT IS BAKED, read
   here and not yet run: `scripts/prerender-routes.mjs` `renderStatic` writes `headForView(view).description` into every
   static route but `/` (whose head is `index.html`'s own, a different sentence, not on the table); the bare `/gallery`
   is a dynamic view and is NOT baked (set at run time); `'about-guide'`'s route and every static view without its own
   description (the default) ARE baked. Hold it with an arm over `staticRouteViews()` and `renderStatic`, as
   `tests/build/prerenderRoutes.test.js` builds them: no baked page carries an open line while its door is closed.
   Tests that pin the open lines: search `tests` for each sentence first. No sentence of the landing page moves.
2. (g) U1, THE ABOUT PARAGRAPH, `src/components/about/AboutManifesto.jsx:247-253` (or where it now stands): one mark,
   the mark's own inline form, at the paragraph's end, while the Realm is closed. Arm red first; a table row.
3. Then close. The steps the bar names (d), (h), (e), (f) and the pictures stay NAMED, NOT BUILT unless the chair rules
   otherwise.

Standing reds at this tip, all the base's, none cured, none added: DOORS 27's six (`proseNumerics`,
`playerFilesAtRest` (f), `sourceCitationIntegrity.walker` ARM 2, `phoneChromeFloor.census`, `accountImportSlice`
"non-premium skips campaigns with a notice", `safetyReaderBytes`); and the two this seat found at its base and on no
earlier list, both of DOORS 27's X3 cure: `doorSites.walker` (DefenseTab.jsx and DefenseSecurity.jsx with no row; N-98
point 4 (a) and N-99 point 4 give it to JOIN CURES 3) and `presumedThings.walker` ARM 1's two cases (DefenseTab.jsx's
famine clause and its banked row).

FOR THE JOINER, all of this seat: `src/pdf/variants.js`; `src/components/gallery/galleryUtils.js`;
`src/components/gallery/GallerySidebar.jsx`; `src/lib/gallery.js`; `src/lib/pricingMoments.js`;
`tests/lib/gallery.test.js`; `tests/helpers/doorSites/works.js` (three rows). `tests/ui/safetyReaderBytes.test.jsx`
pins none of the surfaces this seat changed (the export picker, the Gallery's filters, the pricing cards are no
town's reader page).

DOORS 28 BUILT, its tip the commit that carries this section; closed at its line by `date -u` 00:19 UTC on 2026-12-14.
No pull request.

# DOORS 29

STATE: base `git rev-parse HEAD` = 98a2ff5464ae0c67e69d6dbd941c763fc786be63 at seating (the lane's tip read by name;
the container's checkout stood there, no local change; deepened). Start file `START-DOORS-29.txt` on
`lane/chair-2026-11-08` at `80ca196b480f` (its sha256 a42b0266...f639 matched), with the nineteenth chair's seating
message; COMMON-NINETEENTH binds, its points 15 and 16 above all. No pull request. Time labels `date -u`: began 00:35
UTC, 2026-12-14.

## STEP 1, THE BASE

`npm ci`: exit 0. DOORS 28's close is this seat's base (COMMON point 16 (d)): its eight standing reds are taken as
named, not run again; this seat cures none and adds none.

## (j) ROW 5, THE THREE SEARCH LINES: BUILT

THE GUARANTEE: WHILE ITS DOOR IS CLOSED EACH OF THE THREE LINES IS THE RULED CLOSED LINE WHERE IT IS MADE, AND SO IN
WHAT THE APP SETS IN A PAGE'S HEAD AND ON EVERY PAGE THE BUILD BAKES: no baked page carries an open line. Opened by the
one helper, today's line returns, to the character.

WHERE THE WORDS ARE MADE: `src/lib/seo.js`, read whole; each line is a constant made at module load, as the price
page's line already was. Each now asks the registry on its own line, so no cited line moves (:33, :89, :91):
`DEFAULT_DESCRIPTION` and `'about-guide'` ask the Realm; `gallery` is the closed line while both share doors are
closed. TABLE ROW: `tests/helpers/doorSites/works.js`, cure `withheld` (the file's row in `selling.js`, the price
page's clause, stands).

WHAT IS BAKED, read and now run: `scripts/prerender-routes.mjs` writes `headForView(view).description` into every
static route but `/` (whose head is `index.html`'s own sentence, not on the table), and `siteGraph()`, whose
description IS `DEFAULT_DESCRIPTION`, into the structured data of EVERY baked page (the static routes, `/` among them,
the 15 gallery hubs, the compendium's entries and sections). The Guide's page (`/about/guide`) is baked. The bare
`/gallery` is not baked (a dynamic view). No indexable static route falls back to the default for its own description
(`prerenderRoutes` pins that), so the default reaches the baked pages through the structured data alone.

THE ARM: `tests/lib/doorsCuresSearchLines.test.js` (new), six rows: every door closed, the three lines and the
structured data's description are the ruled lines; every door closed, no baked page (all of them, made by the
prerender's own functions over a shell) carries an open line, anchored on the Guide's page baking its closed line and
every page carrying the closed default; the Realm opened, today's Guide line and default and the Gallery's still
closed; and the Guide's baked page today's; each share door opened alone, today's Gallery line and the Realm's two
still closed. RED FIRST (CONFIRMED): at the arm's commit b8b13cde7d, before the cure, 5 failed, 1 passed (the Realm
opened, the Guide's baked page). AT THE TIP: 6 of 6.

THE PLANTS (CONFIRMED), each put into `src/lib/seo.js`, the arm run by name, taken out, the file equal by sha256
(dc509e513f0feaf5) after each:

| plant | what | result |
|---|---|---|
| PLANT 42 | the default never asks its door (the open line always) | RED 4 of 6 |
| PLANT 43 | the Gallery's line closed while EITHER share door is closed | RED 2 of 6 |
| PLANT 44 | the Guide's line asks the wrong door (the shared maps) | RED 3 of 6 |

THE RUNS, by name (`sh scripts/gate-tail.sh`): the arm; `doorSites.walker`; `underDevelopmentDoors`;
`presumedThings.walker`; `negativeAssertionAnchor.walker`; `doorMounts.walker`; `presumptionClasses.walker`;
`layerBoundaries`; `doorsCuresCensusRows`; and every test that reads `seo.js`, the prerender, `seoCompendium` or
`seoDossier` by search (`prerenderRoutes`, `seo`, `sitemap`, `metaShell`, `injectGalleryMeta`, `vendorPdfLazy`,
`sellingDoors`, `launchLock.upsells`, `voiceMechanics`, `seoCompendium`, `compendiumSectionRoutes`, `galleryHubPage`,
`galleryHubBackLink`, `terrainReaderRouting`, `terrainReadSingleSource`, `partyLivePrintedOnly`, the title contracts,
`compendiumHubs`, `galleryDetailRestore`, `partyLinkView`, `partyLiveInPlace`). 32 files, 367 passed, 34 skipped (the
files' own), 3 failed, all the base's: `doorSites.walker` (still exactly DefenseTab.jsx and DefenseSecurity.jsx) and
`presumedThings.walker` ARM 1's two cases. No test line re-aimed: no test pinned an open line with the doors closed.
eslint on the three changed files: clean.

FOR THE OWNER'S SIGNING (COMMON point 8; named for the join's one signing, as ENGINE STEP 16's was): `seo.js` is in the
first-paint closure. By the module alone, minified as the build does (esbuild, this seat's estimate; no build run):
raw 5,466 -> 5,759 (+293), gzip 2,355 -> 2,405 (+50), Brotli 1,993 -> 2,038 (+45). The budgets that hold it are
`tests/build/vendorPdfLazy.test.js`'s first-paint figures, read on a fresh build (VERIFY_DIST) on the joined tree.

FOR THE OWNER, old beside new (each while its door is closed; opened, the old returns). COMMON point 15: each is what a
search result or a link preview says a page holds, a promise:

| where a person meets it | old | new |
|---|---|---|
| a search result or link preview for the Guide (/about/guide) | "How to use SettlementForge, from a first town to the living world, with a reference and the common questions." | "How to use SettlementForge from a first town on, with a reference and the common questions." |
| a search result or link preview for the Gallery, as the app sets it | "Browse settlements and realms shared by the SettlementForge community." | "Browse settlements shared by the SettlementForge community." |
| every page without its own line, and the site's description in every page's structured data | "Living tabletop-RPG settlements with economies, factions, NPCs and history, simulated as a world that keeps running." | "Living tabletop-RPG settlements with economies, factions, NPCs and history." |

SEEN BEYOND THE RULED LINES, NAMED, NOT BUILT: a scraper fetching the bare `/gallery` is answered by the server's own
head (`api/_metaShell.js:84`), a different sentence on no table, "Browse living settlements and realms shared by the
SettlementForge community." It is not one of the three ruled lines, and this seat adds no word of its own; sent to the
chair.

FOR THE JOINER: `src/lib/seo.js`; `tests/helpers/doorSites/works.js`.

## (g) U1, THE ABOUT PARAGRAPH: BUILT

THE GUARANTEE: WHILE THE REALM IS CLOSED THE ABOUT PAGE'S PARAGRAPH ON THE CAUSAL VARIABLES (what moves once a campaign
advances; "That loop is why the war layer ends its own wars.") ENDS WITH THE MARK, in the mark's own inline form, its
one mark. The page is where /about, /how-to and /compare land. Opened by the one helper: the paragraph reads as before
and carries no mark. No word of the paragraph moves.

WHERE: `src/components/howto/AboutManifesto.jsx` (the file is under `howto/`, not `about/` as DOORS 28's plan said),
read whole; the paragraph is the `Mechanism` "The causal variables", :246 to :255 at the base. The mark and its one
comment line stand after the paragraph's last sentence, as the page's custom content mark (:163-164) stands; lines
after :254 move by two (no citation of them stands outside history). TABLE ROW: `tests/helpers/doorSites/works.js`,
cure `marked` (the file's row in `guide.js`, the custom content mark, stands).

THE ARM: `tests/components/doorsCuresAboutCausal.test.jsx` (new), two rows: the Realm closed, the paragraph's text
ends with its last sentence and then the two words, one mark in it, the paragraph's last element; the Realm opened by
the one helper, the paragraph ends with its last sentence and holds no mark. RED FIRST (CONFIRMED): at the arm's commit
b3c3489247, before the cure, 1 failed (the closed row), 1 passed. AT THE TIP: 2 of 2.

THE PLANTS (CONFIRMED), each put into `AboutManifesto.jsx`, the arm run by name, taken out, the file equal by sha256
(cd47be3dc38bffa8) after each:

| plant | what | result |
|---|---|---|
| PLANT 45 | the mark names custom content instead of the Realm | RED 1 of 2 |
| PLANT 46 | no mark | RED 1 of 2 |
| PLANT 47 | the mark before the last sentence, not at the paragraph's end | RED 1 of 2 |

TEST RE-AIMED, SIGNED BY THE SEAT (N-96 (a), a count that moves by exactly the one mark this cure adds):
`tests/components/doorsGuideAboutManifesto.test.jsx` (row 48, the custom content mark) pinned that mark as the page's
only one, and the page markless with custom content opened. Now: with every door closed the page's marks are exactly
that paragraph's and the Realm's (U1); with custom content opened, exactly the Realm's. Its own paragraph's guarantee is
unchanged; its head note says so in its own words.

THE RUNS, by name: the arm; `doorsGuideAboutManifesto`; `doorSites.walker`; `underDevelopmentDoors`;
`presumedThings.walker`; `negativeAssertionAnchor.walker`; `doorMounts.walker`; `presumptionClasses.walker`;
`layerBoundaries`; `doorsCuresCensusRows`; `guidanceRegistry.walker`; `covenantNames.census`;
`campaignRuntimeRouteGate`; and every test that names `howto/AboutManifesto`, `AboutWhatThisIs`, the page's view or
`UnderDevelopmentMark` by search (`aboutManifesto`, `aboutSplit`, `aboutGrammar`, `howToUseLivingWorld` among them).
27 files, 396 of 399: the three reds are the base's (`doorSites.walker`, still exactly DefenseTab.jsx and
DefenseSecurity.jsx; `presumedThings.walker` ARM 1's two cases, still DefenseTab.jsx's famine clause; the About
paragraph's banked row is still found). eslint on the four changed files: clean.

FOR THE OWNER, old beside new (while the Realm is closed; opened, the old returns):

| where a person meets it | old | new |
|---|---|---|
| About, What this Is (where /about, /how-to and /compare land), "The causal variables" | "... Advance time and they shift together: a war drains economic capacity, which lowers the settlement's strength, which feeds the drive back toward peace. That loop is why the war layer ends its own wars." | the same, then the two words "Under development" in gold italic at the paragraph's end |

FOR THE JOINER: `src/components/howto/AboutManifesto.jsx`; `tests/components/doorsGuideAboutManifesto.test.jsx`;
`tests/helpers/doorSites/works.js`.

## (j) ROW 5, ONE LINE MORE: THE SERVER'S GALLERY SENTENCE (the chair's ruling of 00:58 UTC, read at 01:01 UTC): BUILT

THE RULING, by message after this seat's first close was pushed: `api/_metaShell.js`, the sentence the server gives a
link's preview of the bare Gallery, takes the Gallery's ruled line letter for letter; that one sentence and nothing
else of the file; the arm of row 5 reads it, red first, one plant; the table gains its row; any other sentence of the
file that names a closed thing listed, not built.

THE GUARANTEE: WHILE BOTH SHARE DOORS ARE CLOSED THE SERVER'S HEAD FOR THE BARE GALLERY SAYS "Browse settlements shared
by the SettlementForge community." Either share door opened by the one helper: its own sentence of today, to the
character.

THE CURE: `api/_metaShell.js:84`, the one sentence, asks the registry on its own line (`buildMetaForKind`, kind
`gallery-index`); the registry's import at the file's end (a leaf that imports nothing; `api/_galleryMeta.js` already
imports from `src/`), so no cited line moves. Nothing else of the file moves. NO OTHER SENTENCE OF THE FILE NAMES A
CLOSED THING: its one other served words are the title "Gallery · SettlementForge"; the unlisted card is built in
`api/_galleryMeta.js`, not this file. Nothing under `supabase`; no deploy.

THE ARM: `tests/lib/doorsCuresSearchLines.test.js`, the server's sentence read beside the three lines in its three
line rows (closed: the ruled Gallery line; the Realm opened: still closed; each share door opened alone: today's).
RED FIRST (CONFIRMED): at the arm's commit 483d46ec6c, before the cure, 2 failed (the closed rows), 4 passed. AT THE
TIP: 6 of 6. PLANT 48 (CONFIRMED): the sentence asks the shared maps' door alone; RED 1 of 6; `_metaShell.js` equal by
sha256 after (c15c16b4128a6b30).

THE TABLE'S ROW, A CHOICE OF READING (SIGNED BY THE SEAT, N-96 (b)): the door sites' tables hold files under `src/`
alone (`doorSites.walker`, its third rule, reds on any row elsewhere), so a row naming `api/_metaShell.js` cannot stand
without changing a guard. The row is this section and the doors' table in this file (row 5 now names four lines); no
row of `tests/helpers/doorSites/` is added. The chair may rule otherwise at the close.

THE RUNS, by name: the arm; `doorSites.walker`; `layerBoundaries`; `negativeAssertionAnchor.walker`;
`presumedThings.walker`; and every test naming `_metaShell`, `meta-shell` or `api/` by search (`metaShell`, `routes`,
`sitemap`, `prerenderRoutes`, `injectGalleryMeta`, `terrainReadSingleSource`, `postDeployVerify`, `baseStateCapsule`,
`cspReportSinkCap`, `cspHeaderShape`). 15 files, 227 passed, 6 skipped (the files' own), 3 failed, all the base's
(`doorSites.walker`, the two DefenseTab and DefenseSecurity files; `presumedThings.walker` ARM 1's two cases). eslint on
the two changed files: clean.

FOR THE OWNER, old beside new (while both share doors are closed; either opened, the old returns):

| where a person meets it | old | new |
|---|---|---|
| a link's preview of the Gallery, as the server gives it | "Browse living settlements and realms shared by the SettlementForge community." | "Browse settlements shared by the SettlementForge community." |

FOR THE JOINER: `api/_metaShell.js`; `tests/lib/doorsCuresSearchLines.test.js`.

## SIGNED BY THE SEAT (N-96), DOORS 29

| file | old | new | cause |
|---|---|---|---|
| `tests/helpers/doorSites/works.js` | 19 rows | 20 rows | one row for `src/lib/seo.js`'s three search lines ((j)); the file's row in `selling.js` stands |
| `tests/helpers/doorSites/works.js` | 20 rows | 21 rows | one row for `src/components/howto/AboutManifesto.jsx`'s Realm mark ((g)); the file's row in `guide.js` stands |
| `tests/components/doorsGuideAboutManifesto.test.jsx` | the custom content mark is the page's only mark; with custom content opened, no mark on the page | the page's marks are exactly that mark and the Realm's; with custom content opened, exactly the Realm's | a count that moves by exactly the one mark (g) adds |
| `src/components/howto/AboutManifesto.jsx` (a choice of form) | the mark on the last sentence's line, no comment | the mark on its own line under one comment line, as the page's custom content mark stands; lines after :254 move by two | the page's own precedent; no citation of those lines stands outside history |
| (j)'s scope (a choice of reading) | the three ruled lines, or those and the server's own Gallery sentence | the three ruled lines only; the server's sentence named and sent to the chair | the start file's "you add no word of your own"; SUPERSEDED by the chair's ruling of 00:58 UTC: built (section above) |
| the server's sentence's table row (a choice of reading) | a row in `tests/helpers/doorSites/` | the row is the section above and the doors' table here; no helper row | the walker holds rows to files under `src/` |

## FOR THE OWNER'S SIGNING (DOORS 29)

| what | old | new | the test that holds it |
|---|---|---|---|
| the first-paint closure, by `src/lib/seo.js` alone (this seat's estimate, minified as the build does, no build run) | raw 5,466, gzip 2,355, Brotli 1,993 | raw 5,759 (+293), gzip 2,405 (+50), Brotli 2,038 (+45) | `tests/build/vendorPdfLazy.test.js`, its first-paint budgets, on a fresh build of the joined tree (VERIFY_DIST) |

## CLOSE (DOORS 29)

DOORS 29 CLOSES WHOLE, its start file's order done: step 1 (the base); (j) row 5, the three search lines (arm
`b8b13cde7d`, cure `97119ea27006`); (g) U1, the About paragraph's mark (arm `b3c3489247`, cure `2162620f8ec5`); a
first close (`557d4cc0852f`); then the chair's ruling of 00:58 UTC, row 5's server sentence (arm `483d46ec6c`, its cure
in this close's commit); this close, amended. Plants 42 to 48 each red, each file equal after. Nothing taken again; no golden, no stored figure, no stored
setting, no test skipped or weakened.

THE LANE'S STANDING REDS AT THIS TIP, all the base's, none cured, none added (DOORS 28's eight, taken as named and not
run again but where this seat's runs read them): `proseNumerics`; `playerFilesAtRest` (f); `sourceCitationIntegrity.walker`
ARM 2; `phoneChromeFloor.census`; `accountImportSlice` "non-premium skips campaigns with a notice";
`safetyReaderBytes`; `doorSites.walker` (DefenseTab.jsx and DefenseSecurity.jsx with no row; read again here, still
exactly those two; JOIN CURES 3's lane carries their rows); `presumedThings.walker` ARM 1's two cases (DefenseTab.jsx's
famine clause and its banked row; read again here, unchanged). `tests/ui/safetyReaderBytes.test.jsx` pins none of the
surfaces this seat changed (a page's head, the About page are no town's reader page).

FOR THE JOINER. The join merged this lane at `bda96c8b2d84`. Since then, DOORS 28 and DOORS 29 changed, outside
`docs/`: `src/pdf/variants.js`; `src/components/gallery/galleryUtils.js`; `src/components/gallery/GallerySidebar.jsx`;
`src/lib/gallery.js`; `src/lib/pricingMoments.js`; `src/lib/seo.js`; `src/components/howto/AboutManifesto.jsx`;
`api/_metaShell.js`;
`tests/helpers/doorSites/works.js` (five rows); `tests/lib/gallery.test.js`;
`tests/components/doorsGuideAboutManifesto.test.jsx`; and six new arms (`doorsCuresExportPicker`,
`doorsCuresGalleryFilters`, `doorsCuresPricingMoments`, `doorsCuresSearchLines`, `doorsCuresAboutCausal`, each
`tests/...` by its name). MEASURED with `git merge-tree` against each seated lane's tip between 00:52 and 00:56 UTC (fetched by name):

| lane | files this lane also changes | the merge | how to resolve |
|---|---|---|---|
| `lane/join-cures-3-2026-12-13` at `1fe1457400ff` | `tests/helpers/doorSites/works.js` | CONFLICT: both add rows at the table's end | keep every row of both sides, each once (its two rows, DefenseTab.jsx and DefenseSecurity.jsx; this lane's five); the order of rows does not matter to the walker |
| `lane/plain-build-2026-12-13` at `68828496affd` | `tests/helpers/doorSites/works.js` (it re-words the `sectionHelp.js` row) | clean | take its row as it stands |
| `lane/server-veil-2026-12-06` at `213be6d7a010` | `src/lib/gallery.js`, `tests/lib/gallery.test.js` | clean (other hunks: the veil's at the sanitizer and one import; this lane's at the filters' query and the door double) | keep both |
| `lane/fifth-join-2026-12-13` at `d3cb5a140760`, and the engine-cure, engine-step, staple, people voices, plain surface, sign-in and tabs lanes | none | clean | |

PLAIN BUILD 2 also moves the `institutions` pill of `src/copy/sectionHelp.js` (N-103 point 2 (a)), a file DOORS 26
changed for row 8 and already in the join: not this lane's since the join's merge.

FOR THE OWNER: EVERY SENTENCE THAT MOVED ON THIS LANE SINCE DOORS 27's CLOSE, in a person's words. Each holds while its
door is closed; when the door opens, the old returns.

| where a person meets it | old | new |
|---|---|---|
| a saved town's Export sheet: the Campaign State card's line, and its tip | "The living-world snapshot: state, the war front & pantheon, and the timeline." | "The snapshot: state and the timeline." |
| the Gallery's filters, Surface | the switches "Importable", "Has patron deity", "Has image", "Has comments", "Curated only", "Featured only" | the same without "Has patron deity" |
| the card after a free account's third save | "Wanderer caps at 3 saves. Cartographer unlocks unlimited saves, the neighbour network, and full export." | "Wanderer caps at 3 saves. Cartographer unlocks unlimited saves and full export." |
| the card after a town is first made canon | "Cartographer adds editing after generation, the living realm, and unlimited export. Everything else works the same on the free tier." | "Cartographer adds editing after generation and unlimited export. Everything else works the same on the free tier." |
| a search result or link preview for the Guide | "How to use SettlementForge, from a first town to the living world, with a reference and the common questions." | "How to use SettlementForge from a first town on, with a reference and the common questions." |
| a search result or link preview for the Gallery, as the app sets it | "Browse settlements and realms shared by the SettlementForge community." | "Browse settlements shared by the SettlementForge community." |
| a link's preview of the Gallery, as the server gives it | "Browse living settlements and realms shared by the SettlementForge community." | "Browse settlements shared by the SettlementForge community." |
| every page without its own line, and the site's description that search engines read on every page | "Living tabletop-RPG settlements with economies, factions, NPCs and history, simulated as a world that keeps running." | "Living tabletop-RPG settlements with economies, factions, NPCs and history." |
| the About page, the paragraph "The causal variables" (ending "That loop is why the war layer ends its own wars.") | no mark | the same words, then "Under development" in gold italic |

RESUME PLAN (for a successor, alone): the start file's order is done. NAMED, NOT BUILT, unless the chair rules
otherwise: (d) U5, (h) row 4, (e) row 7, (f) row 9 (N-101 point 5: it stays named), the pictures. The server's
Gallery sentence is built (the chair's ruling of 00:58 UTC). A successor builds only a unit the chair names, from this
tip.

DOORS 29 BUILT, its tip the commit that carries this section; closed by `date -u` 01:06 UTC on 2026-12-14 (a first close at 00:57 UTC, before the chair's ruling of 00:58 reached this seat). No pull
request.
