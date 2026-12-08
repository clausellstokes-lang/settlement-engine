/**
 * domain/display/guidanceRegistry.js — THE GUIDANCE REGISTRY (W-GUIDE-1).
 *
 * One inventory, one budget, one walker — the tierFacts pattern generalized to
 * the teaching seams. Every whisper the product shows through a guidance organ
 * (callout, coach step, inline hint, empty-state invitation) is declared here
 * ONCE, so a walker can prove each id resolves to copy + a mounted surface, the
 * budget can hold ONE whisper per surface, and future waves cannot ship a
 * mechanism without its registered whisper (the criterion clause, §2).
 *
 * FIRST-PAINT LAW (the registryProse idiom): this module is a ZERO-IMPORT LAZY
 * LEAF. It imports nothing (no store, no copy, no theme, no localStorage) so it
 * can never drag anything into the eager first-paint closure, and it is imported
 * ONLY from lazy guidance surfaces (and tests). `body`/`glossaryRef` are copy
 * KEYS resolved by the consumer via t() — never resolved here — so the copy
 * registry stays off this leaf.
 *
 * SENTINEL NON-VACUITY: the dist guard in tests/build/vendorPdfLazy.test.js
 * asserts this module is ABSENT from the entry closure. A standalone dead
 * `export const SENTINEL` would be tree-shaken out of the app bundle entirely
 * (the fate of AFFORDANCE_MANIFEST_LAZY_SENTINEL), making that guard vacuous —
 * "absent from entry" is trivially true for a string that appears in NO chunk.
 * So the sentinel is embedded as a PROPERTY of the retained frozen GUIDANCE_REGISTRY
 * object that lazy consumers read at runtime; object-literal properties are not
 * DCE'd once the object is retained, so the string lands in the lazy chunk. The
 * test additionally asserts PRESENCE in some chunk (upgrading the guard from
 * absence-only to a real non-vacuity check).
 *
 * @enforced-by tests/domain/guidanceRegistry.walker.test.js (inventory walker,
 *   census both directions, budget pin, firsts-backfill pin, register guard)
 * @enforced-by tests/build/vendorPdfLazy.test.js (lazy-leaf closure sentinel)
 */

export const GUIDANCE_REGISTRY_LAZY_SENTINEL = 'GUIDANCE_REGISTRY_LAZY_SENTINEL';

/** Lanes — inferred from surface + firsts, never asked (§3). */
export const GUIDANCE_LANES = Object.freeze(['tourist', 'keeper', 'sovereign', 'builder', 'reader']);

/** Registers — the two-register voice law (§4). 'note' is the Surveyor's-notes
 *  persona (W-GUIDE-2 supplies its content module); 'plain' is the house voice
 *  (software about software) and NEVER borrows the persona. W-GUIDE-1 ships all
 *  copy in the 'plain' register and the registry SHAPE ready for the notes. */
export const GUIDANCE_REGISTERS = Object.freeze(['note', 'plain']);

/** Budget classes — a coarse tag for the priority queue's tie-breaks + future
 *  frequency caps. Teaching (first-run pedagogy) < wayfinding (what-next) <
 *  lifecycle (return-visit / state-change accents). */
export const GUIDANCE_BUDGET_CLASSES = Object.freeze(['teaching', 'wayfinding', 'lifecycle']);

/** The mounted surfaces a whisper may target. A surface is "mounted" when a real
 *  component hosts it; the walker cross-checks every whisper.surface against this
 *  set AND against a source scan proving a host component names the surface. Map
 *  surfaces are intentionally ABSENT here — the map pane is owned by a parallel
 *  wave; its guidance dispositions register in a later, map-coordinated pass. */
export const GUIDANCE_SURFACES = Object.freeze([
  'dossier',        // the generated dossier (the coach's three preserved steps; the first-dossier
                    //   teaching band that hosted them was removed, site defects T, 2026-12-06)
  'wizard-postgen', // the post-generate what's-next coach (PostGenCoach)
  'home',           // the signed-in home hero (WelcomeBackCard)
  'config',         // inline config-field help (HelpPopover)
  // ── W-GUIDE-2: empty-states-as-invitations (§8). Each empty seam becomes a
  //    themed invitation registered here. 'realm' is the realm-DASHBOARD empty
  //    state (CampaignEmptyState), NOT the map canvas — the map-pane guidance
  //    surfaces stay reserved for the map-coordinated pass. ──────────────────
  'library',        // the empty library (SampleDashboard) — a Surveyor's-note invitation
  'gallery',        // the empty public gallery (GalleryList) — plain, community voice
  'realm',          // the empty realm dashboard (CampaignEmptyState) — plain, wayfinding
]);

