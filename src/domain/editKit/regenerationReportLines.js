/**
 * editKit/regenerationReportLines.js: THE LINES OF THE REPORT of what the maker's hand stands on after a regeneration (EDIT KIT
 * 3, K6.1 point 3). Imports nothing, so the card that draws them carries no byte of the read that makes the report
 * (`regenerationReport.js`).
 */
/**
 * THE REPORT'S LINES (the chair's ruling of 23:49 UTC on 2026-12-18; HELD FOR THE OWNER, who reads them old beside new), one
 * line a thing, in the order of the four lists. The card draws them under the label `HAND_LABEL`.
 * @param {{ hidden?: Array<{ kind: string, name: string }>, showingsTaken?: Array<{ name: string }>, wordsStand?: Array<{ name: string }>, wordsGone?: Array<{ name: string }> } | null | undefined} hand @returns {string[]}
 */
export function handLines(hand) {
  if (!hand) return [];
  /** @type {Record<string, (name: string) => string>} */
  const still = {
    npc: (n) => `Still hidden: ${n}, new here`,
    relationship: (n) => `Still hidden: ${n}, a new tie`,
    conflict: (n) => `Still hidden: ${n}, a new conflict`,
    event: (n) => `Still hidden: ${n}, regenerated`,
    tension: (n) => `Still hidden: ${n}, regenerated`,
  };
  return [
    ...(hand.hidden || []).filter((x) => still[x.kind]).map((x) => still[x.kind](x.name)),
    ...(hand.showingsTaken || []).map((x) => `No longer shown: ${x.name}'s secret`),
    ...(hand.wordsStand || []).map((x) => `Your edit kept: ${x.name}`),
    ...(hand.wordsGone || []).map((x) => `Your edit waits: ${x.name} is gone. If it comes back, so does your edit.`),
  ];
}

/** The block's label, as the card's other labels. */
export const HAND_LABEL = 'Your hidden parts and edits';
