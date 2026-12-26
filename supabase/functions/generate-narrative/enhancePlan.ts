// deno-lint-ignore-file no-explicit-any -- a settlement and the database client are untyped here, as in index.ts
/**
 * generate-narrative/enhancePlan.ts: THE CALLS OF AN ENHANCEMENT.
 *
 * One run is: the thesis; then the parts, put together in a few calls that go out side by side and share one grounding;
 * then the last reading. This module says which calls a settlement asks for, builds each prompt, reads each answer line by
 * line through the gate, and takes the corrections of the last reading. The quote, the price at the press and the run all
 * stand on `planEnhancement`, so what is priced is what is sent.
 *
 * Pure: no clock, no network, no database.
 */
import { deepClone, getByPath, isEmptyPayload, safeJsonParse } from './jsonUtils.ts';
import { stripTokens } from './entityRefWrapper.ts';
import { faultsOf, type Gate, makeGate, namesOfRecord, plainName } from './lineGate.ts';
import {
  buildLastReadingPrompt, buildPartsPrompt, buildThesisPrompt, REFINEMENT_PASSES,
} from './prompts.ts';
import type { PassContext, ReadLine } from './prompts.ts';
import { LETTERS_PER_TOKEN, type PlannedCall } from '../_shared/enhancePrice.ts';

/** Which parts one call writes together: what belongs together is written by one hand. */
export const PART_GROUPS: ReadonlyArray<readonly string[]> = [
  ['opening', 'history'],
  ['stressors', 'factions', 'conflicts'],
  ['institutions', 'safety', 'coherenceNotes'],
  ['npcs', 'frictionPoints', 'connectionsMap'],
  ['tabNotes', 'dmCompass', 'identityMarkers'],
];

/** The limits of the text the two other calls may write, in tokens. */
export const THESIS_TEXT_TOKENS = 600;
export const READING_TEXT_TOKENS = 2_000;
/** The DM's field, and the longest chronicle digest the handler lets through: both are always counted whole. */
const GUIDANCE_LETTERS = 4_000;
const FULL_CHRONICLE = {
  items: Array.from({ length: 12 }, () => ({ when: 'w'.repeat(40), what: 'x'.repeat(200), detail: 'd'.repeat(400), source: 's'.repeat(20), party: false })),
};
/** The thesis is not written yet when a run is priced: it is counted at the most its limit lets it be. */
const THESIS_LETTERS = Math.ceil(THESIS_TEXT_TOKENS * LETTERS_PER_TOKEN * 1.5);

export type AskedPart = { key: string; payload: unknown };
export type EnhancementInput = {
  settlement: any;
  summary: Record<string, unknown>;
  dynamicPreservation: string;
  pinnedNpcIds?: string[];
};

/** The groups this settlement asks for, each with the parts that have something to refine. A part that cannot be read stays out. */
export function askedGroups(settlement: any, ctx: PassContext): AskedPart[][] {
  return PART_GROUPS.map((group) => group.flatMap((key) => {
    try {
      const payload = REFINEMENT_PASSES[key].extract(settlement, ctx);
      return isEmptyPayload(payload) ? [] : [{ key, payload }];
    } catch { return []; }
  })).filter((group) => group.length > 0);
}

export function groupPrompt(group: AskedPart[], thesis: string, run: EnhancementInput, guidance: string): string {
  return buildPartsPrompt(
    group.map((p) => ({ ...p, instruction: REFINEMENT_PASSES[p.key].instruction })),
    thesis, run.summary, run.dynamicPreservation, guidance,
  );
}

const textTokensOf = (group: AskedPart[]) => group.reduce((sum, p) => sum + REFINEMENT_PASSES[p.key].max_tokens, 0);

// ── The lines of a settlement, by address ───────────────────────────────────

type Line = ReadLine & { part: string };
const rows = (v: unknown): any[] => (Array.isArray(v) ? v : []);
const nameOf = (x: any) => (typeof x?.faction === 'string' && x.faction) || (typeof x?.name === 'string' && x.name) || undefined;

