/**
 * power/stressFactions.js — mutate the faction roster in place for each active
 * stress type (siege, occupation, famine, insurgency, wartime, …): reweighting
 * existing factions and injecting the crisis-specific ones.
 */
import { basePowerNameAtBirth, bornNameOf, oldNamesOf } from '../../data/basePowerNames.js'; // POWER LAW 5: a base power's new name reads as its old name
import { random as _rng } from '../../kernel/rngContext.js';
import { getInstFlags } from '../helpers.js';
import { defenseFactsOf, forceWordsOf } from '../../domain/defense/defenseFacts.js'; // F1
import { FACTION_DESCRIPTORS, FACTION_DESCRIPTORS_EXTRA, FACTION_NAME_SIBLINGS } from '../../data/powerData.js';
import { noteDeclared } from '../../domain/facts/drawDeclared.js'; // CENSUS-1f
import { migrationDirectionOfConfig } from '../../domain/migrationDirection.js'; // WIRING-W0 (R-W7 e)
import { nameBlocs, namesBlocsAnew } from '../../domain/seat/blocRows.js';
import { powerOfRow } from '../../domain/seat/majorPowers.js';
import { isCriminalOrThievesPower } from '../../domain/crimeSignal.js'; // TAIL-CLOSE-SRC-4

/** A roster name compared loosely: case and a leading article set aside. */
const nameKey = (name) => String(name || '').trim().toLowerCase().replace(/^the\s+/, '');

/**
 * A STRESS FACTION'S REAL NAME (lane RUNG1-TRUTH unit D, 2026-11-04;
 * docs/SOAK_1000_RUNG1_2026-11-04.md §2 row 12; the chair's ruling D): the FIRST name of the
 * roster's own role pool (`FACTION_DESCRIPTORS[category]`, then the dedup pool
 * `FACTION_DESCRIPTORS_EXTRA[category]`) that no faction already on the roster carries. It
 * replaces the placeholders "Claimant Bloc A/B" and "Rival Faction B". No draw is taken; the
 * pools are keyed by role only (no faction pool keyed by the settlement's people exists in the estate).
 *
 * ⚠ AN EXHAUSTED POOL (every one of the role's ten names already on the roster, which no
 * generated roster reaches) answers null and the caller injects nothing rather than a
 * placeholder.
 * @param {Array<{ faction: string }>} factions the roster as it stands
 * @param {string} category the role's pool key
 * @returns {string | null}
 */
const firstUnusedPoolName = (factions, category) => {
  const used = new Set(factions.flatMap((f) => oldNamesOf(f.faction)).map(nameKey)); // POWER LAW 5: a new base name holds each old name it stands for
  const pool = [...(FACTION_DESCRIPTORS[category] || []), ...(FACTION_DESCRIPTORS_EXTRA[category] || [])];
  const name = pool.find((n) => !used.has(nameKey(n))) ?? null;
  noteDeclared(name, FACTION_NAME_SIBLINGS, { poolId: `powerData:FACTION_DESCRIPTORS.${category}`, surface: 'power', drawKind: 'T' }); // CENSUS-1f: declared, carried, never pre-filtered (the self-check judges it)
  return name;
};

/**
 * Push a pool-named stress faction with its role's category stamped, so the category the
 * placeholder's name inferred (claimants noble, the rival other) does not move with the name.
 * @param {Array<Record<string, unknown> & { faction: string }>} factions
 * @param {string} category
 * @param {number} power
 * @param {string} desc
 * @param {Record<string, unknown>} [extra] further fields the faction carries (the infiltrator's `hidden`)
 */
const pushPoolNamed = (factions, category, power, desc, extra = {}) => {
  const faction = firstUnusedPoolName(factions, category);
  if (faction !== null) factions.push({ faction, power, desc, category, ...extra });
};

/** Are these the criminals, by the crime home's reader (TAIL-CLOSE-SRC-4) or by their kind on the grid? @param {{ faction: string }} row */
const areCriminals = (row) => isCriminalOrThievesPower(row) || powerOfRow({ faction: basePowerNameAtBirth(row.faction) }) === 'crime';
/** The trade a power speaks for, by its kind and never by a "guild" in its name: the merchants', the artisans', or none. @param {{ faction: string }} row @returns {'merchants' | 'artisans' | null} */
const tradeOf = (row) => { const power = powerOfRow({ faction: basePowerNameAtBirth(row.faction) }); return power === 'merchants' || power === 'artisans' ? power : null; };

