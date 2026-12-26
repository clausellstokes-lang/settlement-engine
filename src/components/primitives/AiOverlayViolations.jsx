/**
 * primitives/AiOverlayViolations: WHERE THE NARRATION DIFFERS FROM THE SETTLEMENT (row 462).
 *
 * The check of a narration (domain/aiOverlayVerifier.js) keeps its findings on `state.aiViolations`; this notice says them to
 * the settlement's maker: two sentences, then one line for each, in the form of the notice beside it
 * (RegenerationDeltaCard): on the paper, its lines parted by the root's hairline, open until it is dismissed (NO FOLDS).
 *
 * Pure presentational: the caller owns the findings and the dismiss. It returns null where there is nothing to say, so a caller
 * can draw it unconditionally.
 */

import { overlayFindingLines } from '../../domain/display/overlayFindingsPrinted.js';
import { NoticeHead, NoticeLines, NOTICE_COLORS as COLORS, NOTICE_FRAME, NOTICE_TEXT } from './RegenerationDeltaCard.jsx';

export function AiOverlayViolations({ violations, settlement = null, onDismiss }) {
  const lines = !violations || violations.ok ? [] : overlayFindingLines(violations.violations, settlement);
  if (!lines.length) return null;

  return (
    <div role="region" aria-label="The enhancement differs from the settlement" style={NOTICE_FRAME}>
      <NoticeHead onDismiss={onDismiss}>
        <span style={{ ...NOTICE_TEXT, color: COLORS.body, flex: 1 }}>
          The enhancement differs from the settlement. The settlement itself has not changed; check these lines before you use the enhancement.
        </span>
      </NoticeHead>
      <div id="ai-violations-body" style={{ padding: '4px 0 6px' }}>
        <NoticeLines lines={lines} />
      </div>
    </div>
  );
}

export default AiOverlayViolations;
