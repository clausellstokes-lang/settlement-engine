// deno-lint-ignore-file no-explicit-any
/** One run of the trial read as lines: each text beside the words it was written from, and each line of the notes. */
import { noteLines, planEnhancement } from '../../supabase/functions/generate-narrative/enhancePlan.ts';
import { augmentSummaryWithGrounding, preservationBlockFor, summarizeSettlement } from '../../supabase/functions/generate-narrative/prompts.ts';

export type Line = { address: string; page: string; kind: string; about: string; is: string; gm: boolean; before: string | null; now: string };
const plain = (t: string) => t.replace(/⟦(?:entity|pronoun):[^|]+\|([^⟧]+)⟧/g, '$1');

export function planOf(r: any) {
  const s = r.settlement;
  return planEnhancement({ settlement: s, summary: augmentSummaryWithGrounding(s, summarizeSettlement(s)), dynamicPreservation: preservationBlockFor(s), held: r.row?.held, continues: r.row?.continues }, r.choice);
}
export function linesOf(r: any): Line[] {
  const words = new Map<string, string>((r.done.enhancement?.words ?? []).map((w: any) => [JSON.stringify([w.part, w.field]), w.text]));
  return [
    ...noteLines(r.done.result ?? {}).map((l) => ({ address: l.address, page: 'notes', kind: l.part, about: l.of ?? '', is: l.part, gm: !['thesis', 'identityMarkers'].includes(l.part), before: null, now: plain(l.text) })),
    ...planOf(r).texts.map((t) => ({ address: `t${t.n}`, page: t.page, kind: t.kind, about: t.about, is: t.is, gm: t.gm, before: t.words, now: words.get(JSON.stringify([t.part, t.field])) ?? t.words })),
  ];
}
