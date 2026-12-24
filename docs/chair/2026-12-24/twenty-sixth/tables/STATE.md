# TABLES: STATE (lane/tables-2026-12-24, from fae59bbebc)

Two database changes: 265 (the Chronicle's own table) and 266 (a settlement's versions), with their registers and their proofs.

## A RESTORE AND THE EYES, AS IT STANDS (lane/versions-closed-2026-12-24; where a line below says otherwise, this holds)

- THE RULE: what a restore brings back is open to readers only where nobody can have hidden it: it stands open today in the same words, or it was open in that version and nothing of its
  kind has been hidden by hand since. All else is closed in the same act. What is closed today stays closed; a showing stands over the same words alone; no rumour stays shown.
- Undo and Redo lay the very list of hides that stood, as long as today's is the one the restore left and nothing was hidden by hand meanwhile; else the rule.
- In place of settlement_hides_kept: settlement_closings, one number for each kind of card and each section of a settlement, written with the hide by a trigger that runs only where the
  list of hides changes. No words, no names, no time. The hide and its number are written together or not at all.
- What it costs the maker: one person hidden since that version, and every person who comes back in other words comes back hidden. One hidden house, every such house; and so on.
- Real PostgreSQL 16, a metropolis (426 KB), load 12, the middle of 15 (restores: of 8), at 0, 500 and 2,000 hides: a plain save 22, 83, 153 ms (without the trigger 22, 80, 183); a hide 14,
  73, 553 (13, 63, 526); a restore 146 ms and 1.1 seconds. With 1,900 hides a restore of many cards takes 14 seconds, 13 of them 228's carrying of the hides, which a plain save of the
  same record pays too. A list of hides with no room refuses the restore (SV413), and nothing is written.
- 56 cases and 39 of the rule's own (settlementRestoreEyes.pglite.test.js); 25 plants, each red.

## REPORT

1. 265 and 266 stand on lane/tables-2026-12-24, each with every register, head and count, 264's missing wave too. Applied nowhere: the owner applies both by hand.
2. 265: every change of a settlement, one row each, read by its maker alone, written by one call, now with the chair's bounds for hour, day and size.
3. 266: a version on every day a settlement changed, at nine in New York, and one for each snapshot, each for 30 days, read by its maker alone.
4. Restore, Undo and Redo are one call. A card that comes back and was closed at that time, or when it left, comes back closed; where the row has moved, nothing is written.
5. The deletion of an account takes its versions and its Chronicle at once.
6. Proof on the whole chain: 20 cases for 265, 43 for 266; 21 and 60 plants, each red, the copies without a plant green.
7. The pages' face, with every refusal and its code: THE FACE OF 265 and THE FACE OF 266 below. How the open points were read: RULE.
8. For VERSIONS: send the row's `updated_at` back as the server wrote it, and take every field from the answer, the eyes above all.
9. By the owner's word in this session, 266 also closes a returning card that its maker closed after that version and that then left the settlement. For the chair to read.
10. Red and not this lane's: mutationCoverageManifest (five files), presumedThings.walker (three cases), readersFaceHides (one case: a count of born towns by name).
11. Not run: three tests that read every file under tests/, the closed ones too. Not measured: a restore on a hosted database (about 2 seconds here at the largest).
12. Pushed with the hook. No pull request, nothing on master, no hosted database touched.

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
  SC413 change_too_big (over 4 MB), SC429 change_limit (any bound).
- One person's bounds: 600 changes in one hour, 4,000 in one day; of entries over 256 KB, 60 in one hour, 200 in one day. The clock's hour, the day in UTC.

## THE FACE OF 266 (for VERSIONS)

- The list: `from('settlement_versions').select('id, taken_at, kind, name').eq('settlement_id', id).order('taken_at', desc).order('id', desc)`. `kind`: daily, hand, earlier.
- One copy: `.select('copy').eq('id', v)`. `{ name, tier, data, dossier_edits, narration, closed, closings }`; an earlier one `{ data }`. `narration` null, or
  `{ aiSettlement, aiDailyLife, narrativeMode, narrativeGeneratedAt, narrativeSourceFingerprint }`.
- `rpc('take_settlement_snapshot', { p_settlement })` answers `{ id, taken_at, kind, name }`.
- `rpc('name_settlement_version', { p_version, p_name })` answers the name as kept: one line, trimmed, 80 characters at most, null where it is empty. A snapshot's alone.
- `rpc('restore_settlement_state', { p_settlement, p_seen, p_state })`: `p_seen` is the row's `updated_at` AS THE SERVER WROTE IT, the text unaltered (a Date drops its last
  digits and the answer is then always `moved`). Answers `{ moved: true }`, and nothing is written, or the row: updated_at, name, tier, data, neighbour_links, ai_data,
  campaign_state, dossier_edits, gallery_member_overrides, before, after.
- `p_state`: any of name, tier, data, neighbour_links, narration, campaign_state, dossier_edits, closed, closings, eyes. A key that is not named is not written.
  `closed` or `closings` null or not named: a state that cannot tell, and every card that comes back is closed.
