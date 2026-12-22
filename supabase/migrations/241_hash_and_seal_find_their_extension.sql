-- ----------------------------------------------------------------------------
-- 241_hash_and_seal_find_their_extension.sql
--
-- THE FUNCTIONS THAT HASH OR SEAL FIND THE EXTENSION IN THE SCHEMA WHERE IT STANDS; A STAFF REPORT RETURNS THE TYPE IT DECLARES
-- (the twenty-fifth chair's order of 2026-12-22). Joins after 240.
--
-- AUTHORED, NEVER APPLIED BY A BUILDER: the owner applies it by their own hands, after 226 to 240.
--
-- It sets the search path of eight functions, no body touched, and restates report_config_variance(text, date, date) from 041, its last
-- body. A later file that restates one of the eight carries this path with it.
--
-- @rollback: alter the eight functions' search_path back to public, pg_temp (verify_recovery_answer: public, pg_temp, auth); restate
--   report_config_variance from 041. No data moves.
-- ----------------------------------------------------------------------------

-- -- 1. the functions that hash or seal find the extension in the schema where it stands --------------------
alter function public.set_my_security_answers(text, text, text, text) set search_path = public, extensions, pg_temp;
alter function public.verify_recovery_answer(text, smallint, text) set search_path = public, extensions, auth, pg_temp;
alter function public.issue_transfer_challenge(uuid, text, text) set search_path = public, extensions, pg_temp;
alter function public.verify_transfer_challenge(uuid, text, text, text) set search_path = public, extensions, pg_temp;
alter function public.issue_buyback_challenge(uuid) set search_path = public, extensions, pg_temp;
alter function public.verify_buyback_challenge(uuid, text) set search_path = public, extensions, pg_temp;
alter function public.surveyor_byok_set(text, text) set search_path = public, extensions, pg_temp;
alter function public.surveyor_byok_get(uuid, text) set search_path = public, extensions, pg_temp;

-- -- 2. a staff report returns the type it declares: 041's body ---------------------------------------------
create or replace function public.report_config_variance(
  p_config_signature text,
  p_from date default (current_date - 90),
  p_to   date default current_date
) returns table(metric text, n bigint, mean numeric, stddev numeric, p10 numeric, p50 numeric, p90 numeric)
language plpgsql security definer set search_path = public, pg_temp as $body$
declare
  metrics text[] := array[
    'institution_count','npc_count','faction_count','condition_count','stressor_count',
    'conflict_count','relationship_count','service_count','hook_count','duration_ms'
  ];
  m text;
begin
  if p_config_signature is null or length(p_config_signature) = 0 then
    raise exception 'config_signature required';
  end if;
  -- one row per whitelisted metric (the metric name is from a fixed array, never
  -- caller input → safe to interpolate as a json key).
  foreach m in array metrics loop
    return query execute format($q$
      with g as (
        select (props->>%1$L)::numeric as v
          from public.analytics_events
         where event = 'generation_completed'
           and props->>'config_signature' = %2$L
           and created_at >= %3$L and created_at < (%4$L::date + 1)
           and (props->>%1$L) ~ '^-?[0-9]+(\.[0-9]+)?$'
      )
      select %1$L::text, count(v)::bigint, round(avg(v), 2), round(coalesce(stddev_pop(v), 0), 2),
             (percentile_cont(0.1) within group (order by v))::numeric,
             (percentile_cont(0.5) within group (order by v))::numeric,
             (percentile_cont(0.9) within group (order by v))::numeric
        from g
    $q$, m, p_config_signature, p_from, p_to);
  end loop;
  -- divergence diagnostics as pseudo-metric rows (n column carries the count)
  return query execute format($q$
    select 'samples'::text, count(*)::bigint, null::numeric, null::numeric, null::numeric, null::numeric, null::numeric
      from public.analytics_events
     where event='generation_completed' and props->>'config_signature' = %1$L
       and created_at >= %2$L and created_at < (%3$L::date + 1)
    union all
    select 'distinct_content_hashes'::text, count(distinct props->>'content_hash')::bigint,
           null, null, null, null, null
      from public.analytics_events
     where event='generation_completed' and props->>'config_signature' = %1$L
       and created_at >= %2$L and created_at < (%3$L::date + 1)
  $q$, p_config_signature, p_from, p_to);
end $body$;
revoke all on function public.report_config_variance(text, date, date) from public, anon, authenticated;
grant execute on function public.report_config_variance(text, date, date) to service_role;
