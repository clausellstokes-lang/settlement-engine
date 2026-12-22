-- ----------------------------------------------------------------------------
-- 256_staffs_doors.sql
--
-- THE STAFF'S DOORS ASK FOR THE SECOND KEY AND LEAVE A LINE (the second chair's order of 2026-12-22, under the twenty-fifth chair).
-- Joins after 255.
--
-- AUTHORED, NEVER APPLIED BY A BUILDER: the owner applies it by their own hands, after 226 to 255.
--
-- Functions stated again, each from its last body, with the lines marked 256:
--   has_role: 050.
--   current_user_is_privileged: 101.
--   current_user_is_support_or_higher: 050.
--   current_user_is_highest: 050.
--   _assert_service_admin_actor: 017.
--   get_ai_pricing: 174.
--   set_curated: 213.
--   set_featured: 213.
--   set_featured_map: 213.
--   resolve_gallery_report: 022.
--   resolve_report_target: 173.
--   queue_operator_broadcast: 194.
--
-- @rollback: restate each function from the file named beside it; the rules from 050, 052 and 009; the two grants from 009. No data moves.
-- ----------------------------------------------------------------------------

-- -- 1. requests and tickets are changed by the staff's own functions alone -----------------------------------------
drop policy if exists "Elevated update deletion request" on public.deletion_requests;
drop policy if exists "Elevated update support message status" on public.support_messages;

-- -- 2. credits and roles are given by the staff's own functions alone ----------------------------------------------
revoke all on function public.admin_grant_credits(uuid, integer, text) from public, anon, authenticated;
revoke all on function public.admin_set_role(uuid, text) from public, anon, authenticated;

-- -- 3. a staff member's account stands, and the sign-in is its own -------------------------------------------------
create or replace function public.has_role(p_uid uuid, p_roles text[])
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select exists (
    select 1 from public.profiles
    where id = p_uid
      and role = any(p_roles)
      and banned_at is null and disabled_at is null and deleted_at is null -- 256
  );
$$;

create or replace function public.current_user_is_privileged()
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select case when exists (
    select 1 from public.profiles
    where id = auth.uid()
      and role in ('developer', 'admin')
      and banned_at is null and disabled_at is null and deleted_at is null -- 256
  ) then public.is_current_session() else false end; -- 256: the role first, then the sign-in
$$;

create or replace function public.current_user_is_support_or_higher()
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select case when public.has_role(auth.uid(), array['support', 'admin', 'developer']) then public.is_current_session() else false end; -- 256: the role first, then the sign-in
$$;

create or replace function public.current_user_is_highest()
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select case when public.has_role(auth.uid(), array['admin', 'developer']) then public.is_current_session() else false end; -- 256: the role first, then the sign-in
$$;

-- -- 4. the bodies that read the role by themselves -----------------------------------------------------------------
create or replace function public._assert_service_admin_actor(actor_user uuid)
returns void
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  caller_role text;
  actor_role text;
begin
  caller_role := current_setting('request.jwt.claim.role', true);
  if caller_role is null then
    caller_role := auth.role();
  end if;
  if caller_role <> 'service_role' then
    raise exception 'service role required (got: %)', caller_role;
  end if;

  select role into actor_role
  from public.profiles
  where id = actor_user;

  if not public.has_role(actor_user, array['developer', 'admin']) then -- 256
    raise exception 'actor is not privileged';
  end if;
end;
$$;

create or replace function public.get_ai_pricing()
returns jsonb
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  costs_cfg   jsonb;
  price_cfg   jsonb;
  is_elevated boolean;
  caller_role text;
  profile_key text;
  fallback    jsonb;
  credit_out  jsonb := '{}'::jsonb;
  models_out  jsonb := '{}'::jsonb;
  usd_out     jsonb := '{}'::jsonb;
  cost_val    integer;
  tokens      integer;
  est_run     jsonb;
  in_price    numeric;
  out_price   numeric;
  updated_at  text;
  -- The 8 profile keys paired with their tier defaults (180: standard 5/4/6, fast 2/3/4).
  -- This literal table IS the always-complete fallback schedule.
  defaults    jsonb := jsonb_build_object(
    'anthropic_claude_opus_4_8',   jsonb_build_object('narrative', 5, 'dailyLife', 4, 'progression', 6),
    'anthropic_claude_sonnet_4_6', jsonb_build_object('narrative', 5, 'dailyLife', 4, 'progression', 6),
    'anthropic_claude_haiku_4_5',  jsonb_build_object('narrative', 2, 'dailyLife', 3, 'progression', 4),
    'openai_gpt_5_2',              jsonb_build_object('narrative', 5, 'dailyLife', 4, 'progression', 6),
    'openai_gpt_5_mini',           jsonb_build_object('narrative', 2, 'dailyLife', 3, 'progression', 4),
    'openai_gpt_5_nano',           jsonb_build_object('narrative', 2, 'dailyLife', 3, 'progression', 4),
    'openai_gpt_4_1',              jsonb_build_object('narrative', 5, 'dailyLife', 4, 'progression', 6),
    'openai_gpt_4_1_mini',         jsonb_build_object('narrative', 2, 'dailyLife', 3, 'progression', 4)
  );
  feat        text;