/**
 * ⭐ THE PAGE OF ORIGIN (owner order, ODQ §934.29): "if you leave that page where it
 * happens, then the pop up does not follow you to the next page; if you return to that
 * page, then it will come back until you dismiss it."
 *
 * A whisper is born of a MOMENT, and a moment happens on a PAGE. `origin` names the
 * route view id(s) whose page opened that moment — the "Save this settlement" forward
 * moves belong to the Create page where the world was forged, the library invitation to
 * the Library, the realm teaching to the Realm. Off its origin the whisper is not
 * eligible at all, so leaving the page takes it away and returning brings it back; only
 * the explicit close retires it, through the device-local `sf:guidance:*` dismissal that
 * outlives the route, the reload and the session (src/lib/guidance.js).
 *
 * ⛔ FAIL-CLOSED, AND THAT IS THE POINT. `isWhisperEligible` refuses a whisper whose
 * caller supplied NO route, because the defect this law exists against was exactly a
 * host that never asked which page it was on: PostGenCoach was mounted in the App shell
 * (src/App.jsx), self-gating on "a settlement exists", so one generation left a fixed
 * card floating over the Library, the Gallery, the Compendium and the account page until
 * it was dismissed. A route-less context must therefore show NOTHING, never everything.
 *
 * These are route VIEW IDS from src/lib/routes.js (the `view` column), not paths — the
 * walker cross-checks every declared origin against that table, so a renamed route reds
 * here instead of silently orphaning a whisper.
 */
export const GUIDANCE_ORIGINS = Object.freeze([
  'generate',     // /create — the forge, and the dossier it opens onto
  'settlements',  // /settlements — the library, and a saved dossier re-read
  'home',         // /home — the signed-in welcome
  'gallery',      // /gallery — the community gallery
  'realm',        // /realm — the realm hub
  'map',          // /map — the realm's map alias (routes.js REDIRECTS map → realm,
                  //   but the view id exists and a deep link lands on it first)
]);

/**
 * @typedef {Object} GuidanceTrigger
 * @property {string} [first] - the firsts-map milestone that GATES eligibility
 *   (e.g. 'first_generate'); the whisper is eligible only once the milestone is
 *   available. Absent ⇒ no firsts gate.
 * @property {(ctx: GuidanceContext) => boolean} [condition] - a PURE extra
 *   predicate over the render context (never reads the store/DOM directly).
 */

/**
 * @typedef {Object} GuidanceWhisper
 * @property {string}  id            — stable unique id (the dismissal key stem).
 * @property {string}  surface       — one of GUIDANCE_SURFACES.
 * @property {'tourist'|'keeper'|'sovereign'|'builder'|'reader'} lane
 * @property {'note'|'plain'} register
 * @property {GuidanceTrigger} trigger
 * @property {number}  priority      — higher wins the single per-surface slot.
 * @property {string}  body          — copy KEY (resolved by the consumer via t()).
 * @property {string|null} [glossaryRef] - a Compendium anchor the lifeline links to.
 * @property {'teaching'|'wayfinding'|'lifecycle'} budgetClass
 * @property {boolean} [newbornOnly] - when true, suppressed for veterans (the
 *   firsts-backfill law: a veteran sees no newborn hints). Default true for the
 *   'teaching' class, false otherwise.
 * @property {string}  component     — the host component that mounts this whisper
 *   (the source-census cross-check).
 * @property {ReadonlyArray<string>} origin — the route view id(s) whose page opened this
 *   whisper's moment (GUIDANCE_ORIGINS). REQUIRED: a whisper with no origin renders
 *   nowhere, because a hint that belongs to no page belongs to every page.
 * @property {boolean} [summoned] - true when the reader OPENS this whisper themselves
 *   (HelpPopover's topic hints: a "?" beside a config label). A summoned whisper is not
 *   an unbidden pop-up, so it is addressed by id and sits OUTSIDE the one-at-a-time page
 *   budget — otherwise clicking "?" on the Create page would be silently swallowed by
 *   whatever teaching band happened to outrank it. Default false.
 */

