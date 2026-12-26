/**
 * RumorsTab — the dossier's "Rumors & News" World-area sub-tab (Phase 5.5
 * STEP 3.5): what THIS settlement has heard of the wider realm, as it believes
 * it — the trade-carrier rumor ledger projected through the settlementRumors
 * read-model.
 *
 * THE ASYMMETRY SEAM (mirrors WarFaithTab / FaithSection): every viewer sees
 * the PLAYER projection (whitelisted, value-scrubbed — no causeClass, no
 * fidelity internals, no provenance, deity names only via ACTIVATED public
 * snapshots). ONLY a premium/elevated OWNER view (never playerView, never a
 * public dossier) passes includeGroundTruth, adding the per-rumor DM truth
 * block (what actually happened, the relay chain, where the players' picture
 * is wrong). The share/gallery pipeline strips at the EXISTING publicSafe
 * seam — this surface renders from the campaign store only, never into a
 * public projection.
 *
 * Partition idiom (WizardNewsPanel): "Concerning this settlement" vs "Word
 * from the wider realm", split on whether the telling's subjects include this
 * settlement. Lazy chunk (OutputContainer lazy-imports this file) — zero
 * first-paint bytes. Fiction-not-internals copy throughout.
 *
 * SET IN THE KIT'S DEVICES (LOOK WORLD B 3, 2026-12-15; the owner's order of 2026-12-14, "new look please"). Rebuilt in
 * place: its props, its export, its read of the store, its gate (`includeGroundTruth`) and its derivations are as they
 * were, and its callers are as they were; it prints the words it printed, in the old order. THE FORMS: the page the kit's
 * page; the town's own rumors a section head and one entry a rumor, the maker's fold the kit's fold; the realm's two
 * columns two group labels with their counts, each rumor an entry (its freshness and distance run in after the
 * headline, a major rumor the entry's one rubric rule), its DM truth the kit's fold, shut as before; an empty column's
 * line a quiet line with no box. The launch teaser keeps its words and its launch skin (the pill, the mark) as they
 * are, its paragraph's own gap kept.
 */

import { MentionText } from '../../ProseParagraph.jsx';
import { useMemo } from 'react';
import { useStore } from '../../../store/index.js'; import { useLiveCampaigns, useLiveSaves } from '../../dossier/pastPage.js';
import '../../../styles/organicDevices.css';
import '../../../styles/organicWarFaith.css';
import { Surface } from '../../organic/Manuscript.jsx';
import { SectionHead, Entry, GroupLabel, Verb } from '../../organic/Devices.jsx';
import AvailableAtLaunchPill from '../../primitives/AvailableAtLaunchPill.jsx';
import UnderDevelopmentMark from '../../UnderDevelopmentMark.jsx';
import { OFF_THE_RECORD } from '../../../copy/offTheRecord.js';
import { DOOR, doorClosed } from '../../../lib/underDevelopment.js';
import {
  settlementRumors,
  activatedDeityNamesFrom,
} from '../../../domain/display/settlementRumors.js';

const CONFIDENCE_LABEL = {
  certain: 'Known here firsthand',
  corroborated: 'Told by more than one road',
  credible: 'Credible word',
  unverified: 'A single unverified telling',
};

const FRESHNESS_LABEL = { fresh: 'fresh', recent: 'recent', old: 'old news' };

/** O1 (the owner's words of 2026-12-21: "Remember there are no collapsible in the dossier."): a rumour's DM truth stands open
 *  under it, its "Off the record" a quiet label and never a toggle; no box, no border. @param {{ children: React.ReactNode }} props */
function DmTruth({ children }) {
  return (
    <>
      <div className="lk-rumors-truth__label" data-dm-truth-label="">{OFF_THE_RECORD}</div>
      <div className="lk-rumors-truth__body">{children}</div>
    </>
  );
}

/** One of the realm's rumors: the kit's entry, its freshness and distance run in after the headline, a major rumor the
 *  entry's one rubric rule; its detail and its confidence beneath; the DM truth the kit's fold, shut as before. */
