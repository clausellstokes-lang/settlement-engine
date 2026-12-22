/**
 * GalleryCampaigns.jsx: THE GALLERY'S CAMPAIGNS TAB: browse the maps shared with their campaigns, read one, and import it.
 * The list is the Settlements list's own form (GalleryShares.jsx), its reads hooks/useSharedMaps.js; this tab is pinned to shares of
 * the kind `map_with_campaign`. A listing says whose it is, how old its world is, how many settlements it holds and whether its realm
 * is at war. A campaign's own page keeps its name, its digest, its words and Import; its map, its settlements and its living world are
 * CampaignWorldView's. Viewing is free, signed in or not; importing makes a campaign, so it is the plan's that holds one.
 */
import { useCallback, useState } from 'react';
import { useStore } from '../../store/index.js';
import { useSharedMap, useSharedMaps } from '../../hooks/useSharedMaps.js';
import CampaignWorldView from './CampaignWorldView.jsx';
import { heldDigest, heldNames, memberNamesOf } from './CampaignStatePanel.jsx';
import Button from '../primitives/Button.jsx';
import { ActionLine } from '../organic/ActionLine.jsx';
import GalleryShares, { IMPORT_PLAN, Said } from './GalleryShares.jsx';
import { INK, INK_DEEP, MUTED, SECOND, BORDER, CARD, sans, serif_, SP, FS } from '../theme.js';
import { staffUnlocksPaidFeatures } from '../../lib/staffEntitlements.js';

// The age bands (domain/ageBands.js), read as a world's age.
const WORLD_AGE = Object.freeze({
  'this-week': 'a week',
  'this-month': 'a month',
  'this-season': 'a season',
  'this-year': 'a year',
  'years-past': 'several years',
});

/** A listing's line of facts: whose it is, its world's age, its settlements; each left out where it is not known. */
function campaignFacts(m) {
  const count = Number(m.member_count) || 0;
  return [
    m.author_name ? `by ${m.author_name}` : null,
    WORLD_AGE[m.world_age] ? `World age: ${WORLD_AGE[m.world_age]}` : null,
    count > 0 ? `${count} settlement${count === 1 ? '' : 's'}` : null,
  ].filter(Boolean);
}

export default function GalleryCampaigns({ onNavigate }) {
  const auth = useStore(s => s.auth);
  const importGalleryMapWithCampaign = useStore(s => s.importGalleryMapWithCampaign);
  const setActiveCampaign = useStore(s => s.setActiveCampaign);
  const isPremium = auth?.tier === 'premium' || staffUnlocksPaidFeatures(auth?.role);

  const list = useSharedMaps('map_with_campaign');
  const [viewingSlug, setViewingSlug] = useState(null);
  const { detail, loading: opening, failed: openFailed } = useSharedMap(viewingSlug);
  const [importingSlug, setImportingSlug] = useState(null);
  const [said, setSaid] = useState(null);

  const handleImport = useCallback(async (slug) => {
    if (!isPremium) { setSaid({ slug, words: 'Importing comes with Cartographer.', failed: true }); return; }
    setImportingSlug(slug); setSaid(null);
    try {
      const id = await importGalleryMapWithCampaign(slug);
      setActiveCampaign(id);
      setSaid({ slug, words: 'Campaign imported. Map and settlements are in your Library.' });
      if (typeof onNavigate === 'function') onNavigate('map');
    } catch (e) {
      setSaid({ slug, words: e?.message || 'The campaign was not imported. Try again.', failed: true });
    } finally {
      setImportingSlug(null);
    }
  }, [isPremium, importGalleryMapWithCampaign, setActiveCampaign, onNavigate]);
  const saidOf = (m) => (said && said.slug === m?.slug ? said : null);

  if (viewingSlug) {
    const d = detail || {};
    // The stored digest by the names this page holds (its members, the snapshot's pairs), or not at all (SHARE 3).
    const digest = heldDigest(d.realmArcSummary, heldNames(d.world?.snapshot, memberNamesOf(d.members)));
    return (
      <div style={{ fontFamily: sans }}>
        <Button variant="ghost" size="sm" onClick={() => setViewingSlug(null)} style={{ marginBottom: SP.md }}>Back to campaigns</Button>
        {opening && <p role="status" style={{ color: MUTED, fontSize: FS.sm }}>Opening the campaign…</p>}
        {openFailed && <p role="alert" className="gx-fail">This campaign did not load. Go back to campaigns and open it again.</p>}
        {!opening && !openFailed && !d.slug && <p style={{ color: MUTED, fontSize: FS.sm }}>This campaign is no longer available.</p>}
        {!opening && d.slug && (
          <div style={{ display: 'grid', gap: SP.md }}>
            <div style={{ border: `1px solid ${BORDER}`, background: CARD, padding: SP.lg, display: 'flex', flexDirection: 'column', gap: SP.sm }}>
              <div style={{ fontFamily: serif_, fontSize: FS.lg, fontWeight: 700, color: INK_DEEP }}>{d.name || 'Untitled campaign'}</div>
              {digest && (
                <div style={{ fontSize: FS.sm, color: INK, fontStyle: 'italic', lineHeight: 1.5 }}>{digest}</div>
              )}
              {d.description && <div style={{ fontSize: FS.sm, color: SECOND, lineHeight: 1.5 }}>{d.description}</div>}
              <Button variant="gold" size="md" onClick={() => handleImport(d.slug)} busy={importingSlug === d.slug}
                style={{ alignSelf: 'flex-start', marginTop: SP.xs }}>
                {importingSlug === d.slug ? 'Importing…' : (isPremium ? 'Import map and settlements' : 'Import')}
              </Button>
              {!isPremium && <p className="gx-line" style={{ margin: 0 }}>{IMPORT_PLAN}</p>}
              <Said said={saidOf(d)} />
            </div>
            <CampaignWorldView detail={d} />
          </div>
        )}
      </div>
    );
  }

  return (
    <GalleryShares
      list={list}
      noun="campaign"
      untitled="Untitled campaign"
      showHasSettlements
      facts={campaignFacts}
      marks={(m) => (m.at_war === true ? <p className="gx-line">At war</p> : null)}
      onView={(slug) => { setSaid(null); setViewingSlug(slug); }}
      // the View's spoken name waits for the chair: tests/security/mapShareStoredRowNames.test.jsx presses it by this one (row 180)
      viewName={(name) => `Preview the campaign ${name}`}
      saidOf={saidOf}
      importLine={(m, name) => (
        <ActionLine words={importingSlug === m.slug ? 'Importing…' : 'Import'} aria-label={`Import ${name}`} state={isPremium ? null : IMPORT_PLAN}
          busy={importingSlug === m.slug} onClick={() => handleImport(m.slug)} />
      )}
      empty={<><p>No shared campaigns yet.</p><p>A campaign shared with its map appears here for anyone to read.</p></>}
    />
  );
}
