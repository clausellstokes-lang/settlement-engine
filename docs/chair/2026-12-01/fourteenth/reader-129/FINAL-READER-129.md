> **DRAFT, in progress (02:21 UTC): the sections marked [TO FILL] are still running. The report to the chair comes by message.**

# READER 129 FINAL: DOES NOT STAND on f362a9561 (the seed cut, point 129)

Reader 129, the fourteenth chair's seat. The tip judged: `lane/seed-cut-129-2026-12-01` at exactly
`f362a9561b3b2410c0d1d974f03885b20cfaee3d` (its head e66c63d70 adds one doc commit). The base: the line
`lane/join-2026-11-14` 08bbea4e7. Master: db832c892. Hours are from `date -u`, 2026-12-02.
CONFIRMED means I executed it; READ means I read the code and did not run it.

**THIS REPOSITORY IS PUBLIC (rule 13).** Five findings went to the chair BY MESSAGE ONLY (00:58, 01:09, 01:57 UTC
and in the closing report). This file says only that they were sent, what they decide, and what is safe to say.

## The verdict

**DOES NOT STAND.** Two of the seven units do not deliver their claim, both CONFIRMED by execution, details by message:
- **U2 (the two export files carry no seed): does not hold.** A finding sent by message. Its own test cannot see it
  (the fixture is hand-built, not a born town).
- **U4b (a stored default realm name prints plain wherever it prints): misses a print site on the owner's own main page**,
  and the stored-name shape also survives another road the cut and the owner's statements do not reach. Two findings sent
  by message. One is a one-line cure; the other needs a ruling.

**What stands, CONFIRMED:** U3 (no seed field, no realm Seed knob; the realm mints its own), U4 (a new realm is plain
"Instant Realm"), U5 (`/world/` retired; the two floors bite), U6 (the map import consults "Allow import", on the whole
migration chain, through the platform roles), U7 (the words), and U1 on every surface I rendered except the one named above.

## Findings that are safe to write

1. **The walker does not guard the rule.** `tests/lint/seedNeverRendered.walker.test.js`: 12 shapes that print a seed,
   each planted in a real component or writer at the tip, and the walker stayed GREEN on all 12 (my control, the
   Provenance seed row put back, reds it): an alias with no seed in its name; a helper in a new non-component file; a
   spread prop carrying a title; a computed member read (`s['_seed']`); `dangerouslySetInnerHTML`; a toast built with `+`;
   `document.title`; copied-to-clipboard text; a printing prop not on its list (`kicker`); the campaign PDF footer
   (`src/utils` is not scanned, and the campaign PDF and the World Book are written there); one more shape that is part
   of a finding sent by message; and, listed apart because under V-BAR it is NOT shown, a `data-` attribute.
   Its header names three of these limits; the other nine are not named.
2. **The U4b census (`tests/domain/realmName.test.js`, "every printing site asks realmNameOf") cannot see three read
   shapes**: a destructured name, a computed `['name']`, and a found campaign's `.name`. Mutants: a print site reverted by
   destructure stays GREEN; the rename prefill reverted by a computed read stays GREEN. The third shape is live at the tip
   (a finding sent by message).
