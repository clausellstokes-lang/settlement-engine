/** @vitest-environment jsdom */
/**
 * sellingDoors.test.jsx — THE PAGES THAT SELL A CLOSED THING (the doors are
 * src/lib/underDevelopment.js, the owner's order of 2026-12-06; the sites are
 * tests/helpers/doorSites/selling.js).
 *
 * Guaranteed, per site: while its door is closed, every line that sells the closed thing
 * wears the two words (src/components/UnderDevelopmentMark.jsx) and every withheld control
 * or sentence is not rendered; with the doors opened by the registry's module double
 * (tests/helpers/openDoors.js) every mark is gone and every withheld control is back.
 *
 * RE-AIMED (the owner, 2026-12-24: "Hide new campaign link"): where "Campaigns" is sold it wears the two words as well, by the
 * switch that hides the making of one (src/config/bookmarkLines.js :: NEW_CAMPAIGN_SHOWN) and by no door; "everything opened"
 * therefore opens that switch too, and the cases read the two apart.
 */
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
vi.mock('../../src/lib/launchGate.js', async (importOriginal) => ({ ...(await importOriginal()), launchControlsShown: () => true })); // the launch-locked controls drawn (the owner's word of 2026-12-18; CURES AFTER 17, (33))

const H = vi.hoisted(() => ({ open: null, newCampaign: false }));
vi.mock('../../src/config/bookmarkLines.js', () => ({
  CANONIZE_LINE_SHOWN: false, FULL_EDITOR_LINE_SHOWN: false, get NEW_CAMPAIGN_SHOWN() { return H.newCampaign; },
}));

// THE ONE WAY A TEST OPENS A DOOR (tests/helpers/openDoors.js): a module double.
vi.mock('../../src/lib/underDevelopment.js', async (importOriginal) => {
  const actual = await importOriginal();
  const { openDoors } = await import('../helpers/openDoors.js');
  return { ...actual, doorClosed: (name) => openDoors(actual, H.open || []).doorClosed(name) };
});
vi.mock('../../src/lib/supabase.js', () => ({
  isConfigured: false,
  hasStoredAuthToken: () => false,
  supabase: { auth: { getUser: () => Promise.resolve({ data: { user: null } }) } },
}));
vi.mock('../../src/lib/founderSeats.js', () => ({ FOUNDER_SEAT_CAP: 30, fetchFounderSeatsRemaining: vi.fn(async () => 17) }));
vi.mock('../../src/lib/gallery.js', () => ({ fetchPublicGallery: vi.fn(async () => ({ items: [] })) }));
vi.mock('../../src/components/home/WelcomeJourneyBackdrop.jsx', () => ({ default: () => null }));

import { DOOR } from '../../src/lib/underDevelopment.js';
import { getPublicTiers } from '../../src/config/pricing.js';
import { tx, t } from '../../src/copy/index.js';
import { tl } from '../../src/copy/landing.js';
import { tp } from '../../src/copy/pricingPage.js';
import { PlanTagline } from '../../src/components/pricing/PricingTierCards.jsx';
import { ComparisonTable, SurveyorBand, PricingFaq, CLOSED_LADDER_ROWS, CLOSED_TASKS, CLOSED_FAQ_SENTENCES } from '../../src/components/pricing/PricingBands.jsx';
import { FREE_SAVE_LIMIT } from '../../src/config/tierFacts.js';
import { RETENTION_MONTHS } from '../../src/config/entitlementLadder.js';
import { expectAbsentWithAnchor } from '../helpers/anchoredNegatives.js';
import { CLOSED_LINES } from '../../src/components/pricing/closedLines.js';
import AnonTierTeaser from '../../src/components/AnonTierTeaser.jsx';
import SaveQuotaMeter from '../../src/components/settlements/SaveQuotaMeter.jsx';
import DossierLadderModal from '../../src/components/dossier/DossierLadderModal.jsx';
import LandingBelowFold from '../../src/components/home/LandingBelowFold.jsx';

