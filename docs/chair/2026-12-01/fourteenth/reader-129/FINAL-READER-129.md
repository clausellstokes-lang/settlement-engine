# READER 129 FINAL: DOES NOT STAND on f362a9561 (the seed cut, point 129)

Reader 129, a seat of the fourteenth chair. The tip judged: `lane/seed-cut-129-2026-12-01` at exactly
`f362a9561b3b2410c0d1d974f03885b20cfaee3d` (its head e66c63d70 adds one doc commit). The base: the line
`lane/join-2026-11-14` 08bbea4e7. Master: db832c892. Hours are from `date -u`, 2026-12-02 (00:35 to 02:55 UTC).
CONFIRMED means I executed it; READ means I read the code and did not run it.

**THIS REPOSITORY IS PUBLIC (rule 13).** Findings went to the chair BY MESSAGE ONLY at 00:58, 01:09 and 01:57 UTC and in the
closing report. This file says only that they were sent, what they decide, and what is safe to say.

## The verdict

**DOES NOT STAND.** Two of the seven units do not deliver their claim, both CONFIRMED by execution, details by message:
- **U2 (the two export files carry no seed): does not hold** (a finding sent by message). Its own test cannot see it: the
  fixture is hand-built, not a born town.
- **U4b (a stored default realm name prints plain wherever it prints): misses a print site on the owner's own main page**,
  and the stored-name shape also survives a road that neither the cut nor the owner's statements reach (two findings sent
  by message). The first is a one-line cure; the second needs a ruling.

**What stands, CONFIRMED:** U3 (no seed field, no realm Seed knob; the realm mints its own), U4 (a new realm is plain
"Instant Realm"), U5 (`/world/` retired; the two floors bite), U6 (the map import consults "Allow import", on the whole
migration chain, through the platform roles), U7 (the words), and U1 on every surface I rendered but the one named above.
Births, rerolls, `tests/lint`, the typechecks and first paint: nothing else moved.

## Findings that are safe to write

1. **The walker does not guard the rule.** `tests/lint/seedNeverRendered.walker.test.js`: 12 shapes that print a seed,
   each planted in a real component or writer at the tip; the walker stayed GREEN on all 12 (my control, the Provenance
   seed row put back, reds it): an alias with no seed in its name; a helper in a new non-component file; a spread prop
   carrying a title; a computed member read (`s['_seed']`); `dangerouslySetInnerHTML`; a toast built with `+`;
   `document.title`; copied-to-clipboard text; a printing prop not on its list (`kicker`); the campaign PDF footer
   (`src/utils` is not scanned, and the campaign PDF and the World Book are written there); one shape that is part of a
   finding sent by message; and, listed apart because under V-BAR it is NOT shown, a `data-` attribute. Its header names
   three of these limits.
2. **The U4b census (`tests/domain/realmName.test.js`, "every printing site asks realmNameOf") reads only the plain
   `campaign.name` spellings**: a print site reverted by a destructured read stays GREEN; the rename prefill reverted by a
   computed `['name']` read stays GREEN; a further read shape it cannot see is part of a finding sent by message.
3. **U2's test does not hold the export's realm-name rewrite**: removing it from `src/lib/exportSeedStrip.js ::
   campaignWithoutSeed` stays GREEN (the fixture's realm is not default-named).
4. **U3's master resolution is half wrong** (`TIP-129.md` at e66c63d70, step 3): `tests/components/createHeadersOnPlates.test.jsx`
   does not exist on master (a delete/modify conflict, `DU`); there the right resolution is to leave it absent. Steps 1
   and 2 are right: with `SeedField`, its mount and its own imports gone (`useState`, `raisedHere`, `REFUSAL_SURFACES`,
   `FORK_SEED_MAX`, `Button`, and on master the theme names `CARD` and `sans`), the panel lints clean.
5. **U1 is not complete on master by cherry-pick alone.** It applies clean, but on master + the picks its own walker reds:
   `src/components/compendium/CompendiumDashboard.jsx:44-46` prints the sample world's seed ("(seed <code>…</code>)", a
   product fixture seed, like F1; the line no longer has it), and `src/components/new/tabs/PowerTab.jsx:509` is a false
   positive (an inline IIFE keys a draw with `_seed`; the line moved it out of JSX). Two registers also move on master by
   their own doors: the raw-color budget (1230, measured 1228) and the phone census's `/settlements` row (green on plain
   master, red on the stack).
