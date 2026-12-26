/** @vitest-environment jsdom */
/**
 * tests/security/houseChosenClausesOnPlayersPage.test.jsx — ON A PLAYERS' PAGE, THE DEFENCE CARD'S LINES WRITTEN FOR THE GAME
 * MASTER ARE ANSWERED ON THE HOUSES THE PAGE ITSELF SHOWS (GUARD-LINE, the fifteenth chair's ruling A of 2026-12-05).
 *
 * Four safety clauses are chosen at birth by the houses on the roster (`domain/facts/beneathTheWalls.js`): the guard line's gate
 * clause, the Very Safe line's gate clause, the Safe line's foothold clause and the criminal-governance line's subject. On a
 * players' page each is answered on the roster the page shows (`domain/display/hiddenHouseClauses.js`), by the same functions
 * the birth calls:
 *   - at rest, a town whose page shows none of the choosing houses prints exactly what a town holding none prints;
 *   - the owner lifting such a house onto the page brings its clause back, and hiding it again takes it away;
 *   - the owner's page and the owner's PDF print the stored line as stored;
 *   - THE CENSUS: every tab the shared page mounts, every fold opened, prints none of the four clauses while the page shows
 *     none of the houses, so a later reader of the two fields that does not answer them reds here.
 * The foothold clause is answered by the page's crime key (`guardLineUnderTheLaw.js :: safetyLineAsPrinted`); the key reads a
 * running criminal chain only where the page carries it, and a shared page carries one only where a house the page shows
 * works it (`src/domain/display/galleryVeil.js :: applyVeil`, its hidden houses withheld from the economy).
 * A game master's own edited line prints as written on every page (his words, his choice; `ownWords.js`).
 * Every loop below collects its cases and asserts once, so a failure reports every case.
 */
import React from 'react';
import { gatesAndTheWater } from '../../src/domain/display/guardLineUnderTheLaw.js';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, beforeAll, describe, expect, test } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/react';
import { expectAbsentWithAnchor, expectPresentThenAbsent } from '../helpers/anchoredNegatives.js';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { toPublicSafe } from '../../src/domain/display/publicSafe.js';
import { withPublicProse } from '../../src/domain/display/publicProse.js';
import { composePublicProse } from '../../src/components/new/publicProseCompose.js';
import {
  CARD_KINDS, defaultVeilFor, projectShareVeil, toggleVeilDelta, writeShareVeil,
} from '../../src/domain/display/galleryVeil.js';
import { deriveGuardAssessment, deriveSafetyLine } from '../../src/domain/display/defenseDisplay.js';
import {
  beneathTheWalls, criminalGovernanceLead, footholdClause, gatesKeptBeneath, gatesPassedBy, GATES_KEPT_SMUGGLERS_BENEATH,
  GATES_SEEN_BY_THE_GUARD,
} from '../../src/domain/facts/beneathTheWalls.js';
import { causeHouseStands } from '../../src/domain/facts/causeHouses.js';
import { criminalStructureKeyOf, footholdHouseOn } from '../../src/domain/facts/criminalStructureKey.js';
import {
  footholdAsShown, guardClausesAsShown, guardLineKeptAsWritten, safetyClausesAsShown, safetyLineKeptAsWritten, wayInForReaders,
} from '../../src/domain/display/hiddenHouseClauses.js';
import { liveInstitutions } from '../../src/domain/institutions/institutionRoster.js';
import { defenseSlice } from '../../src/pdf/lib/viewModelBodySlices.js';
import { OverviewTab } from '../../src/components/new/tabs/OverviewTab.jsx';
import { EconomicsTab } from '../../src/components/new/tabs/EconomicsTab.jsx';
import { ServicesTab } from '../../src/components/new/tabs/ServicesTab.jsx';
import InstitutionsTab from '../../src/components/new/tabs/InstitutionsTab.jsx';
import { PowerTab } from '../../src/components/new/tabs/PowerTab.jsx';
import SubstrateTab from '../../src/components/new/tabs/SubstrateTab.jsx';
import MagicTab from '../../src/components/new/tabs/MagicTab.jsx';
import WarTab from '../../src/components/new/tabs/WarTab.jsx';
import FaithTab from '../../src/components/new/tabs/FaithTab.jsx';
import RumorsTab from '../../src/components/new/tabs/RumorsTab.jsx';
import { DefenseTab } from '../../src/components/new/tabs/DefenseTab.jsx';
import { NPCsTab } from '../../src/components/new/tabs/NPCsTab.jsx';
import { HistoryTab } from '../../src/components/new/tabs/HistoryTab.jsx';
import { ResourcesTab } from '../../src/components/new/tabs/ResourcesTab.jsx';
import { ViabilityTab } from '../../src/components/new/tabs/ViabilityTab.jsx';
import { RelationshipsTab } from '../../src/components/new/tabs/RelationshipsTab.jsx';
import PlotHooksTab from '../../src/components/new/tabs/PlotHooksTab.jsx';
import { DailyLifeTab } from '../../src/components/new/tabs/DailyLifeTab.jsx';
import TraditionsTab from '../../src/components/new/tabs/TraditionsTab.jsx';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '../..');
const TIERS = ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'];
/** The pinned corpus: the criminal dial, where the choosing houses stand most often. */
const CORPUS = Array.from({ length: 36 }, (_, i) => ({ seed: `guard-line-${i}`, tier: TIERS[i % TIERS.length], priorityCriminal: 60 + (i * 7) % 41 }));
/** The house-free twins' pool: the default dials, the walled sizes, read by the identical-line arm only (no tab rendered). */
const TWIN_POOL = Array.from({ length: 30 }, (_, i) => ({ seed: `guard-line-free-${i}`, tier: TIERS[3 + (i % 3)], priorityCriminal: 50 }));

