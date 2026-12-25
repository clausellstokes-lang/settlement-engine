/**
 * persistMerge.js — the custom zustand-persist `merge` for the app store (store-6).
 *
 * zustand's DEFAULT merge is a SHALLOW top-level spread — `{ ...currentState,
 * ...persistedState }` — so a returning user's persisted `config` object REPLACES
 * DEFAULT_CONFIG wholesale. Any key added to DEFAULT_CONFIG after they last saved then
 * reads `undefined` for them, while a FRESH user gets the default: a silent config-shape
 * fork between cohorts that reaches the generator as input (the owner's most-bitten
 * class — a write that survives one path and ghosts another, in persistence-shape form).
 *
 * This merge deep-merges `config` (and the four toggle maps) OVER their defaults, so a
 * returning user's missing keys backfill to exactly what a fresh user gets, while the
 * top-level spread still restores every other slice's methods + state. Extracted to a
 * leaf so it is unit-testable without importing the whole store (which has boot-time
 * side effects).
 *
 * @param {any} persistedState the rehydrated (partialized) blob from storage
 * @param {any} currentState   the freshly-created store state (all slices + defaults)
 * @param {number} [nowMs]     the clock a visitor's town with no stamp of its own is stamped by
 * @returns {any} the merged state the store adopts on rehydrate
 */
import { DEFAULT_CONFIG } from './configSlice.js';
import { derivedSettlementIdOf } from '../domain/settlementId.js'; // point 124c K6: the adopted draft holds its id
import { DEFAULT_DISPLAY_PREFS } from './displayPrefsSlice.js';
import {
  inferLegacyUserContentTunableIntent,
  normalizeUserContentTunableIntent,
} from '../domain/content/userContentTunableIntent.js';

/**
 * The persisted anonymous draft, or null when the blob does not carry a genuine
 * one. FAIL CLOSED: only a plain object with a truthy `settlement` counts. An
 * absent key (a blob written before the draft existed), a bare `true` or a
 * string (a hand-edited or half-migrated blob), an empty `{}` (a stale envelope
 * whose payload was dropped) and an array all read as NOT ANONYMOUS, so the
 * draft is not adopted rather than adopted on a guess.
 *
 * THE PAYLOAD IS LIFTED VERBATIM. The draft's ORIGIN is not inside it and never
 * was: it is derived below from the fact that an envelope was adopted at all,
 * which is the only thing this envelope has ever meant. Copying the payload to
 * stamp it would also cost the byte-identity the whole design rests on — a save
 * taken after a reload must write exactly what a save taken before it would.
 *
 * THE GENERATION STAMP RIDES BESIDE THE PAYLOAD, never inside it, for the same reason:
 * `generatedAt` is the store-root ISO stamp the generate action writes, and it is carried
 * only when the envelope has one, so an envelope written before it existed reads back
 * exactly as it was written.
 *
 * @param {unknown} envelope the blob's `anonDraft` value
 * @returns {{ settlement: any, lastSeed: any, generatedAt?: string }|null}
 */
export function readAnonDraft(envelope) {
  if (!envelope || typeof envelope !== 'object' || Array.isArray(envelope)) return null;
  const draft = /** @type {Record<string, any>} */ (envelope);
  if (!draft.settlement) return null;
  return {
    settlement: draft.settlement,
    lastSeed: draft.lastSeed ?? null,
    ...(typeof draft.generatedAt === 'string' ? { generatedAt: draft.generatedAt } : {}),
  };
}

/**
 * The record holding an id: as it is where it holds a non-empty string id, else a copy given the normalize's id.
 * @param {any} settlement @returns {any}
 */
function withDerivedId(settlement) {
  if (!settlement || typeof settlement !== 'object' || (typeof settlement.id === 'string' && settlement.id !== '')) return settlement;
  return { ...settlement, id: derivedSettlementIdOf(settlement) };
}