function RumorCard({ rumor, nameFor }) {
  const major = rumor.significance === 'major';
  const truth = rumor.truth || null;
  return (
    <Entry className="lk-rumors-entry" crisis={major} name={rumor.headline}
      particulars={<>{FRESHNESS_LABEL[rumor.freshness] || rumor.freshness} · {rumor.distance}</>}>
      {rumor.detail && (
        <p className="lk-rumors-detail">
          <MentionText text={rumor.detail} />
        </p>
      )}
      <p className="lk-rumors-note">
        {CONFIDENCE_LABEL[rumor.confidence] || rumor.confidence}
        {rumor.agoTicks > 0 && ` · heard ${rumor.agoTicks} ${rumor.agoTicks === 1 ? 'week' : 'weeks'} ago`}
      </p>
      {truth && (
        <div className="lk-rumors-truth">
          <DmTruth>
            {truth.trueHeadline && <div><strong className="lk-rumors-strong">What happened:</strong> <MentionText text={truth.trueHeadline} /></div>}
            <div>
              <strong className="lk-rumors-strong">The road it took:</strong>{' '}
              {[truth.provenance.originId, ...truth.provenance.relayIds].map(nameFor).join(' → ')}
            </div>
            <div>
              <strong className="lk-rumors-strong">Independent tellings:</strong> {truth.independentSources}
            </div>
            {truth.divergence.length > 0 && (
              <div className="lk-rumors-quiet">
                <strong className="lk-rumors-strong">Where they are wrong:</strong> <MentionText text={truth.divergence.join('; ')} />
              </div>
            )}
            {truth.divergence.length === 0 && (
              <div className="lk-rumors-quiet">The tale arrived true.</div>
            )}
          </DmTruth>
        </div>
      )}
    </Entry>
  );
}

/** One of the realm's two columns: the kit's group label with its count, then its rumors, or its quiet line. */
function Column({ title, rumors, emptyText, nameFor }) {
  return (
    <div className="lk-rumors-group">
      <GroupLabel count={`(${rumors.length})`}>{title}</GroupLabel>
      {rumors.length === 0 ? (
        <p className="lk-rumors-none">
          {emptyText}
        </p>
      ) : (
        <div>
          {rumors.map(rumor => <RumorCard key={rumor.id} rumor={rumor} nameFor={nameFor} />)}
        </div>
      )}
    </div>
  );
}

/**
 * @param {{ settlement: any, saveId?: string|null, playerView?: boolean, publicDossier?: boolean }} props
 */
