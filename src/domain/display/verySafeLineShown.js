/**
 * domain/display/verySafeLineShown.js — THE VERY SAFE SENTENCE ON THE FINISHED RECORD (SURVEY S-D-Y1, the chair's ruling of
 * 15:50 UTC, 2026-11-28; the words are the chair's, for the owner's veto).
 *
 * The safety profile writes, for a Very Safe town (`generators/safetyProfile.js`), "Visitors can walk anywhere at any hour,
 * and there is little crime; the {force} sees to that." on its score alone, which reads no crime atom: it printed beside a
 * live crime wave (V 5 pages) and an organised criminal house (V 19). On the page it reads the finished record:
 *   (i) A CRIME WAVE IN FORCE (the live tension: crime is rising faster than it is answered, so "walk anywhere at any hour"
 *       no longer holds either): "The {force} keeps order in the streets, but crime is rising all the same." / no force
 *       named: "Order holds in the streets, but crime is rising all the same."
 *   (ii) AN ORGANISED CRIMINAL HOUSE ONLY (no wave): "Visitors can walk anywhere at any hour, though what crime there is keeps
 *       to the back rooms; the {force} sees to the streets." / no force named: "…keeps to the back rooms."
 * The sentence's other clauses (the gates, the charter hall, the monster note) stay as stored.
 *
 * THE FLOOR, BINDING BOTH (the floor lesson of 122-B-4, 122-B-5 and 122-T-2): a criminal house is hideable by class and a
 * tension card by card (`galleryVeil.js`: kind `tension` over `history.currentTensions`), so a READER's line reads neither
 * fact over the full record: over the veil-invariant floor it sees no wave and no house. S-D-Y1-b (the chair's ruling of
 * 18:55 UTC; the words the chair's, for the owner's veto): a line that cannot vary with the veil makes no claim a shown card
 * can contradict, so on a READER's page EVERY stored Very Safe sentence reads "The {force} keeps order in the streets." (no
 * force named: "Order holds in the streets."), the first half of the owner's (i), in every case: it reads no house and no
 * tension at all. No veil state moves the reader's line; the owner's names both.
 * S-D-Y1-d (the chair's ruling of 20:06 UTC, amending Y1-b): the premise "a tension card is hideable card by card" was wrong. A
 * card is never hidden whole (X-21b, `galleryVeil.js`'s head: its identity fields stay); only a criminal or clandestine HOUSE
 * hides whole (X-21e). A crime wave's EXISTENCE is public, so on a READER's page a Very Safe town WITH A CRIME WAVE reads the
 * owner's (i) (its twin below a village): the line shows nothing the page does not. Every other Very Safe town keeps Y1-b's
 * claim-free sentence (an organised house can be hidden whole, so the reader never reads it). THE READER's FLOOR FOR TENSIONS:
 * the wave is read over each tension's identity fields alone (`TENSION_IDENTITY`, the veil's `CARD_KINDS.tension.floor`, held
 * equal by the test), never a hideable one; `lawBand.js :: crimeWaveStands` reads `currentTensions[].type`, an identity field.
 *
 * Pure: no randomness, no clock, no write. An audience not stated returns the line as handed (fails closed).
 * @enforced-by tests/security/verySafeLineFloor.test.jsx
 */
import { crimeWaveStands } from '../facts/lawBand.js';
import { criminalStructureKeyOf } from '../facts/criminalStructureKey.js';
import { liveInstitutions } from '../institutions/institutionRoster.js';
import { factsOf } from '../facts/factsOf.js';
import { resolveDeclared } from '../facts/drawDeclared.js';
import { VERY_SAFE_LINES } from '../../data/verySafeLines.js';

/**
 * S-D-Y1-c: one cell of the declared table drawn through the door on the record's facts (the "streets" form needs
 * `tier: ≥ village`; below a village its twin), the force filled after the draw.
 * @param {keyof typeof VERY_SAFE_LINES} cell @param {object} record @param {string | undefined} force @returns {string}
 */
function said(cell, record, force) {
  const set = VERY_SAFE_LINES[cell];
  const r = resolveDeclared(/** @type {ReadonlyArray<unknown>} */ (set), { facts: factsOf(/** @type {never} */ (record)), poolId: `verySafeLines.${cell}`, drawKind: 'T' });
  const row = /** @type {{ text?: unknown } | string | null | undefined} */ (r.line);
  const text = typeof row === 'string' ? row : typeof row?.text === 'string' ? row.text : set[set.length - 1].text; // nothing admitted: the twin (no claim of streets)
  return force ? text.replace('{force}', force) : text;
}

/**
 * S-D-Y1-d: a tension card's identity fields, the ones the veil never hides (`galleryVeil.js :: CARD_KINDS.tension.floor`;
 * not imported: the veil imports this leaf's caller, `defenseDisplay.js`). Held equal by `tests/security/verySafeLineFloor`.
 */
export const TENSION_IDENTITY = Object.freeze(['id', 'name', 'title', 'type', 'factions', 'severity']);

/**
 * The reader's floor for tensions: the record's live tensions, each stripped to its identity fields.
 * @param {unknown} record @returns {{ history: { currentTensions: Array<Record<string, unknown>> } }}
 */
