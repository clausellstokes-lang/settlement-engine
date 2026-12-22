/**
 * pdf/primitives/PrintText.jsx: THE PRINT'S ONE DOOR FOR TEXT (the chair's ruling of 14:31 UTC on 2026-12-22). Every section and
 * primitive draws its words with this `Text`, so the settlement's own words pass the pages' last step here too and nowhere else
 * (`domain/display/townPrinted.js`: the one spelling, the curly mark; what the maker typed stays as typed). Text that stands side
 * by side in one line is read together, so that a phrase that runs over a slot is still found, and a
 * fragment is read through; a line the step does not change keeps its pieces. An element inside is left to its own `Text`,
 * and a `render` function to its caller.
 * @enforced-by tests/pdf/printOneSpelling.test.js
 */
import React from 'react';
import { Text as PdfText } from '@react-pdf/renderer';
import { townPrinted } from '../../domain/display/townPrinted.js';

/** @param {unknown} v */
const isWords = (v) => typeof v === 'string' || typeof v === 'number';

/** The children of a line as they are printed. @param {unknown} children @returns {any[]} */
export function printedChildren(children) {
  const list = (Array.isArray(children) ? children : [children]).filter((c) => c != null && typeof c !== 'boolean');
  /** @type {any[]} */
  const out = [];
  /** @type {Array<string | number>} */ let run = [];
  const close = () => {
    const words = run.join('');
    const said = townPrinted(words);
    out.push(...(said === words ? run : [said]));
    run = [];
  };
  for (const c of list) {
    if (isWords(c)) { run.push(c); continue; }
    close();
    out.push(Array.isArray(c) ? printedChildren(c) : c.type === React.Fragment
      ? React.createElement(React.Fragment, { key: c.key }, ...printedChildren(c.props.children)) : c);
  }
  close();
  return out;
}

/** @param {any} props */
export function Text({ children, ...rest }) {
  return React.createElement(PdfText, rest, ...printedChildren(children));
}
