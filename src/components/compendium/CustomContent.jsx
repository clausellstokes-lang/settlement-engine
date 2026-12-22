import { useEffect, useMemo, useRef, useState } from 'react';
import { INK, BODY, MUTED as MUT, SECOND as SEC, serif_, FS, SP } from '../theme.js';
import { ENTRY, HAIRLINE, MARKS, PART, PART_HEAD, SMALL_HEAD } from './customContentLook.js';
import { categoryPrinted, draftFromBuiltIn, entryHasName, entryKindPrinted, entryNamePrinted, optionPrinted } from './customContentPrinted.js';
import { deityTemper } from '../../domain/worldPulse/deityAxes.js';
import PantheonActivationStrip from './PantheonActivationStrip.jsx';
import FactionEventBanner from './FactionEventBanner.jsx';
import ContentPackBar from './ContentPackBar.jsx';
import CustomContentEditor from './CustomContentEditor.jsx';
import CustomContentUsageEcho from './CustomContentUsageEcho.jsx';
import SupplyChainsManager from './SupplyChainsManager.jsx';
import { AUTHORING_LANES } from './customCategories.js';
import { useStore } from '../../store/index.js';
import { createRetryableCampaignLazy } from '../../store/campaignRuntimeView.js';
import { t } from '../../copy/index.js';
import { navigate } from '../../hooks/useRoute.js';
import { buildRegistry } from '../../lib/customRegistry.js';
import DeleteConfirmation from '../DeleteConfirmation';
import { DependencySummary } from './Dependencies.jsx';
import Button from '../primitives/Button.jsx';
import { selectExportStaff } from '../primitives/exportLaunchGate.js';
import { CONTENT_PREVIEW_ABSENT, engineServiceBuild } from '../../lib/engineAbsentPaths.js';
import IconButton from '../primitives/IconButton.jsx';
import { projectContentEffects } from '../../domain/content/contentEffectProjection.js';
import {
  admitCustomContentDefinition,
  getCustomContentCategory,
} from '../../domain/content/customContentManifest.js';
import { fingerprintContent } from '../../domain/content/contentFingerprint.js';
import {
  ArchivedContentLibrary,
  ContentDefinitionHistory,
} from '../contentStudio/CustomContentLifecycle.jsx';
import {
  readableFailure,
  receiptIsAmbiguous,
  receiptIsConfirmed,
  warnReason,
} from '../contentStudio/customContentLifecycleSupport.jsx';
import ContentEnvironmentLifecycle from '../contentStudio/ContentEnvironmentLifecycle.jsx';
export { default as ReadOnlyCustomContentList } from './ReadOnlyCustomContentList.jsx';
import ReadOnlyCustomContentList from './ReadOnlyCustomContentList.jsx';
// CustomItemAttributes + CustomContentUpsell live in leaf modules so this
// manager stays under the component-size ratchet; re-exported for existing
// import sites.
export { CustomItemAttributes } from './CustomItemAttributes.jsx';
import { CustomItemAttributes } from './CustomItemAttributes.jsx';
export { CustomContentUpsell } from './CustomContentGate.jsx';
import { CustomContentUpsell } from './CustomContentGate.jsx';

// ── Custom Content Manager ──────────────────────────────────────────────────

// The category defs (icons/colours/fields) live in a leaf so this manager
// stays under the component-size ratchet; re-exported for existing import sites.
export { CUSTOM_CATEGORIES } from './customCategoryDefs.js';
import { CUSTOM_CATEGORIES, CATEGORY_BY_KEY } from './customCategoryDefs.js';
import useIsMobile from '../../hooks/useIsMobile.js';
import { chromeFontSize, proseFontSize } from '../../design/proseScale.js';
import { searchLetters } from '../../lib/searchLetters.js';

const campaignLazy = importer => createRetryableCampaignLazy(useStore, importer);
const CampaignContentBindingLifecycle = campaignLazy(() => import(
  '../contentStudio/CampaignContentBindingLifecycle.jsx'
));

