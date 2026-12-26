/**
 * components/new/publicProseCompose.js — THE PUBLIC PROSE PROJECTION'S COMPOSER (STYLE-RULINGS-2
 * B10(a); lane SW-B7b PROJECTION). The leaf it writes for is `domain/display/publicProse.js`.
 *
 * `composePublicProse(settlement)` runs on the OWNER's record at the save boundary
 * (`lib/saves.js`), calls each call site's ONE desk caller exactly as the owner's player view
 * calls it (`playerView: true, publicDossier: false`), and returns the drawn rungs as text keyed
 * by site. So the seed is read HERE, owner-side, and never shipped; the public page prints what
 * the owner's player view prints.
 *
 * ⛔ NEVER A SECOND DERIVATION. Where a host tab computes arguments for its desk call (the food
 * balance, the impaired house, the power readings, …), that computation is EXTRACTED from the
 * tab into an exported pure helper which the tab and this composer both call. A site whose
 * arguments this module re-derived would ship a sentence the owner never saw.
 *
 * ⛔ LOADED LAZILY, ONLY BY THE SAVE PATH. It reaches every desk's corpus leaf, which is the
 * weight the tab chunks pay one at a time; `saves.js` sits in the eager first-paint chain, so
 * it reaches this module by a dynamic import alone (the zero-slack ceiling).
 *
 * FAIL-CLOSED PER SITE. A site whose caller throws ships nothing, and its public block prints
 * SILENT (publicProse.js, rule 1); a save never fails on the projection.
 *
 * Each desk family registers its sites below in its own cause, with its public branch lit in
 * the same commit.
 */
import { PUBLIC_PROSE_LAW, PUBLIC_PROSE_VERSION, aliasRepeatedRungs, shippedProseOf } from '../../domain/display/publicProse.js';
import { economyDeskRead } from './economyDeskRead.js';
import { criminalStructureOf, economicsDeskArgs, impairedInstitutionOf, overviewStressesOf } from './deskHostArgs.js';
import { overviewIdentityOf } from './overviewIdentity.js';
import { generalDeskLines } from './generalDeskRead.js';
import { stressorsDeskRead } from './stressorsDeskRead.js';
import { defenseDeskRead, DEFENSE_LENSES } from './defenseDeskRead.js';
import { faithDeskReadings, warFaithDeskRungs } from './tabs/WarFaithDesk.jsx';
import { magicDeskRead } from './magicDeskRead.js';
import { isolationDeskRead, viabilityVerdictRead } from './viabilityDeskRead.js';
import { flag } from '../../lib/flags.js';
import { POWER_BLOC_RUNGS, governanceAccountShipped, powerDeskRead, powerDeskReadings, powerLadderRead, powerLadderRowsOf } from './powerDeskRead.js';
import { populationTrendBand } from '../../domain/display/trendLens.js';
import { isPhantomRecord } from '../../domain/edit/phantoms.js';
import { publicVeiledRecordOf, toPublicSafe } from '../../domain/display/publicSafe.js';
import { projectShareVeil, writeShareVeil } from '../../domain/display/galleryVeil.js'; // D-13: the party link's resting veil
import { sharedTraditionRowsOf } from '../../domain/traditions/shownTraditions.js';


/** @typedef {readonly [string, (settlement: any, publicDossier: boolean, ctx: {veiledRecord: any, servedRecord?: any, memberOverrides?: any, storedOverrides?: any}) => any]} PublicProseSite */

/**
 * THE SITES: one entry per desk call site whose public branch reads `publicProseOf(r, site)`.
 * Each composes the owner's player-view draw for that site from the owner's record: every call
 * hands its desk reader the `publicDossier` this module RECEIVES (false at the save boundary,
 * so the reader draws; the mount registry's ARM 3 reads the flag at the call) and
 * `playerView: true` (the shared pages are player audiences).
 * @type {ReadonlyArray<PublicProseSite>}
 */
