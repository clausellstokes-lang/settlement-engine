/**
 * dossier/carriedOver.js: WHAT THE READER HAD OPEN, HANDED FROM A MADE DRAFT'S DOSSIER TO THE SAVED SETTLEMENT'S THAT TAKES ITS PLACE (SAVED ON
 * CREATE, 2026-12-25; generate/SavedOnCreate.jsx makes the switch). The two are two dossiers to React, so what one holds in its own state would be
 * lost with it: the words in the search line, a filter pressed, the bookmark's row unfolded, the pages this reading has counted. Each such state is
 * kept here under a word of its own while its page stands, and the dossier that comes reads it only in the one turn of the switch. At any other time
 * a state begins as it always did. In memory alone.
 */
import { useCallback, useEffect, useState } from 'react';

/** @type {Map<string, unknown>} */
const held = new Map();
let handing = false;

/** The switch begins: what goes away in this turn leaves its state here. */
export const beginCarry = () => { handing = true; };
/** The switch is done: nothing is handed on any more. */
export const endCarry = () => { handing = false; };
/** Whether a dossier that goes or comes now does so inside the switch. */
export const carrying = () => handing;

/** Keeps one thing for the dossier that comes. @param {string} key @param {unknown} value */
export const carry = (key, value) => { if (handing) held.set(key, value); };
/** Takes one thing left by the dossier that went, or undefined. @param {string} key @returns {any} */
export function carried(key) {
  return handing ? held.get(key) : undefined;
}

/**
 * `useState`, whose value goes over with the reader.
 * @template T
 * @param {string} key @param {T} initial @returns {[T, import('react').Dispatch<import('react').SetStateAction<T>>]}
 */
export function useCarriedState(key, initial) {
  const [value, setValue] = useState(/** @type {() => T} */ (() => (handing && held.has(key) ? /** @type {T} */ (held.get(key)) : initial)));
  useEffect(() => {
    held.set(key, value);
    return () => { if (!handing) held.delete(key); };
  }, [key, value]);
  return [value, useCallback((next) => setValue(next), [])];
}
