/**
 * utils/enhancementPdf.js: THE TWO PDFS OF ONE ENHANCEMENT, "As forged" and "Enhanced", made from its kept copy by the site's one PDF export, so
 * that each is that version and no later one: its day stands on the cover and in the file's name. They belong to the enhancement; no other
 * export's gate is read or moved here.
 */
import { printedDay } from '../domain/display/printedDay.js';
import { heldStore } from '../store/heldStore.js';
import { shownCustomTraditions } from '../lib/customContentDraw.js';

/** "2026-12-26", by the reader's own day, as the cover prints it. @param {Date} day */
const dayInName = (day) => [day.getFullYear(), String(day.getMonth() + 1).padStart(2, '0'), String(day.getDate()).padStart(2, '0')].join('-');
/** What no file system takes in a name is left out. @param {string} name */
const fileWords = (name) => name.replace(/[\\/:*?"<>|]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 80);

/** "Saarbrook, enhanced, 2026-12-26.pdf" @param {string} name @param {boolean} enhanced @param {Date} day */
export const enhancementFileName = (name, enhanced, day) => `${fileWords(String(name || '')) || 'Settlement'}, ${enhanced ? 'enhanced' : 'as forged'}, ${dayInName(day)}.pdf`;

/**
 * @param {{ name?: string, data: any, dossier_edits?: any, narration?: any }} copy
 * @param {{ enhanced: boolean, madeAt: string }} which
 */
export async function saveEnhancementPdf(copy, { enhanced, madeAt }) {
  const { generateSettlementPDF } = await import('./generateSettlementPDF.js');
  const day = new Date(madeAt);
  const live = heldStore()?.getState?.();
  await generateSettlementPDF(copy.data, {
    aiSettlement: enhanced ? copy.narration?.aiSettlement ?? null : null,
    aiDailyLife: enhanced ? copy.narration?.aiDailyLife ?? null : null,
    narrativeMode: enhanced,
    variant: 'draft_brief',
    now: printedDay(day),
    creationDate: day,
    isFounder: live?.isFounder?.() ?? false,
    customTraditions: (live && shownCustomTraditions(live)) ?? null,
    ...(copy.dossier_edits?.length ? { dossierEdits: copy.dossier_edits } : {}),
    fileName: enhancementFileName(copy.name || copy.data?.name, enhanced, day),
  });
}
