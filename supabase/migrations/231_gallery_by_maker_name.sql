-- ----------------------------------------------------------------------------
-- 231_gallery_by_maker_name.sql
--
-- A PERSON'S SETTLEMENTS BY THEIR PUBLIC NAME (MAKERS 1; the owner's order of about 18:10 UTC on 2026-12-21; the
-- twenty-fifth chair's seating of MAKERS 1, its (b)). Written 2026-12-21.
--
-- APPLIED NOWHERE: the owner applies it by hand, after 230.
--
-- -- WHAT THIS DOES
--   public.list_gallery_by_maker_name(maker_name, after_score, after_published, after_id): NEW. For a name given, matched
--   against the public name (profiles.external_name) with capitals ignored, it answers ONE value:
--     - null, when the name is not the public name of an active account (not banned, not disabled, not deleted), or breaks
--       the public name's rule (075: letters, digits and the underscore, 3 to 24 long);
--     - else an object: maker_name, the public name in its stored form; settlement_count, how many settlements the list
--       holds in all; settlements, one page of them.
--   The list holds every settlement of that person's that is listed in the Gallery (the owner's words of 2026-12-21: what a
--   person chooses to show is the settlements themselves; 195's switch gates nothing). It holds, as 224's read does, only
--   settlements that are listed in the Gallery (is_public), not under a moderation ban, not taken down by staff
--   (admin_deleted_at); a settlement shared by a players' link alone, or unlisted, is never in it.
--   The order and the paging are 224's: likes x 20 + views, highest first; then the day published, newest first; then
--   id; 20 a page; the page after a row is asked for by that row's three values (a keyset; no offset).
--   Each settlement carries no field 224's read does not serve. Nothing else is served: no id of the account, no email,
--   no other name of any account.
--   Execute: revoked from public, granted to anon and authenticated, as 224's read.
--
--   THE PUBLIC NAME AND PICTURE, NO LONGER GATED (the owner's words of about 19:52 to 19:55 UTC on 2026-12-21; the chair's order
--   (P)): "Basically anyone that makes an account can't hide that they have an account. They only hide the settlement builds
--   they make by not sharing them or keeping them private." So 195's switch (profiles.public_identity_opt_in) gates no name,
--   picture or maker mark. Section 2 restates, from the latest definition of each (221 and 225; no lane restates one later),
--   the four reads that gated on it, each letter for letter but for the gate (and the comment lines that described it):
--     - get_gallery_dossier (225): maker_name, the public name whenever the account has one; maker_avatar, the uploaded
--       picture likewise (every other condition of 223 stands);
--     - list_gallery_comments, both forms (221), and list_gallery_comment_replies (221): is_maker, the maker's live comment;
--     - _gallery_comment_nameable (221): the maker may be @named as the page now names them.
--   A settlement that is unlisted or private is on no list and no page; nothing about which settlements are served changes.
--
-- -- WHAT THIS DOES NOT DO
--   No table, column or policy is added or changed; 195's column stays and is never dropped.
--
-- @rollback: drop function public.list_gallery_by_maker_name(text, bigint, timestamptz, uuid); the page then reads as a
--   name not found.
-- ----------------------------------------------------------------------------

create or replace function public.list_gallery_by_maker_name(
  maker_name text,
  after_score bigint default null,
  after_published timestamptz default null,
  after_id uuid default null
)
returns jsonb
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  with person as (
    select p.id, p.external_name
      from public.profiles p
     where maker_name ~ '^[A-Za-z0-9_]{3,24}$'
       and lower(p.external_name) = lower(maker_name)
       and p.banned_at is null
       and p.disabled_at is null
       and p.deleted_at is null
     limit 1
  ),
  ranked as (
    select r.*,
           coalesce(r.net_votes, 0)::bigint * 20 + coalesce(r.view_count, 0)::bigint as score,
           coalesce(r.published_at, '-infinity'::timestamptz) as published_key
      from public._gallery_public_tile_rows() r
      join person on r.owner_id = person.id
      join public.settlements s on s.id = r.id
     where s.is_public = true
       and s.moderation_banned_at is null
       and s.admin_deleted_at is null
  ),
  paged as (
    select k.id, k.public_slug, k.name, k.tier, k.published_at, k.updated_at, k.view_count, k.is_curated,
           k.gallery_description, k.gallery_image_url, k.gallery_image_alt, k.gallery_tags, k.population, k.terrain,
           k.government_type, k.magic_level, k.stability, k.primary_resource, k.threat_level, k.culture, k.prosperity,
           k.primary_deity, k.at_war, k.net_votes, k.comment_count, k.aliveness, k.reactions,
           k.score, k.published_key
      from ranked k
     where after_score is null
        or (k.score, k.published_key, k.id) < (after_score, coalesce(after_published, '-infinity'::timestamptz), after_id)
     order by k.score desc, k.published_key desc, k.id desc
     limit 20
  )
  select case when exists (select 1 from person) then
    jsonb_build_object(
      'maker_name', (select person.external_name from person),
      'settlement_count', (select count(*) from ranked),
      'settlements', coalesce(
        (select jsonb_agg(to_jsonb(g) - 'score' - 'published_key' order by g.score desc, g.published_key desc, g.id desc)
           from paged g),
        '[]'::jsonb)
    )
  end;
