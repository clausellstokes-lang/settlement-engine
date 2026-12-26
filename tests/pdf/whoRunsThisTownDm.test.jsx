/**
 * tests/pdf/whoRunsThisTownDm.test.jsx — THE DM VIEW in the PDF, and only there (the allegiance train,
 * car 3, ALLEGIANCE-CAR3, 2026-11-08; design §9; the W7 receipt ruling: never the Foundry journal).
 *
 *   - the view model carries `dm` (dmPowerViewOf over the canonical save) only when the caller asks for
 *     the DM layer; by default it carries no `dm` key at all (the golden view-model snapshot and the
 *     Foundry export byte-identical);
 *   - SettlementPDF asks for it (the DM's own dossier) and the Power Structure chapter mounts the section;
 *   - the Foundry journal, built the way the export builds it, carries none of the DM rows' strings.
 */
import { describe, it, expect, beforeAll } from 'vitest';
import { readFileSync } from 'node:fs';
import { birth, ensureLaws } from '../../scripts/audit/soak-review/corpus.mjs';
import { buildViewModel } from '../../src/pdf/lib/viewModel.js';
import { buildFoundryModuleFiles } from '../../src/foundry/moduleBuilder.js';
import { dmPowerViewOf } from '../../src/domain/people/patronage.js';

let s;
// RE-KEYED BY IDENTITY birth(785) -> birth(5) (COHERENCE-POWERS-3, F11; REVIEW-POWERS F11): the dual hat re-deals the
// ruling three, and Silberbach (785) no longer carries a hidden boost (0 at the lane's tip; 1 at the base). Scanned
// birth(0..) in order for a town whose DM view holds a hidden boost AND a ruling-three face that answers to a guild (what
// the three titles read): 5 (Suryanagar, a Grand Merchant Oligarchy, 1 hidden), 100, 167; 5 is the first.
// RE-KEYED BY ITS PREMISE birth(5) -> birth(100) (JOIN CURES 4, 2026-12-14, the chair's word): the trunk's engine step moved
// the births and 5 no longer meets the premise. Scanned birth(0..599) in the same order: 100 (Bhagagiri), 167, 178; 100 is
// the first. The premise is asserted in the cases that read it, so a later birth reddens it by name.
beforeAll(async () => { await ensureLaws(); s = birth(100).settlement; });

describe('the DM view in the PDF, never the Foundry journal', () => {
  it('the view model carries `dm` only on the DM layer', () => {
    expect(Object.hasOwn(buildViewModel({ settlement: s }), 'dm')).toBe(false);
    const vm = buildViewModel({ settlement: s, dmView: true });
    expect(vm.dm).toEqual(dmPowerViewOf(s));
    expect(vm.dm?.boosts.some((b) => b.hidden)).toBe(true);
  });

  it('SettlementPDF asks for the DM layer and Power Structure mounts the section', () => {
    expect(readFileSync('src/pdf/SettlementPDF.jsx', 'utf8')).toMatch(/dmView: true/);
    // PINNED AGAIN, SIGNED (the chair's N-20 point 10 (a), 2026-12-13; NAMES BUILD 2): the block is handed the record its
    // chapter is handed, so the houses it prints read the door; it is still gated on the DM layer alone.
    expect(readFileSync('src/pdf/sections/PowerStructure.jsx', 'utf8')).toMatch(/<WhoRunsThisTown dm=\{vm\?\.dm\} settlement=\{settlement\} chapter=\{chapter\} \/>/);
  });

  it('the Foundry journal carries none of the DM rows', () => {
    const view = dmPowerViewOf(s);
    expect(view.rulingThree.some((f) => f.answersTo), 'the premise: a ruling-three face that answers to a guild').toBe(true);
    const secrets = [
      ...view.boosts.map((b) => b.line),
      ...view.rulingThree.filter((f) => f.answersTo).map((f) => `answers to ${f.answersTo.guild}`),
      'Who really runs this',
    ];
    const vm = buildViewModel({ settlement: s });
    const text = JSON.stringify(buildFoundryModuleFiles({ settlement: s, vm }).files.map((f) => String(f.data)));
    // anchored: the control just below asserts the DM view of the same town holds these strings
    for (const x of secrets) expect(text, x).not.toContain(x);
    // the control: the strings the scan looks for are real (the DM view of the same town holds them)
    expect(JSON.stringify(view)).toContain(secrets[0]);
  });
});
