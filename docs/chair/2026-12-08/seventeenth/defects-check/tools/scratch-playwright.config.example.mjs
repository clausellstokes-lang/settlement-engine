// Scratch config (outside the tree): the tree's own playwright.config.js unchanged, plus the
// container's Chromium, an absolute testDir and the first webServer's cwd. Port 5173 only.
import cfg from '<scratch>/trees/tip/playwright.config.js';
export default {
  ...cfg,
  testDir: '<scratch>/trees/tip/e2e',
  projects: cfg.projects.filter((p) => p.name === 'chromium').map((p) => ({ ...p, use: { ...p.use, launchOptions: { executablePath: '/opt/pw-browsers/chromium' } } })),
  webServer: [{ ...cfg.webServer[0], cwd: '<scratch>/trees/tip', reuseExistingServer: false }],
};
