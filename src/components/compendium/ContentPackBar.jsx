/**
 * ContentPackBar — export / import of custom-content packs (premium).
 *
 * Export emits strict pack format v2 with independent pack lineage and a
 * deterministic manifest hash. Import parses hostile input, builds a dependency
 * and validation preview, then submits one atomic custom-content command. The
 * file is reviewed before the command is sent. Its exact command
 * fingerprint is then rechecked at the store boundary, and the status line
 * reflects the durable receipt rather than optimistic per-item acceptance.
 * Pack setting defaults are a second, explicit environment migration: importing
 * definitions never silently changes the active account environment. Public
 * distribution is intentionally absent until licensing, moderation, and
 * compatibility policy form a complete marketplace program.
 */

import { useRef, useState } from 'react';
import { useStore } from '../../store/index.js';
import {
  buildContentPack, parseContentPack, prepareImport, PACK_BUCKETS,
} from '../../lib/contentPacks.js';
import { SECOND as SEC, FS, swatch } from '../theme.js';
import { PART, SMALL_HEAD } from './customContentLook.js';
import Button from '../primitives/Button.jsx';
import LaunchGatedExport from '../primitives/LaunchGatedExport.jsx';
import useIsMobile from '../../hooks/useIsMobile.js';
import { chromeFontSize } from '../../design/proseScale.js';

const counted = (count, one) => `${count} ${count === 1 ? one : `${one}s`}`;
const NOT_IMPORTED = 'The pack was not imported. Try again.';
const NOT_CONFIRMED = 'The change was not confirmed. Reload the page to see which version is in use.';