// Buckets with a prebuilt catalog to clone from ("start from a built-in").
const SEEDABLE = new Set(['institutions', 'services', 'resources', 'stressors', 'tradeGoods']);

/** A save or an archive that did not go through: refused, or not confirmed either way (rows 1784, 1787). */
function commandFailureMessage(receipt, refused, unconfirmed) {
  if (!receiptIsAmbiguous(receipt)) return readableFailure(receipt, refused);
  warnReason('custom content change not confirmed', receipt?.reason);
  return unconfirmed;
}

export function CustomContentManager({ search, initialCat }) {
  const mobile = useIsMobile();
  const customContent = useStore(s => s.customContent);
  const previewBaseContent = useStore(s => (
    s.activeContentEnvironmentContent ?? s.customContent ?? {}
  ));
  const previewBaselineFingerprint = useMemo(
    () => fingerprintContent(previewBaseContent),
    [previewBaseContent],
  );
  const applyCustomContentCommand = useStore(s => s.applyCustomContentCommand);
  // A build that carries no engine cannot forge the sample (ENGINE-5 unit 2, path c): the editor
  // shows a non-staff viewer the launch teaser on the forge control; staff are told the path's
  // plain sentence.
  const contentStaff = useStore(selectExportStaff);
  const sampleEngineAbsent = engineServiceBuild();
  const canUseCustomContent = useStore(s => s.canUseCustomContent());
  const authTier = useStore(s => s.auth.tier);
  const customContentLoading = useStore(s => s.customContentLoading);
  const customContentSyncFailed = useStore(s => s.customContentSyncFailed);
  // TRANSIENT: what the paid surfaces cannot draw in the last authoring command.
  const customContentCharsetRejections = useStore(
    s => s.customContentCharsetRejections,
  );
  const loadCustomContentFromCloud = useStore(s => s.loadCustomContentFromCloud);

  // Seed the active bucket from a validated ?cat= deep-link so an "Author a X"
  // link opens straight on that bucket (CompendiumPanel parses the URL once and
  // passes initialCat — covers WB-j's ?cat=traditions); institutions otherwise.
  const [activeCat, setActiveCat] = useState(() => (initialCat && CATEGORY_BY_KEY[initialCat] ? initialCat : 'institutions'));
  const [addingNew, setAddingNew] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [draft, setDraft] = useState({});
  // "Start from a built-in" seed picker: surface prebuilt seeds to clone.
  const [showSeeds, setShowSeeds] = useState(false);
  // Name of the item just saved (new, not edited) — drives the P9 peak/end
  // affordance so the authoring loop closes on a runnable next step ("test it").
  const [justSaved, setJustSaved] = useState(null);
  const [saveBusy, setSaveBusy] = useState(false);
  // Manual authoring uses the same deterministic interpretation/sample rails as
  // the Surveyor lane. The worker exists only while a sample is requested.
  const [manualSample, setManualSample] = useState(null);
  const [manualSampleReviewKey, setManualSampleReviewKey] = useState(null);
  const [manualSampleBusy, setManualSampleBusy] = useState(false);
  const [manualSampleError, setManualSampleError] = useState(null);
  const [manualSampleErrorReviewKey, setManualSampleErrorReviewKey] =
    useState(null);
  const [commandError, setCommandError] = useState(null);
  const manualPreviewAbort = useRef(null);

  const catDef = CUSTOM_CATEGORIES.find(c => c.key === activeCat);
  const items = customContent[activeCat] || [];
  const filtered = search ? items.filter(i => {
    const tagStr = Array.isArray(i.tags) ? i.tags.join(' ') : String(i.tags || '');
    return searchLetters(i.name||'').includes(search)
        || searchLetters(i.description||'').includes(search)
        || searchLetters(tagStr).includes(search);
  }) : items;
  const authoredDraft = useMemo(() => {
    const category = getCustomContentCategory(activeCat);
    const allowed = new Set(
      category?.fields.map(field => field.key) || [],
    );
    return Object.fromEntries(
      Object.entries(draft).filter(([field]) => allowed.has(field)),
    );
  }, [activeCat, draft]);
  const reviewedManualEntry = useMemo(() => {
    const entry = {
      ...authoredDraft,
      ...(draft.localUid ? { localUid: draft.localUid } : {}),
    };
    if (activeCat !== 'deities') return entry;
    const lawAxis = draft.lawAxis || 'neutral';
    return {
      ...entry,
      lawAxis,
      // Temperament is retained for save compatibility but is derived from
      // the two authored axes. The preview and write must review the same
      // value; neither surface may treat it as a third authored mechanic.
      temperamentAxis: deityTemper({
        alignmentAxis: draft.alignmentAxis,
        lawAxis,
      }),
    };
  }, [activeCat, authoredDraft, draft.alignmentAxis, draft.lawAxis, draft.localUid]);
  const manualAdmission = useMemo(
    () => admitCustomContentDefinition(activeCat, reviewedManualEntry, {
      allowSystemFields: true,
    }),
    [activeCat, reviewedManualEntry],
  );
  const manualReviewKey = useMemo(
    () => JSON.stringify({
      bucket: activeCat,
      entry: reviewedManualEntry,
      previewBaselineFingerprint,
    }),
    [activeCat, previewBaselineFingerprint, reviewedManualEntry],
  );
  const manualDraft = useMemo(() => ({
    entries: reviewedManualEntry?.name
      ? [{
          bucket: activeCat,
          entry: reviewedManualEntry,
          label: 'required',
          sourced: true,
        }]
      : [],
    unsupported: [],
  }), [activeCat, reviewedManualEntry]);
  const manualInterpretation = useMemo(
    () => projectContentEffects(manualDraft, { 0: { action: 'approve' } }),
    [manualDraft],
  );
  const manualSampleCurrent = manualSample != null
    && manualSampleReviewKey === manualReviewKey;
  const manualSampleErrorCurrent = manualSampleErrorReviewKey === manualReviewKey
    ? manualSampleError
    : null;

  useEffect(() => {
    // A changed draft invalidates the in-flight taste gate immediately. The
    // previous result may stay in memory, but its captured review key can no
    // longer satisfy `manualSampleCurrent`, so it is neither shown nor saved.
    manualPreviewAbort.current?.abort();
  }, [manualReviewKey]);

  useEffect(() => () => manualPreviewAbort.current?.abort(), []);

  // ── Premium gate ─────────────────────────────────────────────────────────
  // Free / anon users see an upsell card. If they have grandfathered local
  // items, they can browse them in read-only mode below the upsell.
  if (!canUseCustomContent) {
    const totalCount = Object.values(customContent).reduce((sum, arr) => sum + (arr?.length || 0), 0);
    return (
      <div>
        <CustomContentUpsell existingCount={totalCount} isAnon={authTier === 'anon'} />
        <ReadOnlyCustomContentList search={search} />
      </div>
    );
  }

  const resetDraft = () => {
    manualPreviewAbort.current?.abort();
    setDraft({});
    setAddingNew(false);
    setEditingId(null);
    setShowSeeds(false);
    setJustSaved(null);
    setManualSample(null);
    setManualSampleReviewKey(null);
    setManualSampleError(null);
    setManualSampleErrorReviewKey(null);
    setManualSampleBusy(false);
    setCommandError(null);
  };

  const forgeManualSample = async () => {
    if (!manualAdmission.ok || manualSampleBusy) return;
    const reviewKey = manualReviewKey;
    if (sampleEngineAbsent) {
      setManualSample(null);
      setManualSampleError(CONTENT_PREVIEW_ABSENT);
      setManualSampleErrorReviewKey(reviewKey);
      return;
    }
    const controller = new AbortController();
    manualPreviewAbort.current?.abort();
    manualPreviewAbort.current = controller;
    setManualSampleBusy(true);
    setManualSample(null);
    setManualSampleError(null);
    setManualSampleErrorReviewKey(null);
    try {
      const { runCustomContentPreview } = await import('../../lib/customContentPreviewClient.js');
      const sample = await runCustomContentPreview({
        seed: 'custom-content-taste-gate-v1',
        baseContent: previewBaseContent,
        accepted: [{
          bucket: activeCat,
          entry: reviewedManualEntry,
        }],
      }, { signal: controller.signal });
      setManualSample(sample);
      setManualSampleReviewKey(reviewKey);
    } catch (error) {
      if (error?.name !== 'AbortError') {
        warnReason('sample not forged', error);
        setManualSampleError(t('errors.customContentSampleFail'));
        setManualSampleErrorReviewKey(reviewKey);
      }
    } finally {
      if (manualPreviewAbort.current === controller) {
        manualPreviewAbort.current = null;
        setManualSampleBusy(false);
      }
    }
  };

  const handleSave = async () => {
    if (!manualAdmission.ok || saveBusy) return;
    if (typeof applyCustomContentCommand !== 'function') {
      setCommandError(
        t('errors.customContentSaveFail'),
      );
      return;
    }
    // This is the exact admitted entry; no sample is asked for first (row 1413). Metadata
    // such as row ids stays outside authored meaning and is carried separately
    // as command compare-and-swap identity below.
    const toSave = reviewedManualEntry;
    setSaveBusy(true);
    setCommandError(null);
    try {
      const existing = editingId
        ? items.find(item => item.id === editingId)
        : null;
      const receipt = await applyCustomContentCommand({
        kind: 'content.definition.create-revision',
        entries: [{
          category: activeCat,
          item: toSave,
          definitionId: existing?.definitionId || existing?.id || null,
          expectedHeadRevisionId: existing?.revisionId || null,
        }],
        source: { type: 'manual', ref: null, pack: null },
        expected: existing?.revisionId
          ? { headRevisionId: existing.revisionId }
          : {},
      });
      if (!receiptIsConfirmed(receipt)) {
        setCommandError(commandFailureMessage(
          receipt,
          t('errors.customContentSaveFail'),
          t('errors.customContentChangeUnconfirmed'),
        ));
        return;
      }
      setEditingId(null);
      setAddingNew(false);
      setDraft({});
      setShowSeeds(false);
      setManualSample(null);
      setManualSampleReviewKey(null);
      setManualSampleErrorReviewKey(null);
      setJustSaved(draft.name.trim());
    } catch (error) {
      warnReason('custom content not saved', error);
      setCommandError(t('errors.customContentSaveFail'));
    } finally {
      setSaveBusy(false);
    }
  };

  const archiveItem = async (item) => {
    const definitionId = item?.definitionId || item?.id;
    if (typeof applyCustomContentCommand !== 'function' || !definitionId) {
      setCommandError(
        t('errors.customContentArchiveFail'),
      );
      return;
    }
    setCommandError(null);
    try {
      const receipt = await applyCustomContentCommand({
        kind: 'content.definition.archive',
        definitionId,
        source: { type: 'manual', ref: null, pack: null },
        expected: item?.revisionId ? { headRevisionId: item.revisionId } : {},
      });
      if (!receiptIsConfirmed(receipt)) {
        setCommandError(commandFailureMessage(
          receipt,
          t('errors.customContentArchiveFail'),
          t('errors.customContentChangeUnconfirmed'),
        ));
        return;
      }
      setDeleteId(null);
    } catch (error) {
      warnReason('custom content not archived', error);
      setCommandError(t('errors.customContentArchiveFail'));
    }
  };

  const handleEdit = (item) => {
    setEditingId(item.id);
    setDraft({ ...item });
    setAddingNew(false);
    setShowSeeds(false);
  };

  // "Start from a built-in" — clone a prebuilt registry seed into an editable
  // draft (the author then tweaks + saves it as their own custom item).
  const cloneFromSeed = (entry) => {
    setDraft(draftFromBuiltIn(entry));
    setAddingNew(true);
    setEditingId(null);
    setShowSeeds(false);
  };
  // every entry that has a name, by the words printed: the kinds A to Z and the names in each (LISTS 204; row 1412).
  // The search at the top of the page finds them.
  const seedsDrawn = (showSeeds && SEEDABLE.has(activeCat))
    ? orderByGroup(
      buildRegistry(customContent).listPrebuilt(activeCat).filter(entry => entryHasName(entry)
        && (!search || `${entryNamePrinted(entry)} ${entryKindPrinted(entry)}`.toLowerCase().includes(search))),
      { nameOf: entryNamePrinted, groupOf: entryKindPrinted },
    ).flatMap((g) => g.members)
    : [];

  const singular = (catDef.singular || catDef.label.slice(0,-1)).toLowerCase();

  return (
    <div>
      {/* Content packs — export/import authored content as a portable JSON pack
          (premium; file-based, no backend). */}
      <ContentPackBar />
      <ContentEnvironmentLifecycle />
      {/* No outer Suspense: createRetryableCampaignLazy already renders the view
          inside its OWN per-instance boundary (campaignRuntimeView.js), which is
          what lets the wrapper commit while the chunk resolves. A second boundary
          here added nothing and cost a silent-wait debt row. */}
      <CampaignContentBindingLifecycle />
      <ArchivedContentLibrary />
      {/* Sync status — visible whenever a cloud sync is in flight, regardless of
          which bucket is active. Without it, switching to a cached bucket during
          a background sync showed no status, so a later sync error popped with no
          preceding process to end (P10). */}
      {customContentLoading && !customContentSyncFailed && (
        <div role="status" style={{ display:'flex', alignItems:'center', gap:8, padding:'6px 12px', marginBottom:10, fontSize:chromeFontSize(FS.xs, mobile), color:BODY, fontStyle:'italic' }}>
          Syncing your custom content…
        </div>
      )}

      {/* Sync failure: a paid synced-write surface must not fail silently. A failed save or archive has its own line
          below (row 1785). */}
      {customContentSyncFailed && (
        <div role="alert" style={{ display:'flex', alignItems:'center', gap:8, flexWrap:'wrap', ...PART }}>
          <span style={{ flex:1, minWidth:180, fontSize:FS.sm, color:BODY, lineHeight:1.45 }}>
            Your custom content did not sync. Try again.
          </span>
          <Button variant="secondary" size="sm" onClick={() => loadCustomContentFromCloud()}>Try again</Button>
        </div>
      )}
      {commandError && (
        <div
          role="alert"
          style={{
            ...PART,
            fontSize: FS.sm,
            color: BODY,
            lineHeight: 1.45,
          }}
        >
          {commandError}
        </div>
      )}

      {/* Two authoring lanes: settlement ingredients vs world-facing actors.
          The manifest copy names each category's real activation boundary;
          lane placement alone never implies tick-time mechanical authority. */}
      {orderByName(AUTHORING_LANES, lane => lane.label).map((lane, li) => (
        <div key={lane.key} data-testid={`authoring-lane-${lane.key}`} style={{ marginBottom: li < AUTHORING_LANES.length - 1 ? SP.xl : SP.md }}>
          <div style={PART_HEAD}>
            {lane.label}
          </div>
          <div style={{ fontSize:proseFontSize(FS.xs, mobile), color:BODY, lineHeight:1.4, marginBottom:6 }}>{lane.blurb}</div>
          <div data-blot-set style={{ display:'flex', gap:4, flexWrap:'wrap' }}>
            {orderByName(lane.buckets, key => CATEGORY_BY_KEY[key]?.label).map(key => {
              const c = CATEGORY_BY_KEY[key];
              if (!c) return null;
              const count = (customContent[c.key]||[]).length;
              return (
                <Button key={c.key} variant="secondary" size="sm" aria-pressed={activeCat===c.key} onClick={() => { setActiveCat(c.key); resetDraft(); }}>
                  {count > 0 ? `${c.label} ${count}` : c.label}
                </Button>
              );
            })}
          </div>
        </div>
      ))}

      {/* Deities — the activation/dormancy strip (name-free). */}
      {activeCat === 'deities' && <PantheonActivationStrip />}

      {/* Factions arrive via an in-world event, not generation. */}
      {activeCat === 'factions' && <FactionEventBanner />}

      {/* Supply Chains: discovered + verified, not hand-authored — its own manager. */}
      {activeCat === 'supplyChains' && <SupplyChainsManager />}

      {/* Add, start from a built-in one, forge a settlement. */}
      {activeCat !== 'supplyChains' && !addingNew && !editingId && (
        <div style={{ display:'flex', alignItems:'center', gap:6, flexWrap:'wrap', marginBottom:10 }}>
          <Button variant="primary" size="sm" onClick={() => { setAddingNew(true); setDraft({}); setShowSeeds(false); setJustSaved(null); }}>
            Add a custom {singular}
          </Button>
          {SEEDABLE.has(activeCat) && (
            <Button variant="secondary" size="sm" onClick={() => setShowSeeds(s => !s)} aria-pressed={showSeeds}>
              Start from a built-in one
            </Button>
          )}
          {/* The forward exit from authoring, set apart as a distinct next step. */}
          <Button variant="secondary" size="sm" onClick={() => navigate('generate')} style={{ marginLeft:'auto' }}>
            Forge a settlement
          </Button>
        </div>
      )}

      {/* Built-in seed picker (clone a catalog entry into an editable draft). */}
      {!addingNew && !editingId && seedsDrawn.length > 0 && (
        <div data-testid="builtin-seed-picker" style={{ ...PART, maxHeight:400, overflowY:'auto' }}>
          <div style={SMALL_HEAD}>Choose a built-in {singular} to copy</div>
          <div style={{ display:'flex', flexDirection:'column' }}>
            {seedsDrawn.map(entry => (
              <div key={entry.refId} style={{ display:'flex', alignItems:'center', gap:6, borderTop:HAIRLINE }}>
                <Button variant="ghost" size="sm" onClick={() => cloneFromSeed(entry)} style={{ flex:1, justifyContent:'flex-start', textAlign:'left', color:INK }}>
                  {entryNamePrinted(entry)}
                </Button>
                <span style={{ fontSize:chromeFontSize(FS.xs, mobile), color:SEC }}>{entryKindPrinted(entry)}</span>
              </div>
            ))}
          </div>
        </div>
      )}
      {!addingNew && !editingId && showSeeds && SEEDABLE.has(activeCat) && seedsDrawn.length === 0 && (
        <p style={{ fontSize:FS.sm, color:MUT, margin:'0 0 10px' }}>No item matches this search. Clear it to see the list.</p>
      )}

      {/* Add/edit form */}
      {activeCat !== 'supplyChains' && (addingNew || editingId) && (
        <CustomContentEditor
          activeCat={activeCat}
          catDef={catDef}
          charsetRejections={customContentCharsetRejections}
          customContent={customContent}
          definitionReady={manualAdmission.ok}
          draft={draft}
          editingId={editingId}
          forgeManualSample={forgeManualSample}
          sampleGated={sampleEngineAbsent && !contentStaff}
          handleSave={handleSave}
          manualInterpretation={manualInterpretation}
          manualSample={manualSampleCurrent ? manualSample : null}
          manualSampleBusy={manualSampleBusy}
          manualSampleError={manualSampleErrorCurrent}
          resetDraft={resetDraft}
          saveBusy={saveBusy}
          setDraft={setDraft}
        />
      )}

      {/* Peak/end (P9): the authoring loop just closed on a save — offer the one
          forward action (run a generation that uses it) instead of snapping
          silently back to the list. Dismissible; hidden while authoring. */}
      {justSaved && !addingNew && !editingId && (
        <div role="status" style={{ display:'flex', alignItems:'center', gap:8, flexWrap:'wrap', ...PART }}>
          <span style={{ flex:1, minWidth:160, fontSize:FS.sm, color:BODY, lineHeight:1.45 }}>
            {justSaved} is saved.
          </span>
          <Button variant="primary" size="sm" onClick={() => navigate('generate')}>
            Forge a settlement
          </Button>
          <IconButton glyph="×" label="Dismiss" tone="ghost" size="sm" onClick={() => setJustSaved(null)} />
        </div>
      )}

      {/* Items list */}
      {activeCat !== 'supplyChains' && (
        customContentLoading && items.length === 0 ? (
        <div data-testid="custom-content-loading" style={{ display:'flex', flexDirection:'column', gap:6 }}>
          {[0,1,2].map(i => (
            <div key={i} style={{ height:44, borderTop:HAIRLINE }}/>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        // Honest empty states: distinguish "filtered to nothing" from "truly none
        // yet", and offer a one-click out of each.
        search && items.length > 0 ? (
          <div style={{ padding:'10px 0' }}>
            <div style={{ fontSize:FS.sm, color:MUT, marginBottom:10 }}>
              No item matches this search. Clear it to see the list.
            </div>
          </div>
        ) : (
          <div style={{ padding:'10px 0' }}>
            <div style={{ fontSize:FS.sm, color:MUT, marginBottom: SEEDABLE.has(activeCat) ? 10 : 0 }}>
              No custom {catDef.label.toLowerCase()} yet. Each one you add stands here.
            </div>
            {SEEDABLE.has(activeCat) && (
              <Button variant="secondary" size="sm" onClick={() => setShowSeeds(true)}>
                Start from a built-in one
              </Button>
            )}
          </div>
        )
      ) : (
        <div style={{ display:'flex', flexDirection:'column' }}>
          {orderByName(filtered, item => item.name).map(item => (
            <div key={item.id} data-custom-item={item.id} style={ENTRY}>
              <div style={{ display:'flex', alignItems:'center', gap:6 }}>
                <span style={{ fontFamily:serif_, fontSize:FS.md, fontWeight:700, color:INK, flex:1 }}>{item.name}</span>
                {item.category && <span style={{ fontSize:chromeFontSize(FS.xs, mobile), color:SEC }}>{categoryPrinted(activeCat, item.category)}</span>}
                <IconButton glyph="✎" label={`Edit ${item.name}`} tone="ghost" size="sm" onClick={() => handleEdit(item)} />
                <IconButton glyph="−" label={`Archive ${item.name}`} tone="danger" size="sm" onClick={() => setDeleteId(deleteId===item.id?null:item.id)} />
              </div>
              {(item.description || item.portfolio) && <div style={{ fontSize:proseFontSize(FS.xs, mobile), color:SEC, lineHeight:1.4, marginTop:4 }}>{item.description || item.portfolio}</div>}
              <CustomItemAttributes item={item} bucket={activeCat} />
              {item.tags && <div style={{ ...MARKS, fontSize:proseFontSize(FS.xs, mobile) }}>{orderByName((typeof item.tags==='string'?item.tags.split(','):item.tags).map(tag => tag.trim()).filter(Boolean), tag => tag).join(' \u00b7 ')}</div>}
              {/* What a crisis touches */}
              {Array.isArray(item.affects) && item.affects.length > 0 && (
                <div style={{ ...MARKS, fontSize:proseFontSize(FS.xs, mobile) }}>{orderByName(item.affects.map(a => optionPrinted('affects', a)), a => a).join(' \u00b7 ')}</div>
              )}
              {/* Dependencies summary + dangling-ref warnings */}
              {Array.isArray(catDef.dependencies) && catDef.dependencies.length > 0 && (
                <DependencySummary deps={catDef.dependencies} item={item} />
              )}
              <CustomContentUsageEcho bucket={activeCat} item={item} customContent={customContent} />
              <ContentDefinitionHistory category={activeCat} item={item} />
              {deleteId === item.id && (
                <DeleteConfirmation
                  entityName={item.name}
                  verb="Archive" ordinary confirmLabel="Archive" cancelLabel="Keep"
                  details="New settlements will not draw on it. Settlements that hold it keep it, and you can restore it."
                  onConfirm={() => archiveItem(item)}
                  onCancel={() => setDeleteId(null)}
                />
              )}
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}
import { orderByGroup, orderByName } from '../../design/organic/lookOrder.js'; // LISTS 202 to 204, 207; at the end of the file, so no cited line moves
