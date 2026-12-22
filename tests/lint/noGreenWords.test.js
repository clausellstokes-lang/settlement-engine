/**
 * noGreenWords.test.js: NO WORD IS PRINTED IN GREEN (INK 1; the owner's words of 23:45 UTC on 2026-12-21, "No green words").
 *
 * A word, a figure, a sign or a small icon beside a word takes the ink of the line it stands in. This walk reads every green
 * in the source (a literal whose hue is 80 to 170, or a green token by name) and fails on each one that the list below does
 * not leave. The list is what is no word: a map's drawing, a bar, a dot or a line of a chart, another company's mark, a rule,
 * the green blot under pale words, and a stored colour that no word reads. A row that leaves nothing fails too.
 */
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, test } from 'vitest';

const TOKEN = /\bGREEN(?:_BG|_DEEP)?\b|\bswatch\.success\w*|\bTAB_GOOD\b|\bpalette\.goodBar\b|--oc-btn-blotsuccess\b/g;
const HEX = /#[0-9a-f]{6}(?![0-9a-f])/gi;

function isGreen(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const chroma = g - Math.min(r, b);
  if (g < Math.max(r, b) || chroma < 10) return false;
  const hue = 120 + (60 * (b - r)) / chroma;
  return hue >= 80 && hue <= 170;
}

