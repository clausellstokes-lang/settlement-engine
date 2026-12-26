# Analytics Event Dictionary (generated)

<!-- GENERATED FILE — DO NOT EDIT BY HAND.
     Source of truth: src/lib/analyticsEvents.js (event spine) + the enrichment
     extractors (spatialUsage / constructionUsage / pulseFingerprint / spatialCanonizeUsage,
     run on fixtures for the prop keys). Regenerate: npm run gen:analytics-dictionary.
     Drift-guarded by tests/docs/analyticsDictionaryFreshness.test.js. -->

The machine-truth companion to the design narrative in
[analytics-event-taxonomy.md](./analytics-event-taxonomy.md) (triggers, questions,
instrumentation map live there — this file is the complete, current event surface).

**Contract:** every event name satisfies `^[a-z][a-z0-9_]{2,63}$`, is a frozen constant
in `src/lib/analyticsEvents.js`, and carries a class in the parallel `EVENT_CLASS` map.
Props are coarse by construction — enums, bands, counts, booleans, hashes; never names,
prose, seeds, or free text (the inverse-sanitizer discipline + server-side clamps).

- **EVENTS_REV:** 19
- **Events:** 122 total — 119 essential, 3 research
- **Research class** requires explicit opt-in (built + mirrored only under `research` consent, re-clamped server-side).
- **Enriched props** below are the actual top-level keys the bound extractor emits (code-derived); events built inline at the call site show `—` and are documented in the taxonomy.

## Minimum 4-event funnel

| Constant | Event | Class | Enriched props (code-derived) |
|---|---|---|---|
| `HOMEPAGE_VIEW` | `homepage_view` | essential | — |
| `ANONYMOUS_GENERATION_COMPLETED` | `anonymous_generation_completed` | essential | — |
| `SIGNUP_AFTER_ANON` | `signup_after_anon` | essential | — |
| `PAID_AFTER_ANON` | `paid_after_anon` | essential | — |

## Full schema

| Constant | Event | Class | Enriched props (code-derived) |
|---|---|---|---|
| `DOSSIER_PREVIEW_VIEWED` | `dossier_preview_viewed` | essential | — |
| `SIGNUP_COMPLETED` | `signup_completed` | essential | — |
| `PDF_EXPORT_CLICKED` | `pdf_export_clicked` | essential | — |
| `SINGLE_DOSSIER_PURCHASED` | `single_dossier_purchased` | essential | — |
| `PREMIUM_PURCHASED` | `premium_purchased` | essential | — |

## Critique-implementation expansion

| Constant | Event | Class | Enriched props (code-derived) |
|---|---|---|---|
| `WOW_REVEAL_SHOWN` | `wow_reveal_shown` | essential | — |
| `WOW_REVEAL_COMPLETED` | `wow_reveal_completed` | essential | — |
| `SAVE_BUTTON_CLICKED` | `save_button_clicked` | essential | — |
| `SAVE_SIGNUP_INTENT_OPENED` | `save_signup_intent_opened` | essential | — |
| `SAVE_SIGNUP_INTENT_FULFILLED` | `save_signup_intent_fulfilled` | essential | — |
| `PRICING_MOMENT_SHOWN` | `pricing_moment_shown` | essential | — |
| `PRICING_MOMENT_CLICKED` | `pricing_moment_clicked` | essential | — |
| `PRICING_MOMENT_DISMISSED` | `pricing_moment_dismissed` | essential | — |
| `WELCOME_CREDIT_GRANTED` | `welcome_credit_granted` | essential | — |
| `WELCOME_CREDIT_SPENT` | `welcome_credit_spent` | essential | — |
| `DOSSIER_GROUP_TAB_CLICKED` | `dossier_group_tab_clicked` | essential | — |
| `SIMULATION_DRAWER_OPENED` | `simulation_drawer_opened` | essential | — |
| `EDIT_PENDING_QUEUED` | `edit_pending_queued` | essential | — |
| `EDIT_CASCADE_PREVIEWED` | `edit_cascade_previewed` | essential | — |
| `EDIT_COMMITTED` | `edit_committed` | essential | — |
| `EDIT_REVERTED` | `edit_reverted` | essential | — |
| `MAP_ROUTES_MODE_ENTERED` | `map_routes_mode_entered` | essential | — |
| `MAP_DROP_PREVIEW_SHOWN` | `map_drop_preview_shown` | essential | — |
| `RETURN_VISIT_DETECTED` | `return_visit_detected` | essential | — |
| `WELCOME_BACK_OPEN_CLICKED` | `welcome_back_open_clicked` | essential | — |
| `FOUNDER_TILE_SHOWN` | `founder_tile_shown` | essential | — |
| `FOUNDER_TILE_CLICKED` | `founder_tile_clicked` | essential | — |
| `HELP_POPOVER_OPENED` | `help_popover_opened` | essential | — |
| `COMPENDIUM_SEARCH` | `compendium_search` | essential | — |