export default function RumorsTab({ settlement, saveId = null, playerView = false, publicDossier = false }) {
  const sid = saveId != null ? String(saveId)
    : (settlement?.id != null ? String(settlement.id) : null);

  const campaigns = useLiveCampaigns(playerView || publicDossier); // N-16: a reader's page reads no campaign of the store's
  const savedSettlements = useLiveSaves();
  // DM truth is the owner's reveal of the owner's own world state (the includeGroundTruth
  // convention): keyed on the VIEW and the DATA, never the tier — never on the player view,
  // never on a public/shared dossier (the owner's tier law, 2026-11-09).
  const includeGroundTruth = !playerView && !publicDossier;

  const nameFor = useMemo(() => {
    const byId = new Map();
    (savedSettlements || []).forEach(s => {
      const i = String(s?.id ?? s?.settlement?.id ?? '');
      if (i) byId.set(i, s?.settlement?.name || s?.name || i);
    });
    return (id) => byId.get(String(id)) || String(id);
  }, [savedSettlements]);

  // The ACTIVATED public deity names (embedded snapshots — the FaithSection
  // seam). The read-model scrubs every other deity name from player fiction.
  const activatedDeityNames = useMemo(
    () => activatedDeityNamesFrom(savedSettlements),
    [savedSettlements],
  );

  const view = useMemo(() => {
    if (!sid || !Array.isArray(campaigns)) return null;
    const campaign = campaigns.find(c =>
      (c.settlementIds || []).map(String).includes(sid) && c.worldState?.spatialLedgers?.rumorLedgers);
    if (!campaign) return null;
    const rumors = settlementRumors({
      worldState: campaign.worldState,
      settlementId: sid,
      includeGroundTruth,
      activatedDeityNames,
      nameFor,
      wizardNews: includeGroundTruth ? campaign.wizardNews : null,
    });
    // The WizardNewsPanel partition idiom: what concerns THIS settlement vs
    // word of the wider realm — split on the telling's subjects.
    const mine = [];
    const elsewhere = [];
    for (const rumor of rumors) {
      const touchesMine = rumor.whereId === sid || (rumor.subjectIds || []).includes(sid);
      (touchesMine ? mine : elsewhere).push(rumor);
    }
    return { mine, elsewhere };
  }, [sid, campaigns, includeGroundTruth, activatedDeityNames, nameFor]);

  // THE LAUNCH TEASER (owner addendum X-7b, 2026-10-30): the tab is always in the strip, and
  // with no rumor ledger it shows the launch idiom in one paragraph.
  // THE DOORS (lib/underDevelopment.js; the chair's ruling E-51 point 5 (a)): while the Realm
  // is closed the pill is not drawn and the paragraph holds the mark; the paragraph then keeps
  // no gap for the pill. Opened, the pill is drawn and the mark is not.
  // THE PLAIN SURFACE (N-110 point 5 (b)): the tab's own sentence about the realm's news goes on every face; the mark
  // stands alone. THE TOWN'S OWN RUMORS stand above the realm's part on the maker's own page alone.
  // IN THE KIT (LOOK WORLD B 3): the teaser has no card of its own; THE LAUNCH SKIN (the pill, the mark) IS KEPT AS IT
  // IS, each its own part, untouched, and the paragraph keeps its own gap as it stood.
  // U (the owner's words of 2026-12-21, "Remove under development from rumors tab"): while the Realm is closed the teaser
  // that held the mark is not drawn at all; reopened, it is drawn as it stood.
  if (!view) {
    const realmClosed = doorClosed(DOOR.REALM);
    return (
      <Surface as="article" className="lk-page lk-rumors-page" data-testid="rumors-tab">
        {includeGroundTruth ? <TownRumors settlement={settlement} saveId={sid} /> : <LiftedRumors settlement={settlement} />}
        {!realmClosed &&<div data-testid="rumors-teaser" className="lk-rumors-teaser">
          {!realmClosed && <AvailableAtLaunchPill />}
          <p className="lk-rumors-teaser__words" style={{ margin: realmClosed ? 0 : '8px 0 0' }}>
            <UnderDevelopmentMark doors={DOOR.REALM} />
          </p>
        </div>}
      </Surface>
    );
  }

  return (
    <Surface as="article" className="lk-page lk-rumors-page" data-testid="rumors-tab">
      {includeGroundTruth
        ? <TownRumors settlement={settlement} saveId={sid} realmWords={view.mine.length + view.elsewhere.length} />
        : <LiftedRumors settlement={settlement} />}
      <p className="lk-rumors-line">
        What {settlement?.name || 'this settlement'} has heard, as it believes it.
      </p>
      <div className="lk-rumors-realm">
        <Column
          title="Concerning this settlement"
          rumors={view.mine}
          emptyText="No word concerning this settlement has arrived."
          nameFor={nameFor}
        />
        <Column
          title="Word from the wider realm"
          rumors={view.elsewhere}
          emptyText="No word from the wider realm has arrived."
          nameFor={nameFor}
        />
      </div>
    </Surface>
  );
}

/**
 * THE TOWN'S OWN RUMORS (RUMORS 1, N-108 point 2): one card a rumor, drawn as the realm's card is: the telling, where it
 * is heard, and the maker's fold. Rendered on the maker's own page alone (the caller's `includeGroundTruth`): no reader's
 * page gains a rumor, its kind or what is so. IN THE KIT (LOOK WORLD B 3): one entry a rumor, its telling the entry's
 * name, where it is heard its description, the maker's fold the kit's fold (no border and no ground of its own, as the
 * chair's ruling of 04:02 UTC on 2026-12-14 already held it).
 * `typed`: the maker typed its words (the signature, left of the eye and the quill; at the end of its line where neither stands).
 * `onOpen`: among the search's results the telling is the way to the rumour on this page (DossierSearchResults.jsx).
 * @param {{ words: import('../../../domain/rumors/rumorWords.js').RumorWords, eye?: any, onEdit?: (() => void) | null, onOpen?: (() => void) | null, typed?: boolean }} props
 */