function tensionFloorOf(record) {
  const t = /** @type {{ history?: { currentTensions?: unknown } | null } | null} */ (record)?.history?.currentTensions;
  const list = Array.isArray(t) ? t : t ? [t] : [];
  return { history: { currentTensions: list.filter((x) => x && typeof x === 'object').map((x) => Object.fromEntries(TENSION_IDENTITY.filter((k) => k in /** @type {object} */ (x)).map((k) => [k, /** @type {Record<string, unknown>} */ (x)[k]]))) } };
}

/** The stored Very Safe sentence and its force (`safetyProfile.js`: "; the {lawRef} sees to that", absent with no force). */
const STORED = /^Visitors can walk anywhere at any hour, and there is little crime(?:; the ([^.;]+?) sees to that)?\./;

/**
 * @param {unknown} text the safety line as printed so far
 * @param {unknown} record the FINISHED record the page reads
 * @param {{ audience?: 'owner' | 'reader' }} [options]
 * @returns {unknown} the line, its Very Safe sentence read on the record
 */
export function verySafeLineShown(text, record, options = {}) {
  const audience = options.audience === 'owner' || options.audience === 'reader' ? options.audience : null;
  if (typeof text !== 'string' || !audience || !record || typeof record !== 'object') return text;
  const m = STORED.exec(text);
  if (!m) return text;
  const force = m[1];
  // S-D-Y1-b and -d: the reader's line reads no house; a crime wave (public: its identity fields are never hidden) gives (i)
  if (audience === 'reader') {
    const cell = crimeWaveStands(tensionFloorOf(record)) ? (force ? 'wave' : 'waveNoForce') : (force ? 'reader' : 'readerNoForce');
    return text.replace(m[0], said(cell, record, force));
  }
  const r = /** @type {{ institutions?: unknown }} */ (record);
  // the owner's: the houses in business (`liveInstitutions`, the ruin filter: a ruined guild is no organised crime now)
  const houses = liveInstitutions(/** @type {never} */ (r));
  const wave = crimeWaveStands(r);
  // an organised criminal HOUSE (the structure ladder over the houses alone: a criminal power with no premises is not one)
  const organised = criminalStructureKeyOf(/** @type {never} */ ({ institutions: Array.isArray(houses) ? houses : [] })) === 'organized';
  const sentence = wave ? said(force ? 'wave' : 'waveNoForce', record, force)
    : organised ? said(force ? 'house' : 'houseNoForce', record, force)
      : null;
  const line = sentence ? text.replace(m[0], sentence) : text;
  return curfewNamed(record) ? line.replace(/^Visitors can walk anywhere at any hour\b/, 'Visitors can walk anywhere by day') : line; // ROUND 1, defence
}

/**
 * THE CRIME WAVE AS THE PAGE's AUDIENCE SEES IT (THE SURVEY'S JOIN, the twelfth chair's ruling E of 2026-11-30: the SURVEYOR principle,
 * a shared page reads only what it does not hide). The wave read over the reader's floor alone (`tensionFloorOf`: each live tension
 * stripped to `TENSION_IDENTITY`, the veil's tension floor, held equal by `tests/security/verySafeLineFloor.test.jsx`), so the reading can
 * never rest on a field a share may hide. A gate that turns on `crime wave` on a public surface reads it here.
 * @param {unknown} record the record the page is handed @returns {boolean}
 */
export function crimeWaveOnTheFloor(record) {
  return crimeWaveStands(tensionFloorOf(record));
}

/** The crises under which a line of the Defence page speaks of a curfew. */
const CURFEW_CRISES = Object.freeze(['occupied', 'wartime', 'monster_pressure']);
/**
 * Whether the pages name a curfew here: a quarrel over it stands ("Exemption from the curfew"), a tie tells of one ("sets a curfew"), a house
 * offers to enforce one, or a crisis brings one. Asked for the
 * owner's page alone: a reader's Very Safe sentence names no hour.
 * @param {unknown} record @returns {boolean}
 */
function curfewNamed(record) {
  const r = /** @type {{ conflicts?: unknown, powerStructure?: { conflicts?: unknown } | null, stress?: unknown, relationships?: unknown, availableServices?: unknown }} */ (record);
  const quarrels = [r.conflicts, r.powerStructure?.conflicts].flatMap((x) => (Array.isArray(x) ? x : []));
  const ties = Array.isArray(r.relationships) ? r.relationships : [];
  if (ties.some((/** @type {{ description?: unknown, tension?: unknown } | null} */ t) => /\bcurfew\b/i.test(`${t?.description ?? ''} ${t?.tension ?? ''}`))
    || serviceRowsOf(r.availableServices).some(({ svc }) => /\bcurfew\b/i.test(String(svc.name)))) return true;
  return quarrels.some((/** @type {{ issue?: unknown } | null} */ q) => /\bcurfew\b/i.test(String(q?.issue ?? '')))
    || [r.stress].flat().some((x) => CURFEW_CRISES.includes(String(/** @type {{ type?: unknown } | null | undefined} */ (x)?.type ?? '')));
}
import { serviceRowsOf } from '../dossier/entityLinks.js';
