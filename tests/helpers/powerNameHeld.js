/**
 * WHETHER A STORED STRING NAMES A POWER, FOR A POWER WHOSE NAME IS AN EVERYDAY WORD (the owner's simpler names, 2026-12-21).
 * "Military supply", "Religion & Civic" and "Merchants from distant towns" hold the word and name no power. A simple name
 * stands for its power where it is the whole string, where it follows its article ("the Military"), or, for the two that take
 * none (Religion, Organized Crime), where the sentence around it runs on in small letters. Any other name keeps the walkers'
 * whole-word rule. A longer name that runs on in a capital ("the Military Council") is another name.
 */
import { basePowerWordsOf } from '../../src/data/basePowerNames.js';

const EDGE = '[\\p{L}\\p{N}\\p{M}_]';

/** @param {string} name @returns {RegExp} */
export function powerNameRe(name) {
  const words = basePowerWordsOf(name);
  const body = (words ? name.replace(/^the\s+/i, '') : name).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  if (!words) return new RegExp(`(?<!${EDGE})${body}(?!${EDGE})`, 'u');
  const end = `(?!${EDGE})(?! (?:\\p{Lu}|&))(?!['\u2019]s? \\p{Lu})`;
  if (words.article) return new RegExp(`(?<!${EDGE})[Tt]he ${body}${end}`, 'u');
  return new RegExp(`(?<=\\p{Ll},? )${body}${end}|(?:^|(?<=[.!?] ))${body}(?= \\p{Ll})`, 'u');
}
