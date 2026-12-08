// SHARED CONTROLS, part 3: what each shared part's file holds of the kill list's four ceilings
// (tests/design/deepCraftKillList.test.js: the same four patterns, the same line count) and of raw hex literals
// (tests/lint/rawColorLiteral.test.js's subject). A redraw in the grammar takes these lines to zero or near it:
// the ceilings fall by at most these numbers, in the same commit as the redraw.
//   node docs/chair/2026-12-08/seventeenth/shared-controls/tools/ceilings.mjs
import fs from 'node:fs';
const P = {
  borderRadius: /borderRadius(?!:\s*['"`]?0['"`]?\s*[,}\s])/, boxShadow: /boxShadow/, rgbaLiterals: /rgba\(/,
  tintedCallouts: /SLATE_BG|AMBER_BG|GREEN_BG|RED_BG|BLUE_BG|GOLD_BG|successBg|dangerBg|infoBg|warningBg/, hexLiterals: /['"`]#[0-9A-Fa-f]{3,8}['"`]/,
};
const FILES = ['primitives/Button.jsx', 'primitives/IconButton.jsx', 'primitives/DialogClose.jsx', 'compendium/HelpPopover.jsx', 'primitives/InfoPill.jsx',
  'primitives/AvailableAtLaunchPill.jsx', 'primitives/RefusalNotice.jsx', 'generate/ClerkNote.jsx', 'primitives/Badge.jsx', 'primitives/StateBadge.jsx',
  'primitives/FounderBadge.jsx', 'primitives/Pill.jsx', 'primitives/Segmented.jsx', 'primitives/MobileTabStrip.jsx', 'ControlsStrip.jsx',
  'primitives/PageHeader.jsx', 'FeatureErrorBoundary.jsx', 'primitives/EmptyState.jsx', 'primitives/Disclosure.jsx', 'auth/authUI.jsx', 'primitives/Toast.jsx'];
console.log(`| file (src/components/) | ${Object.keys(P).join(' | ')} |\n|---|${Object.keys(P).map(() => '---').join('|')}|`);
for (const f of FILES) {
  const lines = fs.readFileSync(`src/components/${f}`, 'utf8').split('\n');
  console.log(`| ${f} | ${Object.values(P).map((re) => lines.filter((l) => re.test(l)).length).join(' | ')} |`);
}
