/**
 * The complete device-local Zustand persistence projection.
 *
 * Keeping this as a named pure seam makes the persisted shape executable in
 * tests. Capabilities, reporter leases, auth, and every other owner/session
 * field are excluded by construction rather than by serialization luck. Missing
 * fields are restored by persistMerge.
 *
 * ⭐ THE ONE GENERATED WORLD THAT IS KEPT: A VISITOR'S TOWN NOT SAVED, AND IN ITS TAB ALONE (the owner's order of 2026-12-25: left
 * without saving, it is lost). It rides in this projection as `anonDraft` and is parted from the rest on its way to storage
 * (store/tabDraft.js): the device never holds it, the tab's own storage does, and only a reload of that tab takes it up again.
 * No other tab can reach that storage, so a write is always about this tab's own town: the town, or nothing.
 *
 * MEASURED: a TOWN at 4,000 population serializes to 141,607-192,830 B across five seeds, the fattest world the engine makes (a
 * 59,248-population metropolis) to 217,286 B, a small fraction of a tab's storage.
 *
 * SCOPED TO ANON ON PURPOSE. A signed-in keeper's town belongs in their library, and their save path covers the interrupted save
 * (lib/pendingSaveDraft.js).
 *
 * ⭐⭐ THE ONE RULE (2026-09-18, ODQ §934.8). The town is written when, and only when, the world in the editor was BORN ANONYMOUS and
 * nobody is signed in right now: `state.draftOrigin === 'anon' && auth.user == null`. Nothing else ever writes it.
 *
 * `draftOrigin` is TRANSIENT STORE-ROOT STATE, and deliberately not a key on the settlement. It is set at the birth
 * (settlementGenerateAction.js), DERIVED on every rehydrate (persistMerge.js: 'anon' when this load took the town up, 'account'
 * otherwise), re-stamped when a signed-in person makes the world theirs (claimSettlementForAccount), and nulled at the
 * settlement-swap chokepoint, so a door that installs a world without answering the question fails CLOSED. It is absent from this
 * projection on purpose: a derived session fact that persisted itself could outlive the session it describes.
 *
 * ⛔ AND "ANONYMOUS TIER" IS NOT THE SAME QUESTION AS "AN ANONYMOUS WORLD", which is why the condition names the ORIGIN and the
 * USER, never the tier. Sign-out sets tier 'anon' and leaves the editor's settlement standing. A tier-only gate would keep the
 * DEPARTING ACCOUNT's world, possibly one of their saves, for the next visitor in this tab. That world's origin is 'account', so it
 * is refused here by the same one rule.
 *
 * ⚠ The whole settlement is persisted, not a projection of it. A restored draft
 * must be byte-identical to the one generated, or saving after a reload would
 * write a thinner world than saving before it — the same-path/other-path write
 * that this codebase has been bitten by before.
 */

/** The localStorage key zustand's persist writes this projection under, named ONCE: `src/store/index.js` takes its `name` from here. */
export const PERSIST_KEY = 'settlementforge';

export function partializeStoreState(state) {
  // Destructured, and the envelope below is built from SHORTHAND, on purpose:
  // the persist-shape walker (tests/store/lifecycleRoundTrip) discovers this
  // projection's keys by scanning the return block for `name: state.field`, so an
  // inline `{ settlement: state.settlement }` inside the envelope would register
  // as two more TOP-LEVEL persisted keys that do not exist.
  const { settlement = null, lastSeed = null, generatedAt = null } = state || {};
  return {
    config: state.config,
    configExplicitFields: state.configExplicitFields,
    institutionToggles: state.institutionToggles,
    categoryToggles: state.categoryToggles,
    goodsToggles: state.goodsToggles,
    servicesToggles: state.servicesToggles,
    // Device-scoped display preferences, deliberately separate from session UI.
    displayPrefs: state.displayPrefs,
    // World play-mode preference; additive and absent-tolerant on older blobs.
    advanceAutoResolve: state.advanceAutoResolve,
    // A visitor's town, as ONE envelope (see the header): never a bare settlement and never a lone flag. It goes in on TWO
    // conditions: nobody is signed in NOW, and the editor's recorded origin says an anonymous session made this world. A world
    // installed by a door that set no origin leaves the origin null, which is not 'anon', so it fails closed.
    // ⚠ The value expression must keep OPENING on `state.` — the persist-shape
    // walker (tests/store/lifecycleRoundTrip) discovers this projection's keys by
    // scanning the return block for a key followed by a `state` member read, so a
    // key whose value opens on a local reads to it as a REMOVED persisted key.
    // (Which is also why this note may not spell that pattern out: the scan would
    // count the example as a key.)
    anonDraft: state.auth?.user == null && state.draftOrigin === 'anon' && settlement
      ? { settlement, lastSeed, ...(typeof generatedAt === 'string' ? { generatedAt } : {}) }
      : null,
  };
}
