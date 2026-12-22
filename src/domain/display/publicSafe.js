/**
 * domain/display/publicSafe.js — the public-safe projection (doc §1k).
 *
 * The third explicit state of the display spine: raw → display → PUBLIC-SAFE.
 * A pure projection that strips every DM-only field so public / gallery /
 * player-safe / anonymous surfaces can render a settlement without leaking
 * secrets, plot hooks, DM guidance/notes, AI overlays, the chronicle, or
 * private relationship data.
 *
 * This mirrors the server's authoritative `_gallery_sanitize_public_json`
 * (the `get_gallery_dossier` RPC). The SERVER remains the security boundary
 * for stored public reads; this client projection is defense-in-depth and
 * powers pre-publish previews + the anonymous result view.
 *
 * SECURITY — the projection FAILS CLOSED. The settlement ROOT is gated by an
 * explicit ALLOWLIST of known-public top-level fields (PUBLIC_TOPLEVEL_KEYS):
 * anything not on it is dropped, so a future DM-private top-level field can't
 * leak just because its key misses the denylist. DEEPER levels keep the
 * recursive private-key denylist (which must only ever GROW) + the NPC
 * allowlist as defense-in-depth. Both halves are mirrored server-side; the
 * top-level allowlist is pinned identical to the SQL by
 * tests/security/gallerySanitizeAllowlist.contract.test.js.
 *
 * Pure; never mutates its input.
 */

import { deepClone } from '../clone.js';
// The civility guard's VEIL mode. civility.js is a pure leaf (its only import is
// the authored word lists), so this domain→lib edge stays headless — no React,
// no store, nothing that could taint the engine spine through the back door.
import { veilDeep } from '../../lib/civility.js';
// FIX-PUBLIC-VEIL (migration 207 twin): the veil bit's reader (people/cardPowers.js, a leaf whose
// closure is membership.js and deterministicSort.js): read, never re-derived.
import { cardInstitutionVeilOf, publicMembershipsOf } from '../people/cardPowers.js';
import { getEditRecord } from '../userEdits.js'; import { isVeiledPower } from '../people/cardVeil.js'; // D-10b(i): the veil's own test of a power row
import { roleTitlesFollowed } from '../people/roleTitlesFollowed.js'; // D-10a: the card's title homes after a role rewrite (D-10c: shared with the successor's writer)

// ── Public top-level allowlist ──────────────────────────────────────────────
// Character-identical (order-independent) to the NET-CURRENT public_toplevel
// array inside _gallery_sanitize_public_json (the fused 123 list, our 050
// fail-closed allowlist reconciled against their post-088 public surface,
// recreated through 189; migration 206 drops 'factions').
// Derived from what the public dossier / gallery renders (gallery RPCs 020–033,
// publicChronicle, OutputContainer playerView) plus the two narrated-public
// fields (thesis, dailyLife) that the shareNarrated base (ai_data.aiSettlement)
// surfaces, plus the four relationship/history keys their post-088 dossier
// serves AND renders (crossSettlementConflicts, interSettlementRelationships,
// neighbourNetwork, populationHistory).
// EXCLUDED on purpose (private / leak-prone / not publicly rendered):
//   • SEED POSTURE (099/121): '_seed' + '_config' are SECRET on every shared /
//     gallery surface — dropped from the allowlist AND folded into the deeper
//     denylist below (so nested config._seed cannot leak). Visible to the
//     settlement's owner as provenance, never on a public projection.
//   • 'factions' — the people car's retired NPC grouping (ODQ §934.105, PEOPLE-RULINGS
//     M-1b/M-2; migration 206): no generator writes it and no public reader reads it;
//     the POWERS are `powerStructure.factions`, public under `powerStructure`.
//   • aiData, aiSettlement, aiDailyLife, aiOverlays, userCanon, dmNotes,
//     dmCompass, dossierNotes, notes, narrativeNotes, tabNotes, plotHooks,
//     pinnedNpc, identityMarkers, frictionPoints, connectionsMap,
//     simulationTrace, pendingEdits, campaign, version_history.
export const PUBLIC_TOPLEVEL_KEYS = Object.freeze([
  'activeConditions', 'arrivalScene', 'availableServices', 'coherenceNotes', 'config',
  'conflicts', 'crossSettlementConflicts', 'dailyLife', 'defenseProfile', 'economicState',
  'economicViability', 'generatorVersion', 'history', 'id',
  'institutions', 'interSettlementRelationships', 'name', 'neighborRelationship', 'neighbourNetwork',
  'npcs', 'population', 'populationHistory', 'powerStructure', 'pressureSentence',
  'prominentRelationship', 'relationships', 'resourceAnalysis', 'schemaVersion', 'settlementReason',
  'simulationVersion', 'spatialLayout', 'stress', 'stressors', 'structuralSuggestions',
  'structuralViolations', 'thesis', 'tier',
  // 210 (STYLE-RULINGS-2 B10(a), SW-B7b): the owner's composed blocks as TEXT — drawn owner-side
  // (the player audience, the record's own seed) at every save by display/publicProse.js; the
  // seed never travels, only the drawn sentences do.
  'publicProse',
]);

// Recursive DEEPER-level key denylist. Any nested object key matching this is
// dropped entirely. The `dm`/`gm` alternations use a word boundary (\bdm/\bgm)
// so they match the real DM-private keys (dmNotes, dmCompass, dmNote, and any
// future dm*/gm* key) WITHOUT the bare-substring over-match that previously
// stripped legitimate keys like `landmarks`, `admin`, and `isAdmin`.
// SEED POSTURE (099): `seed`/`_config` are folded in here (mirroring the fused
// migration 123 SQL denylist) so that even though `config` is allowlisted at the
// top level, a nested `config._seed` / `config._config` can never leak on a
// public projection. The settlement's own top-level `_seed`/`_config` are already
// dropped by the fail-closed allowlist above; this is the defense-in-depth twin.
// LATENT PANTHEON (Phase 4 W-F6, THE PREMIUM GATE): `config.latentPantheon` is the
// starting pantheon baked into EVERY seed but UNREVEALED until premium activation
// (latentPantheon.js). It is DM-only secret content — the gods the dossier has not
// yet named — so it is dropped here (config is allowlisted at top level, so a nested
// config.latentPantheon would otherwise ride through). The ACTIVATED live embeds
// (primaryDeitySnapshot / cultDeitySnapshots / primaryDeityRef / faithProfile) match
// none of these tokens and stay visible — a shared premium pantheon displays
// read-only to all viewers, the latent seed never does. Mirrored server-side by
// migration 128 (both _gallery_sanitize_public_json + _gallery_world_snapshot_is_safe).
//
// NOTE NARROWING (domain-readmodels-2, RESOLVED — migration 130): the bare `note`
// token used to over-match public economics-attribution keys (magicFoodNote,
// magicNote, upstreamNote, storageNote), stripping the food-deficit/supply-chain
// explanation from every public/gallery/anon dossier. It is now narrowed to the
// genuinely PRIVATE note keys: `dossierNotes|tabNotes|\bnotes?\b` (the DM scratch
// spaces + a bare `note`/`notes` field). dmNotes/narrativeNotes remain covered by
// their own tokens (\bdm and the explicit narrativeNotes alternation). The camelCase
// analytical notes carry no word boundary before "Note" (magicFood‸Note), so
// `\bnotes?\b` leaves them intact while a standalone `notes` field still strips.
// COUPLED SQL TWIN — this narrowing CANNOT ship client-only: the regex is pinned
// token-⊆-SQL by snapshotDenylistDrift.test.js and toPublicSafe is pinned
// field-for-field EQUAL to the server sanitizer by gallerySanitize.pglite. Migration
// 130 lands the IDENTICAL narrowing (Postgres \y boundaries) in BOTH
// _gallery_sanitize_public_json (the dossier sanitizer) and
// _gallery_world_snapshot_is_safe (the world-snapshot scanner the drift test pins).
// The denylist still only GROWS in the private-key direction — this narrows a token
// that was over-broad, tightening it TO the genuinely-private keys, never removing a
// private key from coverage.
// THE SETTLEMENT EDITOR (EM-B3a, design §12.4): `decrees` joins as ONE token, and
// `dmLayer` gains NOTHING because it is ALREADY denied by the `\bdm` alternation
// above (measured, not assumed — a second token for it would be the redundant guard
// the preamble refuses). The token is unanchored and contains-semantic like every
// private neighbour here, so `appliedDecrees` and `decreesApplied` are denied too.
// COUPLED SQL TWIN, and it LANDED FIRST (EM-B3b, migration 202): the regex is pinned
// token-⊆-SQL by snapshotDenylistDrift.test.js, so a client token added ahead of its
// server alternative reds that suite — which is why 202's `_gallery_world_snapshot_is_safe`
// amendment shipped before this line, never after it.
export const PRIVATE_KEY_RE = /(secret|private|\bdm|\bgm|guidance|dossierNotes|tabNotes|\bnotes?\b|plotHook|plot_hooks|hook|compass|chronicle|pinnedNpc|aiData|aiSettlement|aiDailyLife|narrativeNotes|identityMarkers|frictionPoints|connectionsMap|latentPantheon|decrees|seed|_config)/i;

// ── Public NPC field allowlist ──────────────────────────────────────────────
// Character-identical (order-independent) to the SQL npc_allowed array in
// _gallery_sanitize_public_json (033, recreated net-current through 207) and to
// the publicNpc() object literal below. KEEP publicNpc a plain object literal —
// tests/security/gallerySanitizer.pglite.test.js parses that literal by regex
// and pins it to the SQL npc_allowed; this constant is behaviourally pinned to
// both by tests/security/factionMemberPublicParity.pglite.test.js (same input
// record must project to the same key set as npcs[] members, client == server).
// Used by sanitizePublicValue to reduce ROSTER member records — see the member
// gate there (migration 189 twin). Migration 206 drops 'factionAffiliation' and
// 'secondaryAffiliation', the people car's retired per-NPC faction fields (a card's
// standing in the powers is its `memberships`). The card's `institution` and
// `memberships` are NOT on this list: they are public PER ROW, by the veil bit
// (NPC_HOUSE_KEYS below, migration 207).
export const NPC_PUBLIC_KEYS = Object.freeze([
  'id', 'name', 'role', 'title', 'category', 'personality', 'physical',
  'presentation', 'influence',
]);

// ── THE VEIL BIT (FIX-PUBLIC-VEIL, migration 207 twin) ─────────────────────
// The chair's ruling of 2026-11-07, shape (a): every writer of a card's
// `institution` stamps `institution.veiled: true | false` at birth from ONE
// predicate (src/domain/people/cardVeil.js — the gallery veil's hideable house,
// a hidden or criminal power for a minted face). This projection READS the bit
// and never re-derives it:
//   • `veiled === false` — the house is public: NPC_HOUSE_KEYS (`institution`,
//     `memberships`) join the card, and `title`/`role` stay; each membership rides
//     only where its OWN `veiled` is false (the same law per entry);
//   • the card carries an `institution` RECORD with the bit true or ABSENT (a
//     card born before the fix) — fail-closed: NPC_HOUSE_KEYS stay off and
//     NPC_HOUSE_NAMED_KEYS (`title`, `role` — the face's title, "the bloc's
//     speaker" for the hidden infiltrator's mint) are stripped too: the bare name;
//   • no `institution` record — no object of kind 'house' | 'power' naming a key, as
//     people/cardPowers.js :: cardInstitutionOf reads it (a pre-car card, a DM's person,
//     `institution: null`, a legacy string, a malformed object) — untouched: today's
//     NPC_PUBLIC_KEYS, nothing of a house to name.
// Character-identical to the SQL npc_house_keys / npc_house_named arrays in
// _gallery_sanitize_public_json (207); pinned by gallerySanitizer.pglite.test.js.
export const NPC_HOUSE_KEYS = Object.freeze(['institution', 'memberships']);
export const NPC_HOUSE_NAMED_KEYS = Object.freeze(['title', 'role']);

// The bit's reader is the people leaf src/domain/people/cardPowers.js: read, never re-derived.
/**
 * Is `key` public on this NPC object? NPC_PUBLIC_KEYS, less NPC_HOUSE_NAMED_KEYS on a
 * veiled card, plus NPC_HOUSE_KEYS on a public one. The roster-member gate and
 * publicCard below share it, as the SQL's one is_npc_obj arm does.
 * @param {Record<string, unknown>} npc @param {string} key @returns {boolean}
 */