export const PUBLIC_PROSE_SITES = Object.freeze(/** @type {PublicProseSite[]} */ ([
  // THE ECONOMY DESK, one site per host (economyDeskRead.js is its one caller).
  // D-13 (the fifteenth chair's ruling (A), 2026-12-05): every economy site counts the exports of the SERVED page's record
  // (`ctx.servedRecord`, the record the players' page is built from), so the posture the stamp ships and the column the
  // page prints are one list; the owner's page draws on its own record, as before. D-13b: and the income mix (DS-ECO-12)
  // counts the income rows of that same served record (the resting veil drops a hidden house's row).
  ['economy:economics', (s, publicDossier, ctx) => economyDeskRead(s, { publicDossier, playerView: true, tier: s?.tier, ...economicsDeskArgs(s), exportsFrom: ctx?.servedRecord, incomeFrom: ctx?.servedRecord })],
  ['economy:services', (s, publicDossier, ctx) => economyDeskRead(s, {
    publicDossier, playerView: true, tier: s?.tier, exportsFrom: ctx?.servedRecord, incomeFrom: ctx?.servedRecord,
    impairedInstitution: impairedInstitutionOf(s),
  })],
  ['economy:resources', (s, publicDossier, ctx) => economyDeskRead(s, { publicDossier, playerView: true, tier: s?.tier, exportsFrom: ctx?.servedRecord, incomeFrom: ctx?.servedRecord })],
  ['economy:daily_life', (s, publicDossier, ctx) => economyDeskRead(s, { publicDossier, playerView: true, tier: s?.tier, exportsFrom: ctx?.servedRecord, incomeFrom: ctx?.servedRecord })],
  // THE GENERAL DESK, one site per host group (generalDeskRead.js is its one caller). The
  // Overview states no tier, exactly as OverviewTab's call does.
  // The market's line asks whether wares pass through: of the SERVED record, so a trade only hidden institutions carry is not told.
  ['general:overview', (s, publicDossier, ctx) => generalDeskLines(s, {
    publicDossier, playerView: true, importsFrom: ctx?.servedRecord, stresses: overviewStressesOf(s),
    populationTrend: populationTrendBand(s?.populationHistory),
  }).overview],
  ['general:history', (s, publicDossier) => generalDeskLines(s, { publicDossier, playerView: true, tier: s?.tier }).history],
  ['general:viability', (s, publicDossier) => generalDeskLines(s, { publicDossier, playerView: true, tier: s?.tier }).viability],
  // ROUTES 4: DS-GEN-18's bought-in line keys on and names the imports the SERVED page prints (D-13's rule)
  ['general:economics', (s, publicDossier, ctx) => generalDeskLines(s, { publicDossier, playerView: true, tier: s?.tier, importsFrom: ctx?.servedRecord }).economics],
  // The Overview's identity line (the culture scope and "Governed by"): composed owner-side, since
  // the culture phrase reads fields the projection strips (overviewIdentity.js).
  ['overview:identity', (s, publicDossier) => {
    const identity = overviewIdentityOf(s, { publicDossier });
    return identity.scope || identity.governs ? identity : null;
  }],
  // THE STRESSORS DESK (stressorsDeskRead.js is its one caller): the Overview's crisis and
  // condition positions. The world stressor is campaign-only and ships null (owner-only).
  ['stressors:overview', (s, publicDossier) => stressorsDeskRead(s, {
    publicDossier, playerView: true, stresses: overviewStressesOf(s), tier: s?.tier, worldStressor: null,
  })],
  // THE DEFENSE DESK (defenseDeskRead.js is its one caller): one site per lens, the Defense
  // tab's eight reads. The owner's record carries no veil, so the criminal lens is drawn on the
  // owner's own classification; a veiled block is dropped on the way out (galleryVeil.js).
  // The criminal lens also carries the card's organized-ring note as drawn by the owner's seed
  // (`ringNote`, VEIL-FIX R3): the shared record has no seed to draw its vantage from.
  ...DEFENSE_LENSES.map((lens) => /** @type {const} */ ([`defense:${lens}`, (/** @type {any} */ s, /** @type {boolean} */ publicDossier, /** @type {{veiledRecord: any, servedRecord?: any}} */ ctx) => {
    const csd = criminalStructureOf(ctx?.veiledRecord ?? s); // AR-1: the ring's note read off the record after the strip (its seed kept), as the lens is
    const drawn = defenseDeskRead(s, { publicDossier, playerView: true, tier: s?.tier, crimStructure: csd?.key ?? null, veiledRecord: ctx?.veiledRecord })[lens];
    if (lens === 'posture') return withGuardLineShipped(drawn, guardLineToShip(s, ctx?.servedRecord)); // the guard line beside these rungs ships finished
    return lens === 'criminal' && drawn && typeof csd?.note === 'string' ? { ...drawn, ringNote: csd.note } : drawn;
  }])),
  // THE POWER DESK (powerDeskRead.js is its one caller). The blocs (DS-POW-7) read the played
  // world's politics ledger: campaign-only, so their rungs are never shipped (owner-only).
  ['power:desk', (s, publicDossier, ctx) => withoutRungs(powerDeskRead(s, {
    publicDossier, playerView: true, readings: powerDeskReadings(ctx?.servedRecord ?? s, { playerView: true }), veiledRecord: ctx?.veiledRecord, /* FIGURES: the powers the page prints */
  }), POWER_BLOC_RUNGS)],
  // The governance account paragraph (OWNER-WORDS-DOSSIER item 3), as text: the player view,
  // drawn from the record after the public strip (VEIL-FIX R2).
  ['power:governance', (s, publicDossier, ctx) => governanceAccountShipped(s, { publicDossier, playerView: true, veiledRecord: ctx?.veiledRecord })],
  // DS-POW-3, one line per faction with a ladder, as a list (a faction's NAME never becomes a
  // key, so the projection's key denylist cannot strip one).
  ['power:ladder', (s, publicDossier) => {
    const rows = powerLadderRowsOf(s, s?.powerStructure?.factions)
      .map(({ f, rungs, instab }) => ({
        faction: f.faction,
        rung: powerLadderRead(s, { publicDossier, playerView: true, factionName: f.faction, rungs, instability: instab }),
      }))
      .filter((row) => row.rung);
    return rows.length ? rows : null;
  }],
  // THE WAR & FAITH DESK from FaithTab (WarFaithDesk.jsx :: warFaithDeskRungs is its one caller):
  // the panel model's readings, no world, so every war rung is null. WarTab is campaign-only and
  // owner-only: it names no site, so its shared page is SILENT.
  ['warFaith:faith', (s, publicDossier) => warFaithDeskRungs({
    settlement: s, publicDossier, playerView: true, readings: faithDeskReadings(s),
  })],
  // THE MAGIC TAB's DS-DEF-9 lens (magicDeskRead.js); nothing ships where magic does not function.
  ['magic', (s, publicDossier) => magicDeskRead(s, { publicDossier, playerView: true })],
  // THE VIABILITY TAB's DS-DEF-12 isolation lens (viabilityDeskRead.js).
  ['viability', (s, publicDossier) => isolationDeskRead(s, { publicDossier, playerView: true })],
  // `deriveViability`'s SEEDED verdict (viabilitySeed), shipped as `{summary}` text; behind
  // canonicalViewModel exactly as ViabilityTab reads it (off, the tab prints the record's datum).
  ['viewModel:viability', (s, publicDossier) => (flag('canonicalViewModel') ? viabilityVerdictRead(s, { publicDossier }) : null)],
  // THE TRADITIONS TAB (TRAD-1, CTR9): the set the owner's tab shows (the lit mirror, else genesis's founding preview,
  // which reads the seed and so can only be drawn here) as a LIST of text rows: name, element, chip, calendar line and
  // THE READER'S description (shownTraditions.js :: sharedTraditionRowsOf). A list, as `power:ladder` is, so no row's
  // text becomes a key and the alias pass leaves it whole. The DM's custom traditions are the owner's library: not shipped.
  ['traditions', (s, publicDossier) => (publicDossier ? null : sharedTraditionRowsOf(s))],
  // THE LIFT (N-145): the rumours the share lifts, each its telling and where it is heard alone, as the maker's page tells it
  ['town:rumors', (s, publicDossier, ctx) => (publicDossier ? null : liftedRumorRowsOf(s, ctx?.memberOverrides, ctx?.storedOverrides))],
]).map((entry) => /** @type {PublicProseSite} */ (Object.freeze(entry))));