$$;

revoke execute on function public.list_gallery_by_maker_name(text, bigint, timestamptz, uuid) from public;
grant execute on function public.list_gallery_by_maker_name(text, bigint, timestamptz, uuid) to authenticated, anon;

comment on function public.list_gallery_by_maker_name(text, bigint, timestamptz, uuid) is
  '231: a person''s settlements by their public name (capitals ignored): null unless the name is the public name of an active account; else its stored form, the count, and 20 a page of that person''s listed settlements (only when they chose to be shown as a maker), ordered and paged as 224. Serves no id, no email, no other name.';

-- ----------------------------------------------------------------------------
-- 2. THE PUBLIC NAME AND PICTURE, NO LONGER GATED: the four reads, restated (the header says what changes).
-- ----------------------------------------------------------------------------

-- 2a. 221's _gallery_comment_nameable, but for the gate
create or replace function public._gallery_comment_nameable(target_settlement_id uuid)
returns table (user_id uuid, name text)
language sql
stable
set search_path = public, pg_temp
as $$
  select s.user_id, ap.external_name
  from public.settlements s
  join public.profiles ap on ap.id = s.user_id
  where s.id = target_settlement_id
    and s.is_public = true
    and ap.external_name is not null
  union
  select c.user_id, ap.external_name
  from public.gallery_comments c
  join public.settlements s on s.id = c.settlement_id
  join public.profiles ap on ap.id = c.user_id
  where c.settlement_id = target_settlement_id
    and s.is_public = true
    and c.deleted_at is null
    and c.hidden_at is null
    and ap.external_name is not null
    and public._gallery_comment_shown(c.id);
$$;

revoke all on function public._gallery_comment_nameable(uuid) from public, anon, authenticated;

-- 2b. 221's list_gallery_comments (both forms), but for the gate
drop function if exists public.list_gallery_comments(uuid);
drop function if exists public.list_gallery_comments(uuid, text, integer, timestamptz, uuid);
create or replace function public.list_gallery_comments(
  target_settlement_id uuid,
  p_order text,
  p_after_likes integer default null,
  p_after_created_at timestamptz default null,
  p_after_id uuid default null
)
returns table (
  id uuid,
  body text,
  created_at timestamptz,
  updated_at timestamptz,
  can_delete boolean,
  author_label text,
  moderated boolean,
  reply_to_id uuid,
  thread_id uuid,
  is_maker boolean,
  is_pinned boolean,
  like_count integer,
  reply_count integer,
  answering_label text
)
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
#variable_conflict use_column
declare
  v_first boolean;