function isNpcKeyPublic(npc, key) {
  const veil = cardInstitutionVeilOf(npc);
  if (NPC_HOUSE_KEYS.includes(key)) return veil === 'public';
  if (NPC_HOUSE_NAMED_KEYS.includes(key) && veil === 'veiled') return false;
  return NPC_PUBLIC_KEYS.includes(key);
}

/**
 * Recursively strip denied keys from a subtree; preserves history.currentTensions.
 * This is the DEEP denylist (defense-in-depth). The top-level ALLOWLIST gate lives
 * in toPublicSafe, which seeds this with a non-empty path so an allowed top-level
 * key is not re-denylisted (e.g. `coherenceNotes` is public despite matching
 * /note/i) while its descendants still are.
 * @param {unknown} value
 * @param {string[]} [path]
 * @returns {unknown}
 */
export function sanitizePublicValue(value, path = []) {
  if (Array.isArray(value)) {
    return value
      .map(item => sanitizePublicValue(item, path))
      .filter(item => item !== undefined);
  }
  if (!value || typeof value !== 'object') return value;

  // COVERT DROP (W-DOCTRINE-3 §6): an object explicitly flagged `covert:true` is hidden
  // DM state — e.g. a covert 'corruption' impairment on institutions[].impairments whose
  // `description` NAMES the corrupted NPC ("<NPC>'s capture quietly compromised <inst>",
  // stamped by imposeCorruption scope:'individual_institution'). Drop the WHOLE object
  // from every public / anon / preview projection: stripping only the `covert` KEY (as
  // COVERT_KEY_RE does for world snapshots) would leave the naming description exposed.
  // This is a VALUE-level rule (no PRIVATE_KEY_RE token), so the token-⊆-SQL drift pin is
  // untouched. Mirrored server-side by _gallery_sanitize_public_json (migration 142). The
  // settlement ROOT never reaches here (toPublicSafe gates it via the top-level allowlist),
  // so only NESTED objects are covert-checked — matching the SQL `not is_toplevel` guard.
  // FAIL-CLOSED, like the rest of this projection. (Only default mode; the owner's
  // gallery_share_dm full mode keeps its own DM content — see toPublicSafe.)
  if (/** @type {Record<string, unknown>} */ (value).covert === true) return undefined;

  // ROSTER-MEMBER ALLOWLIST (migration 189 twin, kept at 206): a member's path never
  // contains an 'npcs' segment, so the npcs-path strip below would miss an NPC record
  // embedded in a roster — `goal` (the NPC's DM motivation) and every non-allowlisted
  // NPC field (gender, power, …) would ride through to public / anon / preview
  // projections. Reduce member objects to the public NPC allowlist, exactly as the
  // server's is_npc_obj gate does for paths ending in 'members' under a 'factions'
  // ancestor. 205: the retired grouping `factions[].members[]` (the people car) is no
  // longer reached — its top-level key left PUBLIC_TOPLEVEL_KEYS — so the rule now
  // guards a deeper roster under a 'factions' ancestor (powerStructure.factions[].members:
  // no generator writes one, a DM edit or a legacy record may) — fail-closed, hiding more.
  const isFactionMember = path.length > 0
    && path[path.length - 1] === 'members'
    && path.includes('factions');

  /** @type {Record<string, unknown>} */
  const out = {};
  for (const [key, child] of Object.entries(value)) {
    const childPath = [...path, key];
    if (PRIVATE_KEY_RE.test(key)) continue;
    if (isCrisisPart(path, key)) continue;
    if (childPath.includes('npcs') && ['goal', 'secret', 'plotHooks', 'relationships'].includes(key)) continue;
    if (isFactionMember && !isNpcKeyPublic(/** @type {Record<string, unknown>} */ (value), key)) continue;
    if (childPath.includes('history') && key === 'currentTensions') {
      out[key] = sanitizePublicValue(child, childPath);
      continue;
    }
    let sanitized = sanitizePublicValue(child, childPath);
    // 207 twin: a roster member's memberships, entry by entry, as the npcs[] projection's
    if (isFactionMember && key === 'memberships') sanitized = publicMembershipsOf(sanitized);
    if (sanitized !== undefined) out[key] = sanitized;
  }
  return out;
}

/**
 * The stable per-NPC key the gallery member-override map (migration 092) is keyed
 * by. Prefers the NPC's stored id (created NPCs carry `npc.<slug>_<hash>`); falls
 * back to a name slug. The slug rule (snake_case, non-alnum → underscore,
 * lower-cased) MUST match the server public._gallery_npc_key fallback byte-for-byte
 * so a toggle written client-side targets the same NPC the server strips/reveals.
 * @param {Record<string, unknown>} npc
 * @returns {string}
 */
export function galleryMemberKey(npc) {
  const id = npc && npc.id != null ? String(npc.id) : '';
  if (id) return id;
  const slug = String(npc?.name || '').replace(/[^a-zA-Z0-9]+/g, '_').replace(/^_+|_+$/g, '').toLowerCase();
  return `npc.${slug}`;
}

/**
 * B2 (EDIT MODE 10): the keys of the people whose secret's eye reads shown, by the server's own rule (225 ::
 * _secret_shown_keys with entries on): the last writing of `field:npc:<key>:secret` in the share's list says shown; where no
 * writing of that address stands, an entry's revealDm other than false (the eye's other spelling). Reads only; never writes.
 * @param {Record<string, unknown>} overrides the share's gallery_member_overrides @returns {Set<string>}
 */
export function secretShownKeysOf(overrides) {
  const ov = overrides && typeof overrides === 'object' && !Array.isArray(overrides) ? overrides : {};
  const veil = /** @type {Record<string, unknown>|undefined} */ (ov.$veil);
  const deltas = veil && typeof veil === 'object' && Array.isArray(veil.deltas) ? veil.deltas : [];
  /** @type {Map<string, unknown>} */
  const written = new Map();
  for (const d of deltas) {
    if (!d || typeof d !== 'object' || typeof d.hidden !== 'boolean' || typeof d.address !== 'string') continue;
    if (/^field:npc:.+:secret$/.test(d.address)) written.set(d.address, d.hidden);
  }
  /** @type {Set<string>} */
  const shown = new Set();
  for (const [address, hidden] of written) if (hidden === false) shown.add(address.slice('field:npc:'.length, -':secret'.length));
  for (const [key, entry] of Object.entries(ov)) {
    if (key === '$veil' || !entry || typeof entry !== 'object' || Array.isArray(entry)) continue;
    const r = /** @type {Record<string, unknown>} */ (entry).revealDm;
    if (r !== undefined && r !== null && r !== false && !written.has(`field:npc:${key}:secret`)) shown.add(key);
  }
  return shown;
}

/**
 * The public NPC allowlist projection: keep ONLY the fields safe for an anon read
 * (no goal / secret / plotHooks / relationships). Used both for the default
 * (stripped) member projection and for a per-member NON-reveal under overrides.
 * @param {Record<string, unknown>} npc
 */
function publicNpc(npc) {
  return {
    id: npc.id,
    name: npc.name,
    role: npc.role,
    title: npc.title,
    category: npc.category,
    personality: npc.personality,
    physical: npc.physical,
    presentation: npc.presentation,
    influence: npc.influence,
  };
}

/**
 * THE PUBLIC CARD (207 twin): publicNpc's allowlist, then the veil bit's per-row rule —
 * a public house adds `institution` and `memberships` (where the card carries them);
 * a veiled card loses `title` and `role`. A card with no `institution` record is
 * publicNpc's projection exactly.
 * @param {Record<string, unknown>} npc
 */
function publicCard(npc) {
  /** @type {Record<string, unknown>} */
  const out = publicNpc(npc);
  for (const key of NPC_HOUSE_NAMED_KEYS) if (!isNpcKeyPublic(npc, key)) delete out[key];
  for (const key of NPC_HOUSE_KEYS) {
    if (!isNpcKeyPublic(npc, key) || !Object.prototype.hasOwnProperty.call(npc, key)) continue;
    const value = key === 'memberships' ? publicMembershipsOf(npc[key]) : npc[key];
    if (value !== undefined) out[key] = value;
  }
  return out;
}

// ── THE ROOT PASS (207 twin, the chair's second-seat ruling of 2026-11-08) ──────
// A hidden power's own row (`powerStructure.factions[]` stamped `hidden: true` — the stress
// infiltrator) is not public, and nor is its NAME anywhere else in the public JSON; and a
// veiled face's title does not ride its ties (`relationships[].npc1Role` for the `from`
// end, `npc2Role` for the `to` end). One pass over the projected output, with two sets read
// from the ORIGINAL record: each power row's own stamped `hidden`, each card's own bit.
// The stress TYPE stays ("Military status: infiltrated", W2 §F7). Character for character
// the SQL's root branch in _gallery_sanitize_public_json (207); the mask phrase is pinned.
export const HIDDEN_POWER_MASK = 'an unseen interest';

/**
 * THE CASE FOLD (SERVER-VEIL, 217 twin: `_gallery_fold_case`): a hidden power's name is masked in ANY LETTER CASE, so a
 * name and a text are compared folded. ONE COMMITTED TABLE (SERVER-VEIL 5, unit F), the same literal as 217's: every
 * one-to-one case pair of every plane as of the Unicode version it names (a character whose lower case is one code point
 * that upper-cases back to it), and the named one-way entries (final sigma to sigma; the dotted capital I and the dotless
 * i to i; the capital sharp s to sharp s; each titlecase digraph to its lower case). Every other character is itself. The
 * client does not derive it: its answer does not depend on the engine it runs on. Regenerated (and checked) by
 * scripts/generate-case-fold-table.mjs; what the fold does not reach is named in 217's header.
 */
