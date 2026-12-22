/**
 * primitives/InstitutionLink — an institution name as an accessible trigger.
 *
 * Renders an institution's name as an inline, text-styled control (built on the
 * Button primitive, so it keeps native <button> semantics, keyboard focus, and
 * the global focus ring — and adds nothing to the raw-<button> budget). Clicking
 * opens the institution's derived profile as a PAGE (InstitutionCard.jsx) in the tab's place, through the
 * nearest InstitutionPageHost.jsx; where no host stands, in the name's own place (POP-UPS 9, UNIT (4) P1: no
 * pop-up; the trigger claims none, no aria-haspopup).
 *
 * HONESTY GATE: the name becomes an interactive link ONLY when it resolves to a
 * real institution in the settlement that yields at least one derived
 * contribution. Otherwise it renders as plain text — a faction or service label
 * with no backing institution is never dressed up as clickable.
 *
 * Accepts either an `institution` object directly, or a `name` string that is
 * resolved against `settlement.institutions` (tolerating count-suffix / casing
 * drift, e.g. a "Merchant Guilds" faction → "Merchant guilds (15-40)").
 *
 * (Before POP-UPS 9, P1, the profile was a pop-up drawn beside the trigger; the notes below are that history. The page
 * is now drawn by the host, not beside the trigger, so the nesting below no longer arises; the block containers stay.)
 *
 * ⛔ THE TRIGGER IS INLINE; THIS COMPONENT IS NOT. It returns a FRAGMENT — the
 * trigger, and BESIDE IT the `InstitutionCard` dialog, rendered in place rather
 * than portalled. The card is a `position: fixed` overlay holding a `<section
 * role="dialog">`, a `<header>`, an `<h2>`, its own `<p>`s and a `<ul>`, so a
 * CALLER THAT WRAPS THIS IN A `<p>` NESTS BLOCK CONTENT INSIDE A PARAGRAPH the
 * moment a reader opens the card. That shipped on the Services tab's institution
 * attribution line (serviceComponents.jsx) and printed a React DOM-nesting error
 * per block element; `</p>` is implied by any block start tag in the HTML parser,
 * so the markup is not the tree React thinks it built. Give it a block container
 * — a `<div>` styled the way the line already was.
 *
 * ⚠ THE STRUCTURAL CURE WOULD BE TO PORTAL THE CARD to document.body, which would
 * make every caller safe by construction rather than by convention. It is
 * DELIBERATELY DEFERRED here, documented rather than forgotten: the card owns a
 * focus trap and focus restoration, and three suites query it inside their render
 * container, so moving its mount point is its own car with its own proof. Until
 * then this docblock and the nesting pin are what keep the class closed.
 *
 * ⚠ AND THE CONTAINER IS NOT ONLY A TYPE — IT IS AN EVENT HOST. The trigger below
 * stops its own click and its own Enter/Space, which is why OPENING a card inside
 * PowerStrata's clickable faction row does not toggle that row. Nothing stopped
 * the CARD's events, so every click the reader made on the open profile, Close
 * included, toggled the row on the way out. `InstitutionCard`'s overlay now stops
 * click, mousedown and Enter/Space at the dialog root — Escape and Tab are
 * deliberately let through, because the focus trap listens on window.
 * @enforced-by tests/components/servicesInstitutionCardNesting.test.jsx
 * @enforced-by tests/components/institutionLinkBlockContainer.test.jsx
 */

import { townPrinted } from '../../domain/display/townPrinted.js'; // the mark turns as it is printed, after every match
import { useEffect, useMemo, useRef, useState } from 'react';
import Button from './Button.jsx';
import InstitutionCard from './InstitutionCard.jsx';
import { useInstitutionPageDoor } from './InstitutionPageHost.jsx';
import { LOOK_LINK_STYLE } from '../../design/organic/lookLink.js';
import {
  deriveInstitutionProfile, resolveInstitutionByName,
} from '../../domain/display/institutionProfile.js';
// NAMES BUILD 1, unit 2 (CN-4): the seam read through the door, handed the settlement this link is handed (N-8 point 4).
import { institutionHouseLabelShownIn } from '../../domain/display/institutionDisplayNameShown.js';

