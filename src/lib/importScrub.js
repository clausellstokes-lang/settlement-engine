// The law marker's ONE spelling, read from the dependency-free leaf that declares
// it rather than re-typed in a strip: a second copy of `_livingContentLawVersion`
// is exactly the drift that leaf exists to prevent. It imports nothing, so this
// edge costs no closure. (It sits above the module docblock because that block is
// also `scrubImportedConfig`'s JSDoc and must abut its function.)
import { LIVING_CONTENT_LAW_CONFIG_KEY } from '../domain/content/livingContentLawVersion.js';
import { withoutOwnerMark } from '../domain/townRename.js'; // point 124c (C): the owner's rename mark
// point 129 (129-S9): the save layer's own phantom predicate (a zero-import module, already on
// every import's path; its spelling is joined to the editor leaf's by tests/store/phantomQuota.test.js).
import { isPhantomSave } from './saveAccess.js';
import { fillBareEditRecords } from '../domain/servedEditRecords.js';

/**
 * importScrub.js — the SINGLE writer for the imported-settlement dormancy strip.
 *
 * An imported settlement (a gallery clone or an account-file import) must arrive
 * DORMANT: it carries NO foreign pantheon, NO foreign coin, and cannot regenerate its
 * unsanitized original. ALL THREE import paths — galleryImportSettlement.js,
 * galleryImportMap.js and accountImport.js — route their scrub through here, so a NEW
 * deity/faith embed key can never re-open the resurrection gap in one path only
 * (store-4: cultDeitySnapshots was missed by both hand-maintained strips).
 *
 * FOUR STRIPS, at two levels, because the hazards live at two levels:
 *   • `scrubImportedConfig`   — over `settlement.config` (seed + faith embeds);
 *   • `scrubImportedTreasury` — over the SETTLEMENT (the W-COIN state coin ledger,
 *     which lives at `economicState.treasury` and is therefore unreachable from the
 *     config destructure — see that function's own note);
 *   • `scrubGalleryImportLivingContent` — over the SETTLEMENT, on the GALLERY paths
 *     ONLY (the two custom-content exactness records + the living-content law
 *     marker). Its own note says why it is gallery-scoped and why the account path
 *     must NOT share it.
 *   • `scrubImportedEditState` — over the SETTLEMENT (the editor's two private keys).
 *   • `scrubImportedPhantomSeed` — over the SETTLEMENT, on the ACCOUNT import (point 129,
 *     ruling 129-S9): a phantom record's own seed, which the Forge would generate from.
 *   • `scrubImportedSeeds` — over the SETTLEMENT and every version-history SNAPSHOT, on the
 *     ACCOUNT import (point 129, ruling 129-S10): the root `_seed`, the phantom's seed, and the
 *     seed keys of `config` and `_config` (`scrubImportedConfigSeedKeys`), so no seed a file
 *     names is one revert away from the live record.
 *
 * The keys dropped, and why each is a dormancy hazard:
 *   • primaryDeitySnapshot / cultDeitySnapshots — the religion subsystem gate flips
 *     ON when either is present (subsystemActivation.js), and both survive the
 *     server's public projection (they are revealed content), so this CLIENT strip is
 *     the ONLY dormancy guard. Left in place, a foreign god the importer never
 *     authored enters their pantheon ratchet.
 *   • primaryDeityRef — the account-scoped `deity:<scope>:<slug>` identity ref the
 *     snapshot resolves against; useless (and cross-account) once imported.
 *   • faithProfile — the pulse's live projection of that pantheon (piety / martial /
 *     divine-mandate), read directly by martialReadiness / legitimacy / fidelityNoise
 *     WITHOUT the subsystem gate; a dormant import must carry no faith projection or a
 *     foreign pantheon's effects ghost in even while the gate stays closed.
 *   • _seed — dropped so the deterministic engine can never regenerate the
 *     pre-sanitization original from the imported copy.
 *
 * Pure: returns the input unchanged when it is not a plain object (a legacy save may
 * carry a null/absent config).
 *
 * @param {Record<string, any>|null|undefined} config
 * @returns {Record<string, any>|null|undefined}
 */
