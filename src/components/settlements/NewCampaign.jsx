import { useState } from 'react';
import Button from '../primitives/Button.jsx';
import { BORDER, INK, FS, sans } from '../theme.js';
import { NEW_CAMPAIGN_SHOWN } from '../../config/bookmarkLines.js';

/**
 * NewCampaign: the Library's link "New campaign" and the field it unfolds. Behind its own switch (config/bookmarkLines.js ::
 * NEW_CAMPAIGN_SHOWN), closed today: neither is drawn. The campaigns that exist keep their folders either way.
 *
 * @param {{ onCreate: (name: string) => void }} props
 */
export default function NewCampaign({ onCreate }) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  if (!NEW_CAMPAIGN_SHOWN) return null;
  const close = () => { setOpen(false); setName(''); };
  const create = () => {
    if (!name.trim()) return;
    onCreate(name);
    close();
  };
  if (!open) {
    return (
      <div className="lib-flush">
        <Button variant="ghost" size="sm" onClick={() => setOpen(true)}
          style={{ color: INK, textDecorationLine: 'underline', textDecorationColor: BORDER, textUnderlineOffset: '0.2em' }}>New campaign</Button>
      </div>
    );
  }
  return (
    <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', alignItems: 'flex-end' }}>
      {/* a label that stays when the field is typed in (STRICT F 1, rows 91 and 92) */}
      <span aria-hidden="true" className="sg-label" style={{ flexBasis: '100%' }}>Campaign name</span>
      <input value={name} onChange={e => setName(e.target.value)} aria-label="Campaign name"
        onKeyDown={e => { if (e.key === 'Enter') create(); if (e.key === 'Escape') setOpen(false); }}
        // eslint-disable-next-line jsx-a11y/no-autofocus -- the field appears on the reader's own press; focus lets them type the name at once
        autoFocus
        style={{ flex: 1, padding: '6px 2px', border: 'none', borderBottom: `1px solid ${BORDER}`, background: 'transparent', fontSize: FS.sm, fontFamily: sans, outline: 'none' }} />
      <Button variant="primary" size="sm" onClick={create} disabled={!name.trim()}>Create</Button>
      <Button variant="secondary" size="sm" onClick={close}>Cancel</Button>
    </div>
  );
}
