-- READS ONLY. THE STANDING CHECK: run it after this fix and after EVERY later deploy. EXPECT NO ROW.
-- A row is a function of schema public that a visitor or a signed-in user can execute although the register
-- (tests/security/functionGrantClasses.js) does not class it as theirs: a new server-only function that part B
-- did not close, or any later drift. A row is also any function the register lists as SIGNED_IN_ONLY (staff
-- call it signed in; migration 212 closes it to visitors) that a visitor can execute; and, by ANY name, every rule
-- for visitors or signed-in users that 212 closes: a write rule on a table pages write only through functions
-- (comments, seats, votes, reactions, the three report tables), an end-user update rule on support tickets, a
-- ticket insert rule that does not hold its owner test and a new ticket's staff-owned columns at their defaults
-- (or holds them inside an OR), and a read rule on storage.objects without the own-folder test (rules written FOR
-- ALL included; staff-only rules aside); and one row if the ticket number trigger is not in its 212 form.
-- GENERATED from the register; regenerate it when the register changes.
select regexp_replace(p.oid::regprocedure::text, '^public\.', '') as function,
       has_function_privilege('anon', p.oid, 'execute') as visitor_can_execute,
       has_function_privilege('authenticated', p.oid, 'execute') as signed_in_can_execute
  from pg_proc p join pg_namespace n on n.oid = p.pronamespace
 where n.nspname = 'public' and p.prorettype <> 'trigger'::regtype
   and not exists (select 1 from pg_depend d where d.objid = p.oid and d.deptype = 'e')
   and (has_function_privilege('anon', p.oid, 'execute') or has_function_privilege('authenticated', p.oid, 'execute'))
   and (regexp_replace(p.oid::regprocedure::text, '^public\.', '') not in (select sig from (values
    ('_civility_stem_hits(text)'),
    ('_civility_token_hits(text)'),
    ('_deity_chart_axes_valid(jsonb)'),
    ('_gallery_apply_member_overrides(jsonb,jsonb,jsonb,boolean,boolean,boolean)'),
    ('_gallery_dm_full_json(jsonb)'),
    ('_gallery_map_backdrop(jsonb)'),
    ('_gallery_npc_key(jsonb)'),
    ('_gallery_sanitize_public_json(jsonb,text[])'),
    ('_gallery_world_snapshot_is_safe(jsonb)'),
    ('_make_public_slug()'),
    ('_make_unlisted_slug()'),
    ('account_is_active(uuid)'),
    ('add_gallery_comment(uuid,text)'),
    ('admin_grant_credits(uuid,integer,text)'),
    ('admin_list_internal_notes(uuid)'),
    ('admin_list_warnings(uuid)'),
    ('admin_set_role(uuid,text)'),
    ('admin_support_messages(text,integer)'),
    ('admin_user_full(uuid,text)'),
    ('admin_user_summary(uuid)'),
    ('apply_create_route_command(uuid,text,uuid,uuid,timestamp with time zone,jsonb,jsonb,jsonb,jsonb,jsonb,jsonb,jsonb,jsonb,jsonb)'),
    ('apply_custom_content_command(uuid,text,text,jsonb)'),
    ('apply_cut_trade_route_command(uuid,text,uuid,timestamp with time zone,jsonb,jsonb,jsonb,jsonb,jsonb,jsonb,jsonb)'),
    ('apply_import_reconciliation_command(uuid,text,text,uuid,uuid,text,text,jsonb,jsonb)'),
    ('apply_reviewed_supply_chain_command(uuid,text,text,jsonb)'),
    ('assert_current_session()'),
    ('bump_map_import(text)'),
    ('bump_public_view(text,text)'),
    ('civility_blocked(text)'),
    ('civility_normalize(text)'),
    ('claim_current_session(text)'),
    ('compare_and_swap_campaign_content_binding(uuid,text,text,uuid,text,jsonb,jsonb)'),
    ('current_user_has_premium_access()'),
    ('current_user_has_role(text[])'),
    ('current_user_is_highest()'),
    ('current_user_is_privileged()'),
    ('current_user_is_support_or_higher()'),
    ('delete_gallery_comment(uuid)'),
    ('dismiss_operator_message(uuid)'),
    ('export_custom_content_archive(uuid)'),
    ('format_ticket_number(bigint)'),
    ('founder_buyback_enabled()'),
    ('founder_seats_taken()'),
    ('founder_transfer_enabled()'),
    ('founders_roll()'),
    ('free_narrative_available(uuid)'),
    ('gen_account_number()'),
    ('gen_external_name()'),
    ('get_ai_pricing()'),
    ('get_credit_balance(uuid)'),
    ('get_gallery_dossier(text)'),
    ('get_gallery_map(text)'),
    ('get_gallery_reaction_state(uuid)'),
    ('get_gallery_vote_state(uuid)'),
    ('get_my_email_preferences()'),
    ('get_my_operator_message(uuid)'),
    ('get_my_operator_service_export()'),
    ('get_my_operator_unread_count()'),
    ('get_my_security_question_ids()'),
    ('get_unlisted_dossier(text)'),
    ('get_unlisted_map(text)'),
    ('has_dossier_entitlement(uuid)'),
    ('has_role(uuid,text[])'),
    ('has_surveyor_entitlement()'),
    ('import_custom_content_archive(uuid,text,text,jsonb)'),
    ('import_gallery_dossier(text)'),
    ('import_gallery_map(text)'),
    ('is_allowed_email_category(text)'),
    ('is_allowed_security_question_id(text)'),
    ('is_current_session()'),
    ('list_curated_dossiers()'),
    ('list_featured_dossiers()'),
    ('list_featured_maps()'),
    ('list_founder_seats_public()'),
    ('list_gallery_comments(uuid)'),
    ('list_gallery_dossiers(integer,integer,text,text,jsonb,boolean)'),
    ('list_gallery_maps(integer,integer,text,text,jsonb)'),
    ('list_gallery_more_by_creator(text,integer)'),
    ('list_gallery_reports(text,integer)'),
    ('list_my_gallery_dossiers()'),
    ('list_my_operator_messages(integer,timestamp with time zone,uuid)'),
    ('list_my_tickets()'),
    ('list_my_unlisted_dossiers()'),
    ('list_my_unlisted_maps()'),
    ('list_open_report_targets()'),
    ('list_ticket_pool(text,integer)'),
    ('list_ticket_thread(uuid)'),
    ('mark_operator_message_read(uuid)'),
    ('mask_email(text)'),
    ('merge_neighbour_backlink(uuid,text,uuid,jsonb,jsonb)'),
    ('mutate_settlement_batch(uuid,jsonb,uuid[],jsonb)'),
    ('my_transfer_case_status()'),
    ('normalize_external_name(text)'),
    ('operator_message_class_for_template(text)'),
    ('persist_world_pulse_advance(uuid,jsonb,jsonb,bigint)'),
    ('profile_has_premium_access(uuid)'),
    ('publish_map(uuid,text,text,text[],boolean,text,text,boolean,jsonb,jsonb,text,jsonb)'),
    ('publish_settlement(uuid)'),
    ('reactivate_free_settlement(uuid)'),
    ('record_referral_intent(text)'),
    ('report_gallery_comment(uuid,text,text)'),
    ('report_gallery_dossier(uuid,text,text)'),
    ('report_gallery_map(uuid,text,text)'),
    ('resolve_gallery_report(uuid,text,text)'),
    ('resolve_report_target(text,uuid,text,text)'),
    ('revoke_map_unlisted(uuid)'),
    ('revoke_settlement_unlisted(uuid)'),
    ('rotate_map_unlisted_slug(uuid)'),
    ('rotate_settlement_unlisted_slug(uuid)'),
    ('set_auto_reload_settings(boolean,integer,integer,integer)'),
    ('set_curated(uuid,boolean,integer)'),
    ('set_featured(uuid,boolean,integer)'),
    ('set_featured_map(uuid,boolean,integer)'),
    ('set_founder_credit_listed(boolean)'),
    ('set_founder_display_optin(text,text)'),
    ('set_my_email_preference(uuid,text,boolean)'),
    ('set_my_security_answers(text,text,text,text)'),
    ('set_my_telemetry_consent(uuid,jsonb,text)'),
    ('share_map_unlisted(uuid)'),
    ('share_settlement_unlisted(uuid)'),
    ('spend_credits(text,text,text)'),
    ('surveyor_byok_clear(text)'),
    ('surveyor_byok_set(text,text)'),
    ('surveyor_byok_status(text)'),
    ('surveyor_price_estimates()'),
    ('surveyor_settings_get()'),
    ('surveyor_settings_set(jsonb)'),
    ('surveyor_stage_enabled(text)'),
    ('toggle_gallery_reaction(uuid,text)'),
    ('toggle_gallery_vote(uuid)'),
    ('unpublish_map(uuid)'),
    ('unpublish_settlement(uuid)'),
    ('update_display_name(text)'),
    ('update_external_name(text)'),
    ('update_profile_names(text,text,text)'),
    ('validate_redeem_code(text)'),
    ('welcome_credit_available(uuid)')
  ) as theirs(sig))
    or (has_function_privilege('anon', p.oid, 'execute')
        and regexp_replace(p.oid::regprocedure::text, '^public\.', '') in (select sig from (values
    ('set_curated(uuid,boolean,integer)'),
    ('set_featured(uuid,boolean,integer)'),
    ('set_featured_map(uuid,boolean,integer)')
  ) as signed_in_only(sig))))
