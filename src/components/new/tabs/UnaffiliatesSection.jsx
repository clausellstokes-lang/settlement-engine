/**
 * UnaffiliatesSection.jsx — THE UNAFFILIATES, a settlement's half of the wanderer
 * register (design DESIGN_NPC_CONSEQUENCES.md §6c, wave W-H4).
 *
 * ONE TRUTH, TWO VIEWS. The Herald's Wanderers door shows the realm's whole roaming
 * pool; this shows the people resting HERE, and the people this settlement is holding.
 * They are the SAME projection with a settlement filter, through the SAME read model
 * (heraldWanderers), because §6c is explicit that the local view is a projection of the
 * world ledger rather than a second record. If the two ever disagree it will be because
 * somebody added a third door, not because these drifted.
 *
 * PRESENCE, NOT AN EMPTY BLOCK. The section renders nothing at all when the owning
 * campaign does not run the consequence economy, and nothing when this settlement is
 * hosting nobody — a dossier should not carry a permanent empty rubric for a system a
 * realm has switched off (the ai_notes presence lesson, applied inside a tab). A LIVE
 * realm with an empty list still gets its calm in-world sentence, because "nobody is
 * sheltering here" is a fact about the town rather than a blank.
 *
 * AUDIENCE, SPLIT BY WHAT EACH HALF IS (the owner's tier law, 2026-11-09). The covert half
 * (whose leash a compromised official was on) is DM TRUTH, a READ of the owner's own world
 * state: it keys on the view and the data alone — never on a player view, never on a public
 * or shared dossier, and never on the tier. The DM verbs are world WRITES (the simulator,
 * law (2)): their entitlement half is asked through `viewerCanAuthor`
 * (src/lib/viewerAuthority.js) rather than by re-spelling
 * `tier === 'premium' || elevated` here, because these verbs WRITE THE WORLD — settling,
 * killing and pardoning are authoring in the strongest sense the predicate names, and a
 * hand-copied gate on a paid surface is the exact drift the single-source law exists to
 * stop (tests/lint/premiumGateSingleSource.test.js; the resolveFaithUnlocked seam is the
 * same cure one lane over). The predicate additionally admits the `founder` tier, which no
 * code path produces today (authSlice resolveTier yields anon|free|premium and the founder
 * grant sets tier:'premium'), so the set of people who see this section is unchanged.
 * The playerView / publicDossier narrowing stays local: it is a question about the RENDER
 * PATH, which the authority predicate does not model.
 *
 * A STATIC CHILD of the already-lazy NPCs tab, per HeraldBody's rule for small children
 * of an open door: it rides the tab's chunk and costs first paint nothing.
 */

import { useMemo } from 'react';

import { useStore } from '../../../store/index.js'; import { useLiveCampaigns, useLiveSaves } from '../../dossier/pastPage.js';
import { viewerCanAuthor } from '../../../lib/viewerAuthority.js';
import { formerTitle, unaffiliateRows, wanderersDoorOpen } from '../../map/heraldWanderers.js'; import { copiedRoleAsHeld } from '../../../data/copiedRoleAsHeld.js'; // 127-41: the ledger's role as the page's own card prints it
import WandererVerbControls, { WandererUndoControl } from '../../map/WandererVerbControls.jsx';
import { GroupLabel } from '../../organic/Devices.jsx';

/** One person, as a plain entry of the page (the kit's entry, a hairline between two, no box): deliberately quieter than
 *  the Herald's register row, for this is a section of somebody else's dossier, not the page the register owns. */
function UnaffiliateEntry({ row, campaignId, seesSecrets, people }) {
  return (
    <section data-testid="unaffiliate-row" className="lk-entry">
      <p className="lk-entry__lead">
        <span className="lk-entry__name">{row.name}</span>
        <span className="lk-entry__parts">({formerTitle(copiedRoleAsHeld(people, { name: row.name }, row.role))})</span>
      </p>
      <p className="lk-entry__line">{row.whyLine} {row.notorietyLine}</p>
      <p className="lk-entry__line">{row.whenLine}</p>
      {row.whereaboutsLine && <p className="lk-entry__line">{row.whereaboutsLine}</p>}
      {row.dmLine && <p data-testid="unaffiliate-dm-line" className="lk-entry__line lk-people-sentence">{row.dmLine}</p>}
      {seesSecrets && campaignId && (
        <WandererVerbControls
          campaignId={campaignId}
          wnpcId={row.key}
          name={row.name}
          doorsShut={!!row.doorsLine}
          places={[]}
          defaultPlaceId={row.restingId}
        />
      )}
    </section>
  );
}

/**
 * @param {{ saveId?: string|null, settlement?: any, playerView?: boolean, publicDossier?: boolean }} props
 */
export default function UnaffiliatesSection({ saveId = null, settlement = null, playerView = false, publicDossier = false }) {
  const sid = saveId != null ? String(saveId)
    : (settlement?.id != null ? String(settlement.id) : null);
  const campaigns = useLiveCampaigns();
  const savedSettlements = useLiveSaves();
  // The covert READ keys on the render path alone; the verbs (world writes) add the ONE
  // SPELLING of the authoring authority (see the header).
  const seesCovert = !playerView && !publicDossier;
  const canAuthor = useStore(viewerCanAuthor);
  const seesSecrets = canAuthor && seesCovert;

  const view = useMemo(() => {
    if (!seesCovert || !sid || !Array.isArray(campaigns)) return null; // N-16: on a reader's page the section draws nothing the record does not carry
    const campaign = campaigns.find(c => (c.settlementIds || []).map(String).includes(sid));
    if (!campaign || !wanderersDoorOpen(campaign)) return null;
    const rows = unaffiliateRows({ campaign, settlementId: sid, saves: savedSettlements, seesSecrets: seesCovert });
    return { campaignId: campaign.id == null ? '' : String(campaign.id), rows };
  }, [sid, campaigns, savedSettlements, seesCovert]);

  // The lane is dark for this realm: no rubric, no empty block, no tab noise.
  if (!view) return null;
  const { rows, campaignId } = view;

  return (
    <div data-testid="dossier-unaffiliates" className="lk-people-group">
      <GroupLabel>Without a place here</GroupLabel>
      {/* The same recovery door the Herald's register carries: a ruling handed down from
          this dossier is walked back from this dossier, and a recorded death empties the
          card it was pressed in, so the control cannot live inside one. */}
      {seesSecrets && campaignId && <WandererUndoControl campaignId={campaignId} />}
      {rows.total === 0 ? (
        <p className="lk-people-empty">Everyone here belongs to one institution or another.</p>
      ) : (
        <div>
          {orderByName([...rows.roaming, ...rows.settled], row => row.name).map(row => (
            <UnaffiliateEntry key={row.key} row={row} campaignId={campaignId} seesSecrets={seesSecrets} people={settlement?.npcs} />
          ))}
        </div>
      )}
    </div>
  );
}
import { orderByName } from '../../../design/organic/lookOrder.js'; // LISTS 178; at the end of the file, so no cited line moves