// <case-fold-table>
// Unicode 17.0 (read from node v22.23.5, ICU 78.3): 1459 entries. GENERATED by scripts/generate-case-fold-table.mjs.
export const CASE_FOLD = Object.freeze({
  unicode: '17.0',
  upper: 'ABCDEFGHIJKLMNOPQRSTUVWXYZÀÁÂÃÄÅÆÇÈÉÊËÌÍÎÏÐÑÒÓÔÕÖØÙÚÛÜÝÞĀĂĄĆĈĊČĎĐĒĔĖĘĚĜĞĠĢĤĦĨĪĬĮİıĲĴĶĹĻĽĿŁŃŅŇŊŌŎŐŒŔŖŘŚŜŞŠŢŤŦŨŪŬŮŰŲŴŶŸŹŻŽƁƂƄƆƇƉƊƋƎƏƐƑƓƔƖƗƘƜƝƟƠƢƤƦƧƩƬƮƯƱƲƳƵƷƸƼǄǅǇǈǊǋǍǏǑǓǕǗǙǛǞǠǢǤǦǨǪǬǮǱǲǴǶǷǸǺǼǾȀȂȄȆȈȊȌȎȐȒȔȖȘȚȜȞȠȢȤȦȨȪȬȮȰȲȺȻȽȾɁɃɄɅɆɈɊɌɎͰͲͶͿΆΈΉΊΌΎΏΑΒΓΔΕΖΗΘΙΚΛΜΝΞΟΠΡΣΤΥΦΧΨΩΪΫςϏϘϚϜϞϠϢϤϦϨϪϬϮϷϹϺϽϾϿЀЁЂЃЄЅІЇЈЉЊЋЌЍЎЏАБВГДЕЖЗИЙКЛМНОПРСТУФХЦЧШЩЪЫЬЭЮЯѠѢѤѦѨѪѬѮѰѲѴѶѸѺѼѾҀҊҌҎҐҒҔҖҘҚҜҞҠҢҤҦҨҪҬҮҰҲҴҶҸҺҼҾӀӁӃӅӇӉӋӍӐӒӔӖӘӚӜӞӠӢӤӦӨӪӬӮӰӲӴӶӸӺӼӾԀԂԄԆԈԊԌԎԐԒԔԖԘԚԜԞԠԢԤԦԨԪԬԮԱԲԳԴԵԶԷԸԹԺԻԼԽԾԿՀՁՂՃՄՅՆՇՈՉՊՋՌՍՎՏՐՑՒՓՔՕՖႠႡႢႣႤႥႦႧႨႩႪႫႬႭႮႯႰႱႲႳႴႵႶႷႸႹႺႻႼႽႾႿჀჁჂჃჄჅჇჍᎠᎡᎢᎣᎤᎥᎦᎧᎨᎩᎪᎫᎬᎭᎮᎯᎰᎱᎲᎳᎴᎵᎶᎷᎸᎹᎺᎻᎼᎽᎾᎿᏀᏁᏂᏃᏄᏅᏆᏇᏈᏉᏊᏋᏌᏍᏎᏏᏐᏑᏒᏓᏔᏕᏖᏗᏘᏙᏚᏛᏜᏝᏞᏟᏠᏡᏢᏣᏤᏥᏦᏧᏨᏩᏪᏫᏬᏭᏮᏯᏰᏱᏲᏳᏴᏵᲉᲐᲑᲒᲓᲔᲕᲖᲗᲘᲙᲚᲛᲜᲝᲞᲟᲠᲡᲢᲣᲤᲥᲦᲧᲨᲩᲪᲫᲬᲭᲮᲯᲰᲱᲲᲳᲴᲵᲶᲷᲸᲹᲺᲽᲾᲿḀḂḄḆḈḊḌḎḐḒḔḖḘḚḜḞḠḢḤḦḨḪḬḮḰḲḴḶḸḺḼḾṀṂṄṆṈṊṌṎṐṒṔṖṘṚṜṞṠṢṤṦṨṪṬṮṰṲṴṶṸṺṼṾẀẂẄẆẈẊẌẎẐẒẔẞẠẢẤẦẨẪẬẮẰẲẴẶẸẺẼẾỀỂỄỆỈỊỌỎỐỒỔỖỘỚỜỞỠỢỤỦỨỪỬỮỰỲỴỶỸỺỼỾἈἉἊἋἌἍἎἏἘἙἚἛἜἝἨἩἪἫἬἭἮἯἸἹἺἻἼἽἾἿὈὉὊὋὌὍὙὛὝὟὨὩὪὫὬὭὮὯᾸᾹᾺΆῈΈῊΉῘῙῚΊῨῩῪΎῬῸΌῺΏℲⅠⅡⅢⅣⅤⅥⅦⅧⅨⅩⅪⅫⅬⅭⅮⅯↃⒶⒷⒸⒹⒺⒻⒼⒽⒾⒿⓀⓁⓂⓃⓄⓅⓆⓇⓈⓉⓊⓋⓌⓍⓎⓏⰀⰁⰂⰃⰄⰅⰆⰇⰈⰉⰊⰋⰌⰍⰎⰏⰐⰑⰒⰓⰔⰕⰖⰗⰘⰙⰚⰛⰜⰝⰞⰟⰠⰡⰢⰣⰤⰥⰦⰧⰨⰩⰪⰫⰬⰭⰮⰯⱠⱢⱣⱤⱧⱩⱫⱭⱮⱯⱰⱲⱵⱾⱿⲀⲂⲄⲆⲈⲊⲌⲎⲐⲒⲔⲖⲘⲚⲜⲞⲠⲢⲤⲦⲨⲪⲬⲮⲰⲲⲴⲶⲸⲺⲼⲾⳀⳂⳄⳆⳈⳊⳌⳎⳐⳒⳔⳖⳘⳚⳜⳞⳠⳢⳫⳭⳲꙀꙂꙄꙆꙈꙊꙌꙎꙐꙒꙔꙖꙘꙚꙜꙞꙠꙢꙤꙦꙨꙪꙬꚀꚂꚄꚆꚈꚊꚌꚎꚐꚒꚔꚖꚘꚚꜢꜤꜦꜨꜪꜬꜮꜲꜴꜶꜸꜺꜼꜾꝀꝂꝄꝆꝈꝊꝌꝎꝐꝒꝔꝖꝘꝚꝜꝞꝠꝢꝤꝦꝨꝪꝬꝮꝹꝻꝽꝾꞀꞂꞄꞆꞋꞍꞐꞒꞖꞘꞚꞜꞞꞠꞢꞤꞦꞨꞪꞫꞬꞭꞮꞰꞱꞲꞳꞴꞶꞸꞺꞼꞾꟀꟂꟄꟅꟆꟇꟉꟋꟌ꟎Ꟑ꟒꟔ꟖꟘꟚꟜꟵＡＢＣＤＥＦＧＨＩＪＫＬＭＮＯＰＱＲＳＴＵＶＷＸＹＺ𐐀𐐁𐐂𐐃𐐄𐐅𐐆𐐇𐐈𐐉𐐊𐐋𐐌𐐍𐐎𐐏𐐐𐐑𐐒𐐓𐐔𐐕𐐖𐐗𐐘𐐙𐐚𐐛𐐜𐐝𐐞𐐟𐐠𐐡𐐢𐐣𐐤𐐥𐐦𐐧𐒰𐒱𐒲𐒳𐒴𐒵𐒶𐒷𐒸𐒹𐒺𐒻𐒼𐒽𐒾𐒿𐓀𐓁𐓂𐓃𐓄𐓅𐓆𐓇𐓈𐓉𐓊𐓋𐓌𐓍𐓎𐓏𐓐𐓑𐓒𐓓𐕰𐕱𐕲𐕳𐕴𐕵𐕶𐕷𐕸𐕹𐕺𐕼𐕽𐕾𐕿𐖀𐖁𐖂𐖃𐖄𐖅𐖆𐖇𐖈𐖉𐖊𐖌𐖍𐖎𐖏𐖐𐖑𐖒𐖔𐖕𐲀𐲁𐲂𐲃𐲄𐲅𐲆𐲇𐲈𐲉𐲊𐲋𐲌𐲍𐲎𐲏𐲐𐲑𐲒𐲓𐲔𐲕𐲖𐲗𐲘𐲙𐲚𐲛𐲜𐲝𐲞𐲟𐲠𐲡𐲢𐲣𐲤𐲥𐲦𐲧𐲨𐲩𐲪𐲫𐲬𐲭𐲮𐲯𐲰𐲱𐲲𐵐𐵑𐵒𐵓𐵔𐵕𐵖𐵗𐵘𐵙𐵚𐵛𐵜𐵝𐵞𐵟𐵠𐵡𐵢𐵣𐵤𐵥𑢠𑢡𑢢𑢣𑢤𑢥𑢦𑢧𑢨𑢩𑢪𑢫𑢬𑢭𑢮𑢯𑢰𑢱𑢲𑢳𑢴𑢵𑢶𑢷𑢸𑢹𑢺𑢻𑢼𑢽𑢾𑢿𖹀𖹁𖹂𖹃𖹄𖹅𖹆𖹇𖹈𖹉𖹊𖹋𖹌𖹍𖹎𖹏𖹐𖹑𖹒𖹓𖹔𖹕𖹖𖹗𖹘𖹙𖹚𖹛𖹜𖹝𖹞𖹟𖺠𖺡𖺢𖺣𖺤𖺥𖺦𖺧𖺨𖺩𖺪𖺫𖺬𖺭𖺮𖺯𖺰𖺱𖺲𖺳𖺴𖺵𖺶𖺷𖺸𞤀𞤁𞤂𞤃𞤄𞤅𞤆𞤇𞤈𞤉𞤊𞤋𞤌𞤍𞤎𞤏𞤐𞤑𞤒𞤓𞤔𞤕𞤖𞤗𞤘𞤙𞤚𞤛𞤜𞤝𞤞𞤟𞤠𞤡',
  lower: 'abcdefghijklmnopqrstuvwxyzàáâãäåæçèéêëìíîïðñòóôõöøùúûüýþāăąćĉċčďđēĕėęěĝğġģĥħĩīĭįiiĳĵķĺļľŀłńņňŋōŏőœŕŗřśŝşšţťŧũūŭůűųŵŷÿźżžɓƃƅɔƈɖɗƌǝəɛƒɠɣɩɨƙɯɲɵơƣƥʀƨʃƭʈưʊʋƴƶʒƹƽǆǆǉǉǌǌǎǐǒǔǖǘǚǜǟǡǣǥǧǩǫǭǯǳǳǵƕƿǹǻǽǿȁȃȅȇȉȋȍȏȑȓȕȗșțȝȟƞȣȥȧȩȫȭȯȱȳⱥȼƚⱦɂƀʉʌɇɉɋɍɏͱͳͷϳάέήίόύώαβγδεζηθικλμνξοπρστυφχψωϊϋσϗϙϛϝϟϡϣϥϧϩϫϭϯϸϲϻͻͼͽѐёђѓєѕіїјљњћќѝўџабвгдежзийклмнопрстуфхцчшщъыьэюяѡѣѥѧѩѫѭѯѱѳѵѷѹѻѽѿҁҋҍҏґғҕҗҙқҝҟҡңҥҧҩҫҭүұҳҵҷҹһҽҿӏӂӄӆӈӊӌӎӑӓӕӗәӛӝӟӡӣӥӧөӫӭӯӱӳӵӷӹӻӽӿԁԃԅԇԉԋԍԏԑԓԕԗԙԛԝԟԡԣԥԧԩԫԭԯաբգդեզէըթժիլխծկհձղճմյնշոչպջռսվտրցւփքօֆⴀⴁⴂⴃⴄⴅⴆⴇⴈⴉⴊⴋⴌⴍⴎⴏⴐⴑⴒⴓⴔⴕⴖⴗⴘⴙⴚⴛⴜⴝⴞⴟⴠⴡⴢⴣⴤⴥⴧⴭꭰꭱꭲꭳꭴꭵꭶꭷꭸꭹꭺꭻꭼꭽꭾꭿꮀꮁꮂꮃꮄꮅꮆꮇꮈꮉꮊꮋꮌꮍꮎꮏꮐꮑꮒꮓꮔꮕꮖꮗꮘꮙꮚꮛꮜꮝꮞꮟꮠꮡꮢꮣꮤꮥꮦꮧꮨꮩꮪꮫꮬꮭꮮꮯꮰꮱꮲꮳꮴꮵꮶꮷꮸꮹꮺꮻꮼꮽꮾꮿᏸᏹᏺᏻᏼᏽᲊაბგდევზთიკლმნოპჟრსტუფქღყშჩცძწჭხჯჰჱჲჳჴჵჶჷჸჹჺჽჾჿḁḃḅḇḉḋḍḏḑḓḕḗḙḛḝḟḡḣḥḧḩḫḭḯḱḳḵḷḹḻḽḿṁṃṅṇṉṋṍṏṑṓṕṗṙṛṝṟṡṣṥṧṩṫṭṯṱṳṵṷṹṻṽṿẁẃẅẇẉẋẍẏẑẓẕßạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹỻỽỿἀἁἂἃἄἅἆἇἐἑἒἓἔἕἠἡἢἣἤἥἦἧἰἱἲἳἴἵἶἷὀὁὂὃὄὅὑὓὕὗὠὡὢὣὤὥὦὧᾰᾱὰάὲέὴήῐῑὶίῠῡὺύῥὸόὼώⅎⅰⅱⅲⅳⅴⅵⅶⅷⅸⅹⅺⅻⅼⅽⅾⅿↄⓐⓑⓒⓓⓔⓕⓖⓗⓘⓙⓚⓛⓜⓝⓞⓟⓠⓡⓢⓣⓤⓥⓦⓧⓨⓩⰰⰱⰲⰳⰴⰵⰶⰷⰸⰹⰺⰻⰼⰽⰾⰿⱀⱁⱂⱃⱄⱅⱆⱇⱈⱉⱊⱋⱌⱍⱎⱏⱐⱑⱒⱓⱔⱕⱖⱗⱘⱙⱚⱛⱜⱝⱞⱟⱡɫᵽɽⱨⱪⱬɑɱɐɒⱳⱶȿɀⲁⲃⲅⲇⲉⲋⲍⲏⲑⲓⲕⲗⲙⲛⲝⲟⲡⲣⲥⲧⲩⲫⲭⲯⲱⲳⲵⲷⲹⲻⲽⲿⳁⳃⳅⳇⳉⳋⳍⳏⳑⳓⳕⳗⳙⳛⳝⳟⳡⳣⳬⳮⳳꙁꙃꙅꙇꙉꙋꙍꙏꙑꙓꙕꙗꙙꙛꙝꙟꙡꙣꙥꙧꙩꙫꙭꚁꚃꚅꚇꚉꚋꚍꚏꚑꚓꚕꚗꚙꚛꜣꜥꜧꜩꜫꜭꜯꜳꜵꜷꜹꜻꜽꜿꝁꝃꝅꝇꝉꝋꝍꝏꝑꝓꝕꝗꝙꝛꝝꝟꝡꝣꝥꝧꝩꝫꝭꝯꝺꝼᵹꝿꞁꞃꞅꞇꞌɥꞑꞓꞗꞙꞛꞝꞟꞡꞣꞥꞧꞩɦɜɡɬɪʞʇʝꭓꞵꞷꞹꞻꞽꞿꟁꟃꞔʂᶎꟈꟊɤꟍ꟏ꟑꟓꟕꟗꟙꟛƛꟶａｂｃｄｅｆｇｈｉｊｋｌｍｎｏｐｑｒｓｔｕｖｗｘｙｚ𐐨𐐩𐐪𐐫𐐬𐐭𐐮𐐯𐐰𐐱𐐲𐐳𐐴𐐵𐐶𐐷𐐸𐐹𐐺𐐻𐐼𐐽𐐾𐐿𐑀𐑁𐑂𐑃𐑄𐑅𐑆𐑇𐑈𐑉𐑊𐑋𐑌𐑍𐑎𐑏𐓘𐓙𐓚𐓛𐓜𐓝𐓞𐓟𐓠𐓡𐓢𐓣𐓤𐓥𐓦𐓧𐓨𐓩𐓪𐓫𐓬𐓭𐓮𐓯𐓰𐓱𐓲𐓳𐓴𐓵𐓶𐓷𐓸𐓹𐓺𐓻𐖗𐖘𐖙𐖚𐖛𐖜𐖝𐖞𐖟𐖠𐖡𐖣𐖤𐖥𐖦𐖧𐖨𐖩𐖪𐖫𐖬𐖭𐖮𐖯𐖰𐖱𐖳𐖴𐖵𐖶𐖷𐖸𐖹𐖻𐖼𐳀𐳁𐳂𐳃𐳄𐳅𐳆𐳇𐳈𐳉𐳊𐳋𐳌𐳍𐳎𐳏𐳐𐳑𐳒𐳓𐳔𐳕𐳖𐳗𐳘𐳙𐳚𐳛𐳜𐳝𐳞𐳟𐳠𐳡𐳢𐳣𐳤𐳥𐳦𐳧𐳨𐳩𐳪𐳫𐳬𐳭𐳮𐳯𐳰𐳱𐳲𐵰𐵱𐵲𐵳𐵴𐵵𐵶𐵷𐵸𐵹𐵺𐵻𐵼𐵽𐵾𐵿𐶀𐶁𐶂𐶃𐶄𐶅𑣀𑣁𑣂𑣃𑣄𑣅𑣆𑣇𑣈𑣉𑣊𑣋𑣌𑣍𑣎𑣏𑣐𑣑𑣒𑣓𑣔𑣕𑣖𑣗𑣘𑣙𑣚𑣛𑣜𑣝𑣞𑣟𖹠𖹡𖹢𖹣𖹤𖹥𖹦𖹧𖹨𖹩𖹪𖹫𖹬𖹭𖹮𖹯𖹰𖹱𖹲𖹳𖹴𖹵𖹶𖹷𖹸𖹹𖹺𖹻𖹼𖹽𖹾𖹿𖺻𖺼𖺽𖺾𖺿𖻀𖻁𖻂𖻃𖻄𖻅𖻆𖻇𖻈𖻉𖻊𖻋𖻌𖻍𖻎𖻏𖻐𖻑𖻒𖻓𞤢𞤣𞤤𞤥𞤦𞤧𞤨𞤩𞤪𞤫𞤬𞤭𞤮𞤯𞤰𞤱𞤲𞤳𞤴𞤵𞤶𞤷𞤸𞤹𞤺𞤻𞤼𞤽𞤾𞤿𞥀𞥁𞥂𞥃',
});
// </case-fold-table>
const FOLD_LOWER = [...CASE_FOLD.lower];
const FOLD = new Map([...CASE_FOLD.upper].map((c, i) => [c, FOLD_LOWER[i]]));
/** A text folded for comparing, one code point to one (no entry folds across a plane, so a text keeps its UTF-16 length): its plain letters (258), then the table. @param {string} text */
export const foldCase = (text) => { let out = ''; for (const c of plainLetters(text)) out += FOLD.get(c) ?? c; return out; };

