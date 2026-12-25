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
--   houses' lists, the services it offers, the lists of names, a quarter's landmarks. A ruler who lives by it is told for the power, and
--   every other person of it as one of a house kept back.
--   What each house gave in a crisis (powerStructure.crisisMoves) is told of nobody closed: a move of a house whose card is closed, and one
--   to or from a power that is hidden or whose card is closed, leaves the list, by the page's rule (crisisMovesUnsaid.js).
--   A note of the town's that rests on a power's share, what an old event left and the lines on the trade follow the powers the page shows (254's
--   _reader_face_notes, _reader_face_past, _reader_face_trade); with a power's card closed no such note is told (public._closed_notes_cut). The word on
--   public order, the safety line and the recent conflict name no hidden power (254's _reader_face_unnamed).
--
-- -- WHAT THIS DOES NOT DO
--   Every other sentence stands as it stood, byte for byte; a settlement that hides no power is read as before. The maker's own page and
--   the whole share are untouched. No table, column or stored row is touched, and no reader's grant.
--
-- @rollback: re-run 259's _closed_cards_cut(jsonb, text[], boolean); drop function public._closed_moves_cut(jsonb, jsonb, text[]), public._closed_notes_cut(jsonb, text[]); re-run
--   259's _reader_faced_row and 254's _reader_face_record and _reader_face_told; then drop function
--   public._reader_face(jsonb, jsonb, boolean); alter function public._reader_face_as_laid(jsonb, jsonb, boolean) rename to _reader_face; re-run
--   254's _reader_face_ids; then drop function public._reader_houses_unsaid(jsonb, text[]), public._reader_people_kept(jsonb),
--   public._reader_lives_by(jsonb, text[]), public._reader_holder_house_names(jsonb), public._reader_holder_houses(),
--   public._reader_rivals_unsaid(jsonb, jsonb), public._reader_moves_unsaid(jsonb, jsonb, jsonb, text[], boolean),
--   public._reader_crisis_powers(), public._reader_move_kinds(), public._reader_base_kind(jsonb), public._reader_row_kinds(jsonb),
--   public._reader_rival_notes().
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
      "Running close behind the merchants in a sustained dispute over who sets the terms for finished goods\\.",
      "Ahead of the merchant guilds in current influence: an unusual position they intend to hold\\.",
      "Ahead of the merchants in current influence: an unusual position they intend to hold\\.",
      "[^.:]+ ha(?:s|ve) more say(?: now)?: the noble families keep their titles, their land and their precedence, but the money has moved\\.",
      "The merchants have drawn ahead, and the noble families are using every law and every social tie they have to slow them down\\.",
      "The merchants have drawn level, and the noble families are using every law and every social tie they have to slow them down\\.",
      "The merchants are closing the gap, and the noble families are using every law and every social tie they have to slow them down\\.",
      "Still ahead of merchant interests in real influence, for now\\. They know the gap is narrowing and are arranging marriages accordingly\\.",
      "[^.!?]*[Mm]erchant [Gg]uilds[^.!?]*[.!?]"],
    "craft": ["The craft guilds currently carry more weight than they do, and the merchants are working to change that\\.",
      "The artisans currently carry more weight than they do, and the merchants are working to change that\\.",
      "The craft guilds are close behind, contesting every pricing and quality-standard decision they try to push through council\\.",
      "The artisans are close behind, contesting every pricing and quality-standard decision they try to push through council\\.",
      "The artisans are close behind, contesting every pricing and quality-standard decision they try to push through\\.",
      "The craft guilds are present but outpaced; merchants set prices, craft masters object, and merchants win more often than not\\.",
      "The artisans are present but outpaced; merchants set prices, craft masters object, and merchants win more often than not\\.",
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
      "They are roughly even with the military: the [^.]+ can arrest their people, and they can make every investigation costly\\.",
      "[^.!?]*[Mm]ilitary/[Gg]uard[^.!?]*[.!?]", "[^.!?]*[Mm]ilitary [Pp]arty[^.!?]*[.!?]"],
    "steward": ["The steward rules in the lord''s name, and the household is where that right comes from, but who signs what has become a tangle\\.",
      "The steward runs things day to day; the household gives the steward the right to\\. When a petitioner finds one of them more willing than the other, the line between them blurs\\.",
      "They hold more direct influence than the steward appointed to govern in their name, which raises questions about why the steward exists at all\\.",
      "The steward governs in name, but gives way to them more often than was ever intended\\.",
      "They and the steward both claim the same authority, so petitioners go to whichever is likelier to say yes\\.",
      "The steward and the household have worked out who does what, but they bargain it again whenever something important is at stake\\.",
      "Which one actually governs depends on the day and the question; each would say it does\\."],
    "crime": ["The guild is stronger than they are\\. They can only make arrests where it is safe to, and everyone knows it\\.",
      "The criminals are stronger than they are\\. They can only make arrests where it is safe to, and everyone knows it\\.",
      "They are stronger than the guild, enough to keep it down but not to stamp it out\\.",
      "They are stronger than the criminals, enough to keep them down but not to stamp them out\\.",
      "A slow war with the guild: arrests are made, the gangs rebuild, deals are struck and quietly broken\\.",
      "A slow war with the criminals: arrests are made, the gangs rebuild, deals are struck and quietly broken\\.",
      "The criminal network reaches further than the merchant guilds right now\\. Some merchants are paying for protection; others have become silent partners\\.",
      "The criminal network reaches further than the merchants right now\\. Some merchants are paying for protection; others have become silent partners\\.",
      "They tolerate the guild''s cut because fighting it costs more than paying it, and nobody says so aloud\\.",
      "They tolerate the criminals'' cut because fighting it costs more than paying it, and nobody says so aloud\\.",
      "The criminal network is stronger than they are\\. The clergy preach against it loudly, and few people listen\\.",
      "They denounce the guild from the pulpit; the guild gives openly to the poor and makes the denunciations look selective\\.",
      "They denounce the criminals from the pulpit; the criminals give openly to the poor and make the denunciations look selective\\."],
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

