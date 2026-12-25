/**
 * e2e/visit-samples.spec.js: EVERY "VISIT" BUTTON OF THE THREE SAMPLE SETTLEMENTS, PRESSED (the owner, 2026-12-25).
 *
 * Each button opens the sample's own settlement, the same for everybody, and saves nothing. The settlements are forged by the real function
 * (e2e/support/engineServer.mjs), as the released site forges them. At 1440 by 900 and at 390 by 844, signed out and signed in (the mock sign-in).
 * A press is measured by the settlement that then stands in the store: its seed, its name, its population and its people. One sample has one
 * answer, held across every page, both widths and both readers. Without an account Black Crag asks for the sign-in and opens nothing.
 * The home page holds the buttons at a desk alone: on a phone it ends with its first screen (home/LandingBelowFold.jsx is not drawn there).
 */
import { expect, test } from '@playwright/test';
import { AUTH } from './support/pageProof.js';
import { waitForDossier } from './support/dossierHead.js';

const SEED = { Cnocby: 'lf-033', Mossgate: 'mossgate-004', 'Black Crag': 'blackcrag-045' };
const KIND = { Cnocby: 'village', Mossgate: 'town', 'Black Crag': 'city' };
const SAMPLES = Object.keys(SEED);
/** [the page, its address, the buttons it holds in their order, whether a phone draws them] */
const PAGES = [
  ['the home page', '/home', ['Cnocby', ...SAMPLES], false],
  ['Forge', '/forge', SAMPLES, true],
  ['About', '/about', ['Cnocby', 'Cnocby'], true],
  ['the empty Library', '/settlements', SAMPLES, true],
];
const WIDTHS = [{ width: 1440, height: 900 }, { width: 390, height: 844 }];

/** What a press opened, and the rows saved. */
const standing = (page) => page.evaluate(async () => {
  const { useStore } = await import('/src/store/index.js');
  const s = useStore.getState().settlement;
  return { town: s && { seed: s._seed, name: s.name, tier: s.tier, population: s.population, people: (s.npcs || []).map((p) => p.name) },
    active: useStore.getState().activeSaveId, rows: JSON.parse(localStorage.getItem('dnd_settlement_saves') || '[]').length };
});

/** The page's own buttons of the samples, all drawn (the home page draws its cards as they are reached). */
async function buttonsOf(page, count) {
  const all = page.locator('main').getByRole('button', { name: /^(Visit|Sign in to visit) (Cnocby|Mossgate|Black Crag)$/ });
  await expect(async () => {
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    expect(await all.count()).toBe(count);
  }).toPass({ timeout: 45_000 });
  return all;
}

for (const viewport of WIDTHS) {
  for (const who of ['signed out', 'signed in']) {
    for (const [where, path, names, onPhone] of PAGES) {
      if (viewport.width < 500 && !onPhone) continue;
      test(`${viewport.width} by ${viewport.height}, ${who}, ${where}: every button opens its own settlement`, async ({ browser, baseURL }) => {
        test.setTimeout(240_000);
        for (let i = 0; i < names.length; i += 1) {
          // a browser of its own for each press: Forge shows the settlement that stands there, and no cards, once one has been visited
          const context = await browser.newContext({ viewport, baseURL });
          const page = await context.newPage();
          if (who === 'signed in') await page.addInitScript((auth) => { localStorage.setItem('settlement_mock_auth', JSON.stringify(auth)); }, AUTH.free);
          await page.goto(path);
          const button = (await buttonsOf(page, names.length)).nth(i);
          const refused = names[i] === 'Black Crag' && who === 'signed out';
          await expect(button).toHaveText(`${refused ? 'Sign in to visit' : 'Visit'} ${names[i]}`);
          const before = (await standing(page)).town;
          await button.click();
          if (refused) {
            await expect(page.getByRole('dialog').or(page.getByRole('heading', { name: /sign in|create account/i })).first()).toBeVisible();
            expect((await standing(page)).town).toEqual(before);
            console.log(`${viewport.width} | ${who} | ${where} | ${names[i]} | the sign-in opens, no settlement`);
            await context.close();
            continue;
          }
          await expect.poll(async () => (await standing(page)).town?.seed, { timeout: 60_000 }).toBe(SEED[names[i]]);
          await expect(page).toHaveURL(/\/forge/);
          await waitForDossier(page, { kind: KIND[names[i]], timeout: 45_000 });
          const { town, active, rows } = await standing(page);
          expect([town.name, town.tier]).toEqual([names[i], KIND[names[i]]]);
          expect([active, rows], 'a visit saves nothing').toEqual([null, 0]);
          console.log(`${viewport.width} | ${who} | ${where} | ${names[i]} | ${town.name}, ${town.tier}, ${town.population} people, ${town.people.slice(0, 2).join(' and ')}, ${town.people.length} named`);
          await context.close();
        }
      });
    }
  }
}
