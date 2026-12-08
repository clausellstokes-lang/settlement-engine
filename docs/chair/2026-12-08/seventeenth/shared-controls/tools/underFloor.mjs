// SHARED CONTROLS, part 2 (c): every text run under 14 px in a shared part, beside the views and sites it reaches.
// Joins the JSON of measure.mjs (1440 and 390) and census.mjs; nothing typed but the part-to-file list.
//   node .../tools/underFloor.mjs <measure-1440.json> <measure-390.json> <census.json>
import fs from 'node:fs';
const [a, b, c] = process.argv.slice(2).map((p) => JSON.parse(fs.readFileSync(p, 'utf8')));
const FILE = {
  Button: 'src/components/primitives/Button.jsx', IconButton: 'src/components/primitives/IconButton.jsx', Badge: 'src/components/primitives/Badge.jsx',
  Pill: 'src/components/primitives/Pill.jsx', AvailableAtLaunchPill: 'src/components/primitives/AvailableAtLaunchPill.jsx',
  RefusalNotice: 'src/components/primitives/RefusalNotice.jsx', Segmented: 'src/components/primitives/Segmented.jsx',
  PageHeader: 'src/components/primitives/PageHeader.jsx', MobileTabStrip: 'src/components/primitives/MobileTabStrip.jsx',
  Disclosure: 'src/components/primitives/Disclosure.jsx', InfoPill: 'src/components/primitives/InfoPill.jsx',
  HelpPopover: 'src/components/compendium/HelpPopover.jsx', StateBadge: 'src/components/primitives/StateBadge.jsx',
  Toast: 'src/components/primitives/Toast.jsx', FeatureErrorBoundary: 'src/components/FeatureErrorBoundary.jsx',
  Loading: 'src/AppViews.jsx#Loading', DialogClose: 'src/components/primitives/DialogClose.jsx', EmptyState: 'src/components/primitives/EmptyState.jsx',
  FounderBadge: 'src/components/primitives/FounderBadge.jsx', 'authUI.Input': 'src/components/auth/authUI.jsx', 'authUI.Select': 'src/components/auth/authUI.jsx',
  'authUI.Checkbox': 'src/components/auth/authUI.jsx', 'authUI.Button': 'src/components/auth/authUI.jsx', 'authUI.Alert': 'src/components/auth/authUI.jsx',
};
const under = (runs) => Object.entries(runs || {}).map(([k, n]) => [parseFloat(k), n]).filter(([px]) => px < 14);
const fmt = (r) => r.map(([px, n]) => `${px}:${n}`).join(' ') || '-';
const parts = [...new Set(a.map((r) => r.part))];
console.log('| part | file | shell | views | sites | variants with a run under 14 px (1440) | runs under 14 px at 1440 (px:count, all variants) | at 390 |\n|---|---|---|---|---|---|---|---|');
for (const p of parts) {
  const ra = a.filter((r) => r.part === p); const rb = b.filter((r) => r.part === p);
  const sum = (rs) => { const m = {}; for (const r of rs) for (const [px, n] of under(r.runs)) m[px] = (m[px] || 0) + n; return Object.entries(m).sort((x, y) => x[0] - y[0]).map(([px, n]) => [px, n]); };
  const sa = sum(ra); if (!sa.length && !sum(rb).length) continue;
  const row = c.rows.find((r) => r.part === FILE[p]) || {};
  console.log(`| ${p} | \`${FILE[p]}\` | ${row.shell ? 'yes' : 'no'} | ${row.count ?? '-'} | ${row.sites ?? '-'} | ${ra.filter((r) => under(r.runs).length).length} of ${ra.length} | ${fmt(sa)} | ${fmt(sum(rb))} |`);
}
