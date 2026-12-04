// @vitest-environment node
/**
 * ACCEPT READ B (2026-12-04) — the PDF BYTES ON PRODUCTION'S TREE (master 813e14228), for the (S2) comparison: the props
 * master's src/utils/generateSettlementPDF.js :: generateSettlementPDF composes (normalizeSettlement(s) only: master has
 * no print-record seam and passes no primary stress; stateProse = buildPrintProse over it), laid out by
 * @react-pdf/renderer with the fonts re-registered from disk as tests/pdf/fullPdf.render.test.jsx does. Two exports:
 *   draft_brief   phase draft, faithUnlocked false — ExportSheet's default for a draft (ExportSheet.jsx: phase draft -> draft_brief);
 *   canon_dossier phase canon, faithUnlocked true  — a saved, canon town exported by a premium DM.
 * Writes <id>/<variant>.pdf; run.sh turns each into text with pdftotext -layout.
 */
import { test } from 'vitest';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { writeFileSync, readFileSync, mkdirSync } from 'node:fs';
import React from 'react';
import { renderToBuffer, Font } from '@react-pdf/renderer';
import { SettlementPDF } from '../../../../../../src/pdf/SettlementPDF.jsx';
import { normalizeSettlement } from '../../../../../../src/domain/normalizeSettlement.js';
import { buildPrintProse } from '../../../../../../src/domain/display/stateProse/printProse.js';
import { deriveSystemState } from '../../../../../../src/domain/state/deriveSystemState.js';
import { bornAndStamped } from './birth.shared.mjs';

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../../../..');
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
const PLAN_RAW = JSON.parse(readFileSync(String(process.env.CRP_PLAN), 'utf8'));
const PLAN = (Array.isArray(PLAN_RAW) ? PLAN_RAW : PLAN_RAW.towns).filter((r) => !process.env.CRP_ONLY || process.env.CRP_ONLY.split(',').includes(r.id));

/** generateSettlementPDF's props, composed as master composes them. */
function propsFor(settlement, systemState, { phase, variant, faithUnlocked }) {
  const normalizedSettlement = normalizeSettlement(settlement);
  return {
    settlement: normalizedSettlement, aiSettlement: null, aiDailyLife: null, narrativeMode: false, systemState, eventLog: [],
    phase, campaign: null, faithUnlocked, variant, isFounder: false, isAnonymous: false, now: null, creationDate: null,
    stateProse: buildPrintProse(normalizedSettlement, { worldState: null, faithUnlocked }),
  };
}

for (const row of PLAN) {
  test(row.id, async () => {
    const dir = `${OUT}/${row.id}`; mkdirSync(dir, { recursive: true });
    const { born, town, fingerprint } = await bornAndStamped(row);
    const systemState = deriveSystemState(born);
    for (const opts of [{ phase: 'draft', variant: 'draft_brief', faithUnlocked: false }, { phase: 'canon', variant: 'canon_dossier', faithUnlocked: true }]) {
      const buf = await renderToBuffer(React.createElement(SettlementPDF, propsFor(town, systemState, opts)));
      writeFileSync(`${dir}/${opts.variant}.pdf`, Buffer.from(buf));
    }
    writeFileSync(`${dir}/pdf.fingerprint`, `${fingerprint}\n`);
  }, 1800000);
}