union all
select 'rule ' || p.schemaname || '.' || p.tablename || ' [' || p.cmd || ']: ' || p.policyname, null::boolean, null::boolean
  from pg_policies p
 where p.roles && array['public', 'anon', 'authenticated']::name[]
   and (
     (p.schemaname = 'public' and p.tablename in ('gallery_comments', 'founder_seats', 'gallery_votes', 'gallery_reactions', 'gallery_reports', 'gallery_map_reports', 'gallery_comment_reports')
      and p.cmd in ('INSERT', 'UPDATE', 'DELETE', 'ALL') and not (coalesce(p.qual, p.with_check) ~ '^(public\.)?(current_user_is_support_or_higher|current_user_is_privileged|current_user_is_highest)\(\)$' and coalesce(p.with_check, p.qual) ~ '^(public\.)?(current_user_is_support_or_higher|current_user_is_privileged|current_user_is_highest)\(\)$'))
     or (p.schemaname = 'public' and p.tablename = 'support_messages' and p.cmd in ('UPDATE', 'DELETE', 'ALL') and not (coalesce(p.qual, p.with_check) ~ '^(public\.)?(current_user_is_support_or_higher|current_user_is_privileged|current_user_is_highest)\(\)$' and coalesce(p.with_check, p.qual) ~ '^(public\.)?(current_user_is_support_or_higher|current_user_is_privileged|current_user_is_highest)\(\)$'))
     or (p.schemaname = 'public' and p.tablename = 'support_messages' and p.cmd in ('INSERT', 'ALL')
         and (not (position('(auth.uid() = user_id)' in coalesce(p.with_check, p.qual, '')) > 0 and position('(status = ''new''::text)' in coalesce(p.with_check, p.qual, '')) > 0 and position('(priority = ''normal''::text)' in coalesce(p.with_check, p.qual, '')) > 0 and position('(assignee IS NULL)' in coalesce(p.with_check, p.qual, '')) > 0 and position('(linked_faq IS NULL)' in coalesce(p.with_check, p.qual, '')) > 0)
              or position(' OR ' in upper(coalesce(p.with_check, p.qual, ''))) > 0))
     or (p.schemaname = 'storage' and p.tablename = 'objects' and p.cmd in ('SELECT', 'ALL')
         and (position('(storage.foldername(name))[1] = (auth.uid())::text' in coalesce(p.qual, '')) = 0
              or position(' OR ' in upper(coalesce(p.qual, ''))) > 0)))
union all
select 'trigger public.support_messages: trg_support_ticket_number is not in its 212 form', null::boolean, null::boolean
 where to_regclass('public.support_messages') is not null and not exists (
   select 1 from pg_trigger t join pg_proc f on f.oid = t.tgfoid
    where t.tgrelid = to_regclass('public.support_messages') and t.tgname = 'trg_support_ticket_number'
      and not t.tgisinternal and t.tgenabled <> 'D' and f.proname = 'support_ticket_assign_number' and not f.prosecdef
      and position('if current_user in (''anon'', ''authenticated'') then' in f.prosrc) > 0
      and position('raise exception' in f.prosrc) > 0
      and position('raise exception' in f.prosrc) < position('nextval' in f.prosrc))
 order by 1;