/**
 * A drawn desk with the named rungs nulled (an owner-only lens the save must not ship).
 * @param {any} desk @param {ReadonlyArray<string>} keys @returns {any}
 */
function withoutRungs(desk, keys) {
  if (!desk || typeof desk !== 'object') return desk;
  return { ...desk, ...Object.fromEntries(keys.map((key) => [key, null])) };
}

/**
 * The projection for one owner record, or null with no record.
 * @param {any} settlement the OWNER's record (seed and all)
 * @param {{publicDossier?: boolean, memberOverrides?: any, stored?: any}} [gate] the save boundary passes none: the owner draws. A
 *   caller that says `publicDossier: true` gets every site SILENT, as the readers' gate rules. `memberOverrides`: the
 *   share's stored overrides, read off the row by the save (THE LIFT, N-145); none lifts no rumour. `stored`: for a
 *   narrated copy, the settlement as it is stored, from which its rumours are drawn.
 * @returns {{v: string, law: number, blocks: Record<string, unknown>, ownWords?: Record<string, true>}|null} null with no record, or for a
 *   phantom stub
 */
export function composePublicProse(settlement, { publicDossier = false, memberOverrides = null, stored = null } = {}) {
  if (!settlement || typeof settlement !== 'object' || Array.isArray(settlement)) return null;
  // A phantom counterparty is EM-F1's frozen five-key stub, not a dossier: nothing is shared
  // from it, so the save stamps nothing and its persisted shape stays the mint's.
  if (isPhantomRecord(settlement)) return null;
  if (stored) madeFrom(settlement, stored); // a narrated copy's rumours are those of the settlement as it is stored
  // ONE 4: what is composed here is served, so every block is drawn from the reader's face of the town, the maker's hides with it
  const faced = withoutStandingless(readerFaceOf(settlement));
  if (stored) madeFrom(faced, withoutStandingless(readerFaceOf(stored))); // and so are those of its face: a face is a copy of its own
  const facedOverrides = readerFaceOverridesOf(memberOverrides, settlement);
  /** @type {Record<string, unknown>} */
  const blocks = {};
  // R12 (VEIL-FIX, 2026-11-10): the record after the public strip, built ONCE per compose and handed
  // to the three audience-gated readers (the governance account, the criminal lens, the power desk).
  // Not built for a caller that says publicDossier: every site then prints what the save shipped.
  // D-13 (the fifteenth chair's ruling (A), 2026-12-05): and the SERVED page's record, built as the party link builds it
  // (`lib/gallery.js`: the public projection under the RESTING share veil, `writeShareVeil({}, [])`), once per compose: the
  // economy sites count the exports that page prints. The resting veil hides a criminal house, and the export it bears out
  // (a contraband transit) leaves the printed column with it; neither `toPublicSafe` nor the veiled record drops it. A share
  // whose veil the owner moves after the save prints by its own veil until the next save composes the stamp again.
  /** @type {{veiledRecord: any, servedRecord: any, memberOverrides: any, storedOverrides: any}} */
  const ctx = {
    veiledRecord: publicDossier ? null : publicVeiledRecordOf(faced),
    servedRecord: publicDossier ? null : projectShareVeil(toPublicSafe(faced), writeShareVeil({}, [])),
    memberOverrides: facedOverrides,
    storedOverrides: stored ? readerFaceOverridesOf(memberOverrides, stored) : facedOverrides,
  };
  for (const [site, draw] of PUBLIC_PROSE_SITES) {
    try {
      const shipped = shippedProseOf(draw(faced, publicDossier, ctx));
      if (shipped !== null && shipped !== undefined) blocks[site] = shipped;
    } catch {
      // The site prints SILENT on the public page; the owner's own view is untouched.
    }
  }
  // S-D-Y1-e: the DM's own words, as fixed keys (`display/ownWords.js`), read from the owner's ledger (the save boundary is the
  // one caller: `lib/saves.js`; no caller composes on a reader's record, so the reader's-compose arm was dead and is gone)
  return { v: PUBLIC_PROSE_VERSION, law: PUBLIC_PROSE_LAW, blocks: aliasRepeatedRungs(blocks), ownWords: ownWordsStampOf(settlement) }; // FIGURES: the stamp's law
}
import { ownWordsStampOf } from '../../domain/display/ownWords.js'; // S-D-Y1-e: the stamp's ownWords; at the END, so no cited line moves

