// deno-lint-ignore-file no-explicit-any -- a settlement and the database client are untyped here, as in index.ts
/**
 * generate-narrative/enhancePlan.ts: THE CALLS OF AN ENHANCEMENT.
 *
 * One run is: the thesis (the opening account); then, side by side, the texts its maker could have written by hand, page by page in as few calls as
 * hold them, and two calls for the notes and lists that have a place of their own; then the last reading, a slice of the lines to a call. This module says which calls a settlement asks
 * for, builds each prompt, reads each answer line by line through the gate, and takes the corrections of the last reading. The quote, the price at the
 * press and the run all stand on `planEnhancement`, so what is priced is what is sent.
 *
 * WHICH TEXTS: every one its maker can write by hand, and no other (_shared/enhancedWordsBundle.js, the page's own table). Each is written from the words
 * that are printed there now, and is named by its number in the run.
 *
 * Pure: no clock, no network, no database.
 */
import { CACHE_BREAKPOINT } from './promptCache.ts';
import { getByPath, isEmptyPayload, safeJsonParse } from './jsonUtils.ts';
import { stripTokens, wrapEntityRefsInProse } from './entityRefWrapper.ts';
import { faultsOf, type Gate, type Held, makeGate, namesOfRecord, NOTHING_HELD, plainName } from './lineGate.ts';
import {
  type AskedText, buildLastReadingPrompt, buildPartsPrompt, buildTextsPrompt, buildThesisPrompt, type Earlier, REFINEMENT_PASSES, TEXT_IS, textsOfAnswer,
} from './prompts.ts';
import type { PassContext, ReadLine } from './prompts.ts';
import { scrubRegister } from './register.ts';
import { LETTERS_PER_TOKEN, type PlannedCall } from '../_shared/enhancePrice.ts';
import { asLaid, makerTexts, partAt, PERSON_LINES, takenOver, withEnhancedWords } from '../_shared/enhancedWordsBundle.js';

/** The parts that have a place of their own in an enhancement, as the two calls that write them take them. */
const NOTE_CALLS = [['tabNotes', 'identityMarkers'], ['dmCompass', 'frictionPoints', 'connectionsMap']] as const;
export const NOTE_PARTS = NOTE_CALLS.flat();
/**
 * The most letters of standing text one call writes anew. The trial set it: at the dearest choice such a call thinks and writes some 4,000 tokens, so it is
 * done in 70 seconds even where the model writes no more than sixty a second. Fewer letters, and the writer sees too few neighbours.
 */
const CALL_LETTERS = 3_200;
/** The most texts one call of the last reading holds against the record, for the same reason. */
const READ_AT_ONCE = 150;

/** The limit of the text the opening account may write, in tokens: a quarter more than the longest of the trial, for without it there is no run. */
export const THESIS_TEXT_TOKENS = 300;
/** Tokens of an answer's line beside its text: its number and the marks around it. */
const LINE_TOKENS = 14;
/** The DM's field, and the longest chronicle digest the handler lets through: both are always counted whole. */
const GUIDANCE_LETTERS = 4_000;
const FULL_CHRONICLE = {
  items: Array.from({ length: 12 }, () => ({ when: 'w'.repeat(40), what: 'x'.repeat(200), detail: 'd'.repeat(400), source: 's'.repeat(20), party: false })),
};
/** The thesis is not written yet when a run is priced: it is counted at the most its limit lets it be. */
const THESIS_LETTERS = Math.ceil(THESIS_TEXT_TOKENS * LETTERS_PER_TOKEN * 1.5);

type Field = Array<string | number>;
/** One text of the run: `was` the record's words, `words` those that are printed there now, `card` the card it stands on, if on one. */
export type Text = { n: number; part: string; field: Field; page: string; kind: string; was: string; words: string; own: boolean; card?: string; about: string; is: string; gm: boolean };
export type AskedPart = { key: string; payload: unknown };
/** An earlier enhancement of the same settlement, as enhancement_to_continue (271) hands it out. */
export type ToContinue = { data?: any; narration?: any; changes?: Array<{ at?: string; acts?: any[] | null; own?: any[] | null } | null> };
export type EnhancementInput = {
  settlement: any;
  /** The row's `dossier_edits`: the maker's own words. */
  edits?: unknown;
  summary: Record<string, unknown>;
  dynamicPreservation: string;
  pinnedNpcIds?: string[];
  held?: Held;
  continues?: ToContinue | null;
};

