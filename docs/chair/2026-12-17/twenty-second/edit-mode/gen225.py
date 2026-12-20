"""Builds supabase/migrations/225_edit_mode_shared_copy.sql from the current bodies, verbatim but for named swaps."""
import re, sys
M = 'supabase/migrations/'

def body(fname, head, end='\n$$;'):
    txt = open(M + fname).read()
    starts = [m.start() for m in re.finditer(re.escape(head), txt)]
    assert starts, (fname, head)
    s = starts[-1]
    e = txt.index(end, s) + len(end)
    return txt[s:e]

def swap(text, old, new, n=1):
    c = text.count(old)
    assert c == n, (old, c)
    return text.replace(old, new)

SHARED = "from public.settlements s0\n  cross join lateral public._shared_row(s0) s"

# the listed read (223)
gd = body('223_gallery_maker_picture.sql', 'create function public.get_gallery_dossier(dossier_slug text)')
gd = swap(gd, "  maker_avatar text\n)", "  maker_avatar text,\n  pressed boolean\n)")
gd = swap(gd, "         then ap.avatar_key::text || '/' || substring(ap.avatar_url from '([0-9a-f]{16}\\.webp)$') end as maker_avatar\n",
          "         then ap.avatar_key::text || '/' || substring(ap.avatar_url from '([0-9a-f]{16}\\.webp)$') end as maker_avatar,\n"
          "    -- (B1, EDIT MODE 10) whether the copy served was taken under the new rules (a press, or a share that began); false for a copy from before\n"
          "    (s.shared_copy -> 'pressed') is not distinct from 'true'::jsonb as pressed\n")
gd = swap(gd, "    select public._gallery_veil_fields(srv.data, base.j, hides.o, false) as data,",
          "    -- 225: what the copy's hides or the hides as they stand now hide is not sent (protective changes act at once)\n"
          "    -- 225 (S2 (b)): a secret served by its own eye while the switch says Yes\n"
          "    select public._shared_veil_now(public._secrets_by_eye(public._gallery_veil_fields(srv.data, base.j, hides.o, false), base.j, s, false), base.j,\n"
          "             case when s.gallery_share_dm then null else base.j end, s) as data,")
gd = swap(gd, "then jsonb_set(srv.ov, '{$veil,snapshot}', public._gallery_veil_fields(srv.ov #> '{$veil,snapshot}', null, hides.o, true))",
          "then jsonb_set(srv.ov, '{$veil,snapshot}', public._shared_veil_frozen(\n"
          "                       public._gallery_veil_fields(srv.ov #> '{$veil,snapshot}', null, hides.o, true),\n"
          "                       case when s.gallery_share_dm then null else base.j end, srv.data, s)) -- 225: the copy's own hides once more")
gd = swap(gd, "    public._gallery_unseen_veil_addresses(fin.ov, case when s.gallery_share_dm then null else base.j end, fin.data),\n",
          "    -- 225 (E1 card by card): no address that reaches readers names a closed card that is not sent\n"
          "    public._closed_addresses_cut(public._gallery_unseen_veil_addresses(fin.ov, case when s.gallery_share_dm then null else base.j end, fin.data),\n"
          "      public._closed_cards(s), fin.data),\n")
gd = swap(gd, "    public._gallery_public_chronicle_json(s.campaign_state -> 'eventLog', case when s.gallery_share_dm then null else base.j end) as chronicle,\n",
          "    -- 225 (EDIT MODE 13; EDIT MODE 14, THE CHRONICLE WIDENED): the chronicle drops each line naming a house the cut removes, over the\n"
          "    -- served record and the narrated copy where the share is narrated\n"
          "    public._closed_chronicle_cut(public._gallery_public_chronicle_json(s.campaign_state -> 'eventLog', case when s.gallery_share_dm then null else base.j end),\n"
          "      jsonb_build_array(s.data, base.j), public._closed_cards(s)) as chronicle,\n")
gd = swap(gd, "  from public.settlements s\n  join public._gallery_public_tile_rows()", "  " + SHARED + "\n  join public._gallery_public_tile_rows()")
gd = swap(gd, "  where s.public_slug = dossier_slug\n    and s.is_public = true\n  limit 1;",
          "  where s.public_slug = dossier_slug\n    and s.is_public = true\n"
          "    and s0.public_slug = dossier_slug and s0.is_public -- 225 (3b): the row's own columns beside the laid ones, so a read of one row computes one row\n"
          "    and s0.shared_copy is not null -- 225: nothing is served before the first press\n  limit 1;")

