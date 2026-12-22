/**
 * GalleryMemberVisibility — the per-NPC visibility overrides for ShareToGallery
 * (migration 092). Each member inherits the settlement-level "Reveal DM content"
 * (shareDm) and "Allow import" (importable) flags; this lets the owner tighten a
 * single NPC without changing the whole settlement.
 *
 * We store ONLY deltas: a checkbox whose value equals the current settlement default
 * drops that member's entry, so un-overridden members keep following the settlement
 * flags as those change, and the stored column stays minimal. The key is
 * galleryMemberKey (npc.id, else a name slug) — the SAME key the server reads.
 */

import { Fragment, useState } from 'react';
import { groupsOf } from './new/tabs/peopleView.js'; // the people as the NPCs page groups them
import { galleryMemberKey } from '../domain/display/publicSafe.js';
import { INK, BODY, MUTED, SECOND, BORDER, CARD, sans, FS, swatch } from './theme';
import Button from './primitives/Button.jsx';
import useIsMobile from '../hooks/useIsMobile.js';
import { chromeFontSize, proseFontSize } from '../design/proseScale.js';

export default function GalleryMemberVisibility({ settlement, shareDm, importable, memberOverrides, setMemberOverrides }) {
  const mobile = useIsMobile();
  const [open, setOpen] = useState(false);
  const npcs = Array.isArray(settlement?.npcs) ? settlement.npcs.filter(n => n && (n.name || n.role)) : [];
  if (npcs.length === 0) return null;

  // Set/clear one flag for one member, dropping the entry when it matches the
  // settlement default so the override map only ever holds genuine deltas.
  function setFlag(key, field, value, settlementDefault) {
    setMemberOverrides(prev => {
      const next = { ...(prev || {}) };
      const entry = { ...(next[key] || {}) };
      if (value === settlementDefault) delete entry[field];
      else entry[field] = value;
      if (Object.keys(entry).length) next[key] = entry;
      else delete next[key];
      return next;
    });
  }

  const overrides = memberOverrides || {};
  const overriddenCount = npcs.filter(n => overrides[galleryMemberKey(n)]).length;

  return (
    <div style={{ marginTop: 10, border: `1px solid ${BORDER}`, overflow: 'hidden' }}>
      <Button
        variant="secondary"
        fullWidth
        aria-expanded={open}
        onClick={() => setOpen(v => !v)}
        style={{ justifyContent: 'flex-start', gap: 8, padding: '10px 14px', background: open ? swatch['#FAF6EF'] : CARD, border: 'none', boxShadow: 'none', textAlign: 'left' }}
      >
        <span style={{ fontSize: FS.sm, fontWeight: 700, color: INK, flex: 1 }}>Per-member visibility</span>
        <span style={{ fontSize: chromeFontSize(FS.xxs, mobile), color: MUTED }}>
          {overriddenCount > 0 ? `${overriddenCount} customized` : 'All follow the settlement'}
        </span>
      </Button>
      {open && (
        <div style={{ padding: '8px 14px 12px', borderTop: `1px solid ${BORDER}`, display: 'flex', flexDirection: 'column', gap: 6 }}>
          <div style={{ fontSize: proseFontSize(FS.xxs, mobile), color: BODY, lineHeight: 1.5, marginBottom: 2 }}>
            Each member follows the settlement settings above. Override one to reveal or hide a single NPC, or to keep them out of imported copies.
          </div>
          {groupsOf(npcs, settlement).map(({ label, members }) => <Fragment key={label}>
          <div style={{ fontSize: chromeFontSize(FS.xxs, mobile), fontWeight: 700, color: SECOND, marginTop: 4 }}>{label}</div>
          {members.map(npc => {
            const key = galleryMemberKey(npc);
            const ov = overrides[key] || {};
            const reveal = typeof ov.revealDm === 'boolean' ? ov.revealDm : shareDm;
            const allowImport = typeof ov.allowImport === 'boolean' ? ov.allowImport : importable;
            const safe = key.replace(/[^a-zA-Z0-9_-]/g, '-');
            const revealId = `gm-reveal-${safe}`;
            const importId = `gm-import-${safe}`;
            return (
              <div key={key} style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', padding: '5px 0', borderTop: `1px solid ${BORDER}` }}>
                <span style={{ flex: 1, minWidth: 120, fontSize: FS.sm, color: INK }}>
                  <span style={{ fontWeight: 600 }}>{npc.name || 'Unnamed'}</span>
                  {npc.role ? <span style={{ color: SECOND, fontSize: chromeFontSize(FS.xxs, mobile) }}> · {officeAsHeld(personShownOf(settlement, npc))}</span> : null}
                </span>
                <label htmlFor={revealId} style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: chromeFontSize(FS.xxs, mobile), fontFamily: sans, color: reveal ? swatch.danger : MUTED, cursor: 'pointer' }}>
                  <input
                    id={revealId}
                    type="checkbox"
                    checked={reveal}
                    aria-label={`Reveal DM content for ${npc.name || 'this member'}`}
                    onChange={e => setFlag(key, 'revealDm', e.target.checked, shareDm)}
                    style={{ accentColor: swatch.danger, cursor: 'pointer' }}
                  />
                  Reveal DM
                </label>
                <label htmlFor={importId} style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: chromeFontSize(FS.xxs, mobile), fontFamily: sans, color: allowImport ? INK : MUTED, cursor: 'pointer' }}>
                  <input
                    id={importId}
                    type="checkbox"
                    checked={allowImport}
                    aria-label={`Allow import of ${npc.name || 'this member'}`}
                    onChange={e => setFlag(key, 'allowImport', e.target.checked, importable)}
                    style={{ cursor: 'pointer' }}
                  />
                  Allow import
                </label>
              </div>
            );
          })}
          </Fragment>)}
        </div>
      )}
    </div>
  );
}
import { officeAsHeld } from '../data/officeHolderForms.js'; // CULTURE-TRUE 127 (127-33): the one print door of a person's office; at the end of the file, so no cited line moves
import { personShownOf } from '../domain/seat/rulerTitleShown.js'; // R90: the ruler by the official title, never by the trade
