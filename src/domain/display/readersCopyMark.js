/**
 * domain/display/readersCopyMark.js: WHETHER A RECORD IS A READER'S COPY, AND THE WORDS DRAWN FOR IT. A shared record is cut to what a reader has
 * (gmOnly.js :: readersCopy); a list or a line that was chosen by what the cut took is drawn at the save and stands in its stamp. The few functions that
 * derive such words ask here first, so a page, the search, the print and an imported copy all say the same. A leaf without imports.
 */

/** @param {unknown} record @returns {boolean} */
export const isReadersCopy = (record) => /** @type {any} */ (record)?.publicProse?.cut === true;

/**
 * What was drawn at a site of a reader's copy: `null` where nothing was; `undefined` for any other record, whose words are derived.
 * @param {unknown} record @param {string} site @returns {any}
 */
export const drawnForReader = (record, site) => (isReadersCopy(record) ? /** @type {any} */ (record).publicProse.blocks?.[site] ?? null : undefined);

/** The strings of a drawn list; a word a later rule withheld is not in it. @param {unknown} list @returns {string[]} */
export const drawnStrings = (list) => (Array.isArray(list) ? list.filter((v) => typeof v === 'string' && v) : []);
