/**
 * unsubscribePageBuild.test.js: public/unsubscribe.js stands outside the app bundle, so the build itself writes the
 * server's address into the copy it ships; without it the page's one button posts to the site and nothing is stopped.
 */
import { describe, it, expect, vi } from 'vitest';
import { mkdtempSync, copyFileSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { unsubscribePageAddress } from '../../vite.config.js';

const ROOT = join(import.meta.dirname, '..', '..');

describe('the unsubscribe page as it is built', () => {
  it('the build writes the server\'s address into the copy it ships', () => {
    const dir = mkdtempSync(join(tmpdir(), 'unsubscribe-'));
    try {
      copyFileSync(join(ROOT, 'public/unsubscribe.js'), join(dir, 'unsubscribe.js'));
      vi.stubEnv('VITE_SUPABASE_URL', 'https://ref.supabase.co');
      const plugin = unsubscribePageAddress('production');
      plugin.configResolved({ root: dir, build: { outDir: '.' } });
      plugin.writeBundle();
      const shipped = readFileSync(join(dir, 'unsubscribe.js'), 'utf8');
      expect(shipped).toContain("var SERVER = 'https://ref.supabase.co';");
      expect(shipped.includes('%VITE_')).toBe(false);
    } finally {
      vi.unstubAllEnvs();
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
