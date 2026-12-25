/**
 * data/powerSays/index.js: THE LINES THE POWERS SAY, one file a speaker (`domain/display/powerSays.js` chooses among them).
 * A speaker's file: `{ pairs: { <power spoken of>: { '<seat>.<weight>.<tie>': [line, ...] } }, rest: { '<cell>': [line, ...] } }`.
 * Reached by one dynamic import alone (`lib/powerSays.js`), and built into a chunk of its own.
 */
/** @type {Record<string, { default: import('../../domain/display/powerSays.js').SpeakerLines }>} */
// @ts-expect-error the builder's own word, taken away with this reading once the ten files stand here
const files = import.meta.glob(['./*.js', '!./index.js'], { eager: true });

/** The speaker -> its lines. @type {import('../../domain/display/powerSays.js').PowerLines} */
export const POWER_LINES = Object.freeze(Object.fromEntries(Object.entries(files).map(([path, file]) => [path.replace(/^\.\/|\.js$/g, ''), file.default])));