/** Every line the parts write, with its address, in the order of the dossier. Lines that hold no text are left out. */
export function linesOf(s: any): Line[] {
  const out: Line[] = [];
  const at = (part: string, address: string, of?: string) => {
    const text = getByPath(s, address);
    if (typeof text === 'string' && text.trim()) out.push({ part, address, ...(of ? { of } : null), text });
  };
  at('thesis', 'thesis');
  at('opening', 'arrivalScene');
  at('opening', 'pressureSentence');
  if (Array.isArray(s?.settlementReason)) s.settlementReason.forEach((_: unknown, i: number) => at('opening', `settlementReason.${i}`));
  else at('opening', typeof s?.settlementReason === 'string' ? 'settlementReason' : 'settlementReason.primary');
  at('opening', 'history.historicalCharacter');
  at('opening', 'prominentRelationship.phrasing');
  for (const k of ['reason', 'initialChallenge', 'overcoming', 'stressNote', 'foundedBy']) at('history', `history.founding.${k}`, `the founding: ${k}`);
  rows(s?.history?.historicalEvents).forEach((e, i) => at('history', `history.historicalEvents.${i}.description`, [nameOf(e), Number.isFinite(e?.yearsAgo) ? `${e.yearsAgo} years ago` : ''].filter(Boolean).join(', ')));
  rows(s?.history?.currentTensions).forEach((_, i) => at('history', `history.currentTensions.${i}.description`));
  rows(s?.coherenceNotes).forEach((n, i) => at('coherenceNotes', typeof n === 'string' ? `coherenceNotes.${i}` : `coherenceNotes.${i}.note`));
  const stress = Array.isArray(s?.stress) ? s.stress.map((t: any, i: number) => [t, `stress.${i}`]) : [[s?.stress, 'stress']];
  for (const [t, path] of stress) for (const k of ['summary', 'crisisHook']) at('stressors', `${path}.${k}`, t?.label);
  rows(s?.powerStructure?.factions).forEach((f, i) => at('factions', `powerStructure.factions.${i}.desc`, nameOf(f)));
  rows(s?.powerStructure?.conflicts).forEach((c, i) => {
    const sides = rows(c?.factions ?? c?.parties).filter((x) => typeof x === 'string').join(' and ');
    for (const k of ['issue', 'stakes']) at('conflicts', `powerStructure.conflicts.${i}.${k}`, sides ? `${sides}: ${k}` : k);
  });
  at('conflicts', 'powerStructure.recentConflict');
  rows(s?.institutions).forEach((x, i) => at('institutions', `institutions.${i}.desc`, nameOf(x)));
  rows(s?.npcs).forEach((n, i) => {
    at('npcs', `npcs.${i}.goal.short`, `${nameOf(n)}: goal`);
    at('npcs', `npcs.${i}.secret.what`, `${nameOf(n)}: secret`);
  });
  at('safety', 'economicViability.summary');
  for (const k of ['guardEffectivenessDesc', 'safetyDesc', 'economicDragDesc']) at('safety', `economicState.safetyProfile.${k}`);
  rows(s?.economicState?.safetyProfile?.crimeTypes).forEach((c, i) => at('safety', `economicState.safetyProfile.crimeTypes.${i}.desc`, c?.type));
  rows(s?.identityMarkers).forEach((_, i) => at('identityMarkers', `identityMarkers.${i}`));
  rows(s?.frictionPoints).forEach((x, i) => at('frictionPoints', `frictionPoints.${i}.what`, x?.who));
  rows(s?.connectionsMap).forEach((x, i) => at('connectionsMap', `connectionsMap.${i}.nature`, `${x?.from} to ${x?.to}`));
  for (const k of ['hooks', 'redFlags']) rows(s?.dmCompass?.[k]).forEach((_, i) => at('dmCompass', `dmCompass.${k}.${i}`));
  at('dmCompass', 'dmCompass.twist');
  for (const k of Object.keys(s?.narrativeNotes ?? {})) if (/^\w+$/.test(k)) at('tabNotes', `narrativeNotes.${k}`, `the page ${k}`);
  return out;
}

/** Writes a line at an address that already holds a text; anywhere else, nothing. */
function setLine(s: any, address: string, text: string): boolean {
  const keys = address.split('.');
  const last = keys.pop()!;
  const home = keys.length ? getByPath(s, keys.join('.')) : s;
  if (!home || typeof home !== 'object' || !Object.hasOwn(home, last) || typeof home[last] !== 'string') return false;
  home[last] = text;
  return true;
}

// ── One part's answer ───────────────────────────────────────────────────────

/** The parts whose text exists only in an enhancement: a list whose refused lines are left out. */
const MADE_WHOLE: Record<string, string> = {
  identityMarkers: 'identityMarkers', frictionPoints: 'frictionPoints', connectionsMap: 'connectionsMap',
  dmCompass: 'dmCompass', tabNotes: 'narrativeNotes',
};

