/**
 * FaithTab — the dossier's WORLD-group FAITH tab (§805: the faith half of the
 * old WarFaithTab, split out; the owner's layout landed in one act, content
 * deepening as the W-FAITH / W-LIVES trains land).
 *
 * SET IN THE KIT'S DEVICES (LOOK WORLD B 1, 2026-12-15; the owner's order of 2026-12-14, "new look please"). Rebuilt in
 * place: its props, its default export and its callers are unchanged; its readings moved unchanged into faithView.js;
 * it prints the words it printed. THE FORMS: the faith's panel a section ("Faith", its address `faith-panel`) whose
 * labelled lines are the entry's run-in lines, its "What this faith touches" the kit's small fold, its structural bars a
 * situation register, each creed of the standings an entry under a group label with its share as the kit's rating; the
 * divine influence a section of its own (`faith-influence`), its channels in columns; the desk's paragraphs the kit's
 * italic prose. FaithSection.jsx is also mounted by the session's screen, so it stays as it is and its blocks are drawn
 * here from the same model (LOOK WORLD B 1's start file); its gates are carried, each by its own helper, below.
 *
 * The §805 layout, glance → sentence → table. CONSOLIDATED 2026-10-30 (chair rulings
 * F1, F3 + F6): the patron seat (its legitimacy band and the contested marker) now rides
 * the panel's patron line, and the niche rows merged with the pantheon standings into ONE
 * ranked creed list (niche · standing · following band · legitimacy band, with each
 * creed's W-LIVES / W-FAITH depth rows beneath). This tab keeps the desk positions, the
 * cumulative field, the gated panel and the realm pantheon:
 *   • THE PANEL: the W-F6 CONSTITUTIONAL premium seam, carried as FaithSection.jsx
 *     resolves it: an owned or shared embed (`faithPanelModel(...).hasEmbed`) renders the
 *     read-only panel to everyone; without one, the faith line (names NO deity), and the
 *     upsell only for a viewer who does not hold what it sells, never on a public
 *     dossier, never while the realm's door is closed. This file never adopts THEIRS'
 *     ungated WarFaithSection / useSettlementLiveWorld.
 *   • THE REALM PANTHEON — the PantheonPanel machinery (§805's named reuse),
 *     mounted for the owning DM alone: the live realm ledger names EVERY deity
 *     in the realm, so it rides the same premium ∧ ¬playerView ∧ ¬publicDossier
 *     wall the map surface's Cartographer gate expresses (P9), lazy like every
 *     other mount of the panel.
 */

import { Suspense, lazy, useMemo, useState } from 'react';
import '../../../styles/organicDevices.css';
import '../../../styles/organicWarFaith.css';
import { Surface } from '../../organic/Manuscript.jsx';
import { SectionHead, GroupLabel, Entry, ClerksWord, Fold, Rating, SituationRegister, Verb, labelWords } from '../../organic/Devices.jsx';
import { faithPanelModel, shareBandLabel, trimFaithDeskToPanel } from '../../settlement/faithPanelModel.js';
import { hasPantheon } from '../../map/PantheonPanel.jsx';
// THE WAR & FAITH DESK, drawn through its one gated call site (WarFaithDesk.jsx). This tab
// does NOT call the desk itself — `warFaith` is one corpus leaf spanning this tab and the
// war tab, and the mount walker admits exactly one caller per desk so the public-dossier
// gate lives in one place for both.
import {
  FaithCreedLines, FaithGroundLines, FaithNicheGlance, FaithSeatLines, faithDeskReadings, warFaithDeskRungs,
} from './WarFaithDesk.jsx';
import { useStore } from '../../../store/index.js';
import { triggerPricingMoment } from '../../../lib/pricingMoments.js';
import { purchasesOpen } from '../../../lib/launchGate.js';
import { DOOR, doorClosed } from '../../../lib/underDevelopment.js';
import { AVAILABLE_AT_LAUNCH } from '../../primitives/AvailableAtLaunchPill.jsx';
import NameColumns from '../../primitives/NameColumns.jsx';
import { TREND_WORD, meterPct, nicheWords, realmPantheonCampaign, shareLevel } from './faithView.js';

