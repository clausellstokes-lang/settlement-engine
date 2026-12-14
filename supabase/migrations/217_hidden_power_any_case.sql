-- ════════════════════════════════════════════════════════════════════════════
-- 217 — a hidden power's name is masked in any letter case, and an old save's roster is read by its name
-- ════════════════════════════════════════════════════════════════════════════
-- SERVER-VEIL (the sixteenth chair's builder seat, 2026-12-06), units 2 and 4. THE GUARANTEES:
--   (unit 2) no string of the served record or of the served chronicle names a hidden power in any letter case: the
--     record's root pass (214 :: _gallery_sanitize_public_json) and the log's mask (216 :: _gallery_mask_strings)
--     replace each name by the phrase 'an unseen interest' wherever the folded text holds the folded name;
--   (unit 4; SERVER-VEIL 2, the chair's ruling (b)) a power's name is read by ONE rule on both sides, the estate's one
--     reader's (src/domain/factionRefs.js :: factionDisplayNameOf): the row's `faction` trimmed, and where that is empty its
--     `name` trimmed (a save of the old shape keys its roster `name`); a finite number reads as its text; anything else is
--     no name; an empty name masks nothing. On the record and in the log alike.
--   (B0; SERVER-VEIL 3, the chair's ruling) A REFERENCE IS READ AS A NAME IS: wherever a pass compares a reference to a
--     power with a power's name (a conflict's party to drop the conflict, a stake's `factionId` to drop the stake, a power
--     event's `targetId` to keep a public power's line or to mask the target), the reference is read by the same rule as
--     the name before it is compared, on the record and in the log alike.
--   (B1; SERVER-VEIL 3) THE COLUMNS OF A SERVED ROW: no column a gallery row cuts from the record (its terrain, government,
--     magic, stability, resource, threat, culture, prosperity and deity) names a hidden power of that record in any letter
--     case: the one function that cuts them masks each by the record's hidden names, so every reader of a row (the dossier,
--     the listing, the sharer's other works, the owner's own list, and the image a shared link draws) reads the masked one.
--   (G; SERVER-VEIL 4, the chair's ruling) THE SAVE'S GUARD IS GRANTED BY NAME: a signed-in owner's write of their own
--     saved map that holds a world snapshot the checker accepts is not refused for want of a privilege on the checker the
--     guard calls, with the hosted project's default privileges or without them; the grant opens nothing the guard forbids.
--   (L; SERVER-VEIL 6) THE SERVED READ'S WORK IS THE ROWS IT SERVES: a read of one record computes and masks that record
--     alone; a record that hides nothing pays for no mask; a record's hidden names are read once per row a read computes.
--     The listing (list_gallery_dossiers) counts every row its filters keep before it pages, so it masks each filtered row
--     that hides a power, and no other; no answer moves.
--   (K; SERVER-VEIL 7, the chair's ruling) NO CLIENT ROLE EXECUTES A HELPER OF THE SERVED VEIL DIRECTLY: neither a visitor
--     nor a signed-in user may execute the public sanitizer or the per-member reveal (they run only inside the gallery's
--     SECURITY DEFINER readers, as their owner); a visitor may not execute the save's checker, and a signed-in owner's save
--     still reaches its guard; every served reader answers as before, with the hosted default privileges and without them.
--   (H; SERVER-VEIL 10, the chair's ruling T-38) A SERVED STRING CARRIES NO REFERENCE TO A THING THE SERVED RECORD DOES NOT
--     KEEP: no string of the served record carries an entity or pronoun token (src/lib/entityRefTokenizer.js, its one
--     pattern ANY_REF_PATTERN) whose id is not the id of an entity the served record keeps. The root pass rewrites such a
--     token to its display half after the rows it drops have left and before the mask (the display half is then masked as
--     text); a token whose id the record keeps is served whole, so its link still resolves. One rule on both sides.
--   (10; SERVER-VEIL 13) A CAPTURED HIDDEN POWER'S MINTED IDS NAME NO HIDDEN POWER: an id a capture mints (its history
--     line's and its news line's, worldPulse/factionCapture.js) is served with its faction's stable part read
--     'an_unseen_interest' where that part is a hidden power's; every other string whose whole value is such an id takes
--     the same new id, so every reference still joins; and a maker's hide of an event card named from a hidden power's
--     name names the card the served page mints from the served name. An id is parsed whole by its grammar and a string
--     is compared whole: no part of a string that is not parsed moves, and no key moves. A record that hides nothing, or
--     holds no such id, is served as before.
--   (10; SERVER-VEIL 19, R1) A KEY IS AN ADDRESS, BY THE ONE RULE: on a town whose maker hid a power, no served key of the
--     maker's overrides spells a hidden name; a key the page draws stands, a key whose person the page draws under another
--     key takes that key, and every other key leaves the served copy with its whole entry, as a delta does. The stored row
--     is untouched; a town that hides no power is served as written.
--   (12; SERVER-VEIL 16) A COPY HELD BEFORE THE HIDE IS SERVED AS THE TOWN IS: what a visitor is served of a town whose
--     maker hid a power carries no form minted from the hidden name on any copy of the town a road serves, whenever the
--     copy was taken: a share's frozen copy and a narrated copy are cut as a copy taken after the hide would be. The cure
--     is on the served copy only; the stored row, its copies and every stored address are untouched; no key moves; a
--     town that hides no power is served as before.
--   (13; SERVER-VEIL 18, the chair's E-60 point 5) A NAME A POWER CARRIED BEFORE ITS MAKER RENAMED IT IS HIDDEN WITH IT, on
--     every road, in every leaf and key, as the guarantees above word it for the name the power carries now; a power's
--     earlier names (its row's `formerNames`, written by the maker's rename) are served to no visitor on any road, whether
--     the power is hidden or not, the road on which a maker reveals his own page included. A record that carries no
--     earlier name is served as before; nothing stored moves.
--   (14; SERVER-VEIL 19, R3 NARRATED) THE IMPORT reads a narrated copy as the gallery read does: a copy taken while a
--     power was public is served as the town is (12).
--   THE TRIM is JavaScript's String.prototype.trim, every character it strips, by an explicit list (never the database's
--     default trim): U+0009..U+000D, U+0020, U+00A0, U+1680, U+2000..U+200A, U+2028, U+2029, U+202F, U+205F, U+3000,
--     U+FEFF, at either end; a character inside a name is kept.
--   THE NUMBER'S TEXT: a stored number reads as the text JavaScript prints for it (String(n) of the number JSON.parse
--     reads from the stored text): the fewest digits of the stored decimal (rounded half up) that read back as the same
--     double, printed by ECMAScript's own rule (an exponent below 1e-6 and from 1e21 up; negative zero as 0). A stored magnitude past the
--     double range reads as JavaScript reads it: one that overflows is no number (no name), one that underflows is 0.
-- THE CHANGE:
--   (1) public._gallery_fold_case(text): a letter folded to its lower case, one code point to one, by ONE COMMITTED TABLE
--       (translate over an explicit literal; SERVER-VEIL 5, unit F): EVERY ONE-TO-ONE CASE PAIR OF EVERY PLANE AS OF
--       UNICODE 17.0 (a character whose lower case is one code point that upper-cases back to it: 1,451 pairs), and the
--       one-way entries: final sigma to sigma (U+03C2); the dotted capital I (U+0130) and the dotless i (U+0131) to i; the
--       capital sharp s (U+1E9E) to sharp s; each titlecase digraph (U+01C5, U+01C8, U+01CB, U+01F2) to its lower case.
--       1,459 entries; no entry folds across a plane. A text of Basic Latin alone takes the 26 Basic Latin letters (the
--       same answer). Any other character is itself. The literal is the client's CASE_FOLD character for character,
--       written by scripts/generate-case-fold-table.mjs (it names the engine and the Unicode version it read). NEW.
--     WHAT THE FOLD DOES NOT REACH (a name written across these is matched only as the table folds it): a lower casing of
--       more than one code point (U+0130's own, the engine's i and a combining dot, is taken one-way to i above) and every
--       one-to-many folding (U+00DF against "ss", the ligatures, U+0149, U+01F0, U+0390, U+03B0, U+0587, U+1E96..U+1E9A,
--       the Greek iota-subscript and breathing forms); the one-way lower casings outside the list above: U+03F4, the
--       Greek capitals with prosgegrammeni U+1F88..U+1F8F, U+1F98..U+1F9F, U+1FA8..U+1FAF, U+1FBC, U+1FCC, U+1FFC, and
--       U+2126, U+212A, U+212B (each to a letter of another block); a letter's composed form against its decomposed
--       form (no normalization); full-width and half-width forms against their plain forms (the full-width Latin pairs
--       fold among themselves); and any pair a Unicode version after 17.0 adds.
--   (2) public._gallery_mask_text(text, text[]): the names longest first, then by code point, each replaced by the
--       phrase wherever the folded text holds the folded name (left to right, never overlapping), the text's other
--       characters as they were; an empty name masks nothing. NEW.
--   (2a) public._gallery_js_number_text(numeric): a stored number's text as JavaScript prints it (the rule above). NEW.
--   (2b) public._gallery_power_name(jsonb): a power row's name by the rule above (factionDisplayNameOf's twin). NEW.
--   (3) public._gallery_hidden_power_names(jsonb): 216's body but for the name it reads: (2b).
--   (4) public._gallery_mask_strings(jsonb, text[]): 216's body but for its one mask line, now (2).
--   (5) public._gallery_public_chronicle_json(jsonb, jsonb): 216's body but for the public powers' names it reads: (2b),
--       and the event's target it compares and masks: (2b) of the target (B0).
--   (6) public._gallery_sanitize_public_json: 214's body (the net-current) but for three lines of its root: the hidden
--       names are (3)'s, the hidden name a row is dropped by is (2b)'s, and each string leaf is masked by (2); and (B0)
--       the reference a conflict's party and a stake's power are compared by: (2b) of the reference.
--   (7) public._gallery_public_tile_rows(): 147's body (the net-current; 212 revoked it from every client role) but for
--       the record's hidden names read once per row by (3), and each column cut from the record masked by (2) (B1). (L)
--       A record none of whose powers is stamped hidden reads no names and calls no mask; the names are one evaluation per
--       row (fenced); and the function is a plain SQL function (not SECURITY DEFINER, no SET clause) so its body is inlined
--       into each reader's query: the dossier's read computes its one row. Every name it reads is schema-qualified.
--   (6a) (H) public._gallery_entity_slug(text): the index's slug of a name (dossier/entityLinks.js :: slugifyEntity);
--       public._gallery_entity_text(jsonb, text[]): the first of the keys whose value is a JSON string that is not empty;
--       public._gallery_kept_entity_ids(jsonb): the ids of the entities a record keeps (its own id, else refId, else the
--       slug of its name; each person's id, else refId, else the slug of its name, else of its label; each power's
--       faction.<snake form> of its faction, else name, else label, and its own id; each neighbour's id, else
--       neighbour.<slug> of its neighbourName, else name, else label; the live neighbour's live_<name>);
--       public._gallery_unwrap_unkept_refs(text, text[]): each token whose id is not kept, its display half. NEW. (6)'s root
--       calls them where a fence of a token stands in the record, else reads no ids and walks nothing.
--   (8) grant execute on public._gallery_world_snapshot_is_safe(jsonb) to authenticated (G). The trigger
--       trg_saved_maps_world_snapshot_guard (091) runs the invoker function _saved_maps_world_snapshot_guard, which calls
--       the checker as the writing user on every insert and update of saved_maps; 089 to 130 revoke the checker from
--       public only and 212 leaves it open by name with no grant, so before this file the owner's write passed only by the
--       hosted default. The checker calls no other function. Nothing else is granted.
--       (K) The checker is also revoked from public and anon by name: a hosted default no longer hands it to a visitor.
--   (9) revoke execute on public._gallery_apply_member_overrides(jsonb, jsonb, jsonb, boolean, boolean, boolean) from
--       public, anon and authenticated (K). Its callers, read from the chain: get_gallery_dossier and import_gallery_dossier
--       (SECURITY DEFINER), and two invoker helpers (_gallery_public_member_overrides, _party_link_served) that only the
--       definer reader get_gallery_dossier, the definer reader get_unlisted_dossier and the definer trigger function
--       _party_live_stamp call: it runs as their owner. No view, rule, default or trigger names it.
--   (1) to (7) and (9) are closed to every client role (they run inside SECURITY DEFINER readers); (6) is revoked from anon
--       and authenticated by name besides public (K; 020 to 214 revoked it from public only).
--   (H)'s client twin: src/domain/display/keptEntityRefs.js (keptEntityIdsOf, unwrapUnkeptRefs, keptRefsOnly), called by
--   publicSafe.js :: publicVeilPass at the same place of the pass.
--   The client twin: src/domain/display/publicSafe.js :: CASE_FOLD, foldCase, maskText, hiddenPowerNamesOf,
--   maskChronicleHiddenNames, publicVeilPass (the same table, the same order, the same phrase), each power's name by
--   src/domain/factionRefs.js :: factionDisplayNameOf, and each reference to a power by the same (powerRefName).
--   (10) public._gallery_stable_part(text) (worldPulse/stablePart.js :: stablePart's twin); public._gallery_unseen_capture_id(
--       text, text[]) (one id parsed whole); public._gallery_unseen_minted_id(text, text[]) (H5b: a house's or a power's
--       minted id parsed whole); public._gallery_minted_key(text) (S5: the maker's door's key of a name,
--       events/mutateHelpers.js :: slugify's twin); public._gallery_unseen_capture_ids(jsonb, text[], jsonb) (a value's ids,
--       an id that is the door's key of its own record's name (read in the value before the caller's mask, the third
--       argument) served as the key of that name as served (S5); called last in
--       (6)'s root and at the end of (5)); public._gallery_unseen_veil_addresses(jsonb, jsonb, jsonb) (a maker's hides: every address
--       of a card or of a card's field names a card the served page draws, or leaves the served copy whole; SERVER-VEIL 15;
--       and so whenever the hide was written, before or after its card was renamed or removed: SERVER-VEIL 17),
--       with the page's ids of the cards the veil addresses: public._gallery_veil_cards(jsonb) (each kind's homes),
--       public._gallery_veil_card_id(text, jsonb) (each kind's id), public._gallery_js_text(jsonb, text) and
--       public._gallery_js_or(jsonb, text[]) (a value's text and truth as the page reads them). NEW, closed to every client
--       role. Client twin: src/domain/display/unseenCaptureIds.js (the minted ids called by publicSafe.js :: publicVeilPass
--       after its mask and at the end of maskChronicleHiddenNames; the hides' twin, unseenVeilAddresses, by the page's own
--       galleryVeil.js :: CARD_KINDS).
--   (11) public.get_gallery_dossier: 216's body but for its overrides column; public._party_link_served: 215's body but
--       for the overrides it serves: each passed through (10)'s _gallery_unseen_veil_addresses with the record stored and
--       the record served, each read once (none where the maker shares the DM's whole record). Their grants stand.
--   (L again, SERVER-VEIL 16) get_gallery_dossier's served record is fenced (offset 0) so that it is computed once per
--       read though its column and its overrides both read it (as (L) guarantees); its answer does not move.
--   (12) public._gallery_unseen_powers(jsonb, jsonb): a held copy with each power whose name ((2b)) is a hidden name of the
--       town as stored read hidden (a town that stamps no power hidden reads no names). NEW, closed to every client role. get_gallery_dossier reads a narrated copy (not under Reveal DM) and
--       a share's frozen copy (not under Reveal DM) through it with the town it serves; _party_link_served
--       reads a narrated copy through it. Client twin: src/domain/display/unseenCaptureIds.js :: unseenPowers (pinned).
--   (13) (SERVER-VEIL 18) (3) reads each hidden row's `formerNames` too (each entry read as a name is, (2b)); (6) serves
--       no power row's `formerNames`; (12)'s marked rows carry the town's earlier names where it has some; and
--       public._gallery_dm_full_json(jsonb): 129's body but for a power row's `formerNames`, which leaves it (its grant
--       stands). Client twin: publicSafe.js :: hiddenPowerNamesOf, publicVeilPass and toPublicSafe's full mode;
--       unseenCaptureIds.js :: unseenPowers.
--   (15) (SERVER-VEIL 20, R13) public._gallery_dm_full_unseen(jsonb): the DM projection of a copy (13) with every string
--       of it masked by the copy's hidden names as every other text of the served copy is, and its minted ids read as (10)
--       reads them. NEW, closed to every client role, invoker's rights, reads no table, stores nothing. A NAME THE TOWN
--       HIDES IS HIDDEN IN A REVEALED PERSON'S FIELDS AS IN EVERY OTHER TEXT OF THE SERVED COPY, ON EVERY ROAD; REVEAL DM'S
--       EXCLUSION REACHES A WHOLE SHARE ALONE. get_gallery_dossier (its served record and a share's frozen copy) and
--       import_gallery_dossier pass it as the per-member reveal's source only when the share is not Reveal DM and an
--       entry carries a reveal; every other record is read as before. 204's per-member reveal is unchanged. Client twin:
--       publicSafe.js :: toPublicSafe (the source of a revealed person, masked).
--   (16) (SERVER-VEIL 20, R4) public._gallery_event_legacy_id(jsonb, boolean): the page's key of an event without an id or
--       a name (entityLinks.js :: eventIdFor), read by _gallery_veil_card_id; (10) serves no address of such an event. NEW,
--       closed to every client role, invoker's rights, no table, nothing stored. NO SERVED ADDRESS IS MINTED FROM A HIDDEN
--       NAME, AND NONE CONFIRMS A GUESS AT ONE. Client twin: unseenCaptureIds.js :: veilCardId, unseenVeilAddresses.
--   (17) (SERVER-VEIL 21, C17) public._gallery_veil_kinds(): the page's card table as the veil reads it (each kind's floor
--       and its fields' keys), pinned against the page; and public._gallery_veil_fields(jsonb, jsonb, jsonb, boolean): the
--       share's hides read as the page reads them, each field resolved dropped from every card of the copy as the page's
--       applyVeil drops it, with every composed field that holds what it removed; an event without an id or a name keyed as
--       the maker's own screen keys it and as it is stored, a frozen copy by its own keys, a hide resolved by neither failing
--       closed. NEW, both closed to every client role, invoker's rights, no table, nothing stored. A FIELD THE MAKER HID ON A
--       CARD IS NOT SERVED, WHATEVER ROAD THE MAKER TOOK TO HIDE IT. get_gallery_dossier (its served record and a share's
--       frozen copy), _party_link_served, import_gallery_dossier and get_gallery_map (each member) read their record through
--       it (signature, grant, rights and search path unchanged). Client twin: unseenCaptureIds.js :: veilFieldsOf.
--   (19) (SERVER-VEIL 29, the chair's ruling of N-108 point 5 (a)) NO READER'S RECORD CARRIES THE POWERS' WANTS: on every
--       road and in every form, Reveal DM on as off, the served record's `economicState` is served without its
--       `factionWants`: (6)'s root keeps `economicState` without it, and public._gallery_dm_full_json(jsonb) serves it
--       without it (its grant stands). The stored row and the maker's own read keep it. Client twin: publicSafe.js ::
--       toPublicSafe, both modes. A town taken from a share lacks the field (a named limit).
--   (19b) (SERVER-VEIL 29, the chair's ruling on S5's reading) THE RECORD'S MASK MEETS A WITHHELD NAME IN THE SPELLING THE
--       DOOR'S LABEL WRITES IT: public._gallery_door_spelt_names(text[]) NEW (the names, then each with '_' written as ' '
--       where that differs; closed to every client role, immutable, search path `public, pg_temp`), made once in each of
--       (6)'s root, (15) and the one rule (10) and handed there to the mask and the ids' decision alike; a row's drop by
--       name, the log's mask and the tile columns read the names as before. A town whose withheld names hold no '_' is
--       served as before. Client twin: publicSafe.js :: doorSpeltNames, in publicVeilPass, toPublicSafe's revealed person
--       and unseenCaptureIds.js :: oneRuleAt.
--   (20) (SERVER-VEIL 30, the chair's ruling on ROW T) A TIE WITH A WITHHELD END IS WITHHELD WHOLE: (6)'s root, where CL-5
--       cut such a tie's sentences and CL-5b the lead's prose, leaves the tie out of `relationships` and the lead out of the
--       record; every other tie is served as before. Reveal DM serves them whole, as before. Client twin: publicSafe.js ::
--       publicVeilPass.
--   (21) (SERVER-VEIL 30, the owner's word of 2026-12-14, N-121 point 1 (a)) THE SECOND EXCEPTION TO THE EXISTENCE FLOOR: A
--       TIE OF DEBT OR OF LEVERAGE, AND EVERY TIE'S LINE OF TENSION, REACH NO READER BY DEFAULT, ON EVERY ROAD; EACH COMES
--       BACK WHOLE WHEN THE MAKER LIFTS IT, TIE BY TIE. public._gallery_veil_fields reads the default set's two ties' rows on
--       every share, marked or not, beside part B's; a tie of that class named by a card address leaves whole, with the lead
--       where the lead is that tie; a card address on any other tie reads as its depth. No grant, signature, rights or
--       search path moves; no stored shape is added. Client twin: unseenCaptureIds.js :: veilFieldsOf; the page:
--       galleryVeil.js :: defaultVeilFor, isHideable, resolveVeil and applyVeil.
--   (22) (PLAYERS GAIN BUILD 2, N-126 point 3 (f)) THE LINES' HIDES AT SERVE TIME: A LINE THE SHARE HIDES REACHES NO
--       READER'S RECORD. public._gallery_veil_kinds() gains the npc kind's two part names `roots` and `bond` (no card key);
--       public._gallery_veil_fields withholds from the stamp's site `people:lines` each line whose card's part is hidden, and
--       a bond's line where the part of any card it names is hidden (D-PAIR). Their bodies alone move: no grant, signature,
--       rights or search path; no stored shape is added. Client twin: unseenCaptureIds.js :: veilFieldsOf; the page:
--       galleryVeil.js :: CARD_KINDS and applyVeil, with peopleLines.js.
-- NOTHING ELSE: no table, column, policy, row or stored data, no grant but (8) and no revoke but those named; every reader of the sanitizer, of the log's
--   projection and of the tile rows stands as it is and calls the bodies above.
-- APPLYING THIS FILE IS THE OWNER'S HAND, at the deploy: `supabase db push` (after 205..216).
-- Depends on: 214 (the sanitizer's body), 216 (the log's helpers), 147 (the tile rows' body), 212 (their grant posture),
--   089 and 130 (the checker), 091 (the guard and its trigger), 092, 093 and 204 (the per-member reveal).
-- Re-runnable (`create or replace`, no signature change; the revokes and the grant are idempotent).
-- @rollback: re-apply 214's body of _gallery_sanitize_public_json and 216's bodies of _gallery_hidden_power_names,
--   _gallery_mask_strings and _gallery_public_chronicle_json verbatim, then drop function if exists
--   public._gallery_mask_text(text, text[]); drop function if exists public._gallery_power_name(jsonb);
--   drop function if exists public._gallery_js_number_text(numeric);
--   drop function if exists public._gallery_fold_case(text); drop function if exists public._gallery_unwrap_unkept_refs(text, text[]);
--   drop function if exists public._gallery_kept_entity_ids(jsonb); drop function if exists public._gallery_entity_text(jsonb, text[]);
--   drop function if exists public._gallery_entity_slug(text); and re-apply 147's body of _gallery_public_tile_rows verbatim
--   (with 212's revoke).
--   (10), (11): re-apply 216's body of get_gallery_dossier and 215's body of _party_link_served verbatim, then drop
--   function if exists public._gallery_unseen_veil_addresses(jsonb, jsonb, jsonb), public._gallery_veil_cards(jsonb),
--   public._gallery_veil_card_id(text, jsonb), public._gallery_js_or(jsonb, text[]), public._gallery_js_text(jsonb, text),
--   public._gallery_unseen_capture_ids(jsonb, text[], jsonb), public._gallery_unseen_capture_id(text, text[]),
--   public._gallery_unseen_minted_id(text, text[]), public._gallery_minted_key(text), public._gallery_stable_part(text) (after
--   the bodies above that call them).
--   (12): re-apply this file's (11) bodies without their calls of public._gallery_unseen_powers, then drop function if
--   exists public._gallery_unseen_powers(jsonb, jsonb).
--   (13): re-apply 129's body of _gallery_dm_full_json verbatim, and this file's (3), (6) and (12) bodies without their
--   lines marked (13).
--   (15): re-apply this file's (11) and (14) bodies without their lines marked (15), then drop function if exists
--   public._gallery_dm_full_unseen(jsonb).
--   (17): re-apply 216's body of get_gallery_map verbatim, and this file's (11) bodies without their lines marked (17), then
--   drop function if exists public._gallery_veil_fields(jsonb, jsonb, jsonb, boolean), public._gallery_veil_kinds().
--   (16): re-apply this file's (10) body and _gallery_veil_card_id without their lines marked (16), then drop function if
--   exists public._gallery_event_legacy_id(jsonb, boolean).
--   (22): re-apply this file's bodies of _gallery_veil_kinds and _gallery_veil_fields without the parts marked (22) (the two
--   part names `roots` and `bond`, and the block of the lines' hides).
--   Nothing is destroyed on reversal: no function holds state and no row was written.
--   (8) and (9): none (a revoke stands; no client calls them), and do NOT revoke (8)'s grant on reversal: on a hosted project the same grant stood before this file by the
--   default privileges, and a revoke would refuse every owner's save of a map.
-- Guarded by: tests/security/hiddenPowerAnyCase.pglite.test.js (the chain as anon beside 216; the client twin),
--   tests/security/hiddenPowerAnyCaseOnHistoryTab.test.jsx (the players' page on the served road),
--   tests/security/savedMapsGuardGrant.pglite.test.js (the owner's save on a chain with the hosted defaults and without).
--   tests/security/servedReadCost.pglite.test.js (L: the mask's and the names helper's calls of each served read, read from
--   the chain).
--   tests/security/servedVeilHelperGrants.pglite.test.js (K: the direct calls as a visitor and as a signed-in user).
--   tests/security/servedRefsKept.pglite.test.js (H: the narrated share's roads; the pattern, the slug, the kept ids and
--   the rewrite, client against chain).
--   tests/security/capturedHiddenPowerIds.pglite.test.jsx ((10), (11): the roads, the production door, the maker's row, the
--   hard names against the chain without (10), and the twin).
--   tests/security/servedVeilAddresses.pglite.test.jsx ((10)'s hides, SERVER-VEIL 15: no address of a card the page does
--   not draw, the hides hold on every road the maker took, the page the same with and without an entry left out, the
--   maker's row, the hard names, each served card's id as the page's, and the twin).
--   tests/security/servedHeldCopies.pglite.test.jsx ((12), SERVER-VEIL 16: a frozen copy and a narrated copy taken before the
--   hide, both roads and the production door, beside their controls; the maker's row; a town that hides nothing; the twin).
--   tests/security/servedStaleAddresses.pglite.test.jsx ((10), SERVER-VEIL 17: a maker's hides written before the town
--   changed, both roads and the production door, beside their controls; the page the same; a town that hides nothing and
--   the maker's row; the twin).
--   tests/security/servedFormerNames.pglite.test.jsx ((13), SERVER-VEIL 18: a power renamed by the maker's own writers,
--   then hidden; every road, held copies, Reveal DM and the production door; the record that carries no earlier name;
--   the stored row; the writers; the twin).
--   tests/security/servedVeilWhole.pglite.test.jsx (SERVER-VEIL 19 and 20: R1, R2 FROZEN, R3 NARRATED, R13, each on every
--   road and the production door beside its control; SERVER-VEIL 29, (19): the block 'THE POWERS' WANTS'; (19b): the block 'THE DOOR'S SPELLING'; SERVER-VEIL 30, (20): the block
--   'ROW T'; (21): the block 'UNIT 2').
-- ════════════════════════════════════════════════════════════════════════════

-- ── (1), (2): the fold and the one text mask ──────────────────────────────────

create or replace function public._gallery_fold_case(t text)
returns text
language sql
immutable
set search_path = public, pg_temp
as $$
  -- a text of Basic Latin alone takes the table's 26 Basic Latin letters (the same answer, sooner); the table between the
  -- markers is written by scripts/generate-case-fold-table.mjs and is the client's CASE_FOLD, character for character
  select case when t ~ '[^\x01-\x7f]'
              then translate(t, -- <case-fold-table>
                -- Unicode 17.0 (read from node v22.23.5, ICU 78.3): 1459 entries. GENERATED by scripts/generate-case-fold-table.mjs.
                'ABCDEFGHIJKLMNOPQRSTUVWXYZÀÁÂÃÄÅÆÇÈÉÊËÌÍÎÏÐÑÒÓÔÕÖØÙÚÛÜÝÞĀĂĄĆĈĊČĎĐĒĔĖĘĚĜĞĠĢĤĦĨĪĬĮİıĲĴĶĹĻĽĿŁŃŅŇŊŌŎŐŒŔŖŘŚŜŞŠŢŤŦŨŪŬŮŰŲŴŶŸŹŻŽƁƂƄƆƇƉƊƋƎƏƐƑƓƔƖƗƘƜƝƟƠƢƤƦƧƩƬƮƯƱƲƳƵƷƸƼǄǅǇǈǊǋǍǏǑǓǕǗǙǛǞǠǢǤǦǨǪǬǮǱǲǴǶǷǸǺǼǾȀȂȄȆȈȊȌȎȐȒȔȖȘȚȜȞȠȢȤȦȨȪȬȮȰȲȺȻȽȾɁɃɄɅɆɈɊɌɎͰͲͶͿΆΈΉΊΌΎΏΑΒΓΔΕΖΗΘΙΚΛΜΝΞΟΠΡΣΤΥΦΧΨΩΪΫςϏϘϚϜϞϠϢϤϦϨϪϬϮϷϹϺϽϾϿЀЁЂЃЄЅІЇЈЉЊЋЌЍЎЏАБВГДЕЖЗИЙКЛМНОПРСТУФХЦЧШЩЪЫЬЭЮЯѠѢѤѦѨѪѬѮѰѲѴѶѸѺѼѾҀҊҌҎҐҒҔҖҘҚҜҞҠҢҤҦҨҪҬҮҰҲҴҶҸҺҼҾӀӁӃӅӇӉӋӍӐӒӔӖӘӚӜӞӠӢӤӦӨӪӬӮӰӲӴӶӸӺӼӾԀԂԄԆԈԊԌԎԐԒԔԖԘԚԜԞԠԢԤԦԨԪԬԮԱԲԳԴԵԶԷԸԹԺԻԼԽԾԿՀՁՂՃՄՅՆՇՈՉՊՋՌՍՎՏՐՑՒՓՔՕՖႠႡႢႣႤႥႦႧႨႩႪႫႬႭႮႯႰႱႲႳႴႵႶႷႸႹႺႻႼႽႾႿჀჁჂჃჄჅჇჍᎠᎡᎢᎣᎤᎥᎦᎧᎨᎩᎪᎫᎬᎭᎮᎯᎰᎱᎲᎳᎴᎵᎶᎷᎸᎹᎺᎻᎼᎽᎾᎿᏀᏁᏂᏃᏄᏅᏆᏇᏈᏉᏊᏋᏌᏍᏎᏏᏐᏑᏒᏓᏔᏕᏖᏗᏘᏙᏚᏛᏜᏝᏞᏟᏠᏡᏢᏣᏤᏥᏦᏧᏨᏩᏪᏫᏬᏭᏮᏯᏰᏱᏲᏳᏴᏵᲉᲐᲑᲒᲓᲔᲕᲖᲗᲘᲙᲚᲛᲜᲝᲞᲟᲠᲡᲢᲣᲤᲥᲦᲧᲨᲩᲪᲫᲬᲭᲮᲯᲰᲱᲲᲳᲴᲵᲶᲷᲸᲹᲺᲽᲾᲿḀḂḄḆḈḊḌḎḐḒḔḖḘḚḜḞḠḢḤḦḨḪḬḮḰḲḴḶḸḺḼḾṀṂṄṆṈṊṌṎṐṒṔṖṘṚṜṞṠṢṤṦṨṪṬṮṰṲṴṶṸṺṼṾẀẂẄẆẈẊẌẎẐẒẔẞẠẢẤẦẨẪẬẮẰẲẴẶẸẺẼẾỀỂỄỆỈỊỌỎỐỒỔỖỘỚỜỞỠỢỤỦỨỪỬỮỰỲỴỶỸỺỼỾἈἉἊἋἌἍἎἏἘἙἚἛἜἝἨἩἪἫἬἭἮἯἸἹἺἻἼἽἾἿὈὉὊὋὌὍὙὛὝὟὨὩὪὫὬὭὮὯᾸᾹᾺΆῈΈῊΉῘῙῚΊῨῩῪΎῬῸΌῺΏℲⅠⅡⅢⅣⅤⅥⅦⅧⅨⅩⅪⅫⅬⅭⅮⅯↃⒶⒷⒸⒹⒺⒻⒼⒽⒾⒿⓀⓁⓂⓃⓄⓅⓆⓇⓈⓉⓊⓋⓌⓍⓎⓏⰀⰁⰂⰃⰄⰅⰆⰇⰈⰉⰊⰋⰌⰍⰎⰏⰐⰑⰒⰓⰔⰕⰖⰗⰘⰙⰚⰛⰜⰝⰞⰟⰠⰡⰢⰣⰤⰥⰦⰧⰨⰩⰪⰫⰬⰭⰮⰯⱠⱢⱣⱤⱧⱩⱫⱭⱮⱯⱰⱲⱵⱾⱿⲀⲂⲄⲆⲈⲊⲌⲎⲐⲒⲔⲖⲘⲚⲜⲞⲠⲢⲤⲦⲨⲪⲬⲮⲰⲲⲴⲶⲸⲺⲼⲾⳀⳂⳄⳆⳈⳊⳌⳎⳐⳒⳔⳖⳘⳚⳜⳞⳠⳢⳫⳭⳲꙀꙂꙄꙆꙈꙊꙌꙎꙐꙒꙔꙖꙘꙚꙜꙞꙠꙢꙤꙦꙨꙪꙬꚀꚂꚄꚆꚈꚊꚌꚎꚐꚒꚔꚖꚘꚚꜢꜤꜦꜨꜪꜬꜮꜲꜴꜶꜸꜺꜼꜾꝀꝂꝄꝆꝈꝊꝌꝎꝐꝒꝔꝖꝘꝚꝜꝞꝠꝢꝤꝦꝨꝪꝬꝮꝹꝻꝽꝾꞀꞂꞄꞆꞋꞍꞐꞒꞖꞘꞚꞜꞞꞠꞢꞤꞦꞨꞪꞫꞬꞭꞮꞰꞱꞲꞳꞴꞶꞸꞺꞼꞾꟀꟂꟄꟅꟆꟇꟉꟋꟌ꟎Ꟑ꟒꟔ꟖꟘꟚꟜꟵＡＢＣＤＥＦＧＨＩＪＫＬＭＮＯＰＱＲＳＴＵＶＷＸＹＺ𐐀𐐁𐐂𐐃𐐄𐐅𐐆𐐇𐐈𐐉𐐊𐐋𐐌𐐍𐐎𐐏𐐐𐐑𐐒𐐓𐐔𐐕𐐖𐐗𐐘𐐙𐐚𐐛𐐜𐐝𐐞𐐟𐐠𐐡𐐢𐐣𐐤𐐥𐐦𐐧𐒰𐒱𐒲𐒳𐒴𐒵𐒶𐒷𐒸𐒹𐒺𐒻𐒼𐒽𐒾𐒿𐓀𐓁𐓂𐓃𐓄𐓅𐓆𐓇𐓈𐓉𐓊𐓋𐓌𐓍𐓎𐓏𐓐𐓑𐓒𐓓𐕰𐕱𐕲𐕳𐕴𐕵𐕶𐕷𐕸𐕹𐕺𐕼𐕽𐕾𐕿𐖀𐖁𐖂𐖃𐖄𐖅𐖆𐖇𐖈𐖉𐖊𐖌𐖍𐖎𐖏𐖐𐖑𐖒𐖔𐖕𐲀𐲁𐲂𐲃𐲄𐲅𐲆𐲇𐲈𐲉𐲊𐲋𐲌𐲍𐲎𐲏𐲐𐲑𐲒𐲓𐲔𐲕𐲖𐲗𐲘𐲙𐲚𐲛𐲜𐲝𐲞𐲟𐲠𐲡𐲢𐲣𐲤𐲥𐲦𐲧𐲨𐲩𐲪𐲫𐲬𐲭𐲮𐲯𐲰𐲱𐲲𐵐𐵑𐵒𐵓𐵔𐵕𐵖𐵗𐵘𐵙𐵚𐵛𐵜𐵝𐵞𐵟𐵠𐵡𐵢𐵣𐵤𐵥𑢠𑢡𑢢𑢣𑢤𑢥𑢦𑢧𑢨𑢩𑢪𑢫𑢬𑢭𑢮𑢯𑢰𑢱𑢲𑢳𑢴𑢵𑢶𑢷𑢸𑢹𑢺𑢻𑢼𑢽𑢾𑢿𖹀𖹁𖹂𖹃𖹄𖹅𖹆𖹇𖹈𖹉𖹊𖹋𖹌𖹍𖹎𖹏𖹐𖹑𖹒𖹓𖹔𖹕𖹖𖹗𖹘𖹙𖹚𖹛𖹜𖹝𖹞𖹟𖺠𖺡𖺢𖺣𖺤𖺥𖺦𖺧𖺨𖺩𖺪𖺫𖺬𖺭𖺮𖺯𖺰𖺱𖺲𖺳𖺴𖺵𖺶𖺷𖺸𞤀𞤁𞤂𞤃𞤄𞤅𞤆𞤇𞤈𞤉𞤊𞤋𞤌𞤍𞤎𞤏𞤐𞤑𞤒𞤓𞤔𞤕𞤖𞤗𞤘𞤙𞤚𞤛𞤜𞤝𞤞𞤟𞤠𞤡',
                'abcdefghijklmnopqrstuvwxyzàáâãäåæçèéêëìíîïðñòóôõöøùúûüýþāăąćĉċčďđēĕėęěĝğġģĥħĩīĭįiiĳĵķĺļľŀłńņňŋōŏőœŕŗřśŝşšţťŧũūŭůűųŵŷÿźżžɓƃƅɔƈɖɗƌǝəɛƒɠɣɩɨƙɯɲɵơƣƥʀƨʃƭʈưʊʋƴƶʒƹƽǆǆǉǉǌǌǎǐǒǔǖǘǚǜǟǡǣǥǧǩǫǭǯǳǳǵƕƿǹǻǽǿȁȃȅȇȉȋȍȏȑȓȕȗșțȝȟƞȣȥȧȩȫȭȯȱȳⱥȼƚⱦɂƀʉʌɇɉɋɍɏͱͳͷϳάέήίόύώαβγδεζηθικλμνξοπρστυφχψωϊϋσϗϙϛϝϟϡϣϥϧϩϫϭϯϸϲϻͻͼͽѐёђѓєѕіїјљњћќѝўџабвгдежзийклмнопрстуфхцчшщъыьэюяѡѣѥѧѩѫѭѯѱѳѵѷѹѻѽѿҁҋҍҏґғҕҗҙқҝҟҡңҥҧҩҫҭүұҳҵҷҹһҽҿӏӂӄӆӈӊӌӎӑӓӕӗәӛӝӟӡӣӥӧөӫӭӯӱӳӵӷӹӻӽӿԁԃԅԇԉԋԍԏԑԓԕԗԙԛԝԟԡԣԥԧԩԫԭԯաբգդեզէըթժիլխծկհձղճմյնշոչպջռսվտրցւփքօֆⴀⴁⴂⴃⴄⴅⴆⴇⴈⴉⴊⴋⴌⴍⴎⴏⴐⴑⴒⴓⴔⴕⴖⴗⴘⴙⴚⴛⴜⴝⴞⴟⴠⴡⴢⴣⴤⴥⴧⴭꭰꭱꭲꭳꭴꭵꭶꭷꭸꭹꭺꭻꭼꭽꭾꭿꮀꮁꮂꮃꮄꮅꮆꮇꮈꮉꮊꮋꮌꮍꮎꮏꮐꮑꮒꮓꮔꮕꮖꮗꮘꮙꮚꮛꮜꮝꮞꮟꮠꮡꮢꮣꮤꮥꮦꮧꮨꮩꮪꮫꮬꮭꮮꮯꮰꮱꮲꮳꮴꮵꮶꮷꮸꮹꮺꮻꮼꮽꮾꮿᏸᏹᏺᏻᏼᏽᲊაბგდევზთიკლმნოპჟრსტუფქღყშჩცძწჭხჯჰჱჲჳჴჵჶჷჸჹჺჽჾჿḁḃḅḇḉḋḍḏḑḓḕḗḙḛḝḟḡḣḥḧḩḫḭḯḱḳḵḷḹḻḽḿṁṃṅṇṉṋṍṏṑṓṕṗṙṛṝṟṡṣṥṧṩṫṭṯṱṳṵṷṹṻṽṿẁẃẅẇẉẋẍẏẑẓẕßạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹỻỽỿἀἁἂἃἄἅἆἇἐἑἒἓἔἕἠἡἢἣἤἥἦἧἰἱἲἳἴἵἶἷὀὁὂὃὄὅὑὓὕὗὠὡὢὣὤὥὦὧᾰᾱὰάὲέὴήῐῑὶίῠῡὺύῥὸόὼώⅎⅰⅱⅲⅳⅴⅵⅶⅷⅸⅹⅺⅻⅼⅽⅾⅿↄⓐⓑⓒⓓⓔⓕⓖⓗⓘⓙⓚⓛⓜⓝⓞⓟⓠⓡⓢⓣⓤⓥⓦⓧⓨⓩⰰⰱⰲⰳⰴⰵⰶⰷⰸⰹⰺⰻⰼⰽⰾⰿⱀⱁⱂⱃⱄⱅⱆⱇⱈⱉⱊⱋⱌⱍⱎⱏⱐⱑⱒⱓⱔⱕⱖⱗⱘⱙⱚⱛⱜⱝⱞⱟⱡɫᵽɽⱨⱪⱬɑɱɐɒⱳⱶȿɀⲁⲃⲅⲇⲉⲋⲍⲏⲑⲓⲕⲗⲙⲛⲝⲟⲡⲣⲥⲧⲩⲫⲭⲯⲱⲳⲵⲷⲹⲻⲽⲿⳁⳃⳅⳇⳉⳋⳍⳏⳑⳓⳕⳗⳙⳛⳝⳟⳡⳣⳬⳮⳳꙁꙃꙅꙇꙉꙋꙍꙏꙑꙓꙕꙗꙙꙛꙝꙟꙡꙣꙥꙧꙩꙫꙭꚁꚃꚅꚇꚉꚋꚍꚏꚑꚓꚕꚗꚙꚛꜣꜥꜧꜩꜫꜭꜯꜳꜵꜷꜹꜻꜽꜿꝁꝃꝅꝇꝉꝋꝍꝏꝑꝓꝕꝗꝙꝛꝝꝟꝡꝣꝥꝧꝩꝫꝭꝯꝺꝼᵹꝿꞁꞃꞅꞇꞌɥꞑꞓꞗꞙꞛꞝꞟꞡꞣꞥꞧꞩɦɜɡɬɪʞʇʝꭓꞵꞷꞹꞻꞽꞿꟁꟃꞔʂᶎꟈꟊɤꟍ꟏ꟑꟓꟕꟗꟙꟛƛꟶａｂｃｄｅｆｇｈｉｊｋｌｍｎｏｐｑｒｓｔｕｖｗｘｙｚ𐐨𐐩𐐪𐐫𐐬𐐭𐐮𐐯𐐰𐐱𐐲𐐳𐐴𐐵𐐶𐐷𐐸𐐹𐐺𐐻𐐼𐐽𐐾𐐿𐑀𐑁𐑂𐑃𐑄𐑅𐑆𐑇𐑈𐑉𐑊𐑋𐑌𐑍𐑎𐑏𐓘𐓙𐓚𐓛𐓜𐓝𐓞𐓟𐓠𐓡𐓢𐓣𐓤𐓥𐓦𐓧𐓨𐓩𐓪𐓫𐓬𐓭𐓮𐓯𐓰𐓱𐓲𐓳𐓴𐓵𐓶𐓷𐓸𐓹𐓺𐓻𐖗𐖘𐖙𐖚𐖛𐖜𐖝𐖞𐖟𐖠𐖡𐖣𐖤𐖥𐖦𐖧𐖨𐖩𐖪𐖫𐖬𐖭𐖮𐖯𐖰𐖱𐖳𐖴𐖵𐖶𐖷𐖸𐖹𐖻𐖼𐳀𐳁𐳂𐳃𐳄𐳅𐳆𐳇𐳈𐳉𐳊𐳋𐳌𐳍𐳎𐳏𐳐𐳑𐳒𐳓𐳔𐳕𐳖𐳗𐳘𐳙𐳚𐳛𐳜𐳝𐳞𐳟𐳠𐳡𐳢𐳣𐳤𐳥𐳦𐳧𐳨𐳩𐳪𐳫𐳬𐳭𐳮𐳯𐳰𐳱𐳲𐵰𐵱𐵲𐵳𐵴𐵵𐵶𐵷𐵸𐵹𐵺𐵻𐵼𐵽𐵾𐵿𐶀𐶁𐶂𐶃𐶄𐶅𑣀𑣁𑣂𑣃𑣄𑣅𑣆𑣇𑣈𑣉𑣊𑣋𑣌𑣍𑣎𑣏𑣐𑣑𑣒𑣓𑣔𑣕𑣖𑣗𑣘𑣙𑣚𑣛𑣜𑣝𑣞𑣟𖹠𖹡𖹢𖹣𖹤𖹥𖹦𖹧𖹨𖹩𖹪𖹫𖹬𖹭𖹮𖹯𖹰𖹱𖹲𖹳𖹴𖹵𖹶𖹷𖹸𖹹𖹺𖹻𖹼𖹽𖹾𖹿𖺻𖺼𖺽𖺾𖺿𖻀𖻁𖻂𖻃𖻄𖻅𖻆𖻇𖻈𖻉𖻊𖻋𖻌𖻍𖻎𖻏𖻐𖻑𖻒𖻓𞤢𞤣𞤤𞤥𞤦𞤧𞤨𞤩𞤪𞤫𞤬𞤭𞤮𞤯𞤰𞤱𞤲𞤳𞤴𞤵𞤶𞤷𞤸𞤹𞤺𞤻𞤼𞤽𞤾𞤿𞥀𞥁𞥂𞥃'
                -- </case-fold-table>
                )
              else translate(t, 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'abcdefghijklmnopqrstuvwxyz') end;
$$;

revoke execute on function public._gallery_fold_case(text) from public, anon, authenticated;

comment on function public._gallery_fold_case(text) is
  '217: a letter folded to its lower case, one code point to one, by one committed table (every one-to-one case pair of every plane at Unicode 17.0, and the named one-way entries; the client twin: publicSafe.js CASE_FOLD).';

create or replace function public._gallery_mask_text(t text, names text[])
returns text
language plpgsql
immutable
set search_path = public, pg_temp
as $$
declare
  nm text;
  needle text;
  hay text;
  out_t text;
  out_h text;
  pos integer;
  n integer;
begin
  if t is null or coalesce(array_length(names, 1), 0) = 0 then
    return t;
  end if;
  -- the text folded once; it stays the fold of the text as each name is masked (the phrase is its own fold)
  hay := public._gallery_fold_case(t);
  for nm in select u.n from unnest(names) as u(n)
             where u.n is not null and u.n <> ''
             order by char_length(u.n) desc, u.n collate "C" loop
    needle := public._gallery_fold_case(nm);
    pos := strpos(hay, needle);
    continue when pos = 0;
    n := char_length(nm);
    out_t := '';
    out_h := '';
    while pos > 0 loop
      out_t := out_t || left(t, pos - 1) || 'an unseen interest';
      out_h := out_h || left(hay, pos - 1) || 'an unseen interest';
      t := substr(t, pos + n);
      hay := substr(hay, pos + n);
      pos := strpos(hay, needle);
    end loop;
    t := out_t || t;
    hay := out_h || hay;
  end loop;
  return t;
end;
$$;

revoke execute on function public._gallery_mask_text(text, text[]) from public, anon, authenticated;

comment on function public._gallery_mask_text(text, text[]) is
  '217: a text with each name masked in any letter case (longest first, then by code point; folded by _gallery_fold_case) by ''an unseen interest'' (the client twin: publicSafe.js maskText).';

-- ── (2a): a stored number's text, as JavaScript prints it ─────────────────────

create or replace function public._gallery_js_number_text(n numeric)
returns text
language plpgsql
immutable
set search_path = public, pg_temp
as $$
declare
  x double precision;
  t text;
  d text;
  c text;
  k integer;
  p integer;
  q integer;
  sign text := '';
  b bytea;
  eb integer;
  e2 integer;
  m numeric;
  lo text;
  hi text;
  r text;
  lo_ok boolean;
  hi_ok boolean;
begin
  if n is null then
    return '';
  end if;
  begin
    x := n::float8;
  exception when others then
    -- past the double range: JavaScript reads an overflow as Infinity (no number) and an underflow as 0
    return case when abs(n) < 1 then '0' else '' end;
  end;
  if x = 0 then
    return '0';
  end if;
  if n < 0 then
    sign := '-';
  end if;
  -- the stored decimal's own digits d, its value 0.d times ten to the p (leading zeros move the point; trailing ones go)
  t := abs(n)::text;
  d := replace(t, '.', '');
  p := char_length(split_part(t, '.', 1));
  while char_length(d) > 1 and left(d, 1) = '0' loop
    d := substr(d, 2);
    p := p - 1;
  end loop;
  d := rtrim(d, '0');
  -- (SERVER-VEIL 22, C8) a stored decimal of more digits than a double holds (16 and more): read to its nearest double first
  -- (ties to even, as JSON.parse reads it), then that double's own exact digits; the fewest that read back as it, the closest
  -- of them (a tie to the even digit), as ECMAScript prints it. Fifteen digits or fewer read back only as themselves, but
  -- (SERVER-VEIL 24, D5) where the double is subnormal: it holds fewer digits, so it is read from its own bits as well.
  if char_length(d) > 15 or abs(x) < 2.2250738585072014e-308::float8 then
    b := float8send(abs(x));
    eb := ((get_byte(b, 0) & 127) << 4) | (get_byte(b, 1) >> 4);
    m := (get_byte(b, 1) & 15)::numeric;
    for k in 2 .. 7 loop
      m := m * 256 + get_byte(b, k);
    end loop;
    if eb > 0 then
      m := m + 4503599627370496;
    end if;
    e2 := greatest(eb, 1) - 1075;
    if e2 >= 0 then
      d := trunc(m * power(2::numeric, e2))::text;
      p := char_length(d);
    else
      d := trunc(m * power(5::numeric, -e2))::text;
      p := char_length(d) + e2;
    end if;
    d := rtrim(d, '0');
    for k in 1 .. char_length(d) loop
      if k = char_length(d) then
        c := d;
        q := p;
        exit;
      end if;
      lo := left(d, k);
      hi := (lo::numeric + 1)::text;
      r := substr(d, k + 1);
      begin
        lo_ok := (lo || 'e' || (p - k)::text)::float8 = abs(x);
      exception when others then
        lo_ok := false;
      end;
      begin
        hi_ok := (hi || 'e' || (p - k)::text)::float8 = abs(x);
      exception when others then
        hi_ok := false;
      end;
      continue when not (lo_ok or hi_ok);
      if lo_ok and hi_ok then
        lo_ok := left(r, 1) < '5' or (r = '5' and right(lo, 1) in ('0', '2', '4', '6', '8'));
      end if;
      if lo_ok then
        c := lo;
        q := p;
      else
        c := hi;
        q := p + char_length(hi) - k;
      end if;
      exit;
    end loop;
  else
  -- the fewest digits that still read back as the same double: the stored decimal rounded (half up) to k digits
  for k in 1 .. char_length(d) loop
    c := left(d, k);
    q := p;
    if substr(d, k + 1, 1) >= '5' then
      c := (c::numeric + 1)::text;
      if char_length(c) > k then
        q := q + 1;
      end if;
    end if;
    begin
      exit when (c || 'e' || (q - char_length(c))::text)::numeric::float8 = x;
    exception when others then
      null; -- a candidate past the double range reads back as no double: more digits
    end;
  end loop;
  end if;
  d := rtrim(c, '0');
  p := q;
  k := char_length(d);
  -- ECMAScript Number::toString, the four cases
  if k <= p and p <= 21 then
    return sign || d || repeat('0', p - k);
  elsif 0 < p and p <= 21 then
    return sign || left(d, p) || '.' || substr(d, p + 1);
  elsif -6 < p and p <= 0 then
    return sign || '0.' || repeat('0', -p) || d;
  end if;
  return sign || left(d, 1) || case when k > 1 then '.' || substr(d, 2) else '' end
         || 'e' || case when p - 1 >= 0 then '+' else '-' end || abs(p - 1)::text;
end;
$$;

revoke execute on function public._gallery_js_number_text(numeric) from public, anon, authenticated;

comment on function public._gallery_js_number_text(numeric) is
  '217 (SERVER-VEIL 2): a stored number''s text as JavaScript prints it: its shortest digits that read back as the same double, ECMAScript''s Number::toString (the client twin: String(n), factionRefs.js refText).';

-- ── (2b): a power row's name, the one rule (factionRefs.js :: factionDisplayNameOf) ──

create or replace function public._gallery_power_name(f jsonb)
returns text
language sql
immutable
set search_path = public, pg_temp
as $$
  -- the first non-empty of the row's `faction` and its `name`: a string trimmed by JavaScript's trim (the explicit list in
  -- the header), a number as its text, anything else empty; '' where neither names the row
  select coalesce((
    select r.t
      from (values (1, f -> 'faction'), (2, f -> 'name')) as v(k, x)
           cross join lateral (select case jsonb_typeof(v.x)
                                        when 'string' then btrim(v.x #>> '{}', E'\u0009\u000a\u000b\u000c\u000d\u0020\u00a0\u1680\u2000\u2001\u2002\u2003\u2004\u2005\u2006\u2007\u2008\u2009\u200a\u2028\u2029\u202f\u205f\u3000\ufeff')
                                        when 'number' then public._gallery_js_number_text((v.x #>> '{}')::numeric)
                                        else '' end as t) as r
     where jsonb_typeof(f) = 'object' and r.t <> ''
     order by v.k
     limit 1), '');
$$;

revoke execute on function public._gallery_power_name(jsonb) from public, anon, authenticated;

comment on function public._gallery_power_name(jsonb) is
  '217 (SERVER-VEIL 2): a power row''s name: its faction trimmed by JavaScript''s trim, else its name trimmed; a number as its text; else empty (the client twin: factionRefs.js factionDisplayNameOf).';

-- ── (3) to (5): 216's helpers, each with the one change named above ─────────

create or replace function public._gallery_hidden_power_names(value jsonb)
returns text[]
language sql
immutable
set search_path = public, pg_temp
as $$
  select coalesce(array_agg(n.nm order by char_length(n.nm) desc, n.nm collate "C"), '{}')
    from (
      -- 217 (SERVER-VEIL 2): a row's name by the one rule (_gallery_power_name); an empty name masks nothing
      select distinct public._gallery_power_name(f.row) as nm
        from jsonb_array_elements(case when jsonb_typeof(value -> 'powerStructure' -> 'factions') = 'array'
                                       then value -> 'powerStructure' -> 'factions' else '[]'::jsonb end) as f(row)
       where jsonb_typeof(f.row) = 'object' and (f.row -> 'hidden') = 'true'::jsonb
      -- 217 (13; SERVER-VEIL 18, FORMER): a name a hidden power carried before its maker renamed it is hidden with it,
      -- each entry of the row's `formerNames` read as a name is (a reference by the one rule)
      union
      select public._gallery_power_name(jsonb_build_object('faction', e.v))
        from jsonb_array_elements(case when jsonb_typeof(value -> 'powerStructure' -> 'factions') = 'array'
                                       then value -> 'powerStructure' -> 'factions' else '[]'::jsonb end) as f(row)
             cross join lateral jsonb_array_elements(case when jsonb_typeof(f.row -> 'formerNames') = 'array'
                                                          then f.row -> 'formerNames' else '[]'::jsonb end) as e(v)
       where jsonb_typeof(f.row) = 'object' and (f.row -> 'hidden') = 'true'::jsonb
    ) as n
   where n.nm <> '';
$$;

revoke execute on function public._gallery_hidden_power_names(jsonb) from public, anon, authenticated;

comment on function public._gallery_hidden_power_names(jsonb) is
  '216: the names of a record''s hidden powers (powerStructure.factions[] rows stamped hidden true; a blank name masks nothing). 217: a row''s name by _gallery_power_name (its faction trimmed, else its name trimmed; a number as its text).';

-- (19b; SERVER-VEIL 29, S5's reading) THE RECORD'S MASK MEETS A WITHHELD NAME IN THE SPELLING THE DOOR'S LABEL WRITES IT: the
-- names, then each name with '_' written as ' ' (events/mutateHelpers.js :: labelFromTarget's spelling) where that differs and
-- is no name already, once each, in the names' order. ONE list, handed to the record's mask, the cards' mask and the ids'
-- decision alike; never to a row's drop by name, never to the log's mask. Client twin: publicSafe.js :: doorSpeltNames.
create or replace function public._gallery_door_spelt_names(names text[])
returns text[]
language sql
immutable
set search_path = public, pg_temp
as $$
  select coalesce(names, '{}') || coalesce((
    select array_agg(f.d order by f.o)
      from (select replace(u.n, '_', ' ') as d, min(u.o) as o from unnest(names) with ordinality as u(n, o) group by 1) as f
     where not (f.d = any(names))), '{}');
$$;

revoke execute on function public._gallery_door_spelt_names(text[]) from public, anon, authenticated;

create or replace function public._gallery_mask_strings(value jsonb, forms text[])
returns jsonb
language plpgsql
immutable
set search_path = public, pg_temp
as $$
declare
  out jsonb := value;
  txt text;
  leaf_path text[];
  leaf_text text;
  masked text;
begin
  if value is null or coalesce(array_length(forms, 1), 0) = 0 then
    return value;
  end if;
  -- every string leaf, at any depth, by its path; a key is never touched
  for leaf_path, leaf_text in
    with recursive walk(p, v) as (
      select array[]::text[], out
      union all
      select w.p || e.k, e.v
        from walk w
        cross join lateral (
          select o.key as k, o.value as v
            from jsonb_each(case when jsonb_typeof(w.v) = 'object' then w.v else '{}'::jsonb end) as o
          union all
          select (a.ord - 1)::text, a.el
            from jsonb_array_elements(case when jsonb_typeof(w.v) = 'array' then w.v else '[]'::jsonb end)
                 with ordinality as a(el, ord)
        ) as e
    )
    select p, v #>> '{}' from walk
     where jsonb_typeof(v) = 'string'
       -- an identifier is never text to mask (the record's rule, 211 R11)
       and p[cardinality(p)] is distinct from 'id'
  loop
    -- 217 (SERVER-VEIL): each form in ANY LETTER CASE, by the one text mask
    masked := public._gallery_mask_text(leaf_text, forms);
    if masked is distinct from leaf_text then
      out := jsonb_set(out, leaf_path, to_jsonb(masked));
    end if;
  end loop;
  return out;
end;
$$;

revoke execute on function public._gallery_mask_strings(jsonb, text[]) from public, anon, authenticated;

comment on function public._gallery_mask_strings(jsonb, text[]) is
  '216: every string leaf of a value but an id, each form replaced by ''an unseen interest'' in order. 217: each form in any letter case (_gallery_mask_text).';

create or replace function public._gallery_public_chronicle_json(entries jsonb, record jsonb)
returns jsonb
language plpgsql
immutable
set search_path = public, pg_temp
as $$
declare
  hidden_names text[];
  global_forms text[];
  public_names text[];
  power_types text[] := public._gallery_power_event_types();
begin
  if jsonb_typeof(record) is distinct from 'object' or jsonb_typeof(entries) is distinct from 'array' then
    return public._gallery_chronicle_json(entries);
  end if;
  hidden_names := public._gallery_hidden_power_names(record);
  global_forms := public._gallery_mask_forms(hidden_names);
  -- the powers the public record shows: the rows the root branch keeps (not stamped hidden, not named as a hidden one)
  -- 217 (SERVER-VEIL 2): a row's name by the one rule (_gallery_power_name); a row with no name is no public power
  select coalesce(array_agg(n.nm), '{}') into public_names
    from jsonb_array_elements(case when jsonb_typeof(record -> 'powerStructure' -> 'factions') = 'array'
                                   then record -> 'powerStructure' -> 'factions' else '[]'::jsonb end) as f(row)
         cross join lateral (values (public._gallery_power_name(f.row))) as n(nm)
   where jsonb_typeof(f.row) = 'object' and n.nm <> ''
     and not coalesce((f.row -> 'hidden') = 'true'::jsonb, false)
     and not (n.nm = any(hidden_names));
  -- 032's projection, entry by entry: the same newest 50 objects, in order; (10): last, a captured hidden power's minted ids
  return public._gallery_unseen_capture_ids(coalesce((
    select jsonb_agg(public._gallery_mask_strings(public._gallery_chronicle_entry(elem.value),
             case when (elem.value #>> '{event,type}') = any(power_types)
                       and ref.nm <> ''
                       and not (ref.nm = any(public_names))
                  then public._gallery_mask_forms(hidden_names || ref.nm)
                  else global_forms end) order by elem.ord)
      from jsonb_array_elements(entries) with ordinality as elem(value, ord)
           -- SERVER-VEIL 3 (B0): the event's target is read as a power's name is (_gallery_power_name)
           cross join lateral (values (public._gallery_power_name(jsonb_build_object('faction', elem.value #> '{event,targetId}'))))
             as ref(nm)
     where elem.ord > jsonb_array_length(entries) - 50
       and jsonb_typeof(elem.value) = 'object'
  ), '[]'::jsonb), hidden_names);
end;
$$;

revoke execute on function public._gallery_public_chronicle_json(jsonb, jsonb) from public, anon, authenticated;

comment on function public._gallery_public_chronicle_json(jsonb, jsonb) is
  '216: the public chronicle (032''s projection of the event log), each entry masked with the forms of the record''s hidden powers'' names and, for a power event whose raw target names no public power, that target''s forms. A record that is not an object returns the projection unchanged. Called only inside get_gallery_dossier and get_gallery_map (both SECURITY DEFINER). 217: the public powers'' names read by _gallery_power_name.';

-- ── (H) the references a served string may carry: the ids the served record keeps, and the one token rewrite ─────────

create or replace function public._gallery_entity_slug(t text)
returns text
language sql
immutable
strict
set search_path = public, pg_temp
as $$
  -- dossier/entityLinks.js :: slugifyEntity's text, character for character: JavaScript's lower case reaches Basic Latin
  -- from two characters only (U+0130 to i and U+0307, U+212A to k), so the rest is Basic Latin's own lower case
  select coalesce(nullif(left(regexp_replace(regexp_replace(
           lower(replace(replace(coalesce(nullif(t, ''), 'unknown'), U&'\0130', U&'i\0307'), U&'\212A', 'k') collate "C"),
           '[^a-z0-9]+', '-', 'g'), '^-+|-+$', '', 'g'), 80), ''), 'unknown');
$$;

create or replace function public._gallery_entity_text(o jsonb, keys text[])
returns text
language sql
immutable
set search_path = public, pg_temp
as $$
  -- the first of the keys whose value is a JSON string that is not empty
  select (select o ->> k from unnest(keys) with ordinality as u(k, ord)
           where jsonb_typeof(o -> k) = 'string' and (o ->> k) <> '' order by ord limit 1);
$$;

create or replace function public._gallery_kept_entity_ids(rec jsonb)
returns text[]
language sql
immutable
set search_path = public, pg_temp
as $$
  select coalesce(array_agg(distinct k) filter (where k is not null), '{}'::text[]) from (
    select coalesce(public._gallery_entity_text(rec, array['id', 'refId']),
                    public._gallery_entity_slug(public._gallery_entity_text(rec, array['name']))) as k
    union all
    select coalesce(public._gallery_entity_text(n, array['id', 'refId']),
                    public._gallery_entity_slug(public._gallery_entity_text(n, array['name', 'label'])))
      from jsonb_array_elements(case when jsonb_typeof(rec -> 'npcs') = 'array' then rec -> 'npcs' else '[]'::jsonb end) as t(n)
     where jsonb_typeof(n) = 'object'
    union all
    select x
      from jsonb_array_elements(case when jsonb_typeof(rec -> 'powerStructure' -> 'factions') = 'array'
                                     then rec -> 'powerStructure' -> 'factions' else '[]'::jsonb end) as t(f)
     cross join lateral (values
       -- lib/entities.js :: factionIdFromName: the snake form (Basic Latin letters and digits, each other run one underscore)
       ('faction.' || lower(btrim(regexp_replace(public._gallery_entity_text(f, array['faction', 'name', 'label']), '[^a-zA-Z0-9]+', '_', 'g'), '_') collate "C")),
       (public._gallery_entity_text(f, array['id']))) as v(x)
     where jsonb_typeof(f) = 'object'
    union all
    select coalesce(public._gallery_entity_text(e, array['id']),
                    'neighbour.' || public._gallery_entity_slug(public._gallery_entity_text(e, array['neighbourName', 'name', 'label'])))
      from jsonb_array_elements(case when jsonb_typeof(rec -> 'neighbourNetwork') = 'array' then rec -> 'neighbourNetwork' else '[]'::jsonb end) as t(e)
     where jsonb_typeof(e) = 'object'
    union all
    select 'live_' || public._gallery_entity_text(rec -> 'neighborRelationship', array['name'])
     where jsonb_typeof(rec -> 'neighborRelationship') = 'object'
  ) as ids(k);
$$;

create or replace function public._gallery_unwrap_unkept_refs(t text, kept text[])
returns text
language plpgsql
immutable
set search_path = public, pg_temp
as $$
declare
  -- lib/entityRefTokenizer.js :: ANY_REF_PATTERN, character for character (tests pin the two)
  ref_pattern constant text := '⟦(entity|pronoun):([^|]+)\|([^⟧]+)⟧';
  m text[];
  tok text;
  pos integer;
  acc text := '';
  rest text := t;
begin
  if t is null or strpos(t, '⟦') = 0 then
    return t;
  end if;
  loop
    m := regexp_match(rest, ref_pattern);
    exit when m is null;
    -- the match's own text: its first place in the rest is where the pattern matched (the pattern's three fields end
    -- at the first separator and the first closing fence, so the same text matches wherever it stands)
    tok := '⟦' || m[1] || ':' || m[2] || '|' || m[3] || '⟧';
    pos := strpos(rest, tok);
    acc := acc || left(rest, pos - 1) || case when m[2] = any(kept) then tok else m[3] end;
    rest := substr(rest, pos + length(tok));
  end loop;
  return acc || rest;
end;
$$;

revoke execute on function public._gallery_entity_slug(text) from public, anon, authenticated;
revoke execute on function public._gallery_entity_text(jsonb, text[]) from public, anon, authenticated;
revoke execute on function public._gallery_kept_entity_ids(jsonb) from public, anon, authenticated;
revoke execute on function public._gallery_unwrap_unkept_refs(text, text[]) from public, anon, authenticated;

-- ── (10) a captured hidden power's minted ids and the maker's hides of its card ──────────────────────────────────────

create or replace function public._gallery_stable_part(t text)
returns text
language sql
immutable
strict
set search_path = public, pg_temp
as $$
  -- worldPulse/stablePart.js :: stablePart's text, character for character: _gallery_entity_slug's rule with '_' between
  select coalesce(nullif(left(regexp_replace(regexp_replace(
           lower(replace(replace(coalesce(nullif(t, ''), 'unknown'), U&'\0130', U&'i\0307'), U&'\212A', 'k') collate "C"),
           '[^a-z0-9]+', '_', 'g'), '^_+|_+$', '', 'g'), 80), ''), 'unknown');
$$;

create or replace function public._gallery_minted_key(t text)
returns text
language sql
immutable
strict
set search_path = public, pg_temp
as $$
  -- (S5) the maker's door's key of a name (events/mutateHelpers.js :: slugify, the kernel's slugify with '_' between),
  -- character for character: JavaScript's lower case, each run of anything but a to z and 0 to 9 one '_', none at either
  -- end; no cut, and a name with none of them keys as ''
  select regexp_replace(regexp_replace(
           lower(replace(replace(t, U&'\0130', U&'i\0307'), U&'\212A', 'k') collate "C"),
           '[^a-z0-9]+', '_', 'g'), '^_+|_+$', '', 'g');
$$;

create or replace function public._gallery_unseen_capture_id(id text, stable_parts text[])
returns text
language sql
immutable
set search_path = public, pg_temp
as $$
  -- an id of a capture's two forms (worldPulse/factionCapture.js: campaign.faction_capture.<faction id>.<tick> and
  -- wizard_news.<tick>.faction_capture.<faction id>), parsed whole; where the part of its faction id after the last colon
  -- is exactly the stable part of a hidden power's name, the id with that part read 'an_unseen_interest'; else null
  select case when f.fid is not null and strpos(f.fid, ':') > 0
                   and substring(f.fid from '[^:]*$') = any(stable_parts)
              then f.head || substring(f.fid from '^(.*:)') || 'an_unseen_interest' || f.tail end
    from (
      select coalesce(c[1], n[1]) as head, coalesce(c[2], n[2]) as fid, coalesce(c[3], '') as tail
        from (select regexp_match(id, '^(campaign\.faction_capture\.)(.+)(\.[^.]+)$') as c,
                     regexp_match(id, '^(wizard_news\.[^.]+\.faction_capture\.)(.+)$') as n) as m
    ) as f;
$$;

create or replace function public._gallery_unseen_minted_id(id text, stable_parts text[])
returns text
language plpgsql
immutable
set search_path = public, pg_temp
as $$
declare
  m text[];
  words text;
  part text;
begin
  -- (H5b) a house's or a power's id as the maker's screen mints it (institution.<words>, faction.<words>), parsed whole;
  -- where its words hold a hidden power's stable part, the id with each such part read 'an_unseen_interest' (longest
  -- first, then by code point); else null
  m := regexp_match(id, '^(institution\.|faction\.)(.+)$');
  if m is null then
    return null;
  end if;
  words := m[2];
  for part in select u.p from unnest(stable_parts) as u(p) order by char_length(u.p) desc, u.p collate "C" loop
    words := replace(words, part, 'an_unseen_interest');
  end loop;
  return case when words = m[2] then null else m[1] || words end;
end;
$$;

create or replace function public._gallery_unseen_capture_ids(value jsonb, hidden_names text[], before jsonb default null)
returns jsonb
language plpgsql
immutable
set search_path = public, pg_temp
as $$
declare
  out jsonb := value;
  parts text[];
  ids jsonb;
  named jsonb := '{}'::jsonb;
  leaf_path text[];
  leaf_text text;
begin
  if value is null or coalesce(array_length(hidden_names, 1), 0) = 0 then
    return value;
  end if;
  select coalesce(array_agg(public._gallery_stable_part(n)), '{}') into parts from unnest(hidden_names) as u(n);
  -- (S5) an id that is the maker's door's key of ITS OWN RECORD'S name (a house's `name`; a power's `faction`, else its
  -- `name`), read in the value as it stood before the caller's mask (`before`; the value itself where none is given), is
  -- decided once, there: it is served as the door's key of that name as served (the name masked); every other id below
  if strpos(coalesce(before, value)::text, '"institution.') > 0 or strpos(coalesce(before, value)::text, '"faction.') > 0 then
    with recursive walk(v) as (
      select coalesce(before, value)
      union all
      select e.v
        from walk w
        cross join lateral (
          select o.value as v from jsonb_each(case when jsonb_typeof(w.v) = 'object' then w.v else '{}'::jsonb end) as o
          union all
          select a.el from jsonb_array_elements(case when jsonb_typeof(w.v) = 'array' then w.v else '[]'::jsonb end) as a(el)
        ) as e
    )
    select coalesce(jsonb_object_agg(r.old, r.new), '{}'::jsonb) into named
      from (select x.old, min(x.new collate "C") as new
              from (select v ->> 'id' as old, m[1] || public._gallery_minted_key(public._gallery_mask_text(nm.n, hidden_names)) as new
                      from walk
                      cross join lateral (values (regexp_match(v ->> 'id', '^(institution\.|faction\.)(.+)$'))) as mm(m)
                      cross join lateral (values (case when m[1] = 'faction.' and jsonb_typeof(v -> 'faction') = 'string' and (v ->> 'faction') <> ''
                                                       then v ->> 'faction'
                                                       when jsonb_typeof(v -> 'name') = 'string' then v ->> 'name' end)) as nm(n)
                     where jsonb_typeof(v) = 'object' and jsonb_typeof(v -> 'id') = 'string' and m is not null
                       and nm.n is not null and m[2] = public._gallery_minted_key(nm.n)) as x
             group by x.old) as r;
  end if;
  if named = '{}'::jsonb and strpos(value::text, 'faction_capture') = 0
     and not exists (select 1 from unnest(parts) as u(p) where strpos(value::text, u.p) > 0) then
    return value;
  end if;
  -- the map: each string at a key `campaignEventId` or `id` that is a capture's id of a hidden power, and (H5b) each string
  -- at a key `id` that is a house's or a power's minted id holding a hidden power's stable part, to its new id
  with recursive walk(p, v) as (
    select array[]::text[], value
    union all
    select w.p || e.k, e.v
      from walk w
      cross join lateral (
        select o.key as k, o.value as v
          from jsonb_each(case when jsonb_typeof(w.v) = 'object' then w.v else '{}'::jsonb end) as o
        union all
        select (a.ord - 1)::text, a.el
          from jsonb_array_elements(case when jsonb_typeof(w.v) = 'array' then w.v else '[]'::jsonb end)
               with ordinality as a(el, ord)
      ) as e
  )
  select coalesce(jsonb_object_agg(x.old, x.new), '{}'::jsonb) into ids
    from (select distinct v #>> '{}' as old,
                 coalesce(public._gallery_unseen_capture_id(v #>> '{}', parts),
                          case when p[cardinality(p)] = 'id' and not (named ? (v #>> '{}'))
                               then public._gallery_unseen_minted_id(v #>> '{}', parts) end) as new
            from walk
           where jsonb_typeof(v) = 'string' and p[cardinality(p)] in ('campaignEventId', 'id')) as x
   where x.new is not null;
  -- (S5) the ids decided by their own record's name, each where its value moves
  select ids || coalesce(jsonb_object_agg(n.key, n.value), '{}'::jsonb) into ids
    from jsonb_each(named) as n where n.value <> to_jsonb(n.key);
  if ids = '{}'::jsonb then
    return value;
  end if;
  -- every string whose WHOLE value is a key of the map takes its value; no other string and no key moves
  for leaf_path, leaf_text in
    with recursive walk(p, v) as (
      select array[]::text[], value
      union all
      select w.p || e.k, e.v
        from walk w
        cross join lateral (
          select o.key as k, o.value as v
            from jsonb_each(case when jsonb_typeof(w.v) = 'object' then w.v else '{}'::jsonb end) as o
          union all
          select (a.ord - 1)::text, a.el
            from jsonb_array_elements(case when jsonb_typeof(w.v) = 'array' then w.v else '[]'::jsonb end)
                 with ordinality as a(el, ord)
        ) as e
    )
    select p, v #>> '{}' from walk where jsonb_typeof(v) = 'string' and ids ? (v #>> '{}')
  loop
    out := jsonb_set(out, leaf_path, ids -> leaf_text);
  end loop;
  return out;
end;
$$;

create or replace function public._gallery_js_text(v jsonb, sep text default ',')
returns text
language plpgsql
immutable
set search_path = public, pg_temp
as $$
begin
  -- JavaScript's String(v) of a JSON value; a list's elements joined by `sep` (Array.prototype.join: null as '')
  return case jsonb_typeof(v)
    when 'string' then v #>> '{}'
    -- (SERVER-VEIL 24, D5) a number past the double range as JavaScript's String prints it
    when 'number' then coalesce(nullif(public._gallery_js_number_text((v #>> '{}')::numeric), ''),
                                case when (v #>> '{}')::numeric > 0 then 'Infinity' else '-Infinity' end)
    when 'boolean' then v #>> '{}'
    when 'null' then 'null'
    when 'object' then '[object Object]'
    when 'array' then (select coalesce(string_agg(case when jsonb_typeof(el) = 'null' then '' else public._gallery_js_text(el, ',') end, sep order by ord), '')
                         from jsonb_array_elements(v) with ordinality as a(el, ord))
  end;
end;
$$;

create or replace function public._gallery_js_or(c jsonb, keys text[])
returns jsonb
language sql
immutable
set search_path = public, pg_temp
as $$
  -- the first of the keys whose value JavaScript reads as true (c[a] || c[b] || ...); null where none is; (SERVER-VEIL 24, D5)
  -- a number's truth is its double's, as the page parses it (a decimal that reads as zero is false)
  select (select c -> k from unnest(keys) with ordinality as u(k, ord)
           where (c -> k) is not null and (c -> k) not in ('null'::jsonb, 'false'::jsonb, '""'::jsonb)
             and not (jsonb_typeof(c -> k) = 'number' and public._gallery_js_number_text((c ->> k)::numeric) = '0')
           order by ord limit 1);
$$;

-- (16; SERVER-VEIL 20, R4) the key the page gives an event without an id or a name: entityLinks.js :: eventIdFor's last
-- branch, `event.legacy-` and FNV-1a 32 (kernel/proseHash.js :: fnv1a32, over UTF-16 code units, unsigned, base 36) of
-- JSON.stringify of stableEntityClone (an object's keys in JavaScript's order: its index keys by number, then the rest by
-- UTF-16 code units; a number as JavaScript prints it, one past the double range as the text "Infinity"; a string as
-- JSON.stringify quotes it). With `canonical` it answers that canonical text of the value itself.
create or replace function public._gallery_event_legacy_id(v jsonb, canonical boolean default false)
returns text
language plpgsql
immutable
set search_path = public, pg_temp
as $$
declare
  t text;
  i integer;
  c text;
  cp integer;
  h bigint := 2166136261;
  r text := '';
begin
  if canonical then
    case jsonb_typeof(v)
      when 'object' then
        return '{' || coalesce((
          select string_agg(public._gallery_event_legacy_id(to_jsonb(e.key), true) || ':' || public._gallery_event_legacy_id(e.value, true), ','
                            order by (e.key ~ '^(0|[1-9][0-9]{0,9})$' and e.key::bigint < 4294967295) desc,
                                     case when e.key ~ '^(0|[1-9][0-9]{0,9})$' and e.key::bigint < 4294967295 then e.key::bigint end,
                                     coalesce((select array_agg(u.x order by u.o)
                                                 from (select 2 * k.o as o, case when ascii(k.ch) < 65536 then ascii(k.ch) else 55296 + ((ascii(k.ch) - 65536) >> 10) end as x
                                                         from regexp_split_to_table(e.key, '') with ordinality as k(ch, o)
                                                       union all
                                                       select 2 * k.o + 1, 56320 + ((ascii(k.ch) - 65536) & 1023)
                                                         from regexp_split_to_table(e.key, '') with ordinality as k(ch, o)
                                                        where ascii(k.ch) >= 65536) as u), '{}'::integer[]))
            from jsonb_each(v) as e
           where e.key <> '__proto__'), '') || '}'; -- (SERVER-VEIL 22, C8) the clone drops that key, as the page's assignment does
      when 'array' then
        return '[' || coalesce((select string_agg(public._gallery_event_legacy_id(a.el, true), ',' order by a.ord)
                                  from jsonb_array_elements(v) with ordinality as a(el, ord)), '') || ']';
      when 'string' then
        t := replace(replace(v #>> '{}', '\', '\\'), '"', '\"');
        if t ~ '[\x01-\x1f]' then
          for i in 1 .. 31 loop
            t := replace(t, chr(i), case i when 8 then '\b' when 9 then '\t' when 10 then '\n' when 12 then '\f' when 13 then '\r'
                                           else '\u00' || lpad(to_hex(i), 2, '0') end);
          end loop;
        end if;
        return '"' || t || '"';
      when 'number' then
        t := public._gallery_js_number_text((v #>> '{}')::numeric);
        return case when t <> '' then t when (v #>> '{}')::numeric > 0 then '"Infinity"' else '"-Infinity"' end;
      when 'boolean' then
        return v #>> '{}';
      else
        return 'null';
    end case;
  end if;
  t := public._gallery_event_legacy_id(v, true);
  foreach c in array regexp_split_to_array(t, '') loop
    cp := ascii(c);
    if cp < 65536 then
      h := ((h # cp) * 16777619) & 4294967295;
    else
      h := ((h # (55296 + ((cp - 65536) >> 10))) * 16777619) & 4294967295;
      h := ((h # (56320 + ((cp - 65536) & 1023))) * 16777619) & 4294967295;
    end if;
  end loop;
  loop
    r := substr('0123456789abcdefghijklmnopqrstuvwxyz', (h % 36)::integer + 1, 1) || r;
    h := h / 36;
    exit when h = 0;
  end loop;
  return 'event.legacy-' || r;
end;
$$;

revoke execute on function public._gallery_event_legacy_id(jsonb, boolean) from public, anon, authenticated;

create or replace function public._gallery_veil_card_id(kind text, c jsonb)
returns text
language sql
immutable
set search_path = public, pg_temp
as $$
  -- the id the page gives a card of the kind (galleryVeil.js :: CARD_KINDS[kind].idOf, and the functions it calls); (16;
  -- SERVER-VEIL 20, R4) an event without an id or a name by the page's key of its whole value
  select case kind
    when 'npc' then coalesce(nullif(case when coalesce(c -> 'id', 'null'::jsonb) <> 'null'::jsonb then public._gallery_js_text(c -> 'id') else '' end, ''),
                             'npc.' || lower(btrim(regexp_replace(coalesce(public._gallery_js_text(public._gallery_js_or(c, array['name'])), ''),
                                                                  '[^a-zA-Z0-9]+', '_', 'g'), '_') collate "C"))
    when 'institution' then coalesce(public._gallery_js_text(public._gallery_js_or(c, array['id', 'refId'])),
                                     public._gallery_entity_slug(coalesce(public._gallery_js_text(public._gallery_js_or(c, array['name', 'label'])), 'institution')))
    when 'faction' then coalesce(
      'faction.' || lower(btrim(regexp_replace(nullif(coalesce(case when jsonb_typeof(c -> 'faction') = 'string' then nullif(c ->> 'faction', '') end,
                                                               case when jsonb_typeof(c -> 'name') = 'string' then c ->> 'name' end), ''),
                                               '[^a-zA-Z0-9]+', '_', 'g'), '_') collate "C"),
      nullif(case when jsonb_typeof(c -> 'id') = 'string' then c ->> 'id' end, ''),
      'faction.' || public._gallery_entity_slug(case jsonb_typeof(c -> 'name') when 'array' then public._gallery_js_text(c -> 'name', '-') else '' end))
    when 'event' then coalesce(nullif(case when jsonb_typeof(c -> 'id') = 'string' then c ->> 'id' end, ''),
                               'event.' || public._gallery_entity_slug(public._gallery_js_text(public._gallery_js_or(c, array['name', 'title', 'label']))),
                               public._gallery_event_legacy_id(c))
    else coalesce(nullif(case when jsonb_typeof(c -> 'id') = 'string' then c ->> 'id' end, ''),
      kind || '.' || public._gallery_entity_slug((
        select coalesce(string_agg(x, '-' order by ord), '')
          from unnest(case kind
                        when 'tension' then array[public._gallery_js_or(c, array['name', 'title', 'type'])]
                        when 'conflict' then array[c -> 'parties', c -> 'issue']
                        when 'relationship' then array[public._gallery_js_or(c, array['from', 'npc1Name']), public._gallery_js_or(c, array['to', 'npc2Name']), c -> 'type']
                      end) with ordinality as u(p, ord)
         cross join lateral (values (case jsonb_typeof(p) when 'array' then public._gallery_js_text(p, '-') when 'string' then p #>> '{}' else '' end)) as v(x)
         where x <> '')))
  end
  where kind in ('npc', 'institution', 'faction', 'event', 'tension', 'conflict', 'relationship');
$$;

create or replace function public._gallery_veil_cards(rec jsonb)
returns table (kind text, card jsonb)
language sql
immutable
set search_path = public, pg_temp
as $$
  -- every card of every kind the veil addresses, in each of the kind's homes (galleryVeil.js :: CARD_KINDS[kind].lists)
  with homes(kind, list) as (
    select 'npc', rec -> 'npcs'
    union all select 'npc', o -> 'members'
      from jsonb_array_elements(case when jsonb_typeof(rec #> '{powerStructure,factions}') = 'array' then rec #> '{powerStructure,factions}' else '[]'::jsonb end) as t(o)
     where jsonb_typeof(o) = 'object'
    union all select 'npc', o -> 'members'
      from jsonb_array_elements(case when jsonb_typeof(rec -> 'factions') = 'array' then rec -> 'factions' else '[]'::jsonb end) as t(o)
     where jsonb_typeof(o) = 'object'
    union all select 'institution', rec -> 'institutions'
    union all select 'institution', b.value
      from jsonb_each(case when jsonb_typeof(rec #> '{defenseProfile,institutions}') = 'object' then rec #> '{defenseProfile,institutions}' else '{}'::jsonb end) as b
    union all select 'faction', rec #> '{powerStructure,factions}'
    union all select 'faction', rec -> 'factions'
    union all select 'event', rec #> '{history,historicalEvents}'
    union all select 'event', rec #> '{history,eventsTimeline}'
    union all select 'tension', rec #> '{history,currentTensions}'
    union all select 'conflict', rec -> 'conflicts'
    union all select 'conflict', rec #> '{powerStructure,conflicts}'
    union all select 'relationship', rec -> 'relationships'
  )
  select h.kind, c
    from homes h
   cross join lateral jsonb_array_elements(case when jsonb_typeof(h.list) = 'array' then h.list else '[]'::jsonb end) as t(c)
   where jsonb_typeof(rec) = 'object' and jsonb_typeof(c) = 'object';
$$;

-- (SERVER-VEIL 25, F1) THE ONE RULE's body: its answer, and beside it the true ids of the cards the page draws under each id
-- (`at`), which the veil's reading of the maker's hides (18) reads; the addresses served (10) read the answer alone
create or replace function public._gallery_veil_one_rule_at(overrides jsonb, record jsonb, served jsonb)
returns jsonb
language plpgsql
immutable
set search_path = public, pg_temp
as $$
declare
  hidden_names text[];
  forms text[]; -- (19b): the names as the mask and the ids' decision read them
  kept text[];
  shown text[];
  same text[];
  cards jsonb;
  moved jsonb;
  trues text[];
  legacy text[];
  out_deltas jsonb;
  gone_keys text[];
  taken_keys jsonb;
  shared jsonb;
begin
  -- (SERVER-VEIL 17) a key is an address too: overrides that hold neither hides nor a person's key are served as they are
  if jsonb_typeof(overrides) is distinct from 'object' or jsonb_typeof(record) is distinct from 'object'
     or (jsonb_typeof(overrides #> '{$veil,deltas}') is distinct from 'array'
         and not exists (select 1 from jsonb_object_keys(overrides) as k(key) where k.key <> '$veil')) then
    return jsonb_build_object('overrides', overrides, 'at', '{}'::jsonb);
  end if;
  hidden_names := public._gallery_hidden_power_names(record);
  if coalesce(array_length(hidden_names, 1), 0) = 0 then
    return jsonb_build_object('overrides', overrides, 'at', '{}'::jsonb);
  end if;
  forms := public._gallery_door_spelt_names(hidden_names);
  -- the cards the page draws: each card's id as the page mints it from the served record (and from a served frozen copy)
  select coalesce(array_agg(distinct v.kind || ':' || v.id), '{}') into shown
    from (select c.kind, public._gallery_veil_card_id(c.kind, c.card) as id
            from (select * from public._gallery_veil_cards(served)
                  union all select * from public._gallery_veil_cards(overrides #> '{$veil,snapshot}')) as c) as v
   where v.id is not null;
  -- the ids of the entities the record keeps as (6)'s root reads them, before its mask (a row it drops is not read)
  kept := public._gallery_kept_entity_ids(jsonb_build_object(
    'id', record -> 'id', 'name', record -> 'name',
    'npcs', (select jsonb_agg(jsonb_build_object('id', n -> 'id', 'name', n -> 'name') order by ord)
               from jsonb_array_elements(case when jsonb_typeof(record -> 'npcs') = 'array' then record -> 'npcs' else '[]'::jsonb end) with ordinality as t(n, ord)
              where jsonb_typeof(n) = 'object' and (n -> 'covert') is distinct from 'true'::jsonb),
    'powerStructure', case when jsonb_typeof(record -> 'powerStructure') = 'object' and (record #> '{powerStructure,covert}') is distinct from 'true'::jsonb
      then jsonb_build_object('factions', (
        select jsonb_agg(f order by ord)
          from jsonb_array_elements(case when jsonb_typeof(record #> '{powerStructure,factions}') = 'array' then record #> '{powerStructure,factions}' else '[]'::jsonb end) with ordinality as t(f, ord)
         where jsonb_typeof(f) = 'object' and (f -> 'covert') is distinct from 'true'::jsonb and (f -> 'hidden') is distinct from 'true'::jsonb
           and not coalesce(public._gallery_power_name(f) = any(hidden_names), false))) end,
    'neighbourNetwork', (select jsonb_agg(e order by ord)
               from jsonb_array_elements(case when jsonb_typeof(record -> 'neighbourNetwork') = 'array' then record -> 'neighbourNetwork' else '[]'::jsonb end) with ordinality as t(e, ord)
              where jsonb_typeof(e) = 'object' and (e -> 'covert') is distinct from 'true'::jsonb),
    'neighborRelationship', case when jsonb_typeof(record -> 'neighborRelationship') = 'object'
      and (record #> '{neighborRelationship,covert}') is distinct from 'true'::jsonb then record -> 'neighborRelationship' end));
  -- each card of the record: its kind, its id as the page mints it from the record as stored (its true id) and from the
  -- card's words as (6)'s root serves them (each string of the card and of a list it holds, its unkept tokens unwrapped,
  -- then masked but at the key `id`; then (10)'s minted ids)
  select coalesce(jsonb_agg(jsonb_build_object('k', c.kind, 't', t.id, 's', public._gallery_veil_card_id(c.kind, w.card))), '[]'::jsonb) into cards
    from public._gallery_veil_cards(record) as c
   cross join lateral (values (public._gallery_veil_card_id(c.kind, c.card))) as t(id)
   cross join lateral (values (public._gallery_unseen_capture_ids((
     select coalesce(jsonb_object_agg(e.key, case jsonb_typeof(e.value)
              when 'string' then to_jsonb(case when e.key = 'id' then public._gallery_unwrap_unkept_refs(e.value #>> '{}', kept)
                                               else public._gallery_mask_text(public._gallery_unwrap_unkept_refs(e.value #>> '{}', kept), forms) end)
              when 'array' then (select coalesce(jsonb_agg(case when jsonb_typeof(el) = 'string'
                                                                then to_jsonb(public._gallery_mask_text(public._gallery_unwrap_unkept_refs(el #>> '{}', kept), forms))
                                                                else el end order by ord), '[]'::jsonb)
                                   from jsonb_array_elements(e.value) with ordinality as a(el, ord))
              else e.value end), '{}'::jsonb)
       from jsonb_each(c.card) as e), forms, c.card))) as w(card)
   where t.id is not null;
  select coalesce(array_agg(distinct (x ->> 'k') || ':' || (x ->> 't')), '{}') into same
    from jsonb_array_elements(cards) as x where (x ->> 's') = (x ->> 't');
  -- THE ONE RULE, for every address of a card or of a card's field: an id the page draws stands; an id that is the true id
  -- of a card the page draws under another id takes that id (nothing else of the address moves); an id that is the true id
  -- of a card the served record does not hold leaves the served copy with its whole entry; so does an id of a kind the veil
  -- addresses that names no card of the record (SERVER-VEIL 17, below); any other address stands.
  -- `moved`: each such true id (kind:id) to the id the page draws, or '' where the served record does not hold the card
  -- (a served id that a card of the record bears unchanged names that card, never a card renamed to it)
  select coalesce(jsonb_object_agg(x.kt, coalesce(x.s, '')), '{}'::jsonb) into moved
    from (select c.k || ':' || c.t as kt,
                 min(c.s collate "C") filter (where c.s <> c.t and (c.k || ':' || c.s) = any(shown) and not ((c.k || ':' || c.s) = any(same))) as s
            from jsonb_to_recordset(cards) as c(k text, t text, s text)
           where not ((c.k || ':' || c.t) = any(shown))
           group by c.k, c.t) as x;
  -- (STALE; SERVER-VEIL 17) the true ids of every card of the record: an address of a kind the veil addresses whose id is
  -- neither drawn by the page nor one of these names no card the served copy serves (a hide written before its card was
  -- renamed or removed) and leaves the served copy with its whole entry.
  select coalesce(array_agg(distinct (x ->> 'k') || ':' || (x ->> 't')), '{}') into trues
    from jsonb_array_elements(cards) as x;
  -- (16; SERVER-VEIL 20, R4) NO SERVED ADDRESS IS MINTED FROM A HIDDEN NAME, AND NONE CONFIRMS A GUESS AT ONE: an address of an
  -- event without an id or a name (the page's key of its whole value, of the record, of the served record or of a served
  -- frozen copy) leaves the served copy with its whole entry; (16)'s own function serves what such a hide hid as absent
  select coalesce(array_agg(distinct 'event:' || public._gallery_veil_card_id('event', c.card)), '{}') into legacy
    from (select * from public._gallery_veil_cards(record)
          union all select * from public._gallery_veil_cards(served)
          union all select * from public._gallery_veil_cards(overrides #> '{$veil,snapshot}')) as c
   where c.kind = 'event'
     and not coalesce(jsonb_typeof(c.card -> 'id') = 'string' and (c.card ->> 'id') <> '', false)
     and public._gallery_js_or(c.card, array['name', 'title', 'label']) is null;
  -- (SERVER-VEIL 26, G1) each card under every id the page can draw it under: its true id where that is drawn, and the id
  -- its served words mint where that is drawn; a drawn id is listed where it holds more than one true id, or a true id
  -- that the page also draws as itself
  select coalesce(jsonb_object_agg(z.kx, z.ts), '{}'::jsonb) into shared
    from (select y.k || ':' || y.x as kx, to_jsonb(array_agg(distinct y.t)) as ts
            from (select c.k, c.t, u.x
                    from jsonb_to_recordset(cards) as c(k text, t text, s text)
                   cross join lateral (select c.t as x where (c.k || ':' || c.t) = any(shown)
                                       union select c.s where (c.k || ':' || c.s) = any(shown)) as u) as y
           where y.x is not null and not (y.k = 'event' and (('event:' || y.t) = any(legacy) or ('event:' || y.x) = any(legacy)))
           group by y.k, y.x
          having count(distinct y.t) > 1 or bool_or(y.t <> y.x and (y.k || ':' || y.t) = any(shown))) as z;
  select coalesce(jsonb_agg(case when v.s is null then d
                                 when a.m[3] is null then jsonb_set(d, '{address}', to_jsonb('card:' || a.m[1] || ':' || v.s))
                                 else jsonb_set(d, '{address}', to_jsonb('field:' || a.m[1] || ':' || v.s || ':' || a.m[3])) end order by ord)
                    filter (where v.s is distinct from '' and not g.gone), '[]'::jsonb) into out_deltas
    from jsonb_array_elements(case when jsonb_typeof(overrides #> '{$veil,deltas}') = 'array' then overrides #> '{$veil,deltas}' else '[]'::jsonb end)
         with ordinality as t(d, ord)
   cross join lateral (select case when jsonb_typeof(d) = 'object' and jsonb_typeof(d -> 'address') = 'string'
                                   then coalesce(regexp_match(d ->> 'address', '^card:([^:]+):(.+)$'),
                                                 regexp_match(d ->> 'address', '^field:([^:]+):(.+):([^:]+)$')) end as m) as a
   cross join lateral (select moved ->> (a.m[1] || ':' || a.m[2]) as s) as v
   cross join lateral (select a.m is not null
                              and ((a.m[1] in ('npc', 'institution', 'faction', 'event', 'tension', 'conflict', 'relationship')
                                    and not ((a.m[1] || ':' || a.m[2]) = any(shown))
                                    and not ((a.m[1] || ':' || a.m[2]) = any(trues)))
                                   or (a.m[1] = 'event' and (a.m[1] || ':' || a.m[2]) = any(legacy))) as gone) as g;
  -- (SERVER-VEIL 17, the chair's E-67 point 6 (b)) A KEY IS AN ADDRESS, read by THE ONE RULE (SERVER-VEIL 19, R1): a key
  -- (a person's, every key but the reserved one) the page draws stands; a key whose person the page draws under another
  -- key takes that key (the smallest such key, where the key it would take is not already an entry); every other key
  -- leaves the served copy with its whole entry, a person's of the record that no road serves included; no key is minted
  -- but a key the page draws
  with ks as (
    select k.key, coalesce(moved ->> ('npc:' || k.key), '') as t
      from jsonb_object_keys(overrides) as k(key)
     where k.key <> '$veil' and not (('npc:' || k.key) = any(shown))
  ), mv as (
    select ks.key, ks.t,
           ks.t <> '' and ks.t <> '$veil' and not (overrides ? ks.t)
           and ks.key = min(ks.key collate "C") over (partition by ks.t) as takes
      from ks
  )
  select coalesce(array_agg(mv.key), '{}'), coalesce(jsonb_object_agg(mv.t, overrides -> mv.key) filter (where mv.takes), '{}'::jsonb)
    into gone_keys, taken_keys
    from mv;
  if jsonb_typeof(overrides #> '{$veil,deltas}') = 'array' and out_deltas is distinct from overrides #> '{$veil,deltas}' then
    overrides := jsonb_set(overrides, '{$veil,deltas}', out_deltas);
  end if;
  if cardinality(gone_keys) > 0 then
    overrides := (overrides - gone_keys) || taken_keys;
  end if;
  return jsonb_build_object('overrides', overrides, 'at', shared, 'shown', to_jsonb(shown));
end;
$$;

create or replace function public._gallery_veil_one_rule(overrides jsonb, record jsonb, served jsonb)
returns jsonb
language sql
immutable
set search_path = public, pg_temp
as $$
  -- THE ONE RULE (SERVER-VEIL 24 named it; SERVER-VEIL 25 moved its body to the function above, its answer unchanged)
  select case when overrides is null then null else public._gallery_veil_one_rule_at(overrides, record, served) -> 'overrides' end;
$$;

revoke execute on function public._gallery_stable_part(text) from public, anon, authenticated;
revoke execute on function public._gallery_unseen_capture_id(text, text[]) from public, anon, authenticated;
revoke execute on function public._gallery_unseen_minted_id(text, text[]) from public, anon, authenticated;
revoke execute on function public._gallery_unseen_capture_ids(jsonb, text[], jsonb) from public, anon, authenticated;
revoke execute on function public._gallery_minted_key(text) from public, anon, authenticated;
revoke execute on function public._gallery_js_text(jsonb, text) from public, anon, authenticated;
revoke execute on function public._gallery_js_or(jsonb, text[]) from public, anon, authenticated;
revoke execute on function public._gallery_veil_card_id(text, jsonb) from public, anon, authenticated;
revoke execute on function public._gallery_veil_cards(jsonb) from public, anon, authenticated;
revoke execute on function public._gallery_veil_one_rule_at(jsonb, jsonb, jsonb) from public, anon, authenticated;
revoke execute on function public._gallery_veil_one_rule(jsonb, jsonb, jsonb) from public, anon, authenticated;

-- (10) the served addresses: THE ONE RULE above (SERVER-VEIL 24 named its body `_gallery_veil_one_rule`, unchanged, so that
-- the veil's reading of the maker's hides (18) and the addresses served read one rule and can be read apart)
create or replace function public._gallery_unseen_veil_addresses(overrides jsonb, record jsonb, served jsonb)
returns jsonb
language sql
immutable
set search_path = public, pg_temp
as $$
  select public._gallery_veil_one_rule(overrides, record, served);
$$;

revoke execute on function public._gallery_unseen_veil_addresses(jsonb, jsonb, jsonb) from public, anon, authenticated;

-- (18; SERVER-VEIL 24, D2) THE MAKER'S HIDES AS THE PAGE READS THEIR ADDRESSES: each address of a hide, and each person's
-- key, that THE ONE RULE (10) moves to the id the page draws takes that id; nothing else moves and nothing leaves (the hides
-- the one rule takes off the served copy stay for the veil, which resolves an event without an id or a name by its own
-- keys). The map is the one rule's own, read off its answer, so the two never part. `snapshot` is the served frozen copy, if any.
create or replace function public._gallery_veil_drawn(overrides jsonb, record jsonb, served jsonb, snapshot jsonb)
returns jsonb
language plpgsql
immutable
set search_path = public, pg_temp
as $$
declare
  veil jsonb;
  tagged jsonb;
  drawn jsonb;
  out jsonb;
  core jsonb;
  shared jsonb;
  src jsonb;
begin
  if jsonb_typeof(overrides) is distinct from 'object' or jsonb_typeof(record) is distinct from 'object' then
    return overrides;
  end if;
  -- each person's entry tagged with its key, each hide with its place, the served frozen copy in the stored one's place
  tagged := (select coalesce(jsonb_object_agg(e.key, case when jsonb_typeof(e.value) = 'object' then e.value || jsonb_build_object('$k', e.key) else e.value end), '{}'::jsonb)
               from jsonb_each(overrides) as e where e.key <> '$veil');
  if overrides ? '$veil' then
    veil := overrides -> '$veil';
    if jsonb_typeof(veil) = 'object' then
      veil := veil - 'snapshot';
      if jsonb_typeof(snapshot) = 'object' then
        veil := veil || jsonb_build_object('snapshot', snapshot);
      end if;
      if jsonb_typeof(veil -> 'deltas') = 'array' then
        veil := jsonb_set(veil, '{deltas}', (
          select coalesce(jsonb_agg(case when jsonb_typeof(d) = 'object' then d || jsonb_build_object('$i', ord) else d end order by ord), '[]'::jsonb)
            from jsonb_array_elements(veil -> 'deltas') with ordinality as t(d, ord)));
      end if;
    end if;
    tagged := tagged || jsonb_build_object('$veil', veil);
  end if;
  core := public._gallery_veil_one_rule_at(tagged, record, served);
  drawn := core -> 'overrides';
  shared := core -> 'at';
  out := overrides;
  -- each hide the one rule kept takes the address it gave; a hide it took off keeps its own
  if jsonb_typeof(overrides #> '{$veil,deltas}') = 'array' then
    out := jsonb_set(out, '{$veil,deltas}', (
      select coalesce(jsonb_agg(case when jsonb_typeof(d) = 'object' and jsonb_typeof(n.address) = 'string' then jsonb_set(d, '{address}', n.address) else d end order by ord), '[]'::jsonb)
        from jsonb_array_elements(overrides #> '{$veil,deltas}') with ordinality as t(d, ord)
        left join lateral (select x -> 'address' as address
                             from jsonb_array_elements(case when jsonb_typeof(drawn #> '{$veil,deltas}') = 'array' then drawn #> '{$veil,deltas}' else '[]'::jsonb end) as y(x)
                            where jsonb_typeof(x) = 'object' and (x -> '$i') = to_jsonb(ord)
                            limit 1) as n on true));
  end if;
  -- each person's entry the one rule moved to the key the page draws is read under that key too
  select out || coalesce(jsonb_object_agg(e.key, overrides -> (e.value ->> '$k')), '{}'::jsonb) into out
    from jsonb_each(case when jsonb_typeof(drawn) = 'object' then drawn else '{}'::jsonb end) as e
   where e.key <> '$veil' and jsonb_typeof(e.value) = 'object' and jsonb_typeof(e.value -> '$k') = 'string'
     and (e.value ->> '$k') <> e.key and not (overrides ? e.key);
  -- (SERVER-VEIL 25, F1) A FIELD THE MAKER HID ON A CARD IS NOT SERVED, WHATEVER ROAD THE MAKER TOOK TO HIDE IT: a hide of a
  -- card (an entry that reveals nothing, a card hide, a field hide) is read at the id the page draws it under; a take-back
  -- of a card's own address is read at that address alone
  if jsonb_typeof(shared) = 'object' and shared <> '{}'::jsonb then
    -- each such true id, but the drawn id itself, to every id the page draws it under (SERVER-VEIL 26, G1)
    select coalesce(jsonb_object_agg(q.kt, q.xs), '{}'::jsonb) into src
      from (select split_part(e.key, ':', 1) || ':' || t.v as kt,
                   to_jsonb(array_agg(distinct substr(e.key, strpos(e.key, ':') + 1) collate "C" order by substr(e.key, strpos(e.key, ':') + 1) collate "C")) as xs
              from jsonb_each(shared) as e
             cross join lateral jsonb_array_elements_text(e.value) as t(v)
             where t.v <> substr(e.key, strpos(e.key, ':') + 1)
             group by 1) as q;
    if jsonb_typeof(out #> '{$veil,deltas}') = 'array' then
      out := jsonb_set(out, '{$veil,deltas}', (
        select coalesce(jsonb_agg(e.d order by s.ord, e.n)
                          filter (where (v.own and (s.d -> 'hidden') = 'false'::jsonb) is not true), '[]'::jsonb)
          from jsonb_array_elements(overrides #> '{$veil,deltas}') with ordinality as s(d, ord)
          join jsonb_array_elements(out #> '{$veil,deltas}') with ordinality as o(d, ord) on o.ord = s.ord
         cross join lateral (select case when jsonb_typeof(s.d) = 'object' and jsonb_typeof(s.d -> 'address') = 'string'
                                         then coalesce(regexp_match(s.d ->> 'address', '^card:([^:]+):(.+)$'),
                                                       regexp_match(s.d ->> 'address', '^field:([^:]+):(.+):([^:]+)$')) end as m) as a
         cross join lateral (select src -> (a.m[1] || ':' || a.m[2]) as xs,
                                    coalesce((shared -> (a.m[1] || ':' || a.m[2])) ? a.m[2], false) as own,
                                    coalesce((core -> 'shown') ? (a.m[1] || ':' || a.m[2]), false) as drawn) as v
         -- a hide at a true id is read at every id the page draws it under, and stands where the page draws the id itself
         cross join lateral (select 0::bigint as n, case when v.xs is null then o.d
                                                         when (s.d -> 'hidden') = 'true'::jsonb then case when v.drawn then o.d end
                                                         when (s.d -> 'hidden') = 'false'::jsonb then s.d
                                                         else o.d end as d
                             union all
                             select x.n, jsonb_set(s.d, '{address}', to_jsonb(case when a.m[3] is null then 'card:' || a.m[1] || ':' || x.x
                                                                                   else 'field:' || a.m[1] || ':' || x.x || ':' || a.m[3] end))
                               from jsonb_array_elements_text(case when (s.d -> 'hidden') = 'true'::jsonb then v.xs else '[]'::jsonb end)
                                    with ordinality as x(x, n)) as e
         where e.d is not null));
    end if;
    select out || coalesce(jsonb_object_agg(q.x, case when jsonb_typeof(out -> q.x) = 'object' then (out -> q.x) || '{"revealDm": false}'::jsonb
                                                      else '{"revealDm": false}'::jsonb end), '{}'::jsonb) into out
      from (select distinct x.x
              from jsonb_each(overrides) as e
             cross join lateral jsonb_array_elements_text(src -> ('npc:' || e.key)) as x(x)
             where e.key <> '$veil' and jsonb_typeof(e.value) = 'object' and (e.value -> 'revealDm') = 'false'::jsonb) as q
     where q.x <> '$veil';
  end if;
  return out;
end;
$$;

revoke execute on function public._gallery_veil_drawn(jsonb, jsonb, jsonb, jsonb) from public, anon, authenticated;

-- ── (6) the public sanitizer: 214's body, two lines of its root changed ──────────

create or replace function public._gallery_sanitize_public_json(value jsonb, path text[] default '{}')
returns jsonb
language plpgsql
immutable
set search_path = public, pg_temp
as $$
declare
  key text;
  child jsonb;
  sanitized jsonb;
  out jsonb;
  is_toplevel boolean;
  is_npc_obj boolean;
  -- 207: the card's veil bit, read once per NPC object
  house_is_object boolean;
  house_is_public boolean;
  -- 207 (second seat): the root pass's two sets, read from the ORIGINAL record
  hidden_names text[];
  veiled_ids text[];
  txt text;
  -- (H; SERVER-VEIL 10): the ids of the entities the served record keeps
  kept_ids text[];
  -- (S5): the record as it stands before the mask, which (10) reads a record's own name in
  unmasked jsonb;
  -- (19b): the names as the mask and the ids' decision read them
  mask_names text[];
  -- R5 (2026-11-10): the mask's walk — one string leaf at a time
  leaf_path text[];
  leaf_text text;
  masked text;
  -- ══ PUBLIC TOP-LEVEL ALLOWLIST ══
  -- Character-identical (order-independent) to publicSafe.js PUBLIC_TOPLEVEL_KEYS.
  -- tests/security/gallerySanitizeAllowlist.contract.test.js parses the NET-CURRENT
  -- literal and pins it to the JS twin — the drift pin. (123/128/130/142/189's list;
  -- 206 drops 'factions', the people car's retired NPC grouping; 207 leaves it as 206's.)
  public_toplevel constant text[] := array[
    'activeConditions','arrivalScene','availableServices','coherenceNotes','config',
    'conflicts','crossSettlementConflicts','dailyLife','defenseProfile','economicState',
    'economicViability','generatorVersion','history','id',
    'institutions','interSettlementRelationships','name','neighborRelationship','neighbourNetwork',
    'npcs','population','populationHistory','powerStructure','pressureSentence',
    'prominentRelationship','relationships','resourceAnalysis','schemaVersion','settlementReason',
    'simulationVersion','spatialLayout','stress','stressors','structuralSuggestions',
    'structuralViolations','thesis','tier','publicProse'
  ];
  -- Mirrors src/domain/display/publicSafe.js publicNpc() / NPC_PUBLIC_KEYS (033;
  -- 206 drops 'factionAffiliation','secondaryAffiliation', the people car's retired
  -- per-NPC faction fields).
  npc_allowed constant text[] := array[
    'id','name','role','title','category','personality','physical',
    'presentation','influence'
  ];
  -- 207: THE VEIL BIT. Character-identical to publicSafe.js NPC_HOUSE_KEYS: public on an
  -- NPC object only where its `institution` is an object with `veiled` = JSON false.
  npc_house_keys constant text[] := array['institution','memberships'];
  -- 207: character-identical to publicSafe.js NPC_HOUSE_NAMED_KEYS: stripped on an NPC
  -- object whose `institution` is an object with `veiled` true or absent (fail-closed).
  npc_house_named constant text[] := array['title','role'];
begin
  if value is null then
    return null;
  end if;

  if jsonb_typeof(value) = 'object' then
    -- The settlement ROOT is the only object reached with an empty path.
    is_toplevel := array_length(path, 1) is null;
    -- True when this object must take the NPC field allowlist: a direct element
    -- of an `npcs` array (parent key 'npcs') OR — 189 — a roster member (parent
    -- key 'members' with a 'factions' ancestor anywhere above). 206: the retired
    -- grouping `factions[].members[]` is no longer reached (its top-level key left
    -- the allowlist above); the arm is KEPT for a roster under a deeper 'factions'
    -- ancestor (powerStructure.factions[].members — no generator writes one, a DM
    -- edit or a legacy record may), fail-closed: such a member takes the SAME
    -- public reduction as npcs[].
    is_npc_obj := array_length(path, 1) is not null
              and (path[array_length(path, 1)] = 'npcs'
                   or (path[array_length(path, 1)] = 'members'
                       and 'factions' = any(path)));
    -- COVERT DROP (142, W-DOCTRINE-3 §6): an object explicitly flagged covert:true is
    -- hidden DM state (e.g. a covert corruption impairment on institutions[].impairments
    -- whose description NAMES the corrupted NPC). Drop the WHOLE object — returning null
    -- removes it from both a parent object and a parent array. Stripping only the
    -- `covert` key would leave the naming description exposed. Non-root only (a settlement
    -- root is never covert; the client covert-checks nested objects only). Mirrors
    -- publicSafe.js sanitizePublicValue.
    if not is_toplevel and (value -> 'covert') = 'true'::jsonb then
      return null;
    end if;
    -- 207: THE VEIL BIT, read (never re-derived) on an NPC object. A card with no
    -- institution RECORD — an object of kind 'house' | 'power' naming its house by `key`
    -- (or `name`), as the client's people/cardPowers.js :: cardInstitutionOf reads it — is
    -- a pre-car card, a DM's person or a malformed value, and takes npc_allowed as at 206.
    -- coalesce: an ABSENT `veiled` (or key) reads NULL, and NULL must never pass for public.
    house_is_object := coalesce(
      is_npc_obj
      and jsonb_typeof(value -> 'institution') = 'object'
      and (value -> 'institution' ->> 'kind') in ('house', 'power')
      and coalesce(nullif(value -> 'institution' ->> 'key', ''), nullif(value -> 'institution' ->> 'name', '')) is not null,
      false);
    house_is_public := coalesce(house_is_object and (value -> 'institution' -> 'veiled') = 'false'::jsonb, false);
    out := '{}'::jsonb;
    for key, child in select * from jsonb_each(value) loop
      -- TOP LEVEL: allowlist (fail closed). An unknown/future top-level key is
      -- dropped even if it misses the denylist — the whole point of the flip.
      if is_toplevel and not (key = any(public_toplevel)) then
        continue;
      end if;
      -- DEEPER LEVELS: keep the recursive DM-private denylist (defense-in-depth
      -- for private keys nested inside an allowed subtree). dm/gm use word
      -- boundaries (\m) so they match dmNotes/gm* but NOT landmarks/admin. `seed`
      -- (bare, conservative) + `_config` kill the generation seed / raw config at
      -- ANY depth — critical because `config` is allowlisted at top level, so
      -- config._seed would otherwise ride through (matches 099's denylist). 128:
      -- `latentPantheon` kills the UNREVEALED starting-pantheon channel (Phase 4
      -- premium gate) — config.latentPantheon would otherwise ride through the same
      -- allowlisted `config`. The ACTIVATED embeds carry no such key and stay.
      -- 130: the note token is NARROWED to the genuinely-private note keys
      -- (dossierNotes|tabNotes|\ynotes?\y) so public economics-attribution notes
      -- (magicFoodNote / upstreamNote / storageNote — no \y before "Note") survive,
      -- while dmNotes (\m(dm|gm)) / narrativeNotes (explicit) / a bare notes field
      -- still strip.
      if not is_toplevel and key ~* '(secret|private|\m(dm|gm)|guidance|dossierNotes|tabNotes|\ynotes?\y|plotHook|plot_hooks|hook|compass|chronicle|pinnedNpc|aiData|aiSettlement|aiDailyLife|narrativeNotes|identityMarkers|frictionPoints|connectionsMap|latentPantheon|seed|_config)' then
        continue;
      end if;
      -- NPC objects (npcs[] elements AND — 189 — roster members under a 'factions'
      -- ancestor): keep ONLY the public allowlist (033's list less 206's two keys).
      -- 207: the per-row house rule. NPC_HOUSE_KEYS ride only on a public house; a
      -- veiled (or unstamped) house's face loses its title and role too.
      if is_npc_obj and key = any(npc_house_keys) then
        if not house_is_public then
          continue;
        end if;
      elsif is_npc_obj and house_is_object and not house_is_public and key = any(npc_house_named) then
        continue;
      elsif is_npc_obj and not (key = any(npc_allowed)) then
        continue;
      end if;

      sanitized := public._gallery_sanitize_public_json(child, path || key);
      -- (19; SERVER-VEIL 29) NO READER'S RECORD CARRIES THE POWERS' WANTS: the root keeps `economicState` without them
      if is_toplevel and key = 'economicState' and jsonb_typeof(sanitized) = 'object' then
        sanitized := sanitized - 'factionWants';
      end if;
      -- 207: THE SAME LAW PER ENTRY (the chair's ruling). On a public house, a membership rides only
      -- where its OWN `veiled` is the JSON false; an entry stamped true or not stamped is dropped, and
      -- a `memberships` that is not an array is dropped whole (fail-closed). Order is kept.
      if is_npc_obj and key = 'memberships' then
        if jsonb_typeof(sanitized) is distinct from 'array' then
          continue;
        end if;
        select coalesce(jsonb_agg(entry order by ord), '[]'::jsonb) into sanitized
          from jsonb_array_elements(sanitized) with ordinality as entries(entry, ord)
         where coalesce((entry -> 'veiled') = 'false'::jsonb, false);
      end if;
      if sanitized is not null then
        out := out || jsonb_build_object(key, sanitized);
      end if;
    end loop;
    -- 214 (CLOSE 2, CL-2): 204's carries run HERE, on the projection BEFORE the root pass, so each
    -- compares like with like (a served copy with the record's own unmasked words); the root pass
    -- below then runs over their RESULT: what a carry wrote is masked, withheld or dropped as any
    -- other leaf is. The client twin: publicSafe.js :: toPublicSafe (carryCanonicalWords, then
    -- publicVeilPass).
    -- D-10a (the fifteenth chair's ruling, 2026-12-05): A CARD'S TWO TITLE HOMES FOLLOW A ROLE REWRITE, before the carries
    -- (so before any ledger is bared): where the card's own record (by id, exactly one, as the carries match) holds a role
    -- rewrite whose replaced words are its `title` or its house's title, both homes read the role's current words; a
    -- dual-hat holder's titles (neither is the replaced role) and a title the DM edited are untouched (a ledger entry
    -- that is JSON null reads as unedited). AMEND 2: the record's cards are matched in ONE grouped join, so the cost
    -- grows with the town in a straight line. The client twin: publicSafe.js :: roleTitlesFollowed.
    if is_toplevel and jsonb_typeof(out -> 'npcs') = 'array' then
      out := jsonb_set(out, '{npcs}', (
        select coalesce(jsonb_agg(
                 case when jsonb_typeof(n) = 'object' and jsonb_typeof(n -> 'role') = 'string'
                           and jsonb_typeof(m.r #> '{_userEdits,role,originalValue}') = 'string'
                           and ((m.r -> 'title') = (m.r #> '{_userEdits,role,originalValue}')
                                or (jsonb_typeof(m.r -> 'institution') = 'object' and (m.r #> '{institution,title}') = (m.r #> '{_userEdits,role,originalValue}')))
                      then (case when jsonb_typeof(n -> 'institution') = 'object' and jsonb_typeof(n #> '{institution,title}') = 'string'
                                      and not (jsonb_typeof(m.r -> '_userEdits') = 'object' and coalesce(jsonb_typeof(m.r -> '_userEdits' -> 'institution.title'), 'null') <> 'null')
                                 then jsonb_set(case when jsonb_typeof(n -> 'title') = 'string'
                                                          and not (jsonb_typeof(m.r -> '_userEdits') = 'object' and coalesce(jsonb_typeof(m.r -> '_userEdits' -> 'title'), 'null') <> 'null')
                                                     then jsonb_set(n, '{title}', n -> 'role') else n end,
                                                '{institution,title}', n -> 'role')
                                 else (case when jsonb_typeof(n -> 'title') = 'string'
                                                 and not (jsonb_typeof(m.r -> '_userEdits') = 'object' and coalesce(jsonb_typeof(m.r -> '_userEdits' -> 'title'), 'null') <> 'null')
                                            then jsonb_set(n, '{title}', n -> 'role') else n end) end)
                      else n end
                 order by ord), '[]'::jsonb)
          from jsonb_array_elements(out -> 'npcs') with ordinality as t(n, ord)
          left join (select e -> 'id' as id, min(e::text)::jsonb as r
                       from jsonb_array_elements(case when jsonb_typeof(value -> 'npcs') = 'array' then value -> 'npcs' else '[]'::jsonb end) as raw(e)
                      where jsonb_typeof(e) = 'object' and jsonb_typeof(e -> 'id') = 'string' and (e -> 'id') <> '""'::jsonb
                      group by e -> 'id' having count(*) = 1) as m on m.id = (n -> 'id')));
    end if;
    if is_toplevel then
      out := public._gallery_carry_canonical_words(out, value);
    end if;
    -- 207 (second seat): THE ROOT PASS. The hidden powers' names (each row's own stamped
    -- `hidden`) and the veiled faces' ids (each card's own bit, by the house-record test
    -- above, stamped true or absent), from the ORIGINAL record.
    if is_toplevel then
      -- 217 (SERVER-VEIL): the names by the one helper the log's mask reads (216's, re-created above: each hidden row's
      -- name by _gallery_power_name; an empty name masks nothing), so the record and the log mask the same names
      hidden_names := public._gallery_hidden_power_names(value);
      select coalesce(array_agg(n ->> 'id'), '{}') into veiled_ids
        from jsonb_array_elements(case when jsonb_typeof(value -> 'npcs') = 'array'
                                       then value -> 'npcs' else '[]'::jsonb end) as t(n)
       where jsonb_typeof(n) = 'object'
         and (n ->> 'id') is not null
         and jsonb_typeof(n -> 'institution') = 'object'
         and (n -> 'institution' ->> 'kind') in ('house', 'power')
         and coalesce(nullif(n -> 'institution' ->> 'key', ''), nullif(n -> 'institution' ->> 'name', '')) is not null
         and not coalesce((n -> 'institution' -> 'veiled') = 'false'::jsonb, false);
      -- (20; ROW T): a tie with a withheld end is withheld whole (CL-5, the fifteenth chair's ruling of 2026-12-04, cut its
      -- sentences here); every other tie is served as before
      if coalesce(array_length(veiled_ids, 1), 0) > 0 and jsonb_typeof(out -> 'relationships') = 'array' then
        out := jsonb_set(out, '{relationships}', (
          select coalesce(jsonb_agg(r order by ord), '[]'::jsonb)
            from jsonb_array_elements(out -> 'relationships') with ordinality as t(r, ord)
           where not (jsonb_typeof(r) = 'object'
                      and (coalesce((r ->> 'from') = any(veiled_ids), false) or coalesce((r ->> 'to') = any(veiled_ids), false)))));
      end if;
      -- CL-5b, (20; ROW T): the relationship the page leads with, where it has a withheld end (a veiled face's name), is
      -- withheld whole, as the tie itself is above
      if coalesce(array_length(veiled_ids, 1), 0) > 0 and jsonb_typeof(out -> 'prominentRelationship') = 'object'
         and exists (select 1 from jsonb_array_elements(case when jsonb_typeof(out -> 'npcs') = 'array' then out -> 'npcs' else '[]'::jsonb end) as t(n)
                      where jsonb_typeof(n) = 'object' and (n ->> 'id') = any(veiled_ids) and jsonb_typeof(n -> 'name') = 'string'
                        and ((n -> 'name') = (out -> 'prominentRelationship' -> 'npc1') or (n -> 'name') = (out -> 'prominentRelationship' -> 'npc2'))) then
        out := out - 'prominentRelationship';
      end if;
      -- 208 (ALLEGIANCE-CAR2, J-20): THE HALL'S HOLD IS DM-ONLY. The capture state is derived from the ruling three's
      -- HIDDEN allegiances, so the public page carries none of it: `criminalCaptureState` leaves the power structure,
      -- the governing row's `captureState` seed leaves every power row, and every relation row that carries a
      -- `captureState` or is typed 'corrupted' is DROPPED whole (never re-typed). Character for character the client's
      -- publicSafe.js :: publicVeilPass.
      if jsonb_typeof(out -> 'powerStructure') = 'object' then
        out := jsonb_set(out, '{powerStructure}', (out -> 'powerStructure') - 'criminalCaptureState');
        if jsonb_typeof(out -> 'powerStructure' -> 'factions') = 'array' then
          out := jsonb_set(out, '{powerStructure,factions}', (
            -- D-10b(i): a power the veil classes as veiled (cardVeil.js :: isVeiledPower: hidden, or criminal by its row) is
            -- served without its character word (`modifier`; `modifiers` stays: the page reads the seat's vacancy from it),
            -- and with the presence of its contested niche alone (`contestsNiche` true, never the niche's name)
            select coalesce(jsonb_agg(case when jsonb_typeof(f) <> 'object' then f
                     when coalesce((f -> 'hidden') = 'true'::jsonb, false)
                          or (jsonb_typeof(f -> 'category') = 'string' and lower((f ->> 'category') collate "C") = 'criminal') then -- ASCII folding only, as the client's toLowerCase answers
                       (case when jsonb_typeof(f -> 'contestsNiche') = 'string' and (f ->> 'contestsNiche') <> ''
                             then jsonb_set(f, '{contestsNiche}', 'true'::jsonb) else f end) - array['captureState', 'modifier', 'formerNames']
                     -- 217 (13; SERVER-VEIL 18): a power's earlier names are the veil's own bookkeeping, served on no road
                     else f - array['captureState', 'formerNames'] end order by ord), '[]'::jsonb)
              from jsonb_array_elements(out -> 'powerStructure' -> 'factions') with ordinality as t(f, ord)));
        end if;
        if jsonb_typeof(out -> 'powerStructure' -> 'factionRelationships') = 'array' then
          out := jsonb_set(out, '{powerStructure,factionRelationships}', (
            select coalesce(jsonb_agg(r order by ord), '[]'::jsonb)
              from jsonb_array_elements(out -> 'powerStructure' -> 'factionRelationships') with ordinality as t(r, ord)
             where not coalesce(jsonb_typeof(r) = 'object'
                        and ((r ? 'captureState') or (r ->> 'type') = 'corrupted'), false)));
        end if;
      end if;
      -- the hidden power's own row leaves the powers (another row naming it — a niche contest, a
      -- description — keeps its key and has the name masked below). R5 (2026-11-10): OUTSIDE the
      -- name check, so a row stamped hidden whose `faction` is missing or empty leaves too.
      if jsonb_typeof(out -> 'powerStructure' -> 'factions') = 'array' then
        out := jsonb_set(out, '{powerStructure,factions}', (
          select coalesce(jsonb_agg(f order by ord), '[]'::jsonb)
            from jsonb_array_elements(out -> 'powerStructure' -> 'factions') with ordinality as t(f, ord)
           where not coalesce(jsonb_typeof(f) = 'object'
                      and (coalesce((f -> 'hidden') = 'true'::jsonb, false)
                           or public._gallery_power_name(f) = any(hidden_names)), false))); -- 217 (SERVER-VEIL 2): a row's name by the one rule
      end if;
      -- (H; SERVER-VEIL 10) A SERVED STRING CARRIES NO REFERENCE TO A THING THE SERVED RECORD DOES NOT KEEP: after the rows
      -- the pass drops have left and before the mask, every token (lib/entityRefTokenizer.js's pattern) whose id is not
      -- an id the record keeps (_gallery_kept_entity_ids of the record as served) is rewritten to its display half, in
      -- every string value (_gallery_unwrap_unkept_refs); the display half is then masked as text below. A record with
      -- no token's fence in it reads no ids and walks nothing.
      if strpos(out::text, '⟦') > 0 then
        kept_ids := public._gallery_kept_entity_ids(out);
        for leaf_path, leaf_text in
          with recursive walk(p, v) as (
            select array[]::text[], out
            union all
            select w.p || e.k, e.v
              from walk w
              cross join lateral (
                select o.key as k, o.value as v
                  from jsonb_each(case when jsonb_typeof(w.v) = 'object' then w.v else '{}'::jsonb end) as o
                union all
                select (a.ord - 1)::text, a.el
                  from jsonb_array_elements(case when jsonb_typeof(w.v) = 'array' then w.v else '[]'::jsonb end)
                       with ordinality as a(el, ord)
              ) as e
          )
          select p, v #>> '{}' from walk where jsonb_typeof(v) = 'string' and strpos(v #>> '{}', '⟦') > 0
        loop
          masked := public._gallery_unwrap_unkept_refs(leaf_text, kept_ids);
          if masked is distinct from leaf_text then
            out := jsonb_set(out, leaf_path, to_jsonb(masked));
          end if;
        end loop;
      end if;
      if coalesce(array_length(hidden_names, 1), 0) > 0 then
        -- every conflict whose parties name a hidden power, at both homes
        foreach key in array array['conflicts', 'powerStructure.conflicts'] loop
          if jsonb_typeof(out #> string_to_array(key, '.')) = 'array' then
            out := jsonb_set(out, string_to_array(key, '.'), (
              select coalesce(jsonb_agg(c order by ord), '[]'::jsonb)
                from jsonb_array_elements(out #> string_to_array(key, '.')) with ordinality as t(c, ord)
               where not coalesce(jsonb_typeof(c) = 'object'
                          and jsonb_typeof(c -> 'parties') = 'array'
                          -- SERVER-VEIL 3 (B0): a party is read as a power's name is (_gallery_power_name)
                          and exists (select 1 from jsonb_array_elements(c -> 'parties') as p(party)
                                       where public._gallery_power_name(jsonb_build_object('faction', p.party)) = any(hidden_names)), false)));
          end if;
        end loop;
        -- the crisis cast's stakes naming a hidden power, at both stress homes (one entry, or an array)
        foreach key in array array['stress', 'stressors'] loop
          if jsonb_typeof(out -> key) = 'object' and jsonb_typeof(out -> key -> 'cast' -> 'stakes') = 'array' then
            out := jsonb_set(out, array[key, 'cast', 'stakes'], (
              select coalesce(jsonb_agg(st order by ord), '[]'::jsonb)
                from jsonb_array_elements(out -> key -> 'cast' -> 'stakes') with ordinality as t(st, ord)
               -- SERVER-VEIL 3 (B0): a stake's power is read as a power's name is (_gallery_power_name)
               where not coalesce(jsonb_typeof(st) = 'object' and public._gallery_power_name(jsonb_build_object('faction', st -> 'factionId')) = any(hidden_names), false)));
          elsif jsonb_typeof(out -> key) = 'array' then
            out := jsonb_set(out, array[key], (
              select coalesce(jsonb_agg(
                       case when jsonb_typeof(e) = 'object' and jsonb_typeof(e -> 'cast' -> 'stakes') = 'array' then
                         jsonb_set(e, '{cast,stakes}', (
                           select coalesce(jsonb_agg(st order by so), '[]'::jsonb)
                             from jsonb_array_elements(e -> 'cast' -> 'stakes') with ordinality as s2(st, so)
                            where not coalesce(jsonb_typeof(st) = 'object' and public._gallery_power_name(jsonb_build_object('faction', st -> 'factionId')) = any(hidden_names), false)))
                       else e end
                       order by eo), '[]'::jsonb)
                from jsonb_array_elements(out -> key) with ordinality as t(e, eo)));
          end if;
        end loop;
        unmasked := out;
        mask_names := public._gallery_door_spelt_names(hidden_names);
        -- last: the name anywhere else a public string VALUE carries it, masked. R5 (2026-11-10): the
        -- document is WALKED — every string leaf, at any depth, by its path — and each leaf is masked
        -- as text and set back as a JSON string; a key is never touched, nor the settlement's own
        -- top-level `name`. (207/207 replaced over the JSON text, which raised on a name matching
        -- text outside a string and rewrote a key equal to a name.)
        for leaf_path, leaf_text in
          with recursive walk(p, v) as (
            select array[]::text[], out
            union all
            select w.p || e.k, e.v
              from walk w
              cross join lateral (
                select o.key as k, o.value as v
                  from jsonb_each(case when jsonb_typeof(w.v) = 'object' then w.v else '{}'::jsonb end) as o
                union all
                select (a.ord - 1)::text, a.el
                  from jsonb_array_elements(case when jsonb_typeof(w.v) = 'array' then w.v else '[]'::jsonb end)
                       with ordinality as a(el, ord)
              ) as e
          )
          select p, v #>> '{}' from walk
           where jsonb_typeof(v) = 'string' and p is distinct from array['name']
             -- R11 (2026-11-10): an identifier and the prose format tag are never text to mask
             -- (a hidden power named "1" rewrote every id and `publicProse.v`).
             and p[cardinality(p)] is distinct from 'id'
             and p is distinct from array['publicProse', 'v']
        loop
          -- 217 (SERVER-VEIL): each name in ANY LETTER CASE, by the one text mask (_gallery_mask_text)
          masked := public._gallery_mask_text(leaf_text, mask_names);
          if masked is distinct from leaf_text then
            out := jsonb_set(out, leaf_path, to_jsonb(masked));
          end if;
        end loop;
        -- (10): last, a captured hidden power's minted ids (parsed whole) read as an unseen interest's
        out := public._gallery_unseen_capture_ids(out, mask_names, unmasked);
      end if;
    end if;
    -- 214: the ROOT ends in the ledger-leak cure (204's, re-laid over the working line's body):
    -- the carries ran before the root pass (above); every edit ledger is now the bare fact, LAST,
    -- so a ledger entry whose field the pass removed leaves with it (the client's order:
    -- publicSafe.js :: toPublicSafe runs carryCanonicalWords, publicVeilPass, then pruneUserEdits).
    if is_toplevel then
      return public._gallery_bare_user_edits(out, true);
    end if;
    return out;
  end if;

  if jsonb_typeof(value) = 'array' then
    out := '[]'::jsonb;
    for child in select jsonb_array_elements(value) loop
      sanitized := public._gallery_sanitize_public_json(child, path);
      if sanitized is not null then
        out := out || jsonb_build_array(sanitized);
      end if;
    end loop;
    return out;
  end if;

  return value;
end;
$$;

-- SERVER-VEIL 7 (K): no client role executes it. 020 to 214 revoked it from public only, so a hosted default handed it to
-- anon and authenticated by name; it runs only inside the gallery's SECURITY DEFINER readers (directly, or through the
-- invoker helpers they call), as their owner.
revoke execute on function public._gallery_sanitize_public_json(jsonb, text[]) from public, anon, authenticated;

comment on function public._gallery_sanitize_public_json(jsonb, text[]) is
  'Public dossier JSON projection. TOP-LEVEL keys are gated by an explicit allowlist (fail closed — mirrors publicSafe.js PUBLIC_TOPLEVEL_KEYS); deeper levels keep the recursive DM-private denylist (incl. seed/_config so config._seed cannot leak — 099; latentPantheon so the unrevealed starting pantheon cannot leak — 128; note narrowed to dossierNotes/tabNotes/\ynotes?\y so public economics-attribution notes survive — 130) + NPC allowlist (033) applied to npcs[] elements AND roster members (paths ending ''members'' under a ''factions'' ancestor — 189; since 206 only a deeper roster such as powerStructure.factions[].members, fail-closed) + a VALUE-level covert drop (142): any non-root object flagged covert:true is dropped whole. 206: the people car''s three retired keys (top-level factions, npc factionAffiliation / secondaryAffiliation) are no longer public. 207: the card''s veil bit — an NPC object''s institution and memberships are public only where institution.veiled is false (each membership only where its own veiled is false), and a face whose institution is an object with veiled true or absent loses title and role (fail-closed); a card with no institution object takes the 206 allowlist unchanged. search_path pinned public, pg_temp (111/131). _gallery_dm_full_json left net-current at 121 (its _regenSeed strip preserved); _gallery_world_snapshot_is_safe already rejects covert-keyed snapshots (net-current 136). 208: THE HALL''S HOLD IS DM-ONLY — powerStructure.criminalCaptureState and every factions[].captureState are stripped, and every factionRelationships[] row carrying a captureState or typed corrupted is dropped whole (client twin publicSafe.js :: publicVeilPass); _gallery_world_snapshot_is_safe untouched (the simulation''s factionStates ladder stays acceptable). 211: publicProse joins the top-level allowlist — the owner''s composed blocks drawn owner-side (player audience, the record''s seed) and carried as text; the seed never travels (STYLE-RULINGS-2 B10(a)). 214: the ROOT call carries the ledger-leak cure (204''s, re-laid over the line): every second home carries its canonical entity''s current words (_gallery_carry_canonical_words, run BEFORE the root pass so each carry compares like with like and the pass runs over its result) and every edit ledger is the bare fact, last (_gallery_bare_user_edits). 217 (SERVER-VEIL): the root pass reads the hidden names by _gallery_hidden_power_names (each hidden row''s name by _gallery_power_name: its faction trimmed, else its name trimmed; a number as its text), drops a row whose name (the same rule) is a hidden one, and masks each name in any letter case by _gallery_mask_text. 217 (SERVER-VEIL 10, H): before the mask, every token whose id the served record keeps no entity of is its display half (_gallery_kept_entity_ids, _gallery_unwrap_unkept_refs).';

-- ── (7) the gallery row's columns: 147's body, each column cut from the record masked (B1), one row's work per row read (L) ──

create or replace function public._gallery_public_tile_rows()
returns table (
  id uuid,
  public_slug text,
  name text,
  tier text,
  published_at timestamptz,
  updated_at timestamptz,
  view_count integer,
  is_curated boolean,
  gallery_description text,
  gallery_image_url text,
  gallery_image_alt text,
  gallery_tags text[],
  population integer,
  terrain text,
  government_type text,
  magic_level text,
  stability text,
  primary_resource text,
  threat_level text,
  culture text,
  prosperity text,
  primary_deity text,
  at_war boolean,
  net_votes integer,
  comment_count integer,
  owner_id uuid,
  importable boolean,
  aliveness integer,
  reactions jsonb
)
-- SERVER-VEIL 6 (L): it runs with its caller's rights and carries no SET clause, so the planner inlines this body into the
-- reader's own query: a reader that reads one row (the dossier) computes and masks that row alone, and a reader that keeps a
-- page computes the rows its own plan keeps. Every name it reads is schema-qualified or built in; no client role executes it
-- (the revoke below): it runs only inside the gallery's readers that run with their owner's rights, as their owner, as before.
language sql
stable
as $$
  select
    s.id,
    s.public_slug,
    -- 148: the sharer's display title (147), falling back to the settlement
    -- name — the ONE fallback chokepoint for every gallery surface.
    coalesce(nullif(btrim(s.gallery_title), ''), s.name) as name,
    s.tier,
    s.published_at,
    coalesce(s.gallery_updated_at, s.updated_at, s.published_at) as updated_at,
    s.view_count,
    s.is_curated,
    s.gallery_description,
    s.gallery_image_url,
    s.gallery_image_alt,
    s.gallery_tags,
    case
      when (s.data->>'population') ~ '^[0-9]+$' then (s.data->>'population')::integer
      else null
    end as population,
    case when cardinality(hn.names) = 0 then col.terrain else public._gallery_mask_text(col.terrain, hn.names) end as terrain,
    case when cardinality(hn.names) = 0 then col.government_type else public._gallery_mask_text(col.government_type, hn.names) end as government_type,
    case when cardinality(hn.names) = 0 then col.magic_level else public._gallery_mask_text(col.magic_level, hn.names) end as magic_level,
    case when cardinality(hn.names) = 0 then col.stability else public._gallery_mask_text(col.stability, hn.names) end as stability,
    case when cardinality(hn.names) = 0 then col.primary_resource else public._gallery_mask_text(col.primary_resource, hn.names) end as primary_resource,
    case when cardinality(hn.names) = 0 then col.threat_level else public._gallery_mask_text(col.threat_level, hn.names) end as threat_level,
    case when cardinality(hn.names) = 0 then col.culture else public._gallery_mask_text(col.culture, hn.names) end as culture,
    case when cardinality(hn.names) = 0 then col.prosperity else public._gallery_mask_text(col.prosperity, hn.names) end as prosperity,
    case when cardinality(hn.names) = 0 then col.primary_deity else public._gallery_mask_text(col.primary_deity, hn.names) end as primary_deity,
    coalesce(s.gallery_facet_at_war, false) as at_war,
    coalesce(v.vote_count, 0)::integer as net_votes,
    coalesce(c.comment_count, 0)::integer as comment_count,
    s.user_id as owner_id,
    coalesce(s.gallery_importable, false) as importable,
    -- 148: the publish-time aliveness snapshot (147). RAW + nullable — null is
    -- "never stamped" (pre-phase-2 share / no owning campaign), which sorts
    -- nulls-last under most_alive instead of masquerading as a zero score.
    s.gallery_facet_aliveness as aliveness,
    -- 148: per-key reaction counts (146), '{}' when none — the card digest
    -- rides the tile row instead of N+1 state RPCs.
    coalesce(rx.reactions, '{}'::jsonb) as reactions
  from public.settlements s
  -- the columns cut from the record, as 147 cuts them
  cross join lateral (
      select
        coalesce(
          nullif(s.data #>> '{config,terrainType}', ''),
          nullif(s.data #>> '{config,terrainOverride}', ''),
          nullif(s.data #>> '{geography,terrain}', ''),
          nullif(s.data->>'terrain', '')
        ) as terrain,
        coalesce(
          nullif(s.data #>> '{powerStructure,government}', ''),
          nullif(s.data #>> '{powerStructure,governingName}', ''),
          nullif(s.data #>> '{powerStructure,governmentType}', ''),
          nullif(s.data #>> '{government,type}', ''),
          nullif(s.data->>'governmentType', '')
        ) as government_type,
        coalesce(
          nullif(s.data #>> '{config,magicLevel}', ''),
          nullif(s.data->>'magicLevel', '')
        ) as magic_level,
        coalesce(
          nullif(s.data #>> '{powerStructure,stability}', ''),
          nullif(s.data #>> '{viability,stability}', ''),
          nullif(s.data #>> '{systemState,stability}', ''),
          nullif(s.data->>'stability', '')
        ) as stability,
        coalesce(
          nullif(s.data #>> '{config,nearbyResources,0}', ''),
          nullif(s.data #>> '{nearbyResources,0}', '')
        ) as primary_resource,
        coalesce(
          nullif(s.data #>> '{threatProfile,level}', ''),
          nullif(s.data #>> '{defense,threatLevel}', ''),
          nullif(s.data->>'threatLevel', '')
        ) as threat_level,
        coalesce(
          nullif(s.gallery_facet_culture, ''),
          nullif(s.data #>> '{config,culture}', '')
        ) as culture,
        coalesce(
          nullif(s.gallery_facet_prosperity, ''),
          nullif(s.data #>> '{economicState,prosperity}', '')
        ) as prosperity,
        coalesce(
          nullif(s.gallery_facet_deity, ''),
          nullif(s.data #>> '{config,primaryDeitySnapshot,name}', '')
        ) as primary_deity
  ) as col
  -- 217 (SERVER-VEIL 3, B1): the record's hidden powers' names, read once per row by the one helper the record's and the
  -- log's masks read (each hidden row's name by _gallery_power_name). SERVER-VEIL 6 (L): a record none of whose powers is
  -- stamped hidden (the helper's own test, as a containment) has no names and pays for no helper and no mask; `offset 0`
  -- keeps the names one evaluation per row.
  cross join lateral (
      select case when (s.data -> 'powerStructure' -> 'factions') @> '[{"hidden": true}]'::pg_catalog.jsonb
                  then public._gallery_hidden_power_names(s.data)
                  else '{}'::pg_catalog.text[] end as names
      offset 0
  ) as hn
  left join (
    select settlement_id, count(*)::integer as vote_count
    from public.gallery_votes
    group by settlement_id
  ) v on v.settlement_id = s.id
  left join (
    select settlement_id, count(*)::integer as comment_count
    from public.gallery_comments
    where deleted_at is null
    group by settlement_id
  ) c on c.settlement_id = s.id
  left join (
    select settlement_id, jsonb_object_agg(reaction_key, cnt) as reactions
    from (
      select settlement_id, reaction_key, count(*)::integer as cnt
      from public.gallery_reactions
      group by settlement_id, reaction_key
    ) rk
    group by settlement_id
  ) rx on rx.settlement_id = s.id
  where s.is_public = true;
$$;

-- the posture 212 left: no client role executes it (it runs inside the gallery's SECURITY DEFINER readers)
revoke execute on function public._gallery_public_tile_rows() from public, anon, authenticated;

-- ── (8) the save's guard: its checker granted to signed-in users by name (G) ──

grant execute on function public._gallery_world_snapshot_is_safe(jsonb) to authenticated;
-- SERVER-VEIL 7 (K): a visitor writes no map and calls no checker; a hosted default no longer hands it the checker
revoke execute on function public._gallery_world_snapshot_is_safe(jsonb) from public, anon;

-- ── (9) the per-member reveal: closed to every client role (K) ──

-- it runs only inside the gallery's SECURITY DEFINER readers (directly, or through the invoker helpers they call), as their owner
revoke execute on function public._gallery_apply_member_overrides(jsonb, jsonb, jsonb, boolean, boolean, boolean)
  from public, anon, authenticated;

-- ── (12) a copy held before the hide (SERVER-VEIL 16) ────────────────────────────────────────────────────────────
create or replace function public._gallery_unseen_powers(value jsonb, record jsonb)
returns jsonb
language plpgsql
immutable
set search_path = public, pg_temp
as $$
declare
  names text[];
  carry text[];
begin
  -- a held copy of the town (a share's frozen copy, a narrated copy) with each power whose name (the one rule, (2b)) is a
  -- hidden name of the town as stored read hidden, so (6) cuts it as a copy taken after the hide; the copy itself where
  -- no power needs the mark. A stored town none of whose powers is stamped hidden reads no names.
  -- (13; SERVER-VEIL 18, FORMER) where the town's hidden powers carry earlier names, each marked row carries them
  -- (`formerNames`), so the copy's own masks reach them; (6) serves the field on no road. (SERVER-VEIL 19, R2 FROZEN) a
  -- town that carries an earlier name has each marked row carry EVERY hidden name of it, those its hidden rows carry now
  -- included, in the names' order: a copy whose own rows bear an earlier name masks the name the power carries now as well;
  -- a town that carries none is read as before.
  if jsonb_typeof(value #> '{powerStructure,factions}') is distinct from 'array'
     or jsonb_typeof(record #> '{powerStructure,factions}') is distinct from 'array'
     or not exists (select 1 from jsonb_array_elements(record #> '{powerStructure,factions}') as f(row)
                     where jsonb_typeof(f.row) = 'object' and (f.row -> 'hidden') = 'true'::jsonb) then
    return value;
  end if;
  names := public._gallery_hidden_power_names(record);
  carry := array(select x.nm from unnest(names) with ordinality as x(nm, ord)
                  where not exists (select 1 from jsonb_array_elements(record #> '{powerStructure,factions}') as f(row)
                                     where jsonb_typeof(f.row) = 'object' and (f.row -> 'hidden') = 'true'::jsonb
                                       and public._gallery_power_name(f.row) = x.nm)
                  order by x.ord);
  -- (SERVER-VEIL 19, R2 FROZEN) where the town carries an earlier name, every hidden name of it
  if cardinality(carry) > 0 then
    carry := names;
  end if;
  if coalesce(array_length(names, 1), 0) = 0
     or not exists (select 1 from jsonb_array_elements(value #> '{powerStructure,factions}') as f(row)
                     where jsonb_typeof(f.row) = 'object'
                       and ((f.row -> 'hidden') is distinct from 'true'::jsonb or cardinality(carry) > 0)
                       and public._gallery_power_name(f.row) = any(names)) then
    return value;
  end if;
  return jsonb_set(value, '{powerStructure,factions}', (
    select jsonb_agg(case when jsonb_typeof(f.row) = 'object' and public._gallery_power_name(f.row) = any(names)
                          then f.row || '{"hidden": true}'::jsonb
                               || case when cardinality(carry) > 0 then jsonb_build_object('formerNames', to_jsonb(carry)) else '{}'::jsonb end
                          else f.row end order by f.ord)
      from jsonb_array_elements(value #> '{powerStructure,factions}') with ordinality as f(row, ord)));
end;
$$;

revoke execute on function public._gallery_unseen_powers(jsonb, jsonb) from public, anon, authenticated;

-- ── (13) the Reveal DM projection: 129's body but for a power's earlier names, which leave every power row ──────────

create or replace function public._gallery_dm_full_json(j jsonb)
returns jsonb
language sql
immutable
as $$
  with compass as (
    select jsonb_strip_nulls(jsonb_build_object(
      'identityMarkers', j #> '{aiSettlement,identityMarkers}',
      'frictionPoints',  j #> '{aiSettlement,frictionPoints}',
      'connectionsMap',  j #> '{aiSettlement,connectionsMap}',
      'dmCompass',       j #> '{aiSettlement,dmCompass}'
    )) as c
  )
  select case
    when j is null or jsonb_typeof(j) <> 'object' then j
    else
      -- drop the prose blobs + the full aiSettlement + the DM's private note
      -- space + BOTH generation seed carriers (_seed / _regenSeed / _config — like
      -- dmNotes, a seed regenerates content the owner never chose to reveal, so it is
      -- stripped from EVERY gallery view), then re-add the DM Compass only when
      -- a field survives, and `config` with its own _seed AND latentPantheon removed
      -- (129 — the unrevealed starting pantheon never leaves the account, not even
      -- on a DM-full share).
      (j - 'aiData' - 'aiDailyLife' - 'aiSettlement'
         - 'dossierNotes' - 'dmNotes' - 'notes' - 'narrativeNotes'
         - '_seed' - '_regenSeed' - '_config')
      || case
           when (select c from compass) <> '{}'::jsonb
             then jsonb_build_object('aiSettlement', (select c from compass))
           else '{}'::jsonb
         end
      || case
           when jsonb_typeof(j -> 'config') = 'object'
             then jsonb_build_object('config', (j -> 'config') - '_seed' - 'latentPantheon')
           else '{}'::jsonb
         end
      -- 217 (13; SERVER-VEIL 18): a power's earlier names are the veil's own bookkeeping, served on no road, the road on
      -- which a maker reveals his own page included; a record whose rows carry none is served as 129 serves it
      || case
           when jsonb_typeof(j #> '{powerStructure,factions}') = 'array'
                and exists (select 1 from jsonb_array_elements(j #> '{powerStructure,factions}') as f(row)
                             where jsonb_typeof(f.row) = 'object' and f.row ? 'formerNames')
             then jsonb_build_object('powerStructure', jsonb_set(j -> 'powerStructure', '{factions}', (
                    select jsonb_agg(case when jsonb_typeof(f.row) = 'object' then f.row - 'formerNames' else f.row end order by f.ord)
                      from jsonb_array_elements(j #> '{powerStructure,factions}') with ordinality as f(row, ord))))
           else '{}'::jsonb
         end
      -- 217 (19; SERVER-VEIL 29): no reader's record carries the powers' wants, the road on which a maker reveals his own
      -- page included; a record that carries none is served as before
      || case
           when jsonb_typeof(j -> 'economicState') = 'object' and (j -> 'economicState') ? 'factionWants'
             then jsonb_build_object('economicState', (j -> 'economicState') - 'factionWants')
           else '{}'::jsonb
         end
  end;
$$;

-- ── (17) a field the maker hid, on every card kind (SERVER-VEIL 21, C17 with C6, C15 and the fail-closed form) ───────
-- A FIELD THE MAKER HID ON A CARD IS NOT SERVED, WHATEVER ROAD THE MAKER TOOK TO HIDE IT. _gallery_veil_kinds() is the
-- page's card table as the veil reads it (galleryVeil.js :: CARD_KINDS: each kind's floor and its fields' keys), pinned
-- against the page by its arm. _gallery_veil_fields(served, stored, overrides, frozen) reads the share's hides as the page
-- reads them (galleryVeil.js :: readShareVeil, clampVeilDeltas, resolveVeil, over no default: a card's hide is its depth
-- fields, a house's card hide its depth fields; hidden false takes a field back and spares that card from a class switch;
-- a field on the floor is never hidden) and drops each field resolved from every card of the copy that the page keys so
-- (CARD_KINDS[kind].idOf, as (10) keys it), as the page's applyVeil drops it: the field's keys, the floor kept; a house's
-- services and people as the page removes them; the edit entries of a field removed; and every composed field that holds
-- a removed text, by the page's own rule (veilWithheld.js :: withholdComposedFields). AN EVENT WITHOUT AN ID OR A NAME: a
-- hide resolves against the key the maker's own screen writes (the served event's own key) and against the key of the
-- stored event; never by a list's position in a frozen copy; a hide that resolves by neither FAILS CLOSED: that field
-- leaves every event without an id or a name of the copy (errs toward hiding); a hide taken back on such an event does
-- not spare it from a class switch (errs toward hiding). A copy whose share carries no hide is served as it comes.
-- (SERVER-VEIL 22, C17's default rows, part B) the default set's criminal-faction row is read on every share, marked or not,
-- before the share's hides, as the page reads it.
create or replace function public._gallery_veil_kinds()
returns jsonb
language sql
immutable
set search_path = public, pg_temp
as $$
  select '{
    "npc": {"floor": ["id", "name", "role", "title", "category", "gender", "presentation", "memberships", "influence"],
            "fields": {"personality": ["personality"], "physical": ["physical"], "goals": ["goal", "goals"], "constraint": ["activeConstraint"],
                       "whereabouts": ["whereabouts", "location", "currentLocation"], "secret": ["secret"],
                       "ties": ["relationships", "institution", "linkedInstitutionIds"], "hooks": ["plotHooks"], "roots": [], "bond": [],
                       "corruption": ["allegiance", "corrupt", "corruptionVector", "corruptTies"]}},
    "institution": {"floor": ["id", "name", "category", "priorityCategory", "catalogId", "tier"],
                    "fields": {"description": ["desc", "description"], "function": ["tags", "facets", "serviceKeys"], "services": [], "people": []}},
    "faction": {"floor": ["id", "faction", "name", "category", "power", "rawPower", "powerLabel", "isGoverning"],
                "fields": {"description": ["desc", "description", "crisisNote"], "goals": ["goals", "goal", "agenda"], "conflicts": ["conflicts"],
                           "members": ["members"], "capture": ["captureState"]}},
    "event": {"floor": ["id", "name", "title", "type", "templateType", "yearsAgo", "year", "era", "severity"],
              "fields": {"description": ["description", "desc"], "lastingEffects": ["lastingEffects"], "hooks": ["plotHooks"]}},
    "tension": {"floor": ["id", "name", "title", "type", "factions", "severity"],
                "fields": {"description": ["description", "desc"], "lastingEffects": ["lastingEffects"], "hooks": ["plotHooks"]}},
    "conflict": {"floor": ["id", "parties", "issue", "intensity"],
                 "fields": {"stakes": ["stakes"], "description": ["desc", "description"], "hooks": ["plotHooks"]}},
    "relationship": {"floor": ["id", "type", "typeName", "strength", "from", "to", "npc1Name", "npc2Name", "npc1Role", "npc2Role"],
                     "fields": {"tension": ["tension"], "description": ["description"], "hooks": ["plotHooks"]}}
  }'::jsonb;
$$;

revoke execute on function public._gallery_veil_kinds() from public, anon, authenticated;

create or replace function public._gallery_veil_fields(served jsonb, stored jsonb, overrides jsonb, frozen boolean)
returns jsonb
language plpgsql
immutable
set search_path = public, pg_temp
as $$
declare
  kinds constant jsonb := public._gallery_veil_kinds();
  any_floor constant text[] := array(select distinct f from jsonb_each(public._gallery_veil_kinds()) as k cross join lateral jsonb_array_elements_text(k.value -> 'floor') as f);
  composed constant text[] := array['prominentRelationship.phrasing', 'prominentRelationship.tension', 'prominentRelationship.full',
    'pressureSentence', 'history.siegeNarrative'];
  out jsonb := served;
  hid text[] := '{}';
  exc text[] := '{}';
  addr text;
  hide boolean;
  targets text[];
  t text;
  kind text;
  id text;
  fld text;
  ok boolean;
  by_id jsonb := '{}'::jsonb;
  classes jsonb := '{}'::jsonb;
  fc text[] := '{}';
  stored_keys jsonb := '{}'::jsonb;
  p text[];
  lst jsonb;
  slst jsonb;
  c jsonb;
  sc jsonb;
  i integer;
  nameless boolean;
  flds text[];
  k text;
  touched boolean;
  ue jsonb;
  svc text[] := '{}';
  ppl text[] := '{}';
  removed text[] := '{}';
  texts text[];
  texts2 text[];
  gone_ties text[] := '{}';
begin
  if jsonb_typeof(served) is distinct from 'object' then
    return served;
  end if;
  -- C17's default rows, part B (galleryVeil.js :: defaultVeilFor, its criminal-faction row): a share carries the one default
  -- set whether or not it is marked (a share with no veil mark is read as one marked with the default set, on every road);
  -- each power of the copy whose category, lower-cased, is criminal has its depth hidden, keyed as the page keys it; the
  -- share's hides resolve over them in the page's order (hidden false takes a field back)
  for c in
    select f.v from unnest(array['{powerStructure,factions}', '{factions}']::text[]) with ordinality as h(path, o)
     cross join lateral jsonb_array_elements(case when jsonb_typeof(served #> h.path::text[]) = 'array' then served #> h.path::text[] else '[]'::jsonb end)
           with ordinality as f(v, ord)
     where jsonb_typeof(f.v) = 'object' and jsonb_typeof(f.v -> 'category') = 'string'
       and translate(f.v ->> 'category', 'CRIMNAL', 'crimnal') = 'criminal'
     order by h.o, f.ord
  loop
    id := public._gallery_veil_card_id('faction', c);
    continue when id is null or id = '';
    foreach fld in array array['members', 'goals', 'conflicts', 'description'] loop
      t := 'field:faction:' || id || ':' || fld;
      continue when char_length(t) + (select count(*) from regexp_split_to_table(t, '') as ch(v) where ascii(ch.v) > 65535) > 300;
      hid := array_append(array_remove(hid, t), t);
    end loop;
  end loop;
  -- (21; SERVER-VEIL 30, N-121 point 1 (a)) the default set's two ties' rows (galleryVeil.js :: defaultVeilFor), on every
  -- share, marked or not: a tie of debt or of leverage hidden whole; every tie's line of tension
  for c in
    select r.v from jsonb_array_elements(case when jsonb_typeof(served -> 'relationships') = 'array' then served -> 'relationships' else '[]'::jsonb end)
           with ordinality as r(v, ord)
     where jsonb_typeof(r.v) = 'object' and (r.v -> 'type') = any(array['"debtor_creditor"'::jsonb, '"political"'::jsonb])
     order by r.ord
  loop
    t := 'card:relationship:' || public._gallery_veil_card_id('relationship', c);
    continue when t is null or char_length(t) + (select count(*) from regexp_split_to_table(t, '') as ch(v) where ascii(ch.v) > 65535) > 300;
    hid := array_append(array_remove(hid, t), t);
  end loop;
  if exists (select 1 from jsonb_array_elements(case when jsonb_typeof(served -> 'relationships') = 'array' then served -> 'relationships' else '[]'::jsonb end) as r(v)
              where jsonb_typeof(r.v) = 'object' and coalesce(jsonb_typeof(r.v -> 'tension') <> 'null', false)) then
    hid := array_append(array_remove(hid, 'class:relationship:tension'), 'class:relationship:tension');
  end if;
  if jsonb_typeof(overrides) is distinct from 'object' then
    overrides := '{}'::jsonb;
  end if;
  -- the share's hides as the page reads them: a member entry that reveals nothing is its card's hide; then each address's
  -- last hide in the order of its last writing, the newest 2000; then resolved in that order
  for addr, hide in
    select z.a, z.h from (
      select 0 as g, 0::bigint as o, 'card:npc:' || e.key as a, true as h
        from jsonb_each(overrides) as e
       where e.key <> '$veil' and jsonb_typeof(e.value) = 'object' and (e.value -> 'revealDm') = 'false'::jsonb
      union all
      (select 1, l.o, l.a, l.h from (
        select distinct on (r.a) r.a, r.h, r.o
          from (select x.d ->> 'address' as a, (x.d -> 'hidden') = 'true'::jsonb as h, x.o
                  from jsonb_array_elements(case when jsonb_typeof(overrides #> '{$veil,deltas}') = 'array' then overrides #> '{$veil,deltas}' else '[]'::jsonb end)
                       with ordinality as x(d, o)
                 where jsonb_typeof(x.d) = 'object' and jsonb_typeof(x.d -> 'hidden') = 'boolean' and jsonb_typeof(x.d -> 'address') = 'string'
                   and char_length(x.d ->> 'address') <= 300
                   and (x.d ->> 'address') ~ '^((tab|block):.|class:[^:]+:.|card:[^:]+:.|field:[^:]+:.+:[^:]+$)') as r
         order by r.a, r.o desc) as l
       order by l.o desc limit 2000)) as z
     order by z.g, z.o
  loop
    continue when addr ~ '^(tab|block):';
    kind := split_part(addr, ':', 2);
    if addr like 'card:%' then
      continue when not kinds ? kind;
      id := substr(addr, char_length('card:' || kind || ':') + 1);
      targets := case when kind = 'institution' or (kind = 'relationship' and exists (
                        select 1 from jsonb_array_elements(case when jsonb_typeof(served -> 'relationships') = 'array' then served -> 'relationships' else '[]'::jsonb end) as r(v)
                         where jsonb_typeof(r.v) = 'object' and (r.v -> 'type') = any(array['"debtor_creditor"'::jsonb, '"political"'::jsonb]) and public._gallery_veil_card_id('relationship', r.v) = id)) then array[addr]
                      else array(select 'field:' || kind || ':' || id || ':' || f from jsonb_object_keys(kinds -> kind -> 'fields') as f) end;
    else
      targets := array[addr];
    end if;
    foreach t in array targets loop
      if t like 'card:%' then
        ok := true;
      else
        kind := split_part(t, ':', 2);
        fld := case when t like 'class:%' then substr(t, char_length('class:' || kind || ':') + 1) else regexp_replace(t, '^.*:', '') end;
        ok := kind <> 'settlement' and kinds ? kind and not ((kinds -> kind -> 'floor') ? fld)
              and not exists (select 1 from jsonb_array_elements_text(coalesce(kinds -> kind -> 'fields' -> fld, '[]'::jsonb)) as y(x)
                               where (kinds -> kind -> 'floor') ? y.x);
      end if;
      continue when not ok;
      if hide then
        hid := array_append(array_remove(hid, t), t);
        if t like 'field:%' then exc := array_remove(exc, t); end if;
      else
        hid := array_remove(hid, t);
        if t like 'field:%' then exc := array_append(array_remove(exc, t), t); end if;
      end if;
    end loop;
  end loop;
  if cardinality(hid) = 0 then
    return served;
  end if;
  -- the hidden set by kind: class switches; each card's fields (a house's card hide is its depth)
  foreach t in array hid loop
    kind := split_part(t, ':', 2);
    if t like 'card:relationship:%' then -- (21): a tie hidden whole
      gone_ties := gone_ties || substr(t, char_length('card:relationship:') + 1);
      continue;
    end if;
    if t like 'class:%' then
      fld := substr(t, char_length('class:' || kind || ':') + 1);
      classes := jsonb_set(classes, array[kind], coalesce(classes -> kind, '[]'::jsonb) || to_jsonb(fld));
    else
      if t like 'card:%' then
        id := substr(t, char_length('card:institution:') + 1);
        targets := array['description', 'function', 'services', 'people'];
      else
        fld := regexp_replace(t, '^.*:', '');
        id := substr(t, char_length('field:' || kind || ':') + 1, char_length(t) - char_length('field:' || kind || ':') - char_length(fld) - 1);
        targets := array[fld];
      end if;
      by_id := jsonb_set(by_id, array[kind], coalesce(by_id -> kind, '{}'::jsonb));
      by_id := jsonb_set(by_id, array[kind, id], coalesce(by_id #> array[kind, id], '[]'::jsonb) || to_jsonb(targets));
    end if;
  end loop;
  -- an event without an id or a name: its hides resolve against the served event's own key and, but in a frozen copy,
  -- the stored event's key; a hide of such an event that resolves by neither fails closed
  if not frozen and jsonb_typeof(stored) = 'object' then
    select coalesce(jsonb_object_agg(q.key, true), '{}'::jsonb) into stored_keys
      from (select public._gallery_event_legacy_id(e) as key
              from unnest(array[stored #> '{history,historicalEvents}', stored #> '{history,eventsTimeline}']) as h(l)
             cross join lateral jsonb_array_elements(case when jsonb_typeof(h.l) = 'array' then h.l else '[]'::jsonb end) as a(e)
             where jsonb_typeof(e) = 'object' and not coalesce(jsonb_typeof(e -> 'id') = 'string' and (e ->> 'id') <> '', false)
               and public._gallery_js_or(e, array['name', 'title', 'label']) is null) as q;
  end if;
  fc := array(select distinct f.v from jsonb_each(coalesce(by_id -> 'event', '{}'::jsonb)) as b
               cross join lateral jsonb_array_elements_text(b.value) as f(v)
              where b.key ~ '^event\.legacy-' and not stored_keys ? b.key
                and not exists (select 1 from unnest(array[out #> '{history,historicalEvents}', out #> '{history,eventsTimeline}']) as h(l)
                                 cross join lateral jsonb_array_elements(case when jsonb_typeof(h.l) = 'array' then h.l else '[]'::jsonb end) as a(e)
                                 where jsonb_typeof(e) = 'object' and not coalesce(jsonb_typeof(e -> 'id') = 'string' and (e ->> 'id') <> '', false)
                                   and public._gallery_js_or(e, array['name', 'title', 'label']) is null
                                   and public._gallery_event_legacy_id(e) = b.key));
  -- (21): a tie of debt or of leverage hidden whole leaves, its words among those removed, and the lead where the lead is
  -- that tie (its names in order and its kind word; galleryVeil.js :: applyVeil)
  if cardinality(gone_ties) > 0 and jsonb_typeof(out -> 'relationships') = 'array' then
    removed := removed || array(
      with recursive w(v) as (
        select r.v -> k.k from jsonb_array_elements(out -> 'relationships') as r(v) cross join unnest(array['tension', 'description', 'plotHooks']) as k(k)
         where jsonb_typeof(r.v) = 'object' and (r.v -> 'type') = any(array['"debtor_creditor"'::jsonb, '"political"'::jsonb]) and public._gallery_veil_card_id('relationship', r.v) = any(gone_ties) and r.v ? k.k
        union all
        select y.v from w cross join lateral (
          select a.el as v from jsonb_array_elements(case when jsonb_typeof(w.v) = 'array' then w.v else '[]'::jsonb end) as a(el)
           where jsonb_typeof(a.el) is distinct from 'object'
          union all
          select o.value from jsonb_each(case when jsonb_typeof(w.v) = 'object' then w.v else '{}'::jsonb end) as o
           where not (o.key = any(any_floor))) as y
      )
      select w.v #>> '{}' from w where jsonb_typeof(w.v) = 'string');
    if jsonb_typeof(out -> 'prominentRelationship') = 'object' and coalesce(case when jsonb_typeof(out #> '{prominentRelationship,npc1}') = 'string' then out #> '{prominentRelationship,npc1}' #>> '{}' end, '') <> ''
       and exists (select 1 from jsonb_array_elements(out -> 'relationships') as r(v)
                    where jsonb_typeof(r.v) = 'object' and (r.v -> 'type') = any(array['"debtor_creditor"'::jsonb, '"political"'::jsonb]) and public._gallery_veil_card_id('relationship', r.v) = any(gone_ties)
                      and coalesce(case when jsonb_typeof(r.v -> 'npc1Name') = 'string' then r.v -> 'npc1Name' #>> '{}' end, '') = coalesce(case when jsonb_typeof(out #> '{prominentRelationship,npc1}') = 'string' then out #> '{prominentRelationship,npc1}' #>> '{}' end, '')
                      and coalesce(case when jsonb_typeof(r.v -> 'npc2Name') = 'string' then r.v -> 'npc2Name' #>> '{}' end, '') = coalesce(case when jsonb_typeof(out #> '{prominentRelationship,npc2}') = 'string' then out #> '{prominentRelationship,npc2}' #>> '{}' end, '')
                      and coalesce(case when jsonb_typeof(r.v -> 'typeName') = 'string' then r.v -> 'typeName' #>> '{}' end, '') = coalesce(case when jsonb_typeof(out #> '{prominentRelationship,type}') = 'string' then out #> '{prominentRelationship,type}' #>> '{}' end, '')) then
      out := out - 'prominentRelationship';
    end if;
    out := jsonb_set(out, '{relationships}', (
      select coalesce(jsonb_agg(r.v order by r.o), '[]'::jsonb) from jsonb_array_elements(out -> 'relationships') with ordinality as r(v, o)
       where not coalesce(jsonb_typeof(r.v) = 'object' and (r.v -> 'type') = any(array['"debtor_creditor"'::jsonb, '"political"'::jsonb]) and public._gallery_veil_card_id('relationship', r.v) = any(gone_ties), false)));
  end if;
  -- (22; PLAYERS GAIN BUILD 2, N-126 point 3 (f)) THE LINES' HIDES: an entry of the stamp's site `people:lines` loses its
  -- roots' line where that card's `roots` part is hidden, and its bond's line with `with` where that card's `bond` part is
  -- hidden or the `bond` part of any card it names is (D-PAIR); an entry left with neither leaves (galleryVeil.js ::
  -- applyVeil and peopleLines.js :: withholdPeopleLines; the client twin unseenCaptureIds.js :: veilFieldsOf)
  if jsonb_typeof(out #> '{publicProse,blocks,people:lines}') = 'array' then
    out := jsonb_set(out, '{publicProse,blocks,people:lines}', (
      select coalesce(jsonb_agg(q.e order by q.o), '[]'::jsonb)
        from (select l.o,
                     l.e - case when (coalesce(classes -> 'npc', '[]'::jsonb) ? 'roots' and not ('field:npc:' || l.id || ':roots') = any(exc))
                                     or coalesce(by_id #> array['npc', l.id], '[]'::jsonb) ? 'roots' then array['roots'] else '{}'::text[] end
                         - case when exists (
                                  select 1 from unnest(array[l.id] || array(select jsonb_array_elements_text(case when jsonb_typeof(l.e -> 'with') = 'array' then l.e -> 'with' else '[]'::jsonb end))) as w(id)
                                   where coalesce((coalesce(classes -> 'npc', '[]'::jsonb) ? 'bond' and not ('field:npc:' || w.id || ':bond') = any(exc))
                                                  or coalesce(by_id #> array['npc', w.id], '[]'::jsonb) ? 'bond', false))
                                then array['bond', 'with'] else '{}'::text[] end as e
                from (select x.e, x.o, coalesce(x.e ->> 'id', '') as id
                        from jsonb_array_elements(out #> '{publicProse,blocks,people:lines}') with ordinality as x(e, o)
                       where jsonb_typeof(x.e) = 'object') as l) as q
       where q.e ? 'roots' or q.e ? 'bond'));
  end if;
  -- every home of every kind, in the page's order of kinds
  for kind, p in
    select h.kind, h.path from (
      select 1 as o, 0 as o2, 'npc' as kind, array['npcs'] as path
      union all select 2, f.ord::integer, 'npc', array['powerStructure', 'factions', (f.ord - 1)::text, 'members']
        from jsonb_array_elements(case when jsonb_typeof(served #> '{powerStructure,factions}') = 'array' then served #> '{powerStructure,factions}' else '[]'::jsonb end) with ordinality as f(v, ord)
      union all select 3, f.ord::integer, 'npc', array['factions', (f.ord - 1)::text, 'members']
        from jsonb_array_elements(case when jsonb_typeof(served -> 'factions') = 'array' then served -> 'factions' else '[]'::jsonb end) with ordinality as f(v, ord)
      union all select 4, 0, 'institution', array['institutions']
      union all select 5, 0, 'institution', array['defenseProfile', 'institutions', b.key]
        from jsonb_object_keys(case when jsonb_typeof(served #> '{defenseProfile,institutions}') = 'object' then served #> '{defenseProfile,institutions}' else '{}'::jsonb end) as b(key)
      union all select 6, 0, 'faction', array['powerStructure', 'factions']
      union all select 7, 0, 'faction', array['factions']
      union all select 8, 0, 'event', array['history', 'historicalEvents']
      union all select 9, 0, 'event', array['history', 'eventsTimeline']
      union all select 10, 0, 'tension', array['history', 'currentTensions']
      union all select 11, 0, 'conflict', array['conflicts']
      union all select 12, 0, 'conflict', array['powerStructure', 'conflicts']
      union all select 13, 0, 'relationship', array['relationships']) as h
     order by h.o, h.o2
  loop
    continue when not (classes ? kind or by_id ? kind or (kind = 'event' and cardinality(fc) > 0));
    lst := out #> p;
    continue when jsonb_typeof(lst) is distinct from 'array';
    slst := case when kind = 'event' and not frozen and jsonb_typeof(stored) = 'object' then stored #> p end;
    for i in 0 .. jsonb_array_length(lst) - 1 loop
      c := lst -> i;
      continue when jsonb_typeof(c) is distinct from 'object';
      id := public._gallery_veil_card_id(kind, c);
      nameless := kind = 'event' and not coalesce(jsonb_typeof(c -> 'id') = 'string' and (c ->> 'id') <> '', false)
                  and public._gallery_js_or(c, array['name', 'title', 'label']) is null;
      flds := array(select f.v from jsonb_array_elements_text(coalesce(classes -> kind, '[]'::jsonb)) as f(v)
                     where nameless or not ('field:' || kind || ':' || id || ':' || f.v) = any(exc))
              || array(select jsonb_array_elements_text(coalesce(by_id #> array[kind, id], '[]'::jsonb)));
      if nameless then
        if jsonb_typeof(slst) = 'array' then
          if jsonb_array_length(slst) = jsonb_array_length(lst) then
            sc := slst -> i;
            if jsonb_typeof(sc) = 'object' and not coalesce(jsonb_typeof(sc -> 'id') = 'string' and (sc ->> 'id') <> '', false)
               and public._gallery_js_or(sc, array['name', 'title', 'label']) is null then
              flds := flds || array(select jsonb_array_elements_text(coalesce(by_id #> array['event', public._gallery_event_legacy_id(sc)], '[]'::jsonb)));
            end if;
          else
            flds := flds || array(select f.v from jsonb_each(coalesce(by_id -> 'event', '{}'::jsonb)) as b
                                   cross join lateral jsonb_array_elements_text(b.value) as f(v) where stored_keys ? b.key);
          end if;
        end if;
        flds := flds || fc;
      end if;
      if kind = 'institution' and jsonb_typeof(c -> 'name') = 'string' and (c ->> 'name') <> '' then
        if 'services' = any(flds) then svc := svc || (c ->> 'name'); end if;
        if 'people' = any(flds) then ppl := ppl || (c ->> 'name'); end if;
      end if;
      touched := false;
      foreach fld in array array(select distinct x from unnest(flds) as x) loop
        foreach k in array case when (kinds -> kind -> 'fields') ? fld then array(select jsonb_array_elements_text(kinds -> kind -> 'fields' -> fld)) else array[fld] end loop
          continue when (kinds -> kind -> 'floor') ? k or not (c ? k);
          -- the words the drop removes (galleryVeil.js :: textsOf): a string; a list's strings, a record in it aside; a
          -- record's own words, every floor key of every kind aside
          removed := removed || array(
            with recursive w(v) as (
              select c -> k
              union all
              select y.v from w cross join lateral (
                select a.el as v from jsonb_array_elements(case when jsonb_typeof(w.v) = 'array' then w.v else '[]'::jsonb end) as a(el)
                 where jsonb_typeof(a.el) is distinct from 'object'
                union all
                select o.value from jsonb_each(case when jsonb_typeof(w.v) = 'object' then w.v else '{}'::jsonb end) as o
                 where not (o.key = any(any_floor))) as y
            )
            select w.v #>> '{}' from w where jsonb_typeof(w.v) = 'string');
          c := c - k;
          touched := true;
        end loop;
      end loop;
      if touched and jsonb_typeof(c -> '_userEdits') = 'object' then
        -- the page's pruneUserEdits: an edit entry whose field was removed leaves with it
        ue := (select coalesce(jsonb_object_agg(e.key, e.value), '{}'::jsonb) from jsonb_each(c -> '_userEdits') as e
                where e.key <> '' and (c #> string_to_array(e.key, '.')) is not null);
        c := case when ue = '{}'::jsonb then c - '_userEdits' - '_authored' else jsonb_set(c, '{_userEdits}', ue) end;
      end if;
      if touched then
        lst := jsonb_set(lst, array[i::text], c);
      end if;
    end loop;
    out := jsonb_set(out, p, lst);
  end loop;
  -- a house's services: the rows that name it; a house's people: the links of its people to it (the cards stay)
  if cardinality(svc) > 0 and jsonb_typeof(out -> 'availableServices') = 'object' then
    out := jsonb_set(out, '{availableServices}', (
      select jsonb_object_agg(e.key, case when jsonb_typeof(e.value) = 'array'
        then coalesce((select jsonb_agg(r.v order by r.o) from jsonb_array_elements(e.value) with ordinality as r(v, o)
                        where not (jsonb_typeof(r.v) = 'object' and jsonb_typeof(r.v -> 'institution') = 'string' and (r.v ->> 'institution') = any(svc))), '[]'::jsonb)
        else e.value end)
        from jsonb_each(out -> 'availableServices') as e));
  end if;
  if cardinality(ppl) > 0 then
    for p in
      select array['npcs'] union all
      select array['powerStructure', 'factions', (f.ord - 1)::text, 'members']
        from jsonb_array_elements(case when jsonb_typeof(out #> '{powerStructure,factions}') = 'array' then out #> '{powerStructure,factions}' else '[]'::jsonb end) with ordinality as f(v, ord)
      union all select array['factions', (f.ord - 1)::text, 'members']
        from jsonb_array_elements(case when jsonb_typeof(out -> 'factions') = 'array' then out -> 'factions' else '[]'::jsonb end) with ordinality as f(v, ord)
    loop
      lst := out #> p;
      continue when jsonb_typeof(lst) is distinct from 'array';
      for i in 0 .. jsonb_array_length(lst) - 1 loop
        c := lst -> i;
        continue when jsonb_typeof(c) is distinct from 'object'
                   or not coalesce((jsonb_typeof(c -> 'institution') = 'string' and (c ->> 'institution') = any(ppl))
                                   or (jsonb_typeof(c -> 'institution') = 'object'
                                       and (c #>> '{institution,name}' = any(ppl) or c #>> '{institution,key}' = any(ppl))), false);
        c := c - 'institution';
        if jsonb_typeof(c -> '_userEdits') = 'object' then
          ue := (select coalesce(jsonb_object_agg(e.key, e.value), '{}'::jsonb) from jsonb_each(c -> '_userEdits') as e
                  where e.key <> '' and (c #> string_to_array(e.key, '.')) is not null);
          c := case when ue = '{}'::jsonb then c - '_userEdits' - '_authored' else jsonb_set(c, '{_userEdits}', ue) end;
        end if;
        lst := jsonb_set(lst, array[i::text], c);
      end loop;
      out := jsonb_set(out, p, lst);
    end loop;
  end if;
  -- what the record ALSO states of what was just hidden (the page's LL-8)
  texts := array(select distinct public._gallery_fold_case(t2.x) from unnest(removed) as t2(x)
                  where char_length(t2.x) + (select count(*) from regexp_split_to_table(t2.x, '') as ch(v) where ascii(ch.v) > 65535) >= 12);
  -- (SERVER-VEIL 22, C16) never finer than the page's lower-case rule: a composed field is withheld where the fold matches OR
  -- where the page's toLowerCase would; the latter as the fold of the text with the lower casings the fold's table does not
  -- reach first lowered (U+0130 to i and U+0307; U+03F4; the Greek capitals with prosgegrammeni; U+2126, U+212A, U+212B),
  -- which equals the fold of the page's toLowerCase on every code point (its arm)
  texts2 := array(select distinct public._gallery_fold_case(replace(translate(t2.x, U&'\03F4\1F88\1F89\1F8A\1F8B\1F8C\1F8D\1F8E\1F8F\1F98\1F99\1F9A\1F9B\1F9C\1F9D\1F9E\1F9F\1FA8\1FA9\1FAA\1FAB\1FAC\1FAD\1FAE\1FAF\1FBC\1FCC\1FFC\2126\212A\212B', U&'\03B8\1F80\1F81\1F82\1F83\1F84\1F85\1F86\1F87\1F90\1F91\1F92\1F93\1F94\1F95\1F96\1F97\1FA0\1FA1\1FA2\1FA3\1FA4\1FA5\1FA6\1FA7\1FB3\1FC3\1FF3\03C9\006B\00E5'), U&'\0130', U&'i\0307')) from unnest(removed) as t2(x)
                   where char_length(t2.x) + (select count(*) from regexp_split_to_table(t2.x, '') as ch(v) where ascii(ch.v) > 65535) >= 12);
  if cardinality(texts) > 0 then
    foreach k in array composed loop
      p := string_to_array(k, '.');
      continue when (cardinality(p) > 1 and jsonb_typeof(out #> p[1:cardinality(p) - 1]) is distinct from 'object')
                 or not (coalesce(out #> p[1:cardinality(p) - 1], out) ? p[cardinality(p)]);
      if exists (with recursive w(v) as (
                   select out #> p
                   union all
                   select y.v from w cross join lateral (
                     select a.el as v from jsonb_array_elements(case when jsonb_typeof(w.v) = 'array' then w.v else '[]'::jsonb end) as a(el)
                     union all
                     select o.value from jsonb_each(case when jsonb_typeof(w.v) = 'object' then w.v else '{}'::jsonb end) as o) as y
                 )
                 select 1 from w cross join unnest(texts) as t2(x)
                  where jsonb_typeof(w.v) = 'string' and strpos(public._gallery_fold_case(w.v #>> '{}'), t2.x) > 0)
         or exists (with recursive w(v) as (
                   select out #> p
                   union all
                   select y.v from w cross join lateral (
                     select a.el as v from jsonb_array_elements(case when jsonb_typeof(w.v) = 'array' then w.v else '[]'::jsonb end) as a(el)
                     union all
                     select o.value from jsonb_each(case when jsonb_typeof(w.v) = 'object' then w.v else '{}'::jsonb end) as o) as y
                 )
                 select 1 from w cross join unnest(texts2) as t2(x)
                  where jsonb_typeof(w.v) = 'string' and strpos(public._gallery_fold_case(replace(translate((w.v #>> '{}'), U&'\03F4\1F88\1F89\1F8A\1F8B\1F8C\1F8D\1F8E\1F8F\1F98\1F99\1F9A\1F9B\1F9C\1F9D\1F9E\1F9F\1FA8\1FA9\1FAA\1FAB\1FAC\1FAD\1FAE\1FAF\1FBC\1FCC\1FFC\2126\212A\212B', U&'\03B8\1F80\1F81\1F82\1F83\1F84\1F85\1F86\1F87\1F90\1F91\1F92\1F93\1F94\1F95\1F96\1F97\1FA0\1FA1\1FA2\1FA3\1FA4\1FA5\1FA6\1FA7\1FB3\1FC3\1FF3\03C9\006B\00E5'), U&'\0130', U&'i\0307')), t2.x) > 0) then
        out := out #- p;
      end if;
    end loop;
  end if;
  return out;
end;
$$;

revoke execute on function public._gallery_veil_fields(jsonb, jsonb, jsonb, boolean) from public, anon, authenticated;

-- ── (15) the DM projection of a copy, masked (SERVER-VEIL 20, R13) ────────────────────────────────────────────────
-- The source of a revealed person on a share that is not Reveal DM: the whole of what the per-member reveal (204) reads,
-- every string masked by the copy's hidden names (3) as the sanitizer's root pass masks every other text, an id never
-- text to mask, then its minted ids read as (10) reads them. A copy that hides nothing is (13)'s answer.
create or replace function public._gallery_dm_full_unseen(j jsonb)
returns jsonb
language sql
immutable
set search_path = public, pg_temp
as $$
  select public._gallery_unseen_capture_ids(public._gallery_mask_strings(d.full, n.names), n.names, d.full)
    from (select public._gallery_door_spelt_names(public._gallery_hidden_power_names(j)) as names offset 0) as n, -- a fence: the names read once; (19b) as the door spells them too
         (select public._gallery_dm_full_json(j) as full offset 0) as d; -- (S5): the copy before the mask, read once
$$;

revoke execute on function public._gallery_dm_full_unseen(jsonb) from public, anon, authenticated;

-- ── (11) the two readers that serve the maker's hides: each one line of its body (10) ──────────────────────────────

-- get_gallery_dossier: 216's body but for the overrides column
create or replace function public.get_gallery_dossier(dossier_slug text)
returns table (
  id uuid,
  public_slug text,
  name text,
  tier text,
  data jsonb,
  published_at timestamptz,
  updated_at timestamptz,
  view_count integer,
  is_curated boolean,
  gallery_description text,
  gallery_image_url text,
  gallery_image_alt text,
  gallery_tags text[],
  gallery_share_dm boolean,
  gallery_importable boolean,
  gallery_member_overrides jsonb,
  population integer,
  terrain text,
  government_type text,
  magic_level text,
  stability text,
  primary_resource text,
  threat_level text,
  net_votes integer,
  comment_count integer,
  chronicle jsonb,
  author_name text,
  aliveness integer
)
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select
    r.id,
    r.public_slug,
    r.name,
    r.tier,
    fin.data,
    r.published_at,
    r.updated_at,
    r.view_count,
    r.is_curated,
    r.gallery_description,
    r.gallery_image_url,
    r.gallery_image_alt,
    r.gallery_tags,
    s.gallery_share_dm,
    s.gallery_importable,
    -- 217 (10): each address of a maker's hide names a card the page draws, or leaves the served copy (the one rule)
    public._gallery_unseen_veil_addresses(fin.ov, case when s.gallery_share_dm then null else base.j end, fin.data),
    r.population,
    r.terrain,
    r.government_type,
    r.magic_level,
    r.stability,
    r.primary_resource,
    r.threat_level,
    r.net_votes,
    r.comment_count,
    public._gallery_public_chronicle_json(s.campaign_state -> 'eventLog', case when s.gallery_share_dm then null else base.j end) as chronicle,
    ap.external_name as author_name,
    r.aliveness
  from public.settlements s
  join public._gallery_public_tile_rows() r on r.id = s.id
  left join public.profiles ap on ap.id = s.user_id
  cross join lateral (
    select case
      when s.gallery_share_narrated
        and s.ai_data is not null
        and jsonb_typeof(s.ai_data -> 'aiSettlement') = 'object'
      -- 217 (12): a narrated copy taken before the hide is read with the stored town's hidden powers marked
      then case when s.gallery_share_dm then s.ai_data -> 'aiSettlement'
                else public._gallery_unseen_powers(s.ai_data -> 'aiSettlement', s.data) end
      else s.data
    end as j
    -- 217 (15): the share is not Reveal DM and an entry of the maker's carries a reveal
    , (s.gallery_share_dm is not true and jsonb_typeof(s.gallery_member_overrides) = 'object'
       and exists (select 1 from jsonb_each(s.gallery_member_overrides) as e(k, v)
                    where jsonb_typeof(e.v) = 'object' and e.v -> 'revealDm' is not null
                      and e.v -> 'revealDm' <> 'false'::jsonb)) as reveals
  ) base
  -- 217 (11): the served record and the served overrides, each read once (the record as 216 serves it)
  cross join lateral (
    select public._gallery_apply_member_overrides(
             case when s.gallery_share_dm then public._gallery_dm_full_json(base.j) else public._gallery_sanitize_public_json(base.j) end,
             -- 217 (15): a revealed person's source masked (not under Reveal DM, and only where an entry carries a reveal)
             case when base.reveals then public._gallery_dm_full_unseen(base.j) else public._gallery_dm_full_json(base.j) end,
             s.gallery_member_overrides, s.gallery_share_dm, s.gallery_importable, false
           ) as data,
           -- 217 (12): a share's frozen copy is read with the town's hidden powers marked (not under Reveal DM)
           case when base.reveals and jsonb_typeof(s.gallery_member_overrides #> '{$veil,snapshot}') = 'object'
                -- 217 (15): 204's public read of the frozen copy, its revealed person's source masked
                then (select jsonb_set(m.o, '{$veil,snapshot}', public._gallery_apply_member_overrides(
                               public._gallery_sanitize_public_json(m.o #> '{$veil,snapshot}'),
                               public._gallery_dm_full_unseen(m.o #> '{$veil,snapshot}'),
                               m.o, false, false, false))
                        from (select jsonb_set(s.gallery_member_overrides, '{$veil,snapshot}',
                                       public._gallery_unseen_powers(s.gallery_member_overrides #> '{$veil,snapshot}', base.j)) as o
                               offset 0) as m) -- a fence: the marked copy read once
                else public._gallery_public_member_overrides(
             case when s.gallery_share_dm is not true and jsonb_typeof(s.gallery_member_overrides #> '{$veil,snapshot}') = 'object'
                  then jsonb_set(s.gallery_member_overrides, '{$veil,snapshot}',
                         public._gallery_unseen_powers(s.gallery_member_overrides #> '{$veil,snapshot}', base.j))
                  else s.gallery_member_overrides end,
             s.gallery_share_dm) end as ov
    -- 217 (L, SERVER-VEIL 16): a fence, so the served record is computed once per read though two columns read it
    offset 0
  ) srv
  -- 217 (18; SERVER-VEIL 24, D2): the maker's hides at the addresses the page reads them by, read once
  cross join lateral (
    select public._gallery_veil_drawn(s.gallery_member_overrides, case when s.gallery_share_dm then null else base.j end,
             srv.data, srv.ov #> '{$veil,snapshot}') as o
    offset 0
  ) hides
  -- 217 (17; SERVER-VEIL 21, C17): a field the maker hid leaves the served record and a share's frozen copy, on every card
  -- kind, as the page withholds it
  cross join lateral (
    select public._gallery_veil_fields(srv.data, base.j, hides.o, false) as data,
           case when jsonb_typeof(srv.ov #> '{$veil,snapshot}') = 'object'
                -- a frozen copy is read by its own keys, never by a list's position
                then jsonb_set(srv.ov, '{$veil,snapshot}', public._gallery_veil_fields(srv.ov #> '{$veil,snapshot}', null, hides.o, true))
                else srv.ov end as ov
    offset 0
  ) fin
  where s.public_slug = dossier_slug
    and s.is_public = true
  limit 1;
$$;

-- _party_link_served: 215's body but for the overrides it serves
create or replace function public._party_link_served(s public.settlements)
returns jsonb
language sql
stable
set search_path = public, pg_temp
as $$
  select jsonb_build_object(
    -- R8 (the re-review of 2026-11-10): nothing but what HIDES travels. A gallery export in
    -- snapshot mode stores its frozen public copy at $veil.snapshot, and with Reveal DM (or a
    -- revealDm member) that copy is the DM projection; it never leaves on the link. 215: nor do the
    -- copy's time and the gallery page's mode ($veil.at, $veil.mode): the link always serves the
    -- saved row, and its page reads neither.
    -- 217 (10): each address of a maker's hide names a card the page draws, or leaves the served copy (the one rule)
    'gallery_member_overrides', public._gallery_unseen_veil_addresses(
      s.gallery_member_overrides #- '{$veil,snapshot}' #- '{$veil,at}' #- '{$veil,mode}', base.j, fin.j),
    'dossier', fin.j
  )
  from (
    select case
      when s.gallery_share_narrated
        and s.ai_data is not null
        and jsonb_typeof(s.ai_data -> 'aiSettlement') = 'object'
      -- 217 (12): a narrated copy taken before the hide is read with the stored town's hidden powers marked
      then public._gallery_unseen_powers(s.ai_data -> 'aiSettlement', s.data)
      else s.data
    end as j
  ) base
  -- R12 (the re-review of 2026-11-10): the sanitizer runs ONCE per read on the whole document;
  -- its result is both the splice's base and its only source.
  cross join lateral (select public._gallery_sanitize_public_json(base.j) as j) pub
  -- 217 (11): the dossier served, read once
  cross join lateral (select public._gallery_apply_member_overrides(
      pub.j, pub.j,
      s.gallery_member_overrides, false, s.gallery_importable, false
    ) as j offset 0) page -- (SERVER-VEIL 25, F8) a fence: the served record computed once a read, though read twice below
  -- 217 (16; SERVER-VEIL 20, R4): a hide of an event without an id or a name leaves the served record as absent
  cross join lateral (select public._gallery_veil_fields(page.j, base.j,
      public._gallery_veil_drawn(s.gallery_member_overrides, base.j, page.j, null), false) as j
    offset 0) fin; -- (17); (18; SERVER-VEIL 24, D2); (SERVER-VEIL 26, G3) a fence: the veil's work done once a read, though read twice above
$$;

revoke all on function public._party_link_served(public.settlements) from public, anon, authenticated;

-- ── (14) the import (SERVER-VEIL 19, R3 NARRATED): 131's body but for its base ──────────────────────────────────────
-- A narrated copy taken before the hide is read with the stored town's hidden powers marked (12), as the gallery read
-- reads it (not under Reveal DM). Its signature, its grant (signed-in users, 120's), its definer's rights and its pinned
-- search path are 131's.
create or replace function public.import_gallery_dossier(dossier_slug text)
returns table (
  id uuid,
  name text,
  tier text,
  data jsonb
)
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select
    s.id,
    s.name,
    s.tier,
    public._gallery_veil_fields(imp.j, base.j,
      -- 217 (18; SERVER-VEIL 24, D2): the maker's hides at the addresses the page reads them by
      public._gallery_veil_drawn(s.gallery_member_overrides, case when s.gallery_share_dm then null else base.j end, imp.j, null),
      false) as data -- 217 (17): a field the maker hid leaves, as the page withholds it
  from public.settlements s
  cross join lateral (
    select case
      when s.gallery_share_narrated
        and s.ai_data is not null
        and jsonb_typeof(s.ai_data -> 'aiSettlement') = 'object'
      -- 217 (14): a narrated copy taken before the hide is read with the stored town's hidden powers marked (12)
      then case when s.gallery_share_dm then s.ai_data -> 'aiSettlement'
                else public._gallery_unseen_powers(s.ai_data -> 'aiSettlement', s.data) end
      else s.data
    end as j
    -- 217 (15): the share is not Reveal DM and an entry of the maker's carries a reveal
    , (s.gallery_share_dm is not true and jsonb_typeof(s.gallery_member_overrides) = 'object'
       and exists (select 1 from jsonb_each(s.gallery_member_overrides) as e(k, v)
                    where jsonb_typeof(e.v) = 'object' and e.v -> 'revealDm' is not null
                      and e.v -> 'revealDm' <> 'false'::jsonb)) as reveals
  ) base
  -- the copy the import serves, read once (131's, with 217 (15))
  cross join lateral (
    select public._gallery_apply_member_overrides(
      case when s.gallery_share_dm then public._gallery_dm_full_json(base.j) else public._gallery_sanitize_public_json(base.j) end,
      -- 217 (15): a revealed person's source masked (not under Reveal DM, and only where an entry carries a reveal)
      case when base.reveals then public._gallery_dm_full_unseen(base.j) else public._gallery_dm_full_json(base.j) end,
      s.gallery_member_overrides, s.gallery_share_dm, s.gallery_importable, true
    ) as j
    offset 0
  ) imp
  where s.public_slug = dossier_slug
    and s.is_public = true
    and s.gallery_importable = true
    and auth.uid() is not null
    -- ── mig 120: IMPORT is premium (server-authoritative). Free/anon → 0 rows. ──
    and public.current_user_has_premium_access()
  limit 1;
$$;

-- ── (17) the shared map's member (SERVER-VEIL 21, C17) ──────────────────────────────────────────────────────────────
-- get_gallery_map: 216's body (the latest), by create or replace, but for each member's `settlement`: the share's hides
-- read and applied as the page reads them (17). Signature, grant, rights and search path unchanged.
create or replace function public.get_gallery_map(p_slug text)
returns jsonb language plpgsql security definer set search_path = public, pg_temp as $$
declare
  row      public.saved_maps;
  v_camp   jsonb;
  v_members jsonb;
begin
  select * into row from public.saved_maps where public_slug = p_slug and is_public = true;
  if not found then return null; end if;
  update public.saved_maps set view_count = view_count + 1 where id = row.id;

  if row.share_kind = 'map_with_campaign' and row.gallery_share_campaign then
    v_camp := coalesce(row.map_data->'campaign', row.map_data);
    -- Member dossiers — public-safe via the SAME sanitizers as the settlement
    -- gallery. settlementIds that aren't cloud rows (local-only) simply drop out.
    -- 088: also project each member's public_slug so the client can cross-link a
    -- member to its public gallery dossier (null when that member isn't published).
    select jsonb_agg(jsonb_build_object(
      'old_id',      s.id::text,
      'name',        s.name,
      'tier',        s.tier,
      'public_slug', case when s.is_public then s.public_slug else null end,
      -- 217 (17; SERVER-VEIL 21, C17): the share's hides read and applied as the page reads them
      -- (18; SERVER-VEIL 24, D2): at the addresses the page reads them by
      'settlement',  (select public._gallery_veil_fields(p.j, s.data, public._gallery_veil_drawn(s.gallery_member_overrides, s.data, p.j, null), false)
                        from (select public._gallery_sanitize_public_json(s.data) as j offset 0) as p),
      'chronicle',   case when not (state is not null
     and coalesce(state->>'phase', '') <> 'canon'
     and coalesce(state->>'canonizedAt', '') = ''
     and coalesce(state->'worldState'->>'canonizedAt', '') = '')
                     then public._gallery_public_chronicle_json(s.campaign_state -> 'eventLog', s.data) else '[]'::jsonb end
    )) into v_members
    from public.settlements s
    cross join lateral (select s.campaign_state as state) as member_state
    where s.id::text in (
      select jsonb_array_elements_text(coalesce(v_camp->'settlementIds', '[]'::jsonb))
    )
      -- CRITICAL (IDOR guard, 046): the owner may only ever expose their OWN
      -- settlements. settlementIds is owner-controlled free-form jsonb and this
      -- fn is SECURITY DEFINER (bypasses settlements RLS), so without this an
      -- owner could list another user's settlement UUIDs and leak their dossiers.
      and s.user_id = row.user_id
      and s.access_state = 'active';

    return jsonb_build_object(
      'slug', row.public_slug, 'name', row.name, 'kind', row.share_kind,
      'description', row.gallery_description, 'tags', to_jsonb(row.gallery_tags),
      -- 088: cover image + realm-arc summary projected for the detail header.
      'imageUrl', row.gallery_image_url, 'imageAlt', row.gallery_image_alt,
      'realmArcSummary', row.gallery_realm_arc_summary,
      -- ALLOWLIST the mapState fields the importer actually consumes (backdrop +
      -- placements + the sharer's published annotations). layers/viewport (which
      -- include GM display filters) are deliberately dropped; worldState /
      -- regionalGraph are siblings under v_camp and NEVER included.
      'mapState', (
        select jsonb_strip_nulls(jsonb_build_object(
          'fmgSnapshot',    ms->'fmgSnapshot',
          'seed',           ms->'seed',
          'customBackdrop', ms->'customBackdrop',
          'placements',     ms->'placements',
          'labels',         ms->'labels',
          'markers',        ms->'markers',
          'forests',        ms->'forests'
        )) from (select v_camp->'mapState' as ms) x
      ),
      -- 088: the shared-world panel is the STORED, pre-sanitized publish-time
      -- artifact (gallery_world_snapshot / _sections) — projected ONLY on the
      -- owner's gallery_share_world opt-in, and NEVER a live read of
      -- v_camp->'worldState' / 'regionalGraph' (those stay un-projected, per 046).
      'world', case when row.gallery_share_world then jsonb_strip_nulls(jsonb_build_object(
        'snapshot', row.gallery_world_snapshot,
        'sections', coalesce(row.gallery_world_sections, '[]'::jsonb)
      )) else null end,
      'members', coalesce(v_members, '[]'::jsonb)
    );
  end if;

  -- Default / kind='map' = blank-canvas backdrop only (Phase 1). 088: still carry
  -- the cover image + rich description so a plain map share has a header too.
  return jsonb_build_object(
    'slug', row.public_slug, 'name', row.name, 'kind', row.share_kind,
    'description', row.gallery_description, 'tags', to_jsonb(row.gallery_tags),
    'imageUrl', row.gallery_image_url, 'imageAlt', row.gallery_image_alt,
    'realmArcSummary', row.gallery_realm_arc_summary,
    'backdrop', public._gallery_map_backdrop(row.map_data)
  );
end $$;
