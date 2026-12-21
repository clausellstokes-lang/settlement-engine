/**
 * FaithSection — the dossier's FAITH surface (Phase 4 W-F6, THE PREMIUM GATE).
 *
 * SET IN THE KIT'S DEVICES (LOOK WORLD B 1, 2026-12-15; the owner's order of 2026-12-14, "new look please"; the
 * chair's ruling of the lane's stop, which gave this part and both its mounts to that lane). Rebuilt in place: its props,
 * its default export, its gate and its two callers (the Faith tab, the session screen) are unchanged; it prints the
 * words it printed. THE FORMS: a section of the kit ("Faith", its address `faith-panel`) on the kit's own page ground
 * (`lk-page`, so it reads the kit's type where the session screen mounts it); its labelled lines the entry's run-in
 * lines with the owner's colon; "What this faith touches" the kit's small fold; the piety bars a situation register;
 * each creed of the standings an entry under a group label, its share the kit's rating with its spoken name kept; the
 * cause sentences plain lines; the upsell a verb with its note. Its readings beside it: tabs/faithView.js.
 *
 * Renders the settlement's LANDED faith outputs (faithPanelModel): the patron +
 * pantheon ranks, the piety arc (a lagged devotion reading vs where it is
 * HEADING), the unaffiliated share, legitimacy + the divine mandate, and THE
 * CAUSE CHAINS AS SENTENCES (conduct drift, secularization / revival, clergy
 * scandal, the opposed-rival dampener, the piety amplifier receipt).
 *
 * TIER GATING (owner 2026-07-10) — three modes, resolved from the settlement's
 * embeds + the viewer's tier:
 *   • ACTIVE — the settlement carries live embeds (a premium account that turned
 *     the key, a lapsed account's owned data, or a SHARED premium pantheon):
 *     the full panel renders READ-ONLY to EVERYONE. A shared pantheon is
 *     premium's best advertisement.
 *   • TEASER — no embeds: the engine-made faith line (naming NO deity), for EVERY
 *     owner whatever the tier (the owner's tier law, 2026-11-09: the line is
 *     generated data every account holds). It can never name a latent deity
 *     because the model never reads config.latentPantheon. The quiet upgrade
 *     prompt below it sells the simulator and custom content, so it shows only
 *     to a viewer who does not hold them (never on a public dossier).
 *   • HIDDEN — retired 2026-11-09 (TIER-PARITY-FIX V2): it withheld the faith
 *     line from premium, the inverted parity the census measured.
 *
 * Pure presentational over faithPanelModel; the only store reads are the viewer
 * tier + the upsell seam (setActivePricingMoment / setPurchaseModalOpen).
 */

import { useMemo, useState } from 'react';
import '../../styles/organicDevices.css';
import '../../styles/organicWarFaith.css';

import { useStore } from '../../store/index.js';
import { triggerPricingMoment } from '../../lib/pricingMoments.js';
import { faithPanelModel, shareBandLabel } from './faithPanelModel.js';
import { Surface } from '../organic/Manuscript.jsx';
import { SectionHead, GroupLabel, Entry, ClerksWord, Fold, Rating, SituationRegister, Verb, labelWords } from '../organic/Devices.jsx';
import { AVAILABLE_AT_LAUNCH } from '../primitives/AvailableAtLaunchPill.jsx';
import { purchasesOpen } from '../../lib/launchGate.js';
import { DOOR, doorClosed } from '../../lib/underDevelopment.js';
import { TREND_WORD, meterPct, nicheWords, shareLevel } from '../new/tabs/faithView.js';

/** A labelled line of the panel, the entry's run-in form: the label (the owner's colon), then its value. */
function PanelLine({ label, testId, children }) {
  return (
    <p className="lk-entry__line lk-faith-line" data-testid={testId}>
      <span className="lk-entry__label">{labelWords(label)}</span> {children}
    </p>
  );
}

/** W-FAITH F7c — one creed's deepening rows: the top-3 authored character in
 *  the pinned total order, and the boon/bane picks as the band words they are
 *  authored in. The jealous marker on a boon is the flaw register's typed
 *  cause, quiet so it reads as colour rather than alarm. Absent data renders
 *  nothing — the rows exist only where a deity authored something. (Moved here
 *  from FaithTab with the niche rows, 2026-10-30: one creed list, F3 + F6.) */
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

