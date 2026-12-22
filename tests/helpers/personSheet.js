/**
 * AN NPC'S SHEET, as a test drives it (the twenty-fifth chair, 2026-12-22): a part's line, the ready texts that stand under the line one is in,
 * the names found at the right while one types in a line that finds them.
 */
import { fireEvent, waitFor } from '@testing-library/react';
import { expect } from 'vitest';

/** A part's own line. @param {ParentNode} root @param {string} part @returns {any} */
export const lineOf = (root, part) => root.querySelector(`[data-town-part="${part}"] :is(textarea, input)`);
/** The presses of the ready texts that stand under a part's line, none where the list is under another. @param {ParentNode} root @param {string} part @returns {any[]} */
export const readyOf = (root, part) => [...root.querySelectorAll(`[data-town-part="${part}"] .ek-ready__item button`)];
/** Somebody comes to a part's line: its ready texts, once they stand. @param {ParentNode} root @param {string} part @returns {Promise<any[]>} */
export async function comeTo(root, part) {
  await waitFor(() => expect(lineOf(root, part)?.disabled).toBe(false), { timeout: 60_000 });
  fireEvent.focus(lineOf(root, part));
  await waitFor(() => expect(readyOf(root, part).length).toBeGreaterThan(0), { timeout: 60_000 });
  return readyOf(root, part);
}
/** The names found at the right. @param {ParentNode} root @returns {any[]} */
export const foundIn = (root) => [...root.querySelectorAll('.tp-pick .ek-found button')];
/** Letters typed into a line that finds names, and the names they find. @param {ParentNode} root @param {string} part @param {string} letters @returns {any[]} */
export function typeName(root, part, letters) {
  fireEvent.focus(lineOf(root, part));
  fireEvent.change(lineOf(root, part), { target: { value: letters } });
  return foundIn(root);
}
/** A name chosen by typing it whole. @param {ParentNode} root @param {string} part @param {string} name */
export function chooseName(root, part, name) {
  typeName(root, part, name);
  fireEvent.keyDown(lineOf(root, part), { key: 'Enter' });
}