const WORDS = 'Under development';
const marks = (root = document.body) => [...root.querySelectorAll('[data-under-development-mark]')];
/** The text of each element that carries a mark, with the mark's words cut out. */
const markedLines = (root = document.body) => marks(root).map((m) => (m.parentElement.textContent || '').replace(WORDS, '').trim());
const CARTO = () => getPublicTiers().find((tier) => tier.key === 'cartographer');
const ALL_OPEN = () => { H.open = Object.values(DOOR); H.newCampaign = true; };

beforeEach(() => { H.open = null; H.newCampaign = false; });
afterEach(() => { cleanup(); vi.unstubAllEnvs(); });

describe('closedLines: the map follows the copy', () => {
  const rendered = [
    ...tx('pricing.tiers.cartographer.features'), ...tx('pricing.tiers.wanderer.features'), ...tx('pricing.tiers.founder.features'),
    ...tx('pricing.variant.tiers.cartographer.features'), ...tx('pricing.variant.tiers.wanderer.features'), ...tx('pricing.variant.tiers.founder.features'),
    ...['wanderer', 'cartographer', 'founder'].flatMap((k) => [t(`pricing.tiers.${k}.tagline`), t(`pricing.variant.tiers.${k}.tagline`)]),
    ...['wanderer', 'cartographer', 'founder'].flatMap((k) => ['lineNew', 'lineIntermediate', 'lineWorldbuilder'].map((l) => t(`pricingPitch.${k}.${l}`))),
  ];
  test('every keyed line is a line the copy renders', () => {
    expect(Object.keys(CLOSED_LINES).filter((line) => !rendered.includes(line))).toEqual([]);
  });
  test('every rendered selling line that names a closed thing is keyed', () => {
    const CLOSED = /advance time|war layer|wars that resolve|pantheon|chronicle|custom content|living (simulation|regions)|run the region|region run/i;
    expect(rendered.filter((line) => CLOSED.test(line) && !CLOSED_LINES[line])).toEqual([]);
  });
});

describe('row 33/35 — the tier cards (PricingTierCards.jsx)', () => {
  // RE-POINTED (SITE-PAGE PRICING 3, layout L): the cards are gone; a card's pitch line now stands under the plan's
  // name in the plan table's head (PlanTagline) and the bullets nothing else states stand in its column (PlanLines).
  // The bullets the ladder now states ("Advance time and run the region for years", "Custom content", and in the
  // variant "Advance time and the region runs for years") are printed by the ladder's rows, marked there: rows 37/38.
  // RE-AIMED (sheet 7, rows 732, 746, 747): the bullets left the page, so a plan's column holds its pitch line alone.
  const Plan = (props) => <PlanTagline tierKey="cartographer" {...props} />;
  test('door closed: every closed bullet and pitch line wears the mark; the open ones do not', () => {
    render(<Plan />);
    expect(screen.getByText('For a DM running a campaign.')).toBeTruthy();
    expect(markedLines()).toEqual([]);
    cleanup();
    render(<Plan simulationVariant />);
    expect(screen.getByText('For a DM running a campaign.')).toBeTruthy();
    expect(markedLines()).toEqual([]);
    cleanup();
    render(<Plan audienceLine={t('pricingPitch.cartographer.lineNew')} />);
    expect(markedLines()[0]).toBe(t('pricingPitch.cartographer.lineNew'));
  });

  test('doors opened by the double: no mark, every line as it reads', () => {
    ALL_OPEN();
    render(<Plan audienceLine={t('pricingPitch.cartographer.lineNew')} />);
    expect(marks()).toEqual([]);
    expect(screen.getByText(t('pricingPitch.cartographer.lineNew'))).toBeTruthy();
  });
});