/** @param {unknown} v @returns {unknown[]} */
const arrayOf = (v) => (Array.isArray(v) ? v : []);

/** A character outside the blank class (JavaScript's \s set, spelled out as the SQL spells it). */
const NON_BLANK_NAME = /[^ \t\n\r\f\v\u00a0\u1680\u2000-\u200a\u2028\u2029\u202f\u205f\u3000\ufeff]/;

/**
 * The names of the record's hidden powers (each row's name by `factionRefs.js :: factionDisplayNameOf`), from its own stamp.
 * @param {Record<string, unknown>} settlement @returns {string[]}
 */
export function hiddenPowerNamesOf(settlement) {
  const ps = settlement.powerStructure;
  const rows = ps && typeof ps === 'object' ? arrayOf(/** @type {Record<string, unknown>} */ (ps).factions) : [];
  const names = new Set();
  for (const row of rows) {
    if (!row || typeof row !== 'object' || Array.isArray(row)) continue;
    const power = /** @type {Record<string, unknown>} */ (row);
    if (power.hidden !== true) continue;
    // SERVER-VEIL 2 (unit 4, the chair's ruling (b)): a row's name is what the estate's one reader answers (its `faction`
    // trimmed, else its `name` trimmed: the old save shape; a number's text), and an empty answer masks nothing. The trim
    // strips the blank class the mask's forms use (NON_BLANK_NAME). 217 :: _gallery_power_name states the same rule.
    const name = factionDisplayNameOf(power);
    if (name) names.add(name);
    // 217 (13; SERVER-VEIL 18, FORMER): a name a hidden power carried before its maker renamed it is hidden with it, each
    // entry of the row's earlier names read as a name is (powerRefName's rule); 217 :: _gallery_hidden_power_names alike
    for (const earlier of arrayOf(power.formerNames)) { const n = powerRefName(earlier); if (n) names.add(n); }
  }
  return [...names];
}

/**
 * A REFERENCE TO A POWER read as a name is (SERVER-VEIL 3, B0): a conflict's party, a stake's `factionId`, an event's target,
 * by the estate's one reader of a power's name, so a reference compares with a name read the same way (217 reads it by
 * `_gallery_power_name` alike).
 * @param {unknown} ref @returns {string}
 */
const powerRefName = (ref) => factionDisplayNameOf({ faction: ref });

/**
 * THE NAMES AS THE MASK READS THEM (217 (19b) twin: `_gallery_door_spelt_names`; SERVER-VEIL 29): the names, then each name
 * with '_' written as ' ' (events/mutateHelpers.js :: labelFromTarget's spelling) where that differs and is no name already,
 * once each, in the names' order. ONE list, handed to the record's mask, the cards' mask and the ids' decision alike; never
 * to a row's drop by name, never to the log's mask.
 * @param {string[]} names @returns {string[]}
 */
export function doorSpeltNames(names) {
  const out = [...names];
  for (const n of names) { const d = n.replaceAll('_', ' '); if (!out.includes(d)) out.push(d); }
  return out;
}

/**
 * The ids of the record's veiled faces: a house record stamped true or not stamped.
 * @param {Record<string, unknown>} settlement @returns {string[]}
 */
function veiledCardIdsOf(settlement) {
  return arrayOf(settlement.npcs)
    .filter((card) => cardInstitutionVeilOf(card) === 'veiled')
    .map((card) => /** @type {Record<string, unknown>} */ (card).id)
    .filter((id) => typeof id === 'string' && id !== '')
    .map(String);
}

/** A text with each name masked IN ANY LETTER CASE, WITH OR WITHOUT ITS ACCENTS (217 and 258 twin: `_gallery_mask_text`): the names longest first, then by code point, each replaced by
 * the phrase wherever the folded text holds the folded name (left to right, never overlapping), a letter and its mark one sign in both. An empty name masks nothing; a text that holds
 * none of the names is handed back as it came. @param {string} text @param {string[]} names @returns {string} */
export function maskText(text, names) {
  const read = oneLetter(text);
  const out = names.filter((n) => typeof n === 'string' && n !== '').map(oneLetter).sort(longestFirst).reduce((t, name) => maskAnyCase(t, name), read);
  return out === read ? text : out;
}

/** @param {string} text @param {string} name @returns {string} */
function maskAnyCase(text, name) {
  const [hay, needle] = [foldCase(text), foldCase(name)];
  let at = hay.indexOf(needle);
  if (at < 0) return text;
  let out = '';
  let from = 0;
  while (at >= 0) { out += text.slice(from, at) + HIDDEN_POWER_MASK; from = at + needle.length; at = hay.indexOf(needle, from); }
  return out + text.slice(from);
}

/**
 * Every string VALUE, at any depth, with each hidden name masked — never a key, and never the
 * settlement's own top-level `name` (R5, the pre-deploy review of 2026-11-10, finding 4: the SQL's
 * mask was a replace over the JSON text, which raised on a name matching text outside a string and
 * rewrote a key equal to a name; the SQL in 211 now walks the string leaves, and this is its twin).
 * @param {unknown} value @param {string[]} names @param {boolean} [isRoot] @returns {unknown}
 */
function maskHiddenNames(value, names, isRoot = false) {
  if (typeof value === 'string') return maskText(value, names);
  if (Array.isArray(value)) return value.map((v) => maskHiddenNames(v, names));
  if (value && typeof value === 'object') {
    /** @type {Record<string, unknown>} */
    const out = {};
    for (const [k, v] of Object.entries(value)) {
      // R11 (2026-11-10): an `id` at any depth and the prose format tag are never text to mask.
      const kept = (isRoot && k === 'name') || (k === 'id' && typeof v === 'string');
      out[k] = kept ? v : (isRoot && k === 'publicProse' ? maskProse(v, names) : maskHiddenNames(v, names));
    }
    return out;
  }
  return value;
}

/**
 * The projection's prose masked, its format tag (`v`) kept.
 * @param {unknown} prose @param {string[]} names @returns {unknown}
 */
function maskProse(prose, names) {
  if (!prose || typeof prose !== 'object' || Array.isArray(prose)) return maskHiddenNames(prose, names);
  /** @type {Record<string, unknown>} */
  const out = {};
  for (const [k, v] of Object.entries(prose)) out[k] = k === 'v' && typeof v === 'string' ? v : maskHiddenNames(v, names);
  return out;
}

/** @param {string} a @param {string} b @returns {number} longest first, then by code point (216's order) */
export const longestFirst = (/** @type {string} */ a, /** @type {string} */ b) => {
  const [x, y] = [[...a], [...b]];
  if (x.length !== y.length) return y.length - x.length;
  for (let i = 0; i < x.length; i += 1) {
    const d = /** @type {number} */ (x[i].codePointAt(0)) - /** @type {number} */ (y[i].codePointAt(0));
    if (d) return d;
  }
  return 0;
};

/**
 * The events whose line names a power by its raw target (216 :: `_gallery_power_event_types`): the four whose
 * target roster is the powers, and ADD_FACTION, which names the power it creates.
 */
export const POWER_EVENT_TYPES = Object.freeze(['ADD_FACTION', 'CHANGE_RULING_POWER', 'EXPOSE_CORRUPTION', 'IMPAIR_FACTION', 'RESTORE_FACTION']);

/** The form a writer prints a power's target in (events/registry.js :: labelOf; 216 :: `_gallery_power_label`). @param {string} name */
const powerLabel = (name) => /** @type {string} */ (name.split('.').pop()).replace(/^[a-z]/, (c) => c.toUpperCase()).replace(/_/g, ' ');

/** Each name and its printed form, a blank form left out, once each, longest first (216 :: `_gallery_mask_forms`). @param {string[]} names */
const maskForms = (names) => [...new Set(names.flatMap((n) => [n, powerLabel(n)]).filter((f) => NON_BLANK_NAME.test(f)))].sort(longestFirst);

