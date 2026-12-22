/**
 * domain/facts/powerKind.js — A POWER's STORED KIND (POINT 124b, unit K3; the chair's ruling K3-2, on the ruling reader's
 * report `rename/RULING-READER-K3.md`, amendments A1 to A5): THE ONE LEAF that holds the field's shape, its reader and its
 * writer's assembly.
 *
 * WHY. The engine reads what KIND of power a place has off the power's NAME: the ruler kind and the ruling body off the
 * government label (which equals the governing name at birth, and which the rename rewrites), the families test off the
 * roster's names, the crisis face off a name of the faces table, the archetype off the name where the category is
 * unmapped. So the DM's rename of a power re-classed the place (elder -> council on 16 | 19 of 30 small places).
 *
 * OWNER-ONLY KEYS (the chair's ruling of 03:26 UTC on 2026-11-29): a key of the kind whose name begins `dm` is owner-only. The
 * `\bdm` deny token strips it on the public roads; the owner-opted DM share keeps it. Every other key travels (TRAVELLING_KIND_KEYS).
 * THE SERVED KIND (K3-2 (7), 04:18 and 05:34 UTC): a served record holds no value from which the born name, or a born nature the
 * page does not print, can be read back. So the crisis face's positions (keyed by power names) are `dmFace`, an archetype
 * that would say "criminal" where the category does not is `dmArchetype`, and the creditor verdict (printed by no shared
 * surface) is `dmCreditor`. THE NAMED LIMIT: a stored "government" is one born
 * name today (Elected Reeve); it travels, as the label the page prints.
 *
 * THE RULE (A1, A2). At the DM's FIRST rename of a power, its kind as the old name read it is written onto the power,
 * `kind: { ruler, body, families, dmFace, archetype? | dmArchetype? }`, ONCE, only where absent. It holds VERDICTS, never a name: the old
 * name never travels. The kind travels with the record: each verdict is one the reader's born page already derives from
 * public fields and prints. It is written by the DM's action only (`factionRename.js :: applyFactionRenameToSettlement`
 * behind its explicit `storeKind` option, passed only by `store/settlementRenameHelpers.js :: renameFactionImpl`), never by
 * the birth's own rename at close (`generators/power/factionLabelClose.js`): births carry no kind. A coup drops it from the
 * re-formed seat (A3, `rulingPower.js :: transferRulingPower`).
 *
 * THE READ (A4). The kind is read where the name was read, never before a field a later writer owns:
 *   - `factionArchetype`: the category, then `kind.archetype` (or the owner's `kind.dmArchetype`), then the name;
 *   - `rulerKindOf`: the governing row's `kind.ruler`, else the government label (`facts/rulerKind.js`);
 *   - `rulingBodyOf`: the governing row's `kind.body`, else the government label (`facts/rulingBody.js`);
 *     (K3-2 (7): `ruler`, `body` and `office` are written on the governing power alone, their readers' scope);
 *   - the families test: each power's `kind.families` ORed into the record-level test (`display/guardLineUnderTheLaw.js`);
 *   - the crisis face: `kind.dmFace` (`dmFaceOf`), the faces table's rows the old name answered to (`people/stressPowerFaces.js`),
 *     owner-only: a served record answers by the new name, so the shared page prints no leaderless line under it.
 *   - occupier, craft, creditor (K3-2 (4)): crisisCast and powerStrata's occupation read, powerSupport and seatTable's craft
 *     read, seatCircumstances' creditor read: each `kind.<verdict>` (`occupier`, `craftPower`, `dmCreditor`), else the name.
 *     K3-2 (7): the creditor is OWNER-ONLY (`dm`): no shared surface prints its nature. The occupier TRAVELS (R3, about 19:35
 *     UTC on 2026-11-29: governanceAccount.js's occupier line states it on the born shared page);
 *   - the guild and the estate (R1): facts/guild.js :: guildOf and settlementQuickGuide.js :: powersNamed read
 *     `kind.commerceGuild` / `kind.estate`, else the name; governanceAccount.js's occupier line reads `kind.occupier`;
 *   - the office: `kind.office`, the office keys the old name held as a form of `SEAT_TABLE` (`facts/officeForms.js ::
 *     officesOf`; the chair's ruling K3-3, a sixth verdict).
 * `body` is the fifth verdict beside the ruling's four: the ruling body is read off the same government label as the
 * ruler kind ("Elder Council" is elder AND a body; renamed, the label names no council), so it is stored with it.
 *
 * THE NAMED LIMIT (A4). A classifier added later has no stored verdict on a town renamed before it landed: it re-classes
 * there by the new name. Towns renamed before K3 landed keep their already-moved kind. `dmFace` holds positions in the
 * frozen faces table (`data/stressPowerFaces.js`): a re-ordering of that table re-points a stored face. So the table is
 * APPEND-ONLY, pinned by `tests/data/stressPowerFacesAppendOnly.test.js` (each row's position and a digest of its names;
 * the chair's ruling K3-2, judgement (2)).
 *
 * THE LEAF. It imports only the pure ruler-kind table (`facts/rulerKindLabel.js`) and the eager name catalogue
 * (`data/powerData.js`, already in first paint through `arcaneIdentity.js`), so every reader (eager or lazy) reads it with no
 * new chunk edge. The families' NAME rule lives here (moved from `guardLineUnderTheLaw.js`, which reads it back for its
 * prose test); the body, archetype and face verdicts are computed at their own homes and handed to `kindFromName`.
 *
 * Pure: no randomness, no clock.
 */
