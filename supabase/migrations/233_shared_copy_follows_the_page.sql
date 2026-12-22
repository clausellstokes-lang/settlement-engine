-- ────────────────────────────────────────────────────────────────────────────
-- 233_shared_copy_follows_the_page.sql
--
-- THE SHARED COPY KEEPS A CRISIS'S PARTS BACK WITH THE PLOT HOOKS (the twenty-fifth chair's order of 2026-12-21). Joins after 232.
--
-- AUTHORED, NEVER APPLIED BY A BUILDER: the owner applies it by their own hands, after 226 to 232.
--
-- ── WHAT THIS DOES
--   _gallery_sanitize_public_json(jsonb, text[]): 217's body with one cut: where a hook's key leaves the served record, `cast`
--   leaves each entry of `stress` and `stressors` (one entry or a list), with the maker's own line of it (`castRoles`) and
--   that line's mark. It acts when a copy is read, so a copy taken before it is covered: on the listed read (a page frozen
--   earlier included), the private link, its live refresh, the preview, a shared map's member and the import. Where the maker
--   has let the hooks out (Hide all secrets at No) that function is not the one read, and nothing changes. Its grants as 217
--   leaves them.
--   get_gallery_dossier(text): 231's body with one condition: the chronicle is served where the stored row's own lifecycle is
--   canon, or it has none, as the shared map's member read serves it (225); else it is an empty list. The shared copy keeps the
--   log alone, so the condition reads the row. Its grants as 231 leaves them.
--   _hooks_cut(jsonb, boolean), new, for no client role; _closed_cards(settlements) and _closed_cards_cut(jsonb, text[], boolean),
--   225's bodies with the lines marked 233: a tab or a box the maker closed is closed for every reader, whatever the switch over
--   secrets says. Their grants as 225 leaves them.
--
-- ── WHAT THIS DOES NOT DO
--   No table, column, row, row rule, trigger or default is touched, and no stored value; no other key of a crisis is touched.
--
-- @rollback: restate _gallery_sanitize_public_json from 217, get_gallery_dossier from 231, and _closed_cards(public.settlements) and
--   _closed_cards_cut(jsonb, text[], boolean) from 225; drop function public._hooks_cut(jsonb, boolean). No data moves either way.
-- ────────────────────────────────────────────────────────────────────────────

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
      -- 233: a crisis's parts are kept back with the plot hooks, at both of its homes (one entry or a list), the maker's line
      -- of them and its mark included. The client twin: galleryVeil.js GROUPING_REMOVERS 'tab:plot_hooks'.
      if path[1] in ('stress', 'stressors')
         and ((array_length(path, 1) = 1 and key in ('cast', 'castRoles'))
              or (array_length(path, 1) = 2 and path[2] = '_userEdits' and key = 'castRoles')) then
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
revoke execute on function public._gallery_sanitize_public_json(jsonb, text[]) from public, anon, authenticated;

-- ── a tab or a box the maker closed is closed for every reader ──────────────────────────────────────────────────────
create or replace function public._hooks_cut(j jsonb, top boolean default true)
returns jsonb
language sql
immutable
set search_path = public, pg_temp
as $$
  -- the page's twin: galleryVeil.js GROUPING_REMOVERS 'tab:plot_hooks' (a key that holds "hook", at any depth; the floor of the
  -- record as it stands; a crisis's parts with them, and their mark, which leaves no empty list of marks)
  select case jsonb_typeof(j)
    when 'object' then (
      select coalesce(jsonb_object_agg(e.key, case
               when top and e.key in ('id', 'name', 'tier', 'population', 'config') then e.value
               when top and e.key in ('stress', 'stressors') then (
                 select case when jsonb_typeof(e.value) = 'array' then coalesce(jsonb_agg(x.v order by x.n), '[]'::jsonb) else (jsonb_agg(x.v) -> 0) end
                   from (select r.n, case when jsonb_typeof(r.v) = 'object'
                                          then (public._hooks_cut(r.v, false) - 'cast' - 'castRoles' - '_userEdits')
                                               || case when coalesce((r.v -> '_userEdits') - 'castRoles', '{}'::jsonb) = '{}'::jsonb then '{}'::jsonb
                                                       else jsonb_build_object('_userEdits', public._hooks_cut((r.v -> '_userEdits') - 'castRoles', false)) end
                                          else r.v end as v
                           from jsonb_array_elements(case when jsonb_typeof(e.value) = 'array' then e.value else jsonb_build_array(e.value) end) with ordinality as r(v, n)) as x)
               else public._hooks_cut(e.value, false) end), '{}'::jsonb)
        from jsonb_each(j) as e
       where e.key !~* 'hook' or top and e.key in ('id', 'name', 'tier', 'population', 'config'))
    when 'array' then (
      select coalesce(jsonb_agg(public._hooks_cut(x.v, false) order by x.n), '[]'::jsonb) from jsonb_array_elements(j) with ordinality as x(v, n))
    else j end;
$$;
revoke all on function public._hooks_cut(jsonb, boolean) from public, anon, authenticated;

