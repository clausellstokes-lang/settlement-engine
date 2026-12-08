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
 */
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';

const H = vi.hoisted(() => ({ open: null }));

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
import { TierCard } from '../../src/components/pricing/PricingTierCards.jsx';
import { ComparisonTable, TaskMenu, PricingFaq, CLOSED_LADDER_ROWS, CLOSED_TASKS, CLOSED_FAQ_SENTENCES } from '../../src/components/pricing/PricingBands.jsx';
import { FREE_SAVE_LIMIT } from '../../src/config/tierFacts.js';
import { RETENTION_MONTHS } from '../../src/config/entitlementLadder.js';
import { expectAbsentWithAnchor } from '../helpers/anchoredNegatives.js';
import { CLOSED_LINES } from '../../src/components/pricing/closedLines.js';
import AnonTierTeaser from '../../src/components/AnonTierTeaser.jsx';
import SaveQuotaMeter, { PREMIUM_PITCH } from '../../src/components/settlements/SaveQuotaMeter.jsx';
import DossierLadderModal from '../../src/components/dossier/DossierLadderModal.jsx';
import LandingBelowFold from '../../src/components/home/LandingBelowFold.jsx';

const WORDS = 'Under development';
const marks = (root = document.body) => [...root.querySelectorAll('[data-under-development-mark]')];
/** The text of each element that carries a mark, with the mark's words cut out. */
const markedLines = (root = document.body) => marks(root).map((m) => (m.parentElement.textContent || '').replace(WORDS, '').trim());
const CARTO = () => getPublicTiers().find((tier) => tier.key === 'cartographer');
const ALL_OPEN = () => { H.open = Object.values(DOOR); };

beforeEach(() => { H.open = null; });
afterEach(() => { cleanup(); });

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
    const CLOSED = /advance time|war layer|pantheon|chronicle|custom content|living (simulation|regions)|run the region|region run/i;
    expect(rendered.filter((line) => CLOSED.test(line) && !CLOSED_LINES[line])).toEqual([]);
  });
});

describe('row 33/35 — the tier cards (PricingTierCards.jsx)', () => {
  test('door closed: every closed bullet and pitch line wears the mark; the open ones do not', () => {
    render(<TierCard tier={CARTO()} ctaLabel="Subscribe" ctaKind="purchase" onCta={() => {}} />);
    expect(markedLines()).toEqual([
      'Advance time and run the region for years',
      'The self-ending war layer + the living pantheon',
      'Custom content',
    ]);
    expect(screen.getByText('Import settlements from the Gallery').querySelector('[data-under-development-mark]')).toBeNull();
    cleanup();
    render(<TierCard tier={CARTO()} ctaLabel="Subscribe" ctaKind="purchase" onCta={() => {}} simulationVariant />);
    expect(markedLines()).toEqual([
      'Generate a town in seconds, then run the region for years.',
      'Advance time and the region runs for years',
      'The self-ending war layer: sieges, coalitions, conquest',
      'The living pantheon: deities contest converts and rise',
      'A chronicle that writes itself',
      'Custom content',
    ]);
    cleanup();
    render(<TierCard tier={CARTO()} ctaLabel="Subscribe" ctaKind="purchase" onCta={() => {}} audienceLine={t('pricingPitch.cartographer.lineNew')} />);
    expect(markedLines()[0]).toBe(t('pricingPitch.cartographer.lineNew'));
  });

  test('doors opened by the double: no mark, every line as it reads', () => {
    ALL_OPEN();
    render(<TierCard tier={CARTO()} ctaLabel="Subscribe" ctaKind="purchase" onCta={() => {}} simulationVariant />);
    expect(marks()).toEqual([]);
    expect(screen.getByText('A chronicle that writes itself')).toBeTruthy();
  });
});

describe('rows 37/38 — the comparison rows and the task menu (PricingBands.jsx)', () => {
  const labelled = (ids) => ids.map((id) => tp(`band4.rows.${id}`));
  test('door closed: the three rows and the two tasks wear the mark', () => {
    render(<ComparisonTable />);
    expect(markedLines()).toEqual(labelled(['custom-content', 'living-realm', 'map-chains']));
    expect(Object.keys(CLOSED_LADDER_ROWS).sort()).toEqual(['custom-content', 'living-realm', 'map-chains']);
    cleanup();
    render(<TaskMenu />);
    expect(markedLines().sort()).toEqual(['Compile homebrew content', 'Construct a realm from intent']);
    expect(Object.keys(CLOSED_TASKS).sort()).toEqual(['constructRealm', 'customContent']);
  });

  test('doors opened by the double: no mark', () => {
    ALL_OPEN();
    render(<><ComparisonTable /><TaskMenu /></>);
    expect(marks()).toEqual([]);
    expect(screen.getByText(tp('band4.rows.living-realm'))).toBeTruthy();
  });
});