/** The full, read-only faith panel (ACTIVE mode). */
function ActiveFaith({ model }) {
  const [faithOpen, setFaithOpen] = useState(false);
  const { patron, cults, effects, live, ranks, piety, unaffiliated, mandate, sinkSentence, patronFallSentence } = model;
  // THE PATRON SEAT LIVES ON THE PATRON LINE (chair ruling F1, 2026-10-30): the seat's
  // legitimacy band and the contested marker were a block of their own above this panel,
  // naming the patron a second time. Live ranks only; a static embed has no band yet.
  const patronRank = (ranks || []).find((d) => d.isPatron) || null;
  const byName = model.deepening?.byName || {};
  // The fold's line is the panel's own control, as the live disclosure was: its press sets the panel's state, so the
  // list is printed only while it is open, as before.
  const onFoldPress = (e) => {
    if (!e.target?.closest || !e.target.closest('summary')) return;
    e.preventDefault();
    setFaithOpen((v) => !v);
  };

  return (
    <Surface as="section" data-testid="faith-section" className="lk-page lk-faith-panel">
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

      {/* THE CREEDS, ONE RANKED LIST (chair ruling F3 + F6, 2026-10-30). The tab's "Niche
          occupancy" rows and these standings iterated the same ranks; they are one row per
          creed now: niche · standing · following band · legitimacy band, with the creed's
          depth rows beneath, each creed the kit's entry and its share the kit's rating. */}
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
    </Surface>
  );
}

/**
 * THE FAITH LINE + a quiet upgrade prompt (TEASER mode). Names NO deity.
 *
 * LANE FAITH (2026-11-03): the line is the model's `line` (faithPanelModel, from the ONE FAITH
 * READING), so it describes the church that exists (the church beside a church, the walk to
 * the neighbour's church where there is only access, the quiet observances where there is
 * nothing) rather than a fixed sentence that denied the church on every generated settlement.
 * The upsell stands apart from it, below a rule: selling copy never reads as a fact about
 * the place.
 * SW-6 (R5): the DM's hint (`hint`, the model's) prints UNDER the line, in its own quiet row,
 * never joined into it: it is a note to the DM, not a fact about the place.
 * @param {{ lines: ReadonlyArray<string>, hint?: string|null, publicDossier?: boolean, showUpsell?: boolean }} props
 */
function FaithTeaser({ lines, hint = null, publicDossier, showUpsell }) {
  const tier = useStore((s) => s.auth?.tier);
  const setPurchaseModalOpen = useStore((s) => s.setPurchaseModalOpen);
  const setActivePricingMoment = useStore((s) => s.setActivePricingMoment);
  // Purchases stay closed until launch (lib/launchGate.js): the upsell's verb is inert and
  // says "Available at launch" beside it.
  const purchasesAreOpen = purchasesOpen();

  const onUpsell = () => {
    triggerPricingMoment('pantheon_preview', setActivePricingMoment, { tier });
    setPurchaseModalOpen?.(true);
  };

  return (
    <Surface as="section" data-testid="faith-teaser" className="lk-page lk-faith-panel">
      <SectionHead id="faith-panel">Faith</SectionHead>
      <p data-testid="faith-line" className="lk-faith-prose">
        {lines.join(' ')}
      </p>
      {hint && (
        <p data-testid="faith-hint" className="lk-faith-note">
          {hint}
        </p>
      )}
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
    </Surface>
  );
}

/**
 * @param {{ settlement: any, publicDossier?: boolean, playerView?: boolean }} props
 */
export default function FaithSection({ settlement, publicDossier = false, playerView: _playerView = false }) {
  const tier = useStore((s) => s.auth?.tier);
  const elevated = useStore((s) => (typeof s.isElevated === 'function' ? s.isElevated() : false));
  const isPremium = tier === 'premium' || elevated;

  const model = useMemo(() => faithPanelModel(settlement), [settlement]);

  // ACTIVE — the settlement owns live embeds: show the full panel to everyone.
  if (model.hasEmbed) return <ActiveFaith model={model} />;
  // TEASER — no embeds: the faith line (names NO deity) for every owner; the upsell apart,
  // only for the viewer who does not hold what it sells.
  // The DM's hint (that the god and the house's name are theirs to set) speaks to the reader, so no view of the page
  // prints it (sort 8, N-105 point 5; setting a god stands behind the custom content door, so the Guide gains nothing).
  // The print position `faith.hint` (the DM's PDF) keeps it.
  return <FaithTeaser lines={model.line || []} publicDossier={publicDossier} showUpsell={!isPremium} />;
}
