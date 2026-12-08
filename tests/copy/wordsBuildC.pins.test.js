/**
 * wordsBuildC.pins.test.js — WORDS-BUILD C's ruled rows, held in the source (the seventeenth chair's words wave).
 *
 * One row a line: the ruling, the row's id, the file that prints it, the line the ruling replaced (OLD) and the
 * line it ruled (NEW). Each arm reads the file and asserts NEW is there and OLD is gone. A cut row has NEW null.
 * Rows that a component test already holds are held there too; this table is the one list of every line the lane
 * changed, so the owner's veto of a row (by its id) finds its file here. Run with
 * `WORDS_BUILD_C_PRINT=1` to print each row's file and line.
 */
import { describe, test, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = join(import.meta.dirname, '..', '..');

/** @type {Array<[ruling: string, row: string, file: string, oldText: string, newText: string | null]>} */
export const ROWS = [
  // RULED-1: the footer's mark.
  ['RULED-1', 'F', 'src/copy/footer.js', "'Simulated, not AI-generated.'", "'Simulated from constraints.'"],
  // RULED-9: the frame.
  ['RULED-9', 'AM6', 'src/components/AccountMenu.jsx', '{creditBalance} credits</span>', "{creditBalance === 1 ? 'credit' : 'credits'}"],
  ['RULED-9', 'FW2', 'src/components/FeedbackWidget.jsx', 'Feedback, questions, comments, concerns, or troubleshooting. It goes straight to the team.', 'Tell us what you found, or ask a question.'],
  ['RULED-9', 'FW3', 'src/components/FeedbackWidget.jsx', 'Thank you. Your note reached the team.', 'Thank you. Your note was sent.'],
  ['RULED-9', 'FW8', 'src/components/FeedbackWidget.jsx', 'Sent from your account, so we can follow up.', "Sent with your account's ID and email address."],
  ['RULED-9', 'RB2', 'src/App.jsx', 'Reload to pull the latest, or try again.', 'This can happen after an update. Reload the page, or try again.'],
  ['RULED-9', 'FE1', 'src/components/FeatureErrorBoundary.jsx', "'This page would not open.'", "'This part of the page could not be shown.'"],
  ['RULED-9', 'FE2', 'src/components/FeatureErrorBoundary.jsx', 'The rest of the realm stands. Try again, or turn elsewhere.', 'The rest of the page still works.'],
  ['RULED-9', 'RT1', 'src/main.jsx', '<h2>Render Error</h2>', '<h2>This page could not be shown.</h2>'],
  ['RULED-9', 'RT3', 'src/main.jsx', '<h2>This page could not be shown.</h2>\n          <pre>', '<p>Reload the page to try again.</p>'],
  ['RULED-9', 'LD2', 'src/components/primitives/AvailableAtLaunchDialog.jsx', 'your settlement is saved and will be ready', "'Exports open at launch. Your saved work stays in your Library.'"],
  ['RULED-9', 'SE1', 'src/components/SessionEvictedBanner.jsx', 'another device. Your work is saved.', 'another device. Your work on this page is kept.'],
  ['RULED-9', 'CS1', 'src/components/CampaignSyncBanner.jsx', "'Saving your changes to the cloud…'", "'Saving your changes…'"],
  ['RULED-9', 'CS2', 'src/components/CampaignSyncBanner.jsx', "'Some changes could not be saved to the cloud.'", "'Some changes could not be saved to your account.'"],
  ['RULED-9', 'CS3', 'src/components/CampaignSyncBanner.jsx', '`${syncing} syncing`', '`${failed} not saved`'],
  ['RULED-9', 'CS4', 'src/store/campaignEntryReporting.js', 'They are applied locally but may not persist', "'Some changes could not be saved to your account. '\n  + 'Check your connection, then press Retry.'"],
  ['RULED-9', 'CS5', 'src/store/campaignLoadSession.js', 'Campaign data could not be safely loaded.', "'Your campaigns could not be loaded. Press Retry.'"],
  ['RULED-9', 'CS6', 'src/components/CampaignSyncBanner.jsx', 'Dismiss cloud-sync warning', 'label="Dismiss this warning"'],
  ['RULED-9', 'T5', 'src/lib/routes.js', "title: 'What this Is'", "path: '/about/what-this-is',    title: 'About',"],
  ['RULED-9', 'EA3', 'src/components/surveyor/surveyorPanelKit.jsx', '>Early access</Badge>', '>In testing</Badge>'],
];

const read = (/** @type {string} */ f) => readFileSync(join(ROOT, f), 'utf8');

describe('WORDS-BUILD C: every ruled row it built stands in the source', () => {
  for (const [ruling, row, file, oldText, newText] of ROWS) {
    test(`${ruling} ${row}: ${file}`, () => {
      const src = read(file);
      if (newText !== null) expect(src, `${ruling} ${row}: the ruled line is missing`).toContain(newText);
      expect(src.includes(oldText), `${ruling} ${row}: the replaced line still prints`).toBe(false);
      if (process.env.WORDS_BUILD_C_PRINT && newText !== null) {
        const line = src.slice(0, src.indexOf(newText)).split('\n').length;
        console.log(`${ruling}\t${row}\t${file}:${line}`);
      }
    });
  }
});
