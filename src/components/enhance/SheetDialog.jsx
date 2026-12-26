import { useId, useRef } from 'react';
import { createPortal } from 'react-dom';
import { GOLD, STAYS, BORDER, CARD, serif_, SP, FS } from '../theme.js';
import { t } from '../../copy/index.js';
import Button from '../primitives/Button.jsx';
import { useDialogFocusTrap } from '../primitives/useDialogFocusTrap.js';
import '../../styles/siteGrammar.css';
import '../../styles/signinSheet.css';
import '../../styles/enhanceSheet.css';

/**
 * enhance/SheetDialog.jsx: THE SIGN-IN POP-UP'S FRAME FOR THE TWO POP-UPS WHERE MONEY IS SPENT (the owner, 2026-12-26: "keep it geometric like the
 * sign up /sign in pop up because its an important one that we don't want any confusion about"). The same dark band with its gold title and its
 * close, the same sheet, hairline, width, height, dim, focus trap, Escape and scroll as components/AuthModal.jsx draws; that file holds
 * the sign-in's own ways as well (its addresses, its forms), so the frame stands here a second time, and tests/ui/enhanceSheets.test.jsx holds
 * the two frames equal, style by style, but for the close: here it is a plain "×" (the owner, the same day). Its words are drawn by the sign-in's controls (auth/sheetControls.jsx).
 *
 * It is drawn at the page's root: a dossier's sheet clips and moves what stands in it.
 *
 * @param {{ title: string, onClose: () => void, children: import('react').ReactNode }} props
 */
export default function SheetDialog({ title, onClose, children }) {
  const titleId = `enhance-sheet-${useId().replace(/[^A-Za-z0-9_-]/g, '')}`;
  const dialogRef = useDialogFocusTrap(true, onClose);
  // a press counts as outside only where it both began and ended there: who marks a word and lets go outside keeps the pop-up
  const began = useRef(false);
  return createPortal(
    // eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions -- the dim ground closes on a press; the keyboard's way is Escape (useDialogFocusTrap)
    <div onPointerDown={(e) => { began.current = e.target === e.currentTarget; }} onClick={(e) => { e.stopPropagation(); if (began.current && e.target === e.currentTarget) onClose(); }} className="oc-m-warmdim" style={GROUND}>
      {/* eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions -- keeps a press and a key in the sheet from what lies behind it; not a control */}
      <div ref={/** @type {any} */ (dialogRef)} tabIndex={-1} role="dialog" aria-modal="true" aria-labelledby={titleId} style={SHEET}
        onClick={(e) => e.stopPropagation()} onKeyDown={(e) => { if (e.key !== 'Escape' && e.key !== 'Tab') e.stopPropagation(); }}>
        <div style={BAND}>
          <h2 id={titleId} style={TITLE}>{title}</h2>
          <Button variant="ghost" size="md" aria-label={t('common.close')} onClick={onClose} style={CLOSE}><span aria-hidden="true">×</span></Button>
        </div>
        <div style={BODY}>
          <div className="sg sg-signin-modal"><div className="sg-signin-form enh-sheet">{children}</div></div>
        </div>
      </div>
    </div>,
    document.body,
  );
}

const GROUND = Object.freeze(/** @type {const} */ ({ position: 'fixed', inset: 0, zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center' }));
const SHEET = Object.freeze(/** @type {const} */ ({ background: CARD, border: `1px solid ${BORDER}`, width: '90%', maxWidth: 420, overflow: 'hidden', maxHeight: '90dvh', display: 'flex', flexDirection: 'column' }));
const BAND = Object.freeze(/** @type {const} */ ({ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: `${SP.lg}px ${SP.xl}px`,
  background: `linear-gradient(to right, ${STAYS.INK}, ${STAYS.INK_DEEP})`, color: GOLD }));
const TITLE = Object.freeze({ margin: 0, fontSize: FS.xl + 1, fontFamily: serif_, fontWeight: 600 });
const CLOSE = Object.freeze({ color: GOLD, width: 44, minWidth: 44, height: 44, minHeight: 44, padding: 0, margin: `-${SP.sm}px -${SP.md}px -${SP.sm}px 0`, fontSize: FS.xxl, fontWeight: 400, lineHeight: 1 });
const BODY = Object.freeze(/** @type {const} */ ({ padding: `${SP.xxl}px ${SP.xl}px`, flex: 1, minHeight: 0, overflowY: 'auto', WebkitOverflowScrolling: 'touch' }));
