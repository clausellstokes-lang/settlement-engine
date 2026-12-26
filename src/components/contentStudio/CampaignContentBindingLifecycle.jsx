/**
 * Campaign content migration and rollback.
 *
 * This surface never edits the account environment or a historical binding.
 * It forges a same-seed comparison, shows the exact definition/environment
 * delta, and submits that reviewed receipt through the campaign saved-map CAS.
 */

import { useState } from 'react';

import { useStore } from '../../store/index.js';
import {
  BORDER as BOR,
  FS,
  MUTED as MUT,
  SECOND as SEC,
  swatch, seenThrough,
} from '../theme.js';
import Button from '../primitives/Button.jsx';
import LaunchGatedExport from '../primitives/LaunchGatedExport.jsx';
import { selectExportStaff } from '../primitives/exportLaunchGate.js';
import {
  CONTENT_BINDING_SAMPLE_ABSENT, ENGINE_LOCAL_ABSENT, engineServiceBuild,
} from '../../lib/engineAbsentPaths.js';
import useIsMobile from '../../hooks/useIsMobile.js';
import { chromeFontSize, proseFontSize } from '../../design/proseScale.js';
import { definitionName, warnReason } from './customContentLifecycleSupport.jsx';

const REVIEW_FAILED = 'The campaign content change could not be reviewed.';
const APPLY_FAILED = 'The campaign binding could not be persisted.';

const CHANGE_PRINTED = Object.freeze({
  added: 'Added',
  removed: 'Removed',
  'revision-changed': 'Changed',
});

/** The name an item has in the versions compared, the new one first. */
function changedItemName(definitionId, bindings) {
  const found = bindings
    .flatMap(binding => binding?.resolvedDefinitions || [])
    .find(entry => entry.definitionId === definitionId);
  return definitionName({ name: found?.data?.name || found?.data?.label });
}

function materializedCount(sample, side) {
  const projection = sample?.[side] || {};
  return (
    (projection.institutions?.length || 0)
    + (projection.resources?.length || 0)
    + (projection.services?.length || 0)
  );
}

function BindingRow({ binding, version, onReview }) {
  const mobile = useIsMobile();
  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      gap: 8,
      flexWrap: 'wrap',
      border: `1px solid ${BOR}`,
      padding: '7px 9px',
    }}>
      <span style={{ color: SEC, fontSize: chromeFontSize(FS.xs, mobile) }}>
        <strong>{binding.resolvedDefinitions?.length || 0}</strong>{' '}
        pinned definitions
      </span>
      <span style={{
        color: MUT,
        fontSize: chromeFontSize(FS.micro, mobile),
        overflowWrap: 'anywhere',
      }}>
        Version {version}
      </span>
      <Button
        variant="secondary"
        size="sm"
        onClick={() => onReview(binding.bindingHash)}
        style={{ marginLeft: 'auto' }}
      >
        Review campaign rollback
      </Button>
    </div>
  );
}