/** @param {GuidanceWhisper} w */
const whisper = (w) => Object.freeze({
  glossaryRef: null,
  newbornOnly: w.budgetClass === 'teaching',
  summoned: false,
  ...w,
  trigger: Object.freeze({ ...w.trigger }),
  // Frozen so a consumer cannot push a route onto a whisper's origin at runtime and
  // re-open the follow-me-everywhere defect one mutation at a time.
  origin: Object.freeze([...(w.origin || [])]),
});

/**
 * THE WHISPERS. Seeded with W-GUIDE-1's re-registered keepers + the retired
 * PostGenCoach's preserved steps + the absorbed HelpPopover compendium hints.
 * @type {ReadonlyArray<GuidanceWhisper>}
 */
export const GUIDANCE_WHISPERS = Object.freeze([
  // ── THE FIRST-DOSSIER TEACHING BAND IS REMOVED (the sixteenth chair, site defects T,
  //    2026-12-06, under the owner's deferral). Its three cards printed one fixed example on
  //    every new account's first dossier, whatever the town held; its whisper
  //    `dossier_first_callouts` and its host FirstDossierCallouts went with it. A first
  //    dossier opens with no teaching card (tests/copy/firstDossierNoTeachingCard.test.jsx). ──
  // ── The retired PostGenCoach's three steps, PRESERVED as registered
  //    first_generate whispers (JUDGMENT, §5): the floating fixed dialog is
  //    gone; its copy survives in the inventory + guidance.postGenCoach.*. They
  //    were registered to the first-dossier teaching band, which never drew them
  //    (it read its own whisper alone); with that band removed (site defects T)
  //    they name PostGenCoach, the coach whose steps they were and the one host
  //    that weighs them in the page budget. Lower priority than the coach's own
  //    whisper, so nothing new draws and no new chrome is introduced. ─────────
  whisper({
    id: 'postgen_read_dossier',
    surface: 'dossier',
    origin: ['generate', 'settlements'],
    lane: 'reader',
    register: 'plain',
    trigger: { first: 'first_generate' },
    priority: 30,
    body: 'guidance.postGenCoach.read',
    budgetClass: 'teaching',
    component: 'PostGenCoach',
  }),
  whisper({
    id: 'postgen_watch_simulated',
    surface: 'dossier',
    origin: ['generate', 'settlements'],
    lane: 'reader',
    register: 'plain',
    trigger: { first: 'first_generate' },
    priority: 29,
    body: 'guidance.postGenCoach.simulated',
    budgetClass: 'teaching',
    component: 'PostGenCoach',
  }),
  whisper({
    id: 'postgen_save_it',
    surface: 'dossier',
    origin: ['generate', 'settlements'],
    lane: 'reader',
    register: 'plain',
    trigger: { first: 'first_generate' },
    priority: 28,
    body: 'guidance.postGenCoach.save',
    budgetClass: 'teaching',
    component: 'PostGenCoach',
  }),

  // ── Post-generate what's-next (PostGenCoach, the C4 component swap). The one
  //    wizard-postgen whisper is now HOSTED by the revived PostGenCoach coach
  //    (the standalone WizardNextSteps card it replaced is deleted). Still ONE
  //    whisper on the surface — the swap changed the renderer, not the budget.
  //    The read/watch/save teaching stays consolidated on the DOSSIER band
  //    (the postgen_* whispers above); the coach carries only the forward
  //    "what's next" moves, so the swap does not duplicate teaching. ──────────
  whisper({
    id: 'wizard_next_steps',
    surface: 'wizard-postgen',
    // ⭐ THE ORDER'S OWN CASE (§934.29). The forward moves are born at the forge, so
    // they belong to /create and nowhere else. This whisper's host used to be mounted
    // in the App shell and followed the reader to every route in the product.
    origin: ['generate'],
    lane: 'builder',
    register: 'plain',
    trigger: {
      first: 'first_generate',
      condition: (ctx) => !!ctx.data.hasSettlement,
    },
    priority: 50,
    newbornOnly: false,
    body: 'guidance.wizardNextSteps',
    budgetClass: 'wayfinding',
    component: 'PostGenCoach',
  }),

  // ── Return-visit resume (WelcomeBackCard, re-registered inventory). ───────
  whisper({
    id: 'home_welcome_back',
    surface: 'home',
    origin: ['home'],
    lane: 'keeper',
    register: 'plain',
    trigger: {
      condition: (ctx) => ctx.data.tier !== 'anon' && !!ctx.data.isReturn && !!ctx.data.hasLastSettlement,
    },
    priority: 40,
    newbornOnly: false,
    body: 'guidance.welcomeBack',
    budgetClass: 'lifecycle',
    component: 'WelcomeBackCard',
  }),

  // ── The absorbed HelpPopover compendium hints (§5): the inline COMPENDIUM_HINTS
  //    move into the registry with glossaryRefs. One whisper per config topic;
  //    the host (HelpPopover) selects by topic, so these share the 'config'
  //    surface but are addressed by id (topic), not by the per-surface budget. ──
  whisper({
    id: 'config_trade_route',
    surface: 'config', lane: 'builder', register: 'plain',
    origin: ['generate'], summoned: true,
    trigger: {}, priority: 10, newbornOnly: false,
    body: 'guidance.compendium.tradeRoute.body', glossaryRef: 'trade-routes',
    budgetClass: 'wayfinding', component: 'HelpPopover',
  }),
  whisper({
    id: 'config_terrain',
    surface: 'config', lane: 'builder', register: 'plain',
    origin: ['generate'], summoned: true,
    trigger: {}, priority: 10, newbornOnly: false,
    body: 'guidance.compendium.terrain.body', glossaryRef: 'terrain',
    budgetClass: 'wayfinding', component: 'HelpPopover',
  }),
  whisper({
    id: 'config_culture',
    surface: 'config', lane: 'builder', register: 'plain',
    origin: ['generate'], summoned: true,
    trigger: {}, priority: 10, newbornOnly: false,
    body: 'guidance.compendium.culture.body', glossaryRef: 'cultures',
    budgetClass: 'wayfinding', component: 'HelpPopover',
  }),
  whisper({
    id: 'config_monster_threat',
    surface: 'config', lane: 'builder', register: 'plain',
    origin: ['generate'], summoned: true,
    trigger: {}, priority: 10, newbornOnly: false,
    body: 'guidance.compendium.monsterThreat.body', glossaryRef: 'threat',
    budgetClass: 'wayfinding', component: 'HelpPopover',
  }),
  whisper({
    id: 'config_magic_level',
    surface: 'config', lane: 'builder', register: 'plain',
    origin: ['generate'], summoned: true,
    trigger: {}, priority: 10, newbornOnly: false,
    body: 'guidance.compendium.magicLevel.body', glossaryRef: 'magic',
    budgetClass: 'wayfinding', component: 'HelpPopover',
  }),
  whisper({
    id: 'config_tier',
    surface: 'config', lane: 'builder', register: 'plain',
    origin: ['generate'], summoned: true,
    trigger: {}, priority: 10, newbornOnly: false,
    body: 'guidance.compendium.tier.body', glossaryRef: 'tiers',
    budgetClass: 'wayfinding', component: 'HelpPopover',
  }),

  // ── W-GUIDE-2 §8: empty-states-as-invitations ─────────────────────────────
  // The empty library is the one non-commerce rest-point warm enough for the
  // Surveyor's persona (the note register). Its body is a guidance.notes.* key
  // (the register binding the walker checks); the actual variant is FNV-selected
  // by SurveyorNote at render, so the same keeper sees a stable line.
  whisper({
    id: 'library_empty_invitation',
    surface: 'library',
    origin: ['settlements'],
    lane: 'reader',
    register: 'note',
    trigger: { condition: (ctx) => (ctx.data.savedCount || 0) === 0 },
    priority: 40,
    body: 'guidance.notes.library.empty.a',
    budgetClass: 'teaching',
    component: 'SampleDashboard',
  }),
  // The public gallery empty state: community voice, PLAIN (a publish/discovery
  // surface — the persona precedence guard keeps it off the costume). Reuses the
  // existing gallery.emptyBody copy.
  whisper({
    id: 'gallery_empty_invitation',
    surface: 'gallery', lane: 'reader', register: 'plain',
    origin: ['gallery'],
    trigger: {}, priority: 40, newbornOnly: false,
    body: 'gallery.emptyBody', glossaryRef: null,
    budgetClass: 'wayfinding', component: 'GalleryList',
  }),
  // The empty realm dashboard: wayfinding, PLAIN (campaigns are a paid surface —
  // it speaks plain). The gold-callout recipe is already themed house voice.
  whisper({
    id: 'realm_empty_invitation',
    surface: 'realm', lane: 'sovereign', register: 'plain',
    origin: ['realm', 'map'],
    trigger: {}, priority: 40, newbornOnly: false,
    body: 'guidance.invitations.realm', glossaryRef: null,
    budgetClass: 'wayfinding', component: 'CampaignEmptyState',
  }),
  // ── W-COMPOSER-2: the mechanism whispers (the criterion's final clause —
  //    every mechanism ships its registered whisper; teaching rides existing
  //    organs beyond these: veto prose, LAPSED badges, the honest labels). ──
  whisper({
    id: 'realm_orders_teaching',
    surface: 'realm', lane: 'sovereign', register: 'plain',
    origin: ['realm', 'map'],
    trigger: {}, priority: 45,
    body: 'guidance.realmOrders', glossaryRef: null,
    budgetClass: 'teaching', component: 'RealmVerbComposer',
  }),
  whisper({
    id: 'realm_docket_teaching',
    surface: 'realm', lane: 'sovereign', register: 'plain',
    origin: ['realm', 'map'],
    trigger: {}, priority: 44,
    body: 'guidance.realmDocket', glossaryRef: null,
    budgetClass: 'teaching', component: 'RealmDocket',
  }),
]);

