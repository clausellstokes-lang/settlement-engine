/**
 * utils/enhancementPdf.js: THE TWO PDFS OF ONE ENHANCEMENT, the full one for its maker and the one for the players, each that enhancement's and no
 * later one's: its day stands on the cover and in the file's name. They belong to the enhancement; no other export's gate is read or moved here.
 */
import { printedDay } from '../domain/display/printedDay.js';
import { heldStore } from '../store/heldStore.js';
import { editsOverEnhanced } from '../domain/enhancement/enhancedRecord.js';
import { shownCustomTraditions } from '../lib/customContentDraw.js';

const two = (/** @type {number} */ n) => String(n).padStart(2, '0');
/** "2026-12-26 0903", by the reader's own clock, so that two of one day never take each other's place. @param {Date} day */
const dayInName = (day) => `${day.getFullYear()}-${two(day.getMonth() + 1)}-${two(day.getDate())} ${two(day.getHours())}${two(day.getMinutes())}`;
/** What no file system takes in a name is left out. @param {string} name */
const fileWords = (name) => name.replace(/[\\/:*?"<>|]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 80);

/** "Saarbrook, full, 2026-12-26 0903.pdf" or "Saarbrook, for players, 2026-12-26 0903.pdf" @param {string} name @param {'full' | 'players'} kind @param {Date} day */
export const enhancementFileName = (name, kind, day) => `${fileWords(String(name || '')) || 'Settlement'}, ${kind === 'players' ? 'for players' : 'full'}, ${dayInName(day)}.pdf`;

/**
 * The full one, made from the enhancement's kept copy.
 * @param {{ name?: string, data: any, dossier_edits?: any, narration?: any }} copy @param {string} madeAt
 */
export async function saveFullPdf(copy, madeAt) {
  const { generateSettlementPDF } = await import('./generateSettlementPDF.js');
  const day = new Date(madeAt);
  const edits = editsOverEnhanced(copy.dossier_edits, copy.narration?.enhancement);
  const live = heldStore()?.getState?.();
  await generateSettlementPDF(copy.data, {
    aiSettlement: copy.narration?.aiSettlement ?? null,
    aiDailyLife: copy.narration?.aiDailyLife ?? null,
    narrativeMode: true,
    variant: 'draft_brief',
    now: printedDay(day),
    creationDate: day,
    isFounder: live?.isFounder?.() ?? false,
    customTraditions: (live && shownCustomTraditions(live)) ?? null,
    ...(edits.length ? { dossierEdits: edits } : {}),
    fileName: enhancementFileName(copy.name || copy.data?.name, 'full', day),
  });
}

/**
 * The players' one. `row` is the server's own answer (lib/enhanceServer.js :: readPlayersCopy), opened by the road every shared page takes and handed on
 * whole. Where any of it is missing there is no PDF: the maker's copy never stands in for it.
 * @param {any} row @param {string} madeAt
 */
export async function savePlayersPdf(row, madeAt) {
  const [{ fetchPartyLinkDossier }, print] = await Promise.all([import('../lib/gallery.js'), import('./generateSettlementPDF.js')]);
  const opened = await fetchPartyLinkDossier(null, { answer: row });
  const day = new Date(madeAt);
  const { generatePlayersPDF } = /** @type {any} */ (print);
  if (!opened || typeof generatePlayersPDF !== 'function') throw new Error('The players’ PDF cannot be made.');
  await generatePlayersPDF(opened, { now: printedDay(day), creationDate: day, fileName: enhancementFileName(row?.name || opened.name, 'players', day) });
}