const PantheonPanel = lazy(() => import('../../map/PantheonPanel.jsx'));

/** A labelled line of the panel, the entry's run-in form: the label (the owner's colon), then its value. */
function PanelLine({ label, testId, children }) {
  return (
    <p className="lk-entry__line lk-faith-line" data-testid={testId}>
      <span className="lk-entry__label">{labelWords(label)}</span> {children}
    </p>
  );
}

/** W-FAITH F7c: one creed's deepening rows (FaithSection.jsx :: DepthRows, its words and its order). */
function DepthRows({ depth }) {
  return (
    <>
      {depth.top3.length > 0 && (
        <p data-testid="faith-depth-character" className="lk-faith-depth">
          <span className="lk-faith-quiet">Known for </span>
          {depth.top3.map((r, i) => (
            <span key={`${r.axisId}:${r.pole}`}>
              {i > 0 && ' · '}
              <span className="lk-faith-cap">{r.word}</span>
              {` (${r.levelWord})`}
            </span>
          ))}
        </p>
      )}
      {depth.gifts.map((g) => (
        <p key={g.kind} data-testid={`faith-depth-${g.kind}`} className="lk-faith-depth">
          <span className="lk-faith-cap lk-faith-strong">{g.kind}</span>
          {' · '}{g.channelWord}{' · '}{g.strengthWord}
          {g.flaw && <span className="lk-faith-quiet lk-faith-flaw">{' · '}{g.flaw}</span>}
        </p>
      ))}
    </>
  );
}