describe('rows 37/38 — the comparison rows and the task menu (PricingBands.jsx)', () => {
  // RE-AIMED (sheet 7, row 715): while the Surveyor is closed its line and its heading wear the mark and no task does;
  // opened (lib/launchGate.js), the tasks behind a door of their own wear theirs, the run of time among them.
  // The Realm's part wears one mark, beside its heading (row 749).
  test('door closed: campaigns, custom content, the Realm heading and the Surveyor wear the mark; the tasks wear theirs once the Surveyor is open', () => {
    // RE-POINTED (SITE-PAGE PRICING 3, layout L): the plan table now also hosts the service line under the
    // Simulation group (row 36's line, moved there; its mark is held by row 36's test), so the rows are read
    // without that note. "custom-content" and "living-realm" also state two former card bullets (rows 33/35).
    render(<ComparisonTable />);
    const rowsOnly = document.createElement('div');
    document.querySelectorAll('table tr:not(.pr-note)').forEach((tr) => rowsOnly.appendChild(tr.cloneNode(true)));
    // RE-AIMED 2026-12-22 (RUN 2, the owner's word of 02:25 UTC on 2026-12-22, lists A to Z; rows 151 to 160 of the lists, afc52aedbd)
    expect(markedLines(rowsOnly)).toEqual([tp('band4.rows.surveyor-stages'), 'Realm', tp('band4.rows.campaigns'), tp('band4.rows.custom-content')]);
    expect([...document.querySelectorAll('tr.pr-note [data-under-development-mark]')]).toEqual([]);
    expect(Object.keys(CLOSED_LADDER_ROWS).sort()).toEqual(['custom-content']);
    cleanup();
    H.newCampaign = true; // the switch alone: the doors stay closed
    render(<ComparisonTable />);
    expect(markedLines()).toEqual([tp('band4.rows.surveyor-stages'), 'Realm', tp('band4.rows.custom-content')]);
    cleanup();
    H.open = Object.values(DOOR); H.newCampaign = false; // the doors alone
    render(<ComparisonTable />);
    expect(markedLines()).toEqual([tp('band4.rows.surveyor-stages'), tp('band4.rows.campaigns')]); // the Surveyor has a switch of its own
    H.open = null;
    cleanup();
    render(<SurveyorBand />);
    expect(markedLines()).toEqual([tp('band2.surveyor.name')]);
    expect(marks()[0].parentElement.id).toBe('tier-surveyor-name');
    cleanup();
    vi.stubEnv('VITE_SURVEYOR_BUTTON_SHOWN', 'true');
    render(<SurveyorBand />);
    expect(markedLines().sort()).toEqual(['Draft a realm you describe', 'Draft a run of time you describe', 'Draft custom content']);
    expect(Object.keys(CLOSED_TASKS).sort()).toEqual(['autonomy', 'constructRealm', 'customContent']);
  });

  // Sheet 7, rows 727 and 756: the price without a way to pay says when; it goes by itself the day purchases open.
  test('"Available at launch" stands beside the plan\'s price and the PDF\'s, drawn as the other mark is, until purchases open', () => {
    const plans = getPublicTiers().map((tier) => ({ tier, cta: { kind: 'navigate', label: 'x' } }));
    render(<ComparisonTable plans={plans} />);
    const said = [...document.querySelectorAll('[data-launch-pill]')];
    expect(said.map((m) => m.parentElement.textContent)).toEqual([expect.stringMatching(/\$5\.99 a monthAvailable at launch$/), 'EnhancementAvailable at launch', '$2.99 per settlementAvailable at launch']);
    const other = marks()[0];
    for (const m of said) for (const k of ['fontStyle', 'fontSize', 'fontWeight', 'color']) expect(m.style[k]).toBe(other.style[k]);
    cleanup();
    vi.stubEnv('VITE_PURCHASES_OPEN', 'true');
    render(<ComparisonTable plans={plans} />);
    expect(document.body.textContent).toContain('$5.99 a month');
    expect(document.querySelectorAll('[data-launch-pill]')).toHaveLength(0);
  });

  test('doors opened by the double: no mark', () => {
    ALL_OPEN();
    vi.stubEnv('VITE_SURVEYOR_BUTTON_SHOWN', 'true');
    render(<><ComparisonTable /><SurveyorBand /></>);
    expect(marks()).toEqual([]);
    expect(screen.getByText(tp('band4.rows.living-realm'))).toBeTruthy();
  });
});

