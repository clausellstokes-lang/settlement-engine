/**
 * settlement/VersionsTab.jsx: THE PAGE "Versions" OF A SETTLEMENT (VERSIONS, 2026-12-24).
 *
 * THE PAGE HOLDS CHOICES, THE BOOKMARK HOLDS ACTIONS. Each version is one line and one choice, the newest first, and one is always chosen: the newest
 * as the page opens, a snapshot just taken, the same one after "Exit preview". Beside a snapshot taken by hand stands the field for its name; to write
 * there chooses the line. "Preview" and "Take a snapshot" stand in the bookmark, with "Undo" or "Redo" under them; at a phone's width "Preview" alone.
 *
 * The versions are the server's (lib/settlementVersions.js) and are read as the page opens; a copy is read when its preview is asked for. A site whose
 * server keeps none yet, and a library kept on this device alone, have an empty list. The maker's alone: the dossier registers this page only with an
 * owning save (OutputContainer.jsx).
 */
import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import '../../styles/organicDevices.css';
import '../../styles/organicVersions.css';
import { useStore } from '../../store/index.js';
import useIsMobile from '../../hooks/useIsMobile.js';
import { useOpenPreview } from '../settlementDetail/savedPlace.js';
import { VERSIONS as W, VERSION_REFUSALS } from '../../copy/versions.js';
import { flag } from '../../lib/flags.js';
import { usedTool } from '../../lib/usage.js';
import { lineAfter } from '../../store/lineAfter.js';
import { rowOfSave } from '../../store/lastChange.js';
import { VERSIONS_KEPT, listVersions, nameVersion, readVersionCopy, refusalOf, takeSnapshot } from '../../lib/settlementVersions.js';
import { Surface } from '../organic/Manuscript.jsx';
import { SectionHead, Verb } from '../organic/Devices.jsx';
import FilterChoice from '../organic/FilterChoice.jsx';
import { useHandRailActions } from '../organic/DossierRail.jsx';
import { chosenBefore, enterVersion } from './versionPreview.js';
import { formatTs, nameOf, tagOf } from './versionsView.js';
import { readKept, useEnhanceDesk } from '../../store/enhanceDesk.js';
import { enhanceChoiceOf } from '../../config/enhanceChoices.js';
import { tellBroken } from '../../lib/brokenDossier.js';

/** @typedef {import('./versionPreview.js').Version} Version */
const KEEPS_UNDO = Object.freeze({ keepsUndo: true });

/** @param {{ save: any }} props */
export default function VersionsTab({ save }) {
  if (!flag('versionHistory')) return <Page><p className="lk-versions-line">Under development</p></Page>;
  if (save?.id == null) return <Page><p className="lk-versions-line">{W.unsaved}</p></Page>;
  return <VersionsOf key={String(save.id)} saveId={String(save.id)} />;
}

/** @param {{ children: any }} props */
function Page({ children }) {
  return (
    <Surface as="article" className="lk-page lk-versions-page">
      <div className="lk-versions-head"><SectionHead id="versions-timeline">{W.title}</SectionHead></div>
      {children}
    </Surface>
  );
}