const rows = (v: unknown): any[] => (Array.isArray(v) ? v : []);
const nameOf = (x: any) => (typeof x?.faction === 'string' && x.faction) || (typeof x?.name === 'string' && x.name) || undefined;
const said = (parts: unknown[]) => parts.filter((x) => typeof x === 'string' && x.trim()).join(', ');

// ── The texts of a settlement ───────────────────────────────────────────────

const FOUNDING: Record<string, string> = { reason: 'why it was founded', foundedBy: 'who founded it', initialChallenge: 'its first trial', overcoming: 'how it came through', stressNote: 'what the founding left behind' };
const LEADS = new Map<string, string>(PERSON_LINES.map((l: { field: Field; lead: string }) => [l.field.join('.'), l.lead]));

/**
 * The kinds of text the maker alone reads (the owner's rule of 2026-12-26): a person's lines, who is tied to whom or at odds with whom, what threatens, what
 * an event left behind, and every hook. Every other text is read by the players too, but on a card its maker has closed.
 */
const GM_KINDS = new Set(['person', 'tie', 'powerTie', 'quarrel', 'recentConflict', 'tension', 'defenseHook', 'outlookHook']);
const GM_FIELDS = new Set(['plotHooks', 'lastingEffects', 'stressNote']);

/** What a text is about, and what it is, as the writer is told it. */
function toldOf(settlement: any, part: string, field: Field, kind: string): { about: string; is: string } {
  const card: any = partAt(settlement, part)?.part;
  const key = String(field[0]);
  const is = TEXT_IS[kind] ?? 'a text of the dossier';
  switch (kind) {
    case 'founding': return { about: 'the founding', is: FOUNDING[key] ?? is };
    case 'event': return { about: said([card?.name, Number.isFinite(card?.yearsAgo) ? `${card.yearsAgo} years ago` : '']), is: key === 'plotHooks' ? 'a plot hook of it' : key === 'lastingEffects' ? 'what is left of it today' : 'what happened' };
    case 'tension': return { about: said([card?.name, String(card?.type ?? '').replace(/_/g, ' '), rows(card?.factions).filter((x) => typeof x === 'string').join(' against ')]), is: key === 'plotHooks' ? 'a plot hook of it' : is };
    case 'power': return { about: said([nameOf(card), card?.isGoverning ? 'who govern' : '', Number.isFinite(card?.power) ? `${card.power} parts of the power in a hundred` : '']), is };
    case 'powerTie': return { about: said([rows(card?.pair).join(' and '), card?.type]), is };
    case 'quarrel': return { about: `${rows(card?.parties).filter((x) => typeof x === 'string').join(' and ')}: ${card?.issue ?? ''}`, is: key === 'plotHooks' ? 'a plot hook of it' : 'what is at stake' };
    case 'crimePattern': return { about: String(card?.type ?? ''), is };
    case 'income': return { about: said([card?.source, Number.isFinite(card?.percentage) ? `${card.percentage}%` : '']), is };
    case 'person': return { about: said([card?.name, card?.role]), is: `${LEADS.get(field.join('.')) ?? 'a line'}, on their card` };
    case 'tie': return { about: said([`${card?.npc1Name ?? ''} and ${card?.npc2Name ?? ''}`, card?.typeName ?? card?.type]), is: key === 'tension' ? 'what strains it' : is };
    default: return { about: 'the settlement', is };
  }
}

/** Every text of the run, numbered in the order of the dossier. A person whom the maker has pinned keeps their lines. */
export function textsOf(run: EnhancementInput): Text[] {
  const pinned = new Set((run.pinnedNpcIds ?? []).map((id) => `card:npc:${id}`));
  const held = run.held ?? NOTHING_HELD;
  const cards = new Set(held.cards.map((h) => h.card));
  const alone = new Set(held.texts);
  return makerTexts(run.settlement, run.edits).filter((t: any) => !pinned.has(t.part)).map((t: any, i: number) => {
    const card = t.part.startsWith('card:') ? t.part.slice(5) : undefined;
    // an item's row of the table is its list, without the mark
    const row = t.part.startsWith('item:') ? t.part.slice(0, -9) : t.part;
    return { ...t, n: i + 1, ...(card ? { card } : null), ...toldOf(run.settlement, t.part, t.field, t.kind),
      gm: GM_KINDS.has(t.kind) || GM_FIELDS.has(String(t.field[0])) || (!!card && cards.has(card)) || alone.has(row) };
  });
}

