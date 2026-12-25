/**
 * supportPictures.js: the words of the pictures of a message to Support. They stand by themselves, not in en.js, because the pages that say
 * them are loaded when they are opened, and en.js is read before the first paint of every page.
 */
export const PICTURE_WORDS = Object.freeze({
  add: 'Add pictures',
  hint: 'Optional, up to four.',
  remove: 'Remove',
  tooMany: 'A message can carry four pictures.',
  notSent: 'Nothing was sent, because the pictures did not go through. Try again, or remove them.',
  dayFull: 'Nothing was sent: too many pictures for one day. Remove them, or try again tomorrow.',
  /** @param {string} name */
  wrongKind: (name) => `“${name}” is not a PNG, JPEG or WebP picture.`,
  /** @param {string} name */
  notRead: (name) => `“${name}” could not be read as a picture.`,
  /** The name of a chosen picture. @param {number} n @param {string} name */
  chosen: (n, name) => `Picture ${n}, ${name}`,
  /** The name of a sent one: its file's name is not kept. @param {number} n @param {number} count */
  sent: (n, count) => `Picture ${n} of ${count}`,
});
