/**
 * LOOK 2, rows H3 and H4 (docs/chair/2026-12-21/twenty-fifth/look/STATE.md): the sharing form's failure lines on a
 * settlement's page, in the approved form: what was not done, then "Try again.". HELD lines (what a share shows): a
 * commit of their own. previewFailed is not here: an existing case under tests/security pins it (a STOP, sent).
 */
import { describe, it, expect } from 'vitest';
import { SHARE_SETTINGS } from '../../src/copy/shareSettings.js';
import { SHARING } from '../../src/copy/sharing.js';

describe('the sharing form\'s failure lines, in the approved form', () => {
  it('reads what was not done, then Try again.', () => {
    expect(SHARE_SETTINGS.shareFailed).toBe('It was not shared. Try again.');
    expect(SHARE_SETTINGS.saveFailed).toBe('It was not saved. Try again.');
    expect(SHARE_SETTINGS.stopFailed).toBe('Sharing was not stopped. Try again.');
    expect(SHARING.updateFailed).toBe('The shared page was not updated. Try again.');
  });
});
