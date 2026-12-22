/**
 * @vitest-environment jsdom
 *
 * Row 1824: every kind of change a recap can propose is printed by the name its own page
 * prints, on every Surveyor surface that names one. The walk covers the whole vocabulary
 * the compiler is given, so a kind added later is walked the day it arrives.
 */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';

vi.mock('../../src/store/index.js', () => ({ useStore: Object.assign(() => null, { getState: () => ({}) }) }));

import ProposalCard from '../../src/components/surveyor/ProposalCard.jsx';
import { ProposalMessage, acceptNote } from '../../src/components/surveyor/SurveyorWorkshop.jsx';
import { buildOpVocabulary } from '../../src/domain/intent/opVocabulary.js';
import { actionLabel } from '../../src/domain/events/actionLabel.js';
import { PARTY_IMPACT_KINDS } from '../../src/domain/worldPulse/partyImpactKinds.js';
import { changeKinds, changeName } from '../../src/lib/intent/changeName.js';
import { consentGuardsFor } from '../../src/lib/intent/interpretApply.js';

const { canonEventTypes, partyImpactKinds } = buildOpVocabulary();
const OPS = [
  ...canonEventTypes.map((opType) => ({ family: 'canon_event', opType })),
  ...partyImpactKinds.map((opType) => ({ family: 'party_impact', opType })),
];
afterEach(cleanup);

describe('the names of proposed changes', () => {
  it('each is the name its own page prints', () => {
    expect(OPS.length).toBeGreaterThan(50);
    for (const type of canonEventTypes) expect(changeName(type)).toBe(actionLabel(type));
    for (const kind of partyImpactKinds) expect(changeName(kind)).toBe(PARTY_IMPACT_KINDS[kind].label);
    expect(changeName('KILL_NPC')).toBe('Kill / remove NPC');
    expect(changeName('ease_stressor')).toBe('Ease a crisis');
  });

  it('no surface prints a key, for any kind of change', () => {
    for (const op of OPS) {
      const flagged = { ...op, label: 'inferred', protectedFlags: ['canon_identity'], params: { targetId: 'Mara', payload: { severity: 0.8 } } };
      render(<ProposalCard id="card" op={flagged} decision={{ action: 'edit' }} onDecide={() => {}} />);
      render(<ProposalMessage ops={[flagged]} />);
      const name = changeName(op.opType);
      const said = [
        screen.getByTestId('card').textContent,
        screen.getByLabelText(`Consent to the protected op ${name}`).getAttribute('aria-label'),
        screen.getByTestId('surveyor-proposal').textContent,
        acceptNote({ staged: [], blocked: [{ index: 0 }] }, [flagged]),
        consentGuardsFor([{ index: 0 }], { reviewRef: 'review:1', ops: [flagged] })[0].message,
      ];
      for (const line of said) {
        expect(line).toContain(name);
        expect(line).not.toContain(op.opType); // anchored: the change's name is read from this same line just above
        expect(line).not.toMatch(/targetId|payload|[a-z]_[a-z]|[A-Z]_[A-Z]/); // anchored: as above
      }
      cleanup();
    }
  });

  it('Edit offers the kinds of the proposal\'s own family, each name once', () => {
    for (const [family, keys] of [['canon_event', canonEventTypes], ['party_impact', partyImpactKinds]]) {
      const kinds = changeKinds(family, keys[0]);
      expect(kinds.map((k) => k.key)).toEqual(keys);
      expect(new Set(kinds.map((k) => k.name)).size).toBe(keys.length);
    }
  });
});
