/**
 * tests/pdf/pdfParityFixes.test.js — pdf-2 / pdf-3 / pdf-4.
 *
 *  pdf-2  Object-shaped coherence notes / structural suggestions / violations must
 *         print their PROSE, not their bare category key (noteText).
 *  pdf-3  By-design contradictions derive from the settlement-root structuralViolations
 *         (their real home) and are EXCLUDED from the violations list, so authored
 *         plot seeds stop printing as garbled STRUCTURAL VIOLATIONS.
 *  pdf-4  The PDF defense military-status set matches the web DefenseTab exactly
 *         (via the shared DEFENSE_STRESS_STATUS). Cycle-3 H3: that shared set is now
 *         DERIVED from the producer STRESS_TYPE_MAP and covers EVERY registered stress
 *         type (was 6 of 15) — so wartime/insurgency/etc now raise a callout on BOTH
 *         surfaces, where the earlier pdf-4 fix had instead shrunk the PDF to 6.
 */
import { describe, test, expect } from 'vitest';
import { expectAbsentWithAnchor } from '../helpers/anchoredNegatives.js';
import {
  noteText, label, hookText, prominentPair, prominentType, prominentProse,
} from '../../src/pdf/lib/format.js';
import { buildViewModel } from '../../src/pdf/lib/viewModel.js';
import { buildJournalPages } from '../../src/foundry/journalPages.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { DEFENSE_STRESS_STATUS } from '../../src/domain/display/defenseDisplay.js';
import { STRESS_TYPE_MAP } from '../../src/data/stressTypes.js';

describe('pdf-2 — noteText coerces object-shaped notes to prose', () => {
  test('a coherence note { type, severity, note } prints its note, not "Power Economic"', () => {
    expect(noteText({ type: 'power_economic', severity: 'warn', note: 'The guild owns the council it answers to.' }))
      .toBe('The guild owns the council it answers to.');
    // The old label() path dropped the prose down to the humanised type.
    expect(label({ type: 'power_economic', severity: 'warn', note: 'x' })).toBe('Power Economic');
  });

  test('a structural suggestion { reason, suggested[] } prints reason + the options', () => {
    const out = noteText({ type: 'suggestion', reason: 'A market with no road access.', suggested: ['river_dock', 'caravan_post'] });
    expect(out).toMatch(/A market with no road access\./);
    expect(out).toMatch(/Consider: River Dock, Caravan Post\./);
  });

  test('a structural violation { institution, reason } prints "Institution: reason"', () => {
    expect(noteText({ type: 'out_of_tier', institution: 'university', reason: 'A city-tier institution in a village.' }))
      .toBe('University: A city-tier institution in a village.');
  });

  test('a plain string and a label-shaped item still read exactly as before', () => {
    // Same as the old label() path for strings (snake_case humanised, prose kept).
    expect(noteText('food_security_low')).toBe(label('food_security_low'));
    expect(noteText('low food security')).toBe('low food security');
    expect(noteText({ label: 'Iron Ore' })).toBe('Iron Ore');
  });
});

describe('plot-hook formatting honors the canonical producer contract', () => {
  test('renders string/{hook}/{text} and rejects alias-only objects', () => {
    expect(hookText('Bare hook')).toBe('Bare hook');
    expect(hookText({ hook: 'Generator hook' })).toBe('Generator hook');
    expect(hookText({ text: 'Dossier hook' })).toBe('Dossier hook');
    for (const key of [
      'description', 'summary', 'prompt', 'title',
      'label', 'body', 'content', 'value',
    ]) {
      expect(hookText({ [key]: 'Unsupported alias' }), key).toBe('');
    }
  });
});

const settlementWith = (over) => ({
  name: 'Testburg', tier: 'village', population: 400,
  config: { tradeRouteAccess: 'road' },
  economicState: { primaryImports: [], primaryExports: [] },
  powerStructure: { publicLegitimacy: { score: 50 }, factions: [], conflicts: [] },
  institutions: [], npcs: [],
  ...over,
});

describe('pdf-3 — by-design contradictions are plot seeds, not garbled violations', () => {
  const settlement = settlementWith({
    structuralViolations: [
      { type: 'out_of_tier', institution: 'University', reason: 'City-tier institution in a village — deliberate override.', severity: 'by_design' },
      { type: 'missing_wall', institution: 'Palisade', reason: 'No defensive wall for the tier.', severity: 'critical' },
    ],
  });
  const vm = buildViewModel({ settlement });

  test('the by-design item is surfaced as a contradiction (derived from structuralViolations)', () => {
    const bdc = vm.viability.byDesignContradictions;
    expect(bdc.length).toBe(1);
    expect(bdc[0].institution).toBe('University');
    // And it renders as prose via noteText, not a bare "Out Of Tier".
    expect(noteText(bdc[0])).toMatch(/University: City-tier institution/);
  });

  test('the by-design item is EXCLUDED from structuralViolations (no double-print)', () => {
    // READER-R1 ruling 1 (2026-11-05): the DM document prints no structural violation at all
    // (validator rule text); the by-design item is still the plot seed above, once.
    expect(vm.viability.structuralViolations).toEqual([]);
    expect(vm.viability.byDesignContradictions.length).toBeGreaterThan(0);
  });
});