import { rulerKindOfLabel } from './rulerKindLabel.js';
import { FACTION_DESCRIPTORS, FACTION_DESCRIPTORS_EXTRA } from '../../data/powerData.js';
import { bornNameOf } from '../../data/basePowerNames.js';

/** The words that name the families as a party (the audit's own reading, `lowFamiliesI.mjs`, by whole words). */
export const FAMILIES_NAMED = /\b(?:famil(?:y|ies)|nobles?|nobility|clans?|elders?)\b/i;
/**
 * THE NAME RULES OF THE K3-2 (4) VERDICTS (the chair's ruling of 01:13 UTC on 2026-11-29, on K3c8-MEASURE.md): the words
 * each classifier read off a power's name, read here ONCE by the writer for the OLD name (the classifiers keep their own copy
 * for a power that holds no kind).
 *   - occupier: crisisCast.js :: isOccupier's words (powerStrata.js reads the same less `garrison rule`, which no generated
 *     name carries);
 *   - craft: powerSupport.js :: backingArchetypeOf's and seatTable.js :: ownKindOf's;
 *   - creditor: seatCircumstances.js :: outside_debt's.
 */
export const OCCUPIER_NAMED = /occupation|occupying|garrison\s+rule|imperial\s+presence|annex|^the occupiers$/i;
export const CRAFT_NAMED = /craft|artisan/i;
export const CREDITOR_NAMED = /creditor/i;
/** worldPulse/thievesGuild.js :: isGuildRow's words (the world pulse's guild; K3-2 (5)). */
export const GUILD_NAMED = /thieves|criminal|gang|smuggl|fence|black\s*market|underworld|assassin|syndicate|racket|shadow|hidden\s*hand/i;
/** crimeSignal.js :: crimeHasThievesGuild's words (the NPC reroll's thieves' guild; K3-2 (6)): `/thie/` or a criminal guild. */
export const THIEVES_GUILD_NAMED = /thie|criminal guild/i;
/**
 * R1 (the chair, about 19:35 UTC on 2026-11-29, on READER 124b's stopper): two verdicts more, each the words its readers read:
 *   - commerceGuild: a guild power that is no criminal one (facts/guild.js :: namesGuild; settlementQuickGuide.js GUILD_POWER);
 *   - estate: a landed power that is no criminal one (settlementQuickGuide.js ESTATE_POWER).
 */
export const COMMERCE_GUILD_NAMED = /\bguilds?\b/i;
export const ESTATE_NAMED = /\b(?:noble|gentry|landed|lord)/i;
/** dossier/powerStrata.js :: the seat chain's claimants (R6). */
export const CLAIMANT_NAMED = /claimant/i;
export const CRIMINAL_POWER_NAMED = /\b(?:thie(?:f|ves)|assassin|beggar|smuggler|criminal)/i;

