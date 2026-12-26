/**
 * pricing/PricingBands.jsx - the pricing page's sections, composed in the site grammar
 * (SITE-PAGE PRICING, seventeenth chair; sample 2, `samples/pricing/new.html`). Statically imported
 * by the lazy PricingPage chunk - same chunk, zero eager.
 *
 *   - ComparisonTable     - THE PLAN TABLE: the plans' names, prices and buttons over THE
 *                           ENTITLEMENT LADDER's rows (the cards and the comparison, merged)
 *   - FounderCharterBand  - the Charter's section (config-derived)
 *   - SurveyorBand        - the Surveyor's section, with the task menu under it
 *   - TaskMenu            - named tasks · flat credits · ≈$ anchor, a ruled table
 *   - PricingFaq          - the questions, native details on hairlines
 *
 * Copy: the lazy pricingPage namespace (copy/pricingPage.js tp()) + the legacy
 * pricing.* keys where the old cards already own them. Numbers: config only.
 */

import { getActivePacks, getTierDisplayName, SINGLE_DOSSIER_ON_SALE, TIERS } from '../../config/pricing.js';
import {
  approxDollarsForCredits, SURVEYOR_SURFACE, } from '../../config/pricingDisplay.js';
import { ENTITLEMENT_LADDER, RETENTION_MONTHS } from '../../config/entitlementLadder.js';
import { FREE_SAVE_LIMIT } from '../../config/tierFacts.js';
import { FOUNDER_SEAT_CAP } from '../../lib/founderSeats.js';
import { creditsOpen, purchasesOpen, surveyorButtonShown } from '../../lib/launchGate.js';
import { tp } from '../../copy/pricingPage.js';
import { t, tierPriceSlot } from '../../copy/index.js';
import { GOLD_SOFT, SP } from '../theme.js';
import Button from '../primitives/Button.jsx';
import AvailableAtLaunchPill from '../primitives/AvailableAtLaunchPill.jsx';
// THE DOORS (lib/underDevelopment.js, the owner's order of 2026-12-06): a row that sells a
// closed thing wears the two words beside its name while its door is closed.
import UnderDevelopmentMark from '../UnderDevelopmentMark.jsx';
import { DOOR, doorClosed } from '../../lib/underDevelopment.js';
import { NEW_CAMPAIGN_SHOWN } from '../../config/bookmarkLines.js';
import AvailableAtLaunchMark from './AvailableAtLaunchMark.jsx';
import { PlanTagline } from './PricingTierCards.jsx';

/** The comparison rows (ENTITLEMENT_LADDER ids) that sell a closed thing, and its doors. The Realm's part
 *  wears its one mark beside its heading (ComparisonTable), and no line under it wears one. */
export const CLOSED_LADDER_ROWS = Object.freeze({
  'custom-content': [DOOR.CUSTOM_CONTENT],
});
/**
 * The task menu's tasks (copy keys) that build a closed thing, and its doors. While the Surveyor itself is closed
 * (lib/launchGate.js surveyorButtonShown) its heading wears the one mark and no task under it wears one.
 */
export const CLOSED_TASKS = Object.freeze({
  customContent: [DOOR.CUSTOM_CONTENT],
  constructRealm: [DOOR.REALM],
  autonomy: [DOOR.REALM],
});
/** The configured tasks no page runs: a price and no screen, so the task table does not print them. */
export const TASKS_NOT_PRINTED = Object.freeze(['brief', 'parley']);
/**
 * The FAQ's sentences that say a closed thing runs, and their doors (the census's class W,
 * the chair's T-4 (d) as corrected): each is NOT RENDERED while any of its doors is closed,
 * with the space before it; no word of its answer changes and no mark is set; with the doors
 * open the answer reads as it did. Keyed by the sentence's own words in copy/pricingPage.js
 * `band5.items` (tests/components/sellingDoors.test.jsx holds that the key is still there).
 * It holds none today: RULED-4 PR5 cut the one sentence it withheld, in every state of the doors (T-29).
 */
export const CLOSED_FAQ_SENTENCES = Object.freeze({});
/** An FAQ answer as the page shows it: every sentence above whose door is closed cut out. */
const faqAnswerShown = (answer) => Object.entries(CLOSED_FAQ_SENTENCES).reduce(
  (text, [sentence, doors]) => (doors.some((d) => doorClosed(d)) ? text.replace(` ${sentence}`, '') : text),
  answer,
);

/** The ladder rows the plan table does not print (the sample's ruling 5: "The full deterministic engine"; one settlement's PDF while none is sold). */
export const LADDER_ROWS_NOT_PRINTED = Object.freeze(['same-engine', ...(SINGLE_DOSSIER_ON_SALE ? [] : ['export-bundle'])]);

