/**
 * hooks/useNight.js: whether the page stands in the dark look now, for a part whose PICTURE is another one by night
 * (the arrow at the head, the owner's order of 2026-12-26). What only changes its colour asks nothing:
 * src/styles/night.css gives every name its value by night.
 */
import { useSyncExternalStore } from 'react';
import { nightStands } from '../lib/look.js';

/** @param {() => void} told */
function watch(told) {
  if (typeof MutationObserver === 'undefined') return () => {};
  const eye = new MutationObserver(told);
  eye.observe(document.documentElement, { attributes: true, attributeFilter: ['data-night'] });
  return () => eye.disconnect();
}

/** @returns {boolean} */
export const useNight = () => useSyncExternalStore(watch, nightStands, () => false);