export function TownRumorCard({ words, eye = null, onEdit = null, onOpen = null, typed = false }) {
  const sign = typed && !eye && !onEdit ? <span className="ek-marks ek-marks--after"><SignatureMark /></span> : null;
  return (
    <Entry id={rumourAddressOf(words)} testId="town-rumor" className="lk-rumors-entry" name={onOpen ? <Verb onAction={onOpen}>{words.telling}</Verb> : sign ? <>{words.telling}{sign}</> : words.telling}>
      <p className="lk-rumors-detail">
        <MentionText text={words.heard} />
      </p>
      <RumourEye shown={eye?.shown} onPress={eye?.onPress} onEdit={onEdit} typed={typed} />
      <div className="lk-rumors-truth">
        <DmTruth>
          <div>{words.kind && <><strong className="lk-rumors-strong">{words.kind}.</strong> </>}<MentionText text={words.so} /></div>
          {words.card.tab && <div className="lk-rumors-quiet">{`${words.card.tab}: `}<MentionText text={words.card.name} structural /></div>}
        </DmTruth>
      </div>
    </Entry>
  );
}

/** E2: "No rumours at present." only where the tab shows no rumour at all (`realmWords`: the campaign ledger's words shown).
 * @param {{ settlement: any, saveId?: string | null, realmWords?: number }} props */
function TownRumors({ settlement, saveId = null, realmWords = 0 }) {
  const words = useMemo(() => townRumorWordsOf(settlement), [settlement]);
  const lift = useLiftEyes(saveId);
  const edit = useRumourQuills();
  const kit = useEditKit();
  const typedOf = (/** @type {string} */ id) => !!kit.owner && !kit.marksHidden && !!kit.typedAt?.(rumourTypedAddress(id));
  if (!words.length) return realmWords > 0 ? null : <NoRumours />;
  return (
    <section data-testid="town-rumors" className="lk-rumors-block">
      <SectionHead id="rumors-town" headCase="today">
        {`Rumours in ${settlement?.name || 'this settlement'}`}
      </SectionHead>
      <div>
        {words.map(w => <TownRumorCard key={w.id} words={w} eye={lift.eyeOf(w.id)} onEdit={edit && (() => edit(w.id))} typed={typedOf(w.id)} />)}
      </div>
      {lift.stale && <p className="lk-rumors-line" role="status">{SHARING.changes}</p>}
      {lift.error && <p className="lk-rumors-line" role="alert">{lift.error}</p>}
    </section>
  );
}

import { townRumorWordsOf } from '../../../domain/rumors/rumorWords.js'; // RUMORS 1: at the end of the file, so no cited line moves
import { publicProseOf } from '../../../domain/display/publicProse.js'; // THE LIFT: at the end of the file, so no cited line moves

/**
 * THE LIFT (N-145): on a reader's face, the rumours the maker lifted, read off the stamp's one site of the record the page
 * is handed (`town:rumors`), and from nowhere else: one entry a rumour, its telling the entry's name and where it is heard
 * its description, under the maker's own head. No kind, no truth, no fold. None lifted, nothing drawn.
 * @param {{ settlement: any }} props
 */
function LiftedRumors({ settlement }) {
  const site = publicProseOf(settlement, 'town:rumors');
  const rows = (Array.isArray(site) ? site : []).filter((r) => r && typeof r.telling === 'string' && r.telling && typeof r.heard === 'string');
  if (!rows.length) return <NoRumours />;
  return (
    <section data-testid="town-rumors" className="lk-rumors-block">
      <SectionHead id="rumors-town" headCase="today">
        {`Rumours in ${settlement?.name || 'this settlement'}`}
      </SectionHead>
      <div>
        {rows.map((r) => <LiftedRumorCard key={r.telling} row={r} />)}
      </div>
    </section>
  );
}
/** One rumour the maker lifted, as a reader's page and that reader's search draw it: its telling and where it is heard, no more.
 * @param {{ row: { telling: string, heard: string }, onOpen?: (() => void) | null }} props */
