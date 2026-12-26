import { useState } from 'react';
import { Verb } from '../organic/Devices.jsx';
import { ENHANCE } from '../../copy/enhance.js';
import { enhanceChoiceOf } from '../../config/enhanceChoices.js';
import { printedDay } from '../../domain/display/printedDay.js';
import { track, EVENTS } from '../../lib/analytics.js';
import { endedAction } from '../../lib/usage.js';

/** The rows that stand before "Show all". */
const FEW = 3;

/** "26 December 2026, Fine"; where two were made on one day, each says its hour too. */
export function rowsAsDrawn(/** @type {{ id: string, madeAt: string, choice: string }[]} */ rows) {
  const days = rows.map((r) => printedDay(new Date(r.madeAt)));
  return rows.map((r, i) => {
    const at = new Date(r.madeAt);
    const hour = days.filter((d) => d === days[i]).length > 1 ? `, ${String(at.getHours()).padStart(2, '0')}:${String(at.getMinutes()).padStart(2, '0')}` : '';
    const name = enhanceChoiceOf(r.choice)?.name;
    return { ...r, words: `${days[i]}${hour}${name ? `, ${name}` : ''}` };
  });
}

/**
 * The two PDFs of one enhancement, each a press that makes it. `copy` answers the settlement as it was sent and as it came back.
 * @param {{ id: string, of: string, madeAt: string, copy: () => Promise<any> }} props
 */
export function TwoPdfs({ id, of, madeAt, copy }) {
  const [making, setMaking] = useState(/** @type {null | 'raw' | 'enhanced'} */ (null));
  const [failed, setFailed] = useState(false);
  const make = async (/** @type {boolean} */ enhanced) => {
    setFailed(false);
    setMaking(enhanced ? 'enhanced' : 'raw');
    track(EVENTS.PDF_EXPORT_CLICKED, { scope: 'settlement' });
    const began = Date.now();
    try {
      const [kept, pdf] = await Promise.all([copy(), import('../../utils/enhancementPdf.js')]);
      await pdf.saveEnhancementPdf(kept, { enhanced, madeAt });
      endedAction('export', 'done', { reason: 'pdf', ms: Date.now() - began });
    } catch (error) {
      console.error('[enhancement] its PDF', error);
      endedAction('export', 'failed', { reason: 'pdf' });
      setFailed(true);
    } finally {
      setMaking(null);
    }
  };
  const link = (/** @type {boolean} */ enhanced) => (
    <Verb id={`${id}-${enhanced ? 'enhanced' : 'raw'}`} onAction={() => make(enhanced)} busy={making !== null}>
      {making === (enhanced ? 'enhanced' : 'raw') ? ENHANCE.makingPdf : enhanced ? ENHANCE.enhanced : ENHANCE.asForged}
      <span className="lk-visually-hidden">{`, PDF, ${of}`}</span>
    </Verb>
  );
  return (
    <>
      <span className="enh-links">{link(false)}{link(true)}</span>
      {failed && <span role="alert" className="enh-row__error">{ENHANCE.pdfFailed}</span>}
    </>
  );
}

/**
 * enhance/YourDossiers.jsx: YOUR DOSSIERS (the owner, 2026-12-26: "links at the top of the enhancement page, dated so they know which version"): one
 * row for each enhancement of this settlement, the newest first, with its two PDFs at the row's end. They belong to the enhancement, so no
 * plan and no other purchase is asked for.
 * @param {{ rows: { id: string, madeAt: string, choice: string }[], failed: boolean, onAgain: () => void, copyOf: (id: string) => Promise<any> }} props
 */
export default function YourDossiers({ rows, failed, onAgain, copyOf }) {
  const [all, setAll] = useState(false);
  if (!rows.length && !failed) return null;
  const drawn = rowsAsDrawn(rows);
  const shown = all ? drawn : drawn.slice(0, FEW);
  return (
    <div className="lk-fields__row enh-row enh-row--top">
      <h3 className="lk-fields__label" id="enh-dossiers">{ENHANCE.dossiers}</h3>
      <div className="lk-fields__value">
        {failed && <p className="enh-row__error" role="alert">{ENHANCE.dossiersUnread} <Verb onAction={onAgain}>{ENHANCE.again}</Verb></p>}
        <ul className="enh-dossiers" aria-labelledby="enh-dossiers">
          {shown.map((r) => (
            <li key={r.id} className="enh-dossiers__row">
              <span className="enh-dossiers__day">{r.words}</span>
              <TwoPdfs id={`enh-${r.id}`} of={r.words} madeAt={r.madeAt} copy={() => copyOf(r.id)} />
            </li>
          ))}
        </ul>
        {!all && drawn.length > FEW && <Verb onAction={() => setAll(true)}>{ENHANCE.showAll(drawn.length)}</Verb>}
      </div>
    </div>
  );
}
