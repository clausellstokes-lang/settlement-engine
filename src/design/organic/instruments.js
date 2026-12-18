/**
 * design/organic/instruments.js — THE INSTRUMENT PALETTE (Organic Craft law §2/§6).
 *
 * The artifact/instrument split needs its OWN fills: instruments (buttons, controls,
 * pickers) are machined and quiet, but they still owe every state a legible contrast
 * (label/fill, boundary/ground). These are the reserved instrument fills — a small,
 * closed set so a button is never a one-off literal: the quiet fill, its ink, the
 * perceivable boundary, and the one primary (gold) fill with ink on it. Light + a
 * field variant (the dim ground needs its own fills). Every pairing here is a proven
 * ≥AA / ≥1.4.11 combination from the shipped palette; verified at every state in
 * tests/design/contrast.test.js. Token-def file; lazy.
 */

export const INSTRUMENT = Object.freeze({
  fill:       '#F4EAD0',  // quiet instrument surface (= parchment-100)
  ink:        '#2C2210',  // ink ON the quiet fill (= ink-800; 13:1)
  border:     '#A6863C',  // instrument boundary, perceivable on card + page (= BORDER_STRONG; ≥3:1)
  primary:    '#C9A24C',  // the ONE primary/CTA fill (= gold-500)
  primaryInk: '#1B1408',  // ink ON the primary fill (= ink-900; ink-on-gold ≈7.6:1)
  // THE INK BLOTS (LOOK BUTTONS 1; the owner's words of 2026-12-15, the twenty-first chair's B2). A button that drew
  // a square is a patch of its ink fading to the paper; the blot has no line, so its ink carries the boundary
  // (>=3:1 on card and page) and its words read on it (>=4.5:1). The main action keeps `primary` above.
  // THE MAIN BUTTON ON THE PAPER (CURES LOOK B 1, unit (18); the chair's ruling told to the owner at about 01:17 UTC on
  // 2026-12-16): a deeper gold, its edge about 3.2:1 against the page where `primary` stands at about 2.2:1. On a
  // painting or a dark ground the button keeps `primary` (styles/a11y.css, this seat's section re-points the token).
  blotGold:      '#AE8222',  // the main action on paper (3.21 page FBF5E6, 2.91 card F4EAD0)
  blotGoldInk:   '#1B1408',  // its words (= ink-900; 5.23:1)
  blotSepia:     '#A08060',  // an ordinary action (3.54 card, 3.36 page)
  blotSepiaInk:  '#1B1408',  // its words (= ink-900; 5.00:1)
  blotRed:       '#8B2E2E',  // a dangerous action: the rubric oxblood (8.06 card, 7.64 page)
  blotRedInk:    '#FBF5E6',  // its words, the paper's colour (= parchment-50; 7.64:1)
  blotChosen:    '#1B1408',  // the chosen option: ink-900 (17.71 card, 16.78 page)
  blotChosenInk: '#FBF5E6',  // its words, the paper's colour (16.78:1)
  blotWash:      '#E6DBC6',  // not pressable: a faint wash (an inactive control owes no boundary)
  blotWashInk:   '#6B5340',  // its words (5.22:1)
  // THE SIGNED TABLE (B2 (7), signed 2026-12-15): five variants keep their own hue as a full ink, the paper's words.
  blotAi:          '#5A6E82',  // ai: slate-500 (5.11 card, 4.84 page)
  blotAiInk:       '#FBF5E6',  // its words (4.84:1)
  blotAiSolid:     '#435463',  // aiSolid: slate-700 (7.58 card, 7.18 page)
  blotAiSolidInk:  '#FBF5E6',  // its words (7.18:1)
  blotSuccess:     '#3F6831',  // success: green-700 (6.29 card, 5.97 page)
  blotSuccessInk:  '#FBF5E6',  // its words (5.97:1)
  blotWarning:     '#8A5212',  // warning: amber-700 (6.18 card, 5.86 page)
  blotWarningInk:  '#FBF5E6',  // its words (5.86:1)
  blotInfo:        '#2A3A7A',  // info (10.26 card, 9.73 page)
  blotInfoInk:     '#FBF5E6',  // its words (9.73:1)
});

// THE GREY BLOT (BLOT 1; the owner's words of 2026-12-18: "Black means chosen but let's add grey"). Black also shows under
// the pointer on a press that rests with no blot, to say that it can be pressed; while the pointer is on another choice
// of the same set, the chosen one of that set turns grey: "we are currently here while you are considering that there".
// The grey is the chosen black THINNED, as ink is thinned with water: sixty-two parts of `blotChosen` in a hundred upon
// the paper. Lighter than the black (3.40:1 between them), darker than the wash of a press that cannot be pressed
// (3.92:1), lighter than the sepia's words and set apart from it by the paper's words. It is read by the LATE sheet
// alone (styles/blot.css), so it is projected to its own late file (styles/blot/blot-inks.css), never to the eager
// :root block: the first paint carries not a byte of it.
export const LATE_INSTRUMENT = Object.freeze({
  blotGrey:    '#706A5C',  // the chosen one while another choice of its set is under the pointer (4.94 page, 4.49 card)
  blotGreyInk: '#FBF5E6',  // its words, the paper's colour, as the black's (4.94:1)
});

export const FIELD_INSTRUMENT = Object.freeze({
  fill:       '#2C2416',  // the lifted field panel (= FIELD_INK.panel)
  ink:        '#ECE0C6',  // field ink on the panel (11.7:1)
  border:     '#907E56',  // a perceivable warm boundary on the dark ground (≥3:1 on ground + panel)
  primary:    '#D9B566',  // the warm gold primary on the dark ground (= FIELD_RUBRIC.entry)
  primaryInk: '#1B1408',  // ink on the warm gold
});