export function scrubImportedConfig(config) {
  if (!config || typeof config !== 'object' || Array.isArray(config)) return config;
  const {
    // eslint-disable-next-line no-unused-vars -- intentional drop of seed + faith embeds
    _seed, primaryDeityRef, primaryDeitySnapshot, cultDeitySnapshots, faithProfile,
    ...rest
  } = /** @type {Record<string, any>} */ (config);
  return rest;
}

/**
 * THE IMPORT COIN STRIP (W-COIN A1.8) — an imported settlement arrives COINLESS.
 *
 * ⚠ WHY THIS IS A SECOND FUNCTION RATHER THAN A SIXTH KEY IN THE DESTRUCTURE ABOVE.
 * `scrubImportedConfig` strips keys from `settlement.config`. The state treasury does
 * NOT live in config — it lives at `settlement.economicState.treasury`, written only by
 * the pulse (domain/worldPulse/treasury.js#advanceTreasury). Adding `treasury` to the
 * destructure above would have been a NO-OP that read like a guarantee, which is the
 * worst of both: A1.8 shipped as a false green. So the strip is expressed at the level
 * it is stated — the settlement — and this module stays what its header says it is: the
 * SINGLE WRITER for the imported-settlement dormancy strip.
 *
 * WHY IT IS A DORMANCY HAZARD, in the same voice as the keys above: coin is a CONSERVED
 * stock with exactly one mint, and every coin in a world is meant to be traceable to a
 * receipted mint on that world's own ledger. A foreign balance riding in on an import
 * would be coin that no tick of this campaign ever minted — untraceable by construction,
 * and immune to the no-backfill law because that law is enforced at the writer, which
 * never sees an import. Stripping at the boundary is what keeps the conservation claim
 * true across the one path that can smuggle a stock in from outside.
 *
 * Pure, and REFERENCE-IDENTICAL when there is nothing to strip: a settlement with no
 * treasury key (which is every settlement in every dark campaign, i.e. all of them
 * today) comes back as the very object that went in, so this can never move a byte on
 * the dormant path.
 *
 * @param {Record<string, any>|null|undefined} settlement
 * @returns {Record<string, any>|null|undefined}
 */
export function scrubImportedTreasury(settlement) {
  if (!settlement || typeof settlement !== 'object' || Array.isArray(settlement)) return settlement;
  const economicState = settlement.economicState;
  if (!economicState || typeof economicState !== 'object' || Array.isArray(economicState)) return settlement;
  if (!Object.hasOwn(economicState, 'treasury')) return settlement;
  const {
    // eslint-disable-next-line no-unused-vars -- intentional drop of a foreign coin ledger
    treasury,
    ...restEconomicState
  } = /** @type {Record<string, any>} */ (economicState);
  return { ...settlement, economicState: restEconomicState };
}

