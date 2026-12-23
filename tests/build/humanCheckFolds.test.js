/**
 * tests/build/humanCheckFolds.test.js: a build without the widget's key leaves the widget's code out, and one with the
 * key carries it (lib/humanCheck.js). The place the forms mount, components/perimeter/CaptchaGate.jsx, is built by the
 * repository's own Vite, with React left outside.
 */
import { resolve } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { build } from 'vite';

const ROOT = resolve(import.meta.dirname, '../..');

async function built() {
  /** @type {any} */
  const out = await build({
    root: ROOT, configFile: false, envDir: false, logLevel: 'silent', mode: 'production',
    esbuild: { jsx: 'automatic' },
    build: { write: false, minify: true, lib: { entry: resolve(ROOT, 'src/components/perimeter/CaptchaGate.jsx'), formats: ['es'] }, rollupOptions: { external: /^react/ } },
  });
  return [out].flat().flatMap((o) => o.output).map((chunk) => chunk.code || '').join('\n');
}

afterEach(() => vi.unstubAllEnvs());

describe('the check of a person in a build', () => {
  it('is left out without the key', async () => {
    const code = await built();
    expect(code).toMatch(/export\s*\{/);
    expect(code).not.toContain('challenges.cloudflare.com'); // anchored: the next case finds it in the same build with the key
  }, 60_000);

  it('is carried with the key, and the key with it', async () => {
    vi.stubEnv('VITE_TURNSTILE_SITE_KEY', 'a-key-of-this-test');
    const code = await built();
    expect(code).toContain('https://challenges.cloudflare.com/turnstile/v0/api.js');
    expect(code).toContain('a-key-of-this-test');
  }, 60_000);
});
