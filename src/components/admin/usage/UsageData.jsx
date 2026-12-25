/**
 * UsageData.jsx - the choice of the filter bar and the reports read for it.
 * A report is asked for by the table that prints it, once for each choice, and kept
 * while one changes tabs. "Refresh" raises the stamp and everything is asked for anew.
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { callAdmin, readUsageReport } from '../../../lib/usageReports.js';

/**
 * @typedef {import('../../../lib/usageReports.js').UsageChoice} UsageChoice
 * @typedef {import('../../../lib/usageReports.js').UsageAnswer} UsageAnswer
 * @typedef {{ loading: boolean, error: string|null, rows: UsageAnswer['rows'], before: UsageAnswer['before'], refreshedAt: string|null }} ReportState
 * @typedef {{ choice: UsageChoice, stamp: number, read: (report: string, choice: UsageChoice) => Promise<UsageAnswer>, answer: () => Promise<any> }} UsageValue
 */
const UsageContext = createContext(/** @type {UsageValue|null} */ (null));
const NO_ROWS = /** @type {UsageAnswer['rows']} */ ([]);

/** @param {{ choice: UsageChoice, stamp: number, children: import('react').ReactNode }} props */
export function UsageProvider({ choice, stamp, children }) {
  const kept = useRef(/** @type {Map<string, Promise<UsageAnswer>>} */ (new Map()));
  const read = useCallback((/** @type {string} */ report, /** @type {UsageChoice} */ asked) => {
    const key = JSON.stringify([stamp, report, asked]);
    const held = kept.current.get(key);
    if (held) return held;
    const asking = readUsageReport(report, asked);
    kept.current.set(key, asking);
    asking.catch(() => { kept.current.delete(key); }); // a failed read is tried again the next time
    return asking;
  }, [stamp]);
  const asked = useRef(/** @type {{ stamp: number, asking: Promise<any> }|null} */ (null));
  const answer = useCallback(() => {
    if (asked.current?.stamp === stamp) return asked.current.asking;
    const asking = callAdmin({ action: 'get_client_error_dashboard' });
    asked.current = { stamp, asking };
    asking.catch(() => { asked.current = null; });
    return asking;
  }, [stamp]);
  const value = useMemo(() => ({ choice, stamp, read, answer }), [choice, stamp, read, answer]);
  return <UsageContext.Provider value={value}>{children}</UsageContext.Provider>;
}

export function useUsage() {
  const value = useContext(UsageContext);
  if (!value) throw new Error('useUsage needs a UsageProvider');
  return value;
}

/**
 * Any read kept in step with its key: loading until the answer of this key is in.
 * @template T
 * @param {string} key
 * @param {() => Promise<T>} ask
 * @returns {{ loading: boolean, error: string|null, data: T|null }}
 */
export function useAsked(key, ask) {
  const [held, setHeld] = useState(/** @type {{ key: string, data: T|null, error: string|null }|null} */ (null));
  useEffect(() => {
    let live = true;
    ask().then(
      (data) => { if (live) setHeld({ key, data, error: null }); },
      (e) => { if (live) setHeld({ key, data: null, error: e?.message || 'the request failed' }); },
    );
    return () => { live = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- the key says everything the read depends on
  }, [key]);
  if (held?.key !== key) return { loading: true, error: null, data: null };
  return { loading: false, error: held.error, data: held.data };
}

/** The errors' own answer (get_client_error_dashboard), asked for once for the line above the tabs and the table of "What's wrong". */
export function useErrorAnswer() {
  const { stamp, answer } = useUsage();
  return useAsked(`errors ${stamp}`, answer);
}

/**
 * @param {string} report
 * @param {Partial<UsageChoice>} [other] what this read chooses otherwise than the bar
 * @returns {ReportState}
 */
export function useReport(report, other) {
  const { choice, stamp, read } = useUsage();
  const asked = { ...choice, ...other };
  const { loading, error, data } = useAsked(JSON.stringify([stamp, report, asked]), () => read(report, asked));
  return { loading, error, rows: data?.rows || NO_ROWS, before: data?.before || null, refreshedAt: data?.refreshedAt || null };
}
