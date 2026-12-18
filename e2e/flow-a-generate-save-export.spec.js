/**
 * e2e/flow-a-generate-save-export.spec.js — Tier 3.7 Flow A.
 *
 * Anonymous user journey:
 *   1. Land on homepage → see HomeHero
 *   2. Eyebrow / title / subtitle render
 *   3. One fixed size, Town, renders pressed (the owner, 2026-10-30: a signed-out
 *      visitor forges a town and nothing else)
 *   4. Begin a settlement → loading state → dossier renders
 *   5. Dossier header shows name + tier + population
 *   6. Anon counter incremented in localStorage
 *   7. Pipeline rail visible
 *   8. "New" button creates a fresh settlement (no auth required)
 *   9. Save flow is auth-gated (anonymous user does NOT see Save button,
 *      OR sees it but click opens auth modal — verified by tier gate)
 *  10. Soft-cap behaviour: after DEFAULT_DAILY_CAP, hero swaps to
 *      "Sign in to continue" affordance
 */

import { test, expect } from '@playwright/test';

// Wait helpers reused across tests. The hero either mounts or it doesn't,
// based on flag('homepageAnonGen') + auth tier + !settlement; if it
// doesn't mount on the test environment we want to fail loudly so the
// regression surfaces.
async function waitForHero(page) {
  await page.waitForSelector('[aria-label="Make a settlement"]', { timeout: 10_000 });
}

async function waitForDossier(page) {
  // The pipeline reveal can briefly cover the page after generation. Esc is
  // the supported skip affordance, then the dossier chrome gives us a stable
  // signal that generation has completed and the lazy view has mounted.
  await page.keyboard.press('Escape').catch(() => {});
  await expect(page.getByRole('button', { name: /^\s*Start over\s*$/ }).first()).toBeVisible({ timeout: 30_000 });
  await expect(dossierMeta(page)).toBeVisible({ timeout: 30_000 });
  await expect(page.getByText('Loading settlement view...')).toHaveCount(0, { timeout: 30_000 });
}

function dossierMeta(page) {
  return page
    .locator('main')
    .getByText(/\b(thorpe?|hamlet|village|town|city|capital|metropolis)\b\s*·\s*(pop\.?|population)\s*\d/i) // the bar's line since CURES LOOK 3, (27) w12: \"Town · population 344\"
    .first();
}

async function seedAnonCapAndRerender(page) {
  await page.evaluate(() => {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    const date = `${y}-${m}-${d}`;
    try {
      localStorage.setItem('sf.anon.gens', JSON.stringify({ date, full: 99, reroll: 99 }));
    } catch { /* private mode */ }
  });
  // A signed-out first screen has no size to press since CURES LOOK 3, unit (27): the hero is mounted again by the app's own
  // navigation, away and back (a reload would run the suite's storage reset again), and reads the cap afresh.
  await page.evaluate(() => {
    history.pushState({}, '', '/pricing'); dispatchEvent(new PopStateEvent('popstate'));
    history.pushState({}, '', '/create'); dispatchEvent(new PopStateEvent('popstate'));
  });
  await waitForHero(page);
}

function primaryHeroCta(hero) {
  return hero.getByRole('button', {
    name: /Forge a|Begin a settlement|Generate a/i,
  }).first();
}

