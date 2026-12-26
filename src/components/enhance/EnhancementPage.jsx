import { useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef } from 'react';
import '../../styles/organicDevices.css';
import '../../styles/organicNotes.css';
import '../../styles/enhancePage.css';
import { Surface } from '../organic/Manuscript.jsx';
import { DeviceRule, FeintField, Verb } from '../organic/Devices.jsx';
import { useStore } from '../../store/index.js';
import useIsMobile from '../../hooks/useIsMobile.js';
import { arrivedBy, useCreditsOpen, useEnhanceDesk, askPrice, chooseCare, chooseFrom, closeSheet, costOf, openCredits, openExportsPage, openOrder, pressEnhance, readKept, rememberFrom, takeUpRun, tellLine } from '../../store/enhanceDesk.js';
import { ENHANCE, creditsWords } from '../../copy/enhance.js';
import { balanceBand, choseScribe, sawPage } from '../../lib/enhanceEvents.js';
import { formatCount } from '../../domain/formatNumber.js';
import { enhanceChoiceOf } from '../../config/enhanceChoices.js';
import { waitingOrder, dropOrder } from '../../lib/enhanceReturn.js';
import { CREDITS_UNREAD } from '../../store/creditsSlice.js';
import { plainAgain } from '../../domain/enhancement/enhancedRecord.js';
import { formatTs } from '../settlement/versionsView.js';
import { tierNounFor } from '../../domain/display/stateProse/weaveBlock.js';
import { thorpePrinted } from '../../domain/display/thorpePrinted.js';
import ScribeChoices, { Price } from './ScribeChoices.jsx';
import { PdfLink, rowsAsDrawn } from './ExportsPage.jsx';
import BrassPlate from './BrassPlate.jsx';
import CreditsSheet from './CreditsSheet.jsx';
import OrderSheet from './OrderSheet.jsx';

/** How long after the last letter the words save themselves. */
const REST_MS = 1500;
const NO_ROWS = Object.freeze([]);

/**
 * enhance/EnhancementPage.jsx: THE PAGE "ENHANCEMENT" (the owner's orders of 2026-12-26). From the top down: the maker's credits on the brass
 * plate; who scribes it, each with its model and its price; the earlier enhancement it goes on from; the sum, and under it whatever stands of the price
 * or the run; and last what the model should know or change, which saves itself. The press stands in the bookmark alone and opens the order (OrderSheet.jsx, store/enhanceDesk.js ::
 * pressEnhance): nothing is sent or charged here. The page's name stands right above it, so its heading is a screen reader's alone.
 *
 * ON A PHONE the page is to read, as the whole dossier is there: the credits, what stands, and the words as written. Nobody
 * can choose a scribe there, so none is drawn.
 *
 * A settlement that is not saved offers no purchase: Stripe's page is another page, and leaving to it would lose the settlement.
 *
 * @param {{ note: ReturnType<typeof import('../new/tabs/useSettlementNotes.js').default>, max: number }} props `note`: the field's words and their save
 */
