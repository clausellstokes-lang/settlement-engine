import { useState } from 'react';

/**
 * hooks/useStaysOpen.js: A PAGE THAT EDITS STAYS OPEN WHEN THE WINDOW GETS NARROW. A phone's width offers none (PHONE VIEW 1), but a page that was
 * opened at a wider one stays, with every word typed in it: a phone turned upright and a tablet's split screen took it down, and it came back empty.
 *
 * @template {string | null} K
 * @param {K} asked  the page asked for, or null
 * @param {boolean} narrow  the window has a phone's width
 * @returns {K | null} the page that stands
 */
export default function useStaysOpen(asked, narrow) {
  const [opened, setOpened] = useState(/** @type {K | null} */ (narrow ? null : asked));
  const now = narrow && opened !== asked ? null : asked;
  if (opened !== now) setOpened(now);
  return now;
}
