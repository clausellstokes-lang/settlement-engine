/**
 * CustomContentGate.jsx — the free/anon premium upsell for My Custom Content.
 *
 * Split out of CustomContent.jsx (which holds the authoring manager) so the
 * manager file stays under the component-size ratchet. Re-exported through
 * CustomContent.jsx so existing import sites keep working.
 */
import { GOLD, INK, SECOND as SEC, serif_, FS } from '../theme.js';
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
  const setPurchaseModalOpen = useStore(s => s.setPurchaseModalOpen);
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
    <div style={{
      padding: '24px 20px', textAlign: 'center',
      background: 'linear-gradient(135deg, rgba(124,58,237,0.06) 0%, rgba(160,118,42,0.06) 100%)',
      border: '1px solid rgba(124,58,237,0.25)',
    }}>
      <div style={{
        display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
        width: 56, height: 56, borderRadius: '50%',
        background: 'rgba(124,58,237,0.12)', marginBottom: 12,
      }}>
      </div>
      <div style={{
        fontSize: FS['18'], fontWeight: 700, fontFamily: serif_, color: INK, marginBottom: 4,
      }}>
        Custom Compendium (Cartographer)
        <UnderDevelopmentMark doors={DOOR.CUSTOM_CONTENT} />
      </div>
      <div style={{
        fontSize: FS.md, color: SEC, lineHeight: 1.55, marginBottom: 16,
        maxWidth: 460, margin: '0 auto 16px',
      }}>
        Build your own institutions, resources, stressors, trade goods, power presets, and defence
        scenarios. Custom content is synced to your account and available across devices.
      </div>

      {existingCount > 0 && (
        <div style={{
          padding: '10px 14px', background: 'rgba(160,118,42,0.10)',
          border: `1px solid ${GOLD}55`,
          fontSize: FS.sm, color: GOLD, fontWeight: 600, marginBottom: 16,
          maxWidth: 460, margin: '0 auto 16px',
        }}>
          You have <strong>{existingCount}</strong> grandfathered custom item{existingCount === 1 ? '' : 's'}.
          They&rsquo;re still browseable below in read-only mode.
        </div>
      )}

      {isAnon ? (
        // An anonymous reader used to get a bare SENTENCE naming two actions with
        // no control for either, while the free tier one line below got a real
        // button. Both doors are now real: an account is free and live (making an
        // account is not a purchase), and the tier door is the same conversion CTA
        // its thirteen siblings render — launch-locked with the pill until
        // purchases open (lib/launchGate.js). The tier word comes from the pricing
        // catalog, never hand-typed.
        <div style={{ display: 'flex', gap: 8, justifyContent: 'center', flexWrap: 'wrap' }}>
          <Button variant="ai" size="lg" onClick={() => setAuthModalOpen(true)}>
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
        <Button variant="ai" size="lg" disabled={!purchasesAreOpen} style={purchasesAreOpen ? undefined : { flexWrap: 'wrap' }} onClick={() => setPurchaseModalOpen(true)}>
          Upgrade to Premium
          {launchPill && <AvailableAtLaunchPill style={{ marginLeft: 6 }} />}
        </Button>
      )}
    </div>
  );
}
