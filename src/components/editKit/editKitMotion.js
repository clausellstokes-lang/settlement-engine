/**
 * editKit/editKitMotion.js: WHERE THE RISE STARTS (EDIT KIT 2, unit K5; the drawing's THE WASH). A quill's press notes where
 * it stood on the screen; the editing page takes that once, on opening, and rises from there to its place on the house's
 * settle time (styles/editKitPage.css). No storage: one number held between the press and the page's first paint.
 */
/** @type {number|null} */
let riseFrom = null;

/** @param {number|null} top  the pressed quill's top on the screen */
export function noteRiseFrom(top) {
  riseFrom = Number.isFinite(top) ? /** @type {number} */ (top) : null;
}

/** The noted top, taken once. @returns {number|null} */
export function takeRiseFrom() {
  const t = riseFrom;
  riseFrom = null;
  return t;
}
