import { headWords, plainWords } from '../../domain/changeLog/compareReadings.js';

/**
 * changeLog/pageRead.js: A DRAWN PAGE, READ OFF (CHRONICLE 1 and 2). Every word a page prints, in blocks and lines: under which heading it stands, on
 * which card, and with which label. Text, never markup. It knows the shared devices the pages are made of (organic/Devices.jsx), not the pages, so a
 * page that changes needs no work here, and what it does not know it reads as plain lines: no word is passed over.
 *
 * @typedef {import('../../domain/changeLog/compareReadings.js').Block} Block
 * @typedef {import('../../domain/changeLog/compareReadings.js').ReadLine} ReadLine
 */

const BLOCKS = new Set(['P', 'DIV', 'SECTION', 'ARTICLE', 'HEADER', 'FOOTER', 'FIGURE', 'FIGCAPTION', 'UL', 'OL', 'LI', 'DL', 'DT', 'DD', 'H1', 'H2', 'H3', 'H4', 'H5', 'BLOCKQUOTE', 'DETAILS', 'SUMMARY', 'TABLE', 'TBODY', 'THEAD', 'TR', 'TD', 'TH', 'CAPTION', 'BR', 'HR']);
/** No picture, no mark, no press and its help, nothing said to a screen reader alone. */
const LEFT_OUT = 'svg, img, canvas, script, style, template, .ek-marks, .ek-room, .sr-only, .lk-visually-hidden, .lk-verbline, .lk-verb, .lk-verb__hint, .lk-ledger-filters, [hidden]';
const NAMES = '.lk-entry__name, .lk-crisis-event';
const LABELS = '.lk-entry__label, .lk-fields__label, .lk-comma__label, .lk-account__name, [data-testid="institution-face-label"], .lk-power-label, .lk-rumors-truth__label';
/** A mark beside a card's name is a line of the card, not of its name. */
const NAME_MARKS = '.lk-houses-mark';
/** A card that opens to more: its first part is the card. */
const FOLD = '.lk-fold';
const FOLD_HEAD = ':scope > .lk-fold__summary';
const CARDS = '.lk-entry, [id^="dossier-"], [data-testid="crisis-section"]';
const HEADS = 'h1, h2, h3, h4, h5';
/** Leaving one of these, the words after it stand under the heading that stood before it. */
const HELD = 'section, article, details, .lk-secfold';
/** One line each, though they stand in one row. */
const ALONE = '.lk-timeline__tick, .lk-timeline__end, .lk-key__item';