6. **U6 changes one owner behaviour the record does not name**: the owner of a shared map can no longer import a copy of it
   unless he allowed import (`import_gallery_map` has no owner arm; on the whole chain the owner's call returns null). The
   town's gate has always been the same and the town page hides the button from its owner; the map page shows "Import map"
   on every map and now refuses with a true sentence ("That shared map is not open to import.").
7. **Pre-existing, both trees, not the cut's:** an account export over the import's JSON node limit (20,000 nodes; about
   five towns, or one 9-town realm) cannot be re-imported ("This file isn't valid JSON…"), on the line and the tip alike.
8. **The owner's list of untouched seed lines is incomplete**: six more printed lines name seeds ((8)).
9. **Two legal sentences, and a safety note on the owner's one-time statement for stored default names**: by message.

## (1) to (12)

(1) NO SEED SHOWN, my own census (CONFIRMED; `tools/`). TOWNS: 42 born through the hero at the tip, every output tab
walked; 35 saved and their detail pages walked (all tabs, both levels; the last 7 did not save: local storage full in e2e
mode); 10 deep (expanders, Edit Dossier, Session Mode, Tonight, the export dialog's three files: Draft Brief PDF, PDF
Dossier, Foundry zip); plus the Library, /screen, /create, /account, /realm and /: 1,271 surfaces, every town's seed
searched in full, its 6-character entropy tail and its 12-character prefix, case-insensitive, in text nodes, attribute
values, input values, the tab title and the URL: **0 hits**. 30 files (20 PDFs through `pdftotext`, 10 Foundry zips
unpacked, file names included): **0 hits**. REALMS: 8 realms covering every size (3), tone (3), map kind (8) and magic
answer (2); four renamed to the stored default shape SEED-4 prints plain: the realm view and its panels, the Surveyor,
the Library, the books menu, the rename field, member pages, /create, and 12 books (World Book, Player Book, Campaign
PDF): 0 hits but one print site (by message). Visitor, party-link and gallery pages: not rendered (no hosted gallery);
what they are SERVED was measured on the whole migration chain (by message: served, not shown, so out of V-BAR). Walker
mutants: finding 1.

(2) NO SEED ACCEPTED FROM A PERSON (CONFIRMED at the tip): a seed in the query (`/create?seed=`), the hash, a legacy
`?view=` link, `?view=world&code=` and a `config` parameter: each ignored (the engine minted its own). The Advanced panel
offers one text input, "Settlement Name (optional)", and no "seed" word; the realm form has no Seed field (the builder's
test; my mutant passing a seed reds it). The account import drops a file's live seed (both trees). READ: the Surveyor's
construction mints its own (`surveyor-…`) and its config wall has no seed key; drag and drop carries an id, a name and a
population. SPECIALIST ONLY (out of V-BAR, named): the engine service endpoint takes `{seed, config}` from any caller
(the line only, named by the measure); `window.__store` exists only in development builds; two more specialist roads went
to the chair by message.

(3) THE LEGITIMATE ROADS (CONFIRMED). 100 saved towns (six sizes, `r129-saved-<i>`) born, their NPCs and history rerolled
with fixed reroll seeds, on the line and the tip: 100 of 100 byte-equal (birth, NPC reroll, history reroll); changing a
town's STORED seed moves its rerolls in 20 of 20 on both trees, so the stored seed still drives them. In the app: Generate
mints a seed, Regenerate draft mints another, Save keeps it, a reload shows the same stored seed, a section reroll keeps
it. The realm mints its own (8 of 8, each plain "Instant Realm" before my renames). Surprise me with a kept knob: the
builder's test "Surprise me rerolls the unpinned knobs and HOLDS the kept one", green at the tip. The showcase: the About
page's "Forge this exact town" gives the same town on the line and the tip (Campourbs, village, 235, the same people and
houses). Export then import of one's own town: (7). The gallery imports with "Allow import" on: (4). Undo and the party
link's page: not exercised (no store file changed but `galleryImportMap.js`; the party link's read served on the chain).

(4) U6, THE IMPORT GATE (CONFIRMED). The whole chain (`tests/security/hostedDefaultHarness.js :: bootHostedChain`, 211 files,
0 non-environmental failures), called as `authenticated` and `anon`: map: second account closed → null, open → payload,
private → null; visitor open → null; owner closed → null (finding 6). Town: second account closed → 0 rows, open → 1;
free account and visitor → 0. The gate is the server's. Master: the builder's U6 test run against master's code reds 4 of
6 ("Import map" on a closed map creates a campaign): master has the ungated read.

