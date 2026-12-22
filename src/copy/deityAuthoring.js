/**
 * copy/deityAuthoring.js — the `deityAuthoring.*` copy namespace + its `td()`
 * lookup for the Phase 5 W-C4 deity-authoring cluster (the Compendium custom
 * deity form + effect preview + activation strip, and the settlement editor's
 * patron/cult assignment panel).
 *
 * WHY ITS OWN MODULE (not inside en.js) WITH A LOCAL LOOKUP: en.js rides the
 * EAGER first-paint entry chunk (App.jsx statically imports `t` from
 * copy/index.js). This cluster's strings are only ever needed behind the LAZY
 * Compendium chunk (CustomContent) and the LAZY dossier chunk (the settlement
 * editor's assignment panel), never at first paint — and the first-paint byte
 * budget is razor-thin. So this namespace is lazily SEGMENTED exactly like
 * copy/landing.js: both the copy AND its resolver ride the lazy chunks that
 * import them, so the hot app-wide t()/resolve() path in copy/index.js — and
 * the first-paint closure — are untouched. This is the "namespace-level lazy
 * segmentation of the copy registry" sanctioned pattern for deep surfaces.
 *
 * The axis explanations are the ONE prose source describing what each authoring
 * axis DOES in the engine. The effect PREVIEW derives its couplings from the
 * engine's own describeDeityEffects (numbers never re-typed); the stance/synergy
 * band prose lives here so it is never duplicated across the preview.
 */