# the players' read (217's _party_link_served, 215's get_unlisted_dossier)
pls = body('217_hidden_power_any_case.sql', 'create or replace function public._party_link_served(s public.settlements)')
pls = swap(pls, "  cross join lateral (select public._gallery_veil_fields(page.j, base.j,\n      public._gallery_veil_drawn(s.gallery_member_overrides, base.j, page.j, null), false) as j\n",
           "  -- 225: what the copy's hides or the hides as they stand now hide is not sent (protective changes act at once)\n"
           "  cross join lateral (select public._shared_veil_now(public._gallery_veil_fields(page.j, base.j,\n      public._gallery_veil_drawn(s.gallery_member_overrides, base.j, page.j, null), false), base.j, base.j, s) as j\n")
pls = swap(pls, "    'gallery_member_overrides', public._gallery_unseen_veil_addresses(\n      s.gallery_member_overrides #- '{$veil,snapshot}' #- '{$veil,at}' #- '{$veil,mode}', base.j, fin.j),\n",
           "    -- 225 (E1 card by card): no address that reaches readers names a closed card that is not sent\n"
           "    'gallery_member_overrides', public._closed_addresses_cut(public._gallery_unseen_veil_addresses(\n"
           "      s.gallery_member_overrides #- '{$veil,snapshot}' #- '{$veil,at}' #- '{$veil,mode}', base.j, fin.j), public._closed_cards(s), fin.j),\n")
gu = body('215_party_link_live_stamp.sql', 'create or replace function public.get_unlisted_dossier(p_slug text)')
gu = swap(gu, "  ) || public._party_link_served(s)\n  from public.settlements s\n",
          "  ) || public._party_link_served(s)\n  " + SHARED + "\n")
gu = swap(gu, "    'live', s.party_live\n  ) || public._party_link_served(s)",
          "    'live', s.party_live,\n    -- (B1, EDIT MODE 10) whether the copy served was taken under the new rules (a press, or a share that began); false for a copy from before\n    'pressed', (s.shared_copy -> 'pressed') is not distinct from 'true'::jsonb\n  ) || public._party_link_served(s)")
gu = swap(gu, "  where s.unlisted_slug = p_slug\n", "  where s.unlisted_slug = p_slug\n"
          "    and s0.unlisted_slug = p_slug -- 225 (3b): the row's own column beside the laid one, so a read of one row computes one row\n"
          "    and s0.shared_copy is not null -- 225: nothing is served before the first press\n")

# the players' stamp (215): it moves at a save as before (Y-4 point 5), at a press, and when a hide acts at once
st = body('215_party_link_live_stamp.sql', 'create or replace function public._party_live_stamp()')
st = swap(st, """    end if;
  end if;
  if v_move then""", """    end if;
  end if;
  -- 225: what the link serves is the copy, which a press writes, cut by the hides as they stand, which act at once: at a
  -- press or a hide, the copy laid over OLD and over NEW is compared. Outside the bounds, on what the link serves from OLD
  -- or NEW, nothing is compared.
  if not v_move and tg_op = 'UPDATE' and old.party_live and old.unlisted_slug is not distinct from new.unlisted_slug
     and (old.shared_copy is distinct from new.shared_copy or old.gallery_member_overrides is distinct from new.gallery_member_overrides)
     and public._party_live_within_bounds(public._party_live_base(public._shared_row(old)))
     and public._party_live_within_bounds(public._party_live_base(public._shared_row(new))) then
    begin
      v_move := public._party_link_served(public._shared_row(old)) is distinct from public._party_link_served(public._shared_row(new));
    exception when others then
      v_move := false; -- a caught error leaves the stamp; the press goes on
    end;
  end if;
  if v_move then""")

# the import read (217)
im = body('217_hidden_power_any_case.sql', 'create or replace function public.import_gallery_dossier(dossier_slug text)')
im = swap(im, "    public._gallery_veil_fields(imp.j, base.j,\n", "    -- 225: what the copy's hides or the hides as they stand now hide is not sent (protective changes act at once)\n    -- 225 (S2 (b)): a secret served by its own eye while the switch says Yes\n    public._shared_veil_now(public._secrets_by_eye(public._gallery_veil_fields(imp.j, base.j,\n")
im = swap(im, "      false) as data", "      false), base.j, s, true), base.j, case when s.gallery_share_dm then null else base.j end, s) as data")
im = swap(im, "  from public.settlements s\n  cross join lateral (", "  " + SHARED + "\n  cross join lateral (")
im = swap(im, "    and s.gallery_importable = true\n", "    and s.gallery_importable = true\n"
          "    and s0.public_slug = dossier_slug and s0.is_public -- 225 (3b): the row's own columns beside the laid ones, so a read of one row computes one row\n"
          "    and s0.shared_copy is not null -- 225: nothing is served before the first press\n")

