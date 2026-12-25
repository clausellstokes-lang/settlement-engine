/**
 * Presentational pieces for the structured-import reviewer.
 *
 * Keeping evidence rows and effect disclosure separate leaves the controller
 * focused on admission, recovery, and command orchestration.
 */

import {
  BODY,
  BORDER,
  CARD,
  FS,
  INK,
  MUTED,
  SP,
  sans,
  serif_,
} from '../theme.js';
import useIsMobile from '../../hooks/useIsMobile.js';
import { chromeFontSize, proseFontSize } from '../../design/proseScale.js';
import { TIER_LABELS } from '../new/design.js';
import { orderByName } from '../../design/organic/lookOrder.js';

/**
 * The reconciliation form's one control style, as a function of the viewport: the
 * field is chrome, so it takes the phone chrome floor below the breakpoint and its
 * own step above it.
 * @param {boolean} mobile the viewport flag, from `useIsMobile()`
 */
export const reconciliationFieldStyle = (mobile) => ({
  minHeight: 34,
  padding: `${SP.xs}px ${SP.sm}px`,
  border: `1px solid ${BORDER}`,
  background: CARD,
  color: INK,
  fontFamily: sans,
  fontSize: chromeFontSize(FS.xs, mobile),
});

function choiceValue(proposal) {
  if (!proposal.decision) return '';
  if (proposal.decision.action !== 'match') return proposal.decision.action;
  const candidate = proposal.candidates.find(item => (
    item.targetSaveId === proposal.decision.targetSaveId
  ));
  return candidate ? `match:${candidate.candidateId}` : '';
}

function evidenceLabel(candidate) {
  if (candidate.matchClass === 'stable_source_id') return 'same settlement';
  if (candidate.matchClass === 'stable_import_provenance') {
    return 'imported before';
  }
  return 'same name only';
}

export function ImportProposalRow({
  proposal,
  conflicts,
  unsupported,
  onChoose,
}) {
  const mobile = useIsMobile();
  const decisionId = `reconciliation-decision-${proposal.proposalId}`;
  return (
    <li style={{
      // On the page's paper, a hairline between two (second pass, sheet 8, row 881); the choice itself says the rest.
      listStyle: 'none',
      borderTop: `1px solid ${BORDER}`,
      padding: `${SP.md}px 0`,
      display: 'flex',
      flexDirection: 'column',
      gap: SP.sm,
    }}>
      <div style={{
        display: 'flex',
        alignItems: 'baseline',
        gap: SP.sm,
        flexWrap: 'wrap',
      }}>
        <strong style={{ color: INK, fontFamily: serif_, fontSize: FS.md }}>
          {proposal.sourceName}
        </strong>
        {proposal.sourceTier && (
          <span style={{ color: MUTED, fontFamily: sans, fontSize: chromeFontSize(FS.xxs, mobile) }}>
            {TIER_LABELS[proposal.sourceTier] || proposal.sourceTier}
          </span>
        )}
      </div>

      <label
        htmlFor={decisionId}
        style={{ display: 'flex', flexDirection: 'column', gap: SP.xs }}
      >
        <span style={{
          color: BODY,
          fontFamily: sans,
          fontSize: chromeFontSize(FS.xs, mobile),
          fontWeight: 700,
        }}>
          What should happen?
        </span>
        <select
          id={decisionId}
          aria-label={`Choice for ${proposal.sourceName}`}
          value={choiceValue(proposal)}
          onChange={event => onChoose(event.target.value)}
          style={reconciliationFieldStyle(mobile)}
        >
          <option value="">Choose…</option>
          <option value="create">Add as a new settlement</option>
          {proposal.candidates.map(candidate => (
            <option key={candidate.candidateId} value={`match:${candidate.candidateId}`}>
              Use {candidate.targetName} ({evidenceLabel(candidate)})
            </option>
          ))}
          <option value="skip">Skip this settlement</option>
          <option value="defer">Decide later</option>
        </select>
      </label>

      {conflicts.map(conflict => (
        <p key={conflict.conflictId} style={{
          margin: 0,
          color: BODY,
          fontFamily: sans,
          fontSize: proseFontSize(FS.xxs, mobile),
          lineHeight: 1.45,
        }}>
          {conflict.message}
        </p>
      ))}
      {orderByName(unsupported, issue => issue.message).map(issue => (
        <p key={issue.issueId} style={{
          margin: 0,
          color: MUTED,
          fontFamily: sans,
          fontSize: proseFontSize(FS.xxs, mobile),
          lineHeight: 1.45,
        }}>
          Not added: {issue.message}
        </p>
      ))}
    </li>
  );
}

export function ImportPreviewFacts({ preview }) {
  const mobile = useIsMobile();
  const facts = [
    ['New settlements', preview.effects.settlementsToCreate],
    ['Saved settlements used', preview.effects.existingSettlementsToReuse],
    ['Added to this campaign', preview.effects.membershipsToAdd],
    ['Removed from other campaigns', preview.effects.membershipsToRemove],
    ['Settlements moved here', preview.effects.settlementsToRehome],
    ['Already in this campaign', preview.effects.membershipsAlreadyPresent],
    ['Skipped', preview.effects.skipped],
    ['Decided later', preview.effects.deferred],
    ['Links to other settlements not added', preview.effects.relationshipsDeferred],
  ];
  return (
    <dl style={{
      margin: 0,
      display: 'grid',
      gridTemplateColumns: 'minmax(0, 1fr) auto',
    }}>
      {facts.filter(([, value]) => value > 0).map(([label, value]) => (
        <div key={label} style={{ display: 'contents' }}>
          <dt style={{
            padding: `${SP.xs}px 0`,
            borderBottom: `1px solid ${BORDER}`,
            color: BODY,
            fontFamily: sans,
            fontSize: chromeFontSize(FS.xs, mobile),
          }}>
            {label}
          </dt>
          <dd style={{
            margin: 0,
            padding: `${SP.xs}px 0 ${SP.xs}px ${SP.sm}px`,
            borderBottom: `1px solid ${BORDER}`,
            color: INK,
            fontFamily: sans,
            fontSize: chromeFontSize(FS.xs, mobile),
            fontWeight: 800,
            textAlign: 'right',
          }}>
            {value}
          </dd>
        </div>
      ))}
    </dl>
  );
}

export function ImportMembershipTransfers({ session }) {
  const mobile = useIsMobile();
  const transfers = session.preview?.membershipTransfers || [];
  if (transfers.length === 0) return null;
  const proposals = new Map(
    session.proposals.map(proposal => [proposal.proposalId, proposal]),
  );
  return (
    <div style={{
      color: BODY,
      fontFamily: sans,
      fontSize: proseFontSize(FS.xs, mobile),
      lineHeight: 1.45,
    }}>
      <strong style={{ color: INK }}>Moving from other campaigns</strong>
      <ul
        aria-label="Moving from other campaigns"
        style={{ margin: `${SP.xs}px 0 0`, paddingLeft: SP.lg }}
      >
        {orderByName(transfers, transfer => proposals.get(transfer.proposalId)?.sourceName || transfer.saveId).map((transfer) => {
          const proposal = proposals.get(transfer.proposalId);
          const names = orderByName(transfer.fromCampaigns.map(
            item => item.campaignName || item.campaignId,
          ), name => name);
          return (
            <li key={`${transfer.proposalId}:${transfer.saveId}`}>
              {proposal?.sourceName || transfer.saveId} will leave
              {' '}{names.join(', ')} and belong only to this campaign.
            </li>
          );
        })}
      </ul>
    </div>
  );
}
