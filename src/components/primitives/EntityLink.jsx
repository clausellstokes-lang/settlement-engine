import { swatch, FS } from '../theme.js';
import { useDossierEntities } from '../dossier/DossierEntityContext.jsx';
import { isMentionAllowed } from '../../domain/dossier/linkMentions.js';
// NAMES BUILD 1, unit 2 (CN-4): a door to a house prints its name through the door, handed the record its caller hands.
import { institutionHouseLabelShownIn, nameMarkPrinted } from '../../domain/display/institutionDisplayNameShown.js';

/**
 * EntityLink — an inline, in-dossier cross-reference. Renders an entity's
 * CURRENT name (resolved live from the index at render, so a rename shows the
 * new name) as a calm gold-accented link. Clicking it navigates to that
 * entity's tab and opens its card.
 *
 * Navigation is a JS tab switch, not a URL, so this is a <button> styled as an
 * inline link rather than an <a href>. (This is why the primitive lives under
 * primitives/ — the house rule keeps raw <button> elements here.)
 *
 * Rename-safe + broken-link-safe by construction:
 *   - resolves by STABLE id, never by name-matching;
 *   - shows `entry.currentName` (a live getter) when the entity is present;
 *   - renders the `fallback` as PLAIN TEXT (not a dead link) when the id no
 *     longer resolves, or the viewer may not open it (X-20 (d): its tab is gated out of
 *     this settlement, or a player/public view's projection does not carry it).
 *
 * A link click never also acts on the card around it: a mention inside a clickable card
 * (a history event, a roster row) navigates and does not toggle the card.
 *
 * VERBATIM (pronoun) links: when `verbatim` is set the link shows `fallback`
 * exactly — the wrapped word — instead of the entity's current name. A pronoun
 * token ⟦pronoun:id|he⟧ must render "he" (linked), never "Aldric"; only the
 * TARGET is the entity. The unresolved branch already renders `fallback` as
 * plain text, so a broken pronoun link degrades to the bare word.
 *
 * @param {object} props
 * @param {string} props.id          Stable entity id (e.g. 'faction.iron_guild').
 * @param {string} [props.type]      Advisory entity type ('faction' | 'npc' | …).
 *                                   The index already knows the type; kept for
 *                                   the later generator-emitted {id,type} refs.
 * @param {string} [props.fallback]  Text shown when the id does not resolve, and
 *                                   the verbatim text shown when `verbatim` is set.
 * @param {boolean} [props.verbatim] Render `fallback` verbatim (a pronoun link)
 *                                   rather than the resolved current name.
 * @param {object} [props.style]     Extra inline style merged onto the link.
 * @param {import('react').Key} [props.key]  A list key; React consumes it, the link never reads it.
 * @param {unknown} [props.record]  The record the page is handed, where the caller holds it: a door to a
 *                                   HOUSE prints the house's name as that town prints it (NAMES BUILD 1,
 *                                   unit 2; the chair's N-8 point 4). Without it, the seam's label as before.
 */
export default function EntityLink({ id, type, fallback = '', verbatim = false, style, record }) {
  const { index, navigateToEntity, scope } = useDossierEntities();
  const entry = id ? index?.resolve?.(id) : null;

  // Broken, unresolved, or identity-ambiguous references stay plain text. An
  // imported collision must never turn "first record wins" into navigation, and
  // an object this viewer may not open is never a door (X-20 (d)).
  // ROUND THREE, ruling (a): a door to a HOUSE prints the house's label, the one display leaf (no
  // catalogue count range, household range, gate or condition). The index keeps the raw name, which
  // the lookups and the mention linker match on; only the printed word is the label.
  const house = (entry?.type || type) === 'institution';
  const printed = (/** @type {string} */ t) => (house && t ? institutionHouseLabelShownIn(t, /** @type {never} */ (record)) : (entry?.type || type) === 'service' ? nameMarkPrinted(t) : t);
  if (!entry || !isMentionAllowed(scope, entry)) {
    const text = printed(fallback || '');
    return text ? (
      <span
        data-entity-type={type}
        data-entity-identity={entry?.identity?.state || undefined}
      >
        {text}
      </span>
    ) : null;
  }

  // A pronoun link keeps the wrapped word; a name link resolves the live name.
  const destination = printed(entry.currentName || fallback || entry.label || '');
  const label = verbatim ? fallback : destination;

  const activate = (e) => {
    e?.stopPropagation?.();
    navigateToEntity(id);
  };
  const onKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      activate(e);
    }
  };

  return (
    <button
      type="button"
      data-entity-type={entry.type || type}
      aria-label={`Go to ${label}`}
      onClick={activate}
      onKeyDown={onKeyDown}
      style={{
        display: 'inline',
        padding: 0,
        margin: 0,
        border: 'none',
        background: 'none',
        font: 'inherit',
        // FIXES 7, i-30 to i-32: never under 12 px (a door inside a smaller line stood at 11); where the line is 12 or more, as it was.
        fontSize: 'max(1em, 12px)',
        // LOOK 1, row L1 (the census's owner sheet, i-14 and i-15): the house's quiet ink, 6.31 to 1 on the paper, not the gold (3.62).
        color: swatch['#6B5340'],
        fontWeight: 700,
        textDecoration: 'underline',
        textDecorationColor: `${swatch['#6B5340']}80`,
        textUnderlineOffset: 2,
        cursor: 'pointer',
        WebkitTapHighlightColor: 'transparent',
        ...style,
      }}
    >
      {label}
    </button>
  );
}

// Re-export the constant so callers can keep type-string usage near the link.
export const ENTITY_LINK_TEXT_SIZE = FS.xs;