/**
 * THE LEGACY LEDGER (§2): the instructional-UI components from the census (§1)
 * NOT yet routed through the registry. Shrink-only — as a disposition lands, its
 * component moves off this list (registered) and the ceiling is lowered with it.
 * The walker asserts (a) length ≤ LEGACY_GUIDANCE_CEILING and (b) every source
 * instructional component is registered OR on this list (both directions).
 *
 * Seeded from the §1 census MINUS the components W-GUIDE-1 registers
 * (FirstDossierCallouts, since removed; WelcomeBackCard, HelpPopover) and the wizard-postgen
 * host. C4 revived that host as PostGenCoach (a registered whisper host, not
 * legacy) and DELETED the standalone WizardNextSteps card it replaced — so
 * neither is on this ledger. Map-pane instructional components stay here until
 * the map-coordinated pass.
 *
 * W-GUIDE-2 §8 burned down two: SampleDashboard + CampaignEmptyState are now
 * registered (the empty-states-as-invitations sweep), so they move OFF this
 * ledger and the ceiling lowers with them (8 → 6).
 */
export const LEGACY_GUIDANCE_COMPONENTS = Object.freeze([
  'PipelineReveal',
  'StaleNarrativeModal',
  'WorldMapTour',
  'HowToUse',
  'DesktopOnlyGate',
  'RealmMobileGate',
]);

