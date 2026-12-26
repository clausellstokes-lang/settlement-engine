/**
 * domain/display/townPrinted.js: THE ONE PRINTING HELPER OF A SETTLEMENT'S OWN WORDS (rows 468, 471, 472, 480 and 534): an older
 * line in today's words (`linesResaid.js`, and `linesSaidAnew.js` where another line denied it), the daily food in the place's own
 * grain (`stapleSaid.js`), a trade at work on the way in (`sceneTradesShown.js`), a sale that nobody here makes (`saleNamed.js`), a goal whose good is wanting (`wantNamed.js`), the site's one spelling, then its curly mark. It is the last thing before the page: what a reader may not see was taken out, and every name and
 * link was found, by the stored words. WHAT THE MAKER TYPED IS PRINTED AS TYPED: the page hands its record here first
 * (`keepAsTyped`), and those words stand as they are wherever a sentence holds them.
 *
 * The tests' common set-up hands the text back unchanged (tests/setup/storedWords.js), so a case compares the stored words; a file
 * that reads the real helper says so in one line.
 */
import { lineSaidAnew } from './linesSaidAnew.js';
import { curly } from './townText.js';
import { townVoiceBritish } from './townVoiceBritish.js';
import { lineResaid } from './linesResaid.js';
import { dailyFoodOf, stapleSaid } from './stapleSaid.js';
import { sceneTradesOf, sceneTradesSaid } from './sceneTradesShown.js';
import { saleNamed, salesUnwonOf } from './saleNamed.js';
import { wantNamed, wantsUnmetOf } from './wantNamed.js';
import { isMaterializedCustomContent } from '../content/customContentSemanticAuthority.js';

/** The record of the open page, what is eaten there, where that is not bread, which trades rest, which sales nobody makes, and which goals take a wanting good for granted. @type {{ record: unknown, daily: import('./stapleSaid.js').Daily | null, trades: ReturnType<typeof sceneTradesOf>, sales: ReturnType<typeof salesUnwonOf>, wants: ReturnType<typeof wantsUnmetOf> }} */
const open = { record: null, daily: null, trades: null, sales: null, wants: null };

/** @param {string} text */
const turned = (text) => curly(townVoiceBritish(stapleSaid(saleNamed(sceneTradesSaid(lineSaidAnew(lineResaid(wantNamed(text, open.wants))), open.trades), open.sales), open.daily)));

/** The maker's words on the open page that would turn, as one pattern, or null. @type {RegExp | null} */
let typed = null;

/** Every string a thing the maker wrote holds. @param {unknown} v @param {Set<string>} out */
function stringsOf(v, out) {
  if (typeof v === 'string') { if (v.trim() && turned(v) !== v) out.add(v.trim()); return; }
  if (v && typeof v === 'object') for (const x of Object.values(v)) stringsOf(x, out);
}

/** The maker's words in a record: a custom thing's, a person's they added, a field they edited, the name they gave. @param {any} record */
function typedIn(record) {
  /** @type {Set<string>} */
  const out = new Set();
  const seen = new Set();
  const walk = (/** @type {any} */ v) => {
    if (!v || typeof v !== 'object' || seen.has(v)) return;
    seen.add(v);
    if (isMaterializedCustomContent(v) || (typeof v.id === 'string' && v.id.startsWith('npc_added_'))) stringsOf(v, out);
    if (v._userEdits && typeof v._userEdits === 'object') for (const e of Object.values(v._userEdits)) stringsOf(/** @type {any} */ (e)?.value, out);
    for (const x of Object.values(v)) walk(x);
  };
  walk(record);
  stringsOf(record?.config?.customName, out);
  return out;
}

/** The words that stand as typed: the open page's, and those a reader beside it has asked for. @type {{ page: string[], beside: Set<string[]> }} */
const held = { page: [], beside: new Set() };
function patternOf() {
  const words = [...new Set([held.page, ...held.beside].flat())].sort((a, b) => b.length - a.length).map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  typed = words.length ? new RegExp(`(${words.join('|')})`) : null;
}

/** The page's record, before anything of it is printed. @param {unknown} record */
export function keepAsTyped(record) { open.record = record; open.daily = dailyFoodOf(record); open.trades = sceneTradesOf(record); open.sales = salesUnwonOf(record); open.wants = wantsUnmetOf(record); held.page = [...typedIn(record)]; patternOf(); }
/** The page is closed: what is printed after it, the realm's news among it, is no longer said in its food. @param {unknown} record the one it was opened with */
export function letPageGo(record) { if (open.record === record) { open.record = null; open.daily = null; open.trades = null; open.sales = null; open.wants = null; } }
/** The same for records read beside the open page, until they are let go: the page's own words stand as they stood. @param {ReadonlyArray<unknown>} records @returns {() => void} */
export function alsoAsTyped(records) {
  const mine = records.flatMap((record) => [...typedIn(record)]);
  held.beside.add(mine);
  patternOf();
  return () => { if (held.beside.delete(mine)) patternOf(); };
}

/** @template T @param {T} text @returns {T} anything that is no text comes back as it is */
export function townPrinted(text) {
  if (typeof text !== 'string') return text;
  const out = typed ? text.split(typed).map((part, i) => (i % 2 ? part : turned(part))).join('') : turned(text);
  return /** @type {T} */ (/** @type {unknown} */ (out));
}
