-- ════════════════════════════════════════════════════════════════════════════
-- 214 — the ledger-leak cure (204) re-laid over the working line's public sanitizer
-- ════════════════════════════════════════════════════════════════════════════
-- THE CLOSE (the fourteenth chair's START-CLOSE, unit C2; 2026-12-02). Production applied
-- master's 204_bare_user_edit_ledgers_public.sql (the ledger-leak cure) on 2026-12-02, so the
-- working line's own migrations moved from 204..212 to 205..213 (the thirteenth chair's ruling,
-- OWNER-REQUEST step 4). Four of them (206, 207, 208, 211) re-create
-- public._gallery_sanitize_public_json from 189's lineage WITHOUT 204's root cure, and the
-- last of them wins: after 001..213 the public sanitizer would serve every DM edit ledger whole
-- again (the words a DM replaced, and when) and the generated words in every second home.
-- This file is the head that re-lays the cure. MEASURED (THE CLOSE's rehearsal under PGlite):
-- of 204's ten functions, ONLY the sanitizer is re-created by 205..213; the other nine stand
-- as 204 wrote them, but one of them, _gallery_carry_tie_role, reads a tie's parties at
-- npc1Id/npc2Id, which the working line's ties no longer carry (PEOPLE-4 TIES, R-P7: a tie is
-- directed, its ends `from` and `to`), so on the line it withheld EVERY public tie role.
-- THE CHANGE:
--   (1) public._gallery_sanitize_public_json: 211's body VERBATIM (the net-current body: the
--       top-level allowlist with publicProse, the veil bit, the root pass over hidden powers and
--       veiled faces, the hall-capture strip, the walked name mask) but for its ROOT, which now
--       carries 204's cure: _gallery_carry_canonical_words BEFORE the root pass (CLOSE 2, CL-2:
--       each carry compares like with like, and the pass runs over its result), then
--       _gallery_bare_user_edits(.., true) LAST. The client twin places them alike.
--       Its grant posture is unchanged (create or replace keeps the ACL; the revoke re-stated).
--   (2) public._gallery_carry_tie_role: 204's body but for the end it reads: `from` (npc1's) or
--       `to` (npc2's) when the tie carries it as a non-empty string, else 204's npc1Id/npc2Id
--       (a legacy tie). The client twin: publicSafe.js :: carryCanonicalWords (THE CLOSE).
-- CLOSE 2 (the chair's ruling CL-3, 2026-12-04): every head of the pending chain now holds 204's
--   guarantee: 206, 207, 208 and 211 each carry the cure in their own re-creation (CL-2's order from
--   207 on), so (1) above repeats 211's code (its comments aside) and is KEPT as the last re-lay, its
--   number in the plan the owner runs; (2) is unchanged and still needed (no earlier head re-states it).
-- NOTHING ELSE: no table, column, policy, row or stored data; no other function. 204's other
-- eight functions and its grants stand as 204 wrote them.
-- APPLYING THIS FILE IS THE OWNER'S HAND, at the deploy: `supabase db push` (after 205..213).
-- Depends on: 204 (the helpers), 211 (the net-current sanitizer body).
-- Re-runnable (`create or replace`, no signature change; the revokes are idempotent).
-- @rollback: re-apply 211's body of _gallery_sanitize_public_json and 204's body of
--   _gallery_carry_tie_role verbatim. Nothing is destroyed on reversal: neither function holds
--   state; the public sanitizer then serves the edit ledgers whole again (the leak 204 closed).
-- Guarded by: tests/security/ledgerLeakSql.pglite.test.js (the real chain, as anon),
--   tests/security/closeHead214.pglite.test.js (this file's two changes on the whole chain).
-- ════════════════════════════════════════════════════════════════════════════

-- ── The public sanitizer: 211's body, the ROOT ending in the cure ────────────────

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
      -- a veiled face's title by its ties: the `from` end's npc1Role, the `to` end's npc2Role; and a tie with a
      -- withheld end is served without its description and its tension (CL-5, the fifteenth chair's ruling of 2026-12-04)
      if coalesce(array_length(veiled_ids, 1), 0) > 0 and jsonb_typeof(out -> 'relationships') = 'array' then
        out := jsonb_set(out, '{relationships}', (
          select coalesce(jsonb_agg(
                   case when jsonb_typeof(r) = 'object' then
                     (case when coalesce((r ->> 'from') = any(veiled_ids), false) then r - 'npc1Role' else r end)
                     - (case when coalesce((r ->> 'to') = any(veiled_ids), false) then 'npc2Role' else '' end)
                     - (case when coalesce((r ->> 'from') = any(veiled_ids), false) or coalesce((r ->> 'to') = any(veiled_ids), false)
                             then array['description', 'tension'] else '{}'::text[] end)
                   else r end
                   order by ord), '[]'::jsonb)
            from jsonb_array_elements(out -> 'relationships') with ordinality as t(r, ord)));
      end if;
      -- CL-5b: the relationship the page leads with, where it has a withheld end (a veiled face's name), is served without
      -- its prose (`full`, `phrasing`, `tension`), as the tie itself is above
      if coalesce(array_length(veiled_ids, 1), 0) > 0 and jsonb_typeof(out -> 'prominentRelationship') = 'object'
         and exists (select 1 from jsonb_array_elements(case when jsonb_typeof(out -> 'npcs') = 'array' then out -> 'npcs' else '[]'::jsonb end) as t(n)
                      where jsonb_typeof(n) = 'object' and (n ->> 'id') = any(veiled_ids) and jsonb_typeof(n -> 'name') = 'string'
                        and ((n -> 'name') = (out -> 'prominentRelationship' -> 'npc1') or (n -> 'name') = (out -> 'prominentRelationship' -> 'npc2'))) then
        out := jsonb_set(out, '{prominentRelationship}', (out -> 'prominentRelationship') - array['full', 'phrasing', 'tension']);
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
                             then jsonb_set(f, '{contestsNiche}', 'true'::jsonb) else f end) - array['captureState', 'modifier']
                     else f - 'captureState' end order by ord), '[]'::jsonb)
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

-- Preserve the original grant posture (020 revoked from public; unchanged at 207, 208 and 211).
revoke execute on function public._gallery_sanitize_public_json(jsonb, text[]) from public;

comment on function public._gallery_sanitize_public_json(jsonb, text[]) is
  'Public dossier JSON projection. TOP-LEVEL keys are gated by an explicit allowlist (fail closed — mirrors publicSafe.js PUBLIC_TOPLEVEL_KEYS); deeper levels keep the recursive DM-private denylist (incl. seed/_config so config._seed cannot leak — 099; latentPantheon so the unrevealed starting pantheon cannot leak — 128; note narrowed to dossierNotes/tabNotes/\ynotes?\y so public economics-attribution notes survive — 130) + NPC allowlist (033) applied to npcs[] elements AND roster members (paths ending ''members'' under a ''factions'' ancestor — 189; since 206 only a deeper roster such as powerStructure.factions[].members, fail-closed) + a VALUE-level covert drop (142): any non-root object flagged covert:true is dropped whole. 206: the people car''s three retired keys (top-level factions, npc factionAffiliation / secondaryAffiliation) are no longer public. 207: the card''s veil bit — an NPC object''s institution and memberships are public only where institution.veiled is false (each membership only where its own veiled is false), and a face whose institution is an object with veiled true or absent loses title and role (fail-closed); a card with no institution object takes the 206 allowlist unchanged. search_path pinned public, pg_temp (111/131). _gallery_dm_full_json left net-current at 121 (its _regenSeed strip preserved); _gallery_world_snapshot_is_safe already rejects covert-keyed snapshots (net-current 136). 208: THE HALL''S HOLD IS DM-ONLY — powerStructure.criminalCaptureState and every factions[].captureState are stripped, and every factionRelationships[] row carrying a captureState or typed corrupted is dropped whole (client twin publicSafe.js :: publicVeilPass); _gallery_world_snapshot_is_safe untouched (the simulation''s factionStates ladder stays acceptable). 211: publicProse joins the top-level allowlist — the owner''s composed blocks drawn owner-side (player audience, the record''s seed) and carried as text; the seed never travels (STYLE-RULINGS-2 B10(a)). 214: the ROOT call carries the ledger-leak cure (204''s, re-laid over the line): every second home carries its canonical entity''s current words (_gallery_carry_canonical_words, run BEFORE the root pass so each carry compares like with like and the pass runs over its result) and every edit ledger is the bare fact, last (_gallery_bare_user_edits).';

-- ── 204's tie-role carry, reading the working line's directed ends ────────────

create or replace function public._gallery_carry_tie_role(tie jsonb, people jsonb, side text)
returns jsonb
language sql
immutable
set search_path = public, pg_temp
as $$
  select case
    when not (tie ? ('npc' || side || 'Role')) then tie
    when public._gallery_only_match(people, 'id', end_id) ? 'role'
      then tie || jsonb_build_object('npc' || side || 'Role',
        public._gallery_only_match(people, 'id', end_id) -> 'role')
    else tie - ('npc' || side || 'Role')
  end
  from (select case
          when jsonb_typeof(tie -> (case when side = '1' then 'from' else 'to' end)) = 'string'
               and tie ->> (case when side = '1' then 'from' else 'to' end) <> ''
            then tie -> (case when side = '1' then 'from' else 'to' end)
          else tie -> ('npc' || side || 'Id')
        end as end_id) e;
$$;

revoke execute on function public._gallery_carry_tie_role(jsonb, jsonb, text) from public, anon, authenticated;
