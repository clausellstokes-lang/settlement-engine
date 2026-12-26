/**
 * analyticsEvents.js — pure event registry (no transport, no side effects).
 *
 * Extracted from analytics.js so the edge ingest function can validate against
 * the SAME frozen contract (via the generated bundle, see
 * scripts/build-edge-shared.mjs). analytics.js re-exports EVENTS so all existing
 * call sites and the `funnel-event-contract` ESLint rule are untouched.
 *
 * Three things live here:
 *   - EVENTS       — frozen { CONSTANT: 'snake_case_name' } registry.
 *   - EVENT_CLASS  — parallel { CONSTANT: 'essential' | 'research' } map. Drives
 *                    consent gating: research-class events are never built or
 *                    mirrored without explicit opt-in (see consent.js).
 *   - EVENTS_REV   — bumped when the contract shape changes (stamped on rows).
 *
 * Event-name contract: ^[a-z][a-z0-9_]{2,63}$ (enforced in the edge fn + a test).
 */

import { EDIT_KINDS } from '../domain/pendingEdits.js';

export { EDIT_KINDS };

/** Contract revision — bump on a breaking shape change.
 *  rev 2: system-mutation capture — enriched world_pulse_advanced / proposal /
 *  party / simulation-rules props, world_pulse_proposal_dismissed, the activated
 *  world_stressor_transitions emit, generation config_signature, and the new
 *  pulseEffects research lane (world_pulse_effects table).
 *  rev 3: regional/NPC capture — regional_arc_emerged, activated
 *  neighbour_linked + regional_graph_snapshot, enriched regional_impact /
 *  channel-status props, NPC distributions in the structural fingerprint.
 *  rev 4: regional_propagation_applied (the cross-settlement ripple moment).
 *  rev 5: gallery_imported (a shared map / map-with-campaign cloned into a library).
 *  rev 6: the generation-id SPINE — generation_milestone (one event, five waypoints:
 *  generate/save/canonize/export/narrate, each carrying a pseudonymous generation_id
 *  + a coarse structural fingerprint) and event_edit_applied (the revealed-preference
 *  signal for which in-world event types DMs actually apply).
 *  rev 7: Phase-5.5 SPATIAL-ENGINE usage — ADDITIVE props only (no new event names):
 *  world_pulse_advanced gains a sim_config block (preset_id / info_mode / CL-0 axes /
 *  flags_on) + spatial_active + a per-mover activity block (movers_active + coarse
 *  id-free mover_counts + migration_pop_band) read from the post-tick spatialLedgers;
 *  world_canonized (spatial path) gains spatial/version/lit-feature/digest-size props.
 *  Derivation is src/lib/spatialUsage.js (lazy side-channel).
 *  rev 8: Surveyor S1b — the analyst gains ai_analyst_rider (§3f: the model's
 *  ID-FREE, category-grade self-tag, emitted SERVER-SIDE by the ai-analyst edge on
 *  BOTH managed + BYOK paths as a condition-of-service) and ai_analyst_answer gains
 *  the §3b register-purity band beside citation coverage.
 *  rev 9: (in-flight prior lanes).
 *  rev 10: SM-5 map-layer capture — town_map_layer_used, ONE feature-discriminated
 *  event carrying the town-map GENERATION profile (feature:'render') + LEGIBILITY
 *  engagement (provenance_hover/change_view/edge_labels/annotation_add/lens_switch/
 *  panorama). Counts/enums/bands only; fired client-side from the lazy pane via
 *  src/lib/mapLayerAnalytics.js. Essential class; the engine emits nothing.
 *  rev 11: W-DOC — the Welcome landing funnel joins the SM-5 pattern:
 *  landing_funnel_used, ONE feature-discriminated event (feature:'view' once per
 *  session · 'fixture_forge' with the fixture's constant seed — no user data).
 *  Fired client-side from the lazy landing chunk via
 *  src/lib/landingFunnelAnalytics.js; lands the previously dormant
 *  Funnel.welcomeView / Funnel.landingFixtureForge seams. Essential class.
 *  rev 12: consent_updated retires from product analytics. Consent changes are
 *  durable SERVICE-class compliance records in their own store; keeping an
 *  analytics name after the emitter was removed would misstate the boundary.
 *  rev 13: WEB-3 (§359.8) — the referral loop stops being structurally blind.
 *  Migration 107 shipped the whole money loop and nothing emitted, so the funnel
 *  intent recorded → first payment → grant claimed was invisible to every read
 *  surface. Two CLIENT events join: referral_intent_recorded (surface + outcome)
 *  and redeem_code_checked (outcome only — NEVER the code string, which would
 *  undo 107's enumeration-hardening). The CONVERSION half emits nothing: the
 *  referral tables are the money-grade record and the admin read layer
 *  aggregates them (report_referral_funnel, migration 199). No analytics write
 *  ever touches the money path.
 *  rev 14: ENGINE-SERVICE — engine_generate, ONE server-side event emitted by the
 *  engine-generate edge function (op, engine_version, caller 'account'|'ip',
 *  caller_hash = 16 hex of a keyed HMAC, staff); the client emits nothing; no IP is
 *  ever stored (the table's contract).
 *  rev 15: five general events join (tool_used, action_ended, page_viewed, page_left,
 *  speed), and 34 names that no code sent leave the list.
 *  rev 16: suggestions_seen and names_picked join, and generation_completed says which fields
 *  were chosen by hand (chosen, age, content, neighbour, resources). Codes alone.
 *  rev 17: place_changed joins (a saved change of a settlement's own place or of its resources). Codes alone.
 *  rev 18: settlement_measured joins (how a settlement stands when it is forged, and at each Save that changes it). Codes alone.
 *  rev 19: the enhancement page, its order, the credits and the two PDFs join (ten names and four of credits: lib/enhanceEvents.js); the run's
 *  three events carry `choice`; the two names of the free enhancement leave the list. Codes, bands and credits alone. */
