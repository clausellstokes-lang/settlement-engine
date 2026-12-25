/**
 * AT A PHONE'S WIDTH A TOWN IS READ AND NOT CHANGED (PHONE VIEW 1; the owner's order of 2026-12-20, AA-9 point 2, and the
 * chair's ruling of 06:32 UTC on M-VIEW). A phone's width is `(max-width: 600px)`, the width the sheets turn at.
 *
 * THE RULE THIS CASE HOLDS, by a list AND by a general rule that also catches a control built later: at 390 by 844, on every tab
 * and second-row tab of the maker's own saved town (a paid maker, the sample town of e2e/support/pageProof.js), with every fold
 * open, NO control is drawn that changes the town or what readers see of it:
 *   - THE LIST: the eye, the secret's eye, the quill, the plus (`data-town-add`), the town's renaming;
 *   - THE GENERAL RULE: no element that carries the adding hook `[data-town-add]` (wherever it is drawn: on a page or among the
 *     bookmark's actions), no mark of the edit kit (`button.ek-mark`), no adding or editing page (`[data-town-page]`,
 *     `[data-edit-kit-page]`), and no button, link, menu item, switch, box or radio whose spoken name starts with a word that
 *     changes a town (CHANGING below), "Reroll" and a die's "Roll" among them.
 * THE READING STAYS WHOLE: on every tab the headings and paragraphs at 390 are those at 601, word for word apart from the
 * controls' own names; no tab leaves.
 * THE TABLET AND THE DESK DO NOT CHANGE: at 601 and at 1440 the eye, the secret's eye, the quill, the plus and the renaming are
 * drawn on the tabs that drew them.
 * THE FRESH TOWN: a paid maker's town just forged draws no roll ("Regenerate NPCs", "Regenerate history") at 390; at 601 and at 1440
 * it draws them until it is saved, and none once it is. (The pin is drawn on no page of the base: the draft hands no `saveId`.) The one button that forges and "Save to Library" stay at every width.
 * WHAT IS DRAWN, NEVER WHAT IS ALLOWED: this case reads the page alone.
 */
import { test, expect } from '@playwright/test';
import { makeSettlement, prepare, settle } from './support/pageProof.js';
import { standsOnCreate } from './support/savedOnCreate.js';

const TREE = process.cwd();
const PHONE = { width: 390, height: 844 };
const TABLET_EDGE = { width: 601, height: 900 };
const DESK = { width: 1440, height: 900 };

/** The words a changing control's spoken name starts with. */
export const CHANGING = /^(Edit|Hide|Show|Hidden from readers|Add|Reroll|Roll|Regenerate|Pin|Pinned|Unpin|Rename|Remove|Delete|Mark Canon|Canonize|Reset|Revert|Stop|Share|Update|New link|Make new link|Apply|Take a snapshot|Restore|Move|Record|Import|Discard|Commit)\b/;
/**
 * LET OFF BY NAME (the chair's ruling of 07:51 UTC on 2026-12-20): a control stays at a phone's width if it takes back what others
 * can see, so the end of a share stays where it stood (the Sharing page's Actions, a locked town's card).
 * RE-AIMED (6cc78bf585, the owner's order of 2026-12-22): "Hide marks" stands on a phone too: it puts the signs away from the maker's
 * own view on this device, and changes neither the town nor what readers see of it.
 */
export const LET_OFF_BY_NAME = ['Stop sharing', 'Hide marks'];
/**
 * THE TABS LET OFF AT 390 (the chair's ruling of 06:52 UTC on 2026-12-20): on this base the Crisis page of a town with no crisis
 * holds the plus alone, its tab listed by the plus's own reading, so with Edit mode drawn off the tab leaves. Each tab named here
 * must print no word a person reads at 601 AND be absent at 390; the list equals exactly what is absent. FOR THE MERGER: when the
 * town lane lists the Crisis page for the maker at every width with its one line, this list becomes empty (signed by the chair).
 */
export const LET_OFF_AT_390 = [];
/** A LINE THAT SPEAKS OF A CONTROL A PHONE DOES NOT DRAW leaves with it (f84329c77a, rows 1156 to 1181): the Versions page's word on taking a snapshot. */
const OF_A_LEVER = ['P Saving takes no snapshot, so take one before you add to the settlement. The newest 50 are kept.'];
/** A PAGE THAT READS ITS OWN WAY ON A PHONE (25eac057e3, row 196): the Sharing page of a settlement nobody can see says so and no more. */
const ITS_OWN_AT_390 = { 'Community / Sharing': ['P This settlement is not shared. To share it, use a tablet or larger screen.'] };
const CONTROL = /^\s*- (button|link|menuitem|switch|checkbox|radio)\s+"([^"]*)"/;

