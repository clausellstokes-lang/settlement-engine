import EntityLink from '../../primitives/EntityLink.jsx';
import { linkMentions } from '../../../domain/dossier/linkMentions.js';
import { useDossierEntities } from '../../dossier/DossierEntityContext.jsx';
import { LOOK_LINK_STYLE } from '../../../design/organic/lookLink.js';
import { tierNounFor, weaveBlock } from '../../../domain/display/stateProse/weaveBlock.js';

/**
 * tabs/systemsLook.jsx: THE PARTS THE SYSTEMS GROUP'S THREE REBUILT TABS SHARE (LOOK SYSTEMS 1, the twentieth chair,
 * 2026-12-14): the Outlook (ViabilityTab.jsx), Defense and Magic, each rebuilt in place in the new look. These three tabs
 * alone mount them. Each is a shared block of the old look drawn in the kit's type, as the rebuilt tabs under
 * `organic/proving/` draw the same blocks (PowerRegister.jsx :: RegisterMentions, RegisterLines): the shared parts
 * themselves (ProseParagraph.jsx :: MentionText, ProseBlock.jsx) are left as they are, for the surfaces that still mount them.
 */

/** ProseParagraph.jsx :: MentionText, with the look's link form (E-28 point 6). */
export function SystemsMentions({ text: said, selfId = null }) {
  const { index, scope } = useDossierEntities();
  if (typeof said !== 'string' || !said) return said ?? null;
  const text = thorpePrinted(said);
  const segments = linkMentions(text, index, scope, { selfId, structural: false });
  if (segments.length === 1 && segments[0].type === 'text') return townPrinted(text);
  return <>{segments.map((seg, i) => (seg.type === 'link' ? <EntityLink key={i} id={seg.id} type={seg.entityType} fallback={seg.value} verbatim style={LOOK_LINK_STYLE} /> : townPrinted(seg.value)))}</>;
}

/**
 * ProseBlock.jsx, in the kit's type: one position's lines woven into one paragraph (blanks dropped; the repeated opening
 * name stood down to the tier noun), or nothing. `className` is the site's own; `testId` where the site carried one.
 */
export function SystemsLines({ lines, settlementName, tier, className, testId }) {
  const { paragraph } = weaveBlock(lines, { settlementName, tierNoun: tierNounFor(tier) });
  if (!paragraph) return null;
  return <p className={className} data-testid={testId}><SystemsMentions text={paragraph} /></p>;
}
import { townPrinted } from '../../../domain/display/townPrinted.js'; // the mark turns as it is printed; at the end of the file, so no cited line moves
import { thorpePrinted } from '../../../domain/display/thorpePrinted.js'; // row 1463: the smallest size's word as printed
