-- ────────────────────────────────────────────────────────────────────────────
-- 223_gallery_maker_picture.sql
--
-- THE MAKER'S PICTURE ON A LISTED GALLERY SETTLEMENT'S PAGE (GALLERY VISITOR 1, unit (54); the twenty-first chair's orders of
-- 08:11 UTC (3) and 10:43 UTC on 2026-12-16, its (A) with conditions (a) to (g)). Joins with or after 222.
--
-- AUTHORED, NEVER APPLIED BY A BUILDER: the owner applies it by his own hands.
--
-- ── WHAT THIS DOES
--   1. profiles.avatar_key: a random key per profile (uuid, not null, unique, the database's own default). It is not the
--      account id; no user can write it (it stays outside 212's column update grant); it is served nowhere but as the folder
--      of a picture's address. Nothing has shipped and no user data exists: no backfill, no copy.
--   2. The avatars bucket's four rules (195's insert, update and delete; 213's read) are keyed to the caller's OWN avatar_key
--      in place of the account id, so an upload stores the picture under {avatar_key}/ and the owner can upsert and sweep it.
--      The bucket itself stays as 195 made it.
--   3. public.get_gallery_dossier: 220's body verbatim and one column more, maker_avatar: the picture's object name
--      ({avatar_key}/{hash}.webp) only when the maker opted in and the stored address is a Supabase storage address of the
--      avatars bucket under the maker's own key; else null. A picture filled from a sign-in provider never qualifies.
--
-- ── WHAT THIS DOES NOT DO
--   It grants nothing new and adds no function.
--
-- @rollback: re-apply 220's get_gallery_dossier after a drop of this one; re-create 195's and 213's avatars rules by the
--   account id; the avatar_key column may stay (it names nothing).
-- ────────────────────────────────────────────────────────────────────────────

-- ── 1. THE KEY
alter table public.profiles add column if not exists avatar_key uuid not null default gen_random_uuid();
create unique index if not exists profiles_avatar_key_key on public.profiles (avatar_key);
comment on column public.profiles.avatar_key is
  '223: a random key per profile, the folder of its avatar pictures in the avatars bucket. Not the account id; written by the database alone; served only as the folder of a picture''s address.';

-- ── 2. THE AVATARS BUCKET'S RULES, BY THE CALLER'S OWN KEY
do $$ begin if to_regclass('storage.objects') is not null then
  begin
    drop policy if exists "Users write their own avatar" on storage.objects;
    drop policy if exists "Users replace their own avatar" on storage.objects;
    drop policy if exists "Users sweep their own avatar" on storage.objects;
    drop policy if exists "avatars: owner reads own folder" on storage.objects;
    drop policy if exists "avatars: owner reads own key folder" on storage.objects;
    drop policy if exists "avatars: owner writes own key folder" on storage.objects;
    drop policy if exists "avatars: owner replaces own key folder" on storage.objects;
    drop policy if exists "avatars: owner sweeps own key folder" on storage.objects;
    create policy "avatars: owner reads own key folder" on storage.objects for select
      using (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select p.avatar_key::text from public.profiles p where p.id = auth.uid()));
    create policy "avatars: owner writes own key folder" on storage.objects for insert to authenticated
      with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select p.avatar_key::text from public.profiles p where p.id = auth.uid()));
    create policy "avatars: owner replaces own key folder" on storage.objects for update to authenticated
      using (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select p.avatar_key::text from public.profiles p where p.id = auth.uid()))
      with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select p.avatar_key::text from public.profiles p where p.id = auth.uid()));
    create policy "avatars: owner sweeps own key folder" on storage.objects for delete to authenticated
      using (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select p.avatar_key::text from public.profiles p where p.id = auth.uid()));
  exception when insufficient_privilege then
    raise warning '223: the rules of the avatars bucket were NOT changed: this role may not change storage.objects. Set them in the dashboard''s storage policies.';
  end;
end if; end $$;

-- ── 3. THE LISTED READ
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
  maker_avatar text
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
    r.aliveness,
    -- 220: the maker's public name, only when the maker has opted in to a public identity; only the public name
    case when ap.public_identity_opt_in is true then nullif(btrim(ap.external_name), '') end as maker_name,
    -- 223: the maker's picture, only when the maker opted in and the stored address is a picture the maker uploaded on the
    -- Account page: a Supabase storage address of the avatars bucket, under the maker's OWN key, a content-named master. Only
    -- the object's name is served (the key and the file); a visitor's page builds the address from its own project.
    case when ap.public_identity_opt_in is true
          and ap.avatar_url ~ ('^https://[a-z0-9]+\.supabase\.co/storage/v1/object/public/avatars/'
                               || ap.avatar_key::text || '/[0-9a-f]{16}\.webp$')
         then ap.avatar_key::text || '/' || substring(ap.avatar_url from '([0-9a-f]{16}\.webp)$') end as maker_avatar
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

revoke execute on function public.get_gallery_dossier(text) from public;
grant execute on function public.get_gallery_dossier(text) to authenticated, anon;

comment on function public.get_gallery_dossier(text) is
  'Public gallery detail read (093 member-overrides model preserved; 148 adds the aliveness snapshot). The data projection is chosen by the SETTLEMENT gallery_share_dm only; per-NPC overrides reveal an individually-opted-in member by splicing its full record from the DM-full projection, and reduce every other member to the public allowlist. name is the sharer''s gallery title falling back to the settlement name (147/148). 204: gallery_member_overrides is returned through _gallery_public_member_overrides; search_path public, pg_temp. 216/217: the chronicle masked and the maker''s hides veiled. 220: maker_name, the maker''s public name only when the maker opted in to a public identity, else null. 223: maker_avatar, the object name of a picture the maker uploaded under the maker''s own key, only when opted in, else null.';