/** @param {unknown} v @returns {v is Record<string, unknown>} */
const isPlainRow = (v) => !!v && typeof v === 'object' && !Array.isArray(v);

/**
 * THE LOG'S MASK (216 twin, `_gallery_public_chronicle_json`): the event log is served with the same mask
 * as the record: a hidden power's name is replaced by the same phrase in every line. Every entry is masked
 * with the record's hidden names (`hiddenPowerNamesOf`) in both forms (the name, and the form a writer prints);
 * an entry of a power event whose raw target is no power the public record shows has that target masked too,
 * in both forms. Every string of the projected entry is masked but an `id`. Character for character the SQL's.
 * @param {unknown} chronicle  the projected log (032's allowlist)
 * @param {unknown} record  the record the page's settlement is projected from (not an object: nothing is masked)
 * @param {unknown} [rawEntries]  the raw log the projection was made from, when at hand (its targets)
 * @returns {unknown}
 */
export function maskChronicleHiddenNames(chronicle, record, rawEntries = null) {
  if (!isPlainRow(record) || !Array.isArray(chronicle)) return chronicle;
  const face = faceOf(record);
  if (face) [chronicle, rawEntries, record] = [facedBeside(chronicle, face), facedBeside(rawEntries, face), face.record]; // ONE 4: the log wears the record's face
  if (!isPlainRow(record) || !Array.isArray(chronicle)) return chronicle;
  const left = face?.holder.crime && face.holder.row.hidden === true ? maskForms(face.holder.own) : []; // what is left of the name of a crime kept back by hand
  const lines = left.length ? chronicle.map((entry) => maskHiddenNames(entry, left)) : chronicle;
  const hidden = hiddenPowerNamesOf(record);
  const ps = record.powerStructure;
  // SERVER-VEIL 2 (unit 4): a row's name by the estate's one reader (217 :: _gallery_power_name); a row with no name is no public power
  const publicNames = new Set(arrayOf(isPlainRow(ps) ? ps.factions : null)
    .filter((f) => isPlainRow(f) && f.hidden !== true)
    .map((f) => factionDisplayNameOf(/** @type {Record<string, unknown>} */ (f))).filter(Boolean));
  for (const name of hidden) publicNames.delete(name); // a name a hidden row also carries is not a public power's
  const global = maskForms(hidden);
  const raws = Array.isArray(rawEntries) ? rawEntries.slice(-50).filter(isPlainRow) : [];
  return unseenCaptureIds(lines.map((entry, i) => {
    const ev = isPlainRow(raws[i]) && isPlainRow(raws[i].event) ? /** @type {Record<string, unknown>} */ (raws[i].event) : null;
    const ref = ev && typeof ev.type === 'string' && POWER_EVENT_TYPES.includes(ev.type) ? powerRefName(ev.targetId) : ''; // B0: the target read as a name is
    const target = ref && !publicNames.has(ref) ? ref : null;
    const forms = target === null ? global : maskForms([...hidden, target]);
    return forms.length ? maskHiddenNames(entry, forms) : entry;
  }), hidden); // 217 (10): last, a captured hidden power's minted ids (unseenCaptureIds.js)
}

/**
 * The root pass over a projected settlement (207 twin).
 * @param {Record<string, unknown>} pub @param {string[]} hiddenNames @param {string[]} veiledIds
 * @returns {Record<string, unknown>}
 */
function publicVeilPass(pub, hiddenNames, veiledIds) {
  const veiled = new Set(veiledIds);
  if (veiled.size && Array.isArray(pub.relationships)) {
    // 217 (20; ROW T): a tie with a withheld end is withheld whole (CL-5 cut its sentences here); every other tie as before
    pub.relationships = pub.relationships.filter((tie) => !(tie && typeof tie === 'object' && !Array.isArray(tie) && (veiled.has(String(/** @type {Record<string, unknown>} */ (tie).from)) || veiled.has(String(/** @type {Record<string, unknown>} */ (tie).to)))));
  }
  /** @param {unknown} v @returns {v is Record<string, unknown>} */
  const isRow = (v) => !!v && typeof v === 'object' && !Array.isArray(v); const lead = pub.prominentRelationship; if (veiled.size && isRow(lead)) { const withheld = new Set(arrayOf(pub.npcs).filter((c) => isRow(c) && veiled.has(String(c.id)) && typeof c.name === 'string').map((c) => /** @type {Record<string, unknown>} */ (c).name)); if (withheld.has(lead.npc1) || withheld.has(lead.npc2)) delete pub.prominentRelationship; } // CL-5b, 217 (20; ROW T): the relationship the page leads with, where it has a withheld end, is withheld whole (217's twin)
  let ps = pub.powerStructure;
  // 208 twin (ALLEGIANCE-CAR2, J-20, the chair's ruling of 2026-11-08 ~23:47 UTC): THE HALL'S HOLD IS DM-ONLY. The
  // capture state is derived from the ruling three's HIDDEN allegiances (domain/people/hallCapture.js), so on a public
  // page it would name what the veil hides: the state leaves the power structure, the governing row's seed leaves every
  // power row, and every relation row that carries a capture rung (its type, narrative and DM note are the rung's: "X is
  // a front …") or is typed `corrupted` is DROPPED whole — never re-typed. The DM layer keeps them. Character for character
  // the SQL's root branch in _gallery_sanitize_public_json (208).
  if (isRow(ps)) {
    if (isRow(ps.seat)) ps.seat = readerSeat(ps.seat, ps.factions, ps.governingName); // ONE 4: the seat is built from the closed list of keys a reader may have (READER_SEAT_KEYS)
    delete ps.criminalCaptureState;
    if (Array.isArray(ps.factions)) ps.factions = ps.factions.map((/** @type {Record<string, unknown>} */ f) => { if (!isRow(f)) return f; const veiled = isVeiledPower(f); const drop = (/** @type {string} */ k) => k === 'captureState' || k === 'formerNames' || (veiled && k === 'modifier'); const niche = (/** @type {string} */ k, /** @type {unknown} */ v) => veiled && k === 'contestsNiche' && typeof v === 'string' && v !== ''; return Object.entries(f).some(([k, v]) => drop(k) || niche(k, v)) ? Object.fromEntries(Object.entries(f).filter(([k]) => !drop(k)).map(([k, v]) => [k, niche(k, v) ? true : v])) : f; }); // D-10b(i): a power the veil classes as veiled is served without its character word, and with the presence of its contested niche alone (not the name); 214's twin
    if (Array.isArray(ps.factionRelationships)) ps.factionRelationships = ps.factionRelationships.filter((/** @type {Record<string, unknown>} */ r) => !(isRow(r) && (Object.hasOwn(r, 'captureState') || r.type === 'corrupted')));
  }
  /** @type {Set<unknown>} */
  const hidden = new Set(hiddenNames);
  // R5 (2026-11-10): a row stamped hidden leaves whatever its `faction` (missing or empty included),
  // so the removal sits OUTSIDE the name check, as in 210.
  if (isRow(ps) && Array.isArray(ps.factions)) {
    ps.factions = ps.factions.filter((f) => !(isRow(f) && (f.hidden === true || hidden.has(factionDisplayNameOf(f))))).map(readerPowerRow); // and each shown row is built from the list of keys a reader may have (READER_POWER_KEYS)
  }
  pub = keptRefsOnly(pub); ps = pub.powerStructure; // SERVER-VEIL 10 (H): a token whose id the record does not keep is its display half, before the mask (217's twin)
  if (!hiddenNames.length) return pub;
  /** @param {unknown[]} list a conflicts array of the public JSON (the caller checked Array.isArray) */
  const dropConflicts = (list) => list.filter((c) => !(isRow(c) && Array.isArray(c.parties) && c.parties.some((p) => hidden.has(powerRefName(p)))));
  if (Array.isArray(pub.conflicts)) pub.conflicts = dropConflicts(pub.conflicts);
  if (isRow(ps) && Array.isArray(ps.conflicts)) ps.conflicts = dropConflicts(ps.conflicts);
  /** @param {unknown} entry a stress entry of the public JSON (`isRow` below refuses any other shape) */
  const dropStakes = (entry) => {
    if (!(isRow(entry) && isRow(entry.cast) && Array.isArray(entry.cast.stakes))) return entry;
    return { ...entry, cast: { ...entry.cast, stakes: entry.cast.stakes.filter((st) => !(isRow(st) && hidden.has(powerRefName(st.factionId)))) } };
  };
  for (const key of ['stress', 'stressors']) {
    if (Array.isArray(pub[key])) pub[key] = pub[key].map(dropStakes);
    else if (isRow(pub[key])) pub[key] = dropStakes(pub[key]);
  }
  const forms = doorSpeltNames(hiddenNames); // 217 (19b): the names as the door spells them too, for the mask and the ids alike
  return /** @type {Record<string, unknown>} */ (unseenCaptureIds(maskHiddenNames(pub, forms, true), forms, pub)); // 217 (10): last, a captured hidden power's minted ids
}

/**
 * THE OWNER'S RECORD AFTER THE ROOT PASS (VEIL-FIX R2, the chair's ruling of 2026-11-10 on the
 * pre-deploy review's finding 2): a clone of the WHOLE record (seed and all, so a reader draws
 * exactly as on the owner's record) with `publicVeilPass`'s strip applied — the hall-capture
 * state, its seeds and every capture or corrupted tie gone, the hidden powers' rows gone and
 * their names masked, a veiled face's title off its ties — and, the review's second path, a
 * veiled face's own `title` and `role` off its card (NPC_HOUSE_NAMED_KEYS, as the projection's
 * card strip). An AUDIENCE-gated reader (the governance account, the defense desk's capture lens)
 * draws from this in the player view and on a public dossier, so the sentences it says carry
 * nothing the sanitizer strips; the DM's own view reads the record itself.
 * @param {unknown} settlement @returns {Record<string, unknown>|null}
 */
export function publicVeiledRecordOf(settlement) {
  if (!settlement || typeof settlement !== 'object' || Array.isArray(settlement)) return null;
  const src = /** @type {Record<string, unknown>} */ (readerFaceOf(settlement)); // ONE 4: the reader's face, before every other rule
  const veiledIds = veiledCardIdsOf(src);
  const out = publicVeilPass(/** @type {Record<string, unknown>} */ (deepClone(src)), hiddenPowerNamesOf(src), veiledIds);
  if (veiledIds.length && Array.isArray(out.npcs)) {
    const veiled = new Set(veiledIds);
    out.npcs = out.npcs.map((card) => {
      if (!card || typeof card !== 'object' || Array.isArray(card) || !veiled.has(String(/** @type {Record<string, unknown>} */ (card).id))) return card;
      const bare = { .../** @type {Record<string, unknown>} */ (card) };
      for (const key of NPC_HOUSE_NAMED_KEYS) delete bare[key];
      return bare;
    });
  }
  // AR-1 (the fifteenth chair's ruling, 2026-12-04): a card's `memberships` as the projection's card rule publishes them
  // (publicCard: the key only where the card's house is public, and then only the entries the veil bit lets out), so a
  // reader of this record finds in the powers exactly the people the players' page shows there.
  if (Array.isArray(out.npcs)) {
    out.npcs = out.npcs.map((card) => {
      if (!card || typeof card !== 'object' || Array.isArray(card) || !Object.hasOwn(card, 'memberships')) return card;
      const c = /** @type {Record<string, unknown>} */ (card);
      const { memberships, ...rest } = c;
      const shown = isNpcKeyPublic(c, 'memberships') ? publicMembershipsOf(memberships) : undefined;
      return shown === undefined ? rest : { ...rest, memberships: shown };
    });
  }
  // D-10a: the stamp's and the preview's record follow a role rewrite as the projection does; then FIGURES: every share a
  // players' page prints is a share of its rows (the ruling "TITLES, THEN FIGURES")
  followRoleEditTitles(out, src); withoutPushLines(out, src); return withPrintedFigures(out); // and no house's line of pushes (withoutPushLines)
}