export const deityAuthoring = {
  // ── The authoring form (Compendium · Custom Content · Deities) ──────────────
  form: {
    heading:      'Homebrew deity',
    intro:        'A god your settlements can worship. Once it is a settlement’s patron, its alignment, law and rank change that settlement.',
    nameLabel:    'Name',
    namePlaceholder: 'e.g. Aurelion, the Dawnfather',
    // Moral axis (alignmentAxis) — good/evil/neutral.
    alignmentLabel: 'Alignment',
    alignmentHint:  'Under a good god, institutions expose corruption and choose honest successors. Under an evil one, corruption can take root even without organized crime. A neutral god changes neither.',
    // Order axis (lawAxis) — lawful/chaotic/neutral.
    lawLabel:       'Law',
    lawHint:        'A lawful god strengthens order and a traditional ruler’s right to rule. A chaotic god weakens both, and people put up with more corruption. A neutral god changes neither.',
    // Rank (rankAxis) — major/minor/cult.
    rankLabel:      'Rank',
    rankHint:       'How far the faith reaches. A major god gives religion great authority and can make the law on magic stricter. A minor god gives it some, a cult very little.',
    // Portfolio (free-text flavor, ZERO mechanics).
    portfolioLabel: 'Portfolio',
    portfolioHint:  'What the god is “of”, in your own words, with its myths and the tone of its worship. It is shown with the god and changes nothing else.',
    portfolioPlaceholder: 'Such as “sunrise oaths, honest courts, and the first seed of spring”',
    // Domain (short display sphere).
    domainLabel:    'Domain',
    domainHint:     'One word for what the god rules over, such as “sun”. It is shown with the god and changes nothing else.',
    domainPlaceholder: 'e.g. sun',
    temperNote:     'Temperament follows from alignment and law: evil and chaos make a god warlike, good and law make it peaceful.',
  },

  // ── The single-source effect preview ("This god will…") ───────────────────
  preview: {
    heading:      'What worship changes',
    empty:        'Nothing yet. Choose its alignment, law or rank.',
    dormant:      'None of this begins until the god is a settlement’s patron.',
    stanceHeading: 'Toward other gods',
    synergyHeading: 'Under a ruler',
    stance: {
      goodConsolidated: 'Good faiths stand together and turn on evil rivals.',
      evilTransactional: 'An evil faith contests every rival, and keeps a pact only while it pays.',
      neutral:          'A neutral faith neither crusades nor schemes against its neighbours.',
    },
    synergy: {
      lawful:  'A lawful god upholds a traditional ruler’s right to rule.',
      chaotic: 'A chaotic god weakens a traditional ruler’s right to rule.',
      neutral: 'A neutral creed neither props nor undercuts the ruling mandate.',
    },
  },

  // ── The settlement-editor assignment panel (patron + cults) ─────────────────
  assign: {
    patronHeading:  'Patron deity',
    cultHeading:    'Cults',
    noPatron:       'None',
    imposePlaceholder: 'Add a cult…',
    noneToImpose:   'No other deities to add',
    remove:         'Remove',
    // Wave R-2 (atlas Gap 2b): the clear-ALL-cults door. One string, vetoable.
    clearAll:       'Remove all cults',
    noneAuthored:   'No deities yet. Create one in the Compendium.',
    // Wave R-5b (item 13b): the restore-from-world lane. When the living world
    // converts a settlement away from its patron, that god survives only in the
    // campaign record, and the pickers above list authored deities only. These
    // two strings are the door back. One string each, vetoable.
    worldFaithsGroup: 'Faiths this settlement has known',
    worldFaithsHint: 'Gods this settlement worships or once worshipped. Choose one to make it the patron.',
    tooSmall:       'This settlement is too small to sustain a cult beneath its patron. Larger settlements hold more faiths.',
    cultHint:       'A new cult takes the place of one with the same alignment and temperament. One that shares them with the patron contests the patron’s place. If there is no room for another, the weakest cult leaves.',
    // Non-premium (free / anon): the in-place upsell (never a dead control).
    upsellPatron:   'Assign a patron god to awaken the settlement’s religion layer.',
    upsellCta:      'Upgrade to premium',
    upsellTail:     'to author and assign deities.',
    // Lapsed premium: the owned embed stays, and the SHED direction stays open
    // (Wave R-5b, owner-ratified 2026-07-27 — the store seam's deityWriteGate has
    // always allowed a lapsed clear/remove; the panel used to hide the controls).
    // One string, vetoable. It must not promise assigning, which stays refused.
    lapsedNote:     'Your premium has lapsed. This settlement keeps its assigned faith, and you can still remove what it holds. Renew to assign again.',
  },

  // ── The pantheon-activation strip (OUR four milestones) ─────────────────────
  activation: {
    heading:        'How a god takes effect',
    live:           'In effect',
    dormant:        'Not yet',
    assignedLabel:  'Patron of a settlement',
    assignedDetail: 'A god changes nothing until a settlement worships it as its patron.',
    dynamicsLabel:  'Time advances',
    dynamicsDetail: 'In the Realm its faith then wins and loses settlements.',
    upsell:         'Author and assign your own gods with a premium campaign.',
    upsellCta:      'Upgrade to premium',
  },
};

/**
 * td — resolve a dotted key against the deityAuthoring namespace. Mirrors
 * copy/index's t() semantics (dotted path + optional {name} interpolation),
 * scoped to the `deityAuthoring` object so keys are relative: td('form.nameLabel'),
 * td('preview.stance.neutral'). Returns strings interpolated; returns nested
 * objects verbatim for callers that map over them. Loud in DEV on a miss, quiet
 * in PROD. @param {string} key @param {Record<string, unknown>} [vars]
 */
export function td(key, vars) {
  const parts = key.split('.');
  let cur = /** @type {unknown} */ (deityAuthoring);
  for (const p of parts) {
    if (cur == null || typeof cur !== 'object') { cur = undefined; break; }
    cur = /** @type {Record<string, unknown>} */ (cur)[p];
  }
  if (cur === undefined) {
    if (import.meta?.env?.DEV) console.warn(`[copy] missing deityAuthoring key: ${key}`);
    return key;
  }
  if (typeof cur === 'string' && vars) {
    return cur.replace(/\{(\w+)\}/g, (m, name) =>
      Object.prototype.hasOwnProperty.call(vars, name) ? String(vars[name]) : m);
  }
  return cur;
}
