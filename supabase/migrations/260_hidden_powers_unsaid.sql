-- -----------------------------------------------------------------------------
-- 260_hidden_powers_unsaid.sql
--
-- A POWER ITS MAKER HIDES IS SPOKEN OF BY NO OTHER POWER'S LINE. Joins after 259.
--
-- WRITTEN 2026-12-22, APPLIED NOWHERE: the owner applies it by hand, in its place in the chain.
--
-- -- WHAT THIS DOES
--   A power's own row may hold a sentence that weighs it against another power. Where that other power is hidden, and no power of its
--   kind is shown, the sentence leaves the row on every road a reader takes, before anything else is laid on the record. One table
--   (public._reader_rival_notes) names each such sentence by the kind of power it speaks of; it is the page's own table
--   (src/domain/seat/readerFace.js :: RIVAL_NOTES), line for line.
--   Where the hidden power holds the seat, the house its own kind of government sits in (public._reader_holder_houses) leaves with it: the
--   houses' lists, the services it offers, the lists of names; a person of that house is told as one of a house kept back.
--
-- -- WHAT THIS DOES NOT DO
--   Every other sentence stands as it stood, byte for byte; a settlement that hides no power is read as before. The maker's own page and
--   the whole share are untouched. No table, column or stored row is touched, and no reader's grant.
--
-- @rollback: re-run 259's _reader_faced_row and 254's _reader_face_record and _reader_face_told; then drop function
--   public._reader_houses_unsaid(jsonb, text[]), public._reader_holder_houses(),
--   public._reader_rivals_unsaid(jsonb, jsonb), public._reader_row_kinds(jsonb), public._reader_rival_notes().
-- -----------------------------------------------------------------------------

set local lock_timeout = '5s';

-- -- 1. the sentences, by the kind of power each speaks of (a pattern both sides read alike) ---------------------------------
create or replace function public._reader_rival_notes()
returns jsonb
language sql
immutable
set search_path = public, pg_temp
as $$
  select '{
    "merchant": ["The merchants consistently outvote them on pricing and labour standards, so craft masters now win what they can by adding their own conditions to each deal\\.",
      "Running close behind the merchant guilds in a sustained dispute over who sets the terms for finished goods\\.",
      "Ahead of the merchant guilds in current influence: an unusual position they intend to hold\\.",
      "[^.:]+ ha(?:s|ve) more say(?: now)?: the noble families keep their titles, their land and their precedence, but the money has moved\\.",
      "The merchants are closing the gap, and the noble families are using every law and every social tie they have to slow them down\\.",
      "Still ahead of merchant interests in real influence, for now\\. They know the gap is narrowing and are arranging marriages accordingly\\.",
      "[^.!?]*[Mm]erchant [Gg]uilds[^.!?]*[.!?]"],
    "craft": ["The craft guilds currently carry more weight than they do, and the merchants are working to change that\\.",
      "The craft guilds are close behind, contesting every pricing and quality-standard decision they try to push through council\\.",
      "The craft guilds are present but outpaced; merchants set prices, craft masters object, and merchants win more often than not\\.",
      "[^.!?]*[Cc]raft [Gg]uilds[^.!?]*[.!?]"],
    "religion": ["The clergy have more say in public affairs, so the arcane orders work around them and never challenge them openly\\.",
      "Ahead of the religious authorities in current influence, which they hold carefully: too much visible power invites accusations that they prefer to avoid\\.",
      "They and the religious authorities both keep people in line\\. The [^.]+ deals with bodies and the clergy with minds, and each wishes the other would keep quieter\\.",
      "[^.!?]*[Rr]eligious [Aa]uthorities[^.!?]*[.!?]"],
    "arcane": ["[^.]+ ha(?:s|ve) more say right now, and the clergy cannot accept it\\.",
      "The arcane orders are present but operate in the clergy''s shadow\\. Questions of what is sanctioned magic and what is heresy remain deliberately unresolved\\.",
      "[^.!?]*[Aa]rcane [Oo]rders[^.!?]*[.!?]"],
    "military": ["The [^.]+ is far stronger\\. They survive by bribing the lower ranks and making it costly to arrest the wrong people\\.",
      "They have more real pull than the military right now: officers on their payroll, and commanders who know better than to ask questions\\.",
      "They are roughly even with the military: the [^.]+ can arrest their people, and the guild can make every investigation costly\\.",
      "[^.!?]*[Mm]ilitary/[Gg]uard[^.!?]*[.!?]", "[^.!?]*[Mm]ilitary [Pp]arty[^.!?]*[.!?]"],
    "steward": ["The steward rules in the lord''s name, and the household is where that right comes from, but who signs what has become a tangle\\.",
      "The steward runs things day to day; the household gives the steward the right to\\. When a petitioner finds one of them more willing than the other, the line between them blurs\\.",
      "They hold more direct influence than the steward appointed to govern in their name, which raises questions about why the steward exists at all\\.",
      "The steward governs in name, but gives way to them more often than was ever intended\\.",
      "They and the steward both claim the same authority, so petitioners go to whichever is likelier to say yes\\.",
      "The steward and the household have worked out who does what, but they bargain it again whenever something important is at stake\\.",
      "Which one actually governs depends on the day and the question; each would say it does\\."],
    "crime": ["The guild is stronger than they are\\. They can only make arrests where it is safe to, and everyone knows it\\.",
      "They are stronger than the guild, enough to keep it down but not to stamp it out\\.",
      "A slow war with the guild: arrests are made, the gangs rebuild, deals are struck and quietly broken\\.",
      "The criminal network reaches further than the merchant guilds right now\\. Some merchants are paying for protection; others have become silent partners\\.",
      "They tolerate the guild''s cut because fighting it costs more than paying it, and nobody says so aloud\\.",
      "The criminal network is stronger than they are\\. The clergy preach against it loudly, and few people listen\\.",
      "They denounce the guild from the pulpit; the guild gives openly to the poor and makes the denunciations look selective\\."],
    "nobility": ["[^.!?]*[Nn]oble [Hh]ouses[^.!?]*[.!?]", "[^.!?]*[Nn]oble [Ff]amilies[^.!?]*[.!?]", "[^.!?]*[Ll]anded [Gg]entry[^.!?]*[.!?]", "[^.!?]*[Mm]anor [Hh]ousehold[^.!?]*[.!?]"]
  }'::jsonb;