/**
 * Project a settlement to its public-safe form. Strips the recursive denylist,
 * drops top-level DM blocks explicitly, and reduces NPCs to a public allowlist
 * (no goal / secret / plotHooks / relationships).
 *
 * `options.full` is the owner opt-in (gallery_share_dm): publish the ENTIRE DM
 * view UNSTRIPPED — secrets, plot hooks, NPC goals/relationships, DM notes +
 * compass all become public. The owner explicitly chose to expose their own
 * DM-private content; default (`full=false`) keeps the §1k strip, so every
 * other surface (anonymous result, pre-publish preview, dossiers that didn't
 * opt in) is unchanged. The AI-narrative prose stays governed by the separate
 * `gallery_share_narrated` toggle, so even in full mode we still drop the AI
 * base blobs defensively. SECURITY: full mode is reachable ONLY when the
 * gallery row's `gallery_share_dm` is true (set by the owner).
 *
 * `options.memberOverrides` is the per-NPC override map (keyed by galleryMemberKey,
 * value { revealDm?, allowImport? }). Each member DEFAULTS to the settlement `full`
 * flag; an explicit revealDm wins. A per-member reveal restores DM fields on THAT
 * member alone and never widens settlement-level content. Mirrors the server's
 * _gallery_apply_member_overrides (migration 093).
 * @param {unknown} settlement
 * `options.pressed` (B2, EDIT MODE 10) is the read's own signal that its copy was pressed under the new rules (225): then, at
 * Yes, the per-member reveal reads as the server's secret's eye (the public card and the secret alone); false, as before.
 * @param {{ full?: boolean, memberOverrides?: Record<string, {revealDm?: boolean, allowImport?: boolean}>|null, pressed?: boolean }} [options]
 * @returns {Record<string, any>}
 */
export function toPublicSafe(settlement, { full = false, memberOverrides = null, pressed = false } = {}) {
  // Per-NPC override map keyed by galleryMemberKey, value { revealDm?, allowImport? }.
  // Each member DEFAULTS to the settlement `full` flag; an explicit revealDm wins.
  // The settlement-level projection follows `full` ONLY — a per-member reveal restores
  // DM fields on THAT member alone and never widens settlement-level content. Mirrors
  // the server's _gallery_apply_member_overrides (migration 093).
  // ONE 4: the reader's face, before every other rule, and the maker's entries at the face's own keys; the whole share is the maker's own opening
  if (!full) [memberOverrides, settlement] = [readerFaceOverridesOf(memberOverrides, settlement), readerFaceOf(settlement)];
  const overrides = (memberOverrides && typeof memberOverrides === 'object' && !Array.isArray(memberOverrides))
    ? memberOverrides : {};
  /** @type {Record<string, unknown>} */
  let result;
  if (full) {
    /** @type {Record<string, any>} */
    const clone = deepClone(settlement || {});
    // AI prose blobs are the narrated toggle's domain, not this one.
    delete clone.aiData;
    delete clone.aiDailyLife;
    // DM notes are a private DM scratch space — TRULY confidential, never shared
    // even when the owner reveals the rest of their DM-private content (secrets,
    // hooks, compass). dossierNotes also lives under aiData (dropped above); these
    // cover any top-level copy. (Default mode already strips them via the recursive
    // `note` denylist; full mode skips that, so strip explicitly here.)
    delete clone.dossierNotes;
    delete clone.dmNotes;
    delete clone.notes;
    delete clone.narrativeNotes;
    // THE SETTLEMENT EDITOR'S WORKING STATE (EM-B3a, design §11: "edits do not
    // travel"). `dmLayer` records which fields on this record are the DM's own and
    // `decrees` is the ordered registry of what they have staged — the author's
    // in-progress editing session, not a property of the town. Default mode already
    // drops both through the fail-closed top-level allowlist; full mode skips that
    // gate, so strip them explicitly here, exactly as dossierNotes above is.
    //
    // ⛔ AND THE OPT-IN DOES NOT COVER THEM, for the reason the customContentRoster
    // block below records at length. `gallery_share_dm` is scoped, in the owner's
    // own words at the toggle, to "Secrets, plot hooks, NPC goals and relationships,
    // your DM notes, and the DM Compass" becoming publicly visible. That is a
    // PUBLICATION SWITCH over authored DM CONTENT; it is not a transfer of the
    // owner's working edit state, and no reader of a full share is entitled to the
    // half-finished decrees sitting in their editor. Mirrored server-side by
    // migration 202 (the world-snapshot scanner) — landed ahead of this client
    // token, which is the lawful direction.
    delete clone.dmLayer;
    delete clone.decrees;
    // 217 (19; SERVER-VEIL 29): no reader's record carries the powers' wants, the full share included (217 :: _gallery_dm_full_json alike)
    if (isPlainRecord(clone.economicState)) delete clone.economicState.factionWants; withoutCarriedShift(clone); // and no row's carried figure of the maker's pushes
    // 217 (13; SERVER-VEIL 18, the chair's E-69 point 2 (f)): a power's earlier names are the veil's own bookkeeping, served
    // on no road, the full share included (217 :: _gallery_dm_full_json alike); no page prints them
    const ps = clone.powerStructure;
    if (ps && typeof ps === 'object' && Array.isArray(ps.factions)) {
      ps.factions = ps.factions.map((/** @type {unknown} */ f) => (f && typeof f === 'object' && !Array.isArray(f) && Object.hasOwn(f, 'formerNames')
        ? Object.fromEntries(Object.entries(f).filter(([k]) => k !== 'formerNames')) : f));
    }
    // SEED POSTURE (099/121 → mirrored here, W-F8): a generation seed is CONFIDENTIAL in
    // every gallery view — even a DM-full share. The owner's opt-in reveals authored
    // DM-private content (secrets, hooks, compass); a seed replays the procedural output
    // and is never that. Default mode already drops these via the fail-closed top-level
    // allowlist (+ the recursive `seed`/`_config` denylist); full mode skips that gate, so
    // strip BOTH top-level generation-seed carriers (_seed / _regenSeed) + _config here,
    // exactly as dmNotes above is. Mirrors server migration 121/129 (`- '_seed' -
    // '_regenSeed' - '_config'` on _gallery_dm_full_json); pinned against the SQL by the
    // full-mode seed test. (regenNPCsPipeline stamps _regenSeed at the settlement top level.)
    delete clone._seed;
    delete clone._regenSeed;
    delete clone._config;
    // THE TWO CUSTOM-CONTENT EXACTNESS RECORDS (§912, R-G — defense in depth, no
    // migration). `customContentRoster` records EVERY reviewed living-content
    // definition that was in scope for a run — adopted or NOT — so it is the
    // author's unadopted homebrew library rather than a property of the town, and
    // `customContentProvenance` names which of them materialized. Every row carries
    // the five stable, account-scoped `CUSTOM_DEFINITION_IDENTITY_KEYS`, which is
    // exactly what lets an observer correlate one private definition across two
    // published worlds.
    //
    // ⛔ AND THE OPT-IN DOES NOT COVER THEM. `gallery_share_dm` is scoped, in the
    // owner's own words at the toggle, to "Secrets, plot hooks, NPC goals and
    // relationships, your DM notes, and the DM Compass" becoming "publicly visible
    // to anyone who opens this gallery page". It is a publication switch, not a
    // transfer to the owner's other device: no reader of a full share is entitled
    // to the author's private library, and no surface reads these keys off a
    // shared dossier. Default mode already drops both through the fail-closed
    // top-level allowlist; full mode skips that gate, so strip them explicitly —
    // exactly as `dmNotes`, the seed carriers and `latentPantheon` are stripped
    // above, and for the same reason each of those is.
    //
    // ⚠ THE SERVER TWIN IS NOT LANDED AND IS OWNER-GATED. `_gallery_dm_full_json`
    // (migrations 121/129) still re-issues both keys server-side, so this is the
    // CLIENT half only. A new `supabase/migrations/NNN_*.sql` adding them to that
    // function's delete chain is a migration and belongs on the owner's desk with
    // the mapEdits precedent (`townMapEditsPublicDrop.test.js` declines the same
    // half). Landing the client half first costs nothing and reds nothing; it is
    // strictly better than the gap it replaces.
    delete clone.customContentRoster;
    delete clone.customContentProvenance;
    // LATENT PANTHEON (Phase 4 W-F7, THE PREMIUM GATE): the unrevealed starting
    // pantheon (config.latentPantheon) NEVER leaves the account — not even on a
    // DM-full share. The owner's gallery_share_dm opt-in reveals THEIR authored
    // DM-private content (secrets, hooks, compass, NPC goals); the latent seed is
    // content the dossier has not yet NAMED — unrevealed by definition — so it is
    // stripped even here. (Default mode already drops it via the recursive
    // `latentPantheon` denylist token; full mode skips that recursion, so strip it
    // explicitly, exactly as dmNotes above is.) Mirrored server-side by migration
    // 129 (_gallery_dm_full_json). The ACTIVATED live embeds (primaryDeitySnapshot /
    // cultDeitySnapshots / primaryDeityRef / faithProfile) carry no such key and
    // stay — a shared premium pantheon displays read-only to all viewers.
    if (clone.config && typeof clone.config === 'object' && !Array.isArray(clone.config)) {
      delete clone.config.latentPantheon;
      // …and the seed carried INSIDE config (migration 121/129 keeps config but removes
      // config._seed): the nested twin of the top-level strip above.
      delete clone.config._seed;
    }
    // aiSettlement is a full refined-settlement clone — its PROSE is governed by
    // gallery_share_narrated, NOT this toggle. But the DM Compass (which the owner
    // explicitly opted to reveal) lives on it. Preserve ONLY the four DM-Compass
    // fields and drop the refined prose, so full mode surfaces the Guidance tab
    // without leaking narration. (Consumed read-only for the tab; the main render
    // never reads this partial object — see OutputContainer showNarrative.)
    if (clone.aiSettlement && typeof clone.aiSettlement === 'object') {
      const ai = clone.aiSettlement;
      /** @type {Record<string, unknown>} */
      const compass = {};
      for (const k of ['identityMarkers', 'frictionPoints', 'connectionsMap', 'dmCompass']) {
        if (ai[k] != null) compass[k] = ai[k];
      }
      if (Object.keys(compass).length) clone.aiSettlement = compass;
      else delete clone.aiSettlement;
    }
    result = clone;
  } else {
  // Default projection — FAIL CLOSED. Gate the settlement ROOT to the top-level
  // allowlist first: any key not on PUBLIC_TOPLEVEL_KEYS is dropped, so a future
  // DM-private top-level field can't leak just because it misses the denylist
  // (the aiData/plotHooks/dmCompass/dossierNotes/notes explicit deletes are now
  // subsumed by this gate). Each allowed subtree is then run through the recursive
  // denylist seeded at path=[key] — the allowed key itself is not re-denylisted
  // (so `coherenceNotes` survives despite /note/i) while its descendants are.
  const src = /** @type {Record<string, unknown>} */ (
    (settlement && typeof settlement === 'object' && !Array.isArray(settlement)) ? settlement : {}
  );
  /** @type {Record<string, any>} */
  const clean = {};
  for (const key of PUBLIC_TOPLEVEL_KEYS) {
    if (!Object.prototype.hasOwnProperty.call(src, key)) continue;
    const sanitized = sanitizePublicValue(src[key], [key]);
    if (key === 'economicState' && isPlainRecord(sanitized)) delete sanitized.factionWants; // 217 (19; SERVER-VEIL 29): no reader's record carries the powers' wants
    if (sanitized !== undefined) clean[key] = sanitized;
  }
  if (Array.isArray(clean.npcs)) {
    clean.npcs = clean.npcs.map(publicCard).filter(npc => npc.name || npc.role);
  }
  // THE LEDGER LEAK CURE's carries (LL-5, LL-9 (b), LL-10; supabase/migrations/204, re-laid by 214) run HERE,
  // on the projection BEFORE the root pass (CLOSE 2, CL-2): each carry compares like with like (a served copy
  // with the record's own unmasked words), and the root pass below runs over its RESULT, so what a carry wrote
  // is masked, withheld or dropped as any other leaf is. 214's sanitizer twin places it alike.
  followRoleEditTitles(/** @type {PlainRecord} */ (clean), settlement); carryCanonicalWords(/** @type {PlainRecord} */ (clean), settlement); // D-10a: the card's two title homes follow a role rewrite, before the carries and the root pass (214's twin)
  result = publicVeilPass(clean, hiddenPowerNamesOf(src), veiledCardIdsOf(src));
  }

  // Per-member overrides: a member with no override follows the settlement `full`
  // flag; an explicit revealDm wins. A REVEALED member is restored to its full DM
  // record (spliced from a clone of the source); a non-revealed member is reduced to
  // the public allowlist. Settlement-level content is untouched, so a hidden
  // settlement with one revealed NPC exposes ONLY that NPC's DM fields. Mirrors the
  // server's _gallery_apply_member_overrides (migration 093). With no overrides this
  // is behaviour-preserving: default mode re-derives the same public allowlist, full
  // mode restores each member to its (equivalent) full source record.
  if (Array.isArray(result.npcs)) {
    // Narrow the source (typed `unknown`) to an object without an any-cast, then
    // read its member NPCs — Array.isArray narrows the branch to the element type.
    const srcObj = /** @type {Record<string, unknown>} */ (
      (settlement && typeof settlement === 'object' && !Array.isArray(settlement)) ? settlement : {}
    );
    const srcNpcs = Array.isArray(srcObj.npcs) ? srcObj.npcs : [];
    // 217 (15; SERVER-VEIL 20, R13): A NAME THE TOWN HIDES IS HIDDEN IN A REVEALED PERSON'S FIELDS AS IN EVERY OTHER TEXT
    // OF THE SERVED COPY; Reveal DM's exclusion reaches a whole share alone. Where the share is not full and an entry
    // reveals a person, the source of a revealed person is masked by the record's hidden names, its minted ids read as
    // 217 (10) reads them (217 :: _gallery_dm_full_unseen alike); every other share reads it as before.
    // B2 (EDIT MODE 10; 225 :: _secrets_by_eye): ON A COPY PRESSED UNDER THE NEW RULES (the read's own `pressed`), at Yes, no
    // entry restores a person whole; a person whose card is open and whose secret's eye reads shown, by the server's own rule
    // (secretShownKeysOf), keeps the public card and that secret alone, from the same masked source. A copy from before: as it stands.
    const byEye = pressed && !full ? secretShownKeysOf(overrides) : null;
    const reveals = !full && (byEye ? byEye.size > 0 : Object.values(overrides).some((o) => o && typeof o === 'object' && o.revealDm === true));
    const hiddenNames = reveals ? doorSpeltNames(hiddenPowerNamesOf(srcObj)) : []; // 217 (19b): as _gallery_dm_full_unseen reads them
    /** @type {Record<string, unknown>[]} */
    const fullSource = /** @type {Record<string, unknown>[]} */ (hiddenNames.length
      ? unseenCaptureIds(maskHiddenNames(deepClone(srcNpcs), hiddenNames), hiddenNames, srcNpcs) : deepClone(srcNpcs));
    /** @type {Map<string, Record<string, unknown>>} */
    const fullByKey = new Map();
    for (const npc of fullSource) fullByKey.set(galleryMemberKey(npc), npc);
    result.npcs = result.npcs
      .map(npc => {
        const key = galleryMemberKey(npc);
        const ov = overrides[key];
        if (byEye) {
          const card = publicCard(npc);
          const sec = byEye.has(key) && !(ov && ov.revealDm === false) ? fullByKey.get(key)?.secret : undefined;
          if (typeof sec === 'string' || isPlainRecord(sec)) card.secret = sec;
          return card;
        }
        const effReveal = ov && typeof ov.revealDm === 'boolean' ? ov.revealDm : full;
        return effReveal ? (fullByKey.get(key) || npc) : publicCard(npc);
      })
      .filter(npc => npc.name || npc.role);
  }

  // ── THE LEDGER LEAK CURE (LL-1 to LL-10; supabase/migrations/204 is the SQL twin) ──
  // Every served record that is not the owner's own reveal-everything share carries each
  // DM edit as THE BARE FACT (the path, an empty record): never the words the DM replaced,
  // never when. A second home of an entity (a house filed again under the defence profile,
  // a person again on a faction roster or a tie, the crisis again under `stressors`)
  // carries its canonical entity's CURRENT words, so an edit that reached one home cannot
  // leave the generated words readable in the other: those carries ran on the projection,
  // before its root pass (above). `full: true` is untouched by rule.
  withoutPushLines(result, settlement); if (!full) { // a house's line of pushes is the maker's alone: served on no road, the whole share included (first, in both modes)
    pruneUserEdits(result, { bare: true });
  }

  // ── THE CIVILITY VEIL (DESIGN_PROFILE_IMAGE.md §9, the VEIL mode) ───────────
  // The LAST thing that happens to a public projection, and the right place for
  // it for three reasons that together make this the only correct seam:
  //
  //   1. ORIGIN. Everything reaching this line is PRIVATE-ORIGIN text — an NPC
  //      secret, a plot hook, a goal, the DM Compass — written in a private world
  //      and carried into public by the owner's shareDm opt-in. §9's ruling is
  //      that such text is VEILED, never BLOCKED: "those are originally
  //      private... people may forget". The author did nothing public-facing
  //      wrong, so nothing is refused and no friction is applied. Text the author
  //      wrote FOR the public (a display name, a comment, a gallery description)
  //      is a different mode entirely and is gated at ITS entry, not here.
  //
  //   2. ONE TRANSFORM, EVERY FORM. §9 requires the mask to apply "in the public
  //      VIEW and in the SHARED/IMPORT PAYLOAD identically". ⚠️ CORRECTED (VH-1):
  //      this comment used to claim the gallery dossier read and the world export
  //      "both already flow through this one function", and that was WRONG — only
  //      the settlement SUB-OBJECT flows through here. Each of those payloads
  //      HOISTS a raw display name beside the projection (gallery.js's `row.name`,
  //      worldExport's member name and realm name), and those hoists rode out
  //      unveiled, so the veiled copy was only ever a fallback. The seam is
  //      therefore not "inside toPublicSafe" but "the boundary of every public
  //      payload builder", and it is spelled ONCE as `veilPublicPayload` below.
  //
  //   3. THE STORAGE LAW. This is a projection that never writes. The author's
  //      stored note is untouched and survives every share, unshare and reimport
  //      byte-intact; only what LEAVES privacy wears the veil.
  //
  // Applied to BOTH modes, not just `full`. Default mode already strips DM
  // blocks, but user-authored strings still ride it (names, renames), and a veil
  // is harmless on clean text — veilDeep returns the SAME references when nothing
  // is flagged, so this costs no allocation on the overwhelmingly common path.
  //
  // ⚠️ CLIENT MIRROR ONLY, and the honesty matters: the SERVER's
  // _gallery_sanitize_public_json is the authoritative boundary for stored public
  // reads, and it does NOT yet veil (migration 195 ships the block-mode server
  // mirror; masking inside JSON prose in SQL is recorded as deferred). Until then
  // the veil is defense-in-depth on every path that renders through this module,
  // which is every path this client serves.
  return veilPublicPayload(result);
}

