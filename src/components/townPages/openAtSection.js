/**
 * townPages/openAtSection.js: THE SECTION A PERSON'S PAGE OPENS AT (QUILLS 1, (e)): the quill of an NPC's hook on Plot Hooks notes it, and
 * the page takes it once, when its parts are drawn. No storage: one word held between the press and the page. A leaf.
 */
/** @type {string|null} */
let noted = null;

/** @param {string} id the section's own id on the page */
export function noteSection(id) { noted = id; }

/** The noted section, taken once. @returns {string|null} */
export function takeSection() {
  const id = noted;
  noted = null;
  return id;
}
