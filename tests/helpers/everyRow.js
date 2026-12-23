/**
 * everyRow.js: one check over every row of a table, inside one plain test. EVERY row runs, and a failure names each row that failed;
 * a row that is a list is handed on as the check's parameters, as `it.each` hands it. A table without a row is an error, never a pass.
 * `between` is what the file's own hooks do between two tests (its `afterEach`, then its `beforeEach`): it runs between two rows.
 * A plain test without a parameter is what the lighting walker can read (tests/lint/sovereigntyLightingContract.walker.test.js).
 */

/** A row in a few words, for the failure. @param {unknown} row @returns {string} */
function named(row) {
  let said;
  try { said = typeof row === 'string' ? row : JSON.stringify(row, (_key, v) => (typeof v === 'function' || v instanceof RegExp ? String(v) : v)); } catch { said = String(row); }
  return String(said).slice(0, 160);
}

/** @param {unknown} v @returns {v is Promise<unknown>} */
const waits = (v) => !!v && typeof (/** @type {any} */ (v).then) === 'function';

/**
 * @template T
 * @param {Iterable<T>} rows @param {(...row: any[]) => unknown} check throws, or answers with a promise that fails, where a row does not hold
 * @param {() => unknown} [between]
 * @returns {void|Promise<void>} a promise as soon as one row's check gives one; the rows are then taken in turn
 */
export function everyRow(rows, check, between) {
  const list = [...rows];
  if (list.length === 0) throw new Error('everyRow: the table holds no row, so nothing was checked');
  /** @type {string[]} */ const failures = [];
  const failed = (/** @type {number} */ i, /** @type {any} */ error) => { failures.push(`${named(list[i])}: ${error?.message ?? error}`); };
  const run = (/** @type {number} */ i) => {
    const go = () => { const row = list[i]; return check(...(Array.isArray(row) ? row : [row])); };
    const cleared = i > 0 && between ? between() : undefined;
    return waits(cleared) ? cleared.then(go) : go();
  };
  const end = () => { if (failures.length) throw new Error(`${failures.length} of ${list.length} rows failed\n${failures.join('\n')}`); };
  for (let i = 0; i < list.length; i += 1) {
    let out;
    try { out = run(i); } catch (error) { failed(i, error); continue; }
    if (waits(out)) {
      const first = out;
      return (async () => {
        try { await first; } catch (error) { failed(i, error); }
        for (let j = i + 1; j < list.length; j += 1) { try { await run(j); } catch (error) { failed(j, error); } }
        end();
      })();
    }
  }
  return end();
}