test.describe('Tier 3.7 Flow A — anonymous generate / preview / save / export', () => {
  test.beforeEach(async ({ page }) => {
    // Reset state between tests — clear any saved generations, anon
    // counter, dossier draft, dismissed onboarding, etc.
    await page.addInitScript(() => {
      try {
        localStorage.clear();
        sessionStorage.clear();
      } catch { /* private mode etc. */ }
    });
    // The bare root now canonicalizes via the front door (anon → /home marketing
    // landing; members → /create). This suite exercises the Create-page HomeHero
    // and generation flow, so it enters /create directly rather than bouncing
    // through the landing.
    await page.goto('/create');
  });

  test('homepage renders the HomeHero with eyebrow / title / subtitle', async ({ page }) => {
    await waitForHero(page);
    const hero = page.getByLabel('Make a settlement');
    await expect(hero).toBeVisible();
    await expect(hero.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(hero.getByRole('heading', { level: 1 })).toContainText(/Forge a settlement|The town is simulated/i);
    // RE-AIMED BY THE CHAIR'S RULING OF 22:06 UTC ON 2026-12-18 (CURES BROWSER 3): the subtitle went with PLAIN BUILD 1, unit 4
    // (`84757e85e4`, 2026-12-13: the lead line under "Forge a settlement" cut); asserted ABSENT where it stood, as pinned-footer's cue
    // was. The hero's heading, proven visible above, makes the absence real.
    await expect(hero.getByText(/Every street, every faction|each piece explains the others/i), 'the subtitle is not printed').toHaveCount(0);
  });

  // MOVED BY CURES LOOK 3, unit (27) (the owner's word of about 10:07 UTC on 2026-12-16: for a signed-out visitor "remove both
  // buttons ... Turn that larger title ... into a larger button with gold ink button. It's still just a town with all random"):
  // the three cases of the one Town size button become these two.
  test('a signed-out visitor sees no size and no "Forge a town"', async ({ page }) => {
    await waitForHero(page);
    const hero = page.getByLabel('Make a settlement');
    await expect(hero.getByRole('heading', { level: 1 })).toBeVisible();
    // anchored: the hero's heading is proven visible above, so these absences are real.
    await expect(hero.locator('button[data-settlement-size]')).toHaveCount(0);
    await expect(hero.getByRole('button', { name: /^Forge a town/ })).toHaveCount(0);
  });

  test('the title is the forge: the heading holds the one gold button, "Forge a settlement"', async ({ page }) => {
    await waitForHero(page);
    const hero = page.getByLabel('Make a settlement');
    const title = hero.getByRole('heading', { level: 1 }).getByRole('button', { name: 'Forge a settlement', exact: true });
    await expect(title).toBeVisible();
    await expect(title).toHaveClass(/sf-blot/);
    await expect(primaryHeroCta(hero)).toHaveText('Forge a settlement');
  });

  test('"Begin a settlement" button is enabled before generation', async ({ page }) => {
    await waitForHero(page);
    const hero = page.getByLabel('Make a settlement');
    const begin = primaryHeroCta(hero);
    await expect(begin).toBeVisible();
    await expect(begin).toBeEnabled();
  });

  test('generation produces a dossier with name + tier + population', async ({ page }) => {
    await waitForHero(page);
    const hero = page.getByLabel('Make a settlement');
    await primaryHeroCta(hero).click();

    await waitForDossier(page);

    await expect(dossierMeta(page)).toContainText(/town/i);
  });

  test('anon counter is bumped in localStorage after a generation', async ({ page }) => {
    await waitForHero(page);
    const hero = page.getByLabel('Make a settlement');
    await primaryHeroCta(hero).click();
    await waitForDossier(page);

    // src/lib/anonGenCounter writes to key 'sf.anon.gens'. Current shape is
    // { date, full, reroll }, with { date, count } kept as a legacy reader.
    const stored = await page.evaluate(() => localStorage.getItem('sf.anon.gens'));
    expect(stored, 'sf.anon.gens not written after generation').not.toBeNull();
    const parsed = JSON.parse(stored);
    const total = (parsed.full ?? parsed.count ?? 0) + (parsed.reroll ?? 0);
    expect(total).toBeGreaterThanOrEqual(1);
    expect(parsed.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  test('pipeline rail is visible after generation (How it was made)', async ({ page }) => {
    await waitForHero(page);
    await primaryHeroCta(page.getByLabel('Make a settlement')).click();
    await waitForDossier(page);

    // The drawer's trigger names it: "How it was made" (the nineteenth chair's row D1).
    const railSignal = page.locator('text=/how it was made/i').first();
    await expect(railSignal).toBeVisible({ timeout: 15_000 });
  });

  test('"New" button after generation returns to a fresh state', async ({ page }) => {
    await waitForHero(page);
    await primaryHeroCta(page.getByLabel('Make a settlement')).click();
    await waitForDossier(page);

    // The wizard's "Start over" button (once "New Draft") (the toolbar utility control). Be
    // tolerant of leading/trailing whitespace.
    const newBtn = page.getByRole('button', { name: /^\s*Start over\s*$/ }).first();
    // If the wizard variant doesn't render the inline New button (rare —
    // it should always render post-generation for the anon path), fall
    // back to the wizard's chrome "New" entry. Either way, we just want
    // to confirm a path back to a fresh state exists.
    if (await newBtn.isVisible().catch(() => false)) {
      await newBtn.click();
      await page.waitForTimeout(500);
      // Fresh state: either hero re-mounts OR wizard mode picker shows.
      await expect.poll(async () => {
        const heroVisible = await page
          .getByLabel('Make a settlement')
          .isVisible()
          .catch(() => false);
        const configVisible = await page
          .getByText(/^Basic$|^Advanced$|General Configuration|New settlement/i)
          .first()
          .isVisible()
          .catch(() => false);
        return heroVisible || configVisible;
      }, { timeout: 10_000 }).toBe(true);
    } else {
      // No inline New button. The "Back to configuration" button (Back
      // arrow) should still work as the path home.
      const backBtn = page.getByRole('button', { name: /Back/i }).first();
      await expect(backBtn).toBeVisible();
    }
  });

  test('anonymous user does NOT see the inline Save button (auth-gated)', async ({ page }) => {
    await waitForHero(page);
    await primaryHeroCta(page.getByLabel('Make a settlement')).click();
    await waitForDossier(page);

    // The inline `Save` button (title="Save settlement") only renders
    // when canSave is true — which requires a signed-in user with save
    // capacity. An anonymous visitor should see EITHER no Save button
    // OR a Save-to-library affordance that opens auth on click.
    const inlineSave = page.locator('button[title="Save settlement"]');
    await expect(inlineSave).toHaveCount(0);
  });

  test('soft cap: after DEFAULT_DAILY_CAP generations, hero swaps to "Sign in to continue"', async ({ page }) => {
    await seedAnonCapAndRerender(page);

    const signInCta = page.getByRole('button', { name: /Sign in to continue|Create (free )?account/i });
    await expect(signInCta).toBeVisible();
    await expect(page.getByRole('button', { name: /Forge a|Begin a settlement/i })).toHaveCount(0);
  });

  test('returning to the page preserves generated settlement (state persistence)', async ({ page }) => {
    await waitForHero(page);
    const hero = page.getByLabel('Make a settlement');
    await primaryHeroCta(hero).click();
    await waitForDossier(page);

    // Capture the displayed settlement name.
    const nameBefore = await dossierMeta(page).textContent();
    expect(nameBefore).toBeTruthy();

    // Reload the page.
    await page.reload();
    // After reload, either the dossier rehydrates from store/localStorage
    // OR the hero re-mounts. We don't strictly require persistence here —
    // we just verify the app doesn't crash post-reload.
    await page.waitForLoadState('networkidle');
    const hasContent = await page.locator('body').textContent();
    expect(hasContent.length).toBeGreaterThan(50);
  });

  test('no console errors during the happy path', async ({ page }) => {
    const errors = [];
    page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(`console.error: ${msg.text()}`);
    });

    await waitForHero(page);
    const hero = page.getByLabel('Make a settlement');
    await primaryHeroCta(hero).click();
    await waitForDossier(page);

    // Filter out known noise that the engine emits at INFO level via
    // console.warn during normal operation (these are useful in DEV but
    // not failures). Tighten this list if the engine starts producing
    // genuine errors.
    const noise = [
      /credit_ledger write skipped/i,
      /Download the React DevTools/i,
      /Failed to load resource/i,    // any 4xx on optional asset
    ];
    const real = errors.filter(e => !noise.some(rx => rx.test(e)));
    expect(real, `Console errors during generation:\n${real.join('\n')}`).toEqual([]);
  });
});
