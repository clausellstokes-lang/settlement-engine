/**
 * messageHtml.js: THE CLEANER OF A PRIVATE MESSAGE'S WORDS (MESSAGES 2). The tags the server keeps, no attribute, no link and no
 * picture: read when a message is written and again when it is shown. Without a working DOMPurify nothing but plain words comes back.
 */
import DOMPurify from 'dompurify';
import { keepParagraphs } from './descriptionWriting.js';

export const MESSAGE_TAGS = Object.freeze(['b', 'strong', 'i', 'em', 'u', 'p', 'br', 'ul', 'ol', 'li', 'h3', 'h4', 'blockquote']);
export const MESSAGE_LIMIT = 5000;
/** The owner, 2026-12-23: "Add an appropriate character limit in the mail subject line". One line on a computer, two on a phone. */
export const SUBJECT_LIMIT = 80;
/** What a forward begins with: a notice of the site's may have a longer subject than a person may write, so it ends at its last whole word. @param {string} [subject] */
export const forwardedSubject = (subject = '') => (subject.length <= SUBJECT_LIMIT ? subject
  : subject.slice(0, SUBJECT_LIMIT + 1).replace(/\s+\S*$/, '').slice(0, SUBJECT_LIMIT));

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
