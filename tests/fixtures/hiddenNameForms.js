/**
 * tests/fixtures/hiddenNameForms.js — THE FORMS A HIDDEN NAME TAKES, for the tests that search a players' face for one.
 *
 * A name is searched in any letter case (`publicSafe.js :: foldCase`, the record's own fold) AND in the forms an
 * identifier gives it: lowercased, each run of other characters (anything not a letter or a digit; and, for an
 * identifier that keeps only ASCII, anything not a-z or 0-9) written as a hyphen, as an underscore, or dropped, with
 * the ends trimmed. A form is added only where it differs from the name's own folded letters.
 */
import { foldCase } from '../../src/domain/display/publicSafe.js';

/** @param {string} name @returns {string[]} */
export function hiddenNameForms(name) {
  const folded = foldCase(String(name));
  const forms = new Set([folded]);
  for (const other of [/[^\p{L}\p{N}]+/gu, /[^a-z0-9]+/g]) {
    for (const join of ['-', '_', '']) {
      const form = folded.replace(other, join).replace(/^[-_]+|[-_]+$/g, '');
      if (form && form !== folded) forms.add(form);
    }
  }
  return [...forms];
}

/** Every name of `names` that `text` carries in any of its forms. @param {string} text @param {string[]} names */
export function namesIn(text, names) {
  const hay = foldCase(String(text));
  return names.filter((name) => hiddenNameForms(name).some((form) => hay.includes(form)));
}