function ReviewPanel({ review, currentBinding, busy, onCancel, onConfirm }) {
  const mobile = useIsMobile();
  if (!review) return null;
  const changes = review.definitionChanges || [];
  const visible = changes.slice(0, 10);
  const sample = review.sameSeedSample;
  const itemCount = review.plan.targetBinding.resolvedDefinitions.length;
  return (
    <div
      role="group"
      aria-label="Campaign content binding confirmation"
      style={{
        border: `1px solid ${seenThrough(swatch.magic, '55')}`,
        background: seenThrough(swatch.magic, '08'),
        padding: '9px 10px',
        marginTop: 8,
      }}
    >
      <div style={{ color: SEC, fontSize: proseFontSize(FS.xs, mobile), lineHeight: 1.5 }}>
        This version holds {itemCount} {itemCount === 1 ? 'item' : 'items'}.{' '}
        {changes.length} {changes.length === 1 ? 'is' : 'are'} new, changed or removed.
      </div>
      {sample && (
        <div style={{
          marginTop: 6,
          color: MUT,
          fontSize: proseFontSize(FS.micro, mobile),
          lineHeight: 1.45,
        }}>
          Same-seed unsaved sample: {materializedCount(sample, 'before')} custom entities before
          {' → '}{materializedCount(sample, 'after')} after.
        </div>
      )}
      {visible.length > 0 && (
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          gap: 3,
          marginTop: 7,
        }}>
          {visible.map(change => (
            <div
              key={change.definitionId}
              style={{ color: MUT, fontSize: chromeFontSize(FS.micro, mobile) }}
            >
              <strong style={{ color: SEC }}>{CHANGE_PRINTED[change.change]}</strong>
              : {changedItemName(change.definitionId, [review.plan.targetBinding, currentBinding])}
            </div>
          ))}
          {changes.length > visible.length && (
            <span style={{ color: MUT, fontSize: chromeFontSize(FS.micro, mobile) }}>
              {changes.length - visible.length} additional definition changes
            </span>
          )}
        </div>
      )}
      <div style={{
        display: 'flex',
        gap: 8,
        flexWrap: 'wrap',
        marginTop: 8,
      }}>
        <Button
          variant="ai"
          size="sm"
          busy={busy}
          disabled={busy}
          onClick={onConfirm}
        >
          Apply reviewed campaign binding
        </Button>
        <Button
          variant="secondary"
          size="sm"
          disabled={busy}
          onClick={onCancel}
        >
          Cancel
        </Button>
      </div>
    </div>
  );
}