/** The record as a save stores it: its public stamp written (lib/saves.js :: publicProseForRow). */
const saved = (s) => withPublicProse(s, composePublicProse(s));
/** The players' page at rest: the party link's projection of the saved record, the default veil (lib/gallery.js). */
const pageAtRest = (s) => projectShareVeil(toPublicSafe(saved(s)), writeShareVeil({}, []));
/** The same page with the owner's deltas. */
const pageWith = (s, deltas) => projectShareVeil(toPublicSafe(saved(s)), writeShareVeil({}, deltas));
/** The players' page of a row saved WITHOUT its stamp (lib/saves.js's failed-compose path): the field's own words unknown. */
const unstampedAtRest = (s) => projectShareVeil(toPublicSafe(s), writeShareVeil({}, []));
const unstampedWith = (s, deltas) => projectShareVeil(toPublicSafe(s), writeShareVeil({}, deltas));
const readerGuard = (rec) => String(deriveGuardAssessment(rec, { audience: 'reader' }) ?? '');
const readerSafety = (rec) => String(deriveSafetyLine(rec, { audience: 'reader' }) ?? '');

/** The gate clause's own words around its force, for each verb form (the function's output, never a copied sentence). */
const SLOT = '\u0000';
const GATE_FORMS = [true, false].map((many) => ({ many, parts: gatesKeptBeneath(SLOT, many).split(SLOT) }));
/** Does a text hold a gate clause chosen by a house beneath the walls (either verb form, any force)? */
const holdsGateBeneath = (text) => GATE_FORMS.some(({ parts }) => String(text).includes(parts[1]));
/** The force and verb form of the first such clause in a text, or null. */
const gateForceOf = (text) => {
  const t = String(text ?? '');
  for (const { many, parts: [lead, tail] } of GATE_FORMS) {
    const at = t.indexOf(tail);
    const start = at === -1 ? -1 : t.lastIndexOf(lead, at);
    if (start !== -1) return { force: t.slice(start + lead.length, at), many };
  }
  return null;
};
const GUILD_LEAD = criminalGovernanceLead(true);
/** The page's crime keys under which a foothold is what the page shows (`guardLineUnderTheLaw.js` FOOTHOLD's own rows). */
const FOOTHOLD_KEYS = Object.freeze(['semi-organized']);
const shownRoster = (page) => liveInstitutions(page) || [];
const cardAddressOf = (h) => `card:institution:${CARD_KINDS.institution.idOf(h)}`;

