/**
 * PowerSays.jsx: WHAT A POWER SAYS, in its row on the page Power (2026-12-25): a small heading, then one row for each line, whom it
 * is about at the left and the words at the right (over them on a phone), in one column as wide as the paper.
 *
 * FOR THE AUDIENCE OF THE VOICES ALONE (`primitives/CardVoice.jsx :: VoicesAudienceContext`, whose default is a reader), and by that
 * one word: this file asks nothing else of a page. On any other page nothing is fetched, nothing is drawn and nothing is told. While the lines load nothing stands there.
 * @enforced-by tests/components/powerSaysRows.test.jsx
 */
import { useContext, useEffect, useState } from 'react';
import { VoicesAudienceContext } from '../../../primitives/CardVoice.jsx';
import { loadPowerSays, powerSaysReady, saysLabelOf } from '../../../../lib/powerSays.js';
import { saysAsWritten } from '../../../../domain/display/writtenWords.js'; // SAMPLE WORDS: a text written for a row of a sample stands in its place

/** The heading over the rows. */
export const SAYS_HEAD = 'What they say';

/** Whether this page's audience hears the voices. */
export const useHearsPowers = () => useContext(VoicesAudienceContext).audience === 'owner';

/**
 * The lines, for the audience that hears them: `of` reads a record's rows once they are here; `closed` where they never will be, on every
 * other page and where they could not be fetched.
 * @returns {{ of: import('../../../../lib/powerSays.js').SaysOf | null, closed: boolean }}
 */
export function useSaysOf() {
  const owner = useHearsPowers();
  const [said, setSaid] = useState(() => ({ of: powerSaysReady(), closed: false }));
  useEffect(() => {
    if (!owner || said.of) return undefined;
    let live = true;
    loadPowerSays().then((of) => { if (live) setSaid({ of, closed: false }); }, () => { if (live) setSaid({ of: null, closed: true }); });
    return () => { live = false; };
  }, [owner, said.of]);
  return owner ? said : NOT_THE_MAKERS;
}
const NOT_THE_MAKERS = Object.freeze({ of: null, closed: true });

/**
 * One power's rows. `stands` says that they stand here or are on their way: there the description gives up its notes on one rival.
 * @param {any} settlement @param {string} name @returns {{ stands: boolean, rows: import('../../../../domain/display/powerSays.js').SaidRow[] }}
 */
export function usePowerSays(settlement, name) {
  const { of, closed } = useSaysOf();
  if (closed) return NOTHING_SAID;
  if (!of) return ON_ITS_WAY;
  const rows = saysAsWritten(settlement, name, of(settlement).get(name) || []);
  return rows.length ? { stands: true, rows } : NOTHING_SAID;
}
/** Every power's rows as this record's page prints them, for its search. @param {any} settlement @param {import('../../../../lib/powerSays.js').SaysOf | null} of */
export const saysPrinted = (settlement, of) => of && new Map([...of(settlement)].map(([name, rows]) => [name, saysAsWritten(settlement, name, rows)]));
const NOTHING_SAID = Object.freeze({ stands: false, rows: /** @type {any[]} */ ([]) });
const ON_ITS_WAY = Object.freeze({ stands: true, rows: /** @type {any[]} */ ([]) });

/** `Words` prints a line, and the name of whom it is about, with the page's own links; `selfId`: the speaker, whose own name in its line is no link.
 * @param {{ rows: import('../../../../domain/display/powerSays.js').SaidRow[], nameShown: (name: string) => string, selfId: string, Words: import('react').ComponentType<{ text: string, selfId: string }> }} props */
export function PowerSays({ rows, nameShown, selfId, Words }) {
  if (!rows.length) return null;
  return (
    <div className="lk-power-says" data-testid="power-says">
      <p className="lk-power-label">{SAYS_HEAD}</p>
      <dl className="lk-power-says__rows">
        {rows.map((row) => (
          <div className="lk-power-says__row" key={`${row.about}:${row.of}`}>
            <dt className="lk-power-says__of"><Words text={saysLabelOf(row, nameShown)} selfId={selfId} /></dt>
            <dd className="lk-power-says__words">{'“'}<Words text={row.text} selfId={selfId} />{'”'}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