-- The kind a row is the base power of, by its whole name (data/basePowerNames.js, the new names and the old), any casing, with or without
-- "the"; else null. Two blocs are called as a base power is, but for their article.
create or replace function public._reader_base_kind(f jsonb)
returns text
language sql
immutable
set search_path = public, pg_temp
as $$
  select b.kind
    from (select public._gallery_fold_case(public._gallery_power_name(f)) as n offset 0) as x
    join (values ('merchant', array['merchants', 'merchant guilds']), ('craft', array['artisans', 'craft guilds']), ('religion', array['religion', 'religious authorities']),
                 ('arcane', array['arcane', 'mages', 'arcane orders']), ('military', array['military', 'military/guard', 'military party']), ('crime', array['organized crime', 'thieves'' guild']),
                 ('nobility', array['nobility', 'gentry', 'manor', 'noble houses', 'noble families', 'landed gentry', 'manor household'])) as b(kind, names)
      on regexp_replace(x.n, '^the +', '') = any(b.names)
   where x.n not in ('the noble houses', 'the landed gentry');
$$;
revoke all on function public._reader_base_kind(jsonb) from public, anon, authenticated;

-- -- 1b. what each house gave in a crisis, told of nobody closed ---------------------------------------------------------------
-- The kinds a move names a power by, as the rows here are read (the page's MOVE_KINDS), and the powers a crisis raises of its own, by every
-- name one is written with (its CRISIS_POWERS).
create or replace function public._reader_move_kinds()
returns jsonb
language sql
immutable
set search_path = public, pg_temp
as $$
  select '{"merchant": ["merchant"], "craft": ["craft"], "religious": ["religion"], "arcane": ["arcane"], "military": ["military"], "criminal": ["crime"], "noble": ["nobility", "steward"]}'::jsonb;
$$;
revoke all on function public._reader_move_kinds() from public, anon, authenticated;

create or replace function public._reader_crisis_powers()
returns jsonb
language sql
immutable
set search_path = public, pg_temp
as $$
  select '{"famine": ["Grain Holders", "The Grain Holders"],
    "indebted": ["Creditor''s Representative", "The Creditors"],
    "religious_conversion": ["New Faith Community", "The New Faith", "Reform Congregation", "The Breakaway Faith"],
    "mass_migration": ["Newcomers'' Settlement", "The Newcomers"],
    "slave_revolt": ["Revolt Leadership", "The Rebels"],
    "insurgency": ["People''s Council", "The People''s Cause", "Reform Movement", "Commons'' Reform Assembly", "The Commons for Reform", "Journeymen''s League", "Loyalist Noble Opposition", "Reform Stewards'' Coalition", "The Reforming Landholders"],
    "occupied": ["Occupation Authority", "The Occupiers"]}'::jsonb;
