/**
 * institutionsHelpers.js: THE INSTITUTIONS TAB'S RECORD READS (TABS SWITCH D 1, 2026-12-14, at the tab's switch; T-19 point 2
 * (b)). The five helpers the old Institutions tab exported (`institutionBadge`, `institutionsWithServices`, `houseStatus`,
 * `institutionDescription`, `rosterPowerNames`), with the private reads beneath them, MOVED HERE BYTE FOR BYTE from
 * InstitutionsTab.jsx, which re-exports each under its name at its old path. They stand in a leaf because the tab's view
 * (institutionsView.js) calls them and the tab calls its view: read from the tab's own file they would close an import
 * cycle (tests/architecture/layerBoundaries.test.js). The one change is `export` on the provenance tones, which the house
 * card (InstitutionsTab.jsx :: InstitutionCard) reads for its "✎ YOU" mark.
 */
import { swatch } from '../../theme.js';
import { markWordOf } from '../tabHelpers';
import { houseNameShownIn } from '../../../domain/display/churchLinesElsewhere.js'; // U1b (3)
import { nameMarkPrinted } from '../../../domain/display/institutionDisplayName.js';
import { institutionProvenanceOf } from '../../../domain/provenance/rosterProvenance.js';
import { isFabricInstitution } from '../../../data/institutionalCatalog.js';
import { houseBacksShownOf } from '../../../domain/dossier/powerSupport.js';
import { walkUserEdits } from '../../../domain/userEdits.js';
import { cardHouseOf, facesByHouse } from '../../../domain/people/cardPowers.js';
import { seatHouseFaceOf } from '../../../domain/dossier/seatHolder.js';
import { nameOf } from '../../../domain/rulingPower.js';
import { servicesShownOf } from '../../../domain/display/townOffers.js';

// ── The institution provenance badge (R-5b item #10), moved from OverviewTab ──────────
// The badge reads the ONE derived provenance record (domain/provenance/rosterProvenance.js),
// which joins the composer's *ByEventId stamps and the world-pulse's
// *ByWorldPulseOutcomeId stamps into a single answer to "who put this here". Nothing is
// persisted: the record is derived per render. 'forced' (the player force-added it at
// generation) wears the same YOU mark as a DM event, and the legend says so once.
export const PROVENANCE_TONE = { you:'#1c1409', world:'#2a6b6b', auto:'#2a3a7a', none:'#6b5340' };

/** `byHand`: the mark of a house its maker added, which no reader of a shared settlement is shown (row 517). @param {object} inst */
export function institutionBadge(inst) {
  const { created } = institutionProvenanceOf(inst);
  // A DM realm order (SHIFT_TIER) reaches the roster through the world-pulse apply path,
  // but the hand on it is still the player's.
  if (created.origin === 'dm-event' || created.origin === 'dm-realm-order') {
    return { label:'Added by you', color:PROVENANCE_TONE.you, title:undefined, byHand:true };
  }
  if (created.origin === 'world-pulse') {
    return {
      label:'Grown by the living world', color:PROVENANCE_TONE.world,
      title: created.reason || undefined,
    };
  }
  // ROUND THREE, ruling (b) (the chair, 2026-11-13; ROUND-3-CUT §7 (b)): "REQ" was the generator's
  // provenance (a row the tier's catalogue requires), run onto the house's name: machinery, not a fact
  // of the place. It leaves the roster; the row is unbadged, like an unstamped generated row.
  if (created.sourceTag === 'required') return { label:null, color:PROVENANCE_TONE.none, title:undefined };
  // R2-CODE-B item 2 (the cold list REVIEW-W2A-3 #893 #894: "Hedge wizard YOU" with no house added by
  // the user): `source: 'forced'` is written by every generator that forces a row — the user's toggle
  // AND the isolation pass (isolationGenerator.js, `forcedByIsolation`). The record's own word for the
  // user's hand is `forcedByToggle` (assembleInstitutions.js, every toggle path); only that wears YOU.
  // A row the generator forced makes no claim of who added it, like an unstamped generated row.
  if (created.sourceTag === 'forced') {
    return inst?.forcedByToggle === true
      ? { label:'Added by you', color:PROVENANCE_TONE.you, title:undefined, byHand:true }
      : { label:null, color:PROVENANCE_TONE.none, title:undefined };
  }
  // Row 531: a house another one brought with it wears no mark.
  if (created.sourceTag === 'auto-resolved') return { label:null, color:PROVENANCE_TONE.auto, title:undefined };
  // Unstamped legacy rows stay unbadged rather than being guessed at. Custom rows are
  // skinned gold by the caller's own ✦ branch.
  return { label:null, color:PROVENANCE_TONE.none, title:undefined };
}

// THE LEGEND ROW IS GONE (X-38/X-42, the owner, 2026-11-02): its key — history, you, the
// living world, a dependency — is the second sentence of the page's ? pill
// (copy/sectionHelp.js :: institutions); each badge keeps its own title.

/** Every service row as `{ svc }`, flattened out of the category map the generator writes. */
function serviceRows(availableServices) {
  if (Array.isArray(availableServices)) return availableServices.filter((svc) => svc && typeof svc === 'object');
  if (!availableServices || typeof availableServices !== 'object') return [];
  return Object.values(availableServices).flatMap((list) => (Array.isArray(list) ? list : []))
    .filter((svc) => svc && typeof svc === 'object');
}

/**
 * The roster with each house's own service rows and the powers it backs (X-40), sorted by
 * category then by the DISPLAYED name (§934.13: sorting by the raw key files 'House of
 * worship' under P). The ONE raw-name read of the join serves both lists, so the label seam's
 * census count for this file does not move.
 * @param {{institutions?: unknown, availableServices?: unknown, powerStructure?: unknown}} settlement
 * @param {{ audience?: 'owner' | 'player' }} [options] 'owner' only on the owner's own page
 */
