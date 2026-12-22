-- ----------------------------------------------------------------------------
-- 250_the_counts.sql
--
-- THE COUNTS (the second chair's order of 2026-12-22, under the twenty-fifth chair). Joins after 249.
--
-- The night's count and the trend reports finish whatever a single event holds, and count what they name.
-- A share that is served is a share of the rows that are served.
--
-- AUTHORED, NEVER APPLIED BY A BUILDER: the owner applies it by their own hands, after 226 to 249.
--
-- Each stands from its last body:
--   rollup_analytics_v2_daily(date): 133's body.
--   report_trend(text, text, date, date) and report_summary(date, date): 117's bodies.
--   report_regional_propagation(date, date): 043's body.
--   the view v_ai_usage, from 038: the same columns, its spends counted in credit_ledger.
--   consume_ai_generate_rate_limit(uuid, integer, integer): 087's body.
--   _page_door_cut(jsonb, text[], boolean, text[]): 227's body, with one line more;
--   _shared_veil_whole(jsonb, jsonb, jsonb, settlements): 226's body, its two answers through the same step (the import's road);
--   _shares_of_printed(jsonb, text) and _served_shares(jsonb), new, for no role.
--
-- @rollback: restate each from the file named beside it; drop functions public._served_shares(jsonb), public._shares_of_printed(jsonb, text).
--   No data moves.
-- ----------------------------------------------------------------------------

