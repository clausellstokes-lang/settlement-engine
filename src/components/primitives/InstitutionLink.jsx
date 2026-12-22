/**
 * primitives/InstitutionLink: A HOUSE'S NAME, THE ONE INLINE LINK TO ITS OWN ENTRY (LINKS 2, point B: one name, one place).
 *
 * The house is found in the settlement's own roster (`resolveInstitutionByName`, tolerating the count suffix and the casing
 * drift, so the power "Merchants" finds "Merchant guilds (15-40)"), and its name goes where every other mention of it goes:
 * the house's entry on Institutions, by EntityLink. The small page of a house that stood in the tab's place is gone.
 *
 * A name that finds no house is handed to the one mention linker, which links it where the page holds an entry of that name and
 * prints it as plain words where it holds none. A house this reader may not open is plain words too (EntityLink's own rule).
 */
import { useMemo } from 'react';
import EntityLink from './EntityLink.jsx';
import { MentionText } from '../ProseParagraph.jsx';
import { resolveInstitutionByName } from '../../domain/display/houseByName.js';
import { entityIdFor } from '../../domain/dossier/entityLinks.js';
// NAMES BUILD 1, unit 2 (CN-4): the seam read through the door, handed the settlement this link is handed (N-8 point 4).
import { institutionHouseLabelShownIn } from '../../domain/display/institutionDisplayNameShown.js';

/**
 * @param {Object} props
 * @param {string} [props.name]          Institution/faction name to resolve.
 * @param {any} [props.institution]      A resolved institution object (skips lookup).
 * @param {any} [props.settlement]       The settlement whose roster holds the house.
 * @param {import('react').ReactNode} [props.children]  Visible label (defaults to the house's printed name).
 * @param {import('react').CSSProperties} [props.style] Extra style for the link.
 */
export default function InstitutionLink({ name, institution, settlement, children, style }) {
  // §934.13: the seam renders the label; the lookup keeps the RAW name, the key the roster stores.
  const label = children ?? (institutionHouseLabelShownIn(institution ?? name, settlement) || 'Institution');
  const inst = useMemo(
    () => institution || resolveInstitutionByName(name ?? institution?.name, settlement),
    [institution, name, settlement],
  );
  if (typeof label !== 'string') return <span style={style}>{label}</span>;
  if (!inst) return <span style={style}><MentionText text={label} structural /></span>;
  return <EntityLink id={entityIdFor('institution', inst)} type="institution" fallback={label} verbatim style={style} record={settlement} />;
}
