/** lib/settlementStand.js: what a settlement stands at, short enough to be a key and to be sent (lib/settlementFingerprint.js is the whole of it). */
import { settlementFingerprint } from './settlementFingerprint.js';

/** A settlement as it stands, in a few letters: its record is far too long to be kept as a key. @param {any} settlement */
export function standOf(settlement) {
  const text = settlementFingerprint(settlement) || '';
  let hash = 0x811c9dc5;
  for (let i = 0; i < text.length; i += 1) hash = Math.imul(hash ^ text.charCodeAt(i), 0x01000193);
  return `${text.length.toString(36)}.${(hash >>> 0).toString(36)}`;
}
