/**
 * goToLeaves.test.js: "GO TO" LEAVES (POP-UPS 8, unit (6), G1; the owner's order of 13:01:52 UTC on 2026-12-20: the sign-in is
 * the one pop-up the site keeps; the measure's table, line (6): G1 leaves). The site's shell mounts no command palette: no
 * host listens for Ctrl or Cmd and K, so the key opens nothing on any page. The palette's files stay undrawn (the cleanup list).
 */
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { describe, expect, it } from 'vitest';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '../..');
const read = (rel) => readFileSync(join(ROOT, rel), 'utf8');
const BOOTS = ['src/main.jsx', 'src/App.jsx', 'src/AppViews.jsx'];

describe('"Go to" leaves (G1)', () => {
  it('no boot module imports the palette or its host', () => {
    for (const rel of BOOTS) {
      expect(read(rel), rel).toMatch(/import /);
      expect(read(rel), rel).not.toMatch(/CommandPalette(Host)?\.jsx/); // anchored: the same source is found to hold imports on the line above
    }
  });
  it('the shell mounts no palette host', () => {
    expect(read('src/App.jsx')).toMatch(/import /);
    expect(read('src/App.jsx')).not.toMatch(/<CommandPaletteHost\b/); // anchored: the same source is found to hold imports on the line above
  });
});