export type TakenPart = { taken: number; refused: Array<{ address: string; faults: string[] }> };

/**
 * One part's JSON, laid on the clone line by line. A line the gate refuses keeps its simulated text; one that has none is
 * left out. Throws where the answer is no JSON, or where nothing of it could be taken: that part has failed.
 */
export function takePart(key: string, answer: string | undefined, settlement: any, clone: any, gate: Gate): TakenPart {
  if (!answer) throw new Error('the part did not come');
  const spec = REFINEMENT_PASSES[key];
  const scratch = deepClone(settlement);
  const home = MADE_WHOLE[key];
  if (home) delete scratch[home];
  spec.apply(scratch, safeJsonParse(answer));
  const refused: TakenPart['refused'] = [];
  let taken = 0;
  const held = new Map(linesOf(settlement).map((l) => [l.address, l.text]));
  const lines = linesOf(scratch).filter((l) => l.part === key);
  if (home) {
    const bad = new Set<string>();
    for (const l of lines) {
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
      scratch.dmCompass = {
        hooks: kept(c.hooks, 'dmCompass.hooks'), redFlags: kept(c.redFlags, 'dmCompass.redFlags'),
        twist: bad.has('dmCompass.twist') ? '' : c.twist,
      };
    }
    if (taken > 0) clone[home] = scratch[home];
  } else {
    for (const l of lines) {
      const source = held.get(l.address);
      if (l.text === source) continue; // left as it was: by the writer's choice, or because it was not asked for
      const faults = faultsOf(gate, l.text, source);
      if (!faults.length && setLine(clone, l.address, l.text)) taken += 1;
      else refused.push({ address: l.address, faults });
    }
  }
  if (taken === 0) throw new Error(refused.length ? `every line was refused: ${refused[0].faults.join('; ')}` : 'nothing of the answer could be read');
  return { taken, refused };
}

const NOBODY = 'nobody of the record';
/** A quarrel and a tie are between parties of the record: what is wrong with the parties of this row, if anything. */
function strangersIn(key: string, row: any, gate: Gate): string[] {
  if (key === 'connectionsMap') {
    const known = (name: string) => [name, plainName(name)].some((n) => gate.canon.has(n.toLowerCase()));
    return [row?.from, row?.to, ...(row?.via ? [row.via] : [])].every((n) => typeof n === 'string' && known(n)) ? [] : [NOBODY];
  }
  if (key !== 'frictionPoints') return [];
  return [...faultsOf(gate, row.who), ...(gate.names.some(({ word }) => word.test(row.who)) ? [] : [NOBODY])];
}

/**
 * The thesis is new text, with no simulated one to fall back on: it is read sentence by sentence, and one the gate refuses is left out.
 * Throws where none is left: without a thesis there is no run.
 */