/** The texts put together for the writer: pages kept whole where they fit, neighbours beside each other, a person or a tie never cut in two. */
export function callsOf(texts: Text[]): Text[][] {
  const out: Text[][] = [];
  let open: Text[] = [], letters = 0;
  const close = () => { if (open.length) out.push(open); open = []; letters = 0; };
  for (let i = 0; i < texts.length;) {
    let j = i;
    while (j < texts.length && texts[j].part === texts[i].part) j++;
    const one = texts.slice(i, j);
    const size = one.reduce((sum, t) => sum + t.words.length, 0);
    if (open.length && letters + size > CALL_LETTERS) close();
    open.push(...one);
    letters += size;
    i = j;
  }
  close();
  return out;
}

/** The texts as the last reading takes them: in the order of the dossier, in slices of about the same size. There is always one, for the account and the notes. */
export function readingsOf(texts: Text[]): Text[][] {
  const many = Math.max(1, Math.ceil(texts.length / READ_AT_ONCE));
  return Array.from({ length: many }, (_, i) => texts.slice(Math.round(i * texts.length / many), Math.round((i + 1) * texts.length / many)));
}

/** The most tokens a text is counted at: longer by a third, a text of a few words up to a short sentence. The trial's texts came to three quarters of it. */
const roomOf = (t: Text) => Math.ceil(Math.max(t.words.length * 1.33, t.words.length + 45) / LETTERS_PER_TOKEN) + LINE_TOKENS;
/** Longer than this is no text for that place, whatever it says. */
const TOO_LONG = (words: string) => Math.max(words.length * 2.4, words.length + 160);
export const textsTokens = (texts: Text[]): number => texts.reduce((sum, t) => sum + roomOf(t), 0);

// ── An enhancement that goes on from an earlier one ─────────────────────────

const placeOf = (part: string, field: Field) => `${part}|${field.join('|')}`;
/** Whose changes a telling can speak of: what was shared, noted down or kept is none of the settlement's life. */
const NOT_TOLD = new Set(['eye', 'share', 'way', 'switch', 'field', 'cover', 'link', 'snapshot', 'version', 'narration', 'notes', 'rumour', 'words', 'campaign']);
const DONE: Record<string, string> = { add: 'new', remove: 'gone', change: 'changed', rename: 'renamed', choose: 'chosen', restore: 'back' };

/** The log of changes in plain lines, the oldest first: what was done, to what, and what stood there before. */
export function changesOf(changes: ToContinue['changes']): string[] {
  const out: string[] = [];
  const cut = (v: unknown) => String(stripTokens(String(v ?? ''))).replace(/\s+/g, ' ').trim().slice(0, 240);
  for (const c of rows(changes)) {
    const day = cut(c?.at).slice(0, 10);
    for (const a of rows(c?.acts)) {
      if (!a || NOT_TOLD.has(a.of) || !DONE[a.act]) continue;
      out.push(`${day}: ${cut(a.of)} ${DONE[a.act]}: ${cut(a.name)}${a.other ? ` and ${cut(a.other)}` : ''}${a.was ? ` (before: ${cut(a.was)})` : ''}`);
    }
    for (const l of rows(c?.own)) if (l?.was || l?.now) out.push(`${day}: ${[l.name, l.label].map(cut).filter(Boolean).join(', ')}: ${cut(l.now) || 'nothing'}${l.was ? ` (before: ${cut(l.was)})` : ''}`);
  }
  return [...new Set(out)].slice(-60);
}