describe("the FAQ's answer on cancelling (PricingBands.jsx; the chair's T-4 (d) as corrected, class W)", () => {
  // TODAY'S ANSWER, word for word (copy/pricingPage.js band5.items[0].a), its two figures from config.
  const FILLED = (s) => s.replace('{freeSaves}', String(FREE_SAVE_LIMIT)).replace('{retentionMonths}', String(RETENTION_MONTHS));
  const LAST = 'Canceling stops the living simulation service, never your ownership of what you exported.';
  const TODAY = FILLED('Exports you bought are yours. Downloaded artifacts survive anything we do. Your Library keeps the free tier’s {freeSaves} saves active; settlements beyond that stay retrievable for {retentionMonths} months after downgrade (export them or re-subscribe), then they are removed. ' + LAST);
  const WITHOUT_LAST = TODAY.slice(0, TODAY.length - LAST.length - 1);
  const Q = 'What happens to my worlds if I cancel?';
  const answerOf = (q) => [...document.querySelectorAll('details')].find((d) => d.querySelector('summary')?.textContent === q)?.querySelector('p');
  /** Every other answer, as the copy fills it: the cure touches none of them. */
  const othersRead = () => {
    const vars = { seats: 30, freeSaves: FREE_SAVE_LIMIT, retentionMonths: RETENTION_MONTHS };
    for (const item of tp('band5.items').slice(1)) {
      expect(answerOf(item.q).textContent).toBe(item.a.replace(/\{(\w+)\}/g, (m, k) => String(vars[k] ?? m)));
    }
  };

  test('the copy still holds the sentence, after a space, in the answer to that question (the key follows the words)', () => {
    const item = tp('band5.items').find((i) => i.q === Q);
    expect(FILLED(item.a)).toBe(TODAY);
    expect(Object.keys(CLOSED_FAQ_SENTENCES || {})).toEqual([LAST]);
    expect(CLOSED_FAQ_SENTENCES[LAST]).toEqual([DOOR.REALM]);
    expect(item.a.endsWith(` ${LAST}`)).toBe(true);
  });

  test("every door closed: the last sentence is not rendered; the rest of the answer stands, no mark", () => {
    render(<PricingFaq />);
    expect(answerOf(Q).textContent).toBe(WITHOUT_LAST);
    expectAbsentWithAnchor(document.body.textContent, 'living simulation service', 'then they are removed.', 'the FAQ answer, Realm closed');
    expect(marks()).toEqual([]);
    othersRead();
  });

  test("the Realm's door opened, every other door closed: the answer is byte for byte today's", () => {
    H.open = [DOOR.REALM];
    render(<PricingFaq />);
    expect(answerOf(Q).textContent).toBe(TODAY);
    expect(marks()).toEqual([]);
    othersRead();
  });

  test('every door opened by the double: the answer is byte for byte today\'s', () => {
    ALL_OPEN();
    render(<PricingFaq />);
    expect(answerOf(Q).textContent).toBe(TODAY);
    expect(marks()).toEqual([]);
    othersRead();
  });
});

describe("row 34 — the visitor's teaser (AnonTierTeaser.jsx)", () => {
  test('door closed: each of its bullets that sells a closed thing wears the mark', () => {
    render(<AnonTierTeaser onSignIn={() => {}} />);
    expect(markedLines().map((l) => l.replace(/^·\s*/, ''))).toEqual([
      'Advance time and run the region for years',
      'The self-ending war layer + the living pantheon',
    ]);
  });
  test('doors opened by the double: no mark', () => {
    ALL_OPEN();
    render(<AnonTierTeaser onSignIn={() => {}} />);
    expect(marks()).toEqual([]);
  });
});

