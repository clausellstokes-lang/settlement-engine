/**
 * e2e/search-results-as-page.spec.js: THE RESULTS WITHOUT BOXES, THE LOOK (the owner's word of about 02:08 UTC on
 * 2026-12-20, "Also it's showing boxed cards for search results which is against the brand of the dossier"; the
 * twenty-fourth chair's ruling (SB), its point (e)). At 1,440 and at 390, on a saved town: the same thing, found by the
 * dossier's search and read on its own page, carries the same computed look: the entry's ground (and its holder's, where the
 * page holds an entry in one), its four borders, and the size and the face of its name and of its body. THE TOP BORDER is
 * the hairline between entries: it is read where a result follows another result, against an entry of its page that
 * follows another entry of the same list (a first result stands under its group's heading, as the page's first entry under
 * a heading does); at least two kinds are read so. The case holds no figure of its
 * own: it compares the result with the page. (SB1): a service, a neighbour, a tie, a conflict, a resource chain. (SP): a
 * power, its row as the Power page's roster draws it (the hairline between powers is the row's own, `.lk-power-at`). Each kind
 * carries its presence control (the result found, the page's entry found). (S3): a house, its entry as the Institutions
 * page's roll draws it (its holder `.lk-houses-at`); a person, as the People page draws it; and a person a reader's page
 * draws by the name alone (the shared page, its town handed two such people), each found among the results.
 */
import { test, expect } from '@playwright/test';
import { pathToFileURL } from 'node:url';
import { join } from 'node:path';
import { makeSettlement, saveRecord, stillInit, seedOf, AUTH, settle, prepare } from './support/pageProof.js';
import { CONFIGURED_URL } from '../playwright.config.js';

const TREE = process.cwd();

/** A town born on the landing button's road, linked to the proof village as the app links a neighbour on save. */
async function makeTown(seed = 'search-look-8') {
  const fx = await import(pathToFileURL(join(TREE, 'scripts/generate-landing-fixture.mjs')).href);
  const { buildNeighbourBackLink } = await import(pathToFileURL(join(TREE, 'src/domain/relationships/neighbourBackLink.js')).href);
  const town = JSON.parse(JSON.stringify(fx.birthOnTheButtonsRoad(fx.forgeConfigFor('town'), seed)));
  const village = await makeSettlement(TREE);
  const entry = { id: 'proof-save-1', name: town.name, tier: town.tier, settlement: { ...town, neighborRelationship: { name: village.name, tier: village.tier, relationshipType: 'trade_partner' } } };
  return buildNeighbourBackLink(entry, [{ id: 'proof-save-2', name: village.name, tier: village.tier, settlement: village }])?.settlement || town;
}

/** Per kind: the words typed for it, its tab's group heading, and where its page draws it. */
const KINDS = [
  { kind: 'service', tab: 'Services', page: '[data-testid="service-row"]', body: '.lk-entry__desc',
    query: (t) => Object.values(t.availableServices || {}).flat().map((s) => (typeof s === 'string' ? s : s?.name)).find(Boolean) },
  { kind: 'neighbour', tab: 'Relationships', page: '.lk-relationships-neighbour', body: '.lk-relationships-detail',
    query: (t) => (t.neighbourNetwork || []).map((n) => n?.neighbourName || n?.name).find(Boolean) },
  { kind: 'tie', tab: 'Relationships', page: '.lk-relationships-tie', body: '.lk-relationships-roles',
    query: (t) => (t.relationships || []).map((r) => r?.npc1Name).find(Boolean) },
  { kind: 'conflict', tab: 'Relationships', page: '.lk-relationships-conflict', body: '.lk-entry__desc',
    query: (t) => (t.conflicts || []).map((c) => c?.parties?.[0]).find((p) => typeof p === 'string' && p) },
  { kind: 'faction', tab: 'Power', page: '.lk-power-roster .lk-power-at', body: '.lk-power-members',
    query: (t) => (t.powerStructure?.factions || []).map((p) => p?.faction || p?.name).find((n) => typeof n === 'string' && n) },
  { kind: 'resource', tab: 'Resources', page: '.lk-secfold:has(#resources-exploitation) .lk-secfold__body > .lk-entry', body: '.lk-entry__desc',
    query: (t) => { const ex = t.resourceAnalysis?.exploitation || {}; return [...(ex.unexploited || []), ...(ex.partiallyExploited || []), ...(ex.fullyExploited || [])].map((c) => c?.rawResource).find(Boolean); } },
  // (S3) a word that finds more than one of each, so that the hairline between results is read for these kinds too
  { kind: 'institution', tab: 'Institutions', page: '.lk-houses-page .lk-houses-at', body: '.lk-entry__desc',
    query: (t) => mostShared((t.institutions || []).map((i) => i?.name)) },
  { kind: 'npc', tab: 'NPCs', page: '.lk-people-page section.lk-people-person', body: '.lk-entry__lead',
    query: (t) => mostShared((t.npcs || []).map((n) => n?.name)) },
];