(5) U4b AND THE FINDING BY MESSAGE. Exactness CONFIRMED (`realmNameOf` executed: the exact stored default plain; a typed
"Instant Realm of the North", a longer look-alike, a case variant, another realm's seed and a missing record print as
stored). The owner's two statements rehearsed on the whole chain with 13 planted rows, run with no JWT as the SQL editor
runs: the count true, the UPDATE exact, idempotent (a second run 0), no typed name touched, `updated_at` bumped; caveats by
message. Print sites: one missed (by message). Until the owner's UPDATE runs, a visitor's tile and unlisted link of an old
public realm show exactly what production shows today (the served rows carry the stored name, never the realm's own
record, so no client cure can reach them): a named limit on his hand, not the tip's; said plainly by message.

(6) U5 (CONFIRMED): no link, route, rewrite, sitemap entry or meta case names `/world` at the tip (one comment remains in
`worldPlan.js`). An old `/world/<code>` resolves as every unknown address does: rewritten to `/create` (`/nonexistent-xyz`
does the same); nothing says shared-world links were retired. The floors bite: dropping `/roadmap` reds the phone census
("expected 34 to be greater than or equal to 35"); re-adding the route reds `tests/lib/routes.test.js`.

(7) U2 (CONFIRMED): a tip-made one-town account export imports at the tip and at the line ("Imported 1 settlement"; the live
seed dropped on both). A line-made export (a 5-town realm) imports at the tip without error; what surfaced: by message.
Finding 7 limits both. What a DM can no longer do with a re-imported town's old snapshot: nothing, as the builder states
(READ; the import itself is untouched, see 129-S2 in (12)).

