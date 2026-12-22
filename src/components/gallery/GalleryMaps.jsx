/**
 * GalleryMaps.jsx: THE GALLERY'S MAPS TAB: browse the shared maps, open one, and import it into a new campaign of one's own.
 * The list is the Settlements list's own form (GalleryShares.jsx), its reads hooks/useSharedMaps.js; this tab is pinned to maps
 * shared alone (a map shared with its campaign stands on the Campaigns tab). Viewing is free; importing makes a campaign, so it is
 * the plan's that holds one.
 */
import { useCallback, useState } from 'react';
import { useStore } from '../../store/index.js';
import { useSharedMap, useSharedMaps } from '../../hooks/useSharedMaps.js';
import { TIER_LABELS } from '../new/design.js';
import Button from '../primitives/Button.jsx';
import { ActionLine } from '../organic/ActionLine.jsx';
import GalleryShares, { IMPORT_PLAN, Said } from './GalleryShares.jsx';
import { INK, INK_DEEP, MUTED, SECOND, BORDER, CARD, CARD_ALT, PARCH, sans, serif_, SP, FS } from '../theme.js';
import { staffUnlocksPaidFeatures } from '../../lib/staffEntitlements.js';
import useIsMobile from '../../hooks/useIsMobile.js';
import { chromeFontSize } from '../../design/proseScale.js';

export default function GalleryMaps({ onNavigate }) {
  const mobile = useIsMobile();
  const auth = useStore(s => s.auth);
  const importGalleryMap = useStore(s => s.importGalleryMap);
  const importGalleryMapWithCampaign = useStore(s => s.importGalleryMapWithCampaign);
  const setActiveCampaign = useStore(s => s.setActiveCampaign);
  const isPremium = auth?.tier === 'premium' || staffUnlocksPaidFeatures(auth?.role);

  const list = useSharedMaps('map');
  const [viewingSlug, setViewingSlug] = useState(null);
  const { detail, loading: opening, failed: openFailed } = useSharedMap(viewingSlug);
  const [importingSlug, setImportingSlug] = useState(null);
  const [said, setSaid] = useState(null);

  const handleImport = useCallback(async (slug, kind) => {
    if (!isPremium) { setSaid({ slug, words: 'Importing comes with Cartographer.', failed: true }); return; }
    setImportingSlug(slug); setSaid(null);
    try {
      const whole = kind === 'map_with_campaign';
      const id = whole ? await importGalleryMapWithCampaign(slug) : await importGalleryMap(slug);
      setActiveCampaign(id);
      setSaid({ slug, words: whole ? 'Map and settlements imported into a new campaign.' : 'Map imported into a new campaign.' });
      if (typeof onNavigate === 'function') onNavigate('map');
    } catch (e) {
      setSaid({ slug, words: e?.message || 'The map was not imported. Try again.', failed: true });
    } finally {
      setImportingSlug(null);
    }
  }, [isPremium, importGalleryMap, importGalleryMapWithCampaign, setActiveCampaign, onNavigate]);
  const saidOf = (m) => (said && said.slug === m?.slug ? said : null);

  if (viewingSlug) {
    const d = detail || {};
    const img = d.backdrop?.customBackdrop?.imageUrl || d.mapState?.customBackdrop?.imageUrl || null;
    const memberList = Array.isArray(d.members) ? d.members : [];
    return (
      <div style={{ fontFamily: sans }}>
        <Button variant="ghost" size="sm" onClick={() => setViewingSlug(null)} style={{ marginBottom: SP.md }}>Back to maps</Button>
        {opening && <p role="status" style={{ color: MUTED, fontSize: FS.sm }}>Opening the map…</p>}
        {openFailed && <p role="alert" className="gx-fail">This map did not load. Go back to maps and open it again.</p>}
        {!opening && !openFailed && !d.slug && <p style={{ color: MUTED, fontSize: FS.sm }}>This map is no longer available.</p>}
        {!opening && d.slug && (
          <div style={{ border: `1px solid ${BORDER}`, background: CARD, overflow: 'hidden' }}>
            <div style={{ background: CARD_ALT, maxHeight: 420, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              {img ? (
                <img src={img} alt={d.name || 'Map'} style={{ maxWidth: '100%', maxHeight: 420, display: 'block' }} />
              ) : (
                <div style={{ padding: SP.xl, color: MUTED, fontSize: FS.sm, background: PARCH, width: '100%', textAlign: 'center' }}>Generated terrain, drawn when you import it</div>
              )}
            </div>
            <div style={{ padding: SP.lg, display: 'flex', flexDirection: 'column', gap: SP.sm }}>
              <div style={{ fontFamily: serif_, fontSize: FS.lg, fontWeight: 700, color: INK_DEEP }}>{d.name || 'Untitled map'}</div>
              {d.description && <div style={{ fontSize: FS.sm, color: SECOND, lineHeight: 1.5 }}>{d.description}</div>}
              {memberList.length > 0 && (
                <div>
                  <div style={{ fontFamily: sans, fontSize: chromeFontSize(FS.xs, mobile), fontWeight: 700, color: INK, margin: `${SP.xs}px 0` }}>Settlements ({memberList.length})</div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: SP.xs }}>
                    {orderByName(memberList, (mm) => mm.name || 'Settlement').map((mm, i) => (
                      <span key={mm.old_id || i} style={{ fontSize: chromeFontSize(FS.xs, mobile), color: SECOND, background: PARCH, border: `1px solid ${BORDER}`, padding: `2px ${SP.sm}px` }}>
                        {mm.name || 'Settlement'}{mm.tier ? ` · ${TIER_LABELS[mm.tier] || mm.tier}` : ''}
                      </span>
                    ))}
                  </div>
                </div>
              )}
              <Button variant="gold" size="md" onClick={() => handleImport(d.slug, d.kind)} busy={importingSlug === d.slug} style={{ alignSelf: 'flex-start', marginTop: SP.xs }}>
                {importingSlug === d.slug ? 'Importing…' : (!isPremium ? 'Import' : d.kind === 'map_with_campaign' ? 'Import map and settlements' : 'Import map')}
              </Button>
              {!isPremium && <p className="gx-line" style={{ margin: 0 }}>{IMPORT_PLAN}</p>}
              <Said said={saidOf(d)} />
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <GalleryShares
      list={list}
      noun="map"
      untitled="Untitled map"
      onView={(slug) => { setSaid(null); setViewingSlug(slug); }}
      saidOf={saidOf}
      importLine={(m, name) => (
        <ActionLine words={importingSlug === m.slug ? 'Importing…' : 'Import'} aria-label={`Import ${name}`} state={isPremium ? null : IMPORT_PLAN}
          busy={importingSlug === m.slug} onClick={() => handleImport(m.slug, m.kind)} />
      )}
      empty={<><p>No shared maps yet.</p><p>A shared map appears here for anyone to look at.</p></>}
    />
  );
}
import { orderByName } from '../../design/organic/lookOrder.js'; // LISTS 196, 198; at the end of the file, so no cited line moves
