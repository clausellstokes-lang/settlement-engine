import { useCallback, useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import '../../styles/organicDevices.css';
import '../../styles/organicNotes.css';
import '../../styles/enhancePage.css';
import { Surface } from '../organic/Manuscript.jsx';
import { SectionHead, FeintField, Verb } from '../organic/Devices.jsx';
import { useStore } from '../../store/index.js';
import { useEnhanceDesk, askPrice, chooseCare, closeSheet, costOf, openCredits, openOrder, pressEnhance, readKept, tellLine } from '../../store/enhanceDesk.js';
import { ENHANCE, creditsWords } from '../../copy/enhance.js';
import { enhanceChoiceOf } from '../../config/enhanceChoices.js';
import { waitingOrder, dropOrder } from '../../lib/enhanceReturn.js';
import { purchasesOpen } from '../../lib/launchGate.js';
import { CREDITS_UNREAD } from '../../store/creditsSlice.js';
import { printedDay } from '../../domain/display/printedDay.js';
import { tierNounFor } from '../../domain/display/stateProse/weaveBlock.js';
import { thorpePrinted } from '../../domain/display/thorpePrinted.js';
import { ENHANCEMENT_RUNS } from '../organic/DossierRail.jsx';
import { SheetPlainButton } from '../auth/sheetControls.jsx';
import CareChoices from './CareChoices.jsx';
import YourDossiers, { TwoPdfs } from './YourDossiers.jsx';
import CreditsSheet from './CreditsSheet.jsx';
import OrderSheet from './OrderSheet.jsx';

/** Two stamps of one enhancement, the browser's at its landing and the server's at its keeping, stand no further apart than this. */
const SAME_RUN_MS = 10 * 60 * 1000;
const NO_ROWS = Object.freeze([]);

/**
 * enhance/EnhancementPage.jsx: THE PAGE "ENHANCEMENT" (the owner's orders of 2026-12-26). From the top down: the maker's credits; the dossiers of the
 * enhancements this settlement has had, each with its two PDFs; what the model should know or change; how much care it takes, each choice with
 * what writes it and its price; the sum; and the one verb, which opens the order. Nothing is sent or charged here: the order's gold press does
 * that (OrderSheet.jsx, store/enhanceDesk.js :: pressEnhance), and the bookmark's line opens the same order.
 *
 * A settlement that is not saved offers no purchase: Stripe's page is another page, and leaving to it would lose the settlement.
 *
 * The words of the field, their saving and their leaving are the notes' own (new/tabs/NotesTab.jsx, which draws this page and hands them).
 *
 * @param {{ note: ReturnType<typeof import('../new/tabs/useSettlementNotes.js').default>, foot: import('react').ReactNode, max: number }} props
 *   `note`: the field's words and their save; `foot`: the leave question, the hint of a settlement not saved, or the quiet "Save"
 */
export default function EnhancementPage({ note, foot, max }) {
  const saveId = note.rowId != null ? String(note.rowId) : null;
  const words = note.aiGuidance;
  const settlement = useStore((s) => (s.activeSaveId != null && String(s.activeSaveId) === saveId ? s.settlement : null));
  const signedIn = useStore((s) => !!s.auth?.user);
  const balance = useStore((s) => s.creditBalance ?? null);
  const unread = useStore((s) => !!s.creditReadFailed && s.creditBalance == null);
  const unlimited = useStore((s) => typeof s.isElevated === 'function' && s.isElevated());
  const running = useStore((s) => !!s.aiLoading);
  const progress = useStore((s) => s.aiProgress);
  const error = useStore((s) => s.aiError);
  const enhanced = useStore((s) => !!s.aiSettlement && !s.aiLoading);
  const madeAt = useStore((s) => s.aiDataVersion);

  const choice = useEnhanceDesk((s) => s.choice);
  const price = useEnhanceDesk((s) => (saveId ? s.prices[saveId] : undefined));
  const kept = useEnhanceDesk((s) => (saveId ? s.kept[saveId] : undefined));
  const loose = useEnhanceDesk((s) => (saveId ? s.loose[saveId] : undefined));
  const finished = useEnhanceDesk((s) => (saveId ? s.finished[saveId] : undefined));
  const { open, pressing, risen, paid } = useEnhanceDesk();
  const rows = kept?.rows ?? NO_ROWS;
  const stands = signedIn && !!saveId && !!settlement;

  const unasked = price === undefined; // the desk lets a price go when the free one has been used
  useEffect(() => { if (stands && !running) askPrice(/** @type {string} */ (saveId), settlement); }, [stands, running, saveId, settlement, unasked]);
  useEffect(() => { if (stands) readKept(/** @type {string} */ (saveId)); }, [stands, saveId]);
  // BACK FROM THE CHECKOUT: the same choice, and the order open again where it stood open; it never starts by itself
  useEffect(() => {
    const back = stands ? waitingOrder(saveId) : null;
    if (!back) return;
    dropOrder();
    chooseCare(back.choice);
    if (back.order) openOrder();
    useEnhanceDesk.setState({ paid: back.paid ? { had: back.had } : null });
  }, [stands, saveId]);
  // a pop-up belongs to its page
  useEffect(() => () => closeSheet(), []);

  const cost = costOf(price, choice);
  const working = !price || price.status === 'working';
  const ready = stands && cost.credits != null && !running;
  const costWords = cost.credits == null ? null : cost.free ? ENHANCE.free : creditsWords(cost.credits);
  // "Enhance" saves the words first: the row takes them at once, and the enhancement reads the row
  const latest = useRef(note);
  useEffect(() => { latest.current = note; });
  const press = useCallback(() => { if (latest.current.typed) void latest.current.save(); openOrder(); }, []);
  useLayoutEffect(() => {
    if (!saveId) return undefined;
    tellLine({ saveId, price: costWords, ready, press });
    return () => tellLine(null);
  }, [saveId, costWords, ready, press]);

  const today = printedDay();
  const place = useMemo(() => (settlement ? ENHANCE.place(settlement.name, thorpePrinted(tierNounFor(settlement.tier)) || 'settlement', settlement.population ?? null) : ''), [settlement]);
  const replaces = enhanced && madeAt ? { day: printedDay(new Date(madeAt)), kept: rows.some((r) => Math.abs(Date.parse(r.madeAt) - madeAt) < SAME_RUN_MS) } : null;
  const packs = {
    saveId, settlementName: settlement?.name ?? '', choice, had: balance, choices: price?.status === 'ready' ? price.choices : {},
    beforeLeaving: () => { if (note.typed) void note.save(); }, onClose: closeSheet, said: '',
  };

  return (
    <Surface as="article" className="lk-page lk-notes-page enh-page">
      <section className="lk-block lk-slate lk-notes-ai" aria-labelledby="notes-ai">
        <SectionHead id="notes-ai" headCase="today">Enhancement</SectionHead>
        {signedIn && (
          <div className="enh-rows">
            <div className="lk-fields__row enh-row">
              <h3 className="lk-fields__label">{ENHANCE.credits}</h3>
              <div className="lk-fields__value enh-credits">
                <strong>{unlimited ? ENHANCE.unlimited : unread ? CREDITS_UNREAD : balance == null ? '…' : balance.toLocaleString('en-GB')}</strong>
                {saveId && <SheetPlainButton onClick={openCredits}>{ENHANCE.purchaseMore}</SheetPlainButton>}
              </div>
            </div>
            {saveId && (
              <YourDossiers rows={rows} failed={kept?.status === 'failed'} onAgain={() => readKept(saveId, { anew: true })}
                copyOf={(id) => import('../../lib/enhanceServer.js').then((server) => server.readEnhancementCopy(id))} />
            )}
          </div>
        )}
        <h3 className="enh-ask" id="enh-ask">{ENHANCE.ask}</h3>
        <FeintField className="lk-notes-field" labelledBy="enh-ask" value={words} onChange={(e) => note.setAiGuidance(e.target.value)}
          placeholder={ENHANCE.example} rows={5} grow maxLength={max} />
        <p className="lk-notes-count" aria-live="polite"><span>{`${words.length.toLocaleString('en-GB')} / ${max.toLocaleString('en-GB')}`}</span></p>
      </section>

      {stands && (
        <div className="enh-order-block">
          <CareChoices chosen={choice} onChoose={chooseCare} costOf={(key) => costOf(price, key)} working={working} disabled={running} />
          <div className="enh-sum">
            <p className="enh-sum__line"><span>{ENHANCE.sum}</span>
              <strong>{costWords ?? (working ? <span className="enh-quiet">{ENHANCE.working}</span> : '')}</strong></p>
            {price?.status === 'failed'
              ? <p role="alert" className="enh-sum__failed">{ENHANCE.priceFailed} <Verb onAction={() => askPrice(/** @type {string} */ (saveId), settlement, { anew: true })}>{ENHANCE.again}</Verb></p>
              : <p className="enh-sum__from">{ENHANCE.sumFrom}</p>}
          </div>
        </div>
      )}

      <div className="lk-notes-foot enh-foot">
        {stands && running ? (
          <div role="status" className="enh-runs"><p>{progress || 'Enhancing…'}</p><p className="enh-sum__from">{ENHANCEMENT_RUNS}</p></div>
        ) : stands && (
          <>
            {finished && <p className="enh-done">{ENHANCE.done(enhanceChoiceOf(finished.choice)?.name ?? '', printedDay(new Date(finished.madeAt)))}</p>}
            {loose && <div className="enh-loose"><p>{ENHANCE.notKept}</p><TwoPdfs id="enh-loose" of={printedDay(new Date(loose.madeAt))} madeAt={loose.madeAt} copy={() => Promise.resolve(loose.copy)} /></div>}
            {error && <p role="alert" className="lk-notes-error">{error}</p>}
          </>
        )}
        <div className="enh-verbs">
          {stands && !running && <Verb main onAction={press} disabled={!ready}>{enhanced ? ENHANCE.pressAgain : ENHANCE.press}</Verb>}
          {(signedIn || note.asking) && foot}
        </div>
        {!signedIn && <p className="enh-signin">{ENHANCE.signedOut} <Verb main onAction={() => useStore.getState().setAuthModalOpen?.(true)}>{ENHANCE.signIn}</Verb></p>}
      </div>

      {open === 'credits' && signedIn && <CreditsSheet balance={unlimited ? null : balance} onClose={closeSheet} packs={packs} />}
      {open === 'order' && stands && (
        <OrderSheet place={place} choice={/** @type {any} */ (enhanceChoiceOf(choice))} words={words} today={today} replaces={replaces} cost={cost} balance={balance}
          unlimited={unlimited} risen={risen} pressing={pressing} paid={paid} onPress={() => { if (purchasesOpen()) void pressEnhance(/** @type {string} */ (saveId)); }} onClose={closeSheet} packs={packs} />
      )}
    </Surface>
  );
}