begin
  if p_order is null or p_order not in ('top', 'newest') then
    raise exception 'Unknown order';
  end if;
  if p_order = 'top' then
    if not ((p_after_likes is null and p_after_created_at is null and p_after_id is null)
         or (p_after_likes is not null and p_after_created_at is not null and p_after_id is not null)) then
      raise exception 'Incomplete cursor';
    end if;
  elsif (p_after_created_at is null) <> (p_after_id is null) then
    raise exception 'Incomplete cursor';
  end if;
  v_first := p_after_id is null;

  return query
  with tops as (
    select
      c.id,
      c.created_at,
      (c.pinned_at is not null and c.hidden_at is null) as pinned,
      -- A tombstone carries no likes (218's read gives it none).
      case when c.hidden_at is not null then 0
           else (select count(*)::integer from public.gallery_comment_votes v where v.comment_id = c.id) end as likes
    from public.gallery_comments c
    join public.settlements s on s.id = c.settlement_id
    where c.settlement_id = target_settlement_id
      and c.reply_to_id is null
      and c.deleted_at is null          -- author-deleted stays hidden (no tombstone)
      and s.is_public = true
  ),
  stream as (
    select t.id, t.likes,
           row_number() over (
             order by case when p_order = 'top' then t.likes else 0 end desc, t.created_at desc, t.id desc
           ) as rnk
    from tops t
    where not t.pinned
      and (v_first
           or (p_order = 'top' and (t.likes, t.created_at, t.id) < (p_after_likes, p_after_created_at, p_after_id))
           or (p_order = 'newest' and (t.created_at, t.id) < (p_after_created_at, p_after_id)))
  ),
  page as (
    select t.id, t.likes, 0::bigint as rnk from tops t where t.pinned and v_first
    union all
    select st.id, st.likes, st.rnk from stream st where st.rnk <= 20
  ),
  -- A pinned REPLY heads the first page on its own (its thread, wherever it falls, keeps it in place too).
  pinned_reply as (
    select c.id
    from public.gallery_comments c
    join public.settlements s on s.id = c.settlement_id
    where v_first
      and c.settlement_id = target_settlement_id
      and c.reply_to_id is not null
      and c.pinned_at is not null
      and c.hidden_at is null
      and c.deleted_at is null
      and s.is_public = true
      and public._gallery_comment_shown(c.id)
  ),
  -- Each page comment's replies that stand (G3: none under a comment its author removed), oldest first.
  thread as (
    select r.id, r.thread_id,
           row_number() over (partition by r.thread_id order by r.created_at, r.id) as rn,
           count(*) over (partition by r.thread_id) as total
    from public.gallery_comments r
    join page p on p.id = r.thread_id
    where r.deleted_at is null
      and public._gallery_comment_shown(r.id)
  ),
  picked as (
    select p.id, p.rnk, 0 as part, p.likes,
           coalesce((select max(th.total) from thread th where th.thread_id = p.id), 0)::integer as replies
    from page p
    union all
    select th.id, p.rnk, 1 as part, null::integer, null::integer
    from thread th
    join page p on p.id = th.thread_id
    where th.rn <= 20
    union all
    select pr.id, 0::bigint, -1 as part, null::integer, null::integer
    from pinned_reply pr
  )
  select
    c.id,
    -- A moderation-removed comment NEVER sends its body to the client.
    case when c.hidden_at is not null then null else c.body end,
    c.created_at,
    c.updated_at,
    -- A tombstone is nobody's to delete; a live comment stays owner-deletable.
    case when c.hidden_at is not null then false else (auth.uid() = c.user_id) end,
    -- No author identity leaks from a tombstone.
    case
      when c.hidden_at is not null then null
      else coalesce(ap.external_name, case when c.user_id = s.user_id then 'Creator' else 'A DM' end)
    end,
    (c.hidden_at is not null),
    c.reply_to_id,
    c.thread_id,
    -- The maker's own live comment (231: whatever 195's switch says); never a tombstone's.
    (c.hidden_at is null and c.user_id = s.user_id),
    -- Shown pinned only at the page's head and only while live: the pinned top comment, or the pinned reply's head row (its
    -- place in its thread is not marked again).
    (pk.part = -1 or (pk.part = 0 and c.pinned_at is not null and c.hidden_at is null)),
    case when pk.part = 0 then pk.likes
         when c.hidden_at is not null then 0
         else (select count(*)::integer from public.gallery_comment_votes v where v.comment_id = c.id) end,
    pk.replies,
    -- The pinned reply's head: the name of the one it answers as the page shows it ("A DM" where the page shows no name: a
    -- tombstone shows none).
    case when pk.part = -1 then
      case when a.hidden_at is not null then 'A DM'
           else coalesce(aap.external_name, case when a.user_id = s.user_id then 'Creator' else 'A DM' end) end
    end
  from picked pk
  join public.gallery_comments c on c.id = pk.id
  join public.settlements s on s.id = c.settlement_id
  left join public.profiles ap on ap.id = c.user_id
  left join public.gallery_comments a on a.id = c.reply_to_id
  left join public.profiles aap on aap.id = a.user_id
  order by pk.rnk, pk.part, c.created_at, c.id;
