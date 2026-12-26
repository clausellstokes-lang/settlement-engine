import { useEffect, useState } from 'react';
import '../../styles/organicDevices.css';
import '../../styles/enhancePage.css';
import { Surface } from '../organic/Manuscript.jsx';
import { Verb } from '../organic/Devices.jsx';
import Button from '../primitives/Button.jsx';
import { useStore } from '../../store/index.js';
import { printSheetNow } from '../../lib/printSheet.js';
import { useEnhanceDesk, readKept } from '../../store/enhanceDesk.js';
import { ENHANCE } from '../../copy/enhance.js';
import { enhanceChoiceOf } from '../../config/enhanceChoices.js';
import { printedDay } from '../../domain/display/printedDay.js';
import { track, EVENTS } from '../../lib/analytics.js';
import { endedAction } from '../../lib/usage.js';

/** "26 December 2026, Scribe"; where two were made on one day, each says its hour too. @template {{ madeAt: string, choice: string }} T @param {T[]} rows */
export function rowsAsDrawn(rows) {
  const days = rows.map((r) => printedDay(new Date(r.madeAt)));
  return rows.map((r, i) => {
    const at = new Date(r.madeAt);
    const hour = days.filter((d) => d === days[i]).length > 1 ? `, ${String(at.getHours()).padStart(2, '0')}:${String(at.getMinutes()).padStart(2, '0')}` : '';
    return { ...r, when: ENHANCE.dayAndScribe(`${days[i]}${hour}`, enhanceChoiceOf(r.choice)?.name ?? '') };
  });
}

/**
 * One PDF of an enhancement, a press that makes it; while it is made, and where it was not, the press's own place says so.
 * @param {{ id: string, words: string, of: string, make: () => Promise<void> }} props
 */
export function PdfLink({ id, words, of, make }) {
  const [state, setState] = useState(/** @type {'making' | 'failed' | null} */ (null));
  const press = async () => {
    setState('making');
    track(EVENTS.PDF_EXPORT_CLICKED, { scope: 'settlement' });
    const began = Date.now();
    try {
      await make();
      endedAction('export', 'done', { reason: 'pdf', ms: Date.now() - began });
      setState(null);
    } catch (error) {
      console.error('[enhancement] its PDF', error);
      endedAction('export', 'failed', { reason: 'pdf' });
      setState('failed');
    }
  };
  return (
    <span className="enh-link">
      <Verb id={id} onAction={press} busy={state === 'making'}>{state === 'making' ? ENHANCE.makingPdf : words}<span className="lk-visually-hidden">{`, ${of}`}</span></Verb>
      {state === 'failed' && <span role="alert" className="enh-row__error">{ENHANCE.pdfFailed}</span>}
    </span>
  );
}

/** One choice of the printed sheet, kept on this device; both PDFs follow it. @param {{ label: string, options: ReadonlyArray<{ id: string, name: string }>, picked: string, onPick: (id: any) => void }} props */
const SheetChoice = ({ label, options, picked, onPick }) => (
  <div className="enh-sheet-row" role="group" aria-label={label} data-blot-set="">
    <span className="enh-ask">{label}</span>
    <span className="enh-sheet-row__set">
      {options.map((o) => <Button key={o.id} variant={picked === o.id ? 'secondary' : 'ghost'} size="sm" aria-pressed={picked === o.id} onClick={() => onPick(o.id)}>{o.name}</Button>)}
    </span>
  </div>
);

const full = (/** @type {{ id: string, madeAt: string }} */ r) => async () => {
  const [server, pdf] = await Promise.all([import('../../lib/enhanceServer.js'), import('../../utils/enhancementPdf.js')]);
  await pdf.saveFullPdf(await server.readEnhancementCopy(r.id), r.madeAt);
};
const players = (/** @type {{ id: string, madeAt: string }} */ r) => async () => {
  const [server, pdf] = await Promise.all([import('../../lib/enhanceServer.js'), import('../../utils/enhancementPdf.js')]);
  await pdf.savePlayersPdf(await server.readPlayersCopy(r.id), r.madeAt);
};

/**
 * enhance/ExportsPage.jsx: THE PAGE "EXPORTS" (the owner, 2026-12-26: "make a new tab in the GMs Tab called Exports which house PDFs dated"): one row for
 * each enhancement of this settlement, the newest first, with its two PDFs at the row's end. They belong to the enhancement, so no plan and no other
 * purchase is asked for. The page's name stands right above it, so its heading is a screen reader's alone.
 * @param {{ saveId: string }} props
 */
export default function ExportsPage({ saveId }) {
  const kept = useEnhanceDesk((s) => s.kept[saveId]);
  useEffect(() => { readKept(saveId); }, [saveId]);
  const rows = rowsAsDrawn(kept?.rows ?? []);
  const { sheetSize, paper } = printSheetNow(useStore((s) => s.displayPrefs));
  const setPrintSize = useStore((s) => s.setPrintSize);
  const setPrintPaper = useStore((s) => s.setPrintPaper);
  return (
    <Surface as="article" className="lk-page enh-page enh-exports">
      <h2 className="lk-visually-hidden">{ENHANCE.exports}</h2>
      {kept?.status === 'failed' && <p role="alert" className="enh-row__error">{ENHANCE.unread} <Verb onAction={() => readKept(saveId, { anew: true })}>{ENHANCE.again}</Verb></p>}
      {rows.length > 0 ? (
        <>
          <p>{ENHANCE.keeps}</p>
          <SheetChoice label={ENHANCE.size} options={ENHANCE.sizes} picked={sheetSize} onPick={setPrintSize} />
          <SheetChoice label={ENHANCE.paper} options={ENHANCE.papers} picked={paper} onPick={setPrintPaper} />
          <ul className="enh-exports__rows">
            {rows.map((r) => (
              <li key={r.id} className="enh-exports__row">
                <span className="enh-exports__day">{r.when}</span>
                <span className="enh-links">
                  <PdfLink id={`enh-${r.id}-full`} words={ENHANCE.full} of={r.when} make={full(r)} />
                  <PdfLink id={`enh-${r.id}-players`} words={ENHANCE.players} of={r.when} make={players(r)} />
                </span>
              </li>
            ))}
          </ul>
        </>
      ) : kept?.status === 'ready' && <p>{ENHANCE.noPdfs}</p>}
    </Surface>
  );
}
