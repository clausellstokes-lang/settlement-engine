/**
 * SteadingsSection — W-LIFECYCLE stage 3: the "steadings" dossier section
 * (design §3: satellites as a section on the PARENT's dossier; remnants and
 * generation-seeded ancients as quiet banners).
 *
 * Reads the active campaign's `spatialLedgers.satellites` ledger (the RumorsTab
 * store-resolution pattern) — satellite steadings are SUB-SETTLEMENT records,
 * never saves, so this is their one dossier surface. Renders NOTHING for a
 * world without lifecycle state (zero footprint for every existing dossier).
 * Display-lazy: mounted only from the lazy dossier tab chunk (the Overview's, which imports the kit's sheets).
 */
import { useMemo } from 'react';
import { useStore } from '../../../store/index.js';
import { swatch } from '../../theme.js';
import { formatCount } from '../../../domain/formatNumber.js';
import { generalDeskLines } from '../generalDeskRead.js'; // DS-GEN-8 · the general desk's ONE caller
import { Entry, GroupLabel } from '../../organic/Devices.jsx';

const GRADE_LABEL = {
  relic_ruin: 'Relic ruin',
  abandoned_site: 'Abandoned site',
};

export default function SteadingsSection({ settlement, publicDossier = false, playerView = false }) {
  const sid = settlement?.id != null ? String(settlement.id) : null;
  const campaigns = useStore(s => (playerView || publicDossier ? null : s.campaigns)); // N-16: a reader's page reads no campaign of the store's

  const steadings = useMemo(() => {
    if (!sid || !Array.isArray(campaigns)) return [];
    const campaign = campaigns.find(c =>
      (c.settlementIds || []).map(String).includes(sid) && c.worldState?.spatialLedgers?.satellites);
    const entry = campaign?.worldState?.spatialLedgers?.satellites?.[sid];
    const map = entry?.steadings || {};
    return Object.keys(map).sort().map(k => map[k]).filter(Boolean);
  }, [sid, campaigns]);

  const grade = settlement?.lifecycleStatus || settlement?.config?.lifecycleStatus || '';
  const ancient = settlement?.history?.ancientRuin || null;
  // DS-GEN-8 (`overview.steadings`) — the town's own account of its remnant grade, the
  // fallen city beside it and each steading it seeded, in the order this section already
  // renders those three things. The steadings come from the ledger resolved above, because
  // only this component holds it. Silent on a free dossier and silent where the record has
  // nothing to say (R-DST-K).
  // ⭐ MEMOISED, AND ABOVE THE EARLY RETURN (rules-of-hooks; ARCH §4.1, X-F9, SEAM car 3g):
  // from car 3 this call composes eleven of the desk's blocks through `composeStateProse`
  // rather than through a single kernel read, and the browser-side cost is unmeasured. Every
  // dependency below is stable — `steadings` is itself a memo, and the other three are the
  // props and two scalars read off the settlement.
  const desk = useMemo(
    () => generalDeskLines(settlement, {
      publicDossier, playerView, tier: settlement?.tier, steadings, lifecycleStatus: grade, ancientRuin: ancient,
    }).steadings,
    [settlement, publicDossier, playerView, steadings, grade, ancient],
  );
  if (!steadings.length && !grade && !ancient) return null;

  // THE NEW LOOK (LOOK SUMMARY 1, 2026-12-14): drawn in the kit's devices on the Overview's page, every word as before.
  // The remnant and the ruin are entries (the colour the old banner's edge drew goes as `todayStripe`, so the owner's accent
  // decides it); the steadings a group label and an entry each, the tier the entry's kind.
  return (
    <section className="lk-block">
      {grade ? (
        <Entry name={GRADE_LABEL[grade] || 'Remnant'} todayStripe={swatch.danger}>
          {/* The grade label and ONE line, the desk's (chair ruling T1-11, R2/R1): the fixed
              "This settlement has died" sentence restated the label and closed by coaching. */}
          {desk.remnantLine ? <p className="lk-i">{desk.remnantLine}</p> : null}
        </Entry>
      ) : null}

      {ancient ? (
        <Entry name="Ancient ruin nearby" todayStripe={swatch.inkMag3}>
          <p>The ruin of {ancient.name} stands nearby, a city that fell {formatCount(ancient.yearsAgo)} years ago, and the locals have plenty of superstitions about it.</p>
          {desk.ruinLine ? <p className="lk-i">{desk.ruinLine}</p> : null}
        </Entry>
      ) : null}

      {steadings.length ? (
        <>
          <GroupLabel>Steadings ({steadings.length})</GroupLabel>
          {orderByName(steadings.map((rec, i) => ({ rec, i })), ({ rec }) => rec.name).map(({ rec, i }) => (
            <Entry key={rec.id} name={rec.name} kind={rec.tier}>
              <p>
                {formatCount(rec.population)} folk
                {rec.resourceKey ? ` · ${String(rec.resourceKey).replace(/_/g, ' ')}` : ''}
                {rec.provenance === 'forced' ? ' · founded by decree' : ''}
                {rec.charterPending ? ' · a charter awaits' : ''}
              </p>
              {/* INDEX-PAIRED with the desk's own list, which keeps a null in place: `i` is the ledger's place, not the line's (LISTS 177). */}
              {desk.steadingLines[i] ? <p className="lk-i">{desk.steadingLines[i]}</p> : null}
            </Entry>
          ))}
        </>
      ) : null}
    </section>
  );
}
import { orderByName } from '../../../design/organic/lookOrder.js'; // LISTS 177; at the end of the file, so no cited line moves
