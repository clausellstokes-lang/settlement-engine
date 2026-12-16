-- ────────────────────────────────────────────────────────────────────────────
-- 219_gallery_reaction_one_pick.sql: "Readers say", ONE PICK PER ACCOUNT PER SETTLEMENT (GALLERY VISITOR 1, unit (48); the
-- owner's words of 2026-12-16, about 06:00 UTC: the phrases "should not come from the user, but rather they should come from
-- voters", and about 06:24 UTC, that a pick needs an account; the twenty-first chair's message of 06:36 UTC).
--
-- WHAT
--   The six fixed phrases of 145 (gallery_reactions) become ONE PICK per signed-in account per settlement: the phrase that
--   reader thinks fits best. Picking another phrase MOVES the pick; picking one's own pick again TAKES IT OFF. The settlement's
--   own maker cannot pick on it: the toggle refuses them. The counts are then "how many readers picked this phrase".
--   1. Where an account holds more than one row on a settlement today, its NEWEST row is kept and the rest removed (ties on the
--      same instant broken by the phrase's key, the greater kept).
--   2. The table's key becomes (settlement_id, user_id): one row per account per settlement.
--   3. toggle_gallery_reaction(uuid, text) is restated with the same signature, return shape and grants, and EVERY check it held
--      (sign-in, active account ahead of the shared velocity counter, the bounded vocabulary, 120 an hour under its own key, the
--      public-settlement wall), and one more: the settlement's maker is refused.
--   get_gallery_reaction_state (145) and the tiles' reader (217) are NOT changed: their shape stands, and they now count picks.
--
-- POSTURE: 213 PART 2 stands: no insert, update or delete rule for an end user on gallery_reactions; the pages write it only
--   through the SECURITY DEFINER toggle. The vocabulary CHECK of 145 stands.
--
-- OPERATOR
--   • NOT APPLIED BY ANY SEAT. The owner applies it by his own hands (`supabase db push`) before the deploy, AFTER 145, 125, 213.
--   • Idempotent: the removal keeps one row per account however often it runs; the key is dropped if present and added again.
--   • @rollback: the removed rows are not restored (they were an account's older phrases on the same settlement). To reopen
--     several phrases per account: alter table public.gallery_reactions drop constraint gallery_reactions_pkey; alter table
--     public.gallery_reactions add constraint gallery_reactions_pkey primary key (settlement_id, user_id, reaction_key); and
--     restate toggle_gallery_reaction from 145.
-- ────────────────────────────────────────────────────────────────────────────

-- ── 1. One row per account per settlement: the newest kept ──────────────────────
delete from public.gallery_reactions gr
  using public.gallery_reactions newer
  where gr.settlement_id = newer.settlement_id
    and gr.user_id = newer.user_id
    and (gr.created_at, gr.reaction_key) < (newer.created_at, newer.reaction_key);

-- ── 2. The key: one pick per account per settlement ─────────────────────────────
alter table public.gallery_reactions drop constraint if exists gallery_reactions_pkey;
alter table public.gallery_reactions add constraint gallery_reactions_pkey primary key (settlement_id, user_id);

-- ── 3. toggle_gallery_reaction: set, move or clear the one pick ─────────────────
create or replace function public.toggle_gallery_reaction(target_settlement_id uuid, reaction text)
returns table (reaction_key text, reaction_count integer, mine boolean)
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  current_pick text;
begin
  if auth.uid() is null then
    raise exception 'Sign in to react';
  end if;
  if not public.account_is_active(auth.uid()) then
    raise exception 'account is not active';
  end if;
  -- The bounded vocabulary: MUST stay identical to the table CHECK (145) and to src/data/galleryReactionVocab.js.
  if reaction not in (
    'worth_walking', 'finely_wrought', 'steeped_history',
    'run_campaign', 'map_speaks', 'true_to_life'
  ) then
    raise exception 'Unknown reaction';
  end if;

  -- Velocity guard (125 infra): at most 120 accepted toggles an hour a user, under the reactions' own key.
  if public._consume_action_rate_limit(auth.uid(), 'gallery_reaction', 3600) > 120 then
    raise exception 'You are reacting too quickly. Please slow down and try again shortly.';
  end if;

  perform 1 from public.settlements
    where id = target_settlement_id and is_public = true;
  if not found then
    raise exception 'Settlement is not public';
  end if;

  -- The maker does not pick on their own settlement.
  if exists (
    select 1 from public.settlements s
    where s.id = target_settlement_id and s.user_id = auth.uid()
  ) then
    raise exception 'The maker cannot pick on their own settlement';
  end if;

  select gr.reaction_key into current_pick
    from public.gallery_reactions gr
    where gr.settlement_id = target_settlement_id and gr.user_id = auth.uid();

  -- Pressing one's own pick takes it off; any other phrase moves the pick there.
  delete from public.gallery_reactions gr
    where gr.settlement_id = target_settlement_id and gr.user_id = auth.uid();
  if current_pick is distinct from reaction then
    insert into public.gallery_reactions(settlement_id, user_id, reaction_key)
      values (target_settlement_id, auth.uid(), reaction);
  end if;

  -- The settlement's full post-toggle state (nonzero keys only), as 145 returned it.
  return query
    select gr.reaction_key,
           count(*)::integer as reaction_count,
           bool_or(gr.user_id = auth.uid()) as mine
    from public.gallery_reactions gr
    where gr.settlement_id = target_settlement_id
    group by gr.reaction_key;
end;
$$;

revoke execute on function public.toggle_gallery_reaction(uuid, text) from public;
grant execute on function public.toggle_gallery_reaction(uuid, text) to authenticated;

comment on function public.toggle_gallery_reaction(uuid, text) is
  'Set, move or clear the caller''s ONE pick of the six fixed phrases on a public settlement (219, "Readers say"). Auth-only; banned-account gated; 120/h velocity ceiling through the shared 125 counter; the settlement''s maker refused. Returns the settlement''s full post-toggle state (nonzero keys).';