begin
  select value into costs_cfg from public.system_config where key = 'ai_credit_costs';
  select value into price_cfg from public.system_config where key = 'ai_price_book';

  -- Elevated = the privileged-email/role helper OR an explicit developer/admin role
  -- (mirrors how 057/024 detect elevation). Only elevation reveals the USD block.
  select role into caller_role from public.profiles where id = auth.uid();
  is_elevated := public.current_user_is_privileged(); -- 256

  -- Resolve credit costs profile-by-profile. Each feature is validated (integer 1..12);
  -- any miss/malformation falls back to that profile's tier default.
  for profile_key in select jsonb_object_keys(defaults)
  loop
    fallback := defaults -> profile_key;
    declare
      resolved jsonb := fallback;
    begin
      foreach feat in array array['narrative', 'dailyLife', 'progression']
      loop
        cost_val := null;
        begin
          cost_val := (costs_cfg -> 'profiles' -> profile_key ->> feat)::integer;
        exception when others then
          cost_val := null;
        end;
        if cost_val is null or cost_val < 1 or cost_val > 12 then
          resolved := jsonb_set(resolved, array[feat], fallback -> feat);
        else
          resolved := jsonb_set(resolved, array[feat], to_jsonb(cost_val));
        end if;
      end loop;
      credit_out := jsonb_set(credit_out, array[profile_key], resolved);
    end;

    -- Per-model est-run token shape (input+output rounded), null when absent.
    est_run := price_cfg -> 'models' -> profile_key -> 'estRun';
    tokens := null;
    if est_run is not null and jsonb_typeof(est_run) = 'object' then
      begin
        tokens := round(
          coalesce((est_run ->> 'inputTokens')::numeric, 0)
          + coalesce((est_run ->> 'outputTokens')::numeric, 0)
        )::integer;
      exception when others then
        tokens := null;
      end;
    end if;
    models_out := jsonb_set(models_out, array[profile_key],
      jsonb_build_object('estRunTokens', case when tokens is null then null else to_jsonb(tokens) end));

    -- USD block (elevated only): per-model input/output price + est run cost.
    if is_elevated then
      begin
        in_price  := (price_cfg -> 'models' -> profile_key ->> 'inputPerMtok')::numeric;
        out_price := (price_cfg -> 'models' -> profile_key ->> 'outputPerMtok')::numeric;
      exception when others then
        in_price := null; out_price := null;
      end;
      usd_out := jsonb_set(usd_out, array[profile_key], jsonb_build_object(
        'inputPerMtok', case when in_price is null then null else to_jsonb(in_price) end,
        'outputPerMtok', case when out_price is null then null else to_jsonb(out_price) end,
        'estRunUsd', case
          when tokens is null or in_price is null or out_price is null then null
          else to_jsonb(round(
            coalesce((est_run ->> 'inputTokens')::numeric, 0) / 1000000.0 * in_price
            + coalesce((est_run ->> 'outputTokens')::numeric, 0) / 1000000.0 * out_price, 6))
        end
      ));
    end if;
  end loop;

  updated_at := coalesce(costs_cfg ->> 'updatedAt', price_cfg ->> 'updatedAt');

  return jsonb_build_object(
    'updatedAt', case when updated_at is null then null else to_jsonb(updated_at) end,
    'creditCosts', credit_out,
    'chronicle', 2,
    'models', models_out
  ) || case when is_elevated then jsonb_build_object('usd', usd_out) else '{}'::jsonb end;
end;
$$;

create or replace function public.set_curated(
  target_id   uuid,
  curated     boolean,
  sort_order  integer default null
)
returns void
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  caller_role text;
  before_state jsonb;
