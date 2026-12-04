// @vitest-environment node
/**
 * ACCEPT READ A (2026-12-04) — the PDF BYTES of each plan row on the release tree, with the props composed exactly as
 * src/utils/generateSettlementPDF.js :: generateSettlementPDF composes them at 9ef2cdc3a (printRecordOf over
 * normalizeSettlement, the owner audience; primaryStress; voiceQuotes = printedQuotesOf(normalized, { customTraditions });
 * customTraditions = customRitesForPrint(the store's library), null when empty; stateProse), as ExportDraftButton calls
 * it for a fresh draft (phase draft, campaign null, faithUnlocked false, the store's systemState and empty eventLog).
 * Changed from the pilot's copy: absolute imports; the two props the exporter gained since (voiceQuotes,
 * customTraditions); the birth is birth.shared.mjs's. Two variants: draft_brief (the ExportSheet's default for a draft)
 * and canon_dossier (the exporter's own default variant), both at phase draft / faithUnlocked false as the draft button
 * sends them.
 */
import { test } from 'vitest';
import path from 'node:path';
import { writeFileSync, readFileSync, mkdirSync } from 'node:fs';
import React from 'react';
import { renderToBuffer, Font } from '@react-pdf/renderer';
import { SettlementPDF } from '/home/user/settlement-engine/src/pdf/SettlementPDF.jsx';
import { normalizeSettlement } from '/home/user/settlement-engine/src/domain/normalizeSettlement.js';
import { buildPrintProse } from '/home/user/settlement-engine/src/domain/display/stateProse/printProse.js';
import { printRecordOf } from '/home/user/settlement-engine/src/domain/display/printRecord.js';
import { printedQuotesOf } from '/home/user/settlement-engine/src/domain/voices/voicePlan.js';
import { governanceStressTypesOf } from '/home/user/settlement-engine/src/domain/display/governanceAccount.js';
import { resolvePrimaryStress } from '/home/user/settlement-engine/src/generators/stressPriority.js';
import { deriveSystemState } from '/home/user/settlement-engine/src/domain/state/deriveSystemState.js';
import { bornAndStamped } from './birth.shared.mjs';

const REPO_ROOT = '/home/user/settlement-engine';
const FONT = (name) => path.join(REPO_ROOT, 'public', 'fonts', name);
const registeredFonts = Font.getRegisteredFonts();
if (registeredFonts.Lora) registeredFonts.Lora.sources = [];
if (registeredFonts.Nunito) registeredFonts.Nunito.sources = [];
Font.register({ family: 'Lora', fonts: [
  { src: FONT('Lora-Regular.ttf'), fontWeight: 400 }, { src: FONT('Lora-Bold.ttf'), fontWeight: 700 },
  { src: FONT('Lora-Italic.ttf'), fontWeight: 400, fontStyle: 'italic' }, { src: FONT('Lora-BoldItalic.ttf'), fontWeight: 700, fontStyle: 'italic' },
] });
Font.register({ family: 'Nunito', fonts: [
  { src: FONT('Nunito-Regular.ttf'), fontWeight: 400 }, { src: FONT('Nunito-Bold.ttf'), fontWeight: 700 },
  { src: FONT('Nunito-ExtraBold.ttf'), fontWeight: 800 }, { src: FONT('Nunito-Italic.ttf'), fontWeight: 400, fontStyle: 'italic' },
] });

const OUT = String(process.env.CRP_OUT);
const PLAN = JSON.parse(readFileSync(String(process.env.CRP_PLAN), 'utf8')).filter((r) => !process.env.CRP_ONLY || process.env.CRP_ONLY.split(',').includes(r.id));

/** generateSettlementPDF :: customRitesForPrint, verbatim (module-private there). */
function customRitesForPrint(customTraditions) {
  if (!Array.isArray(customTraditions)) return null;
  const str = (v) => (v == null ? undefined : String(v));
  const rows = customTraditions.filter((c) => c && typeof c === 'object').map((c) => ({
    id: str(c.id), name: str(c.name), motifElement: str(c.motifElement), motifAct: str(c.motifAct), epithet: str(c.epithet),
  }));
  return rows.length ? rows : null;
}

function propsFor(settlement, systemState, customTraditions, { phase, variant, faithUnlocked }) {
  const normalizedSettlement = printRecordOf(normalizeSettlement(settlement), { audience: 'owner' });
  let voiceQuotes;
  try { voiceQuotes = printedQuotesOf(normalizedSettlement, { customTraditions }); } catch { voiceQuotes = null; }
  return {
    settlement: normalizedSettlement, aiSettlement: null, aiDailyLife: null, narrativeMode: false, systemState, eventLog: [],
    phase, campaign: null, faithUnlocked, variant, isFounder: false, isAnonymous: false, now: null, creationDate: null,
    primaryStress: resolvePrimaryStress(governanceStressTypesOf(normalizedSettlement)),
    voiceQuotes,
    customTraditions: customRitesForPrint(customTraditions),
    stateProse: buildPrintProse(normalizedSettlement, { worldState: null, faithUnlocked }),
  };
}

for (const row of PLAN) {
  test(row.id, async () => {
    const dir = `${OUT}/${row.id}`; mkdirSync(dir, { recursive: true });
    const { born, town, fingerprint, customContent } = await bornAndStamped(row);
    const systemState = deriveSystemState(born);
    const customTraditions = customContent?.traditions ?? null;
    for (const opts of [{ phase: 'draft', variant: 'draft_brief', faithUnlocked: false }, { phase: 'draft', variant: 'canon_dossier', faithUnlocked: false }]) {
      const buf = await renderToBuffer(React.createElement(SettlementPDF, propsFor(town, systemState, customTraditions, opts)));
      writeFileSync(`${dir}/${opts.variant}.pdf`, Buffer.from(buf));
    }
    writeFileSync(`${dir}/pdf.fingerprint`, `${fingerprint}\n`);
  }, 900000);
}
