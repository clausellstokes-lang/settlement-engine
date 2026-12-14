/**
 * claimsReadAfterConserve.test.js: ENGINE-CURE 19 (the nineteenth chair's N-58 point 1): EVERY STORED SENTENCE SETTLED TO A
 * POWER'S WORD IS SETTLED TO THE WORD THE TOWN STORES. The density law's seat-power conservation moves shares after the power
 * step settled each power's claim to its word (`power/claimStanding.js :: settleClaimsToLabel`), and sets each moved share's
 * word again; where it moves a word, the claim is read again by the same label rules from the word as stored
 * (`settleClaimsToFinalLabel`, called by `steps/assembleSettlement.js :: claimsReadAfterConserve`). The towns are held by the
 * two coherence laws (`powerDescClaimLabel.test.js`, `bar5PowersStanding.test.js`), unchanged; this file holds the reading
 * itself on a constructed roster: the rungs and the underworld's claim read again where a word moved, and nothing read where
 * none did. Every expected line is a literal.
 */
import { describe, expect, it } from 'vitest';
import { settleClaimsToFinalLabel } from '../../src/generators/power/claimStanding.js';

const CHURCH = "Church holds substantial temporal power; tithes fund civic works and the clergy's opinion on appointments carries decisive weight.";
const ARCANE = 'Wizard towers and mage guilds hold genuine political weight; their services are structurally irreplaceable and they know it.';
const UNDERWORLD = 'Underworld effectively controls vice, smuggling, and key officials; the nominal government tolerates this because it cannot currently change it.';

/** a roster after the conservation: the seat's word and the church's moved, the arcane's and the guild's did not */
function conserved() {
  const seat = { faction: 'Town Council', isGoverning: true, power: 40, powerLabel: 'Dominant', desc: 'The council governs.' };
  const church = { faction: 'Religious Authorities', power: 17, powerLabel: 'Minor', desc: `${CHURCH} They answer to the council.` };
  const arcane = { faction: 'Arcane Orders', power: 12, powerLabel: 'Minor', desc: ARCANE };
  const guild = { faction: "Thieves' Guild", power: 20, powerLabel: 'Significant', desc: UNDERWORLD };
  return { roster: [seat, church, arcane, guild], seat, church, arcane, guild };
}

describe('ENGINE-CURE 19: the claims read again on the words the conservation moved', () => {
  it('a moved word that denies its claim takes the rung for that word; the coda is kept', () => {
    const { roster, seat, church } = conserved();
    settleClaimsToFinalLabel(roster, new Set([seat, church]), 'city', []);
    expect(church.desc).toBe('Clergy are present but operate at the margins of civic life; their moral authority is real but their political leverage is limited. They answer to the council.');
  });
  it('a row whose word did not move is not read, though its claim stands beside a low word', () => {
    const { roster, seat, church, arcane } = conserved();
    settleClaimsToFinalLabel(roster, new Set([seat, church]), 'city', []);
    expect(arcane.desc).toBe(ARCANE);
  });
  it('where the seat\'s word moved, the underworld\'s claim reads the seat as stronger', () => {
    const { roster, seat, guild } = conserved();
    settleClaimsToFinalLabel(roster, new Set([seat]), 'city', []);
    expect(guild.desc).toBe('Underworld effectively controls vice and key officials; the seat is stronger, but has not moved to break its hold.');
  });
  it('nothing moved, nothing read', () => {
    const { roster } = conserved();
    const before = JSON.stringify(roster);
    settleClaimsToFinalLabel(roster, new Set(), 'city', []);
    expect(JSON.stringify(roster)).toBe(before);
  });
});
