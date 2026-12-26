/**
 * @vitest-environment jsdom
 *
 * tests/ui/pricingPageBands.test.jsx — W-DOC: THE PRICING DRIFT CONTRACT
 * (brief §3/§6 — the wave's headline law: every rendered number derives from
 * config; a diverging constant FAILS here, not in a screenshot review).
 *
 * Contracts pinned:
 *   1. TASK-MENU WALKER: every task in SURVEYOR_AI_COSTS + the active narrative
 *      schedule renders, with its EXACT config credit cost and the anchor-rate
 *      ≈$ figure (completeness + value agreement).
 *   2. THE ANCHOR: the conversion sentence carries the starter pack's exact
 *      per-credit label from config.
 *   3. THE CHARTER ARITHMETIC: the months figure on the page equals
 *      ceil(founder / cartographer) from config; the seat cap renders.
 *   4. THE BUNDLE: band 3's lead carries SINGLE_DOSSIER.priceLabel.
 *   5. LADDER WALKER: every ENTITLEMENT_LADDER row renders in the comparison
 *      table (a new ruled entitlement cannot silently vanish from display),
 *      save the one row the sample's ruling 5 cut (pinned by name).
 *   6. NO ORPHAN TOKENS: no un-interpolated {token} survives to the DOM.
 *   7. THE RETENTION PIN: RETENTION_MONTHS matches migration 023's actual
 *      interval — the FAQ's data-longevity number can never drift from the SQL.
 *   8. COPY-SOURCE GUARD: no hand-typed money and no hand-typed fact-counts in
 *      the pricingPage copy module's strings (money/facts must interpolate).
 *   9. NO DEAD GAP MID-CARD (owner orders 2026-09-17): in every tier-row card the
 *      CTA is the last child and the card's spare height sits directly above it,
 *      either in the one growing child just before it or in the CTA's own auto
 *      top margin, so the card reads straight down and CTAs stay level. Since
 *      the plan table (2026-12-08): each plan's button alone in its cell of the
 *      action row, directly after the plans' prices.
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, cleanup } from '@testing-library/react';
import fs from 'node:fs';
import path from 'node:path';
import url from 'node:url';

beforeEach(() => { window.localStorage.clear(); window.history.replaceState({}, '', '/'); });
afterEach(() => { cleanup(); vi.unstubAllEnvs(); window.localStorage.clear(); });

// Stripe / supabase / founder-seats are network — stub them (the
// pricingPageVariant harness, verbatim).
vi.mock('../../src/lib/stripe.js', () => ({ startCheckout: vi.fn(), startCustomerPortal: vi.fn() }));
vi.mock('../../src/lib/supabase.js', () => ({ isConfigured: false, supabase: null, withTimeout: (p) => p }));
vi.mock('../../src/lib/founderSeats.js', () => ({ FOUNDER_SEAT_CAP: 30, fetchFounderSeatsRemaining: vi.fn(async () => 17) }));

const storeState = {
  auth: { tier: 'free', isFounder: false, displayName: '' },
  savedSettlements: [],
  lifetimeNarrateCount: 0,
  isElevated: () => false,
};
vi.mock('../../src/store/index.js', () => {
  function useStore(selector) { return selector(storeState); }
  useStore.subscribe = () => () => {};
  useStore.getState = () => storeState;
  return { useStore };
});

import PricingPage from '../../src/components/PricingPage.jsx';
import {
  getActivePacks, SINGLE_DOSSIER, TIERS,
} from '../../src/config/pricing.js';
import {
  getCreditAnchor, approxDollarsForCredits, getFounderBreakEvenMonths,
  SURVEYOR_SURFACE,
} from '../../src/config/pricingDisplay.js';
import { ENTITLEMENT_LADDER, RETENTION_MONTHS } from '../../src/config/entitlementLadder.js';
import { pricingPage, tp } from '../../src/copy/pricingPage.js';
import { LADDER_ROWS_NOT_PRINTED, TASKS_NOT_PRINTED } from '../../src/components/pricing/PricingBands.jsx';

const REPO = path.resolve(path.dirname(url.fileURLToPath(import.meta.url)), '..', '..');

function renderPage() {
  return render(<PricingPage onNavigate={() => {}} />);
}

describe('PricingPage — the five-band drift contract', () => {
  it('task-menu walker: every configured task renders with its exact cost + ≈$', () => {
    const { container } = renderPage();
    const text = container.textContent;
    // RE-AIMED (sheet 7, rows 719 and 751): the tasks no page runs are not printed; the product's own list, pinned here.
    expect(TASKS_NOT_PRINTED).toEqual(['brief', 'parley']);
    const allTasks = Object.fromEntries(Object.entries(SURVEYOR_SURFACE.taskCosts).filter(([key]) => !TASKS_NOT_PRINTED.includes(key)));
    expect(Object.keys(allTasks).length).toBe(Object.keys(SURVEYOR_SURFACE.taskCosts).length - 2);
    const names = tp('band3.taskMenu.tasks');
    // RE-CAST (SITE-PAGE PRICING 5): the task menu has its column heads (the sample's Task / Credits /
    // Estimate), so a task's cost line is two cells: its credits, then its dollar estimate. Read per row.
    const rows = [...container.querySelectorAll('table.pr-tasks tbody tr')];
    expect(rows.length, 'one row per configured task').toBe(Object.keys(allTasks).length);
    for (const [key, credits] of Object.entries(allTasks)) {
      expect(names[key], `task ${key} has no display name in copy`).toBeTruthy();
      expect(text, `task ${key} name missing`).toContain(names[key]);
      const row = rows.find((tr) => tr.querySelector('th').textContent.startsWith(names[key]));
      const cells = [...row.querySelectorAll('td')].map((td) => td.textContent);
      expect(cells, `task ${key} cost line diverges from config`).toEqual([String(credits), approxDollarsForCredits(credits)]);
    }
  });

  // RE-AIMED (the owner's order of 2026-12-26): each settlement has its own price for each choice, worked out by the server, so the page says no
  // figure of it and no count of what a month's credits buy
  it('under the packs, that an enhancement\'s price depends on the settlement, and the monthly credits; none of it in the task table (rows 718, 751)', () => {
    const { container } = renderPage();
    const text = container.textContent;
    const { monthlyCredits } = TIERS.cartographer;
    expect(text).toContain(`The price of an enhancement depends on the settlement’s length, and you see it before you order. Cartographer comes with ${monthlyCredits} credits a month. Larger packs cost less per credit.`);
    const tasks = [...container.querySelectorAll('table.pr-tasks tbody th')].map((th) => th.textContent);
    expect(tasks.length).toBeGreaterThan(0);
    expect(tasks.filter((name) => /Enhance a settlement|enhancement/i.test(name))).toEqual([]);
  });

  // The starter-rate sentence went (the strict pass, unit B, row 139): the packs' table states the price per credit.
  // The estimate's line now names the pack its dollar figures use, the one the anchor is (row 140).
  it('the estimate sentence names the starter pack the dollar figures use', () => {
    const { container } = renderPage();
    const anchor = getCreditAnchor();
    expect(anchor).toBeTruthy();
    const starter = Object.values(getActivePacks()).find((p) => p.key === anchor.packKey);
    expect(container.textContent).toContain(tp('band3.taskMenu.estimate', { credits: starter.credits }));
  });

  // ⛔ THE CHARTER ARITHMETIC IS GONE (ODQ §118). It priced a chair — "$99 is
  // about N months of Cartographer" — and a chair is given, never sold. What is
  // still config-derived is the chair CAP, so that is what this pin holds now.
  // getFounderBreakEvenMonths() survives in config as a pure helper with no
  // remaining renderer; the assertion that it is still ARITHMETICALLY correct
  // stays here so deleting the display did not quietly delete the maths.
  it('the charter cap derives from config, and no break-even arithmetic renders', () => {
    const { container } = renderPage();
    const text = container.textContent;
    const months = getFounderBreakEvenMonths();
    expect(months).toBe(Math.ceil(TIERS.founder.priceCents / TIERS.cartographer.priceCents));
    expect(text).toContain(tp('band2.charter.lead', { seats: 30 }));
    // ⛔ EACH FACT ONCE, INSIDE THE BAND. It stated the cap three times and the
    // invitation twice within five rendered lines, the counter's unavailable-count
    // fallback being a verbatim repeat of the lead's second clause. Scoped to the
    // charter SECTION: the band-5 FAQ answers "Can I buy a Founder chair?" and
    // names the cap there legitimately, far down the page.
    const charter = container.querySelector('#founder-charter-name').closest('section');
    expect(charter, 'the charter band did not render').toBeTruthy();
    expect(charter.textContent.match(/30 chairs/g) || [], 'the chair cap is stated more than once in the band').toHaveLength(1);
    expect(charter.textContent.match(/by invitation/g) || [], 'the invitation is stated more than once in the band').toHaveLength(1);
    // anchored: the line above asserts this same rendered text CONTAINS the charter's lead, so the page is proven rendered
    expect(text).not.toContain(`$${TIERS.founder.priceCents / 100}`);
    // The failure's promise stands in the questions, whole (sheet 7, row 720).
    expect(text).toContain(tp('band5.items').find((i) => i.q === 'What if an AI task fails?').a);
  });

  // ⛔ SURVEYOR HAS NO COLUMN IN THE PLAN TABLE, so a reader comparing plans must not be left to
  // guess what happened to it. RE-CAST (SITE-PAGE PRICING 4, 2026-12-08): the table's own note was
  // cut by the chair's ruling on the pricing lane's Q1 (the sample's plan table carries no note);
  // what says where Surveyor went is now the ladder's own `surveyor-stages` row, which reads
  // 'per task' in the table, and the Surveyor's own section, which follows the table on the page.
  // THE CONTROL OF HOME'S HIDDEN SURVEYOR (the owner's word of about 12:58 UTC on 2026-12-16; CURES LOOK 4): Home's plan strip no
  // longer shows the Surveyor; Pricing keeps the Surveyor's own section.
  it('the Surveyor\'s section stays on Pricing', () => {
    const { container } = renderPage();
    expect(container.querySelector('#tier-surveyor-name')?.closest('section'), 'the Surveyor section did not render').toBeTruthy();
  });
  it('the comparison table says where Surveyor went', () => {
    const { container } = renderPage();
    const table = container.querySelector('#comparison-heading').closest('section');
    expect(table, 'the comparison band did not render').toBeTruthy();
    expect(table.textContent).toContain(tp('band4.heading'));
    const row = [...table.querySelectorAll('tbody tr')]
      .find((tr) => tr.querySelector('th')?.textContent === `${tp('band4.rows')['surveyor-stages']}Under development`); // row 715
    expect(row, 'Surveyor is unexplained in the plan table: its row is gone').toBeTruthy();
    const surveyor = ENTITLEMENT_LADDER.flatMap((g) => g.rows).find((r) => r.id === 'surveyor-stages');
    expect(row.textContent, 'the Surveyor row does not say how it is priced').toContain(surveyor.cartographer);
    // anchored: the cut is real, the note prints nowhere; the same text contains the Surveyor row two lines above
    expect(container.textContent).not.toContain(tp('band4.surveyorNote'));
    // …and the Surveyor's own section follows the plan table on the page
    const section = container.querySelector('#tier-surveyor-name')?.closest('section');
    expect(section, 'the Surveyor section did not render').toBeTruthy();
    expect(
      table.compareDocumentPosition(section) & Node.DOCUMENT_POSITION_FOLLOWING,
      'the Surveyor section does not follow the plan table',
    ).toBeTruthy();
  });

  it('the bundle lead carries the single-dossier price label', () => {
    const { container } = renderPage();
    expect(container.textContent).toContain(
      tp('band3.bundle.lead', { price: SINGLE_DOSSIER.priceLabel }),
    );
  });

  it('signed in, the button under the PDF goes to the Library; a visitor keeps the forge (row 750)', () => {
    const onNavigate = vi.fn();
    const was = storeState.auth;
    try {
      for (const [tier, words, view] of [['free', 'Go to Library', 'settlements'], ['anon', 'Forge a settlement', 'generate']]) {
        storeState.auth = { ...was, tier };
        const { container } = render(<PricingPage onNavigate={onNavigate} />);
        const lane = container.querySelector('#one-time-heading').closest('section');
        [...lane.querySelectorAll('button')].find((b) => b.textContent === words).click();
        expect(onNavigate).toHaveBeenLastCalledWith(view);
        cleanup();
      }
    } finally { storeState.auth = was; }
  });

  it('ladder walker: every ruled entitlement row renders in the table', () => {
    const { container } = renderPage();
    const text = container.textContent;
    const rowLabels = tp('band4.rows');
    // RE-CAST (SITE-PAGE PRICING 4, 2026-12-08): ONE row is not printed, by the sample's ruling 5
    // ("The full deterministic engine" goes; the sentence "Every tier runs the same simulation."
    // stays). The skip is the product's own list, pinned here to exactly that one row, so it
    // cannot grow without this file changing; the row's fact is held by the sentence.
    expect(LADDER_ROWS_NOT_PRINTED).toEqual(['same-engine']);
    // anchored: the same text contains the engine sentence on the next line and every other ladder row below
    expect(text, 'the cut row printed after all').not.toContain(rowLabels['same-engine']);
    expect(text, 'the engine sentence that replaces the row is gone').toContain(tp('band4.engineNote'));
    for (const group of ENTITLEMENT_LADDER) {
      for (const row of group.rows) {
        if (LADDER_ROWS_NOT_PRINTED.includes(row.id)) continue;
        expect(rowLabels[row.id], `ladder row ${row.id} has no display label`).toBeTruthy();
        expect(text, `ladder row ${row.id} missing from the table`).toContain(rowLabels[row.id]);
        for (const v of [row.free, row.cartographer]) {
          if (typeof v === 'string') expect(text, `ladder cell "${v}" missing`).toContain(v);
        }
      }
    }
  });

  it('no un-interpolated {token} reaches the DOM', () => {
    const { container } = renderPage();
    expect(container.textContent).not.toMatch(/\{\w+\}/);
  });

  it('RETENTION_MONTHS matches migration 023 (the SQL is the source)', () => {
    const sql = fs.readFileSync(
      path.join(REPO, 'supabase', 'migrations', '023_explicit_models_and_plan_retention.sql'),
      'utf8',
    );
    expect(sql).toContain(`interval '${RETENTION_MONTHS} months'`);
  });

  it('RETENTION_MONTHS matches the ACTIVE handle_premium_downgrade re-mint (024), via searchpath baseline', () => {
    // [claims-parity-2] handle_premium_downgrade was RE-MINTED in migration 024 (line 341),
    // so 024 — not 023 — is the version the DB actually runs (the searchpath-baseline
    // resolves the active definition). Pinning ONLY 023 above would miss a reprice that
    // updated config + 023 but left 024's re-mint (and its 024:232 campaign backfill) on
    // the stale window. Resolve the active file via the searchpath baseline and pin it.
    const baseline = JSON.parse(fs.readFileSync(
      path.join(REPO, 'tests', 'lint', '.migration-searchpath-baseline.json'),
      'utf8',
    ));
    const activeFile = baseline['public.handle_premium_downgrade'];
    expect(activeFile, 'handle_premium_downgrade missing from the searchpath baseline').toBeTruthy();
    const sql = fs.readFileSync(path.join(REPO, 'supabase', 'migrations', activeFile), 'utf8');
    expect(
      sql,
      `the ACTIVE handle_premium_downgrade (${activeFile}) must derive its retention window from RETENTION_MONTHS`,
    ).toContain(`interval '${RETENTION_MONTHS} months'`);
  });

  // RE-CAST (SITE-PAGE PRICING 4, 2026-12-08): the cards are gone; the plans are the plan table's
  // columns. The order still holds that the plans' buttons stay level and read straight down: each
  // plan's button stands alone in its cell of the action row, the row directly after the plans'
  // names and prices, so the buttons share one row and nothing sits between a price and its button.
  it('tier-row cards: the CTA is last and the spare height sits directly above it, never mid-card', () => {
    // RE-AIMED 2026-12-22 (RUN 2, the owner's word of 2026-12-18, "For now we can hide the purple buttons because that's for launch"): the
    // subscribing plan's button is not drawn before launch, so its cell then holds the terms line alone and nothing to press; the
    // rule of the button's place is read with the launch controls shown.
    const before = renderPage().container;
    const closedCell = before.querySelector('tr.pr-act-row').querySelectorAll(':scope > td:not(.pr-label)')[1];
    expect([...closedCell.children].map((el) => el.matches('p.pr-terms')), 'before launch the terms line alone').toEqual([true]);
    cleanup();
    vi.stubEnv('VITE_LAUNCH_CONTROLS_SHOWN', 'true');
    const { container } = renderPage();
    const table = container.querySelector('#pricing-tiers-heading').closest('table');
    const priceRow = table.querySelector('tr.pr-price-row');
    const actRow = table.querySelector('tr.pr-act-row');
    expect(priceRow, 'the plans\' names and prices row did not render').toBeTruthy();
    expect(actRow, 'the action row did not render').toBeTruthy();
    expect(priceRow.nextElementSibling, 'the action row is not directly after the prices').toBe(actRow);
    const cells = [...actRow.querySelectorAll(':scope > td:not(.pr-label)')];
    expect(cells.length, 'one action cell per plan').toBe(2);
    expect(actRow.querySelectorAll('button').length, 'a button is drawn').toBeGreaterThan(0);
    // RE-CAST (SITE-PAGE PRICING 5): each plan's name is its column's head (printed once), and the
    // subscribing plan's billing line stands UNDER its button (the sample's). So: the button is its cell's
    // first child and the cell's only control; whatever follows it is that plan's terms line, no control.
    const heads = [...table.querySelectorAll('thead th')].slice(1);
    expect(heads.length, 'one head per plan').toBe(2);
    cells.forEach((td, i) => {
      const plan = heads[i].id;
      expect(plan, 'each plan\'s head carries its name\'s id').toMatch(/^tier-.+-name$/);
      // The reader's own plan prints its state in the button's place, and no control (the strict pass, unit B, row 27).
      if (td.children[0].matches('p.pr-terms') && td.children[0].textContent === 'Current plan') {
        expect(td.querySelectorAll('button, a, input, select').length, `${plan}: a state is no control`).toBe(0);
        return;
      }
      expect(td.children[0].tagName, `${plan}: the action cell holds the CTA`).toBe('BUTTON');
      expect(td.querySelectorAll('button, a, input, select').length, `${plan}: the button is alone in its cell`).toBe(1);
      [...td.children].slice(1).forEach((el) => {
        expect(el.matches('p.pr-terms'), `${plan}: only the terms line follows the button`).toBe(true);
      });
    });
  });

  // SITE-PAGE PRICING 5 (the chair's ruling (a)): the page's own row in the AI group, NOT a ladder row. Its
  // figure is the pricing configuration's monthly allowance, its other cell the ladder's own "Not included";
  // the card line that printed the figure inside its words is gone from the page.
  it('the narrative-credits row: the page composes it from the pricing configuration, and the card line is gone', () => {
    const { container } = renderPage();
    const table = container.querySelector('#pricing-tiers-heading').closest('table');
    const row = [...table.querySelectorAll('tbody tr')]
      .find((tr) => tr.querySelector('th[scope="row"]')?.textContent === tp('band4.narrativeCreditsRow'));
    expect(row, 'the narrative-credits row did not render').toBeTruthy();
    const group = row.closest('tbody').querySelector('tr.sg-group th').textContent;
    expect(group, 'the row stands in the AI group').toBe(tp('band4.areas').ai);
    const cells = [...row.querySelectorAll('td')].map((td) => td.textContent);
    // Row 61, RULED (the chair, 04:12 UTC on 2026-12-16): the missing cell shows a hyphen, hidden from a screen reader,
    // and speaks "Not included" from a visually hidden span; its meaning is unchanged.
    expect(cells).toEqual([`-${tp('band4.notIncluded')}`, String(TIERS.cartographer.monthlyCredits)]);
    const missing = row.querySelector('td');
    expect(missing.querySelector('.pr-none[aria-hidden="true"]').textContent).toBe('-');
    expect(missing.querySelector('.sg-vh').textContent).toBe(tp('band4.notIncluded'));
    // anchored: the row was found and its cells read live above; no ladder row carries its figure
    expect(ENTITLEMENT_LADDER.flatMap((g) => g.rows).some((r) => r.cartographer === TIERS.cartographer.monthlyCredits),
      'the row is the page\'s, not a ladder row').toBe(false);
    // anchored: the same container printed the row above, so an empty page cannot pass this
    expect(container.textContent, 'the card line left with the row').not.toContain('credits every month, then');
  });

  it('copy-source guard: no hand-typed money or fact-counts in pricingPage strings', () => {
    const offenders = [];
    (function walk(node, trail) {
      if (typeof node === 'string') {
        // Money must interpolate ({price}, ≈$ derivations) — a literal $N is a bug.
        if (/\$\s*\d/.test(node)) offenders.push(`${trail}: hand-typed money`);
        // Fact-counts (N credits/seats/months/saves) must interpolate.
        if (/\b\d+\s+(credits?|chairs?|seats?|months?|saves?)\b/i.test(node)) offenders.push(`${trail}: hand-typed count`);
      } else if (Array.isArray(node)) {
        node.forEach((v, i) => walk(v, `${trail}[${i}]`));
      } else if (node && typeof node === 'object') {
        for (const [k, v] of Object.entries(node)) walk(v, `${trail}.${k}`);
      }
    }(pricingPage, 'pricingPage'));
    expect(offenders).toEqual([]);
  });
});
