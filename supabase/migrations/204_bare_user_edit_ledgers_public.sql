-- ════════════════════════════════════════════════════════════════════════════
-- 204 — THE LEDGER LEAK: a served record carries each DM edit as the bare fact
-- ════════════════════════════════════════════════════════════════════════════
-- The chair's rulings LL-1 to LL-10 (docs/chair/2026-11-28/twelfth/ledger-leak/
-- RULING-LEDGER-LEAK.md on the chair's record; rebuilt on lane/ledger-leak-rebuild-2026-11-30).
--
-- THE FAULT. A DM's edit record (`_userEdits[path] = { value, originalValue, editedAt }`)
-- travelled WHOLE in every record a reader is served: the words the DM replaced were readable
-- in the served document (and with the field hidden, the field left and the ledger stayed).
-- A house and a person are also held TWICE at birth (the defence profile's buckets, the
-- faction rosters, the tie roles, the `stressors` alias); a save parts the two homes, the
-- edit lands on one, and the other kept the generated words as its own field. And
-- get_gallery_dossier returned gallery_member_overrides RAW to anon, `$veil.snapshot`
-- included: a copy frozen while "Reveal DM-private content" was on stayed the whole DM view
-- after the switch went off.
--
-- THE CURE (the server twin of src/domain/display/publicSafe.js :: toPublicSafe's
-- carryCanonicalWords and pruneUserEdits, and of galleryVeil.js :: clampHeldSnapshot):
--   (1) _gallery_bare_user_edits(jsonb, boolean): every edit entry whose field the record no
--       longer carries leaves with it; with `bare` each entry left is `{}`; where none
--       remains the ledger and the card's `_authored` mark go. A ledger that is not an object
--       goes. An entry whose path is the empty string goes (the client's reading).
--   (2) _gallery_carry_canonical_words(served, raw): each second home takes its canonical
--       entity's CURRENT words: a defence copy its house's `desc` (by name), a roster copy its
--       person's `role` and `personality` (by id, always: LL-10; the
--       `factions[].members[]` roster, the one a generator writes), a tie its parties' roles
--       (by id), a `stressors` copy its crisis's `castRoles` (by type); a copy that answers to
--       no single entity has those fields withheld. LL-9 (b): `prominentRelationship.tension`
--       takes the current phrasing (or pressure sentence) where it still holds the generated
--       words the raw record's root ledger says the DM replaced.
--   (3) _gallery_sanitize_public_json: its ROOT call ends in (2) then (1). Its body is 189's
--       verbatim but for that one return.
--   (4) _gallery_apply_member_overrides: a member revealed alone (settlement switch off)
--       carries its ledger bare. Otherwise 093's body verbatim.
--   (5) _gallery_public_member_overrides(overrides, share_dm): where the row's switch is not
--       true, a stored `$veil.snapshot` is returned through the public projection of itself
--       with the row's own per-member overrides (LL-6): never wider than the switch allows
--       now, a member revealed alone kept, the frozen moment and `at` kept.
--   (6) get_gallery_dossier returns (5) in place of the raw column. Its other columns, its
--       data projection, `security definer`, the grants and the comment are as in 147;
--       search_path is pinned `public, pg_temp` (131's posture).
-- NOT HERE (the client's, by its own module): the gallery veil (galleryVeil.js applyVeil:
-- LL-7, LL-8, LL-11 act on what a reader's page renders; the server has no veil today).
-- WHAT IS UNTOUCHED: the owner's own reveal-everything share (gallery_share_dm, the
-- _gallery_dm_full_json path) travels whole, by rule; every function not named above.
-- STORED ROWS: a stored snapshot is clean ON READ by (5); the optional rewrite at rest is a
-- separate file the owner may run (supabase/backfills/204_bare_user_edit_snapshots.backfill.sql).
-- @rollback: a manual reversal, nothing stored to undo: re-apply the bodies of 189
-- (_gallery_sanitize_public_json), 093 (_gallery_apply_member_overrides) and 147
-- (get_gallery_dossier) verbatim, then drop the seven helpers 204 creates
-- (_gallery_bare_user_edits, _gallery_only_match, _gallery_carry_key, _gallery_carry_roster,
-- _gallery_carry_tie_role, _gallery_carry_canonical_words, _gallery_public_member_overrides).
-- No table, column, policy or row is created or changed, so a reversal destroys nothing.
-- Guarded by: tests/security/ledgerLeakSql.pglite.test.js (the real chain, as anon) and
-- tests/security/ledgerLeak.test.js (the client twin).

create or replace function public._gallery_bare_user_edits(value jsonb, bare boolean default true)
returns jsonb
language plpgsql
immutable
set search_path = public, pg_temp
as $$
declare
  key text;
  child jsonb;
  out jsonb;
  kept jsonb;
  ledger jsonb;
begin
  if value is null then
    return null;
  end if;
  if jsonb_typeof(value) = 'array' then
    select coalesce(jsonb_agg(public._gallery_bare_user_edits(e, bare) order by o), '[]'::jsonb)
      into out from jsonb_array_elements(value) with ordinality as t(e, o);
    return out;
  end if;
  if jsonb_typeof(value) <> 'object' then
    return value;
  end if;
  out := '{}'::jsonb;
  for key, child in select * from jsonb_each(value) loop
    if key = '_userEdits' then
      continue;
    end if;
    out := out || jsonb_build_object(key, public._gallery_bare_user_edits(child, bare));
  end loop;
  if value ? '_userEdits' then
    ledger := value -> '_userEdits';
    kept := '{}'::jsonb;
    if jsonb_typeof(ledger) = 'object' then
      for key, child in select * from jsonb_each(ledger) loop
        if key <> '' and (out #> string_to_array(key, '.')) is not null then
          kept := kept || jsonb_build_object(key, case when bare then '{}'::jsonb else child end);
        end if;
      end loop;
    end if;
    if kept = '{}'::jsonb then
      out := out - '_authored';
    else
      out := out || jsonb_build_object('_userEdits', kept);
    end if;
  end if;
  return out;
end;
$$;

-- The one record of `list` whose `key` is `want` (null when none or several).
create or replace function public._gallery_only_match(list jsonb, key text, want jsonb)
returns jsonb
language sql
immutable
set search_path = public, pg_temp
as $$
  select case when count(*) = 1 then min(e::text)::jsonb end
  from jsonb_array_elements(case when jsonb_typeof(list) = 'array' then list else '[]'::jsonb end) e
  where jsonb_typeof(want) = 'string' and want <> '""'::jsonb
    and jsonb_typeof(e) = 'object' and e -> key = want;
$$;

-- copy[field] := canonical[field], or removed where the canonical lacks it or is null.
create or replace function public._gallery_carry_key(copy jsonb, canonical jsonb, field text)
returns jsonb
language sql
immutable
set search_path = public, pg_temp
as $$
  select case
    when canonical is not null and canonical ? field then copy || jsonb_build_object(field, canonical -> field)
    else copy - field
  end;
$$;

-- A faction list whose members carry their person's role and personality (LL-10).
create or replace function public._gallery_carry_roster(factions jsonb, people jsonb)
returns jsonb
language sql
immutable
set search_path = public, pg_temp
as $$
  select coalesce(jsonb_agg(case
    when jsonb_typeof(f) = 'object' and jsonb_typeof(f -> 'members') = 'array' then
      f || jsonb_build_object('members', (
        select coalesce(jsonb_agg(case when jsonb_typeof(m) = 'object' then
          public._gallery_carry_key(
            public._gallery_carry_key(m, public._gallery_only_match(people, 'id', m -> 'id'), 'role'),
            public._gallery_only_match(people, 'id', m -> 'id'), 'personality')
          else m end order by mo), '[]'::jsonb)
        from jsonb_array_elements(f -> 'members') with ordinality as tm(m, mo)))
    else f end order by fo), '[]'::jsonb)
  from jsonb_array_elements(factions) with ordinality as tf(f, fo);
$$;

-- A tie whose party role (side '1' or '2') comes from the party by id (LL-10).
create or replace function public._gallery_carry_tie_role(tie jsonb, people jsonb, side text)
returns jsonb
language sql
immutable
set search_path = public, pg_temp
as $$
  select case
    when not (tie ? ('npc' || side || 'Role')) then tie
    when public._gallery_only_match(people, 'id', tie -> ('npc' || side || 'Id')) ? 'role'
      then tie || jsonb_build_object('npc' || side || 'Role',
        public._gallery_only_match(people, 'id', tie -> ('npc' || side || 'Id')) -> 'role')
    else tie - ('npc' || side || 'Role')
  end;
$$;

create or replace function public._gallery_carry_canonical_words(served jsonb, raw jsonb)
returns jsonb
language plpgsql
immutable
set search_path = public, pg_temp
as $$
declare
  out jsonb := served;
  people jsonb := served -> 'npcs';
  bucket text;
  rows jsonb;
  rec jsonb;
  tension jsonb;
  now_value jsonb;
  ledger_path text;
begin
  if jsonb_typeof(out) <> 'object' then
    return out;
  end if;
  -- LL-5: a house filed again under the defence profile carries its house's desc (by name).
  if jsonb_typeof(out #> '{defenseProfile,institutions}') = 'object' then
    for bucket, rows in select * from jsonb_each(out #> '{defenseProfile,institutions}') loop
      if jsonb_typeof(rows) = 'array' then
        out := jsonb_set(out, array['defenseProfile', 'institutions', bucket], (
          select coalesce(jsonb_agg(case when jsonb_typeof(c) = 'object'
            then public._gallery_carry_key(c, public._gallery_only_match(out -> 'institutions', 'name', c -> 'name'), 'desc')
            else c end order by o), '[]'::jsonb)
          from jsonb_array_elements(rows) with ordinality as t(c, o)));
      end if;
    end loop;
  end if;
  -- LL-10: a roster copy carries its person's role and personality (by id, always).
  if jsonb_typeof(out -> 'factions') = 'array' then
    out := jsonb_set(out, '{factions}', public._gallery_carry_roster(out -> 'factions', people));
  end if;
  -- LL-10: a tie's party roles come from the party (by id); a party absent: withheld.
  if jsonb_typeof(out -> 'relationships') = 'array' then
    out := jsonb_set(out, '{relationships}', (
      select coalesce(jsonb_agg(case when jsonb_typeof(r) = 'object'
        then public._gallery_carry_tie_role(public._gallery_carry_tie_role(r, people, '1'), people, '2')
        else r end order by o), '[]'::jsonb)
      from jsonb_array_elements(out -> 'relationships') with ordinality as t(r, o)));
  end if;
  -- The crisis under `stressors` carries its stress entry's castRoles (by type).
  if out ? 'stressors' then
    if jsonb_typeof(out -> 'stressors') = 'array' then
      out := jsonb_set(out, '{stressors}', (
        select coalesce(jsonb_agg(case when jsonb_typeof(c) = 'object' then
          public._gallery_carry_key(c, public._gallery_only_match(
            case when jsonb_typeof(out -> 'stress') = 'object' then jsonb_build_array(out -> 'stress') else out -> 'stress' end,
            'type', c -> 'type'), 'castRoles')
          else c end order by o), '[]'::jsonb)
        from jsonb_array_elements(out -> 'stressors') with ordinality as t(c, o)));
    elsif jsonb_typeof(out -> 'stressors') = 'object' then
      out := jsonb_set(out, '{stressors}', public._gallery_carry_key(out -> 'stressors', public._gallery_only_match(
        case when jsonb_typeof(out -> 'stress') = 'object' then jsonb_build_array(out -> 'stress') else out -> 'stress' end,
        'type', out #> '{stressors,type}'), 'castRoles'));
    end if;
  end if;
  -- LL-9 (b): the prominent tie's tension, a copy by value of the phrasing (or the pressure
  -- sentence), takes the current words where it holds the generated ones the DM replaced.
  tension := out #> '{prominentRelationship,tension}';
  if jsonb_typeof(raw -> '_userEdits') = 'object' and jsonb_typeof(tension) = 'string' then
    foreach ledger_path in array array['prominentRelationship.phrasing', 'pressureSentence'] loop
      rec := raw -> '_userEdits' -> ledger_path;
      if jsonb_typeof(rec) = 'object' and rec -> 'originalValue' = tension then
        now_value := out #> string_to_array(ledger_path, '.');
        if jsonb_typeof(now_value) = 'string' then
          out := jsonb_set(out, '{prominentRelationship,tension}', now_value);
        else
          out := jsonb_set(out, '{prominentRelationship}', (out -> 'prominentRelationship') - 'tension');
        end if;
        exit;
      end if;
    end loop;
  end if;
  return out;
end;
$$;

-- ── The dossier sanitizer: 189's body verbatim, but the ROOT call ends in the cure ─────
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
  -- ══ PUBLIC TOP-LEVEL ALLOWLIST ══
  -- Character-identical (order-independent) to publicSafe.js PUBLIC_TOPLEVEL_KEYS.
  -- tests/security/gallerySanitizeAllowlist.contract.test.js parses the 123 literal
  -- and pins it to the merged JS twin — the drift pin. (Unchanged from 123/128/130/142.)
  public_toplevel constant text[] := array[
    'activeConditions','arrivalScene','availableServices','coherenceNotes','config',
    'conflicts','crossSettlementConflicts','dailyLife','defenseProfile','economicState',
    'economicViability','factions','generatorVersion','history','id',
    'institutions','interSettlementRelationships','name','neighborRelationship','neighbourNetwork',
    'npcs','population','populationHistory','powerStructure','pressureSentence',
    'prominentRelationship','relationships','resourceAnalysis','schemaVersion','settlementReason',
    'simulationVersion','spatialLayout','stress','stressors','structuralSuggestions',
    'structuralViolations','thesis','tier'
  ];
  -- Mirrors src/domain/display/publicSafe.js toPublicSafe NPC allowlist (033).
  npc_allowed constant text[] := array[
    'id','name','role','title','category','personality','physical',
    'factionAffiliation','secondaryAffiliation','presentation','influence'
  ];
begin
  if value is null then
    return null;
  end if;

  if jsonb_typeof(value) = 'object' then
    is_toplevel := array_length(path, 1) is null;
    is_npc_obj := array_length(path, 1) is not null
              and (path[array_length(path, 1)] = 'npcs'
                   or (path[array_length(path, 1)] = 'members'
                       and 'factions' = any(path)));
    if not is_toplevel and (value -> 'covert') = 'true'::jsonb then
      return null;
    end if;
    out := '{}'::jsonb;
    for key, child in select * from jsonb_each(value) loop
      if is_toplevel and not (key = any(public_toplevel)) then
        continue;
      end if;
      if not is_toplevel and key ~* '(secret|private|\m(dm|gm)|guidance|dossierNotes|tabNotes|\ynotes?\y|plotHook|plot_hooks|hook|compass|chronicle|pinnedNpc|aiData|aiSettlement|aiDailyLife|narrativeNotes|identityMarkers|frictionPoints|connectionsMap|latentPantheon|seed|_config)' then
        continue;
      end if;
      if is_npc_obj and not (key = any(npc_allowed)) then
        continue;
      end if;

      sanitized := public._gallery_sanitize_public_json(child, path || key);
      if sanitized is not null then
        out := out || jsonb_build_object(key, sanitized);
      end if;
    end loop;
    -- 204: the ROOT ends in the ledger-leak cure (the second homes, then the bare ledgers).
    if is_toplevel then
      return public._gallery_bare_user_edits(public._gallery_carry_canonical_words(out, value), true);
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

revoke execute on function public._gallery_sanitize_public_json(jsonb, text[]) from public;

comment on function public._gallery_sanitize_public_json(jsonb, text[]) is
  'Public dossier JSON projection (189''s body: the top-level allowlist, the recursive DM-private denylist, the NPC allowlist on npcs[] and faction rosters, the covert drop). 204: the ROOT call ends in the ledger-leak cure: every second home carries its canonical entity''s current words (_gallery_carry_canonical_words) and every edit ledger is the bare fact (_gallery_bare_user_edits). search_path pinned public, pg_temp.';

-- ── The per-member reveal: 093's body; a member revealed alone carries its ledger bare ──
create or replace function public._gallery_apply_member_overrides(
  base jsonb,
  dm_full jsonb,
  overrides jsonb,
  settlement_share_dm boolean,
  settlement_importable boolean,
  for_import boolean
) returns jsonb language sql immutable
set search_path = public, pg_temp
as $$
  select case
    when jsonb_typeof(base -> 'npcs') is distinct from 'array' then base
    else jsonb_set(base, '{npcs}', coalesce((
      select jsonb_agg(
        case
          when (
            case when for_import then
              coalesce((overrides -> public._gallery_npc_key(npc) ->> 'revealDm')::boolean, settlement_share_dm)
              and coalesce((overrides -> public._gallery_npc_key(npc) ->> 'allowImport')::boolean, settlement_importable)
            else
              coalesce((overrides -> public._gallery_npc_key(npc) ->> 'revealDm')::boolean, settlement_share_dm)
            end
          )
          then coalesce(
            (select case when settlement_share_dm is true then e else public._gallery_bare_user_edits(e, true) end
              from jsonb_array_elements(dm_full -> 'npcs') e
              where public._gallery_npc_key(e) = public._gallery_npc_key(npc) limit 1),
            npc)
          else public._gallery_sanitize_public_json(jsonb_build_object('npcs', jsonb_build_array(npc))) -> 'npcs' -> 0
        end
        order by ord
      )
      from jsonb_array_elements(base -> 'npcs') with ordinality as t(npc, ord)
    ), '[]'::jsonb))
  end;
$$;

-- ── LL-6: a stored snapshot is never wider than the row's switch allows now ──────────────
create or replace function public._gallery_public_member_overrides(overrides jsonb, share_dm boolean)
returns jsonb
language sql
immutable
set search_path = public, pg_temp
as $$
  select case
    when share_dm is true then overrides
    when coalesce(jsonb_typeof(overrides #> '{$veil,snapshot}'), '') <> 'object' then overrides
    else jsonb_set(overrides, '{$veil,snapshot}', public._gallery_apply_member_overrides(
      public._gallery_sanitize_public_json(overrides #> '{$veil,snapshot}'),
      public._gallery_dm_full_json(overrides #> '{$veil,snapshot}'),
      overrides, false, false, false))
  end;
$$;

revoke execute on function public._gallery_bare_user_edits(jsonb, boolean) from public, anon, authenticated;
revoke execute on function public._gallery_only_match(jsonb, text, jsonb) from public, anon, authenticated;
revoke execute on function public._gallery_carry_key(jsonb, jsonb, text) from public, anon, authenticated;
revoke execute on function public._gallery_carry_roster(jsonb, jsonb) from public, anon, authenticated;
revoke execute on function public._gallery_carry_tie_role(jsonb, jsonb, text) from public, anon, authenticated;
revoke execute on function public._gallery_carry_canonical_words(jsonb, jsonb) from public, anon, authenticated;
revoke execute on function public._gallery_public_member_overrides(jsonb, boolean) from public, anon, authenticated;

-- ── get_gallery_dossier: 147's body; the overrides column is the public read (LL-6) ──────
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
    public._gallery_apply_member_overrides(
      case when s.gallery_share_dm then public._gallery_dm_full_json(base.j) else public._gallery_sanitize_public_json(base.j) end,
      public._gallery_dm_full_json(base.j),
      s.gallery_member_overrides, s.gallery_share_dm, s.gallery_importable, false
    ) as data,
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
    public._gallery_public_member_overrides(s.gallery_member_overrides, s.gallery_share_dm),
    r.population,
    r.terrain,
    r.government_type,
    r.magic_level,
    r.stability,
    r.primary_resource,
    r.threat_level,
    r.net_votes,
    r.comment_count,
    public._gallery_chronicle_json(s.campaign_state -> 'eventLog') as chronicle,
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
      then s.ai_data -> 'aiSettlement'
      else s.data
    end as j
  ) base
  where s.public_slug = dossier_slug
    and s.is_public = true
  limit 1;
$$;

revoke execute on function public.get_gallery_dossier(text) from public;
grant execute on function public.get_gallery_dossier(text) to authenticated, anon;

comment on function public.get_gallery_dossier(text) is
  'Public gallery detail read (093 member-overrides model preserved; 148 adds the aliveness snapshot). The data projection is chosen by the SETTLEMENT gallery_share_dm only; per-NPC overrides reveal an individually-opted-in member by splicing its full record from the DM-full projection, and reduce every other member to the public allowlist. name is the sharer''s gallery title falling back to the settlement name (147/148). 204: gallery_member_overrides is returned through _gallery_public_member_overrides, so a stored $veil.snapshot is never wider than the row''s switch allows now; search_path public, pg_temp.';