import { townRumorWordsOf, rumorLiftable, rumourNamesOf } from '../../domain/rumors/rumorWords.js'; // THE LIFT: at the END, so no cited line moves
import { liftedRumorIdsOf } from '../../domain/display/rumorLift.js'; import { withRumoursKept } from '../../domain/rumors/rumoursKept.js'; import { madeFrom, storedRecordOf } from '../../domain/display/storedRecord.js';
import { readerFaceOf, readerFaceOverridesOf } from '../../domain/seat/readerFace.js'; // ONE 4: at the END, so no cited line moves

/**
 * THE LIFT (N-145): the rumours a share lifts, as a list of `{ telling, heard }`, in the town's own order; null when none.
 * FAILS CLOSED: a rumour is stamped only where the share lifts it, the one judge (`rumorWords.js :: rumorLiftable`) admits
 * it, and every person, power and house it names stands on the page the share serves (the share's own veil, at rest).
 * Its kind, what is so, its card and its id are never stamped.
 * @param {any} record the maker's record @param {unknown} memberOverrides the share's stored overrides @param {unknown} [storedOverrides] the same, as the face of the stored settlement reads them
 * @returns {Array<{ telling: string, heard: string }> | null}
 */
function liftedRumorRowsOf(record, memberOverrides, storedOverrides = memberOverrides) {
  const lifted = liftedRumorIdsOf(memberOverrides);
  if (!lifted.size) return null;
  const settlement = withRumoursKept(record, lifted); // one the share shows stays the one it was
  // a narrated copy is judged beside the settlement as it is stored: the maker's words can be younger than the copy, and what they name must stand on both
  const stored = storedRecordOf(settlement);
  const faces = [shownOnFace(settlement, memberOverrides), ...(stored === settlement ? [] : [shownOnFace(stored, storedOverrides)])];
  const rows = townRumorWordsOf(settlement)
    .filter((w) => lifted.has(w.id) && faces.every((shown) => shown(w.id)))
    .map((w) => ({ telling: String(w.telling), heard: String(w.heard) }));
  return rows.length ? rows : null;
}
/** @param {any} settlement @param {unknown} memberOverrides @returns {(id: string) => boolean} whether a rumour may be lifted from this record, and all it names stands on the page the share serves of it */
function shownOnFace(settlement, memberOverrides) {
  const page = /** @type {any} */ (projectShareVeil(toPublicSafe(settlement), memberOverrides));
  const named = (/** @type {any[]} */ list, /** @type {string} */ key) => new Set((Array.isArray(list) ? list : []).map((x) => x?.[key]).filter((v) => typeof v === 'string' && v));
  const people = named(page?.npcs, 'id');
  const powers = named(page?.powerStructure?.factions, 'faction');
  const houses = named(page?.institutions, 'name');
  // RUMOURS EDIT 1 (the chair's ruling Q2): what a rumour names is read AFTER the maker's choices (`rumourNamesOf`): an edited
  // rumour is stamped with the maker's words, and an added one at its own address, each only where all it names stands on the page
  return (id) => {
    const n = rumourNamesOf(settlement, id);
    return rumorLiftable(settlement, id) && !!n && n.people.every((x) => people.has(x)) && n.powers.every((x) => powers.has(x)) && (!n.place || houses.has(n.place));
  };
}
import { guardLineToShip, withGuardLineShipped } from '../../domain/display/defenseDisplay.js'; // at the END, so no cited line moves

/**
 * A ROSTER IN WHICH NO POWER THE PAGE SHOWS CARRIES A STANDING, no figure and no word of the old save's shape, prints no power (`printedFigures.js`), so what
 * is composed for its page is composed as for a town of no powers. One standing in the roster, a figure or a word, and it is read as it stands.
 * @param {any} town the reader's face of the town @returns {any}
 */
function withoutStandingless(town) {
  const rows = town?.powerStructure?.factions;
  if (!Array.isArray(rows) || !rows.length || rows.some((row) => row?.hidden !== true && ['number', 'string'].includes(typeof row?.power))) return town;
  return { ...town, powerStructure: { ...town.powerStructure, factions: [] } };
}
