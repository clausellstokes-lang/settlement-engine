-- -----------------------------------------------------------------------------
-- 262_usage_totals.sql
--
-- WHAT PEOPLE DO, IN TOTALS, AND THE REPORTS THAT READ THEM. Joins after 261.
--
-- WRITTEN 2026-12-23, APPLIED NOWHERE: the owner applies it by hand, in its place in the chain.
--
-- -- WHAT THIS DOES
--   1. Two tables: usage_daily (the totals of a day, kept for ever) and usage_lost_daily (events stored, refused and dropped).
--   2. analytics_events says the kind of account, the device and the family of browser; client_error_events says the visit, the page,
--      the browser and the seed. All are empty on the rows that stand.
--   3. usage_value, usage_visits, usage_errors and usage_rows: the one definition of every total.
--   4. roll_up_usage(day): the totals of one finished day. A nightly job of its own (03:40, after 198's) rolls up each finished day that
--      has no totals (the oldest first, for 60 seconds a night), then deletes raw events older than 90 days, a day at a time, and only
--      of a day that has its totals. The same night deletes the views' rows of earlier days (029: a row decides only on its own day) and the
--      callers' counts older than two days. The monthly job deletes whatever is older than 400 days.
--   5. report_usage(report, from, to, filter): the twenty reports of the developer page; usage_counts folds six of them.
--   6. Closing an account also deletes the events that its visits sent under a device's own ID.
--
-- -- HOW THE TOTALS COUNT
--   A day is a day in UTC. The kind of account, the device and the version of a visit are the last it said that day, so that the visits of
--   the kinds add up. Events marked dogfood or synthetic count as staff. A total holds codes alone: a value that is not a code, or not on
--   the closed list of its field, is counted as "other", and a version that no build stamps as none. Over several days visits are added
--   up; people are counted from raw events alone (90 days).
--   What people choose is held as codes too: a combination of settings, a suggested line by its code, a name of the catalogue. Those rows
--   ('combo', 'suggestion', 'suggestion_end', 'pick', 'place', 'balance') hold the kind of account and neither the device nor the version,
--   and in their reports a row with fewer than three people behind it is always folded into 'few'; over days without raw events, three
--   person-days.
--   The p50 and p95 of several days are the days' own, weighted by their counts.
--
-- -- LOCKS
--   The new columns have no default and their checks are added NOT VALID and validated after, so no table is rewritten.
--
-- @rollback: unschedule 'usage-totals-daily', re-run 198's analytics_monthly_prune and 238's purge_analytics_for_user, then drop the
--   functions this file makes. The columns and the two tables may stay. Raw events that were deleted do not come back; their totals stand
--   in usage_daily.
-- -----------------------------------------------------------------------------

set local lock_timeout = '5s';

-- -- 1. the two tables ------------------------------------------------------------------------------------------------------
create table if not exists public.usage_daily (
  day date not null, what text not null, code text not null default '', detail text not null default '',
  account text not null default '', device text not null default '', version text not null default '',
  n integer not null default 0, visits integer not null default 0, people integer not null default 0, p50_ms integer, p95_ms integer,
  primary key (day, what, code, detail, account, device, version)
);
alter table public.usage_daily enable row level security;
revoke all on table public.usage_daily from public, anon, authenticated;
grant select, insert, update, delete on table public.usage_daily to service_role;
comment on table public.usage_daily is
  'The totals of a day (262): counts by code, kind of account, device and version. No account ID and no visitor ID. Row security on, no policy; read through report_usage().';

create table if not exists public.usage_lost_daily (
  day date primary key, stored bigint not null default 0, refused bigint not null default 0, dropped bigint not null default 0
);
alter table public.usage_lost_daily enable row level security;
revoke all on table public.usage_lost_daily from public, anon, authenticated;
grant select, insert, update, delete on table public.usage_lost_daily to service_role;
comment on table public.usage_lost_daily is
  'Events of a day (262): stored, refused by the server, dropped by the browser. Counts alone. Row security on, no policy.';

-- -- 2. the new columns -----------------------------------------------------------------------------------------------------
alter table public.analytics_events
  add column if not exists device text, add column if not exists account text, add column if not exists browser text;
alter table public.analytics_events
  drop constraint if exists analytics_events_device_known, drop constraint if exists analytics_events_account_known,
  drop constraint if exists analytics_events_browser_known;
alter table public.analytics_events
  add constraint analytics_events_device_known check (device is null or device in ('phone', 'tablet', 'desktop')) not valid,
  add constraint analytics_events_account_known check (account is null or account in ('signed_out', 'free', 'cartographer', 'founder', 'staff')) not valid,
  add constraint analytics_events_browser_known check (browser is null or browser in ('chrome', 'safari', 'firefox', 'edge', 'samsung', 'other')) not valid;
alter table public.analytics_events
  validate constraint analytics_events_device_known, validate constraint analytics_events_account_known,
  validate constraint analytics_events_browser_known;

alter table public.client_error_events
  add column if not exists session_id uuid, add column if not exists page text,
  add column if not exists browser text, add column if not exists seed text;

-- -- 3. the one definition of every total ------------------------------------------------------------------------------------
-- A value of a field of a settlement, held to that field's closed list (the same as src/lib/forgedValues.js): the value as a code, 'other'
-- when it is not on the list, and nothing when nothing was said. One plain expression without a setting, so that a statement takes it in:
-- where the field is written out, its list alone is left of the lists.
create or replace function public.usage_value(p_field text, p_said text)
returns text
language sql immutable
as $$
  select case when strpos(' ' || case p_field
                when 'size' then 'thorp hamlet village town city metropolis'
                when 'population' then 'hamlet_lt100 village_100_500 small_town_500_2k town_2k_10k city_gt_10k'
                when 'culture' then 'germanic latin celtic arabic norse slavic east_asian mesoamerican south_asian steppe greek west_african east_african mixed'
                when 'terrain' then 'plains hills forest riverside coastal mountain desert'
                when 'trade_route' then 'road river port crossroads mountain_pass isolated'
                when 'magic' then 'none low medium high'
                when 'monsters' then 'heartland frontier plagued'
                when 'prosperity' then 'subsistence struggling poor moderate comfortable prosperous wealthy'
                when 'priorities' then 'martial mercantile pious arcane criminal_leaning balanced'
                when 'age' then 'new under_50 50_to_199 200_to_499 500_or_more'
                when 'content' then 'heroic grounded grim custom'
                when 'neighbour' then 'yes no'
                when 'resources' then 'chosen left'
                when 'crisis' then 'none under_siege famine occupied politically_fractured indebted recently_betrayed infiltrated plague_onset succession_void monster_pressure insurgency religious_conversion slave_revolt wartime mass_migration'
                when 'dearer' then 'none under_10 10_to_24 25_to_49 50_or_more'
                when 'cheaper' then 'none under_10 10_to_24 25_to_49 50_or_more'
                when 'top_price' then 'less usual quarter_more half_more double triple'
                when 'stopped' then 'none 1 2 3_to_5 6_or_more'
                when 'short' then 'none 1 2 3_to_5 6_or_more'
                when 'bought' then 'none 1 2 3_to_5 6_or_more'
                when 'health' then 'critical vulnerable strained stable'
                when 'food' then 'deficit_active_famine deficit import_dependent pressured secure surplus'
                when 'safety' then 'desperate critical volatile dangerous unsafe strained restricted suspicious moderate controlled tense quarantined safe very_safe'
                when 'defence' then 'undefended vulnerable lightly_defended defensible well_defended fortress'
                when 'legitimacy' then 'legitimacy_crisis contested tolerated approved endorsed'
                when 'strongest' then 'government noble military merchant religious criminal arcane craft labor outsider occupation civic other'
                when 'lead' then 'level slight clear far alone'
                when 'unity' then 'loses even gains'
                when 'conflicts' then 'none 1 2 3_to_5 6_or_more'
              end || ' ', ' ' || translate(lower(p_said), ' -', '__') || ' ') > 0 then translate(lower(p_said), ' -', '__')
              when coalesce(p_said, '') = '' then '' else 'other' end
$$;
revoke all on function public.usage_value(text, text) from public, anon, authenticated;
grant execute on function public.usage_value(text, text) to service_role;

-- One row for each visit of each day: what it last said of itself, the last page it opened, and how far it got. Its person is the account's
-- ID when any event of it was sent signed in, else the device's.
create or replace function public.usage_visits(p_from timestamptz, p_to timestamptz)
returns table (day date, visit uuid, person uuid, account text, device text, version text, last_page text,
               forged boolean, saved boolean, shared boolean)
language sql stable
set search_path = public, pg_temp
as $$
  select (e.created_at at time zone 'utc')::date, e.session_id,
         coalesce((array_agg(l.actor_id order by e.id desc) filter (where l.actor_id is not null))[1],
                  (array_agg(e.actor_id order by e.id desc) filter (where e.actor_id is not null))[1]),
         case when bool_or(e.corpus in ('dogfood', 'synthetic')) then 'staff'
              else coalesce((array_agg(e.account order by e.id desc) filter (where e.account is not null))[1], '') end,
         coalesce((array_agg(e.device order by e.id desc) filter (where e.device is not null))[1], ''),
         coalesce(substring((array_agg(e.app_version order by e.id desc) filter (where e.app_version is not null))[1]
                            from '^(?:dev|[0-9a-f]{10})$'), ''),
         regexp_replace(coalesce((array_agg(e.props ->> 'page' order by e.id desc) filter (where e.event = 'page_viewed'))[1], ''),
                        '^(?!(?!.*[0-9a-f]{12})[a-z0-9][a-z0-9_]{0,39}$).+$', 'other'),
         coalesce(bool_or(e.event = 'generation_completed'), false),
         coalesce(bool_or(e.event = 'action_ended' and e.props ->> 'action' = 'save' and e.props ->> 'outcome' = 'done'), false),
         coalesce(bool_or(e.event = 'action_ended' and e.props ->> 'action' = 'share' and e.props ->> 'outcome' = 'done'), false)
    from public.analytics_events e
    left join public.analytics_identity_links l on l.actor_id = e.actor_id
   where e.created_at >= p_from and e.created_at < p_to and e.session_id is not null
   group by 1, 2
$$;
revoke all on function public.usage_visits(timestamptz, timestamptz) from public, anon, authenticated;
grant execute on function public.usage_visits(timestamptz, timestamptz) to service_role;

-- One row for each error report, with what its visit said of itself that day (usage_rows reads the reports by the same rule).
create or replace function public.usage_errors(p_from timestamptz, p_to timestamptz)
returns table (id bigint, day date, visit uuid, person uuid, account text, device text, version text)
language sql stable
set search_path = public, pg_temp
as $$
  select c.id, (c.created_at at time zone 'utc')::date, c.session_id, v.person, coalesce(v.account, ''), coalesce(v.device, ''),
         coalesce(substring(c.release from '^(?:dev|[0-9a-f]{10})$'), v.version, '')
    from public.client_error_events c
    left join public.usage_visits(p_from, p_to) v on v.visit = c.session_id and v.day = (c.created_at at time zone 'utc')::date
   where c.created_at >= p_from and c.created_at < p_to
$$;
revoke all on function public.usage_errors(timestamptz, timestamptz) from public, anon, authenticated;
grant execute on function public.usage_errors(timestamptz, timestamptz) to service_role;

-- Raw events as countable rows. Beside the five general events: 'event' (every other event by its name), 'page_from' (the page a page
-- was opened from), 'forged' (a field of a new settlement and its value), 'client_error', 'visit' (one a visit a day) and 'visit_end'
-- (the last page of that visit). What people choose: 'chosen' (as 'forged', the fields set by hand alone), 'combo' (one a settlement: the code
-- says 0 or 1 for each of twelve fields, set by hand or not, the detail their values in the same order), 'suggestion' (a line shown, tried or
-- kept in a field), 'suggestion_end' (how the visit of a field ended), 'pick' (a name added or removed) and 'place' (what was set in a settlement
-- itself: the code is the part, or for its resources the act, the detail the new value or the resource, empty for its name and its number of
-- people). How settlements stand: 'balance' (a field of a settlement measured, the detail value:size:crisis:moment). A sample is no forged
-- settlement, and an event that does not say what was chosen makes no combination. The detail of a tool is act or act:part, of an action outcome or outcome:reason. A settlement forged with
-- two crises counts once under each, one without under 'none'. The value of a field of a new settlement is held to that field's closed
-- list (usage_value). With p_what only the rows of those kinds are made.
create or replace function public.usage_rows(p_from timestamptz, p_to timestamptz, p_what text[] default null)
returns table (day date, what text, code text, detail text, account text, device text, version text, visit uuid, person uuid, ms integer)
language sql stable
set search_path = public, pg_temp
as $$
  with visits as materialized (
    select * from public.usage_visits(p_from, p_to)
  ), raw as (
    select (e.created_at at time zone 'utc')::date as day, e.event, e.props, e.session_id as visit, coalesce(v.person, e.actor_id) as person,
           coalesce(v.account, case when e.corpus in ('dogfood', 'synthetic') then 'staff' else e.account end, '') as account,
           coalesce(v.device, e.device, '') as device, coalesce(v.version, substring(e.app_version from '^(?:dev|[0-9a-f]{10})$'), '') as version,
           case e.event when 'tool_used' then e.props ->> 'tool' when 'action_ended' then e.props ->> 'action' when 'speed' then e.props ->> 'what'
                        when 'page_viewed' then e.props ->> 'page' when 'page_left' then e.props ->> 'page'
                        when 'suggestions_seen' then e.props ->> 'field' when 'names_picked' then e.props ->> 'kind' end as code,
           case e.event when 'tool_used' then e.props ->> 'act' when 'action_ended' then e.props ->> 'outcome'
                        when 'page_viewed' then e.props ->> 'from' when 'page_left' then e.props ->> 'surface'
                        when 'suggestions_seen' then e.props ->> 'end' end as first,
           case e.event when 'tool_used' then e.props ->> 'part' when 'action_ended' then e.props ->> 'reason' end as second
      from public.analytics_events e
      left join visits v on v.visit = e.session_id and v.day = (e.created_at at time zone 'utc')::date
     where e.created_at >= p_from and e.created_at < p_to
       and (p_what is null or case
             when e.event in ('tool_used', 'action_ended', 'page_left', 'speed') then e.event = any(p_what)
             when e.event = 'page_viewed' then p_what && array['page_viewed', 'page_from']
             when e.event = 'generation_completed' then p_what && array['event', 'forged', 'chosen', 'combo']
             when e.event = 'suggestions_seen' then p_what && array['event', 'suggestion', 'suggestion_end']
             when e.event = 'names_picked' then p_what && array['event', 'pick']
             when e.event = 'place_changed' then p_what && array['event', 'place']
             when e.event = 'settlement_measured' then p_what && array['event', 'balance']
             else 'event' = any(p_what) end)
  ), coded as not materialized (
    select r.day, r.event, r.props, r.visit, r.person, r.account, r.device, r.version,
           case when coalesce(r.code, '') = '' then '' when r.code ~ '^[a-z0-9][a-z0-9_]{0,39}$' and r.code !~ '[0-9a-f]{12}' then r.code else 'other' end as code,
           case when coalesce(r.first, '') = '' then '' when r.first ~ '^[a-z0-9][a-z0-9_]{0,39}$' and r.first !~ '[0-9a-f]{12}' then r.first else 'other' end as first,
           case when coalesce(r.second, '') = '' then '' when r.second ~ '^[a-z0-9][a-z0-9_]{0,39}$' and r.second !~ '[0-9a-f]{12}' then ':' || r.second else ':other' end as second
      from raw r
  ), place as not materialized (
    -- the settlement of a forge, of a visited field, of a Save of names or of a measure
    select r.*, public.usage_value('size', coalesce(r.props ->> 'size', r.props ->> 'tier')) as size, public.usage_value('culture', r.props ->> 'culture') as culture,
           public.usage_value('terrain', coalesce(r.props ->> 'terrain', r.props ->> 'terrainType')) as terrain,
           public.usage_value('trade_route', coalesce(r.props ->> 'trade_route', r.props ->> 'tradeRouteAccess')) as trade_route,
           coalesce((select string_agg(distinct public.usage_value('crisis', c.value), '+' order by public.usage_value('crisis', c.value))
                       from jsonb_array_elements_text(case when r.props -> 'crises' = '[]' then '["none"]' when jsonb_typeof(r.props -> 'crises') = 'array' then r.props -> 'crises' end) as c(value)
                      where public.usage_value('crisis', c.value) <> ''), '') as crises
      from coded r where r.event in ('generation_completed', 'suggestions_seen', 'names_picked', 'settlement_measured')
  )
  select x.* from (
  select r.day,
         case when r.event in ('tool_used', 'action_ended', 'page_viewed', 'page_left', 'speed') then r.event else 'event' end as what,
         case when r.event in ('tool_used', 'action_ended', 'page_viewed', 'page_left', 'speed') then r.code else r.event end,
         case r.event when 'tool_used' then r.first || r.second
                      when 'action_ended' then case when r.first in ('done', 'refused', 'failed', 'stopped') then r.first else 'other' end || r.second
                      when 'page_left' then r.first
                      else '' end,
         r.account, r.device, r.version, r.visit, r.person,
         case when r.event = 'page_left' then
                case when r.props ->> 's' ~ '^[0-9]{1,6}(\.[0-9]+)?$' then round((r.props ->> 's')::numeric * 1000)::integer end
              when coalesce(r.props ->> 'ms', r.props ->> 'duration_ms') ~ '^[0-9]{1,9}(\.[0-9]+)?$'
                then round(coalesce(r.props ->> 'ms', r.props ->> 'duration_ms')::numeric)::integer end
    from coded r
  union all
  select r.day, 'page_from', r.code, r.first, r.account, r.device, r.version, r.visit, r.person, null
    from coded r where r.event = 'page_viewed' and r.first <> ''
  union all
  select r.day, w.what, f.field, f.value, r.account, r.device, r.version, r.visit, r.person, null
    from coded r
   cross join lateral (
     select k.field, k.value
       from (values ('size', public.usage_value('size', r.props ->> 'tier')),
                    ('population', public.usage_value('population', r.props ->> 'population_band')),
                    ('culture', public.usage_value('culture', r.props ->> 'culture')),
                    ('terrain', public.usage_value('terrain', r.props ->> 'terrainType')),
                    ('trade_route', public.usage_value('trade_route', r.props ->> 'tradeRouteAccess')),
                    ('magic', public.usage_value('magic', r.props ->> 'magicLevel')),
                    ('monsters', public.usage_value('monsters', r.props ->> 'monsterThreat')),
                    ('prosperity', public.usage_value('prosperity', r.props ->> 'prosperity')),
                    ('priorities', public.usage_value('priorities', r.props ->> 'config_archetype')),
                    ('age', public.usage_value('age', r.props ->> 'age')), ('content', public.usage_value('content', r.props ->> 'content')),
                    ('neighbour', public.usage_value('neighbour', r.props ->> 'neighbour')),
                    ('resources', public.usage_value('resources', r.props ->> 'resources'))) as k(field, value)
      union
     select 'crisis', public.usage_value('crisis', c.value)
       from jsonb_array_elements_text(case when r.props -> 'crises' = '[]' then '["none"]' when jsonb_typeof(r.props -> 'crises') = 'array' then r.props -> 'crises' end) as c(value)
   ) f
   cross join (values ('forged'), ('chosen')) as w(what)
   where r.event = 'generation_completed' and r.props ->> 'sample' is distinct from 'true' and f.value <> ''
     and (w.what = 'forged' or (jsonb_typeof(r.props -> 'chosen') = 'array' and r.props -> 'chosen' ? f.field))
  union all
  select p.day, 'combo', c.code, c.detail, p.account, '', '', p.visit, p.person, null
    from place p
   cross join lateral (
     select string_agg(case when p.props -> 'chosen' ? k.field then '1' else '0' end, '' order by k.at) as code, string_agg(k.value, ':' order by k.at) as detail
       from (values (1, 'size', p.size), (2, 'culture', p.culture), (3, 'terrain', p.terrain), (4, 'trade_route', p.trade_route), (5, 'crisis', p.crises),
                    (6, 'monsters', public.usage_value('monsters', p.props ->> 'monsterThreat')), (7, 'magic', public.usage_value('magic', p.props ->> 'magicLevel')),
                    (8, 'priorities', public.usage_value('priorities', p.props ->> 'config_archetype')), (9, 'age', public.usage_value('age', p.props ->> 'age')),
                    (10, 'content', public.usage_value('content', p.props ->> 'content')), (11, 'neighbour', public.usage_value('neighbour', p.props ->> 'neighbour')),
                    (12, 'resources', public.usage_value('resources', p.props ->> 'resources'))) as k(at, field, value)
   ) c
   where p.event = 'generation_completed' and jsonb_typeof(p.props -> 'chosen') = 'array' and p.props ->> 'sample' is distinct from 'true'
  union all
  select p.day, 'suggestion', p.code, concat_ws(':', l.line, l.act, p.size, p.culture), p.account, '', '', p.visit, p.person, null
    from place p
   cross join lateral (
     select distinct a.act, case when c.value ~ '^[a-z0-9]{6,12}$' and c.value !~ '[0-9a-f]{12}' then c.value else 'other' end as line
       from (values ('shown', p.props -> 'shown'), ('tried', p.props -> 'tried'), ('kept', p.props -> 'kept')) as a(act, said)
      cross join lateral jsonb_array_elements_text(case when jsonb_typeof(a.said) = 'array' then a.said end) as c(value)
   ) l
   where p.event = 'suggestions_seen' and p.code <> ''
  union all
  select p.day, 'suggestion_end', p.code, concat_ws(':', case when p.first in ('kept', 'own', 'unchanged', 'cancelled') then p.first else 'other' end,
         p.size, p.culture, p.terrain, p.trade_route, p.crises), p.account, '', '', p.visit, p.person, null
    from place p where p.event = 'suggestions_seen' and p.code <> ''
  union all
  select p.day, 'pick', case when p.code in ('institution', 'good', 'crisis', 'government', 'ruler') then p.code else 'other' end,
         concat_ws(':', l.act, l.name, p.size, p.culture), p.account, '', '', p.visit, p.person, null
    from place p
   cross join lateral (
     select distinct a.act, case when c.value ~ '^[a-z0-9][a-z0-9_]{0,63}$' and c.value !~ '[0-9a-f]{12}' then c.value else 'other' end as name
       from (values ('added', p.props -> 'added'), ('removed', p.props -> 'removed')) as a(act, said)
      cross join lateral jsonb_array_elements_text(case when jsonb_typeof(a.said) = 'array' then a.said end) as c(value)
   ) l
   where p.event = 'names_picked' and p.code <> ''
  union all
  select r.day, 'place', l.part, l.value, r.account, '', '', r.visit, r.person, null
    from coded r
   cross join lateral (
     select k.part, public.usage_value(k.list, k.said) as value
       from (values ('size', 'size', r.props ->> 'size'), ('terrain', 'terrain', r.props ->> 'terrain'), ('route', 'trade_route', r.props ->> 'route'),
                    ('threat', 'monsters', r.props ->> 'threat')) as k(part, list, said) where coalesce(k.said, '') <> ''
      union all
     select k.part, '' from (values ('name'), ('population')) as k(part) where jsonb_typeof(r.props -> 'parts') = 'array' and r.props -> 'parts' ? k.part
      union all
     select distinct a.act, case when c.value ~ '^[a-z0-9][a-z0-9_]{0,63}$' and c.value !~ '[0-9a-f]{12}' then c.value else 'other' end
       from (values ('added', r.props -> 'added'), ('removed', r.props -> 'removed'), ('abundant', r.props -> 'abundant'), ('depleted', r.props -> 'depleted')) as a(act, said)
      cross join lateral jsonb_array_elements_text(case when jsonb_typeof(a.said) = 'array' then a.said end) as c(value)
   ) l
   where r.event = 'place_changed'
  union all
  select m.day, 'balance', k.field, k.value || m.stands, m.account, '', '', m.visit, m.person, null
    from (select p.day, p.props, p.account, p.visit, p.person, concat(':', p.size, ':', case when p.crises like '%+%' then 'several' else p.crises end, ':',
                 case when p.props ->> 'moment' in ('forged', 'changed') then p.props ->> 'moment' else 'other' end) as stands
            from place p where p.event = 'settlement_measured' offset 0) m
   cross join lateral (values ('dearer', public.usage_value('dearer', m.props ->> 'dearer')),
                              ('cheaper', public.usage_value('cheaper', m.props ->> 'cheaper')),
                              ('top_price', public.usage_value('top_price', m.props ->> 'top_price')),
                              ('stopped', public.usage_value('stopped', m.props ->> 'stopped')),
                              ('short', public.usage_value('short', m.props ->> 'short')),
                              ('bought', public.usage_value('bought', m.props ->> 'bought')),
                              ('prosperity', public.usage_value('prosperity', m.props ->> 'prosperity')),
                              ('health', public.usage_value('health', m.props ->> 'health')),
                              ('food', public.usage_value('food', m.props ->> 'food')),
                              ('safety', public.usage_value('safety', m.props ->> 'safety')),
                              ('defence', public.usage_value('defence', m.props ->> 'defence')),
                              ('legitimacy', public.usage_value('legitimacy', m.props ->> 'legitimacy')),
                              ('strongest', public.usage_value('strongest', m.props ->> 'strongest')),
                              ('lead', public.usage_value('lead', m.props ->> 'lead')), ('unity', public.usage_value('unity', m.props ->> 'unity')),
                              ('conflicts', public.usage_value('conflicts', m.props ->> 'conflicts'))) as k(field, value)
   where k.value <> ''
  union all
  select (c.created_at at time zone 'utc')::date, 'client_error', 'error', '', coalesce(v.account, ''), coalesce(v.device, ''),
         coalesce(substring(c.release from '^(?:dev|[0-9a-f]{10})$'), v.version, ''), c.session_id, v.person, null
    from public.client_error_events c
    left join visits v on v.visit = c.session_id and v.day = (c.created_at at time zone 'utc')::date
   where c.created_at >= p_from and c.created_at < p_to
  union all
  select v.day, 'visit', '', '', v.account, v.device, v.version, v.visit, v.person, null from visits v
  union all
  select v.day, 'visit_end', v.last_page, '', v.account, v.device, v.version, v.visit, v.person, null from visits v where v.last_page <> ''
  ) x
   where p_what is null or x.what = any(p_what)
$$;
revoke all on function public.usage_rows(timestamptz, timestamptz, text[]) from public, anon, authenticated;
grant execute on function public.usage_rows(timestamptz, timestamptz, text[]) to service_role;

-- -- 4. a day's totals, the nightly job and the prune --------------------------------------------------------------------------
-- The rows are gathered under one key, the six codes with a bar between them, which no code holds: one word is sorted much faster than six.
create or replace function public.usage_day_totals(p_day date)
returns setof public.usage_daily
language sql stable
set search_path = public, pg_temp
as $$
  select p_day, split_part(t.key, '|', 1), split_part(t.key, '|', 2), split_part(t.key, '|', 3), split_part(t.key, '|', 4), split_part(t.key, '|', 5),
         split_part(t.key, '|', 6), t.n, t.visits, t.people, t.p50_ms, t.p95_ms
    from (select concat(r.what, '|', r.code, '|', r.detail, '|', r.account, '|', r.device, '|', r.version) as key,
                 count(*)::integer as n, count(distinct r.visit)::integer as visits, count(distinct r.person)::integer as people,
                 (percentile_cont(0.5) within group (order by r.ms))::integer as p50_ms, (percentile_cont(0.95) within group (order by r.ms))::integer as p95_ms
            from public.usage_rows(p_day::timestamp at time zone 'utc', (p_day + 1)::timestamp at time zone 'utc') r
           group by 1) t
$$;
revoke all on function public.usage_day_totals(date) from public, anon, authenticated;
grant execute on function public.usage_day_totals(date) to service_role;

-- Writes a finished day's totals and answers how many rows stand. A second run states the same. A day that has totals is left as it is
-- once its raw rows are gone or its error reports (kept 30 days) are.
create or replace function public.roll_up_usage(p_day date)
returns integer
language plpgsql security definer
set search_path = public, pg_temp
as $$
declare
  v_today date := (now() at time zone 'utc')::date; v_rows integer := 0;
  v_from  timestamptz := p_day::timestamp at time zone 'utc'; v_to timestamptz := (p_day + 1)::timestamp at time zone 'utc';
begin
  if p_day is null or p_day >= v_today then return 0; end if;
  perform pg_advisory_xact_lock(hashtext('public.roll_up_usage'));
  select count(*) into v_rows from public.usage_daily where day = p_day;
  if v_rows > 0 and p_day < v_today - 29 then return v_rows; end if;
  if not exists (select 1 from public.analytics_events where created_at >= v_from and created_at < v_to)
     and not exists (select 1 from public.client_error_events where created_at >= v_from and created_at < v_to) then
    return v_rows;
  end if;
  delete from public.usage_daily where day = p_day;
  insert into public.usage_daily select * from public.usage_day_totals(p_day);
  get diagnostics v_rows = row_count;
  return v_rows;
end;
$$;
revoke all on function public.roll_up_usage(date) from public, anon, authenticated;
grant execute on function public.roll_up_usage(date) to service_role;

-- Deletes raw events of whole days older than 90 days, only of a day that has its totals, and only while 198's cohort table is filled.
create or replace function public.prune_rolled_up_events()
returns integer
language plpgsql security definer
set search_path = public, pg_temp
as $$
declare v_deleted integer := 0;
begin
  if not exists (select 1 from public.analytics_retention_cohorts) then return 0; end if;
  delete from public.analytics_events e
   where e.created_at < ((now() at time zone 'utc')::date - 90)::timestamp at time zone 'utc'
     and (e.created_at at time zone 'utc')::date in (select d.day from public.usage_daily d);
  get diagnostics v_deleted = row_count;
  return v_deleted;
end;
$$;
revoke all on function public.prune_rolled_up_events() from public, anon, authenticated;
grant execute on function public.prune_rolled_up_events() to service_role;

-- The nightly job of the totals: every finished day without totals, the oldest first, for 60 seconds by the clock (the rest follows the next
-- night), then the prune. A day that fails leaves a warning and the rest stands. A job of its own, so that 198's stands whatever happens here.
create or replace function public.usage_nightly()
returns void
language plpgsql security definer
set search_path = public, pg_temp
as $$
declare v_day date; v_start timestamptz := clock_timestamp();
begin
  for v_day in
    select d::date
      from generate_series((now() at time zone 'utc')::date - 400, (now() at time zone 'utc')::date - 1, interval '1 day') d
     where not exists (select 1 from public.usage_daily u where u.day = d::date)
     order by 1
  loop
    exit when clock_timestamp() > v_start + interval '60 seconds';
    begin perform public.roll_up_usage(v_day);
    exception when others then raise warning 'roll_up_usage(%) failed: %', v_day, sqlerrm; end;
  end loop;
  begin perform public.prune_rolled_up_events();
  exception when others then raise warning 'prune_rolled_up_events failed: %', sqlerrm; end;
  begin
    delete from public.gallery_views where viewed_on < (now() at time zone 'utc')::date;
    delete from public.ingest_rate_buckets where window_start < now() - interval '2 days';
  exception when others then raise warning 'the old rows of views and counts were not deleted: %', sqlerrm; end;
end;
$$;
revoke all on function public.usage_nightly() from public, anon, authenticated;
grant execute on function public.usage_nightly() to service_role;
do $$
begin
  perform cron.unschedule(jobid) from cron.job where jobname = 'usage-totals-daily';
  perform cron.schedule('usage-totals-daily', '40 3 * * *', $job$select public.usage_nightly();$job$);
exception when undefined_table or invalid_schema_name or insufficient_privilege then
  raise notice 'pg_cron unavailable; schedule usage_nightly() by hand';
end;
$$;

-- 198's monthly prune: its 90-day arm goes through the prune above, and its 400 days hold for every event, with totals or without.
create or replace function public.analytics_monthly_prune()
returns integer
language plpgsql security definer
set search_path = public, pg_temp
as $$
declare v_deleted integer := 0; v_edit_cursor bigint; v_snap_cursor bigint;
begin
  delete from public.analytics_events where created_at < now() - interval '400 days'; get diagnostics v_deleted = row_count;
  v_deleted := v_deleted + public.prune_rolled_up_events(); -- 262

  delete from public.ingest_rate_buckets where window_start < now() - interval '2 days';

  select last_id into v_edit_cursor from public.export_cursors where name = 'research_edits';
  if v_edit_cursor is not null then
    delete from public.edit_events
     where id <= v_edit_cursor
       and created_at < now() - interval '400 days';
  end if;

  select last_id into v_snap_cursor from public.export_cursors where name = 'research_snapshots';
  if v_snap_cursor is not null then
    delete from public.settlement_snapshots
     where consent_tier = 'research'
       and id <= v_snap_cursor
       and created_at < now() - interval '400 days';
  end if;

  return v_deleted;
end;
$$;
revoke all on function public.analytics_monthly_prune() from public, anon, authenticated;
grant execute on function public.analytics_monthly_prune() to service_role;

-- 238's purge, and (262) the events its visits sent under a device's own ID; what another account sent in such a visit stays.
create or replace function public.purge_analytics_for_user(p_user_id uuid)
returns jsonb
language plpgsql security definer
set search_path = public, pg_temp
as $$
declare v_actor uuid; v_events integer := 0; v_edits integer := 0;
begin
  select actor_id into v_actor from public.analytics_identity_links where user_id = p_user_id;
  if v_actor is null then
    return jsonb_build_object('events', 0, 'edits', 0, 'note', 'no actor mapping');
  end if;
  delete from public.analytics_events e
   where e.actor_id = v_actor
      or (e.session_id in (select o.session_id from public.analytics_events o where o.actor_id = v_actor)
          and not exists (select 1 from public.analytics_identity_links l where l.actor_id = e.actor_id));
  get diagnostics v_events = row_count;
  delete from public.edit_events where actor_id = v_actor; get diagnostics v_edits = row_count;
  begin execute 'delete from public.settlement_snapshots where actor_id = $1' using v_actor; exception when undefined_table then null; end;
  delete from public.world_pulse_effects where actor_id = v_actor; -- 238
  delete from public.analytics_device_links where actor_id = v_actor;
  delete from public.analytics_identity_links where user_id = p_user_id;
  return jsonb_build_object('events', v_events, 'edits', v_edits, 'actor', v_actor);
end;
$$;
revoke all on function public.purge_analytics_for_user(uuid) from public, anon, authenticated;
grant execute on function public.purge_analytics_for_user(uuid) to service_role;

create or replace function public.count_usage_lost(p_stored integer, p_refused integer, p_dropped integer)
returns void
language sql security definer
set search_path = public, pg_temp
as $$
  insert into public.usage_lost_daily as l (day, stored, refused, dropped)
  values ((now() at time zone 'utc')::date, greatest(coalesce(p_stored, 0), 0), greatest(coalesce(p_refused, 0), 0),
          greatest(coalesce(p_dropped, 0), 0))
  on conflict (day) do update
    set stored = l.stored + excluded.stored, refused = l.refused + excluded.refused, dropped = l.dropped + excluded.dropped
$$;
revoke all on function public.count_usage_lost(integer, integer, integer) from public, anon, authenticated;
grant execute on function public.count_usage_lost(integer, integer, integer) to service_role;

-- -- 5. the reports ----------------------------------------------------------------------------------------------------------
-- The totals of a range under a filter: the stored days, and today (and yesterday until its totals are made) from raw events.
create or replace function public.usage_totals(p_from date, p_to date, p_accounts text[], p_devices text[], p_version text, p_staff boolean, p_what text[] default null)
returns setof public.usage_daily
language sql stable
set search_path = public, pg_temp
as $$
  select t.*
    from (
      select d.* from public.usage_daily d where d.day between p_from and p_to
      union all
      select r.*
        from generate_series(greatest(p_from, (now() at time zone 'utc')::date - 1), least(p_to, (now() at time zone 'utc')::date), interval '1 day') g
       cross join lateral public.usage_day_totals(g::date) r
       where not exists (select 1 from public.usage_daily d where d.day = g::date)
    ) t
   where (p_staff or t.account <> 'staff')
     and (p_accounts is null or t.account = any(p_accounts))
     and (p_devices is null or t.device = any(p_devices))
     and (p_version is null or t.version = p_version) and (p_what is null or t.what = any(p_what))
$$;
revoke all on function public.usage_totals(date, date, text[], text[], text, boolean, text[]) from public, anon, authenticated;
grant execute on function public.usage_totals(date, date, text[], text[], text, boolean, text[]) to service_role;

-- On which sides of a filter a row stands. Inside: 'in' and, when several accounts or devices are asked for, each of them by itself. Outside:
-- 'out' and which parts of the filter it fails. A filtered row is shown only when no side of it is one or two people. One plain expression
-- without a setting, so that a statement takes it in and does not call it for each row.
create or replace function public.usage_sides(p_account text, p_device text, p_version text, p_accounts text[], p_devices text[], p_only text)
returns text[]
language sql stable
as $$
  select case when coalesce(p_account = any(p_accounts), true) and coalesce(p_device = any(p_devices), true) and coalesce(p_version = p_only, true)
              then array['in'] || case when cardinality(p_accounts) > 1 then array['account ' || p_account] end
                               || case when cardinality(p_devices) > 1 then array['device ' || p_device] end
              else array['out', concat_ws(' ', 'out', p_account = any(p_accounts), p_device = any(p_devices), p_version = p_only)] end
$$;
revoke all on function public.usage_sides(text, text, text, text[], text[], text) from public, anon, authenticated;
grant execute on function public.usage_sides(text, text, text, text[], text[], text) to service_role;

-- How many people at least stand inside the filter behind each code (detail null) and each code with its detail, and nought when one or two
-- stand on another side of it: the most that one total counted, and, where that is fewer than three for any side, counted from the raw events
-- that still stand. The reports ask only whether it is three. p_by puts the day, the version or nothing in the place of the code; 'page'
-- takes all the kinds together.
create or replace function public.usage_people(p_what text[], p_from date, p_to date, p_accounts text[], p_devices text[], p_version text, p_staff boolean,
                                               p_by text default 'code')
returns table (what text, code text, detail text, people bigint)
language sql stable
set search_path = public, pg_temp
as $$
  with t as materialized (
    select k.what, k.code, u.detail, s.side, max(u.people)::bigint as people
      from (select a.*, public.usage_sides(a.account, a.device, a.version, p_accounts, p_devices, p_version) as sides
              from public.usage_totals(p_from, p_to, null, null, null, p_staff, p_what) a) u
     cross join lateral (select case p_by when 'page' then 'page' else u.what end,
                                case p_by when 'day' then u.day::text when 'version' then u.version when 'all' then '' else u.code end) k(what, code)
     cross join lateral unnest(u.sides) s(side)
     group by grouping sets ((k.what, k.code, u.detail, s.side), (k.what, k.code, s.side))
  ), r as (
    select distinct k.what, k.code, w.detail, w.account, w.device, w.version, w.person
      from public.usage_rows(greatest(p_from, (now() at time zone 'utc')::date - 90)::timestamp at time zone 'utc',
                             (p_to + 1)::timestamp at time zone 'utc', p_what) w
     cross join lateral (select case p_by when 'page' then 'page' else w.what end,
                                case p_by when 'day' then w.day::text when 'version' then w.version when 'all' then '' else w.code end) k(what, code)
     where exists (select 1 from t where t.people < 3)
       and ((k.what, k.code) in (select t.what, t.code from t where t.people < 3 and t.detail is null)
            or (k.what, k.code, w.detail) in (select t.what, t.code, t.detail from t where t.people < 3 and t.detail is not null))
       and (p_staff or w.account <> 'staff')
  ), x as (
    select y.what, y.code, y.detail, y.side, max(y.people) as people
      from (select t.what, t.code, t.detail, t.side, t.people from t
            union all
            select r.what, r.code, r.detail, s.side, count(distinct r.person)
              from r cross join lateral unnest(public.usage_sides(r.account, r.device, r.version, p_accounts, p_devices, p_version)) s(side)
             group by grouping sets ((r.what, r.code, r.detail, s.side), (r.what, r.code, s.side))) y
     group by 1, 2, 3, 4
  )
  select x.what, x.code, x.detail, case when bool_or(x.side <> 'in' and x.people in (1, 2)) then 0
                                        else coalesce(max(x.people) filter (where x.side = 'in'), 0) end
    from x group by 1, 2, 3
$$;
revoke all on function public.usage_people(text[], date, date, text[], text[], text, boolean, text) from public, anon, authenticated;
grant execute on function public.usage_people(text[], date, date, text[], text[], text, boolean, text) to service_role;

-- A row of a report as it is shown: the row named 'few' (p_name is the field that names a row) has its name alone, every figure empty.
create or replace function public.usage_shown(p_row jsonb, p_name text)
returns jsonb
language sql immutable
set search_path = public, pg_temp
as $$
  select case when p_row ->> p_name is distinct from 'few' then p_row
              else (select jsonb_object_agg(e.key, case when e.value = '"few"' then e.value when jsonb_typeof(e.value) = 'array' then '[]' else 'null' end)
                      from jsonb_each(p_row) e) end
$$;
revoke all on function public.usage_shown(jsonb, text) from public, anon, authenticated;
grant execute on function public.usage_shown(jsonb, text) to service_role;

-- What people choose, counted by the rows of one report: the key of a row (null for the row 'few'), the act, and how often. A row is
-- folded into 'few' when fewer than three people stand behind it, or one or two on another side of the filter (usage_sides): people are
-- counted from the raw events that stand (90 days), and on the days before them the most that one total of a day counted, added up over the
-- days. p_ask: { fields: [..], way } for 'combo', { field, size, culture } for 'suggestion', 'suggestion_end' and 'pick', { size, crisis, moment }
-- for 'balance'.
create or replace function public.usage_counts(p_what text, p_from date, p_to date, p_accounts text[], p_devices text[], p_version text, p_staff boolean, p_ask jsonb)
returns table (key text[], act text, n bigint)
language sql stable
set search_path = public, pg_temp
as $$
  with src as (
    select d.day, d.code, d.detail, d.account, d.device, d.version, d.n, d.people, false as raw, null::uuid as person
      from public.usage_totals(p_from, p_to, null, null, null, p_staff, array[p_what]) d
    union all
    select distinct null::date, r.code, r.detail, r.account, r.device, r.version, 0, 0, true, r.person
      from public.usage_rows(greatest(p_from, (now() at time zone 'utc')::date - 90)::timestamp at time zone 'utc', (p_to + 1)::timestamp at time zone 'utc', array[p_what]) r
     where p_staff or r.account <> 'staff'
  ), told as materialized (
    select s.day, s.n, s.people, s.raw, s.person, public.usage_sides(s.account, s.device, s.version, p_accounts, p_devices, p_version) as sides,
           case p_what
             when 'combo' then array(select case when p_ask ->> 'way' = 'chosen' and substr(s.code, f.at::integer, 1) = '0' then null else split_part(s.detail, ':', f.at::integer) end
                                       from unnest(array['size', 'culture', 'terrain', 'trade_route', 'crisis', 'monsters', 'magic', 'priorities', 'age', 'content', 'neighbour', 'resources'])
                                            with ordinality as f(field, at) where p_ask -> 'fields' ? f.field order by f.at)
             when 'suggestion' then array[split_part(s.detail, ':', 1)]
             when 'suggestion_end' then array[s.code]
             when 'pick' then array[s.code, split_part(s.detail, ':', 2)]
             when 'balance' then array[s.code, split_part(s.detail, ':', 1)]
             else array[s.code, s.detail] end as key,
           case p_what when 'suggestion' then split_part(s.detail, ':', 2) when 'suggestion_end' then split_part(s.detail, ':', 1) when 'pick' then split_part(s.detail, ':', 1) else '' end as act
      from src s
     where (p_what <> 'suggestion' or s.code = p_ask ->> 'field')
       and (p_what in ('combo', 'chosen', 'place') or p_ask ->> 'size' is null
            or split_part(s.detail, ':', case when p_what in ('suggestion_end', 'balance') then 2 else 3 end) = p_ask ->> 'size')
       and (p_what <> 'balance' or p_ask ->> 'crisis' is null or split_part(s.detail, ':', 3) = p_ask ->> 'crisis')
       and (p_what <> 'balance' or p_ask ->> 'moment' is null or split_part(s.detail, ':', 4) = p_ask ->> 'moment')
       and (p_what in ('combo', 'chosen', 'place', 'balance') or p_ask ->> 'culture' is null or split_part(s.detail, ':', case p_what when 'suggestion_end' then 3 else 4 end) = p_ask ->> 'culture')
  ), behind as (
    select t.key, s.side, count(distinct t.person) as people from told t cross join lateral unnest(t.sides) s(side) where t.raw group by 1, 2
    union all
    select d.key, d.side, sum(d.people)::bigint
      from (select t.key, s.side, t.day, max(t.people) as people from told t cross join lateral unnest(t.sides) s(side)
             where not t.raw and t.day < (now() at time zone 'utc')::date - 90 group by 1, 2, 3) d group by 1, 2
  ), shown as (
    select b.key from (select x.key, x.side, max(x.people) as people from behind x group by 1, 2) b
     group by 1 having bool_or(b.side = 'in' and b.people >= 3) and not bool_or(b.side <> 'in' and b.people in (1, 2))
  ), marked as (
    select y.act, y.n, y.good, case when bool_or(y.good) over (partition by y.key) then y.key end as key
      from (select t.key, t.act, sum(t.n) as n, false as good from told t where not t.raw and 'in' = any(t.sides) group by 1, 2
            union all
            select w.key, '', 0, true from shown w) y
  )
  select m.key, m.act, sum(m.n)::bigint from marked m where not m.good group by 1, 2
$$;
revoke all on function public.usage_counts(text, date, date, text[], text[], text, boolean, jsonb) from public, anon, authenticated;
grant execute on function public.usage_counts(text, date, date, text[], text[], text, boolean, jsonb) to service_role;

-- One report as a list of rows. The range is whole days in UTC, the last being the day that holds the instant before p_to. The filter is
-- { account: [..], device: [..], version, staff }; staff's own use is left out unless staff is true. Under a filter of account, device or
-- version, every row with fewer than three people behind it, or with one or two on another side of the filter (usage_sides), is folded into
-- one row named 'few' that has no figures. The reports of what people choose (combos, chosen, suggestions, picks, place) and of how
-- settlements stand (balance) fold always (usage_counts), have at most 200 rows and, but for 'chosen', know the kind of account and not the device or the version. Their filter may also hold
-- fields and way (combos: 'out' as they came out, 'chosen' what was set by hand, a field left alone being null), field (suggestions: the lines
-- of one field), size, culture (suggestions, picks), crisis and moment (balance, with size).
-- The list of people (u) is materialized, so that without such a filter nobody is counted for it, however the statement is planned.
create or replace function public.report_usage(p_report text, p_from timestamptz, p_to timestamptz, p_filter jsonb default '{}'::jsonb)
returns jsonb
language plpgsql stable security definer
set search_path = public, pg_temp
as $$
declare
  v_today    date := (now() at time zone 'utc')::date;
  v_from     date := (p_from at time zone 'utc')::date;
  v_to       date := least(((p_to - interval '1 microsecond') at time zone 'utc')::date, (now() at time zone 'utc')::date);
  v_f        jsonb := case when jsonb_typeof(p_filter) = 'object' then p_filter else '{}'::jsonb end;
  v_accounts text[] := case when jsonb_typeof(v_f -> 'account') = 'array' and jsonb_array_length(v_f -> 'account') > 0
                            then array(select jsonb_array_elements_text(v_f -> 'account')) end;
  v_devices  text[] := case when jsonb_typeof(v_f -> 'device') = 'array' and jsonb_array_length(v_f -> 'device') > 0
                            then array(select jsonb_array_elements_text(v_f -> 'device')) end;
  v_version  text := nullif(v_f ->> 'version', '');
  v_staff    boolean := coalesce(v_f ->> 'staff', '') = 'true';
  v_narrow   boolean := v_accounts is not null or v_devices is not null or v_version is not null;
  v_raw_from timestamptz := greatest(v_from, v_today - 90)::timestamp at time zone 'utc';
  v_raw_to   timestamptz := (v_to + 1)::timestamp at time zone 'utc';
  v_ask      jsonb := jsonb_build_object('way', v_f ->> 'way', 'field', nullif(v_f ->> 'field', ''), 'size', nullif(v_f ->> 'size', ''),
                       'culture', nullif(v_f ->> 'culture', ''), 'crisis', nullif(v_f ->> 'crisis', ''), 'moment', nullif(v_f ->> 'moment', ''), 'fields', case when jsonb_typeof(v_f -> 'fields') = 'array' and v_f -> 'fields' <> '[]'
                         then v_f -> 'fields' else '["size", "culture", "terrain", "trade_route", "crisis"]' end);
  v_out      jsonb;
begin
  if p_from is null or p_to is null then raise exception 'report_usage: a range is needed' using errcode = '22023'; end if;

  if p_report = 'headline' then
    with t as (
      select * from public.usage_totals(v_from, v_to, v_accounts, v_devices, v_version, v_staff)
    ), v as (
      select r.day, r.person from public.usage_visits(v_raw_from, v_raw_to) r
       where r.person is not null and (v_staff or r.account <> 'staff') and (v_accounts is null or r.account = any(v_accounts))
         and (v_devices is null or r.device = any(v_devices)) and (v_version is null or r.version = v_version)
    ), seen as (
      select l.actor_id, min((l.created_at at time zone 'utc')::date) as first_day
        from (select actor_id, created_at from public.analytics_device_links union all select actor_id, created_at from public.analytics_identity_links) l
       group by 1
    ), p as (
      select count(distinct v.person) as people, count(distinct v.person) filter (where v.day > s.first_day) as returning
        from v left join seen s on s.actor_id = v.person
    ), h as (
      select coalesce(sum(t.visits) filter (where t.what = 'visit'), 0) as visits,
             coalesce(sum(t.n) filter (where t.what = 'event' and t.code = 'generation_completed'), 0) as forged,
             coalesce(sum(t.n) filter (where t.what = 'action_ended' and t.code = 'save' and t.detail like 'done%'), 0) as saved,
             coalesce(sum(t.n) filter (where t.what = 'action_ended' and t.code = 'share' and t.detail like 'done%'), 0) as shared,
             coalesce(sum(t.n) filter (where t.what = 'action_ended' and t.code = 'narration' and t.detail like 'done%'), 0) as narrated,
             coalesce(sum(t.n) filter (where t.what = 'action_ended' and t.detail like 'failed%'), 0) as failures,
             coalesce(sum(t.n) filter (where t.what = 'action_ended'), 0) as tries, coalesce(sum(t.n) filter (where t.what = 'client_error'), 0) as errors,
             coalesce(sum(t.visits) filter (where t.what = 'client_error'), 0) as error_visits
        from t
    )
    select case when v_narrow and not exists (select 1 from public.usage_people(array['visit'], v_from, v_to, v_accounts, v_devices, v_version, v_staff, 'all') u
                                               where u.people >= 3) then
             jsonb_build_array(jsonb_build_object('code', 'few', 'visits', null, 'people', null, 'returning', null, 'forged', null, 'saved', null,
               'shared', null, 'narrated', null, 'failures', null, 'tries', null, 'errors', null, 'error_visits', null))
           else jsonb_build_array(jsonb_build_object('visits', h.visits,
               'people', case when v_to >= v_today - 90 then p.people end, 'returning', case when v_to >= v_today - 90 then p.returning end,
               'forged', h.forged, 'saved', h.saved, 'shared', h.shared, 'narrated', h.narrated, 'failures', h.failures, 'tries', h.tries,
               'errors', h.errors, 'error_visits', h.error_visits))
           end
      into v_out from p cross join h
     where exists (select 1 from t);

  elsif p_report = 'days' then
    with u as materialized (
      select * from public.usage_people(array['visit'], v_from, v_to, v_accounts, v_devices, v_version, v_staff, 'day') where v_narrow
    ), o as (
      select case when v_narrow and coalesce(u.people, 0) < 3 then 'few' else t.day::text end as day,
             coalesce(sum(t.visits) filter (where t.what = 'visit'), 0) as visits,
             coalesce(sum(t.n) filter (where t.what = 'event' and t.code = 'generation_completed'), 0) as forged,
             coalesce(sum(t.n) filter (where t.what = 'action_ended' and t.code = 'save' and t.detail like 'done%'), 0) as saved,
             coalesce(sum(t.n) filter (where t.what = 'action_ended' and t.code = 'share' and t.detail like 'done%'), 0) as shared,
             coalesce(sum(t.n) filter (where t.what = 'action_ended' and t.detail like 'failed%'), 0) as failures,
             coalesce(sum(t.n) filter (where t.what = 'client_error'), 0) as errors
        from public.usage_totals(v_from, v_to, v_accounts, v_devices, v_version, v_staff) t
        left join u on u.code = t.day::text and u.detail is null
       group by 1
    )
    select jsonb_agg(public.usage_shown(to_jsonb(o), 'day') order by o.day) into v_out from o;

  elsif p_report = 'errors' then
    with e as (
      select x.visit, x.person, x.version, c.created_at, c.message, c.stack, c.page, c.browser, c.seed,
             coalesce(c.kind, 'error') || ': ' || left(regexp_replace(coalesce(c.message, ''), '[0-9]+', '#', 'g'), 200) as signature,
             public.usage_sides(x.account, x.device, x.version, v_accounts, v_devices, v_version) as sides
        from public.usage_errors(v_from::timestamp at time zone 'utc', v_raw_to) x
        join public.client_error_events c on c.id = x.id
       where v_staff or x.account <> 'staff'
    ), g as (
      select e.signature, s.side, count(distinct e.person) as people from e cross join lateral unnest(e.sides) s(side) where v_narrow group by 1, 2
    ), k as (
      select e.*, case when w.few then 'few' else e.signature end as name
        from e left join (select g.signature, bool_or(case when g.side = 'in' then g.people < 3 else g.people in (1, 2) end) as few from g group by 1) w
          on w.signature = e.signature
       where 'in' = any(e.sides)
    ), o as (
      select k.name as signature, (array_agg(k.message order by k.created_at desc))[1] as message,
             (array_agg(substring(k.stack from '([A-Za-z0-9_.~-]+[.][cm]?[jt]sx?:[0-9]+(:[0-9]+)?)')
                        order by k.created_at desc) filter (where k.stack is not null))[1] as place,
             count(*) as n, count(distinct k.visit) as visits, min(k.created_at) as first_seen, max(k.created_at) as last_seen,
             coalesce((array_agg(distinct k.version) filter (where k.version <> ''))[1:10], '{}') as versions,
             coalesce((array_agg(distinct k.page) filter (where k.page <> ''))[1:10], '{}') as pages,
             coalesce((array_agg(distinct k.browser) filter (where k.browser <> ''))[1:10], '{}') as browsers,
             coalesce((array_agg(distinct k.seed) filter (where k.seed <> ''))[1:10], '{}') as seeds,
             (array_agg(k.stack order by k.created_at desc) filter (where k.stack is not null))[1] as stack
        from k group by 1
       order by k.name = 'few', count(*) desc, max(k.created_at) desc limit 200
    )
    select jsonb_agg(public.usage_shown(to_jsonb(o), 'signature') order by o.signature = 'few', o.n desc, o.last_seen desc) into v_out from o;

  elsif p_report = 'actions' then
    with u as materialized (
      select * from public.usage_people(array['action_ended'], v_from, v_to, v_accounts, v_devices, v_version, v_staff) where v_narrow
    ), t as (
      select case when v_narrow and coalesce(c.people, 0) < 3 then 'few' else t.code end as action,
             split_part(t.detail, ':', 1) as outcome, nullif(split_part(t.detail, ':', 2), '') as reason,
             v_narrow and coalesce(d.people, 0) < 3 as few_reason, t.n, t.p50_ms, t.p95_ms
        from public.usage_totals(v_from, v_to, v_accounts, v_devices, v_version, v_staff, array['action_ended']) t
        left join u c on c.what = t.what and c.code = t.code and c.detail is null
        left join u d on d.what = t.what and d.code = t.code and d.detail = t.detail
    ), why as (
      select t.action, case when t.action = 'few' or t.few_reason then 'few' else t.reason end as reason, sum(t.n) as n
        from t where t.reason is not null group by 1, 2
    ), o as (
      select t.action, sum(t.n) as tries, coalesce(sum(t.n) filter (where t.outcome = 'done'), 0) as done,
             coalesce(sum(t.n) filter (where t.outcome = 'refused'), 0) as refused, coalesce(sum(t.n) filter (where t.outcome = 'failed'), 0) as failed,
             coalesce(sum(t.n) filter (where t.outcome = 'stopped'), 0) as stopped,
             round(sum(t.p50_ms::numeric * t.n) filter (where t.outcome = 'done' and t.p50_ms is not null)
               / nullif(sum(t.n) filter (where t.outcome = 'done' and t.p50_ms is not null), 0)) as p50_ms,
             round(sum(t.p95_ms::numeric * t.n) filter (where t.outcome = 'done' and t.p95_ms is not null)
               / nullif(sum(t.n) filter (where t.outcome = 'done' and t.p95_ms is not null), 0)) as p95_ms,
             coalesce((select jsonb_agg(public.usage_shown(to_jsonb(w) - 'action', 'reason') order by w.reason = 'few', w.n desc, w.reason)
                         from why w where w.action = t.action), '[]'::jsonb) as reasons
        from t group by t.action
    )
    select jsonb_agg(public.usage_shown(to_jsonb(o), 'action') order by o.action = 'few', o.tries desc, o.action) into v_out from o;

  elsif p_report = 'speed' then
    with u as materialized (
      select * from public.usage_people(array['speed'], v_from, v_to, v_accounts, v_devices, v_version, v_staff) where v_narrow
    ), o as (
      select case when v_narrow and coalesce(u.people, 0) < 3 then 'few' else t.code end as what, sum(t.n) as n,
             round(sum(t.p50_ms::numeric * t.n) / nullif(sum(t.n) filter (where t.p50_ms is not null), 0)) as p50_ms,
             round(sum(t.p95_ms::numeric * t.n) / nullif(sum(t.n) filter (where t.p95_ms is not null), 0)) as p95_ms
        from public.usage_totals(v_from, v_to, v_accounts, v_devices, v_version, v_staff, array['speed']) t
        left join u on u.what = t.what and u.code = t.code and u.detail is null
       group by 1
    )
    select jsonb_agg(public.usage_shown(to_jsonb(o), 'what') order by o.what = 'few', o.n desc, o.what) into v_out from o;

  elsif p_report = 'tools' then
    with u as materialized (
      select * from public.usage_people(array['tool_used'], v_from, v_to, v_accounts, v_devices, v_version, v_staff) where v_narrow
    ), t as (
      select v_narrow and coalesce(u.people, 0) < 3 as few, t.code, t.detail, t.n, t.visits
        from public.usage_totals(v_from, v_to, v_accounts, v_devices, v_version, v_staff, array['tool_used']) t
        left join u on u.what = t.what and u.code = t.code and u.detail = t.detail
    ), o as (
      select case when t.few then 'few' else t.code end as tool, case when not t.few then split_part(t.detail, ':', 1) end as act,
             case when not t.few then nullif(split_part(t.detail, ':', 2), '') end as part, sum(t.n) as n, sum(t.visits) as visits
        from t group by 1, 2, 3
    )
    select jsonb_agg(public.usage_shown(to_jsonb(o), 'tool') order by o.tool = 'few', o.n desc, o.tool, o.act, o.part) into v_out from o;

  elsif p_report = 'pages' then
    with u as materialized (
      select * from public.usage_people(array['page_viewed', 'page_left', 'visit_end'], v_from, v_to, v_accounts, v_devices, v_version, v_staff, 'page') where v_narrow
    ), o as (
      select case when v_narrow and coalesce(u.people, 0) < 3 then 'few' else t.code end as page,
             coalesce(sum(t.n) filter (where t.what = 'page_viewed'), 0) as views,
             coalesce(sum(t.visits) filter (where t.what = 'page_viewed'), 0) as visits,
             round(sum(t.p50_ms::numeric * t.n) filter (where t.what = 'page_left')
               / nullif(sum(t.n) filter (where t.what = 'page_left' and t.p50_ms is not null), 0) / 1000, 1) as p50_s,
             coalesce(sum(t.visits) filter (where t.what = 'visit_end'), 0) as ended_here
        from public.usage_totals(v_from, v_to, v_accounts, v_devices, v_version, v_staff, array['page_viewed', 'page_left', 'visit_end']) t
        left join u on u.code = t.code and u.detail is null
       group by 1
    )
    select jsonb_agg(public.usage_shown(to_jsonb(o), 'page') order by o.page = 'few', o.views desc, o.page) into v_out from o;

  elsif p_report = 'road' then
    with seen as (
      select l.actor_id, min((l.created_at at time zone 'utc')::date) as first_day
        from (select actor_id, created_at from public.analytics_device_links union all select actor_id, created_at from public.analytics_identity_links) l
       group by 1
    ), v as (
      select r.visit, r.person, r.forged, r.saved, r.shared, coalesce(r.day > s.first_day, false) as came_back,
             public.usage_sides(r.account, r.device, r.version, v_accounts, v_devices, v_version) as sides
        from public.usage_visits(v_raw_from, v_raw_to) r left join seen s on s.actor_id = r.person
       where v_staff or r.account <> 'staff'
    ), g as (
      select x.at, x.step, s.side, count(distinct v.visit) filter (where x.reached) as visits, count(distinct v.person) filter (where x.reached) as people
        from v cross join lateral (values (1, 'visit', true), (2, 'forged', v.forged), (3, 'saved', v.saved), (4, 'shared', v.shared),
                                          (5, 'came_back', v.came_back)) as x(at, step, reached)
       cross join lateral unnest(v.sides) s(side)
       group by 1, 2, 3
    ), w as (
      select g.at, g.step, max(g.visits) filter (where g.side = 'in') as visits,
             v_narrow and bool_or(case when g.side = 'in' then g.people < 3 else g.people in (1, 2) end) as few
        from g group by 1, 2
    ), o as (
      select min(case when w.few then 6 else w.at end) as at, case when w.few then 'few' else w.step end as step, max(w.visits) as visits
        from w where w.visits is not null group by 2
    )
    select jsonb_agg(public.usage_shown(jsonb_build_object('step', o.step, 'visits', o.visits), 'step') order by o.at) into v_out from o;

  elsif p_report = 'forged' then
    with u as materialized (
      select * from public.usage_people(array['forged'], v_from, v_to, v_accounts, v_devices, v_version, v_staff) where v_narrow
    ), t as (
      select v_narrow and coalesce(u.people, 0) < 3 as few, t.code, t.detail, t.n
        from public.usage_totals(v_from, v_to, v_accounts, v_devices, v_version, v_staff, array['forged']) t
        left join u on u.what = t.what and u.code = t.code and u.detail = t.detail
    ), o as (
      select case when t.few then 'few' else t.code end as field, case when t.few then 'few' else t.detail end as value, sum(t.n) as n
        from t group by 1, 2
    )
    select jsonb_agg(public.usage_shown(to_jsonb(o), 'field') order by o.field = 'few', o.field, o.n desc, o.value) into v_out from o;

  elsif p_report = 'combos' then
    with f as (
      select array_agg(k.field order by k.at) as names
        from unnest(array['size', 'culture', 'terrain', 'trade_route', 'crisis', 'monsters', 'magic', 'priorities', 'age', 'content', 'neighbour', 'resources'])
             with ordinality as k(field, at) where v_ask -> 'fields' ? k.field
    ), o as (
      select c.key, c.n from public.usage_counts('combo', v_from, v_to, v_accounts, null, null, v_staff, v_ask) c
       order by c.key is null desc, c.n desc, c.key limit 200
    )
    select jsonb_agg(case when o.key is null then '{"code": "few", "n": null}'::jsonb else jsonb_object(f.names, o.key) || jsonb_build_object('n', o.n) end
                     order by o.key is null, o.n desc, o.key) into v_out from o cross join f where f.names is not null;

  elsif p_report = 'chosen' then
    with o as (
      select coalesce(c.key[1], 'few') as field, coalesce(c.key[2], 'few') as value, c.n
        from public.usage_counts('chosen', v_from, v_to, v_accounts, v_devices, v_version, v_staff, v_ask) c
       order by c.key is null desc, c.n desc, c.key limit 200
    )
    select jsonb_agg(public.usage_shown(to_jsonb(o), 'field') order by o.field = 'few', o.field, o.n desc, o.value) into v_out from o;

  elsif p_report = 'suggestions' and v_ask ->> 'field' is null then
    with o as (
      select coalesce(c.key[1], 'few') as field, sum(c.n) as offered, coalesce(sum(c.n) filter (where c.act = 'kept'), 0) as kept,
             coalesce(sum(c.n) filter (where c.act = 'own'), 0) as own, coalesce(sum(c.n) filter (where c.act = 'unchanged'), 0) as unchanged,
             coalesce(sum(c.n) filter (where c.act = 'cancelled'), 0) as cancelled
        from public.usage_counts('suggestion_end', v_from, v_to, v_accounts, null, null, v_staff, v_ask) c
       group by c.key order by c.key is null desc, 2 desc, 1 limit 200
    )
    select jsonb_agg(public.usage_shown(to_jsonb(o), 'field') order by o.field = 'few', o.offered desc, o.field) into v_out from o;

  elsif p_report = 'suggestions' then
    with o as (
      select coalesce(c.key[1], 'few') as line, coalesce(sum(c.n) filter (where c.act = 'shown'), 0) as shown,
             coalesce(sum(c.n) filter (where c.act = 'tried'), 0) as tried, coalesce(sum(c.n) filter (where c.act = 'kept'), 0) as kept
        from public.usage_counts('suggestion', v_from, v_to, v_accounts, null, null, v_staff, v_ask) c
       group by c.key order by c.key is null desc, 2 desc, 1 limit 200
    )
    select jsonb_agg(public.usage_shown(to_jsonb(o), 'line') order by o.line = 'few', o.shown desc, o.line) into v_out from o;

  elsif p_report = 'picks' then
    with o as (
      select coalesce(c.key[1], 'few') as kind, coalesce(c.key[2], 'few') as name, coalesce(sum(c.n) filter (where c.act = 'added'), 0) as added,
             coalesce(sum(c.n) filter (where c.act = 'removed'), 0) as removed
        from public.usage_counts('pick', v_from, v_to, v_accounts, null, null, v_staff, v_ask) c
       group by c.key order by c.key is null desc, sum(c.n) desc, 1, 2 limit 200
    )
    select jsonb_agg(public.usage_shown(to_jsonb(o), 'kind') order by o.kind = 'few', o.kind, o.added + o.removed desc, o.name) into v_out from o;

  elsif p_report = 'place' then
    with o as (
      select coalesce(c.key[1], 'few') as part, case when c.key is null then 'few' else nullif(c.key[2], '') end as value, c.n
        from public.usage_counts('place', v_from, v_to, v_accounts, null, null, v_staff, v_ask) c
       order by c.key is null desc, c.n desc, c.key limit 200
    )
    select jsonb_agg(public.usage_shown(to_jsonb(o), 'part') order by o.part = 'few', o.part, o.n desc, o.value) into v_out from o;

  elsif p_report = 'balance' then
    with o as (
      select coalesce(c.key[1], 'few') as field, coalesce(c.key[2], 'few') as value, c.n
        from public.usage_counts('balance', v_from, v_to, v_accounts, null, null, v_staff, v_ask) c
       order by c.key is null desc, c.n desc, c.key limit 200
    )
    select jsonb_agg(public.usage_shown(to_jsonb(o), 'field') order by o.field = 'few', o.field, o.n desc, o.value) into v_out from o;

  elsif p_report = 'returns' then
    -- A cohort is the people first seen on a day. A later day that is not over yet is empty, not nought.
    with v as (
      select distinct r.person, r.day, public.usage_sides(r.account, r.device, r.version, v_accounts, v_devices, v_version) as sides
        from public.usage_visits(v_raw_from, now()) r where r.person is not null and (v_staff or r.account <> 'staff')
    ), seen as (
      select l.actor_id, min((l.created_at at time zone 'utc')::date) as first_day
        from (select actor_id, created_at from public.analytics_device_links union all select actor_id, created_at from public.analytics_identity_links) l
       group by 1
    ), c as (
      select s.first_day as cohort, x.side, count(distinct v.person) as people,
             count(distinct v.person) filter (where v.day = s.first_day + 1) as d1, count(distinct v.person) filter (where v.day = s.first_day + 7) as d7,
             count(distinct v.person) filter (where v.day = s.first_day + 30) as d30
        from v join seen s on s.actor_id = v.person cross join lateral unnest(v.sides) x(side)
       where s.first_day between greatest(v_from, v_today - 90) and v_to
       group by 1, 2
    ), o as (
      select case when v_narrow and w.few then 'few' else c.cohort::text end as cohort, sum(c.people) as people,
             sum(c.d1) filter (where c.cohort + 1 < v_today) as day1, sum(c.d7) filter (where c.cohort + 7 < v_today) as day7,
             sum(c.d30) filter (where c.cohort + 30 < v_today) as day30
        from c join (select k.cohort, bool_or(case when k.side = 'in' then k.people < 3 else k.people in (1, 2) end) as few from c k group by 1) w
          on w.cohort = c.cohort
       where c.side = 'in' group by 1
    )
    select jsonb_agg(public.usage_shown(to_jsonb(o), 'cohort') order by o.cohort) into v_out from o;

  elsif p_report = 'ai' then
    -- The AI calls name an account but no device and no version, so under one of those two filters there is no row.
    with a as (
      select u.feature, u.ok, u.estimated_cost_usd, u.spend_id, u.user_id,
             case when p.role <> 'user' then 'staff' when p.is_founder then 'founder' when p.tier = 'premium' then 'cartographer' else 'free' end as account
        from public.ai_usage_events u left join public.profiles p on p.id = u.user_id
       where v_devices is null and v_version is null
         and u.created_at >= v_from::timestamp at time zone 'utc' and u.created_at < v_raw_to
    ), b as (
      select a.*, public.usage_sides(a.account, '', '', v_accounts, null, null) as sides from a where v_staff or a.account <> 'staff'
    ), g as (
      select b.feature, s.side, count(distinct b.user_id) as people from b cross join lateral unnest(b.sides) s(side) where v_narrow group by 1, 2
    ), k as (
      select b.*, case when w.few then 'few' else b.feature end as task
        from b left join (select g.feature, bool_or(case when g.side = 'in' then g.people < 3 else g.people in (1, 2) end) as few from g group by 1) w
          on w.feature = b.feature
       where 'in' = any(b.sides)
    ), spent as (
      select s.task, sum(l.amount) as credits
        from (select distinct k.task, k.spend_id from k where k.spend_id is not null) s join public.credit_ledger l on l.id = s.spend_id
       group by 1
    ), o as (
      select k.task, count(*) as calls, count(*) filter (where not k.ok) as failed, coalesce((select s.credits from spent s where s.task = k.task), 0) as credits,
             round(sum(k.estimated_cost_usd), 4) as cost_usd
        from k group by k.task
    )
    select jsonb_agg(public.usage_shown(to_jsonb(o), 'task') order by o.task = 'few', o.calls desc, o.task) into v_out from o;

  elsif p_report = 'jobs' then
    -- The timer's own log. Without the timer, or without leave to read its log, there is no row.
    if to_regclass('cron.job') is not null and to_regclass('cron.job_run_details') is not null then
      begin
        execute $q$
          select jsonb_agg(to_jsonb(o) order by o.job)
            from (select j.jobname::text as job, max(d.start_time) as last_run, max(d.start_time) filter (where d.status = 'succeeded') as last_ok,
                         count(*) filter (where d.status = 'failed' and d.start_time >= $1 and d.start_time < $2) as failures
                    from cron.job j left join cron.job_run_details d on d.jobid = j.jobid
                   where j.jobname is not null group by 1) o
        $q$ into v_out using v_from::timestamp at time zone 'utc', v_raw_to;
      exception when insufficient_privilege then v_out := null; end;
    end if;

  elsif p_report = 'versions' then
    with u as materialized (
      select * from public.usage_people(array['visit'], v_from, v_to, v_accounts, v_devices, v_version, v_staff, 'version') where v_narrow
    ), old as (
      select d.version, min(d.day) as first_seen from public.usage_daily d where d.what = 'visit' group by 1
    ), o as (
      select case when v_narrow and coalesce(u.people, 0) < 3 then 'few' when t.version = '' then 'unknown' else t.version end as version,
             min(least(t.day, old.first_seen)) as first_seen, sum(t.visits) as visits
        from public.usage_totals(v_from, v_to, v_accounts, v_devices, v_version, v_staff, array['visit']) t
        left join u on u.code = t.version and u.detail is null left join old on old.version = t.version
       group by 1
    )
    select jsonb_agg(public.usage_shown(to_jsonb(o), 'version') order by o.version = 'few', o.first_seen desc, o.version) into v_out from o;

  elsif p_report = 'lost' then
    select jsonb_agg(to_jsonb(l) order by l.day) into v_out from public.usage_lost_daily l where l.day between v_from and v_to;

  else
    raise exception 'report_usage: unknown report' using errcode = '22023';
  end if;

  return coalesce(v_out, '[]'::jsonb);
end;
$$;
revoke all on function public.report_usage(text, timestamptz, timestamptz, jsonb) from public, anon, authenticated;
grant execute on function public.report_usage(text, timestamptz, timestamptz, jsonb) to service_role;
