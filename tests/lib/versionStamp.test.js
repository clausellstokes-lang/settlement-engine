/** versionStamp.test.js - the version vite.config.js writes into a build. */
import { afterEach, describe, expect, test, vi } from 'vitest';
import { versionStamp } from '../../vite.config.js';

afterEach(() => { vi.unstubAllEnvs(); });

describe('the version a build carries', () => {
  const app = 'import.meta.env.VITE_APP_VERSION';
  const release = 'import.meta.env.VITE_RELEASE';
  const stamp = (env) => {
    for (const k of ['VERCEL_GIT_COMMIT_SHA', 'VITE_APP_VERSION', 'VITE_RELEASE']) vi.stubEnv(k, env[k] ?? '');
    return versionStamp('production');
  };
  test("the first ten letters of the commit, else 'dev'; a value set by hand wins", () => {
    expect(stamp({ VERCEL_GIT_COMMIT_SHA: 'c9cd959862aabbccddee' })).toEqual({ [app]: '"c9cd959862"', [release]: '"c9cd959862"' });
    expect(stamp({})).toEqual({ [app]: '"dev"', [release]: '"dev"' });
    expect(stamp({ VERCEL_GIT_COMMIT_SHA: 'c9cd959862aabbccddee', VITE_RELEASE: 'r1' })).toEqual({ [app]: '"c9cd959862"', [release]: '"r1"' });
  });
});
