/**
 * domain/display/peopleLines.js : THE LINES' HIDES AT SERVE TIME (PLAYERS GAIN BUILD 2, unit 1; N-126 point 3 (f)).
 *
 * A person's roots' line and bond's line ride as one site of the stamp of composed words, `people:lines`: one entry a
 * person, `{ id, roots, bond, with }` (`with`: the ids of the persons the bond's line names). The maker hides either line
 * by the npc kind's two part names `roots` and `bond` (galleryVeil.js :: CARD_KINDS), each an eye of a card, as any part of
 * a card. THE GUARANTEE: A LINE THE SHARE HIDES REACHES NO READER'S RECORD; A CARD'S BOND'S LINE IS WITHHELD WHERE ITS OWN
 * EYE IS CLOSED OR THE EYE OF ANY CARD IT NAMES IS CLOSED (D-PAIR). An entry left with neither line is not served.
 * The chain's twin is 217 :: `_gallery_veil_fields` (22); the client's is unseenCaptureIds.js :: veilFieldsOf.
 * Guarded by tests/security/peopleLinesHides.pglite.test.jsx.
 */

/** The stamp's site the two lines ride. */
export const PEOPLE_LINES_SITE = 'people:lines';

/** @param {unknown} v @returns {v is Record<string, any>} */
const isRec = (v) => !!v && typeof v === 'object' && !Array.isArray(v);

/**
 * Withhold, in place, every line the hidden set closes (applyVeil's own clone).
 * @param {Record<string, any>} record a projected record
 * @param {(id: string, part: 'roots'|'bond') => boolean} hiddenOn whether a card's part is hidden for this audience
 */
export function withholdPeopleLines(record, hiddenOn) {
  const blocks = isRec(record.publicProse) ? record.publicProse.blocks : null;
  if (!isRec(blocks) || !Array.isArray(blocks[PEOPLE_LINES_SITE])) return;
  blocks[PEOPLE_LINES_SITE] = blocks[PEOPLE_LINES_SITE].filter(isRec).flatMap((e) => {
    const id = String(e.id ?? '');
    const out = { ...e };
    if (hiddenOn(id, 'roots')) delete out.roots;
    if (hiddenOn(id, 'bond') || (Array.isArray(e.with) && e.with.some((w) => hiddenOn(String(w), 'bond')))) { delete out.bond; delete out.with; }
    return 'roots' in out || 'bond' in out ? [out] : [];
  });
}

/**
 * The site's entries by person id, as a record carries them (PLAYERS GAIN BUILD 3: the curate screen's two eyes read the
 * line itself).
 * @param {unknown} record @returns {Map<string, Record<string, any>>}
 */
export function peopleLinesById(record) {
  const blocks = isRec(record) && isRec(record.publicProse) ? record.publicProse.blocks : null;
  const list = isRec(blocks) && Array.isArray(blocks[PEOPLE_LINES_SITE]) ? blocks[PEOPLE_LINES_SITE] : [];
  return new Map(list.filter(isRec).map((e) => [String(e.id ?? ''), e]));
}