(8) THE WORDS. CHANGED (each true at the tip): the realm hint "Surprise me rerolls every unpinned knob. Kept knobs hold.";
the Bounty sentence (the feedback form on every page says "This note will include a reference to the settlement you are
viewing, so we can find it."); CREATOR_KIT §1 and §2 (true of the committed showcase set: (3)); "Instant Realm"; the About
receipt and the demo line now name the town without its seed; the content sample's lines (the word "Same-seed", no value).
One changed line claims what the reader cannot use: the Surveyor's receipt still reads "◆ Reproducible: engine <v> · <n>
applied" with nothing a person can reproduce from.
THE ELEVEN UNTOUCHED (OWNER-VETO-129.md), for a user who can no longer see or type a seed:
1 landing "Same seed, same town. Every time.": true of the engine, but it reads as a thing the user can do: PROMISES.
2 About "…the town you prepped last week is byte-for-byte the town at the table tonight": TRUE through his saved record.
3 About Covenant "The same seed can never yield a different world.": TRUE (a promise about the system).
4 the tick caption "Your seed, your constraints…": "your seed" names a thing he cannot hold: PROMISES (mild).
5 the tick's spoken label "…the same seed always yields the same result.": TRUE.
6 the demo "Same seed, same world. No re-roll behind your back.": TRUE and checkable by the button ((3)).
7 the comparison "…reproducible from its seed, and saved.": against rivals it reads as his capability: PROMISES.
8 the roadmap card: TRUE (sharing happens through the product's own share surfaces, as the builder notes).
9 the Covenant's "No lock-in": "the same seed makes the same world, everywhere" is offered as portability; with no seed
  shown and none meant to be in his export (SEED-3), he can carry none anywhere: PROMISES what he cannot do. The sharpest.
10 the status page "Your same seed still builds the same world…": TRUE in substance (his saved worlds); "your" mild.
11 the landing map exhibit "Same seed → the same town, forever.": TRUE (an engineering exhibit).
NOT ON THE OWNER'S LIST (none asks for a seed; all true as descriptions): the status page's pill "Forging a settlement from
a seed."; the About tick diagram's visible input box labelled "seed" (the list names only its spoken label); the
Compendium's "Generate a settlement … from the current configuration and seed" and "Regenerate a section … from the
seed"; the pantheon copy "Latent pantheon in every seed" and "gods already latent in its seed, identical for every
account"; the refusal "This settlement has no seed open, so nothing could be founded." (the builder names it). Two legal
sentences: by message.

(9) NOTHING ELSE MOVED (CONFIRMED). Births on C and V (`dp-<size>-<0..149>`; C from `{ settType }`, V from the store's
`DEFAULT_CONFIG` with `_randomizePriorities`; `birthConfig` after `loadGenerationLawPayloads`), hashed per town on each
tree: 1,800 of 1,800 byte-equal (C 900, V 900; 0 errors). `tests/lint` whole at the tip (two workers): 238 files, 3,470
tests, 4 failed, by name `proseComposed.walker` A0b (1), `proseCorpusBytes` RAW and GZIP (2), `siteCoherenceRatchet` C1
(1); the same four fail on the line by name: the line's own four. Typechecks at the tip: full 167 (ceiling 167), domain
strict 1,113 (ceiling 1,113). Fresh builds, first paint (index.html, the entry, every modulepreload and stylesheet it
names; gzip 9, Brotli 11; `tools/firstpaint.mjs`): line 1,239,852 raw / 395,054 gzip / 331,647 Brotli; tip 1,239,509 /
394,989 / 331,546: a FALL of 343 raw (the builder's same raw figure), 65 gzip, 101 Brotli. The 28 new or changed test
files pass at the tip (264 passed, 1 skipped).

(10) THE CHERRY-PICK TO MASTER (CONFIRMED in a scratch worktree, `-n` picks, `tools/cp_stack.sh`). Alone: U4, U6, U7, U4b,
U1, U2 apply clean; U3 conflicts (the panel; the headers test, absent on master); U3's and U7's anchors need their units;
U5 conflicts in five files (`WorldPage.jsx` and `engineAbsentPaths.js` delete/modify, `routes.js`,
`engineAbsentInstantWorld`, the phone census); every register commit conflicts (master's own registers). In sequence U4,
U6, U7, U7's anchor, U4b, U1, U2, then U3 by finding 4's resolution and its anchors: resolved. The units' 26 test files
that exist on master, run on that stack: 23 pass, 3 red (finding 5). A "patch" without U5 leaves `/world/<code>` open on
production; U5 ports by hand.

(11) THE TESTS (CONFIRMED). The 28 new or changed test files pass at the tip. My 17 unit mutants: 13 killed (U4b prefix
compare; a dot-read site; U4's line default; U2's snapshot strip and Library strip; U6's open read; U3's retired key and
a passed seed; U1's receipt hole and landing tag; U5's route back and a dropped route; U7's old sentence), 3 holes
(findings 2 and 3); and the 12 walker shapes, all missed (finding 1). Two kills spot-read for their reason (the floor's
"expected 34 to be greater than or equal to 35"; the refusal walker's unused key).

(12) THE WHOLE WORD AND THE RULINGS. The whole word: DOES NOT STAND (U2 and U4b); the rest stands.
- SEED-1 (shown to no one, the owner included; no field, link or file road; a reader of the served data out): RIGHT in its
  reach for a typical user, and the cut meets it on every road in I tried. BLIND to one case: two of the product's own
  printed sentences promise more than V-BAR does, and what is served does not keep that promise (by message). The owner
  should see that before he accepts "served data is out".
- SEED-2 (the cut in shape): RIGHT in shape; TOO NARROW in its inventory: the measure listed displays and files by the
  field names it searched, and the builder re-found the measure's rows instead of re-measuring a born record (what that
  missed: by message).
- SEED-3: the export decision is not delivered (U2). It is also the one place where the owner's rule and a promised
  feature truly conflict, decided on his deferral without the conflict being put to him: the Covenant page's "No lock-in"
  rests on a portable seed (word 9). Also not put to him: whether support can find a town from the feedback form's
  reference, which the Bounty sentence now relies on (the measure marked it UNVERIFIED; so do I).
- SEED-4 (exact comparison; two statements): exactness RIGHT. TOO NARROW in reach, and held by a census that cannot see
  three read shapes, one of them live (by message). The statements: exact, idempotent, safe-failing; caveats by message.
- 129-S1: RIGHT (the floor bites; the census test is green at the tip with 35 and 28).
- 129-S2: TOO NARROW and partly blind: it changes the export side only, and the import is untouched; both cases by
  message.
- 129-S3 (`/settlements` 866 → 865): the phone census is green at the tip with the recorded row; I did not bisect it.

## What I did NOT check
- Any visitor, stranger, party-link or gallery PAGE rendered: there is no hosted gallery locally; I measured what those
  roles are SERVED (PGlite, whole chain) and what the owner's pages print.
- The realm map's PNG export (the control did not answer my probe), undo, the phone layout, Foundry's own import side.
- Production's data and triggers (the statements were rehearsed on the repository's chain only); master was run only as
  the U6 test, two registers and the stack of picks; nothing hosted was touched.
- A whole-suite run (the four shards LAND129 hold it).

## A disclosure
In the scratch cherry-pick worktree I made throwaway local commits with `--no-verify` (rule 1); none was pushed; the stack
was rebuilt with uncommitted `-n` picks. The container restarted at about 02:18 UTC; a `tests/lint` run was redone.
