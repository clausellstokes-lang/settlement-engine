/**
 * Compact usage projection for an authored definition. It deliberately names
 * legacy name-only joins as counted by name and never implies that an item that
 * fits a size already stands in a settlement.
 */

import { useMemo } from 'react';
import { useStore } from '../../store/index.js';
import { BODY, MUTED, FS, SP, sans } from '../theme.js';
import { buildCustomContentUsage } from '../../domain/content/customContentUsage.js';
import { sizesFitted } from './customContentPrinted.js';
import useIsMobile from '../../hooks/useIsMobile.js';
import { proseFontSize } from '../../design/proseScale.js';

function pluralizedCount(count, singular, plural = `${singular}s`) {
  return `${count} ${count === 1 ? singular : plural}`;
}

function usageSummary(counts) {
  const facts = [
    counts.settlements > 0
      ? `in ${pluralizedCount(counts.settlements, 'settlement')}`
      : 'in no settlement yet',
  ];
  if (counts.heraldMentions > 0) {
    facts.push(`${pluralizedCount(counts.heraldMentions, 'mention')} in the Herald and the Chronicle`);
  }
  if (counts.dependents > 0) {
    facts.push(`${counts.dependents} other ${counts.dependents === 1 ? 'item links' : 'items link'} to it`);
  }
  return facts.join(' \u00b7 ');
}

export default function CustomContentUsageEcho({ bucket, item, customContent }) {
  const mobile = useIsMobile();
  const savedSettlements = useStore((state) => state.savedSettlements || []);
  const campaigns = useStore((state) => state.campaigns || []);
  const usage = useMemo(() => buildCustomContentUsage({
    bucket,
    item,
    customContent,
    savedSettlements,
    campaigns,
  }), [bucket, item, customContent, savedSettlements, campaigns]);

  const inferred = [
    ...usage.settlements,
    ...usage.activations,
    ...usage.heraldMentions,
  ].some((entry) => entry.confidence === 'legacy-name');
  const summary = usageSummary(usage.counts);
  return (
    <div
      data-testid="custom-content-usage-echo"
      style={{
        marginTop: SP.xs,
        fontFamily: sans,
        fontSize: proseFontSize(FS.micro, mobile),
        color: MUTED,
        lineHeight: 1.5,
      }}
    >
      <span style={{ color: BODY }}>
        Fits {sizesFitted(usage.eligibility)}
      </span>
      {' · '}{summary}
      {inferred && (
        <span>
          {' · some of these are counted by name alone'}
        </span>
      )}
    </div>
  );
}
