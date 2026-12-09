# PLAYER VIEW 1: state (lane/player-view-measure-2026-12-09, from 5d7fe53dc2a7b90e80e409801cf50d436ded85e1)

HEAD taken: `git rev-parse HEAD` = 5d7fe53dc2a7b90e80e409801cf50d436ded85e1 (the served-veil lane's tip, as expected).
Seat: a measure-and-proposal seat of the seventeenth chair. No product file is changed on this branch. Every probe ran in a
scratch worktree outside the checkout and is not pushed. Particulars (records, names, windows) went to the chair by message
only (rule 13). This file says what is guaranteed and where today's page differs, by class and by count.

Labels: CONFIRMED means run here and the run is named; READ means found by reading the code, not run.

## UNIT 1: THE MEASURE (written 2026-12-09 03:47 UTC)

### (i) Who is ever shown the dossier's player view (READ, every mount listed)
The dossier (`src/components/OutputContainer.jsx`) is mounted by exactly three components on this tip:
`GenerateWizard.jsx` (no player view), `settlementDetail/SettlementDossierHero.jsx` (the maker's saved page: `readOnly`,
`saveId`, no player view) and `PublicDossierView.jsx` (`playerView={!shareDm}`, `readOnly`, never a `saveId`).
`OutputContainer` sets `publicDossier = readOnly && !saveId`, so EVERY product mount with the player view on also has
the public-dossier flag on, and it renders the record the share SERVED (the gallery detail, the party link, the campaign
world). Those are visitors' pages; what a visitor is served is another seat's question.
- FINDING: on this tip the product has NO road to the maker's own player view (player view on, public-dossier flag off,
  the maker's own record). That combination is mounted only by tests and by the figures harness. No toggle, label, route
  or URL parameter for it was found.
- In the player view the narrative (AI copy) road is closed by construction: `aiSettlement = playerView ? null : ...`
  (`OutputContainer.jsx:296`), so the tabs never read the narrated copy there. READ.
- The search bar and results, and the table view, take the same `activeSettlement` the tabs take (`OutputContainer.jsx:364`).

### (ii) The product's other "player" surfaces, and what they print (CONFIRMED where a run is named)
- THE DM SCREEN (`/screen`, `components/screen/DmScreen.jsx`) has a toggle the product labels "Player view". It is meant
  to be shown to another person ("Show it to your table"). Its face prints the town's name, size, population and two
  counts (institutions, named folk) from `playersRecordAtRest` (the share's projection under the resting veil).
  Probe `zz_dmscreen` (48 records: 6 sizes x {no stress, insurgency} x {as born, renamed, power hidden, both}): the face
  equals the share at rest on 48 of 48. A card hidden by curation moves no printed count (0 of 48). The institution
  case did not run (the probe found no institution id to address): unmeasured. NOT A STOP: it prints nothing the share at rest withholds. Its letter panel (campaign level) was not measured.
- THE PLAYER BOOK (the campaign folder's export, "safe to hand across the table"): a file for players, cut from the same
  resting record by its header's rule. Not measured here.

### (iii) The product's own words (quoted whole, with their files)
- `src/components/screen/DmScreen.jsx`: the toggle "DM view" / "Player view"; the card's kicker "What the table sees";
  its badge "Player-safe"; its line "Secrets, DM notes, and covert marks are hidden on this face. Show it to your table.";
  the page's subtitle "Your letter, your dossier, and the two faces of the table."
- `src/components/HowToUse.jsx` (the Guide), its DM Screen entry: "At-the-table view of whatever you have open: the
  Chronicler's Letter, the dossier at a glance, the session ledger, and the auspice, with a player-safe face you can turn
  around."
- `src/components/settlements/CampaignFolder.jsx`: the export "Player Book", described "safe to hand across the table".
- `src/components/PartyLinkView.jsx`: "Shared with the players." (the party link's own line).
- The dossier's own player view has no label, help line or Guide entry of its own on this tip (none found).

### (iv) THE TABLE: the harness road (player view on, public-dossier flag off), each record beside itself as the share veils it
Probe `zz_pvprobe` (scratch, tip 5d7fe53dc): 60 records = 6 sizes x {no stress, insurgency} x 5 variants (as born; every
non-ruling power renamed with a power added, as the store renames; every non-ruling power hidden; both; as born with
game-master notes on the town and on a card). Each surface renders the record (role titles followed, as the page does)
beside `publicVeiledRecordOf` of the same record, both fresh copies, every fold opened, the voices' audience 'reader'.
Run time 304 s; the veiled record costs 15.6 ms on average to make. CONFIRMED.

| surface | records that print differently (of 60) | where |
|---|---|---|
| Power | 52 | every variant, the as-born included |
| People | 44 | every variant, the as-born included |
| Relationships | 29 | every variant, the as-born included |
| Institutions | 21 | hidden and both; 3 as-born-class (one insurgency city) |
| Substrate | 20 | hidden and both |
| Overview | 19 | hidden and both; 3 as-born-class |
| Services | 18 | hidden and both |
| Daily life | 18 | hidden and both |
| Magic | 16 | hidden and both |
| Faith | 16 | hidden and both |
| Plot hooks | 14 | hidden and both |
| Table view (behind its flag; the sheet's lines) | 14 | hidden and both |
| Economics | 5 | hidden only |
| Defense | 4 | hidden and both |
| History | 4 | hidden and both |
| Resources, Viability, Traditions, Rumors, War | 0 | |
| Search results (300 queries) | 22 records (of 60) | hidden and both |
| Search bar (its Enter target, 348 queries) | 0 | |
| A search for the game-master note's word (48) | 0 | |

"as-born-class" counts the as-born, renamed and notes variants of one record, which share its as-born difference.
The notes variant differs exactly where its as-born twin does: game-master notes print on neither side.

THE CLASSES, in a person's words (each seen as a first difference; examples went by message):
1. A hidden power named: a house "backed by" it, an export "via" it, a line of the table view's sheet naming it, a
   membership in it. (Every tab marked "hidden and both", the search and the table view.)
2. A count that includes hidden powers: the roster's count of powers, and the ruler's share of power, which the share
   prints as the share among the powers it shows.
3. A word computed over hidden or criminal powers: the ruler's strength word (strong beside dominant), even on a town as
   born under an insurgency; the substrate's ruling-authority word.
4. A membership the share withholds: a person shown as a member of a power, and grouped under it, where the share shows
   them in no power; a power's grouping on the People tab that the share does not print.
5. A veiled face's title, and a tie the share drops: a person's title in a house where the share prints the face's own;
   a "notable connection" and a relationship line the share does not print. (As-born records, insurgency.)
6. A status word the share ADDS: the share's page prints a power's "Suppressed" status where the player view prints none
   (renamed, an added power). This is the one class where the share prints more.

The reader seat's measure (by message, its tip 73287b047d on the figures lane) agrees in class and in order: Power, People,
Services, Institutions, Substrate, Relationships highest; Resources, Viability, Traditions, Rumors and War at 0.

### (v) A gap in the comparator itself (CONFIRMED, probe `zz_dmscreen`)
`publicVeiledRecordOf` is the record after the root pass (hidden powers, capture state, veiled faces, memberships). It is
not the page the share serves: on 20 of 48 records it still holds an institution the served page drops (the count of
institutions is one higher). And a share's own curation (a card or a field hidden) is a column of the share, not of the
record, so `publicVeiledRecordOf` cannot carry it. A cure that hands the player view `publicVeiledRecordOf` would make the
player view print what the veiled record prints. That is not exactly what the share prints.

## UNIT 2: NOT STARTED (the seat's context will not carry it; the prompt's rule)
What the successor measures, in a scratch tree, never pushed:
- CANDIDATE A, as the prompt names it: at `OutputContainer.jsx:364`, `playerView ? publicVeiledRecordOf(shown) : shown`.
  THE CRUX: the only product mounts with the player view on are the visitors' pages (i). Ungated, A also changes the record
  every visitor's page renders from, which is not this seat's to touch. Gated on `!publicDossier`, A changes no page the
  product mounts today. Measure first: on the served record S of every corpus record, do the 19 tabs, the search and the
  table view print `S` and `publicVeiledRecordOf(S)` identically (public-dossier flag on)? If 0 differ, ungated A is inert
  on visitors' pages; if any differ, A must be gated and its reach is the harness road alone.
- Then the prompt's four checks: unit 1's surfaces at 0 differences (the full dossier rendered, not tab by tab); no tab
  fails to render and no control is lost (the player view has no authoring controls by its flags); the maker's own view
  equal to the character (the flag off, the record itself, by construction; render to confirm); the cost (the veiled
  record measured here at 15.6 ms a record, made once per record change under a memo, not per render).
- FIGURES 12's Power-tab cure (`faceRecord`) is not on this tip; A would make it unnecessary on the harness road.
- (v) above bears on the guarantee: if the owner wants "exactly what the share shows", the comparator is the served
  projection, not `publicVeiledRecordOf`.

## UNIT 3: NOT STARTED. THE OWNER'S TABLE, as far as unit 1 reaches (no file path in it)
- What the owner can open today: a town's own page has no "as players see it" view. The pages that show the dossier to
  players are the shared pages, which are built from what the share serves. The DM Screen's "Player view" shows the
  name, size, population and two counts, and on every town measured these equal what the share shows.
- What a "player view" of the owner's own page would show if it were mounted as the code already allows: hidden powers
  named, counts and strength words that count them, memberships and titles the share withholds, on 14 of 19 tabs, the
  search and the table view. Game-master notes never.
- What the owner would lose under a cure: nothing measured yet (unit 2).

## PLAYER VIEW 1 STOP 2 (closed 2026-12-09 03:50 UTC)
Unit 1 is measured and pushed. Units 2 and 3 are not started. Left open, by name: candidate A's reach on the visitors'
pages (the crux above); the full-dossier render under A; the maker's own view under A; the letter panel of the DM Screen
and the Player Book; the comparator question (v). Scratch worktrees are removed at the close.
