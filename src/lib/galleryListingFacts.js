/**
 * galleryListingFacts.js: THE LISTING'S FACTS THE PRESS WRITES (EDIT PAGE 1, unit U2c; the chair's ruling of 17:38 UTC, its
 * point 2; E10 placed with the page).
 *
 * Exactly what the old share panel made at share time, from the same inputs it read: the tags (made again at every press; the
 * row's own stand only where no record is handed in), the realm's digest (`buildRealmArcSummary`, over the owning campaign's own war and pantheon
 * ledgers) and the facets (culture, prosperity, patron deity, at war, aliveness). The press writes them with the typed
 * Sharing fields, in the same write.
 *
 * E10, THE GUARANTEE: the Gallery's filters read only generated facts that readers can see: never an edited word, never a
 * closed thing. Built so by what this helper is handed: the generated record's top facts and the realm's public state; it is
 * never handed the maker's edits or anything an eye can close.
 */
import { CULTURE_LABELS } from '../components/gallery/galleryUtils.js';
import { magicWords, tagWords } from '../components/gallery/listingWords.js';
import { resourceDisplayName } from '../domain/display/resourceDisplayName.js';
import { resolveTerrain } from '../domain/resolveTerrain.js';
import { buildRealmArcSummary } from '../domain/display/realmArcSummary.js';
import { settlementWarStatus } from '../domain/display/warStatus.js';
import { computeAliveness } from './galleryAliveness.js';
import { readerGovernmentOf } from '../domain/seat/readerFace.js';

/**
 * The suggested tags, read from the attributes the engine persists (the old panel's own rule, ShareToGallery.jsx ::
 * suggestedTagsFor): the tier, the terrain and the magic level by the words the page prints (so a search for the
 * word on a card finds it), the culture's printed word, the government, the first resource.
 * @param {any} settlement
 * @returns {string[]}
 */
export function suggestedTagsFor(settlement = {}) {
  return [
    tagWords(settlement?.tier),
    tagWords(resolveTerrain(settlement?.config)),
    magicWords(settlement?.config?.magicLevel),
    settlement?.config?.culture ? (CULTURE_LABELS[settlement.config.culture] || settlement.config.culture) : null,
    readerGovernmentOf(settlement), // ONE 4: a tag is for others, so it wears the reader's face
    settlement?.config?.nearbyResources?.[0] ? resourceDisplayName(settlement.config.nearbyResources[0]) : null,
  ].filter(Boolean).slice(0, 6);
}

/**
 * The listing's facts, as the metadata bag `updateGalleryMetadata` takes.
 * @param {{ settlement?: any, saveId?: string | null, tags?: string[] | null, campaign?: any, saves?: any[] }} p
 *   `settlement` the generated record as saved; `tags` the row's own tags; `campaign` the campaign that holds the town;
 *   `saves` the maker's saves (for the realm's digest)
 */
export function listingFactsFor({ settlement = null, saveId = null, tags = null, campaign = null, saves = [] } = {}) {
  let realmArcSummary = '';
  if (campaign) {
    const ids = new Set((campaign.settlementIds || []).map(String));
    const members = (saves || [])
      .filter((sv) => ids.has(String(sv.id)))
      .map((sv) => ({ id: sv.id, name: sv.name || sv.settlement?.name, settlement: sv.settlement }));
    realmArcSummary = buildRealmArcSummary({
      worldState: campaign.worldState,
      regionalGraph: campaign.regionalGraph || campaign.worldState?.regionalGraph,
      settlements: members,
    });
  }
  const warStatus = campaign
    ? settlementWarStatus({
      settlementId: saveId,
      worldState: campaign.worldState,
      regionalGraph: campaign.regionalGraph || campaign.worldState?.regionalGraph,
    })
    : null;
  return {
    tags: settlement ? suggestedTagsFor(settlement) : (Array.isArray(tags) ? tags : []),
    realmArcSummary,
    facetCulture: settlement?.config?.culture || '',
    facetProsperity: settlement?.economicState?.prosperity || '',
    facetDeity: settlement?.config?.primaryDeitySnapshot?.name || '',
    facetAtWar: warStatus?.atWar === true,
    facetAliveness: computeAliveness(campaign),
  };
}