describe("the FAQ's answer on cancelling (PricingBands.jsx; T-4 (d), then RULED-4 PR5 as ruled in T-29)", () => {
  // TODAY'S ANSWER, word for word (copy/pricingPage.js band5.items[0].a), its two figures from config. PR5 cut the
  // sentence the Realm's door used to withhold, in every state of the doors, so the answer is one text everywhere and
  // CLOSED_FAQ_SENTENCES holds none (its mechanism kept for the next sentence that says a closed thing runs).
  const FILLED = (s) => s.replace('{freeSaves}', String(FREE_SAVE_LIMIT)).replaceAll('{retentionMonths}', String(RETENTION_MONTHS));
  const TODAY = FILLED('When the period you paid for ends, your saved settlements are frozen, and you can reactivate up to {freeSaves}. The rest can be exported as a PDF for {retentionMonths} months, then are deleted. A settlement whose PDF you bought is kept. Campaigns are frozen too. Subscribe again within {retentionMonths} months and everything comes back.');
  const Q = 'What happens to my settlements if I cancel?';
  const answerOf = (q) => [...document.querySelectorAll('details')].find((d) => d.querySelector('summary')?.textContent === q)?.querySelector('p');
  /** Every other answer, as the copy fills it: the cure touches none of them. */
  const othersRead = () => {
    const vars = { freeSaves: FREE_SAVE_LIMIT, retentionMonths: RETENTION_MONTHS };
    for (const item of tp('band5.items').slice(1)) {
      expect(answerOf(item.q).textContent).toBe(item.a.replace(/\{(\w+)\}/g, (m, k) => String(vars[k] ?? m)));
    }
  };

  test('the copy holds PR5\'s answer, and the table withholds nothing (it holds no sentence today)', () => {
    const item = tp('band5.items').find((i) => i.q === Q);
    expect(FILLED(item.a)).toBe(TODAY);
    expect(Object.keys(CLOSED_FAQ_SENTENCES || {})).toEqual([]);
  });

  test("every door closed: the answer is PR5's, whole, and names no living simulation; no mark", () => {
    render(<PricingFaq />);
    expect(answerOf(Q).textContent).toBe(TODAY);
    // A sentence naming the living simulation that came back into this answer with the Realm closed reds here.
    expectAbsentWithAnchor(answerOf(Q).textContent, 'living simulation', 'then are deleted.', 'the FAQ answer, Realm closed');
    expect(marks()).toEqual([]);
    othersRead();
  });

  test("the Realm's door opened, every other door closed: the same answer", () => {
    H.open = [DOOR.REALM];
    render(<PricingFaq />);
    expect(answerOf(Q).textContent).toBe(TODAY);
    expect(marks()).toEqual([]);
    othersRead();
  });

  test('every door opened by the double: the same answer', () => {
    ALL_OPEN();
    render(<PricingFaq />);
    expect(answerOf(Q).textContent).toBe(TODAY);
    expect(marks()).toEqual([]);
    othersRead();
  });
});

describe("row 34 — the visitor's teaser (AnonTierTeaser.jsx)", () => {
  // RE-AIMED (sheet 7, row 766): the strip sells what opens at launch, so no line of it waits for a door.
  // RE-AIMED (the owner, 2026-12-24): "Campaigns" wears the mark while its switch is closed, whatever the doors say.
  test('door closed: its three Cartographer lines, none of them behind a door; "Campaigns" follows its switch', () => {
    const plan = () => [...document.querySelectorAll('article')].at(-1);
    const lines = () => [...plan().querySelectorAll('li')].map((li) => li.textContent.replace(WORDS, ''));
    render(<AnonTierTeaser onSignIn={() => {}} />);
    expect(lines()).toEqual(['Unlimited saved settlements', 'Campaigns', '30 credits every month']);
    expect(markedLines()).toEqual(['Campaigns']);
    cleanup();
    H.newCampaign = true;
    render(<AnonTierTeaser onSignIn={() => {}} />);
    expect(lines()).toEqual(['Unlimited saved settlements', 'Campaigns', '30 credits every month']);
    expect(marks()).toEqual([]);
  });
  test('doors opened by the double: no mark', () => {
    ALL_OPEN();
    render(<AnonTierTeaser onSignIn={() => {}} />);
    expect(marks()).toEqual([]);
  });
});

