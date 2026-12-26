// deno-lint-ignore-file no-explicit-any -- a settlement and the database client are untyped here, as in index.ts
/**
 * generate-narrative/lineGate.ts: WHAT A REWRITTEN LINE MUST HOLD BEFORE IT IS TAKEN.
 *
 * The prompts ask the writer to keep every name and every number and to invent none. This module checks it, line by
 * line, by program: a line that lost a name or a number its simulated text holds, that brings in a number the record
 * does not know or a person, house or order nobody has heard of, or that carries a mark of the prompt's own fences, is
 * not taken, and the simulated text stays. The corrections of the last reading pass the same gate.
 *
 * And what a reader of the shared page may not know is said by no text but its own: a line that names a person, a power or
 * a house its maker holds back, where the words it was written from did not, is not taken.
 *
 * Pure and total: no clock, no network, and nothing here throws on a settlement of an odd shape.
 */
import { collectEntityNameRefs, stripTokens } from './entityRefWrapper.ts';
import { collectFullCanon, scanProseForInvention } from './inventionSignal.ts';

const list = (v: unknown): any[] => (Array.isArray(v) ? v : []);
/** A name as prose writes it: without the count or the note in brackets behind it, and without its article. */
export const plainName = (v: unknown): string =>
  (typeof v === 'string' ? v : '').replace(/\s*\([^)]*\)/g, '').replace(/^the\s+/i, '').trim();

/** Every name of the record a line may hold: people, powers, houses, neighbours, places, wares, crises, happenings. */
export function namesOfRecord(s: any): string[] {
  const names = new Map<string, string>();
  const add = (v: unknown) => {
    const name = plainName(v);
    if (name.length >= 3) names.set(name.toLowerCase(), name);
  };
  add(s?.name);
  for (const ref of collectEntityNameRefs(s)) add(ref.name);
  for (const i of list(s?.institutions)) add(i?.name);
  for (const q of list(s?.spatialLayout?.quarters)) { add(q?.name); list(q?.landmarks).forEach(add); }
  for (const p of list(s?.townPlaces)) add(typeof p === 'string' ? p : p?.name);
  const e = s?.economicState || {};
  for (const w of [...list(e.primaryExports), ...list(e.primaryImports), ...list(e.necessityImports), ...list(e.localProduction)]) {
    add(typeof w === 'string' ? w : w?.name || w?.good);
  }
  for (const i of list(e.incomeSources)) add(i?.source);
  for (const t of Array.isArray(s?.stress) ? s.stress : s?.stress ? [s.stress] : []) add(t?.label);
  for (const h of list(s?.history?.historicalEvents)) add(h?.name);
  return [...names.values()];
}

const UNITS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen',
  'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
const TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
const WORD_VALUE = new Map<string, number>([
  ...UNITS.map((w, n) => [w, n] as [string, number]),
  ...TENS.map((w, n) => [w, n * 10] as [string, number]).filter(([w]) => w),
  ['both', 2], ['twice', 2], ['pair', 2], ['couple', 2], ['dozen', 12],
]);

/** The numbers of a text by value: those written in figures, and those written in words. */
export function numbersIn(text: string): { figures: Set<number>; words: Set<number> } {
  const figures = new Set<number>();
  for (const m of text.matchAll(/\d{1,3}(?:,\d{3})+(?:\.\d+)?|\d+(?:\.\d+)?/g)) figures.add(Number(m[0].replaceAll(',', '')));
  const words = new Set<number>();
  let total = 0, run = 0, open = false, bare = false;
  // "a hundred and six" is a number; "a hundred" alone is a turn of speech.
  const end = () => { if (open && !(bare && (total + run === 100 || total + run === 1000))) words.add(total + run); total = 0; run = 0; open = false; bare = false; };
  for (const token of text.toLowerCase().match(/[a-z]+|[^a-z\s-]+/g) ?? []) {
    const value = WORD_VALUE.get(token);
    if (value !== undefined) {
      // "twenty five" goes on; "two, three" and "two three" are two numbers.
      if (open && !(run % 100 === 0 || (run % 100 >= 20 && run % 10 === 0 && value > 0 && value < 10))) end();
      run += value;
      open = true;
    } else if (token === 'hundred') { if (!open) { bare = true; open = true; } run = Math.max(1, run) * 100; }
    else if (token === 'thousand') { if (!open) { bare = true; open = true; } total += Math.max(1, run) * 1000; run = 0; }
    else if (!(token === 'and' && open && run % 100 === 0 && run > 0)) end();
  }
  end();
  return { figures, words };
}