async function savedTown(page, vp) {
  const st = await makeSettlement(TREE);
  await page.setViewportSize(vp);
  await prepare(page, { who: 'paid', seed: ['save'] }, st, 'phone-reads');
  await page.goto('/settlements/proof-save-1');
  await expect(page.locator('[role="tabpanel"]')).toBeVisible({ timeout: 30_000 });
  await settle(page);
}

/** The chosen tab's own page is drawn, its words come and at rest (a page is loaded at its first opening, which a fixed wait can miss). */
async function arrived(page) {
  const words = () => page.evaluate(() => {
    const tabs = [...document.querySelectorAll('[role="tablist"][aria-label="Dossier pages"] [role="tab"][aria-selected="true"]')];
    const tab = tabs[0] || document.querySelector('[role="tablist"][aria-label="Dossier sections"] [role="tab"][aria-selected="true"]');
    const panel = document.getElementById(String(tab?.id).replace(/^sf-tab-/, 'sf-panel-'));
    return document.querySelector('[data-sf-route-loading]') ? '' : (panel?.innerText || '').trim();
  });
  let last = null;
  await expect.poll(async () => { const now = await words(); const still = now !== '' && now === last; last = now; return still; },
    { message: 'the page is drawn and at rest', timeout: 20_000, intervals: [300] }).toBe(true);
}

/** Every tab and second-row tab, every fold open: fn(name, snapshot). */
async function walk(page, fn) {
  const sections = await page.getByRole('tablist', { name: 'Dossier sections' }).getByRole('tab').allTextContents();
  expect(sections.length, 'positive control: the sections are listed').toBeGreaterThan(3);
  for (const sec of sections) {
    await page.getByRole('tablist', { name: 'Dossier sections' }).getByRole('tab', { name: sec, exact: true }).click();
    await page.waitForTimeout(250);
    const tabs = await page.getByRole('tablist', { name: 'Dossier pages' }).getByRole('tab').allTextContents().catch(() => []);
    for (const tab of (tabs.length ? tabs : [null])) {
      if (tab) await page.getByRole('tablist', { name: 'Dossier pages' }).getByRole('tab', { name: tab, exact: true }).click();
      await arrived(page);
      await page.evaluate(() => { for (const d of document.querySelectorAll('details')) d.open = true; });
      await page.waitForTimeout(120);
      const read = await page.evaluate(() => Array.from(document.querySelectorAll('main :is(h1, h2, h3, h4, h5, h6, p)'))
        .filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; })
        .map((e) => { const c = e.cloneNode(true); c.querySelectorAll('button, [role="button"], svg').forEach((x) => x.remove()); return `${e.tagName} ${c.textContent.replace(/\s+/g, ' ').trim()}`; }));
      await fn(`${sec} / ${tab || sec}`, await page.locator('body').ariaSnapshot(), read);
    }
  }
}

/** The changing controls drawn: by the general rule's marks and by name. */
async function changing(page, snap) {
  const marks = await page.locator('[data-town-add], button.ek-mark, [data-town-page], [data-edit-kit-page]').evaluateAll(
    (els) => els.filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; })
      .map((e) => e.getAttribute('data-town-add') ? `data-town-add=${e.getAttribute('data-town-add')}` : (e.getAttribute('aria-label') || e.className)));
  const named = snap.split('\n').map((l) => CONTROL.exec(l)).filter(Boolean).map((m) => m[2]).filter((n) => CHANGING.test(n) && !LET_OFF_BY_NAME.includes(n));
  return [...marks, ...named];
}