/**
 * @param {Object} props
 * @param {string} [props.name]          Institution/faction name to resolve.
 * @param {any} [props.institution]      A resolved institution object (skips lookup).
 * @param {any} [props.settlement]       Settlement providing institutions + derivation data.
 * @param {import('react').ReactNode} [props.children]  Visible label (defaults to the name).
 * @param {import('react').CSSProperties} [props.style] Extra style for the label/trigger.
 * @param {'owner' | 'reader'} [props.audience] Whose page the link is on, handed to the card (DESC-EYE).
 */
export default function InstitutionLink({ name, institution, settlement, children, style, audience }) {
  const door = useInstitutionPageDoor();
  // Where no host stands: the page drawn in the name's own place, and the mark back to the name on the way back.
  const [ownPage, setOwnPage] = useState(false);
  const backToName = useRef(false);
  const triggerRef = useRef(/** @type {HTMLButtonElement | null} */ (null));
  useEffect(() => {
    if (ownPage || !backToName.current) return;
    backToName.current = false;
    triggerRef.current?.focus();
  }, [ownPage]);

  // §934.13 — the seam renders the label; `resolveInstitutionByName` below keeps the RAW
  // name, because it looks the institution up in data that still spells the key the old way.
  // ROUND THREE, ruling (a): the trigger names the house by its label, the one display leaf (no
  // catalogue count range, household range, gate or condition; a count word as a plural).
  const label = children ?? (institutionHouseLabelShownIn(institution ?? name, settlement) || 'Institution');
  const inst = useMemo(
    () => institution || resolveInstitutionByName(name ?? institution?.name, settlement),
    [institution, name, settlement],
  );
  const profile = useMemo(
    () => (inst ? deriveInstitutionProfile(inst, settlement || {}) : null),
    [inst, settlement],
  );

  // No real institution, or nothing to say about it → plain text.
  if (!inst || !profile || profile.contributions.length === 0) {
    return <span style={style}>{townPrinted(label)}</span>;
  }

  // Stop propagation so embedding the trigger inside a clickable row (PowerTab's
  // expandable faction row) opens the card WITHOUT also firing the row's handler.
  const openCard = (event) => {
    event?.stopPropagation?.();
    if (door) door.open({ institution: inst, settlement, audience }, event?.currentTarget ?? null);
    else setOwnPage(true);
  };
  const onKeyDown = (event) => { if (event.key === 'Enter' || event.key === ' ') event.stopPropagation(); };

  if (!door && ownPage) {
    // In the name's own place the page may stand inside a host that listens (a `role="button"` row): its presses end here, as the
    // old card's ground ended them, Enter and Space too, the two keys such a row acts on.
    return (
      <div
        role="presentation"
        onClick={(event) => event.stopPropagation()}
        onKeyDown={(event) => { if (event.key === 'Enter' || event.key === ' ') event.stopPropagation(); }}
      >
        <InstitutionCard institution={inst} settlement={settlement} audience={audience} onClose={() => { backToName.current = true; setOwnPage(false); }} />
      </div>
    );
  }

  return (
      <Button
        ref={triggerRef}
        data-institution-link=""
        variant="ghost"
        size="sm"
        onClick={openCard}
        onKeyDown={onKeyDown}
        aria-label={townPrinted(`Go to ${label}`)}
        title={townPrinted(`Go to ${institutionHouseLabelShownIn(inst, settlement) || label}`)}
        style={{
          display: 'inline',
          minHeight: 0,
          padding: 0,
          border: 'none',
          background: 'transparent',
          fontFamily: 'inherit',
          fontSize: 'inherit',
          fontStyle: 'inherit',
          lineHeight: 'inherit',
          ...LOOK_LINK_STYLE,
          cursor: 'pointer',
          whiteSpace: 'normal',
          ...style,
        }}
      >
        {townPrinted(label)}
      </Button>
  );
}