/**
 * THE GALLERY-INGEST LIVING-CONTENT STRIP (lane L-MAT-FIX, DEF-1).
 *
 * A gallery clone is a copy of ANOTHER account's world. Two records on it are
 * account-scoped EXACTNESS claims — `customContentRoster` (which reviewed
 * living-content definitions were in scope for that run) and
 * `customContentProvenance` (which of them materialized) — and both are keyed on
 * `customDefinition*` identifiers that belong to the SOURCE account's ledger.
 * The account-file importer resolves those identifiers through an archive-backed
 * identity map, or drops the whole record and says so. THIS boundary has no
 * identity map and never can: a gallery dossier carries no archive, no receipt
 * and no pack, so there is nothing to resolve against. A DROP is therefore the
 * honest act — the alternative is a destination world asserting an exact scope
 * in a namespace where those ids mean nothing.
 *
 * The living-content law marker goes with them, and that is the same claim one
 * level down. The public projection drops the roster but lets the marker ride
 * (it discloses birth-era law only), so an ingest that kept the marker would
 * import a world that says it was born under the roster law while carrying no
 * roster — a world that lies about its own scope, permanently, because nothing
 * downstream re-mints a roster. Dropping the marker makes the imported clone say
 * what it is: a v1 world with no exactness record.
 *
 * ⛔ WHY THIS IS GALLERY-SCOPED AND MUST NOT MOVE INTO `scrubImportedConfig`.
 * That destructure is shared by all three import paths, and the ACCOUNT path is
 * the user's OWN estate moving between their OWN accounts. There the roster is
 * REMAPPED (accountImportBody.js, through the archive receipt) rather than
 * dropped, and the marker is a saved world's immutable birth law — erasing it
 * would silently reclassify a v2 world as v1, and would leave the remapped
 * roster attached to a world that denies the law that minted it. Two different
 * boundaries, two different honest acts; the single-writer module holds both.
 *
 * Pure, and REFERENCE-IDENTICAL when there is nothing to strip: a settlement
 * with none of the three keys comes back as the very object that went in.
 * ⚠ THE PARENTHESIS HERE SAID "which is every settlement this build generates,
 * the dial being dormant", AND THE DIAL WAS LIT ON 2026-09-08. A generated world
 * now carries the law marker on its config, so the reference-identical branch is
 * taken for a NARROWER set than it was: worlds born before the flip, and imported
 * worlds carrying none of the three. The strip itself is unchanged, and it never
 * rested on the dial — a record reaches this boundary from an import FILE, which
 * is exactly where one comes from with no dial moving at all.
 *
 * @param {Record<string, any>|null|undefined} settlement
 * @returns {Record<string, any>|null|undefined}
 */
export function scrubGalleryImportLivingContent(settlement) {
  if (!settlement || typeof settlement !== 'object' || Array.isArray(settlement)) return settlement;
  const hasRecord = Object.hasOwn(settlement, 'customContentRoster')
    || Object.hasOwn(settlement, 'customContentProvenance');
  const config = settlement.config;
  const configIsRecord = Boolean(config) && typeof config === 'object' && !Array.isArray(config);
  const hasMarker = configIsRecord && Object.hasOwn(config, LIVING_CONTENT_LAW_CONFIG_KEY);
  if (!hasRecord && !hasMarker) return settlement;
  const {
    // eslint-disable-next-line no-unused-vars -- intentional drop of two source-account exactness records
    customContentRoster, customContentProvenance,
    ...rest
  } = /** @type {Record<string, any>} */ (settlement);
  if (!hasMarker) return rest;
  const {
    // The underscore-prefixed binding is the intentional drop of a foreign
    // world's birth-law marker; the lint config already admits that name shape,
    // so no disable directive is needed (and an unused one is itself a warning).
    [LIVING_CONTENT_LAW_CONFIG_KEY]: _livingContentLawVersion,
    ...restConfig
  } = /** @type {Record<string, any>} */ (config);
  return { ...rest, config: restConfig };
}