/** The router's players' tabs (OutputContainer.jsx :: renderTab), each with the props it passes a shared page. */
const P = { publicDossier: true, playerView: true };
const PLAYERS_TABS = Object.freeze({
  plot_hooks: (s) => <PlotHooksTab settlement={s} {...P} />,
  daily_life: (s) => <DailyLifeTab settlement={s} aiSettlement={null} {...P} />,
  traditions: (s) => <TraditionsTab settlement={s} saveId={null} {...P} />,
  overview: (s) => <OverviewTab settlement={s} narrativeNote={null} onNavigateTab={() => {}} {...P} />,
  economics: (s) => <EconomicsTab settlement={s} narrativeNote={null} saveId={null} {...P} />,
  services: (s) => <ServicesTab services={s.availableServices} settlement={s} narrativeNote={null} {...P} />,
  institutions: (s) => <InstitutionsTab settlement={s} canAuthor={false} publicDossier />,
  power: (s) => <PowerTab powerStructure={s.powerStructure} settlement={s} narrativeNote={null} {...P} worldState={null} />,
  substrate: (s) => <SubstrateTab settlement={s} reader />,
  magic: (s) => <MagicTab settlement={s} {...P} />,
  war: (s) => <WarTab settlement={s} saveId={null} {...P} />,
  faith: (s) => <FaithTab settlement={s} saveId={null} {...P} />,
  rumors: (s) => <RumorsTab settlement={s} saveId={null} {...P} />,
  defense: (s) => <DefenseTab settlement={s} narrativeNote={null} {...P} />,
  npcs: (s) => <NPCsTab npcs={s.npcs} settlement={s} narrativeNote={null} {...P} />,
  history: (s) => <HistoryTab settlement={s} narrativeNote={null} recentEvents={[]} onReroll={null} {...P} />,
  resources: (s) => <ResourcesTab settlement={s} narrativeNote={null} {...P} />,
  viability: (s) => <ViabilityTab settlement={s} narrativeNote={null} {...P} />,
  relationships: (s) => <RelationshipsTab settlement={s} narrativeNote={null} saveId={null} {...P} />,
});
/** The router's other cases, none of which a players' page mounts from the record: the owner's desks, the chronicle's own
 *  column and the save's version list. */
const NOT_A_PLAYERS_TAB = Object.freeze(['crisis', 'dm_compass', 'dm_notes', 'ai_notes', 'chronicle', 'versions']);

/** Open every closed fold, so a line inside one is read too. */
function expandAll(container) {
  for (let pass = 0; pass < 6; pass += 1) {
    const shut = [...container.querySelectorAll('[aria-expanded="false"]')];
    if (shut.length === 0) return;
    for (const b of shut) fireEvent.click(b);
  }
}
/** One tab of a page, every fold open: its text. */
function tabText(mount, page) {
  const { container } = render(mount(page));
  expandAll(container);
  const text = container.textContent || '';
  cleanup();
  return text;
}
/** The four clauses a page prints while it shows none of their houses: each a short label. */
function unshownClausesIn(text, page) {
  const roster = shownRoster(page);
  const out = [];
  if (!beneathTheWalls(roster) && (holdsGateBeneath(text) || text.includes(GATES_KEPT_SMUGGLERS_BENEATH.trim()))) out.push('gate clause');
  if (!footholdHouseOn(roster) && !FOOTHOLD_KEYS.includes(String(criminalStructureKeyOf(page))) && text.includes(footholdClause(true))) out.push('foothold clause');
  if (!causeHouseStands({ institutions: roster }, 'thievesGuild') && text.includes(GUILD_LEAD.trim())) out.push('guild subject');
  return out;
}

