/**
 * tests/ui/renameHidesMeetingCards.test.js: A CARRIED HIDE IS CLOSED AT EVERY ID ITS CARD HAS AFTER THE RENAME, WHERE CARDS MEET UNDER
 * ONE TRUE ID (RENAME 2, label N1). Two cards that share a true id after a rename and are drawn apart: the hidden one's own ids are
 * each closed (`townPages/renameHides.js :: renameSaveCheck`).
 */
import { describe, it, expect, beforeAll } from 'vitest';
import { CARD_KINDS, writeShareVeil } from '../../src/domain/display/galleryVeil.js';
import { renameSaveCheck } from '../../src/components/townPages/renameHides.js';
import { applyTownChange } from '../../src/domain/townEdit/door.js';
import { loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { UNSEEN_STABLE_PART } from '../../src/domain/display/unseenCaptureIds.js';

const HIDDEN = 'Brotherhood of the Salt Ring Smugglers';
const LONG = `Old ${HIDDEN} Quay Hall`;
const TOWN = () => ({
  name: 'Saltford', tier: 'town', thesis: 'Saltford trades in salt and rope.',
  powerStructure: { factions: [
    { faction: 'Town Council of Saltford', category: 'civic', power: 60, isGoverning: true, desc: 'The council meets weekly.', goals: ['order'] },
    { faction: 'Qx', category: 'economic', power: 40, desc: 'They coil hemp by the quay at dawn.', goals: ['trade'] },
    { faction: HIDDEN, category: 'criminal', power: 20, hidden: true, desc: 'They run salt past the gate.', goals: ['coin'] },
  ] },
  conflicts: [
    { parties: ['Qx', 'Town Council of Saltford'], issue: 'tolls first year', description: 'The first quarrel.' },
    { parties: ['Qx', 'Town Council of Saltford'], issue: 'tolls second year', description: 'The second quarrel.' },
  ],
  institutions: [], npcs: [],
});
const idOf = (card) => CARD_KINDS.conflict.idOf(card);
/** the id a quarrel is drawn under for visitors: its parties' hidden name read as an unseen interest's */
const drawnOf = (card) => idOf({ ...card, parties: card.parties.map((p) => p.replace(HIDDEN, UNSEEN_STABLE_PART.replace(/_/g, ' '))) });
let step;
beforeAll(async () => {
  await loadGenerationLawPayloads();
  const town = TOWN();
  const renames = [['Qx', LONG]];
  const r = applyTownChange({ id: 's', name: town.name, settlement: town }, { kind: 'rename-powers', renames });
  if (!r.ok) throw new Error(`the door refused: ${r.code}`);
  step = { change: { kind: 'rename-powers', renames }, town: { settlement: r.town.settlement } };
}, 120_000);

describe('a carried hide is closed at every id its card has, where cards meet under one true id', () => {
  it('ANCHOR: after the rename the two quarrels share one true id and are drawn apart', () => {
    const [a, b] = step.town.settlement.conflicts;
    expect(idOf(a)).toBe(idOf(b));
    expect(drawnOf(a)).not.toBe(drawnOf(b));
    expect(idOf(TOWN().conflicts[0])).not.toBe(idOf(TOWN().conflicts[1]));
  });

  it('a hide of the first quarrel is closed at its true id and at its own drawn id', () => {
    const first = TOWN().conflicts[0];
    const check = renameSaveCheck(writeShareVeil(null, [{ address: `card:conflict:${idOf(first)}`, hidden: true }]), TOWN(), [step]);
    expect(check.refuse).toBe(null);
    const [a, b] = step.town.settlement.conflicts;
    expect(check.close).toContain(`card:conflict:${idOf(a)}`);
    expect(check.close).toContain(`card:conflict:${drawnOf(a)}`);
    // the second card under the same true id is drawn apart: its own drawn id is closed too
    expect(check.close).toContain(`card:conflict:${drawnOf(b)}`);
  });
});