/** The keys of a stored kind that TRAVEL (each a verdict a reader's born page already derives and prints); every other key
 * begins `dm` and is owner-only. A guard pins it (tests/domain/powerKindKeepsOnRename.test.js (i)). */
export const TRAVELLING_KIND_KEYS = Object.freeze(['ruler', 'body', 'families', 'archetype', 'office', 'occupier', 'craftPower', 'commerceGuild', 'estate', 'form', 'sovereign', 'claimant']);

/**
 * THE OWNER-ONLY VERDICTS (the chair's rulings K3-2 (5) and (6), (a) at 03:00 and the shape at 03:26 UTC on 2026-11-29):
 * `kind.dmGuild` and `kind.dmThievesGuild` on a power the DM renamed, the OLD name's answers, read by no reader-surface code (the world pulse, the NPC
 * reroll). THE RULE OF THE KEY: the `\bdm` private-key token strips it on the PUBLIC roads (the gallery and the party link:
 * `_gallery_sanitize_public_json`, `toPublicSafe` default); the owner-opted DM SHARE keeps it, as it keeps the rest of the DM
 * layer (`tests/security/powerDmKindNeverServed.pglite.test.js`). "dm" here means "the DM's layer", not "never leaves".
 * @param {unknown} power a roster row @returns {{ guild?: boolean, thievesGuild?: boolean } | null}
 */
export function dmKindOf(power) {
  const k = powerKindOf(power);
  if (!k) return null;
  const v = /** @type {{ dmGuild?: unknown, dmThievesGuild?: unknown }} */ (k);
  return typeof v.dmGuild === 'boolean' || typeof v.dmThievesGuild === 'boolean'
    ? { guild: /** @type {boolean|undefined} */ (v.dmGuild), thievesGuild: /** @type {boolean|undefined} */ (v.dmThievesGuild) } : null;
}

/** The noble pool's own names (`powerData.js`, the engine's): a power drawn from it is the families' kind. */
export const NOBLE_NAMES = Object.freeze(new Set([...FACTION_DESCRIPTORS.noble, ...FACTION_DESCRIPTORS_EXTRA.noble]));

/**
 * Whether a power's NAME names the families: a name of the noble pool, or a word of the families.
 * @param {unknown} name @returns {boolean}
 */
export function familiesNamedBy(name) {
  return typeof name === 'string' && (NOBLE_NAMES.has(String(bornNameOf(name))) || FAMILIES_NAMED.test(bornNameOf(name)));
}

/**
 * @typedef {{ ruler?: string|null, body?: boolean|null, families: boolean, dmFace?: number[], archetype?: string, dmArchetype?: string, office?: string[], occupier?: boolean, craftPower?: boolean, commerceGuild?: boolean, estate?: boolean, dmCreditor?: boolean, dmGuild?: boolean, dmThievesGuild?: boolean, form?: SeatForm, sovereign?: boolean, claimant?: boolean }} PowerKind
 */

/**
 * THE SEAT's FORM (R2; the chair's rulings (1) of 20:17 and of 20:35 UTC on 2026-11-29): the VERDICTS the governing power's OLD
 * name held as a seat's form, `kind.form`, written on the governing power alone and TRAVELLING (they decide born shared lines),
 * never the form itself. ONE WRITER computes them (`seat/formVerdicts.js :: formVerdicts`, from the tables the readers read):
 * `row` (the seat table's kind: `seat/seatTable.js :: formKindOf`), `family` (the title family:
 * `data/cultureOfficeTitles.js :: officeFamilyOfForm`), `pairs` (`pairLicense` for each holder kind), `crown`, `household`,
 * `order`, `war` and `faith` (the label patterns of `seat/formPatterns.js`). `crown` and `household` stand for one born form each,
 * and travel (the chair's condition (4): the born shared page prints what they decide).
 * @typedef {{ row: string|null, family: string|null, pairs?: Record<string, string>, crown?: boolean, household?: boolean, order?: string, war?: string, faith?: { law: string, mandate: string, rule: string } }} SeatForm
 */