/** @type {Array<{ seed: string, s: any, page: any, bare: any }>} */
let TOWNS = [];
/** @type {Array<{ seed: string, s: any, page: any }>} */
let TWINS = [];
beforeAll(async () => {
  await loadGenerationLawPayloads();
  const born = ({ seed, tier, priorityCriminal }) => {
    const s = generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, settType: tier, priorityCriminal }), null, { seed });
    return { seed, s, page: pageAtRest(s), bare: unstampedAtRest(s) };
  };
  TOWNS = CORPUS.map(born);
  TWINS = TWIN_POOL.map(born);
}, 600000);
afterEach(cleanup);

/** The corpus towns whose stored guard line holds the clause and whose page at rest shows none of the houses. */
const hiddenGateTowns = () => TOWNS.filter(({ s, page }) => gateForceOf(s.economicState?.safetyProfile?.guardEffectivenessDesc)
  && beneathTheWalls(s.institutions) && !beneathTheWalls(shownRoster(page)));

describe('GUARD-LINE: a house-chosen safety clause on a players\' page reads the houses the page shows', () => {
  test('the corpus is not vacuous: towns whose stored gate clause names a house the page hides at rest', () => {
    expect(hiddenGateTowns().length).toBeGreaterThanOrEqual(6);
  });

  test('at rest, the players\' Defense tab prints no house-chosen clause the page does not show', () => {
    const leaks = [];
    for (const { seed, page, bare } of TOWNS) { // seed-loop: collected
      for (const [state, p] of [['stamped', page], ['unstamped', bare]]) {
        for (const label of unshownClausesIn(tabText(PLAYERS_TABS.defense, p), p)) leaks.push(`${seed} ${state} (tab): ${label}`);
        for (const label of unshownClausesIn(`${readerGuard(p)}\n${readerSafety(p)}`, p)) leaks.push(`${seed} ${state} (reader): ${label}`);
      }
    }
    expect(leaks).toEqual([]);
  });

  test('a hidden-house town prints the clause a house-free town of the same force prints', () => {
    const wrong = [];
    let pairs = 0;
    for (const { seed, s, page } of hiddenGateTowns()) { // seed-loop: collected
      const stored = s.economicState.safetyProfile.guardEffectivenessDesc;
      const { force, many } = /** @type {{ force: string, many: boolean }} */ (gateForceOf(stored));
      // the same town with none of the houses, its line as the birth writes it there
      const bare = structuredClone(s);
      bare.institutions = bare.institutions.filter((h) => !beneathTheWalls([h]));
      bare.economicState.safetyProfile.guardEffectivenessDesc = stored.replace(gatesKeptBeneath(force, many), gatesPassedBy(force));
      if (readerGuard(page) !== readerGuard(pageAtRest(bare))) wrong.push(`${seed}: not the house-free line`);
      // and a REAL house-free town with the same tier and force prints that very clause
      const twin = [...TOWNS, ...TWINS].find((t) => t.s.tier === s.tier && !beneathTheWalls(t.s.institutions)
        && String(t.s.economicState?.safetyProfile?.guardEffectivenessDesc).includes(gatesPassedBy(force)));
      if (!twin) continue;
      pairs += 1;
      // ROUND 1 (2026-12-25): the clause says how people come in, by road alone or by water too, so each town is read by its own way in
      // ROUND 3 (2026-12-26): on every reader's page alike the clause knows the road alone, never that there is no other way in, which that page cannot know
      if (!readerGuard(page).includes(wayInForReaders(gatesAndTheWater(gatesPassedBy(force), page), 'reader'))) wrong.push(`${seed}: not its twin ${twin.seed}'s clause`);
      if (!readerGuard(twin.page).includes(wayInForReaders(gatesAndTheWater(gatesPassedBy(force), twin.page), 'reader'))) wrong.push(`${twin.seed}: the twin lost its clause`);
    }
    expect(wrong).toEqual([]);
    expect(pairs, 'no real same-tier, same-force house-free twin in the corpus').toBeGreaterThan(0);
  });

  test('the owner lifting a house onto the page brings its clause back; hiding it again takes it away', () => {
    const { seed, s } = hiddenGateTowns()[0];
    const pub = toPublicSafe(s);
    const address = cardAddressOf(s.institutions.find((h) => beneathTheWalls([h])));
    const lifted = toggleVeilDelta([], address, defaultVeilFor(pub));
    const shown = pageWith(s, lifted);
    expect(beneathTheWalls(shownRoster(shown)), seed).toBe(true);
    const hiddenAgain = pageWith(s, toggleVeilDelta(lifted, address, defaultVeilFor(pub)));
    const { force, many } = /** @type {{ force: string, many: boolean }} */ (gateForceOf(s.economicState.safetyProfile.guardEffectivenessDesc));
    expectPresentThenAbsent(readerGuard(shown), readerGuard(hiddenAgain), gatesKeptBeneath(force, many), `${seed}: lifted, then hidden again`);
  });

  test('the owner\'s page and the owner\'s PDF print the stored clause as stored', () => {
    const wrong = [];
    for (const { seed, s } of hiddenGateTowns()) { // seed-loop: collected
      const { force, many } = /** @type {{ force: string, many: boolean }} */ (gateForceOf(s.economicState.safetyProfile.guardEffectivenessDesc));
      const owner = deriveGuardAssessment(s, { audience: 'owner' });
      if (!String(owner).includes(gatesKeptBeneath(force, many))) wrong.push(`${seed}: the owner's page lost the stored clause`);
      if (defenseSlice(s).guardAssessment !== owner) wrong.push(`${seed}: the PDF differs from the owner's page`);
    }
    expect(wrong).toEqual([]);
  });

  test('a game master\'s own guard line prints as written on the players\' page (his words, his choice)', () => {
    const { seed, s, page } = hiddenGateTowns()[0];
    const own = { ...page, publicProse: { ...page.publicProse, ownWords: { guardEffectivenessDesc: true } } };
    expect(deriveGuardAssessment(own, { audience: 'reader' }), seed).toBe(s.economicState.safetyProfile.guardEffectivenessDesc);
  });

  test('the Very Safe gate clause: answered on the page\'s roster, back when the house is lifted', () => {
    const { seed, s } = hiddenGateTowns()[0];
    const very = structuredClone(s);
    very.economicState.safetyProfile.safetyLabel = 'Very Safe';
    very.economicState.safetyProfile.safetyDesc = `Visitors can walk anywhere at any hour, and there is little crime.${GATES_KEPT_SMUGGLERS_BENEATH}`;
    const lifted = toggleVeilDelta([], cardAddressOf(very.institutions.find((h) => beneathTheWalls([h]))), defaultVeilFor(toPublicSafe(very)));
    expectAbsentWithAnchor(readerSafety(pageAtRest(very)), GATES_KEPT_SMUGGLERS_BENEATH, wayInForReaders(GATES_SEEN_BY_THE_GUARD, 'reader'), `${seed}: at rest`);
    expectAbsentWithAnchor(readerSafety(unstampedAtRest(very)), GATES_KEPT_SMUGGLERS_BENEATH, wayInForReaders(GATES_SEEN_BY_THE_GUARD, 'reader'), `${seed}: unstamped, at rest`);
    expect(String(deriveSafetyLine(very, { audience: 'owner' })), seed).toContain(GATES_KEPT_SMUGGLERS_BENEATH);
    expect(readerSafety(pageWith(very, lifted)), seed).toContain(GATES_KEPT_SMUGGLERS_BENEATH);
  });

  /**
   * The Safe city rc-sk-358: its stored line holds the foothold clause, and its page at rest shows no foothold house.
   * RE-AIMED 2026-12-23 (81215189b0, R126: Organized Crime stands by name in every place it has a hold on, so its page's crime key reads organized):
   * born under the seat law before it, as a page saved before that day holds it. Of 2011 births of today (rc-sk-0 on; city, town, village) none
   * stores the clause under a page whose key reads no crime.
   */
  const ravenpol = () => generateSettlementPipeline({ ...birthConfig({ ...DEFAULT_CONFIG, settType: 'city', priorityCriminal: 31, priorityEconomy: 21 }), _seatLawVersion: 2 }, null, { seed: 'rc-sk-358', customContent: {} });

  test('the foothold clause on a page saved without its stamp is answered on the houses the page shows (rc-sk-358)', () => {
    const s = ravenpol();
    expect(String(s.economicState.safetyProfile.safetyDesc), 'the fixture no longer stores the foothold clause').toContain(footholdClause(true));
    expect(String(deriveSafetyLine(s, { audience: 'owner' })), 'the owner\'s page').toContain(footholdClause(true));
    const atRest = unstampedAtRest(s);
    expect(footholdHouseOn(shownRoster(atRest)), 'the fixture\'s page now shows a foothold house').toBe(false);
    expectAbsentWithAnchor(readerSafety(atRest), footholdClause(true), footholdClause(false), 'rc-sk-358 unstamped, at rest');
    // the owner lifts each house the page withholds: the clause returns; hidden again, it goes
    const withheld = s.institutions.filter((h) => !shownRoster(atRest).some((p) => p.name === h.name));
    expect(withheld.length, 'the fixture\'s page withholds no house at rest').toBeGreaterThan(0);
    const pub = toPublicSafe(s);
    let lifted = [];
    for (const h of withheld) lifted = toggleVeilDelta(lifted, cardAddressOf(h), defaultVeilFor(pub));
    let back = lifted;
    for (const h of withheld) back = toggleVeilDelta(back, cardAddressOf(h), defaultVeilFor(pub));
    expectPresentThenAbsent(readerSafety(unstampedWith(s, lifted)), readerSafety(unstampedWith(s, back)), footholdClause(true), 'rc-sk-358 unstamped: lifted, then hidden again');
  });

  test('the foothold clause on a stamped page is the page key\'s own (rc-sk-358)', () => {
    expectAbsentWithAnchor(readerSafety(pageAtRest(ravenpol())), footholdClause(true), footholdClause(false), 'rc-sk-358 stamped, at rest');
  });

  test('a page that shows a house working a criminal chain: stamped, the key\'s foothold; unstamped, the stored line answered (constructed)', () => {
    // CONSTRUCTED: rc-sk-358's page at rest with a shown house of the forced-labour chain and that chain running, as a birth whose
    // roster holds the house carries them (supplyChainData.js slave_trade, needKey criminal_economy). Stamped, the crime key's
    // re-read has the last word; unstamped, no re-read runs (ownWords.js), so the stored line prints less the four clauses' twins.
    const s = ravenpol();
    const workhouse = (page) => {
      const p = structuredClone(page);
      p.institutions = [...p.institutions, { id: 'guard-line-workhouse', name: 'Workhouse', category: 'economy' }];
      p.economicState.activeChains = [...(p.economicState.activeChains || []), { chainId: 'slave_trade', needKey: 'criminal_economy', status: 'operational' }];
      return p;
    };
    const stamped = workhouse(pageAtRest(s));
    const unstamped = workhouse(unstampedAtRest(s));
    expect(criminalStructureKeyOf(stamped)).toBe('semi-organized');
    expect(readerSafety(stamped)).toContain(footholdClause(true));
    expect(readerSafety(unstamped)).toBe(String(s.economicState.safetyProfile.safetyDesc).replace(footholdClause(true), footholdClause(false)));
  });

  test('the criminal-governance subject names the thieves\' guild only where the page shows one', () => {
    const town = TOWNS.find(({ s }) => causeHouseStands(s, 'thievesGuild'));
    expect(town, 'no thieves\' guild in the corpus').toBeTruthy();
    const { seed, s } = /** @type {{ seed: string, s: any }} */ (town);
    const gov = structuredClone(s);
    gov.economicState.safetyProfile.safetyLabel = 'Dangerous — Criminal Governance';
    gov.economicState.safetyProfile.safetyDesc = `${GUILD_LEAD}protection is bought, and those who cannot pay go without.`;
    const atRest = pageAtRest(gov);
    expect(causeHouseStands({ institutions: shownRoster(atRest) }, 'thievesGuild'), seed).toBe(false);
    expectAbsentWithAnchor(readerSafety(atRest), GUILD_LEAD, criminalGovernanceLead(false), `${seed}: at rest`);
    expectAbsentWithAnchor(readerSafety(unstampedAtRest(gov)), GUILD_LEAD, criminalGovernanceLead(false), `${seed}: unstamped, at rest`);
    expect(String(deriveSafetyLine(gov, { audience: 'owner' })), seed).toContain(GUILD_LEAD);
    const guild = gov.institutions.find((h) => causeHouseStands({ institutions: [h] }, 'thievesGuild'));
    const lifted = toggleVeilDelta([], cardAddressOf(guild), defaultVeilFor(toPublicSafe(gov)));
    expect(readerSafety(pageWith(gov, lifted)), seed).toContain(GUILD_LEAD);
  });
});