/** The first word that begins at least two of the names (a word of three letters or more), else the first name. */
function mostShared(names) {
  const words = names.filter((n) => typeof n === 'string').flatMap((n) => n.split(/\s+/).filter((w) => /^[A-Za-z]{3,}$/.test(w)));
  return words.find((w) => names.filter((n) => typeof n === 'string' && n.split(/\s+/).includes(w)).length >= 2) || names.find(Boolean);
}

/** The computed look of one entry (its root `.lk-entry`), its holder's ground, and its place in its list. */
function lookOf(root, { body, list }) {
  const entry = root.matches('.lk-entry') ? root : root.querySelector('.lk-entry');
  const cs = (el) => (el ? getComputedStyle(el) : null);
  const e = cs(entry);
  const side = (s) => `${e[`border${s}Width`]} ${e[`border${s}Style`]} ${e[`border${s}Color`]}`;
  const name = cs(entry.querySelector('.lk-entry__name'));
  const text = cs(entry.querySelector(body));
  const held = entry.parentElement?.classList;
  const holder = held?.contains('lk-services-at') || held?.contains('lk-houses-at') ? entry.parentElement : entry.closest('.lk-power-at');
  const item = list === 'result' ? entry.closest('[data-search-object]') : (holder || entry);
  const prev = item.previousElementSibling;
  const afterOne = list === 'result' ? !!prev?.matches('[data-search-object]') : !!prev?.matches('.lk-entry, .lk-services-at, .lk-power-at, .lk-houses-at');
  // a power's hairline is its row's (`.lk-power-at`), the entry's own top border on every other kind
  const ruled = holder?.classList.contains('lk-power-at') ? cs(holder) : e;
  return {
    ground: e.backgroundColor, holderGround: holder ? cs(holder).backgroundColor : null,
    right: side('Right'), bottom: side('Bottom'), left: side('Left'), top: `${ruled.borderTopWidth} ${ruled.borderTopStyle} ${ruled.borderTopColor}`,
    afterOne,
    nameSize: name?.fontSize ?? null, nameFace: name?.fontFamily ?? null, bodySize: text?.fontSize ?? null, bodyFace: text?.fontFamily ?? null,
  };
}

for (const width of [1440, 390]) {
  test(`at ${width}: each found thing carries its own page's look`, async ({ browser }) => {
    test.setTimeout(240_000);
    const phone = width < 600;
    const town = await makeTown();
    let hairlines = 0;
    for (const k of KINDS) {
      const ctx = await browser.newContext({ viewport: { width, height: phone ? 844 : 900 }, deviceScaleFactor: 1, reducedMotion: 'reduce', isMobile: phone, hasTouch: phone });
      const page = await ctx.newPage();
      await page.context().clock.setFixedTime(new Date('2026-12-01T12:00:00Z'));
      await page.addInitScript(stillInit, { seed: seedOf(`search-look@${width}`), storage: { settlement_mock_auth: JSON.stringify(AUTH.free), dnd_settlement_saves: JSON.stringify([saveRecord(town)]) } });
      await page.goto('/settlements/proof-save-1', { waitUntil: 'load', timeout: 45_000 });
      await settle(page);
      const field = page.getByRole('searchbox', { name: 'Search this dossier' });
      await field.waitFor({ timeout: 30_000 });
      const query = k.kind === 'resource' ? String(k.query(town)).replace(/_/g, ' ') : k.query(town);
      expect(query, `${k.kind}: the town holds one`).toBeTruthy();
      await field.fill(query);
      const results = page.locator('.lk-chrome-results');
      await results.waitFor({ timeout: 30_000 });
      const all = results.locator(`[data-search-object="${k.kind}"]`);
      await expect(all.first(), `${k.kind}: found by "${query}"`).toBeVisible();
      const found = all.last();
      const nameText = (await found.locator('.lk-entry__name').first().textContent()).trim();
      const result = await found.evaluate(lookOf, { body: k.body, list: 'result' });
      // its own page, by the group's heading (which ends the search and opens the tab)
      await results.getByRole('button', { name: k.tab, exact: true }).first().click();
      await expect(results).toHaveCount(0);
      const entries = page.locator(k.page);
      await expect(entries.first(), `${k.kind}: the page draws it`).toBeVisible({ timeout: 30_000 });
      const own = entries.filter({ has: page.locator('.lk-entry__name', { hasText: nameText }) }).first();
      await expect(own, `${k.kind}: "${nameText}" on its page`).toHaveCount(1);
      const onPage = await own.evaluate(lookOf, { body: k.body, list: 'page' });
      const { top: resultTop, afterOne: resultAfter, ...resultRest } = result;
      const { top: _pt, afterOne: _pa, ...pageRest } = onPage;
      expect(resultRest, `${k.kind}: ground, sides and type`).toEqual(pageRest);
      if (resultAfter) {
        // the hairline between entries: against an entry of the page that follows another entry of the same list
        const ruled = await entries.evaluateAll((els) => els.findIndex((el) => {
          const item = el.parentElement?.classList.contains('lk-services-at') ? el.parentElement : el;
          return !!item.previousElementSibling?.matches('.lk-entry, .lk-services-at, .lk-power-at, .lk-houses-at');
        }));
        expect(ruled, `${k.kind}: the page lists an entry after another`).toBeGreaterThanOrEqual(0);
        const same = await entries.nth(ruled).evaluate(lookOf, { body: k.body, list: 'page' });
        expect(resultTop, `${k.kind}: the hairline between entries`).toBe(same.top);
        hairlines += 1;
      }
      await ctx.close();
    }
    expect(hairlines, 'the hairline between results is read for at least two kinds').toBeGreaterThanOrEqual(2);
  });
}