type Before = { earlier: Earlier; texts: Map<string, { earlier?: string; then?: string }> };
/** What the earlier enhancement said, at each place of today's texts, and the record's words of then where they were others. */
export function earlierOf(continues: ToContinue | null | undefined, texts: Text[]): Before | null {
  if (!continues) return null;
  const told = continues.narration ?? {};
  const wrote = new Map<string, any>(rows(told.enhancement?.words).filter((w) => typeof w?.part === 'string' && Array.isArray(w.field)).map((w) => [placeOf(w.part, w.field), w]));
  const stood = new Map<string, string>(makerTexts(continues.data ?? {}, []).map((t: any) => [placeOf(t.part, t.field), t.was]));
  const at = new Map<string, { earlier?: string; then?: string }>();
  for (const t of texts) {
    const place = placeOf(t.part, t.field);
    const earlier = wrote.get(place)?.text;
    const then = stood.get(place);
    if (typeof earlier !== 'string' && (then === undefined || then === t.was)) continue;
    at.set(place, { ...(typeof earlier === 'string' ? { earlier } : null), ...(then !== undefined && then !== t.was ? { then } : null) });
  }
  const notes = Object.fromEntries(Object.entries(told.aiSettlement?.narrativeNotes ?? {}).filter(([, v]) => typeof v === 'string').map(([k, v]) => [k, String(stripTokens(v as string))]));
  return { earlier: { opening: String(stripTokens(String(told.aiSettlement?.thesis ?? ''))), notes, changes: changesOf(continues.changes) }, texts: at };
}

// ── The prompts ─────────────────────────────────────────────────────────────

/** Who is held back, by name, as every writer is told it. */
const heldNames = (held?: Held) => [...new Set((held ?? NOTHING_HELD).cards.map((h) => h.name))];

const sharedOf = (run: EnhancementInput, before: Before | null) => ({ preservation: run.dynamicPreservation, held: heldNames(run.held), earlier: before?.earlier ?? null });

export function thesisPrompt(run: EnhancementInput, plan: { before: Before | null }, guidance: string, chronicle: Record<string, unknown> | null): string {
  return buildThesisPrompt(run.summary, guidance, chronicle, sharedOf(run, plan.before));
}

export function textsPrompt(texts: Text[], thesis: string, run: EnhancementInput, before: Before | null, guidance: string): string {
  const asked = texts.map((t): AskedText => ({
    n: t.n, about: t.about, is: t.is, text: t.words, ...(t.own ? { dms: true as const } : null), ...(t.gm ? { gm: true as const } : null), ...before?.texts.get(placeOf(t.part, t.field)),
  }));
  return buildTextsPrompt(asked, thesis, run.summary, guidance, sharedOf(run, before));
}

export function notesPrompt(parts: AskedPart[], thesis: string, run: EnhancementInput, before: Before | null, guidance: string): string {
  return buildPartsPrompt(parts.map((p) => ({ ...p, instruction: REFINEMENT_PASSES[p.key].instruction })), thesis, run.summary, guidance, sharedOf(run, before));
}

/** The notes and lists this settlement can have. One that cannot be read stays out. */
export function askedNotes(settlement: any, ctx: PassContext): AskedPart[] {
  return NOTE_PARTS.flatMap((key) => {
    try {
      const payload = REFINEMENT_PASSES[key].extract(settlement, ctx);
      return isEmptyPayload(payload) ? [] : [{ key, payload }];
    } catch { return []; }
  });
}
/** The notes as their calls take them; one that has nothing to write is not made. */
export const noteCallsOf = (notes: AskedPart[]): AskedPart[][] => NOTE_CALLS.map((keys) => notes.filter((p) => (keys as readonly string[]).includes(p.key))).filter((c) => c.length > 0);
/** The most the notes of a call may write: the fullest of the trial's came to a little over half of what each part may write by itself, and a tenth more is left. */
export const notesTokens = (parts: AskedPart[]): number => Math.ceil(parts.reduce((sum, p) => sum + REFINEMENT_PASSES[p.key].max_tokens, 0) * 0.62);

// ── The answers ─────────────────────────────────────────────────────────────

export type Refused = Array<{ address: string; faults: string[] }>;
/** The new text of each text that has one, by its number. */
export type Written = Map<number, string>;

/** A writer's words as they would be laid: scrubbed as the page scrubs, no marks, plain letters. Null where they are no text for that place. */
const cleaned = (text: string): string | null => asLaid(String(stripTokens(scrubRegister(text))).replace(/\s+/g, ' ').trim());

