/**
 * (FORMS) THE CHRONICLE'S TWO MORE FORMS OF A HIDDEN HOUSE'S NAME, the twin of 227 :: _closed_chronicle_cut (the chair's ruling of
 * 2026-12-21): (i) the name with every apostrophe dropped; (ii) the slug (225 :: _closed_house_forms, its `slug` form: the name, else
 * the label, each run of what is not a letter A to Z or a figure one underscore, trimmed, lowered; three letters at least) printed
 * as words. No other form. galleryVeil.js marks them on the record its veil returns, and `veilChronicle` reads them beside the forms
 * it read before; nothing else does. Pure.
 * @enforced-by tests/security/chronicleLooserForms.pglite.test.jsx
 */
import { slugify } from '../../kernel/slugify.js';

/** The two forms of each house the veil hid whole, by the record the veil returned. @type {WeakMap<object, readonly string[]>} */
export const VEILED_HOUSE_FORMS = new WeakMap();

/** @param {unknown} v @returns {string} */
const str = (v) => (typeof v === 'string' ? v : '');

/**
 * A house's two forms.
 * @param {Record<string, unknown>} h @returns {string[]}
 */
export function chronicleFormsOf(h) {
  const name = str(h.name);
  const slug = slugify(name || str(h.label), { sep: '_', asciiLower: true });
  return [name.trim().replace(/['\u2019]/g, ''), slug.length >= 3 ? slug.replace(/_/g, ' ') : ''].filter(Boolean);
}