/** The full, read-only faith panel (FaithSection.jsx :: ActiveFaith, its words and its order, in the kit). */
function ActiveFaith({ model }) {
  const [faithOpen, setFaithOpen] = useState(false);
  const { patron, cults, effects, live, ranks, piety, unaffiliated, mandate, sinkSentence, patronFallSentence } = model;
  // THE PATRON SEAT LIVES ON THE PATRON LINE (chair ruling F1, 2026-10-30). Live ranks only.
  const patronRank = (ranks || []).find((d) => d.isPatron) || null;
  const byName = model.deepening?.byName || {};
  // The fold's line is the panel's own control, as the live disclosure was: its press sets the tab's state, so the list
  // is printed only while it is open, as before.
  const onFoldPress = (e) => {
    if (!e.target?.closest || !e.target.closest('summary')) return;
    e.preventDefault();
    setFaithOpen((v) => !v);
  };

  return (
    <section data-testid="faith-section" className="lk-faith-panel">
      <SectionHead id="faith-panel">Faith</SectionHead>
      {!live && <p className="lk-faith-state"><ClerksWord>newly founded</ClerksWord></p>}

      {/* Patron line */}
      <PanelLine label="Patron" testId="faith-patron">
        <span className="lk-faith-strong">{patron.name}</span>
        {patron.rankAxis ? ` (${patron.rankAxis})` : ''}
        {patron.lawAxis ? ` · ${patron.lawAxis}` : ''}
        {patron.domain ? ` · ${patron.domain}` : ''}.
        {patronRank && (
          <span data-testid="faith-patron-claim">
            {' Its claim is '}
            <span className="lk-faith-strong">{patronRank.band.label}</span>
            {model.contested && <span>{', and a rival creed presses the seat'}</span>}.
          </span>
        )}
      </PanelLine>

      {/* Faith-effects disclosure (the static couplings), the kit's small fold */}
      {effects.length > 0 && (
        // eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions -- the press is the fold's own summary's (a real control the keyboard reaches; Enter and Space fire this click); the wrapper only routes it to the panel's state
        <div className="lk-faith-touches" onClick={onFoldPress}>
          <Fold summary={`What this faith touches (${effects.length})`} open={faithOpen}>
            {faithOpen && (
              <ul className="lk-faith-list">
                {effects.map((eff, i) => <li key={i}>{eff}</li>)}
              </ul>
            )}
          </Fold>
        </div>
      )}

      {/* Cults */}
      {cults.length > 0 && (
        <PanelLine label="Cults">
          {cults.map((c, i) => (
            <span key={`${c.name}-${i}`}>
              {i > 0 ? ', ' : ''}
              <span className="lk-faith-strong">{c.name}</span>
              {c.domain ? ` · ${c.domain}` : ''}
            </span>
          ))}
          {' beneath the patron.'}
        </PanelLine>
      )}

      {/* Piety arc: the devotion reading, where it is headed, and the drivers */}
      {piety && (
        <div data-testid="faith-piety" className="lk-faith-block">
          <PanelLine label="Devotion">
            <span className="lk-faith-strong lk-faith-cap">{piety.band}</span>
            {' · '}
            <span>{TREND_WORD[piety.trend]}</span>
          </PanelLine>
          {piety.bars.length > 0 && (
            <SituationRegister rows={piety.bars.map((b) => ({ label: b.label, word: `${meterPct(b.value)}%`, level: meterPct(b.value) }))} />
          )}
          {piety.amplifier && (
            <p className="lk-faith-cause">
              <span>{piety.amplifier.sentence}</span>
              {piety.amplifier.source && <span className="lk-faith-quiet"> {piety.amplifier.source}</span>}
            </p>
          )}
        </div>
      )}

      {/* THE CREEDS, ONE RANKED LIST (chair ruling F3 + F6, 2026-10-30): one entry per creed, its niche, standing,
          following band and legitimacy band, its share the kit's rating, its depth rows beneath. */}
      {ranks.length > 0 && (
        <div data-testid="pantheon-standings" className="lk-faith-block">
          <GroupLabel>Pantheon standings</GroupLabel>
          {ranks.map((d) => (
            <Entry key={d.name} testId="faith-niche-row" className="lk-faith-creed" name={d.name}
              particulars={`${d.isPatron ? ' (patron)' : ''}: `}>
              <p>
                {d.niche && <span className="lk-faith-cap">{nicheWords(d.niche)}{' · '}</span>}
                {d.standing}{' · '}{shareBandLabel(d.share)}{' · '}
                <span className="lk-faith-strong">{d.band.label}</span>
                {' '}
                <span role="img" aria-label={`${d.name} adherent share ${d.share} percent`}>
                  <Rating word={null} level={shareLevel(d.share)} />
                </span>
              </p>
              {byName[d.name] && <DepthRows depth={byName[d.name]} />}
            </Entry>
          ))}
          {unaffiliated != null && unaffiliated > 0 && (
            <p className="lk-faith-note">
              Unaffiliated: {unaffiliated}% keep no god.
            </p>
          )}
        </div>
      )}

      {/* Cause chains as sentences (the legibility law) */}
      {(patronFallSentence || sinkSentence || (piety && piety.sentences.length > 0)) && (
        <div className="lk-faith-block">
          {patronFallSentence && <p className="lk-faith-cause">{patronFallSentence}</p>}
          {piety && piety.sentences.map((s, i) => <p key={`s-${i}`} className="lk-faith-cause">{s}</p>)}
          {sinkSentence && <p className="lk-faith-cause">{sinkSentence}</p>}
        </div>
      )}

      {/* Divine mandate: faith → governance legitimacy */}
      {mandate && (
        <div className="lk-faith-block">
          <PanelLine label="Divine mandate"><span className="lk-faith-strong">{mandate.phrase}</span></PanelLine>
        </div>
      )}

      {!live && (
        <p className="lk-faith-note">
          The faith has only just taken root. Adherent shares, legitimacy, and the tides of devotion emerge as the world turns.
        </p>
      )}
    </section>
  );
}

/**
 * THE FAITH LINE + a quiet upgrade prompt (FaithSection.jsx :: FaithTeaser, its words and its gates, in the kit). Names
 * NO deity. The DM's hint is printed by no view of the page (sort 8, N-105 point 5), as FaithSection.jsx passes none.
 */