$$;
revoke all on function public._reader_rival_notes() from public, anon, authenticated;

-- The kinds a power's row may be of: one, or, for a power of trade whose names say neither, both.
create or replace function public._reader_row_kinds(f jsonb)
returns text[]
language sql
immutable
set search_path = public, pg_temp
as $$
  select case x.c when 'religious' then array['religion'] when 'military' then array['military'] when 'magic' then array['arcane'] when 'criminal' then array['crime']
              when 'economy' then case when x.n ~* 'craft|artisan|artific|maker|journeym' then array['craft'] when x.n ~* 'merchant|trad|commerc|market|factor|ledger|credit|supplier|revenue|tribute|grain' then array['merchant'] else array['craft', 'merchant'] end
              else case when x.n ~* 'steward|appointee' then array['steward'] when x.c = 'noble' then array['nobility'] else '{}'::text[] end end
    from (select lower(btrim(case when jsonb_typeof(f -> 'category') = 'string' then f ->> 'category' else '' end)) as c,
                 concat_ws(' | ', case when jsonb_typeof(f -> 'faction') = 'string' then f ->> 'faction' end, case when jsonb_typeof(f -> 'name') = 'string' then f ->> 'name' end,
                   (select string_agg(e.v #>> '{}', ' | ' order by e.n) from jsonb_array_elements(case when jsonb_typeof(f -> 'formerNames') = 'array' then f -> 'formerNames' else '[]'::jsonb end) with ordinality as e(v, n)
                     where jsonb_typeof(e.v) = 'string')) as n offset 0) as x;
$$;
revoke all on function public._reader_row_kinds(jsonb) from public, anon, authenticated;

-- -- 2. a record whose powers' lines speak of no hidden one (`held`: the settlement an older copy was told from) ---------------
create or replace function public._reader_rivals_unsaid(rec jsonb, held jsonb default null)
returns jsonb
language plpgsql
immutable
set search_path = public, pg_temp
as $$
declare
  list jsonb := rec #> '{powerStructure,factions}';
  names text[];
  kinds text[];
  note text;
  f jsonb;
  k text;
  t text;
  n integer;
begin
  if jsonb_typeof(rec) is distinct from 'object' or jsonb_typeof(list) is distinct from 'array' then return rec; end if;
  names := array(select public._gallery_power_name(x.v) from unnest(array[list, held #> '{powerStructure,factions}']) as l(v)
                  cross join lateral jsonb_array_elements(case when jsonb_typeof(l.v) = 'array' then l.v else '[]'::jsonb end) as x(v)
                  where jsonb_typeof(x.v) = 'object' and (x.v -> 'hidden') = 'true'::jsonb);
  if cardinality(names) = 0 then return rec; end if;
  kinds := array(select distinct u.k from jsonb_array_elements(list) as x(v) cross join lateral unnest(public._reader_row_kinds(x.v)) as u(k)
                  where jsonb_typeof(x.v) = 'object' and ((x.v -> 'hidden') = 'true'::jsonb or public._gallery_power_name(x.v) = any(names)));
  -- a kind the page shows another power of is that power's
  kinds := array(select u.k from unnest(kinds) as u(k)
                  where not exists (select 1 from jsonb_array_elements(list) as x(v)
                                     where jsonb_typeof(x.v) = 'object' and (x.v -> 'hidden') is distinct from 'true'::jsonb and not (coalesce(public._gallery_power_name(x.v), '') = any(names))
                                       and public._reader_row_kinds(x.v) = array[u.k]));
  if cardinality(kinds) = 0 then return rec; end if;
  for n in 0 .. jsonb_array_length(list) - 1 loop
    f := list -> n;
    continue when jsonb_typeof(f) is distinct from 'object';
    foreach k in array array['desc', 'description'] loop
      continue when jsonb_typeof(f -> k) is distinct from 'string';
      t := f ->> k;
      for note in select x.v from unnest(kinds) as u(k) cross join lateral jsonb_array_elements_text(public._reader_rival_notes() -> u.k) as x(v) loop
        t := regexp_replace(regexp_replace(t, '^' || note || '(?: |$)', ''), ' ' || note || '(?= |$)', '', 'g'); -- where it opens the row first
      end loop;
      if t is distinct from (f ->> k) then rec := jsonb_set(rec, array['powerStructure', 'factions', n::text, k], to_jsonb(t)); end if;
    end loop;
  end loop;
  return rec;
end;
$$;
revoke all on function public._reader_rivals_unsaid(jsonb, jsonb) from public, anon, authenticated;

-- -- 2b. the houses of a holder's own kind of government (data/governmentGrid.js :: GOVERNMENT_HOUSES), and a faced record without them -------
create or replace function public._reader_holder_houses()
returns jsonb
language sql
immutable
set search_path = public, pg_temp
as $$
  select '{"merchant": ["Merchant oligarchy"], "craft": ["Guild governance", "Guild consortium"], "nobility": ["Lord''s steward", "Lord''s appointee", "Noble governor", "Royal seat"], "steward": ["Lord''s steward", "Lord''s appointee", "Noble governor", "Royal seat"]}'::jsonb;
$$;
revoke all on function public._reader_holder_houses() from public, anon, authenticated;

create or replace function public._reader_houses_unsaid(rec jsonb, kinds text[])
returns jsonb
language plpgsql
immutable
set search_path = public, pg_temp
as $$
declare
  houses text[] := array(select distinct x.v from unnest(kinds) as u(k) cross join lateral jsonb_array_elements_text(coalesce(public._reader_holder_houses() -> u.k, '[]'::jsonb)) as x(v));
  slugs text[] := array(select btrim(regexp_replace(lower(x), '[^a-z0-9]+', '_', 'g'), '_') from unnest(houses) as x);
  names text[];
  p text[];
begin
  if cardinality(houses) = 0 or jsonb_typeof(rec) is distinct from 'object' then return rec; end if;
  -- a house its maker renamed is known by its catalogue's word
  names := houses || array(select i.v ->> 'name' from jsonb_array_elements(case when jsonb_typeof(rec -> 'institutions') = 'array' then rec -> 'institutions' else '[]'::jsonb end) as i(v)
                            where jsonb_typeof(i.v) = 'object' and jsonb_typeof(i.v -> 'name') = 'string' and jsonb_typeof(i.v -> 'catalogId') = 'string' and (i.v ->> 'catalogId') = any(slugs));
  for p in select array['institutions'] union all select array['goneInstitutions']
           union all select array['defenseProfile', 'institutions', b.key] from jsonb_object_keys(case when jsonb_typeof(rec #> '{defenseProfile,institutions}') = 'object' then rec #> '{defenseProfile,institutions}' else '{}'::jsonb end) as b(key)
           union all select array['availableServices', b.key] from jsonb_object_keys(case when jsonb_typeof(rec -> 'availableServices') = 'object' then rec -> 'availableServices' else '{}'::jsonb end) as b(key)
           union all select array['economicState', 'compound', 'inst', 'names'] union all select array['economicState', 'safetyProfile', 'compound', 'inst', 'names'] loop
    continue when jsonb_typeof(rec #> p) is distinct from 'array'
      or not exists (select 1 from jsonb_array_elements(rec #> p) as i(v) where coalesce(case when jsonb_typeof(i.v) = 'string' then i.v #>> '{}' when p[1] = 'availableServices' then i.v ->> 'institution' else i.v ->> 'name' end = any(names), false));
    rec := jsonb_set(rec, p, (select coalesce(jsonb_agg(i.v order by i.n), '[]'::jsonb) from jsonb_array_elements(rec #> p) with ordinality as i(v, n)
                               where not coalesce(case when jsonb_typeof(i.v) = 'string' then i.v #>> '{}' when p[1] = 'availableServices' then i.v ->> 'institution' else i.v ->> 'name' end = any(names), false)));
  end loop;
  if jsonb_typeof(rec -> 'npcs') = 'array' then
    rec := jsonb_set(rec, '{npcs}', (
      select coalesce(jsonb_agg(case when jsonb_typeof(c.v) = 'object' and jsonb_typeof(c.v -> 'institution') = 'object' and (c.v #>> '{institution,kind}') = 'house'
                                          and ((c.v #>> '{institution,key}') = any(names) or (c.v #>> '{institution,name}') = any(names))
                                     then jsonb_set(c.v, '{institution,veiled}', 'true'::jsonb) else c.v end order by c.n), '[]'::jsonb)
        from jsonb_array_elements(rec -> 'npcs') with ordinality as c(v, n)));
  end if;
  return rec;
end;
$$;
revoke all on function public._reader_houses_unsaid(jsonb, text[]) from public, anon, authenticated;

-- 254's telling of a record on its face, and after it the houses that would tell the holder
create or replace function public._reader_face_told(rec jsonb, face jsonb)
returns jsonb
language sql
immutable
set search_path = public, pg_temp
as $$
  select case when jsonb_typeof(x.r #> '{powerStructure,seat}') = 'object'
              then jsonb_set(x.r, '{powerStructure,seat}', public._reader_seat(x.r #> '{powerStructure,seat}', x.r #> '{powerStructure,factions}', x.r #> '{powerStructure,governingName}'))
              else x.r end
    from (select case when jsonb_typeof(face -> 'record') = 'object' and jsonb_typeof(face -> 'holder') = 'object'
                      -- 260: the holder's row, as the face finds it
                      then public._reader_houses_unsaid(face -> 'record', coalesce((
                             select public._reader_row_kinds(f.v) from jsonb_array_elements(case when jsonb_typeof(rec #> '{powerStructure,factions}') = 'array' then rec #> '{powerStructure,factions}' else '[]'::jsonb end) with ordinality as f(v, n)
                              where jsonb_typeof(f.v) = 'object' and ((f.v -> 'isGoverning') = 'true'::jsonb or public._gallery_power_name(f.v) = public._gallery_power_name(jsonb_build_object('faction', rec #> '{powerStructure,governingName}')))
                              order by ((f.v -> 'isGoverning') = 'true'::jsonb) is true desc, f.n limit 1), '{}'::text[]))
                      else coalesce(face -> 'record', rec) end as r offset 0) as x;
$$;
revoke all on function public._reader_face_told(jsonb, jsonb) from public, anon, authenticated;

-- -- 3. where it is laid: before the face, on each record of a row (259's body, the lines marked 260), and on a record alone (254's) ------
create or replace function public._reader_faced_row(s public.settlements, always boolean)
returns public.settlements
language plpgsql
stable
set search_path = public, pg_temp
as $$
declare
  keys text[];
  was jsonb;
  copy_was jsonb := s.shared_copy -> 'data';
  now_was jsonb := s.shared_copy -> '$now_data';
  held jsonb;
  m jsonb;
  c jsonb;
begin
  keys := array(select distinct x.k from (select public._edit_part_key(v ->> 'part') as k
                                            from jsonb_array_elements(case when jsonb_typeof(s.dossier_edits) = 'array' then s.dossier_edits else '[]'::jsonb end
                                                                      || case when jsonb_typeof(s.shared_copy -> 'dossier_edits') = 'array' then s.shared_copy -> 'dossier_edits' else '[]'::jsonb end) as e(v)) as x
                 where x.k like 'item:%' and public._edit_parts() ? x.k);
  if not always and coalesce(s.gallery_share_dm, false) then
    return public._reader_faced_row_as_laid(s, always);
  end if;
  s.dossier_edits := public._seat_edits_cut(s.dossier_edits, s.data);
  if jsonb_typeof(s.shared_copy -> 'dossier_edits') = 'array' then
    s.shared_copy := jsonb_set(s.shared_copy, '{dossier_edits}', public._seat_edits_cut(s.shared_copy -> 'dossier_edits', copy_was));
  end if;
  -- 260: before the face is laid, no power's line speaks of one its maker hides
  held := s.data;
  s.data := public._reader_rivals_unsaid(s.data, null);
  if jsonb_typeof(s.ai_data -> 'aiSettlement') = 'object' then
    s.ai_data := jsonb_set(s.ai_data, '{aiSettlement}', public._reader_rivals_unsaid(s.ai_data -> 'aiSettlement', held));
  end if;
  if jsonb_typeof(s.gallery_member_overrides #> '{$veil,snapshot}') = 'object' then
    s.gallery_member_overrides := jsonb_set(s.gallery_member_overrides, '{$veil,snapshot}', public._reader_rivals_unsaid(s.gallery_member_overrides #> '{$veil,snapshot}', held));
  end if;
  if jsonb_typeof(copy_was) = 'object' then
    if jsonb_typeof(s.shared_copy #> '{ai_data,aiSettlement}') = 'object' then
      s.shared_copy := jsonb_set(s.shared_copy, '{ai_data,aiSettlement}', public._reader_rivals_unsaid(s.shared_copy #> '{ai_data,aiSettlement}', copy_was));
    end if;
    copy_was := public._reader_rivals_unsaid(copy_was, null);
    s.shared_copy := jsonb_set(s.shared_copy, '{data}', copy_was);
  end if;
  if jsonb_typeof(now_was) = 'object' then
    now_was := public._reader_rivals_unsaid(now_was, null);
    s.shared_copy := jsonb_set(s.shared_copy, array['$now_data'], now_was);
  end if;
  if jsonb_typeof(s.shared_copy #> '{gallery_member_overrides,$veil,snapshot}') = 'object' then
    s.shared_copy := jsonb_set(s.shared_copy, '{gallery_member_overrides,$veil,snapshot}', public._reader_rivals_unsaid(s.shared_copy #> '{gallery_member_overrides,$veil,snapshot}', held));
  end if;
  if cardinality(keys) = 0 then
    return public._reader_faced_row_as_laid(s, always);
  end if;
  if jsonb_typeof(s.data) is distinct from 'object' then return public._reader_faced_row_as_laid(s, always); end if;
  s.data := public._edit_marks(s.data, keys, true);
  if jsonb_typeof(copy_was) = 'object' then s.shared_copy := jsonb_set(s.shared_copy, '{data}', public._edit_marks(copy_was, keys, true)); end if;
  if jsonb_typeof(now_was) = 'object' then s.shared_copy := jsonb_set(s.shared_copy, array['$now_data'], public._edit_marks(now_was, keys, true)); end if;
  s := public._reader_faced_row_as_laid(s, always);
  m := public._edit_marks(s.data, keys, false);
  s.data := m -> 'record';
  if jsonb_typeof(s.dossier_edits) = 'array' then s.dossier_edits := public._edit_marks_moved(s.dossier_edits, m -> 'moved'); end if;
  if jsonb_typeof(copy_was) = 'object' then
    c := public._edit_marks(s.shared_copy -> 'data', keys, false);
    s.shared_copy := jsonb_set(s.shared_copy, '{data}', c -> 'record');
    if jsonb_typeof(s.shared_copy -> 'dossier_edits') = 'array' then
      s.shared_copy := jsonb_set(s.shared_copy, '{dossier_edits}', public._edit_marks_moved(s.shared_copy -> 'dossier_edits', c -> 'moved'));
    end if;
  end if;
  if jsonb_typeof(now_was) = 'object' then
    s.shared_copy := jsonb_set(s.shared_copy, array['$now_data'], public._edit_marks(s.shared_copy -> '$now_data', keys, false) -> 'record');
  end if;
  return s;
end;
$$;
revoke all on function public._reader_faced_row(public.settlements, boolean) from public, anon, authenticated;

create or replace function public._reader_face_record(rec jsonb, held jsonb default null)
returns jsonb
language sql
immutable
set search_path = public, pg_temp
as $$
  -- 260: the record its lines speak for first
  select public._reader_face_told(x.r, public._reader_face(x.r, held, false)) from (select public._reader_rivals_unsaid(rec, held) as r offset 0) as x;
$$;
revoke all on function public._reader_face_record(jsonb, jsonb) from public, anon, authenticated;
