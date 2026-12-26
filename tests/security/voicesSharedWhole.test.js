/** @vitest-environment node */
/**
 * tests/security/voicesSharedWhole.test.js: A SETTLEMENT SHARED WHOLE SPEAKS, AND WHOEVER ITS MAKER HID IS NEITHER HEARD NOR NAMED (the chair's order of
 * 2026-12-25; domain/voices/voicePlan.js). Where the maker shows the secrets the lines are made of the record as it is served (lib/gallery.js, the Gallery's
 * own road), so each person of a settlement is hidden in turn, and every line of the served record is read: quotes, bylines, the note on the
 * liar, roots and bonds. That the server's own cut gives the same record: tests/security/sampleBothRoads.pglite.test.jsx.
 */
import { beforeAll, describe, expect, it, vi } from 'vitest';

vi.mock('../../src/lib/supabase.js', () => ({ supabase: {}, isConfigured: false }));
import { fetchPartyLinkDossier, fetchPublicDossier } from '../../src/lib/gallery.js';
import { writeShareVeil } from '../../src/domain/display/galleryVeil.js';
import { OWNER_AUDIENCE, bondLineOf, rootsLineOf, voicePlanOf } from '../../src/domain/voices/voicePlan.js';
import { withHistoryShown } from '../../src/domain/display/historyShown.js';
import { CARD_KINDS } from '../../src/domain/display/cardKinds.js';
import { institutionCardId } from '../../src/domain/voices/cardIds.js';
import { isHideableHouse } from '../../src/domain/people/cardVeil.js';
import { SAMPLE_SETTLEMENTS } from '../../src/data/sampleSettlements.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { readRecord } from '../../scripts/sample-records.mjs';
import { linesHeard, namedIn, wordsOfName } from '../helpers/voicesHeard.js';

/** The page's record of a settlement shared with its secrets shown. @param {any} record @param {string[]} [hidden] @param {string[]} [shown] opened by hand @returns {Promise<any>} */
const served = async (record, hidden = [], shown = []) => (await fetchPublicDossier('', { answer: {
  id: 'row-1', public_slug: 'shared-1', name: record.name, tier: record.tier, data: structuredClone(record), gallery_share_dm: true, pressed: true,
  gallery_member_overrides: writeShareVeil({}, [...hidden.map((address) => ({ address, hidden: true })), ...shown.map((address) => ({ address, hidden: false }))]),
} }))?.settlement;
const heard = (/** @type {any} */ s, shared = true) => linesHeard(withHistoryShown(s), { OWNER_AUDIENCE, voicePlanOf, rootsLineOf, bondLineOf }, shared);

/** @type {[string, any][]} */ const TOWNS = [];
/** More settlements, for what few of them hold: a liar, a whisper. @type {[string, any][]} */ const MORE = [];
beforeAll(async () => {
  await loadGenerationLawPayloads();
  for (const sample of SAMPLE_SETTLEMENTS) TOWNS.push([sample.name, readRecord(sample)]);
  const born = (/** @type {string} */ seed) => /** @type {[string, any]} */ ([seed, JSON.parse(JSON.stringify(generateSettlementPipeline(birthConfig({ settType: seed.split('-')[1] }), null, { seed, customContent: {} })))]);
  for (const seed of ['dp-village-5', 'dp-city-5', 'dp-thorp-109']) TOWNS.push(born(seed));
  for (let n = 1; n <= 12; n += 1) MORE.push(born(`dp-city-${n + 10}`));
}, 120_000);

describe('a settlement shared with its secrets shown', () => {
  it('speaks: each quote is the one its maker\'s page has, but for the whispers and what stands on somebody\'s age, which no shared page serves', async () => {
    let spokenWhole = 0;
    for (const [name, town] of TOWNS) {
      const page = await served(town);
      const [mine, theirs] = [heard(town), heard(page)];
      expect(theirs.quotes.length, name).toBeGreaterThan(0);
      expect(page.npcs.some((/** @type {any} */ n) => n.physical?.age), `${name}: nobody's age is served`).toBe(false);
      // the roots and what is quoted of them are read off the stored age (domain/voices/roots.js); so the maker's page is asked without it too
      const ageless = structuredClone(town);
      for (const n of ageless.npcs) if (n.physical) delete n.physical.age;
      const others = new Set([...mine.quotes, ...heard(town, false).quotes, ...heard(ageless).quotes]);
      const withheld = town.institutions.length - page.institutions.length;
      if (!withheld) expect(theirs.quotes.filter((q) => !others.has(q)), name).toEqual([]);
      if (!withheld) spokenWhole += 1;
    }
    expect(spokenWhole, 'positive control: some have nothing withheld').toBeGreaterThan(2);
  });

  it('a private link hears nothing: its audience is a reader\'s', async () => {
    const [, town] = TOWNS[0];
    const link = await fetchPartyLinkDossier('', { answer: { id: 'row-1', slug: 'link-1', name: town.name, tier: town.tier, dossier: structuredClone(town), gallery_member_overrides: writeShareVeil({}, []), pressed: true } });
    expect(link?.shareDm).not.toBe(true); // PublicDossierView hands playerView by this
    expect(voicePlanOf(link?.settlement, { audience: 'reader' }).quotes.size).toBe(0);
  });
});