/** The shrink-only ceiling for LEGACY_GUIDANCE_COMPONENTS (clamp-ratchet idiom). */
export const LEGACY_GUIDANCE_CEILING = LEGACY_GUIDANCE_COMPONENTS.length;

/**
 * UNWIRED WHISPERS (domain-region-dossier-guidance-2): whisper ids that are REGISTERED
 * here but whose host component does NOT yet consume the guidance registry — a file
 * exists, but the whisper does not actually RENDER through the selection/eligibility
 * machinery. The old walker's "mounted surface" check only proved the host .jsx exists
 * (file-exists ≠ renders); the strengthened check content-scans each host for guidance
 * integration (imports the registry AND references a selection call / the whisper id /
 * body / surface), which reds on these.
 *
 * ⚠️ SHRINK-ONLY, and W-R2-SURFACE OWNS THE BURN-DOWN: SURFACE wires each of these hosts
 * through the registry (or removes the whisper) and DELETES its id here as it lands. This
 * list is a DOCUMENTED, EMPTYING allowlist — not a licence. The census walker asserts (a)
 * every listed id is a real whisper, and (b) every listed id is genuinely unwired (no
 * stale entry once SURFACE wires it), so a wired whisper cannot hide here.
 */
// W-R2-SURFACE-2 (content-immersion-r2-3) BURNED THIS DOWN TO EMPTY: every host is
// now wired through the unified sf:guidance dismissal (lib/guidance) with its body
// rendered or its dismissal unified — RealmVerbComposer + RealmDocket mount the
// once-dead mechanism whispers; the wizard-postgen host (C4: PostGenCoach) rides the
// unified sf:guidance:wizard_next_steps dismissal; the
// four empty-invitation hosts (WelcomeBackCard, SampleDashboard, GalleryList,
// CampaignEmptyState) reference + dismiss their whispers. The walker is now FULLY
// STRICT: every whisper must render via its host — nothing hides here.
/** @type {readonly string[]} */
export const UNWIRED_WHISPERS = Object.freeze([]);

