/**
 * domain/townEdit/sentRow.js: WHAT THE SERVER IS SENT OF A SAVED ROW (EDIT SERVICE, 2026-12-23): in a build whose forge stands on the
 * server, a change that works the settlement over is worked by the one door there, and the browser sends of the saved row what the door
 * reads and nothing else: the record; what tells a canon settlement (`campaign/canon.js :: isCanonSave`); of the maker's words, the parts
 * they stand on (`houseWorking.js :: wordedQuarrelsStay`), never the words; of the share's hides, each person's own and the addresses
 * of an NPC, a tie or an institution (`houseRemove.js :: leftOnRow`), never the share's copy of the record. A field the door comes to read
 * is sent from here: tests/domain/townEdit/sentRow.test.js is red until it is.
 */
import { VEIL_OVERRIDE_KEY } from '../display/galleryVeil.js';

/** @typedef {Record<string, unknown>} Rec */
/** @param {unknown} v @returns {v is Rec} */
const isRec = (v) => !!v && typeof v === 'object' && !Array.isArray(v);
/** The fields of the row that tell a canon settlement; its `campaignState` holds the same two. */
const CANON_FIELDS = ['phase', 'canonizedAt'];
/** @param {Rec} of @returns {Rec} */
const canonFieldsOf = (of) => Object.fromEntries(CANON_FIELDS.filter((key) => of[key] != null).map((key) => [key, of[key]]));

/** The hides a change that works the settlement over can leave behind. @param {unknown} deltas @returns {unknown} */
const hidesRead = (deltas) => (Array.isArray(deltas)
  ? deltas.filter(isRec).filter((d) => /:(?:npc|relationship|institution):/.test(String(d.address ?? ''))).map(({ address, hidden }) => ({ address, hidden })) : deltas);

/** @param {Rec} overrides @returns {Rec} */
const overridesRead = (overrides) => Object.fromEntries(Object.entries(overrides).map(([key, entry]) => {
  if (key === VEIL_OVERRIDE_KEY) return [key, isRec(entry) ? { deltas: hidesRead(entry.deltas) } : hidesRead(entry)];
  return [key, isRec(entry) ? { revealDm: entry.revealDm } : null];
}));

/** @param {Rec} row the saved row, its `settlement` the working copy's @returns {Rec} what is sent of it */
export function sentRow(row) {
  const { settlement, campaignState, dossier_edits: words, gallery_member_overrides: overrides } = row;
  return {
    settlement,
    ...canonFieldsOf(row),
    ...(isRec(campaignState) ? { campaignState: canonFieldsOf(campaignState) } : {}),
    ...(Array.isArray(words) ? { dossier_edits: [...new Set(words.map((entry) => (isRec(entry) ? String(entry.part ?? '') : '')))].map((part) => ({ part })) } : {}),
    ...(isRec(overrides) ? { gallery_member_overrides: overridesRead(overrides) } : {}),
  };
}
