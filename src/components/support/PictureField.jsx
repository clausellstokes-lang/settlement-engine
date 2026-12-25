/**
 * PictureField.jsx: the one part under a message to Support where pictures are added and taken off again (the Support page, a new
 * ticket, a reply). What it holds and how it is sent is hooks/useSupportPictures.js; dropping and pasting reach the whole form.
 */
import { useId, useRef } from 'react';
import { t } from '../../copy/index.js';
import { PICTURE_TYPES } from '../../lib/supportPictures.js';
import Button from '../primitives/Button.jsx';
import { BODY, BORDER, FS, RED, SP, sans } from '../theme.js';

/** @param {{ held: ReturnType<typeof import('../../hooks/useSupportPictures.js').useSupportPictures>, busy?: boolean }} props */
export default function PictureField({ held, busy = false }) {
  const hint = useId();
  const chooser = useRef(/** @type {HTMLInputElement | null} */ (null));
  const adder = useRef(/** @type {HTMLDivElement | null} */ (null));
  const { pictures, problem, add, remove } = held;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: SP.sm, fontFamily: sans, fontSize: FS['14'], color: BODY, lineHeight: 1.5 }}>
      <div ref={adder} style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', columnGap: SP.xs }}>
        <Button variant="ghost" size="sm" disabled={busy} aria-describedby={hint} style={{ marginLeft: -(SP.sm + 1) }} onClick={() => chooser.current?.click()}>
          {t('supportPictures.add')}
        </Button>
        <span id={hint}>{t('supportPictures.hint')}</span>
      </div>
      <input ref={chooser} type="file" multiple accept={PICTURE_TYPES.join(',')} aria-label={t('supportPictures.add')} style={{ display: 'none' }}
        onChange={(e) => { const files = [...(e.target.files ?? [])]; e.target.value = ''; add(files); }} />
      {problem && <div role="alert" style={{ color: RED }}>{problem}</div>}
      <div aria-live="polite">
        {pictures.length > 0 && (
          <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexWrap: 'wrap', gap: SP.lg }}>
            {pictures.map(({ id, name, url }, i) => {
              const called = t('supportPictures.chosen', { n: i + 1, name });
              return (
                <li key={id} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: SP.xs }}>
                  <img src={url} alt={called} style={{ width: 104, height: 78, objectFit: 'contain', border: `1px solid ${BORDER}` }} />
                  <Button variant="danger" size="sm" disabled={busy} aria-label={t('supportPictures.removeNamed', { called })}
                    onClick={() => { remove(id); adder.current?.querySelector('button')?.focus(); }}>
                    {t('supportPictures.remove')}
                  </Button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
