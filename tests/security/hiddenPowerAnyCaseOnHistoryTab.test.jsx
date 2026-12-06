/** @vitest-environment jsdom */
/**
 * tests/security/hiddenPowerAnyCaseOnHistoryTab.test.jsx — A HIDDEN POWER'S NAME IS MASKED IN ANY LETTER CASE.
 *
 * The guarantee (VEIL-CURE, the sixteenth chair): a players' record at rest holds no string that names a power stamped
 * hidden, whatever wrote the string, and a hidden power's name is masked in any letter case. Held here on the form a game
 * master types by hand: the name of a power stamped hidden, in another letter case, inside a custom event of the town's
 * history. For each of the four births of tests/security/veilNamesInCampaignRecord.test.js (each stamps a power hidden):
 *   - the form is in no string of the players' record at rest (`lib/gallery.js :: atRestDossier`), in any letter case;
 *   - the players' History tab (`HistoryTab`, the players' view of a public dossier, every fold as it opens) prints it in
 *     no letter case;
 *   - CONTROL: the owner's own History tab prints the event the game master typed, so the arm is not vacuous.
 */
import React from 'react';
import { describe, it, expect, beforeAll, afterEach } from 'vitest';
import { render, cleanup } from '@testing-library/react';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { atRestDossier } from '../../src/lib/gallery.js';
import { HistoryTab } from '../../src/components/new/tabs/HistoryTab.jsx';

const BIRTHS = Object.freeze([
  { settType: 'village', seed: 'veil-scan-village-0' },
  { settType: 'town', seed: 'veil-scan-town-18' },
  { settType: 'city', seed: 'veil-scan-city' },
  { settType: 'metropolis', seed: 'veil-scan-metropolis' },
]);
const escape = (t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
/** A whole-word matcher in any letter case. */
const anyCaseOf = (name) => new RegExp(`(?<![\\p{L}\\p{N}])${escape(name)}(?![\\p{L}\\p{N}])`, 'iu');
/** Another letter case of a name: every letter's case turned. */
const otherCaseOf = (name) => [...name].map((c) => (c === c.toUpperCase() ? c.toLowerCase() : c.toUpperCase())).join('');
function stringsOf(v, out = []) {
  if (typeof v === 'string') out.push(v);
  else if (Array.isArray(v)) for (const x of v) stringsOf(x, out);
  else if (v && typeof v === 'object') for (const x of Object.values(v)) stringsOf(x, out);
  return out;
}

/** @type {Array<{ seed: string, power: string, typed: string, owner: any }>} */
const TOWNS = [];
beforeAll(async () => {
  await loadGenerationLawPayloads();
  for (const { settType, seed } of BIRTHS) {
    const s = JSON.parse(JSON.stringify(generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, settType, priorityCriminal: 80, selectedStressesRandom: false, selectedStresses: ['infiltrated'] }), null, { seed, customContent: {} })));
    const power = (s.powerStructure?.factions || []).find((f) => f?.hidden === true && typeof f.faction === 'string' && f.faction.trim())?.faction;
    const typed = otherCaseOf(power || '');
    s.history = { ...(s.history || {}), historicalEvents: [...(s.history?.historicalEvents || []), { type: 'political', name: 'A Quiet Bargain', description: `The toll-keeper took coin from ${typed} and said nothing.`, yearsAgo: 2, severity: 'minor' }] };
    TOWNS.push({ seed, power, typed, owner: s });
  }
}, 600000);
afterEach(cleanup);

describe('a hidden power\'s name typed by the game master in another letter case', () => {
  it('NOT VACUOUS: each birth stamps a power hidden, the typed form differs from its name, and the owner\'s History tab prints the event', () => {
    for (const t of TOWNS) {
      expect(t.power, `${t.seed}: a power stamped hidden`).toBeTruthy();
      expect(t.typed).not.toBe(t.power);
      const { container } = render(<HistoryTab settlement={t.owner} />);
      expect(container.textContent, t.seed).toContain(`took coin from ${t.typed}`);
      cleanup();
    }
  });
  it('is in no string of the players\' record at rest, in any letter case', () => {
    const found = TOWNS.flatMap((t) => stringsOf(atRestDossier({ id: t.seed, public_slug: t.seed, name: t.owner.name, tier: t.owner.tier, data: t.owner }).settlement)
      .filter((x) => anyCaseOf(t.power).test(x)).map((x) => `${t.seed} :: ${x}`));
    expect(found).toEqual([]);
  });
  it('the players\' History tab prints it in no letter case', () => {
    const printed = [];
    for (const t of TOWNS) {
      const rec = atRestDossier({ id: t.seed, public_slug: t.seed, name: t.owner.name, tier: t.owner.tier, data: t.owner }).settlement;
      const { container } = render(<HistoryTab settlement={rec} publicDossier playerView />);
      expect(container.textContent, `${t.seed}: the players' tab prints the event`).toContain('A Quiet Bargain');
      if (anyCaseOf(t.power).test(container.textContent || '')) printed.push(t.seed);
      cleanup();
    }
    expect(printed).toEqual([]);
  });
});