export default function EnhancementPage({ note, max }) {
  const phone = useIsMobile(601);
  const askId = useId();
  const saveId = note.rowId != null ? String(note.rowId) : null;
  const words = note.aiGuidance;
  const settlement = useStore((s) => (s.activeSaveId != null && String(s.activeSaveId) === saveId ? s.settlement : null));
  const signedIn = useStore((s) => !!s.auth?.user);
  const balance = useStore((s) => s.creditBalance ?? null);
  const unread = useStore((s) => !!s.creditReadFailed && s.creditBalance == null);
  const unlimited = useStore((s) => typeof s.isElevated === 'function' && s.isElevated());
  const receiving = useStore((s) => !!s.aiLoading);
  const progress = useStore((s) => s.aiProgress);
  const error = useStore((s) => s.aiError);

  const choice = useEnhanceDesk((s) => s.choice);
  const away = useEnhanceDesk((s) => !!(saveId && s.away[saveId]));
  const running = receiving || away;
  const price = useEnhanceDesk((s) => (saveId ? s.prices[saveId] : undefined));
  const kept = useEnhanceDesk((s) => (saveId ? s.kept[saveId] : undefined));
  const loose = useEnhanceDesk((s) => (saveId ? s.loose[saveId] : undefined));
  const finished = useEnhanceDesk((s) => (saveId ? s.finished[saveId] : undefined));
  const from = useEnhanceDesk((s) => (saveId ? s.from[saveId] ?? null : null));
  const { open, pressing, risen, paid, fromGone, refusal } = useEnhanceDesk();
  const mayBuy = useCreditsOpen();
  const rows = kept?.rows ?? NO_ROWS;
  const enhancement = useStore((s) => (saveId ? s.savedSettlements?.find((/** @type {any} */ r) => String(r.id) === saveId)?.aiData?.enhancement : null) ?? null);
  const earlier = useMemo(() => rowsAsDrawn(/** @type {any} */ (rows)), [rows]);
  const stands = signedIn && !!saveId && !!settlement;

  const listed = kept !== undefined;
  useEffect(() => { if (stands) { readKept(/** @type {string} */ (saveId)); rememberFrom(/** @type {string} */ (saveId)); void takeUpRun(/** @type {string} */ (saveId)); } }, [stands, saveId]);
  // an enhancement remembered here and gone from the list is chosen no more
  const lost = !!from && kept?.status === 'ready' && !rows.some((r) => r.id === from);
  useEffect(() => { if (lost) chooseFrom(/** @type {string} */ (saveId), null); }, [lost, saveId]);
  useEffect(() => { if (stands && listed && !lost && !running) askPrice(/** @type {string} */ (saveId), settlement); }, [stands, listed, lost, running, saveId, settlement, from]);
  // counted once for each opening of the page, before the way back from the checkout is taken up
  const seen = useRef(false);
  const enhanced = !!enhancement;
  useEffect(() => {
    if (seen.current) return;
    seen.current = true;
    const by = arrivedBy();
    sawPage(waitingOrder(saveId) ? 'checkout' : by, !saveId ? 'unsaved' : mayBuy ? 'open' : 'closed', enhanced);
  }, [saveId, mayBuy, enhanced]);
  // BACK FROM THE CHECKOUT: the same choice, and the order open again where it stood open; it never starts by itself
  useEffect(() => {
    const back = stands ? waitingOrder(saveId) : null;
    if (!back) return;
    dropOrder();
    chooseCare(back.choice);
    if (back.order && !phone) openOrder();
    useEnhanceDesk.setState({ paid: back.paid ? { had: back.had } : null });
  }, [stands, saveId, phone]);
  // a pop-up belongs to its page
  useEffect(() => () => closeSheet(), []);

  // THE WORDS SAVE THEMSELVES: a little after the last letter, as the field is left, as the page goes, and before the order opens
  const latest = useRef(note);
  useEffect(() => { latest.current = note; });
  useEffect(() => {
    if (phone || !saveId) return undefined;
    const id = setTimeout(() => { void latest.current.keepGuidance(); }, REST_MS);
    return () => clearTimeout(id);
  }, [words, saveId, phone]);
  const leaveField = useCallback(() => { void latest.current.keepGuidance().then(() => latest.current.tellGuidance()); }, []);
  useEffect(() => {
    window.addEventListener('pagehide', leaveField);
    return () => { window.removeEventListener('pagehide', leaveField); leaveField(); };
  }, [leaveField, saveId]);

  const plain = useMemo(() => plainAgain(settlement, enhancement), [settlement, enhancement]);
  const credits = costOf(price, choice);
  const working = !price || price.status === 'working';
  const ready = stands && credits != null && !running;
  const priceWords = credits == null ? null : creditsWords(credits);
  const press = useCallback(() => { void latest.current.keepGuidance().then((saved) => { latest.current.tellGuidance(); if (saved) openOrder(); }); }, []);
  useLayoutEffect(() => {
    if (!saveId || phone) return undefined;
    tellLine({ saveId, price: priceWords, ready, press });
    return () => tellLine(null);
  }, [saveId, phone, priceWords, ready, press]);

  const noun = thorpePrinted(tierNounFor(settlement?.tier)) || 'settlement';
  const place = useMemo(() => (settlement ? ENHANCE.place(settlement.name, noun, settlement.population ?? null) : ''), [settlement, noun]);
  const packs = { saveId, name: settlement?.name ?? '', choice, credits, had: balance, band: balanceBand(balance, unlimited), beforeLeaving: leaveField, onClose: closeSheet };
  const last = !loose && earlier[0];
  const again = () => askPrice(/** @type {string} */ (saveId), settlement, { anew: true });

  const state = stands && running ? (
    <><p role="status">{progress || (away ? ENHANCE.writing : ENHANCE.starts)}</p><p className="enh-sum__with">{ENHANCE.leave}</p></>
  ) : (
    <>
      {stands && !phone && price?.status === 'failed' && <p role="alert" className="enh-row__error">{ENHANCE.priceFailed} <Verb onAction={again}>{ENHANCE.again}</Verb></p>}
      {stands && finished && !loose ? <p role="status">{ENHANCE.done} <Verb onAction={openExportsPage}>{ENHANCE.exports}</Verb>.{finished.creditsBack ? ` ${ENHANCE.partBack(finished.creditsBack)}` : ''}</p>
        : stands && last && <p>{ENHANCE.last(last.when)}</p>}
      {stands && plain > 0 && <p>{ENHANCE.plainAgain(plain)}</p>}
      {stands && loose && <p>{ENHANCE.notKept} <PdfLink id="enh-loose" words={ENHANCE.full} of={formatTs(loose.madeAt)} kind="full" madeAt={loose.madeAt} make={() => import('../../utils/enhancementPdf.js').then((pdf) => pdf.saveFullPdf(loose.copy, loose.madeAt))} /></p>}
      {stands && error && <p role="alert" className="enh-row__error">{error}</p>}
      {signedIn && !saveId && <p>{ENHANCE.saveFirst}</p>}
      {!signedIn && <p>{ENHANCE.signedOut} <Verb main onAction={() => useStore.getState().setAuthModalOpen?.(true)}>{ENHANCE.signIn}</Verb></p>}
    </>
  );
  const askWords = words.trim();
  const { kept: saving } = note;

  return (
    <Surface as="article" className="lk-page lk-notes-page enh-page">
      <h2 id="notes-ai" className="lk-visually-hidden">{ENHANCE.page}</h2>
      {signedIn && (
        <BrassPlate label={ENHANCE.credits} figure={unlimited ? ENHANCE.unlimited : unread ? CREDITS_UNREAD : balance == null ? '…' : formatCount(balance)}
          press={saveId ? ENHANCE.purchaseMore : null} onPress={openCredits} phone={phone} />
      )}

      {phone && <div className="enh-state">{state}</div>}
      {stands && !phone && (
        <>
          <ScribeChoices chosen={choice} onChoose={(key) => { if (key !== choice) choseScribe(key); chooseCare(key); }} costOf={(key) => costOf(price, key)} working={working} disabled={running} />
          {earlier.length > 0 && (
            <div className="enh-from">
              <span className="enh-ask" id={`${askId}-from`}>{ENHANCE.continueFrom}</span>
              <select aria-labelledby={`${askId}-from`} aria-describedby={from ? `${askId}-on` : undefined} value={from ?? ''} disabled={running} onChange={(e) => chooseFrom(/** @type {string} */ (saveId), e.target.value || null)}>
                <option value="">{ENHANCE.nothing}</option>
                {earlier.map((r) => <option key={r.id} value={r.id}>{r.when}</option>)}
              </select>
              {from && <p id={`${askId}-on`}>{ENHANCE.carriesOn}</p>}
            </div>
          )}
          <DeviceRule variant="double" />
          <div className="enh-sum">
            <p className="enh-sum__line"><span>{ENHANCE.sum}</span>
              <strong>{credits != null ? <Price credits={credits} /> : working ? <span className="enh-quiet">{ENHANCE.working}</span> : ''}</strong></p>
            <p className="enh-sum__with">{ENHANCE.included}</p>
          </div>
        </>
      )}
      {!phone && <div className="enh-state">{state}</div>}

      {(!phone || !!askWords) && <DeviceRule />}
      {phone ? !!askWords && (
        <section className="lk-slate enh-words" aria-labelledby={askId}>
          <h3 className="enh-ask" id={askId}>{ENHANCE.ask}</h3>
          <p className="enh-words__text">{askWords}</p>
        </section>
      ) : (
        <section className="lk-slate lk-notes-ai enh-words" aria-labelledby={askId}>
          <h3 className="enh-ask" id={askId}>{ENHANCE.ask}</h3>
          <FeintField className="lk-notes-field" labelledBy={askId} value={words} onChange={(e) => note.setAiGuidance(e.target.value)} onBlur={leaveField}
            placeholder={ENHANCE.example} rows={5} grow maxLength={max} />
          <p className="lk-notes-count" aria-live="polite">
            {saving === 'failed' ? <span role="alert" className="enh-row__error">{note.failedWords} <Verb onAction={leaveField}>{ENHANCE.again}</Verb></span>
              : <span className="enh-saved">{saving === 'saving' ? ENHANCE.saving : saving === 'saved' && !note.guidanceTyped ? ENHANCE.saved : ''}</span>}
            <span>{`${formatCount(words.length)} / ${formatCount(max)}`}</span>
          </p>
        </section>
      )}

      {open === 'credits' && signedIn && <CreditsSheet balance={unlimited ? null : balance} onClose={closeSheet} packs={packs} />}
      {open === 'order' && stands && !phone && (
        <OrderSheet place={place} choice={/** @type {any} */ (enhanceChoiceOf(choice))} words={words} continues={earlier.find((r) => r.id === from)?.when ?? null}
          credits={credits} balance={balance} unlimited={unlimited} risen={risen} fromGone={fromGone} refusal={refusal} pressing={pressing} paid={paid}
          onPress={() => { if (mayBuy) void pressEnhance(/** @type {string} */ (saveId)); }} onClose={closeSheet} packs={packs} />
      )}
    </Surface>
  );
}