create or replace function public._closed_cards(s public.settlements)
returns text[]
language sql
stable
set search_path = public, pg_temp
as $$
  select coalesce(array_agg(distinct c.x), '{}'::text[]) from (
    -- 233: a card by its name without 'card:'; a tab and a box by their whole address
    select case when l.a like 'card:%' then substr(l.a, 6) else l.a end as x
      from unnest(array[s.gallery_member_overrides, s.shared_copy -> 'gallery_member_overrides']) as o(v)
     cross join lateral (
       select distinct on (x.d ->> 'address') x.d ->> 'address' as a, (x.d -> 'hidden') = 'true'::jsonb as h
         from jsonb_array_elements(case when jsonb_typeof(o.v #> '{$veil,deltas}') = 'array' then o.v #> '{$veil,deltas}' else '[]'::jsonb end)
              with ordinality as x(d, n)
        where jsonb_typeof(x.d) = 'object' and jsonb_typeof(x.d -> 'address') = 'string' and jsonb_typeof(x.d -> 'hidden') = 'boolean'
        order by x.d ->> 'address', x.n desc) as l
     where l.h and l.a ~ '^(card:(npc|institution|faction|event|tension|conflict|relationship):.|tab:.|block:.)'
    union all
    select 'npc:' || e.key
      from unnest(array[s.gallery_member_overrides, s.shared_copy -> 'gallery_member_overrides']) as o(v)
     cross join lateral jsonb_each(case when jsonb_typeof(o.v) = 'object' then o.v else '{}'::jsonb end) as e
     where e.key <> '$veil' and jsonb_typeof(e.value) = 'object' and (e.value -> 'revealDm') = 'false'::jsonb
    union all
    select 'whole:institution:' || public._gallery_veil_card_id('institution', i.v)
      from unnest(array[s.data, s.shared_copy -> 'data']) as r(j)
     cross join lateral (select r.j -> 'institutions' as l
                         union all
                         -- (5) (EDIT MODE 16) a house removed from the town, kept for the veil alone
                         select r.j -> 'goneInstitutions'
                         union all
                         select b.value from jsonb_each(case when jsonb_typeof(r.j #> '{defenseProfile,institutions}') = 'object'
                                                             then r.j #> '{defenseProfile,institutions}' else '{}'::jsonb end) as b) as h
     cross join lateral jsonb_array_elements(case when jsonb_typeof(h.l) = 'array' then h.l else '[]'::jsonb end) as i(v)
     where public._hideable_house(i.v) and public._gallery_veil_card_id('institution', i.v) is not null
    -- (B) (EDIT MODE 15) on a copy pressed under the new rules, what the share holds back to start with is closed, whatever eye is
    -- written: each house of the default set, beside its 'whole:', and the default set's blocks, which the cut takes as the page does
    union all
    select case when d.a like 'card:institution:%' then 'institution:' || substr(d.a, char_length('card:institution:') + 1) else d.a end
      from unnest(array[s.data, s.shared_copy -> 'data']) as r(j)
     cross join lateral unnest(public._default_veil(r.j)) as d(a)
     where (s.shared_copy -> 'pressed') = 'true'::jsonb and (d.a like 'card:institution:%' or d.a like 'block:%')
    -- (5) (EDIT MODE 16) a house removed from the town is held back to start with exactly as if it stood: its card as the default
    -- set's card of a house of its class
    union all
    select 'institution:' || public._gallery_veil_card_id('institution', g.v)
      from unnest(array[s.data, s.shared_copy -> 'data']) as r(j)
     cross join lateral jsonb_array_elements(case when jsonb_typeof(r.j -> 'goneInstitutions') = 'array' then r.j -> 'goneInstitutions' else '[]'::jsonb end) as g(v)
     where (s.shared_copy -> 'pressed') = 'true'::jsonb and public._hideable_house(g.v)
       and public._gallery_veil_card_id('institution', g.v) is not null) as c;
$$;
revoke all on function public._closed_cards(public.settlements) from public, anon, authenticated;

create or replace function public._closed_cards_cut(served jsonb, closed text[], placed boolean)
returns jsonb
language plpgsql
immutable
set search_path = public, pg_temp
as $$
declare
  out jsonb := served;
  kind text;
  p text[];
  lst jsonb;
  c jsonb;
  keep jsonb;
  names text[];
  k text;
  i integer;
  pid text[];
  pname text[];
  hslug text[];
  hname text[];
  hspell text[];
  pwr boolean;
  tail jsonb;
  hp text[];
  hforms text[];
  sforms text[];
  fx text[];
  blk text;
  wdrop boolean := false;
begin
  if jsonb_typeof(served) is distinct from 'object' or cardinality(closed) = 0 then
    return case when jsonb_typeof(served) = 'object' then served - 'goneInstitutions' else served end; -- (5) (EDIT MODE 16) sent on no road
  end if;
  -- (5) (EDIT MODE 16) the houses removed from the town (`goneInstitutions`, laid on the record by the read): read below as houses
  -- that stand for the veil alone; never sent
  out := served - 'goneInstitutions';
  -- (the chair's message of 20:44 UTC, (r) for a closed power) a closed power of the counted category, as the served record holds it
  -- before its card is cut
  pwr := exists (select 1 from jsonb_array_elements(case when jsonb_typeof(served #> '{powerStructure,factions}') = 'array' then served #> '{powerStructure,factions}' else '[]'::jsonb end
                                                    || case when jsonb_typeof(served -> 'factions') = 'array' then served -> 'factions' else '[]'::jsonb end) as f(v)
                  where jsonb_typeof(f.v) = 'object' and (f.v -> 'category') = '"criminal"'::jsonb
                    and ('faction:' || coalesce(public._gallery_veil_card_id('faction', f.v), '')) = any(closed));
  -- (E) the closed people as the served record holds them, before their cards are cut: their own ids and names
  select coalesce(array_agg(distinct x.id) filter (where x.id is not null), '{}'::text[]),
         coalesce(array_agg(distinct x.nm) filter (where x.nm is not null), '{}'::text[])
    into pid, pname
    from (select case when jsonb_typeof(h.c -> 'id') = 'string' and (h.c ->> 'id') <> '' then h.c ->> 'id' end as id,
                 case when jsonb_typeof(h.c -> 'name') = 'string' and btrim(h.c ->> 'name') <> '' then h.c ->> 'name' end as nm
            from (select v from jsonb_array_elements(case when jsonb_typeof(served -> 'npcs') = 'array' then served -> 'npcs' else '[]'::jsonb end) as v
                  union all
                  select m.v from jsonb_array_elements(case when jsonb_typeof(served #> '{powerStructure,factions}') = 'array' then served #> '{powerStructure,factions}' else '[]'::jsonb end
                                                       || case when jsonb_typeof(served -> 'factions') = 'array' then served -> 'factions' else '[]'::jsonb end) as f(v)
                   cross join lateral jsonb_array_elements(case when jsonb_typeof(f.v -> 'members') = 'array' then f.v -> 'members' else '[]'::jsonb end) as m(v)) as h(c)
           where jsonb_typeof(h.c) = 'object' and ('npc:' || coalesce(public._gallery_veil_card_id('npc', h.c), '')) = any(closed)) as x;
  -- (G, the chair's ruling by message) the ids withheld with a closed house of crime or hidden house leave as a closed
  -- person's do; (the chair's ruling by message of 16:02 UTC on 2026-12-18) the other spellings of a closed house of crime: its
  -- catalogue name and its label in the safety list, which a maker's rename does not change. (EDIT MODE 14) All read from THE ONE
  -- GATHERING (_closed_house_forms), which the chronicle cut reads too.
  select coalesce(array_agg(distinct f.t) filter (where f.form = 'slug' and char_length(f.t) >= 3), '{}'::text[]),
         coalesce(array_agg(distinct f.t) filter (where f.form = 'lname' and f.t <> ''), '{}'::text[]),
         coalesce(array_agg(distinct f.t) filter (where f.form = 'crime' and f.home in ('roster', 'gone')), '{}'::text[])
    into hslug, hname, hspell
    from public._closed_house_forms(served, closed) as f;
  if cardinality(hslug) > 0 then
    select pid || coalesce(array_agg(distinct x.id), '{}'::text[]) into pid
      from (select h.c ->> 'id' as id
              from (select v from jsonb_array_elements(case when jsonb_typeof(served -> 'npcs') = 'array' then served -> 'npcs' else '[]'::jsonb end) as v
                    union all
                    select m.v from jsonb_array_elements(case when jsonb_typeof(served #> '{powerStructure,factions}') = 'array' then served #> '{powerStructure,factions}' else '[]'::jsonb end
                                                         || case when jsonb_typeof(served -> 'factions') = 'array' then served -> 'factions' else '[]'::jsonb end) as f(v)
                     cross join lateral jsonb_array_elements(case when jsonb_typeof(f.v -> 'members') = 'array' then f.v -> 'members' else '[]'::jsonb end) as m(v)) as h(c)
             where jsonb_typeof(h.c) = 'object' and jsonb_typeof(h.c -> 'id') = 'string'
               and exists (select 1 from unnest(hslug) as g where position(g in lower(h.c ->> 'id')) > 0)) as x;
  end if;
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
    lst := out #> p;
    continue when jsonb_typeof(lst) is distinct from 'array';
    keep := '[]'::jsonb;
    tail := '[]'::jsonb;
    for i in 0 .. jsonb_array_length(lst) - 1 loop
      c := lst -> i;
      if jsonb_typeof(c) = 'object' and (kind || ':' || coalesce(public._gallery_veil_card_id(kind, c), '')) = any(closed) then
        names := case kind when 'npc' then array['name'] when 'institution' then array['name', 'label']
                           when 'faction' then array['faction', 'name'] when 'event' then array['name', 'title', 'label']
                           when 'tension' then array['name'] else array[]::text[] end;
        -- the card's name: the first of its kind's name keys it holds (a power keeps both of its two)
        names := array(select n.k from unnest(names) with ordinality as n(k, o)
                        where jsonb_typeof(c -> n.k) = 'string' and btrim(c ->> n.k) <> ''
                          and (kind = 'faction' or n.o = (select min(m.o) from unnest(names) with ordinality as m(k, o)
                                                            where jsonb_typeof(c -> m.k) = 'string' and btrim(c ->> m.k) <> '')));
        continue when cardinality(names) = 0
          or (kind = 'institution' and ('whole:institution:' || coalesce(public._gallery_veil_card_id(kind, c), '')) = any(closed));
        c := (select jsonb_object_agg(e.key, e.value) from jsonb_each(c) as e
               where e.key = any(names) or (kind <> 'npc' and e.key = 'id' and jsonb_typeof(e.value) = 'string' and (e.value #>> '{}') <> ''));
        -- (F2-B) in every other list a card sent by its name alone stands after the others
        if placed then
          tail := tail || jsonb_build_array(jsonb_build_object('k', public._name_order_key(c ->> names[1]), 'n', i, 'c', c));
          continue;
        end if;
      end if;
      keep := keep || jsonb_build_array(c);
    end loop;
    out := jsonb_set(out, p, keep || coalesce((select jsonb_agg(x.v -> 'c' order by (x.v ->> 'k') collate "C", (x.v ->> 'n')::integer)
                                                 from jsonb_array_elements(tail) as x(v)), '[]'::jsonb));
  end loop;
  -- (7) (EDIT MODE 17) WHAT THE RULE OF WEIGHT WRITES IS HELD BACK AS THE HOUSE IS: for a house the cut holds back whole, the power
  -- entry that names it (its own power, its person included) is not sent, and the power rule below engages as for a closed power's
  -- card; the income line written for it is not sent, as a held house's forged income line is not. (7b) (EDIT MODE 17) a small
  -- widening of (7), by message: every form the line rule holds a house by (its name and its other spellings)
  if cardinality(hname) > 0 or cardinality(hspell) > 0 then
    foreach k in array array['powerStructure.factions', 'factions'] loop
      hp := string_to_array(k, '.');
      continue when jsonb_typeof(out #> hp) is distinct from 'array';
      if exists (select 1 from jsonb_array_elements(out #> hp) as f(v)
                  where jsonb_typeof(f.v) = 'object'
                    and (lower(btrim(case when jsonb_typeof(f.v -> 'faction') = 'string' then f.v ->> 'faction' else '' end)) = any(hname || hspell)
                         or lower(btrim(case when jsonb_typeof(f.v -> 'institution') = 'string' then f.v ->> 'institution' else '' end)) = any(hname || hspell))) then
        wdrop := true;
        out := jsonb_set(out, hp, (
          select coalesce(jsonb_agg(f.v order by f.n), '[]'::jsonb)
            from jsonb_array_elements(out #> hp) with ordinality as f(v, n)
           where not (jsonb_typeof(f.v) = 'object'
                      and (lower(btrim(case when jsonb_typeof(f.v -> 'faction') = 'string' then f.v ->> 'faction' else '' end)) = any(hname || hspell)
                           or lower(btrim(case when jsonb_typeof(f.v -> 'institution') = 'string' then f.v ->> 'institution' else '' end)) = any(hname || hspell)))));
      end if;
    end loop;
    if jsonb_typeof(out #> '{economicState,incomeSources}') = 'array' then
      out := jsonb_set(out, '{economicState,incomeSources}', (
        select coalesce(jsonb_agg(r.v order by r.n), '[]'::jsonb)
          from jsonb_array_elements(out #> '{economicState,incomeSources}') with ordinality as r(v, n)
         where not coalesce(jsonb_typeof(r.v) = 'object'
                            and (lower(btrim(case when jsonb_typeof(r.v -> 'institution') = 'string' then r.v ->> 'institution' else '' end)) = any(hname || hspell)
                                 or lower(btrim(case when jsonb_typeof(r.v -> 'source') = 'string' then r.v ->> 'source' else '' end)) = any(hname || hspell)), false)));
    end if;
  end if;
  -- (B) (EDIT MODE 15) a service a house cut whole offers (its row names the house by its stored name) leaves whole, as the page's
  -- services eye takes it (galleryVeil.js :: applyVeil, servicesOf)
  if jsonb_typeof(out -> 'availableServices') = 'object' and exists (select 1 from unnest(closed) as x where x like 'whole:%') then
    select coalesce(array_agg(distinct h.v ->> 'name'), '{}'::text[]) into names
      from (select v from jsonb_array_elements(case when jsonb_typeof(served -> 'institutions') = 'array' then served -> 'institutions' else '[]'::jsonb end) as v
            union all
            select v from jsonb_array_elements(case when jsonb_typeof(served -> 'goneInstitutions') = 'array' then served -> 'goneInstitutions' else '[]'::jsonb end) as v -- (5) (EDIT MODE 16)
            union all
            select i.v from jsonb_each(case when jsonb_typeof(served #> '{defenseProfile,institutions}') = 'object' then served #> '{defenseProfile,institutions}' else '{}'::jsonb end) as b
             cross join lateral jsonb_array_elements(case when jsonb_typeof(b.value) = 'array' then b.value else '[]'::jsonb end) as i(v)) as h(v)
     where jsonb_typeof(h.v) = 'object' and jsonb_typeof(h.v -> 'name') = 'string' and (h.v ->> 'name') <> ''
       and ('whole:institution:' || coalesce(public._gallery_veil_card_id('institution', h.v), '')) = any(closed)
       and ('institution:' || coalesce(public._gallery_veil_card_id('institution', h.v), '')) = any(closed);
    if cardinality(names) > 0 then
      out := jsonb_set(out, '{availableServices}', (
        select coalesce(jsonb_object_agg(e.key, case when jsonb_typeof(e.value) = 'array'
                 then (select coalesce(jsonb_agg(r.v order by r.n), '[]'::jsonb) from jsonb_array_elements(e.value) with ordinality as r(v, n)
                        where not coalesce(jsonb_typeof(r.v) = 'object' and jsonb_typeof(r.v -> 'institution') = 'string' and (r.v ->> 'institution') = any(names), false))
                 else e.value end), '{}'::jsonb)
          from jsonb_each(out -> 'availableServices') as e));
    end if;
  end if;
  -- (the chair's ruling by message on EDIT MODE 5's find) a closed house of crime or hidden house is withheld wherever the
  -- served record's economy copies it, and a kind it alone gives is not told
  if cardinality(hname) > 0 or cardinality(hspell) > 0 or pwr then
    -- a spelling an open house also gives stays (the open houses are those the cut above kept)
    hspell := array(select x from unnest(hspell) as x
                     where not exists (select 1 from jsonb_array_elements(case when jsonb_typeof(out -> 'institutions') = 'array' then out -> 'institutions' else '[]'::jsonb end) as i(v)
                                        where x = any(public._crime_house_spellings(i.v))
                                           or x = lower(btrim(coalesce(case when jsonb_typeof(i.v -> 'name') = 'string' then i.v ->> 'name' end, '')))));
    -- (B) (EDIT MODE 15) the houses the read sends are judged as the page keeps them: a card closed by its eye keeps its floor
    -- (its catalogue id) there, so it runs only what it runs open; the cut cards are laid back after
    tail := out -> 'institutions';
    out := public._closed_houses_cut(
      case when jsonb_typeof(tail) = 'array' and jsonb_typeof(served -> 'institutions') = 'array'
           then jsonb_set(out, '{institutions}', (
                  select coalesce(jsonb_agg(i.v order by i.n), '[]'::jsonb)
                    from jsonb_array_elements(served -> 'institutions') with ordinality as i(v, n)
                   where not coalesce(jsonb_typeof(i.v) = 'object'
                                      and ('whole:institution:' || coalesce(public._gallery_veil_card_id('institution', i.v), '')) = any(closed)
                                      and ('institution:' || coalesce(public._gallery_veil_card_id('institution', i.v), '')) = any(closed), false)))
           else out end, hname, hspell, pwr,
      (select coalesce(jsonb_agg(i.v), '[]'::jsonb)
         from jsonb_array_elements(case when jsonb_typeof(served -> 'institutions') = 'array' then served -> 'institutions' else '[]'::jsonb end
                                   || case when jsonb_typeof(served -> 'goneInstitutions') = 'array' then served -> 'goneInstitutions' else '[]'::jsonb end) as i(v) -- (5) (EDIT MODE 16)
        where jsonb_typeof(i.v) = 'object'
          and ('whole:institution:' || coalesce(public._gallery_veil_card_id('institution', i.v), '')) = any(closed)
          and ('institution:' || coalesce(public._gallery_veil_card_id('institution', i.v), '')) = any(closed)));
    if jsonb_typeof(tail) = 'array' and jsonb_typeof(served -> 'institutions') = 'array' then
      out := jsonb_set(out, '{institutions}', public._closed_names_cut(tail, hname));
    end if;
  end if;
  -- (B) (EDIT MODE 15) THE LINE RULE: a string that names a house of the roster cut whole, in any form the page prints for it, is
  -- withheld whole wherever it stands, as the page withholds it; a form a shown house also carries is the shown house's, and a
  -- shown house's longer name keeps its place
  select coalesce(array_agg(distinct f.t), '{}'::text[]) into hforms
    from jsonb_array_elements(case when jsonb_typeof(served -> 'institutions') = 'array' then served -> 'institutions' else '[]'::jsonb end
                              || case when jsonb_typeof(served -> 'goneInstitutions') = 'array' then served -> 'goneInstitutions' else '[]'::jsonb end) as i(v) -- (5) (EDIT MODE 16)
   cross join lateral unnest(public._page_house_forms(i.v)) as f(t)
   where jsonb_typeof(i.v) = 'object'
     and ('whole:institution:' || coalesce(public._gallery_veil_card_id('institution', i.v), '')) = any(closed)
     and ('institution:' || coalesce(public._gallery_veil_card_id('institution', i.v), '')) = any(closed);
  if cardinality(hforms) > 0 then
    select coalesce(array_agg(distinct f.t), '{}'::text[]) into sforms
      from jsonb_array_elements(case when jsonb_typeof(out -> 'institutions') = 'array' then out -> 'institutions' else '[]'::jsonb end) as i(v)
     cross join lateral unnest(public._page_house_forms(i.v)) as f(t)
     where jsonb_typeof(i.v) = 'object';
    hforms := array(select x from unnest(hforms) as x where not x = any(sforms));
    sforms := array(select y from unnest(sforms) as y where exists (select 1 from unnest(hforms) as x where char_length(y) > char_length(x) and position(x in y) > 0));
    out := public._closed_strings_cut(out, hforms, sforms);
  end if;
  -- (c1) (EDIT MODE 17) a finding sent by message, cured under the line rule's guarantee, as the chair ruled it by message (its table
  -- read by the generator, kindLines.mjs)
  if jsonb_typeof(out #> array['publicProse', 'blocks', 'defense:criminal']) = 'object' and jsonb_typeof(served -> 'name') = 'string'
     and btrim(served ->> 'name') <> '' then
    select coalesce(array_agg(distinct replace(f.line, '{settlement}', btrim(served ->> 'name'))), '{}'::text[]) into fx
      from (values ('black market', 'Nothing sold at {settlement}''s black market reaches the toll book, so the thorp loses the dues on every load of contraband and stolen goods.'),
                 ('black market', 'Nothing sold at {settlement}''s black market reaches the toll book, so the hamlet loses the dues on every load of contraband and stolen goods.'),
                 ('black market', 'Nothing sold at {settlement}''s black market reaches the toll book, so the village loses the dues on every load of contraband and stolen goods.'),
                 ('black market', 'Nothing sold at {settlement}''s black market reaches the toll book, so the town loses the dues on every load of contraband and stolen goods.'),
                 ('black market', 'Nothing sold at {settlement}''s black market reaches the toll book, so the city loses the dues on every load of contraband and stolen goods.'),
                 ('black market', 'Nothing sold at {settlement}''s black market reaches the toll book, so the metropolis loses the dues on every load of contraband and stolen goods.'),
                 ('black market bazaar', 'Nothing sold at {settlement}''s black market reaches the toll book, so the thorp loses the dues on every load of contraband and stolen goods.'),
                 ('black market bazaar', 'Nothing sold at {settlement}''s black market reaches the toll book, so the hamlet loses the dues on every load of contraband and stolen goods.'),
                 ('black market bazaar', 'Nothing sold at {settlement}''s black market reaches the toll book, so the village loses the dues on every load of contraband and stolen goods.'),
                 ('black market bazaar', 'Nothing sold at {settlement}''s black market reaches the toll book, so the town loses the dues on every load of contraband and stolen goods.'),
                 ('black market bazaar', 'Nothing sold at {settlement}''s black market reaches the toll book, so the city loses the dues on every load of contraband and stolen goods.'),
                 ('black market bazaar', 'Nothing sold at {settlement}''s black market reaches the toll book, so the metropolis loses the dues on every load of contraband and stolen goods.'),
                 ('black market', 'Anyone at {settlement} who knows whom to ask can buy contraband or stolen goods at the black market.'),
                 ('black market bazaar', 'Anyone at {settlement} who knows whom to ask can buy contraband or stolen goods at the black market.'),
                 ('black market', 'Nothing marks {settlement}''s black market to a stranger, yet the goods sold there are the kind no lawful stall would show.'),
                 ('black market bazaar', 'Nothing marks {settlement}''s black market to a stranger, yet the goods sold there are the kind no lawful stall would show.'),
                 ('black market', 'Nothing marks {settlement}''s black market to a visitor, yet the goods sold there are the kind no lawful stall would show.'),
                 ('black market bazaar', 'Nothing marks {settlement}''s black market to a visitor, yet the goods sold there are the kind no lawful stall would show.'),
                 ('black market', 'Whatever the place''s law forbids to be sold, {settlement}''s black market has not stopped selling.'),
                 ('black market bazaar', 'Whatever the place''s law forbids to be sold, {settlement}''s black market has not stopped selling.'),
                 ('black market', 'Contraband and stolen goods keep changing hands at {settlement}''s black market, out of sight of the place''s lawful trade.'),
                 ('black market bazaar', 'Contraband and stolen goods keep changing hands at {settlement}''s black market, out of sight of the place''s lawful trade.'),
                 ('black market', 'The black market at {settlement} sits just out of the law''s sight: a known thing in the place, and not quite an open one.'),
                 ('black market bazaar', 'The black market at {settlement} sits just out of the law''s sight: a known thing in the place, and not quite an open one.'),
                 ('thieves'' guild chapter', 'Few thefts at {settlement} are ever written into the thorp''s books: a thieves'' guild settles them first, and the losses go uncounted.'),
                 ('thieves'' guild chapter', 'Few thefts at {settlement} are ever written into the hamlet''s books: a thieves'' guild settles them first, and the losses go uncounted.'),
                 ('thieves'' guild chapter', 'Few thefts at {settlement} are ever written into the village''s books: a thieves'' guild settles them first, and the losses go uncounted.'),
                 ('thieves'' guild chapter', 'Few thefts at {settlement} are ever written into the town''s books: a thieves'' guild settles them first, and the losses go uncounted.'),
                 ('thieves'' guild chapter', 'Few thefts at {settlement} are ever written into the city''s books: a thieves'' guild settles them first, and the losses go uncounted.'),
                 ('thieves'' guild chapter', 'Few thefts at {settlement} are ever written into the metropolis''s books: a thieves'' guild settles them first, and the losses go uncounted.'),
                 ('thieves'' guild (powerful)', 'Few thefts at {settlement} are ever written into the thorp''s books: a thieves'' guild settles them first, and the losses go uncounted.'),
                 ('thieves'' guild (powerful)', 'Few thefts at {settlement} are ever written into the hamlet''s books: a thieves'' guild settles them first, and the losses go uncounted.'),
                 ('thieves'' guild (powerful)', 'Few thefts at {settlement} are ever written into the village''s books: a thieves'' guild settles them first, and the losses go uncounted.'),
                 ('thieves'' guild (powerful)', 'Few thefts at {settlement} are ever written into the town''s books: a thieves'' guild settles them first, and the losses go uncounted.'),
                 ('thieves'' guild (powerful)', 'Few thefts at {settlement} are ever written into the city''s books: a thieves'' guild settles them first, and the losses go uncounted.'),
                 ('thieves'' guild (powerful)', 'Few thefts at {settlement} are ever written into the metropolis''s books: a thieves'' guild settles them first, and the losses go uncounted.'),
                 ('thieves'' guild chapter', 'The thieves at {settlement} answer to a guild, and the guild decides who works which streets.'),
                 ('thieves'' guild (powerful)', 'The thieves at {settlement} answer to a guild, and the guild decides who works which streets.'),
                 ('smuggling network', 'Goods moved by smuggling never pass through {settlement}''s toll book, and every load that slips past is a due the thorp does not collect.'),
                 ('smuggling network', 'Goods moved by smuggling never pass through {settlement}''s toll book, and every load that slips past is a due the hamlet does not collect.'),
                 ('smuggling network', 'Goods moved by smuggling never pass through {settlement}''s toll book, and every load that slips past is a due the village does not collect.'),
                 ('smuggling network', 'Goods moved by smuggling never pass through {settlement}''s toll book, and every load that slips past is a due the town does not collect.'),
                 ('smuggling network', 'Goods moved by smuggling never pass through {settlement}''s toll book, and every load that slips past is a due the city does not collect.'),
                 ('smuggling network', 'Goods moved by smuggling never pass through {settlement}''s toll book, and every load that slips past is a due the metropolis does not collect.'),
                 ('smuggling operation', 'Goods moved by smuggling never pass through {settlement}''s toll book, and every load that slips past is a due the thorp does not collect.'),
                 ('smuggling operation', 'Goods moved by smuggling never pass through {settlement}''s toll book, and every load that slips past is a due the hamlet does not collect.'),
                 ('smuggling operation', 'Goods moved by smuggling never pass through {settlement}''s toll book, and every load that slips past is a due the village does not collect.'),
                 ('smuggling operation', 'Goods moved by smuggling never pass through {settlement}''s toll book, and every load that slips past is a due the town does not collect.'),
                 ('smuggling operation', 'Goods moved by smuggling never pass through {settlement}''s toll book, and every load that slips past is a due the city does not collect.'),
                 ('smuggling operation', 'Goods moved by smuggling never pass through {settlement}''s toll book, and every load that slips past is a due the metropolis does not collect.'),
                 ('smuggling network', 'A smuggling network runs through {settlement}, and some of what is sold in the thorp never paid a toll.'),
                 ('smuggling network', 'A smuggling network runs through {settlement}, and some of what is sold in the hamlet never paid a toll.'),
                 ('smuggling network', 'A smuggling network runs through {settlement}, and some of what is sold in the village never paid a toll.'),
                 ('smuggling network', 'A smuggling network runs through {settlement}, and some of what is sold in the town never paid a toll.'),
                 ('smuggling network', 'A smuggling network runs through {settlement}, and some of what is sold in the city never paid a toll.'),
                 ('smuggling network', 'A smuggling network runs through {settlement}, and some of what is sold in the metropolis never paid a toll.'),
                 ('smuggling operation', 'A smuggling network runs through {settlement}, and some of what is sold in the thorp never paid a toll.'),
                 ('smuggling operation', 'A smuggling network runs through {settlement}, and some of what is sold in the hamlet never paid a toll.'),
                 ('smuggling operation', 'A smuggling network runs through {settlement}, and some of what is sold in the village never paid a toll.'),
                 ('smuggling operation', 'A smuggling network runs through {settlement}, and some of what is sold in the town never paid a toll.'),
                 ('smuggling operation', 'A smuggling network runs through {settlement}, and some of what is sold in the city never paid a toll.'),
                 ('smuggling operation', 'A smuggling network runs through {settlement}, and some of what is sold in the metropolis never paid a toll.'),
                 ('multiple criminal', 'Criminal gangs keep a footing at {settlement}, through the streets they hold or the businesses they front.'),
                 ('street gang', 'Criminal gangs keep a footing at {settlement}, through the streets they hold or the businesses they front.'),
                 ('multiple criminal', 'Whatever {settlement}''s gangs take in never appears on the tax lists, and the thorp is poorer by what they collect.'),
                 ('multiple criminal', 'Whatever {settlement}''s gangs take in never appears on the tax lists, and the hamlet is poorer by what they collect.'),
                 ('multiple criminal', 'Whatever {settlement}''s gangs take in never appears on the tax lists, and the village is poorer by what they collect.'),
                 ('multiple criminal', 'Whatever {settlement}''s gangs take in never appears on the tax lists, and the town is poorer by what they collect.'),
                 ('multiple criminal', 'Whatever {settlement}''s gangs take in never appears on the tax lists, and the city is poorer by what they collect.'),
                 ('multiple criminal', 'Whatever {settlement}''s gangs take in never appears on the tax lists, and the metropolis is poorer by what they collect.'),
                 ('street gang', 'Whatever {settlement}''s gangs take in never appears on the tax lists, and the thorp is poorer by what they collect.'),
                 ('street gang', 'Whatever {settlement}''s gangs take in never appears on the tax lists, and the hamlet is poorer by what they collect.'),
                 ('street gang', 'Whatever {settlement}''s gangs take in never appears on the tax lists, and the village is poorer by what they collect.'),
                 ('street gang', 'Whatever {settlement}''s gangs take in never appears on the tax lists, and the town is poorer by what they collect.'),
                 ('street gang', 'Whatever {settlement}''s gangs take in never appears on the tax lists, and the city is poorer by what they collect.'),
                 ('street gang', 'Whatever {settlement}''s gangs take in never appears on the tax lists, and the metropolis is poorer by what they collect.'),
                 ('multiple criminal', 'Criminal gangs at {settlement} keep a footing in the thorp, through the streets they hold or the businesses they front.'),
                 ('multiple criminal', 'Criminal gangs at {settlement} keep a footing in the hamlet, through the streets they hold or the businesses they front.'),
                 ('multiple criminal', 'Criminal gangs at {settlement} keep a footing in the village, through the streets they hold or the businesses they front.'),
                 ('multiple criminal', 'Criminal gangs at {settlement} keep a footing in the town, through the streets they hold or the businesses they front.'),
                 ('multiple criminal', 'Criminal gangs at {settlement} keep a footing in the city, through the streets they hold or the businesses they front.'),
                 ('multiple criminal', 'Criminal gangs at {settlement} keep a footing in the metropolis, through the streets they hold or the businesses they front.'),
                 ('street gang', 'Criminal gangs at {settlement} keep a footing in the thorp, through the streets they hold or the businesses they front.'),
                 ('street gang', 'Criminal gangs at {settlement} keep a footing in the hamlet, through the streets they hold or the businesses they front.'),
                 ('street gang', 'Criminal gangs at {settlement} keep a footing in the village, through the streets they hold or the businesses they front.'),
                 ('street gang', 'Criminal gangs at {settlement} keep a footing in the town, through the streets they hold or the businesses they front.'),
                 ('street gang', 'Criminal gangs at {settlement} keep a footing in the city, through the streets they hold or the businesses they front.'),
                 ('street gang', 'Criminal gangs at {settlement} keep a footing in the metropolis, through the streets they hold or the businesses they front.')) as f(pattern, line)
     where exists (select 1
                     from jsonb_array_elements(case when jsonb_typeof(served -> 'institutions') = 'array' then served -> 'institutions' else '[]'::jsonb end
                                               || case when jsonb_typeof(served -> 'goneInstitutions') = 'array' then served -> 'goneInstitutions' else '[]'::jsonb end) as i(v)
                    where jsonb_typeof(i.v) = 'object'
                      and ('whole:institution:' || coalesce(public._gallery_veil_card_id('institution', i.v), '')) = any(closed)
                      and ('institution:' || coalesce(public._gallery_veil_card_id('institution', i.v), '')) = any(closed)
                      and public._house_runs(i.v, f.pattern, true));
    -- (EDIT TABS 9, the agreement row of a finding sent by message, cured under the line rule's guarantee) where a house is held back whole, no line of its kind
    -- is sent, whatever size word the settlement speaks (both tables: kindLines.mjs)
    if cardinality(fx) > 0 and exists (select 1 from unnest(array['town']::text[]) as w(t)
                                        where position(w.t in lower(btrim(served ->> 'name'))) > 0) then
      out := out #- array['publicProse', 'blocks', 'defense:criminal'];
    elsif cardinality(fx) > 0 then
      blk := (out #> array['publicProse', 'blocks', 'defense:criminal'])::text;
      foreach k in array fx loop
        k := substr(to_jsonb(k)::text, 2, char_length(to_jsonb(k)::text) - 2); -- the line as the block's text writes it
        blk := replace(replace(blk, ' ' || k, ''), k, '');
      end loop;
      out := jsonb_set(out, array['publicProse', 'blocks', 'defense:criminal'], blk::jsonb);
    end if;
  end if;
  if cardinality(pid) > 0 or cardinality(pname) > 0 then
  -- (E) an open tie keeps itself and a closed person's name, and loses at that end the person's id and every other field
  -- copied from them (its role, its title); a tie's own id made from that person's id goes with it
  if jsonb_typeof(out -> 'relationships') = 'array' then
    out := jsonb_set(out, '{relationships}', (
      select coalesce(jsonb_agg(
               case when jsonb_typeof(t.v) <> 'object' then t.v
                    else (t.v
                          - case when e.one then array['from'] || array(select o.x from jsonb_object_keys(t.v) as o(x) where o.x ~ '^npc1' and o.x <> 'npc1Name') else '{}'::text[] end
                          - case when e.two then array['to'] || array(select o.x from jsonb_object_keys(t.v) as o(x) where o.x ~ '^npc2' and o.x <> 'npc2Name') else '{}'::text[] end
                          - case when jsonb_typeof(t.v -> 'id') = 'string' and exists (select 1 from unnest(pid) as u(x) where position(u.x in t.v ->> 'id') > 0)
                                 then array['id'] else '{}'::text[] end) end
               order by t.n), '[]'::jsonb)
        from jsonb_array_elements(out -> 'relationships') with ordinality as t(v, n)
       cross join lateral (
         select jsonb_typeof(t.v) = 'object' and ((t.v ->> 'from') = any(pid) or (t.v ->> 'npc1Id') = any(pid) or (t.v ->> 'npc1Name') = any(pname)) as one,
                jsonb_typeof(t.v) = 'object' and ((t.v ->> 'to') = any(pid) or (t.v ->> 'npc2Id') = any(pid) or (t.v ->> 'npc2Name') = any(pname)) as two) as e));
  end if;
  -- (E) and every other home that copies a closed person's id (a cast's role, a lever's holder) loses it
  out := public._closed_ids_cut(out, pid);
  end if;
  -- (F2-B, F2-B2) while any power's card is closed, the read sends no power's share and no power's standing word, and the
  -- powers stand A to Z
  if placed and (wdrop or exists (select 1 from unnest(closed) as x where x like 'faction:%')) then -- (7) (EDIT MODE 17) wdrop
    foreach k in array array['powerStructure.factions', 'factions'] loop
      hp := string_to_array(k, '.');
      continue when jsonb_typeof(out #> hp) is distinct from 'array';
      out := jsonb_set(out, hp, (
        select coalesce(jsonb_agg(case when jsonb_typeof(f.v) = 'object' then f.v - 'power' - 'rawPower' - 'powerLabel' else f.v end
                                  order by public._name_order_key(coalesce(case when jsonb_typeof(f.v -> 'faction') = 'string' and (f.v ->> 'faction') <> '' then f.v ->> 'faction' end,
                                                                           case when jsonb_typeof(f.v -> 'name') = 'string' then f.v ->> 'name' end)) collate "C", f.n), '[]'::jsonb)
          from jsonb_array_elements(out #> hp) with ordinality as f(v, n)));
    end loop;
    if jsonb_typeof(out #> '{powerStructure,factionRelationships}') = 'array' then
      out := jsonb_set(out, '{powerStructure,factionRelationships}', (
        select coalesce(jsonb_agg(case when jsonb_typeof(r.v) = 'object' then r.v - 'ratio' else r.v end order by r.n), '[]'::jsonb)
          from jsonb_array_elements(out #> '{powerStructure,factionRelationships}') with ordinality as r(v, n)));
    end if;
  end if;
  -- (B) (EDIT MODE 15) the blocks a share holds back to start with, last, as the page's removers take them (galleryVeil.js ::
  -- GROUPING_REMOVERS); the defence's vulnerabilities are rows of the structural issues, which leave whole with their block
  if 'block:services.criminal' = any(closed) and jsonb_typeof(out -> 'availableServices') = 'object' then
    out := out #- '{availableServices,criminal}';
  end if;
  if 'block:defense.criminalStructure' = any(closed) and jsonb_typeof(out #> '{economicState,safetyProfile}') = 'object' then
    out := out #- '{economicState,safetyProfile,criminalInstitutions}' #- '{economicState,safetyProfile,crimeTypes}';
  end if;
  if 'block:power.criminalUnderside' = any(closed) then
    if jsonb_typeof(out -> 'powerStructure') = 'object' then
      out := out #- '{powerStructure,criminalCaptureState}';
      foreach k in array array['factions', 'factionRelationships'] loop
        continue when jsonb_typeof(out -> 'powerStructure' -> k) is distinct from 'array';
        out := jsonb_set(out, array['powerStructure', k], (
          select coalesce(jsonb_agg(case when jsonb_typeof(f.v) = 'object' then f.v - 'captureState' else f.v end order by f.n), '[]'::jsonb)
            from jsonb_array_elements(out -> 'powerStructure' -> k) with ordinality as f(v, n)));
      end loop;
    end if;
    if jsonb_typeof(out #> '{economicState,safetyProfile}') = 'object' then
      out := out #- '{economicState,safetyProfile,blackMarketCapture}';
    end if;
    if jsonb_typeof(out #> '{economicState,incomeSources}') = 'array' then
      out := jsonb_set(out, '{economicState,incomeSources}', (
        select coalesce(jsonb_agg(r.v order by r.n), '[]'::jsonb)
          from jsonb_array_elements(out #> '{economicState,incomeSources}') with ordinality as r(v, n)
         where not coalesce(jsonb_typeof(r.v) = 'object' and (r.v -> 'isCriminal') = 'true'::jsonb, false)));
    end if;
  end if;
  -- 233: the defence's vulnerabilities, by the page's own pattern (defenseDisplay.js :: DEFENSE_VULNERABILITY_RE), where that box alone is closed
  if 'block:defense.vulnerabilities' = any(closed) and jsonb_typeof(out -> 'structuralViolations') = 'array' then
    out := jsonb_set(out, '{structuralViolations}', (
      select coalesce(jsonb_agg(r.v order by r.n), '[]'::jsonb)
        from jsonb_array_elements(out -> 'structuralViolations') with ordinality as r(v, n)
       where not coalesce(jsonb_typeof(r.v) = 'object' and jsonb_typeof(r.v -> 'reason') = 'string'
                          and (r.v ->> 'reason') ~* 'fort|milit|wall|garrison|defense|guard|structural|survival', false)));
  end if;
  if 'block:housekeeping.structuralIssues' = any(closed) then
    out := out - 'structuralViolations' - 'structuralSuggestions';
  end if;
  if 'block:housekeeping.coherenceNotes' = any(closed) then
    out := out - 'coherenceNotes';
  end if;
  if 'block:housekeeping.receipt' = any(closed) then
    out := out - 'generationCoherenceReceipt';
  end if;
  if 'block:housekeeping.decrees' = any(closed) then
    out := out - 'decrees' - 'dmLayer';
  end if;
  -- 233: the maker's closed Plot hooks tab
  if 'tab:plot_hooks' = any(closed) then
    out := public._hooks_cut(out);
  end if;
  return out;
end;
$$;
revoke all on function public._closed_cards_cut(jsonb, text[], boolean) from public, anon, authenticated;

-- ── the listed read: 231's body, its chronicle by the stored row's lifecycle ────────────────────────────────────────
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
  aliveness integer,
  maker_name text,
  maker_avatar text,
  pressed boolean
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
    -- 225 (E1 card by card): no address that reaches readers names a closed card that is not sent
    public._closed_addresses_cut(public._gallery_unseen_veil_addresses(fin.ov, case when s.gallery_share_dm then null else base.j end, fin.data),
      public._closed_cards(s), fin.data),
    r.population,
    r.terrain,
    r.government_type,
    r.magic_level,
    r.stability,
    r.primary_resource,
    r.threat_level,
    r.net_votes,
    r.comment_count,
    -- 225 (EDIT MODE 13; EDIT MODE 14, THE CHRONICLE WIDENED): the chronicle drops each line naming a house the cut removes, over the
    -- served record and the narrated copy where the share is narrated
    -- 233: where the stored row's own lifecycle is canon, or it has none (the condition of the shared map's member read, 225); else empty
    case when not (s0.campaign_state is not null
     and coalesce(s0.campaign_state->>'phase', '') <> 'canon'
     and coalesce(s0.campaign_state->>'canonizedAt', '') = ''
     and coalesce(s0.campaign_state->'worldState'->>'canonizedAt', '') = '')
         then public._closed_chronicle_cut(public._gallery_public_chronicle_json(s.campaign_state -> 'eventLog', case when s.gallery_share_dm then null else base.j end),
      jsonb_build_array(s.data, base.j), public._closed_cards(s)) else '[]'::jsonb end as chronicle,
    ap.external_name as author_name,
    r.aliveness,
    -- 220: the maker's public name (231: whenever the account has one, whatever 195's switch says); only the public name
    nullif(btrim(ap.external_name), '') as maker_name,
    -- 223: the maker's picture (231: whatever 195's switch says), only when the stored address is a picture the maker uploaded on the
    -- Account page: a Supabase storage address of the avatars bucket, under the maker's OWN key, a content-named master. Only
    -- the object's name is served (the key and the file); a visitor's page builds the address from its own project.
    case when ap.avatar_url ~ ('^https://[a-z0-9]+\.supabase\.co/storage/v1/object/public/avatars/'
                               || ap.avatar_key::text || '/[0-9a-f]{16}\.webp$')
         then ap.avatar_key::text || '/' || substring(ap.avatar_url from '([0-9a-f]{16}\.webp)$') end as maker_avatar,
    -- (B1, EDIT MODE 10) whether the copy served was taken under the new rules (a press, or a share that began); false for a copy from before
    (s.shared_copy -> 'pressed') is not distinct from 'true'::jsonb as pressed
  from public.settlements s0
  cross join lateral public._shared_row(s0) s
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
    -- 225: what the copy's hides or the hides as they stand now hide is not sent (protective changes act at once)
    -- 225 (S2 (b)): a secret served by its own eye while the switch says Yes
    select public._shared_veil_now(public._secrets_by_eye(public._gallery_veil_fields(srv.data, base.j, hides.o, false), base.j, s, false), base.j,
             case when s.gallery_share_dm then null else base.j end, s) as data,
           case when jsonb_typeof(srv.ov #> '{$veil,snapshot}') = 'object'
                -- a frozen copy is read by its own keys, never by a list's position
                then jsonb_set(srv.ov, '{$veil,snapshot}', public._shared_veil_frozen(
                       public._gallery_veil_fields(srv.ov #> '{$veil,snapshot}', null, hides.o, true),
                       case when s.gallery_share_dm then null else base.j end, srv.data, s)) -- 225: the copy's own hides once more
                else srv.ov end as ov
    offset 0
  ) fin
  where s.public_slug = dossier_slug
    and s.is_public = true
    and s0.public_slug = dossier_slug and s0.is_public -- 225 (3b): the row's own columns beside the laid ones, so a read of one row computes one row
    and s0.shared_copy is not null -- 225: nothing is served before the first press
  limit 1;
$$;

revoke execute on function public.get_gallery_dossier(text) from public;
grant execute on function public.get_gallery_dossier(text) to authenticated, anon;
