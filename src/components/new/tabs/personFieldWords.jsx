import { FieldWords, useFieldStands } from '../../editKit/PartMarks.jsx';
import { cardPartAddress } from '../../../domain/editKit/partFields.js';

/**
 * tabs/personFieldWords.jsx: A PERSON'S CONSTRAINT, THROUGH THE KIT, FOR A CARD DRAWN OUTSIDE THE NPCs TAB (EDIT TABS 1; the
 * chair's G-T7, THE WORDS READ ONE WAY: a field that carries a quill is printed through the kit in every place a page the maker
 * can stand on in Edit mode prints it). The old person card (`NPCInlineCard`, which the dossier's search results draw) hands
 * its lead and its generated words here: on the maker's own page where the constraint holds an edit, the maker's words; where
 * they are all deleted, nothing, lead and all; on every other page the lead and the generated words, unchanged.
 * `stand`: false where the generated words name a good that nothing brings in any more (npcInteriorityRead.js :: npcOnImportsOf); the maker's own stay.
 * @param {{ npc: unknown, lead: React.ReactNode, children: React.ReactNode, stand?: boolean }} props
 */
export function ConstraintWords({ npc, lead, children, stand = true }) {
  const address = cardPartAddress('npc', npc);
  const stands = useFieldStands();
  if (address ? !stands(address, ['activeConstraint'], stand) : !stand) return null;
  return <>{lead}{address ? <FieldWords part={address} field={['activeConstraint']}>{children}</FieldWords> : children}</>;
}

/**
 * A TIE'S WORDS, THROUGH THE KIT, FOR THE TIE CARD DRAWN OUTSIDE THE RELATIONSHIPS TAB (EDIT TABS 1; G-T7, the chair's grant of
 * 21:16 UTC): the old tie card (`NPCRelCard2`, which the dossier's search results draw) hands one field's key, its frame (the
 * paragraph or box it prints the words in) and its generated words here. On the maker's own page where the field holds an edit,
 * the maker's words in the same frame; where they are all deleted, nothing, frame and all; on every other page the frame and the
 * generated words, unchanged.
 * @param {{ rel: unknown, field: 'description'|'tension', frame: (words: React.ReactNode) => React.ReactNode, children: React.ReactNode }} props
 */
export function TieFieldWords({ rel, field, frame, children }) {
  const address = cardPartAddress('relationship', rel);
  const stands = useFieldStands();
  if (address && !stands(address, [field])) return null;
  return <>{frame(address ? <FieldWords part={address} field={[field]}>{children}</FieldWords> : children)}</>;
}