export const EVENTS_REV = 19;

export const EVENTS = Object.freeze({
  // ── Minimum 4-event funnel ─────────────────────────────────────────────
  HOMEPAGE_VIEW:                  'homepage_view',
  ANONYMOUS_GENERATION_COMPLETED: 'anonymous_generation_completed',
  SIGNUP_AFTER_ANON:              'signup_after_anon',
  PAID_AFTER_ANON:                'paid_after_anon',

  // ── Full schema ────────────────────────────────────────────────────────
  DOSSIER_PREVIEW_VIEWED:         'dossier_preview_viewed',
  SIGNUP_COMPLETED:               'signup_completed',
  PDF_EXPORT_CLICKED:             'pdf_export_clicked',
  SINGLE_DOSSIER_PURCHASED:       'single_dossier_purchased',
  PREMIUM_PURCHASED:              'premium_purchased',

  // ── Critique-implementation expansion ──────────────────────────────────
  WOW_REVEAL_SHOWN:               'wow_reveal_shown',
  WOW_REVEAL_COMPLETED:           'wow_reveal_completed',
  SAVE_BUTTON_CLICKED:            'save_button_clicked',
  SAVE_SIGNUP_INTENT_OPENED:      'save_signup_intent_opened',
  SAVE_SIGNUP_INTENT_FULFILLED:   'save_signup_intent_fulfilled',
  PRICING_MOMENT_SHOWN:           'pricing_moment_shown',
  PRICING_MOMENT_CLICKED:         'pricing_moment_clicked',
  PRICING_MOMENT_DISMISSED:       'pricing_moment_dismissed',
  DOSSIER_GROUP_TAB_CLICKED:      'dossier_group_tab_clicked',
  SIMULATION_DRAWER_OPENED:       'simulation_drawer_opened',
  EDIT_PENDING_QUEUED:            'edit_pending_queued',
  EDIT_CASCADE_PREVIEWED:         'edit_cascade_previewed',
  EDIT_COMMITTED:                 'edit_committed',
  EDIT_REVERTED:                  'edit_reverted',
  MAP_ROUTES_MODE_ENTERED:        'map_routes_mode_entered',
  MAP_DROP_PREVIEW_SHOWN:         'map_drop_preview_shown',
  RETURN_VISIT_DETECTED:          'return_visit_detected',
  WELCOME_BACK_OPEN_CLICKED:      'welcome_back_open_clicked',
  FOUNDER_TILE_SHOWN:             'founder_tile_shown',
  FOUNDER_TILE_CLICKED:           'founder_tile_clicked',
  HELP_POPOVER_OPENED:            'help_popover_opened',
  COMPENDIUM_SEARCH:              'compendium_search',

  // ── v2 taxonomy: generation ────────────────────────────────────────────
  GENERATION_STARTED:             'generation_started',
  GENERATION_COMPLETED:           'generation_completed',
  GENERATION_FAILED:              'generation_failed',
  WIZARD_STEP_VIEWED:             'wizard_step_viewed',
  WIZARD_ABANDONED:               'wizard_abandoned',
  REGENERATION_TRIGGERED:         'regeneration_triggered',
  // The generation-id spine — one event, fired at every lifecycle waypoint
  // (generate / save / canonize / export / narrate) carrying the SAME
  // pseudonymous generation_id + a coarse structural fingerprint (bands/enums/
  // coherence booleans). Lets analysis reconstruct a generation's whole journey.
  GENERATION_MILESTONE:           'generation_milestone',

  // ── v2: dossier reading ────────────────────────────────────────────────
  DOSSIER_TAB_VIEWED:             'dossier_tab_viewed',
  DOSSIER_SECTION_DWELL:          'dossier_section_dwell',
  DOSSIER_READ_SESSION_SUMMARY:   'dossier_read_session_summary',

  // ── v2: editing ────────────────────────────────────────────────────────
  CANON_PHASE_CHANGED:            'canon_phase_changed',
  // Revealed preference: which in-world event TYPE a DM actually applied
  // (fired at the applyEvent commit; carries the event-type enum only).
  EVENT_EDIT_APPLIED:             'event_edit_applied',

  // ── v2: ai ─────────────────────────────────────────────────────────────
  AI_GENERATION_STARTED:          'ai_generation_started',
  AI_GENERATION_COMPLETED:        'ai_generation_completed',
  AI_GENERATION_FAILED:           'ai_generation_failed',
  AI_VERIFIER_REPORT:             'ai_verifier_report',
  NARRATIVE_VIEW_TOGGLED:         'narrative_view_toggled',

  // ── v2: campaign / world pulse ─────────────────────────────────────────
  WORLD_PULSE_PREVIEWED:          'world_pulse_previewed',
  WORLD_PULSE_ADVANCED:           'world_pulse_advanced',
  WORLD_PULSE_BLOCKED:            'world_pulse_blocked',
  WORLD_CANONIZED:                'world_canonized',
  WORLD_PULSE_PROPOSAL_APPLIED:   'world_pulse_proposal_applied',
  WORLD_PULSE_PROPOSAL_DISMISSED: 'world_pulse_proposal_dismissed',
  PARTY_IMPACT_RECORDED:          'party_impact_recorded',
  WORLD_STRESSOR_TRANSITIONS:     'world_stressor_transitions',  // research
  WIZARD_NEWS_PANEL_OPENED:       'wizard_news_panel_opened',
  SIMULATION_RULES_UPDATED:       'simulation_rules_updated',
  CHRONICLE_GENERATED:            'chronicle_generated',

  // ── v2: regional graph ─────────────────────────────────────────────────
  REGIONAL_CHANNEL_STATUS_CHANGED:'regional_channel_status_changed',
  REGIONAL_IMPACT_STATUS_CHANGED: 'regional_impact_status_changed',
  REGIONAL_GRAPH_SNAPSHOT:        'regional_graph_snapshot',     // research
  REGIONAL_ARC_EMERGED:           'regional_arc_emerged',
  REGIONAL_PROPAGATION_APPLIED:   'regional_propagation_applied',
  NEIGHBOUR_GENERATED:            'neighbour_generated',

  // ── v2: map ────────────────────────────────────────────────────────────
  MAP_OPENED:                     'map_opened',
  MAP_PLACEMENT_ADDED:            'map_placement_added',
  MAP_PLACEMENT_REMOVED:          'map_placement_removed',
  MAP_ROUTE_DRAWN:                'map_route_drawn',
  MAP_SAVED:                      'map_saved',

  // ── SM-5: the TOWN-MAP legibility layer. ONE feature-discriminated event (the
  //    ai_stage_answer precedent — one name, not eight) carrying BOTH the map-
  //    GENERATION profile (feature:'render' — layoutVersion/siteKind/morphology/
  //    responseMode/lynchBand/retryCount/hasFabric) and LEGIBILITY ENGAGEMENT
  //    (feature ∈ provenance_hover|change_view|edge_labels|annotation_add|
  //    lens_switch|panorama; counts/enums/bands only). The post-launch fog +
  //    interior layers INHERIT this event with new `feature` values (no new names).
  //    (⚰ this note used to point at a server-side lens/style radar for AI
  //    style-compiles, feature:'styleOverhaul'; ODQ §763.2 retired that capability,
  //    so this event is now the ONLY place a lens/style moment is captured.)
  TOWN_MAP_LAYER_USED:            'town_map_layer_used',
  // W-DOC (rev 11): the Welcome landing funnel — ONE feature-discriminated event
  // (the town_map_layer_used precedent): feature:'view' | 'fixture_forge'.
  LANDING_FUNNEL_USED:            'landing_funnel_used',

  // ── v2: sharing / export ───────────────────────────────────────────────
  PDF_EXPORT_COMPLETED:           'pdf_export_completed',
  FOUNDRY_EXPORT_COMPLETED:       'foundry_export_completed',
  GALLERY_PUBLISHED:              'gallery_published',
  GALLERY_UNPUBLISHED:            'gallery_unpublished',
  GALLERY_ENGAGEMENT:             'gallery_engagement',
  GALLERY_IMPORTED:               'gallery_imported',

  // ── v2: library / revisit ──────────────────────────────────────────────
  SETTLEMENT_REOPENED:            'settlement_reopened',
  SETTLEMENT_DELETED:             'settlement_deleted',
  LIBRARY_VIEWED:                 'library_viewed',
  SESSION_STARTED:                'session_started',

  // ── v2: research ───────────────────────────────────────────────────────
  SETTLEMENT_FINGERPRINT_CAPTURED:'settlement_fingerprint_captured',  // research

  // ── Surveyor S1: the analyst (§5 eval metrics — coarse, id-free, essential) ──
  // Props (never free text): { audience, coverageBand, registerPurityBand, refused,
  // sliceCount, byok }. coverageBand + registerPurityBand are the §3b/§5 quality
  // metrics, computed server-side from the answer — never from the §3f rider.
  AI_ANALYST_ANSWER:              'ai_analyst_answer',
  // Answer acceptance signal. Props: { accepted } (thumbs up/down on the answer).
  AI_ANALYST_FEEDBACK:            'ai_analyst_feedback',
  // Surveyor S1b §3f THE ENRICHMENT RIDER — the model's self-emitted, ID-FREE,
  // category-grade traffic tag, extracted SERVER-SIDE (condition-of-service layer,
  // managed AND BYOK, non-togglable). Props (controlled vocabulary + booleans ONLY,
  // never content): { intent, themes[], refusal_reason, action_drafted, oov, audience,
  // byok, refused }. INTEREST data only — never a quality metric (conflicted-witness).
  AI_ANALYST_RIDER:               'ai_analyst_rider',

  // ── Surveyor S3: the intent compiler (interpret) §5 evals — coarse, id-free ──
  // Props (never content): { opCount, requiredCount, inferredCount, optionalCount,
  // uncertainCount, protectedCount, unsupportedCount, coverageBand, refused, byok }.
  // coverageBand = the sourced-op rate (the interpret analog of citation coverage).
  AI_INTERPRET_ANSWER:            'ai_interpret_answer',
  // The §9 CORRECTION TYPOLOGY signal (now live — the compiler ships). Props (id-free,
  // enum only): { correctionClass } ∈ the six SURVEYOR_CLASSES. One per corrected op;
  // the "correction-rate for interpret" eval. INTEREST data — never a quality gate.
  AI_INTERPRET_CORRECTION:        'ai_interpret_correction',
  // §3f THE ENRICHMENT RIDER for interpret — the model's ID-FREE, category-grade traffic
  // tag, extracted SERVER-SIDE (condition-of-service, managed AND BYOK). Same controlled
  // vocabulary + conflicted-witness rule as the analyst rider.
  AI_INTERPRET_RIDER:             'ai_interpret_rider',

  // ── Surveyor S3: THE PARLEY (parley) §5 evals — coarse, id-free ──────────────
  // Props (never content): { entityClass, groundingCoverageBand, registerPurityBand,
  // refused, byok }. groundingCoverageBand = the fraction of the persona's claims
  // grounded in its own belief slice (the epistemic-fidelity eval).
  AI_PARLEY_ANSWER:               'ai_parley_answer',
  // §3f THE ENRICHMENT RIDER for the parley (ID-FREE, condition-of-service). The rider
  // also tags entity-class + topic-class so the atlas learns what tables rehearse.
  AI_PARLEY_RIDER:                'ai_parley_rider',

  // ── Surveyor S4–S6: the WRITE stages (custom content, construct settlement,
  //    construct realm) §5 evals — coarse, id-free. ONE shared answer/rider pair for
  //    all the stages, discriminated by props.feature (eager-frugal: the AI-surface
  //    ~0-eager rule + the shared closure margin — two names, not one per stage).
  // Props (never content): { feature, stage, total, mechanicalCount, flavorCount,
  // unsupportedCount, deviationCount, coverageBand, refused, byok, earlyAccess }.
  // feature ∈ {customContent, constructSettlement, constructRealm}.
  // ⚰ 'styleOverhaul' left this vocabulary with the capability (ODQ §763.2). The EVENT
  // NAMES are unchanged and no historical row is rewritten — a feature-discriminated
  // event keeps meaning what it meant when it was emitted.
  AI_STAGE_ANSWER:                'ai_stage_answer',
  // §3f THE ENRICHMENT RIDER for the S4–S6 write stages (ID-FREE, condition-of-service,
  // managed AND BYOK). Same controlled vocabulary + conflicted-witness rule as S1/S3;
  // carries props.feature. ⚰ Its style-domain vocabulary arm (base lens, palette family,
  // motif class, oov — the §3f/§4b lens roadmap radar) fired only when feature was
  // 'styleOverhaul', and retires with it (ODQ §763.2); the rider itself is unchanged.
  AI_STAGE_RIDER:                 'ai_stage_rider',

  // ── VISION WAVE adoption signal — the ONE id-free verdict event shared by the
  //    new surfaces (Interview / Oracle / Corpus Factory / Interpret review),
  //    discriminated by props (eager-frugal: one name, not one per surface). The
  //    S4+ tuning-knobs decision reads acceptance metrics from here. Props (never
  //    content, never an id): { surface, verdict }.
  //    surface ∈ {interview, oracle, corpus, interpret}; verdict ∈
  //    {answered, refused, accepted, declined, revised, drawn}.
  SURVEYOR_ADOPTION:              'surveyor_adoption',

  // ── WEB-3 (rev 13): the REFERRAL LOOP funnel (migration 107's blind half) ──
  //    Both essential class, both fired POST-HOC by a client observer that can
  //    never block or delay a purchase. Structure-never-content is stricter here
  //    than anywhere else in the registry because the inputs ARE secrets:
  //    referral_intent_recorded carries the SURFACE and the collapsed OUTCOME and
  //    never the referrer's account number; redeem_code_checked carries the
  //    collapsed OUTCOME ALONE and never the code string — 107 deliberately made
  //    unknown/inactive/expired/exhausted indistinguishable, and an event naming
  //    the code would hand an observer the enumeration oracle the RPC refuses.
  //    Props: { surface ∈ {pricing, purchase_modal}, outcome ∈ {recorded,
  //    rejected, error} } and { outcome ∈ {valid, invalid, error} }.
  //    The CONVERSION half has no event by design (§402 C5): referral_intents'
  //    own status transitions are the money-grade truth and the admin funnel
  //    reads them through report_referral_funnel (migration 199).
  REFERRAL_INTENT_RECORDED:       'referral_intent_recorded',
  REDEEM_CODE_CHECKED:            'redeem_code_checked',

  // ── ENGINE-5 unit 4: THE ENGINE SERVICE'S COST LOG ─────────────────────
  //    Emitted SERVER-SIDE ONLY, by the engine-generate edge function, once per
  //    metered call (generate / derive / regenSection; never stepMeta, never a
  //    shape refusal). The client never emits it. Structure, never content:
  //    props { op, outcome ∈ {ok, failed, rate_limited, refused}, duration_ms,
  //    engine_version, caller ∈ {account, ip}, caller_hash (a keyed hash of the
  //    account id or the IP, 16 hex — the IP itself is never stored), staff }.
  //    No actor_id (that column is the pseudonymous actor spine, not an account).
  //    The admin dashboard line reads it through report_engine_generations
  //    (migration 204). A new name, so the contract revision moved (rev 14).
  ENGINE_GENERATE:                'engine_generate',

  // ── The five general events (rev 15). Sent through src/lib/usage.js; every
  //    value is a code listed in src/lib/usageCodes.js.
  // Props: { tool, act, part?, surface? }.
  TOOL_USED:                      'tool_used',
  // Props: { action, outcome ∈ {done, refused, failed, stopped}, reason?, ms? }.
  ACTION_ENDED:                   'action_ended',
  // Props: { page, from? }.
  PAGE_VIEWED:                    'page_viewed',
  // Props: { page, s, surface? }; s counts the seconds the page was visible.
  PAGE_LEFT:                      'page_left',
  // Props: { what, ms }.
  SPEED:                          'speed',

  // ── What people take (rev 16). Every value is a code: no word, no name, no seed.
  // One for each field visited. Props: { field, page, shown[], tried[], kept[],
  // end ∈ {kept, own, unchanged, cancelled}, again, size, culture, terrain, trade_route, crises[] }.
  // A line's code is suggestionCode() of src/lib/suggestionTally.js; its words are read back
  // by the developer page alone (src/lib/suggestionWords.js).
  SUGGESTIONS_SEEN:               'suggestions_seen',
  // One at each Save of a page that adds, removes or changes by name. Props:
  // { kind ∈ {institution, good, crisis, government, ruler}, added[], removed[],
  // size, culture, terrain, trade_route, crises[] }. A name outside the catalogue is 'other'.
  NAMES_PICKED:                   'names_picked',
  // One at each Save of "Change settlement" or "Change resources" (rev 17). Props: { parts[] of {name, size,
  // population, terrain, route, threat, resources}, and of what was changed alone: size, terrain, route, threat,
  // added[], removed[], abundant[], depleted[] (resources by their keys) }. Never the name, never the number of people.
  PLACE_CHANGED:                  'place_changed',
  // One for each forge that is no sample, and one at each Save of a change page that changed something (rev 18; balanceCodes.js). Props:
  // { moment: 'forged'|'changed', size, culture, terrain, trade_route, crises[], and of BALANCE_VALUES (forgedValues.js) each field the
  // settlement holds: dearer, cheaper, top_price, stopped, short, bought, prosperity, health, food, safety, defence, legitimacy, strongest,
  // lead, unity, conflicts }. Every value is a code of a closed list; shares, counts and points are bands.
  SETTLEMENT_MEASURED:            'settlement_measured',

  // ── The enhancement and its credits (rev 19; sent by lib/enhanceEvents.js and lib/stripe.js) ──
  // Never a word of the field, of a text or of a name. `choice` is a scribe's key, `pack` a pack's, `credits` a price in credits.
  // { from: 'bookmark'|'page'|'head'|'checkout', state: 'open'|'closed'|'unsaved', enhanced }
  ENHANCEMENT_PAGE_VIEWED:        'enhancement_page_viewed',
  // { outcome: 'ok'|'failed', size_band, wait_band }
  ENHANCEMENT_QUOTED:             'enhancement_quoted',
  // { choice }
  ENHANCEMENT_CHOICE_CHANGED:     'enhancement_choice_changed',
  // { choice, credits, enough, field_band }
  ENHANCEMENT_ORDER_SHOWN:        'enhancement_order_shown',
  // { choice, enough }
  ENHANCEMENT_ORDER_CLOSED:       'enhancement_order_closed',
  // { choice, credits, again, field_band, own_words_band }
  ENHANCEMENT_ORDERED:            'enhancement_ordered',
  // { choice, credits }
  ENHANCEMENT_PRICE_CHANGED:      'enhancement_price_changed',
  // { kind: 'full'|'players', outcome: 'made'|'failed', age_band }
  ENHANCEMENT_PDF:                'enhancement_pdf',
  // { kind }: a text written by hand over an enhanced one, by the kind of its part
  ENHANCEMENT_TEXT_EDITED:        'enhancement_text_edited',
  // { age_band }
  ENHANCEMENT_REMOVED:            'enhancement_removed',
  // { from: 'page'|'order'|'pricing', balance_band }
  CREDITS_WINDOW_SHOWN:           'credits_window_shown',
  // { pack }
  CREDITS_PACK_CHOSEN:            'credits_pack_chosen',
  // { pack, from: 'page'|'order'|'pricing' }
  CREDITS_CHECKOUT_STARTED:       'credits_checkout_started',
  // { outcome: 'success'|'cancelled', pack }
  CREDITS_CHECKOUT_RETURNED:      'credits_checkout_returned',
});

