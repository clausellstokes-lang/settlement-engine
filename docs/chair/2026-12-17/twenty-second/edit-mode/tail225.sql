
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

comment on column public.settlements.dossier_edits is
  '225: the maker''s edited words, a list of {part, field, html, font, size, ink}, named by the part; checked on every write by _dossier_edits_check; one part saved by save_dossier_part. Also the mark of which parts were edited.';
comment on column public.settlements.shared_copy is
  '225: what the shared pages serve, as it stood at the last press; written only by update_shared_page; read only through _shared_row.';
comment on function public.update_shared_page(uuid) is
  '225: the press (Share, then Update shared page): the maker of a shared settlement copies the record, the narrated copy, the hides, the secrets switch, the chronicle, the edits and the Sharing fields into shared_copy.';
