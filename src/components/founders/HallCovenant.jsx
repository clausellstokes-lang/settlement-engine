/**
 * founders/HallCovenant.jsx — THE COVENANT, as an illuminated document (§2/§2b).
 *
 * One surface states the deal; the Hall embodies it. The product already renders
 * a treaty as a document a DM can read — the covenant is the house's own treaty
 * with its founders, rendered by the same discipline: a heavy gold rule opens it,
 * a hairline closes it, and the tense is permanent throughout.
 *
 * THE COPY IS LOAD-BEARING AND IS PINNED. Not one line may speak of payment,
 * price, purchase, or seats remaining for sale: the purchase class was abolished
 * before it ever sold (§1), and the covenant is the surface most likely to have
 * inherited the old sentence. tests/components/foundersHallPage.test.jsx asserts
 * the absence of that whole vocabulary.
 */
import { HALL, covenantProseStyle, quietLineStyle } from './hallRegister.js';
import { HALL_CHAIR_COUNT } from '../../lib/foundersHall.js';
import { SP, FS, serif_ } from '../theme.js';
import useIsMobile from '../../hooks/useIsMobile.js';

export default function HallCovenant() {
  const mobile = useIsMobile();
  return (
    <section
      aria-label="The Founders’ Covenant"
      style={{
        borderTop: `2px solid ${HALL.gold}`,
        borderBottom: `1px solid ${HALL.rule}`,
        padding: `${SP.lg}px 0`,
        display: 'flex', flexDirection: 'column', gap: SP.sm,
      }}
    >
      <h2 style={{
        margin: 0, fontFamily: serif_, fontSize: FS.lg, fontWeight: 700,
        letterSpacing: '0.04em', color: HALL.gold,
      }}>
        The Founders’ Covenant
      </h2>
      <p style={covenantProseStyle}>
        The Hall has {HALL_CHAIR_COUNT} chairs. They are given by invitation and are
        not for sale. Each is held by one founder.
      </p>
      <p style={covenantProseStyle}>
        A founder has the paid Cartographer tier&rsquo;s features, with no renewal.
      </p>
      <p style={{ ...quietLineStyle(mobile), color: HALL.faint }}>
        A founder is shown only by the display name they chose.
      </p>
    </section>
  );
}