# the tiles (217): the list and its filters read the copy
tr = body('217_hidden_power_any_case.sql', 'create or replace function public._gallery_public_tile_rows(')
tr = swap(tr, "  from public.settlements s\n  -- the columns cut", "  " + SHARED.replace("_shared_row(s0)", "_shared_row(s0, false)") + " -- the tiles read no hide\n  -- the columns cut")
tr = swap(tr, "as $$\n  select\n    s.id,\n", "as $$\n  select\n    s0.id as id, -- 225 (3b): the row's own id, which a reader's join reaches by its index\n")
tr = swap(tr, "  where s.is_public = true;", "  where s.is_public = true\n    and s0.shared_copy is not null; -- 225: nothing is listed before the first press")

# the shared campaign map's member read (217): E1 card by card reaches it, though the map's own work is tabled (the chair's
# ruling by message, D.4): a closed card of a member is sent as on every other read
mp = body('217_hidden_power_any_case.sql', 'create or replace function public.get_gallery_map(p_slug text)', end='\nend $$;')
mp = swap(mp, "                     then public._gallery_public_chronicle_json(s.campaign_state -> 'eventLog', s.data) else '[]'::jsonb end\n",
          "                     -- 225 (EDIT MODE 13): the chronicle drops each line naming a house the cut removes, by the page's own rule\n"
          "                     then public._closed_chronicle_cut(public._gallery_public_chronicle_json(s.campaign_state -> 'eventLog', s.data), s.data, public._closed_cards(s)) else '[]'::jsonb end\n")
mp = swap(mp, "      'settlement',  (select public._gallery_veil_fields(p.j, s.data, public._gallery_veil_drawn(s.gallery_member_overrides, s.data, p.j, null), false)\n",
          "      -- 225 (E1 card by card): a closed card is sent by its name alone, as on every read\n"
          "      -- (5) (EDIT MODE 16) the gone houses laid for the cut alone, which takes them off\n"
          "      'settlement',  (select public._closed_cards_cut(public._gallery_veil_fields(p.j, s.data, public._gallery_veil_drawn(s.gallery_member_overrides, s.data, p.j, null), false) || jsonb_build_object('goneInstitutions', public._gone_houses(s)), public._closed_cards(s))\n")

# the summaries read (222): the Sharing fields come from the copy (Y-7 point 6)
gs = body('222_share_one_way.sql', 'create or replace function public.get_gallery_summaries(p_slugs text[])')
gs = swap(gs, "    from public.settlements s\n   where s.public_slug = any (p_slugs[1:200])\n     and s.is_public = true;",
          "    " + SHARED.replace("_shared_row(s0)", "_shared_row(s0, false)") + "\n   where s.public_slug = any (p_slugs[1:200])\n"
          "     and s.is_public = true\n     and s0.shared_copy is not null; -- 225: the summary as it stood at the press")

# L5 (the chair's message of 20:44 UTC): a locked town begins no share and changes no way of sharing; a share can always be ended.
# The three that begin or change are their last writers' bodies, changed by the test alone (the refusal a town not found gives).
TEST = " and access_state = 'active'"
pb = body('222_share_one_way.sql', 'create or replace function public.publish_settlement(target_id uuid)')
pb = swap(pb, "where id = target_id and user_id = auth.uid();\n  if not found then", "where id = target_id and user_id = auth.uid()" + TEST + ";\n  if not found then")
su = body('222_share_one_way.sql', 'create or replace function public.share_settlement_unlisted(target_id uuid)')
su = swap(su, "where id = target_id and user_id = auth.uid();\n  if owns is null", "where id = target_id and user_id = auth.uid()" + TEST + ";\n  if owns is null")
ro = body('209_party_link_independent_idempotent_veiled.sql', 'create or replace function public.rotate_settlement_unlisted_slug(target_id uuid)')
ro = swap(ro, "where id = target_id and user_id = auth.uid();\n  if has_link is null", "where id = target_id and user_id = auth.uid()" + TEST + ";\n  if has_link is null")

