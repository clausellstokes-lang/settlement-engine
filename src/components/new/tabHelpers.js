// Shared utility functions for all tab components

// ── foodNarrative ─────────────────────────────────────────────────────────────
export function foodNarrative(fb, config) {
  if (!fb) return null;
  const route = config?.tradeRouteAccess || 'road';
  const deficit = fb.deficit > 0;
  const pct = fb.deficitPercent || 0;
  if (!deficit) return null; // Let the surplus path use its inline fallback
  if (route === 'isolated') return `Isolated with a ${pct}% food deficit. No trade routes cover the gap, so any supply disruption becomes an immediate survival crisis.`;
  if (route === 'port') return `Imports ${pct}% of food needs via port. Sea supply is reliable until it isn't. A blockade or naval threat converts this dependency into a famine countdown.`;
  if (route === 'river') return `River supply covers ${pct}% of food needs. Upstream disruption propagates downstream within weeks.`;
  return null; // Let inline fallback handle standard road/crossroads
}
