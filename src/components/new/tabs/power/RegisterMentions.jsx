import EntityLink from '../../../primitives/EntityLink.jsx';
import { useDossierEntities } from '../../../dossier/DossierEntityContext.jsx';
import { LOOK_LINK_STYLE } from '../../../../design/organic/lookLink.js';
import { linkMentions } from '../../../../domain/dossier/linkMentions.js';
import { thorpePrinted } from '../../../../domain/display/thorpePrinted.js';
import { townPrinted } from '../../../../domain/display/townPrinted.js';

/**
 * tabs/power/RegisterMentions.jsx: a line of the Power page with the names in it as links in the look's one form
 * (ProseParagraph.jsx :: MentionText, mirrored as the Services bill mirrors it).
 * @param {{ text: unknown, selfId?: string | null, structural?: boolean }} props
 */
export default function RegisterMentions({ text: said, selfId = null, structural = false }) {
  const { index, scope } = useDossierEntities();
  if (typeof said !== 'string' || !said) return /** @type {import('react').ReactNode} */ (said ?? null);
  const text = thorpePrinted(said);
  const segments = linkMentions(text, index, scope, { selfId, structural });
  if (segments.length === 1 && segments[0].type === 'text') return townPrinted(text); // the mark turns as it is printed, after the names are found
  return <>{segments.map((seg, i) => (seg.type === 'link' ? <EntityLink key={i} id={seg.id} type={seg.entityType} fallback={seg.value} verbatim style={LOOK_LINK_STYLE} /> : townPrinted(seg.value)))}</>;
}
