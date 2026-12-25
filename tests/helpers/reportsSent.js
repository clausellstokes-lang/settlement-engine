/**
 * reportsSent.js - what the crash reporter really sends, read off the wire. Call `catchReports` before the module under test is loaded: the
 * address is read when lib/errorReporter.js is.
 */
import { vi } from 'vitest';

/** @returns {{ wire: string[], bodies: () => any[], of: (kind: string) => any[] }} */
export function catchReports() {
  vi.stubEnv('VITE_ERROR_REPORT_URL', 'https://sink.test/report');
  /** @type {string[]} */
  const wire = [];
  Object.defineProperty(globalThis.navigator, 'sendBeacon', {
    configurable: true,
    value: (/** @type {string} */ url, /** @type {string} */ body) => { if (url === 'https://sink.test/report') wire.push(body); return true; },
  });
  vi.spyOn(console, 'error').mockImplementation(() => {});
  vi.spyOn(console, 'warn').mockImplementation(() => {});
  const bodies = () => wire.map((body) => JSON.parse(body));
  return { wire, bodies, of: (kind) => bodies().filter((body) => body.kind === kind) };
}