/** Whether the plan table prints a row now: no word of enhancements while credits are closed. @param {{ id: string }} row */
const rowPrinted = (row) => !LADDER_ROWS_NOT_PRINTED.includes(row.id) && (row.id !== 'narration' || creditsOpen());

/** The one tick and its spoken word (the grammar's device 5: one tick, the key in words). */
function Tick() {
  return <><span className="sg-tick" aria-hidden="true" /><span className="sg-vh">{tp('band4.included')}</span></>;
}

/** A plan's missing cell: the quiet mark, a hyphen (never a long dash), and its words spoken alone. */
function NotIncluded() {
  return <><span className="pr-none" aria-hidden="true">-</span><span className="sg-vh">{tp('band4.notIncluded')}</span></>;
}

/**
 * One plan's button in the action row (what TierCard drew, unchanged in what it does). `gold`: the one
 * gold action of the page (Subscribe while purchases are open; Start free while they are closed).
 * `ctaDisabled` (LD-6 item 2, the hydration gate) blocks the CHECKOUT under its own label.
 * `notConfigured` (a paid plan while payments are not configured) is computed by PricingPage, which reads
 * `isConfigured`: this file's import of it is retired (packet MB-4).
 */
function PlanButton({ cta, gold, loading, ctaDisabled, notConfigured }) {
  // A reader's own plan is a state, not a control (the strict pass, unit B, row 27: the readers' C1 and R2).
  if (cta.kind === 'current') return <p className="pr-terms">{cta.label}</p>;
  // THE LAUNCH GATE (lib/launchGate.js), narrowed to the CHECKOUT action: only a 'purchase' CTA
  // (Cartographer's Subscribe) is closed until launch; 'manage', 'current' and 'navigate' stay live.
  const launchLocked = !purchasesOpen() && cta.kind === 'purchase';
  const busyWords = tp(cta.kind === 'manage' ? 'band4.openingBilling' : 'band4.openingCheckout');
  const button = (
    <Button
      type="button"
      onClick={cta.onCta}
      disabled={launchLocked || loading || notConfigured || ctaDisabled}
      variant={gold ? 'primary' : 'secondary'}
      size="lg"
      fullWidth
      style={{ minHeight: 44, ...(cta.state ? { marginTop: SP.sm } : null), ...(launchLocked ? { flexWrap: 'wrap' } : null) }}
      aria-disabled={notConfigured || undefined}
    >
      {loading ? busyWords : cta.label}
      {/* CURES LOOK 1, unit (5) (X-8 point 6 (5)): no pale box; the words on a line of their own under the label,
          small light letters on the purple. The launch skin is otherwise unchanged. */}
      {launchLocked && (
        <AvailableAtLaunchPill
          style={{ flexBasis: '100%', justifyContent: 'center', padding: 0, color: GOLD_SOFT, fontWeight: 600 }}
        />
      )}
    </Button>
  );
  // The plan the reader is on says so above its button (row 734).
  return cta.state ? <><p className="pr-terms">{cta.state}</p>{button}</> : button;
}

// THE PLAN TABLE (sample 2, rulings 1 to 5): the two plans as columns; their names and prices; their
// buttons; then THE ENTITLEMENT LADDER (the owner's 2026-07-17 ruling as config), grouped by area. The
// sentence on a realm set to living stands under the Simulation group's head (ruling 4).
/**
 * ⛔ WHAT READS AS MONEY IN A LADDER CELL — the SAME detector
 * tests/components/lockedPriceSlots.census.test.js applies to the price slots, written once here so
 * the render and the census cannot come to disagree about which cells are priced. A currency mark,
 * not a bare digit: a ladder cell legitimately says "3" (the free plan's 3 saves, under "Library saves"),
 * and that is not an offer.
 */
const CELL_QUOTES_MONEY = /[$£€]/;