function FaithTeaser({ lines, publicDossier, showUpsell }) {
  const tier = useStore((s) => s.auth?.tier);
  const setPurchaseModalOpen = useStore((s) => s.setPurchaseModalOpen);
  const setActivePricingMoment = useStore((s) => s.setActivePricingMoment);
  // Purchases stay closed until launch (lib/launchGate.js): the upsell's verb is inert and says so.
  const purchasesAreOpen = purchasesOpen();

  const onUpsell = () => {
    triggerPricingMoment('pantheon_preview', setActivePricingMoment, { tier });
    setPurchaseModalOpen?.(true);
  };

  return (
    <section data-testid="faith-teaser" className="lk-faith-panel">
      <SectionHead id="faith-panel">Faith</SectionHead>
      <p data-testid="faith-line" className="lk-faith-prose">{lines.join(' ')}</p>
      {/* THE REALM DOOR (lib/underDevelopment.js; the owner's order of 2026-12-06): the prompt sells
          the living pantheon, so while that door is closed it and its control are not rendered. */}
      {showUpsell && !publicDossier && !doorClosed(DOOR.REALM) && (
        <p data-testid="faith-upsell" className="lk-faith-upsell">
          <span className="lk-faith-quiet">
            Awaken a living pantheon (a patron god, rival cults, and the rising and ebbing of devotion) with a premium campaign.
          </span>{' '}
          <Verb onAction={onUpsell} disabled={!purchasesAreOpen} launch={!purchasesAreOpen}
            note={purchasesAreOpen ? null : AVAILABLE_AT_LAUNCH}>Awaken the pantheon →</Verb>
        </p>
      )}
    </section>
  );
}

/** W-FAITH F7c — THE CUMULATIVE FIELD IN BAND WORDS. One row per channel the
 *  whole pantheon audibly moves, off the tick-END projection: the direction
 *  and the magnitude band, every threshold derived from the F6c tuning
 *  surface (see faithDeepening.fieldEffectRows). Dark world, no authored
 *  boon/bane, or a magic-dead dial ⇒ no projection ⇒ this block is absent. */
function FieldBlock({ rows }) {
  return (
    <section data-testid="faith-field-block" className="lk-faith-field">
      <SectionHead id="faith-influence">Divine influence</SectionHead>
      {/* ⭐ THE CHANNELS RUN IN COLUMNS (owner order 2026-09-19 — "sections like these
          … in two or three columns to conserve space"). A row is a channel word and
          two band words; the pantheon moves up to nine of them, and nine full-width
          lines of three words each is the shape the order names. Below six the
          primitive renders the single column this block rendered before. */}
      <NameColumns count={rows.length}>
        {rows.map((r) => (
          <div key={r.channel} data-testid="faith-field-row" className="lk-faith-channel">
            <span className="lk-faith-strong lk-faith-cap">{r.channelWord}</span>
            {' · '}<span>{r.direction}</span>{' · '}{r.band}
          </div>
        ))}
      </NameColumns>
    </section>
  );
}

/**
 * @param {{ settlement: any, saveId?: string|null, playerView?: boolean, publicDossier?: boolean }} props
 */
