/**
 * printFaces.js: THE FACES OF THE PRINT FROM THE DISK, for a test that draws a file. Imported before src/pdf/theme.js, which names them by the site's
 * addresses: the first to be registered stands.
 */
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Font } from '@react-pdf/renderer';

const FONTS = join(dirname(fileURLToPath(import.meta.url)), '../../public/fonts');
const face = (/** @type {string} */ file, /** @type {number} */ fontWeight, italic = false) => ({ src: join(FONTS, file), fontWeight, ...(italic ? { fontStyle: /** @type {const} */ ('italic') } : {}) });
Font.register({ family: 'Lora', fonts: [face('Lora-Regular.ttf', 400), face('Lora-Bold.ttf', 700), face('Lora-Italic.ttf', 400, true), face('Lora-BoldItalic.ttf', 700, true)] });
Font.register({ family: 'Nunito', fonts: [face('Nunito-Regular.ttf', 400), face('Nunito-Bold.ttf', 700), face('Nunito-ExtraBold.ttf', 800), face('Nunito-Italic.ttf', 400, true)] });

/** ONE DOCUMENT, ITS OWN FACES: a face remembers what it drew, and a second document from it loses letters of its text (the export ends its worker for the same reason). */
export function freshFaces() {
  for (const { sources } of Object.values(/** @type {any} */ (Font.getRegisteredFonts()))) for (const s of sources) if (/^(Lora|Nunito)$/.test(s.fontFamily)) { s.data = null; s.loadResultPromise = null; }
}