describe('pdf-4 — defense military-status set matches the web DefenseTab', () => {
  test('plague_onset raises a military-status callout (M11a pestilence)', () => {
    const vm = buildViewModel({ settlement: settlementWith({ stress: [{ type: 'plague_onset', label: 'The Coughing Sickness', summary: 'Quarantine.' }] }) });
    expect(vm.defense.militaryStress).toBeTruthy();
    expect(vm.defense.militaryStress.type).toBe('plague_onset');
  });

  test('wartime / insurgency NOW raise a callout on both surfaces (H3 — was dark)', () => {
    const vmWar = buildViewModel({ settlement: settlementWith({ stress: [{ type: 'wartime', label: 'War' }] }) });
    expect(vmWar.defense.militaryStress).toBeTruthy();
    expect(vmWar.defense.militaryStress.type).toBe('wartime');
    const vmIns = buildViewModel({ settlement: settlementWith({ stress: [{ type: 'insurgency', label: 'Uprising' }] }) });
    expect(vmIns.defense.militaryStress).toBeTruthy();
    expect(vmIns.defense.militaryStress.type).toBe('insurgency');
  });

  test('the shared constant covers EVERY registered stress type (H3 — derived from the producer)', () => {
    expect(Object.keys(DEFENSE_STRESS_STATUS).sort()).toEqual(Object.keys(STRESS_TYPE_MAP).sort());
  });
});

describe('PDF/Foundry defense fields come from real producers', () => {
  const guardAssessment = 'The watch controls the gates but cannot patrol the outer ward.';
  const wallVulnerability = 'The north wall has no surviving garrison.';
  const settlement = settlementWith({
    economicState: {
      primaryImports: [],
      primaryExports: [],
      safetyProfile: { guardEffectivenessDesc: `  ${guardAssessment}  ` },
    },
    defenseProfile: {
      scores: {},
      guardAssessment: 'POISONED nested fallback',
      vulnerabilities: ['POISONED nested fallback'],
    },
    guardAssessment: 'POISONED root fallback',
    defenseVulnerabilities: ['POISONED root fallback'],
    publicOrder: 'POISONED dead field',
    lawEnforcement: 'POISONED dead field',
    structuralViolations: [
      { reason: wallVulnerability, severity: 'critical' },
      { reason: 'The market lacks covered drainage.', severity: 'warning' },
    ],
  });
  const vm = buildViewModel({ settlement });

  test('the view model derives guard prose and normalized defense vulnerabilities', () => {
    expect(vm.defense.guardAssessment).toBe(guardAssessment);
    expect(vm.defense.vulnerabilities).toEqual([wallVulnerability]);
    // A defense block that vanished reds in the two positives above, not here.
    // anchored: those pin vm.defense's own guardAssessment and vulnerabilities
    expect(vm.defense).not.toHaveProperty('publicOrder');
    // anchored: same live vm.defense pinned by the two positives above
    expect(vm.defense).not.toHaveProperty('lawEnforcement');
  });

  test('the Foundry defense journal prints the derived vulnerability reason', () => {
    const page = buildJournalPages(vm, { variant: 'canon_dossier' })
      .find((candidate) => candidate.name === 'Defense & Security');
    expect(page).toBeTruthy();
    expectAbsentWithAnchor(page.markdown, 'POISONED', wallVulnerability, 'defense journal page');
  });
});

/**
 * osr-prominent-relationship — the export readers must read the keys the ONE
 * writer actually writes.
 *
 * THE DEFECT (schema-4 observed-shape-reader triage, 8 growth rows): every
 * export surface read `otherSettlement`, `relationshipType`, `description`,
 * `summary`, `flavour` and `flavor` off `settlement.prominentRelationship`.
 * `genRelNarrative` — its sole writer — produces none of them, and
 * `otherSettlement` has never appeared under src/generators/ in the project's
 * history. So the PDF's PROMINENT RELATIONSHIP callout always rendered
 * "Neighbour · linked" over an EMPTY body, the Overview chapter's NOTABLE
 * CONNECTION printed no prose at all, and the Foundry journal fell through to a
 * bare " — " template, while `phrasing`/`full`/`tension` held the real text.
 *
 * These pins are two-sided so the pair cannot drift apart again: the WRITER's
 * exact key set is frozen, and the READER contract is proved to ignore every
 * never-written key. Break either side and this suite reds.
 */
