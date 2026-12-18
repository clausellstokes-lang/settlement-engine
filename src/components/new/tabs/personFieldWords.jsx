import { FieldWords, useFieldStands } from '../../editKit/PartMarks.jsx';
import { cardPartAddress } from '../../../domain/editKit/partFields.js';

/**
 * tabs/personFieldWords.jsx: A PERSON'S CONSTRAINT, THROUGH THE KIT, FOR A CARD DRAWN OUTSIDE THE NPCs TAB (EDIT TABS 1; the
 * chair's G-T7, THE WORDS READ ONE WAY: a field that carries a quill is printed through the kit in every place a page the maker
 * can stand on in Edit mode prints it). The old person card (`NPCInlineCard`, which the dossier's search results draw) hands
 * its lead and its generated words here: on the maker's own page where the constraint holds an edit, the maker's words; where
 * they are all deleted, nothing, lead and all; on every other page the lead and the generated words, unchanged.
 * @param {{ npc: unknown, lead: React.ReactNode, children: React.ReactNode }} props
 */
export function ConstraintWords({ npc, lead, children }) {
  const address = cardPartAddress('npc', npc);
  const stands = useFieldStands();
  if (address && !stands(address, ['activeConstraint'])) return null;
  return <>{lead}{address ? <FieldWords part={address} field={['activeConstraint']}>{children}</FieldWords> : children}</>;
}
