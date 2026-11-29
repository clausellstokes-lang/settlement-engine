# THE LEDGER LEAK: THE CHAIR's RULING (the twelfth chair, 23:53 UTC on 2026-11-28; SUBJECT TO AN INDEPENDENT READER AND TO THE OWNER)

**THE FAULT** (CONFIRMED by the survey's reader's execution on the line 14f4acfd7 and on production's tree, `origin/master`
db832c892; the evidence: `docs/chair/2026-11-28/twelfth/received/READER-SURVEY-LEDGER-LEAK-2300-2346.txt`). A DM's edit record
(`_userEdits[path] = { value, originalValue, editedAt }`) travels WHOLE in every record a reader is served, for four kinds (a
house's and a power's `desc`, an event's and a tension's `description`): the words a DM replaced are readable in the served
document; and where the DM hides an edited description (its eye, its class switch) the field leaves and the ledger entry stays, the
typed words and the original both (master: 2,630 of 2,630 addresses). master's SQL sanitizer passes them (under PGlite). No page
prints a ledger. NOT RUN: the deployed database.

**WHOSE IT IS.** Security posture, a migration and a deploy are the OWNER's. The chair PREPARES; it lands nothing.

**THE CURE's SHAPE (ruled; it binds when an independent reader has judged it):**
1. In every served record that is not the owner's own reveal-everything share (`full: true`), a ledger entry is reduced to THE BARE
   FACT of the edit (the path, an empty record), in ONE place of the projection, by a walk over every entity kind.
2. An entry whose field the projection or any veil state removes is removed WITH it.
3. Every reader of a served record's ledger answers rightly from the bare fact; none may need more.
4. The SQL twin is a new migration FILE, proven under PGlite; the owner runs it.
5. Red first: the reader's plant; a totality case (no `originalValue`, no `editedAt` under any `_userEdits` of a served record);
   the owner's own record and the `full: true` share unchanged byte for byte.
6. Named for the owner: payloads ALREADY STORED may hold ledgers; a count query, and a re-stamp or a backfill, are his hand.

**THE SEAT:** LEDGER-LEAK (session_01ACmDYWcbNS72bDQkTSHK41, the middle tier at high), branch `lane/ledger-leak-2026-11-28`, cut from
master so that the cure can go to production FIRST if the owner says so, and be merged forward into the line. It measures first.
**CONSISTENCY WITH S-D-Y1-e:** the settlement's own two fields carry the same bare fact by the owner's stamp (P2); both are judged
together by the ruling reader.
**WHAT THE OWNER IS ASKED:** whether this goes to production ahead of the release (his merge, his deploy, his migration), or rides
the release with the share veil.

## 00:06 UTC on 2026-11-29: THE SEAT's STEP 1 (queued 00:04 UTC, CONFIRMED by its execution on master, 60 towns, 7,574 plants) AND FOUR RULINGS
- THE MEASURE: entries with original and date: the owner's record 9,541; `toPublicSafe` and its callers 5,754; `projectShareVeil`
  5,542; `galleryPayloadFor` into `$veil.snapshot` 5,754; SQL 189 under PGlite 5,754. MORE HOMES THAN FOUR: a house's `backs`
  (2,300), the crisis's `castRoles` (19), and the house copies under `defenseProfile.institutions.*` (199 + 199). With the eye
  closed the entry stays on 2,892 of 2,892 cards. TWO READERS ON A READER's SURFACE READ `record.value` (`powerSupport.js ::
  houseBacksOf`: CONFIRMED, 30 of 30 towns move without it; `crisisCast.js :: effectiveCastOf`: PLAUSIBLE). **THE SQL SANITIZES ON
  READ ONLY, AND `get_gallery_dossier` RETURNS `gallery_member_overrides` RAW TO anon, WITH `$veil.snapshot`, WHICH THE CLIENT
  WRITES WITH THE LEDGERS WHOLE.** A count query for the owner (PGlite-tested): `select count(*) from public.settlements where
  is_public and jsonb_path_exists(gallery_member_overrides #> '{$veil,snapshot}', 'strict $.**._userEdits.*.originalValue');`
  **AND A VEIL HOLE THAT IS NOT A LEDGER: the house copies under `defenseProfile` keep `desc` ITSELF when the eye closes.**
- RULED: (1) the bare fact stands; the two readers fall back to the served field (the seat's (A)); proven byte-equal on the owner's
  record and on a served one. (2) THE MIGRATION FILE ALSO CURES THE READ of a stored snapshot (`get_gallery_dossier` and every
  function that returns a snapshot to a non-owner), so a stored row is clean without a re-stamp; the backfill is a SEPARATE file
  the owner may run. (3) **THE CURE's FIFTH POINT IS WIDENED: WHEN A VEIL STATE HIDES A FIELD, ITS TEXT IS NOWHERE IN THE SERVED
  RECORD** (not in the field, a ledger, or a copy of the entity elsewhere), held by a TOTALITY TEST over every address the curate
  model offers; measure first (each address closed alone: does the hidden text occur anywhere?). A copy that cannot be told from
  its house fails closed. (4) ITS COMMIT WAS REFUSED BY ITS PERMISSION CHECK: told the owner's word; one more plain try; a second
  refusal stands.
