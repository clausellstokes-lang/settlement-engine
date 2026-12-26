/**
 * heldPassages.js: the two passages of the settlement's page the module adds (rows 1458 and 1488): the narrated passage
 * that opens a page, and the arrival scene. They print what the record handed in holds. A copy the maker made for others
 * (display/publicSafe.js, display/galleryVeil.js) holds no narrated passage, so none prints from it.
 *
 * Pure module: no DOM, no store, no clock.
 *
 * @enforced-by tests/foundry/journalHeldPassages.test.js
 */
import { arrivalSceneShown } from '../domain/display/arrivalSceneShown.js';

/** A passage as a quotation, each paragraph its own. @param {string} heading @param {unknown} text @param {(v: unknown) => string} esc @returns {string | null} */
function passage(heading, text, esc) {
  if (typeof text !== 'string' || !text.trim()) return null;
  const paragraphs = text.trim().split(/\n\s*\n/).map((p) => `> ${esc(p.replace(/\s*\n\s*/g, ' ').trim())}`);
  return `## ${heading}\n${paragraphs.join('\n>\n')}`;
}

/**
 * The passage a narration wrote for one page of the settlement (the page's own tab name), or null.
 * @param {any} vm @param {string} tab @param {(v: unknown) => string} esc @returns {string | null}
 */
export function narratedPassage(vm, tab, esc) {
  return vm?.narrativeMode ? passage('Enhanced', vm.ai?.narrativeNotes?.[tab], esc) : null;
}

/**
 * The scene the settlement's page opens on, narrated or not, or null.
 * @param {any} vm @param {(v: unknown) => string} esc @returns {string | null}
 */
export function arrivalPassage(vm, esc) {
  return passage('Arrival scene', vm?.overview?.arrivalScene || arrivalSceneShown(vm?.active?.arrivalScene, vm?.active), esc);
}