export function mergePersistedState(persistedState, currentState, nowMs = Date.now()) {
  const persisted = /** @type {Record<string, any>} */ (persistedState || {});
  const current = /** @type {Record<string, any>} */ (currentState || {});
  // THE ANONYMOUS DRAFT, LIFTED OUT OF ITS ENVELOPE (2026-09-18). The envelope is
  // a TRANSPORT and is consumed here: the draft simply becomes live state.
  //
  // ⭐ WHAT IS HANDED IN IS ADOPTED, WHATEVER THE SESSION TURNS OUT TO BE. Whether this load of the tab may take the town up at
  // all is asked before this (store/tabDraft.js). Rehydrate is synchronous and Supabase resolves the session a moment afterwards,
  // so this code cannot know who is booting, and it need not: the projection simply stops writing the town while somebody is
  // signed in (persistProjection.js).
  const anonDraft = readAnonDraft(persisted.anonDraft);
  const configExplicitFields = Object.hasOwn(persisted, 'configExplicitFields')
    ? normalizeUserContentTunableIntent(persisted.configExplicitFields)
    : inferLegacyUserContentTunableIntent(persisted.config);
  return {
    ...current,
    ...persisted,
    // Deep-merge config over DEFAULT_CONFIG so newly-added default keys survive for a
    // returning user whose persisted config predates them.
    config: { ...DEFAULT_CONFIG, ...(persisted.config || {}) },
    // Pre-intent blobs can prove only non-default authored values. Default-valued
    // fields stay unmarked so an environment can supply its own defaults rather
    // than every materialized DEFAULT_CONFIG key becoming an accidental veto.
    configExplicitFields,
    // The toggle maps default to {} today, so this currently equals the shallow merge —
    // but it makes them robust the moment any gains a seeded default, closing the same
    // class for those keys too.
    institutionToggles: { ...(current.institutionToggles || {}), ...(persisted.institutionToggles || {}) },
    categoryToggles:    { ...(current.categoryToggles || {}),    ...(persisted.categoryToggles || {}) },
    goodsToggles:       { ...(current.goodsToggles || {}),       ...(persisted.goodsToggles || {}) },
    servicesToggles:    { ...(current.servicesToggles || {}),    ...(persisted.servicesToggles || {}) },
    // Same cohort-fork cure as `config`, for the persisted display-preference bag
    // (R-5b): a blob written before a preference existed — including one written
    // before the bag itself existed — backfills to the shipped default instead of
    // reading undefined at the consumer.
    displayPrefs:       { ...DEFAULT_DISPLAY_PREFS, ...(persisted.displayPrefs || {}) },
    // Lifted out of the envelope, or the slice defaults when the blob carries no
    // genuine anonymous draft. Written AFTER the spread so a hand-edited blob
    // cannot smuggle a top-level `settlement` past the envelope check.
    // K6 (point 124c): ADOPTED HOLDING ITS ID. Every other load road normalizes, so a record holds its id in memory before a
    // page keys on it; this one adopted the draft raw, and a draft with no id (written before ids, or by hand) keyed its
    // pages on its NAME, and a rename re-dealt them. It takes the id the normalize stamps (`domain/settlementId.js`, one
    // rule; the normalize itself is a lazy closure kept off first paint, so only its id step is taken here); a draft that
    // holds an id is adopted byte for byte.
    settlement:        anonDraft ? withDerivedId(anonDraft.settlement) : (current.settlement ?? null),
    lastSeed:          anonDraft ? anonDraft.lastSeed : (current.lastSeed ?? null),
    // The draft's birth; one that predates the stamp is stamped now.
    generatedAt:       anonDraft
      ? (anonDraft.generatedAt ?? new Date(nowMs).toISOString())
      : (current.generatedAt ?? null),
    // THE ORIGIN, DERIVED — never read out of the blob, so a hand-edited one cannot
    // assert it. Adopting the envelope IS the claim that an anonymous session wrote
    // this world; anything else in the editor after a rehydrate came from a source
    // an account owns, so 'account' is the fail-closed answer. Written AFTER the
    // spread for the same reason as its neighbours: it is session state, absent from
    // the projection, and a blob carrying it must not smuggle one past.
    draftOrigin:       anonDraft ? 'anon' : 'account',
  };
}
