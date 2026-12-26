/** domain/crisis/castHash.js: the one hash that ranks the occasional roles of a crisis (moved out of `crisisCast.js`). A leaf, pure. */

/**
 * A deterministic fraction in [0, 1) over the seed, the crisis id and the role (FNV-1a).
 * @param {string} seed @param {string} crisisId @param {string} role
 * @returns {number}
 */
export function castHash(seed, crisisId, role) {
  const text = `${seed}|${crisisId}|${role}`;
  let h = 2166136261;
  for (let i = 0; i < text.length; i += 1) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h / 4294967296;
}