/** What is wrong with `text` in the place of `t`. The names and numbers it must hold are those of the words it is written from. */
function wrongWith(gate: Gate, t: Text, text: string | null): string[] {
  if (!text) return ['empty'];
  return [...(text.length > TOO_LONG(t.words) ? ['too long'] : []), ...faultsOf(gate, text, t.words, t.card)];
}

/** One call's answer, line by line; `absent`: the texts it says nothing of. Throws where nothing of it could be read, or every line was refused: that part has failed. */
export function takeTexts(answer: string, asked: Text[], gate: Gate, written: Written): { taken: number; kept: number; refused: Refused; absent: Text[] } {
  const lines = textsOfAnswer(answer);
  const refused: Refused = [];
  const absent: Text[] = [];
  let taken = 0, kept = 0;
  for (const t of asked) {
    const text = lines.get(t.n);
    if (text === undefined) { absent.push(t); continue; } // it did not come
    const clean = text === null ? null : cleaned(text);
    if (text === null || clean === t.words) { kept += 1; continue; } // it could not be bettered
    const faults = wrongWith(gate, t, clean);
    if (faults.length) refused.push({ address: placeOf(t.part, t.field), faults }); else { written.set(t.n, clean!); taken += 1; }
  }
  if (taken + kept === 0) throw new Error(refused.length ? `every text was refused: ${refused[0].faults.join('; ')}` : 'nothing of the answer could be read');
  return { taken, kept, refused, absent };
}

const NOTE_HOME: Record<string, string> = { identityMarkers: 'identityMarkers', frictionPoints: 'frictionPoints', connectionsMap: 'connectionsMap', dmCompass: 'dmCompass', tabNotes: 'narrativeNotes' };
export type Notes = Record<string, any>;

/** The lines of the notes, each by its address. */
export function noteLines(notes: Notes): Array<ReadLine & { part: string }> {
  const out: Array<ReadLine & { part: string }> = [];
  const at = (part: string, address: string, of?: string) => {
    const text = getByPath(notes, address);
    if (typeof text === 'string' && text.trim()) out.push({ part, address, ...(of ? { of } : null), text });
  };
  at('thesis', 'thesis', 'the opening account');
  rows(notes?.identityMarkers).forEach((_, i) => at('identityMarkers', `identityMarkers.${i}`));
  rows(notes?.frictionPoints).forEach((x, i) => at('frictionPoints', `frictionPoints.${i}.what`, x?.who));
  rows(notes?.connectionsMap).forEach((x, i) => at('connectionsMap', `connectionsMap.${i}.nature`, `${x?.from} to ${x?.to}`));
  for (const k of ['hooks', 'redFlags']) rows(notes?.dmCompass?.[k]).forEach((_, i) => at('dmCompass', `dmCompass.${k}.${i}`));
  at('dmCompass', 'dmCompass.twist');
  for (const k of Object.keys(notes?.narrativeNotes ?? {})) if (/^\w+$/.test(k)) at('tabNotes', `narrativeNotes.${k}`, `the note at the head of the page ${k}`);
  return out;
}

/** One part of the notes, laid beside the others: a line the gate refuses is left out. Throws where nothing of it could be taken. */
export function takeNotes(key: string, answer: string | undefined, notes: Notes, gate: Gate): { taken: number; refused: Refused } {
  if (!answer) throw new Error('the part did not come');
  const scratch: Notes = {};
  REFINEMENT_PASSES[key].apply(scratch, scrubRegister(safeJsonParse(answer)));
  const refused: Refused = [];
  const bad = new Set<string>();
  let taken = 0;
  for (const l of noteLines(scratch).filter((x) => x.part === key)) {
    const faults = [...faultsOf(gate, l.text), ...strangersIn(key, getByPath(scratch, l.address.replace(/\.[^.]+$/, '')), gate)];
    if (faults.length) { bad.add(l.address); refused.push({ address: l.address, faults }); } else taken += 1;
  }
  const kept = (list: unknown, path: string, tail = '') => rows(list).filter((_, i) => !bad.has(`${path}.${i}${tail}`));
  if (key === 'identityMarkers') scratch.identityMarkers = kept(scratch.identityMarkers, 'identityMarkers');
  else if (key === 'frictionPoints') scratch.frictionPoints = kept(scratch.frictionPoints, 'frictionPoints', '.what');
  else if (key === 'connectionsMap') scratch.connectionsMap = kept(scratch.connectionsMap, 'connectionsMap', '.nature');
  else if (key === 'tabNotes') for (const a of bad) delete scratch.narrativeNotes[a.split('.')[1]];
  else if (scratch.dmCompass) {
    const c = scratch.dmCompass;
    scratch.dmCompass = { hooks: kept(c.hooks, 'dmCompass.hooks'), redFlags: kept(c.redFlags, 'dmCompass.redFlags'), twist: bad.has('dmCompass.twist') ? '' : c.twist };
  }
  if (taken === 0) throw new Error(refused.length ? `every line was refused: ${refused[0].faults.join('; ')}` : 'nothing of the answer could be read');
  notes[NOTE_HOME[key]] = scratch[NOTE_HOME[key]];
  return { taken, refused };
}

