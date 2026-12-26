/**
 * AT A PHONE'S WIDTH, THE PAGES THE SAVED TOWN'S SWITCH DOES NOT REACH (PHONE VIEW 1, STEP 3; the chair's ruling of 06:32 UTC on
 * 2026-12-20). A phone's width is `(max-width: 600px)`, the width the sheets turn at. Each group: not drawn at 390; drawn at 601
 * and at 1440, as before.
 *   - THE LIBRARY lists, searches, opens and deletes a town: no renaming or deleting of a campaign, no import of notes.
 *     (RE-AIMED, 2026-12-24: old, a line's "Actions" and the link "New campaign" were drawn over a phone's width; new, the menu is gone
 *     at every width, the link stands hidden by its switch, config/bookmarkLines.js, and "Visit" opens a town, on a phone too.)
 *   - THE SHARING PAGE prints what is chosen as words, under the labels the form prints: no switch, no field, no Share or Stop
 *     sharing among the bookmark's actions; "Preview as reader" stays.
 *   - THE VERSIONS PAGE is read: no naming of a version, no snapshot, no restoring.
 *     (RE-AIMED, VERSIONS, 2026-12-24: the versions stand on the server and this proof has none, so its library keeps no version and offers
 *     no lever at any width. The levers with a server, drawn at a desk and not on a phone: tests/components/versionsTab.test.jsx and
 *     tests/components/versionPreview.test.jsx.)
 *   - THE FORGE PAGE keeps the pick of a size and the one button; no Builder mode, and a designer asked for by the store draws
 *     the plain Forge page.
 *   - AN ADDING PAGE open on a tablet stays open once the window is a phone's width; none is opened there.
 * What is drawn, never what is allowed: this case reads the page alone.
 */
import { test, expect } from '@playwright/test';
import { VERSIONS } from '../src/copy/versions.js';
import { makeSettlement, prepare, settle } from './support/pageProof.js';
import { NEW_CAMPAIGN_SHOWN } from '../src/config/bookmarkLines.js';

const TREE = process.cwd();
const WIDTHS = [{ width: 390, height: 844 }, { width: 601, height: 900 }, { width: 1440, height: 900 }];
const phone = (vp) => vp.width <= 600;

async function open(page, vp, path, seed = ['save'], patch = null) {
  const st = await makeSettlement(TREE);
  await page.setViewportSize({ width: 1440, height: 900 });
  await prepare(page, { who: 'paid', seed }, st, 'phone-reads-pages');
  if (patch) await page.addInitScript(patch); // after the states are laid down
  await page.goto(path);
  await settle(page);
  return async () => { await page.setViewportSize(vp); await settle(page, { loading: true }); };
}

async function tab(page, sec, name) {
  await expect(page.locator('[role="tabpanel"]')).toBeVisible({ timeout: 30_000 });
  await page.getByRole('tablist', { name: 'Dossier sections' }).getByRole('tab', { name: sec, exact: true }).click();
  const second = page.getByRole('tablist', { name: 'Dossier pages' }).getByRole('tab', { name, exact: true });
  if (await second.count()) await second.click();
  await page.waitForTimeout(400);
  // every fold, the bookmark's Actions among them (what it unfolds follows it). RE-AIMED: but "Jump to", for the row unfolds one of its two at a time
  await page.evaluate(() => { for (const d of document.querySelectorAll('details:not(.lk-dr-row__more[data-part="sections"])')) d.open = true; });
  await page.waitForTimeout(150);
}

const count = (page, role, name) => page.getByRole(role, { name }).evaluateAll((els) => els.filter((e) => {
  const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0;
}).length);