/** The greens of one source text: `[line, code]` for each line that holds one, comments and imports left out. */
export function greensIn(text) {
  const code = text.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, ' ')).replace(/^import [\s\S]*?from [^\n]*$/gm, (m) => m.replace(/[^\n]/g, ' '));
  return code.split('\n').map((l) => l.replace(/(^|[^:'"])\/\/.*$/, '$1')).flatMap((l, i) => (
    (l.match(HEX) || []).some(isGreen) || TOKEN.test(l) ? (TOKEN.lastIndex = 0, [[i + 1, l.trim()]]) : []));
}

/** `[file, a piece of the line, why it is no word's colour]` */
const LEAVE = [
  ['src/design/tokens.js', '', 'the values themselves: a colour is defined here and printed nowhere'],
  ['src/components/theme.js', '', 'the names the values are read by'],
  ['src/styles/organicVars.css', 'blotsuccess', 'the green blot under pale words ("Save to Library")'],
  ['src/design/organic/instruments.js', 'blotSuccess', 'the same blot'],
  ['src/components/primitives/Button.jsx', '--oc-btn-blotsuccess', 'the same blot'],
  ['src/components/settlement/eventComposer/EventComposerConstants.js', 'background: \'#1a5a28\', color: \'#fff\'', 'the ground of a press under pale words (read by nothing)'],
  ['src/components/map/WorldMapOverlays.jsx', 'swatch.info : swatch.success', 'the ground of the map\'s notice under pale words (the closed Realm)'],
  ['src/components/auth/authUI.jsx', 'fill="#34A853"', 'another company\'s mark'],
  ['src/components/auth/authUI.jsx', 'success: { bg: \'#f0faf2\'', 'a ground and a frame that nothing draws (guarded: the chair named the words alone)'],
  ['src/components/AccountMenu.jsx', 'isElevated ? SLATE : GREEN', 'the rule of the name\'s slip on the arrow; the name is ink'],
  ['src/design/townMapStyles.js', '', 'a map\'s drawing'],
  ['src/design/townMapExportPalette.js', '', 'a map\'s drawing'],
  ['src/components/map/TreeSymbols.jsx', '', 'a map\'s drawing'],
  ['src/components/map/TerritoryLayer.jsx', 'swatch[\'#1A5A28\']', 'a map\'s drawing'],
  ['src/components/map/TimelapseLayer.jsx', 'const GREW', 'a map\'s drawing'],
  ['src/components/map/TravelRingsLayer.jsx', 'color: GREEN', 'a map\'s ring and its key\'s stroke'],
  ['src/lib/regionalMapOverlay.js', '', 'a map\'s lines'],
  ['src/lib/supplyChains.js', 'color: \'#4a7a3a\'', 'a map\'s lines'],
  ['src/data/supplyChainData.js', 'color: \'#1a5a28\'', 'a map\'s lines, and stored in the towns'],
  ['src/domain/display/relationshipColors.js', 'trade_partner', 'a map\'s lines and a stripe; the print\'s words take the ink'],
  ['src/components/map/RealmComparisons.jsx', 'GREEN', 'a bar'],
  ['src/components/dossier/EngineSections.jsx', 'surplus: \'#1a5a28\'', 'a band\'s ground under pale words (drawn by no page)'],
  ['src/components/dossier/EngineSections.jsx', 'pct >= 50 ? GREEN', 'a bar'],
  ['src/components/admin/AdminTrendsShared.js', 'PALETTE', 'a chart\'s lines'],
  ['src/components/home/LandingArtifacts.jsx', 'const dotColor', 'a dot on the map\'s picture'],
  ['src/components/home/HomeSampleDossier.jsx', 'GREEN', 'a card\'s rule'],
  ['src/components/new/tabConstants.js', 'FACTION_COLORS', 'a chart\'s segments'],
  ['src/domain/display/threatAssessment.js', 'bandBarColor', 'a bar'],
  ['src/domain/display/threatAssessment.js', ': \'#1a5a28\';', 'a bar'],
  ['src/pdf/theme.js', 'goodBar', 'a bar'],
  ['src/pdf/theme.js', 'economy:', 'a chart\'s segments and a card\'s rule'],
  ['src/pdf/theme.js', 'adventuring:', 'a chart\'s segments and a card\'s rule'],
  ['src/pdf/sections/', 'palette.goodBar', 'a bar'],
  ['src/components/contentStudio/customContentLifecycleSupport.jsx', 'swatch.success', 'a rule and a wash beside ink words (a closed page)'],
  ['src/components/compendium/SupplyChainsManager.jsx', 'GREEN : AMBER', 'a rule (a closed page)'],
  ['src/components/settlements/CampaignImportPanel.jsx', 'GREEN : BORDER', 'a frame round ink words'],
  ['src/components/settlements/StructuredCampaignReconciliationParts.jsx', 'GREEN : BORDER', 'a frame round ink words'],
  ['src/components/surveyor/InterpretApplyPanel.jsx', 'GREEN : GOLD', 'a frame round ink words (a closed page)'],
  ['src/components/new/tabs/resourcesView.js', '1A5A28', 'a card\'s stripe, which no accent in use draws'],
  ['src/components/new/tabs/OverviewTab.jsx', 'accent: via.viable', 'an accent no row draws'],
  ['src/components/new/tabs/tabPalette.js', '', 'read by nothing'],
  ['src/design/organic/lampTones.js', 'NPC:', 'read by nothing'],
  ['src/components/InstitutionalGrid.jsx', 'swatch[\'#1A', 'read by nothing'],
  ['src/data/bandLadders.js', '', 'stored in the towns (the reference towns hold the values); no word reads it'],
  ['src/domain/rulingPower.js', 'color: \'#', 'stored in the towns; no word reads it'],
  ['src/domain/timeProgression.js', 'color: \'#', 'stored in the towns; no word reads it'],
  ['src/data/stressTypes.js', 'colour:', 'stored in the towns; a stripe'],
  ['src/generators/computeActiveChains.js', 'color:\'#2a4a2a\'', 'stored in the towns; no word reads it'],
  ['src/domain/state/bands.js', 'Stable:', 'a bar; the words beside it take the ink'],
  ['src/domain/display/safetySeverity.js', 'stable:', 'no word reads it'],
  ['src/domain/display/dossierViewModel.js', 'adequate: swatch', 'no word reads it'],
  ['src/domain/content/customSupplyChainPresentation.js', '', 'no word reads it'],
  ['src/lib/relationshipGraph.js', '\'safety\'', 'no word reads it'],
  ['src/store/neighbourSlice.js', 'trade_partner', 'read by nothing'],
  ['src/domain/compendium/', 'trade_partner', 'no word reads it'],
  ['src/components/settlements/SettlementCard.jsx', 'swatch.success', 'another lane\'s file (MEND 1): this row leaves with its words'],
];

const walk = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((e) => (
  e.isDirectory() ? walk(join(dir, e.name)) : /\.(jsx?|css)$/.test(e.name) ? [join(dir, e.name)] : []));
const found = walk('src').flatMap((f) => greensIn(readFileSync(f, 'utf8')).map(([n, l]) => ({ f, n, l })));
const leaves = ([file, piece], g) => (file.endsWith('/') ? g.f.startsWith(file) : g.f === file) && g.l.includes(piece);

describe('no green words', () => {
  test('every green in the source is on the list of what is no word', () => {
    expect(found.filter((g) => !LEAVE.some((r) => leaves(r, g))).map((g) => `${g.f}:${g.n}: ${g.l.slice(0, 120)}`)).toEqual([]);
  });
  test('every row of the list still leaves something', () => {
    expect(LEAVE.filter((r) => !found.some((g) => leaves(r, g))).map(([f, p]) => `${f}: ${p}`)).toEqual([]);
  });
  test('the reader sees a green word, by its value and by its name, and passes the inks', () => {
    expect(greensIn("<span style={{ color: '#1a5a28' }}>Stable</span>")).toHaveLength(1);
    expect(greensIn('<span style={{ color: GREEN_DEEP }}>Available</span>')).toHaveLength(1);
    expect(greensIn("<span style={{ color: '#1c1409' }}>Stable</span> <b style={{ color: RED }} />")).toHaveLength(0);
  });
});
