// guard.config.cjs: AMENDS CHECK 2. Runs ONE e2e file of a worktree against a page already served (E2E_BASE_URL),
// with the container's browser (Playwright 1.60.0 expects a headless shell this container does not carry; the
// installed Chromium is named by path). No retries (the repository's own config retries once only under CI), no
// web servers (the caller serves a build or a dev server), the repository's own timeouts. It imports nothing, so
// the worktree's own @playwright/test is the only one loaded.
//   GUARD_TREE=<worktree> GUARD_FILE=<spec file name> E2E_BASE_URL=<url> GUARD_JSON=<file> GUARD_OUT=<dir> \
//     npx playwright test --config <this file> --project chromium      (run from the worktree)
// The repository's chromium project is `devices['Desktop Chrome']`: read from the worktree's own descriptor file (JSON,
// so no second Playwright is loaded).
const desktopChrome = require(process.env.GUARD_TREE + '/node_modules/playwright-core/lib/server/deviceDescriptorsSource.json')['Desktop Chrome'];
module.exports = {
  testDir: process.env.GUARD_TREE + '/e2e',
  testMatch: process.env.GUARD_FILE || 'guide-reference-rows.spec.js',
  timeout: 30_000,
  expect: { timeout: 5_000 },
  fullyParallel: true,
  retries: 0,
  workers: Number(process.env.GUARD_WORKERS || 2),
  reporter: [['list'], ['json', { outputFile: process.env.GUARD_JSON }]],
  outputDir: process.env.GUARD_OUT,
  use: {
    baseURL: process.env.E2E_BASE_URL, trace: 'off', screenshot: 'off', video: 'off',
    actionTimeout: 10_000, navigationTimeout: 15_000,
  },
  projects: [{ name: 'chromium', use: { ...desktopChrome, launchOptions: { executablePath: '/opt/pw-browsers/chromium' } } }],
};