export function takeThesis(text: string, gate: Gate): { thesis: string; refused: string[] } {
  const refused: string[] = [];
  const kept = text.split(/(?<=[.!?]["'”’]?)\s+/).filter((sentence) => {
    const faults = faultsOf(gate, sentence);
    refused.push(...faults);
    return faults.length === 0;
  });
  if (!kept.length) throw new Error(`the thesis was refused: ${refused.join('; ')}`);
  return { thesis: kept.join(' '), refused };
}

// ── The record and the last reading ─────────────────────────────────────────

/** What the last reading is given as the record: the run's own context, and the rolls the context cuts short. */
export function factsOf(settlement: any, summary: Record<string, unknown>): Record<string, unknown> {
  const s = settlement ?? {};
  const e = s.economicState ?? {};
  return {
    ...summary,
    ageInYears: s.history?.founding?.age ?? s.history?.age,
    people: rows(s.npcs).slice(0, 40).map((n) => [n?.name, n?.role].filter(Boolean).join(', ')),
    powers: rows(s.powerStructure?.factions).slice(0, 12).map((f) => ({ name: nameOf(f), share: f?.power, governs: !!f?.isGoverning })),
    houses: rows(s.institutions).slice(0, 80).map((i) => i?.name),
    events: rows(s.history?.historicalEvents).slice(0, 12).map((h) => ({ name: h?.name, yearsAgo: h?.yearsAgo })),
    exports: rows(e.primaryExports).slice(0, 12),
    imports: rows(e.primaryImports).slice(0, 14),
    income: rows(e.incomeSources).slice(0, 8).map((x) => `${x?.source}: ${x?.percentage}%`),
  };
}

const plain = (l: Line): ReadLine => ({ address: l.address, ...(l.of ? { of: l.of } : null), text: String(stripTokens(l.text)) });

/** The last reading's prompt over the clone as it stands; the lines the run left alone stand beside, not to be corrected. */
export function readingPrompt(settlement: any, clone: any, facts: Record<string, unknown>, guidance: string, mostTextTokens: number): { prompt: string; addresses: Set<string> } {
  const held = new Map(linesOf(settlement).map((l) => [l.address, l.text]));
  const all = linesOf(clone);
  const standing = all.filter((l) => held.get(l.address) === l.text).map(plain);
  const lines: ReadLine[] = [];
  // What was priced is the most that is sent (the texts would have to be written to their very limits to reach it).
  let room = Math.floor(mostTextTokens * LETTERS_PER_TOKEN * 0.9);
  for (const l of all.filter((x) => held.get(x.address) !== x.text).map(plain)) {
    room -= JSON.stringify(l).length + 1;
    if (room < 0) break;
    lines.push(l);
  }
  return { prompt: buildLastReadingPrompt(facts, lines, standing, guidance), addresses: new Set(lines.map((l) => l.address)) };
}

/** Lays the corrections on the clone: only at an address that was read, and only through the gate. Returns how many were taken. */
export function takeCorrections(answer: string, settlement: any, clone: any, gate: Gate, addresses: Set<string>): TakenPart {
  const parsed = safeJsonParse(answer);
  const held = new Map(linesOf(settlement).map((l) => [l.address, l.text]));
  const refused: TakenPart['refused'] = [];
  let taken = 0;
  for (const c of rows(parsed?.corrections).slice(0, 200)) {
    if (typeof c?.address !== 'string' || typeof c.text !== 'string' || !addresses.has(c.address)) {
      refused.push({ address: String(c?.address).slice(0, 80), faults: ['no such line'] });
      continue;
    }
    const faults = faultsOf(gate, c.text, held.get(c.address));
    if (!faults.length && setLine(clone, c.address, c.text)) taken += 1;
    else refused.push({ address: c.address, faults });
  }
  return { taken, refused };
}

// ── The plan and its price ──────────────────────────────────────────────────

export type EnhancementPlan = {
  groups: AskedPart[][];
  facts: Record<string, unknown>;
  /** The tokens all the texts together may be written to: what the last reading is priced to read. */
  textTokens: number;
  calls: PlannedCall[];
  longestPrompt: number;
};

/** The calls of a run on this settlement, priced with a full field and a full chronicle, so that neither moves the price. */
export function planEnhancement(run: EnhancementInput): EnhancementPlan {
  const guidance = 'g'.repeat(GUIDANCE_LETTERS);
  const thesis = 't'.repeat(THESIS_LETTERS);
  const groups = askedGroups(run.settlement, { pinnedNpcIds: run.pinnedNpcIds ?? [] });
  const facts = factsOf(run.settlement, run.summary);
  const calls: PlannedCall[] = [
    { kind: 'thesis', letters: buildThesisPrompt(run.summary, guidance, FULL_CHRONICLE).length, textTokens: THESIS_TEXT_TOKENS },
    ...groups.map((g): PlannedCall => ({ kind: 'parts', letters: groupPrompt(g, thesis, run, guidance).length, textTokens: textTokensOf(g) })),
  ];
  const textTokens = calls.reduce((sum, c) => sum + c.textTokens, 0);
  const standing = linesOf(run.settlement).map(plain);
  calls.push({
    kind: 'reading',
    letters: buildLastReadingPrompt(facts, [], standing, guidance).length,
    promptTokens: textTokens,
    textTokens: READING_TEXT_TOKENS,
  });
  return { groups, facts, textTokens, calls, longestPrompt: Math.max(...calls.map((c) => c.letters)) };
}

export function groupTextTokens(group: AskedPart[]): number { return textTokensOf(group); }

/** The gate of a run: what the writers were shown is what they may name and count. */
export function gateOf(run: EnhancementInput, plan: EnhancementPlan, guidance: string): Gate {
  const shown = JSON.stringify([plan.facts, plan.groups.map((g) => g.map((p) => p.payload)), namesOfRecord(run.settlement)]);
  return makeGate(run.settlement, shown, guidance);
}
