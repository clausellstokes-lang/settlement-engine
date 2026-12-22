/**
 * FactionEventBanner: the note over the list of a maker's own powers.
 *
 * Custom factions never reach generation: the tier filter passes the factions bucket through untouched
 * (TIER_GATED_BUCKETS) and generation materializes nothing from it, both pinned by
 * tests/domain/customContentTierGates.test.js. A power enters an existing settlement by the event "Add a power".
 */

import { navigate } from '../../hooks/useRoute.js';
import { BODY, FS } from '../theme.js';
import Button from '../primitives/Button.jsx';
import useIsMobile from '../../hooks/useIsMobile.js';
import { proseFontSize } from '../../design/proseScale.js';
import { PART } from './customContentLook.js';

export default function FactionEventBanner() {
  const mobile = useIsMobile();
  return (
    <div style={PART}>
      <div style={{ fontSize: proseFontSize(FS.sm, mobile), color: BODY, lineHeight: 1.5, marginBottom: 6 }}>
        A new settlement never starts with a power of yours. You bring it into one with the event “Add a power”.
      </div>
      <Button variant="secondary" size="sm" onClick={() => navigate('settlements')}>Open the Library</Button>
    </div>
  );
}
