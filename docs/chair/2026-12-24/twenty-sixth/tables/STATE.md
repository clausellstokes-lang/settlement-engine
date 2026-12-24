# TABLES: STATE (lane/tables-2026-12-24, from fae59bbebc)

Two database changes: 265 (the Chronicle's own table) and 266 (a settlement's versions), with their registers and their proofs.

## BUILT

- 265 `265_settlement_changes.sql`, with every register, head and count for 264 and 265. Commit "CHANGES TABLE STANDS:".
- 266 `266_settlement_versions.sql`, with every register, head and count. Commit "VERSIONS TABLE STANDS:".
- (This seat's context began once with a summary, between the writing of 266 and its registers.)

## THE FACE OF 265 (for CHRONICLE)

- Read: `from('settlement_changes').select('entry_id, at, kinds, head').eq('settlement_id', id).order('at', desc).order('entry_id', desc)`; `things` of a row when it is asked
  for; `.overlaps('kinds', [...])`. The table's order of two ids is the plain order of their characters.
- Write: `rpc('add_settlement_change', { p_settlement, p_entry: { id, at, kinds, head, things } })`, answers the id.
- Form: `id` a text of 1 to 160 characters; `kinds` a list of at most 64 texts of 1 to 64 (an empty list is taken); `head` an object; `things` an object, a list, or null.
- Refusals (`error.message` is the word, `error.code` the number): SC401 change_signed_out, SC403 change_account, SC404 change_settlement, SC422 change_entry,
  SC413 change_too_big, SC429 change_limit.

## THE FACE OF 266 (for VERSIONS)

- The list: `from('settlement_versions').select('id, taken_at, kind, name').eq('settlement_id', id).order('taken_at', desc).order('id', desc)`. `kind`: daily, hand, earlier.
- One copy: `.select('copy').eq('id', v)`. `{ name, tier, data, dossier_edits, narration, closed }`; an earlier one `{ data }`. `narration` null, or
  `{ aiSettlement, aiDailyLife, narrativeMode, narrativeGeneratedAt, narrativeSourceFingerprint }`.
- `rpc('take_settlement_snapshot', { p_settlement })` answers `{ id, taken_at, kind, name }`.
- `rpc('name_settlement_version', { p_version, p_name })` answers the name as kept: one line, trimmed, 80 characters at most, null where it is empty. A snapshot's alone.
- `rpc('restore_settlement_state', { p_settlement, p_seen, p_state })`: `p_seen` is the row's `updated_at` AS THE SERVER WROTE IT, the text unaltered (a Date drops its last
  digits and the answer is then always `moved`). Answers `{ moved: true }`, and nothing is written, or the row: updated_at, name, tier, data, neighbour_links, ai_data,
  campaign_state, dossier_edits, gallery_member_overrides.
- `p_state`: any of name, tier, data, neighbour_links, narration, campaign_state, dossier_edits, closed. A key that is not named is not written. `closed` null or not named: a
  state that cannot tell, and every card that comes back is closed.
- Take every field of the page from the answer, `gallery_member_overrides` above all: the server may have closed more than the page expects.
- Refusals (`error.message`, `error.code`): SV401 version_signed_out, SV403 version_account, SV404 version_settlement, SV409 version_full (100 snapshots),
  SV413 version_too_big (8 MB), SV422 version_state, SV429 version_limit (snapshots 30 in one hour; names and restores 120).

## MEASURED

- The largest of 24 forged metropolises under siege: 474,372 bytes as text (84 people, 93 institutions). Record and narrated copy, before and after: under 2 MB. The limit: 8 MB.
- 266 on that settlement, in the test database (slower than a hosted one), nothing else running: a restore that closes 78 cards at once, about 2 seconds. Under a load of three test
  runs beside it, from 3 to 8 seconds. Most of it is the older functions that list a record's cards. Not measured on a hosted database: worth one try at the rehearsal.

## RULE (a point the order leaves open, and how it was read)

- 265 "text only": an entry is JSON that is kept as it came and that no function reads; its id and its kinds must be texts. Numbers and yes or no inside `head` and `things` are taken.
- 265 the rate: 3,600 calls in one hour for one person.
- 265 "where `things` is null": what is kept is asked, not what comes. A second call without `things` lays its `head` and `kinds` too, as long as nothing is there.
- 265 the time stays the first call's when the things are filled in.
- One refusal for a settlement that is not there, another's, locked or taken down (SC404), so that no answer says of another person's settlement that it is there.

