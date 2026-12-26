/**
 * usageReasons.js - the closed lists behind the codes that are not written out where they are sent.
 *
 * Each function takes what the page holds and answers one code of its own list, or 'other'. `CODES_OF` gives each
 * function's whole list, so that tests/lint/usageCodes.walker.test.js can hold the lists against usageCodes.js.
 */

/** @param {unknown} v @returns {string} the words of a key as a code: `recentConflict`, `town-add-crisis` */
const asCode = (v) => String(v ?? '').replace(/([a-z0-9])([A-Z])/g, '$1_$2').replace(/[^A-Za-z0-9]+/g, '_').toLowerCase();

/** @param {readonly string[]} list @param {string} code */
const oneOf = (list, code) => (list.includes(code) ? code : 'other');

/** The lines of the bookmark's Actions, by their ids. */
const LINES = Object.freeze(['save', 'canonize', 'send_to_realm', 'apply_event', 'session', 'edit', 'polish', 'regenerate', 'export', 'open_realm',
  'edit_generate', 'edit_regenerate', 'edit_stop', 'edit_revert', 'edit_phase', 'edit_session', 'edit_export', 'edit_buy',
  'remove_narration', 'marks', 'undo', 'ek_page_save', 'ek_page_cancel', 'town_page_save', 'town_page_cancel',
  'town_add_institution', 'town_add_trade', 'town_add_crisis', 'town_add_person', 'town_add_rumours_add', 'town_add_powers', 'town_add_place', 'town_add_resources',
  'ms_share', 'ms_stop', 'ms_preview', 'version_preview', 'version_take', 'version_exit', 'version_restore',
  'gv_import', 'gv_vote', 'gv_copy', 'other']);
/** @param {string} id */
export const lineCode = (id) => oneOf(LINES, asCode(id));

/** The kinds of part an eye or a quill stands beside. */
const PARTS = Object.freeze(['founding', 'event', 'tension', 'person', 'tie', 'quarrel', 'arrival', 'origin', 'pressure', 'character', 'power',
  'recent_conflict', 'power_tie', 'guard', 'order', 'crime_pattern', 'income', 'outlook_hook', 'defense_hook',
  'npc', 'institution', 'faction', 'government', 'conflict', 'relationship', 'tab', 'block', 'other']);
/** @param {string|null|undefined} kind a part's kind (domain/editKit/partFields.js) */
export const partCode = (kind) => oneOf(PARTS, asCode(kind));
/** @param {{ type: string, kind?: string }|null} read an eye's address as read (domain/display/galleryVeil.js) */
export const eyeCode = (read) => partCode(read?.kind ?? read?.type);

/** The pages that add to a settlement or change it. */
export const TOWN_PAGES = Object.freeze(['institution', 'trade', 'crisis', 'person_new', 'person', 'rumour_new', 'rumour', 'powers', 'backs', 'place', 'resources', 'other']);
/** @param {string} kind the page's key (townPages/TownAddingPage.jsx) */
export function townPageCode(kind) {
  const key = String(kind);
  if (key === 'person') return 'person_new';
  if (key === 'rumours:add') return 'rumour_new';
  return oneOf(TOWN_PAGES, asCode(key.split(':')[0]));
}

/** The choices of the Forge form, by the settings they write. */
const CHOICES = Object.freeze(['sett_type', 'population', 'culture', 'trade_route_access', 'terrain_override', 'monster_threat', 'magic_exists',
  'selected_stresses', 'nearby_resources', 'nearby_resources_state', 'content_profile', 'content_boundaries', 'settlement_age_mode', 'settlement_age_years',
  'priority_economy', 'priority_military', 'priority_magic', 'priority_religion', 'priority_criminal', 'custom_name', 'use_custom_content',
  'target_campaign_id', 'primary_deity_ref', 'other']);
/** @param {string} key a setting of the form */
export const choiceCode = (key) => oneOf(CHOICES, asCode(key));
/** @type {Set<string>} the choices counted since the last forge */
const counted = new Set();
/** The choices of this change that are not counted yet; a whole set of settings laid at once is no choice. @param {string[]} keys @returns {string[]} */
export function newChoices(keys) {
  if (keys.length > 2) return [];
  const fresh = keys.filter((k) => !counted.has(k));
  for (const k of fresh) counted.add(k);
  return fresh;
}
/** After a forge each choice counts again. */
export const choicesForged = () => counted.clear();

/** The pages of the site, by their views (lib/routes.js). */
const ROUTE_PAGES = Object.freeze(['generate', 'home', 'settlements', 'realm', 'map', 'compendium', 'about', 'about_what_this_is', 'about_guide',
  'howto', 'workshop', 'account', 'admin', 'pricing', 'gallery', 'founders', 'first_hundred', 'roadmap', 'terms', 'privacy', 'refunds', 'feedback', 'search',
  'covenant', 'bounty', 'screen', 'compare', 'compare_chatgpt', 'compare_worldographer', 'compare_kanka', 'signin', 'register', 'reset_password',
  'set_new_password', 'verify_email', 'confirm_email', 'dossier_success', 'not_found', 'other']);