export default function CampaignContentBindingLifecycle() {
  const mobile = useIsMobile();
  const activeCampaignId = useStore(state => state.activeCampaignId);
  const campaign = useStore(state => (
    (state.campaigns || []).find(candidate => (
      String(candidate?.id) === String(state.activeCampaignId)
    )) || null
  ));
  const previewMigration = useStore(
    state => state.previewCampaignContentBindingMigration,
  );
  const previewRollback = useStore(
    state => state.previewCampaignContentBindingRollback,
  );
  const applyMigration = useStore(
    state => state.applyCampaignContentBindingMigration,
  );
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [review, setReview] = useState(null);
  const [message, setMessage] = useState(null);
  const [error, setError] = useState(null);
  // A build without an engine cannot forge the review's same-seed sample (ENGINE-5 unit 2,
  // path a): a non-staff viewer meets the launch teaser on the review control, staff the
  // path's plain sentence when the review answers `engine_local_absent`.
  const staff = useStore(selectExportStaff);
  const reviewGated = engineServiceBuild() && !staff;

  if (!activeCampaignId || !campaign?.contentBinding) return null;

  const beginReview = async (targetHash = null) => {
    setBusy(true);
    setReview(null);
    setMessage(null);
    setError(null);
    try {
      const next = targetHash
        ? await previewRollback?.(campaign.id, targetHash)
        : await previewMigration?.(campaign.id);
      if (!next?.ok) {
        warnReason('campaign content review refused', next?.message || next?.reason);
        setError(
          next?.reason === 'campaign_content_binding_already_active'
            ? 'This campaign already uses the active account environment.'
            : next?.reason === ENGINE_LOCAL_ABSENT ? CONTENT_BINDING_SAMPLE_ABSENT
            : REVIEW_FAILED,
        );
        return;
      }
      setReview(next);
    } catch (previewError) {
      warnReason('campaign content review failed', previewError);
      setError(REVIEW_FAILED);
    } finally {
      setBusy(false);
    }
  };

  const applyReview = async () => {
    if (!review || busy) return;
    setBusy(true);
    setMessage(null);
    setError(null);
    try {
      const receipt = await applyMigration?.(campaign.id, review);
      if (
        !receipt?.ok
        || receipt.status !== 'applied'
        || receipt.persistence?.state !== 'confirmed'
      ) {
        warnReason('campaign content change refused', receipt?.message || receipt?.reason);
        setError(
          receipt?.reason === 'campaign_content_binding_conflict'
            ? 'Another tab or device changed this campaign binding first. '
              + 'The remote binding is now loaded; forge a new review before applying.'
            : receipt?.reason === 'campaign_content_persistence_unknown'
              ? 'Cloud confirmation was interrupted. Retry this exact review; '
                + 'the command is idempotent and will not overwrite a newer binding.'
              : receipt?.status === 'stale'
                ? 'The campaign binding changed after review. Forge a new review before applying.'
            : 'The campaign binding was not durably confirmed.',
        );
        return;
      }
      setReview(null);
      setMessage(
        review.plan.kind === 'campaign.content-binding.rollback'
          ? 'The prior immutable binding is active as a new forward campaign revision.'
          : 'The reviewed account environment is now pinned to this campaign.',
      );
    } catch (applyError) {
      warnReason('campaign content change failed', applyError);
      setError(APPLY_FAILED);
    } finally {
      setBusy(false);
    }
  };

  // The record keeps every version in the order it came, the one in use among them, so a place in it never moves (row 1772).
  const historical = (campaign.contentBindingHistory || [])
    .map((binding, index) => ({ binding, version: index + 1 }))
    .filter(({ binding }) => binding.bindingHash !== campaign.contentBinding.bindingHash);

  return (
    <section style={{
      marginBottom: 12,
      padding: '8px 12px',
      border: `1px solid ${BOR}`,
    }}>
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: 8,
        flexWrap: 'wrap',
      }}>
        <span style={{
          color: swatch.magic,
          fontSize: chromeFontSize(FS.xxs, mobile),
          fontWeight: 800,
          textTransform: 'uppercase',
          letterSpacing: '0.05em',
        }}>
          Active campaign content
        </span>
        <span style={{ color: SEC, fontSize: chromeFontSize(FS.xs, mobile) }}>
          <strong>{campaign.contentBinding.resolvedDefinitions.length}</strong>{' '}
          pinned definitions
        </span>
        <Button
          variant="ghost"
          size="sm"
          aria-expanded={open}
          aria-controls="campaign-content-binding-history"
          onClick={() => {
            setOpen(value => !value);
            setReview(null);
            setMessage(null);
            setError(null);
          }}
          style={{ marginLeft: 'auto' }}
        >
          {open ? 'Hide campaign revisions' : 'Manage campaign content'}
        </Button>
      </div>
      {open && (
        <div id="campaign-content-binding-history" style={{ marginTop: 8 }}>
          <div style={{
            color: MUT,
            fontSize: proseFontSize(FS.micro, mobile),
            lineHeight: 1.5,
          }}>
            Campaign simulation reads only this portable cutoff. Migrating never
            follows future library edits; rollback activates an earlier snapshot
            without rewriting history.
          </div>
          <LaunchGatedExport gated={reviewGated} sentence={CONTENT_BINDING_SAMPLE_ABSENT}>
            <Button
              variant="secondary"
              size="sm"
              disabled={busy}
              onClick={() => beginReview()}
              style={{ marginTop: 8 }}
            >
              Review active account environment
            </Button>
          </LaunchGatedExport>
          {historical.length > 0 && (
            <div style={{
              display: 'flex',
              flexDirection: 'column',
              gap: 5,
              marginTop: 8,
            }}>
              {historical.map(({ binding, version }) => (
                <BindingRow
                  key={binding.bindingHash}
                  binding={binding}
                  version={version}
                  onReview={beginReview}
                />
              ))}
            </div>
          )}
          <ReviewPanel
            review={review}
            currentBinding={campaign.contentBinding}
            busy={busy}
            onCancel={() => setReview(null)}
            onConfirm={applyReview}
          />
          {message && (
            <div role="status" style={{
              color: SEC,
              fontSize: chromeFontSize(FS.xs, mobile),
              marginTop: 8,
            }}>
              {message}
            </div>
          )}
          {error && (
            <div role="alert" style={{
              color: swatch.danger,
              fontSize: chromeFontSize(FS.xs, mobile),
              marginTop: 8,
            }}>
              {error}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