## v2 taxonomy: generation

| Constant | Event | Class | Enriched props (code-derived) |
|---|---|---|---|
| `GENERATION_STARTED` | `generation_started` | essential | — |
| `GENERATION_COMPLETED` | `generation_completed` | essential | `config_archetype` |
| `GENERATION_FAILED` | `generation_failed` | essential | — |
| `WIZARD_STEP_VIEWED` | `wizard_step_viewed` | essential | — |
| `WIZARD_ABANDONED` | `wizard_abandoned` | essential | — |
| `REGENERATION_TRIGGERED` | `regeneration_triggered` | essential | — |
| `GENERATION_MILESTONE` | `generation_milestone` | essential | — |

## v2: dossier reading

| Constant | Event | Class | Enriched props (code-derived) |
|---|---|---|---|
| `DOSSIER_TAB_VIEWED` | `dossier_tab_viewed` | essential | — |
| `DOSSIER_SECTION_DWELL` | `dossier_section_dwell` | essential | — |
| `DOSSIER_READ_SESSION_SUMMARY` | `dossier_read_session_summary` | essential | — |

## v2: editing

| Constant | Event | Class | Enriched props (code-derived) |
|---|---|---|---|
| `CANON_PHASE_CHANGED` | `canon_phase_changed` | essential | — |
| `EVENT_EDIT_APPLIED` | `event_edit_applied` | essential | — |

## v2: ai

| Constant | Event | Class | Enriched props (code-derived) |
|---|---|---|---|
| `AI_GENERATION_STARTED` | `ai_generation_started` | essential | `choice` |
| `AI_GENERATION_COMPLETED` | `ai_generation_completed` | essential | `choice` |
| `AI_GENERATION_FAILED` | `ai_generation_failed` | essential | `choice` |
| `AI_VERIFIER_REPORT` | `ai_verifier_report` | essential | — |
| `NARRATIVE_VIEW_TOGGLED` | `narrative_view_toggled` | essential | — |

## v2: campaign / world pulse

| Constant | Event | Class | Enriched props (code-derived) |
|---|---|---|---|
| `WORLD_PULSE_PREVIEWED` | `world_pulse_previewed` | essential | — |
| `WORLD_PULSE_ADVANCED` | `world_pulse_advanced` | essential | `auto_applied_count` · `auto_vs_proposal` · `candidate_count` · `corruption_event_count` · `effect_family_counts` · `events_applied_count` · `faction_capture_by_transition` · `faction_capture_transition_count` · `graduated_stressor_count` · `interval` · `migration_pop_band` · `mover_counts` · `movers_active` · `new_stressor_count` · `npc_corruption_by_kind` · `proposal_count` · `resolved_stressor_count` · `selected_count` · `sim_config` · `spatial_active` · `spatial_canon_version` · `tick_after` |
| `WORLD_PULSE_BLOCKED` | `world_pulse_blocked` | essential | — |
| `WORLD_CANONIZED` | `world_canonized` | essential | `cost_law_version` · `digest_bytes_band` · `geometry_version` · `has_sea_lanes` · `has_seasonal` · `has_teleport` · `is_recanonize` · `overlay_version` · `settlement_count` · `settlement_count_band` · `spatial` · `spatial_canon_version` · `tier_mix` · `topology_class` |
| `WORLD_PULSE_PROPOSAL_APPLIED` | `world_pulse_proposal_applied` | essential | `proposal_type` · `resolution` · `rule_family` · `severity_band` · `stressor_type` · `subject_kind` · `tier_direction` |
| `WORLD_PULSE_PROPOSAL_DISMISSED` | `world_pulse_proposal_dismissed` | essential | `proposal_type` · `resolution` · `rule_family` · `severity_band` · `stressor_type` · `subject_kind` · `tier_direction` |
| `PARTY_IMPACT_RECORDED` | `party_impact_recorded` | essential | `action_kind` · `magnitude_band` · `resulting_outcome_count` · `target_kind` |
| `WORLD_STRESSOR_TRANSITIONS` | `world_stressor_transitions` | research | `auto_births` · `births_by_type` · `escalations_by_type` · `interval` · `proposal_births` · `resolutions_by_type` · `spreads_by_type` · `tick` |
| `WIZARD_NEWS_PANEL_OPENED` | `wizard_news_panel_opened` | essential | — |
| `SIMULATION_RULES_UPDATED` | `simulation_rules_updated` | essential | — |
| `CHRONICLE_GENERATED` | `chronicle_generated` | essential | — |

