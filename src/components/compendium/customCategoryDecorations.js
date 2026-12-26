/**
 * UI-only decoration for custom-content categories.
 *
 * Semantic category data belongs to the icon-free manifest. Colors remain here so
 * domain, compiler, pack, and edge consumers never import presentation dependencies.
 */

import { inked, swatch } from '../theme.js';

export const CUSTOM_CATEGORY_COLORS = Object.freeze({
  institutions: inked('#1a3a7a'),
  services: inked('#0e7c86'),
  resources: swatch.inkMag,
  stressors: inked('#8b2e2e'),
  tradeGoods: inked('#a0762a'),
  deities: inked('#7c3aed'),
  traditions: swatch['#8A5A1A'],
  factions: inked('#6a1a4a'),
  supplyChains: inked('#a0762a'),
});