/** @param {string} view */
export const routeCode = (view) => oneOf(ROUTE_PAGES, asCode(view));
/** The pages of a settlement, by their tabs (components/OutputContainer.jsx). */
export const DOSSIER_PAGES = Object.freeze(['overview', 'crisis', 'substrate', 'plot_hooks', 'dm_compass', 'institutions', 'services', 'economics', 'resources',
  'power', 'defense', 'magic', 'viability', 'npcs', 'relationships', 'daily_life', 'traditions', 'history', 'rumors', 'war', 'faith', 'chronicle',
  'dm_notes', 'ai_notes', 'exports', 'versions', 'community_sharing', 'community_comments', 'community_description', 'community_maker', 'other'].map((id) => `dossier_${id}`));
/** @param {string} tab */
export const dossierCode = (tab) => (DOSSIER_PAGES.includes(`dossier_${asCode(tab)}`) ? `dossier_${asCode(tab)}` : 'dossier_other');
/** The same code as a report names the page: without its first word. @param {string} tab */
export const pageCode = (tab) => dossierCode(tab).slice('dossier_'.length);

/** What the Chronicle can be narrowed to (domain/changeLog/changeLog.js :: KINDS). */
const CHRONICLE_KINDS = Object.freeze(['settlement', 'institutions', 'goods', 'crises', 'powers', 'people', 'history', 'texts', 'sharing', 'versions', 'other']);
/** @param {string} kind */
export const chronicleKindCode = (kind) => oneOf(CHRONICLE_KINDS, asCode(kind));

/** Why nothing was forged, by the reasons of lib/refusalReasons.js. */
const FORGE_REASONS = Object.freeze(['daily_cap', 'tier', 'tier_too_small', 'resolved_tier', 'generation_failed', 'stale_build', 'engine_version_retired',
  'engine_rate_limited', 'engine_signed_out_busy', 'engine_unavailable', 'engine_unsupported', 'pre_gen_locked', 'auth_required', 'account_inactive_forge', 'session_moved', 'other']);
/** @param {string|null|undefined} reason */
export const forgeReason = (reason) => oneOf(FORGE_REASONS, asCode(reason));

/** Why something sent to the server did not end well. */
const SEND_REASONS = Object.freeze(['limit', 'offline', 'too_many', 'not_allowed', 'server', 'other']);
/** @param {any} error */
export function sendReason(error) {
  const said = String(error?.message || '').toLowerCase();
  const status = Number(error?.status) || 0;
  if (/save limit reached/.test(said)) return 'limit';
  if (/failed to fetch|fetch failed|networkerror|network (?:error|request|connection)|load failed|timeout|timed out/.test(said)) return 'offline'; // not "network" alone: a throw can name a field of that name
  if (status === 429 || /rate.?limit|too many/.test(said)) return 'too_many';
  if (status === 401 || status === 403 || /not authori[sz]ed|permission|row-level security/.test(said)) return 'not_allowed';
  return status >= 500 ? 'server' : 'other';
}

/** Why a sign-in or a sign-up did not end well. */
const AUTH_REASONS = Object.freeze(['wrong_password', 'not_confirmed', 'email_taken', 'weak_password', 'human_check', 'limit', 'offline', 'too_many', 'not_allowed', 'server', 'other']);
/** @param {any} error */
export function authReason(error) {
  const said = `${error?.code || ''} ${error?.message || ''}`.toLowerCase();
  if (/invalid.?(login.?)?credentials/.test(said)) return 'wrong_password';
  if (/not.?confirmed/.test(said)) return 'not_confirmed';
  if (/already.?(registered|exists)/.test(said)) return 'email_taken';
  if (/weak.?password|password should/.test(said)) return 'weak_password';
  if (/captcha/.test(said)) return 'human_check';
  return sendReason(error);
}
/** The ways to sign in that leave the page. */
const WAYS = Object.freeze(['google', 'discord', 'github', 'other']);
/** @param {string} provider */
export const wayCode = (provider) => oneOf(WAYS, asCode(provider));

/** Why a narration failed, by the kinds of store/aiOverlayLifecycle.js. */
const NARRATION_REASONS = Object.freeze(['aborted', 'credits', 'server', 'network', 'other']);
/** @param {string} kind */
export const narrationReason = (kind) => oneOf(NARRATION_REASONS, asCode(kind));

/** Why the changes of a settlement were not saved, by the codes of store/townEditSession.js. */
const CHANGE_REASONS = Object.freeze(['no_edit', 'change_in_flight', 'saved_town_moved', 'canon_locked', 'save_failed', 'other']);
/** @param {string|undefined} code */
export const changeReason = (code) => oneOf(CHANGE_REASONS, asCode(code));

/** Each function's whole list, for the tests alone: the site takes the one list it needs, so that the first page does not carry them all. */
export const CODES_OF = Object.freeze({
  lineCode: LINES, partCode: PARTS, eyeCode: PARTS, townPageCode: TOWN_PAGES, choiceCode: CHOICES, routeCode: ROUTE_PAGES, dossierCode: DOSSIER_PAGES,
  chronicleKindCode: CHRONICLE_KINDS,
  forgeReason: FORGE_REASONS, sendReason: SEND_REASONS, authReason: AUTH_REASONS, wayCode: WAYS, narrationReason: NARRATION_REASONS, changeReason: CHANGE_REASONS,
});