## v2: regional graph

| Constant | Event | Class | Enriched props (code-derived) |
|---|---|---|---|
| `REGIONAL_CHANNEL_STATUS_CHANGED` | `regional_channel_status_changed` | essential | — |
| `REGIONAL_IMPACT_STATUS_CHANGED` | `regional_impact_status_changed` | essential | — |
| `REGIONAL_GRAPH_SNAPSHOT` | `regional_graph_snapshot` | research | — |
| `REGIONAL_ARC_EMERGED` | `regional_arc_emerged` | essential | — |
| `REGIONAL_PROPAGATION_APPLIED` | `regional_propagation_applied` | essential | — |
| `NEIGHBOUR_GENERATED` | `neighbour_generated` | essential | — |

## v2: map

| Constant | Event | Class | Enriched props (code-derived) |
|---|---|---|---|
| `MAP_OPENED` | `map_opened` | essential | — |
| `MAP_PLACEMENT_ADDED` | `map_placement_added` | essential | — |
| `MAP_PLACEMENT_REMOVED` | `map_placement_removed` | essential | — |
| `MAP_ROUTE_DRAWN` | `map_route_drawn` | essential | — |
| `MAP_SAVED` | `map_saved` | essential | — |
| `TOWN_MAP_LAYER_USED` | `town_map_layer_used` | essential | — |
| `LANDING_FUNNEL_USED` | `landing_funnel_used` | essential | — |

## v2: sharing / export

| Constant | Event | Class | Enriched props (code-derived) |
|---|---|---|---|
| `PDF_EXPORT_COMPLETED` | `pdf_export_completed` | essential | — |
| `FOUNDRY_EXPORT_COMPLETED` | `foundry_export_completed` | essential | — |
| `GALLERY_PUBLISHED` | `gallery_published` | essential | — |
| `GALLERY_UNPUBLISHED` | `gallery_unpublished` | essential | — |
| `GALLERY_ENGAGEMENT` | `gallery_engagement` | essential | — |
| `GALLERY_IMPORTED` | `gallery_imported` | essential | — |

## v2: library / revisit

| Constant | Event | Class | Enriched props (code-derived) |
|---|---|---|---|
| `SETTLEMENT_REOPENED` | `settlement_reopened` | essential | — |
| `SETTLEMENT_DELETED` | `settlement_deleted` | essential | — |
| `LIBRARY_VIEWED` | `library_viewed` | essential | — |
| `SESSION_STARTED` | `session_started` | essential | — |

## v2: research

| Constant | Event | Class | Enriched props (code-derived) |
|---|---|---|---|
| `SETTLEMENT_FINGERPRINT_CAPTURED` | `settlement_fingerprint_captured` | research | — |

## Surveyor S1: the analyst (§5 eval metrics — coarse, id-free, essential)

| Constant | Event | Class | Enriched props (code-derived) |
|---|---|---|---|
| `AI_ANALYST_ANSWER` | `ai_analyst_answer` | essential | — |
| `AI_ANALYST_FEEDBACK` | `ai_analyst_feedback` | essential | — |
| `AI_ANALYST_RIDER` | `ai_analyst_rider` | essential | — |

## Surveyor S3: the intent compiler (interpret) §5 evals — coarse, id-free

| Constant | Event | Class | Enriched props (code-derived) |
|---|---|---|---|
| `AI_INTERPRET_ANSWER` | `ai_interpret_answer` | essential | — |
| `AI_INTERPRET_CORRECTION` | `ai_interpret_correction` | essential | — |
| `AI_INTERPRET_RIDER` | `ai_interpret_rider` | essential | — |

## Surveyor S3: THE PARLEY (parley) §5 evals — coarse, id-free

| Constant | Event | Class | Enriched props (code-derived) |
|---|---|---|---|
| `AI_PARLEY_ANSWER` | `ai_parley_answer` | essential | — |
| `AI_PARLEY_RIDER` | `ai_parley_rider` | essential | — |
| `AI_STAGE_ANSWER` | `ai_stage_answer` | essential | — |
| `AI_STAGE_RIDER` | `ai_stage_rider` | essential | — |
| `SURVEYOR_ADOPTION` | `surveyor_adoption` | essential | — |

## WEB-3 (rev 13): the REFERRAL LOOP funnel (migration 107's blind half)

| Constant | Event | Class | Enriched props (code-derived) |
|---|---|---|---|
| `REFERRAL_INTENT_RECORDED` | `referral_intent_recorded` | essential | — |
| `REDEEM_CODE_CHECKED` | `redeem_code_checked` | essential | — |