/** (S3) A PERSON DRAWN BY THE NAME ALONE: the players' link (the shared page as the Gallery serves it), its town handed two
 *  people who share a word, each by the name alone (as a closed card is sent); the word finds both, and the later one is read
 *  against the later one on the People page (its hairline with it).
 *  RE-KEYED 2026-12-23 (RUN 25): search-look-8 to search-look-1, for these two cases alone. The results stand in the record's order and the People page A
 *  to Z; since the houses of a place were tuned (3d53e4737e) the later of -8's two is the first of its page, and a first entry has no hairline. -1 is the
 *  lowest of the family whose two who share a word stand in one order in both. */
for (const width of [1440, 390]) {
  test(`at ${width}: a person drawn by the name alone carries its page's look`, async ({ browser }) => {
    test.setTimeout(120_000);
    const phone = width < 600;
    const town = await makeTown('search-look-1');
    const word = mostShared((town.npcs || []).map((n) => n?.name));
    const cut = (town.npcs || []).filter((n) => typeof n?.name === 'string' && n.name.split(/\s+/).includes(word)).slice(0, 2);
    expect(cut.length, `two people share "${word}"`).toBe(2);
    expect(cut.map((n) => n.name).sort((a, b) => a.localeCompare(b, 'en')), 'premise: the later of the two is the later by name').toEqual(cut.map((n) => n.name));
    town.npcs = town.npcs.map((n) => (cut.includes(n) ? { id: n.id, name: n.name } : n));
    const ctx = await browser.newContext({ viewport: { width, height: phone ? 844 : 900 }, deviceScaleFactor: 1, reducedMotion: 'reduce', isMobile: phone, hasTouch: phone });
    const page = await ctx.newPage();
    await prepare(page, { server: 'configured' }, town, `search-name-alone@${width}`);
    await page.goto(`${CONFIGURED_URL}/gallery/party-dunham`, { waitUntil: 'load', timeout: 45_000 });
    await settle(page);
    const field = page.getByRole('searchbox', { name: 'Search this dossier' });
    await field.waitFor({ timeout: 30_000 });
    await field.fill(word);
    const results = page.locator('.lk-chrome-results');
    await results.waitFor({ timeout: 30_000 });
    const alone = results.locator('[data-search-object="npc"] > section.lk-people-person:not(:has(> .lk-fold))');
    await expect(alone, `both found by "${word}", each by the name alone`).toHaveCount(2);
    const found = alone.last();
    const nameText = (await found.locator('.lk-entry__name').textContent()).trim();
    const result = await found.evaluate(lookOf, { body: '.lk-entry__lead', list: 'result' });
    await results.getByRole('button', { name: 'NPCs', exact: true }).first().click();
    await expect(results).toHaveCount(0);
    const entries = page.locator('.lk-people-page section.lk-people-person:not(:has(> .lk-fold))');
    await expect(entries, 'the page draws both by the name alone').toHaveCount(2, { timeout: 30_000 });
    const own = entries.filter({ has: page.locator('.lk-entry__name', { hasText: nameText }) });
    await expect(own, `"${nameText}" on its page`).toHaveCount(1);
    const onPage = await own.evaluate(lookOf, { body: '.lk-entry__lead', list: 'page' });
    expect(result.afterOne && onPage.afterOne, 'each follows another of its list').toBe(true);
    expect(result, 'ground, sides, the hairline and type').toEqual(onPage);
    await ctx.close();
  });
}