describe('whoever the maker hid is neither heard nor named', () => {
  it('each person in turn, in the settlements read here', async () => {
    let spoke = 0;
    let wereNamed = 0;
    const wrong = [];
    for (const [name, town] of TOWNS) {
      const whole = heard(await served(town));
      for (const npc of town.npcs) {
        const words = wordsOfName(npc, town);
        if (whole.speakers.includes(String(npc.id))) spoke += 1;
        if (namedIn(whole.lines, words).length) wereNamed += 1;
        const s = await served(town, [`card:npc:${npc.id}`]);
        expect(s.npcs.some((/** @type {any} */ n) => n.id === npc.id), `${name}: ${npc.name} is not served`).toBe(false);
        const now = heard(s);
        if (now.speakers.includes(String(npc.id))) wrong.push(`${name}: ${npc.name} speaks`);
        wrong.push(...namedIn(now.lines, words).map((line) => `${name}: ${npc.name} is named in "${line}"`));
      }
    }
    expect(wrong).toEqual([]);
    expect(spoke, 'positive control: they speak where they are shown').toBeGreaterThan(10);
    expect(wereNamed, 'positive control: and are named').toBeGreaterThan(10);
  }, 300_000);

  it('a house or a tie the Gallery keeps back is named in no line, and a house of crime shown by hand has no line either', async () => {
    const kept = { house: 0, tie: 0 };
    for (const [name, town] of TOWNS) {
      const page = await served(town);
      const lines = heard(page).lines;
      const idOf = CARD_KINDS.relationship.idOf;
      const [houses, ties] = [new Set(page.institutions.map((/** @type {any} */ i) => i.name)), new Set((page.relationships || []).map(idOf))];
      for (const house of town.institutions.filter((/** @type {any} */ i) => !houses.has(i.name))) {
        kept.house += 1;
        expect(namedIn(lines, [house.name]), `${name}: ${house.name}`).toEqual([]);
        const shown = await served(town, [], [`card:institution:${CARD_KINDS.institution.idOf(house)}`]);
        if (shown.institutions.some((/** @type {any} */ i) => i.name === house.name) && isHideableHouse(house)) expect(heard(shown).keys, `${name}: ${house.name}`).not.toContain(`institution:${institutionCardId(house)}`);
      }
      for (const tie of (town.relationships || []).filter((/** @type {any} */ t) => !ties.has(idOf(t)))) {
        kept.tie += 1;
        expect(lines.filter((l) => l.includes(tie.npc1Name) && l.includes(tie.npc2Name)), `${name}: ${idOf(tie)}`).toEqual([]);
      }
    }
    expect(Math.min(kept.house, kept.tie), `positive control: ${JSON.stringify(kept)}`).toBeGreaterThan(2);
  }, 200_000);

  it('nobody whispers a rumour on a shared page, nor is told what is so of one: the page keeps both back', async () => {
    let whispers = 0;
    const plan = (/** @type {any} */ s, /** @type {boolean} */ shared) => [...voicePlanOf(withHistoryShown(s), { audience: OWNER_AUDIENCE, shared }).quotes.values()];
    for (const [name, town] of [...TOWNS, ...MORE]) {
      const page = await served(town);
      const kept = plan(town, false).filter((q) => q.note || /what [^.]* has to hide|stands against/i.test(q.liar?.inTruth ?? ''));
      whispers += kept.length;
      expect(plan(page, true).filter((q) => /what [^.]* has to hide|stands against/i.test(q.liar?.inTruth ?? '')), name).toEqual([]);
    }
    expect(whispers, 'positive control: the maker\'s own pages have them').toBeGreaterThan(0);
  }, 60_000);

  it('the one who lies for a house of crime is silent where that house is kept back, as a page does of itself; and where the corruption is hidden', async () => {
    const liars = { mine: 0, opened: 0 };
    for (const [name, town] of [...TOWNS, ...MORE]) {
      const liesOf = (/** @type {any} */ s, shared = true) => [...voicePlanOf(withHistoryShown(s), { audience: OWNER_AUDIENCE, shared }).quotes.values()].filter((q) => q.liar);
      liars.mine += liesOf(town, false).length;
      expect(liesOf(await served(town)), name).toEqual([]);
      const houses = town.institutions.filter(isHideableHouse).map((/** @type {any} */ i) => `card:institution:${CARD_KINDS.institution.idOf(i)}`);
      liars.opened += liesOf(await served(town, [], houses)).length;
      expect(liesOf(await served(town, ['class:npc:corruption'], houses)), name).toEqual([]);
    }
    expect(Math.min(liars.mine, liars.opened), `positive control: ${JSON.stringify(liars)}`).toBeGreaterThan(3);
  }, 120_000);
});
