/**
 * slipsDefenceLines.test.js: THE DEFENCE LIST'S RARER PAIRS, each on the smallest record that would have caught it
 * (docs/chair/2026-12-25/slips/defence.md; the sweep beside this file holds the pairs that stand in many settlements), and the lines
 * an older save holds, said at the print step in today's words.
 */
import { beforeAll, describe, expect, test } from 'vitest';
import { birthConfig, loadGenerationLawPayloads } from '../../../src/domain/density/densityCreateBoundary.js';
import { generateSettlementPipeline } from '../../../src/generators/generateSettlementPipeline.js';
import { DEFAULT_CONFIG } from '../../../src/store/configSlice.js';
import { defenseDeskRead } from '../../../src/components/new/defenseDeskRead.js';
import { magicOf, roleLinesOf } from '../../../src/components/new/tabs/magicView.js';
import { criminalOpNote, deriveCriminalStructure, deriveGuardAssessment, deriveSupportingCapabilities } from '../../../src/domain/display/defenseDisplay.js';
import { crimeKindsShown } from '../../../src/domain/display/crimeKindsShown.js';
import { chainOutputsShown } from '../../../src/domain/display/tradeListDisplay.js';
import { withHistoryShown } from '../../../src/domain/display/historyShown.js';
import { descPlain } from '../../../src/domain/display/institutionDescPlain.js';
import { powerDescShownOf } from '../../../src/domain/dossier/powerStrata.js';
import { controlHeldBy, summarizeMagic } from '../../../src/domain/magicProfile.js';

/** @type {(seed: string, settType: string, bare?: boolean) => any} */
const born = (seed, settType, bare = false) => generateSettlementPipeline(birthConfig(bare ? { settType } : { ...DEFAULT_CONFIG, settType }), null, { seed, customContent: {} });
/** The lines a lens may draw, over forty picks. @param {any} s @param {(desk: any) => any} rung @returns {string[]} */
const drawn = (s, rung) => {
  const crimStructure = deriveCriminalStructure(s)?.key ?? null;
  return [...new Set(Array.from({ length: 40 }, (_, i) => { const r = rung(defenseDeskRead({ ...s, id: `pick-${i}` }, { tier: s.tier, crimStructure })); return r?.sentence || r?.beside || ''; }))];
};
beforeAll(async () => { await loadGenerationLawPayloads(); });