/** Two words the page sets apart by room alone, with nothing between them, are set apart here by the house's own dot. @param {string} said @param {string} next */
const parted = (said, next) => (/[^\s(“‘"'-]$/.test(said) && /^[\p{L}\p{N}]/u.test(next) ? ' · ' : '');
/** A list the page draws as items in a row is a list with commas. @param {Element} el */
const afterItem = (el) => el.matches('.lk-comma__item') && el.previousElementSibling?.matches('.lk-comma__item');

/** The words of one element in one line. @param {Element} el @param {string} [without] what of it is told elsewhere @returns {string} */
export function wordsOf(el, without = '') {
  let said = '';
  let apart = false;
  const walk = (/** @type {Node} */ node) => {
    if (node.nodeType === 3) { if (node.textContent) { if (apart) said += parted(said, node.textContent); apart = false; said += node.textContent; } return; }
    if (node.nodeType !== 1) return;
    const e = /** @type {Element} */ (node);
    if (e.matches(LEFT_OUT) || (without && e.matches(without))) return;
    if (e.previousSibling?.nodeType === 1 || BLOCKS.has(e.tagName)) apart = true;
    e.childNodes.forEach(walk);
    if (BLOCKS.has(e.tagName)) apart = true;
  };
  el.childNodes.forEach(walk);
  return plainWords(said);
}

/** A row of a table: what it is about, and what it says. @param {Element} row @returns {ReadLine[]} */
function rowLines(row) {
  const [first, ...rest] = [...row.children].filter((c) => !c.matches(LEFT_OUT));
  if (!first) return [];
  const named = first.querySelector('.lk-account__name, .lk-situation__name');
  const label = named ? wordsOf(named) : wordsOf(first);
  const beside = named ? plainWords(wordsOf(first).slice(label.length)).replace(/^· /, '') : '';
  const words = [...rest.map((c) => wordsOf(c)), beside].filter(Boolean).join(' · ');
  return label && words ? [{ label, words }] : label || words ? [{ words: label || words }] : [];
}

/** A label that stands in a line of its own is the label of the words under it. @param {ReadLine[]} lines @returns {ReadLine[]} */
const labelled = (lines) => lines.reduce((/** @type {ReadLine[]} */ out, l) => {
  const last = out[out.length - 1];
  if (last?.label && !last.words && !l.label) out[out.length - 1] = { label: last.label, words: l.words }; else out.push(l);
  return out;
}, []);

/** Everything a drawn page prints. @param {Element} root @returns {Block[]} */
export function blocksRead(root) {
  /** @type {Block[]} */
  const out = [];
  /** @type {{ block: Block, name: Element | null }} */
  let at = { block: { head: '', lines: [] }, name: null };
  out.push(at.block);
  let run = { label: '', text: '' };
  let apart = false;
  const end = () => {
    const [label, words] = [plainWords(run.label).replace(/\s*:$/, ''), plainWords(run.text).replace(/^· (?=\S)/, '')];
    if (label || words) at.block.lines.push({ ...(label ? { label } : {}), words });
    run = { label: '', text: '' };
    apart = false;
  };
  const open = (/** @type {Block} */ block, /** @type {Element | null} */ name) => { end(); at = { block, name }; out.push(block); };
  const walk = (/** @type {Node} */ node) => {
    if (node.nodeType === 3) {
      if (apart && node.textContent) { run.text += parted(run.text, node.textContent); apart = false; }
      run.text += node.textContent;
      return;
    }
    if (node.nodeType !== 1) return;
    const el = /** @type {Element} */ (node);
    if (el.matches(LEFT_OUT) || el === at.name) return;
    if (el.matches('.lk-group__count')) return;
    if (el.matches('textarea')) { end(); for (const l of String(/** @type {HTMLTextAreaElement} */ (el).value).split('\n')) if (plainWords(l)) at.block.lines.push({ words: plainWords(l) }); return; }
    const before = at;
    const top = el.matches(FOLD) ? el.querySelector(FOLD_HEAD) : null;
    const name = top ? top.querySelector(NAMES) : el.matches(CARDS) ? el.querySelector(NAMES) : null;
    if (name && name !== at.name) {
      const said = wordsOf(name, NAME_MARKS);
      const key = el.id || top?.querySelector(CARDS)?.id;
      // the heading over a run of cards, and not the card before
      if (said) {
        open({ head: headOver, ...(key ? { key } : {}), name: said, lines: [] }, name);
        for (const mark of name.querySelectorAll(NAME_MARKS)) if (/\p{L}/u.test(wordsOf(mark))) at.block.lines.push({ words: wordsOf(mark) });
      }
    }
    if (el.matches(HEADS) && !el.contains(at.name)) {
      end();
      const said = headWords(wordsOf(el));
      if (at.name) { if (said) at.block.lines.push({ label: said, words: '' }); } else if (said) { headOver = said; open({ head: said, lines: [] }, null); }
      return;
    }
    const block = BLOCKS.has(el.tagName) || el.matches(ALONE);
    if (el.previousSibling?.nodeType === 1) apart = true;
    if (block) end();
    if (el.tagName === 'TR') at.block.lines.push(...rowLines(el));
    else if (el.matches('.lk-roll')) {
      // a roll without a label of its own stands under the one before it
      const over = at.block.lines[at.block.lines.length - 1];
      const own = wordsOf(el.querySelector('.lk-roll__label') || el.ownerDocument.createElement('i'));
      const label = own || (over?.label && !over.words ? headWords(over.label) : '');
      if (!own && label && el.querySelector('.lk-roll__item')) at.block.lines.pop();
      for (const item of el.querySelectorAll('.lk-roll__item')) { const words = wordsOf(item); if (words) at.block.lines.push({ ...(label ? { label } : {}), words }); }
    } else if (el.matches(LABELS) && !run.text.trim()) run.label += wordsOf(el);
    else if (el.matches('strong, b') && !run.text.trim() && !run.label && /:\s*$/.test(el.textContent || '')) run.label += wordsOf(el);
    else { if (afterItem(el)) { run.text += ', '; apart = false; } el.childNodes.forEach(walk); }
    if (block) end();
    if (at !== before && (name || el.matches(HELD))) { end(); at = before; headOver = before.block.head; }
  };
  let headOver = '';
  root.childNodes.forEach(walk);
  end();
  for (const b of out) b.lines = labelled(b.lines);
  return out.filter((b) => b.head || b.name || b.lines.length);
}

/** A drawn card's lines, its name apart. @param {Element} card @returns {{ name: string, lines: ReadLine[] } | null} */
export function cardOf(card) {
  const found = blocksRead(card).find((b) => b.name);
  return found ? { name: String(found.name), lines: found.lines } : null;
}
