/**
 * heldAgainstPage.js: THE PRINT HELD AGAINST THE PAGE. Every text read back from the players' PDF is taken apart into its sentences, and one that is
 * put together of several facts into those; each of them has to stand on the reader's page of the same answer, letter for letter but for the
 * difference between a capital and a small letter (the print sets its labels in capitals) and for the marks a line ends on.
 */

/**
 * THE PRINT'S OWN WORDS, a closed list: heads, labels and pointers that name a thing and never say what a settlement holds, each with where it stands.
 * A sentence is never one of them. A new one is written here by hand or the proof is red.
 */
export const PRINTS_OWN_WORDS = Object.freeze({
  'for the players': 'the cover', printed: 'the cover', campaign: 'the cover, a field to write in', 'top export': 'the cover, before the first export the page lists', prosperity: 'the cover', safety: 'the cover', defence: 'the cover',
  'governed by': 'the cover', 'active crisis': 'the cover', 'active crises': 'the cover', 'more inside': 'the cover, how many crises stand inside', settlementforge: 'the foot of every sheet', 'living settlements for game masters': 'the cover, the motto',
  contents: 'the head of Contents', summary: 'a tab', systems: 'a tab', world: 'a tab', continued: 'the head of a list or a page that runs on',
  overview: 'a page', foundations: 'a page', institutions: 'a page', services: 'a page', economics: 'a page', resources: 'a page', power: 'a page', magic: 'a page', outlook: 'a page', npcs: 'a page', relationships: 'a page', 'daily life': 'a page', traditions: 'a page', history: 'a page',
  size: 'Overview, a label', population: 'Overview, a label', age: 'Overview, a label', terrain: 'Overview, a label', stability: 'Overview, a label',
  enhanced: 'Overview, the label over the opening account', 'character and origin': 'Overview, a head', 'notable connection': 'Overview, a head', 'what the settlement is living through': 'Overview, a head', 'settlement origin': 'Overview, a label', 'described in history': 'Overview, where a tension is told',
  'where none is given': 'Services, how a price is read', source: 'Economics, a column', 'what it comes from': 'Economics, a column', share: 'Economics, a column', from: 'Economics, a label', via: 'Economics, a label', outputs: 'Economics, a label', 'supply chains': 'Economics, a head',
  'resource exploitation': 'Resources, a head', 'the present crisis': 'History, a label', 'criminal structure': 'Defence, a label', 'the powers': 'Power, a head',
});

const plain = (/** @type {string} */ text) => text.normalize('NFC').toLowerCase().replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/\u00ad/g, '').replace(/\s+/g, ' ').trim();
const edges = (/** @type {string} */ text) => text.replace(/^["'\s*†‡§.,;:·»%]+|["'\s*†‡§.,;:·»%]+$/g, '');

/** The page as one text to look in: its texts with a space between them, and without any. @param {Record<string, string[]>} pages @param {string[]} [more] */
export function pageToHoldAgainst(pages, more = []) {
  const all = [...Object.values(pages).flat(), ...more];
  const spaced = ` ${plain(all.join(' '))} `;
  return { spaced, tight: spaced.replace(/ /g, '') };
}

/** Whether these words stand on the page: whole words where they are few, and any run of a long sentence however the page cut it in pieces. */
export function standsOnPage(/** @type {string} */ words, /** @type {{ spaced: string, tight: string }} */ page) {
  const w = edges(plain(words));
  if (!w) return true; // marks alone
  const at = page.spaced.indexOf(w);
  for (let i = at; i >= 0; i = page.spaced.indexOf(w, i + 1)) if (!/[\p{L}\p{N}]/u.test(page.spaced[i - 1] || ' ') && !/[\p{L}\p{N}]/u.test(page.spaced[i + w.length] || ' ')) return true;
  return w.length >= 24 && page.tight.includes(w.replace(/ /g, ''));
}

/**
 * What of these texts stands neither on the page nor among the print's own words.
 * @param {Array<{ text: string, sheet: number, size: number, pieces: string[] }>} texts @param {{ spaced: string, tight: string }} page @param {(words: string) => boolean} own
 * @returns {Array<{ sheet: number, words: string, of: string }>}
 */
export function notOnThePage(texts, page, own) {
  /** @type {Array<{ sheet: number, words: string, of: string }>} */ const out = [];
  const fine = (/** @type {string} */ words) => { const w = edges(plain(words)); return standsOnPage(words, page) || Object.hasOwn(PRINTS_OWN_WORDS, w) || own(w); };
  // the tall first letter of the arrival scene is a text of its own beside the words it opens
  const joined = texts.map((t, i) => (i && texts[i - 1].size > 30 && texts[i - 1].text.length === 1 ? { ...t, text: texts[i - 1].text + t.text, pieces: [texts[i - 1].text + t.pieces[0], ...t.pieces.slice(1)] } : t))
    .filter((t) => !(t.size > 30 && t.text.length === 1));
  for (const { text, sheet, pieces } of joined) {
    if (fine(text)) continue;
    // every piece of it (a label set in its own letters is one), in it every sentence, and in one the print put together every fact: nothing is passed
    // over. "(4)" behind the name of a list is the print's own count of the rows it lists under it.
    for (const piece of pieces) for (const sentence of piece.replace(/\s+/g, ' ').split(/(?<=[.!?]["”’]?)\s+(?=\S)/)) {
      if (fine(sentence)) continue;
      for (const words of sentence.split(/ · | \/ |(?<=\p{L}\)?): |, /u)) if (!fine(words) && !fine(words.replace(/ \(\d+\)$/, ''))) out.push({ sheet, words, of: text.length > 160 ? `${text.slice(0, 160)}…` : text });
    }
  }
  return out;
}

/**
 * THE OTHER WAY ROUND: what stands on the page and nowhere in the print, page by page.
 * @param {Record<string, string[]>} pages @param {Record<string, string[]>} under the head each text stands under
 * @param {Array<{ text: string }>} texts @returns {Array<{ page: string, head: string, words: string }>}
 */
export function notInThePrint(pages, under, texts) {
  const print = pageToHoldAgainst({ all: texts.map((t) => t.text) });
  return Object.entries(pages).flatMap(([page, said]) => said.flatMap((text, i) => (standsOnPage(text, print) ? [] : text.replace(/\s+/g, ' ').split(/(?<=[.!?]["”’]?)\s+(?=\S)/).filter((words) => !standsOnPage(words, print)).map((words) => ({ page, head: under[page][i], words })))));
}
