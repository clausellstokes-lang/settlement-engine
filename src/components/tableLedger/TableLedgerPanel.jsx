/**
 * TableLedgerPanel.jsx — R-1 THE SESSION LEDGER (the manual surface + the clerk).
 *
 * The product's one missing loop: the world feeds the table, but the table could
 * not feed the world. Here the DM records what happened at the game table as a
 * TYPED, BOUNDED line the world remembers — the finite-semantics law made a UI.
 *
 * THE MANUAL PICKER ALWAYS WORKS (no AI): pick a kind from the closed vocabulary,
 * pick a target, set a bounded magnitude, add flavor in your own words. The
 * schema wall (domain/tableLedger) validates + builds the typed directive, which
 * enters the EXISTING pendingEdits queue as a 'table-event'. THE CLERK is optional
 * — it reads free text and proposes buckets for you to confirm; its output passes
 * the SAME wall. Free text is FLAVOR ONLY — stored verbatim, never fed to mechanics.
 *
 * Lazy-loaded (off first paint); the finite-semantics core (tableLedger) + the
 * clerk transport are imported here, in a lazy chunk — never eager.
 */
import { useState, useMemo } from 'react';
import { useStore } from '../../store/index.js';
import { sans, FS, SP, INK, SLATE, SLATE_BG, MUTED, CARD, AMBER_DEEP, RED } from '../theme.js';
import {
  TABLE_EVENT_KINDS, MAGNITUDE_BAND_IDS, OBLIGATION_TYPES, KIND_SPEC,
  validateTableEvent, buildTableEffect, exposureTargets,
  institutionTargets, impairedInstitutionTargets,
  depletableResourceTargets, depletedResourceTargets,
} from '../../domain/tableLedger.js';
// The canonical stressor accessor (already eager via the engine substrate): the
// picker and the clerk must see the SAME hardships every domain reader sees —
// `stressors` / `stress` / `stresses` aliases and the bare-object legacy shape.
import { canonStressors } from '../../domain/canonicalAccessors.js';
import {
  pendingEditOwnerScope,
  selectPendingEditOwnerScope,
} from '../../domain/pendingEditIntents.js';
import Card from '../primitives/Card.jsx';
import Segmented from '../primitives/Segmented.jsx';
import Button from '../primitives/Button.jsx';
import Badge from '../primitives/Badge.jsx';
import Disclosure from '../primitives/Disclosure.jsx';
import useIsMobile from '../../hooks/useIsMobile.js';
import { chromeFontSize, proseFontSize } from '../../design/proseScale.js';
// L11 (ruled by message): the clerk's affordance shows only while this is true. Its module imports nothing, so
// reading it loads no module of the clerk (lib/tableClerk.js stays behind the control's own dynamic import).
import { TABLE_CLERK_OFFERED } from '../../lib/tableClerkOffered.js';

// House-voice labels for the closed vocabulary (the chronicler's register).
const KIND_LABELS = {
  incident: 'A happening',
  'stressor-relief': 'A hardship eased',
  obligation: 'A burden taken on',
  exposure: 'A secret laid bare',
  'structure-harm': 'A structure harmed',
  'structure-restored': 'A structure mended',
  'supply-loss': 'A supply lost',
  'supply-restored': 'A supply regained',
};
const KIND_HINTS = {
  incident: 'A moment worth remembering, recorded as a line of the settlement’s chronicle.',
  'stressor-relief': 'The party lifted a hardship the settlement was carrying.',
  obligation: 'The settlement now owes a debt or bears a new burden.',
  exposure: 'A hidden corruption is dragged into the light.',
  'structure-harm': 'A granary burned, a bridge smashed, a hall ransacked. The place is weakened until it mends.',
  'structure-restored': 'A wounded institution was rebuilt or set right. Its latest wound is healed.',
  'supply-loss': 'A caravan looted, a mine flooded, a fishery ruined. A worked resource is no longer available.',
  'supply-restored': 'A lost resource flows again.',
};
const BAND_LABELS = { minor: 'Slight', moderate: 'Marked', major: 'Grave' };
const OBLIGATION_LABELS = {
  debt: 'A debt', famine: 'Famine', scarcity: 'Scarcity',
  unrest: 'Unrest', siege: 'A siege', plague: 'Plague',
};

const KIND_OPTIONS = TABLE_EVENT_KINDS.map((id) => ({ id, label: KIND_LABELS[id] }));
const BAND_OPTIONS = MAGNITUDE_BAND_IDS.map((id) => ({ id, label: BAND_LABELS[id] }));

