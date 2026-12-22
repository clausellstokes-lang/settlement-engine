/**
 * Human-facing copy for the manual custom-content editor.
 *
 * Field truth comes from the canonical manifest. These strings explain that
 * truth in product language; they never grant a field additional authority.
 */

import { td } from '../../copy/deityAuthoring.js';

export const CUSTOM_CONTENT_FIELD_HINTS = Object.freeze({
  category: 'Which part of settlement life this belongs to and where it appears in the dossier. This classifies presentation; it does not add an unregistered simulation rule.',
  authority: 'Whose authority stands behind it.',
  defenseRole: 'What it does for the defence.',
  essential: 'It stands in almost every settlement it fits. Without this, it appears by chance.',
  foodImpact: 'Whether it adds to a settlement’s food or eats from it.',
  tags: 'Separate them with commas.',
  commodities: 'Separate them with commas.',
  satisfies: 'The trade category this good can satisfy. Registered demand categories are mechanical; a custom category remains presentation until a consumer is registered.',
  criticality: 'A critical resource or service always appears where it can. The others appear by chance.',
  economicWeight: 'How much it counts there.',
  magical: 'It is arcane or enchanted.',
  criminal: 'It is against the law.',
  tierMin: 'The smallest settlement it can appear in.',
  tierMax: 'The largest settlement it can appear in. Leave it empty for no limit.',
  sceneProfileId: 'The kind of building in the 3D view.',
  landmarkLevel: 'How much the building stands out in the 3D view.',
  materialFamily: 'A bounded material family interpreted by TownScene; arbitrary textures and shaders are not accepted.',
  glyph: 'The building’s outline, on the map and in the 3D view.',
  archetype: 'For example: merchant guild, thieves’ cabal, or knightly order.',
  agenda: 'What this power is trying to achieve.',
  scale: 'How much reach and influence this power has.',
  methods: 'How it pursues its agenda, such as bribery, force, or diplomacy.',
  alignmentAxis: td('form.alignmentHint'),
  lawAxis: td('form.lawHint'),
  rankAxis: td('form.rankHint'),
  portfolio: td('form.portfolioHint'),
  domain: td('form.domainHint'),
  motifElement: 'The image this tradition is built around.',
  motifAct: 'How the settlement keeps it.',
  epithet: 'The dossier shows it under the tradition. You may leave it empty.',
});

export const CUSTOM_CONTENT_FIELD_LABELS = Object.freeze({
  authority: 'Kind of authority',
  essential: 'Core',
  defenseRole: 'Role in defence',
  foodImpact: 'Effect on food',
  economicWeight: 'Weight in the economy',
  satisfies: 'Trade category',
  sceneProfileId: 'Building',
  landmarkLevel: 'Prominence',
  materialFamily: 'Material',
  glyph: 'Outline',
  tierMin: 'Smallest size',
  tierMax: 'Largest size',
  criticality: 'How needed',
  affects: 'What it touches',
  archetype: 'Kind of power',
  scale: 'Reach',
  motifElement: 'Founding image',
  motifAct: 'Observance',
  epithet: 'Line in the dossier',
  alignmentAxis: td('form.alignmentLabel'),
  lawAxis: td('form.lawLabel'),
  rankAxis: td('form.rankLabel'),
  portfolio: td('form.portfolioLabel'),
  domain: td('form.domainLabel'),
});

/** The name over a field, and the name its empty state is called by. @param {string} field */
export const customContentFieldLabel = (field) => CUSTOM_CONTENT_FIELD_LABELS[field]
  || field[0].toUpperCase() + field.slice(1).replace(/([A-Z])/g, (letter) => ` ${letter.toLowerCase()}`);

/**
 * The charset wall speaks in COPY KEYS, never in prose.
 *
 * The leaf hands the editor a typed code and the detail that goes with it. This
 * map is the only place a code becomes a key, so a new code is a compile-time
 * hole rather than a blank line beside a field. The surface reaches the reader
 * as a product noun through its own sub-map: a class token like `world-book`
 * never appears on a customer surface.
 */
export const CUSTOM_CONTENT_CHARSET_HINTS = Object.freeze({
  uncovered_codepoint: 'errors.customContentCharset.uncovered_codepoint',
  control_character: 'errors.customContentCharset.control_character',
  bidi_override: 'errors.customContentCharset.bidi_override',
  invisible_format: 'errors.customContentCharset.invisible_format',
  malformed_encoding: 'errors.customContentCharset.malformed_encoding',
  length: 'errors.customContentCharset.length',
});

/** The copy key for a surface class token. */
export const CUSTOM_CONTENT_CHARSET_SURFACE_KEY = 'errors.customContentCharset.surface';