test.describe('at a phone\'s width the pages beyond the town are read', () => {
  test.setTimeout(120_000);

  for (const vp of WIDTHS) {
    test(`the Library at ${vp.width}`, async ({ page }) => {
      // a campaign laid before any script, as an account that has one brings it
      const patch = () => {
        const held = JSON.stringify([{ id: 'camp-ravens', name: 'Ravens', createdAt: '2026-01-01T00:00:00.000Z', updatedAt: '2026-01-01T00:00:00.000Z', settlementIds: [], collapsed: false, mapState: null }]);
        for (const key of ['sf_campaigns', 'sf_campaigns:proof-paid']) if (!localStorage.getItem(key)) localStorage.setItem(key, held);
      };
      const turn = await open(page, vp, '/settlements', ['save'], patch);
      await expect(page.getByRole('button', { name: /^Rename Ravens$/ }), 'positive control: a campaign stands').toBeVisible();
      await turn();
      for (const [k, name, n] of [['Delete', /^Delete /, 1], ['the name and "Visit"', /^Visit /, 2]]) expect(await count(page, 'button', name), `${k} stays at ${vp.width}`).toBeGreaterThanOrEqual(n);
      expect(await count(page, 'button', /^Actions for /), 'no menu on a line at any width').toBe(0);
      expect(await count(page, 'button', /^New campaign$/), `"New campaign" at ${vp.width}, by its switch`).toBe(NEW_CAMPAIGN_SHOWN && !phone(vp) ? 1 : 0);
      const changing = {
        rename: await count(page, 'button', /^Rename Ravens$/),
        deleteCampaign: await count(page, 'button', /^Delete Ravens$/),
      };
      for (const [k, v] of Object.entries(changing)) expect(v, `${k} at ${vp.width}`).toBe(phone(vp) ? 0 : 1);
      if (phone(vp)) expect(await count(page, 'button', /^Import notes$/), 'no import at a phone\'s width').toBe(0);
    });

    test(`the Sharing page at ${vp.width}`, async ({ page }) => {
      const turn = await open(page, vp, '/settlements/proof-save-1');
      await tab(page, 'Community', 'Sharing');
      await turn();
      await tab(page, 'Community', 'Sharing');
      expect(await count(page, 'button', /^Preview as reader$/), 'Preview as reader stays').toBe(1);
      const switches = (await count(page, 'button', /^(Public|Private|Yes|No|On|Off|Share|Update shared page|Stop sharing|New link|Make new link)$/))
        + (await count(page, 'textbox', /^(Gallery title|Title|Summary|Description)$/))
        + (await count(page, 'button', /^Choose an image/));
      if (phone(vp)) {
        expect(switches, 'no switch and no field at a phone\'s width').toBe(0);
        // RE-AIMED (25eac057e3, row 196): old, a town nobody can see printed the way its form would begin with; new, it says that it is
        // not shared and no more. What is chosen is read as words on the shared town below. (6e3deb952b: and where it can be shared.)
        await expect(page.locator('[data-sharing-read]'), 'the page says so and no more').toHaveText('This settlement is not shared. To share it, use a tablet or larger screen.');
      } else {
        expect(switches, 'the switches and fields drawn above a phone\'s width').toBeGreaterThan(5);
      }
    });

    test(`the Versions page at ${vp.width}`, async ({ page }) => {
      const turn = await open(page, vp, '/settlements/proof-save-1');
      await tab(page, 'GM’s Tab', 'Versions');
      await turn();
      await tab(page, 'GM’s Tab', 'Versions');
      await expect(page.getByText(VERSIONS.lead), 'positive control: the page is read').toBeVisible({ timeout: 10_000 });
      await expect(page.getByText(VERSIONS.none), 'positive control: the list was read').toBeVisible({ timeout: 10_000 });
      const levers = (await count(page, 'button', /^(Take a snapshot|Preview|Restore)$/)) + (await count(page, 'textbox', /^Name$/));
      expect(levers, `the levers at ${vp.width}`).toBe(0);
    });

    test(`the Forge page at ${vp.width}`, async ({ page }) => {
      const turn = await open(page, vp, '/create', []);
      await turn();
      expect(await count(page, 'button', /^Forge a /), 'the one button stays').toBeGreaterThan(0);
      expect(await count(page, 'button', /^Builder mode$/), `Builder mode at ${vp.width}`).toBe(phone(vp) ? 0 : 1);
      // the designer asked for by the store (as a landing's sample asks it)
      await page.evaluate(() => window.__store.getState().setWizardMode('basic'));
      await page.waitForTimeout(400);
      const plain = await count(page, 'button', /^Forge a /);
      if (phone(vp)) expect(plain, 'the plain Forge page is drawn').toBeGreaterThan(0);
      else await expect(page.locator('[data-create-form]'), 'the designer is drawn above a phone\'s width').toBeVisible();
    });
  }

  for (const vp of WIDTHS) {
    test(`a shared town's Sharing page and a locked shared town's card at ${vp.width}: the share is ended from here`, async ({ page }) => {
      // two rows laid before any script: the saved town shared by its private link; a second, locked by the plan and shared
      const patch = () => {
        if (sessionStorage.getItem('__phone_share')) return;
        sessionStorage.setItem('__phone_share', '1');
        const rows = JSON.parse(localStorage.getItem('dnd_settlement_saves') || '[]');
        if (!rows[0]) return;
        rows[0].unlisted_slug = 'party-proof';
        rows.push({ ...rows[0], id: 'proof-save-2', name: 'Lockby', settlement: { ...rows[0].settlement, id: 'proof-save-2', name: 'Lockby' }, accessState: 'inactive_plan', unlisted_slug: 'party-lock' });
        localStorage.setItem('dnd_settlement_saves', JSON.stringify(rows));
      };
      const turn = await open(page, vp, '/settlements/proof-save-1', ['save'], patch);
      await tab(page, 'Community', 'Sharing');
      await turn();
      await tab(page, 'Community', 'Sharing');
      expect(await count(page, 'button', /^Stop sharing$/), '"Stop sharing" among the Actions').toBe(1);
      if (phone(vp)) {
        expect(await count(page, 'button', /^(Share|Update shared page|New link|Make new link)$/), 'no share and no new link').toBe(0);
        await expect(page.locator('[data-sharing-read] .ms-value').first(), 'what is chosen, as words').toHaveText(/^(Public|Private)$/);
      }
      await page.getByRole('button', { name: /^Stop sharing$/ }).filter({ visible: true }).first().click();
      await expect(page.getByRole('button', { name: /^Cancel$/ }).filter({ visible: true }).first(), 'the question, with its Cancel').toBeVisible();
      expect(await count(page, 'button', /^Stop sharing$/), 'the question\'s own answer').toBeGreaterThan(0);
      await page.goto('/settlements');
      await settle(page);
      const press = page.locator('[data-locked-share-stop] button');
      await expect(press, 'the locked town\'s card offers the end of its share').toHaveCount(1);
      await press.click();
      await expect(page.getByRole('button', { name: /^Cancel$/ }).filter({ visible: true }).first(), 'its question, with its Cancel').toBeVisible();
    });
  }

  test('at 390 the bookmark draws no "Actions" that holds nothing (the chair\'s word of 08:41 UTC)', async ({ page }) => {
    const turn = await open(page, { width: 390, height: 844 }, '/settlements/proof-save-1');
    await turn();
    for (const [sec, name] of [['Summary', 'Overview'], ['Summary', 'Crisis'], ['World', 'NPCs'], ['Systems', 'Institutions'], ['Systems', 'Economics']]) {
      await tab(page, sec, name);
      // RE-AIMED (2026-12-24): what it holds stands under the row, in the part it names (`aria-controls`), no longer inside its press
      const empty = await page.locator('.lk-dr-row__more[data-part="actions"]').evaluateAll((els) => els.filter((d) => {
        const r = d.getBoundingClientRect();
        if (!(r.width > 0 && r.height > 0)) return false;
        const lines = document.getElementById(d.querySelector('summary').getAttribute('aria-controls'));
        return !Array.from(lines?.querySelectorAll('button, a') ?? []).some((b) => b.getBoundingClientRect().height > 0);
      }).length);
      expect(empty, `${sec} / ${name}: an "Actions" with nothing in it`).toBe(0);
    }
  });

  test('an adding page open at 601 stays open at 390, with nothing of the town\'s own page beside it', async ({ page }) => {
    const turn = await open(page, { width: 390, height: 844 }, '/settlements/proof-save-1');
    await page.setViewportSize({ width: 601, height: 900 });
    await tab(page, 'World', 'NPCs');
    const people = page.getByTestId('card-roots').filter({ visible: true }); // what the settlement's own page prints of its people
    await expect(people.first(), 'positive control: the settlement\'s own page prints its people').toBeVisible({ timeout: 30_000 });
    // RE-AIMED at the merge with the town editor's second round (the chair's order of 08:10 UTC): the plus left the page and the
    // adding action stands in the bookmark's Actions (opened with every fold by `tab`), keeping its hook `data-town-add`
    await page.locator('[data-town-add]').filter({ visible: true }).first().click();
    await expect(page.locator('[data-town-page]'), 'positive control: the adding page is open').toBeVisible({ timeout: 10_000 });
    const kind = await page.locator('[data-town-page]').getAttribute('data-town-page');
    await turn();
    // RE-AIMED (hooks/useStaysOpen.js, 2026-12-25): old, a phone's width took the page down, with what was written in it; new, one opened wider stays
    await expect(page.locator('[data-town-page]'), 'the page that was open').toHaveAttribute('data-town-page', String(kind));
    await expect(page.locator('[data-town-page]')).toBeVisible();
    await expect(people, 'and nothing of the settlement\'s own page beside it').toHaveCount(0);
  });
});