export type Gate = {
  names: Array<{ name: string; word: RegExp }>;
  numbers: Set<number>;
  canon: Set<string>;
  told: string;
  /** What is held back from readers: the card's address, and the forms its name is known by. */
  held: Array<{ card: string; forms: RegExp[] }>;
  /** Ask for nothing else: a text that is no part of an enhancement. */
  heldAlone?: boolean;
};

/** What a settlement's maker holds back from readers, as begin_enhancement (271) tells it: closed cards by name, and texts by address. */
export type Held = { cards: Array<{ card: string; name: string }>; texts: string[] };
export const NOTHING_HELD: Held = { cards: [], texts: [] };

/** A name's own words, those that belong to nobody else alone: "Ana Reed" is also told by "Ana" where no other Ana is known. */
function formsOf(name: string, others: string[]): RegExp[] {
  const plain = plainName(name);
  const taken = new Set(others.flatMap((n) => n.toLowerCase().split(/\s+/)));
  const parts = plain.split(/\s+/).filter((w) => /^\p{Lu}/u.test(w) && w.length >= 3 && !taken.has(w.toLowerCase()));
  return [plain, ...(plain.includes(' ') ? parts : [])].filter((w) => w.length >= 3).map(wordOf);
}

const wordOf = (name: string) => new RegExp(`(?<![\\p{L}\\p{N}])${name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![\\p{L}\\p{N}])`, 'iu');

/**
 * The gate of one run. `facts` is what the writer was shown of the record, as text; `guidance` is the DM's own field,
 * whose names and numbers may come in.
 */
export function makeGate(settlement: any, facts: string, guidance: string, held: Held = NOTHING_HELD): Gate {
  const names = namesOfRecord(settlement);
  const known = numbersIn(`${facts}\n${guidance}`);
  return {
    names: names.map((name) => ({ name, word: wordOf(name) })),
    numbers: new Set([...known.figures, ...known.words]),
    canon: new Set([...collectFullCanon(settlement), ...names.map((n) => n.toLowerCase())]),
    told: `${guidance}\n${facts}`,
    // a person's own words are theirs where nobody else, and nothing else, bears them; a power's or a house's name is told whole
    held: held.cards.filter((h) => h?.name && h?.card).map((h) => ({
      card: h.card,
      forms: h.card.startsWith('npc:') ? formsOf(h.name, names.filter((n) => n.toLowerCase() !== plainName(h.name).toLowerCase())) : [wordOf(plainName(h.name))],
    })),
  };
}

/** A count this small, written as a word, is a turn of speech ("two doors down") and no figure of the record. */
const SMALL_COUNT = 12;
const FENCE_MARK = /<<|>>|[⟦⟧]/;
const NOT_VIABLE = '✗ NOT VIABLE:';

/**
 * What is wrong with `text` in place of `source` (absent for a line that had no text before); empty when it may stand. `card`: the
 * card the line belongs to, which may name itself.
 */
export function faultsOf(gate: Gate, text: string, source?: string, card?: string): string[] {
  const faults: string[] = [];
  const said = String(stripTokens(text));
  if (!said.trim()) return ['empty'];
  const before = typeof source === 'string' ? String(stripTokens(source)) : '';
  for (const h of gate.held) if (h.card !== card && h.forms.some((f) => f.test(said)) && !h.forms.some((f) => f.test(before))) faults.push('held back');
  if (gate.heldAlone) return faults;
  if (FENCE_MARK.test(said)) faults.push('fence');
  for (const { name, word } of gate.names) if (word.test(before) && !word.test(said)) faults.push(`name lost: ${name}`);
  const had = numbersIn(before);
  const has = numbersIn(said);
  const now = new Set([...has.figures, ...has.words]);
  for (const n of had.figures) if (!now.has(n)) faults.push(`number lost: ${n}`);
  for (const n of had.words) if (n > 1 && !now.has(n)) faults.push(`number lost: ${n}`);
  const known = (n: number) => gate.numbers.has(n) || had.figures.has(n) || had.words.has(n);
  for (const n of has.figures) if (!known(n)) faults.push(`number brought in: ${n}`);
  for (const n of has.words) if (n > SMALL_COUNT && !known(n)) faults.push(`number brought in: ${n}`);
  for (const name of scanProseForInvention([said], gate.canon, `${gate.told}\n${before}`).samples) faults.push(`name brought in: ${name}`);
  if (before.startsWith(NOT_VIABLE) !== said.includes('NOT VIABLE')) faults.push('verdict changed');
  return faults;
}