/**
 * The governing row's stored form, or null where it holds none (a born power, a power never renamed, a seat a coup re-formed).
 * @param {unknown} power a roster row @returns {SeatForm|null}
 */
export function storedFormOf(power) {
  const f = /** @type {{ form?: unknown } | null} */ (powerKindOf(power))?.form;
  if (!f || typeof f !== 'object' || Array.isArray(f)) return null;
  const { row, family } = /** @type {{ row?: unknown, family?: unknown }} */ (f);
  const cls = (/** @type {unknown} */ v) => (typeof v === 'string' || v === null);
  return cls(row) && cls(family) ? /** @type {SeatForm} */ (f) : null;
}

/**
 * THE READER: a power's stored kind, or null where it holds none (a born power, a power never renamed by the DM, a seat a
 * coup re-formed) or holds a malformed one.
 * @param {unknown} power a roster row
 * @returns {PowerKind|null}
 */
export function powerKindOf(power) {
  if (!power || typeof power !== 'object') return null;
  const kind = /** @type {{ kind?: unknown }} */ (power).kind;
  if (!kind || typeof kind !== 'object' || Array.isArray(kind)) return null;
  const k = /** @type {Record<string, unknown>} */ (kind);
  if (typeof k.families !== 'boolean') return null;
  return /** @type {PowerKind} */ (/** @type {unknown} */ (k));
}

/**
 * THE CRISIS FACE's POSITIONS (K3-2 (7)): the rows of the faces table the OLD name answered to, `kind.dmFace`, OWNER-ONLY; null
 * where the power holds none (a power never renamed, a served record: the public roads strip it). A bare `kind.face` is not a
 * shape the product reads (the chair's ruling of 05:34 UTC: nothing released ever stored it).
 * @param {unknown} power a roster row @returns {number[]|null}
 */
export function dmFaceOf(power) {
  const face = /** @type {{ dmFace?: unknown } | null} */ (powerKindOf(power))?.dmFace;
  return Array.isArray(face) && face.every((i) => Number.isInteger(i)) ? /** @type {number[]} */ (face) : null;
}

/**
 * THE GOVERNING VERDICTS (READER 124b's stopper (2) on b0df67792; the chair's ruling of 04:50 UTC on 2026-11-30): the kind keys stored
 * on the GOVERNING power alone (their readers read the governing row's kind alone). THE ONE LIST: kindFromName writes a governing
 * verdict only through it (governingVerdictsOf), and a power that no longer governs sheds exactly it (withoutGoverningVerdictsOf,
 * read by rulingPower.js :: withoutGoverningVerdicts). `form` is R2's (20:17 UTC on 2026-11-29); ruler, body and office K3-2 (7)'s.
 */
export const GOVERNING_VERDICTS = Object.freeze(/** @type {const} */ (['ruler', 'body', 'office', 'form']));

/**
 * The governing verdicts of a power the writer is told governs, keyed and ordered by GOVERNING_VERDICTS; none for any other power.
 * @param {{ governing: boolean, label: unknown, body: boolean|null|undefined, office?: readonly string[], form?: SeatForm }} at
 * @returns {Record<string, unknown>}
 */
function governingVerdictsOf(at) {
  if (!at.governing) return {};
  const f = at.form;
  /** @type {Record<string, unknown>} */
  const verdicts = {
    ruler: rulerKindOfLabel(at.label),
    body: typeof at.body === 'boolean' ? at.body : null,
    office: at.office ? [...at.office] : undefined, // K3-3: the office keys the old name held
    // R2 (20:17 UTC): the seat's form, as classes
    form: f ? { ...f, ...(f.pairs ? { pairs: { ...f.pairs } } : {}), ...(f.faith ? { faith: { ...f.faith } } : {}) } : undefined,
  };
  return Object.fromEntries(GOVERNING_VERDICTS.filter((k) => verdicts[k] !== undefined).map((k) => [k, verdicts[k]]));
}