describe('the rarer pairs', () => {
  test('20 276: where the crime answers to one head, no line says that the taker changes or that nobody runs it', () => {
    const s = born('dfa-city-17', 'city');
    expect(deriveCriminalStructure(s)?.note).toMatch(/answers to one head, but it is too weak/);
    const lines = drawn(s, (d) => d.criminal.structure);
    // ROUND 1 (2): a power this weak, with no gang's house, holds no routes (lines 1, 2 and 7), and the other lines ask for rival rings: the note above speaks alone
    expect(lines).toEqual(['']);
  });
  test('295: where a gang holds districts, crime does not stay small because everyone knows who does it', () => {
    const s = born('dfa-city-10', 'city');
    expect(s.economicState.safetyProfile.safetyLabel).toBe('Safe');
    const lines = drawn(s, (d) => d.state.publicOrder);
    expect(lines.filter(Boolean).length).toBeGreaterThan(0);
    expect(lines.filter((l) => /it stays small/.test(l))).toEqual([]);
  });
  test('21: in a crime wave a place without a gaol has a use for one', () => {
    const s = born('dfa-village-12', 'village');
    expect(s.history.currentTensions.map((/** @type {any} */ t) => t.type)).toContain('crime_wave');
    const lines = drawn(s, (d) => d.state.publicOrder);
    expect(lines.filter(Boolean).length).toBeGreaterThan(0);
    expect(lines.filter((l) => /little use for one/.test(l))).toEqual([]);
  });
  test('101: where no court sits, the law and governance card offers no hearing', () => {
    const s = born('dfa-town-12', 'town');
    expect(deriveSupportingCapabilities(s).find((c) => c.label === 'Legal Infrastructure')?.status).toBe('None');
    const law = s.economicState.activeChains.find((/** @type {any} */ c) => c.chainId === 'law_governance');
    expect(law.outputs).toContain('Legal services');
    expect(chainOutputsShown(law, s).filter((o) => /Legal services|Civil disputes|Criminal trials/.test(o))).toEqual([]);
  });
  test('246: a smuggling network needs no water', () => {
    expect(criminalOpNote('Smuggling network')).toBe('It moves goods past customs and guild charters, with false papers and any official it can bribe.');
  });
  test('68: a healer and a priest work no trade by magic', () => {
    const s = born('sl-village-2', 'village', true);
    const m = magicOf(s, { publicDossier: false, playerView: false });
    expect(roleLinesOf(s, m.posture)).toEqual([{ label: 'Defence', value: 'Absent' }, { label: 'Economy', value: 'Absent' }, { label: 'Healing', value: 'Common' }, { label: 'Infrastructure', value: 'Absent' }]);
  });
  test('142: the house that treats the sick keeps the name the page gives it', () => {
    const s = born('sl-town-2', 'town', true);
    expect(deriveSupportingCapabilities(s).find((c) => c.label === 'Medical Readiness')?.status).toBe('Healing temple');
  });
  test('15 143: the government keeps the rules on magic where no house of magic does; "None" where there are no rules', () => {
    expect(controlHeldBy({ institutionalControl: 'unregulated', legality: 'regulated' })).toBe('governed');
    expect(controlHeldBy({ institutionalControl: 'unregulated', legality: 'tolerated' })).toBe('unregulated');
    expect(controlHeldBy({ institutionalControl: 'fragmented', legality: 'regulated' })).toBe('fragmented');
    // round 1, magic (the chair's word): below a village, where nobody works magic, nobody governs it and no law was made for it
    expect(summarizeMagic(born('sl-thorp-1', 'thorp', true))).toEqual(expect.arrayContaining(['Control: None.', 'Legality: tolerated.']));
    expect(summarizeMagic({ ...born('sl-thorp-1', 'thorp', true), tier: 'village' })).toContain('Control: The government.');
  });
});

describe('an older save prints today\'s words and keeps its own', () => {
  test('the guard, the crime, the power, the history and the workhouse', () => {
    const guardEffectivenessDesc = 'The town watch maintains standard patrol coverage. Chance thieves are deterred, but anyone better organized can plan around the patrol routes.'
      + ' The court can try a case, but there is little room to hold anyone it convicts.';
    const s = { ...born('sl-town-2', 'town', true) };
    s.economicState = { ...s.economicState, safetyProfile: { ...s.economicState.safetyProfile, guardEffectivenessDesc, crimeTypes: [{ type: 'Background crime', desc: 'Petty theft, small frauds and chance violence go on all the time, mostly the work of people who have too little.' }] } };
    expect(deriveGuardAssessment(s, { audience: 'owner' })).toBe('The town watch maintains standard patrol coverage. That keeps the main ways in order, but it does not stop a patient thief. The court can try a case, but there is nowhere to hold anyone it convicts.');
    expect(crimeKindsShown(s, '')[0].said).toBe('Petty theft and small frauds go on all the time, mostly the work of people who have too little.');
    expect(s.economicState.safetyProfile.guardEffectivenessDesc).toBe(guardEffectivenessDesc);
    const desc = 'Armed patrol of able-bodied residents; they are the first to be called when a quarrel turns violent.';
    expect(powerDescShownOf(s, { faction: 'Military', desc }, desc)).toBe('Able-bodied residents who take up arms; they are the first to be called when a quarrel turns violent.');
    const history = { historicalEvents: [{ type: 'magical', name: 'The Arcane Incident', lastingEffects: ['The place where the disputed spell was cast is still closed off and warded'] }] };
    expect(JSON.stringify(withHistoryShown({ ...s, history }).history)).toContain('is still closed off"');
    expect(descPlain('The able-bodied poor receive shelter and food in exchange for compulsory labour: textile work, grinding, construction. It is not called a prison, though it is hard to see the difference. It keeps vagrants off the roads and produces goods, and conditions are deliberately harsh so that nobody stays longer than they must.'))
      .toContain('Anyone may leave, though few have anywhere to go.');
  });
});
