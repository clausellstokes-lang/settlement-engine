// @vitest-environment node
/**
 * ACCEPT READ A (2026-12-04) — the PDF on PRODUCTION's tree (master @ 813e14228), props composed exactly as production's
 * src/utils/generateSettlementPDF.js composes them (normalizeSettlement alone; no printRecordOf, primaryStress,
 * voiceQuotes or customTraditions there; stateProse), for the same two draft exports as the release copy.
 */
import { test } from 'vitest';
import path from 'node:path';
import { writeFileSync, readFileSync, mkdirSync } from 'node:fs';
import React from 'react';
import { renderToBuffer, Font } from '@react-pdf/renderer';
import { SettlementPDF } from '/home/user/prod/src/pdf/SettlementPDF.jsx';
import { normalizeSettlement } from '/home/user/prod/src/domain/normalizeSettlement.js';
import { buildPrintProse } from '/home/user/prod/src/domain/display/stateProse/printProse.js';
import { deriveSystemState } from '/home/user/prod/src/domain/state/deriveSystemState.js';
import { bornAndStamped } from './birth.shared.mjs';

const REPO_ROOT = '/home/user/prod';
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
    for (const opts of [{ phase: 'draft', variant: 'draft_brief', faithUnlocked: false }, { phase: 'draft', variant: 'canon_dossier', faithUnlocked: false }]) {
      const buf = await renderToBuffer(React.createElement(SettlementPDF, propsFor(town, systemState, opts)));
      writeFileSync(`${dir}/${opts.variant}.pdf`, Buffer.from(buf));
    }
    writeFileSync(`${dir}/pdf.fingerprint`, `${fingerprint}\n`);
  }, 900000);
}