$$;
revoke all on function public._reader_crisis_powers() from public, anon, authenticated;

-- A move of a closed house (`houses`), and one to or from a closed power (`gone`: the rows), leaves; where another power of its kind is shown
-- (`shown`), the line is that power's. `seat`: a closed power that rules is one of them.
create or replace function public._reader_moves_unsaid(rec jsonb, gone jsonb, shown jsonb, houses text[], seat boolean)
returns jsonb
language plpgsql
immutable
set search_path = public, pg_temp
as $$
declare
  moves jsonb := rec #> '{powerStructure,crisisMoves}';
  kept jsonb;
  shut text[];
  rules boolean;
begin
  if jsonb_typeof(moves) is distinct from 'array' or (jsonb_array_length(gone) = 0 and cardinality(houses) = 0) then return rec; end if;
  shut := array(select distinct u.k from jsonb_array_elements(gone) as f(v) cross join lateral unnest(public._reader_row_kinds(f.v) || public._reader_base_kind(f.v)) as u(k)
                 where u.k is not null
                   and not exists (select 1 from jsonb_array_elements(shown) as o(v) cross join lateral (select public._reader_row_kinds(o.v) as l) as l
                                    where public._reader_base_kind(o.v) = u.k or (cardinality(l.l) = 1 and l.l[1] = u.k)));
  rules := seat and exists (select 1 from jsonb_array_elements(gone) as f(v) where (f.v -> 'isGoverning') = 'true'::jsonb);
  with named as (
    select x.is_gone, n.t from (select true as is_gone, g.v from jsonb_array_elements(gone) as g(v) union all select false, o.v from jsonb_array_elements(shown) as o(v)) as x
     cross join lateral (select public._gallery_power_name(x.v) as t
                         union all select e.v #>> '{}' from jsonb_array_elements(case when jsonb_typeof(x.v -> 'formerNames') = 'array' then x.v -> 'formerNames' else '[]'::jsonb end) as e(v)
                                    where jsonb_typeof(e.v) = 'string') as n
  ), other as ( -- a closed power that is no base power
    select exists (select 1 from jsonb_array_elements(gone) as g(v) where public._reader_base_kind(g.v) is null) as is_one
  )
  select coalesce(jsonb_agg(m.v order by m.n), '[]'::jsonb) into kept
    from jsonb_array_elements(moves) with ordinality as m(v, n)
   where jsonb_typeof(m.v) is distinct from 'object'
      or not (jsonb_typeof(m.v -> 'house') is distinct from 'string' or (m.v ->> 'house') = any(houses)
              or exists (select 1 from (values (m.v ->> 'to'), (m.v ->> 'from')) as s(k)
                          where case s.k when 'government' then rules
                                  -- a power a crisis raised may bear a name of its maker's: where no row has the crisis's own, a closed one that is no base power may be it
                                  when 'own' then exists (select 1 from named as p where p.is_gone and (public._reader_crisis_powers() -> (m.v ->> 'crisis')) ? p.t)
                                              or ((select o.is_one from other as o) and not exists (select 1 from named as p where not p.is_gone and (public._reader_crisis_powers() -> (m.v ->> 'crisis')) ? p.t))
                                  else exists (select 1 from jsonb_array_elements_text(coalesce(public._reader_move_kinds() -> s.k, '[]'::jsonb)) as w(k) where w.k = any(shut)) end));
  if kept = moves then return rec; end if;
  return case when kept = '[]'::jsonb then rec #- '{powerStructure,crisisMoves}' else jsonb_set(rec, '{powerStructure,crisisMoves}', kept) end;
