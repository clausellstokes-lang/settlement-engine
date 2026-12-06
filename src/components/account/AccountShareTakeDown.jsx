/**
 * AccountShareTakeDown.jsx — the Account page's take-down for a person's shared maps
 * (the owner's word of 2026-12-06, on where a person takes a share down while the
 * Realm is closed: "And yes to the account page").
 *
 * Each of the person's maps and campaigns that has a party link, by its title, with ONE
 * control: "Rotate link", the words the share editor uses for the same act. Rotating
 * ends the link the party holds (the server issues a new one this page does not show);
 * the saved map itself is not touched. Nothing is rendered when the person has none.
 *
 * ONLY calls that exist: `fetchMyUnlistedMaps` (the owner's own party links) and
 * `rotateMapUnlistedSlug` (lib/galleryUnlisted.js). No call ends a map's party link
 * outright, and no call reads which of a person's maps are listed in the gallery, so
 * neither is offered here (the chair's record, DOORS 2).
 *
 * It imports nothing of the closed features and stands whether their doors are open or
 * closed. A failed call says so and changes nothing else on the page.
 */
import { useEffect, useState } from 'react';
import { fetchMyUnlistedMaps, rotateMapUnlistedSlug } from '../../lib/galleryUnlisted.js';
import { ACCOUNT_SHARES as W, rotateLabel } from '../../copy/accountShares.js';
import Button from '../primitives/Button.jsx';
import { INK, SP, FS, swatch } from '../theme.js';
import useIsMobile from '../../hooks/useIsMobile.js';
import { chromeFontSize } from '../../design/proseScale.js';

/**
 * @param {{ userId: string|null }} props  the signed-in person's id; nothing is read without one
 */
export default function AccountShareTakeDown({ userId }) {
  const mobile = useIsMobile();
  const [links, setLinks] = useState([]);
  const [busyId, setBusyId] = useState(null);
  const [failedId, setFailedId] = useState(null);
  const [doneId, setDoneId] = useState(null);

  useEffect(() => {
    if (!userId) return undefined;
    let live = true;
    void fetchMyUnlistedMaps().then((rows) => {
      if (live) setLinks(Array.isArray(rows) ? rows.filter((row) => row && row.id) : []);
    }).catch(() => { if (live) setLinks([]); });
    return () => { live = false; };
  }, [userId]);

  // Nothing without a person, and nothing when the person has no party link.
  if (!userId || links.length === 0) return null;

  const rotate = async (id) => {
    setBusyId(id);
    setFailedId(null);
    setDoneId(null);
    try {
      await rotateMapUnlistedSlug(id);
      setDoneId(id);
    } catch {
      setFailedId(id);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div data-account-share-take-down="">
      <div style={{ fontSize: FS.sm, fontWeight: 700, color: INK }}>
        {W.heading}
      </div>
      <ul style={{ listStyle: 'none', margin: `${SP.sm}px 0 0`, padding: 0, display: 'flex', flexDirection: 'column', gap: SP.sm }}>
        {links.map((link) => (
          <li key={link.id} style={{ display: 'flex', alignItems: 'center', gap: SP.sm, flexWrap: 'wrap' }}>
            <span style={{ fontSize: FS.sm, color: INK, fontWeight: 600 }}>
              {link.name || W.untitled}
            </span>
            <Button
              variant="ghost"
              size="sm"
              busy={busyId === link.id}
              disabled={busyId !== null && busyId !== link.id}
              onClick={() => rotate(link.id)}
              aria-label={rotateLabel(link.name || W.untitled)}
            >
              {busyId === link.id ? W.working : W.rotate}
            </Button>
            {doneId === link.id && (
              <span role="status" style={{ fontSize: chromeFontSize(FS.xs, mobile), color: swatch.success }}>
                {W.rotated}
              </span>
            )}
            {failedId === link.id && (
              <span role="alert" style={{ fontSize: chromeFontSize(FS.xs, mobile), color: swatch.danger }}>
                {W.rotateFailed}
              </span>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