describe('GUARD-LINE: the leaf only ever makes a page say less', () => {
  /** A text with every one of the four clauses, held or twin, taken out: what the leaf may never touch. */
  const PASSED = gatesPassedBy(SLOT).split(SLOT);
  const withoutClauses = (text) => {
    let out = String(text);
    // the house-chosen forms are found by their own tail (its words are the clause's), the house-free form by its own lead
    for (const [lead, tail] of GATE_FORMS.map((f) => f.parts)) {
      let at = out.indexOf(tail);
      while (at !== -1) {
        const start = out.lastIndexOf(lead, at);
        if (start === -1) break;
        out = out.slice(0, start) + out.slice(at + tail.length);
        at = out.indexOf(tail, start);
      }
    }
    let from = out.indexOf(PASSED[0]);
    while (from !== -1) {
      const end = out.indexOf(PASSED[1], from + PASSED[0].length);
      if (end === -1) break;
      out = out.slice(0, from) + out.slice(end + PASSED[1].length);
      from = out.indexOf(PASSED[0], from);
    }
    // ROUND 3 (2026-12-26): a copy saved before the stamp takes a reader's form of the two gate clauses as well, and that form is their twin
    for (const c of [GATES_KEPT_SMUGGLERS_BENEATH, GATES_SEEN_BY_THE_GUARD, wayInForReaders(gatesPassedBy('guard'), 'reader'), wayInForReaders(GATES_SEEN_BY_THE_GUARD, 'reader'), footholdClause(true), footholdClause(false), criminalGovernanceLead(true), criminalGovernanceLead(false)]) out = out.split(c).join('');
    return out;
  };
  /** How many held clauses (the house-chosen forms) a text carries. */
  const heldCount = (text) => {
    const t = String(text);
    let n = 0;
    for (const { parts: [, tail] } of GATE_FORMS) n += t.split(tail).length - 1;
    for (const c of [footholdClause(true), criminalGovernanceLead(true)]) n += t.split(c).length - 1;
    return n;
  };
  test('for every stored line and every hand-edited one, the leaf\'s output differs from its input only by clause twins', () => {
    const edited = [
      `The garrison keeps the gates; ${gatesKeptBeneath('watch', false).trim()} And more.`,
      `A note of the game master's own.${gatesKeptBeneath('garrison and city watch', true)}${gatesKeptBeneath('militia', false)}`,
      `${footholdClause(true)} ${footholdClause(true)} ${criminalGovernanceLead(true)}and so on.${GATES_KEPT_SMUGGLERS_BENEATH}`,
      gatesKeptBeneath('guard. The other', false),
      'smugglers have ways in beneath the walls, the game master wrote.',
    ];
    const lines = [...TOWNS, ...TWINS].flatMap(({ s }) => [s.economicState?.safetyProfile?.guardEffectivenessDesc, s.economicState?.safetyProfile?.safetyDesc])
      .filter((x) => typeof x === 'string');
    const pages = [TOWNS[0].bare, hiddenGateTowns()[0].bare, { institutions: [] }];
    const bad = [];
    for (const text of [...lines, ...edited]) {
      for (const page of pages) {
        for (const leaf of [guardClausesAsShown, safetyClausesAsShown, footholdAsShown, guardLineKeptAsWritten, safetyLineKeptAsWritten]) {
          const out = String(leaf(text, page, 'reader'));
          if (withoutClauses(out) !== withoutClauses(text) || heldCount(out) > heldCount(text)) bad.push(`${leaf.name}: ${text.slice(0, 60)}`);
        }
      }
    }
    expect(lines.length).toBeGreaterThan(100);
    expect(bad).toEqual([]);
  });
});