end;
$$;
revoke all on function public._reader_moves_unsaid(jsonb, jsonb, jsonb, text[], boolean) from public, anon, authenticated;

-- What a closed card takes from the list. `was`: the record before its cards were cut; `closed`: the closed cards.
create or replace function public._closed_moves_cut(j jsonb, was jsonb, closed text[])
returns jsonb
language plpgsql
immutable
set search_path = public, pg_temp
as $$
declare
  powers jsonb;
  names text[];
begin
  if cardinality(closed) = 0 or jsonb_typeof(j #> '{powerStructure,crisisMoves}') is distinct from 'array' then return j; end if;
  names := array(select i.v ->> 'name' from jsonb_array_elements(case when jsonb_typeof(was -> 'institutions') = 'array' then was -> 'institutions' else '[]'::jsonb end) as i(v)
                  where jsonb_typeof(i.v) = 'object' and jsonb_typeof(i.v -> 'name') = 'string'
                 except select i.v ->> 'name' from jsonb_array_elements(case when jsonb_typeof(j -> 'institutions') = 'array' then j -> 'institutions' else '[]'::jsonb end) as i(v)
                  where jsonb_typeof(i.v) = 'object' and jsonb_typeof(i.v -> 'name') = 'string'
                    and not (('institution:' || coalesce(public._gallery_veil_card_id('institution', i.v), '')) = any(closed)));
  powers := case when jsonb_typeof(was #> '{powerStructure,factions}') = 'array' then was #> '{powerStructure,factions}' else '[]'::jsonb end;
  return (select public._reader_moves_unsaid(j, coalesce(jsonb_agg(f.v) filter (where f.shut), '[]'::jsonb), coalesce(jsonb_agg(f.v) filter (where not f.shut), '[]'::jsonb), names, true)
            from (select x.v, ('faction:' || coalesce(public._gallery_veil_card_id('faction', x.v), '')) = any(closed) as shut from jsonb_array_elements(powers) as x(v) where jsonb_typeof(x.v) = 'object') as f);
end;
$$;
revoke all on function public._closed_moves_cut(jsonb, jsonb, text[]) from public, anon, authenticated;

-- With any power's card closed no share is told, so no note that rests on one (crisisMovesUnsaid.js :: closedNotesCut).
create or replace function public._closed_notes_cut(j jsonb, closed text[])
returns jsonb
language sql
immutable
set search_path = public, pg_temp
as $$
  select case when jsonb_typeof(j -> 'coherenceNotes') = 'array' and exists (select 1 from unnest(closed) as c(a) where starts_with(c.a, 'faction:'))
              then jsonb_set(j, '{coherenceNotes}', (select coalesce(jsonb_agg(x.v order by x.n), '[]'::jsonb) from jsonb_array_elements(j -> 'coherenceNotes') with ordinality as x(v, n)
                     where not coalesce(jsonb_typeof(x.v) = 'object' and (x.v -> 'type') = '"power_economic"'::jsonb and (x.v -> 'tab') in ('"economics"'::jsonb, '"overview"'::jsonb), false))) else j end;
$$;
revoke all on function public._closed_notes_cut(jsonb, text[]) from public, anon, authenticated;

-- the cut every road runs (259's body), and after it the houses' moves and the town's notes
create or replace function public._closed_cards_cut(served jsonb, closed text[], placed boolean)
returns jsonb
language sql
immutable
set search_path = public, pg_temp
as $$
  select public._closed_notes_cut(public._closed_moves_cut(public._closed_texts_cut(public._closed_cards_cut_as_laid(served, closed, placed), served, closed), served, closed), closed); -- 260
$$;
revoke all on function public._closed_cards_cut(jsonb, text[], boolean) from public, anon, authenticated;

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
  gone record;
  shut text[];
  beside text[];
begin
  if jsonb_typeof(rec) is distinct from 'object' or jsonb_typeof(list) is distinct from 'array' then return rec; end if;
  names := array(select public._gallery_power_name(x.v) from unnest(array[list, held #> '{powerStructure,factions}']) as l(v)
                  cross join lateral jsonb_array_elements(case when jsonb_typeof(l.v) = 'array' then l.v else '[]'::jsonb end) as x(v)
                  where jsonb_typeof(x.v) = 'object' and (x.v -> 'hidden') = 'true'::jsonb);
  if cardinality(names) = 0 then return rec; end if;
  -- nor by a house's move in a crisis
  rec := (select public._reader_moves_unsaid(rec, coalesce(jsonb_agg(f.v) filter (where f.shut), '[]'::jsonb), coalesce(jsonb_agg(f.v) filter (where not f.shut), '[]'::jsonb), '{}'::text[], false)
            from (select x.v, coalesce((x.v -> 'hidden') = 'true'::jsonb or public._gallery_power_name(x.v) = any(names), false) as shut from jsonb_array_elements(list) as x(v) where jsonb_typeof(x.v) = 'object') as f);
  -- nor by an old event, a note or a line on the trade (254's _reader_face_past, _reader_face_notes, _reader_face_trade; the page's hiddenUnsaid)
  select public._gallery_door_spelt_names(coalesce(array_agg(n.v) filter (where n.v <> ''), '{}')), public._gallery_door_spelt_names(coalesce(array_agg(n.v) filter (where n.v <> '' and not r.seat), '{}')) into shut, beside
    from (select x.v, coalesce((x.v -> 'isGoverning') = 'true'::jsonb or (public._gallery_power_name(x.v) <> '' and public._gallery_power_name(x.v) = public._gallery_power_name(jsonb_build_object('faction', rec #> '{powerStructure,governingName}'))), false) as seat
            from jsonb_array_elements(list) as x(v) where jsonb_typeof(x.v) = 'object' and ((x.v -> 'hidden') = 'true'::jsonb or public._gallery_power_name(x.v) = any(names))) as r
   cross join lateral unnest(public._reader_power_names(r.v)) as n(v);
  for gone in select r.names, r.category, r.category = 'criminal' or r.names[1] ~* '^(?:the )?(?:organi[sz]ed crime|thieves[''\u2019] guild)$' as trade
                from (select public._reader_power_names(x.v) as names, lower(btrim(public._reader_face_str(x.v -> 'category')) collate "C") as category, x.n
                        from jsonb_array_elements(list) with ordinality as x(v, n) where jsonb_typeof(x.v) = 'object' and ((x.v -> 'hidden') = 'true'::jsonb or public._gallery_power_name(x.v) = any(names))) as r
               order by r.n loop
    rec := public._reader_face_past(rec, held, gone.names, gone.category, gone.trade);
    if gone.trade then rec := public._reader_face_trade(public._reader_face_notes(rec, held), held, false, shut); end if;
  end loop;
  rec := public._reader_face_unnamed(rec, shut, beside); -- nor by its name in the three lines that would break (the page's unnamed)
  kinds := array(select distinct u.k from jsonb_array_elements(list) as x(v) cross join lateral unnest(public._reader_row_kinds(x.v) || public._reader_base_kind(x.v)) as u(k)
                  where u.k is not null and jsonb_typeof(x.v) = 'object' and ((x.v -> 'hidden') = 'true'::jsonb or public._gallery_power_name(x.v) = any(names)));
  -- where the base power of the kind is itself shown, the line is that power's
  kinds := array(select u.k from unnest(kinds) as u(k)
                  where not exists (select 1 from jsonb_array_elements(list) as x(v)
                                     where jsonb_typeof(x.v) = 'object' and (x.v -> 'hidden') is distinct from 'true'::jsonb and not (coalesce(public._gallery_power_name(x.v), '') = any(names))
                                       and public._reader_base_kind(x.v) = u.k));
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

-- The names, folded, of the houses that would tell who holds the seat: the holder's own kind of government's, and one its maker renamed,
-- known by its catalogue's word.
create or replace function public._reader_holder_house_names(rec jsonb)
returns text[]
language plpgsql
immutable
set search_path = public, pg_temp
as $$
declare
  houses text[];
  slugs text[];
begin
  houses := array(select distinct h.v from unnest(coalesce((
      select public._reader_row_kinds(f.v) from jsonb_array_elements(case when jsonb_typeof(rec #> '{powerStructure,factions}') = 'array' then rec #> '{powerStructure,factions}' else '[]'::jsonb end) with ordinality as f(v, n)
       where jsonb_typeof(f.v) = 'object' and ((f.v -> 'isGoverning') = 'true'::jsonb or public._gallery_power_name(f.v) = public._gallery_power_name(jsonb_build_object('faction', rec #> '{powerStructure,governingName}')))
       order by ((f.v -> 'isGoverning') = 'true'::jsonb) is true desc, f.n limit 1), '{}'::text[])) as u(k)
     cross join lateral jsonb_array_elements_text(coalesce(public._reader_holder_houses() -> u.k, '[]'::jsonb)) as h(v));
  if cardinality(houses) = 0 then return houses; end if;
  slugs := array(select public._gallery_stable_part(x) from unnest(houses) as x);
  return array(select distinct public._gallery_fold_case(x.n) from (
    select unnest(houses) as n
    union all select i.v ->> 'name' from jsonb_array_elements(case when jsonb_typeof(rec -> 'institutions') = 'array' then rec -> 'institutions' else '[]'::jsonb end) as i(v)
     where jsonb_typeof(i.v) = 'object' and jsonb_typeof(i.v -> 'name') = 'string' and jsonb_typeof(i.v -> 'catalogId') = 'string' and (i.v ->> 'catalogId') = any(slugs)) as x);
end;
$$;
revoke all on function public._reader_holder_house_names(jsonb) from public, anon, authenticated;

-- Whether a person's card says they live by one of the houses.
create or replace function public._reader_lives_by(card jsonb, names text[])
returns boolean
language sql
immutable
set search_path = public, pg_temp
as $$
  select coalesce(jsonb_typeof(card) = 'object' and (card #> '{institution,kind}') = '"house"'::jsonb
                  and (public._gallery_fold_case(case when jsonb_typeof(card #> '{institution,key}') = 'string' then card #>> '{institution,key}' else '' end) = any(names)
                       or public._gallery_fold_case(case when jsonb_typeof(card #> '{institution,name}') = 'string' then card #>> '{institution,name}' else '' end) = any(names)), false);
$$;
revoke all on function public._reader_lives_by(jsonb, text[]) from public, anon, authenticated;

-- A veiled holder's record in which the people of those houses are told as a house kept back's are: so its ruler is told for the power, and no
-- other of them by the house. Laid before the face.
create or replace function public._reader_people_kept(rec jsonb)
returns jsonb
language plpgsql
immutable
set search_path = public, pg_temp
as $$
declare
  names text[];
begin
  if jsonb_typeof(rec -> 'npcs') is distinct from 'array' then return rec; end if;
  names := public._reader_holder_house_names(rec);
  if cardinality(names) = 0 or not exists (select 1 from jsonb_array_elements(rec -> 'npcs') as c(v) where public._reader_lives_by(c.v, names)) then return rec; end if;
  return jsonb_set(rec, '{npcs}', (select jsonb_agg(case when public._reader_lives_by(c.v, names) then jsonb_set(c.v, '{institution,veiled}', 'true'::jsonb) else c.v end order by c.n)
                                     from jsonb_array_elements(rec -> 'npcs') with ordinality as c(v, n)));
end;
$$;
revoke all on function public._reader_people_kept(jsonb) from public, anon, authenticated;

-- A faced record without those houses (`names`: of the record before its face): the lists of houses, the services they offer, the lists of
-- names, a quarter's landmarks.
create or replace function public._reader_houses_unsaid(rec jsonb, names text[])
returns jsonb
language plpgsql
immutable
set search_path = public, pg_temp
as $$
declare
  p text[];
  l jsonb;
begin
  if cardinality(names) = 0 or jsonb_typeof(rec) is distinct from 'object' then return rec; end if;
  for p in select array['institutions'] union all select array['goneInstitutions']
           union all select array['defenseProfile', 'institutions', b.key] from jsonb_object_keys(case when jsonb_typeof(rec #> '{defenseProfile,institutions}') = 'object' then rec #> '{defenseProfile,institutions}' else '{}'::jsonb end) as b(key)
           union all select array['availableServices', b.key] from jsonb_object_keys(case when jsonb_typeof(rec -> 'availableServices') = 'object' then rec -> 'availableServices' else '{}'::jsonb end) as b(key)
           union all select array['powerStructure', 'crisisMoves']
           union all select array['economicState', 'compound', 'inst', 'names'] union all select array['economicState', 'safetyProfile', 'compound', 'inst', 'names']
           union all select array['spatialLayout', 'quarters', (q.n - 1)::text, 'landmarks']
             from jsonb_array_elements(case when jsonb_typeof(rec #> '{spatialLayout,quarters}') = 'array' then rec #> '{spatialLayout,quarters}' else '[]'::jsonb end) with ordinality as q(v, n) loop
    continue when jsonb_typeof(rec #> p) is distinct from 'array';
    l := (select coalesce(jsonb_agg(i.v order by i.n), '[]'::jsonb) from jsonb_array_elements(rec #> p) with ordinality as i(v, n)
           cross join lateral (select case when jsonb_typeof(i.v) = 'object' then i.v -> case p[1] when 'availableServices' then 'institution' when 'powerStructure' then 'house' else 'name' end else i.v end as said) as s
           where not (jsonb_typeof(s.said) = 'string' and public._gallery_fold_case(s.said #>> '{}') = any(names)) or s.said is null);
    if l is distinct from (rec #> p) then rec := case when p[1] = 'powerStructure' and l = '[]'::jsonb then rec #- p else jsonb_set(rec, p, l) end; end if;
  end loop;
  return rec;
end;
$$;
revoke all on function public._reader_houses_unsaid(jsonb, text[]) from public, anon, authenticated;

-- 254's face, its body as it stands under a second name, asked of the record with those people marked
do $do$
begin
  if to_regprocedure('public._reader_face_as_laid(jsonb, jsonb, boolean)') is null then
    alter function public._reader_face(jsonb, jsonb, boolean) rename to _reader_face_as_laid;
  end if;
end;
$do$;

create or replace function public._reader_face(rec jsonb, held jsonb default null, cards boolean default true)
returns jsonb
language sql
immutable
set search_path = public, pg_temp
as $$
  select public._reader_face_as_laid(public._reader_people_kept(rec), held, cards);
$$;
revoke all on function public._reader_face(jsonb, jsonb, boolean) from public, anon, authenticated;

-- the ids the face tells anew (254's body, the lines marked 260): a person of those houses whose id names the house has a kept-back person's
create or replace function public._reader_face_ids(rec jsonb, h jsonb, ruler_id text)
returns jsonb
language plpgsql
immutable
set search_path = public, pg_temp
as $$
declare
  housed boolean;
  every text[];
  kept_names text[] := public._reader_holder_house_names(rec); -- 260
  kept jsonb; -- 260
  parts text[] := public._reader_face_parts(h);
  -- a house's id is told where its name is: a house of an ordinary word keeps both
  houses text[] := array(select p.v from unnest(parts) with ordinality as p(v, n)
                          where exists (select 1 from jsonb_array_elements_text(h -> 'names') as x(n) where public._reader_face_word(x.n) is null and public._gallery_stable_part(x.n) = p.v) order by p.n);
  slug text := public._gallery_stable_part(h ->> 'power');
  taken text[];
  out jsonb := '{}'::jsonb;
  i text;
  nxt text;
  free text;
  n integer;
begin
  housed := coalesce((select public._reader_face_housed(c.v, h) from jsonb_array_elements(case when jsonb_typeof(rec -> 'npcs') = 'array' then rec -> 'npcs' else '[]'::jsonb end) with ordinality as c(v, n)
                       where jsonb_typeof(c.v) = 'object' and (c.v -> 'id') = to_jsonb(ruler_id) order by c.n limit 1), false);
  every := array(select distinct q.v #>> '{}' from (select jsonb_path_query(rec, 'strict $.**.id') as v union all select jsonb_path_query(rec, 'strict $.**.campaignEventId')) as q
                  where jsonb_typeof(q.v) = 'string' and (q.v #>> '{}') <> '');
  taken := every;
  -- 260: as people/cardVeil.js mints it, salted by the record's own seed; without a seed, an id that says nothing
  kept := (select coalesce(jsonb_object_agg(x.id, case when jsonb_typeof(rec -> '_seed') = 'string' and (rec ->> '_seed') <> ''
                                                       then 'npc_veiled_' || left(encode(sha256(convert_to((rec ->> '_seed') || '|' || x.slug, 'UTF8')), 'hex'), 16) else 'npc_veiled_0000000000000000' end), '{}'::jsonb)
             from (select c.v ->> 'id' as id, public._gallery_stable_part(coalesce(nullif(c.v #>> '{institution,key}', ''), c.v #>> '{institution,name}')) as slug
                     from jsonb_array_elements(case when jsonb_typeof(rec -> 'npcs') = 'array' then rec -> 'npcs' else '[]'::jsonb end) as c(v)
                    where cardinality(kept_names) > 0 and public._reader_lives_by(c.v, kept_names) and jsonb_typeof(c.v -> 'id') = 'string') as x
            where x.id like 'npc\_%' and strpos(x.id, x.slug) > 0);
  foreach i in array array(select u.id from unnest(every) as u(id) order by (u.id = ruler_id) desc, u.id collate "C") loop
    if i = ruler_id and not housed then
      nxt := case when (h -> 'grid') = 'true'::jsonb then 'npc_seat' else 'npc_power_' || slug end;
    elsif kept ? i then nxt := kept ->> i; -- 260
    elsif i ~ '^(?:npc|faction\.)|faction_capture' then
      nxt := public._reader_face_id_told(i, parts, slug, (h -> 'crime') = 'true'::jsonb);
    elsif starts_with(i, 'institution.') then
      nxt := public._reader_face_id_told(i, houses, slug, true);
    else
      nxt := i;
    end if;
    continue when nxt = i;
    free := nxt;
    n := 2;
    while free = any(taken) and strpos(nxt, 'faction_capture') = 0 loop -- two captures of one season, told of one power, bear one id: what closes the one takes both lines
      free := nxt || '_' || n;
      n := n + 1;
    end loop;
    taken := taken || free;
    out := out || jsonb_build_object(i, free);
  end loop;
  -- a person's own tie is named by the person
  return out || coalesce((select jsonb_object_agg(e.i, 'tie_' || (out ->> substr(e.i, 5))) from unnest(every) as e(i)
                           where left(e.i, 4) = 'tie_' and out ? substr(e.i, 5)), '{}'::jsonb);
end;
$$;
revoke all on function public._reader_face_ids(jsonb, jsonb, text) from public, anon, authenticated;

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
                      then public._reader_houses_unsaid(face -> 'record', public._reader_holder_house_names(rec)) -- 260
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
