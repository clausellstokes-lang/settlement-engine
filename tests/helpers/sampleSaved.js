/** sampleSaved.js: a sample's record as a save stores it, with the sentences its save composes for a reader's page (SAMPLE WORDS, 2026-12-25). */
import { composePublicProse } from '../../src/components/new/publicProseCompose.js';
import { withPublicProse } from '../../src/domain/display/publicProse.js';

/** @param {any} record @returns {any} */
export const savedAs = (record) => withPublicProse(record, /** @type {any} */ (composePublicProse(record)));
