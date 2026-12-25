import { headWords, namesInLine, PLACE, plainWords, QUOTED } from '../../domain/changeLog/compareReadings.js';

/**
 * changeLog/pageRead.js: A DRAWN PAGE, READ OFF (CHRONICLE 1 and 2). Every word a page prints, in blocks and lines: under which heading it stands, on
 * which card, and with which label. Text, never markup. It knows the shared devices the pages are made of (organic/Devices.jsx), not the pages, so a
 * page that changes needs no work here, and what it does not know it reads as plain lines: no word is passed over.
 *
 * @typedef {import('../../domain/changeLog/compareReadings.js').Block} Block
 * @typedef {import('../../domain/changeLog/compareReadings.js').ReadLine} ReadLine
 */

const BLOCKS = new Set(['P', 'DIV', 'SECTION', 'ARTICLE', 'HEADER', 'FOOTER', 'FIGURE', 'FIGCAPTION', 'UL', 'OL', 'LI', 'DL', 'DT', 'DD', 'H1', 'H2', 'H3', 'H4', 'H5', 'BLOCKQUOTE', 'DETAILS', 'SUMMARY', 'TABLE', 'TBODY', 'THEAD', 'TR', 'TD', 'TH', 'CAPTION', 'BR', 'HR']);
/** The lines that explain a page to its reader and say nothing of the settlement: whom a part is for, what the marks and the descriptions mean. */
const EXPLAINS = '.lk-dailylife-caption, [data-layer="dm"] .lk-power-caption, [data-testid="war-beliefs"] > .lk-war-note, .lk-defense-caption, .lk-services-hint, .lk-houses-line.lk-i, [data-testid$="-ordinary-times"], [data-testid="substrate-conditions-note"], .lk-key';
/** No picture (a line of years drawn beside the events that say them is one), no mark, no press and its help, nothing said to a screen reader alone. */
const LEFT_OUT = `svg, img, canvas, script, style, template, .ek-marks, .ek-room, .sr-only, .lk-visually-hidden, .lk-verbline, .lk-verb, .lk-verb__hint, .lk-ledger-filters, .lk-ledger-filter, .lk-mark, .lk-account__unit, .lk-timeline, .lk-outlook-fix__mark, [hidden], ${EXPLAINS}`;
const NAMES = '.lk-entry__name, .lk-crisis-event';
const LABELS = '.lk-entry__label, .lk-fields__label, .lk-head__label, .lk-comma__label, .lk-account__name, [data-testid="institution-face-label"], .lk-power-label, .lk-roll__label, .lk-rumors-truth__label';
/** A mark beside a card's name is a line of the card, not of its name. */
const NAME_MARKS = '.lk-houses-mark, .lk-word';
/** The second of the two a tie's card is about: its name is of both. */
const SECOND = '.lk-relationships-second';
/** A line that holds its own label before its colon. */
const LED = '.lk-services-price, .lk-rumors-quiet';
const LEADS = /^([^:.!?]{1,40}): (?=\S)/;
/** A tie's line on a person's card. */
const TIE = '[data-tie-direction]';
/** A row that begins with its own name, in strong letters before the first dot. */
const ROW_NAME = '.lk-power-dm-row > strong:first-child';
/** A line about one power or one house, whose name it begins with, under a heading over several such lines. */
const ABOUT = Object.freeze(['crisis-stake', 'crisis-lever']);
/** What somebody says on a card, with who says it, and beneath it the DM's own word on it. */
const VOICE = '[data-testid="card-voice"]';
const SPEAKER = '[data-testid="card-voice-by"]';
const VOICE_DM = '[data-testid="card-voice-dm"]';
/** What a power says of itself, of the settlement or of another power: one row, whom it is about its label. */
const SAYS = '.lk-power-says__row';
const SAYS_OF = '.lk-power-says__of';
/** What stands beside the word of how a trade stands: its export. */
const PARTS = '.lk-ledger-flow .lk-entry__parts';
/** One place of the card, though the page draws it in more than one way: how a trade stands, and what it puts out. */
const STATE = '.lk-ledger-flow .lk-entry__lead, [data-testid="flow-crisis-mark"]';
const YIELDS = /^(?:Outputs|Normally yields)$/;
/** The items of a list that stands in one line. */
const ITEMS = '.lk-comma__item, .lk-houses-links > .lk-houses-name';
/** What is said over a run of a card's names, beside their label. */
const WHY = '.lk-power-why';
/** Lines that stand, each on its own, under one label. */
const HOLDS = '.lk-power-held, .lk-outlook-fix';
const OVER_THEM = `${WHY}, .lk-entry__label`;
/** A card that opens to more: its first part is the card. */
const FOLD = '.lk-fold';
const FOLD_HEAD = ':scope > .lk-fold__summary';
const CARDS = '.lk-entry:not(.lk-defense-order), [id^="dossier-"], [data-testid="crisis-section"]';
const HEADS = 'h1, h2, h3, h4, h5';
/** Leaving one of these, the words after it stand under the heading that stood before it. */
const HELD = 'section, article, details, .lk-secfold';
/** One line each, though they stand in one row. */
const ALONE = '.lk-timeline__tick, .lk-timeline__end, .lk-key__item';

