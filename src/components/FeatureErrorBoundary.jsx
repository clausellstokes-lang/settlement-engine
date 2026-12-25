/**
 * FeatureErrorBoundary.jsx — reusable error boundary for high-stakes feature
 * panels.
 *
 * The app previously had boundaries in only two places: the root (main.jsx) and
 * SettlementDetail's DetailErrorBoundary. Everything else — the live dossier
 * tab render, the world map, the community gallery — would propagate an
 * uncaught render throw all the way to the root boundary, which blanks the
 * ENTIRE app to a raw error dump. A single malformed settlement / map / gallery
 * payload should degrade to a recoverable in-place fallback, not a white screen.
 *
 * This is a class component because React error boundaries can only be class
 * components (getDerivedStateFromError / componentDidCatch have no hook form).
 * It mirrors the two existing patterns it consolidates:
 *   • SettlementDetail's old boundary (gone since 2026-12-25: this one stands there) — small
 *     fallback + a console.error scoped log.
 *   • the root ErrorBoundary (main.jsx) — reportError() telemetry.
 * Doing BOTH gives defense-in-depth: the panel recovers locally AND the failure
 * is still reported, so a swallowed throw never becomes an invisible bug.
 *
 * `resetKeys`: pass values that identify the content being rendered (e.g. a
 * settlement id, the active tab). When any of them changes, the boundary clears
 * its error state and re-renders children — so navigating away from the broken
 * input recovers automatically without a remount or page reload.
 *
 * `kind`: which part of the site broke, a row of lib/reportKinds.js. `seed`: the settlement drawn here, null where it
 * has none to give (a shared copy); left out, the store is asked. A file that did not arrive (a lost connection, a new
 * release) is no fault of the part it belongs to and is told as such, 'late_part'.
 */
import { Component } from 'react';
import { reportError } from '../lib/errorReporter.js';
import { STALE_DEPLOY_EVENT, isChunkLoadError, isStaleDeployNoticeShown } from '../lib/staleDeploy.js';
import { askAgain } from '../lib/lazyAgain.js';
import Button from './primitives/Button.jsx';
import { FS, SP, sans } from './theme.js';

/** Shallow per-element comparison of two resetKeys arrays. */
function keysChanged(a, b) {
  if (a === b) return false;
  if (!Array.isArray(a) || !Array.isArray(b) || a.length !== b.length) return true;
  for (let i = 0; i < a.length; i += 1) {
    if (!Object.is(a[i], b[i])) return true;
  }
  return false;
}

export default class FeatureErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { error: null, staleNotice: false };
    this.handleRetry = this.handleRetry.bind(this);
    this.handleStale = () => this.setState({ staleNotice: true });
  }

  // ⭐ ONE EVENT, ONE PROMPT (site defects B, P14, 2026-12-06). A tab left open across a
  // deploy fails its next lazy chunk, and the stale-deploy recovery (lib/staleDeploy.js)
  // raises its strip, which tells the reader to save first and reload. This box said the
  // same thing in a second style. When the error caught here is a lazy chunk and the strip
  // is up, the box yields to it. Every other failure keeps its box. The strip is raised
  // after the failure (the recovery first asks the server), so the boundary listens.
  componentDidMount() {
    if (typeof window !== 'undefined') window.addEventListener(STALE_DEPLOY_EVENT, this.handleStale);
  }

  componentWillUnmount() {
    if (typeof window !== 'undefined') window.removeEventListener(STALE_DEPLOY_EVENT, this.handleStale);
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    const label = this.props.label || 'feature';
    this.props.onBreak?.();
    // Local, scoped log (mirrors DetailErrorBoundary) …
    console.error(`[${label}] render failed`, error, info);
    // … plus structured telemetry (mirrors the root boundary), so the recovery
    // never hides the failure from monitoring.
    reportError(error, {
      kind: isChunkLoadError(error) ? 'late_part' : this.props.kind || 'react.render.feature',
      componentStack: info?.componentStack,
      ...('seed' in this.props ? { seed: this.props.seed } : null),
    });
  }

  componentDidUpdate(prevProps) {
    // Auto-recover when the identifying inputs change (e.g. user navigated to a
    // different settlement / tab). The conditional guard is the documented
    // React pattern for resetKeys-style recovery: it only runs while errored and
    // only when the keys actually changed, so it can't loop.
    if (this.state.error && keysChanged(prevProps.resetKeys, this.props.resetKeys)) {
      this.handleRetry();
    }
  }

  handleRetry() {
    askAgain(); // a file that did not arrive is asked for again
    this.setState({ error: null });
  }

  render() {
    if (this.state.error) {
      if (isChunkLoadError(this.state.error) && (this.state.staleNotice || isStaleDeployNoticeShown())) return null;
      // A caller may supply a bespoke fallback (element, or a render function
      // given the error + a retry callback). Otherwise use the default card.
      const { fallback } = this.props;
      if (typeof fallback === 'function') return fallback(this.state.error, this.handleRetry);
      if (fallback !== undefined && fallback !== null) return fallback;

      const title = this.props.fallbackTitle || 'This could not be shown.';
      return (
        <div
          role="alert"
          // A LINE ON THE PAGE'S OWN PAPER (the second pass, row 1043): no box, ground or seal; the page round it still stands.
          style={{ margin: SP.md, color: 'var(--oc-ink-body)', fontSize: FS['14'], lineHeight: 1.5, fontFamily: sans }}
        >
          <div style={{ marginBottom: SP.sm }}>{title}</div>
          <Button variant="secondary" size="sm" onClick={this.handleRetry} style={{ minHeight: 44 }}>
            Try again
          </Button>
        </div>
      );
    }
    return this.props.children;
  }
}
