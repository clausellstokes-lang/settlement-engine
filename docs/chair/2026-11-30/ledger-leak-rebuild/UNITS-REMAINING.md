# The leak cure: the units still owed after 6h (the thirteenth chair's rulings, 2026-11-30)

Branch `lane/ledger-leak-rebuild-2026-11-30`, clean clone `/home/user/leak2`, tip 86ef32033 (6h). Built and committed
already: 6 (LL-1 to LL-11), 6c, 7a, 6w, 6p, 6d (LL-12 at rest), 6e, 6g (LL-13), 6h (LL-14). The reader's notes and tools:
`git -C /home/user/leak2 fetch origin lane/reader-ledger-leak-2026-11-29`, then `docs/chair/2026-11-30/reader-ledger-leak-2/`
from FETCH_HEAD (its births: index 11+53k, seed `r2-<i>`; its mutants by id; tools `c5`, `c8-income-row-6d.mjs`,
`party-link.test.jsx`). ORDER: 6i, 6m, 6k, 6f, 6s LAST. One commit a unit (6m: two), registers by their own doors after.

## 6i (code, client-only): LL-12 completed, the criminal income row
6d lives in `src/domain/criminalIncome.js` and `veilWithheld.js :: withholdHouseLabelledIncome` (read both WHOLE). It is
right at rest. Two holes, both ruled IN:
- **(a) THE MIXED CASE LEAKS.** r2-11: the DM opens "Underground city" alone, "Assassins' guild" stays hidden whole; the
  page prints "Criminal Syndicate Revenue … guild-organised fencing, extortion…": it tells of a flag whose EVERY house is
  still hidden (63 of the 80 rows served on 99 single openings in 41 towns). The code withholds only when NO needed flag is
  shown (`!needs.some(f => shown[f])`). RULE: the row is served only if the label the ONE labelling function gives for the
  SHOWN houses EQUALS the stored row's label (`criminalIncomeLabel(flags(shown)) !== row.source` withholds). LL-11 (2)'s
  visible-power case stands. Red first on r2-11; the test's mixed arm flips.
- **(b) THE BLOCK.** The default veil closes the block `power.criminalUnderside`, which deletes
  `safetyProfile.blackMarketCapture` and the reader's "Shadow Economy: N% capture" section. But the GENERIC criminal income
  row ("Black Market Revenue" / "Shadow Economy (untaxed)") quotes that figure in its sentence ("An estimated N% …
  unofficial channels"): 31 of 300 resting towns. RULE: EVERY criminal income row (`isCriminal`, any label, generic ones
  too) BELONGS TO THAT BLOCK: withheld for an audience while `power.criminalUnderside` is closed for it; when the block is
  OPEN, rule (a) and 6d's house rule decide the house-labelled rows and the generic row is served. Hang it on the SAME
  test the Shadow Economy section's withholding uses (one spelling). MEASURE FIRST (572 births, or the reader's 300):
  criminal rows served at rest before / after (expected: all to 0); say whether a row beside a visible "Thieves' Guild"
  power also goes while the block is closed (it quotes the hidden figure, so by this rule it goes: confirm against the
  block's own words; if the block's definition says otherwise, STOP and send one line); the block opened: the rows return
  exactly as (a) and 6d rule; everything opened: equal to master.
- Proofs: red first; a mutant per branch; the owner's record, `full: true`, the DM share untouched; births untouched; no
  empty heading when the rows are gone. After 6h the party link and the campaign member page use the same projection:
  show one case on each road.