export function ComparisonTable({ plans = [], simulationVariant = false }) {
  const purchasesAreOpen = purchasesOpen();
  const areas = tp('band4.areas') || {};
  const rowLabels = tp('band4.rows') || {};
  const cell = (v) => (v === true ? null : v === false ? tp('band4.notIncluded') : String(v));
  /**
   * ⭐ NO PRICE PRINTS UNRESOLVED WHILE PURCHASES ARE LOCKED (ODQ §934.63 F16, under the §934.24
   * addendum): a priced cell wears the lock mark beside it. Derived from the cell's own text.
   */
  const lockedCell = (text) => !purchasesAreOpen && text !== null && CELL_QUOTES_MONEY.test(text);
  const valueCell = (v, key) => {
    const text = cell(v);
    return (
      <td key={key} className="pr-fig">
        {/* Row 61, RULED (the chair, 04:12 UTC on 2026-12-16): a plan's missing cell prints no words, only a hyphen in the
            secondary ink, its meaning "Not included" for a screen reader alone. */}
        {text === null ? <Tick /> : v === false ? <NotIncluded /> : text}
        {lockedCell(text) && <AvailableAtLaunchMark />}
      </td>
    );
  };
  return (
    <div className="sg-table-wrap">
      <table className="sg-table pr-plans">
        <caption id="pricing-tiers-heading" className="sg-vh">{t('pricing.tiers.heading')}</caption>
        {/* Each plan's name is its column's head, printed once (the chair's ruling (b)); its tagline
            and its price stand under it in the price row. */}
        <thead>
          <tr>
            <th scope="col">{tp('band4.columns.feature')}</th>
            {plans.map(({ tier }) => (
              <th key={tier.key} scope="col" id={`tier-${tier.key}-name`}>
                {getTierDisplayName(tier.legacyKey) || t(`pricing.tiers.${tier.key}.name`)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          <tr className="pr-price-row pr-stack">
            <td className="pr-label" aria-hidden="true" />
            {plans.map(({ tier, audienceLine }) => {
              const { label, sub } = tierPriceSlot(tier.key);
              return (
                <td key={tier.key}>
                  <PlanTagline tierKey={tier.key} audienceLine={audienceLine} simulationVariant={simulationVariant} />
                  <span className="pr-price">{label}</span>
                  {sub && <> <span className="pr-per">{tier.billing === 'monthly' ? tp('band4.period') : sub}</span></>}
                  {tier.priceCents > 0 && <AvailableAtLaunchMark />}
                </td>
              );
            })}
          </tr>
          <tr className="pr-act-row pr-stack">
            {/* The buttons' row heard by a screen reader as "Action"; no visible word (the sample's). */}
            <th scope="row" className="pr-act-label"><span className="sg-vh">{tp('band4.columns.action')}</span></th>
            {plans.map((p) => (
              <td key={p.tier.key}>
                <PlanButton {...p} />
                {/* Under the subscribing plan's button: when the charge falls and how to stop it (the Terms'). */}
                {p.tier.billing === 'monthly' && <p className="pr-terms">{tp('band4.billing')}</p>}
              </td>
            ))}
          </tr>
        </tbody>
        {orderByName(ENTITLEMENT_LADDER.filter((group) => group.rows.some(rowPrinted)), (group) => areas[group.area] || group.area).map((group) => (
          <tbody key={group.area}>
            <tr className="sg-group">
              <th scope="rowgroup" colSpan={3}>
                {areas[group.area] || group.area}
                {group.area === 'simulation' && <UnderDevelopmentMark doors={DOOR.REALM} />}
              </th>
            </tr>
            {group.area === 'ai' && (
              // THE PAGE'S OWN ROW, NOT A LADDER ROW (the chair's ruling (a)): the monthly allowance a card
              // line used to state, its figure from the pricing configuration, "Not included" the ladder's own.
              <tr>
                <th scope="row">{tp('band4.narrativeCreditsRow')}</th>
                {valueCell(false, 'free')}
                {valueCell(TIERS.cartographer.monthlyCredits, 'cartographer')}
              </tr>
            )}
            {group.area === 'simulation' && (
              <tr className="pr-note">
                <td colSpan={3}>{tp('band2.serviceLine')}</td>
              </tr>
            )}
            {orderByName(group.rows.filter(rowPrinted), (row) => rowLabels[row.id] || row.id).map((row) => (
              <tr key={row.id}>
                <th scope="row">
                  {rowLabels[row.id] || row.id}
                  {row.id === 'surveyor-stages' && <UnderDevelopmentMark closed={!surveyorButtonShown()} />}
                  {row.id === 'campaigns' && <UnderDevelopmentMark closed={!NEW_CAMPAIGN_SHOWN} />}
                  {CLOSED_LADDER_ROWS[row.id] && <UnderDevelopmentMark doors={CLOSED_LADDER_ROWS[row.id]} />}
                </th>
                {valueCell(row.free, 'free')}
                {valueCell(row.cartographer, 'cartographer')}
              </tr>
            ))}
          </tbody>
        ))}
      </table>
    </div>
  );
}

// The Founder Charter's section. ⛔ THIS SECTION SELLS NOTHING (DESIGN_FOUNDERS_HALL §1/§5, ODQ §118):
// a chair is given, not sold; the CTA only navigates (PricingPage never hands it a 'purchase' cta).
// `isPrimaryCta` is still ACCEPTED (callers pass it) and is explicitly unread (MB-4).
export function FounderCharterBand({ founderSeatsRemaining, cta, isPrimaryCta: _isPrimaryCta }) {
  const seats = FOUNDER_SEAT_CAP;
  return (
    <section className="sg-block" aria-labelledby="founder-charter-name">
      <h3 id="founder-charter-name">{tp('band2.charter.name')}</h3>
      <div className="sg-prose">
        <p>{tp('band2.charter.lead', { seats })}</p>
        {typeof founderSeatsRemaining === 'number' && (
          <p>{tp('band2.charter.chairsHeld', { held: seats - founderSeatsRemaining, seats })}</p>
        )}
      </div>
      <p className="sg-actions pr-gap">
        {/* One button to the Hall (the strict pass, unit B, row 99): a second to the same place went. */}
        <Button type="button" onClick={cta.onCta} variant="secondary" size="lg" style={{ minHeight: 44 }}>
          {cta.label}
        </Button>
      </p>
    </section>
  );
}

// The Surveyor's section (the AI lane: task-priced + BYOK, never a lookalike subscription), with the
// task menu directly under it.
export function SurveyorBand() {
  return (
    <section className="sg-block" aria-labelledby="tier-surveyor-name">
      <hr className="sg-rule" />
      <h2 id="tier-surveyor-name">{tp('band2.surveyor.name')}<UnderDevelopmentMark closed={!surveyorButtonShown()} /></h2>
      <div className="sg-prose">
        <p>{tp('band2.surveyor.lead')}</p>
        {/* The page that takes a key of one's own waits behind this switch (NEW WORDS 13, row 944), and so does the offer. */}
        {surveyorButtonShown() && <p>{tp('band2.surveyor.byok')}</p>}
      </div>
      <TaskMenu />
    </section>
  );
}

// The task menu: named tasks · flat credits · ≈-dollar anchor. Rows derive from
// SURVEYOR_SURFACE.taskCosts (PROVISIONAL, owner-queued), the narration's price standing under the credit packs; the ≈$
// derives from the starter-pack anchor. A ruled table.
export function TaskMenu() {
  // The pack whose price per credit the dollar figures use (`approxDollarsForCredits`): the starter pack.
  const starterPack = Object.values(getActivePacks()).find((p) => p.tier === 'starter') || Object.values(getActivePacks())[0];
  const taskNames = tp('band3.taskMenu.tasks') || {};
  // Fewest credits first, the price printed on each row; equal prices A to Z (LISTS 159).
  const rows = Object.entries(SURVEYOR_SURFACE.taskCosts).filter(([key]) => !TASKS_NOT_PRINTED.includes(key))
    .sort(([a, x], [b, y]) => x - y || compareNames(taskNames[a] || a, taskNames[b] || b));
  return (
    <>
      <h3 id="task-menu" className="pr-h3-gap">{tp('band3.taskMenu.heading')}</h3>
      <div className="sg-table-wrap">
        <table className="sg-table pr-tasks">
          <thead>
            <tr>
              <th scope="col">{tp('band3.taskMenu.heads.task')}</th>
              <th scope="col" className="sg-num">{tp('band3.taskMenu.heads.credits')}</th>
              <th scope="col" className="sg-num">{tp('band3.taskMenu.heads.estimate')}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(([key, credits]) => (
              <tr key={key}>
                <th scope="row">
                  {taskNames[key] || key}
                  {CLOSED_TASKS[key] && surveyorButtonShown() && <UnderDevelopmentMark doors={CLOSED_TASKS[key]} />}
                </th>
                <td className="sg-num">{credits}</td>
                <td className="sg-num">{approxDollarsForCredits(credits)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="sg-prose pr-after">
        {starterPack && <p>{tp('band3.taskMenu.estimate', { credits: starterPack.credits })}</p>}
      </div>
    </>
  );
}

// The objection-first FAQ - native details/summary on hairlines (zero-JS accessible), config facts
// interpolated.
export function PricingFaq() {
  const items = tp('band5.items') || [];
  const vars = { freeSaves: FREE_SAVE_LIMIT, retentionMonths: RETENTION_MONTHS };
  const fill = (s) => String(s).replace(/\{(\w+)\}/g, (m, name) =>
    Object.prototype.hasOwnProperty.call(vars, name) ? String(vars[name]) : m);
  return (
    <section className="sg-block" aria-labelledby="pricing-faq-heading">
      <hr className="sg-rule" />
      <h2 id="pricing-faq-heading">{tp('band5.heading')}</h2>
      <div className="pr-faq sg-prose">
        {items.map((item) => (
          <details key={item.q}>
            <summary>{item.q}</summary>
            <p>{fill(faqAnswerShown(item.a))}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
import { compareNames, orderByName } from '../../design/organic/lookOrder.js'; // LISTS 29; at the end of the file, so no cited line moves