const NOBODY = 'nobody of the record';
/** A quarrel and a tie are between parties of the record: what is wrong with the parties of this row, if anything. */
function strangersIn(key: string, row: any, gate: Gate): string[] {
  if (key === 'connectionsMap') {
    const known = (name: string) => [name, plainName(name)].some((n) => gate.canon.has(n.toLowerCase()));
    const ends = [row?.from, row?.to, ...(row?.via ? [row.via] : [])];
    return [...(ends.every((n) => typeof n === 'string' && known(n)) ? [] : [NOBODY]), ...ends.flatMap((n) => (typeof n === 'string' ? faultsOf(gate, n).filter((f) => f === 'held back') : []))];
  }
  if (key !== 'frictionPoints') return [];
  return [...faultsOf(gate, row.who), ...(gate.names.some(({ word }) => word.test(row.who)) ? [] : [NOBODY])];
}

/** A text that is new altogether, read sentence by sentence: one the gate refuses is left out. */
export function takeSentences(text: string, gate: Gate): { text: string; refused: string[] } {
  const refused: string[] = [];
  const kept = text.split(/(?<=[.!?]["'”’]?)\s+/).filter((sentence) => {
    const faults = faultsOf(gate, sentence);
    refused.push(...faults);
    return faults.length === 0;
  });
  return { text: kept.join(' '), refused };
}
/** The opening account. Throws where no sentence of it is left: without it there is no run. */
export function takeThesis(text: string, gate: Gate): { thesis: string; refused: string[] } {
  const { text: thesis, refused } = takeSentences(scrubRegister(text), gate);
  if (!thesis.trim()) throw new Error(`the thesis was refused: ${refused.join('; ')}`);
  return { thesis, refused };
}

// ── The record and the last reading ─────────────────────────────────────────

/** What the last reading is given as the record: the run's own context, and the rolls the context cuts short. */
export function factsOf(settlement: any, summary: Record<string, unknown>): Record<string, unknown> {
  const s = settlement ?? {};
  const e = s.economicState ?? {};
  return {
    ...summary,
    ageInYears: s.history?.founding?.age ?? s.history?.age,
    people: rows(s.npcs).slice(0, 100).map((n) => [n?.name, n?.role].filter(Boolean).join(', ')),
    powers: rows(s.powerStructure?.factions).slice(0, 12).map((f) => ({ name: nameOf(f), share: f?.power, governs: !!f?.isGoverning })),
    houses: rows(s.institutions).slice(0, 80).map((i) => i?.name),
    events: rows(s.history?.historicalEvents).slice(0, 12).map((h) => ({ name: h?.name, yearsAgo: h?.yearsAgo })),
    exports: rows(e.primaryExports).slice(0, 12),
    imports: rows(e.primaryImports).slice(0, 14),
    income: rows(e.incomeSources).slice(0, 8).map((x) => `${x?.source}: ${x?.percentage}%`),
  };
}

/** Texts no maker writes by hand, which the run leaves as they are and the new ones must stand beside. */
function standingOf(s: any): ReadLine[] {
  const out: ReadLine[] = [];
  const at = (address: string, of?: string) => {
    const text = getByPath(s, address);
    if (typeof text === 'string' && text.trim()) out.push({ address, ...(of ? { of } : null), text: String(stripTokens(text)) });
  };
  const stress = Array.isArray(s?.stress) ? s.stress.map((t: any, i: number) => [t, `stress.${i}`]) : [[s?.stress, 'stress']];
  for (const [t, path] of stress) for (const k of ['summary', 'crisisHook']) at(`${path}.${k}`, t?.label);
  at('economicViability.summary', 'the outlook');
  at('economicState.safetyProfile.economicDragDesc', 'what crime costs');
  return out;
}

const numbered = (t: Text, text: string): ReadLine => ({ address: `t${t.n}`, of: said([t.about, t.is]), ...(t.gm ? { gm: true as const } : null), text });
/** Tokens of corrections: a fixed room, and more where there is more to read. */
export const readingTokens = (texts: Text[]) => Math.max(1_500, texts.length * 10);

/** Of the account and the notes, those the players read too. */
const OPEN_NOTES = new Set(['thesis', 'identityMarkers']);

/** The last reading, one call of it: `texts` as they stand, and the account and the notes where they are handed over. */
export function readingPrompt(run: EnhancementInput, plan: { facts: Record<string, unknown> }, texts: Text[], written: Written, notes: Notes | null, guidance: string): { prompt: string; addresses: Set<string> } {
  const lines: ReadLine[] = [
    ...noteLines(notes ?? {}).map(({ part, text, ...l }) => ({ ...l, ...(OPEN_NOTES.has(part) ? null : { gm: true as const }), text: String(stripTokens(text)) })),
    ...texts.map((t) => numbered(t, written.get(t.n) ?? t.words)),
  ];
  return { prompt: buildLastReadingPrompt(plan.facts, lines, standingOf(run.settlement), guidance, heldNames(run.held)), addresses: new Set(lines.map((l) => l.address)) };
}

/**
 * Lays the corrections: only at an address that was read, and only through the gate. A line that told what the players may not read, and whose
 * correction may not stand either, does not stand as it is: a text goes back to the words before the run, a marker goes.
 */
export function takeCorrections(answer: string, plan: EnhancementPlan, written: Written, notes: Notes, gate: Gate, addresses: Set<string>): { taken: number; refused: Refused } {
  const refused: Refused = [];
  let taken = 0;
  const gone = new Set<string>();
  for (const c of rows(safeJsonParse(answer)?.corrections).slice(0, 200)) {
    if (typeof c?.address !== 'string' || typeof c.text !== 'string' || !addresses.has(c.address)) {
      refused.push({ address: String(c?.address).slice(0, 80), faults: ['no such line'] });
      continue;
    }
    const n = /^t(\d+)$/.exec(c.address);
    if (n) {
      const t = plan.texts[Number(n[1]) - 1];
      const text = cleaned(c.text);
      const faults = wrongWith(gate, t, text);
      if (!faults.length) { written.set(t.n, text!); taken += 1; continue; }
      if (c.told === true && !t.gm) written.delete(t.n);
      refused.push({ address: placeOf(t.part, t.field), faults });
      continue;
    }
    const text = scrubRegister(c.text);
    const faults = faultsOf(gate, text);
    const keys = c.address.split('.');
    const home = keys.length > 1 ? getByPath(notes, keys.slice(0, -1).join('.')) : notes;
    if (!faults.length && home && typeof home[keys.at(-1)!] === 'string') { home[keys.at(-1)!] = text; taken += 1; continue; }
    if (c.told === true && keys[0] === 'identityMarkers') gone.add(c.address);
    refused.push({ address: c.address, faults });
  }
  if (gone.size) notes.identityMarkers = rows(notes.identityMarkers).filter((_, i) => !gone.has(`identityMarkers.${i}`));
  return { taken, refused };
}

// ── The settlement with its new words ───────────────────────────────────────

/** `aiSettlement` and what the page keeps beside it: the settlement as it was sent, every new text in every home of its part, and the notes. */
export function finished(run: EnhancementInput, plan: EnhancementPlan, written: Written, notes: Notes): { result: any; words: Array<{ part: string; field: Field; was: string; text: string }>; over: unknown[] } {
  const words = plan.texts.flatMap((t) => { const text = written.get(t.n); return text === undefined || text === t.was ? [] : [{ part: t.part, field: t.field, was: t.was, text }]; });
  const { publicProse: _stamped, ...record } = run.settlement;
  const result: any = { ...withEnhancedWords(record, words), ...notes };
  // names become links in the account and the notes alone: every other text is plain words, as an entry of the maker's is
  const linked = wrapEntityRefsInProse(structuredClone({ ...result, npcs: rows(result.npcs).map((n) => ({ ...n, goal: undefined, secret: undefined })) }));
  if (linked?.thesis) result.thesis = linked.thesis;
  if (linked?.narrativeNotes) result.narrativeNotes = linked.narrativeNotes;
  return { result, words, over: takenOver(run.edits, words) };
}

// ── The plan and its price ──────────────────────────────────────────────────

export type EnhancementPlan = {
  texts: Text[];
  /** The texts each call writes. */
  pages: Text[][];
  /** The texts each call of the last reading reads; the first reads the account and the notes as well. */
  readings: Text[][];
  notes: AskedPart[];
  before: Before | null;
  facts: Record<string, unknown>;
  calls: PlannedCall[];
  longestPrompt: number;
};

/** The calls of a run on this settlement, priced with a full field and a full chronicle, so that neither moves the price. */
export function planEnhancement(run: EnhancementInput): EnhancementPlan {
  const guidance = 'g'.repeat(GUIDANCE_LETTERS);
  const thesis = 't'.repeat(THESIS_LETTERS);
  const texts = textsOf(run);
  const pages = callsOf(texts);
  const readings = readingsOf(texts);
  const notes = askedNotes(run.settlement, { pinnedNpcIds: run.pinnedNpcIds ?? [] });
  const before = earlierOf(run.continues, texts);
  const facts = factsOf(run.settlement, run.summary);
  // The first call is answered before any other goes out, so it alone writes the head they all begin with, and the others read it.
  const opening = thesisPrompt(run, { before }, guidance, FULL_CHRONICLE);
  const head = opening.indexOf(CACHE_BREAKPOINT);
  const calls: PlannedCall[] = [
    { kind: 'thesis', letters: opening.length, writtenLetters: head, textTokens: THESIS_TEXT_TOKENS },
    ...pages.map((p): PlannedCall => ({ kind: 'texts', letters: textsPrompt(p, thesis, run, before, guidance).length, readLetters: head, textTokens: textsTokens(p) })),
    ...noteCallsOf(notes).map((c): PlannedCall => ({ kind: 'notes', letters: notesPrompt(c, thesis, run, before, guidance).length, readLetters: head, textTokens: notesTokens(c) })),
  ];
  // The last reading reads every text once: at the most each may be written to, beside its number and what it is about.
  calls.push(...readings.map((slice, i): PlannedCall => ({
    kind: 'reading',
    letters: buildLastReadingPrompt(facts, slice.map((t) => numbered(t, '')), standingOf(run.settlement), guidance, heldNames(run.held)).length,
    promptTokens: textsTokens(slice) + (i === 0 ? THESIS_TEXT_TOKENS + notesTokens(notes) : 0),
    textTokens: readingTokens(slice),
  })));
  return { texts, pages, readings, notes, before, facts, calls, longestPrompt: Math.max(...calls.map((c) => c.letters + (c.promptTokens ?? 0) * LETTERS_PER_TOKEN)) };
}

/** The gate of a run: what the writers were shown is what they may name and count, and what is held back is named by nobody else's text. What has
 * changed since an earlier telling may be named too, without the days of the log, and never what is gone: nobody can say any more whether it was held back. */
export function gateOf(run: EnhancementInput, plan: EnhancementPlan, guidance: string): Gate {
  const shown = JSON.stringify([plan.facts, plan.texts.map((t) => [t.about, t.words]), plan.notes.map((p) => p.payload), namesOfRecord(run.settlement),
    (plan.before?.earlier.changes ?? []).filter((c) => !/^\S+: \S+ gone: /.test(c)).map((c) => c.replace(/^\S+: /, ''))]);
  return makeGate(run.settlement, shown, guidance, run.held ?? NOTHING_HELD);
}