describe('row 30 — the save meter (SaveQuotaMeter.jsx)', () => {
  // RE-AIMED (CURES LOOK B 3, unit (61)): the meter and its words stay; Upgrade, before launch, is not drawn at all.
  test('either door closed: the simulation pitch is withheld; the meter and its words stay; no Upgrade before launch', () => {
    for (const open of [null, [DOOR.REALM], [DOOR.CUSTOM_CONTENT]]) {
      H.open = open;
      const onUpgrade = vi.fn();
      render(<SaveQuotaMeter tier="free" used={3} max={3} onUpgrade={onUpgrade} />);
      expect(screen.queryByTestId('premium-pitch')).toBeNull();
      expect(screen.queryByText(/Unlock the simulation/)).toBeNull();
      expect(screen.getByTestId('quota-bar')).toBeTruthy();
      expect(screen.getByTestId('quota-label').textContent).toMatch(/No room for more saved settlements/);
      expect(screen.queryByRole('button', { name: /Upgrade/ })).toBeNull();
      cleanup();
    }
  });
  // RE-AIMED (the second pass, sheet 8, rows 791 and 792): the pitch and the living-world clause left the page.
  test('both doors opened by the double: still no pitch', () => {
    ALL_OPEN();
    render(<SaveQuotaMeter tier="free" used={1} max={3} onUpgrade={() => {}} />);
    expect(screen.queryByTestId('premium-pitch')).toBeNull();
    expect(screen.queryByText(/Unlock the simulation/)).toBeNull();
  });
});

describe("the save meter's Cartographer line (SaveQuotaMeter.jsx)", () => {
  test("the Realm's door closed: the living-world clause is withheld; Unlimited saves stays", () => {
    for (const open of [null, [DOOR.CUSTOM_CONTENT]]) {
      H.open = open;
      render(<SaveQuotaMeter tier="premium" used={12} max={Infinity} />);
      expect(screen.getByTestId('quota-label').textContent).toBe('Unlimited saved settlements');
      expectAbsentWithAnchor(document.body.textContent, 'living world', 'Unlimited saved settlements', 'the meter, Realm closed');
      cleanup();
    }
  });
  test("the Realm's door opened by the double: the line is the same", () => {
    H.open = [DOOR.REALM];
    render(<SaveQuotaMeter tier="premium" used={12} max={Infinity} />);
    expect(screen.getByTestId('quota-label').textContent).toBe('Unlimited saved settlements');
  });
});

describe('row 31 — the dossier ladder (DossierLadderModal.jsx)', () => {
  const props = { onClose: () => {}, onCreateAccount: () => {}, onCartographer: () => {}, onOneTime: () => {} };
  test('door closed: the mark stands right after "plus the living simulation."', () => {
    render(<DossierLadderModal {...props} />);
    const [m] = marks();
    expect(marks()).toHaveLength(1);
    expect(m.previousSibling?.textContent ?? m.parentElement.textContent).toMatch(/plus the living simulation\.$/);
    expect(m.parentElement.textContent).toMatch(/plus the living simulation\.Under development \$\d/);
  });
  test('door opened by the double: no mark, the sentence whole', () => {
    ALL_OPEN();
    render(<DossierLadderModal {...props} />);
    expect(marks()).toEqual([]);
    expect(document.body.textContent).toMatch(/plus the living simulation\. \$\d/);
  });
});