describe('GUARD-LINE CENSUS: the whole players\' page at rest', () => {
  test('the census mounts every tab the router gives a players\' page', () => {
    const src = readFileSync(join(ROOT, 'src/components/OutputContainer.jsx'), 'utf8');
    const body = src.slice(src.indexOf('const renderTab = () => {'));
    const cases = [...body.slice(0, body.indexOf('\n  };')).matchAll(/case '([a-z_]+)':/g)].map((m) => m[1]);
    expect(cases.length).toBeGreaterThan(15);
    expect([...cases].sort()).toEqual([...Object.keys(PLAYERS_TABS), ...NOT_A_PLAYERS_TAB].sort());
  });

  test('no tab prints a house-chosen clause while the page shows none of its houses', () => {
    const hits = [];
    let read = 0;
    for (const { seed, s, page } of TOWNS) { // seed-loop: collected
      if (!(beneathTheWalls(s.institutions) || String(s.economicState?.safetyProfile?.safetyDesc).includes(footholdClause(true)) || causeHouseStands(s, 'thievesGuild'))) continue;
      read += 1;
      for (const [state, p] of [['stamped', page], ['unstamped', TOWNS.find((x) => x.seed === seed).bare]]) {
        for (const [tab, mount] of Object.entries(PLAYERS_TABS)) {
          for (const label of unshownClausesIn(tabText(mount, p), p)) hits.push(`${seed} ${state} / ${tab}: ${label}`);
        }
      }
    }
    expect(read, 'the census read no town holding a choosing house').toBeGreaterThanOrEqual(6);
    expect(hits).toEqual([]);
  }, 600000);

  test('the shadow-economy block does not render on a players\' page at rest', () => {
    const SHADOW_HEAD = 'Shadow economy:';
    const shownToPlayers = [];
    let ownerShows = 0;
    for (const { seed, s, page } of TOWNS) { // seed-loop: collected
      if (tabText(PLAYERS_TABS.economics, page).includes(SHADOW_HEAD)) shownToPlayers.push(seed);
      const owner = render(<EconomicsTab settlement={s} narrativeNote={null} saveId={null} publicDossier={false} playerView={false} />);
      if ((owner.container.textContent || '').includes(SHADOW_HEAD)) ownerShows += 1;
      cleanup();
    }
    expect(ownerShows, 'the owner\'s page shows the block in no corpus town, so the arm below is vacuous').toBeGreaterThan(0);
    expect(shownToPlayers).toEqual([]);
  }, 600000);
});
