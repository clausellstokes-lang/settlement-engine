/**
 * descriptionWriting.js: WHAT A MAKER WRITES, KEPT AS IT WAS WRITTEN (NEW WORDS 4, rows 204 to 206). The three places a maker
 * writes set words in (the Description, a part in Edit, the map's share form) share these four acts: an address typed without
 * its beginning is given one, a paragraph stays a paragraph, a heading can be taken back, and a picture or a table never enters.
 *
 * NOTHING HERE DECIDES WHAT IS SAFE. Every string this file returns still goes through lib/sanitizeGalleryHtml.js, which is
 * unchanged and stops all it stopped before.
 */
import { sanitizeGalleryHtml } from './sanitizeGalleryHtml.js';

/** An address that already says how it is opened ("mailto:", any other word and a colon), a mail address, or a place on a page. */
const HAS_BEGINNING = /^(?:[a-z][a-z0-9+.-]*:(?!\d)|[/#?]|[^/\s]+@)/i;

/** ROW 204: a web address typed without its beginning is given it. @param {string} typed @returns {string} */
export function webAddress(typed) {
  const url = String(typed || '').trim();
  if (!url) return '';
  if (url.startsWith('//')) return `https:${url}`;
  return HAS_BEGINNING.test(url) ? url : `https://${url}`;
}

/** The blocks the cleaner has no tag for: it drops the tag and keeps the words, so the break between two of them was lost. */
const UNKEPT = 'div,section,article,main,header,footer,blockquote,pre,address,h1,h2,h5,h6,dl,dt,dd';
/** The blocks it keeps, which stand as they are. */
const KEPT = 'p,ul,ol,li,h3,h4';

/** What a place keeps: the Description's own, or a private message's, which keeps a quote too (MESSAGES 2). */
/** @type {Readonly<{ kept: string, unkept: string, lines: string, holds: string }>} */
const DESCRIPTION = Object.freeze({ kept: KEPT, unkept: UNKEPT, lines: 'li', holds: 'ul,ol,li' });
const WITH_QUOTES = Object.freeze({ kept: `${KEPT},blockquote`, unkept: UNKEPT.replace('blockquote,', ''), lines: 'li,blockquote', holds: 'ul,ol,li,blockquote' });

/** The children of `parent` as blocks: each unkept block a paragraph, the bare words beside it a paragraph too.
 *  @param {any} parent @param {typeof DESCRIPTION} rule @returns {Element[]} */
function blocksOf(parent, rule) {
  const { kept: KEPT, unkept: UNKEPT, holds } = rule;
  const doc = parent.ownerDocument;
  const out = [];
  /** @type {HTMLElement | null} */
  let run = null;
  for (const node of [...parent.childNodes]) {
    const el = node.nodeType === 1 ? /** @type {Element} */ (node) : null;
    if (el && el.matches(KEPT)) {
      run = null;
      if (el.matches(holds) && el.querySelector(UNKEPT)) keepIn(el, rule);
      out.push(el);
    } else if (el && (el.matches(UNKEPT) || el.querySelector(UNKEPT))) {
      run = null;
      if (el.querySelector(`${UNKEPT},${KEPT}`)) out.push(...blocksOf(el, rule));
      else { const p = doc.createElement('p'); p.append(...el.childNodes); out.push(p); }
    } else {
      if (!run && !el && !String(node.textContent || '').trim()) continue;
      if (!run) { run = doc.createElement('p'); out.push(run); }
      run.append(node);
    }
  }
  return out;
}
/** A list keeps its lines; a line keeps its paragraphs. @param {Element} el @param {typeof DESCRIPTION} rule */
function keepIn(el, rule) {
  if (el.matches(rule.lines)) { el.replaceChildren(...blocksOf(el, rule)); return; }
  for (const child of [...el.children]) if (child.matches(rule.kept)) keepIn(child, rule);
}

/** Words in an inert holder: nothing in it loads or runs. */
function held(html) {
  const holder = document.createElement('template');
  holder.innerHTML = html;
  return holder;
}

/** ROW 205: the breaks the browser draws with a tag the cleaner drops, drawn as paragraphs.
 *  @param {string} html @param {{ quotes?: boolean }} [form] @returns {string} */
export function keepParagraphs(html, { quotes = false } = {}) {
  const rule = quotes ? WITH_QUOTES : DESCRIPTION;
  const raw = String(html || '');
  if (typeof document === 'undefined' || !raw.includes('<')) return raw;
  const holder = held(raw);
  if (!holder.content.querySelector(rule.unkept)) return raw;
  holder.content.replaceChildren(...blocksOf(holder.content, rule));
  return holder.innerHTML;
}

/** What a maker wrote, as it is kept: its paragraphs first, then the cleaner; a paragraph a paste left with nothing in it goes.
 *  @param {string} html @returns {string} */
export const cleanWriting = (html) => sanitizeGalleryHtml(keepParagraphs(html)).replaceAll('<p></p>', '');

/** What no writing area holds: a picture, a table, and what a copied page carries beside its words. */
const NOT_WRITING = 'table,img,picture,svg,video,audio,canvas,title,style,script';

/** ROW 205: a paste brings its words alone. Plain words go in as the browser puts them. @param {any} e the paste
 *  @param {(html: string) => string} [clean] the place's own cleaner */
export function pasteWriting(e, clean = cleanWriting) {
  const from = e.clipboardData;
  const html = from?.getData?.('text/html') || '';
  if (!html) {
    if (from?.files?.length && !from.getData?.('text/plain')) e.preventDefault();
    return;
  }
  e.preventDefault();
  const holder = held(html);
  holder.content.querySelectorAll(NOT_WRITING).forEach((el) => el.remove());
  const words = clean(holder.innerHTML);
  if (words.trim()) document.execCommand?.('insertHTML', false, words);
}
/** A picture or a table dragged in does not go in. @param {any} e the drop */
export function dropWriting(e) {
  const from = e.dataTransfer;
  if (from?.files?.length || /<(?:img|picture|table)\b/i.test(from?.getData?.('text/html') || '')) e.preventDefault();
}

/** Whether the caret stands in a quote. */
export function quoteChosen() {
  const at = typeof window !== 'undefined' ? window.getSelection?.()?.anchorNode : null;
  const el = at?.nodeType === 1 ? /** @type {Element} */ (at) : at?.parentElement;
  const quote = el?.closest('blockquote');
  return !!quote && !!quote.closest('[contenteditable]');
}

/** Whether a heading stands anywhere in what is chosen. */
function headingChosen() {
  const sel = typeof window !== 'undefined' ? window.getSelection?.() : null;
  if (!sel || !sel.rangeCount) return false;
  const range = sel.getRangeAt(0);
  const at = range.commonAncestorContainer;
  const el = at.nodeType === 1 ? /** @type {Element} */ (at) : at.parentElement;
  const area = el?.closest('[contenteditable]');
  if (!el || !area) return false;
  if (el.closest('h3,h4')) return true;
  return [...el.querySelectorAll('h3,h4')].some((h) => range.intersectsNode(h));
}

/** ROW 206: a tool's act. "Heading" over a heading, and "Clear formatting" over one, make the line plain text again.
 *  @param {string} cmd @param {string | null} [value] */
export function writingCommand(cmd, value = null) {
  if (cmd === 'formatBlock' && value === 'h3' && headingChosen()) { document.execCommand(cmd, false, 'p'); return; }
  // "Quote" in a quote takes the line out of it (MESSAGES 2)
  if (cmd === 'formatBlock' && value === 'blockquote' && quoteChosen()) {
    document.execCommand('formatBlock', false, 'p');
    if (quoteChosen()) document.execCommand('outdent', false);
    return;
  }
  document.execCommand(cmd, false, value);
  if (cmd === 'removeFormat' && headingChosen()) document.execCommand('formatBlock', false, 'p');
}