export default function ContentPackBar() {
  const mobile = useIsMobile();
  const customContent = useStore((s) => s.customContent);
  const activeEnvironment = useStore((s) => s.activeContentEnvironment);
  const applyCustomContentCommand = useStore((s) => s.applyCustomContentCommand);
  const getInstalledContentPackState = useStore(
    (s) => s.getInstalledContentPackState,
  );
  const previewEnvironmentMigration = useStore(
    (s) => s.previewCustomContentEnvironmentMigration,
  );
  const migrateEnvironment = useStore(
    (s) => s.migrateCustomContentEnvironment,
  );
  const fileRef = useRef(null);
  const [status, setStatus] = useState(null); // { ok: boolean, msg: string }
  const [pendingImport, setPendingImport] = useState(null);
  const [pendingEnvironment, setPendingEnvironment] = useState(null);
  const [busy, setBusy] = useState(false);

  const totalAuthored = PACK_BUCKETS.reduce(
    (sum, b) => sum + (Array.isArray(customContent?.[b]) ? customContent[b].length : 0), 0,
  );

  const handleExport = () => {
    // A setting pack is a coherent export, not just a list of definitions.
    // Only the reviewed active defaults travel with it; campaign bindings stay
    // private, immutable campaign state and are never smuggled into portability.
    const pack = buildContentPack(customContent, {
      tunables: activeEnvironment?.tunables || {},
      visualSelection: activeEnvironment?.visualSelection || {},
    });
    const blob = new Blob([JSON.stringify(pack, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `settlementforge-pack-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    setStatus({ ok: true, msg: `Exported ${totalAuthored} item${totalAuthored === 1 ? '' : 's'}.` });
  };

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    if (fileRef.current) fileRef.current.value = ''; // allow re-importing the same file
    if (!file) return;
    let text;
    try { text = await file.text(); }
    catch { setStatus({ ok: false, msg: 'That file could not be read. Choose another file.' }); return; }

    const parsed = parseContentPack(text);
    if (!parsed.ok) { setStatus({ ok: false, msg: 'That file is not a content pack, or it is damaged. Choose another file.' }); return; }

    let installedState;
    try {
      installedState = typeof getInstalledContentPackState === 'function'
        ? await getInstalledContentPackState(parsed.pack.packId)
        : {
            activePackVersion: null,
            activeManifestHash: null,
            entries: {},
          };
    } catch {
      setStatus({ ok: false, msg: 'Your content did not load. Try again.' });
      return;
    }
    // A shared pack from someone else is AUTHORING: its entries are entering
    // this library for the first time, so the importer is told what the paid
    // surfaces cannot draw rather than finding out in a rendered book.
    const { loadCustomContentCharsetWall } = await import(
      '../../domain/content/customContentManifest.js'
    );
    const prepared = prepareImport(parsed.pack, {
      existingByPackEntry: installedState.entries,
      authoring: true,
      charset: await loadCustomContentCharsetWall(),
    });
    if (prepared.rejected.length) {
      setStatus({
        ok: false,
        msg: `${prepared.rejected.length} of the pack’s items cannot be used here, so nothing was imported. Choose another file.`,
      });
      return;
    }

    const request = {
      kind: 'content.pack.import',
      entries: prepared.items.map(entry => ({
        category: entry.bucket,
        item: entry.item,
        definitionId: entry.definitionId,
        expectedHeadRevisionId: entry.expectedHeadRevisionId,
        packEntryId: entry.packEntryId,
      })),
      source: {
        type: 'pack',
        ref: `${parsed.pack.packId}@${parsed.pack.packVersion}`,
        pack: {
          packId: parsed.pack.packId,
          packVersion: parsed.pack.packVersion,
          manifestHash: parsed.pack.manifestHash,
          name: parsed.pack.name,
          // The command journal is later the full-fidelity archive source.
          // Carry the admitted v2 manifest whole; reduced display metadata
          // cannot reconstruct authorship, license, tunables, or dependencies.
          manifest: parsed.pack,
          expectedActivePackVersion:
            installedState.activePackVersion || null,
          expectedActiveManifestHash:
            installedState.activeManifestHash || null,
        },
      },
    };
    const { previewCustomContentCommand } = await import(
      '../../domain/content/customContentCommands.js'
    );
    const preview = previewCustomContentCommand({
      kind: request.kind,
      entries: request.entries.map(entry => ({
        category: entry.category,
        data: entry.item,
        definitionId: entry.definitionId,
        expectedHeadRevisionId: entry.expectedHeadRevisionId,
        packEntryId: entry.packEntryId,
      })),
      pack: request.source.pack,
    });
    setPendingEnvironment(null);
    setPendingImport({
      pack: parsed.pack,
      prepared,
      request,
      previewFingerprint: preview.fingerprint,
    });
    setStatus(null);
  };

  const prepareImportedEnvironment = async (pack, receipt) => {
    if (
      typeof previewEnvironmentMigration !== 'function'
      || typeof migrateEnvironment !== 'function'
    ) return;
    const { makeContentEnvironmentRevision } = await import(
      '../../domain/content/contentEnvironment.js'
    );
    const importedItems = Array.isArray(receipt.result?.items)
      ? receipt.result.items
      : [];
    const directDefinitions = importedItems.flatMap(item => {
      const identity = String(item?.definitionId || item?.id || '');
      const category = receipt.perEntry.find(entry => (
        String(entry.definitionId) === identity
      ))?.category;
      if (
        !identity
        || !item?.revisionId
        || !item?.contentHash
        || !category
      ) return [];
      return [{
        definitionId: identity,
        revisionId: item.revisionId,
        contentHash: item.contentHash,
        category,
      }];
    });
    const environment = makeContentEnvironmentRevision({
      environmentId: `pack:${pack.manifestHash.slice(0, 32)}`,
      environmentRevisionId: `pack-revision:${pack.manifestHash}`,
      packVersions: [{
        packId: pack.packId,
        packVersionId: pack.packVersion,
        manifestHash: pack.manifestHash,
      }],
      directDefinitions,
      tunables: pack.tunables || {},
      visualSelection: pack.visualSelection || {},
      source: 'imported-pack',
    });
    const review = await previewEnvironmentMigration(environment);
    if (review?.ok) {
      setPendingEnvironment({
        environment,
        previewFingerprint: review.previewFingerprint,
        changes: review.changes || [],
      });
    }
  };

  const applyPendingImport = async () => {
    if (!pendingImport || busy) return;
    setBusy(true);
    try {
      const receipt = await applyCustomContentCommand({
        ...pendingImport.request,
        previewFingerprint: pendingImport.previewFingerprint,
      });
      if (
        !receipt.ok
        || receipt.status !== 'applied'
        || receipt.persistence?.state !== 'confirmed'
      ) {
        setStatus({
          ok: false,
          msg: receipt.status === 'reconcile-required'
            || receipt.persistence?.state === 'ambiguous'
            ? 'The import was not confirmed. Reload the page to see what was saved.'
            : NOT_IMPORTED,
        });
        return;
      }
      const created = receipt.perEntry.filter(entry => entry.status === 'created').length;
      const updated = receipt.perEntry.filter(entry => entry.status === 'updated').length;
      const unchanged = receipt.perEntry.filter(entry => entry.status === 'unchanged').length;
      const parts = [
        created && `${created} new`,
        updated && `${updated} changed`,
        unchanged && `${unchanged} unchanged`,
      ].filter(Boolean).join(', ');
      const imported = `Imported ${counted(receipt.perEntry.length, 'item')}${parts ? `: ${parts}` : ''}.`;
      // The items are in: a failure of the step after them (preparing the pack for new settlements) is no failed import.
      try { await prepareImportedEnvironment(pendingImport.pack, receipt); } catch { /* the items stay imported */ }
      setPendingImport(null);
      setStatus({ ok: true, msg: imported });
    } catch {
      setStatus({ ok: false, msg: NOT_IMPORTED });
    } finally {
      setBusy(false);
    }
  };

  const applyPendingEnvironment = async () => {
    if (!pendingEnvironment || busy) return;
    setBusy(true);
    try {
      const receipt = await migrateEnvironment(
        pendingEnvironment.environment,
        { previewFingerprint: pendingEnvironment.previewFingerprint },
      );
      if (
        receipt?.ok
        && receipt.status === 'applied'
        && receipt.persistence?.state === 'confirmed'
      ) {
        setStatus({
          ok: true,
          msg: 'New settlements now draw on this pack.',
        });
        setPendingEnvironment(null);
        return;
      }
      setStatus({
        ok: false,
        msg: receipt?.status === 'stale'
          ? 'Your content changed after the review. Import the pack again.'
          : NOT_CONFIRMED,
      });
    } catch {
      setStatus({ ok: false, msg: NOT_CONFIRMED });
    } finally {
      setBusy(false);
    }
  };

  const settingCount = Object.keys(pendingImport?.pack.tunables || {}).length;

  return (
    <div
      data-testid="content-pack-bar"
      style={{
        ...PART,
        display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap',
      }}
    >
      <span style={{ ...SMALL_HEAD, marginBottom: 0 }}>
        Content packs
      </span>
      {/* Before launch, the launch teaser for every non-staff account (X-53). */}
      <LaunchGatedExport>
        <Button
          variant="secondary" size="sm"
          onClick={handleExport} disabled={totalAuthored === 0}
        >
          Export
        </Button>
      </LaunchGatedExport>
      <Button
        variant="secondary" size="sm"
        onClick={() => fileRef.current?.click()}
      >
        Import
      </Button>
      <input
        ref={fileRef} type="file" accept="application/json,.json"
        onChange={handleFile} style={{ display: 'none' }}
        aria-label="Import content pack file"
      />
      {status && (
        <span style={{ fontSize: chromeFontSize(FS.xs, mobile), color: status.ok ? SEC : swatch.danger, marginLeft: 'auto' }}>
          {status.msg}
        </span>
      )}
      {pendingImport && (
        <div
          role="group"
          aria-label="Pack to import"
          style={{
            width: '100%',
            paddingTop: 8,
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            flexWrap: 'wrap',
          }}
        >
          <span style={{ flex: 1, minWidth: 220, fontSize: chromeFontSize(FS.xs, mobile), color: SEC }}>
            {[
              pendingImport.pack.name,
              `version ${pendingImport.pack.packVersion}`,
              counted(pendingImport.prepared.items.length, 'item'),
              settingCount > 0 && counted(settingCount, 'setting'),
            ].filter(Boolean).join(' \u00b7 ')}
          </span>
          <Button
            variant="primary"
            size="sm"
            busy={busy}
            disabled={busy}
            onClick={applyPendingImport}
          >
            Import this pack
          </Button>
          <Button
            variant="secondary"
            size="sm"
            disabled={busy}
            onClick={() => {
              setPendingImport(null);
              setStatus(null);
            }}
          >
            Cancel
          </Button>
        </div>
      )}
      {pendingEnvironment && (
        <div
          role="group"
          aria-label="The pack, for new settlements"
          style={{
            width: '100%',
            paddingTop: 8,
          }}
        >
          <div style={{ fontSize: chromeFontSize(FS.xs, mobile), color: SEC, marginBottom: 6 }}>
            The items are imported. New settlements can now draw on this pack and its settings, in place of the
            content in use today. Campaigns keep the content they have.
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <Button
              variant="primary"
              size="sm"
              busy={busy}
              disabled={busy}
              onClick={applyPendingEnvironment}
            >
              Use this pack
            </Button>
            <Button
              variant="secondary"
              size="sm"
              disabled={busy}
              onClick={() => {
                setPendingEnvironment(null);
                setStatus({
                  ok: true,
                  msg: 'The items are imported. New settlements draw on the same content as before.',
                });
              }}
            >
              Keep current content
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
