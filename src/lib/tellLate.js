/**
 * tellLate.js - tellBroken (lib/brokenDossier.js) for the modules the first page carries: the door is loaded when something broke, not before.
 * `import { tellLate as tellBroken } from './tellLate.js'`. A door that does not come tells nothing, and nobody waits for it.
 * @type {typeof import('./brokenDossier.js').tellBroken}
 */
export const tellLate = (...said) => { import('./brokenDossier.js').then((door) => door.tellBroken(...said)).catch(() => {}); };