/**
 * The kind a power holds once it NO LONGER GOVERNS: its kind less every governing verdict (GOVERNING_VERDICTS); its identity
 * verdicts and its dm keys stay. Pure. @param {Record<string, unknown>} kind @returns {Record<string, unknown>}
 */
export function withoutGoverningVerdictsOf(kind) {
  return Object.fromEntries(Object.entries(kind).filter(([k]) => !(/** @type {readonly string[]} */ (GOVERNING_VERDICTS)).includes(k)));
}

/**
 * THE WRITER's ASSEMBLY: the kind a power's (old) name reads as, in the field's one shape. The ruler kind is read off
 * `label` (for the governing power, the government label the ruler-kind home reads; else the name), the families off the
 * name; the body, archetype and face verdicts come from their homes.
 * @param {string} name the power's name before the rename
 * K3-2 (7) (the chair's ruling of 06:21 UTC): `ruler`, `body` and `office` are stored ONLY on the GOVERNING power (`at.governing`):
 * their readers (`rulerKindOf`, `rulingBodyOf`, `officesOf`) read the governing row's kind alone, so on any other power they
 * would be a value no reader reads, served as a label no page states.
 * READER 124b's stopper (1) (the chair's ruling of 04:50 UTC on 2026-11-30): this is the ONE writer of kind keys; the DM's guild
 * verdicts (`dmGuild`, `dmThievesGuild`, owner-only) come in as `at.dmGuild` / `at.dmThievesGuild` and are written here, not by the
 * rename (tests/domain/powerKindKeepsOnRename.test.js (i4) reds a kind-key write anywhere else in src).
 * @param {{ governing: boolean, label: unknown, body: boolean|null|undefined, face: readonly number[], archetype?: string|null, office?: readonly string[], form?: SeatForm, sovereign?: boolean, dmGuild?: boolean, dmThievesGuild?: boolean }} at
 * @returns {PowerKind}
 */
export function kindFromName(name, at) {
  /** @type {PowerKind} */
  const kind = /** @type {PowerKind} */ ({ ...governingVerdictsOf(at), families: familiesNamedBy(name) });
  kind.dmFace = [...at.face]; // K3-2 (7): positions keyed by power names, so owner-only
  // K3-2 (7): the archetype travels as the label the page prints, but a "criminal" the category does not say is owner-only
  if (at.archetype === 'criminal') kind.dmArchetype = at.archetype;
  else if (at.archetype) kind.archetype = at.archetype;
  // K3-2 (4): three verdicts more, each the OLD name's answer under its classifier's own words
  // K3-2 (7) (06:17 UTC): the creditor is owner-only; R3 (about 19:35 UTC) withdrew dmOccupier: the born shared page states the
  // occupier's nature by its name (governanceAccount.js), so the verdict travels
  const named = typeof name === 'string' ? bornNameOf(name) : ''; // POWER LAW 5: a base power's new name reads as its old name (its verdicts are the old name's)
  kind.occupier = OCCUPIER_NAMED.test(named);
  kind.craftPower = CRAFT_NAMED.test(named);
  kind.dmCreditor = CREDITOR_NAMED.test(named);
  // R1: the guild and the estate, each never a criminal power
  kind.commerceGuild = COMMERCE_GUILD_NAMED.test(named) && !CRIMINAL_POWER_NAMED.test(named);
  kind.estate = ESTATE_NAMED.test(named) && !CRIMINAL_POWER_NAMED.test(named);
  // R2 (the chair's ruling (2) of 20:17 UTC on 2026-11-29): the sovereign's words in the old name (facts/sovereign.js's own), per power
  if (typeof at.sovereign === 'boolean') kind.sovereign = at.sovereign;
  // R6 (the chair's ruling of 20:40 UTC on 2026-11-29): a claimant by powerStrata.js's own words, per power
  kind.claimant = CLAIMANT_NAMED.test(named);
  // K3-2 (5)(6): the guild and thieves' guild the old name (or a bought hall's old name) read as, owner-only
  if (typeof at.dmGuild === 'boolean') kind.dmGuild = at.dmGuild;
  if (typeof at.dmThievesGuild === 'boolean') kind.dmThievesGuild = at.dmThievesGuild;
  return kind;
}
