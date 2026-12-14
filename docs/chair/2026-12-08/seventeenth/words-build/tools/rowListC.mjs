#!/usr/bin/env node
// WORDS-BUILD C's row list (COMMON-WORDS-BUILD point 2), by script over the words tables.
// Usage: node rowListC.mjs <dir holding RULED-*.md, PAGE-*.md, PLEDGES.md, NOT-AI.md, SIGNS-*.md, KILL-LIST.md>
// The tables not on the chair's record branch are fetched from their lanes first:
//   PAGE-library.md (lane/site-words-7-2026-12-06), PAGE-account-4.md (lane/site-words-8-2026-12-06),
//   PAGE-frame.md and PAGE-early-access.md (lane/site-words-9-2026-12-06).
// Prints one TSV line per table row: table, section, row id, mark, files cited, whose (C / other / C?).
import fs from 'node:fs';
import path from 'node:path';

const dir = process.argv[2];
// Tables whose every row is on C's pages unless a row names another page's file.
const WHOLE_C = new Set(['PAGE-account-2.md', 'PAGE-account-3.md', 'PAGE-account-4.md', 'PAGE-library.md', 'PAGE-frame.md', 'PAGE-early-access.md']);
// C's files: the Account page, the Library, the DM Screen, the shell.
const C_FILES = [
  /AccountPage\.jsx/, /components\/account\//, /\bAccount[A-Z]\w*\.jsx/, /AiUsageDashboard/, /ReferralRedeemBlocks/, /FounderChairBio|FounderCreditToggle/,
  /PrivacySettings\.jsx/, /OperatorMessagesProvider|UnreadMessageBadge/,
  /SettlementsPanel|SettlementCard|LibraryToolbar|UnassignedLedger|SaveQuotaMeter|BulkActionBar|DestroySettlementControl|components\/library\/|components\/settlements\//,
  /DmScreen|components\/screen\/|TableLedgerPanel|components\/tableLedger\//,
  /AccountMenu\.jsx/, /CommandPalette/, /FeedbackWidget/, /SessionEvictedBanner|CampaignSyncBanner|StaleDeployNotice/, /FeatureErrorBoundary|ErrorBoundary|RouteError/,
  /NotFoundNotice|StaffOnlyPage/, /LaunchDialog|exportLaunchGate|launchPill|LaunchPill/, /components\/footer\/|copy\/footer\.js/, /lib\/routes\.js/, /metaShell/, /App\.jsx/,
  /DeleteConfirmation\.jsx/, /CampaignStatePanel/,
];
const OTHER_PAGE = [/landing\.js|HomeLanding|HomeHero|pricingPage|PricingPage|components\/pricing\//, /Gallery|gallery\//, /compendium|Compendium/, /generate\/|GenerateWizard|Create/,
  /about\/|AboutManifesto|howto\/|HowToUse|founders\/|legal\/|auth\/|AuthPanel|emailTemplates|emailLifecycle|supabase\//, /dossier\//, /map\//];

const rows = [];
for (const f of fs.readdirSync(dir).filter((n) => n.endsWith('.md')).sort()) {
  const text = fs.readFileSync(path.join(dir, f), 'utf8').split('\n');
  let section = '';
  let header = null;
  for (const line of text) {
    if (/^#{2,4} /.test(line)) { section = line.replace(/^#+ /, ''); header = null; continue; }
    if (!line.startsWith('|')) { header = null; continue; }
    const cells = line.split('|').slice(1, -1).map((c) => c.trim());
    if (cells.every((c) => /^-+$/.test(c))) continue;
    if (!header) { header = cells.map((c) => c.toLowerCase()); continue; }
    const id = cells[0];
    if (!/^[A-Z][A-Za-z-]{0,3}\d+[a-z0-9]{0,3}(\s*\([A-Z]+\d+\))?$|^errors\.\w+$/.test(id)) continue;
    const markIdx = header.findIndex((h) => h === 'mark');
    const mark = markIdx >= 0 ? cells[markIdx] : '';
    const cited = [...line.matchAll(/`([^`]*?(?:\.jsx?|\.ts|\.mjs)[^`]*)`/g)].map((m) => m[1]);
    const secFiles = [...section.matchAll(/`([^`]*?(?:\.jsx?|\.ts))[^`]*`/g)].map((m) => m[1]);
    const hay = [...cited, ...secFiles, line].join(' ');
    const isC = C_FILES.some((r) => r.test(hay));
    const isOther = OTHER_PAGE.some((r) => r.test(cited.join(' ') + ' ' + secFiles.join(' ')));
    let whose = WHOLE_C.has(f) ? (isOther && !isC ? 'C?' : 'C') : (isC ? (isOther ? 'C?' : 'C') : 'other');
    rows.push([f, section.slice(0, 50), id, mark.slice(0, 40), [...new Set([...cited, ...secFiles])].join(' ').slice(0, 120), whose]);
  }
}
for (const r of rows) console.log(r.join('\t'));
