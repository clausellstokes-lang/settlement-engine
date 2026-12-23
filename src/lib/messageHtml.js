/**
 * messageHtml.js: THE CLEANER OF A PRIVATE MESSAGE'S WORDS (MESSAGES 2). The tags the server keeps, no attribute, no link and no
 * picture: read when a message is written and again when it is shown. Without a working DOMPurify nothing but plain words comes back.
 */
import DOMPurify from 'dompurify';
import { keepParagraphs } from './descriptionWriting.js';

export const MESSAGE_TAGS = Object.freeze(['b', 'strong', 'i', 'em', 'u', 'p', 'br', 'ul', 'ol', 'li', 'h3', 'h4', 'blockquote']);
export const MESSAGE_LIMIT = 5000;
export const SUBJECT_LIMIT = 120;

const OPTIONS = Object.freeze({
  ALLOWED_TAGS: [...MESSAGE_TAGS], ALLOWED_ATTR: [], ALLOW_DATA_ATTR: false, ALLOW_ARIA_ATTR: false,
  FORBID_TAGS: ['script', 'style', 'iframe', 'object', 'embed', 'form', 'input'],
});
/** @type {any} */
let own = null;

/** @param {unknown} html @returns {string} the words with the kept tags alone */
export function cleanMessage(html) {
  if (typeof html !== 'string' || !html) return '';
  if (!own && typeof window !== 'undefined' && typeof DOMPurify === 'function') own = DOMPurify(window);
  if (!own?.isSupported) return html.replace(/<[^>]*>/g, '').replace(/[<>]/g, '');
  return String(own.sanitize(html, OPTIONS)).replaceAll('&nbsp;', ' ');
}

/** What was written, as it is sent: its paragraphs kept, then cleaned; a paragraph with nothing in it goes. @param {string} html */
export const cleanMessageWriting = (html) => cleanMessage(keepParagraphs(html, { quotes: true })).replaceAll('<p></p>', '');