/**
 * THE IMPORT EDIT-STATE STRIP (EM-B3d, design §11 and §12 item 4) — an imported
 * settlement arrives with NO editor state.
 *
 * `dmLayer` records which fields on a record are the DM's own and `decrees` is the
 * ordered registry of what they have staged. Both are the AUTHOR'S working session,
 * not a property of the town, and design §11 says edits do not travel. EM-B3a veiled
 * them on every way OUT (the two public projections, the realm snapshot, the backup
 * export and the server scanner); this is the same claim on the way IN, at the one
 * boundary a record can arrive from outside the owner's own account.
 *
 * WHY IT IS A DORMANCY HAZARD, in the voice of the strips above: an imported layer
 * would assert that fields of a world this keeper never edited are nonetheless the
 * DM's, and an imported registry would seat another table's half-finished orders in
 * this campaign's editor — both keyed to entities and ticks that mean nothing here.
 *
 * ⛔ WHY IT IS A FOURTH FUNCTION RATHER THAN TWO MORE NAMES IN `scrubImportedConfig`:
 * both keys sit on the SETTLEMENT, not on `settlement.config`, so adding them to that
 * destructure would be a NO-OP that read like a guarantee — the same reasoning
 * `scrubImportedTreasury`'s own note records, and the reason store-4 shipped.
 *
 * ⛔ AND WHY THE KEYS ARE NEVER READ AS PROPERTIES HERE. A destructure-drop and an
 * `Object.hasOwn` probe are invisible to the observed-shape detector, which counts a
 * read only at a property access; `settlement.dmLayer` would mint a register row for
 * a key no generated record carries. Measured, not assumed (EM-B3d §6).
 *
 * ⛔ BOTH KEYS NOW HAVE WRITERS, AND NAMING THEM IS THE POINT (U47). This note used to
 * say that nothing in src/ wrote either one, citing `recordRegister.js`'s
 * NOT_YET_WRITTEN_KEYS; they LEFT that list at the observed-shape register's schema-23
 * rung, which is where the claim stopped being a declaration and became a measured one.
 * The writers, by name: `dmLayer` from `src/store/editSlice.js`'s two
 * `state.settlement.dmLayer = applied.layer` sites, and `decrees` from that same
 * module's `commitRegistry` (`state.settlement.decrees = decrees`), with the rewind in
 * `campaignWorldPulseDeferred.js` restoring `decrees` on the undo path. Every one of
 * them runs on the EDITING keeper's own machine, one lifecycle step outside generation,
 * which is exactly what makes an arriving record's copy of them another table's session
 * and this strip the thing that drops it.
 *
 * Pure, and REFERENCE-IDENTICAL when there is nothing to strip: a settlement carrying
 * neither key — which is every GENERATED record, since generation produces neither
 * (`recordRegister.js`'s GENERATED_KEYS) — comes back as the very object that went in,
 * so an import of a world nobody edited cannot move a byte.
 *
 * @param {Record<string, any>|null|undefined} settlement
 * @returns {Record<string, any>|null|undefined}
 */
export function scrubImportedEditState(settlement) {
  if (!settlement || typeof settlement !== 'object' || Array.isArray(settlement)) return settlement;
  // THE LEDGER-LEAK CURE: a served record carries each edit bare (`{}`); the importer's copy
  // makes each whole from its field (domain/servedEditRecords.js :: fillBareEditRecords), so the
  // author's edited cards stay user canon and Revert is a no-op. Identity when none is bare.
  return dropEditorState(fillBareEditRecords(settlement));
}

/**
 * The editor's two private keys dropped (EM-B3d, above). Identity when neither is present.
 * @param {Record<string, any>} settlement
 * @returns {Record<string, any>}
 */
function dropEditorState(settlement) {
  if (!Object.hasOwn(settlement, 'dmLayer') && !Object.hasOwn(settlement, 'decrees')) return settlement;
  const {
    // eslint-disable-next-line no-unused-vars -- intentional drop of the editor's two private keys
    dmLayer, decrees,
    ...rest
  } = /** @type {Record<string, any>} */ (settlement);
  return rest;
}

/**
 * AN IMPORTED PHANTOM ARRIVES WITHOUT ITS SEED (point 129, ruling 129-S9).
 *
 * A phantom record (an off-stage counterparty, `domain/edit/phantoms.js`) carries its own
 * `seed`, and the Forge promotes the phantom into the settlement that seed names
 * (`store/settlementGenerateAction.js`). A town row's seeds are dropped on import (`_seed`
 * above, the envelope's column, `config._seed`), but this one key was not, so a seed written
 * into an account file survived the import and the Forge generated from it: a manual way to
 * put a seed in. The record is KEPT (an honest export holds a DM's off-stage counterparties;
 * refusing the row would lose them); only its seed goes, and the Forge mints one for a phantom
 * that carries none. The cost, named: an imported phantom forges a different town than the
 * same phantom would have before the export.
 *
 * Pure, and REFERENCE-IDENTICAL for anything that is not a phantom record holding a seed.
 *
 * @param {Record<string, any>|null|undefined} settlement
 * @returns {Record<string, any>|null|undefined}
 */