## 6m, two commits
- **(m1) 6e's SIBLING, a code fix.** `handleCurateDone` still clamps by the dialog's UNSAVED tick: the row OFF, a DM-wide
  copy held, the box ticked and not saved, "Done": 2 secrets kept (the reader's mutant R13); a DM share, the box unticked
  and not saved, "Done": its copy clamped (R2). RULE, the same word as 6e: the curate "Done" road clamps by the row's SAVED
  switch (`savedShareDm`), never the unsaved tick. And 6e rests on one line its own comment calls "plain cache hygiene" (the
  details save's patch of `gallery_share_dm` into the saved entry: the reader's mutant N04: without it "untick, save,
  Refresh" stores a DM-wide copy where master stored a public one): EITHER the hook holds the saved switch itself, OR that
  line is pinned by a test that reds under N04 and its comment says what it now carries. Red first by the screen for each
  road; the mutants R13, R14, N04 red.
- **(m2) THE ARMS NO TEST HOLDS (tests only).** Each of these reader mutants must red (take each as written in its notes):
  R29 (LL-11's name less its rank: use a town where the role is the ONLY thing hiding it; the current arm's town already
  hides "Black market", so `Fence (word of mouth)` proves nothing, and "both directions tested" is untrue of it: make it
  true); R28 (LL-11 on `stressors` levers); R33, R34 (the two readers on a bare record); R21 (`prominentRelationship.full`
  in LL-8's list); R31 (a kept chain's other keys swept: a unit case). List the equivalents (R05, R07, R12, R15, Q03, Q07,
  Q16, and 6d's D07) with one line of why each is equivalent.

## 6k (code): BUY THE BYTES BACK (amends LL-SIZE-1)
The chair's whole check at f0bbb6b49: `verify:dist` red on exactly two of master's zero-slack ceilings:
`tests/build/generationWorkerLazy.test.js` :: WORKER_BUNDLE_CEILING_BYTES (1,574,839 B against 1,574,838: 7a's +1 B) and
`tests/build/vendorPdfLazy.test.js` :: the first-paint static closure budget (1,042,900 B against 1,042,033: +867 B).
The reader's walk of static imports from `src/main.jsx`: the veil files are all LAZY; the eager growth is
`src/domain/userEdits.js` (+68 lines; the store imports it). Of its three additions only the BARE REVERT must be eager;
`fillBareEditRecords` serves only `lib/importScrub.js`, and `editedValueOf` only `powerSupport.js` and `crisisCast.js`, all
lazy. MEASURE FIRST (the build's chunk map settles what is eager), then MOVE those two functions to a module only lazy
code imports (one spelling; every importer re-pointed; their tests; any register or walker that pins where they live, by
its own door); prove behaviour unchanged; re-measure first paint. `userEdits.js` IS AN INPUT OF AN EDGE BUNDLE: do NOT
rebuild any bundle; NAME the freshness and reproducibility tests that red; the chair rebuilds the bundles once at the very
end. If the move is not small or changes behaviour, STOP and send its size (the bytes are then signed).

## 6f (docs, comments, the owner's queries): OWNER-REQUEST.md, STATE.md, 6w's wave text
The tree holds UNCOMMITTED 6f work of earlier seats (`git diff` in `/home/user/leak2`): keep it and finish it. It must say,
in very plain words (the owner reads it on a phone):
1. Step 2's query (b) in its LAX form (`'$.npcs[*].goal'`; the strict form raises on an ordinary frozen copy). Both
   queries RUN under PGlite on ordinary frozen copies before they are written down (the tool `tools/owner-queries.mjs`).
   Query (a) counts no LIVE share: add the larger count on the row's own `data`
   (`jsonb_path_exists(data, 'strict $.**._userEdits.*.originalValue')`; run it first; use the lax form if strict raises).
2. THE ORDER: THE SITE FIRST, THEN MIGRATION 204, NEVER THE REVERSE, back to back. Why: the NEW site on the OLD functions
   is never worse than today. The OLD site on the NEW functions cannot read 204's bare edit records: it prints the ENGINE's
   line where the DM typed his own (the "backed by" line 48 of 48 towns; the crisis cast 25 of 25) and an importer's Revert
   wipes an imported edited field (4,446 of 4,446). A browser tab left open from before the deploy may show those lines
   wrong until reloaded. The backfill moves no reader.
3. AT THE TOP: a deploy of the site WITHOUT migration 204 leaves stored DM-wide copies readable by anyone; the migration
   step must not be skipped or delayed.
4. Step 4: setting appliedHead to 204 ALONE turns `architectureFreshness` RED ("expected 203 to be 204"):
   `docs/CURRENT_STATE.md`'s sentence moves in the SAME commit as the applied head, and that is a NEW commit made after
   the migration is applied (name both files).
5. "6c or 7a can be left out" is UNTRUE since the bundle commit: strike it or say what must be reverted with it. For 6h
   say it can be reverted alone and PROVE it (revert it in a scratch copy, run its neighbours' tests).
6. MASTER MUST NOT BE PUSHED FROM A LOCAL CHECKOUT THROUGH ITS PRE-PUSH HOOK until pull request #74 is merged (the hook
   runs the whole suite inside the hook and the fixture tests then write into the real repository; it happened to the
   chair on 2026-11-30). Merging by the pull request's button is unaffected.
7. THERE IS NO UNDO BY ORDER: 204's `@rollback` works as written (the reader executed it); rolling the site back while 204
   stays applied breaks every gallery read for the old site: say what to do if the deploy must be undone.
8. "Also not cured here": the generated fields that keep an OLD generated sentence after a DM's rewrite are AT LEAST FOUR:
   add `npcs[].title` (124 of the reader's 300 towns, printed) and `history.siegeNarrative` (34).
9. The account of 6d + 6i (at rest a shared page shows NO criminal income row; what returns when the DM opens the block;
   where a row is withheld the remaining shares no longer sum to 100%), 6e + m1, 6g, 6h.
10. 6h, WHAT YOUR PLAYERS SEE CHANGES: before this cure every party-link and campaign-map reader saw the houses hidden by
    default, with their descriptions (a DM who hid nothing by hand was showing his players the thieves' guild without
    knowing, while his own curate screen showed it closed); after it none can, by any setting, until the later share-veil
    work gives the unlisted link and the campaign share their own curate door and makes the two database functions answer
    the town's veil record; a DM who WANTS his players to see such a house can publish the town to the gallery and open
    that house there. STILL NOT CURED there: hand-set eyes do not reach those two pages; a campaign map answers the LIVE
    town, not a frozen copy; `get_gallery_map` answers every active member town of the shared campaign, published or not;
    an IMPORT of a shared town or map carries the record unveiled (the screen itself says so).
11. NEW WORDS ON THE SHARE SCREEN (his to veto): the sentences 6h shipped, exactly as they print. ONE MORE SENTENCE TO ADD
    IN CODE if 6h did not ship it: on the campaign share's option ("Map and campaign: …"), plain words that anyone with
    the link can open the public page of every settlement on the map, including ones not published (the screen's voice;
    its copy walkers by their own doors; a test).
12. The reader's verdicts on earlier calls: the observed-shape gate's conviction of the defence copy's name was a FALSE
    POSITIVE (1,087 of 1,087 copies carry a name); no generator since May writes a roster under `powerStructure` (0 of
    396); hand-built records serve its stale words on both twins: acceptable, said. The chair's bundle commit: right (87 of
    87; the seed code in the bundles is dead).
13. 6w's wave text gains that `_gallery_apply_member_overrides` gets a pinned `search_path` (then the rehearsal's tests).
14. "TWO NAMED LIMITS" stays true; add any limit the units above created.

## 6s (the sizes, LAST)
After 6k: `npm run build`, then the build tests under strict dist as `npm run check` runs them (`npm run verify:dist`;
never through a pipe). RE-RECORD ONLY WHAT IS STILL OVER, at the measured figure, each by its OWN door (`git log -S
WORKER_BUNDLE_CEILING_BYTES` shows how the worker ceiling was "re-recorded at the measured figure by the chair's ruling,
2026-11-04" and which files move with it), citing "the thirteenth chair's ruling LL-SIZE-1, 2026-11-30: the ledger-leak
cure's bytes": the worker's +1 B for certain; the first-paint budget only if still exceeded after 6k. If a THIRD size test
reds, or a gzip or Brotli budget reds, STOP and send names and figures. Then `verify:dist` green. OWNER-REQUEST.md gets one
section "THIS CURE MAKES THE SITE SLIGHTLY LARGER" with the true final figures, signed by the chair under his grant,
vetoable by not merging.

## GATES AFTER EACH CODE UNIT
Never through a pipe (`sh scripts/gate-tail.sh <command…>`); never `npx vitest run` with no file named; `--maxWorkers=3`;
never from inside a git hook. Your files; every test file naming a module you changed; `tests/lint`, `tests/joins`,
`tests/security`, `tests/ops`, `tests/docs` whole (separate runs); `npm run typecheck:ratchet`;
`npm run typecheck:domain:strict`; eslint on your files; the observed-shape readers gate; the migration-head check;
registers by their OWN doors in their own commits (the lighting census needs a CLEAN tree: earlier seats refroze it in a
clean temporary worktree of the commit and removed it after). No edge bundle rebuilt by a seat.

## ADDED 13:30 UTC, FOR 6f (the reader's later findings, each executed; ruled by the chair)
15. **6h GOES AGAINST THE OWNER's OWN RULE X-21, KNOWINGLY: SAY IT AT THE TOP OF THE NOTE.** X-21, in the code's words
    (`galleryVeil.js :: readShareVeil`): "no defaults are imposed on a page the owner already published". A gallery share
    older than the veil (its `gallery_member_overrides` holds no `$veil` key) therefore runs NO veil on the public gallery
    page, by his ruling: every default-hidden house prints there with its description until its owner opens Manage and
    saves. 6h imposes the defaults on two roads where the server can never answer a mark (the party link; a shared campaign
    map's member page), INCLUDING links and maps shared before the veil. The note says, in plain words: that this one commit
    departs from X-21; why the chair recommends it anyway (a campaign map's member towns are public shares whose curate
    screen shows the defaults closed; hiding errs safe); what a DM loses (no door to show such a house to his players until
    the share-veil work); and HOW TO DROP IT: revert 6h's one commit (give the command; prove it reverts alone with 6i and
    6m on top: run its neighbours' tests on a scratch copy).
16. The note's "the page itself hides them" gains the exception: a PUBLIC share older than the veil hides nothing by
    default. A third read-only count for the owner: `select count(*) from public.settlements where is_public and not
    (gallery_member_overrides ? '$veil');` (run under PGlite first).
17. THE OLD-CLIENT WINDOW IS NAMED, NOT CURED (the reader executed three record shapes; the one that helps an old client
    puts the `originalValue` key back on every channel): item 2's text stands.
18. Hold 6h to the reader's test: the projection must sit in the VIEW, not inside `fetchGalleryMap`
    (`store/galleryImportMap.js` calls the same fetch: a map import must still carry what it carried). If the reader finds
    it inside the fetch, that is a cure for the seat that holds 6f.

## ADDED 13:40 UTC, FOR 6f (the reader's corrections to this brief, each executed; they SUPERSEDE items 5, 7 and 15 where they differ)
19. **ITEM 7 CORRECTED: TWO DIFFERENT THINGS WERE JOINED.** (a) THE OLD SITE ON 204 (the site rolled back while 204 stays;
    or a tab left open) does NOT break the gallery: every read works; what goes wrong is item 2's window (the engine's
    "backed by" line and crisis cast printed where the DM typed his own; an importer's Revert wiping an imported edited
    field). (b) WHAT BREAKS EVERY GALLERY READ is undoing 204 ITSELF in the wrong order: its `@rollback` says re-apply the
    three old bodies (of 189, 093 and 147) FIRST, THEN drop the seven helpers; dropped first, the sanitizer and
    `get_gallery_dossier` fail on every call ("function public._gallery_carry_canonical_words(jsonb, jsonb) does not
    exist"). THE NOTE's UNDO, in plain words: to undo the SITE, redeploy the previous build and leave 204 where it is:
    nothing breaks, readers see the two lines wrong until the cure's site is back, the wire stays clean. To undo 204 (only
    if a function itself fails): the three old bodies first, the seven drops last, never the reverse; after it the frozen
    DM-wide copies are readable again.
20. **6h IS NOT REVERTABLE BY ONE COMMIT (items 5 and 15 corrected).** Reverting 7399f1b54 alone reds the lighting census
    (1 of 240); with its census commit 86ef32033 it is green; and every later unit refreezes that same baseline on top. So
    the note says: "to drop 6h: revert its commit, then refreeze the lighting census by its own door (the command), then
    run these tests", and the seat PROVES that recipe on a scratch copy of the FINAL tip. 6i's and 6m's cases stay out of
    6h's test file (`ledgerLeakPartyAndCampaign.test.jsx`).
21. THE TWO SENTENCES AS 6h SHIPPED THEM (rendered by the reader), for "NEW WORDS ON THE SHARE SCREEN": the party link bar:
    "Only people with this exact link can open it. It never appears in the public gallery. Rotate the link to revoke every
    copy you've shared. Players who open this link do not see the houses the town hides by default, such as criminal
    houses." (the last sentence is new). "Map and campaign", under its old helper: "Anyone who opens the shared map can
    open the public page of every settlement on it, including ones you have not published. Visitors who open a settlement
    on the shared map do not see the houses it hides by default, such as criminal houses." (both new). Item 11's extra
    sentence is therefore ALREADY SHIPPED. Say also that more than houses is hidden there (criminal services, the shadow
    economy, a criminal faction's depth).
22. ALSO GAINED BY 6h, say it: the campaign member page now passes the client's `toPublicSafe`, so it no longer prints the
    server's answer raw before 204 is applied.

## ADDED 14:12 UTC, FOR 6f
23. "Also not cured here" gains F7 (the reader, executed; master and the cure alike): A SHARE THE DM FROZE STILL SHOWS
    TODAY's TOWN ON ITS GALLERY TILE AND AS ITS PAGE's TITLE. The product tells the DM "Snapshot: the gallery page shows
    the copy taken at export", but the tile prints the LIVE name, population, government and stability, the page's title
    is the live name, and `get_gallery_dossier` still returns the live record beside the frozen copy (public-safe; bare
    after 204). Example for the note: a DM froze the town before a coup; every visitor of the gallery list reads the new
    name, the new government and the new stability on the tile. Its cure is a later unit on the working line (the tile
    helper and the dossier function read the copy), not this cure.

## ADDED 14:30 UTC: UNIT 6n (code, client-only), AFTER 6k AND BEFORE 6f; AND TWO MORE LINES FOR 6f
**6n, LL-15: THE PUBLIC CHRONICLE.** The reader's F8 (its tools `b7-chronicle.mjs`, `chronicle.test.jsx`, `map-member.test.jsx`
with `READER_CHRONICLE=1`, on `origin/lane/reader-ledger-leak-2026-11-29`; master and the cure alike): `get_gallery_dossier`
answers every public row with `chronicle`: the newest 50 lines of the LIVE event log (`narrativeSummary`; migration 032; 204
does not touch it), and `get_gallery_map` answers one for every member town. The veil never reads it. EXECUTED BY RENDER:
(A) a live share at rest, the DM damaged "Smuggling network" (hidden whole by the default veil): the house is absent from
the page and the Notes/Chronicle tab PRINTS "The Smuggling network was damaged."; on the campaign member page (where 6h hides
the house) it prints "The Thieves' guild (powerful) was damaged.", the only view of 18 that names it. (C) a share frozen on
2026-01-04, a riot applied on 2026-02-01: the frozen page prints "A riot broke out." (NOT a case: a renamed name: names
freeze at canonization and only canon events are logged, so the chronicle serves no ledger original.)
RULE (client-only, in the page's projection; no SQL): (a) a chronicle line that NAMES A THING THE PAGE HIDES FOR THE AUDIENCE
is WITHHELD: a house hidden whole (LL-7's own matcher and its `hiddenHouses` set: one spelling), and by the same path a
person whose card is closed for the audience (measure whether that case exists on births and plants; if the matcher for a
person is not already there, say so and cure the house case only, naming the person case); (b) for a SNAPSHOT share the
lines applied AFTER the copy's time are dropped (the copy's own time field: find it; if the copy holds no time, drop
nothing and say so); (c) the same seam on the campaign member page (6h's road), and say what the party link does (its
function answers no chronicle, by the reader's reading: confirm). Measure first (how many of your births, with the product's
own `applyEvent` on a hidden house, print such a line before and after); red first by render or by the roads' real
functions; a mutant per branch; the owner's own view untouched; a share with nothing hidden and no freeze byte-equal to
before. Its road cases for the member page go in a file that is deleted with 6h (not in 6h's own test file). If it is not a
small change in the projection, STOP and send its size.
**FOR 6f:**
24. Item 23 gains F7b: AND ANYONE WHO MAY IMPORT THE FROZEN PAGE RECEIVES TODAY's TOWN, NOT THE FROZEN ONE
    (`import_gallery_dossier`, its live body migration 131's, reads the live record and never the copy; executed by the
    reader: frozen "Vatanhan, 77,800, Arcane Senate"; the importer's account receives the renamed town, 99,999, the junta).
    NOT CURED HERE (it needs the import function re-stated): the later unit on the working line takes the tile helper, the
    dossier function AND the import.
25. After 6n, the note says what the chronicle now does (a line naming a hidden house is withheld; a frozen page drops
    later lines) and what it still does not (the server still answers the live chronicle to anyone who calls the function
    directly; it is public and DM-facing by its registry's own word).
