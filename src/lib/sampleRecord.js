/**
 * sampleRecord.js: THE RECORD OF A SAMPLE OF THE SITE, FETCHED WHEN A PAGE NEEDS IT (SAMPLE WORDS I, 2026-12-25). Each record is a chunk of its own
 * (vite.config.js), some hundred thousand signs long: nothing of it is in the first paint, and no page asks for one by being there.
 */
import { SAMPLE_NAMES } from '../data/samples/names.js';

/** Every record file that stands beside `samples/names.js`, each by a fetch of its own. @type {Record<string, () => Promise<{ default: any }>>} */
// @ts-expect-error the build's own word (Vite), which the types of a plain module do not have
const BY_PATH = import.meta.glob('../data/samples/*.record.json');

/** The sample that has this address in the Gallery, or null. @param {unknown} slug */
export const sampleAt = (slug) => SAMPLE_NAMES.find((s) => s.slug === slug) ?? null;

/** A sample's record. It rejects where the fetch fails. @param {string} slug @returns {Promise<any>} */
export async function fetchSampleRecord(slug) {
  const file = BY_PATH[`../data/samples/${slug}.record.json`];
  if (!file) throw new Error('no such sample');
  return structuredClone((await file()).default); // each reader's own copy: what one page does to it no other sees
}