describe('row 30 — the save meter (SaveQuotaMeter.jsx)', () => {
  test('either door closed: the simulation pitch is withheld; the meter, its words and Upgrade stay', () => {
    for (const open of [null, [DOOR.REALM], [DOOR.CUSTOM_CONTENT]]) {
      H.open = open;
      const onUpgrade = vi.fn();
      render(<SaveQuotaMeter tier="free" used={3} max={3} onUpgrade={onUpgrade} />);
      expect(screen.queryByTestId('premium-pitch')).toBeNull();
      expect(screen.queryByText(PREMIUM_PITCH)).toBeNull();
      expect(screen.getByTestId('quota-bar')).toBeTruthy();
      expect(screen.getByTestId('quota-label').textContent).toMatch(/0 of 3 saves/);
      expect(screen.getByRole('button', { name: /Upgrade/ })).toBeTruthy();
      cleanup();
    }
  });
  test('both doors opened by the double: the pitch returns', () => {
    ALL_OPEN();
    render(<SaveQuotaMeter tier="free" used={1} max={3} onUpgrade={() => {}} />);
    expect(screen.getByTestId('premium-pitch').textContent).toBe(PREMIUM_PITCH);
  });
});

describe("the save meter's Cartographer line (SaveQuotaMeter.jsx)", () => {
  test("the Realm's door closed: the living-world clause is withheld; Unlimited saves stays", () => {
    for (const open of [null, [DOOR.CUSTOM_CONTENT]]) {
      H.open = open;
      render(<SaveQuotaMeter tier="premium" used={12} max={Infinity} />);
      expect(screen.getByTestId('quota-label').textContent).toBe('Unlimited saves');
      expectAbsentWithAnchor(document.body.textContent, 'living world', 'Unlimited saves', 'the meter, Realm closed');
      cleanup();
    }
  });
  test("the Realm's door opened by the double: the clause returns", () => {
    H.open = [DOOR.REALM];
    render(<SaveQuotaMeter tier="premium" used={12} max={Infinity} />);
    expect(screen.getByTestId('quota-label').textContent).toBe('Unlimited saves · the living world is unlocked.');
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
  test('doors closed: marks at the waypoint, under the heading and on the closer line; See Cartographer withheld', () => {
    const onNavigate = vi.fn();
    render(<LandingBelowFold isMobile={false} onNavigate={onNavigate} />);
    const realm = document.getElementById('realm');
    const closer = document.getElementById('closer');
    expect(marks(realm)).toHaveLength(2);
    expect(marks(realm)[1].style.display).toBe('block');
    expect(screen.queryByRole('button', { name: new RegExp(tl('realm.cta')) })).toBeNull();
    expect(screen.queryByText(tl('realm.micro'))).toBeNull();
    const [line] = marks(closer);
    expect(marks(closer)).toHaveLength(1);
    expect(line.style.color).toBe('rgb(217, 181, 102)');
    expect(line.parentElement.textContent).toBe('Unlimited saves and unlimited exports. The living simulation: the Realm, wars that end themselves, custom content, and gallery import.Under development');
    expect(line.nextSibling).toBeNull();
    expect(marks().length).toBe(3);
  });
  test('the Realm opened, custom content still closed: marks stay, See Cartographer returns', () => {
    H.open = [DOOR.REALM];
    render(<LandingBelowFold isMobile={false} onNavigate={() => {}} />);
    expect(marks().length).toBe(3);
    expect(screen.getByRole('button', { name: new RegExp(tl('realm.cta')) })).toBeTruthy();
    expect(screen.getByText(tl('realm.micro'))).toBeTruthy();
  });
  test('every door opened by the double: no mark, See Cartographer as before', () => {
    ALL_OPEN();
    const onNavigate = vi.fn();
    render(<LandingBelowFold isMobile={false} onNavigate={onNavigate} />);
    expect(marks()).toEqual([]);
    const cta = screen.getByRole('button', { name: new RegExp(tl('realm.cta')) });
    expect(screen.getByText(tl('realm.micro'))).toBeTruthy();
    fireEvent.click(cta);
  });
});

describe("row 39 — the price page's search description (seo.js)", () => {
  test('door closed: the clause that sells the Realm is withheld', async () => {
    vi.resetModules();
    const { VIEW_DESCRIPTIONS } = await import('../../src/lib/seo.js');
    expect(VIEW_DESCRIPTIONS.pricing).toBe('SettlementForge pricing. Generate and save settlements for free, or unlock AI narration.');
  });
  test('door opened by the double: the description as it read', async () => {
    H.open = [DOOR.REALM];
    vi.resetModules();
    const { VIEW_DESCRIPTIONS } = await import('../../src/lib/seo.js');
    expect(VIEW_DESCRIPTIONS.pricing).toBe('SettlementForge pricing. Generate and save settlements for free, or unlock the Realm, AI narration, and cross-settlement simulation.');
  });
});