export function scrubImportedPhantomSeed(settlement) {
  if (!settlement || typeof settlement !== 'object' || Array.isArray(settlement)) return settlement;
  if (!isPhantomSave({ settlement }) || !Object.hasOwn(settlement, 'seed')) return settlement;
  const {
    // eslint-disable-next-line no-unused-vars -- intentional drop of the phantom's own seed
    seed,
    ...rest
  } = /** @type {Record<string, any>} */ (settlement);
  return rest;
}

/**
 * A CONFIGURATION'S SEED KEYS (point 129, ruling 129-S10): `_seed` (the replay key the pipeline
 * reads) and `seed` (a key the birth drops). Applied to a record's `config` and to its saved
 * configuration `_config`, which the Library's "Apply Saved Configuration" loads into the store.
 * Pure, and REFERENCE-IDENTICAL when the configuration carries neither key.
 * @param {unknown} config
 * @returns {unknown}
 */
export function scrubImportedConfigSeedKeys(config) {
  if (!config || typeof config !== 'object' || Array.isArray(config)) return config;
  if (!Object.hasOwn(config, '_seed') && !Object.hasOwn(config, 'seed')) return config;
  const {
    // eslint-disable-next-line no-unused-vars -- intentional drop of the configuration's seed keys
    _seed, seed,
    ...rest
  } = /** @type {Record<string, any>} */ (config);
  return rest;
}

/**
 * EVERY SEED A RECORD CAN CARRY INTO A REVERT, DROPPED (point 129, ruling 129-S10).
 *
 * `revertToSnapshotAction` promotes a version-history snapshot onto the live record, so a seed a
 * file wrote into a snapshot reached the live record one click after the import; the campaign
 * content preview forges from the live `_seed` and the history reroll keys its prose on it. This
 * is the live record's seed scrub, applied to a snapshot (and to the live record's two
 * configurations): the root `_seed`, a phantom's own seed, and the seed keys of `config` and
 * `_config`. It drops seeds only; nothing is refused.
 *
 * Pure, and REFERENCE-IDENTICAL when the record carries no seed in any of those places.
 * @param {Record<string, any>|null|undefined} settlement
 * @returns {Record<string, any>|null|undefined}
 */
export function scrubImportedSeeds(settlement) {
  if (!settlement || typeof settlement !== 'object' || Array.isArray(settlement)) return settlement;
  const phantomFree = /** @type {Record<string, any>} */ (scrubImportedPhantomSeed(settlement));
  const { config, _config } = phantomFree;
  const nextConfig = scrubImportedConfigSeedKeys(config);
  const nextSaved = scrubImportedConfigSeedKeys(_config);
  if (!Object.hasOwn(phantomFree, '_seed') && nextConfig === config && nextSaved === _config) return phantomFree;
  const {
     
    _seed,
    ...rest
  } = phantomFree;
  if (Object.hasOwn(rest, 'config')) rest.config = nextConfig;
  if (Object.hasOwn(rest, '_config')) rest._config = nextSaved;
  return rest;
}

/**
 * THE GALLERY IMPORT DROPS THE OWNER's RENAME MARK (point 124c (C); the twelfth chair's ruling of 22:26 UTC on 2026-11-29). A
 * DM-full share (the owner's `gallery_share_dm` opt-in) carries the record's top-level mark (its value is the
 * `name` the share prints, so it tells nothing new), and an imported copy must not arrive "owner-renamed" by its importer: the
 * one reader (`townRename.js :: configWithOwnerName`) would then carry a name the importer never set. GALLERY-ONLY: both
 * gallery roads call it (galleryImportSettlement.js, galleryImportMap.js); the ACCOUNT import, the owner's own data, keeps the
 * mark. Pure, and REFERENCE-IDENTICAL where the record holds no mark (`townRename.js :: withoutOwnerMark`).
 * @param {Record<string, any>|null|undefined} settlement
 * @returns {Record<string, any>|null|undefined}
 */
export function scrubGalleryImportOwnerMark(settlement) {
  return withoutOwnerMark(settlement);
}