export function LiftedRumorCard({ row, onOpen = null }) {
  return (
    <Entry id={rumourAddressOf(row)} testId="town-rumor" className="lk-rumors-entry" name={onOpen ? <Verb onAction={onOpen}>{row.telling}</Verb> : row.telling}>
      <p className="lk-rumors-detail"><MentionText text={row.heard} /></p>
    </Entry>
  );
}
import { rumourAddressOf } from '../../../domain/dossier/searchPlaces.js';
import { TOWN_PAGE_WORDS } from '../../../copy/townPages.js';

/** NO RUMOURS AT PRESENT (the owner's words of 2026-12-21), as the crisis page with no crisis: one line in the body's own type
 *  and ink, no head; on a reader's face the same whether the town holds none or none is lifted. */
function NoRumours() {
  return <p className="lk-rumors-line">{TOWN_PAGE_WORDS.noRumours}</p>;
}
import { useEditKit } from '../../editKit/EditKitContext.jsx';
import useIsMobile from '../../../hooks/useIsMobile.js';
import useLiftableRumorRows from '../../../hooks/useLiftableRumorRows.js';
import useRumorLiftPress from '../../../hooks/useRumorLiftPress.js';
import { liftedRumorIdsOf, RUMOR_ADDRESS_PREFIX } from '../../../domain/display/rumorLift.js';
import { SHARING } from '../../../copy/sharing.js';
import RumourEye from './RumourEye.jsx';
import { SignatureMark } from '../../editKit/PartMarks.jsx';
import { rumourTypedAddress } from '../../../domain/editKit/typedByMaker.js';
import { useTownPagesOpen } from '../../townPages/townPagesOpen.js';
import { useBacksQuillShown } from '../../townPages/BacksQuill.jsx';

/**
 * A QUILL ON EACH RUMOUR (REMOVING 1, (m)): on the maker's own saved page in Edit, wider than a phone, a press opens the page of that one
 * rumour (TownRumoursPage.jsx) through the adding pages' door; null where no quill may stand.
 * @returns {null | ((id: string) => void)}
 */
function useRumourQuills() {
  const kit = useEditKit();
  const door = useTownPagesOpen();
  const shown = useBacksQuillShown();
  return shown && door && kit.owner && kit.editing ? (id) => door.open(`rumour:${id}`) : null;
}

/**
 * THE LIFT'S EYES ON THE MAKER'S OWN PAGE (S; O2, the owner's words of 2026-12-21: "Also remove the hide section in the picture.
 * Each hide button should be the eye outline."): in Edit, above a phone's width, a liftable rumour carries its own eye beside it
 * (RumourEye), pressed by the lift's one press (useRumorLiftPress) on the save's own stored record, never the copy the tab is
 * shown (READER 2's fault, the chair's ruling). Out of Edit, or with no saved row, no eye.
 * @param {string | null} saveId
 */
function useLiftEyes(saveId) {
  const kit = useEditKit();
  const phone = useIsMobile(601);
  const save = useStore((s) => (s.savedSettlements || []).find((x) => saveId != null && String(x?.id) === String(saveId)) || null);
  const stored = save?.settlement && typeof save.settlement === 'object' ? save.settlement : null;
  const on = !!kit.owner && !!kit.editing && !phone && !!save && !!stored;
  const rows = useLiftableRumorRows(stored, on);
  const { pick, error, stale } = useRumorLiftPress({ saveId, save, settlement: stored });
  const liftable = new Set(on ? rows.map((r) => r.id) : []);
  const lifted = liftedRumorIdsOf(save?.gallery_member_overrides);
  /** @param {string} id */
  const eyeOf = (id) => (liftable.has(id) ? { shown: lifted.has(id), onPress: () => pick(`${RUMOR_ADDRESS_PREFIX}${id}`) } : null);
  return { eyeOf, error: on ? error : null, stale: on && stale };
}
