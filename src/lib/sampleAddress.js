/**
 * sampleAddress.js: WHERE A SAMPLE OF THE SITE IS VISITED (SAMPLE WORDS I, 2026-12-25): its page in the Gallery, the same for everybody. Small enough for
 * the first page of the site: it reads the samples' names alone.
 */
import { SAMPLE_NAMES } from '../data/samples/names.js';

/** @typedef {(typeof SAMPLE_NAMES)[number]} SampleName */

/** The sample that has this address in the Gallery, or null. @param {unknown} slug @returns {SampleName | null} */
export const sampleAt = (slug) => SAMPLE_NAMES.find((s) => s.slug === slug) ?? null;

/** The sample of this name, or null. @param {unknown} name @returns {SampleName | null} */
export const sampleNamed = (name) => SAMPLE_NAMES.find((s) => s.name === name) ?? null;