describe("rows 40/41 — the landing's third stop and the closer strip (LandingBelowFold.jsx)", () => {
  // RE-AIMED (the strict pass, unit A, ruled line 22, the chair's word): the third stop wears its mark ONCE, at the
  // waypoint, beside "THE REALM / CARTOGRAPHER"; the second mark under the heading is gone. The closer's Cartographer
  // line is rewritten (ruled line 38) and still ends on the Realm with its mark. Was: "marks at the waypoint, under
  // the heading and on the closer line" (realm 2, page 3).
  test('doors closed: marks at the waypoint and on the closer line; See Cartographer withheld', () => {
    const onNavigate = vi.fn();
    render(<LandingBelowFold isMobile={false} onNavigate={onNavigate} />);
    const realm = document.getElementById('realm');
    const closer = document.getElementById('closer');
    expect(marks(realm)).toHaveLength(1);
    // RE-AIMED (the strict pass, unit A, row D2): the mark is heard, so it stands outside the road's hidden marker;
    // it still stands in the waypoint's label row, beside "THE REALM / CARTOGRAPHER". Was: its hidden marker's text.
    expect(marks(realm)[0].closest('[aria-hidden="true"]')).toBeNull();
    expect(marks(realm)[0].parentElement.parentElement.textContent).toMatch(/^The RealmCartographer/);
    // The label is the paper's own first line now, no longer a stop on a road above the paper (the owner, 2026-12-25).
    expect(realm.firstElementChild.firstElementChild.contains(marks(realm)[0]), 'the label opens the paper').toBe(true);
    expect(document.getElementById('sf-realm-title').parentElement.querySelectorAll('[data-under-development-mark]')).toHaveLength(0);
    expect(screen.queryByRole('button', { name: new RegExp(tl('realm.cta')) })).toBeNull();
    expect(screen.queryByText(tl('realm.micro'))).toBeNull();
    const [line] = marks(closer);
    expect(marks(closer)).toHaveLength(1);
    expect(line.style.color).toBe('rgb(217, 181, 102)');
    expect(line.parentElement.textContent).toBe('Unlimited saved settlements and exports. Import from the Gallery. The Realm:Under development');
    expect(line.nextSibling).toBeNull();
    expect(marks().length).toBe(2);
  });
  test('the Realm opened, custom content still closed: marks stay, See Cartographer returns', () => {
    H.open = [DOOR.REALM];
    render(<LandingBelowFold isMobile={false} onNavigate={() => {}} />);
    expect(marks().length).toBe(2);
    expect(screen.getByRole('button', { name: new RegExp(tl('realm.cta')) })).toBeTruthy();
    expect(screen.getByText(tl('realm.micro'))).toBeTruthy();
  });
  test('every door opened by the double: no mark, See Cartographer as before', () => {
    ALL_OPEN();
    const onNavigate = vi.fn();
    render(<LandingBelowFold isMobile={false} onNavigate={onNavigate} />);
    expect(marks()).toEqual([]);
    // With every door open the closer's Cartographer line ends plainly (the strict pass, unit A).
    expect(screen.getByText('Unlimited saved settlements and exports. Import from the Gallery. The Realm.')).toBeTruthy();
    const cta = screen.getByRole('button', { name: new RegExp(tl('realm.cta')) });
    expect(screen.getByText(tl('realm.micro'))).toBeTruthy();
    fireEvent.click(cta);
  });
});

describe("row 39 — the price page's search description (seo.js)", () => {
  test('door closed: the clause that sells the Realm is withheld', async () => {
    vi.resetModules();
    const { VIEW_DESCRIPTIONS } = await import('../../src/lib/seo.js');
    expect(VIEW_DESCRIPTIONS.pricing).toBe('Plans and prices: forge and save settlements free; Cartographer, a dossier’s PDF and credit packs are paid.');
  });
  test('door opened by the double: the description as it read', async () => {
    H.open = [DOOR.REALM];
    vi.resetModules();
    const { VIEW_DESCRIPTIONS } = await import('../../src/lib/seo.js');
    expect(VIEW_DESCRIPTIONS.pricing).toBe('Plans and prices: forge and save settlements free; Cartographer, the Realm and AI tasks are paid.');
  });
});