end;
$$;
revoke execute on function public.list_gallery_comments(uuid, text, integer, timestamptz, uuid) from public;
grant execute on function public.list_gallery_comments(uuid, text, integer, timestamptz, uuid) to authenticated, anon;

-- The one-argument reader of 172 stands as the default: the first page, "top". (The order is required above, so a call with one
-- argument always means this one.)
create or replace function public.list_gallery_comments(target_settlement_id uuid)
returns table (
  id uuid,
  body text,
  created_at timestamptz,
  updated_at timestamptz,
  can_delete boolean,
  author_label text,
  moderated boolean,
  reply_to_id uuid,
  thread_id uuid,
  is_maker boolean,
  is_pinned boolean,
  like_count integer,
  reply_count integer,
  answering_label text
)
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select * from public.list_gallery_comments(target_settlement_id, 'top', null, null, null);
$$;
revoke execute on function public.list_gallery_comments(uuid) from public;
grant execute on function public.list_gallery_comments(uuid) to authenticated, anon;

comment on function public.list_gallery_comments(uuid, text, integer, timestamptz, uuid) is
  'Reader list for gallery comments and their replies, a page at a time. Order "top" (likes, ties newest, then id) or "newest"; the maker''s pinned live comment first on the first page; 20 top comments after a keyset cursor, each followed by its first 20 replies oldest first, with like_count and reply_count. Author-deleted (deleted_at) rows are omitted with every reply under them; moderation-removed (hidden_at) rows are TOMBSTONES (body/author nulled, no likes, never pinned). is_maker marks the maker''s live comments. The hidden body never reaches the client.';

-- 2c. 221's list_gallery_comment_replies, but for the gate
create or replace function public.list_gallery_comment_replies(
  target_comment_id uuid,
  p_after_created_at timestamptz default null,
  p_after_id uuid default null
)
returns table (
  id uuid,
  body text,
  created_at timestamptz,
  updated_at timestamptz,
  can_delete boolean,
  author_label text,
  moderated boolean,
  reply_to_id uuid,
  thread_id uuid,
  is_maker boolean,
  is_pinned boolean,
  like_count integer,
  reply_count integer,
  answering_label text
)
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
#variable_conflict use_column
begin
  if (p_after_created_at is null) <> (p_after_id is null) then
    raise exception 'Incomplete cursor';
  end if;

  return query
  select
    c.id,
    case when c.hidden_at is not null then null else c.body end,
    c.created_at,
    c.updated_at,
    case when c.hidden_at is not null then false else (auth.uid() = c.user_id) end,
    case
      when c.hidden_at is not null then null
      else coalesce(ap.external_name, case when c.user_id = s.user_id then 'Creator' else 'A DM' end)
    end,
    (c.hidden_at is not null),
    c.reply_to_id,
    c.thread_id,
    (c.hidden_at is null and c.user_id = s.user_id),
    false,
    case when c.hidden_at is not null then 0
         else (select count(*)::integer from public.gallery_comment_votes v where v.comment_id = c.id) end,
    null::integer,
    null::text
  from public.gallery_comments c
  join public.gallery_comments top on top.id = c.thread_id
  join public.settlements s on s.id = c.settlement_id
  left join public.profiles ap on ap.id = c.user_id
  where c.thread_id = target_comment_id
    and top.reply_to_id is null
    and top.deleted_at is null
    and s.is_public = true
    and c.deleted_at is null
    and public._gallery_comment_shown(c.id)
    and (p_after_id is null or (c.created_at, c.id) > (p_after_created_at, p_after_id))
  order by c.created_at, c.id
  limit 20;
end;
$$;
revoke execute on function public.list_gallery_comment_replies(uuid, timestamptz, uuid) from public;
grant execute on function public.list_gallery_comment_replies(uuid, timestamptz, uuid) to authenticated, anon;

-- 2d. 225's get_gallery_dossier, but for the gate
drop function if exists public.get_gallery_dossier(text);

create function public.get_gallery_dossier(dossier_slug text)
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
    public._closed_chronicle_cut(public._gallery_public_chronicle_json(s.campaign_state -> 'eventLog', case when s.gallery_share_dm then null else base.j end),
      jsonb_build_array(s.data, base.j), public._closed_cards(s)) as chronicle,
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
