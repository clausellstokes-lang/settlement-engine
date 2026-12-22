/**
 * copy/pricingPage.js — W-DOC: the five-band pricing page's NEW copy (brief §3),
 * lazily SEGMENTED off the eager en.js exactly like copy/landing.js: this
 * namespace + its local tp() resolver ride ONLY the lazy PricingPage chunk, so
 * first paint gains nothing. The legacy pricing.* namespace in en.js keeps
 * serving the tier cards / packs / A-B variant machinery it already serves.
 *
 * COPY LAW (brief §6 / ruling #6): ZERO hand-typed numbers. Every price, credit
 * cost, seat count, month figure, and ≈-dollar in these strings arrives by
 * {token} interpolation from config at render (pricing.js + entitlementLadder
 * + tierFacts). A number literal in this file is a bug.
 *
 * VOICE (brief §6): plain declarative sentences (the Foundry register); the
 * staccato-fragment style only as deliberate single moments; anti-gotcha
 * sentences state the promise mechanically, never as marketing reassurance.
 */

export const pricingPage = {
  // ── Band 1 — headline ─────────────────────────────────────────────────────
  // (The schema-wall AI line renders from en.js pricing.antiAi — evolved there,
  // one source; this module adds only the new bands' strings.)
  band1: {
    // The no-hidden-fees line (Stripe pattern), rendered under the header.
    noHiddenFees: 'The price on this page is the price at checkout, before tax. Prices are in US dollars.',
    // The checkout's failure on this page; its retry stands under it (the strict pass, unit B, row 9).
    checkoutFailed: 'Checkout could not start.',
  },

  // ── Band 2 — subscriptions ────────────────────────────────────────────────
  band2: {
    heading: 'Subscriptions',
    // What the fee buys, as the code runs it (P10, 2026-12-06): a living realm is
    // caught up in the browser when it is opened again, by whole weeks; no server
    // advances a world (tests/copy/livingWorldClaim.test.js).
    serviceLine: 'Set a realm to living. When you come back, time has passed: wars resolved, prices moved, chronicles written.',
    surveyor: {
      name: 'Surveyor AI tasks',
      lead: 'Comes with Cartographer. Narration needs only credits, on any plan.',
      body: 'An analyst for your world, prose briefs, session interpretation, and construction from intent, for Cartographer accounts. Every task has a set price. It proposes and never writes canon.',
      byok: 'Bring your own key: with your own Anthropic key, Anthropic bills you for the AI, and each task still costs its credits.',
      menuLink: 'See the task menu',
    },
    charter: {
      // The Founder band renders as a charter object, not a fourth card.
      //
      // ⛔ A CHAIR IS GIVEN, NEVER SOLD (DESIGN_FOUNDERS_HALL §1/§5, ODQ §118).
      // Every sale word is gone from this block on purpose: no price, no
      // "one payment", no "seats remaining" — the Hall's own covenant voice
      // forbids "remaining" as sale vocabulary, and the Hall already renders
      // "N of 30 chairs held". The two surfaces now speak one vocabulary.
      // Numbers stay interpolated from FOUNDER_SEAT_CAP; none is typed here.
      //
      // ⛔ EACH FACT ONCE (2026-09-18). The band said "{seats} chairs" three times
      // and "all by invitation" twice inside five rendered lines: the lead, the
      // sustainability sentence, and the counter (whose unavailable-count fallback
      // was a VERBATIM repeat of the lead's second clause). Repetition on a band
      // that sells nothing reads as insistence. The lead is now the one place that
      // states the cap and the invitation; the sustainability line makes its own
      // point; the fallback says what it is actually for, which is that the live
      // count could not be read.
      name: 'Founder chairs',
      lead: 'Everything in Cartographer, with no renewal. {seats} chairs, given by invitation.',
      chairsHeld: '{held} of {seats} chairs held.',
      chairsFallback: 'Chairs held are counted in the Hall.',
      cta: 'Request a chair',
    },
  },

  // ── Band 3 — the one-time lane ────────────────────────────────────────────
  band3: {
    heading: 'One-time purchases',
    // The $2.99 bundle LEADS the lane (the mourned a-la-carte pattern).
    bundle: {
      name: 'The settlement bundle',
      lead: '{price} buys one settlement’s dossier as a PDF.',
      // RULED by the twenty-first chair at 11:32 UTC on 2026-12-16 (CURES LOOK B 3, unit (64)): "Buy this dossier" is hidden for
      // release, so a visitor without an account can no longer buy; the bundle is bought from a saved settlement's page.
      body: 'You can download it again while the settlement stays in your Library, on any plan.',
      where: 'You buy it from a saved settlement’s page, with “Export dossier”.',
      cta: 'Forge a settlement',
    },
    packs: {
      heading: 'Credit packs',
      // The packs table's column heads (the sample's; `buy` for a screen reader only).
      heads: { pack: 'Pack', each: 'Per credit', buy: 'Buy' },
      note: 'Credits bought in a pack do not expire. Monthly Cartographer credits last until the end of the billing period they came with.',
    },
    taskMenu: {
      heading: 'The task menu',
      intro: 'Each task has a set price in credits.',
      // The task menu's column heads (the sample's): each task's credits and its dollar estimate in a cell of its own.
      heads: { task: 'Task', credits: 'Credits', estimate: 'Dollars' },
      // Task display names, keyed by the config's task keys (SURVEYOR_AI_COSTS
      // + the narrative schedule). Names only — costs interpolate from config.
      tasks: {
        analysis:            'Ask the analyst',
        brief:               'Compose a prose brief',
        interpret:           'Interpret a session',
        parley:              'Parley in character',
        customContent:       'Compile homebrew content',
        // ⚰ 'Design a bespoke map style' REMOVED — ODQ §763.2, Q-STYLE arm 2. This is the
        // PUBLIC task menu; leaving the row would have advertised, by name and price, a
        // capability with no surface left to invoke it.
        constructSettlement: 'Construct a settlement from intent',
        constructRealm:      'Construct a realm from intent',
        narrative:           'Narrate a settlement',
        dailyLife:           'Narrate daily life',
        progression:         'Narrate a progression',
        autonomy:            'Compose an autonomous run',
      },
      estimate: 'Dollar figures use the {credits}-credit pack’s price per credit.',
      // VERIFIED at the edges (creditFlow.ts runCreditedCall; generate-narrative
      // refundPolicy.ts): a failed task refunds automatically. The two
      // exceptions are the FAQ's own, word for word, and the Terms'.
      failurePolicy: 'A task that fails refunds its credits automatically, and you keep any text that had already arrived. They are spent if you leave the page while it runs, or if it reached its end with at least half of it written.',
      workedHeading: 'What a month costs',
      worked: [
        { persona: 'A weekly-table DM', formula: 'interpret ×4 + brief ×2', tasks: [['interpret', 4], ['brief', 2]] },
        { persona: 'A worldbuilder between campaigns', formula: 'constructSettlement ×2 + analysis ×4', tasks: [['constructSettlement', 2], ['analysis', 4]] },
      ],
      workedLine: '{persona}: {detail} = {credits} credits {approx}.',
    },
  },

  // ── Band 4 — the comparison table ─────────────────────────────────────────
  band4: {
    heading: 'Plans',
    engineNote: 'Every plan forges settlements the same way.',
    // The plan table's head: its first column's word; each plan's own head is the plan's name
    // (config/pricing.js), printed once. `action` heads the buttons' row for a screen reader only.
    columns: { feature: 'Capability', action: 'Action' },
    areas: {
      'world-generation': 'Settlements',
      'simulation':       'Realm',
      // The group key stays 'maps-exports' (the ladder's area id); only the WORDS move.
      // Its eight settlement-map rows left at §725/§726 and the export bundle is all
      // that remains, so a heading reading 'Maps & exports' would advertise a map the
      // table no longer contains — a trace on the website, which is the thing the
      // owner's ruling forbids. Vetoable: no cell, row, gate or price moves with it.
      'maps-exports':     'Exports',
      'ai':               'AI',
    },
    rows: {
      'every-size':       'Every size',
      'saves':            'Saved settlements',
      'custom-content':   'Custom gods, guilds, and goods',
      'gallery-viewing':  'Gallery viewing',
      'same-engine':      'The full simulator',
      'living-realm':     'The living Realm (advance time, neighbours)',
      'map-chains':       'Map chains',
      'interiors':        'Building interiors',
      'export-bundle':    'The settlement bundle',
      'surveyor-stages':  'Surveyor AI tasks',
    },
    // A monthly plan's period beside its price (the strict pass, unit B, row 24); the price slot's own key is also
    // printed by the teaser on Create, so this page prints its own.
    period: 'a month',
    // The page's own row in the AI group (the sixteenth chair's third pass, order 11): NOT a ladder
    // row; its figure is config/pricing.js TIERS.cartographer.monthlyCredits.
    narrativeCreditsRow: 'Credits every month',
    // Under the subscribing plan's button: the Terms' own two halves (TermsPage, Cartographer subscription).
    billing: 'Billed monthly. Cancel at any time; access continues to the end of the period paid for.',
    included: 'Included',
    notIncluded: 'Not included',
    // ⛔ SURVEYOR SITS IN THE TIER ROW AND HAD NO COLUMN HERE, so a reader who
    // compared the plans met two columns and was left to guess what happened to the
    // third band above. It gets a NOTE rather than a column because it is not a
    // plan: THE ENTITLEMENT LADDER's own `surveyor-stages` row reads 'Per task' under
    // the Cartographer column and no under the free one (config/entitlementLadder.js; the
    // owner, 2026-11-09: the Surveyor is "Premium only"). A third column would repeat the
    // Cartographer column.
    surveyorNote: 'Surveyor comes with Cartographer; its AI tasks are priced per task.',
  },

  // ── Band 5 — the objection-first FAQ ─────────────────────────────────────
  band5: {
    heading: 'Questions',
    items: [
      {
        q: 'What happens to my settlements if I cancel?',
        // The honest data-longevity answer (migration 023's actual semantics):
        // over-cap saves get a retention window, not silent survival.
        a: 'Your saved settlements are frozen, and you can reactivate up to {freeSaves}. The rest can be exported for {retentionMonths} months, then are deleted. A settlement whose PDF you bought is kept.',
      },
      {
        q: 'Do credits expire?',
        a: 'No, not those bought in a pack. Monthly Cartographer credits end with their billing period.',
      },
      {
        q: 'Can I buy a Founder chair?',
        a: 'No. The Founders’ Hall gives its {seats} chairs by invitation. Ask for one by letter in the Hall.',
      },
      {
        q: 'What if an AI task fails?',
        a: 'Its credits come back, and you keep any text that had already arrived. They are spent if you leave the page while it runs, or if it reached its end with at least half of it written.',
      },
      {
        q: 'Do I need a card to try it?',
        a: 'No. Forging is free without an account, and a free account adds saved settlements and every size. A card is asked for only when you buy.',
      },
    ],
  },
};

/**
 * tp — resolve a dotted key against the pricingPage namespace. Mirrors
 * copy/landing.js tl(): dotted path + {name} interpolation; arrays/objects
 * returned verbatim for components to map. Loud in DEV on a miss.
 */
export function tp(key, vars) {
  const parts = key.split('.');
  let cur = pricingPage;
  for (const p of parts) {
    if (cur == null || typeof cur !== 'object') { cur = undefined; break; }
    cur = cur[p];
  }
  if (cur === undefined) {
    if (import.meta?.env?.DEV) console.warn(`[copy] missing pricingPage key: ${key}`);
    return key;
  }
  if (typeof cur === 'string' && vars) {
    return cur.replace(/\{(\w+)\}/g, (m, name) =>
      Object.prototype.hasOwnProperty.call(vars, name) ? String(vars[name]) : m);
  }
  return cur;
}
