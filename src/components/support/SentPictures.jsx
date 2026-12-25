/**
 * SentPictures.jsx: the pictures of one line of a ticket's thread, small, each opening whole in its place. The thread holds which one is
 * open (`open`, a number or null), so one stands open at a time and the thread can give it room.
 */
import { useEffect, useRef } from 'react';
import { t } from '../../copy/index.js';
import Button from '../primitives/Button.jsx';
import { BORDER, SP } from '../theme.js';

/** @param {{ pictures?: string[], open: number | null, onOpen: (i: number | null) => void }} props */
export default function SentPictures({ pictures = [], open, onOpen }) {
  const shown = useRef(/** @type {HTMLImageElement | null} */ (null));
  // The thread's box gives way as a picture opens: what was pressed for is brought into sight.
  useEffect(() => { if (open !== null) shown.current?.scrollIntoView?.({ block: 'nearest' }); }, [open]);
  if (!pictures.length) return null;
  const called = (i) => t('supportPictures.sent', { n: i + 1, count: pictures.length });
  return (
    <div style={{ marginTop: SP.sm }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: SP.sm }}>
        {pictures.map((url, i) => (
          <Button key={url} variant="ghost" size="sm" aria-expanded={open === i} onClick={() => onOpen(open === i ? null : i)} style={{ padding: 0 }}>
            <img src={url} alt={called(i)} style={{ width: 104, height: 78, objectFit: 'contain', border: `1px solid ${BORDER}` }} />
          </Button>
        ))}
      </div>
      {open !== null && pictures[open] && (
        <img ref={shown} src={pictures[open]} alt={t('supportPictures.whole', { called: called(open) })}
          style={{ display: 'block', maxWidth: '100%', height: 'auto', marginTop: SP.sm }} />
      )}
    </div>
  );
}
