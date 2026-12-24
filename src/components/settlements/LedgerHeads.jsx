import useIsMobile from '../../hooks/useIsMobile.js';
import { ledgerColumns, ledgerFold, LEDGER_PHONE } from './ledgerColumns.js';

/** Drawn for no eye, read by a screen reader. */
export const SR_ONLY = Object.freeze({ position: 'absolute', width: 1, height: 1, padding: 0, margin: -1, overflow: 'hidden', clip: 'rect(0 0 0 0)', whiteSpace: 'nowrap', border: 0 });
/** The two columns whose cells say themselves: their heads are drawn for no eye on any face. */
const UNSEEN = new Set(['Select', 'Actions']);

/**
 * LedgerHeads: the heads of a register of the Library. Each has its word for a screen reader on every face; they are
 * drawn only where the register shows its columns (`shown`, from `ledgerFold` on): under it the size and the health
 * stand under the name, and a head over the one column that is left would say nothing.
 *
 * @param {{ shown?: boolean, showStatus?: boolean, selectMode?: boolean }} props
 *   shown: false for a campaign's folder, whose own head already names the register
 */
export default function LedgerHeads({ shown = true, showStatus = true, selectMode = false }) {
  const phone = useIsMobile(LEDGER_PHONE);
  const folded = useIsMobile(ledgerFold(showStatus));
  const drawn = shown && !folded && !phone;
  return (
    <thead className={drawn ? undefined : 'lib-heads--unseen'}>
      <tr>
        {ledgerColumns({ phone, folded, showStatus, selectMode }).map((name) => (
          <th key={name} scope="col">{drawn && !UNSEEN.has(name) ? name : <span style={SR_ONLY}>{name}</span>}</th>
        ))}
      </tr>
    </thead>
  );
}