/**
 * THE PUBLIC-PAYLOAD VEIL SEAM — the ONE call every public payload ends in
 * (DESIGN_PROFILE_IMAGE.md §9, VEIL mode; the one-resolver law).
 *
 * WHY THIS EXISTS AS A NAMED EXPORT rather than a bare `veilDeep` at four call
 * sites. The veil hole this closes was not a missing transform — `veilDeep` was
 * already applied inside `toPublicSafe`. It was a MISPLACED SEAM: the veil sat
 * inside one sub-object while each payload builder hoisted a raw display name
 * beside it, and the raw sibling is the one the page actually rendered
 * (`{dossier.name || dossier.settlement?.name}` — the veiled copy was the
 * FALLBACK). A per-field cure would have to be remembered again by the next
 * field; moving the seam to the payload BOUNDARY cures the class, because a
 * payload cannot be assembled without passing its own boundary.
 *
 * THE LAW, in one line: a value that leaves privacy leaves through this call.
 * Every builder of a public/anonymous/shared/exported payload — `toPublicSafe`
 * itself, gallery.js's tile / dossier / import projections, and worldExport's
 * realm payload — RETURNS the result of this function. The invariant is pinned
 * by tests/security/publicPayloadVeilTotality.test.js, which stamps a vector
 * term into every input field of every builder and asserts the serialized
 * payload carries ZERO plain occurrences — so a NEW hoisted raw field reds the
 * pin instead of shipping.
 *
 * IDENTIFIERS ARE NOT EXEMPT, and that is deliberate rather than an oversight.
 * Masking is applied to ids and keys too, so a join between two veiled sides
 * still matches: `veilText` is deterministic, so the same raw id veils to the
 * same string wherever it appears in the payload. This is only safe because the
 * two identifiers that must round-trip to the SERVER verbatim cannot carry a
 * flaggable token by construction — `public_slug` is 12 hex characters from
 * `_make_public_slug()` (migration 008) and the row `id` is a uuid, neither of
 * which contains a word. Should a NAME-DERIVED slug ever become a server-facing
 * identifier, this rule needs an explicit round-trip exemption; recorded here so
 * the next reader does not have to rediscover why it is currently unnecessary.
 *
 * NOT APPLIED to the admin report projection (gallery.js `sanitizeReport`): a
 * moderator reviewing a report must see the reported text VERBATIM, and masking
 * it would defeat the backstop lane the guard's own header names as layer two.
 * That surface is admin-gated, never public. Deliberate exemption, not a gap.
 *
 * Delegates to the one validator (lib/civility.js `veilDeep`) — no masking logic
 * is invented here, and the structural-sharing property means a clean payload
 * comes back by identity, so this costs no allocation on the common path.
 *
 * @template T
 * @param {T} payload
 * @returns {T}
 */
export function veilPublicPayload(payload) {
  return veilDeep(payload);
}

// ── THE LEDGER LEAK CURE: the bare ledger and the canonical words ──────────────────────

/** @typedef {Record<string, unknown>} PlainRecord */

/** @param {unknown} v @returns {v is PlainRecord} */
function isPlainRecord(v) {
  return !!v && typeof v === 'object' && !Array.isArray(v);
}

/** @param {unknown} v @returns {PlainRecord[]} */
function recordsOf(v) {
  if (Array.isArray(v)) return v.filter(isPlainRecord);
  return isPlainRecord(v) ? [v] : [];
}

/** @param {unknown} v @param {string} key @returns {unknown} */
function field(v, key) {
  return isPlainRecord(v) ? v[key] : undefined;
}

/** @param {PlainRecord} obj @param {string} path @returns {unknown} */
function valueAtPath(obj, path) {
  /** @type {unknown} */
  let ref = obj;
  for (const seg of path.split('.')) {
    if (ref == null || typeof ref !== 'object') return undefined;
    ref = /** @type {Record<string, unknown>} */ (ref)[seg];
  }
  return ref;
}

/** @param {PlainRecord} obj @param {string} key @returns {boolean} */
function owns(obj, key) {
  return Object.prototype.hasOwnProperty.call(obj, key);
}

/**
 * THE LEDGER WALK (LL-1, LL-2), over every object of a projection the caller owns (mutated
 * in place). An edit entry whose field the record no longer carries leaves WITH the field
 * (the projection or a veil removed it); with `bare` every entry left is reduced to the bare
 * fact of the edit, `{}`. A ledger that is not an object is removed. Where no entry remains
 * the ledger and the card's `_authored` mark go. Twin: `_gallery_bare_user_edits` (204).
 * @param {unknown} value
 * @param {{ bare?: boolean }} [options]
 * @returns {void}
 */
export function pruneUserEdits(value, { bare = false } = {}) {
  if (Array.isArray(value)) {
    for (const item of value) pruneUserEdits(item, { bare });
    return;
  }
  if (!isPlainRecord(value)) return;
  for (const [key, child] of Object.entries(value)) {
    if (key !== '_userEdits') pruneUserEdits(child, { bare });
  }
  if (!owns(value, '_userEdits')) return;
  const ledger = value._userEdits;
  /** @type {Record<string, unknown>} */
  const kept = {};
  if (isPlainRecord(ledger)) {
    for (const [path, record] of Object.entries(ledger)) {
      if (path && valueAtPath(value, path) !== undefined) kept[path] = bare ? {} : record;
    }
  }
  if (Object.keys(kept).length) {
    value._userEdits = kept;
  } else {
    delete value._userEdits;
    delete value._authored;
  }
}

/**
 * The one record in `list` whose `key` equals `want`, or null when none or several do.
 * @param {unknown} list @param {string} key @param {unknown} want @returns {PlainRecord|null}
 */