test.describe('at a phone\'s width a saved town is read and not changed', () => {
  test.setTimeout(240_000);

  test('at 390 no tab draws a changing control, and the reading equals 601\'s', async ({ page }) => {
    await savedTown(page, TABLET_EDGE);
    const wide = new Map();
    const wordless = new Set();
    const names = new Set();
    await walk(page, async (tab, snap, read) => {
      wide.set(tab, read);
      const said = await page.locator('[role="tabpanel"]').first().innerText().catch(() => '');
      if (!/[A-Za-z]/.test(said)) wordless.add(tab);
      for (const n of await changing(page, snap)) names.add(n);
    });
    expect(names.size, 'positive control: the tablet draws changing controls').toBeGreaterThan(10);
    await page.setViewportSize(PHONE); // turned without a reload: the page redraws
    await settle(page);
    const found = [];
    const listed = new Set();
    await walk(page, async (tab, snap, read) => {
      listed.add(tab);
      for (const n of await changing(page, snap)) found.push(`${tab}: ${n}`);
      const at601 = wide.get(tab);
      expect(at601, `${tab} is a tab at 601 too`).toBeTruthy();
      expect(read, `${tab}: the headings and paragraphs, the controls' words apart`).toEqual(ITS_OWN_AT_390[tab] ?? at601.filter((l) => !OF_A_LEVER.includes(l)));
    });
    const absent = [...wide.keys()].filter((t) => !listed.has(t));
    expect(absent, 'no tab leaves but those let off').toEqual(LET_OFF_AT_390);
    for (const t of LET_OFF_AT_390) expect(wordless.has(t), `${t} prints no word at 601`).toBe(true);
    expect(found, 'changing controls at 390').toEqual([]);
  });

  for (const vp of [TABLET_EDGE, DESK]) {
    test(`at ${vp.width} the eye, the secret's eye, the quill, the plus and the renaming are drawn`, async ({ page }) => {
      await savedTown(page, vp);
      const seen = { eye: 0, secret: 0, quill: 0, plus: 0, rename: 0 };
      await walk(page, async (_tab, snap) => {
        for (const n of await changing(page, snap)) {
          if (/^data-town-add=/.test(n)) seen.plus += 1;
          // RE-AIMED (3b20eb2712, the curled apostrophe; the renaming names its town): old, "'s secret" and "Rename settlement"
          else if (/\u2019s secret$/.test(n)) seen.secret += 1;
          else if (/^Rename (?!settlement$)\S/.test(n)) seen.rename += 1;
          // "Hide marks" (6cc78bf585) is the marks' own line, no part's eye
          else if (/^(Hide|Show) (?!marks$)/.test(n)) seen.eye += 1;
          else if (/^Edit /.test(n)) seen.quill += 1;
        }
      });
      for (const [k, v] of Object.entries(seen)) expect(v, `${k} drawn at ${vp.width}`).toBeGreaterThan(0);
    });
  }
});

test.describe('at a phone\'s width a fresh town is not rolled again', () => {
  test.setTimeout(120_000);
  for (const vp of [PHONE, TABLET_EDGE, DESK]) {
    test(`a paid maker's fresh town at ${vp.width}`, async ({ page }) => {
      const st = await makeSettlement(TREE);
      await page.setViewportSize(vp);
      await prepare(page, { who: 'paid' }, st, 'phone-reads-fresh');
      await page.goto('/create');
      await page.getByRole('button', { name: /^Forge a town/ }).click();
      await expect(page.locator('[role="tabpanel"]')).toBeVisible({ timeout: 60_000 });
      const drawn = async (sec, tab, name) => {
        await page.getByRole('tablist', { name: 'Dossier sections' }).getByRole('tab', { name: sec, exact: true }).click();
        await page.getByRole('tablist', { name: 'Dossier pages' }).getByRole('tab', { name: tab, exact: true }).click();
        await arrived(page);
        await page.evaluate(() => { for (const d of document.querySelectorAll('details')) d.open = true; });
        return page.getByRole('button', { name, exact: true }).count();
      };
      // RE-AIMED (FIX 1): the rolls are the die, spoken "Regenerate NPCs" and "Regenerate history" (the owner's order of 03:29
      // UTC on 2026-12-20; d50802d308, townPages/DieMark.jsx). Was: "Reroll" and "Regenerate".
      const rolls = async () => (await drawn('World', 'NPCs', 'Regenerate NPCs')) + (await drawn('World', 'History', 'Regenerate history'));
      expect(await rolls(), `the rolls of an unsaved town at ${vp.width}`).toBe(vp.width <= 600 ? 0 : 2);
      // "Save to Library" stays at every width.
      // RE-AIMED (fad1f6f10a, MEND 2 (G)): old, the rolls read after the save as before it; new, once saved a town draws none at any width
      const more = page.locator('.lk-dr-row__more[data-part="actions"]');
      if (await more.isVisible() && !(await more.evaluate((d) => d.open))) await more.locator('summary').click();
      await page.locator('.lk-dr__verbs--draft').filter({ visible: true }).getByRole('button', { name: /^Save to Library$/ }).click();
      await expect(standsOnCreate(page), 'saved: its own page stands on Create').toBeVisible({ timeout: 15_000 });
      expect(await rolls(), 'no roll once the town is saved').toBe(0);
    });
  }
});
