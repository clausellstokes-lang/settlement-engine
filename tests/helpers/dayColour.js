/**
 * tests/helpers/dayColour.js: THE DAY'S VALUE BEHIND A NAMED COLOUR. Since the dark look (the owner's word of 2026-12-25) every flat
 * colour of components/theme.js is written `var(--name, #HEX)`: by day no such name is set, so the element is drawn in the hex that
 * stands in it; by night styles/night.css sets the names. A case that reckons with a token's own text (a contrast, a channel) reads
 * that hex here, so it goes on holding what it held, to the letter; tests/setup/dayColours.js reads by it what stands on an element.
 * Only the look's own names: another name with a colour in it, such as --sf-notice-ink, stays as it was written.
 */
const NAMED = /var\(--(?:(?:color|sem|flat|sw)-[\w-]+|gold-tint[\w-]*),\s*(#[0-9A-Fa-f]{3,8}|rgba?\([^()]*\)|color-mix\((?:[^()]|\([^()]*\))*\))\)/g;

/** @param {unknown} value */
export const dayOf = (value) => {
  let v = String(value); let last;
  do { last = v; v = v.replace(NAMED, '$1'); } while (v !== last);
  return v;
};
