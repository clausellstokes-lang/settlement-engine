-- ════════════════════════════════════════════════════════════════════════════
-- 207 — the public dossier projection reads the card's veil bit: a face's house is
--       public where `institution.veiled` is false, stripped where it is true or absent
-- ════════════════════════════════════════════════════════════════════════════
-- AMENDED BEFORE FIRST APPLY by the pre-deploy review of 2026-11-10 (finding 4; the chair's
--   rulings R5 and R10): the hidden-power name mask was `replace` over the whole JSON text,
--   which raised on a name matching text outside a string (`true`, `null`, `1`, a single
--   space, `{`) and rewrote a key equal to a name. This body now masks inside string VALUES
--   only, by walking the document — never a key, never the settlement's own top-level `name`;
--   an empty or whitespace-only name is skipped; and the removal of a row stamped hidden sits
--   outside the name check. The SAME corrected mask is in every restatement (207, 208, 211),
--   so each file's body is sound by itself and a push that stops between files leaves a sound
--   sanitizer. Pinned by execution on all three bodies:
--   tests/security/gallerySanitizer.pglite.test.js.
-- THE CAUSE. FIX-EXPORT-KEYS (docs/FIX_EXPORT_KEYS_2026-11-07.md §3) found that a people
-- car face's `title` and `role` were ALREADY public: the car sets both to the face's
-- title, so a card minted for a HIDDEN power (the stress infiltrator, "Its presence is
-- not known to the settlement") or the face of a criminal house printed that title on
-- a public gallery page, and this function could not tell per row whether a house was
-- hidden. The chair's ruling of 2026-11-07, shape (a), "one source for the fact": every
-- writer of a card's `institution` stamps `institution.veiled: true | false` at birth
-- from ONE predicate (src/domain/people/cardVeil.js — the gallery veil's hideable house:
-- criminal, clandestine or an illegal brokerage; a hidden or criminal power for a
-- minted face), and this function READS the bit and never re-derives it. Measured at
-- the fix's tip over the 525 golden-master settlements: 14,366 faces carry the bit,
-- 1,359 veiled (879 criminal houses, 480 hidden-power mints); the soak 1,000: 29,020
-- faces, 1,616 veiled (docs/FIX_PUBLIC_VEIL_2026-11-07.md).
--
-- THE CHANGE (net-current recreate of 206's body — a mechanical diff, nothing else):
--   (1) a new constant npc_house_keys = ['institution','memberships']: on an NPC object
--       they are kept ONLY where `institution` is an object whose `veiled` is the JSON
--       false — the face row and the card's door return on a public card for an open
--       house (PEOPLE-6 §6), and the honorific prints as on the DM's card. THE SAME LAW
--       PER ENTRY (the chair's second ruling): every writer of `memberships` stamps each
--       entry's `veiled` from the predicate applied to THAT power, and only the entries
--       stamped false are kept — a membership in a hidden power (the infiltrator's
--       embedded assets, 5 on the soak 1,000) or a criminal one is dropped, as is an
--       unstamped entry and a `memberships` that is not an array;
--   (2) a new constant npc_house_named = ['title','role']: on an NPC object whose
--       `institution` is an OBJECT with `veiled` true or ABSENT (a card born before the
--       bit — fail-closed) they are stripped, so the public card shows the bare name and
--       nothing of the house. `role` goes with `title` because the car writes both as the
--       face's title (M-1b);
--   (3) an NPC object with NO institution RECORD — no object of kind 'house' | 'power'
--       naming a key (a card saved before the people car, a DM's person, `institution:
--       null`, a legacy string, a malformed object) — is untouched: npc_allowed, as at 206.
--       The record test is the client's (people/cardPowers.js :: cardInstitutionOf), so the
--       twins agree on every input;
--   (4) npc_allowed itself is 206's 9 keys, byte-identical; public_toplevel, the deeper
--       denylist, the covert drop, the is_npc_obj predicate, the recursion, `immutable`,
--       the pinned search_path and the grant posture are 206's, unchanged.
--
-- WHAT A READER SEES. A post-fix dossier: an open house's face carries its institution
-- (`{kind,key,family,title,veiled}`) and its memberships stamped open
-- (`[{power,rank,share,veiled:false}]`, each naming a power already public under
-- `powerStructure`); a veiled face carries neither, and no title or role. A dossier published by the people car BEFORE the fix
-- (an institution record with no bit) loses its faces' title and role — hiding more,
-- the sanctioned direction. A pre-car dossier projects exactly as at 206.
-- The DM's per-card ties eye (`field:npc:<id>:ties`, gallery_member_overrides.$veil)
-- stays a CLIENT-side projection (galleryVeil.js applyVeil), as it was for every other
-- tie: an open house's `institution` the DM shut with that eye is in this function's
-- output and removed on the client (FIX-EXPORT-KEYS §3.4; recorded, not changed).
-- _gallery_dm_full_json (the owner's explicit DM share) is untouched.
--
-- COUPLED CLIENT TWIN: src/domain/display/publicSafe.js NPC_HOUSE_KEYS and
-- NPC_HOUSE_NAMED_KEYS (character-identical to the two new constants), its per-row
-- isNpcKeyPublic and publicCard (the npcs[] projection and the roster-member gate) in
-- the same change; pinned by tests/security/gallerySanitizer.pglite.test.js (the
-- constants' parity and the executed proofs) and factionMemberPublicParity.pglite
-- (client == server, field for field).
--
-- ⚠️ WRITTEN, NOT APPLIED: committed for the owner to deploy after 206 (`supabase db
-- push` plus the applied-head bump in that SAME act). Until then the change is inert in
-- production.
--
-- CLOSE 2 (the chair's rulings CL-2 and CL-3, 2026-12-04): every head of the pending chain holds
--   204's guarantee. This re-creation runs 204's carries (_gallery_carry_canonical_words) on the
--   projection BEFORE its root pass, which runs over their result, and ends its ROOT in
--   _gallery_bare_user_edits(.., true). Depends on 204 (both helpers) as well.
-- Depends on: 206 (the net-current body), 093 (_gallery_apply_member_overrides, which
-- calls this by name). Re-runnable (`create or replace`, no signature change, no
-- re-grant).
-- @rollback: recreate 206's body verbatim — i.e. this same function without the two new
--   constants and the per-row house rule. Nothing is destroyed on reversal: the function
--   holds no state and mints no row; the only consequence is that every face's title and
--   role project publicly again and no face's institution or memberships do, as at 206.
-- ════════════════════════════════════════════════════════════════════════════

-- ════════════════════════════════════════════════════════════════════════════
-- 207 (SECOND SEAT) — THE HIDDEN POWER AND A VEILED FACE'S TIES, at the ROOT
-- ════════════════════════════════════════════════════════════════════════════
-- The chair's ruling (2026-11-08, the second seat): a hidden power's own row
-- (`powerStructure.factions[]` stamped `hidden: true` — the stress infiltrator, "Its
-- presence is not known to the settlement") must not be public, and nor may its NAME
-- anywhere else in the public JSON. MEASURED over the 525 and the soak 1,000 (the
-- record, docs/FIX_PUBLIC_VEIL_2026-11-07.md §12): the name rides the row itself, the
-- crisis cast's `stakes[].factionId` (both stress containers, object or array), the
-- conflicts naming it (`conflicts[]`, `powerStructure.conflicts[]`: parties and desc),
-- a niche contest (`contestsNiche`, on a second hidden row: it leaves with its row), and
-- once another power's `desc` (masked). And a veiled
-- face's TITLE rides its ties: `relationships[].npc1Role` (the `from` end) and
-- `npc2Role` (the `to` end). The stress TYPE stays public ("Military status:
-- infiltrated", W2 §F7): the power's identity is what is withheld.
-- The pass runs ONCE, at the root, over the sanitized output, with two sets read from
-- the ORIGINAL record: the hidden powers' names (each row's own stamped `hidden`, never
-- re-derived) and the veiled faces' ids (each card's own bit, by the house-record test
-- below). It lives INSIDE this one function (no helper), so every caller and every
-- extraction of the net-current body gets it. Mirrors publicSafe.js :: publicVeilPass.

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
    'structuralViolations','thesis','tier'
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
    -- CLOSE 2 (CL-2, CL-3): every head of the pending chain holds 204's guarantee. 204's carries run
    -- HERE, on the projection BEFORE the root pass, so each compares like with like; the root pass
    -- below runs over their RESULT, and every edit ledger is the bare fact LAST (the root return).
    if is_toplevel then
      out := public._gallery_carry_canonical_words(out, value);
    end if;
    -- 207 (second seat): THE ROOT PASS. The hidden powers' names (each row's own stamped
    -- `hidden`) and the veiled faces' ids (each card's own bit, by the house-record test
    -- above, stamped true or absent), from the ORIGINAL record.
    if is_toplevel then
      select coalesce(array_agg(distinct nm), '{}') into hidden_names
        from jsonb_array_elements(case when jsonb_typeof(value -> 'powerStructure' -> 'factions') = 'array'
                                       then value -> 'powerStructure' -> 'factions' else '[]'::jsonb end) as f(row)
             cross join lateral (values (row ->> 'faction')) as n(nm)
       where jsonb_typeof(row) = 'object' and (row -> 'hidden') = 'true'::jsonb
         -- R11 (2026-11-10): blank is ONE explicit class, the same as the client's (JavaScript's \s set):
         -- a name made only of these characters (a no-break space included) masks nothing.
         and nm is not null and nm ~ '[^ \t\n\r\f\v   -     　﻿]';
      select coalesce(array_agg(n ->> 'id'), '{}') into veiled_ids
        from jsonb_array_elements(case when jsonb_typeof(value -> 'npcs') = 'array'
                                       then value -> 'npcs' else '[]'::jsonb end) as t(n)
       where jsonb_typeof(n) = 'object'
         and (n ->> 'id') is not null
         and jsonb_typeof(n -> 'institution') = 'object'
         and (n -> 'institution' ->> 'kind') in ('house', 'power')
         and coalesce(nullif(n -> 'institution' ->> 'key', ''), nullif(n -> 'institution' ->> 'name', '')) is not null
         and not coalesce((n -> 'institution' -> 'veiled') = 'false'::jsonb, false);
      -- a veiled face's title by its ties: the `from` end's npc1Role, the `to` end's npc2Role
      if coalesce(array_length(veiled_ids, 1), 0) > 0 and jsonb_typeof(out -> 'relationships') = 'array' then
        out := jsonb_set(out, '{relationships}', (
          select coalesce(jsonb_agg(
                   case when jsonb_typeof(r) = 'object' then
                     (case when coalesce((r ->> 'from') = any(veiled_ids), false) then r - 'npc1Role' else r end)
                     - (case when coalesce((r ->> 'to') = any(veiled_ids), false) then 'npc2Role' else '' end)
                   else r end
                   order by ord), '[]'::jsonb)
            from jsonb_array_elements(out -> 'relationships') with ordinality as t(r, ord)));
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
                           or coalesce((f ->> 'faction') = any(hidden_names), false)), false)));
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
                          and exists (select 1 from jsonb_array_elements_text(c -> 'parties') as p(party)
                                       where p.party = any(hidden_names)), false)));
          end if;
        end loop;
        -- the crisis cast's stakes naming a hidden power, at both stress homes (one entry, or an array)
        foreach key in array array['stress', 'stressors'] loop
          if jsonb_typeof(out -> key) = 'object' and jsonb_typeof(out -> key -> 'cast' -> 'stakes') = 'array' then
            out := jsonb_set(out, array[key, 'cast', 'stakes'], (
              select coalesce(jsonb_agg(st order by ord), '[]'::jsonb)
                from jsonb_array_elements(out -> key -> 'cast' -> 'stakes') with ordinality as t(st, ord)
               where not coalesce(jsonb_typeof(st) = 'object' and (st ->> 'factionId') = any(hidden_names), false)));
          elsif jsonb_typeof(out -> key) = 'array' then
            out := jsonb_set(out, array[key], (
              select coalesce(jsonb_agg(
                       case when jsonb_typeof(e) = 'object' and jsonb_typeof(e -> 'cast' -> 'stakes') = 'array' then
                         jsonb_set(e, '{cast,stakes}', (
                           select coalesce(jsonb_agg(st order by so), '[]'::jsonb)
                             from jsonb_array_elements(e -> 'cast' -> 'stakes') with ordinality as s2(st, so)
                            where not coalesce(jsonb_typeof(st) = 'object' and (st ->> 'factionId') = any(hidden_names), false)))
                       else e end
                       order by eo), '[]'::jsonb)
                from jsonb_array_elements(out -> key) with ordinality as t(e, eo)));
          end if;
        end loop;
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
          masked := leaf_text;
          foreach txt in array hidden_names loop
            masked := replace(masked, txt, 'an unseen interest');
          end loop;
          if masked is distinct from leaf_text then
            out := jsonb_set(out, leaf_path, to_jsonb(masked));
          end if;
        end loop;
      end if;
    end if;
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

-- Preserve the original grant posture (020 revoked from public; unchanged at 207).
revoke execute on function public._gallery_sanitize_public_json(jsonb, text[]) from public;

comment on function public._gallery_sanitize_public_json(jsonb, text[]) is
  'Public dossier JSON projection. TOP-LEVEL keys are gated by an explicit allowlist (fail closed — mirrors publicSafe.js PUBLIC_TOPLEVEL_KEYS); deeper levels keep the recursive DM-private denylist (incl. seed/_config so config._seed cannot leak — 099; latentPantheon so the unrevealed starting pantheon cannot leak — 128; note narrowed to dossierNotes/tabNotes/\ynotes?\y so public economics-attribution notes survive — 130) + NPC allowlist (033) applied to npcs[] elements AND roster members (paths ending ''members'' under a ''factions'' ancestor — 189; since 206 only a deeper roster such as powerStructure.factions[].members, fail-closed) + a VALUE-level covert drop (142): any non-root object flagged covert:true is dropped whole. 206: the people car''s three retired keys (top-level factions, npc factionAffiliation / secondaryAffiliation) are no longer public. 207: the card''s veil bit — an NPC object''s institution and memberships are public only where institution.veiled is false (each membership only where its own veiled is false), and a face whose institution is an object with veiled true or absent loses title and role (fail-closed); a card with no institution object takes the 206 allowlist unchanged. search_path pinned public, pg_temp (111/131). _gallery_dm_full_json left net-current at 121 (its _regenSeed strip preserved); _gallery_world_snapshot_is_safe already rejects covert-keyed snapshots (net-current 136).';