## ENGINE-5 unit 4: THE ENGINE SERVICE'S COST LOG

| Constant | Event | Class | Enriched props (code-derived) |
|---|---|---|---|
| `ENGINE_GENERATE` | `engine_generate` | essential | — |
| `TOOL_USED` | `tool_used` | essential | — |
| `ACTION_ENDED` | `action_ended` | essential | — |
| `PAGE_VIEWED` | `page_viewed` | essential | — |
| `PAGE_LEFT` | `page_left` | essential | — |
| `SPEED` | `speed` | essential | — |
| `SUGGESTIONS_SEEN` | `suggestions_seen` | essential | — |
| `NAMES_PICKED` | `names_picked` | essential | — |
| `PLACE_CHANGED` | `place_changed` | essential | — |
| `SETTLEMENT_MEASURED` | `settlement_measured` | essential | — |

## The Enhancement (rev 19)

| Constant | Event | Class | Enriched props (code-derived) |
|---|---|---|---|
| `ENHANCEMENT_PAGE_VIEWED` | `enhancement_page_viewed` | essential | `from` · `state` · `enhanced` |
| `ENHANCEMENT_QUOTED` | `enhancement_quoted` | essential | `outcome` · `size_band` · `wait_band` |
| `ENHANCEMENT_CHOICE_CHANGED` | `enhancement_choice_changed` | essential | `choice` |
| `ENHANCEMENT_ORDER_SHOWN` | `enhancement_order_shown` | essential | `choice` · `credits` · `enough` · `field_band` |
| `ENHANCEMENT_ORDER_CLOSED` | `enhancement_order_closed` | essential | `choice` · `enough` |
| `ENHANCEMENT_ORDERED` | `enhancement_ordered` | essential | `choice` · `credits` · `again` · `continues` · `field_band` · `own_words_band` |
| `ENHANCEMENT_PRICE_CHANGED` | `enhancement_price_changed` | essential | `choice` · `credits` |
| `CREDITS_WINDOW_SHOWN` | `credits_window_shown` | essential | `from` · `balance_band` |
| `CREDITS_PACK_CHOSEN` | `credits_pack_chosen` | essential | `pack` |
| `CREDITS_CHECKOUT_STARTED` | `credits_checkout_started` | essential | `pack` · `from` |
| `CREDITS_CHECKOUT_RETURNED` | `credits_checkout_returned` | essential | `outcome` · `pack` |
| `ENHANCEMENT_PDF` | `enhancement_pdf` | essential | `kind` · `outcome` · `age_band` |
| `ENHANCEMENT_TEXT_EDITED` | `enhancement_text_edited` | essential | `kind` |
| `ENHANCEMENT_REMOVED` | `enhancement_removed` | essential | `age_band` |

## Simulation class (simulation) — engine evidence, never user telemetry

These rows are emitted only by the diagnostic soak harness, from a completed
soak receipt, by a pure Node-side transform. No client emits them, no browser
bundle carries their names, and they are PII-free by schema: the table that
stores them (`supabase/migrations/196_world_sim_metrics.sql`) declares no actor,
session, user or consent column at all.

| Metric | Class | Epoch | Dims | Receipt source |
|---|---|---|---|---|
| `sim_run_summary` | simulation | run | `property` · `outcome` | `passed` · `properties` · `failures` · `schemaVersion` · `seed` · `years` · `settlements` · `finalHash` · `startPopulations` · `finalPopulations` |
| `sim_population_epoch` | simulation | year | `settlement_band` · `measure` | `behavioral.yearly` |
| `sim_prosperity_epoch` | simulation | year | `rung` · `measure` | `behavioral.yearly` |
| `sim_governance_epoch` | simulation | year | `measure` | `behavioral.yearly` |
| `sim_mover_activity` | simulation | year | `mover_family` · `lane` | `behavioral.yearly` |
| `sim_event_tempo` | simulation | year | `measure` | `behavioral.yearly` |
| `sim_war_convergence` | simulation | run | `histogram` · `bucket` | `warConvergence` · `warConvergenceCensus` |
| `sim_stressor_rhythm` | simulation | year | `measure` | `stressorCounts` |
| `sim_succession` | simulation | year | `measure` | `behavioral.yearly` |
| `sim_narration_tempo` | simulation | year | `measure` | `behavioral.yearly` |
| `sim_address_chain` | simulation | year | `measure` | `behavioral.yearly` |
| `sim_belief_knowledge` | simulation | run | `container` · `measure` | `subsystems` |
| `sim_finding` | simulation | run | `finding_kind` | `failures` · `properties` |

---

_Generated from the registry + enrichment extractors. If this file is stale the
freshness test fails — run `npm run gen:analytics-dictionary` to update._