/** The shrink-only ceiling for UNWIRED_WHISPERS — now 0 (the walker is fully strict). */
export const UNWIRED_WHISPERS_CEILING = UNWIRED_WHISPERS.length;

/**
 * The retained registry object. The sentinel rides HERE (a live property of a
 * runtime-read frozen object) so it survives tree-shaking into the lazy chunk —
 * the non-vacuity fix. Consumers read `.whispers` / `.surfaces`, retaining the
 * whole object (and thus `.sentinel`).
 */
export const GUIDANCE_REGISTRY = Object.freeze({
  sentinel: GUIDANCE_REGISTRY_LAZY_SENTINEL,
  whispers: GUIDANCE_WHISPERS,
  surfaces: GUIDANCE_SURFACES,
});

/**
 * @typedef {Object} GuidanceContext
 * @property {(id: string) => boolean} isDismissed — whether the whisper's
 *   unified dismissal (sf:guidance:*) is set for this device.
 * @property {(firstKey: string) => boolean} firstAvailable — whether the firsts
 *   milestone has been reached (derived from store signals).
 * @property {boolean} isNewborn — true when the user is NOT a veteran (no saves);
 *   gates newbornOnly whispers.
 * @property {Record<string, unknown>} data - surface-specific signals for condition().
 * @property {string} route — the ACTIVE route view id (src/lib/routes.js `view`). A
 *   whisper is eligible only on a page it declares as an origin; a missing route makes
 *   every whisper ineligible (fail-closed — see the GUIDANCE_ORIGINS header).
 */

/** Whispers targeting a surface, highest-priority first. @param {string} surface */
export function whispersForSurface(surface) {
  return GUIDANCE_WHISPERS
    .filter((w) => w.surface === surface)
    .sort((a, b) => b.priority - a.priority);
}

/**
 * Is a whisper eligible to render, given the context? Pure — no side effects.
 * @param {GuidanceWhisper} w
 * @param {GuidanceContext} ctx
 */
export function isWhisperEligible(w, ctx) {
  // ⭐ THE PAGE OF ORIGIN IS THE FIRST QUESTION (§934.29), and it is asked FAIL-CLOSED:
  // no declared origin, or no route on the context, means this whisper renders nowhere.
  // The alternative — treating "I don't know what page this is" as "show it" — is the
  // exact shape of the defect the order cures.
  if (!isWhisperOnRoute(w, ctx.route)) return false;
  if (ctx.isDismissed(w.id)) return false;
  if (w.newbornOnly && !ctx.isNewborn) return false;
  if (w.trigger.first && !ctx.firstAvailable(w.trigger.first)) return false;
  if (w.trigger.condition && !w.trigger.condition(ctx)) return false;
  return true;
}

/**
 * Is this whisper's moment one that happened on `route`? Total and fail-closed: an
 * absent route, an empty origin, or a route the whisper does not claim all answer no.
 * @param {GuidanceWhisper} w
 * @param {string|null|undefined} route the active route view id
 * @returns {boolean}
 */
export function isWhisperOnRoute(w, route) {
  if (!route) return false;
  const origin = w?.origin;
  if (!Array.isArray(origin) || origin.length === 0) return false;
  return origin.includes(route);
}

/**
 * Every whisper whose page of origin includes `route`, highest-priority first.
 * Read off the retained GUIDANCE_REGISTRY object, so the lazy consumer that asks the page
 * budget (PostGenCoach) keeps the sentinel in its chunk now that FirstDossierCallouts, the
 * object's former reader, is removed (tests/build/vendorPdfLazy.test.js non-vacuity).
 * @param {string} route
 */