function onlyMatch(list, key, want) {
  if (typeof want !== 'string' || !want) return null;
  const hits = recordsOf(Array.isArray(list) ? list : []).filter(r => r[key] === want);
  return hits.length === 1 ? hits[0] : null;
}

/**
 * Give `copy[key]` the canonical value (deleted where the canonical has none, or where no
 * single canonical was found: a copy that cannot be told from its entity fails closed).
 * @param {PlainRecord} copy @param {PlainRecord|null} canonical @param {string} key
 */
function carryKey(copy, canonical, key) {
  if (canonical && owns(canonical, key)) copy[key] = canonical[key];
  else delete copy[key];
}

/**
 * The second homes of a served record and the canonical entity each copy answers to.
 * LL-5: a house filed again under `defenseProfile.institutions.<bucket>[]` (by its name:
 * the bucket holds the house record itself at birth) carries the house's `desc`. LL-10: a
 * person on a faction roster (`factions[].members[]`) carries its person's
 * `role` and `personality` from `npcs[]` BY ID, always, and a tie's party roles come from
 * the party by id (a party or a person absent from the served `npcs[]`: withheld). The
 * crisis under `stressors` carries its `stress` entry's `castRoles` (by type). LL-9 (b):
 * `prominentRelationship.tension`, a copy birth wrote BY VALUE of the phrasing (or of the
 * pressure sentence), takes the current words where it still holds the generated ones the
 * DM replaced. Mutates `served` in place. Twin: `_gallery_carry_canonical_words` (204).
 * @param {PlainRecord} served  the projection (owned by the caller)
 * @param {unknown} source  the record it was projected from (for the root ledger, LL-9 (b))
 * @returns {void}
 */
export function carryCanonicalWords(served, source) {
  if (!isPlainRecord(served)) return;
  const houses = served.institutions;
  const buckets = field(served.defenseProfile, 'institutions');
  if (isPlainRecord(buckets)) {
    for (const bucket of Object.values(buckets)) {
      for (const copy of Array.isArray(bucket) ? recordsOf(bucket) : []) {
        carryKey(copy, onlyMatch(houses, 'name', field(copy, 'name')), 'desc');
      }
    }
  }
  const people = served.npcs;
  // THE CLOSE (2026-12-02): master's LL-10 roster carry (`factions[].members[]`) is not run on the working
  // line: the line retired the top-level grouping (PEOPLE-LAND M-2), the public allowlist drops it before this
  // pass, so no served record carries it (tests/lint/noLegacyFactionReaders: no reader of the retired key).
  // The tie roles and the crisis copies below are carried as master carries them.
  for (const tie of Array.isArray(served.relationships) ? recordsOf(served.relationships) : []) {
    for (const side of ['1', '2']) {
      const key = `npc${side}Role`;
      if (!owns(tie, key)) continue;
      // THE CLOSE (2026-12-02): the working line's tie is DIRECTED (PEOPLE-4 TIES, R-P7): its
      // ends are `from` (npc1's) and `to` (npc2's), and it carries no npc1Id/npc2Id, so the end is
      // read there first (as the veil-bit pass above reads it); a legacy tie keeps its npcNId.
      const end = side === '1' ? tie.from : tie.to;
      const party = onlyMatch(people, 'id', typeof end === 'string' && end ? end : tie[`npc${side}Id`]);
      if (party && owns(party, 'role')) tie[key] = party.role;
      else delete tie[key];
    }
  }
  if (owns(served, 'stressors')) {
    const crises = recordsOf(served.stress);
    for (const copy of recordsOf(served.stressors)) {
      if (crises.includes(copy)) continue;
      carryKey(copy, onlyMatch(crises, 'type', copy.type), 'castRoles');
    }
  }
  const pr = served.prominentRelationship;
  if (isPlainRecord(source) && isPlainRecord(pr) && typeof pr.tension === 'string') {
    for (const path of ['prominentRelationship.phrasing', 'pressureSentence']) {
      // The settlement's own root ledger, read through the edit module's one reader.
      const record = getEditRecord(/** @type {import('../userEdits.js').EditableEntity} */ (source), path);
      if (!isPlainRecord(record) || record.originalValue !== pr.tension) continue;
      const now = valueAtPath(served, path);
      if (typeof now === 'string') pr.tension = now; else delete pr.tension;
      break;
    }
  }
}

/**
 * D-10a: every card of `record` through `roleTitlesFollowed`, each against its own card in `source` (by id, as the
 * carries match: none or several, untouched). Mutates `record.npcs`; returns nothing.
 * @param {PlainRecord} record @param {unknown} source
 */
function followRoleEditTitles(record, source) {
  if (!Array.isArray(record.npcs) || !isPlainRecord(source)) return;
  // AMEND 2: the owner's cards by id in ONE pass (onlyMatch's rule: a non-empty string id held by exactly one card), so
  // the cost grows with the town in a straight line, as the server's grouped join does
  /** @type {Map<string, PlainRecord | null>} */
  const byId = new Map();
  for (const own of recordsOf(Array.isArray(source.npcs) ? source.npcs : [])) if (typeof own.id === 'string' && own.id) byId.set(own.id, byId.has(own.id) ? null : own);
  record.npcs = record.npcs.map((card) => (isPlainRecord(card) ? roleTitlesFollowed(card, typeof card.id === 'string' ? (byId.get(card.id) ?? null) : null) : card));
}

/**
 * D-10a, THE OWNER'S PREVIEW of the players' page: the record whose cards' title homes follow their role rewrites, so
 * the preview prints what the projection serves. The same record where nothing moves.
 * @template T @param {T} record @returns {T}
 */
export function recordWithRoleTitlesFollowed(record) {
  if (!isPlainRecord(record) || !Array.isArray(record.npcs)) return record;
  const npcs = record.npcs.map((card) => roleTitlesFollowed(card, card));
  return npcs.some((c, i) => c !== /** @type {unknown[]} */ (record.npcs)[i]) ? /** @type {T} */ ({ ...record, npcs }) : record;
}
import { withPrintedFigures } from './printedFigures.js'; // FIGURES: at the end, so no cited line moves
import { factionDisplayNameOf } from '../factionRefs.js'; // SERVER-VEIL 2: a power's name, the estate's one reader (at the end, so no cited line moves)
import { keptRefsOnly } from './keptEntityRefs.js'; // SERVER-VEIL 10 (H): the references a served string may carry (at the end, so no cited line moves)
import { unseenCaptureIds } from './unseenCaptureIds.js'; // 217 (10): a captured hidden power's minted ids (at the end, so no cited line moves)

/** A part of a house's line that ends in signed points (userEditLines.js writes a push so). */
const PUSHED_PART = /\s[+-]\d{1,3}$/;
/**
 * A HOUSE'S LINE OF PUSHES IS THE MAKER'S ALONE: every record of a served copy that carries a `backs` line holding a part with
 * signed points, where that part is not itself a power's whole name, loses the line and its ledger entry (the ledger and the
 * card's mark with it where no entry is left). An old line of names stands. Every home of a house is read (a house is filed
 * again under other keys), so the walk is over the whole copy. Mutates `served`, which the caller owns; reads `source` alone.
 * @param {unknown} served @param {unknown} source the record the copy was made from (its powers' names) @returns {void}
 */
function withoutPushLines(served, source) {
  const ps = isPlainRecord(source) ? source.powerStructure : null;
  const names = new Set(recordsOf(isPlainRecord(ps) && Array.isArray(ps.factions) ? ps.factions : []).map((f) => factionDisplayNameOf(f).toLowerCase()).filter(Boolean));
  /** @param {unknown} value */
  const walk = (value) => {
    if (Array.isArray(value)) { for (const item of value) walk(item); return; }
    if (!isPlainRecord(value)) return;
    for (const [key, child] of Object.entries(value)) if (key !== '_userEdits') walk(child);
    const line = value.backs;
    if (typeof line !== 'string') return;
    const parts = line.split(/[·\n]/).map((part) => part.trim()).filter(Boolean);
    if (!parts.some((part) => PUSHED_PART.test(part) && !names.has(part.toLowerCase()))) return;
    delete value.backs;
    const ledger = value._userEdits;
    if (!isPlainRecord(ledger) || !owns(ledger, 'backs')) return;
    delete ledger.backs;
    if (!Object.keys(ledger).length) { delete value._userEdits; delete value._authored; }
  };
  walk(served);
}

/**
 * THE KEYS A READER MAY HAVE OF A SHOWN POWER (the page's door and the twin): a reader's row is BUILT from this list, so a key
 * it does not name is not served, whatever wrote it. It names what a reader read of a power before the maker's pushes fed the
 * shares: the birth's keys, the events', the pulse's, the weighed house's, an old save's, the edit ledger's. A new key of a
 * row reaches a reader only by being added here. The whole share (the owner's own opening of everything) is not built from
 * the list; it leaves out the carried figure alone (`withoutCarriedShift`).
 */
export const READER_POWER_KEYS = Object.freeze([
  'faction', 'name', 'id', 'category', 'kind', 'power', 'rawPower', 'powerLabel', 'desc', 'description', 'isGoverning', 'hidden',
  'modifier', 'modifiers', 'contestsNiche', 'legitimacyCrisis', 'crisisNote', 'source', 'neighbourName', 'status',
  'impairments', 'internalSeats', 'memberNpcIds', 'members', 'createdByEventId', 'momentumBand', 'rivals',
  'controlledInstitutions', 'suppressedInstitutions', 'powerHighWater', 'updatedByPulse', 'legitimacy',
  'interregnumSinceTick', 'materializedBy', 'materializedAtTick', 'materializedCause', 'own', 'institution', 'person',
  'label', 'type', 'governmentPreference', 'controlsInstitutionIds', 'influence', 'score', 'weight', 'strength',
  '_userEdits', '_authored', '_timePressure', 'goals', 'seats', 'vacancy',
]);
const READER_POWER_KEY_SET = new Set(READER_POWER_KEYS);

/** A shown power's row as a reader has it: the listed keys alone; the same row where it carries no other. @param {unknown} row */
function readerPowerRow(row) {
  if (!isPlainRecord(row) || Object.keys(row).every((k) => READER_POWER_KEY_SET.has(k))) return row;
  return Object.fromEntries(Object.entries(row).filter(([k]) => READER_POWER_KEY_SET.has(k)));
}

/** The whole share's rows without the figure a maker's pushes carry (the feed's own field). Mutates `clone`, which the caller owns. @param {Record<string, any>} clone */
function withoutCarriedShift(clone) {
  const ps = clone.powerStructure;
  if (!isPlainRecord(ps) || !Array.isArray(ps.factions)) return;
  for (const row of ps.factions) if (isPlainRecord(row)) delete row.backsShift;
}
/**
 * A crisis's parts are kept back with the plot hooks, at both of its homes (one entry or a list): its `cast`, the maker's own
 * line of it and that line's mark. The twin of 233 :: `_gallery_sanitize_public_json`. At the END, so no cited line moves far.
 * @param {string[]} path the path of the record that holds `key` @param {string} key @returns {boolean}
 */
function isCrisisPart(path, key) {
  if (path[0] !== 'stress' && path[0] !== 'stressors') return false;
  return (path.length === 1 && (key === 'cast' || key === 'castRoles')) || (path.length === 2 && path[1] === '_userEdits' && key === 'castRoles');
}
/** The same cut on a record already projected (galleryVeil.js 'tab:plot_hooks'): in place, on the caller's own copy. @param {Record<string, unknown>} record */
export function dropCrisisParts(record) {
  for (const home of ['stress', 'stressors']) {
    for (const crisis of [record[home]].flat().filter(isPlainRecord)) {
      delete crisis.cast; delete crisis.castRoles;
      if (isPlainRecord(crisis._userEdits)) delete crisis._userEdits.castRoles;
    }
  }
}
export { closedEventNewsIds, withoutClosedEventNews } from './closedEventNews.js'; // 227 (C1): the twin's chronicle rule, served beside the page's door (at the end)
import { faceOf, facedBeside, readerFaceOf, readerFaceOverridesOf, readerSeat } from '../seat/readerFace.js'; // ONE 4: at the end, so no cited line moves
export { READER_SEAT_KEYS } from '../seat/readerFace.js'; // the closed list of the seat's keys, beside the closed list of a power's
import { oneLetter, plainLetters } from './plainLetters.js'; // 258: a name with accents and its plain letters compare as one (at the end, so no cited line moves)