export default function FaithTab({ settlement, saveId = null, playerView = false, publicDossier = false }) {
  const sid = saveId != null ? String(saveId)
    : (settlement?.id != null ? String(settlement.id) : null);

  const tier = useStore(s => s.auth?.tier);
  const elevated = useStore(s => (typeof s.isElevated === 'function' ? s.isElevated() : false));
  const isPremium = tier === 'premium' || elevated;
  const campaigns = useStore(s => s.campaigns);

  const model = useMemo(() => faithPanelModel(settlement), [settlement]);

  // W-FAITH F7c — the deepening rows ride the model (computed inside
  // faithPanelModel from the records it already reads, so this component
  // reads NO config key of its own — the observed-shape inventory is
  // untouched). Absent on the no-embed model; defaulted so the gate below
  // stays the only decision point.
  const deepening = model.deepening || { byName: {}, fieldRows: [] };

  // The realm pantheon is DM-realm data (it names EVERY deity in the realm), so
  // it rides the map surface's own wall — premium/elevated (the P9 Cartographer
  // gate's spelling), never a player view or a public dossier.
  const dmRealmView = isPremium && !playerView && !publicDossier;
  const pantheonCampaign = useMemo(
    () => (dmRealmView ? realmPantheonCampaign(campaigns, sid, hasPantheon) : null),
    [dmRealmView, sid, campaigns],
  );

  // THE DESK, read ONCE per render through its single gated call site and routed by the
  // mount registry below. The model is the ONLY reading handed over — this tab holds no
  // worldState by §805's constitution, so the war half of the leaf is simply absent and
  // every war rung comes back null, which is R-DST-K rather than a gap.
  const deskProse = warFaithDeskRungs({
    settlement,
    publicDossier,
    playerView,
    // THE PUBLIC BRANCH (SW-B7b): a shared page prints the desk the owner's player view drew here.
    publicSite: 'warFaith:faith',
    // The readings (WarFaithDesk.jsx :: faithDeskReadings): the panel model, the patron, the
    // fall's typed cause and the birth-time stress flags — one derivation, shared with the
    // public prose composer.
    readings: faithDeskReadings(settlement, model),
  });

  // THE DESK SPEAKS ONLY WHERE THE PANEL IS SILENT (chair rulings F2 and F4, 2026-10-30).
  // The ACTIVE panel states the patron's rank, the cults, the devotion band and
  // its arc, the creed standings, the sink sentence, the mandate and the patron's fall as
  // datum rows; a DS-FTH-1 / DS-FTH-3 lens that restates one of those rows is not drawn.
  // Each lens returns when its datum row is absent (no embed, or a record that lacks it).
  const active = !!model.hasEmbed;
  const panelDesk = trimFaithDeskToPanel(deskProse, model);

  return (
    <Surface as="article" className="lk-page lk-faith-page" data-testid="faith-tab">
      {/* THE BLOCK LAW (X-16; BUILD-W2-BLOCKLAW U5): the panel's datum rows (the patron line
          is the page's answer), the glance row and the field rows first; the desk passages
          that couple them after. Every block moved verbatim. */}
      {/* The gated faith surface, the constitutional seam, as FaithSection.jsx resolves it:
          ACTIVE (an owned or shared embed) to everyone; else the faith line, the upsell apart and
          only for the viewer who does not hold what it sells. */}
      {model.hasEmbed
        ? <ActiveFaith model={model} />
        : <FaithTeaser lines={model.line || []} publicDossier={publicDossier} showUpsell={!isPremium} />}
      {/* ── faith.nicheRow (DS-FTH-3, GLANCE) — the leaf's one glance position. The creed
          rows themselves are the panel's one ranked list now (F3 + F6). ── */}
      {active && model.ranks.length > 0 && <FaithNicheGlance desk={deskProse} />}
      {/* W-FAITH F7c — the cumulative field, band words only; absent when the
          projection is (dark world, nothing authored, or a dead-magic dial). */}
      {model.hasEmbed && deepening.fieldRows.length > 0 && <FieldBlock rows={deepening.fieldRows} />}
      {/* ── faith.patronSeat (DS-FTH-1) — the lenses the panel above does not state ── */}
      <FaithSeatLines desk={panelDesk} settlement={settlement} />
      {/* ── faith.creedStanding (DS-FTH-3) — standing, legitimacy and the niche contest;
          the fall lens is cut where the panel prints the fall sentence (F4) ── */}
      <FaithCreedLines desk={panelDesk} settlement={settlement} />
      {/* ── faith.templeGround (DS-FTH-4) — the church beside the town's other powers, from the
          birth-time stress flags; it speaks with or without a patron (W4 PEOPLE, 2026-11-07) ── */}
      <FaithGroundLines desk={panelDesk} settlement={settlement} />
      {pantheonCampaign && (
        <div data-testid="faith-realm-pantheon" className="lk-faith-realm">
          {/* The wait is WITNESSED, not confessed (the witnessed-wait ratchet's
              own instruction: narrate it in the world's voice). "Opening the …"
              is this estate's landed idiom for a door being opened for you. */}
          <Suspense fallback={<p role="status" className="lk-faith-note">Opening the realm pantheon…</p>}>
            <PantheonPanel campaign={pantheonCampaign} />
          </Suspense>
        </div>
      )}
    </Surface>
  );
}