export function whispersForRoute(route) {
  return GUIDANCE_REGISTRY.whispers
    .filter((w) => isWhisperOnRoute(w, route))
    .sort((a, b) => b.priority - a.priority);
}

/**
 * THE BUDGET: select the ONE whisper that renders on a surface (the highest-
 * priority eligible one), or null. This is the pressureSuggestions cap-and-dedupe
 * walker generalized to a per-surface single slot — a second whisper can never
 * render (the budget pin).
 * @param {string} surface
 * @param {GuidanceContext} ctx
 * @returns {GuidanceWhisper|null}
 */
export function selectWhisper(surface, ctx) {
  for (const w of whispersForSurface(surface)) {
    if (isWhisperEligible(w, ctx)) return w;
  }
  return null;
}

/**
 * ⭐ THE PAGE BUDGET (§934.29, "one hint at a time"): the single UNBIDDEN whisper a page
 * may show, across every surface that page hosts, chosen by priority — never a stack.
 *
 * The per-surface budget above is not enough on its own, because one page hosts several
 * surfaces: /create carries `dossier` (the teaching band), `wizard-postgen` (the forward
 * moves) and `config` at once, and two of those would otherwise open together on a
 * newborn's first forge. Priority decides, and the loser waits for the winner to be
 * closed rather than stacking beside it.
 *
 * ⚠ SUMMONED WHISPERS ARE NOT IN THIS BUDGET and must not be: HelpPopover's six config
 * hints open because the reader clicked "?" beside a label. Folding them in would mean a
 * teaching band outranking a question the reader just asked out loud.
 *
 * @param {string} route the active route view id
 * @param {GuidanceContext} ctx
 * @returns {GuidanceWhisper|null}
 */
export function selectPageWhisper(route, ctx) {
  for (const w of whispersForRoute(route)) {
    if (w.summoned) continue;
    if (isWhisperEligible(w, { ...ctx, route })) return w;
  }
  return null;
}

/**
 * Derive whether a guidance FIRST milestone is available from plain store
 * signals - the "derive rather than flag" path (§3). All of W-GUIDE-1's live
 * whispers gate on DERIVABLE firsts, so the firsts logic lives HERE (a pure lazy
 * leaf, ZERO eager bytes) rather than growing an eager feature-flag map and
 * blowing the first-paint budget. A future wave that needs a NON-derivable first
 * (first_treaty_strain, first_docket, ...) mints a device-local first-marker in
 * the sf:guidance:* lane (src/lib/guidance.js, under the same try/catch
 * discipline as the dismissals) and extends this switch alongside its whisper
 * (the criterion clause). The old onboarding-slice hints map that used to host
 * such flags was retired 2026-07-27 and is not the forward path.
 * Veterans (saves exist) never re-see a derivable milestone.
 * @param {string} key
 * @param {{ hasSettlement?: boolean, savedCount?: number }} signals
 * @returns {boolean}
 */
export function deriveGuidanceFirst(key, signals) {
  const savedCount = signals.savedCount || 0;
  switch (key) {
    case 'first_generate': return !!signals.hasSettlement || savedCount > 0;
    case 'first_save': return savedCount > 0;
    default: return false;
  }
}

/**
 * Whether the user is a NEWBORN (no library yet) rather than a veteran - gates
 * every newbornOnly whisper so a returning user with saved work is never shown
 * first-run teaching (the firsts-backfill law, PINNED).
 * @param {number} savedCount
 * @returns {boolean}
 */
export function deriveGuidanceNewborn(savedCount) {
  return (savedCount || 0) === 0;
}

/** A whisper by id (the topic-addressed path, e.g. HelpPopover). @param {string} id */
export function whisperById(id) {
  return GUIDANCE_WHISPERS.find((w) => w.id === id) || null;
}

/** Every registered whisper id (walker helper). */
export function allWhisperIds() {
  return GUIDANCE_WHISPERS.map((w) => w.id);
}

/** The set of host components the registry claims (walker census helper). */
export function registeredComponents() {
  return [...new Set(GUIDANCE_WHISPERS.map((w) => w.component))];
}
