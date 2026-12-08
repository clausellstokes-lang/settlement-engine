#!/usr/bin/env node
// Turns rowListC.mjs's output into WORDS-BUILD C's list with each row's first disposition (before the old-text check).
// Usage: node rowListC.mjs <tables dir> | node rowDispositionC.mjs > ROWS-C.tsv
import fs from 'node:fs';
const RULING = { 'PAGE-account-2.md': 'RULED-4', 'PAGE-account-3.md': 'RULED-6', 'PAGE-account-4.md': 'RULED-8',
  'PAGE-library.md': 'RULED-7', 'PAGE-frame.md': 'RULED-9', 'PAGE-early-access.md': 'RULED-9' };
const OVERRIDE = {
  'RULED-4 ML1': 'OTHER: B (the mails)', 'RULED-4 ML2': 'OTHER: B (the mails)', 'RULED-4 ML3': 'OTHER: B (the mails)', 'RULED-4 ML4': 'OTHER: B (the mails)',
  'RULED-4 AC1': 'cross-ref D4', 'RULED-4 AC2': 'cross-ref D11', 'RULED-4 AC3': 'cross-ref D15', 'RULED-4 AC5': 'cross-ref RULED-6 ID3', 'RULED-4 AC6': 'cross-ref RULED-6 EP9',
  'RULED-4 AC7': 'cross-ref RULED-6 P5', 'RULED-4 AC8': 'cross-ref RULED-6 SQ2/SQ7', 'RULED-4 AC4': 'BUILD (RULED-4 s5 form)',
  'RULED-6 X1': 'hold (builder checks "cannot be undone")', 'RULED-6 X2': 'BUILD (gains one sentence)',
  'RULED-6 EP8': 'BUILD (switch cut from the list)', 'RULED-6 X12': 'NOT BUILT: by message; server text',
  'RULED-7 N3': 'NOT BUILT: not accepted this release (route)', 'RULED-7 V4': "BUILD (the chair's pick, his to weigh)", 'RULED-7 H4': 'NOT BUILT: door reader',
  'RULED-7 L1': 'HELD: tableLedger/ is a dossier-side directory (asked)', 'RULED-7 L2': 'HELD: tableLedger/ (asked)', 'RULED-7 L9': 'HELD: tableLedger/ (asked)', 'RULED-7 L10': 'HELD: tableLedger/ (asked)',
  'RULED-8 SE11': 'BUILD (block cut, RULED-8 s3)', 'RULED-8 PP1': 'BUILD (mount withheld, RULED-8 s3)', 'RULED-8 PP2': 'withheld with PP1', 'RULED-8 PP3': 'withheld with PP1',
  'RULED-8 PP4': 'withheld with PP1', 'RULED-8 PP5': 'withheld with PP1; door', 'RULED-8 PP6': 'withheld with PP1', 'RULED-8 SB3': 'NOT BUILT: door reader',
  'RULED-8 ID7': 'NOT BUILT: by message',
  'RULED-9 EA1': 'OTHER: A (landing)', 'RULED-9 EA2': 'OTHER: A (Pricing)', 'RULED-9 H1': 'listed (his)', 'RULED-9 H2': 'listed (his)', 'RULED-9 AQ2': 'OTHER: B (sign-in page)',
  'RULED-9 E8': 'NOT BUILT: a dossier line (settlement/)', 'RULED-9 E10': 'NOT BUILT: a dossier line (settlement/)', 'RULED-9 E12': 'NOT BUILT: a dossier line (settlement/)',
  'RULED-9 E14': 'NOT BUILT: a dossier line (dossier/)', 'RULED-9 DE1': 'NOT BUILT: a dossier line (settlementDetail/)', 'RULED-9 EA3': "BUILD (the chair's pick)",
  'RULED-9 FW3': 'BUILD (with its condition)', 'RULED-9 SE1': 'BUILD (with its condition)',
};
const lines = fs.readFileSync(0, 'utf8').trim().split('\n').map((l) => l.split('\t'));
const out = [];
for (const [table, section, id0, mark, files, whose] of lines) {
  if (/pins/i.test(section) || !RULING[table]) continue;
  const id = id0.replace(/\s*\(.*\)$/, '');
  const key = `${RULING[table]} ${id}`;
  let d;
  if (OVERRIDE[key]) d = OVERRIDE[key];
  else if (/by message/i.test(mark)) d = 'NOT BUILT: by message';
  else if (/^door|; door/i.test(mark)) d = 'NOT BUILT: door';
  else if (/changed|cut|NEW/i.test(mark)) d = 'BUILD';
  else if (/listed/i.test(mark)) d = 'listed';
  else d = 'kept';
  out.push([RULING[table], table, id, mark, d, files].join('\t'));
}
// Rows on C's pages from tables that are not wholly C's.
out.push(['RULED-1', 'RULED-1.md', 'F/B1', 'chair pick', 'BUILD (footer mark)', 'src/copy/footer.js:30'].join('\t'));
out.push(['RULED-1', 'RULED-1.md', 'B5', '', 'ASKED: names Account and About; prints on Account and the Guide', 'src/copy/en.js:1853'].join('\t'));
out.push(['RULED-4', 'RULED-4.md', 'T-1/G9', 'cut', 'BUILD (panel prints nothing while its switch is off)', 'src/components/account/AccountSeatTransferPanel.jsx:281-284'].join('\t'));
out.push(['RULED-4', 'PLEDGES.md', 'DS4', 'P', 'BUILD if proven, else cut; CampaignImportPanel part / TableLedgerPanel part HELD', 'CampaignImportPanel.jsx:92 TableLedgerPanel.jsx:225'].join('\t'));
out.push(['JOIN', 'seating prompt 4', 'V1', 'measure', 'voiceMechanics: two exclamation marks', 'src/components/CampaignStatePanel.jsx'].join('\t'));
console.log(out.join('\n'));
