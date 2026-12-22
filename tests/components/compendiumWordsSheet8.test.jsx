/** @vitest-environment jsdom */
/** The second pass, sheet 8, rows 831 to 834: the archive question and a content pack's refusals. */
import { describe, test, expect, afterEach, vi } from 'vitest';
import { render, cleanup, screen } from '@testing-library/react';
import DeleteConfirmation from '../../src/components/DeleteConfirmation.jsx';
import { parseContentPack, MAX_PACK_BYTES } from '../../src/lib/contentPacks.js';

afterEach(() => { cleanup(); vi.restoreAllMocks(); });

describe('the archive question (row 831)', () => {
  test('names the act, and its press is an ordinary one', () => {
    render(<DeleteConfirmation entityName="Mill" verb="Archive" ordinary confirmLabel="Archive" cancelLabel="Keep" onConfirm={() => {}} onCancel={() => {}} />);
    expect(screen.getByText('Archive “Mill”?')).toBeTruthy();
    expect(screen.queryByText(/Delete/)).toBeNull();
  });
});

describe('a refused pack says what can be done (rows 832 and 833)', () => {
  test('a file that is no pack', () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    for (const raw of ['not json', '{}', '[1]']) {
      expect(parseContentPack(raw).error).toBe('That file is not a content pack, or it is damaged. Choose another file.');
    }
  });
  test('a file over the size limit says so', () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    expect(parseContentPack(' '.repeat(MAX_PACK_BYTES + 1)).error).toBe('That file is over 2 MB, the most a content pack may be.');
  });
});
