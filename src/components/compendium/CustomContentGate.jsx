/**
 * CustomContentGate.jsx — the free/anon premium upsell for My Custom Content.
 *
 * Split out of CustomContent.jsx (which holds the authoring manager) so the
 * manager file stays under the component-size ratchet. Re-exported through
 * CustomContent.jsx so existing import sites keep working.
 */
import { BODY, FS } from '../theme.js';
import { PART, PART_HEAD } from './customContentLook.js';
import { useStore } from '../../store/index.js';
import { navigate } from '../../hooks/useRoute.js';
import { getTierDisplayName } from '../../config/pricing.js';
import Button from '../primitives/Button.jsx';
import AvailableAtLaunchPill from '../primitives/AvailableAtLaunchPill.jsx';
import { purchasesOpen } from '../../lib/launchGate.js';
import UnderDevelopmentMark from '../UnderDevelopmentMark.jsx';
import { DOOR, doorClosed } from '../../lib/underDevelopment.js';

// ── Premium upsell card (shown to free / anon users in the Custom tab) ─────
export function CustomContentUpsell({ existingCount, isAnon }) {
  const setAuthModalOpen = useStore(s => s.setAuthModalOpen);
  // Purchases stay closed until launch (lib/launchGate.js): the upgrade CTA is
  // disabled and wears the Available at launch pill.
  const purchasesAreOpen = purchasesOpen();
  // ONE DOOR, ONE MARK (the chair's N-136 point 2 (c)): while the custom content door is
  // shut (lib/underDevelopment.js) the card wears the door's own two words beside its name
  // and no launch pill, whatever the launch's gate says.
  const doorShut = doorClosed(DOOR.CUSTOM_CONTENT);
  const launchPill = !purchasesAreOpen && !doorShut;
  return (
    <div style={PART}>
      <div style={PART_HEAD}>
        Custom content
        <UnderDevelopmentMark doors={DOOR.CUSTOM_CONTENT} />
      </div>
      <p style={{ fontSize: FS.md, color: BODY, lineHeight: 1.55, margin: '0 0 12px' }}>
        Make your own institutions, services, resources, trade goods, crises, deities, traditions and powers, saved to
        your account. Custom content comes with Cartographer.
      </p>

      {existingCount > 0 && (
        <p style={{ fontSize: FS.md, color: BODY, lineHeight: 1.55, margin: '0 0 12px' }}>
          {`You still have ${existingCount} custom item${existingCount === 1 ? '' : 's'}. You can read ${existingCount === 1 ? 'it' : 'them'} below.`}
        </p>
      )}

      {isAnon ? (
        // An anonymous reader used to get a bare SENTENCE naming two actions with
        // no control for either, while the free tier one line below got a real
        // button. Both doors are now real: an account is free and live (making an
        // account is not a purchase), and the tier door is the same conversion CTA
        // its thirteen siblings render — launch-locked with the pill until
        // purchases open (lib/launchGate.js). The tier word comes from the pricing
        // catalog, never hand-typed.
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <Button variant="primary" size="lg" onClick={() => setAuthModalOpen(true)}>
            Sign in
          </Button>
          <Button
            variant="secondary" size="lg"
            disabled={!purchasesAreOpen}
            style={purchasesAreOpen ? undefined : { flexWrap: 'wrap' }}
            onClick={() => navigate('pricing')}
          >
            See {getTierDisplayName('premium')}
            {launchPill && <AvailableAtLaunchPill style={{ marginLeft: 6 }} />}
          </Button>
        </div>
      ) : (
        <Button variant="primary" size="lg" disabled={!purchasesAreOpen} style={purchasesAreOpen ? undefined : { flexWrap: 'wrap' }} onClick={() => navigate('pricing')}>
          See {getTierDisplayName('premium')}
          {launchPill && <AvailableAtLaunchPill style={{ marginLeft: 6 }} />}
        </Button>
      )}
    </div>
  );
}
