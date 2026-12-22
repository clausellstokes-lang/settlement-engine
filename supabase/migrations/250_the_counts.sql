-- ----------------------------------------------------------------------------
-- 250_the_counts.sql
--
-- THE COUNTS (the second chair's order of 2026-12-22, under the twenty-fifth chair). Joins after 249.
--
-- The night's count and the trend reports finish whatever a single event holds, and count what they name.
--
-- AUTHORED, NEVER APPLIED BY A BUILDER: the owner applies it by their own hands, after 226 to 249.
--
-- Each stands from its last body:
--   rollup_analytics_v2_daily(date): 133's body.
--
-- @rollback: restate each from the file named beside it. No data moves.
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