/** @param {{ saveId: string }} props */
function VersionsOf({ saveId }) {
  const phone = useIsMobile(601);
  const [list, setList] = useState(/** @type {Version[] | null} */ (null));
  const [unread, setUnread] = useState(false);
  const [chosen, setChosen] = useState(/** @type {string | null} */ (() => chosenBefore(saveId)));
  const [busy, setBusy] = useState(/** @type {'opening' | 'taking' | null} */ (null));
  const [refusal, setRefusal] = useState(/** @type {{ on: string, words: string } | null} */ (null));
  const live = useRef(true);
  useEffect(() => { live.current = true; return () => { live.current = false; }; }, []);

  const read = useCallback(() => { listVersions(saveId).then((versions) => { setList(versions); setUnread(false); }, () => setUnread(true)); }, [saveId]);
  useEffect(read, [read]);
  const version = list?.find((v) => v.id === chosen) ?? list?.[0] ?? null;
  const pick = useCallback((/** @type {string} */ id) => { setChosen(id); setRefusal(null); }, []);

  const refused = useCallback((/** @type {string} */ on, /** @type {string} */ words) => { setBusy(null); setRefusal({ on, words }); usedTool('versions', 'failed'); }, []);
  const showPreview = useOpenPreview();
  const preview = useCallback(async () => {
    if (!version) return;
    setBusy('opening');
    setRefusal(null);
    try {
      const [copy, { layVersion }] = await Promise.all([readVersionCopy(version.id), import('../../domain/versions/layVersion.js')]);
      const row = rowOfSave(useStore.getState(), saveId);
      const state = copy && row ? layVersion(copy, row) : null;
      if (!state) { refused('preview', VERSION_REFUSALS.not_opened); return; }
      if (!live.current) return; // the page was left meanwhile: no preview comes after its maker
      usedTool('versions', 'preview');
      enterVersion({ saveId, version, copy, state });
      showPreview(saveId, 'version');
    } catch (error) { refused('preview', VERSION_REFUSALS.not_opened); tellBroken('edit.version', error); }
  }, [version, saveId, refused, showPreview]);
  const take = useCallback(async () => {
    setBusy('taking');
    setRefusal(null);
    try {
      const { changeOnItsWay } = await import('../../store/wholeStateWrite.js');
      if (changeOnItsWay(useStore.getState(), saveId)) { refused('take', VERSION_REFUSALS.waiting); return; }
      const taken = await takeSnapshot(saveId);
      usedTool('versions', 'saved');
      lineAfter(true, useStore.getState, saveId, { act: 'snapshot', version: taken.id, taken: taken.at, name: taken.name ?? '' });
      setList((held) => [taken, ...(held || []).filter((v) => v.id !== taken.id)]);
      setChosen(taken.id);
      setUnread(false);
      setBusy(null);
    } catch (error) { refused('take', VERSION_REFUSALS[refusalOf(error) ?? 'not_taken']); if (!refusalOf(error)) tellBroken('edit.version', error); }
  }, [saveId, refused]);
  // who scribed the enhanced ones: the list of enhancements says it, asked for where one stands here
  const scribed = useEnhanceDesk((s) => s.kept[saveId]?.rows);
  const anyEnhanced = !!list?.some((v) => v.kind === 'enhanced');
  useEffect(() => { if (anyEnhanced) readKept(saveId); }, [anyEnhanced, saveId]);
  const scribeOf = (/** @type {Version} */ v) => (v.kind === 'enhanced' ? enhanceChoiceOf(scribed?.find((r) => r.id === v.enhancement)?.choice)?.name : null);
  const acts = useMemo(() => {
    // "Preview" comes with the first version: where there is none to look at, the page's own sentence says so and no dead button stands
    const lines = version ? [{ id: 'version-preview', words: busy === 'opening' ? W.opening : W.preview, onAction: preview, disabled: !!busy,
      reason: refusal?.on === 'preview' ? refusal.words : null, answersHere: true }] : [];
    if (!phone && VERSIONS_KEPT) {
      lines.push({ id: 'version-take', words: busy === 'taking' ? W.taking : W.take, onAction: take, disabled: !!busy,
        reason: refusal?.on === 'take' ? refusal.words : null, answersHere: true });
    }
    return lines;
  }, [version, busy, refusal, phone, preview, take]);
  useHandRailActions(acts, null, KEEPS_UNDO);

  const named = useCallback((/** @type {Version} */ v, /** @type {string} */ typed) => nameVersion(v.id, typed).then((name) => {
    setList((held) => held && held.map((one) => (one.id === v.id ? { ...one, name } : one)));
    lineAfter(true, useStore.getState, saveId, { act: 'snapshot-name', version: v.id, taken: v.at, name: name ?? '' });
  }), [saveId]);

  return (
    <Page>
      <p className="lk-versions-line">{W.lead}</p>
      {!phone && !!list?.length && <p className="lk-versions-line">{W.restoreLine}</p>}
      {unread && <p role="alert" className="lk-versions-error">{W.unread} <Verb onAction={read}>{W.again}</Verb></p>}
      {!unread && list?.length === 0 && <p className="lk-versions-line lk-versions-none">{W.none}</p>}
      {!unread && !!list?.length && (
        <div className="lk-versions-set" role="group" aria-label={W.title} data-blot-set="">
          {list.map((v) => (
            <div key={v.id} className="lk-versions-one" data-version={v.kind}>
              <FilterChoice chosen={v.id === version?.id} onPick={() => { if (v.id !== version?.id) usedTool('versions', 'chosen'); pick(v.id); }}>
                <span>{formatTs(v.at)}</span>{nameOf(v) && <span className="lk-versions-name">{nameOf(v)}</span>}
                {tagOf(v) && <span className="lk-versions-tag">{tagOf(v)}</span>}{scribeOf(v) && <span className="lk-versions-scribe">{scribeOf(v)}</span>}
              </FilterChoice>
              {v.kind === 'hand' && !phone && <NameField version={v} onWrite={() => pick(v.id)} onName={named} />}
            </div>
          ))}
        </div>
      )}
    </Page>
  );
}

/**
 * THE NAME OF A SNAPSHOT TAKEN BY HAND: kept as the field is left, by Enter, and as the page goes.
 * @param {{ version: Version, onWrite: () => void, onName: (v: Version, typed: string) => Promise<void> }} props
 */
function NameField({ version, onWrite, onName }) {
  const [typed, setTyped] = useState(version.name ?? '');
  const [failed, setFailed] = useState(false);
  const id = useId();
  /** what is kept, and what is written and not yet kept */
  const now = useRef({ kept: version.name ?? '', typed: version.name ?? '' });
  const live = useRef(true);
  const keep = useCallback(() => {
    const { kept, typed: words } = now.current;
    if (words.trim() === kept) return;
    now.current.kept = words.trim();
    if (live.current) setFailed(false);
    onName(version, words.trim()).catch(() => { now.current.kept = kept; if (live.current) setFailed(true); });
  }, [version, onName]);
  const last = useRef(keep);
  useEffect(() => { last.current = keep; }, [keep]);
  useEffect(() => { live.current = true; return () => { live.current = false; last.current(); }; }, []);
  return (
    <div className="lk-versions-label">
      <label htmlFor={id}>
        <span>{W.name}</span>
        <input id={id} aria-label={W.name} type="text" className="lk-search lk-versions-field" value={typed} maxLength={80} onFocus={onWrite}
          onChange={(e) => { now.current.typed = e.target.value; setTyped(e.target.value); onWrite(); }}
          onBlur={keep} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); keep(); } }} />
      </label>
      {failed && <span role="alert" className="lk-versions-error">{VERSION_REFUSALS.not_named}</span>}
    </div>
  );
}
