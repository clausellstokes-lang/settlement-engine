
-- ── 10. a row shared before 225 keeps its page: its copy is taken once, from the row as it stands ────────────
update public.settlements s
   set shared_copy = jsonb_build_object(
         'data', s.data,
         'ai_data', s.ai_data,
         'gallery_share_narrated', coalesce(s.gallery_share_narrated, false),
         'gallery_share_dm', coalesce(s.gallery_share_dm, false),
         'gallery_member_overrides', coalesce(s.gallery_member_overrides, '{}'::jsonb),
         'campaign_state', case when s.campaign_state ? 'eventLog'
                                then jsonb_build_object('eventLog', s.campaign_state -> 'eventLog') end,
         'dossier_edits', s.dossier_edits,
         'gallery_title', s.gallery_title,
         'gallery_summary', s.gallery_summary,
         'gallery_description', s.gallery_description,
         'gallery_image_url', s.gallery_image_url,
         'gallery_image_alt', s.gallery_image_alt,
         'gallery_tags', to_jsonb(s.gallery_tags),
         -- (S3 (i)) the mark of a copy taken here, before any press: its people are served as before 225
         'before_225', true),
       shared_at = now()
 where (s.is_public or s.unlisted_slug is not null)
   and s.shared_copy is null;

-- ── 10b. THE CROSSING (B4; EDIT MODE 10): what a share's readers could not see before the new rules, they cannot see after them
-- until the maker, on the new site, opens it and then updates the shared page. Once, after section 10, on every row that holds
-- it, shared or not: the secrets switch goes to Yes, every entry's old reveal is taken out and every written show of a secret is
-- taken out. Every hide stays; no word, card or other column is touched (the time of the row's last change included); the copy
-- section 10 took is not touched. Run again, it finds no row.
alter table public.settlements disable trigger set_updated_at_settlements;
with closed as (
  select s.id,
         case when jsonb_typeof(r.o #> '{$veil,deltas}') = 'array'
              then jsonb_set(r.o, '{$veil,deltas}', coalesce((
                     select jsonb_agg(t.d order by t.n)
                       from jsonb_array_elements(r.o #> '{$veil,deltas}') with ordinality as t(d, n)
                      where not (jsonb_typeof(t.d) = 'object' and (t.d ->> 'address') ~ '^field:npc:.+:secret$'
                                 and (t.d -> 'hidden') = 'false'::jsonb)), '[]'::jsonb))
              else r.o end as o
    from public.settlements s
   cross join lateral (select public._reveals_off(s.gallery_member_overrides) as o) as r)
update public.settlements s
   set gallery_share_dm = false,
       gallery_member_overrides = c.o
  from closed c
 where c.id = s.id
   and (s.gallery_share_dm is true or s.gallery_member_overrides is distinct from c.o);
alter table public.settlements enable trigger set_updated_at_settlements;

comment on column public.settlements.dossier_edits is
  '225: the maker''s edited words, a list of {part, field, html, font, size, ink}, named by the part; checked on every write by _dossier_edits_check; one part saved by save_dossier_part. Also the mark of which parts were edited.';
comment on column public.settlements.shared_copy is
  '225: what the shared pages serve, as it stood at the last press; written only by update_shared_page; read only through _shared_row.';
comment on function public.update_shared_page(uuid) is
  '225: the press (Share, then Update shared page): the maker of a shared settlement copies the record, the narrated copy, the hides, the secrets switch, the chronicle, the edits and the Sharing fields into shared_copy.';
