/**
 * shareWay.js: THE WAY A SAVED ROW IS SHARED (moved out of MakerSharing.jsx by EDIT PAGE 2, so the Library card can read it
 * without loading the form). One way at a time (222).
 */

/**
 * The way a saved row is shared: 'public', 'private' or 'none' (one way at a time, 222).
 * @param {any} save
 */
export function wayOf(save) {
  if (save?.is_public === true && save?.public_slug) return 'public';
  if (save?.unlisted_slug) return 'private';
  return 'none';
}
