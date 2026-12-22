/**
 * Player-safe presentation for custom-chain activation evidence.
 *
 * The runtime record keeps compact machine reasons. UI and export surfaces use
 * this leaf so they never expose internal ids or invent a "running" claim for
 * legacy saves that predate activation evidence.
 */

/** @typedef {'active'|'blocked'|'ineligible'|'unverified'} CustomChainPresentationState */
/**
 * @typedef {Object} CustomChainPresentationReason
 * @property {string} [code]
 * @property {string} [component]
 * @property {unknown} [tierMin]
 * @property {unknown} [tierMax]
 * @property {string} [requiredKind]
 */
/**
 * @typedef {Object} CustomChainPresentationSource
 * @property {{state?: string, reasons?: CustomChainPresentationReason[]}} [activation]
 * @property {string} [status]
 */

export const CUSTOM_CHAIN_STATE_PRESENTATION = Object.freeze({
  active: Object.freeze({
    label: 'Active',
    summary: 'Every part of this chain is here, and its goods can be traded.',
    color: '#1a5a28',
    background: '#f0faf2',
    border: '#a8d8b0',
  }),
  blocked: Object.freeze({
    label: 'Blocked',
    summary: 'Some part of this chain is missing here.',
    color: '#8a5010',
    background: '#fdf8ec',
    border: '#e0c070',
  }),
  ineligible: Object.freeze({
    label: 'Not for this size',
    summary: 'Some part of this chain does not belong in a settlement of this size.',
    color: '#6b5340',
    background: '#f8f5f0',
    border: '#c8b898',
  }),
  unverified: Object.freeze({
    label: 'Not checked',
    summary: 'This settlement was forged in an older version of the site, which did not check custom chains.',
    color: '#6b5340',
    background: '#f8f5f0',
    border: '#c8b898',
  }),
});

/** @param {unknown} value */
function title(value) {
  const text = String(value || '');
  return text ? text.charAt(0).toUpperCase() + text.slice(1) : '';
}

/**
 * @param {CustomChainPresentationSource|null|undefined} chain
 * @returns {CustomChainPresentationState}
 */
export function customSupplyChainStateOf(chain) {
  const state = chain?.activation?.state;
  if (state === 'active' || state === 'blocked' || state === 'ineligible') {
    return state;
  }
  if (chain?.status === 'blocked' || chain?.status === 'ineligible') {
    return chain.status;
  }
  return 'unverified';
}

/** @param {CustomChainPresentationReason|null|undefined} reason */
export function customSupplyChainReasonText(reason) {
  const component = String(reason?.component || 'A required component');
  switch (reason?.code) {
    case 'outside_tier': {
      const min = reason.tierMin ? title(reason.tierMin) : '';
      const max = reason.tierMax ? title(reason.tierMax) : '';
      if (min && max) return `${component} is eligible from ${min} through ${max}.`;
      if (min) return `${component} belongs in a ${String(min).toLowerCase()} or larger.`;
      if (max) return `${component} is limited to ${max}-or-smaller settlements.`;
      return `${component} does not belong in a settlement of this size.`;
    }
    case 'not_materialized':
      return `${component} is not in this settlement.`;
    case 'materialization_ambiguous':
      return `Something here is named ${component}, but it may not be the one this chain was made with.`;
    case 'resource_depleted':
      return `${component} is present but depleted.`;
    case 'definition_unavailable':
      return `${component} is not in the custom content this settlement uses.`;
    case 'dependency_unavailable':
      return `The ${String(reason.requiredKind || 'component')} ${component} needs is not in the custom content this settlement uses.`;
    case 'review_evidence_missing':
      return `${component} was reviewed in an older version of the site. Review the chain again before it can trade.`;
    case 'reviewed_projection_changed':
      return 'This chain changed after it was reviewed. Review it again before it can trade.';
    case 'reviewed_revision_changed':
      return `${component} changed after this chain was reviewed. Review the chain again before it can trade.`;
    case 'unreviewable_projection':
      return 'This chain was made in an older version of the site. Review it again before it can trade.';
    default:
      return reason?.component ? `${component} is not currently available.` : 'A part of this chain is not available here.';
  }
}

/** @param {CustomChainPresentationSource|null|undefined} chain */
export function customSupplyChainPresentation(chain) {
  const state = customSupplyChainStateOf(chain);
  const style = CUSTOM_CHAIN_STATE_PRESENTATION[state];
  const reasons = (chain?.activation?.reasons || [])
    .map(customSupplyChainReasonText)
    .filter(Boolean);
  return { state, ...style, reasons };
}