/** The migration arms' damp on the governing faction's power (exodus and influx: one dial; RUNG2-F13 f7127dd20, ODQ §934.105). */
const MIGRATION_GOVERNING_DAMP = 0.85;

// applyStressEventFactions — apply every active stress type's power reweighting
// and faction injection to `factions` (mutates in place).
export const applyStressEventFactions = (factions, ke, P, S, config, institutions, _stressEntries = []) => { /* MERGE-R2: the direction is W0's config projection now (the entries kept for the call's shape) */ const force = forceWordsOf(defenseFactsOf({ institutions: institutions || [] })), soldiersStand = force.members === 'soldiers'; const anew = namesBlocsAnew(config); // F1 (rung 1B): the force words read the record; `anew` (R123): under the grid's law a power a crisis raises has a line that fits its new name (blocNames.js)
  (ke('under_siege') &&
    (factions.forEach((N) => {
      ((bornNameOf(N.faction).toLowerCase().includes('military') || bornNameOf(N.faction).toLowerCase().includes('guard')) &&
        (N.power = Math.round(N.power * 2)),
        N.isGoverning && (N.power = Math.round(N.power * 1.5)),
        !isCriminalOrThievesPower(N) && // SIEGE 1: 'guild' matched the Thieves' Guild; a siege halves trade, not crime
        (bornNameOf(N.faction).toLowerCase().includes('merchant') || bornNameOf(N.faction).toLowerCase().includes('guild')) &&
          (N.power = Math.round(N.power * 0.5)));
    }),
    factions.push({
      faction: 'War Council',
      power: 25,
      desc: 'Emergency committee with authority over rationing, conscription, and defence spending; not accountable to normal governance.',
    })),
    ke('occupied') &&
      (factions.forEach((N) => {
        (N.isGoverning && ((N.modifiers = [...(N.modifiers || []), 'occupied']), (N.power = Math.round(N.power * 0.6))),
          (bornNameOf(N.faction).toLowerCase().includes('military') || bornNameOf(N.faction).toLowerCase().includes('guard')) &&
            (N.power = Math.round(N.power * 0.3)),
          !N.isGoverning &&
            N.faction !== 'Occupation Authority' &&
            N.faction !== 'Resistance Network' &&
            !bornNameOf(N.faction).toLowerCase().includes('military') &&
            !bornNameOf(N.faction).toLowerCase().includes('guard') &&
            (N.power = Math.round(N.power * 0.82)),
          (bornNameOf(N.faction) === 'Noble Families' || bornNameOf(N.faction) === 'Noble Houses' || bornNameOf(N.faction) === 'Landed Gentry') &&
            ((N.power = Math.round(N.power * 0.7)),
            (N.desc =
              (N.desc || '') +
              ' Under occupation, several noble families have made private accommodations with the new authority. Others have not, and are watched.')));
      }),
      factions.push({
        faction: 'Occupation Authority',
        power: 20,
        desc: 'External administrative body; all significant decisions require approval or reversal. Locally hated. ' + (soldiersStand ? 'Their actual power depends on how many soldiers they have here, which varies.' : 'Their actual power depends on how much force they can bring here, which varies.'),
      }),
      factions.push({
        faction: 'Resistance Network',
        power: 8,
        desc: 'Distributed cells operating through existing social structures; no formal hierarchy. Currently cautious.',
      })),
    ke('politically_fractured') &&
      (factions.forEach((N) => {
        (N.isGoverning &&
          ((N.power = Math.round(N.power * 0.4)), (N.modifiers = [...(N.modifiers || []), 'contested'])),
          (bornNameOf(N.faction) === 'Noble Families' || bornNameOf(N.faction) === 'Noble Houses' || bornNameOf(N.faction) === 'Landed Gentry') &&
            (N.power = Math.round(N.power * 1.4)));
      }),
      P && P.includes('Royal Authority')
        ? factions.push({
          faction: 'Loyalist Noble Bloc',
          power: 20,
          desc: 'Noble houses backing the current crown line; their support is conditional on continued royal favour and land grants.',
        })
        : pushPoolNamed(factions, 'other', 20, 'Claims legitimate authority through different means and has a following of its own.'),
      factions.push({
        faction: P && P.includes('Royal Authority') ? 'Reform Noble Bloc' : 'Third Bloc (Neutrals)',
        power: 15,
        desc:
          P && P.includes('Royal Authority')
            ? 'Noble houses that want a renegotiation of feudal obligations; not openly rebellious, but not cooperative.'
            : 'Would support stability, if a price can be agreed. Currently being courted by both sides.',
      })),
    ke('indebted') &&
      (factions.push({
        faction:
          P && P.includes('Royal Authority') && S ? 'Crown Creditors (Noble Coalition)' : "Creditor's Representative",
        power: P && P.includes('Royal Authority') && S ? 22 : 18,
        desc:
          P && P.includes('Royal Authority') && S
            ? "A coalition of noble houses that hold the crown's debt. They are owed money, military obligations, and political appointments. They are in no hurry to be repaid."
            : anew ? 'They hold the debt and live elsewhere. Their agent sits in wherever money is decided: formally to watch, in practice with a veto on what is spent.' : 'Resident agent of the external creditor; formally an observer, in practice a veto on fiscal decisions.',
      }),
      factions.forEach((N) => {
        ((bornNameOf(N.faction).toLowerCase().includes('merchant') || bornNameOf(N.faction).toLowerCase().includes('guild')) &&
          (N.power = Math.round(N.power * 1.3)),
          P &&
            P.includes('Royal Authority') &&
            (bornNameOf(N.faction) === 'Noble Families' || bornNameOf(N.faction) === 'Noble Houses') &&
            ((N.power = Math.round(N.power * 1.5)),
            (N.desc = (N.desc || '') + ' Several of these houses hold crown debt and are positioning accordingly.')));
      })),
    ke('recently_betrayed') &&
      (factions.push({
        faction: 'The Inquiry',
        power: 12,
        desc: 'Informal coalition demanding answers; politically inconvenient to governance; growing.',
      }),
      factions.forEach((N) => {
        N.isGoverning && (N.power = Math.round(N.power * 0.7));
      })),
    // THE INFILTRATOR (lane RUNG1-TRUTH unit E1; the chair's ruling 1, 2026-11-04): hidden IN
    // THE FICTION ("Its presence is not known to the settlement"), never from the DM, whose page
    // the record is. It takes a real name like every stress faction, from the `other` pool: the
    // stress is political and "strategic, not extractive", so neither the merchant nor the noble
    // pool's framing fits, and `other` is the category the old placeholder inferred.
    // `hidden: true` carries the fiction's fact. COHERENCE-POWERS-8 (the lane's row #640, rw3-city-infiltrated-1): the
    // description claimed "embedded assets in at least two powers", and no birth gives the infiltrator a card in another
    // power or an agent anywhere (12 of 12 on the census's 720: its one face holds no other membership, and no card's
    // hidden allegiance names it); it claims only the people it has.
    ke('infiltrated') &&
      pushPoolNamed(factions, 'other', 15, 'An external interest with its own people placed inside the settlement. Its presence is not known to the settlement.', { hidden: true }),
    ke('succession_void') &&
      (factions.forEach((N) => {
        (N.isGoverning && ((N.power = Math.round(N.power * 0.5)), (N.modifiers = [...(N.modifiers || []), 'vacant'])),
          (bornNameOf(N.faction) === 'Noble Families' ||
            bornNameOf(N.faction) === 'Noble Houses' ||
            bornNameOf(N.faction) === 'Landed Gentry' ||
            bornNameOf(N.faction) === 'Manor Household') &&
            ((N.power = Math.round(N.power * 1.8)),
            (N.desc =
              (N.desc || '') +
              ' The succession crisis has transformed latent noble power into active leverage. Every claimant needs their backing.')));
      }),
      (P && P.includes('Royal Authority')
        ? (factions.push({
          faction: 'Noble Claimant (Senior Line)',
          power: 22,
          desc: 'A noble house with a plausible hereditary claim; controls several key military levies. Legally strongest. Not universally liked.',
        }),
        factions.push({
          faction: 'Noble Claimant (Reform Line)',
          power: 17,
          desc: 'A rival noble house backed by popular sentiment and merchant capital; weaker bloodline claim but stronger coalition. Moving fast.',
        }))
        : (pushPoolNamed(factions, 'noble', 18, 'Hereditary or institutional claim; has legal arguments; lacks popular support.'),
        pushPoolNamed(factions, 'noble', 15, 'Popular support; questionable legitimacy; moving fast.')))),
    ke('famine') &&
      (factions.push({
        faction: 'Grain Holders',
        power: 20,
        desc: anew ? 'They hold what is left of the food, and everyone else has to come to them for it.' : 'Whoever controls the remaining food reserves holds more real power than any formal authority.',
      }),
      // under the grid's law the Grain Holders carry the famine's weight, so no standing power is lifted by it (the chair, 2026-12-22)
      anew || factions.forEach((N) => {
        bornNameOf(N.faction).toLowerCase().includes('religious') && (N.power = Math.round(N.power * 1.4));
      })),
    ke('plague_onset') &&
      (factions.push({
        faction: 'Quarantine Council',
        power: 15,
        desc: 'Healers, clerics, and pragmatists with emergency health powers. Unpopular. Probably right.',
      }),
      factions.forEach((N) => {
        (bornNameOf(N.faction).toLowerCase().includes('religious') && (N.power = Math.round(N.power * 1.5)),
          (bornNameOf(N.faction).toLowerCase().includes('merchant') || bornNameOf(N.faction).toLowerCase().includes('trade')) &&
            (N.power = Math.round(N.power * 0.7)));
      })),
    ke('monster_pressure') &&
      (factions.forEach((N) => {
        (bornNameOf(N.faction).toLowerCase().includes('military') || bornNameOf(N.faction).toLowerCase().includes('guard')) &&
          (N.power = Math.round(N.power * 1.6));
      }),
      factions.push({
        faction: 'Monster Hunters / Adventurers',
        power: 10,
        desc: 'Outside professionals brought in or passing through; wanted while the monsters are.',
      })),
    ke('insurgency') &&
      (function () {
        const N = typeof getInstFlags == 'function' ? getInstFlags(config || {}, institutions || []) : {},
          ye = (N.criminalEffective || 0) > (N.militaryEffective || 0) && (N.economyOutput || 50) < 48;
        ((
          factions.find(function (De) {
            return De.isGoverning;
          }) || {}
        ).faction,
          factions.forEach(function (De) {
            (De.isGoverning &&
              ((De.power = Math.round(De.power * 0.72)),
              (De.modifiers = [...(De.modifiers || []), 'contested legitimacy'])),
              (bornNameOf(De.faction).toLowerCase().includes('thieves') || bornNameOf(De.faction).toLowerCase().includes('criminal')) &&
                (De.power = Math.round(De.power * 1.3)),
              (bornNameOf(De.faction).toLowerCase().includes('religious') || governmentMatchName(De.faction).toLowerCase().includes('church')) &&
                ((De.power = Math.round(De.power * 1.15)),
                (De.desc =
                  (De.desc || '') +
                  ' Currently under pressure from both sides to publicly endorse the legitimate authority.')));
          }));
        const he = ye
          ? P && P.includes('Royal Authority')
            ? "Commons' Reform Assembly"
            : P && P.includes('Merchant')
              ? "Journeymen's League"
              : "People's Council"
          : P && P.includes('Royal Authority')
            ? 'Loyalist Noble Opposition'
            : P && P.includes('Feudal')
              ? "Reform Stewards' Coalition"
              : 'Reform Movement';
        factions.push({
          faction: he,
          power: ye ? 18 : 22,
          desc: ye
            ? "Organized common-population movement challenging the governing authority's legitimacy. Growing quickly. No unified leadership yet, which makes negotiation impossible."
            : 'A group of the well-off who have concluded the current governing arrangement is no longer viable. Pursuing institutional change through strategic non-cooperation, coalition-building, and selective pressure.',
        });
      })(),
    ke('mass_migration') &&
      (function () {
        // WIRING-W0 (2026-11-07, R-W7 e): the newcomers' faction or the departure committee follows the
        // direction the record declares (domain/migrationDirection.js), no longer its own
        // `getInstFlags(...).economyOutput >= 50` test, which told a departure committee beside a crisis
        // card of arrivals wherever the institution economy scored under 50.
        migrationDirectionOfConfig(config) !== 'departures'
          ? (factions.push({
              faction: "Newcomers' Settlement",
              power: 12,
              desc: 'The incoming population has begun self-organizing. Informal leadership, mutual aid networks, collective negotiation with landlords and employers. Not yet a formal political force, but cohesive enough to matter.',
            }),
            factions.forEach(function (he) {
              ((bornNameOf(he.faction).toLowerCase().includes('religious') ||
                governmentMatchName(he.faction).toLowerCase().includes('church') ||
                bornNameOf(he.faction).toLowerCase().includes('monastery')) &&
                ((he.power = Math.round(he.power * 1.3)),
                (he.desc =
                  (he.desc || '') +
                  " The institution's charitable work among new arrivals has dramatically expanded its community standing.")),
                (bornNameOf(he.faction).toLowerCase().includes('craft') || bornNameOf(he.faction).toLowerCase().includes('guild')) &&
                  ((he.power = Math.round(he.power * 0.85)),
                  tradeOf(he) === 'artisans' && (he.desc = // the chapters are the crafts' own: neither the merchants nor the criminals hold any
                    (he.desc || '') +
                    ' The arrival of skilled workers outside guild structures is an existential concern being discussed at every chapter meeting.')));
            }))
          // RUNG2-F13 (soak1k-0, soak1k-4204): the weak-economy arm minted an emigration under an
          // influx; same power, same governing ×0.85. MERGE-R2 (the chair's ruling 1): W0's test above
          // already selects by the one field, so this arm is the DEPARTURES arm outright; F13's
          // influx arm ("Newcomers' Committee") is unreachable under that test and retired.
          : (factions.push({
              faction: 'Departure Committee',
              power: 8,
              desc: "Informal group coordinating group departures, selling assets, and managing the logistics of relocation. Their existence is a public statement about the settlement's prospects.",
            }),
            factions.forEach(function (he) {
              he.isGoverning &&
                ((he.power = Math.round(he.power * MIGRATION_GOVERNING_DAMP)),
                (he.desc =
                  (he.desc || '') +
                  ' Tells people the departures are nothing to worry about, while it struggles to run the place with fewer hands.'));
            }));
      })(),
    ke('wartime') &&
      (function () {
        (
          factions.find(function (he) {
            return he.isGoverning;
          }) || {}
        ).faction;
        const N = typeof getInstFlags == 'function' ? getInstFlags(config || {}, institutions || []) : {},
          ye = _stressEntries.find((e) => e?.type === 'wartime')?.pays ?? warGoesWell(N),
          // COHERENCE-POWERS-7 (cold list REVIEW-W2A-3 #709 #712): a town that governs itself as an independent polity
          // ("No higher lord, no external charter": the roster's City-state government) has no crown to appoint or command
          sovereign = (institutions || []).some((i) => /^city-state government$/i.test(String(i?.name || '')));
        (factions.forEach(function (he) {
          ((bornNameOf(he.faction).toLowerCase().includes('military') ||
            bornNameOf(he.faction).toLowerCase().includes('guard') ||
            bornNameOf(he.faction).toLowerCase().includes('garrison')) &&
            ((he.power = Math.round(he.power * 1.5)),
            (he.desc =
              (he.desc || '') +
              (sovereign ? WARTIME_SOVEREIGN_MILITARY.text : ' Wartime has turned this power from a civic institution into an arm of the war. Crown authority over the war flows through military channels now.'))), // BAR3-POWERS (C9941): no rank the final roster may deny ("a primary power centre" printed beside a Minor power)
            (bornNameOf(he.faction).toLowerCase().includes('merchant') || bornNameOf(he.faction).toLowerCase().includes('guild')) &&
              (ye
                ? ((he.power = Math.round(he.power * 1.2)),
                  !areCriminals(he) && (he.desc = // a trade's trouble, and theirs is none
                    (he.desc || '') +
                    ' War contracts have made the well-connected wealthy. The power is divided between those profiting and those whose trade routes are severed.'))
                : ((he.power = Math.round(he.power * 0.8)),
                  (he.desc =
                    (he.desc || '') +
                    // TAIL-POWERS-B-4 (the chair's P31 (6), vetoable by the owner): 'guild' matches the Thieves' Guild, whose crisis
                    // stake is a gain; a criminal power is not said to lobby for compensation: it takes its twin, true of it
                    (areCriminals(he)
                      ? ' Shortage and requisition have pushed trade into the black market, where they take their cut.'
                      : ' Trade disruption and requisition are hurting the bottom line. The power is lobbying for compensation and receiving promises.')))),
            (bornNameOf(he.faction).toLowerCase().includes('religious') || governmentMatchName(he.faction).toLowerCase().includes('church')) &&
              ((he.power = Math.round(he.power * 1.2)),
              (he.desc =
                (he.desc || '') +
                (soldiersStand ? " The pastoral burden of wartime (soldiers praying before departure, families grieving) has made the institution indispensable in a way it wasn't before." : " The pastoral burden of wartime (the called-up praying before departure, families grieving) has made the institution indispensable in a way it wasn't before."))));
        }),
          // Siege pushes its own 'War Council' first (see the under_siege block);
          // siege AND wartime together minted TWO War Councils in one roster.
          factions.some((he) => he.faction === 'War Council') ||
          factions.push({
            faction: 'War Council',
            power: ye ? 20 : 25,
            desc: (sovereign ? (/** @type {string} */ d) => d.replace(/^Crown-appointed emergency body/, 'Emergency body') : (/** @type {string} */ d) => d)(ye
              ? "Crown-appointed emergency body coordinating supply, conscription, and military contracting. While the war goes well, few people ask what it does."
              : 'Crown-appointed emergency body with powers over requisition, conscription, and price controls. Unpopular. Accused of favouritism in contract awards. Probably correct on the military decisions.'),
          }),
          ye ||
            factions.push({
              faction: 'Peace Movement',
              power: 10,
              desc: 'Merchants, clergy, and common voices arguing that the cost of continued war exceeds any achievable gain. Not traitors: pragmatists. Growing.',
            }));
      })(),
    ke('religious_conversion') &&
      (function () {
        const N =
            (
              factions.find(function (he) {
                return he.isGoverning;
              }) || {}
            ).faction || null,
          ye = _stressEntries.find((e) => e?.type === 'religious_conversion')?.schism ?? (N ? N.length % 3 : Math.floor(_rng() * 3)); // the grid's law: the pick of its own stream, stored on the entry
        (factions.forEach(function (he) {
          ((bornNameOf(he.faction).toLowerCase().includes('religious') ||
            governmentMatchName(he.faction).toLowerCase().includes('church') ||
            bornNameOf(he.faction).toLowerCase().includes('clergy') ||
            governmentMatchName(he.faction).toLowerCase().includes('temple')) &&
            ((he.power = Math.round(he.power * (ye === 2 ? 0.5 : 0.7))),
            (he.modifiers = [...(he.modifiers || []), 'contested legitimacy']),
            (he.desc =
              (he.desc || '') +
              (ye === 0
                ? ' Losing congregation to the new faith faster than leadership acknowledges publicly.'
                : ye === 1
                  ? ' One of two rival sides, each claiming to be the true faith: the legal standing of their records is contested.'
                  : ' Formally compliant with the conversion order. Actual compliance among the congregation is harder to assess.'))),
            he.isGoverning &&
              ((he.power = Math.round(he.power * 0.88)),
              ye !== 2 && // the seat that gave the order to convert has declared itself
                (he.desc =
                  (he.desc || '') +
                  ' Under pressure from both sides of the faith to make a formal declaration of support. Has so far avoided doing so.')),
            (bornNameOf(he.faction).toLowerCase().includes('thieves') || bornNameOf(he.faction).toLowerCase().includes('criminal')) &&
              (he.power = Math.round(he.power * 1.25)));
        }),
          ye === 0
            ? factions.push({
                faction: 'New Faith Community',
                power: 14,
                desc: 'Growing movement without formal institutions. Meeting in homes, sharing resources, organizing mutual aid. Politically naive but numerically significant and increasingly confident.',
              })
            : ye === 1
              ? factions.push({
                  faction: 'Reform Congregation',
                  power: 16,
                  desc: 'The breakaway side in the religious schism. Claims doctrinal legitimacy and holds parallel services. Legal standing of its records and sacraments is disputed by the established institution.',
                })
              : (factions.push({
                  faction: 'Conversion Enforcement Office',
                  power: 18,
                  desc: 'External or crown-appointed body with authority to verify compliance with the conversion order. Uses informants. Its definition of compliance is stricter than the governing power anticipated.',
                }),
                factions.push({
                  faction: 'Underground Old Faith',
                  power: 7,
                  desc: "Not officially a power: officially it doesn't exist. In practice it is the most cohesive social network in the settlement. Its membership overlaps with several other powers in ways nobody discusses.",
                })));
      })(),
    ke('slave_revolt') &&
      (function () {
        ((
          factions.find(function (N) {
            return N.isGoverning;
          }) || {}
        ).faction,
          factions.forEach(function (N) {
            (N.isGoverning &&
              ((N.power = Math.round(N.power * 0.65)),
              (N.modifiers = [...(N.modifiers || []), 'authority contested']),
              (N.desc =
                (N.desc || '') +
                ' Says in public that the revolt is under control; in private it can barely keep it from spreading.')),
              (bornNameOf(N.faction).toLowerCase().includes('military') ||
                bornNameOf(N.faction).toLowerCase().includes('guard') ||
                bornNameOf(N.faction).toLowerCase().includes('garrison')) &&
                ((N.power = Math.round(N.power * 1.5)),
                (N.desc =
                  (N.desc || '') +
                  ` Fully deployed for containment. ${force.members[0].toUpperCase()}${force.members.slice(1)} are being asked to do things that will complicate their relationship with the civilian population.`)),
              (bornNameOf(N.faction).toLowerCase().includes('merchant') || bornNameOf(N.faction).toLowerCase().includes('guild')) &&
                ((N.power = Math.round(N.power * 0.85)),
                tradeOf(N) && (N.desc = // the criminals' born name holds "guild": the figure moves by it, the sentence is the trades' alone
                  (N.desc || '') +
                  ' The revolt has disrupted labour supply and market operations. The power is divided between those demanding immediate suppression and those quietly calculating whether a negotiated settlement might be cheaper.')),
              (bornNameOf(N.faction).toLowerCase().includes('religious') || governmentMatchName(N.faction).toLowerCase().includes('church')) &&
                ((N.power = Math.round(N.power * 1.2)),
                (N.desc =
                  (N.desc || '') +
                  ' Under pressure from both sides to publicly declare the revolt either just or sacrilegious. Has so far avoided a direct statement.')));
          }),
          factions.push({
            faction: 'Revolt Leadership',
            power: 18,
            desc: anew ? 'The enslaved people who have risen: organized, spread out, and holding ground of their own. They have demands, and have not yet said whether any of them can be negotiated.' : 'Organized leadership of the enslaved population: distributed, resilient, and holding territory. Has demands. Has not yet committed to whether those demands are negotiable.',
          }),
          factions.push({
            faction: 'Abolitionist Network',
            power: 7,
            desc: 'Free citizens, clergy, and outside agitators who have been supporting the revolt covertly: shelter, information, supplies. Their involvement is not yet public.',
          }));
      })());
  nameBlocs(factions, config); // the governments, ONE 13: a bloc's name and the power it leans on, for a place born under the law
};

/**
 * THE SELF-GOVERNING TWIN OF THE WARTIME MILITARY LINE (COHERENCE-POWERS-7's crown cure, #709 #712; declared by POWERS-11
 * for the reader's M4, presumedThings ARM 1): it is appended only under `ke('wartime')` in applyStressEventFactions, so it
 * declares the crisis it names. Kept at the file's end so no cited line above it moves.
 */
const WARTIME_SOVEREIGN_MILITARY = Object.freeze({
  text: ' Wartime has turned this power from a civic institution into an arm of the war. Authority over the war flows through military channels now.', // BAR3-POWERS (C9941): no rank
  needs: Object.freeze(['crisis: wartime']),
});

/** Whether a war goes well for the place: where it does not, someone argues for peace. @param {any} flags `getInstFlags`'s answer */
export const warGoesWell = (flags) => (flags?.militaryEffective || 50) >= 55 && (flags?.economyOutput || 50) >= 45;

import { governmentMatchName } from '../../data/governmentNameAliases.js'; // CULTURE-TRUE 127 (U6b, 127-11 (4)): a renamed government matches as its old name