begin
  -- Gate: only developer / admin roles can curate; a caller with no role is refused.
  select role into caller_role
    from public.profiles
    where id = auth.uid();

  if caller_role is null or caller_role not in ('developer', 'admin') or not public.current_user_is_privileged() then -- 256
    raise exception 'Only admins can change curation status';
  end if;

  -- Capture before-state for the audit log.
  select jsonb_build_object(
    'is_curated', is_curated,
    'curated_order', curated_order,
    'name', name
  ) into before_state
    from public.settlements
    where id = target_id;

  if before_state is null then
    raise exception 'Settlement not found';
  end if;

  -- Apply the change. If marking as curated, the row must also be public.
  if curated then
    update public.settlements
      set is_curated    = true,
          curated_order = sort_order
      where id = target_id and is_public = true;
    if not found then
      raise exception 'Cannot curate a non-public settlement. Publish it first.';
    end if;
  else
    update public.settlements
      set is_curated    = false,
          curated_order = null
      where id = target_id;
  end if;

  -- Audit log entry (011's form: the settlement context rides in the payloads).
  perform public._audit_action(
    auth.uid(),
    null,
    case when curated then 'gallery_curate' else 'gallery_uncurate' end,
    before_state || jsonb_build_object('settlement_id', target_id),
    jsonb_build_object(
      'settlement_id', target_id,
      'is_curated',    curated,
      'curated_order', sort_order
    ),
    null
  );

  -- 256: and its line in the audit log
  perform public.write_audit(
    p_action => case when curated then 'gallery_curate' else 'gallery_uncurate' end, p_target_type => 'settlement', p_target_id => target_id::text,
    p_reason => null, p_before => before_state, p_after => jsonb_build_object('is_curated', curated, 'curated_order', sort_order)
  );
end;
$$;

create or replace function public.set_featured(
  target_id   uuid,
  featured    boolean,
  sort_order  integer default null
)
returns void
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  caller_role text;
  before_state jsonb;
begin
  select role into caller_role from public.profiles where id = auth.uid();
  if caller_role is null or caller_role not in ('developer', 'admin') or not public.current_user_is_privileged() then -- 256
    raise exception 'Only admins can change featured status';
  end if;

  select jsonb_build_object('is_featured', is_featured, 'featured_order', featured_order, 'name', name)
    into before_state from public.settlements where id = target_id;
  if before_state is null then raise exception 'Settlement not found'; end if;

  if featured then
    update public.settlements set is_featured = true, featured_order = sort_order
      where id = target_id and is_public = true;
    if not found then raise exception 'Cannot feature a non-public settlement. Publish it first.'; end if;
  else
    update public.settlements set is_featured = false, featured_order = null where id = target_id;
  end if;

  perform public._audit_action(
    auth.uid(), null,
    case when featured then 'gallery_feature' else 'gallery_unfeature' end,
    before_state || jsonb_build_object('settlement_id', target_id),
    jsonb_build_object('settlement_id', target_id, 'is_featured', featured, 'featured_order', sort_order),
    null
  );

  -- 256: and its line in the audit log
  perform public.write_audit(
    p_action => case when featured then 'gallery_feature' else 'gallery_unfeature' end, p_target_type => 'settlement', p_target_id => target_id::text,
    p_reason => null, p_before => before_state, p_after => jsonb_build_object('is_featured', featured, 'featured_order', sort_order)
  );
end;
$$;

create or replace function public.set_featured_map(
  target_id   uuid,
  featured    boolean,
  sort_order  integer default null
)
returns void
language plpgsql security definer set search_path = public, pg_temp
as $$
declare
  caller_role text;
  before_state jsonb;
begin
  select role into caller_role from public.profiles where id = auth.uid();
  if caller_role is null or caller_role not in ('developer', 'admin') or not public.current_user_is_privileged() then -- 256
    raise exception 'Only admins can change featured status';
  end if;

  select jsonb_build_object('is_featured', is_featured, 'featured_order', featured_order, 'name', name)
    into before_state from public.saved_maps where id = target_id;
  if before_state is null then raise exception 'Map not found'; end if;

  if featured then
    update public.saved_maps set is_featured = true, featured_order = sort_order
      where id = target_id and is_public = true;
    if not found then raise exception 'Cannot feature a non-public map. Publish it first.'; end if;
  else
    update public.saved_maps set is_featured = false, featured_order = null where id = target_id;
  end if;

  perform public._audit_action(
    auth.uid(), null,
    case when featured then 'gallery_feature_map' else 'gallery_unfeature_map' end,
    before_state || jsonb_build_object('map_id', target_id),
    jsonb_build_object('map_id', target_id, 'is_featured', featured, 'featured_order', sort_order),
    null
  );

  -- 256: and its line in the audit log
  perform public.write_audit(
    p_action => case when featured then 'gallery_feature_map' else 'gallery_unfeature_map' end, p_target_type => 'map', p_target_id => target_id::text,
    p_reason => null, p_before => before_state, p_after => jsonb_build_object('is_featured', featured, 'featured_order', sort_order)
  );
end;
$$;

-- -- 5. each leaves its line in the audit log -----------------------------------------------------------------------
create or replace function public.resolve_gallery_report(
  target_report_id uuid,
  next_status text default 'resolved',
  resolution_note text default ''
)
returns void
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  before_state jsonb;
  clean_status text := lower(trim(coalesce(next_status, 'resolved')));
  clean_note text := left(trim(coalesce(resolution_note, '')), 2000);
begin
  if not public.current_user_is_privileged() then
    raise exception 'Only admins can resolve gallery reports';
  end if;

  if clean_status not in ('open', 'resolved', 'dismissed') then
    raise exception 'Invalid report status: %', clean_status;
  end if;

  select to_jsonb(r) into before_state
    from public.gallery_reports r
    where r.id = target_report_id;

  if before_state is null then
    raise exception 'Report not found';
  end if;

  update public.gallery_reports
    set status = clean_status,
        resolved_at = case when clean_status = 'open' then null else now() end,
        resolved_by = case when clean_status = 'open' then null else auth.uid() end,
        resolution_note = case when clean_status = 'open' then '' else clean_note end,
        updated_at = now()
    where id = target_report_id;

  perform public._audit_action(
    auth.uid(),
    null,
    'gallery_report_' || clean_status,
    before_state,
    jsonb_build_object(
      'report_id', target_report_id,
      'status', clean_status,
      'resolution_note', clean_note
    ),
    clean_note
  );

  -- 256: and its line in the audit log
  perform public.write_audit(
    p_action => 'gallery_report_' || clean_status, p_target_type => 'gallery_report', p_target_id => target_report_id::text,
    p_reason => clean_note, p_before => jsonb_build_object('status', before_state->>'status'), p_after => jsonb_build_object('status', clean_status)
  );
end;
$$;

create or replace function public.resolve_report_target(
  p_kind      text,
  p_target_id uuid,
  p_status    text default 'resolved',
  p_note      text default ''
)
returns integer
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  clean_status text := lower(trim(coalesce(p_status, 'resolved')));
  clean_note text := left(trim(coalesce(p_note, '')), 2000);
  moved integer := 0;
begin
  if not public.current_user_is_privileged() then
    raise exception 'Only admins can resolve reports';
  end if;
  if clean_status not in ('open', 'resolved', 'dismissed') then
    raise exception 'Invalid report status: %', clean_status;
  end if;

  if p_kind = 'settlement' then
    update public.gallery_reports
      set status = clean_status,
          resolved_at = case when clean_status = 'open' then null else now() end,
          resolved_by = case when clean_status = 'open' then null else auth.uid() end,
          resolution_note = case when clean_status = 'open' then '' else clean_note end,
          updated_at = now()
      where settlement_id = p_target_id and status = 'open';
    get diagnostics moved = row_count;
  elsif p_kind in ('map', 'campaign') then
    update public.gallery_map_reports
      set status = clean_status, updated_at = now()
      where map_id = p_target_id and status = 'open';
    get diagnostics moved = row_count;
  elsif p_kind = 'comment' then
    update public.gallery_comment_reports
      set status = clean_status, updated_at = now()
      where comment_id = p_target_id and status = 'open';
    get diagnostics moved = row_count;
  else
    raise exception 'Invalid report kind: %', p_kind;
  end if;

  perform public._audit_action(
    auth.uid(), null,
    'report_group_' || clean_status,
    jsonb_build_object('kind', p_kind, 'target_id', p_target_id),
    jsonb_build_object('resolved', moved, 'status', clean_status),
    clean_note
  );

  -- 256: and its line in the audit log
  perform public.write_audit(
    p_action => 'report_group_' || clean_status, p_target_type => p_kind, p_target_id => p_target_id::text,
    p_reason => clean_note, p_before => null, p_after => jsonb_build_object('resolved', moved, 'status', clean_status)
  );

  return moved;
end;
$$;

-- -- 6. the older table of staff actions is the server's own --------------------------------------------------------
drop policy if exists "Privileged users read admin actions" on public.admin_actions;

-- -- 7. a letter to every account goes once -------------------------------------------------------------------------
create or replace function public.queue_operator_broadcast(
  p_actor uuid,
  p_class text,
  p_subject text,
  p_body text,
  p_template text,
  p_audience text,
  p_two_key_amr_age_s integer
)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_role text;
  v_id uuid;
  v_job uuid;
  v_now timestamptz := now();
  v_send_after timestamptz := v_now + interval '5 minutes';
  v_count integer;
  v_subject text := nullif(btrim(coalesce(p_subject, '')), '');
  v_body text := nullif(btrim(coalesce(p_body, '')), '');
  v_template text := coalesce(nullif(btrim(p_template), ''), 'custom_service');
  v_template_class text;
  v_standing jsonb; -- 256
begin
  select role into v_role from public.profiles where id = p_actor;
  if v_role not in ('admin', 'developer') then raise exception 'not authorized'; end if;
  if not public.account_is_active(p_actor) then raise exception 'operator account is not active'; end if;
  if p_audience is distinct from 'all' then raise exception 'broadcast audience must be all'; end if;
  if p_two_key_amr_age_s is null or p_two_key_amr_age_s not between -60 and 300 then -- 253: two clocks may differ by a minute
    raise exception 'fresh password verification is required';
  end if;
  if p_class not in ('service', 'announcement') then raise exception 'invalid message class'; end if;
  if v_subject is null or length(v_subject) > 160 then raise exception 'invalid subject'; end if;
  if v_body is null or length(v_body) > 10000 then raise exception 'invalid body'; end if;
  v_template_class := public.operator_message_class_for_template(v_template);
  if v_template_class is null then
    raise exception 'unknown operator message template: %', v_template using errcode = '22023';
  end if;
  if v_template_class is distinct from p_class then
    raise exception 'operator message template % requires class %, not %',
      v_template, v_template_class, p_class using errcode = '22023';
  end if;

  -- 256: the same letter of the same person, standing or sent within ten minutes, is answered with the one that stands
  perform pg_advisory_xact_lock(hashtext('operator_broadcast:' || p_actor::text));
  select jsonb_build_object('message_id', m.id, 'status', m.status, 'send_after', m.send_after, 'audience_count', m.audience_count,
           'job_id', (select j.id from public.operator_message_delivery_jobs j where j.message_id = m.id order by j.created_at limit 1))
    into v_standing
    from public.operator_messages m
   where m.kind = 'broadcast' and m.sender_user_id = p_actor and m.message_class = p_class and m.template_key = v_template
     and m.audience = p_audience and m.subject = v_subject and m.body = v_body
     and (m.status in ('queued', 'sending') or (m.status = 'sent' and m.sent_at > v_now - interval '10 minutes'))
   order by m.created_at desc limit 1;
  if v_standing is not null then return v_standing; end if;

  select count(*)::integer into v_count
    from public.profiles p
   where p.created_at <= v_now and p.deleted_at is null;
  insert into public.operator_messages (
    kind, message_class, sender_role, sender_user_id, subject, body, template_key,
    audience, status, audience_snapshot_at, audience_count, created_at, send_after
  ) values (
    'broadcast', p_class, v_role, p_actor, v_subject, v_body, v_template,
    'all', 'queued', v_now, v_count, v_now, v_send_after
  ) returning id into v_id;
  insert into public.operator_message_delivery_jobs (
    message_id, audience_snapshot_at, next_attempt_at
  ) values (v_id, v_now, v_send_after)
  returning id into v_job;
  perform public.write_audit(
    p_action => 'queue_operator_broadcast', p_target_type => 'operator_message',
    p_target_id => v_id::text,
    p_after => jsonb_build_object(
      'class', p_class, 'template', v_template, 'audience', 'all',
      'audience_count', v_count, 'job_id', v_job, 'send_after', v_send_after
    ),
    p_user_notified => false, p_actor_id => p_actor
  );
  return jsonb_build_object(
    'message_id', v_id, 'job_id', v_job, 'status', 'queued',
    'send_after', v_send_after, 'audience_count', v_count
  );
end;
$$;
