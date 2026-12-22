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
--
-- ── WHAT THIS DOES NOT DO
--   No table, column, row, row rule, trigger or default is touched, and no stored value; no other key of a crisis is touched.
--
-- @rollback: restate _gallery_sanitize_public_json from 217. No data moves either way.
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