describe('osr-prominent-relationship — writer/reader key parity', () => {
  const NEVER_WRITTEN = Object.freeze({
    otherSettlement: 'Ashford', relationshipType: 'rival', description: 'D',
    summary: 'S', flavour: 'F', flavor: 'F2',
  });
  const WRITTEN = Object.freeze({
    npc1: 'Halda Brenn', npc2: 'Wei Li', type: 'Quiet Rivalry',
    phrasing: 'The reeve owes the smith more than coin.',
    full: 'Halda Brenn and Wei Li are bound by an unpaid debt.',
    tension: 'Neither will say the number aloud.',
  });

  test('the WRITER ships exactly six keys — a rename here must update the readers', () => {
    const settlement = generateSettlementPipeline(
      { settType: 'town', culture: 'germanic', terrain: 'grassland', tradeRouteAccess: 'road' },
      null,
      { seed: 'osr-prominent-rel-pin', customContent: {} },
    );
    const pr = settlement.prominentRelationship;
    // Liveness: the fixture seed must actually produce the record (genRelNarrative
    // returns null ~40% of the time), otherwise every assertion below is vacuous.
    expect(pr, 'seed no longer produces a prominentRelationship — repick the seed, do not delete the pin').toBeTruthy();
    expect(Object.keys(pr).sort()).toEqual(['full', 'npc1', 'npc2', 'phrasing', 'tension', 'type']);
    expect(typeof pr.phrasing).toBe('string');
    expect(pr.phrasing.trim().length).toBeGreaterThan(0);
  });

  test('the READER contract ignores every key no writer produces', () => {
    // A record carrying ONLY the six never-written keys must yield nothing at all.
    expect(prominentPair(NEVER_WRITTEN)).toBe('');
    expect(prominentType(NEVER_WRITTEN)).toBe('');
    expect(prominentProse(NEVER_WRITTEN)).toBe('');
    // Negative control: the SAME accessors are live on the written shape, so the
    // three empties above measure exclusion, not a dead accessor.
    expect(prominentPair(WRITTEN)).toBe('Halda Brenn & Wei Li');
    expect(prominentType(WRITTEN)).toBe('Quiet rivalry'); // RE-AIMED (row 711): the kind in sentence case where it is printed
    expect(prominentProse(WRITTEN)).toBe(WRITTEN.phrasing);
  });

  test('prose prefers `phrasing` so a user edit and the AI refinement reach the export', () => {
    // prominentRelationship.phrasing is a registered editable prose path
    // (src/domain/userEdits.js) and the key the narrative refiner rewrites.
    // Preferring `full` would silently drop the user's own wording.
    expect(prominentProse({ ...WRITTEN, phrasing: 'THE USER WROTE THIS' })).toBe('THE USER WROTE THIS');
    // …and it still degrades in the writer's own order when phrasing is absent.
    expect(prominentProse({ ...WRITTEN, phrasing: '' })).toBe(WRITTEN.full);
    expect(prominentProse({ ...WRITTEN, phrasing: '', full: '' })).toBe(WRITTEN.tension);
  });

  test('the Foundry journal prints the pair, the type and the prose — not a bare dash', () => {
    const vm = buildViewModel({ settlement: { name: 'Pinhold', tier: 'town', prominentRelationship: { ...WRITTEN } } });
    const page = buildJournalPages(vm, { variant: 'canon_dossier' })
      .find((candidate) => candidate.name === 'Relationships & Neighbours');
    expect(page, 'the relationships journal page vanished').toBeTruthy();
    expect(page.markdown).toContain('## Prominent relationship');
    expect(page.markdown).toContain('Halda Brenn');
    expect(page.markdown).toContain('Wei Li');
    expect(page.markdown).toContain(WRITTEN.phrasing);
    // The dead template read `${otherSettlement || ''} — ${type || ''}`, which
    // rendered a leading em-dash over an empty name. Anchored by the three
    // positives above, which can only hold while this page is live.
    expectAbsentWithAnchor(page.markdown, 'Neighbour ·', WRITTEN.phrasing, 'prominent relationship journal section');
  });
});

describe('the PDF crisis note reads the Power tab\'s one reading (powerStrata.crisisNoteFor)', () => {
  // re-keyed by identity at W3 POW #189 (2026-11-08, the owner's style law: the crisis note says the one thing the banner does not).
  const CLAIM = 'Holds the title, but the decisions that matter are made elsewhere.';
  const settlementWith = (rivalPower) => ({
    powerStructure: {
      factions: [
        { faction: 'Town Council', power: 30, isGoverning: true, crisisNote: `${CLAIM} The council splits on the levy.` },
        { faction: 'Merchant League', power: rivalPower },
      ],
    },
  });
  const noteOf = (s, name) => buildViewModel({ settlement: s }).power.factions.find(f => f.name === name).crisisNote;

  test('a rival outranks the governing faction: the PDF names that rival', () => {
    expect(noteOf(settlementWith(60), 'Town Council'))
      .toBe('Holds the title; the decisions that matter are made by Merchant League. The council splits on the levy.');
  });

  test('no rival outranks it: the unnamed claim is dropped and the rest of the note stands', () => {
    expect(noteOf(settlementWith(10), 'Town Council')).toBe('The council splits on the levy.');
  });
});