- `before` and `after` of the answer, each `{ closed, closings, eyes }`: the server's own words of the row as it stood and as it stands. An Undo sends `before`'s `closed` and `closings`, and
  `eyes: { lay: before.eyes, over: after.eyes }`; a Redo the same with `after`, over the Undo's `after`.
- More may come back closed than `closed` names. The page needs to do nothing for it but read the answer, and lays no hide of its own first.
- The readers' rumours are taken out of what is laid: the page composes them again at its next save.
- Take every field of the page from the answer, `gallery_member_overrides` above all: the server may have closed more than the page expects.
- Refusals (`error.message`, `error.code`): SV401 version_signed_out, SV403 version_account, SV404 version_settlement, SV409 version_full (100 snapshots),
  SV413 version_too_big (4 MB), SV422 version_state, SV429 version_limit (snapshots 30 in one hour, 60 in one day; names and restores 120 in one hour).

## MEASURED

- The largest of 24 forged metropolises under siege: 474,372 bytes as text (84 people, 93 institutions). Record and narrated copy, before and after: under 2 MB. The limit: 4 MB. A version's copy of it, with its narration: 0.8 MB.
- 266 on that settlement, in the test database (slower than a hosted one), nothing else running: a restore that closes 78 cards at once, about 2 seconds. Under a load of three test
  runs beside it, from 3 to 8 seconds. Most of it is the older functions that list a record's cards. Not measured on a hosted database: worth one try at the rehearsal.
- The trigger on settlements works only when the eyes move. Opening one eye there: about 0.03 seconds, 0.01 more than without it.

## RULE (a point the order leaves open, and how it was read)

- 265 "text only": an entry is JSON that is kept as it came and that no function reads; its id and its kinds must be texts. Numbers and yes or no inside `head` and `things` are taken.
- The bounds of 265 are the chair's, by message on 2026-12-24, after the first push. Each has a key of its own: the counter keeps one row for a person, a key and a window, and an
  hour and a day begin together at midnight UTC. Its windows are fixed ones, so that two hours that touch can hold twice the number.
- 266 the snapshots' bounds, the seat's numbers: 30 in one hour (as designed), 60 in one day, 100 standing of one settlement, 4 MB. They rest on an estimate (ten or twenty in an
  evening), not on a count. Names and restores add no row and have the hour alone.
- A call that fills in what is there already counts as a call; a refused one counts for nothing.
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

- 266: migrationRehearsal 265 -> 266, 144 -> 145, 65 -> 66, one wave more; hostedDefaultGrants 26 -> 29; functionGrantClasses (USER +3, SERVER +2, NOBODY +9), denyAllRlsCensus,
  migrationRollbackDiscipline: 266's rows. denyAllRlsCensus: its stand-in tables have a `gone_at`, since 266's rule asks it.

## PLANTS (each on a scratch copy, each red, the copy without a plant green)

- 265: the row rule open to all; another's settlement; one taken down; a locked one; an inactive account; a kept change rewritten; no bound ahead; no bound back; a visitor may
  call; direct writes granted; no rate; no size.
- What is kept of a hide, 11 more, all red, the control green (43 passed): nothing kept; kept though its card stands; an opening not heard; the restore does not ask; another
  settlement's hides; an undo that closes what stood open; fields passed over; never over; over too soon; the table open; the account's stay.
- Not provable by a case: the trigger reads the short list of cards first and the whole one where a card is not on it. No settlement tried has a card on the whole list alone.
- The bounds, 13 more, all red, the control green: each of 265's four taken away; one key for hour and day; one key for the big ones; small ones counted as big; big from 512 KB;
  the old size; 266 without its day, without its hour, with one key for both, with the old size.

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

- THE FINDING, SETTLED. The message about it could not be sent (this session may not write to the chair's). The owner was asked here and said to build the seat's advice (2026-12-24):
  what a maker closed never comes back open by a restore. Built into 266 before it is applied anywhere: a third table, settlement_hides_kept, one trigger on settlements, two helpers.
  This changes one point of the ruling "open that day stays open": it holds, but for a card closed since.

- Not run here, because they read every file under `tests/`, the closed ones too: netCurrentExtractorAnchor.walker, pgliteHookTimeoutRatchet,
  migrationRefIntegrity.meta. Both new files keep to their rules by
  hand (the boot's time is the constant the ratchet names; no file reads a function out of a migration).

- Red before this lane and left so (other lanes' files without a row in scripts/mutation-coverage-manifest.json; mutationCoverageManifest, TOTALITY): tests/data/crisisServices,
  tests/data/goodsTable, tests/generators/people/crisisWants, tests/generators/pricesStored, tests/lint/priceLines.walker. This lane's own files have their rows.

- Red and not this lane's: readersFaceHides, "the towns born with a hidden power". It asks for more than six born towns by their names, counted before the database is asked; the towns
  bear other names now. What the case asks of the hides themselves is empty, as it should be. Whoever keeps the births re-keys the four names.
- Red before this lane and left so: presumedThings.walker, three cases (a literal without its row; a stale row; a strip). They name spatialGenerator, structuralValidator,
  crisisMovesUnsaid, landingFixture and TownPlacePage. This lane's one line under src/ (valueNames) is not among them.

## RESUME PLAN

1. Nothing is open here.
