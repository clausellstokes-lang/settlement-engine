/**
 * tests/helpers/openDoors.js — THE ONE WAY a test opens a closed page
 * (src/lib/underDevelopment.js, the owner's order of 2026-12-06).
 *
 * The registry is code, so a test opens a door only by a MODULE DOUBLE of it:
 *
 *   vi.mock('../../src/lib/underDevelopment.js', async (importOriginal) =>
 *     (await import('../helpers/openDoors.js')).openDoors(await importOriginal()));
 *
 * `openDoors(actual)` opens every door; `openDoors(actual, ['realm'])` opens the named
 * doors only. The double keeps the real DOOR names, so a test reads the same names
 * the source does. Nothing here is reachable from a production build.
 *
 * @param {{ DOOR: Record<string,string>, CLOSED_DOORS: readonly string[] }} actual
 * @param {readonly string[]|null} [names]  the doors to open; all when omitted
 */
export function openDoors(actual, names = null) {
  const closed = Object.freeze(
    names ? actual.CLOSED_DOORS.filter((n) => !names.includes(n)) : [],
  );
  return {
    ...actual,
    CLOSED_DOORS: closed,
    doorClosed: (name) => closed.includes(name),
  };
}