head = open('docs/chair/2026-12-17/twenty-second/edit-mode/head225.sql').read()
# (the chair's ruling of 22:54 UTC, the stamped join) the catalogue's names with their ids, from the simulator's own functions
import subprocess
cat = subprocess.run(['node', 'docs/chair/2026-12-17/twenty-second/edit-mode/catalogIds.mjs'], capture_output=True, text=True, check=True).stdout
assert cat.count('),') > 200, 'the catalogue is read'
head = swap(head, '/*@CATALOG_NAMES@*/', cat)
# (EDIT MODE 14, THE CHRONICLE WIDENED) the page's own letter folding, from the page's own runtime
fold = subprocess.run(['node', 'docs/chair/2026-12-17/twenty-second/edit-mode/pageFold.mjs'], capture_output=True, text=True, check=True).stdout
assert len(fold) > 2000, 'the folding is read'
head = swap(head, '/*@PAGE_FOLD@*/', fold)
# ((B), EDIT MODE 15) every form the page prints for a house of a name, from the page's own functions
forms = subprocess.run(['node', 'docs/chair/2026-12-17/twenty-second/edit-mode/pageForms.mjs'], capture_output=True, text=True, check=True).stdout
assert forms.count('array[') > 50, 'the forms are read'
head = swap(head, '/*@PAGE_FORMS@*/', forms)
# ((c1), EDIT MODE 17) the table the chair's ruling names, from the corpus itself
fixl = subprocess.run(['node', 'docs/chair/2026-12-17/twenty-second/edit-mode/kindLines.mjs'], capture_output=True, text=True, check=True).stdout
assert fixl.count('),') >= 15, 'the lines are read'
head = swap(head, '/*@KIND_LINES@*/', fixl)
# (EDIT TABS 9) the clause's second table, from the same generator
spok = subprocess.run(['node', 'docs/chair/2026-12-17/twenty-second/edit-mode/kindLines.mjs', '--spoken'], capture_output=True, text=True, check=True).stdout
assert spok.startswith('array['), 'the spoken words are read'
head = swap(head, '/*@KIND_SPOKEN@*/', spok)
# (EDIT TABS 10) the kinds cut's former texts and the gate's markers, from the one list
import json
cut = json.loads(subprocess.run(['node', 'docs/chair/2026-12-17/twenty-second/edit-mode/kindLines.mjs', '--cut'], capture_output=True, text=True, check=True).stdout)
assert len(cut) == 6, 'the cut\'s placeholders are read'
for k, v in cut.items():
    head = swap(head, k, v)
tail = open('docs/chair/2026-12-17/twenty-second/edit-mode/tail225.sql').read()
out = head
out += "\n-- ── 5. the listed read: 223's body, through the copy, and the served edits ──────────────────────────────────────\n"
out += "drop function if exists public.get_gallery_dossier(text);\n\n" + gd + "\n\n"
out += "revoke execute on function public.get_gallery_dossier(text) from public;\ngrant execute on function public.get_gallery_dossier(text) to authenticated, anon;\n"
out += "\n-- ── 6. the players' read: 217's served record and 215's read, through the copy, and the served edits ──────────────\n"
out += pls + "\nrevoke all on function public._party_link_served(public.settlements) from public, anon, authenticated;\n\n"
out += gu + "\n\n"
out += "-- ── 7. the players' stamp: 215's writer, moved by a save as before, by a press and by a hide ──────────────────────────────────────\n"
out += st + "\nrevoke all on function public._party_live_stamp() from public, anon, authenticated;\n"
out += "\n-- ── 8. the import read: 217's body, through the copy ──────────────────────────────────────────────────────────\n"
out += im + "\n"
out += "\n-- ── 9. the tiles: 217's body, through the copy ────────────────────────────────────────────────────────────────\n"
out += tr + "\nrevoke execute on function public._gallery_public_tile_rows() from public, anon, authenticated;\n"
out += "\n-- ── 9a. the summaries read: 222's body, through the copy ──────────────────────────────────────────────────────\n"
out += gs + "\n"
out += "\n-- ── 9b. the shared campaign map's member read: 217's body, its closed cards cut ────────────────────────────────\n"
out += mp + "\n"
out += "\n-- ── 9c. L5: a locked town begins no share and changes no way of sharing; a share can always be ended ──────────────\n"
out += "-- 222's and 209's bodies, each changed by the test of the town's access alone; the three that end a share take none.\n"
out += pb + "\n\n" + su + "\n\n" + ro + "\n"
out += tail
out = out.replace(' \u2014 ', ': ')  # the copied comments' long dashes, as the record's rule asks
assert '\u2014' not in out
open(M + '225_edit_mode_shared_copy.sql', 'w').write(out)
print('ok', len(out))