3. **U2's test does not hold the export's realm-name rewrite**: removing `campaignWithoutSeed`'s name rewrite
   (`src/lib/exportSeedStrip.js`) stays GREEN (the fixture's realm is not default-named).
4. **U3's master resolution is half wrong** (`TIP-129.md` at e66c63d70, step 3): `tests/components/createHeadersOnPlates.test.jsx`
   does not exist on master (the pick is a delete/modify conflict, `DU`); the right resolution there is to leave it absent.
   Steps 1 and 2 are right: with `SeedField`, its mount and its own imports removed (`useState`, `raisedHere`,
   `REFUSAL_SURFACES`, `FORK_SEED_MAX`, `Button`, and on master the theme names `CARD` and `sans`), the panel lints clean.
5. **U6 changes one owner behaviour the record does not name**: the owner of a shared map can no longer import a copy of it
   unless he allowed import (`import_gallery_map` has no owner arm; on the whole chain the owner's call returns null). The
   town's gate has always been the same, and the town page hides the button from its owner; the map page shows "Import map"
   on every map and now refuses with a true sentence ("That shared map is not open to import.").
6. **Pre-existing, both trees, not the cut's:** an account export over the import's JSON node limit (20,000 nodes; about
   five towns, or one 9-town realm) cannot be re-imported ("This file isn't valid JSON…"): on the line and the tip alike.
7. **The owner's list of untouched seed lines is incomplete** (see (8)): six more printed lines name seeds.
8. **A safety note on the owner's one-time statement for stored default names** and two printed legal sentences: sent by
   message.

## (1) to (12)

(1) NO SEED SHOWN, my own census (CONFIRMED, tools in `tools/`). TOWNS: 42 born through the hero at the tip, every
output tab walked; 35 saved and their detail pages walked (all tabs, both levels); 10 deep (expanders, Edit Dossier,
Session Mode, Tonight, the export dialog's three files: Draft Brief PDF, PDF Dossier, Foundry zip); plus the Library,
/screen, /create, /account, /realm, /: 1,271 surfaces; every town's seed searched in full, its 6-character entropy tail
and its 12-character prefix, case-insensitive, in text nodes, attribute values, input values, the tab title and the URL:
**0 hits**. 30 files (20 PDFs through `pdftotext`, 10 Foundry zips unpacked, file names included): **0 hits**. REALMS:
8 realms covering every size (small, medium, large), tone (3), map kind (8) and magic answer (2); four renamed to the
stored default shape SEED-4 prints plain: the realm view and its panels, the Surveyor, the Library, the books menu, the
rename field, member pages, /create, and 12 books (World Book, Player Book, Campaign PDF): **0 hits but one print site**
(a finding sent by message). Visitor, party-link and gallery surfaces: not rendered (no hosted gallery); what they are
SERVED was measured on the whole migration chain (a finding sent by message; served, not shown: out of V-BAR). Mutants
against the walker: finding 1.

(2) NO SEED ACCEPTED FROM A PERSON (CONFIRMED at the tip): a seed in the query (`/create?seed=`), the hash, a legacy
`?view=` link, `?view=world&code=` and a `config` parameter: each ignored (the engine minted its own). The Advanced panel
offers one text input, "Settlement Name (optional)"; no "seed" word on it; the realm form has no Seed field (the
builder's test, and my mutant passing a seed reds it). Imports: the account import drops a file's live seed (both trees);
the Surveyor's construction mints its own (`surveyor-…`) and its config wall has no seed key (READ). Drag and drop carries
an id, a name and a population (READ). Old `/world/` links: (6). SPECIALIST ONLY (out of V-BAR, named): a hand-edited
import file's version-history snapshot keeps a seed the import does not drop (129-S2 changed the export side only; the
builder's own test shows a line-era snapshot bringing its seed back); the engine service endpoint takes `{seed, config}`
from any caller (the line only, named by the measure); `window.__store` exists only in development builds; the vendored
map editor at its own address has its own map-seed field (it reaches no town or realm).

(3) THE LEGITIMATE ROADS. CONFIRMED: 100 saved towns (six sizes, fixed seeds `r129-saved-<i>`) born, then their NPCs and
history rerolled with fixed reroll seeds, on the line and the tip: 100 of 100 byte-equal (birth, NPC reroll, history
reroll); changing a town's STORED seed moves its rerolls in 20 of 20 on both trees, so the stored seed still drives them
(`tools/r129births.test.js`). Generating a town and a realm: the engine mints the seed (the census's 42 towns; the realm
census's 8 realms, each with a minted record and a plain "Instant Realm" before my renames). Export then import of one's
own town: (7). The gallery import with "Allow import" on, and the town's: (4) on the whole chain. [UI ROADS: TO FILL]

(4) U6, THE IMPORT GATE (CONFIRMED). Whole chain (`tests/security/hostedDefaultHarness.js :: bootHostedChain`, 211 files,
0 non-environmental failures), calls made as `authenticated` and `anon`: map: second account closed → null, open →
payload, private → null; visitor open → null; owner closed → null (finding 5). Town: second account closed → 0 rows,
open → 1; free account and visitor → 0. The gate is the server's: the client cannot widen it. Master: the builder's U6
test run against master's code reds 4 of 6 ("Import map" on a closed map creates a campaign): master has the ungated read.

(5) U4b AND THE FINDING BY MESSAGE: exactness CONFIRMED (`realmNameOf` executed: the exact stored default plain; a typed
"Instant Realm of the North", a longer look-alike, a case variant, another realm's seed and a missing record all print as
stored). The owner's two statements rehearsed on the whole chain with 13 planted rows: the count true, the UPDATE exact,
idempotent, no typed name touched; caveats by message. Print sites: one missed (by message). Until the owner's UPDATE
runs, a visitor sees what production shows today on an old public realm's tile and unlisted link: its stored default
name, as stored (the served rows carry the name, never the realm's own record): a named limit on his hand.

(6) U5 (CONFIRMED): no link, route, rewrite, sitemap or meta case names `/world` at the tip (one comment remains in
`worldPlan.js`). An old `/world/<code>` resolves as every unknown address does: rewritten to `/create`
(`/nonexistent-xyz` does the same); nothing says shared-world links were retired. The floors bite: dropping `/roadmap`
reds the phone census ("expected 34 to be greater than or equal to 35"), 129-S1 holds; re-adding the route reds
`tests/lib/routes.test.js`.

(7) U2: a tip-made one-town account export imports at the tip and at the line ("Imported 1 settlement"; the live seed
dropped on both). A line-made export (a 5-town realm) imports at the tip without error; what surfaced is a finding sent
by message. Finding 6 limits both. What a DM can no longer do with a re-imported town's old snapshot: nothing, as the
builder states (READ; its restore test is the builder's); a line-era file still carries its snapshot seeds in (the
import is untouched).

(8) THE WORDS. CHANGED (each true at the tip, READ and rendered): the realm hint "Surprise me rerolls every unpinned knob.
Kept knobs hold." (true: see (3)); the Bounty sentence (true: the feedback form on every page says "This note will include
a reference to the settlement you are viewing, so we can find it."); CREATOR_KIT §1 and §2 (true of the committed
showcase set: see (3)); "Instant Realm"; the About receipt and the demo line now name the town without its seed; the
content sample's "This preview did not alter…" and "Same-seed unsaved sample: N … before → M after." (the word, no
value: true). One changed line now claims what the reader cannot use: the Surveyor's receipt still reads
"◆ Reproducible: engine <v> · <n> applied" with nothing a person can reproduce from.
THE ELEVEN UNTOUCHED (OWNER-VETO-129.md), for a user who can no longer see or type a seed:
1 landing "Same seed, same town. Every time.": true of the engine, but it reads as a thing the user can do: PROMISES.
2 About "…the town you prepped last week is byte-for-byte the town at the table tonight": TRUE through his saved record.
3 About Covenant "The same seed can never yield a different world.": TRUE (a promise about the system).
4 the tick caption "Your seed, your constraints…": "your seed" names a thing he cannot hold: PROMISES (mild).
5 the tick's spoken label "…the same seed always yields the same result.": TRUE.
6 the demo "Same seed, same world. No re-roll behind your back.": TRUE and checkable by the button (same town each time).
7 the comparison "…reproducible from its seed, and saved.": against rivals it reads as his capability: PROMISES.
8 the roadmap card: TRUE (sharing happens through the product's own share surfaces, as the builder notes).
9 the Covenant's "No lock-in": "the same seed makes the same world, everywhere" is offered as portability; with no seed
  shown and none in his export (SEED-3), he can carry none anywhere: PROMISES what he cannot do. The sharpest of the eleven.
10 the status page "Your same seed still builds the same world…": TRUE in substance (his saved worlds), "your" mild.
11 the landing map exhibit "Same seed → the same town, forever.": TRUE (an engineering exhibit).
NOT ON THE OWNER'S LIST (six more printed lines name seeds, none asks for one, all true as descriptions): the status
page's pill "Forging a settlement from a seed."; the About tick diagram's visible input box labelled "seed" (the list
names only its spoken label); the Compendium's "Generate a settlement … from the current configuration and seed" and
"Regenerate a section … from the seed"; the pantheon copy "Latent pantheon in every seed" and "gods already latent in its
seed, identical for every account"; the refusal "This settlement has no seed open, so nothing could be founded." (the
builder names it). Two legal sentences: by message.

(9) NOTHING ELSE MOVED. Births on C and V (`dp-<size>-<0..149>`, C from `{ settType }`, V from the store's
`DEFAULT_CONFIG` with `_randomizePriorities`, `birthConfig` after `loadGenerationLawPayloads`), hashed per town on each
tree: 1,800 of 1,800 byte-equal (C 900, V 900; 0 errors), CONFIRMED. [LINT, TYPECHECKS, BUILDS: TO FILL]

(10) THE CHERRY-PICK TO MASTER (CONFIRMED in a scratch worktree, `-n` picks): alone: U4, U6, U7, U4b, U1, U2 clean; U3
conflicts (the panel; the headers test, absent on master); U3's anchors and U7's anchor need their units first; U5
conflicts in five files (`WorldPage.jsx` and `engineAbsentPaths.js` delete/modify, `routes.js`, `engineAbsentInstantWorld`,
the phone census); every register commit conflicts (master's own registers: re-measured by their doors there). In
sequence U4, U6, U7, U7a, U4b, U1, U2: clean; then U3 by finding 4's resolution and its anchors: resolved. [TESTS ON THE
STACK: TO FILL]. A "patch" without U5 leaves `/world/<code>` open on production; U5 ports by hand.

(11) THE TESTS: the 28 new or changed test files pass at the tip (264 passed, 1 skipped). My 17 unit mutants: 13 killed
(U4b prefix compare; a dot-read site; U4's line default; U2's snapshot strip and Library strip; U6's open read; U3's
retired key and a passed seed; U1's receipt hole and landing tag; U5's route back and a dropped route; U7's old
sentence), 3 holes (findings 2 and 3), plus the 12 walker shapes (finding 1).

(12) THE WHOLE WORD AND THE RULINGS. The whole word: DOES NOT STAND (U2 and U4b, above); the rest stands.
- SEED-1 (shown to no one, the owner included; no field, link or file road; a reader of the served data out): RIGHT in
  its reach for a typical user, and the cut meets it on every road in I tried. BLIND to one case: two of the product's
  own printed sentences promise more than V-BAR does, and what is served does not keep that promise (by message). The
  owner should see that before he accepts "served data is out".
- SEED-2 (the cut in shape): RIGHT in shape; TOO NARROW in its inventory: the measure listed displays and files by the
  field names it searched; a stored record also carries a seed under other names (by message), and the builder re-found
  the measure's rows instead of re-measuring a born record.
- SEED-3: the export decision is not delivered (U2). And it is the one place where the owner's rule and a promised
  feature truly conflict, decided on his deferral without the conflict being put to him: the Covenant page's
  "No lock-in" rests on a portable seed (word 9). Also not put to him: whether support can find a town from the feedback
  form's reference, which the Bounty sentence now relies on (the measure marked it UNVERIFIED; so do I).
- SEED-4 (exact comparison; two statements): exactness RIGHT, CONFIRMED. TOO NARROW in reach and held by a census that
  cannot see three read shapes, one of them live (by message). The statements: exact, idempotent, safe-failing, with
  caveats by message.
- 129-S1: RIGHT, CONFIRMED (the floor bites; the census test is green at the tip with 35 and 28).
- 129-S2: TOO NARROW and partly blind: it changes the export side only (a line-era or hand-edited file still brings a
  snapshot's seed in), and the re-imported town still carries its seed under another name (by message).
- 129-S3 (`/settlements` 866 → 865): the phone census is green at the tip with the recorded row; I did not bisect it.

## What I did NOT check
[TO FILL]