export function institutionsWithServices(settlement, { audience = 'player' } = {}) {
  // BH: on the owner's own page a house's card also carries the rows derived from it at print.
  const rows = serviceRows(servicesShownOf(settlement, { audience }));
  const backers = houseBacksShownOf(/** @type {any} */ (settlement) || {});
  // PEOPLE-6 LINKS: each house's face, the card whose `institution.key` is the row's name.
  const faces = facesByHouse(/** @type {any} */ (settlement)?.npcs);
  // (PC) (the twenty-third chair's ruling of 17:05 UTC on 2026-12-19, opened at 17:25 UTC): every other person of the record whose
  // house is the row's, in the record's order (the order the maker added them); read from the record the page is handed, so a
  // reader's page lists only the people the reader's answer still ties to the house
  /** @type {Map<string, object[]>} */
  const peopleOfHouse = new Map();
  for (const card of Array.isArray(/** @type {any} */ (settlement)?.npcs) ? /** @type {any} */ (settlement).npcs : []) {
    const house = cardHouseOf(card);
    if (!house) continue;
    if (!peopleOfHouse.has(house)) peopleOfHouse.set(house, []);
    /** @type {object[]} */ (peopleOfHouse.get(house)).push(card);
  }
  // X-45: the houses the DM spoke for, through the settlement-level walk of the edit records
  const spoken = new Set();
  for (const edit of walkUserEdits(settlement)) if (edit.kind === 'institution' && edit.path === 'backs') spoken.add(edit.entityIndex);
  /** @type {Map<string, object[]>} */
  const byInstitution = new Map();
  for (const svc of rows) {
    const key = String(svc.institution || '');
    if (!key) continue;
    // RS-19 is now kept in the RECORD (lane REVIEW-INTAKE unit 2): no row credits a proxy
    // host, because the twelve former proxies own their menus, so every row joins its house.
    if (!byInstitution.has(key)) byInstitution.set(key, []);
    byInstitution.get(key).push(svc);
  }
  // The roster is read straight off `settlement.institutions`, so every key below is read on
  // the institution shape itself (the observed-shape scan grounds the receiver that way).
  return (Array.isArray(settlement?.institutions) ? settlement.institutions : [])
    .filter(Boolean)
    .map((inst, i) => {
      const key = String(inst.name || '');
      return {
        inst,
        category: String(inst.category || ''),
        // ROUND THREE, ruling (a) (ROUND-3-CUT §7 (a)): the card names the house by its label, the one
        // display leaf every surface reads: no catalogue count range, household range, gate or
        // condition ("Dwellings (1-8)" reads "Dwellings"; "Inn (multiple)" reads "Inns"), the in-world
        // qualifiers kept. The raw name stays the join key (`key` above) and the React key.
        label: nameMarkPrinted(houseNameShownIn(inst, settlement)), // SOUTH ASIAN BUILD 2, U1b (3) (N-6): the name as this town prints it; the order and the search read it
        services: byInstitution.get(key) || [],
        backs: backers.get(key) || [],
        // PEOPLE-6 LINKS: the house's representative (null for a house with no face)
        // COHERENCE-POWERS (cure (i)): the seat's house where a house leads is faced by the leader
        face: faces.get(key) || seatHouseFaceOf(/** @type {never} */ (settlement), key) || null,
        // COHERENCE-POWERS: the face is the seat holder's, not this house's own (it names both hats)
        seatFaced: !faces.get(key) && !!seatHouseFaceOf(/** @type {never} */ (settlement), key),
        // (PC): the people after the face, in the order added (the face itself is not listed again)
        connections: (peopleOfHouse.get(key) || []).filter((card) => card !== faces.get(key)),
        // X-45: the DM spoke, even to say nobody (the mark outlives an emptied list)
        authored: spoken.has(i),
        // X-46 car 3: the place, not a house (its own group at the foot of the tab)
        fabric: isFabricInstitution(inst),
      };
    })
    .sort((a, b) => a.category.localeCompare(b.category) || a.label.localeCompare(b.label));
}

function statusOf(svc, sets) {
  const name = String(svc.name || '');
  const inst = String(svc.institution || '');
  if (sets.impaired.has(name) || sets.impaired.has(inst)) return { label: 'Supply disrupted', color: '#8b1a1a', rank: 3 };
  if (sets.degraded.has(name) || sets.degraded.has(inst)) return { label: 'Reduced', color: swatch['#8A4010'], rank: 2 };
  if (sets.vulnerable.has(name) || sets.vulnerable.has(inst)) return { label: markWordOf(sets, inst, name), color: swatch['#7A5010'], rank: 1 }; // W2: the word of the house's needs (R3), never the old word
  return null;
}

/**
 * The ONE tag a house wears (X-41): the worst state across the services it renders, impaired
 * over reduced over vulnerable; null when every service stands.
 * @param {Array<{ name?: unknown, institution?: unknown }>} services
 * @param {{ impaired: Set<string>, degraded: Set<string>, vulnerable: Set<string> }} sets
 */
export function houseStatus(services, sets) {
  let worst = null;
  for (const svc of services) {
    const status = statusOf(svc, sets);
    if (status && (!worst || status.rank > worst.rank)) worst = status;
  }
  return worst;
}


/** The roster's power names, in the roster's order (the choices the backs editor offers). */
export function rosterPowerNames(settlement) {
  const factions = Array.isArray(settlement?.powerStructure?.factions) ? settlement.powerStructure.factions : [];
  return factions.map((f) => nameOf(f)).filter(Boolean);
}