/** Two words the page sets apart by room alone, with nothing between them, are set apart here by the house's own dot. @param {string} said @param {string} next */
const parted = (said, next) => (/[^\s(“‘"'-]$/.test(said) && /^[\p{L}\p{N}]/u.test(next) ? ' · ' : '');
/** A list the page draws as items in a row is a list with commas. @param {Element} el */
const afterItem = (el) => el.matches('.lk-comma__item') && el.previousElementSibling?.matches('.lk-comma__item');
/** The letters of a piece of text, without the maker's own mark. @param {Node} node */
const lettersOf = (node) => String(node.textContent || '').replace(/\s*\u2726/g, '');
const lowerFirst = (/** @type {string} */ v) => v.charAt(0).toLocaleLowerCase('en') + v.slice(1);

/** The words of one element in one line. @param {Element} el @param {string} [without] what of it is told elsewhere @returns {string} */
export function wordsOf(el, without = '') {
  let said = '';
  let apart = false;
  const walk = (/** @type {Node} */ node) => {
    if (node.nodeType === 3) { const letters = lettersOf(node); if (letters) { if (apart) said += parted(said, letters); apart = false; said += letters; } return; }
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
  const unit = wordsOf(row.closest('table')?.querySelector('.lk-account__unit') || row.ownerDocument.createElement('i'));
  const figure = (/** @type {Element} */ c) => { const said = wordsOf(c); return unit && /^[\d.,]+$/.test(said) ? `${said}${unit === '%' ? '' : ' '}${unit}` : said; };
  const words = [...rest.map(figure), beside].filter(Boolean).join(' · ');
  return label && words ? [{ label, words }] : label || words ? [{ words: label || words }] : [];
}

/** A label that stands in a line of its own is the label of the words under it, and of every line of their sort that follows. @param {ReadLine[]} lines @returns {ReadLine[]} */
const labelled = (lines) => lines.reduce((/** @type {ReadLine[]} */ out, l) => {
  const last = out[out.length - 1];
  if (last?.label && !last.words && !l.label) out[out.length - 1] = { ...l, label: last.label };
  // several lines of one sort stand under it
  else if (last?.label && !l.label && last.spot === l.spot && ABOUT.some((own) => l.spot === `${PLACE}${own}`)) out.push({ ...l, label: last.label });
  else out.push(l);
  return out;
}, []);

/** What the marks on a list's items mean, by the key that stands beneath the list. @param {Element} root @returns {(item: Element) => string} */
function itemReader(root) {
  const keys = new Map([...root.querySelectorAll('.lk-key__item')].map((el) => { const mark = plainWords(el.querySelector('.lk-mark')?.textContent); return [mark, plainWords(plainWords(el.textContent).slice(mark.length))]; }));
  const needed = plainWords(root.querySelector('.lk-key > .lk-ledger-necessity')?.textContent);
  return (item) => {
    const words = wordsOf(item);
    const means = keys.get(plainWords(item.querySelector('.lk-mark')?.textContent)) || (item.querySelector('.lk-ledger-necessity') ? needed : '');
    return words && means ? `${words} (${lowerFirst(means)})` : words;
  };
}

/** Where on its card a line is drawn: the page's own name for the place. @param {Node} node */
function spotOf(node) {
  let el = node.parentElement;
  while (el?.parentElement && !BLOCKS.has(el.tagName)) el = el.parentElement;
  if (el?.matches(STATE)) return `${PLACE}state`;
  const own = el?.getAttribute('data-testid');
  return own ? `${PLACE}${own}` : el ? [el.tagName, ...[...el.classList].filter((c) => !c.includes('--') && c !== 'ek-part')].join('.') : '';
}

/** What is said on a card, its speaker behind it, in one line; and the DM's word on it. @param {Element} el @returns {ReadLine[]} */
function voiceLines(el) {
  const [by, dm] = [SPEAKER, VOICE_DM].map((which) => { const part = el.querySelector(which); return part ? wordsOf(part) : ''; });
  return [{ words: [wordsOf(el, `${SPEAKER}, ${VOICE_DM}`), by].filter(Boolean).join(' '), of: QUOTED, spot: `${PLACE}voice` }, ...(dm ? [{ words: dm, spot: `${PLACE}voice-dm` }] : [])].filter((l) => l.words);
}

/** One row of what a power says, told whole as any quotation is. @param {Element} el @returns {ReadLine} */
const saysLine = (el) => ({ label: wordsOf(/** @type {Element} */ (el.querySelector(SAYS_OF))), words: wordsOf(el, SAYS_OF), of: QUOTED, spot: 'says' });

/** Everything a drawn page prints. @param {Element} root @param {{ spots?: boolean }} [also] `spots`: each line with its place on the card, to compare by @returns {Block[]} */
export function blocksRead(root, { spots = false } = {}) {
  const readItem = itemReader(root);
  /** @type {Block[]} */
  const out = [];
  /** @type {{ block: Block, name: Element | null, second?: Element | null, rolled?: string }} `rolled`: the label its last list of names stood under */
  let at = { block: { head: '', lines: [] }, name: null };
  out.push(at.block);
  const none = () => ({ label: '', text: '', items: /** @type {string[]} */ ([]), led: false, tie: false, of: '', spot: '' });
  let run = none();
  let apart = false;
  const end = () => {
    let [label, words] = [headWords(run.label).replace(/\s*:$/, ''), plainWords(run.text).replace(/^\u00b7 (?=\S)/, '')];
    const led = run.led && !label ? LEADS.exec(words) : null;
    if (led) [label, words] = [led[1], words.slice(led[0].length)];
    const listed = run.items.length > 0 && run.items.join(', ') === words;
    // one thing put out is a list of one
    const items = listed ? run.items : YIELDS.test(label) && words ? [words] : null;
    const of = run.tie ? words.split(' holds a tie to them')[0] : run.of;
    if (label || words) at.block.lines.push({ ...(label ? { label } : {}), words, ...(items ? { items } : {}), ...(of ? { of } : {}), ...(run.spot ? { spot: YIELDS.test(label) ? `${PLACE}yields` : run.spot } : {}) });
    run = none();
    apart = false;
  };
  const open = (/** @type {Block} */ block, /** @type {Element | null} */ name, /** @type {Element | null} */ second = null) => { end(); at = { block, name, second }; out.push(block); };
  const walk = (/** @type {Node} */ node) => {
    if (node.nodeType === 3) {
      const letters = lettersOf(node);
      if (apart && letters) { run.text += parted(run.text, letters); apart = false; }
      if (!run.spot && letters.trim()) run.spot = spotOf(node);
      run.text += letters;
      return;
    }
    if (node.nodeType !== 1) return;
    const el = /** @type {Element} */ (node);
    if (el.matches(LEFT_OUT) || el === at.name || el === at.second) return;
    if (el.matches('.lk-group__count')) return;
    if (el.matches('textarea')) { end(); for (const l of String(/** @type {HTMLTextAreaElement} */ (el).value).split('\n')) if (plainWords(l)) at.block.lines.push({ words: plainWords(l) }); return; }
    const before = at;
    const top = el.matches(FOLD) ? el.querySelector(FOLD_HEAD) : null;
    const name = top ? top.querySelector(NAMES) : el.matches(CARDS) ? el.querySelector(NAMES) : null;
    if (name && name !== at.name) {
      // what stands behind a dot is a line of the card, and a tie's card is named by its two
      const [first, ...rest] = (wordsOf(name, NAME_MARKS).replace(/ \u00b7$/, '') || wordsOf(name)).split(' \u00b7 ');
      const second = el.querySelector(SECOND);
      const said = first && second ? `${first} and ${wordsOf(second)}` : first;
      const key = el.id || top?.querySelector(CARDS)?.id;
      // the heading over a run of cards, and not the card before
      if (said) {
        open({ head: headOver, ...(key ? { key } : {}), name: said, lines: [] }, name, second);
        for (const mark of name.querySelectorAll(NAME_MARKS)) if (/\p{L}/u.test(wordsOf(mark))) at.block.lines.push({ words: wordsOf(mark) });
        if (rest.length) at.block.lines.push({ words: rest.join(' \u00b7 ') });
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
    if (el.matches(LED)) run.led = true;
    if (el.matches(HOLDS) && el.parentElement?.querySelector(OVER_THEM)) run.label = wordsOf(/** @type {Element} */ (el.parentElement.querySelector(OVER_THEM)));
    if (el.matches(TIE)) run.tie = true;
    if (ABOUT.includes(String(el.getAttribute('data-testid')))) run.of = plainWords(el.firstElementChild?.textContent);
    if (el.matches(PARTS) && run.text.trim() && !/^\s*\u00b7/.test(el.textContent || '')) { run.text = `${run.text.trimEnd()} \u00b7 `; apart = false; }
    if (el.matches(ITEMS)) run.items.push(wordsOf(el));
    if (el.matches(VOICE)) at.block.lines.push(...voiceLines(el));
    else if (el.matches(SAYS)) at.block.lines.push(saysLine(el));
    else if (el.tagName === 'TR') at.block.lines.push(...rowLines(el));
    else if (el.matches('.lk-roll')) {
      // a list without a label of its own stands under the one before it, with what is said over this run of it
      const over = at.block.lines[at.block.lines.length - 1];
      const own = wordsOf(el.querySelector('.lk-roll__label') || el.ownerDocument.createElement('i')).replace(/\s*:$/, '');
      if (!own && over?.label && !over.words) { at.rolled = over.label; at.block.lines.pop(); }
      const why = el.previousElementSibling?.matches(WHY) && at.rolled ? `, ${lowerFirst(wordsOf(el.previousElementSibling))}` : '';
      const label = own || `${at.rolled || ''}${why}`;
      const items = [...el.querySelectorAll('.lk-roll__item')].map(readItem).filter(Boolean);
      if (items.length) at.block.lines.push({ ...(label ? { label } : {}), words: namesInLine(items), items });
    } else if (el.matches(WHY)) {
      const next = el.nextElementSibling;
      if (!(next?.matches(HOLDS) || (next?.matches('.lk-roll') && (at.rolled || at.block.lines.at(-1)?.label)))) run.label += wordsOf(el);
    } else if (el.matches(LABELS) && el.nextElementSibling?.matches(HOLDS)) { end(); }
    else if (el.matches(LABELS) && !run.text.trim()) run.label += wordsOf(el);
    else if (el.matches('strong, b') && !run.text.trim() && !run.label && (/:\s*$/.test(el.textContent || '') || (el.matches(ROW_NAME) && /^\s*\u00b7/.test(el.nextSibling?.textContent || '')))) run.label += wordsOf(el);
    else { if (afterItem(el)) { run.text += ', '; apart = false; } el.childNodes.forEach(walk); }
    if (block) end();
    if (at !== before && (name || el.matches(HELD))) { end(); at = before; headOver = before.block.head; }
  };
  let headOver = '';
  root.childNodes.forEach(walk);
  end();
  for (const b of out) b.lines = labelled(b.lines).map(({ spot, ...l }) => (spots && spot ? { ...l, spot } : l));
  return out.filter((b) => b.head || b.name || b.lines.length);
}

/** A drawn card's lines, its name apart. @param {Element} card @returns {{ name: string, lines: ReadLine[] } | null} */
export function cardOf(card) {
  const found = blocksRead(card).find((b) => b.name);
  return found ? { name: String(found.name), lines: found.lines } : null;
}