/**
 * The three research-class events (doc §8). Everything else is essential.
 * Research-class events require explicit `research` consent: they are never
 * built client-side without it, never mirrored to a third-party provider, and
 * clamped again server-side.
 */
export const RESEARCH_EVENT_KEYS = Object.freeze([
  'WORLD_STRESSOR_TRANSITIONS',
  'REGIONAL_GRAPH_SNAPSHOT',
  'SETTLEMENT_FINGERPRINT_CAPTURED',
]);

const _research = new Set(RESEARCH_EVENT_KEYS);

/** { CONSTANT: 'essential' | 'research' } — keys are 1:1 with EVENTS (test-pinned). */
export const EVENT_CLASS = Object.freeze(
  Object.fromEntries(Object.keys(EVENTS).map(k => [k, _research.has(k) ? 'research' : 'essential'])),
);

/** Resolve the class for an event NAME ('homepage_view') or CONSTANT. */
export function classForEvent(eventName) {
  for (const [k, v] of Object.entries(EVENTS)) {
    if (v === eventName) return EVENT_CLASS[k];
  }
  return EVENT_CLASS[eventName] || null; // allow passing the CONSTANT directly
}

/** Validate an event name against the wire contract. */
export const EVENT_NAME_RE = /^[a-z][a-z0-9_]{2,63}$/;