// The page's own fields stand square, the look's law (LOOK SITE 4, find (a)); their hairline and ground are kept.
const selectStyle = {
  width: '100%', padding: `${SP.sm}px ${SP.md}px`,
  border: `1px solid ${SLATE_BG}`, background: CARD, color: INK,
  fontSize: FS.sm, fontFamily: sans,
};
const labelStyle = (mobile) => ({ display: 'block', fontSize: chromeFontSize(FS.xs, mobile), color: MUTED, fontFamily: sans, letterSpacing: '0.03em', marginBottom: SP.xs, textTransform: 'uppercase' });

export default function TableLedgerPanel() {
  const mobile = useIsMobile();
  const settlement = useStore((s) => s.settlement);
  const phase = useStore((s) => s.phase);
  const queue = useStore((s) => s.pendingEditsQueue || []);
  const ownerKey = useStore((s) => pendingEditOwnerScope(s).ownerKey);
  const queueEdit = useStore((s) => s.queueEdit);
  const commit = useStore((s) => s.commitPendingEdits);
  const revertAll = useStore((s) => s.revertPendingEdits);

  const [kind, setKind] = useState('incident');
  const [targetRef, setTargetRef] = useState('');
  const [band, setBand] = useState('moderate');
  const [flavor, setFlavor] = useState('');
  const [note, setNote] = useState('');

  const spec = KIND_SPEC[kind];

  // Targets drawn from the LIVE settlement — the DM can only name what is there.
  // Stressors resolve through canonStressors (every alias + legacy shape); exposure
  // offers ONLY what EXPOSE_CORRUPTION can act on (exposureTargets — corrupt NPCs +
  // corruption-impaired institutions/factions, id-or-name refs the engine resolves),
  // so a recorded exposure can never ghost into a target_not_found veto.
  // The four economy verbs draw the SAME rosters the composer's own pickers draw
  // (events/targetRosters.js), each narrowed to what its handler can actually
  // act on: mend only a wounded institution, deplete only a resource still
  // worked, recover only one already gone. An offered target the engine would
  // veto is a lie the picker told.
  const targetOptions = useMemo(() => {
    if (kind === 'obligation') return OBLIGATION_TYPES.map((t) => ({ ref: t, label: OBLIGATION_LABELS[t] || t }));
    if (kind === 'stressor-relief') {
      return canonStressors(settlement)
        .map((s) => ({ ref: String(s.type || s.name || ''), label: String(s.label || s.name || s.type || 'a hardship') }))
        .filter((o) => o.ref);
    }
    if (kind === 'exposure') return exposureTargets(settlement);
    const roster = kind === 'structure-harm' ? institutionTargets
      : kind === 'structure-restored' ? impairedInstitutionTargets
        : kind === 'supply-loss' ? depletableResourceTargets
          : kind === 'supply-restored' ? depletedResourceTargets
            : null;
    if (roster) return roster(settlement).map((o) => ({ ref: o.id, label: o.name }));
    return [];
  }, [kind, settlement]);

  const scopedQueue = selectPendingEditOwnerScope(queue, ownerKey);
  const tableEvents = scopedQueue
    .filter((e) => e.kind === 'table-event' && !e.reverted);
  const tableEventIds = tableEvents.map((event) => event.id);

  async function commitTableEvents() {
    const result = await commit({ intentIds: tableEventIds });
    if (result?.status === 'partial') {
      setNote(`${result.applied.length} entries reached the world; ${result.failed.length} remain for review.`);
    } else if (result?.status === 'failed') {
      setNote('Those entries could not be applied. They remain here for review.');
    } else {
      setNote('');
    }
  }

  async function discardTableEvents() {
    await revertAll({ intentIds: tableEventIds });
    setNote('');
  }

  if (!settlement) {
    return (
      <Card title="The Session Ledger" kicker="At the table">
        <p style={{ fontFamily: sans, fontSize: FS.sm, color: MUTED, margin: 0 }}>
          Open a settlement to keep its ledger. What happens at your table (a hardship eased,
          a debt taken on, a secret laid bare) is recorded here as a line the world remembers.
        </p>
      </Card>
    );
  }

  const incidentNeedsCanon = kind === 'incident' && phase !== 'canon';
  // AN ERROR WITH ITS REMEDY IS TRUE FOR THE READER WHO READS IT (the chair, 2026-12-14, the first screens' row 18):
  // "Canonize" is the first act only of a reader whose settlement is saved. The panel reads no account, so it cannot
  // tell a visitor (sign in first) from a signed-in reader with an unsaved draft (save first): the line is shown
  // only where it is true, on a saved settlement.
  const savedHere = typeof ownerKey === 'string' && ownerKey.startsWith('save:');
  const targetChosen = !spec.needsTarget || !!targetRef;
  const canRecord = targetChosen && !incidentNeedsCanon;

  async function record() {
    const input = {
      kind, flavor,
      ...(spec.needsMagnitude ? { magnitude: band } : {}),
      ...(spec.needsTarget ? { targets: { ref: targetRef, label: (targetOptions.find((o) => o.ref === targetRef) || {}).label } } : {}),
    };
    const { ok, errors, record: rec } = validateTableEvent(input);
    if (!ok) { setNote(errors[0] || 'That entry could not be recorded.'); return; }
    const queued = await queueEdit(
      'table-event',
      { directive: buildTableEffect(rec), record: rec },
    );
    if (!queued) { setNote('That entry could not be queued.'); return; }
    setFlavor(''); setTargetRef(''); setNote('');
  }

  return (
    <Card title="The Session Ledger">
      <p style={{ fontFamily: sans, fontSize: FS.sm, color: MUTED, margin: `0 0 ${SP.md}px` }}>
        Record what happened at your table. Your own words are kept with each entry.
      </p>

      <div style={{ marginBottom: SP.md }}>
        <span style={labelStyle(mobile)}>What happened</span>
        {/* A select, not the Segmented pill row: the vocabulary is eight kinds
            and Segmented is a 2-4 control whose cells never wrap, so the pills
            would run off the panel. The vocabulary stays CLOSED either way —
            these are the only eight things a table moment can be, and there is
            no free-text kind. */}
        <select
          id="tl-kind" aria-label="What happened" style={selectStyle} value={kind}
          onChange={(e) => { setKind(e.target.value); setTargetRef(''); setNote(''); }}
        >
          {KIND_OPTIONS.map((o) => <option key={o.id} value={o.id}>{o.label}</option>)}
        </select>
        <p style={{ fontFamily: sans, fontSize: proseFontSize(FS.xs, mobile), color: MUTED, margin: `${SP.xs}px 0 0` }}>{KIND_HINTS[kind]}</p>
      </div>

      {spec.needsTarget && (
        <div style={{ marginBottom: SP.md }}>
          <span style={labelStyle(mobile)}>Who or what</span>
          <select id="tl-target" aria-label="Who or what" style={selectStyle} value={targetRef} onChange={(e) => setTargetRef(e.target.value)}>
            <option value="">{targetOptions.length ? 'Choose…' : 'Nothing here to name yet'}</option>
            {targetOptions.map((o) => <option key={o.ref} value={o.ref}>{o.label}</option>)}
          </select>
        </div>
      )}

      {spec.needsMagnitude && (
        <div style={{ marginBottom: SP.md }}>
          <span style={labelStyle(mobile)}>How much</span>
          <Segmented options={BAND_OPTIONS} value={band} onChange={setBand} ariaLabel="Magnitude" />
        </div>
      )}

      <div style={{ marginBottom: SP.md }}>
        <span style={labelStyle(mobile)}>In your own words</span>
        <textarea
          id="tl-flavor" aria-label="In your own words" value={flavor} onChange={(e) => setFlavor(e.target.value)} rows={2}
          placeholder="The party bought the miller a season’s grain…"
          style={{ ...selectStyle, resize: 'vertical', minHeight: 44 }}
        />
        <p style={{ fontFamily: sans, fontSize: proseFontSize(FS.xs, mobile), color: MUTED, margin: `${SP.xs}px 0 0` }}>
          Kept verbatim on the receipt. Flavor only.
        </p>
      </div>

      {incidentNeedsCanon && savedHere && (
        <p style={{ fontFamily: sans, fontSize: proseFontSize(FS.xs, mobile), color: AMBER_DEEP, margin: `0 0 ${SP.sm}px` }}>
          Canonize this settlement to write a chronicle line.
        </p>
      )}
      {note && (
        <p role="alert" style={{ fontFamily: sans, fontSize: proseFontSize(FS.xs, mobile), color: RED, margin: `0 0 ${SP.sm}px` }}>{note}</p>
      )}

      <div style={{ display: 'flex', gap: SP.sm, alignItems: 'center' }}>
        <Button variant="primary" size="sm" onClick={record} disabled={!canRecord}>Record it</Button>
        {TABLE_CLERK_OFFERED && <TableClerkAffordance
          // The clerk grounds on the SAME rosters the manual picker offers: canonical
          // stressors (all aliases), the compromised exposure roster, and the
          // institutions/resources the economy verbs act on — so the two paths can
          // never disagree about what is nameable on this settlement. The rosters
          // here are the UNNARROWED ones (every institution, every resource): the
          // clerk proposes, the human confirms, and a proposal the engine cannot act
          // on is vetoed typed at commit and stays queued for review.
          targets={{
            stressors: canonStressors(settlement).map((s) => String(s.type || s.name || '')).filter(Boolean),
            npcs: exposureTargets(settlement).map((t) => ({ id: t.ref, name: t.label })),
            institutions: institutionTargets(settlement),
            resources: [
              ...depletableResourceTargets(settlement),
              ...depletedResourceTargets(settlement),
            ],
          }}
          onAccept={async (rec) => queueEdit(
            'table-event',
            { directive: buildTableEffect(rec), record: rec },
          )}
        />}
      </div>

      {tableEvents.length > 0 && (
        <div style={{ marginTop: SP.lg, borderTop: `1px solid ${SLATE_BG}`, paddingTop: SP.md }}>
          <span style={labelStyle(mobile)}>{tableEvents.length} to apply</span>
          <ul style={{ listStyle: 'none', margin: `${SP.xs}px 0 ${SP.md}px`, padding: 0, display: 'flex', flexDirection: 'column', gap: SP.xs }}>
            {tableEvents.map((e) => (
              <li key={e.id} style={{ display: 'flex', alignItems: 'center', gap: SP.sm, fontFamily: sans, fontSize: FS.sm, color: INK }}>
                <Badge tone="neutral" size="sm">{KIND_LABELS[e.payload?.record?.kind] || 'entry'}</Badge>
                <span style={{ color: MUTED, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {e.payload?.record?.flavor || KIND_HINTS[e.payload?.record?.kind] || ''}
                </span>
              </li>
            ))}
          </ul>
          <div style={{ display: 'flex', gap: SP.sm }}>
            <Button variant="primary" size="sm" onClick={commitTableEvents}>Apply them</Button>
            <Button variant="ghost" size="sm" onClick={discardTableEvents} style={{ color: SLATE }}>Discard</Button>
          </div>
        </div>
      )}
    </Card>
  );
}

/**
 * The optional AI clerk affordance — reads free text, proposes buckets, and lets
 * the DM confirm each. Inert-honest when the edge is unconfigured (it says so and
 * the manual picker above is unaffected). Every proposal is re-validated by the
 * schema wall inside compileTableClerk before it can be confirmed.
 * @param {{ targets: any, onAccept: (record:any)=>void }} props
 */
function TableClerkAffordance({ targets, onAccept }) {
  const mobile = useIsMobile();
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState(/** @type {any} */ (null));

  async function ask() {
    setBusy(true); setResult(null);
    try {
      const { compileTableClerk } = await import('../../lib/tableClerk.js');
      setResult(await compileTableClerk({ text, targets }));
    } catch { setResult({ ok: false, error: 'The clerk is unavailable right now.' }); }
    setBusy(false);
  }

  return (
    <Disclosure title="Let the clerk sort your words">
      <div style={{ padding: `${SP.sm}px 0` }}>
        <textarea
          value={text} onChange={(e) => setText(e.target.value)} rows={2} aria-label="Tell the clerk what happened"
          placeholder="Tell the clerk, in a sentence, what happened&hellip;"
          style={{ ...selectStyle, resize: 'vertical', minHeight: 44, marginBottom: SP.sm }}
        />
        <Button variant="secondary" size="sm" onClick={ask} disabled={busy || !text.trim()}>
          {busy ? 'Reading…' : 'Ask the clerk'}
        </Button>
        {result && !result.ok && (
          <p style={{ fontFamily: sans, fontSize: proseFontSize(FS.xs, mobile), color: MUTED, margin: `${SP.sm}px 0 0` }}>{result.error}</p>
        )}
        {result && result.ok && (
          <div style={{ marginTop: SP.sm, display: 'flex', flexDirection: 'column', gap: SP.xs }}>
            {(result.accepted || []).map((a) => (
              <div key={a.index} style={{ display: 'flex', alignItems: 'center', gap: SP.sm, fontFamily: sans, fontSize: FS.sm }}>
                <Badge tone="neutral" size="sm">{KIND_LABELS[a.record.kind] || a.record.kind}</Badge>
                <span style={{ color: MUTED, flex: 1, overflow: 'hidden', textOverflow: 'ellipsis' }}>{a.record.flavor || a.record.targetLabel}</span>
                <Button variant="ghost" size="sm" onClick={() => { onAccept(a.record); setResult({ ...result, accepted: result.accepted.filter((x) => x.index !== a.index) }); }}>Keep</Button>
              </div>
            ))}
            {!(result.accepted || []).length && (
              <p style={{ fontFamily: sans, fontSize: proseFontSize(FS.xs, mobile), color: MUTED, margin: 0 }}>The clerk found nothing it could bucket. Record it by hand.</p>
            )}
          </div>
        )}
      </div>
    </Disclosure>
  );
}