-- -- 1. the night's count is grouped by the word it writes ----------------------------------------------------------
create or replace function public.rollup_analytics_v2_daily(p_day date default (now()::date - 1))
returns integer
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare v_rows integer := 0; v_n integer;
begin
  -- §1.2 CONSTRUCTION: config-archetype popularity × tier (the demand signal for what
  -- players build). Reads generation_completed props (config_archetype ∈ the small
  -- named taxonomy; tier enum). id-free — enums only.
  insert into public.analytics_daily_rollups (day, metric, dims, value)
  select p_day, 'construction_archetype',
         jsonb_build_object('archetype', left(coalesce(props->>'config_archetype', 'unknown'), 200),
                            'tier', left(coalesce(props->>'tier', 'unknown'), 200)),
         count(*)
  from public.analytics_events
  where event = 'generation_completed' and created_at::date = p_day
  group by 3 -- 250: by the written word
  on conflict (day, metric, dims) do update set value = excluded.value;
  get diagnostics v_n = row_count; v_rows := v_rows + v_n;

  -- §1.2 CONSTRUCTION: generation mode (fresh vs regeneration) — the re-roll signal.
  insert into public.analytics_daily_rollups (day, metric, dims, value)
  select p_day, 'construction_mode',
         jsonb_build_object('is_regeneration', left(coalesce(props->>'is_regeneration', 'false'), 200)),
         count(*)
  from public.analytics_events
  where event = 'generation_completed' and created_at::date = p_day
  group by 3 -- 250: by the written word
  on conflict (day, metric, dims) do update set value = excluded.value;
  get diagnostics v_n = row_count; v_rows := v_rows + v_n;

  -- §1.3 REALM: preset adoption (the single most tuning-and-market-relevant signal —
  -- which drama dials the market actually turns on). Reads world_pulse_advanced's
  -- sim_config.preset_id.
  insert into public.analytics_daily_rollups (day, metric, dims, value)
  select p_day, 'realm_preset_adoption',
         jsonb_build_object('preset_id', left(coalesce(props#>>'{sim_config,preset_id}', 'none'), 200)),
         count(*)
  from public.analytics_events
  where event = 'world_pulse_advanced' and created_at::date = p_day
  group by 3 -- 250: by the written word
  on conflict (day, metric, dims) do update set value = excluded.value;
  get diagnostics v_n = row_count; v_rows := v_rows + v_n;

  -- §1.3 REALM: feature-flag adoption — unnest the enabled 5.5 flags (flags_on list).
  insert into public.analytics_daily_rollups (day, metric, dims, value)
  select p_day, 'realm_flag_adoption',
         jsonb_build_object('flag', left(flag.value, 200)),
         count(*)
  from public.analytics_events e
       cross join lateral jsonb_array_elements_text(
         case when jsonb_typeof(e.props#>'{sim_config,flags_on}') = 'array'
              then e.props#>'{sim_config,flags_on}' else '[]'::jsonb end) as flag(value)
  where e.event = 'world_pulse_advanced' and e.created_at::date = p_day
  group by 3 -- 250: by the written word
  on conflict (day, metric, dims) do update set value = excluded.value;
  get diagnostics v_n = row_count; v_rows := v_rows + v_n;

  -- §1.3 REALM: topology class × settlement-count band (the "what DMs build" shape).
  insert into public.analytics_daily_rollups (day, metric, dims, value)
  select p_day, 'realm_topology',
         jsonb_build_object('topology_class', left(coalesce(props->>'topology_class', 'unknown'), 200),
                            'settlement_count_band', left(coalesce(props->>'settlement_count_band', 'unknown'), 200)),
         count(*)
  from public.analytics_events
  where event = 'world_canonized' and created_at::date = p_day
  group by 3 -- 250: by the written word
  on conflict (day, metric, dims) do update set value = excluded.value;
  get diagnostics v_n = row_count; v_rows := v_rows + v_n;

  -- §1.4 APPROVAL RATES: proposal apply vs dismiss by outcome type (approval friction
  -- IS the autonomy-tuning signal). Both events carry props.proposal_type.
  insert into public.analytics_daily_rollups (day, metric, dims, value)
  select p_day, 'approval_decision',
         jsonb_build_object('proposal_type', left(coalesce(props->>'proposal_type', 'unknown'), 200),
                            'decision', case when event = 'world_pulse_proposal_applied' then 'applied' else 'dismissed' end),
         count(*)
  from public.analytics_events
  where event in ('world_pulse_proposal_applied', 'world_pulse_proposal_dismissed')
    and created_at::date = p_day
  group by 3 -- 250: by the written word
  on conflict (day, metric, dims) do update set value = excluded.value;
  get diagnostics v_n = row_count; v_rows := v_rows + v_n;

  -- §1.5 TUNING: mover-layer adoption — which movers actually fire in real play
  -- (unnest movers_active). A coarse distributed-soak distribution.
  insert into public.analytics_daily_rollups (day, metric, dims, value)
  select p_day, 'tuning_mover_adoption',
         jsonb_build_object('mover', left(mover.value, 200)),
         count(*)
  from public.analytics_events e
       cross join lateral jsonb_array_elements_text(
         case when jsonb_typeof(e.props->'movers_active') = 'array'
              then e.props->'movers_active' else '[]'::jsonb end) as mover(value)
  where e.event = 'world_pulse_advanced' and e.created_at::date = p_day
  group by 3 -- 250: by the written word
  on conflict (day, metric, dims) do update set value = excluded.value;
  get diagnostics v_n = row_count; v_rows := v_rows + v_n;

  return v_rows;
end;
$$;

revoke all on function public.rollup_analytics_v2_daily(date) from public;
grant execute on function public.rollup_analytics_v2_daily(date) to service_role;

-- -- 2. the trend reports -------------------------------------------------------------------------------------------
create or replace function public.report_trend(
  p_metric      text,
  p_granularity text default 'day',
  p_from        date default (current_date - 30),
  p_to          date default current_date
) returns table(bucket date, value numeric)
language plpgsql security definer set search_path = public, pg_temp as $body$
declare
  g    text := public._trunc_unit(p_granularity);
  step text;
  agg  text;   -- a sub-select yielding (b date, v numeric)
begin
  if g is null then raise exception 'invalid granularity: %', p_granularity; end if;
  if p_from is null or p_to is null or p_to < p_from then
    raise exception 'invalid date range';
  end if;
  step := case g when 'day' then '1 day' when 'week' then '1 week'
                 when 'month' then '1 month' when 'quarter' then '3 months'
                 else '1 year' end;

  -- metric allowlist → aggregate over the right source. Each branch produces a
  -- relation (b, v); the outer query gap-fills it against a generated series.
  agg := case p_metric
    -- ── activity counts (analytics_events) ──────────────────────────────────
    when 'generations'        then $q$ select date_trunc(%1$L, created_at)::date b, count(*)::numeric v from public.analytics_events where event = 'generation_completed' $q$
    when 'generations_started' then $q$ select date_trunc(%1$L, created_at)::date b, count(*)::numeric v from public.analytics_events where event = 'generation_started' $q$
    when 'anon_generations'   then $q$ select date_trunc(%1$L, created_at)::date b, count(*)::numeric v from public.analytics_events where event = 'anonymous_generation_completed' $q$
    when 'regenerations'      then $q$ select date_trunc(%1$L, created_at)::date b, count(*)::numeric v from public.analytics_events where event = 'regeneration_triggered' $q$
    when 'saves'              then $q$ select date_trunc(%1$L, created_at)::date b, count(*)::numeric v from public.settlements where true $q$
    when 'pdf_exports'        then $q$ select date_trunc(%1$L, created_at)::date b, count(*)::numeric v from public.analytics_events where event = 'pdf_export_completed' $q$
    when 'ai_generations'     then $q$ select date_trunc(%1$L, created_at)::date b, count(*)::numeric v from public.analytics_events where event = 'ai_generation_completed' $q$
    when 'ai_failures'        then $q$ select date_trunc(%1$L, created_at)::date b, count(*)::numeric v from public.analytics_events where event = 'ai_generation_failed' $q$
    when 'canonizations'      then $q$ select date_trunc(%1$L, created_at)::date b, count(*)::numeric v from public.analytics_events where event = 'world_canonized' $q$
    when 'pulse_advances'     then $q$ select date_trunc(%1$L, created_at)::date b, count(*)::numeric v from public.analytics_events where event = 'world_pulse_advanced' $q$
    when 'gallery_publishes'  then $q$ select date_trunc(%1$L, created_at)::date b, count(*)::numeric v from public.analytics_events where event = 'gallery_published' $q$
    when 'neighbours'         then $q$ select date_trunc(%1$L, created_at)::date b, count(*)::numeric v from public.analytics_events where event = 'neighbour_generated' $q$
    when 'signups'            then $q$ select date_trunc(%1$L, created_at)::date b, count(*)::numeric v from public.analytics_events where event = 'signup_completed' $q$
    when 'premium_purchases'  then $q$ select date_trunc(%1$L, created_at)::date b, count(*)::numeric v from public.analytics_events where event = 'premium_purchased' $q$
    when 'single_dossier_purchases' then $q$ select date_trunc(%1$L, created_at)::date b, count(*)::numeric v from public.analytics_events where event = 'single_dossier_purchased' $q$
    when 'credit_pack_purchases' then $q$ select date_trunc(%1$L, created_at)::date b, count(*)::numeric v from public.analytics_events where event = 'credit_pack_purchased' $q$
    when 'paid_purchases'     then $q$ select date_trunc(%1$L, created_at)::date b, count(*)::numeric v from public.analytics_events where event in ('premium_purchased', 'single_dossier_purchased', 'credit_pack_purchased') $q$
    when 'sessions'           then $q$ select date_trunc(%1$L, created_at)::date b, count(distinct session_id)::numeric v from public.analytics_events where session_id is not null $q$
    when 'active_users'       then $q$ select date_trunc(%1$L, created_at)::date b, count(distinct actor_id)::numeric v from public.analytics_events where actor_id is not null $q$
    -- ── edits (edit_events) ─────────────────────────────────────────────────
    when 'edits'              then $q$ select date_trunc(%1$L, created_at)::date b, count(*)::numeric v from public.edit_events where true $q$
    when 'edit_reverts'       then $q$ select date_trunc(%1$L, created_at)::date b, count(*)::numeric v from public.edit_events where reverted = true $q$
    -- ── output-shape averages (generation_completed reduced fingerprint) ─────
    when 'avg_institution_count' then $q$ select date_trunc(%1$L, created_at)::date b, round(avg((case when props->>'institution_count' ~ '^-?[0-9]+(\.[0-9]+)?$' then (props->>'institution_count')::numeric end)), 2) v from public.analytics_events where event = 'generation_completed' $q$
    when 'avg_npc_count'         then $q$ select date_trunc(%1$L, created_at)::date b, round(avg((case when props->>'npc_count' ~ '^-?[0-9]+(\.[0-9]+)?$' then (props->>'npc_count')::numeric end)), 2) v from public.analytics_events where event = 'generation_completed' $q$
    when 'avg_faction_count'     then $q$ select date_trunc(%1$L, created_at)::date b, round(avg((case when props->>'faction_count' ~ '^-?[0-9]+(\.[0-9]+)?$' then (props->>'faction_count')::numeric end)), 2) v from public.analytics_events where event = 'generation_completed' $q$
    when 'avg_condition_count'   then $q$ select date_trunc(%1$L, created_at)::date b, round(avg((case when props->>'condition_count' ~ '^-?[0-9]+(\.[0-9]+)?$' then (props->>'condition_count')::numeric end)), 2) v from public.analytics_events where event = 'generation_completed' $q$
    when 'avg_stressor_count'    then $q$ select date_trunc(%1$L, created_at)::date b, round(avg((case when props->>'stressor_count' ~ '^-?[0-9]+(\.[0-9]+)?$' then (props->>'stressor_count')::numeric end)), 2) v from public.analytics_events where event = 'generation_completed' $q$
    else null
  end;
  if agg is null then raise exception 'invalid metric: %', p_metric; end if;

  -- Gap-fill: a generated series of buckets LEFT JOINed to the aggregate so the
  -- frontend gets a value (0 where nothing happened) for every period.
  return query execute format($tpl$
    with series as (
      select generate_series(
               date_trunc(%1$L, %2$L::timestamptz),
               date_trunc(%1$L, %3$L::timestamptz),
               %4$L::interval
             )::date as bucket
    ),
    data as (
      %5$s and created_at >= %2$L and created_at < (%3$L::date + 1) group by 1
    )
    select s.bucket, coalesce(d.v, 0)::numeric as value
      from series s left join data d on d.b = s.bucket
     order by s.bucket
  $tpl$, g, p_from, p_to, step, format(agg, g));
end $body$;

revoke all on function public.report_trend(text, text, date, date) from public;
grant execute on function public.report_trend(text, text, date, date) to service_role;

create or replace function public.report_summary(
  p_from date default (current_date - 30),
  p_to   date default current_date
) returns table(metric text, current_value numeric, prior_value numeric)
language plpgsql security definer set search_path = public, pg_temp as $body$
declare
  span       int  := (p_to - p_from) + 1;
  prior_to   date := p_from - 1;
  prior_from date := p_from - span;
begin
  if p_from is null or p_to is null or p_to < p_from then
    raise exception 'invalid date range';
  end if;

  return query
  with ev as (
    select event, actor_id, (created_at)::date as d
      from public.analytics_events
     where created_at >= prior_from and created_at < (p_to + 1)
  ),
  ed as (
    select (created_at)::date as d
      from public.edit_events
     where created_at >= prior_from and created_at < (p_to + 1)
  ),
  sv as ( -- 250: a save is a settlement in the Library
    select (created_at)::date as d
      from public.settlements
     where created_at >= prior_from and created_at < (p_to + 1)
  ),
  gc as (
    select (case when props->>'institution_count' ~ '^-?[0-9]+(\.[0-9]+)?$' then (props->>'institution_count')::numeric end) as ic,
           (case when props->>'npc_count' ~ '^-?[0-9]+(\.[0-9]+)?$' then (props->>'npc_count')::numeric end)         as nc,
           (case when props->>'faction_count' ~ '^-?[0-9]+(\.[0-9]+)?$' then (props->>'faction_count')::numeric end)     as fc,
           (created_at)::date as d
      from public.analytics_events
     where event = 'generation_completed' and created_at >= prior_from and created_at < (p_to + 1)
  )
  select * from ( values
    ('generations',  (select count(*) from ev where event='generation_completed' and d between p_from and p_to)::numeric,
                     (select count(*) from ev where event='generation_completed' and d between prior_from and prior_to)::numeric),
    ('active_users', (select count(distinct actor_id) from ev where actor_id is not null and d between p_from and p_to)::numeric,
                     (select count(distinct actor_id) from ev where actor_id is not null and d between prior_from and prior_to)::numeric),
    ('regenerations',(select count(*) from ev where event='regeneration_triggered' and d between p_from and p_to)::numeric,
                     (select count(*) from ev where event='regeneration_triggered' and d between prior_from and prior_to)::numeric),
    ('saves',        (select count(*) from sv where d between p_from and p_to)::numeric,
                     (select count(*) from sv where d between prior_from and prior_to)::numeric),
    ('ai_generations',(select count(*) from ev where event='ai_generation_completed' and d between p_from and p_to)::numeric,
                     (select count(*) from ev where event='ai_generation_completed' and d between prior_from and prior_to)::numeric),
    ('pdf_exports',  (select count(*) from ev where event='pdf_export_completed' and d between p_from and p_to)::numeric,
                     (select count(*) from ev where event='pdf_export_completed' and d between prior_from and prior_to)::numeric),
    ('canonizations',(select count(*) from ev where event='world_canonized' and d between p_from and p_to)::numeric,
                     (select count(*) from ev where event='world_canonized' and d between prior_from and prior_to)::numeric),
    ('signups',      (select count(*) from ev where event='signup_completed' and d between p_from and p_to)::numeric,
                     (select count(*) from ev where event='signup_completed' and d between prior_from and prior_to)::numeric),
    ('premium_purchases',(select count(*) from ev where event='premium_purchased' and d between p_from and p_to)::numeric,
                     (select count(*) from ev where event='premium_purchased' and d between prior_from and prior_to)::numeric),
    ('single_dossier_purchases',(select count(*) from ev where event='single_dossier_purchased' and d between p_from and p_to)::numeric,
                     (select count(*) from ev where event='single_dossier_purchased' and d between prior_from and prior_to)::numeric),
    ('credit_pack_purchases',(select count(*) from ev where event='credit_pack_purchased' and d between p_from and p_to)::numeric,
                     (select count(*) from ev where event='credit_pack_purchased' and d between prior_from and prior_to)::numeric),
    ('paid_purchases',(select count(*) from ev where event in ('premium_purchased','single_dossier_purchased','credit_pack_purchased') and d between p_from and p_to)::numeric,
                     (select count(*) from ev where event in ('premium_purchased','single_dossier_purchased','credit_pack_purchased') and d between prior_from and prior_to)::numeric),
    ('edits',        (select count(*) from ed where d between p_from and p_to)::numeric,
                     (select count(*) from ed where d between prior_from and prior_to)::numeric),
    ('avg_institutions',(select round(avg(ic),2) from gc where d between p_from and p_to),
                     (select round(avg(ic),2) from gc where d between prior_from and prior_to)),
    ('avg_npcs',     (select round(avg(nc),2) from gc where d between p_from and p_to),
                     (select round(avg(nc),2) from gc where d between prior_from and prior_to)),
    ('avg_factions', (select round(avg(fc),2) from gc where d between p_from and p_to),
                     (select round(avg(fc),2) from gc where d between prior_from and prior_to))
  ) as t(metric, current_value, prior_value);
end $body$;

revoke all on function public.report_summary(date, date) from public;
grant execute on function public.report_summary(date, date) to service_role;

-- -- 3. the report of what spreads between settlements --------------------------------------------------------------
create or replace function public.report_regional_propagation(
  p_from date default (current_date - 30),
  p_to   date default current_date
) returns table(
  trigger_genesis text,
  events bigint,
  total_impacts numeric,
  direct_impacts numeric,
  wave_impacts numeric,
  max_wave_depth numeric
)
language sql security definer set search_path = public, pg_temp as $$
  select coalesce(props->>'trigger_genesis', 'unknown') as trigger_genesis,
         count(*)::bigint as events,
         sum((case when props->>'impact_count' ~ '^-?[0-9]+(\.[0-9]+)?$' then (props->>'impact_count')::numeric end))        as total_impacts,
         sum((case when props->>'direct_impact_count' ~ '^-?[0-9]+(\.[0-9]+)?$' then (props->>'direct_impact_count')::numeric end)) as direct_impacts,
         sum((case when props->>'wave_impact_count' ~ '^-?[0-9]+(\.[0-9]+)?$' then (props->>'wave_impact_count')::numeric end))   as wave_impacts,
         max((case when props->>'wave_depth_max' ~ '^-?[0-9]+(\.[0-9]+)?$' then (props->>'wave_depth_max')::numeric end))      as max_wave_depth
    from public.analytics_events
   where event = 'regional_propagation_applied'
     and created_at >= p_from and created_at < (p_to + 1)
   group by 1
   order by 2 desc;
$$;

revoke all on function public.report_regional_propagation(date, date) from public;
grant execute on function public.report_regional_propagation(date, date) to service_role;

-- -- 4. the credit spends of a day ----------------------------------------------------------------------------------
create or replace view public.v_ai_usage as
  select coalesce(ev.day, sp.day) as day,
    coalesce(ev.ai_started, 0)   as ai_started,
    coalesce(ev.ai_completed, 0) as ai_completed,
    coalesce(ev.ai_failed, 0)    as ai_failed,
    coalesce(sp.spends, 0)       as credit_spends
  from (
    select created_at::date as day,
      count(*) filter (where event = 'ai_generation_started')   as ai_started,
      count(*) filter (where event = 'ai_generation_completed') as ai_completed,
      count(*) filter (where event = 'ai_generation_failed')    as ai_failed
    from public.analytics_events
    group by 1
  ) ev
  full join (
    select created_at::date as day, count(*) as spends
    from public.credit_ledger
    where kind = 'spend'
    group by 1
  ) sp on sp.day = ev.day;

-- -- 5. a limit in the settings, whatever its size ------------------------------------------------------------------
create or replace function public.consume_ai_generate_rate_limit(
  p_user           uuid,
  p_window_seconds integer default null,
  p_user_limit     integer default null
)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_window     timestamptz;
  v_user_key   text;
  v_user_count integer;
  v_cfg        jsonb;
begin
  -- When the caller doesn't override, read the operator-tunable config row.
  if p_window_seconds is null or p_user_limit is null then
    select value into v_cfg from public.system_config where key = 'ai_user_rate_limit';
    -- Defensive cast: a malformed (non-integer) config value must FALL BACK to the
    -- default, not RAISE — a raise propagates to the edge caller, which fails OPEN
    -- on RPC error and would silently DISABLE the per-user rate limiter.
    if p_window_seconds is null then
      p_window_seconds := coalesce((case when (v_cfg ->> 'window_seconds') ~ '^[0-9]+$' then least((v_cfg ->> 'window_seconds')::numeric, 2147483647)::integer end), 86400);
    end if;
    if p_user_limit is null then
      p_user_limit := coalesce((case when (v_cfg ->> 'per_user_limit') ~ '^[0-9]+$' then least((v_cfg ->> 'per_user_limit')::numeric, 2147483647)::integer end), 60);
    end if;
  end if;

  if p_window_seconds is null or p_window_seconds < 1 then p_window_seconds := 86400; end if;
  if p_user_limit is null or p_user_limit < 1 then p_user_limit := 60; end if;

  v_window := to_timestamp(
    floor(extract(epoch from now()) / p_window_seconds) * p_window_seconds
  );
  v_user_key := coalesce(nullif(btrim(p_user::text), ''), '00000000-0000-0000-0000-000000000000');

  insert into public.ai_generate_rate_limits as arl (user_key, window_start, count)
  values (v_user_key, v_window, 1)
  on conflict (user_key, window_start)
    do update set count = arl.count + 1
  returning arl.count into v_user_count;

  return jsonb_build_object(
    'allowed',        (v_user_count <= p_user_limit),
    'count',          v_user_count,
    'limit',          p_user_limit,
    'window_start',   v_window,
    'window_seconds', p_window_seconds
  );
end;
$$;

revoke all on function public.consume_ai_generate_rate_limit(uuid, integer, integer) from public;
grant execute on function public.consume_ai_generate_rate_limit(uuid, integer, integer) to service_role;

-- -- 6. a share that is served is a share of the rows that are served ----------------------------------------------
-- The page's own rule (src/domain/display/wholeShares.js): the largest remainder over the rows that are served, a tie to the earlier row;
-- rows that add to 100 already stay as they are; where a row's figure cannot be read, or they add to nought, the figures leave the rows.
create or replace function public._shares_of_printed(list jsonb, figure text)
returns jsonb
language plpgsql
immutable
set search_path = public, pg_temp
as $$
declare
  total numeric;
begin
  if jsonb_typeof(list) is distinct from 'array' or jsonb_array_length(list) = 0 then return list; end if;
  if not exists (select 1 from jsonb_array_elements(list) as r(v) where jsonb_typeof(r.v) is distinct from 'object' or jsonb_typeof(r.v -> figure) is distinct from 'number') then
    select case when min((r.v ->> figure)::numeric) >= 0 then sum((r.v ->> figure)::numeric) end into total from jsonb_array_elements(list) as r(v);
  end if;
  if total = 100 then return list; end if;
  if total is null or total = 0 then
    return (select jsonb_agg(case when jsonb_typeof(r.v) = 'object' then r.v - figure else r.v end order by r.n) from jsonb_array_elements(list) with ordinality as r(v, n));
  end if;
  return (
    select jsonb_agg(jsonb_set(s.v, array[figure], to_jsonb((s.whole + case when s.place <= 100 - s.given then 1 else 0 end)::integer)) order by s.n)
      from (select p.v, p.n, p.whole, sum(p.whole) over () as given, row_number() over (order by p.rest desc, p.n) as place
              from (select r.v, r.n, div((r.v ->> figure)::numeric * 100, total) as whole, mod((r.v ->> figure)::numeric * 100, total) as rest
                      from jsonb_array_elements(list) with ordinality as r(v, n)) as p) as s);
end;
$$;
revoke all on function public._shares_of_printed(jsonb, text) from public, anon, authenticated;

-- A record that is served, with both families of shares taken over the rows it carries; the old save shape's powers pass as stored.
create or replace function public._served_shares(rec jsonb)
returns jsonb
language plpgsql
immutable
set search_path = public, pg_temp
as $$
declare
  out jsonb := rec;
  l jsonb := rec #> '{powerStructure,factions}';
begin
  if jsonb_typeof(out #> '{economicState,incomeSources}') = 'array' then
    out := jsonb_set(out, '{economicState,incomeSources}', public._shares_of_printed(out #> '{economicState,incomeSources}', 'percentage'));
  end if;
  if jsonb_typeof(l) = 'array' and exists (select 1 from jsonb_array_elements(l) as f(v)
                                            where not coalesce(jsonb_typeof(f.v) = 'object' and jsonb_typeof(f.v -> 'power') = 'string', false)) then
    out := jsonb_set(out, '{powerStructure,factions}', public._shares_of_printed(l, 'power'));
  end if;
  return out;
end;
$$;
revoke all on function public._served_shares(jsonb) from public, anon, authenticated;

create or replace function public._shared_veil_whole(served jsonb, stored jsonb, record jsonb, s public.settlements)
returns jsonb
language plpgsql
stable
set search_path = public, pg_temp
as $$
declare
  out jsonb := served;
begin
  -- a row read as stored is not cut again; nor one whose joined hides are the copy's own, word for word (no hide written
  -- since the press, or none at all), nor one whose joined hides take nothing back (each hide of the copy is then one of
  -- theirs, by the joining above), which the reads have already applied
  if (s.shared_copy -> '$laid') is distinct from 'true'::jsonb
     or jsonb_typeof(s.shared_copy -> 'gallery_member_overrides') is distinct from 'object' or jsonb_typeof(out) is distinct from 'object'
     or (s.gallery_member_overrides #> '{$veil,deltas}') is not distinct from (s.shared_copy #> '{gallery_member_overrides,$veil,deltas}')
     or not exists (select 1 from jsonb_array_elements(case when jsonb_typeof(s.gallery_member_overrides #> '{$veil,deltas}') = 'array'
                                                            then s.gallery_member_overrides #> '{$veil,deltas}' else '[]'::jsonb end) as d(v)
                     where jsonb_typeof(d.v) = 'object' and (d.v -> 'hidden') = 'false'::jsonb) then
    return public._served_shares(public._closed_cards_cut(out || jsonb_build_object('goneInstitutions', public._gone_houses(s)), public._closed_cards(s), (s.shared_copy -> 'pressed') is not distinct from 'true'::jsonb)); -- 250
  end if;
  out := public._gallery_veil_fields(out, stored,
           public._gallery_veil_drawn((s.shared_copy -> 'gallery_member_overrides') #- '{$veil,snapshot}', record, out, null), false);
  -- (F2-B) on a copy pressed under the new rules, placed; (5) (EDIT MODE 16) the gone houses laid for the cut alone
  return public._served_shares(public._closed_cards_cut(out || jsonb_build_object('goneInstitutions', public._gone_houses(s)), public._closed_cards(s), (s.shared_copy -> 'pressed') is not distinct from 'true'::jsonb)); -- 250
end;
$$;
revoke all on function public._shared_veil_whole(jsonb, jsonb, jsonb, public.settlements) from public, anon, authenticated;

create or replace function public._page_door_cut(j jsonb, closed text[], whole boolean, kept text[])
returns jsonb
language plpgsql
stable
set search_path = public, pg_temp
as $$
declare
  out jsonb := j;
  l jsonb;
  k text;
  hp text[];
begin
  if jsonb_typeof(out) is distinct from 'object' then
    return out;
  end if;
  -- (1) a power's row: no figure but the printed share (a roster whose every row holds its share as a word is the old shape)
  l := out #> '{powerStructure,factions}';
  if jsonb_typeof(l) = 'array'
     and exists (select 1 from jsonb_array_elements(l) as f(v)
                  where not coalesce(jsonb_typeof(f.v) = 'object' and jsonb_typeof(f.v -> 'power') = 'string', false)) then
    out := jsonb_set(out, '{powerStructure,factions}', (
      select coalesce(jsonb_agg(case when jsonb_typeof(f.v) = 'object' then f.v - 'rawPower' else f.v end order by f.n), '[]'::jsonb)
        from jsonb_array_elements(l) with ordinality as f(v, n)));
  end if;
  -- (2) a person's standing rides only beside a house the page may name (217's house_is_public, read after the veil)
  if whole is not true and jsonb_typeof(out -> 'npcs') = 'array' then
    out := jsonb_set(out, '{npcs}', (
      select coalesce(jsonb_agg(
               case when jsonb_typeof(p.v) = 'object' and (p.v -> 'memberships') is not null
                         and not coalesce(jsonb_typeof(p.v -> 'institution') = 'object'
                                          and (p.v -> 'institution' ->> 'kind') in ('house', 'power')
                                          and coalesce(nullif(p.v -> 'institution' ->> 'key', ''), nullif(p.v -> 'institution' ->> 'name', '')) is not null
                                          and (p.v -> 'institution' -> 'veiled') = 'false'::jsonb, false)
                         and not coalesce(public._gallery_veil_card_id('npc', p.v) = any(kept), false)
                    then p.v - 'memberships' else p.v end order by p.n), '[]'::jsonb)
        from jsonb_array_elements(out -> 'npcs') with ordinality as p(v, n)));
  end if;
  -- (2) and a person on a power's roster likewise (the page's door reads a roster's member as a person)
  if whole is not true then
    foreach k in array array['powerStructure.factions', 'factions'] loop
      hp := string_to_array(k, '.');
      continue when jsonb_typeof(out #> hp) is distinct from 'array';
      out := jsonb_set(out, hp, (
        select coalesce(jsonb_agg(
                 case when jsonb_typeof(f.v) = 'object' and jsonb_typeof(f.v -> 'members') = 'array'
                      then jsonb_set(f.v, '{members}', (
                             select coalesce(jsonb_agg(
                                      case when jsonb_typeof(m.v) = 'object' and (m.v -> 'memberships') is not null
                                  and not coalesce(jsonb_typeof(m.v -> 'institution') = 'object'
                                                   and (m.v -> 'institution' ->> 'kind') in ('house', 'power')
                                                   and coalesce(nullif(m.v -> 'institution' ->> 'key', ''), nullif(m.v -> 'institution' ->> 'name', '')) is not null
                                                   and (m.v -> 'institution' -> 'veiled') = 'false'::jsonb, false)
                                  and not coalesce(public._gallery_veil_card_id('npc', m.v) = any(kept), false)
                                           then m.v - 'memberships' else m.v end order by m.n), '[]'::jsonb)
                               from jsonb_array_elements(f.v -> 'members') with ordinality as m(v, n)))
                      else f.v end order by f.n), '[]'::jsonb)
          from jsonb_array_elements(out #> hp) with ordinality as f(v, n)));
    end loop;
  end if;
  -- (3) the stamped prose of a grouping held back leaves with it
  if 'block:defense.criminalStructure' = any(closed) and jsonb_typeof(out #> '{publicProse,blocks}') = 'object' then
    out := out #- array['publicProse', 'blocks', 'defense:criminal'];
  end if;
  if 'block:power.criminalUnderside' = any(closed) and jsonb_typeof(out #> array['publicProse', 'blocks', 'power:desk']) = 'object' then
    out := jsonb_set(out, array['publicProse', 'blocks', 'power:desk'],
             (out #> array['publicProse', 'blocks', 'power:desk']) - 'legitimacyReading' - 'captureReading' - 'operationReading' - 'gmAdvisory');
  end if;
  -- (3) an income row: no figure but the printed share
  if jsonb_typeof(out #> '{economicState,incomeSources}') = 'array' then
    out := jsonb_set(out, '{economicState,incomeSources}', (
      select coalesce(jsonb_agg(case when jsonb_typeof(r.v) = 'object' then r.v - 'weight' else r.v end order by r.n), '[]'::jsonb)
        from jsonb_array_elements(out #> '{economicState,incomeSources}') with ordinality as r(v, n)));
  end if;
  out := public._served_shares(out); -- 250
  -- 227 (F1, the rows (ix) and (xii)): a shown power's row from the listed keys alone (not on the Reveal DM share, which loses
  -- the carried figure alone); and no house's line of pushes, on every road
  l := out #> '{powerStructure,factions}';
  if jsonb_typeof(l) = 'array' then
    out := jsonb_set(out, '{powerStructure,factions}', (
      select coalesce(jsonb_agg(case when jsonb_typeof(f.v) is distinct from 'object' then f.v
                                     when whole is true then f.v - 'backsShift'
                                     else (select coalesce(jsonb_object_agg(e.key, e.value), '{}'::jsonb)
                                             from jsonb_each(f.v) as e where e.key = any(public._reader_power_keys())) end
                                order by f.n), '[]'::jsonb)
        from jsonb_array_elements(l) with ordinality as f(v, n)));
  end if;
  if position('"backs"' in out::text) > 0 then
    out := public._without_push_lines(out, array(
      select lower(coalesce(nullif(btrim(f.v ->> 'faction'), ''), nullif(btrim(f.v ->> 'name'), '')))
        from jsonb_array_elements(case when jsonb_typeof(out #> '{powerStructure,factions}') = 'array'
                                       then out #> '{powerStructure,factions}' else '[]'::jsonb end) as f(v)
       where jsonb_typeof(f.v) = 'object'
         and coalesce(nullif(btrim(f.v ->> 'faction'), ''), nullif(btrim(f.v ->> 'name'), '')) is not null));
  end if;
  return out;
end;
$$;
revoke all on function public._page_door_cut(jsonb, text[], boolean, text[]) from public, anon, authenticated;