- 266 the first morning: only what has not changed since this file ran is marked without a copy. A settlement changed between the file and the first morning gets its first version.
- 266 a settlement that is locked, taken down, or of a deleted account is not copied, and its earlier snapshots are not brought over.
- 266 `taken_at` is the time of the copying. An earlier snapshot keeps its own time; one that has none that can be read counts as taken when this file ran.
- 266 naming a snapshot asks what the other calls ask: the caller's own settlement, not locked, not taken down.
- 266 `campaign_state` in a state is a sign alone: nothing of it is laid. The row keeps its own, without the worked-out `systemState`, with a new `editedAt`.
- 266 a state without a narration (null, or both its parts null) leaves today's on the row, put away (`narrativeMode` raw), for Undo and Redo too.
- 266 of the maker's words, an institution's are never laid; an entry that has not the form at all refuses the whole call (SV422).
- 266 a card that a state's narration names counts as a card that comes back. Where a hide stands today whose card is gone, the older rule of 228 holds at a restore as at every
  save: it closes more, never less.

## SIGNED BY THE SEAT (counts that move by exactly the rows added)

- tests/ops/migrationRehearsal.test.js with scripts/ops/migrationRehearsalCore.mjs: head 263 -> 265, 142 -> 144, 63 -> 65; waves of their own for 264 and 265 (264 had none).
- tests/security/hostedDefaultGrants.pglite.test.js: 25 -> 26; functionGrantClasses, denyAllRlsCensus, migrationRollbackDiscipline: 265's rows.

- 266: migrationRehearsal 265 -> 266, 144 -> 145, 65 -> 66, one wave more; hostedDefaultGrants 26 -> 29; functionGrantClasses (USER +3, SERVER +2, NOBODY +3), denyAllRlsCensus,
  migrationRollbackDiscipline: 266's rows. denyAllRlsCensus: its stand-in tables have a `gone_at`, since 266's rule asks it.

## PLANTS (each on a scratch copy, each red, the copy without a plant green)

- 265: the row rule open to all; another's settlement; one taken down; a locked one; an inactive account; a kept change rewritten; no bound ahead; no bound back; a visitor may
  call; direct writes granted; no rate; no size.

- 266: 45, all red, the control green (38 passed):
  - who reads and calls: the row rule without its maker; without its 30 days; the marks open; a visitor may take, name, restore; the job open to all;
  - the restore: returning cards not closed; none closed of an earlier snapshot; every one closed; cards that stand closed; a field's address passed over; `closed` empty; a
    person's own entry passed over; the words laid in the first write; words of absent cards dropped; words not sifted (two); no look at the time read; a narration deleted; the
    page's campaign state taken; the carry of 228 not run;
  - whose: another's, taken down, locked, for restore and snapshot; another's name; a daily one named; an inactive account (two);
  - the job: 500 a day; the hour alone; no summer time; the sum with the eyes; the copy with the stamp; no "already today"; no marks at the opening;
  - limits and deletion: no 100; no size; versions stay; the Chronicle stays; a deleted account's versions and its earlier snapshots come back.
  - One was green at first (an institution's words, on a row that holds one from before the check): the case was added, and it is red.

## SLIPS, TOLD OPENLY

- One search for file names ran over the whole tree, and one count of lines over `tests/security/*.js`, before the nine closed files were left out. Nothing of their content was
  printed and nothing here rests on them. Every later search leaves them out.

## FOR THE CHAIR

- NOT SENT: a finding on the closed addresses of a version. This session's controls refused the message to the chair's session, and nothing was sent. It is not written here; it
  stands in full in this session's own last answer, for the owner to hand on. It wants a ruling; 266 is built as ruled.
- Not run here, because they read every file under `tests/`, the closed ones too: netCurrentExtractorAnchor.walker, pgliteHookTimeoutRatchet,
  migrationRefIntegrity.meta. Both new files keep to their rules by
  hand (the boot's time is the constant the ratchet names; no file reads a function out of a migration).

- Red before this lane and left so (other lanes' files without a row in scripts/mutation-coverage-manifest.json; mutationCoverageManifest, TOTALITY): tests/data/crisisServices,
  tests/data/goodsTable, tests/generators/people/crisisWants, tests/generators/pricesStored, tests/lint/priceLines.walker. This lane's own files have their rows.

## RESUME PLAN

1. Read the order (three messages of the chair's session of 2026-12-24) and this page.
2. Go on at the first line of BUILT that says "next".
